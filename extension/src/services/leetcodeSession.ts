import type { Difficulty, LeetCodeProblemMeta, SolvedProblemSummary } from '../types';
import { apiFetch } from './api';
import { getLocalValue, setLocalValue } from './storage';

interface ProblemsAllResponse {
  user_name?: string;
  stat_status_pairs?: Array<{
    stat: {
      question_id: number;
      frontend_question_id: number;
      question__title: string;
      question__title_slug: string;
    };
    status: string | null;
    difficulty: { level: 1 | 2 | 3 };
  }>;
}

function difficultyFromLevel(level: 1 | 2 | 3): Difficulty {
  if (level === 1) return 'Easy';
  if (level === 2) return 'Medium';
  return 'Hard';
}

async function getLeetCodeCsrfToken(): Promise<string> {
  try {
    const cookie = await chrome.cookies.get({
      url: 'https://leetcode.com',
      name: 'csrftoken',
    });
    return cookie?.value ?? '';
  } catch {
    return '';
  }
}

async function leetcodeSessionGraphQL<T>(
  query: string,
  variables: Record<string, unknown>,
  refererSlug?: string
): Promise<T> {
  const csrf = await getLeetCodeCsrfToken();
  const response = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Referer: refererSlug
        ? `https://leetcode.com/problems/${refererSlug}/`
        : 'https://leetcode.com/problemset/',
      ...(csrf ? { 'x-csrftoken': csrf } : {}),
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`LeetCode GraphQL returned HTTP ${response.status}`);
  }

  const json = (await response.json()) as {
    data?: T;
    errors?: Array<{ message: string }>;
  };
  if (!json.data) {
    throw new Error(json.errors?.[0]?.message || 'Empty response from LeetCode.');
  }
  return json.data;
}

export async function fetchSolvedProblemsFromBrowserSession(): Promise<{
  signedIn: boolean;
  leetcodeUser: string | null;
  problems: SolvedProblemSummary[];
}> {
  const synced = (await getLocalValue('syncedSolutions')) ?? [];
  const syncedBySlug = new Map(synced.map((s) => [s.titleSlug, s]));

  const resp = await fetch('https://leetcode.com/api/problems/all/', {
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });

  if (!resp.ok) {
    throw new Error(`Failed to fetch LeetCode problem list (HTTP ${resp.status}).`);
  }

  const data = (await resp.json()) as ProblemsAllResponse;
  const userName = (data.user_name ?? '').trim();
  const signedIn = Boolean(userName);

  if (!signedIn) {
    // Fallback to recent accepted submissions from public profile if cached
    const cachedProfile = await getLocalValue('leetcodeProfile');
    const seen = new Set<string>();
    const fallback: SolvedProblemSummary[] = [];
    for (const sub of cachedProfile?.recentSubmissions ?? []) {
      if (seen.has(sub.titleSlug)) continue;
      seen.add(sub.titleSlug);
      const syncRec = syncedBySlug.get(sub.titleSlug);
      fallback.push({
        questionId: sub.id,
        questionFrontendId: '',
        title: sub.title,
        titleSlug: sub.titleSlug,
        difficulty: 'Medium',
        url: sub.url,
        alreadySynced: Boolean(syncRec),
        syncedFilePath: syncRec?.filePath ?? null,
        syncedHtmlUrl: syncRec?.htmlUrl ?? null,
      });
    }
    return {
      signedIn: false,
      leetcodeUser: null,
      problems: fallback,
    };
  }

  const solved: SolvedProblemSummary[] = [];
  for (const pair of data.stat_status_pairs ?? []) {
    if (pair.status !== 'ac') continue;
    const slug = pair.stat.question__title_slug;
    const syncRec = syncedBySlug.get(slug);
    solved.push({
      questionId: String(pair.stat.question_id),
      questionFrontendId: String(pair.stat.frontend_question_id),
      title: pair.stat.question__title,
      titleSlug: slug,
      difficulty: difficultyFromLevel(pair.difficulty?.level ?? 2),
      url: `https://leetcode.com/problems/${slug}/`,
      alreadySynced: Boolean(syncRec),
      syncedFilePath: syncRec?.filePath ?? null,
      syncedHtmlUrl: syncRec?.htmlUrl ?? null,
    });
  }

  solved.sort((a, b) => Number(a.questionFrontendId) - Number(b.questionFrontendId));

  await setLocalValue(
    'solvedProblemSlugs',
    solved.map((p) => p.titleSlug.toLowerCase())
  ).catch(() => undefined);

  return {
    signedIn: true,
    leetcodeUser: userName,
    problems: solved,
  };
}

