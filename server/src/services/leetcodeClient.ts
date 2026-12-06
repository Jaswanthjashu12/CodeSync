import type {
  LeetCodeContestInfo,
  LeetCodeDailyActivity,
  LeetCodeProblemDetails,
  LeetCodeProblemMeta,
  LeetCodeProfileData,
  LeetCodeSubmissionItem,
  LeetCodeTopicStat,
} from '../types/index.js';
import { TtlCache } from './cache.js';
import { fetchWithRetry } from './httpClient.js';

const LEETCODE_GRAPHQL = 'https://leetcode.com/graphql';
const profileCache = new TtlCache<LeetCodeProfileData>(60 * 1000, 100);
const metaCache = new TtlCache<LeetCodeProblemMeta | null>(6 * 60 * 60 * 1000, 2500);
const detailsCache = new TtlCache<LeetCodeProblemDetails | null>(15 * 60 * 1000, 200);

async function queryLeetCode<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const response = await fetchWithRetry(
    LEETCODE_GRAPHQL,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Referer: 'https://leetcode.com',
        Origin: 'https://leetcode.com',
        'User-Agent': 'CodeSync-AI-Extension/1.0',
      },
      body: JSON.stringify({ query, variables }),
    },
    { timeoutMs: 12000, maxRetries: 2, baseDelayMs: 350 }
  );

  if (!response.ok) {
    throw new Error(`LeetCode GraphQL returned HTTP ${response.status}`);
  }

  const json = (await response.json()) as {
    data?: T;
    errors?: Array<{ message: string }>;
  };

  if (!json.data) {
    const msg = json.errors?.[0]?.message || 'Empty response from LeetCode GraphQL';
    throw new Error(msg);
  }

  return json.data;
}

const PROFILE_AND_CALENDAR_QUERY = `
  query getUserProfileAndCalendar($username: String!, $year: Int) {
    allQuestionsCount {
      difficulty
      count
    }
    matchedUser(username: $username) {
      username
      profile {
        realName
        userAvatar
        ranking
        reputation
      }
      submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
        }
      }
      tagProblemCounts {
        fundamental {
          tagName
          tagSlug
          problemsSolved
        }
        intermediate {
          tagName
          tagSlug
          problemsSolved
        }
        advanced {
          tagName
          tagSlug
          problemsSolved
        }
      }
      userCalendar(year: $year) {
        streak
        totalActiveDays
        submissionCalendar
      }
    }
  }
`;

const PROFILE_ONLY_QUERY = `
  query getUserProfile($username: String!) {
    allQuestionsCount {
      difficulty
      count
    }
    matchedUser(username: $username) {
      username
      profile {
        realName
        userAvatar
        ranking
        reputation
      }
      submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
        }
      }
      tagProblemCounts {
        fundamental {
          tagName
          tagSlug
          problemsSolved
        }
        intermediate {
          tagName
          tagSlug
          problemsSolved
        }
        advanced {
          tagName
          tagSlug
          problemsSolved
        }
      }
    }
  }
`;

const ACTIVITY_AND_CONTEST_QUERY = `
  query getUserActivityAndContest($username: String!, $limit: Int!) {
    recentAcSubmissionList(username: $username, limit: $limit) {
      id
      title
      titleSlug
      timestamp
      lang
    }
    userContestRanking(username: $username) {
      attendedContestsCount
      rating
      globalRanking
      totalParticipants
      topPercentage
      badge {
        name
      }
    }
  }
`;

const SUBMISSIONS_QUERY = `
  query getRecentAcSubmissions($username: String!, $limit: Int!) {
    recentAcSubmissionList(username: $username, limit: $limit) {
      id
      title
      titleSlug
      timestamp
      lang
    }
  }
`;

const CONTEST_QUERY = `
  query getUserContestRanking($username: String!) {
    userContestRanking(username: $username) {
      attendedContestsCount
      rating
      globalRanking
      totalParticipants
      topPercentage
      badge {
        name
      }
    }
  }
`;

