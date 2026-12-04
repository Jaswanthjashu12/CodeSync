import type {
  GitHubActivityData,
  GitHubCommit,
  GitHubIntelligenceReport,
  GitHubRepo,
} from '../types';
import { apiFetch } from './api';
import { setLocalValue } from './storage';

export async function refreshGitHubRepos(): Promise<{
  repos: GitHubRepo[];
  languages: Array<{ name: string; count: number }>;
}> {
  const data = await apiFetch<{
    totalCount: number;
    repos: GitHubRepo[];
    languages: Array<{ name: string; count: number }>;
  }>('/api/github/repos', { authenticated: true });

  await Promise.all([
    setLocalValue('githubRepos', data.repos),
    setLocalValue('githubLanguages', data.languages),
  ]);

  return { repos: data.repos, languages: data.languages };
}

export async function createGitHubRepo(params: {
  name: string;
  description?: string;
  isPrivate?: boolean;
}): Promise<GitHubRepo> {
  const created = await apiFetch<GitHubRepo>('/api/github/repos', {
    method: 'POST',
    authenticated: true,
    body: params,
  });
  await refreshGitHubRepos();
  return created;
}

export async function refreshGitHubCommits(params?: {
  owner?: string;
  repo?: string;
}): Promise<GitHubCommit[]> {
  const qs =
    params?.owner && params?.repo
      ? `?owner=${encodeURIComponent(params.owner)}&repo=${encodeURIComponent(params.repo)}`
      : '';
  const data = await apiFetch<{ commits: GitHubCommit[] }>(`/api/github/commits${qs}`, {
    authenticated: true,
  });
  await setLocalValue('githubCommits', data.commits);
  return data.commits;
}

export async function refreshGitHubActivity(): Promise<GitHubActivityData> {
  const data = await apiFetch<GitHubActivityData>('/api/github/activity', {
    authenticated: true,
  });
  await setLocalValue('githubActivity', data);
  return data;
}

export async function fetchGitHubSolvedSlugs(params: {
  owner: string;
  repo: string;
  branch?: string;
}): Promise<string[]> {
  const query = new URLSearchParams({
    owner: params.owner,
    repo: params.repo,
    ...(params.branch ? { branch: params.branch } : {}),
  });
  const data = await apiFetch<{ solvedSlugs?: string[] }>(
    `/api/github/solved-slugs?${query.toString()}`,
    { authenticated: true }
  );
  return Array.isArray(data.solvedSlugs) ? data.solvedSlugs : [];
}

export async function checkSolutionExistsInRepo(params: {
  owner: string;
  repo: string;
  path: string;
  folder: string;
  slug: string;
}): Promise<{
  exists: boolean;
  matchedPath: string | null;
  sha: string | null;
  htmlUrl: string | null;
}> {
  const query = new URLSearchParams({
    owner: params.owner,
    repo: params.repo,
    path: params.path,
    folder: params.folder,
    slug: params.slug,
  });

  return apiFetch(`/api/github/contents/check?${query.toString()}`, {
    authenticated: true,
  });
}

export async function uploadSolutionToGitHub(params: {
  owner: string;
  repo: string;
  path: string;
  content: string;
  commitMessage: string;
  branch?: string;
}): Promise<{
  uploaded: boolean;
  updated: boolean;
  path: string;
  fileSha: string;
  htmlUrl: string;
  commitSha: string;
  commitUrl: string;
}> {
  return apiFetch('/api/github/contents/upload', {
    method: 'POST',
    authenticated: true,
    body: params,
  });
}

export async function refreshGitHubIntelligence(params: {
  owner: string;
  repo: string;
  branch?: string;
}): Promise<GitHubIntelligenceReport> {
  const report = await apiFetch<GitHubIntelligenceReport>('/api/github/intelligence', {
    method: 'POST',
    authenticated: true,
    body: params,
  });
  await setLocalValue('githubIntelligence', report);
  return report;
}
