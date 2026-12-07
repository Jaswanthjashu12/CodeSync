import {
  buildSolutionFilename,
  formatSolutionWithHeader,
  resolveTopicFolder,
} from '../constants/folders';
import type {
  ActiveProblemContext,
  AdaptiveRoadmapResponse,
  CoachChatResponse,
  CodeReviewResult,
  CompanyPrepProfile,
  Difficulty,
  DSAIntelligenceReport,
  LeetCodeProfileData,
  MockInterviewQuestion,
  MockInterviewReport,
  PlacementReadinessReport,
  RecommendationsResponse,
  RevisionItem,
  RevisionPlanResponse,
  RoadmapDuration,
  SyncedSolutionRecord,
} from '../types';
import { apiFetch } from './api';
import {
  checkSolutionExistsInRepo,
  fetchGitHubSolvedSlugs,
  refreshGitHubActivity,
  refreshGitHubCommits,
  refreshGitHubRepos,
  uploadSolutionToGitHub,
} from './github';
import { fetchProblemMetadata, refreshLeetCodeProfile } from './leetcode';
import { fetchSolvedProblemsFromBrowserSession } from './leetcodeSession';
import {
  appendCodeReviewResult,
  appendMockInterviewReport,
  appendSyncedSolution,
  getAuthState,
  getLocalValue,
  getSettings,
  reconcileSyncedSolutionsWithRepo,
  setLocalValue,
} from './storage';

export async function refreshRecommendations(
  profileOverride?: LeetCodeProfileData | null
): Promise<RecommendationsResponse> {
  const [auth, settings, cachedProfile, repos, commits, synced, attempts, dsaReport] = await Promise.all([
    getAuthState(),
    getSettings(),
    profileOverride !== undefined ? Promise.resolve(profileOverride) : getLocalValue('leetcodeProfile'),
    getLocalValue('githubRepos'),
    getLocalValue('githubCommits'),
    getLocalValue('syncedSolutions'),
    getLocalValue('attemptTelemetry'),
    getLocalValue('dsaReport'),
  ]);

  const response = await apiFetch<RecommendationsResponse>('/api/recommendations', {
    method: 'POST',
    body: {
      leetcode: cachedProfile,
      github: {
        connected: auth.connected,
        login: auth.user?.login,
        repoCount: repos?.length ?? 0,
        recentCommitsCount: commits?.length ?? 0,
        syncedSolutionsCount: synced?.length ?? 0,
        syncedSlugs: (synced ?? []).map((s) => s.titleSlug),
        selectedRepo: settings.selectedRepoFullName || undefined,
      },
      attempts: attempts ?? [],
      dsaReport,
    },
  });

  await setLocalValue('recommendations', response);
  return response;
}

export async function askAICoach(
  question: string,
  history: Array<{ role: 'user' | 'assistant'; text: string }> = []
): Promise<CoachChatResponse> {
  const [auth, cachedProfile, repos, commits, synced, attempts, revisionPlan, roadmapProgress, dsaReport, activeProblem] =
    await Promise.all([
      getAuthState(),
      getLocalValue('leetcodeProfile'),
      getLocalValue('githubRepos'),
      getLocalValue('githubCommits'),
      getLocalValue('syncedSolutions'),
      getLocalValue('attemptTelemetry'),
      getLocalValue('revisionPlan'),
      getLocalValue('roadmapProgress'),
      getLocalValue('dsaReport'),
      getLocalValue('activeProblem'),
    ]);

  return apiFetch<CoachChatResponse>('/api/recommendations/chat', {
    method: 'POST',
    body: {
      question,
      history: history.slice(-6),
      leetcode: cachedProfile,
      github: {
        connected: auth.connected,
        login: auth.user?.login,
        repoCount: repos?.length ?? 0,
        recentCommitsCount: commits?.length ?? 0,
        syncedSolutionsCount: synced?.length ?? 0,
        syncedSlugs: (synced ?? []).map((s) => s.titleSlug),
      },
      attempts: attempts ?? [],
      revisionItems: revisionPlan?.items ?? [],
      completedLessonsCount: roadmapProgress?.completedLessonIds?.length ?? 0,
      dsaReport,
      activeProblemTitle: activeProblem?.title,
    },
  });
}