const QUESTION_QUERY = `
  query getQuestionMeta($titleSlug: String!) {
    question(titleSlug: $titleSlug) {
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
`;

const QUESTION_DETAILS_QUERY = `
  query getQuestionDetails($titleSlug: String!) {
    question(titleSlug: $titleSlug) {
      questionId
      questionFrontendId
      title
      titleSlug
      difficulty
      isPaidOnly
      content
      hints
      topicTags {
        name
        slug
      }
    }
  }
`;

export function parseSubmissionCalendar(rawJson: string | null | undefined): {
  dailyActivity: LeetCodeDailyActivity[];
  ok: boolean;
} {
  if (!rawJson) return { dailyActivity: [], ok: true };
  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return { dailyActivity: [], ok: false };
    }
    const dayMap = new Map<string, number>();
    for (const [tsStr, countVal] of Object.entries(parsed)) {
      const ms = Number(tsStr) * 1000;
      const count = Number(countVal);
      if (!Number.isFinite(ms) || ms <= 0 || !Number.isFinite(count) || count <= 0) continue;
      const date = new Date(ms).toISOString().slice(0, 10);
      dayMap.set(date, (dayMap.get(date) ?? 0) + Math.floor(count));
    }
    return {
      dailyActivity: Array.from(dayMap.entries())
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => a.date.localeCompare(b.date)),
      ok: true,
    };
  } catch {
    return { dailyActivity: [], ok: false };
  }
}

export function normalizeTopicStats(
  tagCounts?: {
    fundamental?: Array<{ tagName: string; tagSlug: string; problemsSolved: number }>;
    intermediate?: Array<{ tagName: string; tagSlug: string; problemsSolved: number }>;
    advanced?: Array<{ tagName: string; tagSlug: string; problemsSolved: number }>;
  } | null
): LeetCodeTopicStat[] {
  if (!tagCounts) return [];
  const merged = new Map<string, LeetCodeTopicStat>();
  const groups: Array<
    [
      'fundamental' | 'intermediate' | 'advanced',
      Array<{ tagName: string; tagSlug: string; problemsSolved: number }> | undefined,
    ]
  > = [
    ['fundamental', tagCounts.fundamental],
    ['intermediate', tagCounts.intermediate],
    ['advanced', tagCounts.advanced],
  ];

  for (const [category, list] of groups) {
    for (const item of list ?? []) {
      const slug = (item.tagSlug || item.tagName || '').trim().toLowerCase();
      if (!slug) continue;
      const solved = Math.max(0, Math.floor(Number(item.problemsSolved) || 0));
      const prev = merged.get(slug);
      if (!prev || solved > prev.problemsSolved) {
        merged.set(slug, {
          tagName: (item.tagName || slug).trim(),
          tagSlug: slug,
          problemsSolved: solved,
          category,
        });
      }
    }
  }

  return Array.from(merged.values()).sort((a, b) => b.problemsSolved - a.problemsSolved);
}

export async function fetchLeetCodeProfile(
  rawUsername: string,
  forceRefresh = false
): Promise<LeetCodeProfileData> {
  const username = rawUsername.trim();
  if (!username || !/^[a-zA-Z0-9_-]{1,40}$/.test(username)) {
    throw new Error('Please enter a valid LeetCode username.');
  }
  const cacheKey = username.toLowerCase();
  if (forceRefresh) {
    profileCache.delete(cacheKey);
  }
  return profileCache.getOrFetch(cacheKey, () => fetchLeetCodeProfileUncached(username));
}

