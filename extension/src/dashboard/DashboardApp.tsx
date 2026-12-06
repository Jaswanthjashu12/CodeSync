import {
  Activity,
  AlertCircle,
  Award,
  BookOpen,
  Brain,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Code2,
  ExternalLink,
  FileSearch,
  Flame,
  FolderGit2,
  GitBranch,
  GitCommit,
  Github,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  MessageSquare,
  Mic,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trophy,
  Upload,
  WifiOff,
  X,
} from 'lucide-react';
import { Suspense, useCallback, useEffect, useState } from 'react';
import {
  CombinedActivityChart,
  DifficultyBreakdownChart,
  TopicPerformanceChart,
} from '../components/charts/ProgressCharts';
import { Card, CardHeader, EmptyState, StatusBadge } from '../components/ui/Card';
import { TabErrorBoundary, TabSkeleton } from '../components/ui/ErrorBoundary';
import { AICoachTab } from '../components/AICoachTab';
import { CodeReviewerTab } from '../components/CodeReviewerTab';
import { CompanyPrepTab } from '../components/CompanyPrepTab';
import { DSAMentorTab } from '../components/DSAMentorTab';
import { GitHubIntelligenceTab } from '../components/GitHubIntelligenceTab';
import { LearningRoadmapTab } from '../components/LearningRoadmapTab';
import { DailyPromptHubTab } from '../components/DailyPromptHubTab';
import { MockInterviewTab } from '../components/MockInterviewTab';
import { PlacementReadinessTab } from '../components/PlacementReadinessTab';
import { ProblemGuideModal } from '../components/ProblemGuideModal';
import { SmartRevisionTab } from '../components/SmartRevisionTab';
import { UploadModal } from '../components/UploadModal';
import { OptionsApp } from '../options/OptionsApp';
import {
  claimOAuthTicket,
  disconnectGitHub,
  hasRepoWriteAccess,
  startGitHubOAuth,
} from '../services/auth';
import { getAllDashboardState, saveSettings, type LocalStoreShape } from '../services/storage';
import {
  fetchSolvedProblemsByTag,
  type TopicSolvedProblemItem,
} from '../services/leetcodeSession';
import type { LeetCodeTopicStat } from '../types';
import { refreshRecommendations, syncAllDashboardData } from '../services/sync';
import type { ExtensionSettings } from '../types';

type TabKey =
  | 'overview'
  | 'leetcode'
  | 'dsa_mentor'
  | 'code_reviewer'
  | 'roadmap'
  | 'daily_prompts'
  | 'revision'
  | 'mock_interview'
  | 'company_prep'
  | 'readiness'
  | 'github'
  | 'settings'
  | 'ai';

