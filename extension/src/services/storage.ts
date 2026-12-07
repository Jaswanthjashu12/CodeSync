import { DEFAULT_ROOT_FOLDER } from '../constants/folders';
import type {
  ActiveProblemContext,
  AdaptiveRoadmapResponse,
  AuthState,
  CodeReviewResult,
  CompanyPrepProfile,
  Difficulty,
  DSAIntelligenceReport,
  ExtensionSettings,
  GitHubActivityData,
  GitHubCommit,
  GitHubIntelligenceReport,
  GitHubRepo,
  LeetCodeProfileData,
  MockInterviewReport,
  PlacementReadinessReport,
  ProblemAttemptTelemetry,
  RecommendationsResponse,
  RevisionPlanResponse,
  RoadmapProgressState,
  SubmissionOutcome,
  SyncedSolutionRecord,
} from '../types';

export const DEFAULT_SETTINGS: ExtensionSettings = {
  backendUrl: 'https://codesync-ql9v.onrender.com',
  leetcodeUsername: '',
  selectedRepoFullName: '',
  selectedRepoOwner: '',
  selectedRepoName: '',
  selectedRepoBranch: 'main',
  rootFolder: DEFAULT_ROOT_FOLDER,
  enableSolutionUpload: false,
  autoUploadOnAccept: true,
  includeProblemHeaderComment: true,
  includePrivateReposInOAuth: false,
  autoRefreshMinutes: 30,
  geminiApiKey: '',
};

export const DEFAULT_AUTH_STATE: AuthState = {
  connected: false,
  sessionToken: null,
  user: null,
  scopes: [],
  authMethod: null,
};

export interface LocalStoreShape {
  auth: AuthState;
  leetcodeProfile: LeetCodeProfileData | null;
  githubRepos: GitHubRepo[];
  githubLanguages: Array<{ name: string; count: number }>;
  githubCommits: GitHubCommit[];
  githubActivity: GitHubActivityData | null;
  githubIntelligence: GitHubIntelligenceReport | null;
  recommendations: RecommendationsResponse | null;
  dsaReport: DSAIntelligenceReport | null;
  attemptTelemetry: ProblemAttemptTelemetry[];
  codeReviewHistory: CodeReviewResult[];
  adaptiveRoadmap: AdaptiveRoadmapResponse | null;
  roadmapProgress: RoadmapProgressState;
  revisionPlan: RevisionPlanResponse | null;
  mockInterviewHistory: MockInterviewReport[];
  companyProfiles: CompanyPrepProfile[];
  placementReadiness: PlacementReadinessReport | null;
  activeProblem: ActiveProblemContext | null;
  syncedSolutions: SyncedSolutionRecord[];
  solvedProblemSlugs: string[];
  lastSyncAt: string | null;
  lastError: string | null;
}

const STORAGE_KEYS = {
  settings: 'codesync_settings',
  auth: 'codesync_auth',
  leetcodeProfile: 'codesync_leetcode_profile',
  githubRepos: 'codesync_github_repos',
  githubLanguages: 'codesync_github_languages',
  githubCommits: 'codesync_github_commits',
  githubActivity: 'codesync_github_activity',
  githubIntelligence: 'codesync_github_intelligence',
  recommendations: 'codesync_recommendations',
  dsaReport: 'codesync_dsa_report',
  attemptTelemetry: 'codesync_attempt_telemetry',
  codeReviewHistory: 'codesync_code_review_history',
  adaptiveRoadmap: 'codesync_adaptive_roadmap',
  roadmapProgress: 'codesync_roadmap_progress',
  revisionPlan: 'codesync_revision_plan',
  mockInterviewHistory: 'codesync_mock_interviews',
  companyProfiles: 'codesync_company_profiles',
  placementReadiness: 'codesync_placement_readiness',
  activeProblem: 'codesync_active_problem',
  syncedSolutions: 'codesync_synced_solutions',
  solvedProblemSlugs: 'codesync_solved_problem_slugs',
  lastSyncAt: 'codesync_last_sync_at',
  lastError: 'codesync_last_error',
} as const;

