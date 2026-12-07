import { Router, type Request, type Response, type NextFunction } from 'express';
import { TtlCache } from '../services/cache.js';
import { GitHubApiError, githubRequest } from '../services/githubClient.js';
import {
  analyzeGitHubRepository,
  type GitHubCommitSummary,
} from '../services/githubIntelligence.js';
import { sessionStore } from '../services/sessionStore.js';
import type { GitHubSessionData } from '../types/index.js';

export const githubRouter = Router();
const folderContentsCache = new TtlCache<GitHubContentItem[]>(45 * 1000, 300);

interface AuthedRequest extends Request {
  githubSession?: GitHubSessionData;
}

function requireGitHubSession(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = req.header('x-session-token') || '';
  const session = sessionStore.get(token);
  if (!session) {
    res.status(401).json({ error: 'GitHub authentication required.' });
    return;
  }
  req.githubSession = session;
  next();
}

githubRouter.use(requireGitHubSession);

interface GitHubRepoRaw {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  private: boolean;
  default_branch: string;
  html_url: string;
  updated_at: string;
  pushed_at: string;
  stargazers_count: number;
  owner: { login: string };
}

function hasRepoWriteScope(session: GitHubSessionData): boolean {
  if (session.authMethod === 'pat') return true;
  return session.scopes.some((s) => s === 'repo' || s === 'public_repo');
}

function handleGitHubRouteError(
  res: Response,
  session: GitHubSessionData,
  err: unknown,
  fallbackMessage: string
): void {
  if (err instanceof GitHubApiError && err.status === 401) {
    sessionStore.delete(session.sessionId);
    res.status(401).json({
      error: 'GitHub session expired or was revoked. Please reconnect GitHub.',
      code: 'GITHUB_REAUTH_REQUIRED',
    });
    return;
  }
  const status = err instanceof GitHubApiError ? err.status : 502;
  res.status(status).json({ error: err instanceof Error ? err.message : fallbackMessage });
}

githubRouter.get('/repos', async (req: AuthedRequest, res) => {
  try {
    const session = req.githubSession!;
    const endpoint = hasRepoWriteScope(session)
      ? '/user/repos?sort=updated&per_page=100&affiliation=owner,collaborator'
      : `/users/${encodeURIComponent(session.user.login)}/repos?sort=updated&per_page=100`;
    const reposRaw = await githubRequest<GitHubRepoRaw[]>(session, endpoint);

    const repos = reposRaw.map((r) => ({
      id: r.id,
      name: r.name,
      fullName: r.full_name,
      owner: r.owner.login,
      description: r.description,
      language: r.language,
      isPrivate: r.private,
      defaultBranch: r.default_branch,
      htmlUrl: r.html_url,
      updatedAt: r.updated_at,
      pushedAt: r.pushed_at,
      stargazersCount: r.stargazers_count,
    }));

    const languageCounts: Record<string, number> = {};
    for (const r of repos) {
      if (r.language) {
        languageCounts[r.language] = (languageCounts[r.language] ?? 0) + 1;
      }
    }

    res.json({
      totalCount: repos.length,
      repos,
      languages: Object.entries(languageCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count),
    });
  } catch (err) {
    handleGitHubRouteError(res, req.githubSession!, err, 'Failed to fetch repos.');
  }
});

githubRouter.post('/repos', async (req: AuthedRequest, res) => {
  try {
    const session = req.githubSession!;
    if (!hasRepoWriteScope(session)) {
      res.status(403).json({
        error:
          'Creating repositories or uploading solutions requires GitHub write permission. Enable Solution Uploading first.',
        code: 'INSUFFICIENT_SCOPE',
      });
      return;
    }
    const { name, description, isPrivate } = req.body as {
      name?: string;
      description?: string;
      isPrivate?: boolean;
    };

    if (isPrivate && session.authMethod === 'oauth' && !session.scopes.includes('repo')) {
      res.status(403).json({
        error:
          'Creating a private repository requires GitHub "repo" scope. Uncheck Private to create a public repository, or authorize private repository access.',
        code: 'INSUFFICIENT_PRIVATE_SCOPE',
      });
      return;
    }

    const repoName = (name ?? '').trim();
    if (!repoName || !/^[a-zA-Z0-9._-]+$/.test(repoName)) {
      res.status(400).json({ error: 'Provide a valid repository name.' });
      return;
    }

    const created = await githubRequest<GitHubRepoRaw>(session, '/user/repos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: repoName,
        description: description || 'LeetCode solutions synced with CodeSync AI',
        private: Boolean(isPrivate),
        auto_init: true,
      }),
    });

    res.status(201).json({
      id: created.id,
      name: created.name,
      fullName: created.full_name,
      owner: created.owner.login,
      description: created.description,
      language: created.language,
      isPrivate: created.private,
      defaultBranch: created.default_branch,
      htmlUrl: created.html_url,
      updatedAt: created.updated_at,
      pushedAt: created.pushed_at,
      stargazersCount: created.stargazers_count,
    });
  } catch (err) {
    handleGitHubRouteError(res, req.githubSession!, err, 'Failed to create repo.');
  }
});