export async function collectAllKnownSolvedSlugs(options?: {
  forceLiveCheck?: boolean;
}): Promise<string[]> {
  const [auth, settings, cachedSlugs, cachedProfile, synced, attempts] = await Promise.all([
    getAuthState(),
    getSettings(),
    getLocalValue('solvedProblemSlugs'),
    getLocalValue('leetcodeProfile'),
    getLocalValue('syncedSolutions'),
    getLocalValue('attemptTelemetry'),
  ]);

  const slugSet = new Set<string>();
  const addAll = (list?: Array<string | null | undefined>) => {
    for (const item of list ?? []) {
      const cleaned = (item ?? '').trim().toLowerCase();
      if (cleaned) slugSet.add(cleaned);
    }
  };

  addAll(cachedSlugs ?? []);
  addAll(cachedProfile?.recentSubmissions?.map((s) => s.titleSlug));
  addAll(synced?.map((s) => s.titleSlug));
  addAll(attempts?.filter((a) => a.solved).map((a) => a.titleSlug));

  const shouldCheckLive = Boolean(options?.forceLiveCheck) || (cachedSlugs?.length ?? 0) === 0;
  if (shouldCheckLive) {
    try {
      const browserSolved = await fetchSolvedProblemsFromBrowserSession();
      if (browserSolved.problems.length > 0) {
        addAll(browserSolved.problems.map((p) => p.titleSlug));
      }
    } catch {
      // Best effort: ignore when LeetCode session cookie is unavailable
    }

    if (auth.connected && settings.selectedRepoOwner && settings.selectedRepoName) {
      try {
        const ghSlugs = await fetchGitHubSolvedSlugs({
          owner: settings.selectedRepoOwner,
          repo: settings.selectedRepoName,
          branch: settings.selectedRepoBranch || undefined,
        });
        addAll(ghSlugs);
      } catch {
        // Best effort: ignore transient GitHub repo read errors
      }
    }
  }

  const merged = Array.from(slugSet).sort();
  if (merged.length > 0) {
    await setLocalValue('solvedProblemSlugs', merged).catch(() => undefined);
  }
  return merged;
}

export async function fetchAdaptiveRoadmapPreview(
  durationDays: RoadmapDuration
): Promise<AdaptiveRoadmapResponse> {
  const [cachedProfile, attempts, dsaReport, solvedSlugs] = await Promise.all([
    getLocalValue('leetcodeProfile'),
    getLocalValue('attemptTelemetry'),
    getLocalValue('dsaReport'),
    collectAllKnownSolvedSlugs({ forceLiveCheck: false }),
  ]);

  return apiFetch<AdaptiveRoadmapResponse>('/api/learning/roadmap', {
    method: 'POST',
    body: {
      durationDays,
      leetcode: cachedProfile,
      attempts: attempts ?? [],
      dsaReport,
      solvedSlugs,
    },
  });
}

export async function refreshAdaptiveRoadmap(
  durationDays: RoadmapDuration,
  options?: { forceSolvedSync?: boolean }
): Promise<AdaptiveRoadmapResponse> {
  const [cachedProfile, attempts, dsaReport, solvedSlugs] = await Promise.all([
    getLocalValue('leetcodeProfile'),
    getLocalValue('attemptTelemetry'),
    getLocalValue('dsaReport'),
    collectAllKnownSolvedSlugs({ forceLiveCheck: options?.forceSolvedSync ?? true }),
  ]);

  const roadmap = await apiFetch<AdaptiveRoadmapResponse>('/api/learning/roadmap', {
    method: 'POST',
    body: {
      durationDays,
      leetcode: cachedProfile,
      attempts: attempts ?? [],
      dsaReport,
      solvedSlugs,
    },
  });
  await setLocalValue('adaptiveRoadmap', roadmap);
  return roadmap;
}

export async function refreshRevisionPlan(): Promise<RevisionPlanResponse> {
  const [existing, attempts, cachedProfile, dsaReport] = await Promise.all([
    getLocalValue('revisionPlan'),
    getLocalValue('attemptTelemetry'),
    getLocalValue('leetcodeProfile'),
    getLocalValue('dsaReport'),
  ]);

  const plan = await apiFetch<RevisionPlanResponse>('/api/revision/plan', {
    method: 'POST',
    body: {
      existingItems: existing?.items ?? [],
      attempts: attempts ?? [],
      leetcode: cachedProfile,
      dsaReport,
    },
  });
  await setLocalValue('revisionPlan', plan);
  return plan;
}