export async function getSettings(): Promise<ExtensionSettings> {
  const result = await chrome.storage.sync.get(STORAGE_KEYS.settings);
  const stored = result[STORAGE_KEYS.settings] as Partial<ExtensionSettings> | undefined;
  const merged = { ...DEFAULT_SETTINGS, ...(stored ?? {}) };
  if (
    !merged.backendUrl ||
    merged.backendUrl === 'http://localhost:4000' ||
    merged.backendUrl === 'http://localhost:5000'
  ) {
    merged.backendUrl = 'https://codesync-ql9v.onrender.com';
  }
  return merged;
}

export async function saveSettings(
  patch: Partial<ExtensionSettings>
): Promise<ExtensionSettings> {
  const current = await getSettings();
  const next: ExtensionSettings = { ...current, ...patch };
  await chrome.storage.sync.set({ [STORAGE_KEYS.settings]: next });
  return next;
}

export async function getAuthState(): Promise<AuthState> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.auth);
  const stored = result[STORAGE_KEYS.auth] as Partial<AuthState> | undefined;
  return { ...DEFAULT_AUTH_STATE, ...(stored ?? {}) };
}

export async function saveAuthState(auth: AuthState): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.auth]: auth });
}

export async function getLocalValue<K extends keyof LocalStoreShape>(
  key: K
): Promise<LocalStoreShape[K] | null> {
  const storageKey = STORAGE_KEYS[key];
  const result = await chrome.storage.local.get(storageKey);
  return (result[storageKey] as LocalStoreShape[K] | undefined) ?? null;
}

export async function setLocalValue<K extends keyof LocalStoreShape>(
  key: K,
  value: LocalStoreShape[K]
): Promise<void> {
  const storageKey = STORAGE_KEYS[key];
  const existing = await chrome.storage.local.get(storageKey);
  if (
    existing[storageKey] !== undefined &&
    JSON.stringify(existing[storageKey]) === JSON.stringify(value)
  ) {
    return;
  }
  await chrome.storage.local.set({ [storageKey]: value });
}

export async function clearGitHubData(): Promise<void> {
  await chrome.storage.local.remove([
    STORAGE_KEYS.githubRepos,
    STORAGE_KEYS.githubLanguages,
    STORAGE_KEYS.githubCommits,
    STORAGE_KEYS.githubActivity,
    STORAGE_KEYS.githubIntelligence,
  ]);
}