interface GitHubCommitRaw {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: {
      name: string;
      date: string;
    };
  };
}

githubRouter.get('/commits', async (req: AuthedRequest, res) => {
  try {
    const session = req.githubSession!;
    const owner = String(req.query.owner ?? '').trim();
    const repo = String(req.query.repo ?? '').trim();

    if (owner && repo) {
      try {
        const commitsRaw = await githubRequest<GitHubCommitRaw[]>(
          session,
          `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits?per_page=15`
        );
        res.json({
          commits: commitsRaw.map((c) => ({
            sha: c.sha,
            shortSha: c.sha.slice(0, 7),
            repoFullName: `${owner}/${repo}`,
            message: c.commit.message.split('\n')[0],
            author: c.commit.author.name,
            date: c.commit.author.date,
            htmlUrl: c.html_url,
          })),
        });
        return;
      } catch (err) {
        if (err instanceof GitHubApiError && err.status === 409) {
          // Empty Git repository
          res.json({ commits: [], note: 'Repository has no commits yet.' });
          return;
        }
        throw err;
      }
    }

    // Aggregate recent commits across top recently pushed repos
    const repoEndpoint = hasRepoWriteScope(session)
      ? '/user/repos?sort=pushed&per_page=4&affiliation=owner'
      : `/users/${encodeURIComponent(session.user.login)}/repos?sort=pushed&per_page=4`;
    const repos = await githubRequest<GitHubRepoRaw[]>(session, repoEndpoint);

    const results = await Promise.allSettled(
      repos.map(async (r) => {
        const commits = await githubRequest<GitHubCommitRaw[]>(
          session,
          `/repos/${encodeURIComponent(r.owner.login)}/${encodeURIComponent(r.name)}/commits?per_page=5`
        );
        return commits.map((c) => ({
          sha: c.sha,
          shortSha: c.sha.slice(0, 7),
          repoFullName: r.full_name,
          message: c.commit.message.split('\n')[0],
          author: c.commit.author.name,
          date: c.commit.author.date,
          htmlUrl: c.html_url,
        }));
      })
    );

    const merged = results
      .flatMap((r) => (r.status === 'fulfilled' ? r.value : []))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 15);

    res.json({ commits: merged });
  } catch (err) {
    handleGitHubRouteError(res, req.githubSession!, err, 'Failed to load commits.');
  }
});

interface GitHubEventRaw {
  id: string;
  type: string;
  created_at: string;
  repo: { name: string };
  payload?: {
    commits?: Array<{ sha: string; message: string }>;
    action?: string;
  };
}

githubRouter.get('/activity', async (req: AuthedRequest, res) => {
  try {
    const session = req.githubSession!;
    const events = await githubRequest<GitHubEventRaw[]>(
      session,
      `/users/${encodeURIComponent(session.user.login)}/events?per_page=100`
    );

    const dayCounts = new Map<string, number>();
    for (const ev of events) {
      const day = ev.created_at.slice(0, 10);
      const weight =
        ev.type === 'PushEvent' && ev.payload?.commits?.length
          ? ev.payload.commits.length
          : 1;
      dayCounts.set(day, (dayCounts.get(day) ?? 0) + weight);
    }

    const dailyActivity = Array.from(dayCounts.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));

    res.json({
      dailyActivity,
      recentEvents: events.slice(0, 15).map((ev) => ({
        id: ev.id,
        type: ev.type,
        repo: ev.repo.name,
        createdAt: ev.created_at,
        summary:
          ev.type === 'PushEvent'
            ? `Pushed ${ev.payload?.commits?.length ?? 1} commit(s)`
            : ev.type.replace(/Event$/, ''),
      })),
      note: 'GitHub REST events API returns up to the last 90 days of recent activity.',
    });
  } catch (err) {
    handleGitHubRouteError(res, req.githubSession!, err, 'Failed to load GitHub activity.');
  }
});

interface GitHubContentItem {
  name: string;
  path: string;
  sha: string;
  type: 'file' | 'dir';
  html_url: string;
}

const CODE_FILE_EXTS = /\.(java|py|cpp|cc|cxx|c|js|ts|go|rs|kt|cs|rb|swift)$/i;

