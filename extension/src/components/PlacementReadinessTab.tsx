import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { refreshPlacementReadiness } from '../services/sync';
import type { PlacementReadinessReport } from '../types';
import { Card, CardHeader, EmptyState, StatusBadge } from './ui/Card';

export function PlacementReadinessTab({
  report,
  onUpdated,
}: {
  report: PlacementReadinessReport | null;
  onUpdated: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRefresh() {
    setBusy(true);
    setError(null);
    try {
      await refreshPlacementReadiness();
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to compute placement readiness.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="Placement Readiness Analyzer"
          subtitle="Transparent 8-factor readiness scoring across DSA depth, consistency, independent solving, mock interviews, and spaced revision"
          icon={<ShieldCheck className="h-4 w-4" />}
          action={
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
              Recalculate Readiness
            </button>
          }
        />

        <div className="space-y-4 p-5">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
              {error}
            </div>
          )}

          {!report ? (
            <EmptyState
              icon={<ShieldCheck className="h-6 w-6 text-indigo-400" />}
              title="Placement Readiness not calculated yet"
              description="Click Recalculate Readiness to evaluate your LeetCode stats, topic coverage, independent solves, revision consistency, and mock interview scores."
            />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-borderSubtle bg-canvas p-5">
                <div>
                  <div className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Overall Placement Readiness Score
                  </div>
                  <div className="mt-1 flex items-baseline gap-3">
                    <span className="text-4xl font-bold text-white">{report.overallScore}</span>
                    <span className="text-sm text-slate-400">/ 100</span>
                  </div>
                </div>
                <StatusBadge
                  tone={
                    report.overallScore >= 75
                      ? 'emerald'
                      : report.overallScore >= 45
                        ? 'amber'
                        : 'rose'
                  }
                >
                  {report.band}
                </StatusBadge>
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>{report.disclaimer}</span>
              </div>
            </>
          )}
        </div>
      </Card>

      {report && (
        <>
          <Card>
            <CardHeader
              title="How Every Point Is Calculated (8 Weighted Factors)"
              subtitle="Full transparency into each rubric weight and the exact evidence observed from your data"
            />
            <div className="grid grid-cols-1 gap-3 p-5 md:grid-cols-2">
              {report.factors.map((f) => {
                const pct = f.maxScore > 0 ? Math.round((f.score / f.maxScore) * 100) : 0;
                return (
                  <div
                    key={f.id}
                    className="rounded-xl border border-borderSubtle bg-canvas p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white">{f.label}</span>
                      <StatusBadge tone="indigo">
                        {f.score} / {f.maxScore}
                      </StatusBadge>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-indigo-500"
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-400">
                      <strong className="text-slate-300">Formula:</strong> {f.formulaExplanation}
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      <strong className="text-indigo-300">Observed:</strong> {f.currentEvidence}
                    </p>
                  </div>
                );
              })}
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader
                title="Weekly Improvement Trends"
                subtitle="Weekly LeetCode submissions and mock interview averages over the last 4 weeks"
                icon={<TrendingUp className="h-4 w-4" />}
              />
              <div className="h-64 w-full p-5">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={report.weeklyTrends.map((t) => ({
                      week: t.weekLabel,
                      Solves: t.leetcodeSolves,
                      MockAvg: t.mockAvg ?? 0,
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="week" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '10px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="Solves" fill="#6366f1" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="MockAvg" fill="#10b981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Topic-Wise Readiness Scores"
                subtitle="Readiness status across core DSA topics from your telemetry"
              />
              <div className="p-5">
                {report.topicScores.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Run AI DSA Mentor analysis or solve problems with CodeSync AI active to populate topic scores.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {report.topicScores.slice(0, 8).map((ts) => (
                      <div
                        key={ts.topic}
                        className="rounded-xl border border-borderSubtle bg-canvas p-2.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-white">{ts.topic}</span>
                          <span className="text-slate-300">
                            {ts.score}/100 • {ts.status}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className={`h-full rounded-full ${
                              ts.score >= 70
                                ? 'bg-emerald-500'
                                : ts.score >= 45
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                            }`}
                            style={{ width: `${Math.min(100, ts.score)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card>
              <CardHeader title="Strengths" subtitle="Areas showing reliable consistency" />
              <ul className="space-y-2 p-5">
                {report.strengths.map((s) => (
                  <li key={s} className="flex items-start gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card>
              <CardHeader title="Weaknesses" subtitle="Highest-leverage gaps to close" />
              <ul className="space-y-2 p-5">
                {report.weaknesses.map((w) => (
                  <li key={w} className="flex items-start gap-2 text-xs text-slate-300">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card>
              <CardHeader title="Recommended Next Steps" subtitle="Actionable priorities" />
              <ul className="space-y-2 p-5">
                {report.recommendedNextSteps.map((step) => (
                  <li key={step} className="flex items-start gap-2 text-xs text-slate-300">
                    <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-400" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