const QUESTION_SUBMISSION_LIST_QUERY = `
  query submissionList($offset: Int!, $limit: Int!, $questionSlug: String!) {
    questionSubmissionList(offset: $offset, limit: $limit, questionSlug: $questionSlug) {
      submissions {
        id
        statusDisplay
        lang
        langName
        timestamp
      }
    }
  }
`;

const LEGACY_SUBMISSION_LIST_QUERY = `
  query submissionList($offset: Int!, $limit: Int!, $questionSlug: String!) {
    submissionList(offset: $offset, limit: $limit, questionSlug: $questionSlug) {
      submissions {
        id
        statusDisplay
        lang
        timestamp
      }
    }
  }
`;

const SUBMISSION_DETAILS_QUERY = `
  query submissionDetails($submissionId: Int!) {
    submissionDetails(submissionId: $submissionId) {
      code
      timestamp
      lang {
        name
        verboseName
      }
      question {
        questionId
        questionFrontendId
        title
        titleSlug
        difficulty
        topicTags {
          name
          slug
        }
      }
    }
  }
`;

export interface AcceptedSubmissionPayload {
  submissionId: string;
  code: string;
  language: string;
  questionFrontendId: string;
  title: string;
  titleSlug: string;
  difficulty: Difficulty;
  topicTags: string[];
}

export async function fetchLatestAcceptedSubmission(
  titleSlug: string
): Promise<AcceptedSubmissionPayload> {
  type SubItem = {
    id: string;
    statusDisplay: string;
    lang?: string;
    langName?: string;
    timestamp?: string;
  };

  let submissions: SubItem[] = [];

  try {
    const res = await leetcodeSessionGraphQL<{
      questionSubmissionList?: { submissions?: SubItem[] } | null;
    }>(
      QUESTION_SUBMISSION_LIST_QUERY,
      { offset: 0, limit: 15, questionSlug: titleSlug },
      titleSlug
    );
    submissions = res.questionSubmissionList?.submissions ?? [];
  } catch {
    const legacy = await leetcodeSessionGraphQL<{
      submissionList?: { submissions?: SubItem[] } | null;
    }>(
      LEGACY_SUBMISSION_LIST_QUERY,
      { offset: 0, limit: 15, questionSlug: titleSlug },
      titleSlug
    );
    submissions = legacy.submissionList?.submissions ?? [];
  }

  const accepted = submissions.find(
    (s) => s.statusDisplay?.toLowerCase() === 'accepted'
  );
  if (!accepted) {
    throw new Error(
      `No accepted submission found in your LeetCode session for "${titleSlug}". Make sure you are signed in to leetcode.com.`
    );
  }

  const detailsRes = await leetcodeSessionGraphQL<{
    submissionDetails?: {
      code?: string;
      lang?: { name?: string; verboseName?: string } | null;
      question?: {
        questionFrontendId?: string;
        title?: string;
        titleSlug?: string;
        difficulty?: Difficulty;
        topicTags?: Array<{ name: string; slug: string }>;
      } | null;
    } | null;
  }>(SUBMISSION_DETAILS_QUERY, { submissionId: Number(accepted.id) }, titleSlug);

  const details = detailsRes.submissionDetails;
  if (!details?.code) {
    throw new Error(`Submission source code for "${titleSlug}" is empty or inaccessible.`);
  }

  return {
    submissionId: accepted.id,
    code: details.code,
    language: details.lang?.name || accepted.lang || 'python3',
    questionFrontendId: details.question?.questionFrontendId || '',
    title: details.question?.title || titleSlug,
    titleSlug: details.question?.titleSlug || titleSlug,
    difficulty: details.question?.difficulty || 'Medium',
    topicTags: (details.question?.topicTags ?? []).map((t) => t.name),
  };
}

export interface TopicSolvedProblemItem {
  questionFrontendId: string;
  title: string;
  titleSlug: string;
  difficulty: Difficulty;
  url: string;
  topicTags: string[];
  alreadySynced: boolean;
  syncedHtmlUrl: string | null;
}

const TOPIC_SOLVED_QUERY = `
  query problemsetQuestionList($categorySlug: String, $limit: Int, $skip: Int, $filters: QuestionListFilterInput) {
    problemsetQuestionList: questionList(
      categorySlug: $categorySlug
      limit: $limit
      skip: $skip
      filters: $filters
    ) {
      total: totalNum
      questions: data {
        questionFrontendId: frontendQuestionId
        title
        titleSlug
        difficulty
        topicTags {
          name
          slug
        }
      }
    }
  }
`;

const TOPIC_CACHE_KEY = 'codesync_topic_solved_cache_v1';

function matchesTagNameOrSlug(
  tags: string[],
  tagSlug: string,
  tagName: string
): boolean {
  const s = tagSlug.trim().toLowerCase();
  const n = tagName.trim().toLowerCase();
  return tags.some((raw) => {
    const lower = raw.trim().toLowerCase();
    const asSlug = lower.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return lower === s || asSlug === s || (n.length > 0 && lower === n);
  });
}