export async function completeRevisionReview(
  item: RevisionItem,
  solvedIndependently: boolean
): Promise<RevisionPlanResponse> {
  const updatedItem = await apiFetch<RevisionItem>('/api/revision/complete', {
    method: 'POST',
    body: { item, solvedIndependently },
  });

  const existing = await getLocalValue('revisionPlan');
  const nextItems = (existing?.items ?? []).map((it) =>
    it.id === updatedItem.id ? updatedItem : it
  );
  const nowMs = Date.now();
  const nextPlan: RevisionPlanResponse = {
    generatedAt: new Date().toISOString(),
    dueTodayCount: nextItems.filter((i) => new Date(i.nextDueAt).getTime() <= nowMs).length,
    masteredCount: nextItems.filter((i) => i.intervalDays >= 14 && i.repetitionCount >= 2).length,
    upcomingCount: nextItems.filter((i) => new Date(i.nextDueAt).getTime() > nowMs).length,
    items: nextItems.sort(
      (a, b) => new Date(a.nextDueAt).getTime() - new Date(b.nextDueAt).getTime()
    ),
  };
  await setLocalValue('revisionPlan', nextPlan);
  return nextPlan;
}

export async function refreshCompanyPrep(): Promise<CompanyPrepProfile[]> {
  const solvedSlugs = await collectAllKnownSolvedSlugs({ forceLiveCheck: false });
  const res = await apiFetch<{ companies: CompanyPrepProfile[] }>('/api/companies', {
    method: 'POST',
    body: { solvedSlugs },
  });
  await setLocalValue('companyProfiles', res.companies);
  return res.companies;
}

export async function startMockInterview(params: {
  company: string;
  difficulty: Difficulty | 'Mixed';
  excludeSlugs?: string[];
}): Promise<MockInterviewQuestion> {
  const res = await apiFetch<{ question: MockInterviewQuestion }>('/api/interview/start', {
    method: 'POST',
    body: params,
  });
  return res.question;
}

export async function submitMockInterview(params: {
  question: MockInterviewQuestion;
  code: string;
  language: string;
  explanation: string;
  hintsUsed: number;
}): Promise<MockInterviewReport> {
  const res = await apiFetch<{ report: MockInterviewReport }>('/api/interview/evaluate', {
    method: 'POST',
    body: params,
  });
  await appendMockInterviewReport(res.report);
  return res.report;
}

export async function refreshPlacementReadiness(): Promise<PlacementReadinessReport> {
  const [lc, attempts, dsaReport, mockInterviews, revisionPlan, synced] = await Promise.all([
    getLocalValue('leetcodeProfile'),
    getLocalValue('attemptTelemetry'),
    getLocalValue('dsaReport'),
    getLocalValue('mockInterviewHistory'),
    getLocalValue('revisionPlan'),
    getLocalValue('syncedSolutions'),
  ]);
  const report = await apiFetch<PlacementReadinessReport>('/api/readiness/analyze', {
    method: 'POST',
    body: {
      leetcode: lc,
      attempts: attempts ?? [],
      dsaReport,
      mockInterviews: mockInterviews ?? [],
      revisionPlan,
      syncedCount: synced?.length ?? 0,
    },
  });
  await setLocalValue('placementReadiness', report);
  return report;
}

export async function refreshDSAIntelligenceReport(): Promise<DSAIntelligenceReport> {
  const [cachedProfile, attempts, synced] = await Promise.all([
    getLocalValue('leetcodeProfile'),
    getLocalValue('attemptTelemetry'),
    getLocalValue('syncedSolutions'),
  ]);

  const report = await apiFetch<DSAIntelligenceReport>('/api/intelligence/analyze', {
    method: 'POST',
    body: {
      leetcode: cachedProfile,
      attempts: attempts ?? [],
      syncedCount: synced?.length ?? 0,
    },
  });

  await setLocalValue('dsaReport', report);
  return report;
}

export async function runCodeReview(params: {
  code: string;
  language: string;
  problemTitle?: string;
  sampleInput?: string;
}): Promise<CodeReviewResult> {
  const result = await apiFetch<CodeReviewResult>('/api/code-review', {
    method: 'POST',
    body: params,
  });
  await appendCodeReviewResult(result);
  return result;
}

let inFlightDashboardSync: Promise<{ errors: string[] }> | null = null;
const inFlightUploads = new Map<string, Promise<SyncedSolutionRecord>>();