async function fetchLeetCodeProfileUncached(username: string): Promise<LeetCodeProfileData> {
  const notes: string[] = [];

  interface ProfileResp {
    allQuestionsCount?: Array<{ difficulty: string; count: number }>;
    matchedUser?: {
      username: string;
      profile?: {
        realName?: string | null;
        userAvatar?: string | null;
        ranking?: number | null;
        reputation?: number | null;
      };
      submitStatsGlobal?: {
        acSubmissionNum?: Array<{ difficulty: string; count: number }>;
      };
      tagProblemCounts?: {
        fundamental?: Array<{ tagName: string; tagSlug: string; problemsSolved: number }>;
        intermediate?: Array<{ tagName: string; tagSlug: string; problemsSolved: number }>;
        advanced?: Array<{ tagName: string; tagSlug: string; problemsSolved: number }>;
      };
      userCalendar?: {
        streak: number;
        totalActiveDays: number;
        submissionCalendar: string;
      } | null;
    } | null;
  }

  interface ActivityContestResp {
    recentAcSubmissionList?: Array<{
      id: string;
      title: string;
      titleSlug: string;
      timestamp: string;
      lang?: string;
    }>;
    userContestRanking?: {
      attendedContestsCount: number;
      rating: number;
      globalRanking: number;
      totalParticipants: number;
      topPercentage: number;
      badge?: { name: string } | null;
    } | null;
  }

  // Batched 2-query parallel fetch (halves upstream GraphQL round trips from 4 to 2)
  const currentYear = new Date().getUTCFullYear();
  const [profileCombinedResult, activityCombinedResult] = await Promise.allSettled([
    queryLeetCode<ProfileResp>(PROFILE_AND_CALENDAR_QUERY, { username, year: currentYear }),
    queryLeetCode<ActivityContestResp>(ACTIVITY_AND_CONTEST_QUERY, { username, limit: 20 }),
  ]);

  let profileData: ProfileResp;
  if (profileCombinedResult.status === 'fulfilled') {
    profileData = profileCombinedResult.value;
  } else {
    profileData = await queryLeetCode<ProfileResp>(PROFILE_ONLY_QUERY, { username });
  }

  if (!profileData.matchedUser) {
    throw new Error(`LeetCode user "${username}" was not found or profile is unavailable.`);
  }

  const user = profileData.matchedUser;
  const acStats = user.submitStatsGlobal?.acSubmissionNum ?? [];
  const findCount = (arr: Array<{ difficulty: string; count: number }>, diff: string) =>
    Math.max(0, Math.floor(Number(arr.find((item) => item.difficulty === diff)?.count) || 0));

  const allQ = profileData.allQuestionsCount ?? [];
  const easySolved = findCount(acStats, 'Easy');
  const mediumSolved = findCount(acStats, 'Medium');
  const hardSolved = findCount(acStats, 'Hard');
  const reportedAll = findCount(acStats, 'All');
  const totalSolved = Math.max(reportedAll, easySolved + mediumSolved + hardSolved);

  const totalQuestions = {
    all: findCount(allQ, 'All'),
    easy: findCount(allQ, 'Easy'),
    medium: findCount(allQ, 'Medium'),
    hard: findCount(allQ, 'Hard'),
  };

  const topics = normalizeTopicStats(user.tagProblemCounts);
  const hasTopics = topics.length > 0;
  if (!hasTopics) {
    notes.push('Topic-wise breakdown is unavailable for this profile.');
  }

  let activityData: ActivityContestResp = {};
  if (activityCombinedResult.status === 'fulfilled') {
    activityData = activityCombinedResult.value;
  } else {
    const [subsRes, contestRes] = await Promise.allSettled([
      queryLeetCode<{ recentAcSubmissionList?: ActivityContestResp['recentAcSubmissionList'] }>(
        SUBMISSIONS_QUERY,
        { username, limit: 20 }
      ),
      queryLeetCode<{ userContestRanking?: ActivityContestResp['userContestRanking'] }>(
        CONTEST_QUERY,
        { username }
      ),
    ]);
    if (subsRes.status === 'fulfilled') {
      activityData.recentAcSubmissionList = subsRes.value.recentAcSubmissionList;
    }
    if (contestRes.status === 'fulfilled') {
      activityData.userContestRanking = contestRes.value.userContestRanking;
    }
  }

  let recentSubmissions: LeetCodeSubmissionItem[] = [];
  let hasSubmissions = false;
  if (Array.isArray(activityData.recentAcSubmissionList)) {
    hasSubmissions = true;
    const seenIds = new Set<string>();
    for (const sub of activityData.recentAcSubmissionList) {
      if (!sub?.titleSlug) continue;
      const idStr = String(sub.id || `${sub.titleSlug}-${sub.timestamp}`);
      if (seenIds.has(idStr)) continue;
      seenIds.add(idStr);
      recentSubmissions.push({
        id: idStr,
        title: sub.title || sub.titleSlug,
        titleSlug: sub.titleSlug,
        timestamp: Math.max(0, Number(sub.timestamp) || 0),
        lang: (sub.lang || 'unknown').trim(),
        statusDisplay: 'Accepted',
        url: `https://leetcode.com/problems/${sub.titleSlug}/`,
      });
    }
  } else {
    notes.push('Recent accepted submissions are not exposed or temporarily unavailable.');
  }

  let contest: LeetCodeContestInfo | null = null;
  let hasContest = false;
  if (activityData.userContestRanking) {
    const c = activityData.userContestRanking;
    hasContest = true;
    contest = {
      attendedContestsCount: Math.max(0, Number(c.attendedContestsCount) || 0),
      rating: typeof c.rating === 'number' && Number.isFinite(c.rating) ? Math.round(c.rating) : null,
      globalRanking:
        typeof c.globalRanking === 'number' && Number.isFinite(c.globalRanking)
          ? c.globalRanking
          : null,
      totalParticipants:
        typeof c.totalParticipants === 'number' && Number.isFinite(c.totalParticipants)
          ? c.totalParticipants
          : null,
      topPercentage:
        typeof c.topPercentage === 'number' && Number.isFinite(c.topPercentage)
          ? Number(c.topPercentage.toFixed(2))
          : null,
      badgeName: c.badge?.name ?? null,
    };
  } else {
    notes.push('Contest rating is unavailable (no rated contests attended or data hidden).');
  }

  let streak: number | null = null;
  let totalActiveDays: number | null = null;
  let dailyActivity: LeetCodeDailyActivity[] = [];
  let hasCalendar = false;

  if (user.userCalendar) {
    hasCalendar = true;
    streak =
      typeof user.userCalendar.streak === 'number' && Number.isFinite(user.userCalendar.streak)
        ? Math.max(0, user.userCalendar.streak)
        : null;
    totalActiveDays =
      typeof user.userCalendar.totalActiveDays === 'number' &&
      Number.isFinite(user.userCalendar.totalActiveDays)
        ? Math.max(0, user.userCalendar.totalActiveDays)
        : null;

    const calParsed = parseSubmissionCalendar(user.userCalendar.submissionCalendar);
    dailyActivity = calParsed.dailyActivity;
    if (!calParsed.ok) {
      notes.push('Submission calendar timestamp map could not be parsed.');
    }
  } else {
    notes.push('Daily activity calendar is unavailable for this account.');
  }

  return {
    username: user.username,
    realName: user.profile?.realName ?? null,
    avatar: user.profile?.userAvatar ?? null,
    ranking: user.profile?.ranking ?? null,
    reputation: user.profile?.reputation ?? null,
    totalSolved,
    easySolved,
    mediumSolved,
    hardSolved,
    totalQuestions,
    streak,
    totalActiveDays,
    topics,
    recentSubmissions,
    contest,
    dailyActivity,
    availability: {
      profile: true,
      submissions: hasSubmissions,
      topics: hasTopics,
      contest: hasContest,
      calendar: hasCalendar,
      notes,
    },
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchProblemMeta(titleSlug: string): Promise<LeetCodeProblemMeta | null> {
  const slug = titleSlug.trim().toLowerCase();
  if (!slug) return null;

  const cached = metaCache.get(slug);
  if (cached !== undefined) return cached;

  const data = await queryLeetCode<{
    question?: {
      questionId: string;
      questionFrontendId: string;
      title: string;
      titleSlug: string;
      difficulty: 'Easy' | 'Medium' | 'Hard';
      topicTags: Array<{ name: string; slug: string }>;
    } | null;
  }>(QUESTION_QUERY, { titleSlug: slug });

  if (!data.question) return null;

  const meta: LeetCodeProblemMeta = {
    ...data.question,
    url: `https://leetcode.com/problems/${data.question.titleSlug}/`,
  };
  metaCache.set(slug, meta);
  return meta;
}

export async function fetchProblemDetails(
  titleSlug: string
): Promise<LeetCodeProblemDetails | null> {
  const slug = titleSlug.trim().toLowerCase();
  if (!slug) return null;

  const cached = detailsCache.get(slug);
  if (cached !== undefined) return cached;

  const data = await queryLeetCode<{
    question?: {
      questionId: string;
      questionFrontendId: string;
      title: string;
      titleSlug: string;
      difficulty: 'Easy' | 'Medium' | 'Hard';
      isPaidOnly?: boolean;
      content?: string | null;
      hints?: string[] | null;
      topicTags: Array<{ name: string; slug: string }>;
    } | null;
  }>(QUESTION_DETAILS_QUERY, { titleSlug: slug });

  if (!data.question) return null;

  const details: LeetCodeProblemDetails = {
    questionId: data.question.questionId,
    questionFrontendId: data.question.questionFrontendId,
    title: data.question.title,
    titleSlug: data.question.titleSlug,
    difficulty: data.question.difficulty,
    topicTags: data.question.topicTags ?? [],
    url: `https://leetcode.com/problems/${data.question.titleSlug}/`,
    contentHtml: data.question.content ?? null,
    hints: data.question.hints ?? [],
    isPaidOnly: Boolean(data.question.isPaidOnly),
  };

  detailsCache.set(slug, details);
  metaCache.set(slug, {
    questionId: details.questionId,
    questionFrontendId: details.questionFrontendId,
    title: details.title,
    titleSlug: details.titleSlug,
    difficulty: details.difficulty,
    topicTags: details.topicTags,
    url: details.url,
  });

  return details;
}

export function matchesProblemTag(
  topicTags: Array<{ name: string; slug: string }> | string[],
  tagSlug: string,
  tagName?: string
): boolean {
  const targetSlug = tagSlug.trim().toLowerCase();
  const targetName = (tagName ?? '').trim().toLowerCase();
  if (!targetSlug && !targetName) return false;

  return topicTags.some((t) => {
    if (typeof t === 'string') {
      const norm = t.trim().toLowerCase();
      const asSlug = norm.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      return (targetSlug && (norm === targetSlug || asSlug === targetSlug)) || (targetName && norm === targetName);
    }
    const slug = t.slug.trim().toLowerCase();
    const name = t.name.trim().toLowerCase();
    return (targetSlug && slug === targetSlug) || (targetName && name === targetName);
  });
}

export async function filterSolvedProblemsByTag(params: {
  solvedSlugs: string[];
  tagSlug: string;
  tagName?: string;
  resolveMeta?: (slug: string) => Promise<LeetCodeProblemMeta | null>;
}): Promise<LeetCodeProblemMeta[]> {
  const { solvedSlugs, tagSlug, tagName, resolveMeta = fetchProblemMeta } = params;
  const uniqueSlugs = Array.from(
    new Set(
      solvedSlugs
        .map((s) => s.trim().toLowerCase())
        .filter((s) => /^[a-z0-9-]+$/.test(s))
    )
  ).slice(0, 600);

  const matched: LeetCodeProblemMeta[] = [];
  const batchSize = 12;

  for (let i = 0; i < uniqueSlugs.length; i += batchSize) {
    const chunk = uniqueSlugs.slice(i, i + batchSize);
    const settled = await Promise.allSettled(chunk.map((slug) => resolveMeta(slug)));
    for (const entry of settled) {
      if (entry.status !== 'fulfilled' || !entry.value) continue;
      if (matchesProblemTag(entry.value.topicTags ?? [], tagSlug, tagName)) {
        matched.push(entry.value);
      }
    }
  }

  return matched.sort((a, b) => {
    const na = Number(a.questionFrontendId);
    const nb = Number(b.questionFrontendId);
    if (Number.isFinite(na) && Number.isFinite(nb) && na !== nb) {
      return na - nb;
    }
    return a.title.localeCompare(b.title);
  });
}