function formatRelativeTime(isoOrUnix: string | number): string {
  const date = typeof isoOrUnix === 'number' ? new Date(isoOrUnix * 1000) : new Date(isoOrUnix);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

export function DashboardApp() {
  const [tab, setTab] = useState<TabKey>('overview');
  const [settings, setSettings] = useState<ExtensionSettings | null>(null);
  const [data, setData] = useState<LocalStoreShape | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [connectingGh, setConnectingGh] = useState(false);
  const [lcUsernameDraft, setLcUsernameDraft] = useState('');
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [interviewCompany, setInterviewCompany] = useState<string>('Google');
  const [selectedTopic, setSelectedTopic] = useState<LeetCodeTopicStat | null>(null);
  const [topicProblems, setTopicProblems] = useState<TopicSolvedProblemItem[]>([]);
  const [topicProblemsLoading, setTopicProblemsLoading] = useState(false);
  const [topicProblemsError, setTopicProblemsError] = useState<string | null>(null);
  const [topicSearch, setTopicSearch] = useState('');
  const [topicDiffFilter, setTopicDiffFilter] = useState<'ALL' | 'Easy' | 'Medium' | 'Hard'>('ALL');
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const loadState = useCallback(async () => {
    const res = await getAllDashboardState();
    setSettings(res.settings);
    setData(res.state);
    setLcUsernameDraft(res.settings.leetcodeUsername || '');
    setLoading(false);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthStatus = params.get('oauth');
    const ticket = params.get('ticket');
    const oauthMessage = params.get('message');

    async function init() {
      if (oauthStatus === 'success' && ticket) {
        window.history.replaceState({}, '', window.location.pathname);
        setConnectingGh(true);
        try {
          const auth = await claimOAuthTicket(ticket);
          setBannerSuccess(`Connected to GitHub as @${auth.user?.login}.`);
          await syncAllDashboardData({ forceRefresh: true });
        } catch (err) {
          setBannerError(err instanceof Error ? err.message : 'Unable to complete GitHub login.');
        } finally {
          setConnectingGh(false);
        }
      } else if (oauthStatus === 'error') {
        window.history.replaceState({}, '', window.location.pathname);
        setBannerError(oauthMessage || 'GitHub OAuth failed.');
      }

      await loadState();

      if (oauthStatus !== 'success') {
        const snapshot = await getAllDashboardState();
        const lastSyncMs = snapshot.state.lastSyncAt ? Date.parse(snapshot.state.lastSyncAt) : 0;
        const isStale = !lastSyncMs || Date.now() - lastSyncMs > 90_000;
        if (snapshot.settings.leetcodeUsername.trim() && isStale) {
          syncAllDashboardData({ forceRefresh: true }).catch(() => undefined);
        }
      }
    }

    init();
    let timer: ReturnType<typeof setTimeout> | null = null;
    const onStorageChange = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        loadState();
      }, 60);
    };
    chrome.storage.onChanged.addListener(onStorageChange);
    return () => {
      if (timer) clearTimeout(timer);
      chrome.storage.onChanged.removeListener(onStorageChange);
    };
  }, [loadState]);

  async function handleRefreshAll() {
    setSyncing(true);
    setBannerError(null);
    try {
      const res = await syncAllDashboardData({ forceRefresh: true });
      if (res.errors.length > 0) {
        setBannerError(res.errors.join(' • '));
      }
      await loadState();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Refresh failed.');
    } finally {
      setSyncing(false);
    }
  }

  async function handleConnectLeetCode(e: React.FormEvent) {
    e.preventDefault();
    if (!lcUsernameDraft.trim()) return;
    setSyncing(true);
    setBannerError(null);
    try {
      await saveSettings({ leetcodeUsername: lcUsernameDraft.trim() });
      const res = await syncAllDashboardData({ forceRefresh: true });
      if (res.errors.length > 0) setBannerError(res.errors[0]);
      await loadState();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to fetch LeetCode profile.');
    } finally {
      setSyncing(false);
    }
  }

  async function handleConnectGitHub(enableUpload?: boolean) {
    setConnectingGh(true);
    setBannerError(null);
    setBannerSuccess(null);
    try {
      await startGitHubOAuth({
        enableUpload,
        openInCurrentTab: true,
      });
    } catch (err) {
      setBannerError(
        err instanceof Error
          ? err.message
          : 'GitHub OAuth failed. You can also configure OAuth or PAT in Settings.'
      );
      setConnectingGh(false);
    }
  }

  async function handleDisconnectGitHub() {
    setBannerError(null);
    setBannerSuccess(null);
    await disconnectGitHub();
    await loadState();
    setBannerSuccess('Disconnected from GitHub.');
  }

  async function handleRepoSelect(fullName: string) {
    if (!data) return;
    const repo = data.githubRepos.find((r) => r.fullName === fullName);
    if (!repo) return;
    await saveSettings({
      selectedRepoFullName: repo.fullName,
      selectedRepoOwner: repo.owner,
      selectedRepoName: repo.name,
      selectedRepoBranch: repo.defaultBranch,
    });
    await handleRefreshAll();
  }

  async function handleRegenerateAdvice() {
    setSyncing(true);
    try {
      await refreshRecommendations();
      await loadState();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Could not update recommendations.');
    } finally {
      setSyncing(false);
    }
  }

  if (loading || !settings || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <Loader2 className="h-7 w-7 animate-spin text-accent" />
      </div>
    );
  }

  const lc = data.leetcodeProfile;
  const auth = data.auth;
  const activeProblem = data.activeProblem;
  const recommendations = data.recommendations;

  const navItems: Array<{ key: TabKey; label: string; icon: typeof LayoutDashboard }> = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'leetcode', label: 'LeetCode Analytics', icon: Code2 },
    { key: 'dsa_mentor', label: 'AI DSA Mentor', icon: Brain },
    { key: 'code_reviewer', label: 'AI Code Reviewer', icon: FileSearch },
    { key: 'roadmap', label: 'Learning Roadmap', icon: GraduationCap },
    { key: 'daily_prompts', label: 'Daily Prompt Hub', icon: MessageSquare },
    { key: 'revision', label: 'Smart Revision', icon: CalendarClock },
    { key: 'mock_interview', label: 'Mock Interviews', icon: Mic },
    { key: 'company_prep', label: 'Company Preparation', icon: Briefcase },
    { key: 'readiness', label: 'Placement Readiness', icon: ShieldCheck },
    { key: 'github', label: 'GitHub Intelligence', icon: GitBranch },
    { key: 'settings', label: 'Settings', icon: Settings },
    { key: 'ai', label: 'AI Coach', icon: Sparkles },
  ];

  const handleSelectTopic = useCallback(
    async (topic: LeetCodeTopicStat, forceRefresh = false) => {
      if (!forceRefresh && selectedTopic?.tagSlug === topic.tagSlug) {
        setSelectedTopic(null);
        return;
      }
      setSelectedTopic(topic);
      setTopicProblemsLoading(true);
      setTopicProblemsError(null);
      setTopicSearch('');
      setTopicDiffFilter('ALL');
      try {
        const result = await fetchSolvedProblemsByTag({
          tagSlug: topic.tagSlug,
          tagName: topic.tagName,
          forceRefresh,
        });
        setTopicProblems(result.problems);
      } catch (err) {
        setTopicProblems([]);
        setTopicProblemsError(
          err instanceof Error ? err.message : `Unable to load solved problems for ${topic.tagName}.`
        );
      } finally {
        setTopicProblemsLoading(false);
      }
    },
    [selectedTopic?.tagSlug]
  );

  const filteredTopicProblems = topicProblems.filter((p) => {
    if (topicDiffFilter !== 'ALL' && p.difficulty !== topicDiffFilter) return false;
    const q = topicSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.titleSlug.toLowerCase().includes(q) ||
      p.questionFrontendId.toLowerCase().includes(q)
    );
  });

  const contestInfoCard = (
    <Card>
      <CardHeader
        title="Contest Information"
        subtitle="Official LeetCode rated contest metrics"
        icon={<Trophy className="h-4 w-4" />}
      />
      <div className="p-5">
        {lc?.contest ? (
          <div className="space-y-3 text-xs">
            <div className="rounded-xl border border-borderSubtle bg-canvas p-3.5">
              <div className="text-slate-400">Contest Rating</div>
              <div className="mt-1 text-2xl font-bold text-white">
                {lc.contest.rating ?? '—'}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-borderSubtle bg-canvas p-3">
                <div className="text-slate-400">Attended</div>
                <div className="mt-1 text-base font-semibold text-white">
                  {lc.contest.attendedContestsCount}
                </div>
              </div>
              <div className="rounded-xl border border-borderSubtle bg-canvas p-3">
                <div className="text-slate-400">Top %</div>
                <div className="mt-1 text-base font-semibold text-cyan-300">
                  {lc.contest.topPercentage !== null ? `${lc.contest.topPercentage}%` : '—'}
                </div>
              </div>
            </div>
            {lc.contest.badgeName ? (
              <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-amber-200">
                <Award className="h-4 w-4" />
                <span>Badge: {lc.contest.badgeName}</span>
              </div>
            ) : null}
            <p className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 px-3 py-2 text-[11px] text-slate-300">
              Tip: Click any bar on <strong>DSA Topic-Wise Performance</strong> to list solved problems in this side panel.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <EmptyState
              icon={<Trophy className="h-5 w-5" />}
              title="Contest data unavailable"
              description="This user has not attended rated LeetCode contests or contest stats are hidden."
            />
            <p className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 px-3 py-2 text-[11px] text-slate-300">
              Tip: Click any bar on <strong>DSA Topic-Wise Performance</strong> to list solved problems in this side panel.
            </p>
          </div>
        )}
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen bg-canvas text-slate-100">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-borderSubtle bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-white shadow-lg shadow-indigo-500/20">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-white">CodeSync AI</span>
                <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
                  Platform
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-400 sm:block">
                AI DSA Intelligence & Placement Prep
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {!isOnline ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-medium text-amber-300">
                <WifiOff className="h-3.5 w-3.5" />
                Offline (Cached)
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => setTab('ai')}
              className={`hidden items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition sm:inline-flex ${
                tab === 'ai'
                  ? 'border-indigo-500/50 bg-indigo-500/20 text-indigo-200'
                  : 'border-borderSubtle bg-surfaceElevated text-slate-200 hover:border-slate-600'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
              Ask AI Coach
            </button>
            <button
              type="button"
              onClick={handleRefreshAll}
              disabled={syncing || !isOnline}
              className="inline-flex items-center gap-1.5 rounded-xl border border-borderSubtle bg-surfaceElevated px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-600 hover:text-white disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Syncing...' : 'Refresh'}
            </button>
            <button
              type="button"
              onClick={() => setTab('settings')}
              aria-label="Open Settings"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                tab === 'settings'
                  ? 'border-accent bg-accent text-white'
                  : 'border-borderSubtle bg-surfaceElevated text-slate-200 hover:border-slate-600 hover:text-white'
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Settings</span>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Compact Horizontal Nav */}
        <div className="border-t border-borderSubtle/70 px-4 py-2 lg:hidden">
          <nav
            aria-label="Mobile Navigation"
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-accent text-white shadow-sm'
                      : 'text-slate-400 hover:bg-surfaceElevated hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
        {/* Desktop Sidebar Navigation */}
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-24 space-y-4">
            <nav
              aria-label="Dashboard Sidebar"
              className="rounded-2xl border border-borderSubtle bg-surface/90 p-2 shadow-lg shadow-black/20"
            >
              <div className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setTab(item.key)}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                        active
                          ? 'bg-accent text-white shadow-sm'
                          : 'text-slate-300 hover:bg-surfaceElevated hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>

            <div className="rounded-2xl border border-borderSubtle bg-surface/90 p-3.5 text-xs">
              <div className="flex items-center justify-between text-slate-400">
                <span>LeetCode</span>
                <span className="font-medium text-slate-200">
                  {lc ? `@${lc.username}` : 'Not set'}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-slate-400">
                <span>GitHub</span>
                <span className="font-medium text-slate-200">
                  {auth.connected && auth.user ? `@${auth.user.login}` : 'Disconnected'}
                </span>
              </div>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 space-y-6">
        {bannerSuccess ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{bannerSuccess}</span>
          </div>
        ) : null}

        {bannerError || data.lastError ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{bannerError || data.lastError}</span>
            </div>
            {!auth.connected ||
            /credentials|expired|revoked|reconnect|401/i.test(
              bannerError || data.lastError || ''
            ) ? (
              <button
                type="button"
                onClick={() => handleConnectGitHub(settings.enableSolutionUpload)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-400"
              >
                <Github className="h-3.5 w-3.5" />
                Reconnect GitHub
              </button>
            ) : null}
          </div>
        ) : null}

        {/* Welcome & Account Connection Banner */}
        <Card className="overflow-hidden border-indigo-500/20 bg-gradient-to-br from-surface via-surface to-indigo-950/30">
          <div className="flex flex-col justify-between gap-6 p-6 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone="indigo">Unified Coding Dashboard</StatusBadge>
                {data.lastSyncAt ? (
                  <span className="text-xs text-slate-400">
                    Last synced {formatRelativeTime(data.lastSyncAt)}
                  </span>
                ) : null}
              </div>
              <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-white">
                Welcome back
                {auth.user?.name || lc?.realName || lc?.username
                  ? `, ${auth.user?.name || lc?.realName || lc?.username}`
                  : ''}
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">
                Track real-time LeetCode problem solving, DSA topic coverage, GitHub repositories,
                commit activity, and automated solution sync in one place.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:w-[500px]">
              {/* Connected LeetCode Account */}
              <div className="rounded-xl border border-borderSubtle bg-canvas/70 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-400">LeetCode Account</span>
                  {lc ? (
                    <StatusBadge tone="emerald">Connected</StatusBadge>
                  ) : (
                    <StatusBadge tone="slate">Not Linked</StatusBadge>
                  )}
                </div>
                {lc ? (
                  <div className="mt-2 flex items-center gap-2.5">
                    {lc.avatar ? (
                      <img
                        src={lc.avatar}
                        alt={lc.username}
                        className="h-8 w-8 rounded-full border border-borderSubtle object-cover"
                      />
                    ) : null}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">@{lc.username}</p>
                      <p className="text-[11px] text-slate-400">
                        {lc.ranking ? `Rank #${lc.ranking.toLocaleString()}` : 'Public Profile'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleConnectLeetCode} className="mt-2 flex gap-1.5">
                    <input
                      type="text"
                      value={lcUsernameDraft}
                      onChange={(e) => setLcUsernameDraft(e.target.value)}
                      placeholder="Enter username"
                      className="w-full rounded-lg border border-borderSubtle bg-surface px-2.5 py-1.5 text-xs text-white outline-none focus:border-accent"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover"
                    >
                      Link
                    </button>
                  </form>
                )}
              </div>

              {/* Connected GitHub Account */}
              <div className="rounded-xl border border-borderSubtle bg-canvas/70 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-400">GitHub Account</span>
                  {auth.connected ? (
                    <StatusBadge tone={hasRepoWriteAccess(auth) ? 'emerald' : 'cyan'}>
                      {hasRepoWriteAccess(auth) ? 'Upload Ready' : 'Read-Only'}
                    </StatusBadge>
                  ) : (
                    <StatusBadge tone="slate">Not Connected</StatusBadge>
                  )}
                </div>
                {auth.connected && auth.user ? (
                  <div className="mt-2 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <img
                          src={auth.user.avatarUrl}
                          alt={auth.user.login}
                          className="h-8 w-8 rounded-full border border-borderSubtle"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-white">
                            @{auth.user.login}
                          </p>
                          <p className="truncate text-[11px] text-slate-400">
                            {settings.selectedRepoFullName || 'No target repo selected'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleDisconnectGitHub}
                        title="Disconnect GitHub"
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-[11px] font-medium text-rose-300 hover:bg-rose-500/20"
                      >
                        <LogOut className="h-3 w-3" />
                        Disconnect
                      </button>
                    </div>
                    {!hasRepoWriteAccess(auth) ? (
                      <button
                        type="button"
                        onClick={() => handleConnectGitHub(true)}
                        disabled={connectingGh}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/15 px-2.5 py-1.5 text-[11px] font-medium text-indigo-200 hover:bg-indigo-500/25"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Enable Solution Uploading
                      </button>
                    ) : null}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleConnectGitHub(false)}
                    disabled={connectingGh}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
                  >
                    {connectingGh ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Github className="h-3.5 w-3.5" />
                    )}
                    Connect GitHub
                  </button>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* OVERVIEW TAB */}
        {tab === 'overview' ? (
          <>
            {/* KPI Row */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Total Problems Solved</span>
                  <Code2 className="h-4 w-4 text-cyan-400" />
                </div>
                <div className="mt-2 text-3xl font-bold text-white">
                  {lc ? lc.totalSolved : '—'}
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  {lc
                    ? `${lc.easySolved} Easy • ${lc.mediumSolved} Med • ${lc.hardSolved} Hard`
                    : 'Connect LeetCode username'}
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Current Coding Streak</span>
                  <Flame className="h-4 w-4 text-amber-400" />
                </div>
                <div className="mt-2 text-3xl font-bold text-white">
                  {lc && lc.streak !== null ? `${lc.streak} days` : 'Unavailable'}
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  {lc && lc.totalActiveDays !== null
                    ? `${lc.totalActiveDays} active days this year`
                    : 'Calendar data unavailable'}
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>GitHub Repositories</span>
                  <FolderGit2 className="h-4 w-4 text-indigo-400" />
                </div>
                <div className="mt-2 text-3xl font-bold text-white">
                  {auth.connected ? data.githubRepos.length : '—'}
                </div>
                <p className="mt-1 truncate text-xs text-slate-400">
                  {settings.selectedRepoFullName
                    ? `Target: ${settings.selectedRepoFullName}`
                    : 'Select target repository'}
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Solutions Synced</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                </div>
                <div className="mt-2 text-3xl font-bold text-white">
                  {data.syncedSolutions.length}
                </div>
                <div className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="truncate">
                    {activeProblem
                      ? `Active: ${activeProblem.titleSlug}`
                      : 'Ready for LeetCode submissions'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTab('github')}
                    className="shrink-0 font-medium text-cyan-400 hover:text-cyan-300"
                  >
                    Sync Solved →
                  </button>
                </div>
              </Card>
            </div>

            {/* Active Problem Sync Banner */}
            {activeProblem ? (
              <Card className="border-cyan-500/25">
                <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <StatusBadge
                        tone={
                          activeProblem.syncState === 'synced'
                            ? 'emerald'
                            : activeProblem.syncState === 'ready'
                            ? 'cyan'
                            : 'indigo'
                        }
                      >
                        {activeProblem.syncState === 'synced'
                          ? 'Synced to GitHub'
                          : activeProblem.accepted
                          ? 'Accepted • Ready to Upload'
                          : 'Detected on LeetCode'}
                      </StatusBadge>
                      <span className="text-xs text-slate-400">{activeProblem.language}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-white">{activeProblem.title}</h3>
                    <p className="font-mono text-xs text-slate-400">
                      {settings.selectedRepoFullName || 'Select Repo'} →{' '}
                      {activeProblem.suggestedFolder}/{activeProblem.suggestedFilename}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {activeProblem.existingHtmlUrl ? (
                      <a
                        href={activeProblem.existingHtmlUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-borderSubtle bg-surfaceElevated px-3.5 py-2 text-xs font-medium text-cyan-300 hover:text-cyan-200"
                      >
                        View on GitHub
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setShowGuideModal(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-borderSubtle bg-surfaceElevated px-3.5 py-2 text-xs font-medium text-indigo-200 hover:text-white"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Explain &amp; Approach
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowUploadModal(true)}
                      disabled={!auth.connected}
                      className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      Upload to GitHub
                    </button>
                  </div>
                </div>
              </Card>
            ) : null}

            {/* Charts Row */}
            <div className="grid gap-6 lg:grid-cols-12">
              <Card className="lg:col-span-5">
                <CardHeader
                  title="Difficulty Breakdown"
                  subtitle="Real solved counts across Easy, Medium, and Hard"
                />
                <div className="p-5">
                  {lc ? (
                    <DifficultyBreakdownChart
                      easy={lc.easySolved}
                      medium={lc.mediumSolved}
                      hard={lc.hardSolved}
                    />
                  ) : (
                    <EmptyState
                      icon={<Code2 className="h-5 w-5" />}
                      title="No LeetCode data yet"
                      description="Link your LeetCode username to display your difficulty breakdown."
                    />
                  )}
                </div>
              </Card>

              <Card className="lg:col-span-7">
                <CardHeader
                  title="Contribution Activity (Last 30 Days)"
                  subtitle="LeetCode submissions paired with GitHub contribution events"
                  icon={<Activity className="h-4 w-4" />}
                />
                <div className="p-5">
                  <CombinedActivityChart
                    leetcodeActivity={lc?.dailyActivity ?? []}
                    githubActivity={data.githubActivity?.dailyActivity ?? []}
                  />
                </div>
              </Card>
            </div>

            {/* Recent Submissions & Commits */}
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader
                  title="Recent LeetCode Submissions"
                  subtitle={
                    lc?.availability.submissions
                      ? 'Latest accepted submissions from your public profile'
                      : 'Public accepted submission feed'
                  }
                />
                <div className="divide-y divide-borderSubtle/70">
                  {lc && lc.recentSubmissions.length > 0 ? (
                    lc.recentSubmissions.slice(0, 7).map((sub) => (
                      <div
                        key={sub.id}
                        className="flex items-center justify-between gap-3 px-5 py-3 text-xs"
                      >
                        <div className="min-w-0">
                          <a
                            href={sub.url}
                            target="_blank"
                            rel="noreferrer"
                            className="block truncate font-medium text-slate-100 hover:text-cyan-300"
                          >
                            {sub.title}
                          </a>
                          <span className="text-[11px] text-slate-400">
                            {sub.lang} • {formatRelativeTime(sub.timestamp)}
                          </span>
                        </div>
                        <StatusBadge tone="emerald">{sub.statusDisplay}</StatusBadge>
                      </div>
                    ))
                  ) : (
                    <EmptyState
                      icon={<Code2 className="h-5 w-5" />}
                      title="No recent submissions available"
                      description={
                        lc
                          ? 'LeetCode did not return recent accepted submissions for this profile.'
                          : 'Connect your LeetCode username to view recent submissions.'
                      }
                    />
                  )}
                </div>
              </Card>

              <Card>
                <CardHeader
                  title="Recent GitHub Commits"
                  subtitle={
                    settings.selectedRepoFullName
                      ? `Latest commits in ${settings.selectedRepoFullName}`
                      : 'Latest commits across your repositories'
                  }
                  icon={<GitCommit className="h-4 w-4" />}
                />
                <div className="divide-y divide-borderSubtle/70">
                  {auth.connected && data.githubCommits.length > 0 ? (
                    data.githubCommits.slice(0, 7).map((commit) => (
                      <div
                        key={commit.sha}
                        className="flex items-center justify-between gap-3 px-5 py-3 text-xs"
                      >
                        <div className="min-w-0">
                          <a
                            href={commit.htmlUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="block truncate font-medium text-slate-100 hover:text-cyan-300"
                          >
                            {commit.message}
                          </a>
                          <span className="text-[11px] text-slate-400">
                            {commit.repoFullName} • {formatRelativeTime(commit.date)}
                          </span>
                        </div>
                        <span className="shrink-0 rounded-md border border-borderSubtle bg-canvas px-2 py-0.5 font-mono text-[11px] text-slate-300">
                          {commit.shortSha}
                        </span>
                      </div>
                    ))
                  ) : (
                    <EmptyState
                      icon={<Github className="h-5 w-5" />}
                      title="No GitHub commits available"
                      description={
                        auth.connected
                          ? 'No commits found in the selected repository yet.'
                          : 'Connect GitHub to inspect repository commits and contribution history.'
                      }
                    />
                  )}
                </div>
              </Card>
            </div>
          </>
        ) : null}

        {/* LEETCODE ANALYTICS TAB */}
        {tab === 'leetcode' ? (
          <div className="space-y-6">
            {!lc ? (
              <Card>
                <EmptyState
                  icon={<Code2 className="h-6 w-6" />}
                  title="Connect LeetCode Profile"
                  description="Enter your public LeetCode username in Settings or the Welcome banner to inspect topic performance, contest history, and solved statistics."
                />
              </Card>
            ) : (
              <>
                <div className="grid gap-6 lg:grid-cols-12">
                  <Card className={selectedTopic ? 'lg:col-span-7' : 'lg:col-span-8'}>
                    <CardHeader
                      title="DSA Topic-Wise Performance"
                      subtitle="Top 10 tags by problems solved • Click any bar to view solved problems on the right"
                      icon={<Layers className="h-4 w-4" />}
                    />
                    <div className="p-5">
                      <TopicPerformanceChart
                        topics={lc.topics}
                        selectedTagSlug={selectedTopic?.tagSlug ?? null}
                        onSelectTopic={(t) => handleSelectTopic(t, false)}
                      />
                    </div>
                  </Card>

                  <div className={selectedTopic ? 'lg:col-span-5' : 'lg:col-span-4'}>
                    {selectedTopic ? (
                      <Card className="h-full border-cyan-500/35">
                        <CardHeader
                          title={`Solved in ${selectedTopic.tagName}`}
                          subtitle={`${topicProblems.length} listed • ${selectedTopic.problemsSolved} total solved on LeetCode`}
                          icon={<CheckCircle2 className="h-4 w-4 text-cyan-400" />}
                          action={
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleSelectTopic(selectedTopic, true)}
                                disabled={topicProblemsLoading}
                                title="Refresh solved list from LeetCode session"
                                className="inline-flex items-center gap-1 rounded-lg border border-borderSubtle bg-canvas px-2 py-1 text-[11px] font-medium text-slate-300 hover:border-cyan-500/40 hover:text-cyan-200 disabled:opacity-60"
                              >
                                <RefreshCw
                                  className={`h-3 w-3 ${topicProblemsLoading ? 'animate-spin' : ''}`}
                                />
                                Refresh
                              </button>
                              <button
                                type="button"
                                onClick={() => setSelectedTopic(null)}
                                title="Close side list"
                                className="rounded-lg border border-borderSubtle bg-canvas p-1 text-slate-400 hover:text-white"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          }
                        />
                        <div className="space-y-3 p-4 text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="relative min-w-[140px] flex-1">
                              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
                              <input
                                type="text"
                                value={topicSearch}
                                onChange={(e) => setTopicSearch(e.target.value)}
                                placeholder="Filter solved problems..."
                                className="w-full rounded-lg border border-borderSubtle bg-canvas py-1.5 pl-8 pr-2.5 text-[11px] text-slate-200 placeholder-slate-500 outline-none focus:border-cyan-500/50"
                              />
                            </div>
                            <div className="flex items-center gap-1">
                              {(['ALL', 'Easy', 'Medium', 'Hard'] as const).map((diff) => (
                                <button
                                  key={diff}
                                  type="button"
                                  onClick={() => setTopicDiffFilter(diff)}
                                  className={`rounded-lg border px-2 py-1 text-[10px] font-semibold transition ${
                                    topicDiffFilter === diff
                                      ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                                      : 'border-borderSubtle bg-canvas text-slate-400 hover:text-slate-200'
                                  }`}
                                >
                                  {diff}
                                </button>
                              ))}
                            </div>
                          </div>

                          {topicProblemsLoading ? (
                            <div className="flex h-56 flex-col items-center justify-center gap-2 text-slate-400">
                              <Loader2 className="h-5 w-5 animate-spin text-cyan-400" />
                              <span>Loading solved {selectedTopic.tagName} problems...</span>
                            </div>
                          ) : topicProblemsError ? (
                            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-rose-200">
                              {topicProblemsError}
                            </div>
                          ) : filteredTopicProblems.length === 0 ? (
                            <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-xl border border-borderSubtle bg-canvas p-4 text-center text-slate-400">
                              <p className="font-medium text-slate-300">
                                No matching solved {selectedTopic.tagName} problems found yet.
                              </p>
                              <p className="text-[11px]">
                                Keep leetcode.com open &amp; signed in, or click Refresh to fetch your full solved list.
                              </p>
                            </div>
                          ) : (
                            <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
                              {filteredTopicProblems.map((prob) => (
                                <div
                                  key={prob.titleSlug}
                                  className="flex items-center justify-between gap-2 rounded-xl border border-borderSubtle bg-canvas px-3 py-2 transition hover:border-cyan-500/40"
                                >
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5">
                                      <span className="truncate font-medium text-white">
                                        {prob.questionFrontendId ? `${prob.questionFrontendId}. ` : ''}
                                        {prob.title}
                                      </span>
                                    </div>
                                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                                      <StatusBadge
                                        tone={
                                          prob.difficulty === 'Easy'
                                            ? 'emerald'
                                            : prob.difficulty === 'Medium'
                                              ? 'amber'
                                              : 'rose'
                                        }
                                      >
                                        {prob.difficulty}
                                      </StatusBadge>
                                      {prob.alreadySynced ? (
                                        <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
                                          GitHub Synced ✓
                                        </span>
                                      ) : null}
                                    </div>
                                  </div>
                                  <div className="flex shrink-0 items-center gap-1.5">
                                    {prob.syncedHtmlUrl ? (
                                      <a
                                        href={prob.syncedHtmlUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2 py-1 text-[10px] font-medium text-emerald-200 hover:bg-emerald-500/20"
                                      >
                                        Code
                                      </a>
                                    ) : null}
                                    <a
                                      href={prob.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 rounded-lg border border-borderSubtle bg-surfaceElevated px-2 py-1 text-[10px] font-medium text-slate-200 hover:border-cyan-500/40 hover:text-cyan-200"
                                    >
                                      LC
                                      <ExternalLink className="h-2.5 w-2.5" />
                                    </a>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </Card>
                    ) : (
                      contestInfoCard
                    )}
                  </div>
                </div>

                {selectedTopic ? contestInfoCard : null}

                {/* All Topic Tags Grid */}
                <Card>
                  <CardHeader
                    title="Complete Topic Breakdown"
                    subtitle={`${lc.topics.length} DSA topics retrieved from LeetCode`}
                  />
                  <div className="grid gap-2.5 p-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {lc.topics.length > 0 ? (
                      lc.topics.map((topic) => {
                        const isSelected = selectedTopic?.tagSlug === topic.tagSlug;
                        return (
                          <button
                            key={topic.tagSlug}
                            type="button"
                            onClick={() => handleSelectTopic(topic, false)}
                            className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                              isSelected
                                ? 'border-cyan-500/60 bg-cyan-500/15'
                                : 'border-borderSubtle bg-canvas hover:border-indigo-500/50'
                            }`}
                          >
                            <span className="truncate font-medium text-slate-200">
                              {topic.tagName}
                            </span>
                            <span className="ml-2 rounded-md bg-indigo-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-300">
                              {topic.problemsSolved}
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <p className="col-span-full text-xs text-slate-400">
                        Topic breakdown is unavailable for this account.
                      </p>
                    )}
                  </div>
                </Card>

                {lc.availability.notes.length > 0 ? (
                  <Card className="border-amber-500/20 bg-amber-500/5 p-4">
                    <p className="text-xs font-semibold text-amber-300">Data Availability Notes</p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-amber-200/80">
                      {lc.availability.notes.map((note) => (
                        <li key={note}>{note}</li>
                      ))}
                    </ul>
                  </Card>
                ) : null}
              </>
            )}
          </div>
        ) : null}

        {/* GITHUB INTELLIGENCE & SYNC TAB */}
        {tab === 'github' ? (
          <TabErrorBoundary resetKey="github">
            <Suspense fallback={<TabSkeleton />}>
              <GitHubIntelligenceTab
                data={data}
                settings={settings}
                onRepoSelect={handleRepoSelect}
                onConnectGitHub={handleConnectGitHub}
                onUpdated={loadState}
              />
            </Suspense>
          </TabErrorBoundary>
        ) : null}

        {/* SETTINGS TAB */}
        {tab === 'settings' ? (
          <TabErrorBoundary resetKey="settings">
            <Suspense fallback={<TabSkeleton />}>
              <OptionsApp embedded onChanged={loadState} />
            </Suspense>
          </TabErrorBoundary>
        ) : null}

        {/* AI COACH TAB */}
        {tab === 'ai' ? (
          <TabErrorBoundary resetKey="ai">
            <Suspense fallback={<TabSkeleton />}>
              <AICoachTab
                recommendations={recommendations}
                syncing={syncing}
                lastGeneratedLabel={
                  recommendations ? formatRelativeTime(recommendations.generatedAt) : ''
                }
                onRefresh={handleRegenerateAdvice}
                onOpenSyncTab={() => setTab('github')}
                onConnectGitHub={() => handleConnectGitHub(false)}
              />
            </Suspense>
          </TabErrorBoundary>
        ) : null}

        {/* AI DSA MENTOR TAB */}
        {tab === 'dsa_mentor' ? (
          <TabErrorBoundary resetKey="dsa_mentor">
            <Suspense fallback={<TabSkeleton />}>
              <DSAMentorTab
                report={data.dsaReport}
                attempts={data.attemptTelemetry}
                onUpdated={loadState}
                onOpenCodeReviewer={() => setTab('code_reviewer')}
              />
            </Suspense>
          </TabErrorBoundary>
        ) : null}

        {/* AI CODE REVIEWER TAB */}
        {tab === 'code_reviewer' ? (
          <TabErrorBoundary resetKey="code_reviewer">
            <Suspense fallback={<TabSkeleton />}>
              <CodeReviewerTab
                activeProblem={activeProblem}
                history={data.codeReviewHistory}
                onReviewed={loadState}
              />
            </Suspense>
          </TabErrorBoundary>
        ) : null}

        {/* LEARNING ROADMAP TAB */}
        {tab === 'roadmap' ? (
          <TabErrorBoundary resetKey="roadmap">
            <Suspense fallback={<TabSkeleton />}>
              <LearningRoadmapTab
                roadmap={data.adaptiveRoadmap}
                progress={data.roadmapProgress}
                onUpdated={loadState}
              />
            </Suspense>
          </TabErrorBoundary>
        ) : null}

        {/* 120-DAY CHATGPT PROMPT & DAILY EXPLANATION HUB */}
        {tab === 'daily_prompts' ? (
          <TabErrorBoundary resetKey="daily_prompts">
            <Suspense fallback={<TabSkeleton />}>
              <DailyPromptHubTab
                roadmap={data.adaptiveRoadmap}
                progress={data.roadmapProgress}
              />
            </Suspense>
          </TabErrorBoundary>
        ) : null}

        {/* SMART REVISION TAB */}
        {tab === 'revision' ? (
          <TabErrorBoundary resetKey="revision">
            <Suspense fallback={<TabSkeleton />}>
              <SmartRevisionTab plan={data.revisionPlan} onUpdated={loadState} />
            </Suspense>
          </TabErrorBoundary>
        ) : null}

        {/* MOCK INTERVIEWS TAB */}
        {tab === 'mock_interview' ? (
          <TabErrorBoundary resetKey="mock_interview">
            <Suspense fallback={<TabSkeleton />}>
              <MockInterviewTab
                history={data.mockInterviewHistory}
                initialCompany={interviewCompany}
                onUpdated={loadState}
              />
            </Suspense>
          </TabErrorBoundary>
        ) : null}

        {/* COMPANY PREPARATION TAB */}
        {tab === 'company_prep' ? (
          <TabErrorBoundary resetKey="company_prep">
            <Suspense fallback={<TabSkeleton />}>
              <CompanyPrepTab
                companies={data.companyProfiles}
                onUpdated={loadState}
                onStartMockInterview={(companyName) => {
                  setInterviewCompany(companyName);
                  setTab('mock_interview');
                }}
              />
            </Suspense>
          </TabErrorBoundary>
        ) : null}

        {/* PLACEMENT READINESS TAB */}
        {tab === 'readiness' ? (
          <TabErrorBoundary resetKey="readiness">
            <Suspense fallback={<TabSkeleton />}>
              <PlacementReadinessTab
                report={data.placementReadiness}
                onUpdated={loadState}
              />
            </Suspense>
          </TabErrorBoundary>
        ) : null}
        </main>
      </div>

      {showUploadModal && activeProblem ? (
        <Suspense fallback={null}>
          <UploadModal
            problem={activeProblem}
            repos={data.githubRepos}
            settings={settings}
            onClose={() => setShowUploadModal(false)}
            onUploaded={loadState}
          />
        </Suspense>
      ) : null}

      {showGuideModal && activeProblem ? (
        <Suspense fallback={null}>
          <ProblemGuideModal
            titleSlug={activeProblem.titleSlug}
            problemTitle={activeProblem.title}
            onClose={() => setShowGuideModal(false)}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