export async function getAllDashboardState(): Promise<{
  settings: ExtensionSettings;
  state: LocalStoreShape;
}> {
  const [settings, localRaw] = await Promise.all([
    getSettings(),
    chrome.storage.local.get([
      STORAGE_KEYS.auth,
      STORAGE_KEYS.leetcodeProfile,
      STORAGE_KEYS.githubRepos,
      STORAGE_KEYS.githubLanguages,
      STORAGE_KEYS.githubCommits,
      STORAGE_KEYS.githubActivity,
      STORAGE_KEYS.githubIntelligence,
      STORAGE_KEYS.recommendations,
      STORAGE_KEYS.dsaReport,
      STORAGE_KEYS.attemptTelemetry,
      STORAGE_KEYS.codeReviewHistory,
      STORAGE_KEYS.adaptiveRoadmap,
      STORAGE_KEYS.roadmapProgress,
      STORAGE_KEYS.revisionPlan,
      STORAGE_KEYS.mockInterviewHistory,
      STORAGE_KEYS.companyProfiles,
      STORAGE_KEYS.placementReadiness,
      STORAGE_KEYS.activeProblem,
      STORAGE_KEYS.syncedSolutions,
      STORAGE_KEYS.solvedProblemSlugs,
      STORAGE_KEYS.lastSyncAt,
      STORAGE_KEYS.lastError,
    ]),
  ]);

  return {
    settings,
    state: {
      auth: { ...DEFAULT_AUTH_STATE, ...(localRaw[STORAGE_KEYS.auth] ?? {}) },
      leetcodeProfile: localRaw[STORAGE_KEYS.leetcodeProfile] ?? null,
      githubRepos: safeArray(localRaw[STORAGE_KEYS.githubRepos]),
      githubLanguages: safeArray(localRaw[STORAGE_KEYS.githubLanguages]),
      githubCommits: safeArray(localRaw[STORAGE_KEYS.githubCommits]),
      githubActivity: localRaw[STORAGE_KEYS.githubActivity] ?? null,
      githubIntelligence: localRaw[STORAGE_KEYS.githubIntelligence] ?? null,
      recommendations: localRaw[STORAGE_KEYS.recommendations] ?? null,
      dsaReport: localRaw[STORAGE_KEYS.dsaReport] ?? null,
      attemptTelemetry: safeArray(localRaw[STORAGE_KEYS.attemptTelemetry]),
      codeReviewHistory: safeArray(localRaw[STORAGE_KEYS.codeReviewHistory]),
      adaptiveRoadmap: localRaw[STORAGE_KEYS.adaptiveRoadmap] ?? null,
      roadmapProgress:
        localRaw[STORAGE_KEYS.roadmapProgress] &&
        typeof localRaw[STORAGE_KEYS.roadmapProgress] === 'object'
          ? {
              durationDays: 60,
              completedLessonIds: [],
              completedDays: [],
              quizScores: {},
              ...localRaw[STORAGE_KEYS.roadmapProgress],
            }
          : {
              durationDays: 60,
              completedLessonIds: [],
              completedDays: [],
              quizScores: {},
            },
      revisionPlan: localRaw[STORAGE_KEYS.revisionPlan] ?? null,
      mockInterviewHistory: safeArray(localRaw[STORAGE_KEYS.mockInterviewHistory]),
      companyProfiles: safeArray(localRaw[STORAGE_KEYS.companyProfiles]),
      placementReadiness: localRaw[STORAGE_KEYS.placementReadiness] ?? null,
      activeProblem: localRaw[STORAGE_KEYS.activeProblem] ?? null,
      syncedSolutions: safeArray(localRaw[STORAGE_KEYS.syncedSolutions]),
      solvedProblemSlugs: safeArray(localRaw[STORAGE_KEYS.solvedProblemSlugs]),
      lastSyncAt: localRaw[STORAGE_KEYS.lastSyncAt] ?? null,
      lastError: localRaw[STORAGE_KEYS.lastError] ?? null,
    },
  };
}

export interface PopupStoreShape {
  auth: AuthState;
  leetcodeProfile: LeetCodeProfileData | null;
  githubRepos: GitHubRepo[];
  recommendations: RecommendationsResponse | null;
  activeProblem: ActiveProblemContext | null;
  syncedSolutions: SyncedSolutionRecord[];
  solvedProblemSlugs: string[];
  lastSyncAt: string | null;
  lastError: string | null;
}

export const POPUP_STORAGE_KEY_NAMES: ReadonlySet<string> = new Set([
  STORAGE_KEYS.settings,
  STORAGE_KEYS.auth,
  STORAGE_KEYS.leetcodeProfile,
  STORAGE_KEYS.githubRepos,
  STORAGE_KEYS.recommendations,
  STORAGE_KEYS.activeProblem,
  STORAGE_KEYS.syncedSolutions,
  STORAGE_KEYS.solvedProblemSlugs,
  STORAGE_KEYS.lastSyncAt,
  STORAGE_KEYS.lastError,
]);

function safeArray<T>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

