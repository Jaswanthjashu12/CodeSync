import {
  Briefcase,
  CheckCircle2,
  Circle,
  ExternalLink,
  Loader2,
  Play,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { apiFetch } from '../services/api';
import { getLocalValue, setLocalValue } from '../services/storage';
import { refreshCompanyPrep } from '../services/sync';
import type { CompanyPrepProfile, Difficulty } from '../types';
import { Card, CardHeader, EmptyState, StatusBadge } from './ui/Card';

interface CustomCompanyDraft {
  name: string;
  tier: CompanyPrepProfile['tier'];
  focusSummary: string;
  problemTitle: string;
  problemSlug: string;
  problemTopic: string;
  problemDifficulty: Difficulty;
}

function difficultyTone(d: Difficulty): 'emerald' | 'amber' | 'rose' {
  if (d === 'Easy') return 'emerald';
  if (d === 'Medium') return 'amber';
  return 'rose';
}

export function CompanyPrepTab({
  companies,
  onUpdated,
  onStartMockInterview,
}: {
  companies: CompanyPrepProfile[];
  onUpdated: () => void;
  onStartMockInterview: (companyName: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(companies[0]?.id ?? 'google');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'All'>('All');
  const [topicFilter, setTopicFilter] = useState<string>('All');
  const [busy, setBusy] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<CustomCompanyDraft>({
    name: '',
    tier: 'Enterprise / Product',
    focusSummary: '',
    problemTitle: '',
    problemSlug: '',
    problemTopic: 'Array',
    problemDifficulty: 'Medium',
  });

  const activeCompany = useMemo(
    () => companies.find((c) => c.id === selectedId) ?? companies[0] ?? null,
    [companies, selectedId]
  );

  const availableTopics = useMemo(() => {
    if (!activeCompany) return ['All'];
    return ['All', ...Array.from(new Set(activeCompany.problems.map((p) => p.topic)))];
  }, [activeCompany]);

  const filteredProblems = useMemo(() => {
    if (!activeCompany) return [];
    return activeCompany.problems.filter((p) => {
      const diffOk = difficultyFilter === 'All' || p.difficulty === difficultyFilter;
      const topicOk = topicFilter === 'All' || p.topic === topicFilter;
      return diffOk && topicOk;
    });
  }, [activeCompany, difficultyFilter, topicFilter]);

  async function handleRefresh() {
    setBusy(true);
    setError(null);
    try {
      const storedCustom = await chrome.storage.local.get('codesync_custom_companies');
      const customList = Array.isArray(storedCustom.codesync_custom_companies)
        ? storedCustom.codesync_custom_companies
        : [];
      if (customList.length > 0) {
        const [lc, synced, attempts] = await Promise.all([
          getLocalValue('leetcodeProfile'),
          getLocalValue('syncedSolutions'),
          getLocalValue('attemptTelemetry'),
        ]);
        const solvedSlugs = Array.from(
          new Set([
            ...(lc?.recentSubmissions.map((s) => s.titleSlug) ?? []),
            ...(synced?.map((s) => s.titleSlug) ?? []),
            ...(attempts?.filter((a) => a.solved).map((a) => a.titleSlug) ?? []),
          ])
        );
        const res = await apiFetch<{ companies: CompanyPrepProfile[] }>('/api/companies', {
          method: 'POST',
          body: { solvedSlugs, customCompanies: customList },
        });
        await setLocalValue('companyProfiles', res.companies);
      } else {
        await refreshCompanyPrep();
      }
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to refresh company preparation.');
    } finally {
      setBusy(false);
    }
  }

  async function handleAddCustomCompany() {
    if (!draft.name.trim() || !draft.problemSlug.trim()) {
      setError('Enter both a company name and at least one problem slug (e.g. two-sum).');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const storedCustom = await chrome.storage.local.get('codesync_custom_companies');
      const existingCustom = Array.isArray(storedCustom.codesync_custom_companies)
        ? storedCustom.codesync_custom_companies
        : [];
      const newEntry = {
        id: draft.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name: draft.name.trim(),
        tier: draft.tier,
        focusSummary:
          draft.focusSummary.trim() ||
          `Custom interview prep track configured for ${draft.name.trim()}.`,
        frequentPatterns: [
          { pattern: `${draft.problemTopic} Problem Solving`, confidence: 'Community Estimate' },
        ],
        problems: [
          {
            title: draft.problemTitle.trim() || draft.problemSlug.trim(),
            titleSlug: draft.problemSlug.trim().toLowerCase(),
            difficulty: draft.problemDifficulty,
            topic: draft.problemTopic.trim() || 'Array',
            pattern: 'Custom Selection',
          },
        ],
      };
      await chrome.storage.local.set({
        codesync_custom_companies: [...existingCustom, newEntry],
      });
      await handleRefresh();
      setSelectedId(newEntry.id);
      setShowAddForm(false);
      setDraft({
        name: '',
        tier: 'Enterprise / Product',
        focusSummary: '',
        problemTitle: '',
        problemSlug: '',
        problemTopic: 'Array',
        problemDifficulty: 'Medium',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save custom company.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="Company-Wise Interview Preparation"
          subtitle="Track curated topic & difficulty sets across target employers and launch company-focused mock interviews"
          icon={<Briefcase className="h-4 w-4" />}
          action={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-borderSubtle bg-surfaceElevated px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Company
              </button>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
              >
                {busy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                Refresh Progress
              </button>
            </div>
          }
        />

        <div className="space-y-4 p-5">
          {showAddForm && (
            <div className="rounded-xl border border-borderSubtle bg-canvas p-4">
              <h4 className="text-sm font-semibold text-white">Configure Custom Company Track</h4>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  placeholder="Company name (e.g. Atlassian)"
                  className="rounded-xl border border-borderSubtle bg-surface px-3 py-2 text-xs text-slate-200 outline-none focus:border-accent"
                />
                <select
                  value={draft.tier}
                  onChange={(e) =>
                    setDraft({ ...draft, tier: e.target.value as CompanyPrepProfile['tier'] })
                  }
                  className="rounded-xl border border-borderSubtle bg-surface px-3 py-2 text-xs text-slate-200 outline-none focus:border-accent"
                >
                  <option value="Product / FAANG">Product / FAANG</option>
                  <option value="Enterprise / Product">Enterprise / Product</option>
                  <option value="Service & Mass Hiring">Service & Mass Hiring</option>
                </select>
                <input
                  type="text"
                  value={draft.focusSummary}
                  onChange={(e) => setDraft({ ...draft, focusSummary: e.target.value })}
                  placeholder="Focus summary (optional)"
                  className="rounded-xl border border-borderSubtle bg-surface px-3 py-2 text-xs text-slate-200 outline-none focus:border-accent"
                />
                <input
                  type="text"
                  value={draft.problemTitle}
                  onChange={(e) => setDraft({ ...draft, problemTitle: e.target.value })}
                  placeholder="Starter problem title (e.g. LRU Cache)"
                  className="rounded-xl border border-borderSubtle bg-surface px-3 py-2 text-xs text-slate-200 outline-none focus:border-accent"
                />
                <input
                  type="text"
                  value={draft.problemSlug}
                  onChange={(e) => setDraft({ ...draft, problemSlug: e.target.value })}
                  placeholder="Problem slug (e.g. lru-cache)"
                  className="rounded-xl border border-borderSubtle bg-surface px-3 py-2 text-xs text-slate-200 outline-none focus:border-accent"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={draft.problemTopic}
                    onChange={(e) => setDraft({ ...draft, problemTopic: e.target.value })}
                    placeholder="Topic"
                    className="w-full rounded-xl border border-borderSubtle bg-surface px-3 py-2 text-xs text-slate-200 outline-none focus:border-accent"
                  />
                  <select
                    value={draft.problemDifficulty}
                    onChange={(e) =>
                      setDraft({ ...draft, problemDifficulty: e.target.value as Difficulty })
                    }
                    className="rounded-xl border border-borderSubtle bg-surface px-3 py-2 text-xs text-slate-200 outline-none focus:border-accent"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>
              <div className="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="rounded-xl border border-borderSubtle bg-surfaceElevated px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddCustomCompany}
                  disabled={busy}
                  className="rounded-xl bg-accent px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
                >
                  Save Company Track
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
              {error}
            </div>
          )}

          {companies.length === 0 ? (
            <EmptyState
              icon={<Briefcase className="h-6 w-6 text-indigo-400" />}
              title="Load company preparation tracks"
              description="Click Refresh Progress to initialize preparation profiles for Google, Amazon, Microsoft, Adobe, Flipkart, TCS, Infosys, Accenture, and Cognizant."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {companies.map((c) => {
                const selected = activeCompany?.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(c.id);
                      setTopicFilter('All');
                    }}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      selected
                        ? 'border-indigo-500/60 bg-indigo-500/10'
                        : 'border-borderSubtle bg-canvas hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">{c.name}</span>
                      <StatusBadge tone="slate">{c.tier}</StatusBadge>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                      <span>
                        {c.solvedCount}/{c.totalCount} solved
                      </span>
                      <span className="font-medium text-indigo-300">{c.progressPercent}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-indigo-500 transition-all"
                        style={{ width: `${c.progressPercent}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </Card>

      {activeCompany && (
        <Card>
          <CardHeader
            title={`${activeCompany.name} Preparation Track`}
            subtitle={activeCompany.focusSummary}
            action={
              <button
                type="button"
                onClick={() => onStartMockInterview(activeCompany.name)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
              >
                <Play className="h-3.5 w-3.5" />
                Start {activeCompany.name} Mock Interview
              </button>
            }
          />

          <div className="space-y-4 p-5">
            <div className="flex flex-wrap items-center gap-2">
              {activeCompany.frequentPatterns.map((fp) => (
                <StatusBadge key={fp.pattern} tone="indigo">
                  {fp.pattern} • {fp.confidence}
                </StatusBadge>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                className="max-w-[220px] rounded-xl border border-borderSubtle bg-canvas px-3 py-2 text-xs text-slate-200 outline-none focus:border-accent"
              >
                {availableTopics.map((topic) => (
                  <option key={topic} value={topic}>
                    Topic: {topic}
                  </option>
                ))}
              </select>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value as Difficulty | 'All')}
                className="max-w-[180px] rounded-xl border border-borderSubtle bg-canvas px-3 py-2 text-xs text-slate-200 outline-none focus:border-accent"
              >
                <option value="All">Difficulty: All</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <div className="space-y-2">
              {filteredProblems.map((p) => (
                <div
                  key={p.titleSlug}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-borderSubtle bg-canvas p-3"
                >
                  <div className="flex items-start gap-2.5">
                    {p.solvedByUser ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-white">{p.title}</span>
                        <StatusBadge tone={difficultyTone(p.difficulty)}>
                          {p.difficulty}
                        </StatusBadge>
                        <StatusBadge tone="slate">{p.topic}</StatusBadge>
                      </div>
                      <div className="mt-0.5 text-xs text-slate-400">Pattern: {p.pattern}</div>
                    </div>
                  </div>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-borderSubtle bg-surfaceElevated px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
                  >
                    Practice
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ))}
            </div>

            <p className="text-xs text-slate-500">{activeCompany.sourceNote}</p>
          </div>
        </Card>
      )}
    </div>
  );
}