export async function syncAllDashboardData(options?: {
  forceRefresh?: boolean;
}): Promise<{
  errors: string[];
}> {
  if (inFlightDashboardSync) {
    return inFlightDashboardSync;
  }

  inFlightDashboardSync = (async () => {
    const errors: string[] = [];
    const [settings, auth] = await Promise.all([getSettings(), getAuthState()]);

    let latestProfile: LeetCodeProfileData | null = await getLocalValue('leetcodeProfile');

    if (settings.leetcodeUsername.trim()) {
      try {
        latestProfile = await refreshLeetCodeProfile(
          settings.leetcodeUsername,
          Boolean(options?.forceRefresh)
        );
      } catch (err) {
        errors.push(err instanceof Error ? err.message : 'Failed to refresh LeetCode data.');
      }
    }

    if (auth.connected && auth.sessionToken) {
      const repoOwner = settings.selectedRepoOwner || undefined;
      const repoName = settings.selectedRepoName || undefined;

      const ghResults = await Promise.allSettled([
        refreshGitHubRepos(),
        refreshGitHubCommits(repoOwner && repoName ? { owner: repoOwner, repo: repoName } : undefined),
        refreshGitHubActivity(),
        repoOwner && repoName
          ? fetchGitHubSolvedSlugs({
              owner: repoOwner,
              repo: repoName,
              branch: settings.selectedRepoBranch || undefined,
            }).then((slugs) =>
              reconcileSyncedSolutionsWithRepo(`${repoOwner}/${repoName}`, slugs)
            )
          : Promise.resolve([]),
      ]);

      for (const res of ghResults) {
        if (res.status === 'rejected') {
          errors.push(res.reason instanceof Error ? res.reason.message : 'GitHub sync error.');
        }
      }
    }

    try {
      await Promise.all([
        refreshRecommendations(latestProfile),
        refreshDSAIntelligenceReport(),
        collectAllKnownSolvedSlugs({ forceLiveCheck: true }),
      ]);
      const existingRoadmap = await getLocalValue('adaptiveRoadmap');
      if (existingRoadmap?.durationDays) {
        await refreshAdaptiveRoadmap(existingRoadmap.durationDays, { forceSolvedSync: false });
      }
    } catch (err) {
      errors.push(err instanceof Error ? err.message : 'Failed to update AI recommendations.');
    }

    await setLocalValue('lastSyncAt', new Date().toISOString());
    await setLocalValue('lastError', errors.length > 0 ? errors.join(' | ') : null);

    return { errors };
  })().finally(() => {
    inFlightDashboardSync = null;
  });

  return inFlightDashboardSync;
}

export async function evaluateProblemContext(payload: {
  title: string;
  titleSlug: string;
  questionFrontendId?: string;
  difficulty?: Difficulty;
  topicTags?: string[];
  language: string;
  code: string;
  accepted: boolean;
  runtime?: string;
  memory?: string;
}): Promise<ActiveProblemContext> {
  const [settings, auth] = await Promise.all([getSettings(), getAuthState()]);

  let title = payload.title;
  let difficulty = payload.difficulty;
  let questionFrontendId = payload.questionFrontendId;
  let topicTags = payload.topicTags ?? [];

  if (!difficulty || topicTags.length === 0 || !questionFrontendId) {
    const meta = await fetchProblemMetadata(payload.titleSlug);
    if (meta) {
      title = meta.title || title;
      difficulty = meta.difficulty || difficulty;
      questionFrontendId = meta.questionFrontendId || questionFrontendId;
      if (meta.topicTags?.length) {
        topicTags = meta.topicTags.map((t) => t.name);
      }
    }
  }

  const suggestedFolder = resolveTopicFolder(topicTags, settings.rootFolder);
  const suggestedFilename = buildSolutionFilename({
    questionFrontendId,
    titleSlug: payload.titleSlug,
    language: payload.language,
  });
  const targetPath = `${suggestedFolder}/${suggestedFilename}`;

  let context: ActiveProblemContext = {
    title,
    titleSlug: payload.titleSlug,
    questionFrontendId,
    difficulty,
    topicTags,
    language: payload.language,
    code: payload.code,
    accepted: payload.accepted,
    runtime: payload.runtime,
    memory: payload.memory,
    detectedAt: Date.now(),
    syncState: payload.accepted ? 'checking' : 'idle',
    suggestedFolder,
    suggestedFilename,
    existingPath: null,
    existingHtmlUrl: null,
    lastError: null,
  };

  await setLocalValue('activeProblem', context);

  if (
    auth.connected &&
    settings.selectedRepoOwner &&
    settings.selectedRepoName
  ) {
    try {
      const check = await checkSolutionExistsInRepo({
        owner: settings.selectedRepoOwner,
        repo: settings.selectedRepoName,
        path: targetPath,
        folder: suggestedFolder,
        slug: payload.titleSlug,
      });

      if (check.exists) {
        context = {
          ...context,
          syncState: 'synced',
          existingPath: check.matchedPath,
          existingHtmlUrl: check.htmlUrl,
        };
      } else {
        context = {
          ...context,
          syncState: payload.accepted ? 'ready' : 'idle',
        };
      }
    } catch (err) {
      context = {
        ...context,
        syncState: payload.accepted ? 'ready' : 'error',
        lastError: err instanceof Error ? err.message : 'Unable to check repository.',
      };
    }
  } else {
    context = {
      ...context,
      syncState: payload.accepted ? 'ready' : 'idle',
    };
  }

  await setLocalValue('activeProblem', context);
  return context;
}

