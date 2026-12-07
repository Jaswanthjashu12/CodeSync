export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface LeetCodeTopicStat {
  tagName: string;
  tagSlug: string;
  problemsSolved: number;
  category: 'fundamental' | 'intermediate' | 'advanced';
}

export interface LeetCodeSubmissionItem {
  id: string;
  title: string;
  titleSlug: string;
  timestamp: number;
  lang: string;
  statusDisplay: string;
  url: string;
}

export interface LeetCodeContestInfo {
  attendedContestsCount: number;
  rating: number | null;
  globalRanking: number | null;
  totalParticipants: number | null;
  topPercentage: number | null;
  badgeName: string | null;
}

export interface LeetCodeDailyActivity {
  date: string;
  count: number;
}

export interface DataAvailability {
  profile: boolean;
  submissions: boolean;
  topics: boolean;
  contest: boolean;
  calendar: boolean;
  notes: string[];
}

export interface LeetCodeProfileData {
  username: string;
  realName: string | null;
  avatar: string | null;
  ranking: number | null;
  reputation: number | null;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  totalQuestions: {
    all: number;
    easy: number;
    medium: number;
    hard: number;
  };
  streak: number | null;
  totalActiveDays: number | null;
  topics: LeetCodeTopicStat[];
  recentSubmissions: LeetCodeSubmissionItem[];
  contest: LeetCodeContestInfo | null;
  dailyActivity: LeetCodeDailyActivity[];
  availability: DataAvailability;
  fetchedAt: string;
}

export interface LeetCodeProblemMeta {
  questionId: string;
  questionFrontendId: string;
  title: string;
  titleSlug: string;
  difficulty: Difficulty;
  topicTags: Array<{ name: string; slug: string }>;
  url: string;
}

export interface ProblemApproachItem {
  name: string;
  timeComplexity: string;
  spaceComplexity: string;
  steps: string[];
}

export interface ProblemGuideResponse {
  title: string;
  titleSlug: string;
  questionFrontendId: string;
  difficulty: Difficulty;
  topicTags: string[];
  source: 'gemini' | 'pattern_analyzer';
  problemSummary: string;
  constraints: string[];
  intuition: string;
  approaches: ProblemApproachItem[];
  edgeCases: string[];
  hints: string[];
  generatedAt: string;
}

export interface GitHubUser {
  id: number;
  login: string;
  name: string | null;
  avatarUrl: string;
  htmlUrl: string;
  publicRepos: number;
  totalPrivateRepos?: number;
}

export interface GitHubRepo {
  id: number;
  name: string;
  fullName: string;
  owner: string;
  description: string | null;
  language: string | null;
  isPrivate: boolean;
  defaultBranch: string;
  htmlUrl: string;
  updatedAt: string;
  pushedAt: string;
  stargazersCount: number;
}

export interface GitHubCommit {
  sha: string;
  shortSha: string;
  repoFullName: string;
  message: string;
  author: string;
  date: string;
  htmlUrl: string;
}

export interface GitHubActivityData {
  dailyActivity: Array<{ date: string; count: number }>;
  recentEvents: Array<{
    id: string;
    type: string;
    repo: string;
    createdAt: string;
    summary: string;
  }>;
  note?: string;
}

export interface RecommendationItem {
  id: string;
  priority: 'high' | 'medium' | 'low';
  category: 'topic_gap' | 'difficulty_progression' | 'consistency' | 'sync_hygiene' | 'ai_insight';
  title: string;
  description: string;
  actionLabel: string;
  actionType?: 'open_sync' | 'open_settings' | 'connect_github' | 'practice_topic';
  suggestedTopics?: string[];
}

export interface ReadinessPillar {
  label: string;
  score: number;
  maxScore: number;
  detail: string;
}

export interface SkillRadarPoint {
  pillar: string;
  solvedCount: number;
  score: number;
}

export interface WeeklyPlanItem {
  dayRange: string;
  focus: string;
  difficultyMix: string;
  topics: Array<{ name: string; slug: string }>;
  goal: string;
}

export interface PracticeSuggestion {
  title: string;
  titleSlug: string;
  difficulty: Difficulty;
  topic: string;
  reason: string;
  url: string;
}

