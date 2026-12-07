import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  ExternalLink,
  FolderTree,
  Github,
  KeyRound,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Server,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Card, CardHeader, StatusBadge } from '../components/ui/Card';
import { RECOMMENDED_FOLDERS } from '../constants/folders';
import {
  connectGitHubWithPat,
  disconnectGitHub,
  getOAuthConfig,
  hasRepoWriteAccess,
  startGitHubOAuth,
} from '../services/auth';
import { createGitHubRepo, refreshGitHubRepos } from '../services/github';
import {
  clearCachedData,
  getAllDashboardState,
  saveSettings,
  type LocalStoreShape,
} from '../services/storage';
import { syncAllDashboardData } from '../services/sync';
import type { ExtensionSettings } from '../types';

export function OptionsApp({
  embedded = false,
  onChanged,
}: {
  embedded?: boolean;
  onChanged?: () => void;
} = {}) {
  const [settings, setSettings] = useState<ExtensionSettings | null>(null);
  const [data, setData] = useState<LocalStoreShape | null>(null);
  const [oauthConfigured, setOauthConfigured] = useState<boolean | null>(null);
  const [callbackUrl, setCallbackUrl] = useState('https://codesync-ql9v.onrender.com/auth/github/callback');
  const [serverOnline, setServerOnline] = useState<boolean | null>(null);

  const [patInput, setPatInput] = useState('');
  const [showPatForm, setShowPatForm] = useState(false);
  const [newRepoName, setNewRepoName] = useState('leetcode-solutions');
  const [newRepoPrivate, setNewRepoPrivate] = useState(false);
  const [showCreateRepo, setShowCreateRepo] = useState(false);
  const [createRepoError, setCreateRepoError] = useState<string | null>(null);

  const [busy, setBusy] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);

  const loadAll = useCallback(async () => {
    const res = await getAllDashboardState();
    setSettings(res.settings);
    setData(res.state);

    try {
      const cfg = await getOAuthConfig();
      setOauthConfigured(cfg.oauthConfigured);
      if (cfg.callbackUrl) setCallbackUrl(cfg.callbackUrl);
      setServerOnline(true);
    } catch {
      setServerOnline(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleSaveGeneral(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setBusy('save');
    setBanner(null);
    try {
      await saveSettings(settings);
      const result = await syncAllDashboardData({ forceRefresh: true });
      await loadAll();
      onChanged?.();
      if (result.errors.length > 0) {
        setBanner({ tone: 'err', text: result.errors[0] });
      } else {
        setBanner({ tone: 'ok', text: 'Settings saved and data refreshed.' });
      }
    } catch (err) {
      setBanner({
        tone: 'err',
        text: err instanceof Error ? err.message : 'Unable to save settings.',
      });
    } finally {
      setBusy(null);
    }
  }

  async function handleOAuthConnect(
    enableUploadOverride?: boolean,
    includePrivateOverride?: boolean
  ) {
    if (!settings) return;
    setBusy('oauth');
    setBanner(null);
    setCreateRepoError(null);
    try {
      const enableUpload =
        enableUploadOverride !== undefined ? enableUploadOverride : settings.enableSolutionUpload;
      const includePrivateRepos =
        includePrivateOverride !== undefined
          ? includePrivateOverride
          : settings.includePrivateReposInOAuth;
      await startGitHubOAuth({
        enableUpload,
        includePrivateRepos,
      });
    } catch (err) {
      setBanner({
        tone: 'err',
        text: err instanceof Error ? err.message : 'GitHub OAuth failed.',
      });
      setBusy(null);
    }
  }

  async function handlePatConnect(e: React.FormEvent) {
    e.preventDefault();
    if (!patInput.trim()) return;
    setBusy('pat');
    setBanner(null);
    try {
      await connectGitHubWithPat(patInput.trim());
      setPatInput('');
      setShowPatForm(false);
      await syncAllDashboardData({ forceRefresh: true });
      await loadAll();
      onChanged?.();
      setBanner({ tone: 'ok', text: 'GitHub connected via Personal Access Token.' });
    } catch (err) {
      setBanner({
        tone: 'err',
        text: err instanceof Error ? err.message : 'Token verification failed.',
      });
    } finally {
      setBusy(null);
    }
  }

  async function handleDisconnect() {
    setBusy('disconnect');
    await disconnectGitHub();
    await loadAll();
    onChanged?.();
    setBanner({ tone: 'ok', text: 'Disconnected from GitHub.' });
    setBusy(null);
  }

  async function handleCreateRepo(e: React.FormEvent) {
    e.preventDefault();
    if (!newRepoName.trim()) {
      setCreateRepoError('Please enter a repository name.');
      return;
    }
    setBusy('createRepo');
    setBanner(null);
    setCreateRepoError(null);
    try {
      const created = await createGitHubRepo({
        name: newRepoName.trim(),
        isPrivate: newRepoPrivate,
      });
      const updated = await saveSettings({
        selectedRepoFullName: created.fullName,
        selectedRepoOwner: created.owner,
        selectedRepoName: created.name,
        selectedRepoBranch: created.defaultBranch,
      });
      setSettings(updated);
      setShowCreateRepo(false);
      await loadAll();
      onChanged?.();
      setBanner({ tone: 'ok', text: `Created and selected ${created.fullName}.` });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not create repository.';
      setCreateRepoError(msg);
      setBanner({ tone: 'err', text: msg });
    } finally {
      setBusy(null);
    }
  }

  async function handleSelectRepo(fullName: string) {
    if (!settings || !data) return;
    const repo = data.githubRepos.find((r) => r.fullName === fullName);
    if (!repo) return;
    const updated = await saveSettings({
      selectedRepoFullName: repo.fullName,
      selectedRepoOwner: repo.owner,
      selectedRepoName: repo.name,
      selectedRepoBranch: repo.defaultBranch,
    });
    setSettings(updated);
    setBanner({ tone: 'ok', text: `Target repository set to ${repo.fullName}.` });
  }

  async function handleClearCache() {
    setBusy('clear');
    await clearCachedData();
    await loadAll();
    setBanner({ tone: 'ok', text: 'Cleared cached analytics and sync history.' });
    setBusy(null);
  }

  if (!settings || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  const auth = data.auth;

  return (
    <div className={embedded ? 'text-slate-100' : 'min-h-screen bg-canvas text-slate-100'}>
      <div className={embedded ? 'mx-auto max-w-4xl space-y-6' : 'mx-auto max-w-4xl px-6 py-8'}>
        {!embedded ? (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-white shadow-lg shadow-indigo-500/20">
                <Code2 className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">CodeSync AI Settings</h1>
                <p className="text-xs text-slate-400">
                  Configure LeetCode profile, GitHub OAuth, repository mapping, and backend URL
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') })}
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
            >
              Open Dashboard
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}

        {banner ? (
          <div
            className={`mb-6 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs ${
              banner.tone === 'ok'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
            }`}
          >
            {banner.tone === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            <span>{banner.text}</span>
          </div>
        ) : null}

        <div className="space-y-6">
          {/* Backend Connection */}
          <Card>
            <CardHeader
              title="Backend API Server"
              subtitle="Handles secure GitHub OAuth exchange, LeetCode public GraphQL queries, and AI analysis"
              icon={<Server className="h-4 w-4" />}
              action={
                serverOnline === true ? (
                  <StatusBadge tone="emerald">Server Online</StatusBadge>
                ) : serverOnline === false ? (
                  <StatusBadge tone="rose">Unreachable</StatusBadge>
                ) : (
                  <StatusBadge tone="slate">Checking...</StatusBadge>
                )
              }
            />
            <form onSubmit={handleSaveGeneral} className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Backend Base URL
                  </label>
                  <input
                    type="url"
                    value={settings.backendUrl}
                    onChange={(e) => setSettings({ ...settings, backendUrl: e.target.value })}
                    className="w-full rounded-xl border border-borderSubtle bg-canvas px-3 py-2 text-xs text-white outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    LeetCode Username (Public Profile Only)
                  </label>
                  <input
                    type="text"
                    value={settings.leetcodeUsername}
                    onChange={(e) => setSettings({ ...settings, leetcodeUsername: e.target.value })}
                    placeholder="e.g. neetcoder"
                    className="w-full rounded-xl border border-borderSubtle bg-canvas px-3 py-2 text-xs text-white outline-none focus:border-accent"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    CodeSync AI never requests or stores your LeetCode password.
                  </p>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Gemini API Key (Optional Override for AI Agent &amp; Coach)
                </label>
                <input
                  type="password"
                  value={settings.geminiApiKey ?? ''}
                  onChange={(e) => setSettings({ ...settings, geminiApiKey: e.target.value })}
                  placeholder="Optional: paste your Google AI Studio Gemini API key"
                  className="w-full rounded-xl border border-borderSubtle bg-canvas px-3 py-2 text-xs text-white outline-none focus:border-accent"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Leave empty to use the server&apos;s built-in Gemini key + Web Search Agent.
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={busy === 'save'}
                  className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
                >
                  {busy === 'save' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                  Save & Sync Profile
                </button>
              </div>
            </form>
          </Card>

          {/* GitHub Authentication */}
          <Card>
            <CardHeader
              title="GitHub Authentication"
              subtitle="Access tokens are stored encrypted on the backend and never exposed to extension source or logs"
              icon={<Github className="h-4 w-4" />}
              action={
                auth.connected ? (
                  <StatusBadge tone="emerald">Connected as @{auth.user?.login}</StatusBadge>
                ) : (
                  <StatusBadge tone="slate">Not Connected</StatusBadge>
                )
              }
            />
            <div className="space-y-4 p-5">
              {auth.connected && auth.user ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-borderSubtle bg-canvas p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={auth.user.avatarUrl}
                        alt={auth.user.login}
                        className="h-10 w-10 rounded-full border border-borderSubtle"
                      />
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {auth.user.name || auth.user.login}
                        </p>
                        <p className="text-xs text-slate-400">
                          @{auth.user.login} • Method: {auth.authMethod?.toUpperCase()} • Scopes:{' '}
                          {auth.scopes.length > 0 ? auth.scopes.join(', ') : 'read:user'}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {!hasRepoWriteAccess(auth) ? (
                        <button
                          type="button"
                          onClick={() => handleOAuthConnect(true)}
                          disabled={busy === 'oauth'}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-3 py-2 text-xs font-medium text-indigo-200 hover:bg-indigo-500/25"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Enable Solution Uploading
                        </button>
                      ) : auth.authMethod === 'oauth' && !auth.scopes.includes('repo') ? (
                        <button
                          type="button"
                          onClick={() => handleOAuthConnect(true, true)}
                          disabled={busy === 'oauth'}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Allow Private Repos
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={handleDisconnect}
                        disabled={busy === 'disconnect'}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Disconnect
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2.5 rounded-xl border border-borderSubtle bg-canvas p-4">
                    <p className="text-xs font-semibold text-slate-200">
                      Minimum Necessary Permissions
                    </p>
                    <label className="flex items-center gap-2.5 text-xs text-slate-300">
                      <input
                        type="checkbox"
                        checked={settings.enableSolutionUpload}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setSettings({
                            ...settings,
                            enableSolutionUpload: checked,
                            ...(checked ? { autoUploadOnAccept: true } : {}),
                          });
                          saveSettings({
                            enableSolutionUpload: checked,
                            ...(checked ? { autoUploadOnAccept: true } : {}),
                          });
                        }}
                        className="h-4 w-4 rounded border-borderSubtle bg-surface text-accent"
                      />
                      <span>
                        Enable Solution Uploading (requests{' '}
                        <code className="text-cyan-300">public_repo</code> write access; unchecked
                        uses read-only <code className="text-emerald-300">read:user</code>)
                      </span>
                    </label>
                    {settings.enableSolutionUpload ? (
                      <label className="flex items-center gap-2.5 pl-6 text-xs text-slate-300">
                        <input
                          type="checkbox"
                          checked={settings.includePrivateReposInOAuth}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setSettings({ ...settings, includePrivateReposInOAuth: checked });
                            saveSettings({ includePrivateReposInOAuth: checked });
                          }}
                          className="h-4 w-4 rounded border-borderSubtle bg-surface text-accent"
                        />
                        <span>
                          Also include private repositories (<code className="text-amber-300">repo</code>{' '}
                          scope)
                        </span>
                      </label>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleOAuthConnect()}
                      disabled={busy === 'oauth' || oauthConfigured === false}
                      className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
                    >
                      {busy === 'oauth' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ShieldCheck className="h-3.5 w-3.5" />
                      )}
                      Connect GitHub
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowPatForm(!showPatForm)}
                      className="inline-flex items-center gap-2 rounded-xl border border-borderSubtle bg-surfaceElevated px-3.5 py-2 text-xs font-medium text-slate-200 hover:text-white"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      Use Personal Access Token
                    </button>
                  </div>

                  {oauthConfigured === false ? (
                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                      <p className="font-semibold">OAuth App credentials not detected in server/.env</p>
                      <p className="mt-1 text-amber-200/80">
                        Set <code>GITHUB_CLIENT_ID</code> and <code>GITHUB_CLIENT_SECRET</code> in{' '}
                        <code>server/.env</code> with callback URL{' '}
                        <code className="select-all text-white">{callbackUrl}</code>, or connect
                        with a Personal Access Token above.
                      </p>
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-400">
                      GitHub OAuth Callback URL:{' '}
                      <code className="select-all text-cyan-300">{callbackUrl}</code>
                    </p>
                  )}

                  {showPatForm ? (
                    <form
                      onSubmit={handlePatConnect}
                      className="flex flex-col gap-2 rounded-xl border border-borderSubtle bg-canvas p-4 sm:flex-row"
                    >
                      <input
                        type="password"
                        value={patInput}
                        onChange={(e) => setPatInput(e.target.value)}
                        placeholder="ghp_... or github_pat_..."
                        className="flex-1 rounded-xl border border-borderSubtle bg-surface px-3 py-2 text-xs text-white outline-none focus:border-accent"
                      />
                      <button
                        type="submit"
                        disabled={busy === 'pat'}
                        className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                      >
                        {busy === 'pat' ? 'Verifying...' : 'Verify & Connect'}
                      </button>
                    </form>
                  ) : null}
                </div>
              )}
            </div>
          </Card>

          {/* Repository & Sync Mapping */}
          <Card>
            <CardHeader
              title="LeetCode to GitHub Repository & Folder Mapping"
              subtitle="Choose where accepted LeetCode solutions are committed"
              icon={<FolderTree className="h-4 w-4" />}
              action={
                auth.connected ? (
                  <button
                    type="button"
                    onClick={() => refreshGitHubRepos().then(loadAll)}
                    className="inline-flex items-center gap-1 rounded-lg border border-borderSubtle bg-surfaceElevated px-2.5 py-1 text-xs text-slate-300 hover:text-white"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Refresh Repos
                  </button>
                ) : null
              }
            />
            <div className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Target GitHub Repository
                  </label>
                  <select
                    value={settings.selectedRepoFullName}
                    onChange={(e) => handleSelectRepo(e.target.value)}
                    disabled={!auth.connected}
                    className="w-full rounded-xl border border-borderSubtle bg-canvas px-3 py-2 text-xs text-white outline-none focus:border-accent disabled:opacity-50"
                  >
                    <option value="">-- Select a repository --</option>
                    {data.githubRepos.map((repo) => (
                      <option key={repo.id} value={repo.fullName}>
                        {repo.fullName} {repo.isPrivate ? '(Private)' : '(Public)'}
                      </option>
                    ))}
                  </select>
                  {auth.connected ? (
                    <button
                      type="button"
                      onClick={() => setShowCreateRepo(!showCreateRepo)}
                      className="mt-2 inline-flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Create new repository
                    </button>
                  ) : null}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Root Folder Prefix
                  </label>
                  <input
                    type="text"
                    value={settings.rootFolder}
                    onChange={(e) => setSettings({ ...settings, rootFolder: e.target.value })}
                    onBlur={() => saveSettings({ rootFolder: settings.rootFolder })}
                    className="w-full rounded-xl border border-borderSubtle bg-canvas px-3 py-2 text-xs text-white outline-none focus:border-accent"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    Organized into {settings.rootFolder || 'LeetCode'}/Arrays, Strings, BinarySearch,
                    LinkedList, Stack, Queue, Trees, etc.
                  </p>
                </div>
              </div>

              {showCreateRepo ? (
                <form
                  onSubmit={handleCreateRepo}
                  className="space-y-3 rounded-xl border border-borderSubtle bg-canvas p-3.5"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="text"
                      value={newRepoName}
                      onChange={(e) => setNewRepoName(e.target.value)}
                      placeholder="leetcode-solutions"
                      className="flex-1 rounded-lg border border-borderSubtle bg-surface px-3 py-1.5 text-xs text-white outline-none focus:border-accent"
                    />
                    <label className="flex items-center gap-1.5 text-xs text-slate-300">
                      <input
                        type="checkbox"
                        checked={newRepoPrivate}
                        onChange={(e) => {
                          setNewRepoPrivate(e.target.checked);
                          setCreateRepoError(null);
                        }}
                      />
                      Private
                    </label>
                    <button
                      type="submit"
                      disabled={busy === 'createRepo'}
                      className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
                    >
                      {busy === 'createRepo' ? 'Creating...' : 'Create'}
                    </button>
                  </div>

                  {!hasRepoWriteAccess(auth) ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                      <span>
                        Write permission is required to create repositories (current scope:{' '}
                        <code>read:user</code>).
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOAuthConnect(true, newRepoPrivate)}
                        className="rounded-md bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-amber-400"
                      >
                        Authorize &amp; Enable
                      </button>
                    </div>
                  ) : newRepoPrivate && auth.authMethod === 'oauth' && !auth.scopes.includes('repo') ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                      <span>
                        Creating a private repo requires <code>repo</code> scope (current scope:{' '}
                        <code>{auth.scopes.join(', ')}</code>).
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOAuthConnect(true, true)}
                        className="rounded-md bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-amber-400"
                      >
                        Allow Private Repos
                      </button>
                    </div>
                  ) : null}

                  {createRepoError ? (
                    <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                      {createRepoError}
                    </div>
                  ) : null}
                </form>
              ) : null}

              <div className="grid gap-3 pt-2 sm:grid-cols-2">
                <label className="flex items-start gap-2.5 rounded-xl border border-borderSubtle bg-canvas p-3 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={settings.autoUploadOnAccept}
                    onChange={(e) => {
                      const next = { ...settings, autoUploadOnAccept: e.target.checked };
                      setSettings(next);
                      saveSettings({ autoUploadOnAccept: e.target.checked });
                    }}
                    className="mt-0.5 h-4 w-4 rounded border-borderSubtle bg-surface text-accent"
                  />
                  <div>
                    <p className="font-medium text-slate-100">Auto-upload ONLY when solution is Submitted &amp; Accepted</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Commits your code to GitHub automatically only after clicking Submit and passing all test cases (ignores Run tests).
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 rounded-xl border border-borderSubtle bg-canvas p-3 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={settings.includeProblemHeaderComment}
                    onChange={(e) => {
                      const next = { ...settings, includeProblemHeaderComment: e.target.checked };
                      setSettings(next);
                      saveSettings({ includeProblemHeaderComment: e.target.checked });
                    }}
                    className="mt-0.5 h-4 w-4 rounded border-borderSubtle bg-surface text-accent"
                  />
                  <div>
                    <p className="font-medium text-slate-100">Include problem metadata header</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Adds title, problem URL, and difficulty as comments at the top of the file.
                    </p>
                  </div>
                </label>
              </div>

              <div className="rounded-xl border border-borderSubtle bg-canvas p-3.5">
                <p className="text-xs font-medium text-slate-300">Folder Structure Preview</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {RECOMMENDED_FOLDERS.slice(0, 10).map((f) => (
                    <span
                      key={f}
                      className="rounded-md border border-borderSubtle bg-surface px-2 py-0.5 font-mono text-[11px] text-cyan-300"
                    >
                      {settings.rootFolder || 'LeetCode'}/{f}/
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* Maintenance */}
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <h3 className="text-sm font-semibold text-white">Local Cache & Storage</h3>
                <p className="text-xs text-slate-400">
                  Clear cached LeetCode statistics, GitHub commits, and AI recommendations.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClearCache}
                disabled={busy === 'clear'}
                className="inline-flex items-center gap-1.5 rounded-xl border border-borderSubtle bg-surfaceElevated px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-rose-500/40 hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear Cache
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