export async function getPopupState(): Promise<{
  settings: ExtensionSettings;
  state: PopupStoreShape;
}> {
  const [settings, localRaw] = await Promise.all([
    getSettings(),
    chrome.storage.local.get([
      STORAGE_KEYS.auth,
      STORAGE_KEYS.leetcodeProfile,
      STORAGE_KEYS.githubRepos,
      STORAGE_KEYS.recommendations,
      STORAGE_KEYS.activeProblem,
      STORAGE_KEYS.syncedSolutions,
      STORAGE_KEYS.solvedProblemSlugs,
      STORAGE_KEYS.lastSyncAt,
      STORAGE_KEYS.lastError,
    ]),
  ]);

  return {
    settings,
    state: {
      auth: { ...DEFAULT_AUTH_STATE, ...(localRaw[STORAGE_KEYS.auth] ?? {}) },
      leetcodeProfile: localRaw[STORAGE_KEYS.leetcodeProfile] ?? null,
      githubRepos: safeArray<GitHubRepo>(localRaw[STORAGE_KEYS.githubRepos]),
      recommendations: localRaw[STORAGE_KEYS.recommendations] ?? null,
      activeProblem: localRaw[STORAGE_KEYS.activeProblem] ?? null,
      syncedSolutions: safeArray<SyncedSolutionRecord>(localRaw[STORAGE_KEYS.syncedSolutions]),
      solvedProblemSlugs: safeArray<string>(localRaw[STORAGE_KEYS.solvedProblemSlugs]),
      lastSyncAt: localRaw[STORAGE_KEYS.lastSyncAt] ?? null,
      lastError: localRaw[STORAGE_KEYS.lastError] ?? null,
    },
  };
}

export async function appendSyncedSolution(
  record: SyncedSolutionRecord
): Promise<SyncedSolutionRecord[]> {
  const existing = (await getLocalValue('syncedSolutions')) ?? [];
  const normSlug = record.titleSlug.trim().toLowerCase();
  const filtered = existing.filter(
    (item) => item.titleSlug.trim().toLowerCase() !== normSlug
  );
  const updated = [{ ...record, titleSlug: normSlug }, ...filtered].slice(0, 2500);
  await setLocalValue('syncedSolutions', updated);
  return updated;
}

export async function reconcileSyncedSolutionsWithRepo(
  repoFullName: string,
  liveRepoSlugs: string[]
): Promise<SyncedSolutionRecord[]> {
  const existing = (await getLocalValue('syncedSolutions')) ?? [];
  const targetRepo = repoFullName.trim().toLowerCase();
  const liveSet = new Set(liveRepoSlugs.map((s) => s.trim().toLowerCase()).filter(Boolean));
  const seen = new Set<string>();
  const cleaned: SyncedSolutionRecord[] = [];

  for (const item of existing) {
    const slug = item.titleSlug.trim().toLowerCase();
    if (!slug || seen.has(slug)) continue;
    const itemRepo = item.repoFullName.trim().toLowerCase();
    if (targetRepo && itemRepo !== targetRepo) continue;
    if (liveSet.size > 0 && !liveSet.has(slug)) continue;
    seen.add(slug);
    cleaned.push({ ...item, titleSlug: slug });
  }

  // Add stubs for solved slugs present in GitHub repo that weren't in local syncedSolutions yet
  for (const slug of liveSet) {
    if (seen.has(slug)) continue;
    seen.add(slug);
    const title = slug
      .split('-')
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
      .join(' ');
    cleaned.push({
      id: `${repoFullName}:${slug}`,
      title: title || slug,
      titleSlug: slug,
      topicTags: [],
      language: 'java',
      repoFullName,
      filePath: slug,
      htmlUrl: `https://github.com/${repoFullName}`,
      commitSha: 'synced',
      syncedAt: new Date().toISOString(),
    });
  }

  const trimmed = cleaned.slice(0, 2500);
  await setLocalValue('syncedSolutions', trimmed);
  return trimmed;
}