async function readTopicSolvedCache(): Promise<
  Record<string, { fetchedAt: number; problems: TopicSolvedProblemItem[] }>
> {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      const raw = await chrome.storage.local.get(TOPIC_CACHE_KEY);
      return (
        (raw?.[TOPIC_CACHE_KEY] as Record<
          string,
          { fetchedAt: number; problems: TopicSolvedProblemItem[] }
        >) ?? {}
      );
    }
  } catch {
    // Ignore storage read failure
  }
  return {};
}

async function writeTopicSolvedCache(
  cache: Record<string, { fetchedAt: number; problems: TopicSolvedProblemItem[] }>
): Promise<void> {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      await chrome.storage.local.set({ [TOPIC_CACHE_KEY]: cache });
    }
  } catch {
    // Ignore storage write failure
  }
}

export async function fetchSolvedProblemsByTag(params: {
  tagSlug: string;
  tagName: string;
  forceRefresh?: boolean;
}): Promise<{
  source: 'cache' | 'leetcode_session' | 'backend_resolved' | 'local_only';
  problems: TopicSolvedProblemItem[];
}> {
  const tagSlug = params.tagSlug.trim().toLowerCase();
  const tagName = params.tagName.trim();

  const [synced, attempts, cachedSlugs, cachedProfile, cacheMap] = await Promise.all([
    getLocalValue('syncedSolutions'),
    getLocalValue('attemptTelemetry'),
    getLocalValue('solvedProblemSlugs'),
    getLocalValue('leetcodeProfile'),
    readTopicSolvedCache(),
  ]);

  const syncedBySlug = new Map(
    (synced ?? []).map((s) => [s.titleSlug.trim().toLowerCase(), s])
  );

  const bySlug = new Map<string, TopicSolvedProblemItem>();
  const mergeItem = (item: TopicSolvedProblemItem) => {
    const key = item.titleSlug.trim().toLowerCase();
    const prev = bySlug.get(key);
    const syncRec = syncedBySlug.get(key);
    bySlug.set(key, {
      questionFrontendId: item.questionFrontendId || prev?.questionFrontendId || '',
      title: item.title || prev?.title || item.titleSlug,
      titleSlug: key,
      difficulty: item.difficulty || prev?.difficulty || 'Medium',
      url: item.url || `https://leetcode.com/problems/${key}/`,
      topicTags:
        item.topicTags.length > 0 ? item.topicTags : prev?.topicTags ?? [tagName],
      alreadySynced: Boolean(item.alreadySynced || prev?.alreadySynced || syncRec),
      syncedHtmlUrl: item.syncedHtmlUrl || prev?.syncedHtmlUrl || syncRec?.htmlUrl || null,
    });
  };

  for (const s of synced ?? []) {
    if (matchesTagNameOrSlug(s.topicTags ?? [], tagSlug, tagName)) {
      mergeItem({
        questionFrontendId: s.questionFrontendId || '',
        title: s.title,
        titleSlug: s.titleSlug,
        difficulty: s.difficulty ?? 'Medium',
        url: `https://leetcode.com/problems/${s.titleSlug}/`,
        topicTags: s.topicTags ?? [tagName],
        alreadySynced: true,
        syncedHtmlUrl: s.htmlUrl ?? null,
      });
    }
  }

  for (const att of attempts ?? []) {
    if (att.solved && matchesTagNameOrSlug(att.topicTags ?? [], tagSlug, tagName)) {
      mergeItem({
        questionFrontendId: '',
        title: att.title,
        titleSlug: att.titleSlug,
        difficulty: att.difficulty,
        url: `https://leetcode.com/problems/${att.titleSlug}/`,
        topicTags: att.topicTags ?? [tagName],
        alreadySynced: syncedBySlug.has(att.titleSlug.trim().toLowerCase()),
        syncedHtmlUrl: syncedBySlug.get(att.titleSlug.trim().toLowerCase())?.htmlUrl ?? null,
      });
    }
  }

  const cachedEntry = cacheMap[tagSlug];
  const cacheFresh =
    !params.forceRefresh &&
    cachedEntry &&
    Date.now() - cachedEntry.fetchedAt < 10 * 60 * 1000 &&
    cachedEntry.problems.length > 0;

  if (cacheFresh) {
    for (const p of cachedEntry.problems) mergeItem(p);
    return {
      source: 'cache',
      problems: sortTopicSolvedItems(Array.from(bySlug.values())),
    };
  }

  // 1) Fast path: signed-in LeetCode browser session GraphQL filtered by tag + AC status
  let sessionCount = 0;
  try {
    let skip = 0;
    const limit = 100;
    for (let page = 0; page < 3; page++) {
      const res = await leetcodeSessionGraphQL<{
        problemsetQuestionList?: {
          total?: number;
          questions?: Array<{
            questionFrontendId?: string;
            title?: string;
            titleSlug?: string;
            difficulty?: Difficulty;
            topicTags?: Array<{ name: string; slug: string }>;
          }>;
        } | null;
      }>(TOPIC_SOLVED_QUERY, {
        categorySlug: '',
        limit,
        skip,
        filters: { tags: [tagSlug], status: 'AC' },
      });

      const list = res.problemsetQuestionList?.questions ?? [];
      for (const q of list) {
        if (!q.titleSlug || !q.title) continue;
        sessionCount++;
        mergeItem({
          questionFrontendId: q.questionFrontendId ?? '',
          title: q.title,
          titleSlug: q.titleSlug,
          difficulty: q.difficulty ?? 'Medium',
          url: `https://leetcode.com/problems/${q.titleSlug}/`,
          topicTags: (q.topicTags ?? []).map((t) => t.name),
          alreadySynced: syncedBySlug.has(q.titleSlug.toLowerCase()),
          syncedHtmlUrl: syncedBySlug.get(q.titleSlug.toLowerCase())?.htmlUrl ?? null,
        });
      }

      const total = res.problemsetQuestionList?.total ?? 0;
      skip += list.length;
      if (list.length < limit || skip >= total) break;
    }
  } catch {
    // Fall back to known solved slugs + backend metadata resolution below
  }

  if (sessionCount > 0) {
    const sorted = sortTopicSolvedItems(Array.from(bySlug.values()));
    await writeTopicSolvedCache({
      ...cacheMap,
      [tagSlug]: { fetchedAt: Date.now(), problems: sorted },
    });
    return { source: 'leetcode_session', problems: sorted };
  }

  // 2) Fallback: resolve tags for all known solved slugs via backend metadata cache
  const allKnownSlugs = new Set<string>(
    [
      ...(cachedSlugs ?? []),
      ...(cachedProfile?.recentSubmissions?.map((s) => s.titleSlug) ?? []),
      ...(synced ?? []).map((s) => s.titleSlug),
      ...(attempts ?? []).filter((a) => a.solved).map((a) => a.titleSlug),
    ]
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );

  if (allKnownSlugs.size === 0 || params.forceRefresh) {
    try {
      const browserSolved = await fetchSolvedProblemsFromBrowserSession();
      for (const p of browserSolved.problems) {
        allKnownSlugs.add(p.titleSlug.toLowerCase());
      }
    } catch {
      // Ignore if LeetCode browser session isn't active
    }
  }

  if (allKnownSlugs.size > 0) {
    try {
      const resolved = await apiFetch<{ problems?: LeetCodeProblemMeta[] }>(
        '/api/leetcode/solved-by-tag',
        {
          method: 'POST',
          body: {
            tagSlug,
            tagName,
            solvedSlugs: Array.from(allKnownSlugs),
          },
        }
      );
      for (const p of resolved.problems ?? []) {
        mergeItem({
          questionFrontendId: p.questionFrontendId || '',
          title: p.title,
          titleSlug: p.titleSlug,
          difficulty: p.difficulty,
          url: p.url,
          topicTags: (p.topicTags ?? []).map((t) => t.name),
          alreadySynced: syncedBySlug.has(p.titleSlug.toLowerCase()),
          syncedHtmlUrl: syncedBySlug.get(p.titleSlug.toLowerCase())?.htmlUrl ?? null,
        });
      }
      const sorted = sortTopicSolvedItems(Array.from(bySlug.values()));
      if (sorted.length > 0) {
        await writeTopicSolvedCache({
          ...cacheMap,
          [tagSlug]: { fetchedAt: Date.now(), problems: sorted },
        });
      }
      return { source: 'backend_resolved', problems: sorted };
    } catch {
      // Return whatever local synced/attempt matches exist
    }
  }

  return {
    source: 'local_only',
    problems: sortTopicSolvedItems(Array.from(bySlug.values())),
  };
}

function sortTopicSolvedItems(items: TopicSolvedProblemItem[]): TopicSolvedProblemItem[] {
  return [...items].sort((a, b) => {
    const na = Number(a.questionFrontendId);
    const nb = Number(b.questionFrontendId);
    if (Number.isFinite(na) && Number.isFinite(nb) && na > 0 && nb > 0 && na !== nb) {
      return na - nb;
    }
    if (Number.isFinite(na) && na > 0 && (!Number.isFinite(nb) || nb <= 0)) return -1;
    if (Number.isFinite(nb) && nb > 0 && (!Number.isFinite(na) || na <= 0)) return 1;
    return a.title.localeCompare(b.title);
  });
}
