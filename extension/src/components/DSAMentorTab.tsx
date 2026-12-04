import {
  AlertTriangle,
  Brain,
  ExternalLink,
  Layers,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Target,
} from 'lucide-react';
import { useState } from 'react';
import { refreshDSAIntelligenceReport } from '../services/sync';
import type { DSAIntelligenceReport, ProblemAttemptTelemetry } from '../types';
import { Card, CardHeader, EmptyState, StatusBadge } from './ui/Card';

export function DSAMentorTab({
  report,
  attempts,
  onUpdated,
  onOpenCodeReviewer,
}: {
  report: DSAIntelligenceReport | null;
  attempts: ProblemAttemptTelemetry[];
  onUpdated: () => void;
  onOpenCodeReviewer: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [topicFilter, setTopicFilter] = useState<'all' | 'weak' | 'developing' | 'strong'>('all');

  async function handleAnalyze() {
    setBusy(true);
    setError(null);
    try {
      await refreshDSAIntelligenceReport();
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to run DSA Intelligence analysis.');
    } finally {
      setBusy(false);
    }
  }

  const filteredTopics = (report?.topicMastery ?? []).filter((t) =>
    topicFilter === 'all' ? true : t.status === topicFilter
  );

  return (
    <div className="space-y-6">
      <Card className="border-indigo-500/25 bg-gradient-to-br from-surface via-surface to-indigo-950/20">
        <CardHeader
          title="AI DSA Intelligence & Weakness Engine"
          subtitle="Multi-factor mastery scoring across solved volume, submission accuracy, independent solving, difficulty depth, and consistency"
          icon={<Brain className="h-4 w-4" />}
          action={
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
            >
              {busy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              Run Intelligence Scan
            </button>
          }
        />

        <div className="p-6">
          {error ? (
            <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          ) : null}

          {!report ? (
            <EmptyState
              icon={<Brain className="h-6 w-6" />}
              title="Run DSA Intelligence Analysis"
              description="Analyzes your LeetCode topics, tracked failed submissions, repeated error types, and progressive hint usage to identify root weaknesses."
              action={
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={busy}
                  className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  Analyze Now
                </button>
              }
            />
          ) : (
            <div className="space-y-6">
              {/* Top Metrics */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-borderSubtle bg-canvas p-4">
                  <div className="text-[11px] text-slate-400">Overall DSA Mastery</div>
                  <div className="mt-1 text-2xl font-bold text-white">
                    {report.overallMasteryScore}/100
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    Weighted across 17 core topics
                  </div>
                </div>

                <div className="rounded-xl border border-borderSubtle bg-canvas p-4">
                  <div className="text-[11px] text-slate-400">Independent Solve Rate</div>
                  <div className="mt-1 text-2xl font-bold text-emerald-300">
                    {report.independenceScore}%
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    {attempts.length > 0
                      ? `From ${attempts.length} tracked problem(s)`
                      : 'Baseline (use Hints tab to track)'}
                  </div>
                </div>

                <div className="rounded-xl border border-borderSubtle bg-canvas p-4">
                  <div className="text-[11px] text-slate-400">Hint Dependency Index</div>
                  <div className="mt-1 text-2xl font-bold text-amber-300">
                    {report.hintDependencyIndex}/100
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    Lower is stronger self-reliance
                  </div>
                </div>

                <div className="rounded-xl border border-borderSubtle bg-canvas p-4">
                  <div className="text-[11px] text-slate-400">Tracked Telemetry</div>
                  <div className="mt-1 text-2xl font-bold text-cyan-300">{attempts.length}</div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    Submissions &amp; hint logs captured
                  </div>
                </div>
              </div>

              {/* Fundamental Gaps & Repeated Mistakes */}
              {(report.fundamentalGaps.length > 0 || report.repeatedMistakePatterns.length > 0) ? (
                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                      <ShieldAlert className="h-4 w-4" />
                      Fundamental Concept Gaps
                    </div>
                    {report.fundamentalGaps.length > 0 ? (
                      <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-200">
                        {report.fundamentalGaps.map((gap) => (
                          <li key={gap}>{gap}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs text-slate-400">
                        No critical prerequisite gaps flagged right now.
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-xs font-semibold text-rose-300">
                        <AlertTriangle className="h-4 w-4" />
                        Repeated Mistake Patterns
                      </span>
                      <button
                        type="button"
                        onClick={onOpenCodeReviewer}
                        className="text-[11px] font-semibold text-cyan-300 hover:underline"
                      >
                        Review Code →
                      </button>
                    </div>
                    {report.repeatedMistakePatterns.length > 0 ? (
                      <div className="mt-2 space-y-2 text-xs">
                        {report.repeatedMistakePatterns.map((m) => (
                          <div key={m.errorType} className="rounded-lg bg-canvas/80 p-2.5">
                            <span className="font-semibold text-rose-200">
                              {m.errorType} ({m.occurrences}x)
                            </span>
                            <p className="mt-0.5 text-[11px] text-slate-400">{m.insight}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-slate-400">
                        No repeated WA/TLE/RE submissions recorded in this browser yet. Submit
                        solutions on LeetCode to capture real attempt diagnostics.
                      </p>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </Card>

      {report ? (
        <>
          {/* Topic Mastery Matrix */}
          <Card>
            <CardHeader
              title="Multi-Factor Topic Mastery"
              subtitle="Combines solved volume, submission accuracy, independent solving, and difficulty depth"
              icon={<Layers className="h-4 w-4" />}
              action={
                <div className="flex flex-wrap gap-1">
                  {(['all', 'weak', 'developing', 'strong'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setTopicFilter(f)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-medium capitalize ${
                        topicFilter === f
                          ? 'bg-accent text-white'
                          : 'bg-surfaceElevated text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              }
            />
            <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTopics.map((t) => (
                <div
                  key={t.slug}
                  className="rounded-xl border border-borderSubtle bg-canvas p-4 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-white">{t.topic}</span>
                    <StatusBadge
                      tone={
                        t.status === 'strong'
                          ? 'emerald'
                          : t.status === 'developing'
                          ? 'cyan'
                          : t.status === 'weak'
                          ? 'rose'
                          : 'slate'
                      }
                    >
                      {t.masteryScore}/100
                    </StatusBadge>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surfaceElevated">
                    <div
                      className={`h-full rounded-full ${
                        t.status === 'strong'
                          ? 'bg-emerald-500'
                          : t.status === 'developing'
                          ? 'bg-cyan-400'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${t.masteryScore}%` }}
                    />
                  </div>
                  <div className="mt-2.5 flex justify-between text-[11px] text-slate-400">
                    <span>{t.solvedCount} solved</span>
                    <span>Acc: {t.accuracyRate}%</span>
                    <span>Indep: {t.independenceRate}%</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Pattern Mastery & Weakness Report */}
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-6">
              <CardHeader
                title="Pattern Mastery Breakdown"
                subtitle="Algorithmic patterns mapped to prerequisite topics"
                icon={<Target className="h-4 w-4" />}
              />
              <div className="divide-y divide-borderSubtle/70">
                {report.patternMastery.map((p) => (
                  <div key={p.pattern} className="space-y-1.5 px-5 py-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-100">{p.pattern}</span>
                      <StatusBadge
                        tone={
                          p.status === 'mastered'
                            ? 'emerald'
                            : p.status === 'practicing'
                            ? 'cyan'
                            : 'amber'
                        }
                      >
                        {p.masteryScore}/100 • {p.status}
                      </StatusBadge>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Coverage: {p.problemsCovered} solved • Prerequisites:{' '}
                      {p.prerequisiteTopics.join(', ') || 'None'}
                    </p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader
                title="Weakness Report & Next Recommended Problems"
                subtitle="Actionable remediation backed by your actual mastery gaps"
                icon={<Sparkles className="h-4 w-4" />}
              />
              <div className="space-y-4 p-5 text-xs">
                {report.weaknessReport.map((w) => (
                  <div
                    key={w.id}
                    className="rounded-xl border border-borderSubtle bg-canvas p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">{w.topicOrPattern}</span>
                      <StatusBadge tone={w.severity === 'critical' ? 'rose' : 'amber'}>
                        {w.severity.toUpperCase()}
                      </StatusBadge>
                    </div>
                    <p className="mt-1 text-[11px] text-cyan-300">{w.evidence}</p>
                    <p className="mt-1 text-slate-400">{w.remediation}</p>
                  </div>
                ))}

                {report.nextRecommendedProblems.length > 0 ? (
                  <div className="space-y-2 pt-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-300">
                      Recommended Next Practice
                    </p>
                    {report.nextRecommendedProblems.map((prob) => (
                      <a
                        key={prob.titleSlug}
                        href={prob.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded-xl border border-borderSubtle bg-canvas px-3.5 py-2.5 hover:border-accent/50"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-white">{prob.title}</p>
                          <p className="text-[11px] text-slate-400">
                            {prob.difficulty} • {prob.topic} — {prob.reason}
                          </p>
                        </div>
                        <ExternalLink className="ml-2 h-3.5 w-3.5 shrink-0 text-cyan-300" />
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
