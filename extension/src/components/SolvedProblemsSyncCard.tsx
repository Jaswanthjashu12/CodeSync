import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileCode2,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  Square,
  Upload,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { hasRepoWriteAccess, startGitHubOAuth } from '../services/auth';
import {
  fetchLatestAcceptedSubmission,
  fetchSolvedProblemsFromBrowserSession,
} from '../services/leetcodeSession';
import { appendSyncedSolution } from '../services/storage';
import { evaluateProblemContext, uploadProblemToGitHub } from '../services/sync';
import type {
  ActiveProblemContext,
  AuthState,
  Difficulty,
  ExtensionSettings,
  GitHubRepo,
  SolvedProblemSummary,
} from '../types';
import { Card, CardHeader, EmptyState, StatusBadge } from './ui/Card';
import { UploadModal } from './UploadModal';

export function SolvedProblemsSyncCard({
  auth,
  settings,
  repos,
  onSynced,
}: {
  auth: AuthState;
  settings: ExtensionSettings;
  repos: GitHubRepo[];
  onSynced: () => void;
}) {
  const [problems, setProblems] = useState<SolvedProblemSummary[]>([]);
  const [loadedOnce, setLoadedOnce] = useState(false);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [leetcodeUser, setLeetcodeUser] = useState<string | null>(null);
  const [loadingList, setLoadingList] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unsynced' | 'synced'>('unsynced');
  const [diffFilter, setDiffFilter] = useState<'All' | Difficulty>('All');
  const [skipIfExists, setSkipIfExists] = useState(true);
  const [selectedSlugs, setSelectedSlugs] = useState<Set<string>>(new Set());

  const [rowStatus, setRowStatus] = useState<Record<string, { state: 'busy' | 'done' | 'err'; msg?: string }>>({});
  const [bulkProgress, setBulkProgress] = useState<{
    running: boolean;
    current: number;
    total: number;
    currentTitle: string;
    uploaded: number;
    skipped: number;
    failed: number;
  } | null>(null);
  const cancelBulkRef = useRef(false);

  const [error, setError] = useState<string | null>(null);
  const [modalProblem, setModalProblem] = useState<ActiveProblemContext | null>(null);
  const [preparingSlug, setPreparingSlug] = useState<string | null>(null);

  const writeAllowed = hasRepoWriteAccess(auth);
  const repoSelected = Boolean(settings.selectedRepoOwner && settings.selectedRepoName);

  async function handleFetchSolved() {
    setLoadingList(true);
    setError(null);
    try {
      const resp = await fetchSolvedProblemsFromBrowserSession();
      setProblems(resp.problems ?? []);
      setSignedIn(Boolean(resp.signedIn));
      setLeetcodeUser(resp.leetcodeUser ?? null);
      setLoadedOnce(true);
      setSelectedSlugs(new Set());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load solved problems.');
    } finally {
      setLoadingList(false);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      if (statusFilter === 'unsynced' && p.alreadySynced) return false;
      if (statusFilter === 'synced' && !p.alreadySynced) return false;
      if (diffFilter !== 'All' && p.difficulty !== diffFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.titleSlug.toLowerCase().includes(q) ||
        p.questionFrontendId.includes(q)
      );
    });
  }, [problems, search, statusFilter, diffFilter]);

  function toggleSlug(slug: string) {
    setSelectedSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((p) => selectedSlugs.has(p.titleSlug));

  function toggleSelectAllFiltered() {
    if (allFilteredSelected) {
      setSelectedSlugs((prev) => {
        const next = new Set(prev);
        for (const p of filtered) next.delete(p.titleSlug);
        return next;
      });
    } else {
      setSelectedSlugs((prev) => {
        const next = new Set(prev);
        for (const p of filtered) next.add(p.titleSlug);
        return next;
      });
    }
  }

  function selectAllFiltered() {
    setSelectedSlugs(new Set(filtered.map((p) => p.titleSlug)));
  }

  function selectAllVisibleUnsynced() {
    const slugs = filtered.filter((p) => !p.alreadySynced).map((p) => p.titleSlug);
    setSelectedSlugs(new Set(slugs));
  }

  async function uploadSingleProblem(problem: SolvedProblemSummary) {
    setError(null);
    setRowStatus((prev) => ({ ...prev, [problem.titleSlug]: { state: 'busy' } }));

    try {
      const sub = await fetchLatestAcceptedSubmission(problem.titleSlug);
      const context = await evaluateProblemContext({
        title: sub.title,
        titleSlug: sub.titleSlug,
        questionFrontendId: sub.questionFrontendId,
        difficulty: sub.difficulty,
        topicTags: sub.topicTags,
        language: sub.language,
        code: sub.code,
        accepted: true,
      });
      const record = await uploadProblemToGitHub({ problem: context });

      setProblems((prev) =>
        prev.map((item) =>
          item.titleSlug === problem.titleSlug
            ? {
                ...item,
                alreadySynced: true,
                syncedFilePath: record.filePath,
                syncedHtmlUrl: record.htmlUrl,
              }
            : item
        )
      );
      setRowStatus((prev) => ({
        ...prev,
        [problem.titleSlug]: { state: 'done', msg: record.filePath },
      }));
      onSynced();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed.';
      setRowStatus((prev) => ({
        ...prev,
        [problem.titleSlug]: { state: 'err', msg },
      }));
      setError(msg);
    }
  }

  async function handleReviewInModal(problem: SolvedProblemSummary) {
    setError(null);
    setPreparingSlug(problem.titleSlug);
    try {
      const sub = await fetchLatestAcceptedSubmission(problem.titleSlug);
      const context = await evaluateProblemContext({
        title: sub.title,
        titleSlug: sub.titleSlug,
        questionFrontendId: sub.questionFrontendId,
        difficulty: sub.difficulty,
        topicTags: sub.topicTags,
        language: sub.language,
        code: sub.code,
        accepted: true,
      });
      setModalProblem(context);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load submission code.');
    } finally {
      setPreparingSlug(null);
    }
  }

  async function handleBulkUpload() {
    const queue = problems.filter((p) => selectedSlugs.has(p.titleSlug));
    if (queue.length === 0) return;

    cancelBulkRef.current = false;
    setError(null);

    let uploaded = 0;
    let skipped = 0;
    let failed = 0;

    for (let i = 0; i < queue.length; i++) {
      if (cancelBulkRef.current) break;
      const item = queue[i];
      setBulkProgress({
        running: true,
        current: i + 1,
        total: queue.length,
        currentTitle: item.title,
        uploaded,
        skipped,
        failed,
      });
      setRowStatus((prev) => ({ ...prev, [item.titleSlug]: { state: 'busy' } }));

      try {
        const sub = await fetchLatestAcceptedSubmission(item.titleSlug);
        const context = await evaluateProblemContext({
          title: sub.title,
          titleSlug: sub.titleSlug,
          questionFrontendId: sub.questionFrontendId,
          difficulty: sub.difficulty,
          topicTags: sub.topicTags,
          language: sub.language,
          code: sub.code,
          accepted: true,
        });

        let path: string | null = null;
        let htmlUrl: string | null = null;
        let wasSkipped = false;

        if (skipIfExists && context.syncState === 'synced' && context.existingPath) {
          wasSkipped = true;
          path = context.existingPath;
          htmlUrl = context.existingHtmlUrl || null;
          await appendSyncedSolution({
            id: `${settings.selectedRepoFullName}:${context.existingPath}`,
            title: context.title,
            titleSlug: context.titleSlug,
            questionFrontendId: context.questionFrontendId,
            difficulty: context.difficulty,
            topicTags: context.topicTags,
            language: context.language,
            repoFullName: settings.selectedRepoFullName,
            filePath: context.existingPath,
            htmlUrl: context.existingHtmlUrl || '',
            commitSha: 'existing',
            syncedAt: new Date().toISOString(),
          });
        } else {
          const record = await uploadProblemToGitHub({ problem: context });
          path = record.filePath;
          htmlUrl = record.htmlUrl;
        }

        if (wasSkipped) skipped += 1;
        else uploaded += 1;

        setProblems((prev) =>
          prev.map((p) =>
            p.titleSlug === item.titleSlug
              ? { ...p, alreadySynced: true, syncedFilePath: path, syncedHtmlUrl: htmlUrl }
              : p
          )
        );
        setRowStatus((prev) => ({
          ...prev,
          [item.titleSlug]: {
            state: 'done',
            msg: wasSkipped ? `Already at ${path}` : `Uploaded ${path}`,
          },
        }));
      } catch (err) {
        failed += 1;
        setRowStatus((prev) => ({
          ...prev,
          [item.titleSlug]: {
            state: 'err',
            msg: err instanceof Error ? err.message : 'Failed',
          },
        }));
      }

      if (i < queue.length - 1 && !cancelBulkRef.current) {
        await new Promise((r) => setTimeout(r, 350));
      }
    }

    setBulkProgress({
      running: false,
      current: queue.length,
      total: queue.length,
      currentTitle: cancelBulkRef.current ? 'Cancelled' : 'Complete',
      uploaded,
      skipped,
      failed,
    });
    setSelectedSlugs(new Set());
    onSynced();
  }

  return (
    <>
      <Card>
        <CardHeader
          title="Upload Already Solved Questions to GitHub"
          subtitle="Fetch your solved LeetCode problems and their accepted source code from your active Chrome LeetCode session"
          icon={<FileCode2 className="h-4 w-4" />}
          action={
            <button
              type="button"
              onClick={handleFetchSolved}
              disabled={loadingList}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
            >
              {loadingList ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              {loadedOnce ? 'Reload Solved' : 'Load Solved Problems'}
            </button>
          }
        />

        <div className="space-y-4 p-5">
          {!writeAllowed ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
              <span>
                GitHub repository write permission is required before uploading solutions.
              </span>
              <button
                type="button"
                onClick={() => startGitHubOAuth({ enableUpload: true, openInCurrentTab: true })}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Enable Solution Uploading
              </button>
            </div>
          ) : !repoSelected ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
              Select or create a target GitHub repository above before uploading solved problems.
            </div>
          ) : null}

          {signedIn === false ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-xs text-cyan-100">
              <div>
                <p className="font-semibold">Not signed in to LeetCode in Chrome</p>
                <p className="mt-0.5 text-cyan-200/80">
                  Sign in at{' '}
                  <a
                    href="https://leetcode.com/accounts/login/"
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    leetcode.com
                  </a>{' '}
                  in your browser, then click <strong>Reload Solved</strong> so CodeSync AI can fetch
                  all solved problems and their accepted source code (we never ask for your LeetCode
                  password).
                </p>
              </div>
            </div>
          ) : null}

          {error ? (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          {!loadedOnce ? (
            <EmptyState
              icon={<FileCode2 className="h-5 w-5" />}
              title="Backfill your GitHub repository"
              description="Click 'Load Solved Problems' to fetch every problem you have already solved on LeetCode and upload selected solutions cleanly into topic folders."
            />
          ) : (
            <>
              {/* Filter & Bulk Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search # or title..."
                      className="rounded-xl border border-borderSubtle bg-canvas py-1.5 pl-8 pr-3 text-xs text-white outline-none focus:border-accent"
                    />
                  </div>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'all' | 'unsynced' | 'synced')}
                    className="rounded-xl border border-borderSubtle bg-canvas px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-accent"
                  >
                    <option value="unsynced">Not Synced ({problems.filter((p) => !p.alreadySynced).length})</option>
                    <option value="synced">Already Synced ({problems.filter((p) => p.alreadySynced).length})</option>
                    <option value="all">All Solved ({problems.length})</option>
                  </select>

                  <select
                    value={diffFilter}
                    onChange={(e) => setDiffFilter(e.target.value as 'All' | Difficulty)}
                    className="rounded-xl border border-borderSubtle bg-canvas px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-accent"
                  >
                    <option value="All">All Difficulties</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {leetcodeUser ? (
                    <span className="text-[11px] text-slate-400">
                      Session: <span className="text-slate-200">@{leetcodeUser}</span>
                    </span>
                  ) : null}
                  <button
                    type="button"
                    onClick={selectAllFiltered}
                    disabled={filtered.length === 0}
                    className="rounded-lg border border-indigo-500/30 bg-indigo-500/15 px-2.5 py-1.5 text-xs font-medium text-indigo-200 hover:bg-indigo-500/25 disabled:opacity-50"
                  >
                    Select All ({filtered.length})
                  </button>
                  <button
                    type="button"
                    onClick={selectAllVisibleUnsynced}
                    className="rounded-lg border border-borderSubtle bg-surfaceElevated px-2.5 py-1.5 text-xs text-slate-200 hover:text-white"
                  >
                    Select Unsynced
                  </button>
                  {selectedSlugs.size > 0 ? (
                    <button
                      type="button"
                      onClick={() => setSelectedSlugs(new Set())}
                      className="rounded-lg border border-borderSubtle bg-surfaceElevated px-2.5 py-1.5 text-xs text-slate-400 hover:text-white"
                    >
                      Clear ({selectedSlugs.size})
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Bulk Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-borderSubtle bg-canvas px-4 py-3">
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={skipIfExists}
                    onChange={(e) => setSkipIfExists(e.target.checked)}
                    className="h-4 w-4 rounded border-borderSubtle bg-surface text-accent"
                  />
                  <span>Skip problems that already exist in target GitHub repository</span>
                </label>

                <div className="flex items-center gap-2">
                  {bulkProgress?.running ? (
                    <button
                      type="button"
                      onClick={() => {
                        cancelBulkRef.current = true;
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                    >
                      <Square className="h-3 w-3" />
                      Stop ({bulkProgress.current}/{bulkProgress.total})
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleBulkUpload}
                      disabled={selectedSlugs.size === 0 || !writeAllowed || !repoSelected}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      Upload Selected ({selectedSlugs.size})
                    </button>
                  )}
                </div>
              </div>

              {bulkProgress ? (
                <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-xs text-indigo-100">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      {bulkProgress.running
                        ? `Uploading ${bulkProgress.current}/${bulkProgress.total}: ${bulkProgress.currentTitle}`
                        : `Batch ${bulkProgress.currentTitle}:`}
                    </span>
                    <span className="font-mono text-[11px]">
                      Uploaded: {bulkProgress.uploaded} • Skipped: {bulkProgress.skipped} • Failed:{' '}
                      {bulkProgress.failed}
                    </span>
                  </div>
                </div>
              ) : null}

              {/* Solved Problems List */}
              <div className="max-h-[420px] divide-y divide-borderSubtle/70 overflow-y-auto rounded-xl border border-borderSubtle bg-canvas">
                {filtered.length > 0 ? (
                  <label className="sticky top-0 z-10 flex cursor-pointer items-center justify-between bg-surfaceElevated/95 px-4 py-2.5 text-xs backdrop-blur-sm">
                    <span className="flex items-center gap-3 font-medium text-slate-200">
                      <input
                        type="checkbox"
                        checked={allFilteredSelected}
                        onChange={toggleSelectAllFiltered}
                        className="h-4 w-4 rounded border-borderSubtle bg-surface text-accent"
                      />
                      Select all {filtered.length} matching problem{filtered.length === 1 ? '' : 's'}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {selectedSlugs.size} selected
                    </span>
                  </label>
                ) : null}
                {filtered.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    No solved problems match the current filter.
                  </div>
                ) : (
                  filtered.slice(0, 150).map((p) => {
                    const row = rowStatus[p.titleSlug];
                    const checked = selectedSlugs.has(p.titleSlug);
                    return (
                      <div
                        key={p.titleSlug}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs hover:bg-surface/60"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSlug(p.titleSlug)}
                            className="h-4 w-4 rounded border-borderSubtle bg-surface text-accent"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <a
                                href={p.url}
                                target="_blank"
                                rel="noreferrer"
                                className="truncate font-medium text-slate-100 hover:text-cyan-300"
                              >
                                {p.questionFrontendId ? `${p.questionFrontendId}. ` : ''}
                                {p.title}
                              </a>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                  p.difficulty === 'Easy'
                                    ? 'bg-emerald-500/15 text-emerald-300'
                                    : p.difficulty === 'Medium'
                                    ? 'bg-amber-500/15 text-amber-300'
                                    : 'bg-rose-500/15 text-rose-300'
                                }`}
                              >
                                {p.difficulty}
                              </span>
                            </div>
                            {row?.msg ? (
                              <p
                                className={`mt-0.5 truncate text-[11px] ${
                                  row.state === 'err' ? 'text-rose-300' : 'text-emerald-300'
                                }`}
                              >
                                {row.msg}
                              </p>
                            ) : p.syncedFilePath ? (
                              <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
                                {p.syncedFilePath}
                              </p>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {p.alreadySynced ? (
                            <StatusBadge tone="emerald">
                              <CheckCircle2 className="h-3 w-3" />
                              Synced
                            </StatusBadge>
                          ) : (
                            <StatusBadge tone="slate">Not Synced</StatusBadge>
                          )}

                          {p.syncedHtmlUrl ? (
                            <a
                              href={p.syncedHtmlUrl}
                              target="_blank"
                              rel="noreferrer"
                              title="View on GitHub"
                              className="rounded-lg border border-borderSubtle bg-surfaceElevated p-1.5 text-cyan-300 hover:text-white"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          ) : null}

                          <button
                            type="button"
                            onClick={() => handleReviewInModal(p)}
                            disabled={!writeAllowed || !repoSelected || preparingSlug === p.titleSlug}
                            className="rounded-lg border border-borderSubtle bg-surfaceElevated px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:text-white disabled:opacity-50"
                          >
                            {preparingSlug === p.titleSlug ? 'Loading...' : 'Review'}
                          </button>

                          <button
                            type="button"
                            onClick={() => uploadSingleProblem(p)}
                            disabled={
                              !writeAllowed || !repoSelected || row?.state === 'busy'
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
                          >
                            {row?.state === 'busy' ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Upload className="h-3 w-3" />
                            )}
                            {p.alreadySynced ? 'Re-upload' : 'Upload'}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              {filtered.length > 150 ? (
                <p className="text-[11px] text-slate-400">
                  Showing first 150 of {filtered.length} matching problems. Use search to narrow down.
                </p>
              ) : null}
            </>
          )}
        </div>
      </Card>

      {modalProblem ? (
        <UploadModal
          problem={modalProblem}
          repos={repos}
          settings={settings}
          onClose={() => setModalProblem(null)}
          onUploaded={() => {
            setProblems((prev) =>
              prev.map((p) =>
                p.titleSlug === modalProblem.titleSlug ? { ...p, alreadySynced: true } : p
              )
            );
            onSynced();
          }}
        />
      ) : null}
    </>
  );
}