export interface RecommendationsResponse {
  source: 'gemini' | 'analytical_engine';
  generatedAt: string;
  summary: string;
  readinessScore: number | null;
  readinessBreakdown?: ReadinessPillar[];
  skillRadar?: SkillRadarPoint[];
  weakTopics?: Array<{ tagName: string; tagSlug: string; problemsSolved: number }>;
  strongTopics?: Array<{ tagName: string; tagSlug: string; problemsSolved: number }>;
  weeklyPlan?: WeeklyPlanItem[];
  practiceSuggestions?: PracticeSuggestion[];
  recommendations: RecommendationItem[];
}

export interface CoachSourceLink {
  title: string;
  url: string;
  kind: 'leetcode' | 'roadmap' | 'web' | 'stackoverflow' | 'github';
  snippet?: string;
}

export interface CoachChatHistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface CoachChatResponse {
  source: 'gemini' | 'analytical_engine';
  reply: string;
  suggestedTopics?: string[];
  toolsUsed?: string[];
  sources?: CoachSourceLink[];
  followUpPrompts?: string[];
  answeredAt: string;
}

export type SubmissionOutcome =
  | 'Accepted'
  | 'Wrong Answer'
  | 'Time Limit Exceeded'
  | 'Memory Limit Exceeded'
  | 'Runtime Error'
  | 'Compile Error'
  | 'Other';

export interface ProblemAttemptTelemetry {
  titleSlug: string;
  title: string;
  difficulty: Difficulty;
  topicTags: string[];
  totalAttempts: number;
  failedAttempts: number;
  errorTypes: SubmissionOutcome[];
  maxHintLevelUsed: number;
  solved: boolean;
  solvedIndependently: boolean;
  lastOutcome: SubmissionOutcome;
  lastAttemptAt: string;
  language?: string;
}

export interface TopicMasteryMetric {
  topic: string;
  slug: string;
  solvedCount: number;
  attemptedCount: number;
  accuracyRate: number;
  independenceRate: number;
  masteryScore: number;
  status: 'strong' | 'developing' | 'weak' | 'untested';
}

export interface PatternMasteryMetric {
  pattern: string;
  masteryScore: number;
  problemsCovered: number;
  independentRate: number;
  status: 'mastered' | 'practicing' | 'gap';
  prerequisiteTopics: string[];
}

export interface DifficultyPerformance {
  difficulty: Difficulty;
  solved: number;
  totalAvailable: number;
  estimatedAccuracy: number | null;
  recommendation: string;
}

export interface WeaknessReportItem {
  id: string;
  severity: 'critical' | 'moderate' | 'watch';
  topicOrPattern: string;
  evidence: string;
  rootCause: string;
  remediation: string;
  recommendedPrerequisites: string[];
}

export interface DSAIntelligenceReport {
  generatedAt: string;
  source: 'gemini' | 'intelligence_engine';
  overallMasteryScore: number;
  independenceScore: number;
  hintDependencyIndex: number;
  repeatedMistakePatterns: Array<{
    errorType: string;
    occurrences: number;
    insight: string;
  }>;
  fundamentalGaps: string[];
  topicMastery: TopicMasteryMetric[];
  patternMastery: PatternMasteryMetric[];
  difficultyPerformance: DifficultyPerformance[];
  weaknessReport: WeaknessReportItem[];
  nextRecommendedProblems: PracticeSuggestion[];
  recommendations: RecommendationItem[];
}

export interface CodeLineExplanation {
  lineNumber: number;
  code: string;
  explanation: string;
}

export interface CodeReviewIssue {
  severity: 'bug' | 'warning' | 'optimization' | 'java_pitfall';
  lineNumber: number | null;
  title: string;
  detail: string;
  fixSuggestion: string;
}

export interface CodeReviewApproach {
  tier: 'Brute Force' | 'Better' | 'Optimal';
  name: string;
  summary: string;
  timeComplexity: string;
  spaceComplexity: string;
}

export interface CodeReviewResult {
  generatedAt: string;
  source: 'gemini' | 'static_analyzer';
  language: string;
  problemTitle?: string;
  correctnessVerdict: 'Likely Correct' | 'Needs Edge-Case Fixes' | 'Potential Bug Detected';
  correctnessSummary: string;
  originalCode: string;
  improvedCode: string;
  timeComplexity: string;
  spaceComplexity: string;
  lineByLine: CodeLineExplanation[];
  variableTracking: Array<{ name: string; role: string; scope: string }>;
  dryRun: {
    sampleInput: string;
    steps: string[];
    expectedOutputNote: string;
  };
  edgeCases: string[];
  issues: CodeReviewIssue[];
  qualitySuggestions: string[];
  approaches: CodeReviewApproach[];
}

