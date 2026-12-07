import {
  BookOpen,
  CheckCircle2,
  Code2,
  ExternalLink,
  Flame,
  FolderGit2,
  GitBranch,
  Github,
  Loader2,
  LogOut,
  RefreshCw,
  Settings,
  Sparkles,
  Upload,
} from 'lucide-react';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { StatusBadge } from '../components/ui/Card';
import { disconnectGitHub, startGitHubOAuth } from '../services/auth';
import {
  getPopupState,
  POPUP_STORAGE_KEY_NAMES,
  saveSettings,
  type PopupStoreShape,
} from '../services/storage';
import { syncAllDashboardData } from '../services/sync';
import type { ExtensionSettings } from '../types';
import { ProblemGuideModal } from '../components/ProblemGuideModal';
import { UploadModal } from '../components/UploadModal';

export function PopupApp() {
  const [settings, setSettings] = useState<ExtensionSettings | null>(null);
  const [data, setData] = useState<PopupStoreShape | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [connectingGh, setConnectingGh] = useState(false);
  const [lcInput, setLcInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);

  const loadState = useCallback(async () => {
    const res = await getPopupState();
    setSettings(res.settings);
    setData(res.state);
    setLcInput(res.settings.leetcodeUsername || '');
    setLoading(false);
  }, []);

  useEffect(() => {
    loadState();
    let timer: ReturnType<typeof setTimeout> | null = null;
    const listener = (changes: Record<string, chrome.storage.StorageChange>) => {
      const relevant = Object.keys(changes).some((k) => POPUP_STORAGE_KEY_NAMES.has(k));
      if (!relevant) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        loadState();
      }, 40);
    };
    chrome.storage.onChanged.addListener(listener);
    return () => {
      if (timer) clearTimeout(timer);
      chrome.storage.onChanged.removeListener(listener);
    };
  }, [loadState]);

  async function handleSyncAll() {
    setSyncing(true);
    setError(null);
    try {
      const res = await syncAllDashboardData({ forceRefresh: true });
      if (res.errors.length > 0) {
        setError(res.errors[0]);
      }
      await loadState();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sync failed.');
    } finally {
      setSyncing(false);
    }
  }

  async function handleSaveLeetCode(e: React.FormEvent) {
    e.preventDefault();
    if (!lcInput.trim()) return;
    setSyncing(true);
    setError(null);
    try {
      await saveSettings({ leetcodeUsername: lcInput.trim() });
      const res = await syncAllDashboardData({ forceRefresh: true });
      if (res.errors.length > 0) setError(res.errors[0]);
      await loadState();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load LeetCode profile.');
    } finally {
      setSyncing(false);
    }
  }

  async function handleConnectGitHub() {
    setConnectingGh(true);
    setError(null);
    try {
      await startGitHubOAuth({ openInCurrentTab: false });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'GitHub OAuth failed.');
    } finally {
      setConnectingGh(false);
    }
  }

  async function handleDisconnectGitHub() {
    await disconnectGitHub();
    await loadState();
  }

  if (loading || !settings || !data) {
    return (
      <div className="flex h-[480px] w-[390px] items-center justify-center bg-canvas text-slate-400">
        <Loader2 className="h-5 w-5 animate-spin text-accent" />
      </div>
    );
  }

  const lc = data.leetcodeProfile;
  const auth = data.auth;
  const active = data.activeProblem;

  return (
    <div className="min-h-[500px] w-[390px] bg-canvas text-slate-100">
      {/* Top Bar */}
      <header className="flex items-center justify-between border-b border-borderSubtle bg-surface/95 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-white shadow-md shadow-indigo-500/20">
            <Code2 className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-white">CodeSync AI</h1>
            <p className="text-[11px] text-slate-400">LeetCode + GitHub Sync</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleSyncAll}
            disabled={syncing}
            title="Refresh data"
            className="rounded-lg border border-borderSubtle bg-surfaceElevated p-1.5 text-slate-300 hover:border-slate-600 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => chrome.runtime.openOptionsPage()}
            title="Settings"
            className="rounded-lg border border-borderSubtle bg-surfaceElevated p-1.5 text-slate-300 hover:border-slate-600 hover:text-white"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      <main className="space-y-3.5 p-4">
        {error || data.lastError ? (
          <div className="space-y-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-200">
            <p>{error || data.lastError}</p>
            {!auth.connected ||
            /credentials|expired|revoked|reconnect|401/i.test(error || data.lastError || '') ? (
              <button
                type="button"
                onClick={() => startGitHubOAuth({ enableUpload: settings.enableSolutionUpload })}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-400"
              >
                <Github className="h-3 w-3" />
                Reconnect GitHub
              </button>
            ) : null}
          </div>
        ) : null}

        {/* Account Connection Strip */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-borderSubtle bg-surface p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-400">LeetCode</span>
              {lc ? (
                <StatusBadge tone="emerald">Connected</StatusBadge>
              ) : (
                <StatusBadge tone="slate">Unlinked</StatusBadge>
              )}
            </div>
            {lc ? (
              <p className="mt-1.5 truncate text-xs font-semibold text-white">@{lc.username}</p>
            ) : (
              <form onSubmit={handleSaveLeetCode} className="mt-2 flex gap-1">
                <input
                  type="text"
                  value={lcInput}
                  onChange={(e) => setLcInput(e.target.value)}
                  placeholder="username"
                  className="w-full rounded-lg border border-borderSubtle bg-canvas px-2 py-1 text-[11px] text-white outline-none focus:border-accent"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-accent px-2 py-1 text-[11px] font-medium text-white hover:bg-accent-hover"
                >
                  Go
                </button>
              </form>
            )}
          </div>

          <div className="rounded-xl border border-borderSubtle bg-surface p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-400">GitHub</span>
              {auth.connected ? (
                <StatusBadge tone="cyan">Connected</StatusBadge>
              ) : (
                <StatusBadge tone="slate">Offline</StatusBadge>
              )}
            </div>
            {auth.connected && auth.user ? (
              <div className="mt-1.5 flex items-center justify-between gap-1.5">
                <div className="flex min-w-0 items-center gap-1.5">
                  <img
                    src={auth.user.avatarUrl}
                    alt={auth.user.login}
                    className="h-5 w-5 rounded-full border border-borderSubtle"
                  />
                  <p className="truncate text-xs font-semibold text-white">@{auth.user.login}</p>
                </div>
                <button
                  type="button"
                  onClick={handleDisconnectGitHub}
                  title="Disconnect GitHub"
                  className="rounded p-1 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                >
                  <LogOut className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleConnectGitHub}
                disabled={connectingGh}
                className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-100 hover:bg-slate-700"
              >
                {connectingGh ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Github className="h-3 w-3" />
                )}
                Connect GitHub
              </button>
            )}
          </div>
        </div>

        {/* Metrics Snapshot */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-borderSubtle bg-surface p-3">
            <div className="text-[11px] text-slate-400">Solved</div>
            <div className="mt-0.5 text-lg font-bold text-white">{lc ? lc.totalSolved : '—'}</div>
            {lc ? (
              <div className="mt-1 flex gap-1.5 text-[10px] font-medium">
                <span className="text-emerald-400">{lc.easySolved}E</span>
                <span className="text-amber-400">{lc.mediumSolved}M</span>
                <span className="text-rose-400">{lc.hardSolved}H</span>
              </div>
            ) : (
              <div className="mt-1 text-[10px] text-slate-500">Link profile</div>
            )}
          </div>

          <div className="rounded-xl border border-borderSubtle bg-surface p-3">
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <Flame className="h-3 w-3 text-amber-400" />
              Streak
            </div>
            <div className="mt-0.5 text-lg font-bold text-white">
              {lc && lc.streak !== null ? `${lc.streak}d` : '—'}
            </div>
            <div className="mt-1 text-[10px] text-slate-500">
              {lc?.totalActiveDays != null ? `${lc.totalActiveDays} active days` : 'Not available'}
            </div>
          </div>

          <div className="rounded-xl border border-borderSubtle bg-surface p-3">
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <FolderGit2 className="h-3 w-3 text-cyan-400" />
              Synced
            </div>
            <div className="mt-0.5 text-lg font-bold text-white">{data.syncedSolutions.length}</div>
            <div className="mt-1 truncate text-[10px] text-slate-500">
              {settings.selectedRepoName || 'No repo set'}
            </div>
          </div>
        </div>

        {/* Active LeetCode Problem Sync Card */}
        <div className="rounded-xl border border-borderSubtle bg-surface p-3.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <GitBranch className="h-3.5 w-3.5 text-accent" />
              Active Problem Sync
            </span>
            {active ? (
              <StatusBadge
                tone={
                  active.syncState === 'synced'
                    ? 'emerald'
                    : active.syncState === 'ready'
                    ? 'cyan'
                    : active.syncState === 'error'
                    ? 'rose'
                    : 'indigo'
                }
              >
                {active.syncState === 'synced'
                  ? 'Synced'
                  : active.syncState === 'ready'
                  ? 'Ready'
                  : active.syncState === 'uploading'
                  ? 'Uploading'
                  : active.syncState === 'error'
                  ? 'Error'
                  : 'Detected'}
              </StatusBadge>
            ) : null}
          </div>

          {active ? (
            <div className="mt-2.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-white">{active.title}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                    {active.suggestedFolder}/{active.suggestedFilename}
                  </p>
                </div>
                {active.difficulty ? (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                      active.difficulty === 'Easy'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : active.difficulty === 'Medium'
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'bg-rose-500/15 text-rose-300'
                    }`}
                  >
                    {active.difficulty}
                  </span>
                ) : null}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(true)}
                  disabled={!auth.connected || !active.accepted}
                  title={!active.accepted ? 'Submit & get Accepted on LeetCode first' : 'Upload to GitHub'}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {active.syncState === 'synced' ? 'Re-upload' : 'Upload'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowGuideModal(true)}
                  className="inline-flex items-center gap-1 rounded-lg border border-borderSubtle bg-surfaceElevated px-2.5 py-1.5 text-xs font-medium text-indigo-200 hover:text-white"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Approach
                </button>
                {active.existingHtmlUrl ? (
                  <a
                    href={active.existingHtmlUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-borderSubtle bg-surfaceElevated px-2.5 py-1.5 text-xs text-cyan-300 hover:text-cyan-200"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    View
                  </a>
                ) : null}
              </div>
            </div>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Open any problem on <span className="text-slate-200">leetcode.com</span> and submit a
              solution to automatically detect language, folder, and GitHub sync status.
            </p>
          )}
        </div>

        {/* AI Insight Teaser */}
        {data.recommendations?.recommendations?.[0] ? (
          <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/10 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              AI Coach Focus
            </div>
            <p className="mt-1 text-xs font-medium text-slate-100">
              {data.recommendations.recommendations[0].title}
            </p>
          </div>
        ) : null}

        {/* Open Full Dashboard */}
        <button
          type="button"
          onClick={() =>
            chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') })
          }
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 hover:brightness-110"
        >
          Open Full Dashboard
          <ExternalLink className="h-3.5 w-3.5" />
        </button>
      </main>

      {showUploadModal && active ? (
        <Suspense fallback={null}>
          <UploadModal
            problem={active}
            repos={data.githubRepos}
            settings={settings}
            onClose={() => setShowUploadModal(false)}
            onUploaded={loadState}
          />
        </Suspense>
      ) : null}

      {showGuideModal && active ? (
        <Suspense fallback={null}>
          <ProblemGuideModal
            titleSlug={active.titleSlug}
            problemTitle={active.title}
            onClose={() => setShowGuideModal(false)}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
