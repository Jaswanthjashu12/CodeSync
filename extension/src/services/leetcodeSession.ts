import type { Difficulty, SolvedProblemSummary } from '../types';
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