export interface ProgressiveHintItem {
  level: 1 | 2 | 3 | 4 | 5 | 6;
  label: string;
  title: string;
  content: string;
  isCode?: boolean;
}

export interface ProgressiveHintsResponse {
  title: string;
  titleSlug: string;
  difficulty: Difficulty;
  topicTags: string[];
  source: 'gemini' | 'hint_engine';
  hints: ProgressiveHintItem[];
  generatedAt: string;
}

export type RoadmapDuration = 30 | 60 | 90 | 120;

export interface LessonQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface RoadmapLesson {
  id: string;
  topic: string;
  slug: string;
  dayRange: string;
  adaptiveNote?: string;
  prerequisitesInserted: string[];
  introduction: string;
  beginnerExplanation: string;
  realWorldExample: string;
  technicalExample: string;
  javaImplementation: string;
  lineByLineExplanation: string[];
  dryRun: string[];
  timeComplexity: string;
  spaceComplexity: string;
  commonMistakes: string[];
  interviewQuestions: string[];
  resources?: RoadmapStudyResource[];
  studyPrompt?: string;
  practiceProblems: Array<{
    title: string;
    titleSlug: string;
    difficulty: Difficulty;
    url: string;
    alreadySolved?: boolean;
  }>;
  quiz: LessonQuizQuestion[];
}

export type RoadmapDayPhase =
  | 'Concept & Pattern'
  | 'Prerequisite Warmup'
  | 'Core Practice'
  | 'Mixed Drills & Edge Cases'
  | 'Revision & Quiz';

export interface RoadmapDayProblem {
  title: string;
  titleSlug: string;
  difficulty: Difficulty;
  url: string;
  alreadySolved?: boolean;
}

export interface RoadmapStudyResource {
  title: string;
  kind: 'Guide' | 'Reference' | 'Visualizer' | 'Problem Discussion';
  url: string;
  note: string;
}

export interface RoadmapPlanStep {
  timeBlock: string;
  activity: string;
}

export interface RoadmapDayTask {
  day: number;
  lessonId: string;
  topic: string;
  subTopic: string;
  phase: RoadmapDayPhase;
  focusTitle: string;
  conceptGoal: string;
  detailedExplanation: string;
  whatToStudy: string[];
  dailyPlan: RoadmapPlanStep[];
  resources: RoadmapStudyResource[];
  studyPrompt?: string;
  problems: RoadmapDayProblem[];
  moduleProblems?: RoadmapDayProblem[];
  estimatedMinutes: number;
  isRevisionDay: boolean;
  isPrerequisiteDay: boolean;
}

export interface AdaptiveRoadmapResponse {
  durationDays: RoadmapDuration;
  generatedAt: string;
  adaptiveSummary: string;
  strugglingTopicsDetected: string[];
  lessons: RoadmapLesson[];
  dailyMap: RoadmapDayTask[];
  totalPracticeProblems: number;
  masterPrompt?: string;
}

export type RevisionIntervalDays = 1 | 3 | 7 | 14 | 30;

export interface RevisionItem {
  id: string;
  title: string;
  titleSlug: string;
  difficulty: Difficulty;
  topic: string;
  reason: 'wrong_submission' | 'used_hints' | 'weak_topic' | 'forgotten_pattern' | 'mastered_maintenance';
  reasonLabel: string;
  intervalDays: RevisionIntervalDays;
  repetitionCount: number;
  lastReviewedAt: string;
  nextDueAt: string;
  solvedIndependentlyHistory: boolean[];
  url: string;
}

export interface RevisionPlanResponse {
  generatedAt: string;
  dueTodayCount: number;
  upcomingCount: number;
  masteredCount: number;
  items: RevisionItem[];
}

export interface RoadmapProgressState {
  durationDays: RoadmapDuration;
  completedLessonIds: string[];
  completedDays?: number[];
  quizScores: Record<string, number>;
  dailyScores?: Record<number, number>;
  weakTopics?: string[];
}

export interface MockInterviewQuestion {
  id: string;
  title: string;
  titleSlug: string;
  difficulty: Difficulty;
  topic: string;
  company: string;
  prompt: string;
  constraints: string[];
  hints: string[];
  followUpQuestions: string[];
  expectedComplexity: { time: string; space: string };
}

