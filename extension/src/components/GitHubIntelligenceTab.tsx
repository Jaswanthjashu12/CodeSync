import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
  FolderGit2,
  GitBranch,
  GitCommit,
  Github,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useState } from 'react';
import { refreshGitHubIntelligence } from '../services/github';
import type { LocalStoreShape } from '../services/storage';
import type { ExtensionSettings } from '../types';
import {
  CombinedActivityChart,
  LanguageDistributionChart,
} from './charts/ProgressCharts';
import { SolvedProblemsSyncCard } from './SolvedProblemsSyncCard';
import { Card, CardHeader, EmptyState, StatusBadge } from './ui/Card';

export function GitHubIntelligenceTab({
  data,
  settings,
  onRepoSelect,
  onConnectGitHub,
  onUpdated,
}: {
  data: LocalStoreShape;
  settings: ExtensionSettings;
  onRepoSelect: (fullName: string) => void;
  onConnectGitHub: (includePrivate: boolean) => void;
  onUpdated: () => void;
}) {
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const auth = data.auth;
  const report = data.githubIntelligence;

  async function handleAnalyzeRepo() {
    const owner = settings.selectedRepoOwner || data.githubRepos[0]?.owner;
    const repo = settings.selectedRepoName || data.githubRepos[0]?.name;
    if (!owner || !repo) {
      setError('Select or connect a GitHub repository first to run repository intelligence.');
      return;
    }

    setAnalyzing(true);
    setError(null);
    try {
      await refreshGitHubIntelligence({
        owner,
        repo,
        branch: settings.selectedRepoBranch || undefined,
      });
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze repository intelligence.');
    } finally {
      setAnalyzing(false);
    }
  }

  if (!auth.connected) {
    return (
      <Card>
        <EmptyState
          icon={<Github className="h-6 w-6" />}
          title="GitHub Not Connected"
          description="Connect your GitHub account via OAuth to browse repositories, inspect repository quality & duplicates, track commits, and sync LeetCode solutions."
          action={
            <button
              type="button"
              onClick={() => onConnectGitHub(false)}
              className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
            >
              Connect GitHub
            </button>
          }
        />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <SolvedProblemsSyncCard
        auth={auth}
        settings={settings}
        repos={data.githubRepos}
        onSynced={onUpdated}
      />

      {/* GitHub Repository Intelligence */}
      <Card>
        <CardHeader
          title="GitHub Repository Intelligence & Quality Audit"
          subtitle={
            settings.selectedRepoFullName
              ? `Inspecting ${settings.selectedRepoFullName} for README completeness, DSA folder structure, duplicates, and weekly commit consistency`
              : 'Select a target repository to audit README quality, DSA organization, duplicates, and weekly commits'
          }
          icon={<Sparkles className="h-4 w-4" />}
          action={
            <button
              type="button"
              onClick={handleAnalyzeRepo}
              disabled={analyzing}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
            >
              {analyzing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              Audit Repository
            </button>
          }
        />

        <div className="space-y-4 p-5">
          {error ? (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
              {error}
            </div>
          ) : null}

          {!report ? (
            <EmptyState
              icon={<FolderGit2 className="h-6 w-6 text-cyan-400" />}
              title="Run Repository Quality Audit"
              description="Click Audit Repository to inspect README completeness, DSA topic folder structure, duplicate solution paths, and weekly coding progress."
            />
          ) : (
            <div className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-borderSubtle bg-canvas p-4">
                  <div className="text-xs text-slate-400">Repository Quality Score</div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-white">{report.qualityScore}</span>
                    <span className="text-xs text-slate-400">/ 100</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">{report.repoFullName}</p>
                </div>

                <div className="rounded-xl border border-borderSubtle bg-canvas p-4">
                  <div className="text-xs text-slate-400">README Completeness</div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-2xl font-bold text-cyan-300">
                      {report.readmeStatus.score}
                    </span>
                    <span className="text-xs text-slate-400">/ 25</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">{report.readmeStatus.summary}</p>
                </div>

                <div className="rounded-xl border border-borderSubtle bg-canvas p-4">
                  <div className="text-xs text-slate-400">DSA Solution Files</div>
                  <div className="mt-1 text-2xl font-bold text-emerald-300">
                    {report.organization.totalSolutionFiles}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {report.organization.namingConventionRate}% slug-numbered across{' '}
                    {report.organization.topicFolders.length} folder(s)
                  </p>
                </div>

                <div className="rounded-xl border border-borderSubtle bg-canvas p-4">
                  <div className="text-xs text-slate-400">Weekly Coding Progress</div>
                  <div className="mt-1 text-2xl font-bold text-indigo-300">
                    {report.weeklyProgressReport.commitsLast7Days} commits
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {report.weeklyProgressReport.trendLabel}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-xl border border-borderSubtle bg-canvas p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white">
                    <FileText className="h-4 w-4 text-cyan-400" />
                    README & Documentation Suggestions
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <StatusBadge tone={report.readmeStatus.exists ? 'emerald' : 'rose'}>
                      {report.readmeStatus.exists ? 'README Found' : 'README Missing'}
                    </StatusBadge>
                    <StatusBadge tone={report.readmeStatus.hasTitle ? 'emerald' : 'amber'}>
                      {report.readmeStatus.hasTitle ? 'H1 Title' : 'Needs Title'}
                    </StatusBadge>
                    <StatusBadge
                      tone={report.readmeStatus.hasStructureSection ? 'emerald' : 'amber'}
                    >
                      {report.readmeStatus.hasStructureSection
                        ? 'Structure Section'
                        : 'Missing Structure'}
                    </StatusBadge>
                    <StatusBadge
                      tone={report.readmeStatus.hasComplexityNotes ? 'emerald' : 'amber'}
                    >
                      {report.readmeStatus.hasComplexityNotes
                        ? 'Complexity Notes'
                        : 'Add Complexity Notes'}
                    </StatusBadge>
                  </div>
                  <ul className="mt-3 space-y-1.5">
                    {report.documentationSuggestions.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-borderSubtle bg-canvas p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-white">
                      <ShieldAlert className="h-4 w-4 text-amber-400" />
                      Duplicate Solution Detection ({report.duplicateSolutions.length})
                    </div>
                    <StatusBadge
                      tone={report.duplicateSolutions.length === 0 ? 'emerald' : 'amber'}
                    >
                      {report.duplicateSolutions.length === 0 ? 'Clean' : 'Duplicates Found'}
                    </StatusBadge>
                  </div>

                  {report.duplicateSolutions.length === 0 ? (
                    <p className="mt-2.5 text-xs text-slate-400">
                      No duplicate problem slugs found across repository folders. Automated upload duplicate checks remain active.
                    </p>
                  ) : (
                    <div className="mt-2.5 max-h-40 space-y-2 overflow-y-auto pr-1">
                      {report.duplicateSolutions.map((dup) => (
                        <div
                          key={dup.key}
                          className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-2.5 text-xs"
                        >
                          <div className="flex items-center gap-1.5 font-semibold text-amber-200">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            {dup.key}
                          </div>
                          <ul className="mt-1 space-y-0.5 font-mono text-[11px] text-slate-400">
                            {dup.paths.map((p) => (
                              <li key={p}>{p}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}

                  {report.organization.topicFolders.length > 0 && (
                    <div className="mt-3 border-t border-borderSubtle pt-3">
                      <div className="text-[11px] font-medium text-slate-400">
                        Detected Topic Folders
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {report.organization.topicFolders.slice(0, 12).map((folder) => (
                          <StatusBadge key={folder} tone="slate">
                            {folder}
                          </StatusBadge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Contribution & Activity Dashboard + Languages */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader
            title="GitHub & LeetCode Contribution Dashboard"
            subtitle="Daily commit and submission trend over the last 30 days"
            icon={<GitBranch className="h-4 w-4" />}
          />
          <div className="p-5">
            <CombinedActivityChart
              leetcodeActivity={data.leetcodeProfile?.dailyActivity ?? []}
              githubActivity={data.githubActivity?.dailyActivity ?? []}
            />
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title="Repository Languages"
            subtitle="Primary languages across your GitHub repositories"
          />
          <div className="p-5">
            <LanguageDistributionChart languages={data.githubLanguages} />
          </div>
        </Card>
      </div>

      {/* Target Repo + Recent Commits */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Target Repository & Sync Ledger"
            subtitle="Select the repository where accepted solutions are uploaded (duplicate paths are prevented automatically)"
            action={
              <select
                value={settings.selectedRepoFullName}
                onChange={(e) => onRepoSelect(e.target.value)}
                className="rounded-xl border border-borderSubtle bg-canvas px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-accent"
              >
                <option value="">Select repository...</option>
                {data.githubRepos.map((repo) => (
                  <option key={repo.id} value={repo.fullName}>
                    {repo.fullName}
                  </option>
                ))}
              </select>
            }
          />
          <div className="divide-y divide-borderSubtle/70">
            {data.syncedSolutions.length > 0 ? (
              data.syncedSolutions.slice(0, 12).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">{item.title}</p>
                    <p className="truncate font-mono text-[11px] text-slate-400">
                      {item.repoFullName}: {item.filePath}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge tone="emerald">{item.language}</StatusBadge>
                    <a
                      href={item.htmlUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-borderSubtle bg-surfaceElevated p-1.5 text-cyan-300 hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                icon={<Upload className="h-5 w-5" />}
                title="No solutions uploaded yet"
                description="Submit an Accepted solution on LeetCode or click Upload on an active problem to sync it to GitHub."
              />
            )}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title={`Recent Commits (${data.githubCommits.length})`}
            subtitle="Latest commit activity across your selected repository"
            icon={<GitCommit className="h-4 w-4" />}
          />
          <div className="divide-y divide-borderSubtle/70">
            {data.githubCommits.length > 0 ? (
              data.githubCommits.slice(0, 8).map((c) => (
                <div key={c.sha} className="flex items-start justify-between gap-2 px-5 py-3 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-100">{c.message}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {c.repoFullName} • {new Date(c.date).toLocaleDateString()}
                    </p>
                  </div>
                  <a
                    href={c.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 rounded-lg border border-borderSubtle bg-surfaceElevated p-1.5 text-cyan-300 hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ))
            ) : (
              <EmptyState
                icon={<GitCommit className="h-5 w-5" />}
                title="No commits fetched yet"
                description="Refresh dashboard data to load recent commit activity."
              />
            )}
          </div>
        </Card>
      </div>

      {/* Repositories Grid */}
      <Card>
        <CardHeader
          title={`Your Repositories (${data.githubRepos.length})`}
          subtitle="Descriptions, primary languages, and quick target selection"
        />
        <div className="grid gap-3 p-5 md:grid-cols-2 lg:grid-cols-3">
          {data.githubRepos.map((repo) => {
            const isTarget = repo.fullName === settings.selectedRepoFullName;
            return (
              <div
                key={repo.id}
                className={`flex flex-col justify-between rounded-xl border p-4 transition ${
                  isTarget
                    ? 'border-cyan-500/50 bg-cyan-500/5'
                    : 'border-borderSubtle bg-canvas hover:border-slate-600'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <a
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="truncate text-xs font-semibold text-white hover:text-cyan-300"
                    >
                      {repo.name}
                    </a>
                    <StatusBadge tone={repo.isPrivate ? 'amber' : 'slate'}>
                      {repo.isPrivate ? 'Private' : 'Public'}
                    </StatusBadge>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[11px] text-slate-400">
                    {repo.description || 'No description provided.'}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between pt-2 text-[11px] text-slate-400">
                  <span>{repo.language || 'Mixed'}</span>
                  <button
                    type="button"
                    onClick={() => onRepoSelect(repo.fullName)}
                    className={`rounded-lg px-2.5 py-1 font-medium ${
                      isTarget
                        ? 'bg-cyan-500/20 text-cyan-300'
                        : 'bg-surfaceElevated text-slate-200 hover:bg-accent hover:text-white'
                    }`}
                  >
                    {isTarget ? 'Selected Target' : 'Set as Target'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