export async function uploadProblemToGitHub(params: {
  problem: ActiveProblemContext;
  owner?: string;
  repo?: string;
  branch?: string;
  folder?: string;
  filename?: string;
  commitMessage?: string;
  codeOverride?: string;
}): Promise<SyncedSolutionRecord> {
  const settings = await getSettings();
  const owner = params.owner || settings.selectedRepoOwner;
  const repo = params.repo || settings.selectedRepoName;
  const branch = params.branch || settings.selectedRepoBranch || undefined;

  if (!owner || !repo) {
    throw new Error('Select a target GitHub repository in Settings before uploading.');
  }

  const folder = (params.folder || params.problem.suggestedFolder).replace(/^\/+|\/+$/g, '');
  const filename = (params.filename || params.problem.suggestedFilename).replace(/^\/+/, '');
  const filePath = `${folder}/${filename}`;
  const rawCode = params.codeOverride ?? params.problem.code;

  if (!rawCode.trim() || rawCode.trim().length < 15) {
    throw new Error('Solution code appears empty or incomplete; aborting GitHub upload.');
  }

  const uploadLockKey = `${owner.toLowerCase()}/${repo.toLowerCase()}/${filePath.toLowerCase()}`;
  const activeUpload = inFlightUploads.get(uploadLockKey);
  if (activeUpload) {
    return activeUpload;
  }

  const uploadTask = (async () => {
    await setLocalValue('activeProblem', {
      ...params.problem,
      syncState: 'uploading',
      lastError: null,
    });

    try {
      const formattedContent = formatSolutionWithHeader({
        title: params.problem.title,
        titleSlug: params.problem.titleSlug,
        difficulty: params.problem.difficulty,
        language: params.problem.language,
        code: rawCode,
        includeHeader: settings.includeProblemHeaderComment,
      });

      const commitMessage =
        params.commitMessage?.trim() ||
        `Solve ${params.problem.questionFrontendId ? `${params.problem.questionFrontendId}. ` : ''}${
          params.problem.title
        } (${params.problem.language})`;

      const uploaded = await uploadSolutionToGitHub({
        owner,
        repo,
        path: filePath,
        content: formattedContent,
        commitMessage,
        branch,
      });

      const record: SyncedSolutionRecord = {
        id: `${owner}/${repo}:${uploaded.path}`,
        title: params.problem.title,
        titleSlug: params.problem.titleSlug,
        questionFrontendId: params.problem.questionFrontendId,
        difficulty: params.problem.difficulty,
        topicTags: params.problem.topicTags,
        language: params.problem.language,
        repoFullName: `${owner}/${repo}`,
        filePath: uploaded.path,
        htmlUrl: uploaded.htmlUrl,
        commitSha: uploaded.commitSha,
        syncedAt: new Date().toISOString(),
      };

      await appendSyncedSolution(record);
      await setLocalValue('activeProblem', {
        ...params.problem,
        syncState: 'synced',
        existingPath: uploaded.path,
        existingHtmlUrl: uploaded.htmlUrl,
        suggestedFolder: folder,
        suggestedFilename: filename,
        lastError: null,
      });

      // Refresh recent commits & AI recommendations in background
      refreshGitHubCommits({ owner, repo }).catch(() => undefined);
      refreshRecommendations().catch(() => undefined);

      return record;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'GitHub upload failed.';
      await setLocalValue('activeProblem', {
        ...params.problem,
        syncState: 'error',
        lastError: message,
      });
      throw err;
    }
  })().finally(() => {
    inFlightUploads.delete(uploadLockKey);
  });

  inFlightUploads.set(uploadLockKey, uploadTask);
  return uploadTask;
}