export interface MockInterviewReport {
  id: string;
  sessionDate: string;
  company: string;
  questionTitle: string;
  questionSlug: string;
  difficulty: Difficulty;
  hintsUsed: number;
  problemSolvingScore: number;
  codeCorrectnessScore: number;
  communicationScore: number;
  overallScore: number;
  timeComplexityAssessment: string;
  spaceComplexityAssessment: string;
  areasForImprovement: string[];
  followUpPrompt: string;
  disclaimer: string;
  source: 'gemini' | 'interview_evaluator';
}

export interface CompanyProblemItem {
  title: string;
  titleSlug: string;
  difficulty: Difficulty;
  topic: string;
  pattern: string;
  url: string;
  solvedByUser?: boolean;
}

export interface CompanyPrepProfile {
  id: string;
  name: string;
  tier: 'Product / FAANG' | 'Enterprise / Product' | 'Service & Mass Hiring';
  focusSummary: string;
  frequentPatterns: Array<{ pattern: string; confidence: 'Verified Pattern Estimate' | 'Community Estimate' }>;
  problems: CompanyProblemItem[];
  solvedCount: number;
  totalCount: number;
  progressPercent: number;
  sourceNote: string;
}

export interface ReadinessFactorDetail {
  id: string;
  label: string;
  score: number;
  maxScore: number;
  formulaExplanation: string;
  currentEvidence: string;
}

export interface PlacementReadinessReport {
  generatedAt: string;
  overallScore: number;
  band: 'Interview Competitive' | 'Developing Readiness' | 'Early Preparation';
  factors: ReadinessFactorDetail[];
  topicScores: Array<{ topic: string; score: number; status: string }>;
  strengths: string[];
  weaknesses: string[];
  recommendedNextSteps: string[];
  weeklyTrends: Array<{ weekLabel: string; leetcodeSolves: number; mockAvg: number | null }>;
  disclaimer: string;
}

export interface GitHubIntelligenceReport {
  generatedAt: string;
  repoFullName: string;
  qualityScore: number;
  readmeStatus: {
    exists: boolean;
    length: number;
    hasTitle: boolean;
    hasStructureSection: boolean;
    hasComplexityNotes: boolean;
    score: number;
    summary: string;
  };
  organization: {
    totalSolutionFiles: number;
    topicFolders: string[];
    namingConventionRate: number;
    byExtension: Array<{ extension: string; count: number }>;
  };
  duplicateSolutions: Array<{ key: string; paths: string[] }>;
  weeklyProgressReport: {
    commitsLast7Days: number;
    commitsPrevious7Days: number;
    activeDaysLast7: number;
    trendLabel: string;
    summary: string;
  };
  documentationSuggestions: string[];
  qualityHighlights: string[];
}

export type SyncState = 'idle' | 'checking' | 'ready' | 'synced' | 'uploading' | 'error';

export interface ActiveProblemContext {
  title: string;
  titleSlug: string;
  questionFrontendId?: string;
  difficulty?: Difficulty;
  topicTags: string[];
  language: string;
  code: string;
  accepted: boolean;
  runtime?: string;
  memory?: string;
  detectedAt: number;
  syncState: SyncState;
  suggestedFolder: string;
  suggestedFilename: string;
  existingPath?: string | null;
  existingHtmlUrl?: string | null;
  lastError?: string | null;
}

export interface SyncedSolutionRecord {
  id: string;
  title: string;
  titleSlug: string;
  questionFrontendId?: string;
  difficulty?: Difficulty;
  topicTags: string[];
  language: string;
  repoFullName: string;
  filePath: string;
  htmlUrl: string;
  commitSha: string;
  syncedAt: string;
}

export interface SolvedProblemSummary {
  questionId: string;
  questionFrontendId: string;
  title: string;
  titleSlug: string;
  difficulty: Difficulty;
  url: string;
  alreadySynced: boolean;
  syncedFilePath?: string | null;
  syncedHtmlUrl?: string | null;
}

export interface ExtensionSettings {
  backendUrl: string;
  leetcodeUsername: string;
  selectedRepoFullName: string;
  selectedRepoOwner: string;
  selectedRepoName: string;
  selectedRepoBranch: string;
  rootFolder: string;
  enableSolutionUpload: boolean;
  autoUploadOnAccept: boolean;
  includeProblemHeaderComment: boolean;
  includePrivateReposInOAuth: boolean;
  autoRefreshMinutes: number;
  geminiApiKey?: string;
}

export interface AuthState {
  connected: boolean;
  sessionToken: string | null;
  user: GitHubUser | null;
  scopes: string[];
  authMethod: 'oauth' | 'pat' | null;
}