export async function recordProblemAttempt(params: {
  titleSlug: string;
  title: string;
  difficulty?: Difficulty;
  topicTags?: string[];
  outcome: SubmissionOutcome;
  language?: string;
}): Promise<ProblemAttemptTelemetry[]> {
  const existing = (await getLocalValue('attemptTelemetry')) ?? [];
  const idx = existing.findIndex((a) => a.titleSlug === params.titleSlug);
  const prev = idx >= 0 ? existing[idx] : null;
  const isAccepted = params.outcome === 'Accepted';
  const maxHintLevelUsed = prev?.maxHintLevelUsed ?? 0;

  const updatedItem: ProblemAttemptTelemetry = {
    titleSlug: params.titleSlug,
    title: params.title || prev?.title || params.titleSlug,
    difficulty: params.difficulty || prev?.difficulty || 'Medium',
    topicTags:
      params.topicTags && params.topicTags.length > 0
        ? params.topicTags
        : prev?.topicTags ?? [],
    totalAttempts: (prev?.totalAttempts ?? 0) + 1,
    failedAttempts: (prev?.failedAttempts ?? 0) + (isAccepted ? 0 : 1),
    errorTypes: [...(prev?.errorTypes ?? []), params.outcome].slice(-20),
    maxHintLevelUsed,
    solved: Boolean(prev?.solved || isAccepted),
    solvedIndependently:
      Boolean(prev?.solvedIndependently) || (isAccepted && maxHintLevelUsed <= 2),
    lastOutcome: params.outcome,
    lastAttemptAt: new Date().toISOString(),
    language: params.language || prev?.language,
  };

  const next = [
    updatedItem,
    ...existing.filter((a) => a.titleSlug !== params.titleSlug),
  ].slice(0, 300);
  await setLocalValue('attemptTelemetry', next);
  return next;
}

export async function recordHintLevel(params: {
  titleSlug: string;
  title: string;
  difficulty?: Difficulty;
  topicTags?: string[];
  level: number;
}): Promise<void> {
  const existing = (await getLocalValue('attemptTelemetry')) ?? [];
  const prev = existing.find((a) => a.titleSlug === params.titleSlug);
  const nextMax = Math.max(prev?.maxHintLevelUsed ?? 0, params.level);

  const updated: ProblemAttemptTelemetry = prev
    ? {
        ...prev,
        maxHintLevelUsed: nextMax,
        solvedIndependently: prev.solved ? nextMax <= 2 : false,
      }
    : {
        titleSlug: params.titleSlug,
        title: params.title || params.titleSlug,
        difficulty: params.difficulty || 'Medium',
        topicTags: params.topicTags ?? [],
        totalAttempts: 0,
        failedAttempts: 0,
        errorTypes: [],
        maxHintLevelUsed: nextMax,
        solved: false,
        solvedIndependently: false,
        lastOutcome: 'Other',
        lastAttemptAt: new Date().toISOString(),
      };

  const next = [
    updated,
    ...existing.filter((a) => a.titleSlug !== params.titleSlug),
  ].slice(0, 300);
  await setLocalValue('attemptTelemetry', next);
}

export async function appendCodeReviewResult(result: CodeReviewResult): Promise<CodeReviewResult[]> {
  const existing = (await getLocalValue('codeReviewHistory')) ?? [];
  const updated = [result, ...existing].slice(0, 25);
  await setLocalValue('codeReviewHistory', updated);
  return updated;
}

export async function appendMockInterviewReport(
  report: MockInterviewReport
): Promise<MockInterviewReport[]> {
  const existing = (await getLocalValue('mockInterviewHistory')) ?? [];
  const updated = [report, ...existing].slice(0, 30);
  await setLocalValue('mockInterviewHistory', updated);
  return updated;
}

export async function clearCachedData(): Promise<void> {
  await chrome.storage.local.remove([
    STORAGE_KEYS.leetcodeProfile,
    STORAGE_KEYS.githubRepos,
    STORAGE_KEYS.githubLanguages,
    STORAGE_KEYS.githubCommits,
    STORAGE_KEYS.githubActivity,
    STORAGE_KEYS.githubIntelligence,
    STORAGE_KEYS.recommendations,
    STORAGE_KEYS.activeProblem,
    STORAGE_KEYS.lastSyncAt,
    STORAGE_KEYS.lastError,
  ]);
}