export function extractNormalizedProblemSlug(fileName: string): string {
  const base = fileName.replace(CODE_FILE_EXTS, '').trim();
  if (!base) return '';
  return base
    .replace(/^\d+[-_.\s]*/, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

githubRouter.get('/contents/check', async (req: AuthedRequest, res) => {
  try {
    const session = req.githubSession!;
    const owner = String(req.query.owner ?? '').trim();
    const repo = String(req.query.repo ?? '').trim();
    const filePath = String(req.query.path ?? '').replace(/^\/+/, '').trim();
    const folderPath = String(req.query.folder ?? '').replace(/^\/+|\/+$/g, '').trim();
    const slug = String(req.query.slug ?? '').trim().toLowerCase();

    if (!owner || !repo) {
      res.status(400).json({ error: 'owner and repo are required.' });
      return;
    }

    // 1. Check folder listing first (cached briefly to eliminate duplicate GitHub API calls during bulk sync)
    if (folderPath) {
      const cacheKey = `${session.sessionId}:${owner.toLowerCase()}/${repo.toLowerCase()}/${folderPath}`;
      try {
        const items = await folderContentsCache.getOrFetch(cacheKey, async () =>
          githubRequest<GitHubContentItem[]>(
            session,
            `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${folderPath
              .split('/')
              .map(encodeURIComponent)
              .join('/')}`
          )
        );
        if (Array.isArray(items)) {
          const exact = filePath
            ? items.find(
                (item) =>
                  item.type === 'file' && item.path.toLowerCase() === filePath.toLowerCase()
              )
            : undefined;
          const slugMatch =
            !exact && slug
              ? items.find(
                  (item) =>
                    item.type === 'file' &&
                    CODE_FILE_EXTS.test(item.name) &&
                    extractNormalizedProblemSlug(item.name) === slug
                )
              : undefined;
          const match = exact || slugMatch;
          if (match) {
            res.json({
              exists: true,
              matchedPath: match.path,
              sha: match.sha,
              htmlUrl: match.html_url,
            });
            return;
          }
          res.json({ exists: false, matchedPath: null, sha: null, htmlUrl: null });
          return;
        }
      } catch (err) {
        if (!(err instanceof GitHubApiError && err.status === 404)) {
          throw err;
        }
      }
    }

    // 2. Fallback: exact file check when no folderPath was supplied
    if (filePath) {
      try {
        const encoded = filePath.split('/').map(encodeURIComponent).join('/');
        const existing = await githubRequest<GitHubContentItem>(
          session,
          `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encoded}`
        );
        if (!Array.isArray(existing)) {
          res.json({
            exists: true,
            matchedPath: existing.path,
            sha: existing.sha,
            htmlUrl: existing.html_url,
          });
          return;
        }
      } catch (err) {
        if (!(err instanceof GitHubApiError && err.status === 404)) {
          throw err;
        }
      }
    }

    res.json({ exists: false, matchedPath: null, sha: null, htmlUrl: null });
  } catch (err) {
    handleGitHubRouteError(res, req.githubSession!, err, 'Failed to check repository contents.');
  }
});

githubRouter.post('/contents/upload', async (req: AuthedRequest, res) => {
  try {
    const session = req.githubSession!;
    if (!hasRepoWriteScope(session)) {
      res.status(403).json({
        error:
          'Solution uploading is not authorized yet. Enable Solution Uploading to grant GitHub repository write access.',
        code: 'INSUFFICIENT_SCOPE',
      });
      return;
    }
    const { owner, repo, path: rawPath, content, commitMessage, branch } = req.body as {
      owner?: string;
      repo?: string;
      path?: string;
      content?: string;
      commitMessage?: string;
      branch?: string;
    };

    const filePath = (rawPath ?? '').replace(/^\/+/, '').trim();
    if (!owner || !repo || !filePath || typeof content !== 'string') {
      res.status(400).json({ error: 'owner, repo, path, and content are required.' });
      return;
    }

    const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');
    let existingSha: string | undefined;

    try {
      const existing = await githubRequest<GitHubContentItem>(
        session,
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}${
          branch ? `?ref=${encodeURIComponent(branch)}` : ''
        }`
      );
      if (!Array.isArray(existing) && existing.sha) {
        existingSha = existing.sha;
      }
    } catch (err) {
      if (!(err instanceof GitHubApiError && err.status === 404)) {
        throw err;
      }
    }

    const uploadResp = await githubRequest<{
      content: { path: string; sha: string; html_url: string };
      commit: { sha: string; html_url: string };
    }>(
      session,
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: commitMessage || `Add LeetCode solution: ${filePath}`,
          content: Buffer.from(content, 'utf8').toString('base64'),
          ...(existingSha ? { sha: existingSha } : {}),
          ...(branch ? { branch } : {}),
        }),
      }
    );

    const parentFolder = filePath.includes('/')
      ? filePath.slice(0, filePath.lastIndexOf('/'))
      : '';
    if (parentFolder) {
      folderContentsCache.delete(
        `${session.sessionId}:${owner.toLowerCase()}/${repo.toLowerCase()}/${parentFolder}`
      );
    }

    res.json({
      uploaded: true,
      updated: Boolean(existingSha),
      path: uploadResp.content.path,
      fileSha: uploadResp.content.sha,
      htmlUrl: uploadResp.content.html_url,
      commitSha: uploadResp.commit.sha,
      commitUrl: uploadResp.commit.html_url,
    });
  } catch (err) {
    handleGitHubRouteError(res, req.githubSession!, err, 'Failed to upload solution to GitHub.');
  }
});

githubRouter.post('/intelligence', async (req: AuthedRequest, res) => {
  try {
    const session = req.githubSession!;
    const { owner, repo, branch } = req.body as {
      owner?: string;
      repo?: string;
      branch?: string;
    };

    if (!owner || !repo) {
      res.status(400).json({ error: 'owner and repo are required for GitHub repository intelligence.' });
      return;
    }

    const repoMeta = await githubRequest<{ default_branch: string }>(
      session,
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
    );
    const targetBranch = branch || repoMeta.default_branch || 'main';

    let readmeContent: string | null = null;
    try {
      const readmeResp = await githubRequest<{ content?: string; encoding?: string }>(
        session,
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`
      );
      if (readmeResp.content) {
        readmeContent = Buffer.from(readmeResp.content, 'base64').toString('utf8');
      }
    } catch (err) {
      if (!(err instanceof GitHubApiError && (err.status === 404 || err.status === 409))) {
        throw err;
      }
    }

    let treePaths: string[] = [];
    try {
      const treeResp = await githubRequest<{ tree?: Array<{ path: string; type: string }> }>(
        session,
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/${encodeURIComponent(targetBranch)}?recursive=1`
      );
      treePaths = (treeResp.tree ?? [])
        .filter((item) => item.type === 'blob')
        .map((item) => item.path);
    } catch (err) {
      if (!(err instanceof GitHubApiError && (err.status === 404 || err.status === 409))) {
        throw err;
      }
    }

    let commits: GitHubCommitSummary[] = [];
    try {
      const rawCommits = await githubRequest<
        Array<{
          sha: string;
          html_url: string;
          commit: { message: string; author: { date: string } };
        }>
      >(
        session,
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits?per_page=40`
      );
      commits = rawCommits.map((c) => ({
        sha: c.sha,
        message: c.commit.message.split('\n')[0],
        repo: `${owner}/${repo}`,
        date: c.commit.author.date,
        url: c.html_url,
      }));
    } catch (err) {
      if (!(err instanceof GitHubApiError && (err.status === 404 || err.status === 409))) {
        throw err;
      }
    }

    const report = analyzeGitHubRepository({
      repoFullName: `${owner}/${repo}`,
      readmeContent,
      treePaths,
      commits,
    });

    res.json(report);
  } catch (err) {
    handleGitHubRouteError(res, req.githubSession!, err, 'Failed to analyze repository intelligence.');
  }
});

githubRouter.get('/solved-slugs', async (req: AuthedRequest, res) => {
  try {
    const session = req.githubSession!;
    const owner = String(req.query.owner ?? '').trim();
    const repo = String(req.query.repo ?? '').trim();
    const branch = String(req.query.branch ?? '').trim();

    if (!owner || !repo) {
      res.status(400).json({ error: 'owner and repo query parameters are required.' });
      return;
    }

    let targetBranch = branch;
    if (!targetBranch) {
      const repoMeta = await githubRequest<{ default_branch: string }>(
        session,
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
      );
      targetBranch = repoMeta.default_branch || 'main';
    }

    const slugs = new Set<string>();
    try {
      const treeResp = await githubRequest<{ tree?: Array<{ path: string; type: string }> }>(
        session,
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/${encodeURIComponent(targetBranch)}?recursive=1`
      );
      for (const item of treeResp.tree ?? []) {
        if (item.type !== 'blob' || !CODE_FILE_EXTS.test(item.path)) continue;
        const fileName = item.path.split('/').pop() ?? '';
        const normalizedSlug = extractNormalizedProblemSlug(fileName);
        if (normalizedSlug) {
          slugs.add(normalizedSlug);
        }
      }
    } catch (err) {
      if (!(err instanceof GitHubApiError && (err.status === 404 || err.status === 409))) {
        throw err;
      }
    }

    res.json({ solvedSlugs: Array.from(slugs) });
  } catch (err) {
    handleGitHubRouteError(res, req.githubSession!, err, 'Failed to read solved files from GitHub.');
  }
});
