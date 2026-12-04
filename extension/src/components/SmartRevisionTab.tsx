import {
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Loader2,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { useState } from 'react';
import { completeRevisionReview, refreshRevisionPlan } from '../services/sync';
import type { RevisionItem, RevisionPlanResponse } from '../types';
import { Card, CardHeader, EmptyState, StatusBadge } from './ui/Card';

export function SmartRevisionTab({
  plan,
  onUpdated,
}: {
  plan: RevisionPlanResponse | null;
  onUpdated: () => void;
}) {
  const [filter, setFilter] = useState<'due' | 'upcoming' | 'all'>('due');
  const [busy, setBusy] = useState(false);
  const [rowBusyId, setRowBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleRefresh() {
    setBusy(true);
    setError(null);
    try {
      await refreshRevisionPlan();
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to refresh revision queue.');
    } finally {
      setBusy(false);
    }
  }

  async function handleMarkRevision(item: RevisionItem, solvedIndependently: boolean) {
    setRowBusyId(item.id);
    setError(null);
    try {
      await completeRevisionReview(item, solvedIndependently);
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update revision item.');
    } finally {
      setRowBusyId(null);
    }
  }

  const nowMs = Date.now();
  const filteredItems = (plan?.items ?? []).filter((item) => {
    const isDue = new Date(item.nextDueAt).getTime() <= nowMs;
    if (filter === 'due') return isDue;
    if (filter === 'upcoming') return !isDue;
    return true;
  });

  return (
    <div className="space-y-6">
      <Card className="border-cyan-500/20">
        <CardHeader
          title="Smart Spaced Repetition Engine (1d → 3d → 7d → 14d → 30d)"
          subtitle="Tracks failed submissions, hint-assisted solves, weak topics, and aging solved problems"
          icon={<CalendarClock className="h-4 w-4" />}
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
              Sync Revision Queue
            </button>
          }
        />

        <div className="space-y-5 p-5">
          {error ? (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          ) : null}

          {!plan ? (
            <EmptyState
              icon={<CalendarClock className="h-6 w-6" />}
              title="Build Your Revision Queue"
              description="Click Sync Revision Queue to schedule failed attempts, hint-assisted solves, weak topic drills, and aging problems using 1/3/7/14/30-day spaced repetition."
              action={
                <button
                  type="button"
                  onClick={handleRefresh}
                  className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  Generate Revision Schedule
                </button>
              }
            />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-4">
                  <div className="text-[11px] text-rose-300">Due Today / Overdue</div>
                  <div className="mt-1 text-2xl font-bold text-white">{plan.dueTodayCount}</div>
                </div>
                <div className="rounded-xl border border-borderSubtle bg-canvas p-4">
                  <div className="text-[11px] text-slate-400">Upcoming Scheduled</div>
                  <div className="mt-1 text-2xl font-bold text-cyan-300">{plan.upcomingCount}</div>
                </div>
                <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4">
                  <div className="text-[11px] text-emerald-300">Long-Term Mastered (14d+)</div>
                  <div className="mt-1 text-2xl font-bold text-white">{plan.masteredCount}</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { key: 'due', label: `Due Now (${plan.dueTodayCount})` },
                    { key: 'upcoming', label: `Upcoming (${plan.upcomingCount})` },
                    { key: 'all', label: `All (${plan.items.length})` },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setFilter(f.key)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                      filter === f.key
                        ? 'bg-accent text-white'
                        : 'bg-surfaceElevated text-slate-400 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="divide-y divide-borderSubtle/70 rounded-xl border border-borderSubtle bg-canvas">
                {filteredItems.length === 0 ? (
                  <p className="p-6 text-center text-xs text-slate-400">
                    No revision items in this view.
                  </p>
                ) : (
                  filteredItems.map((item) => {
                    const isDue = new Date(item.nextDueAt).getTime() <= nowMs;
                    const dueDate = new Date(item.nextDueAt).toLocaleDateString();
                    return (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-white hover:text-cyan-300"
                            >
                              {item.title}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                            <StatusBadge tone={isDue ? 'rose' : 'cyan'}>
                              {item.intervalDays}d cycle • {isDue ? 'Due' : `Due ${dueDate}`}
                            </StatusBadge>
                            <StatusBadge tone="slate">{item.topic}</StatusBadge>
                          </div>
                          <p className="mt-1 text-[11px] text-slate-400">
                            {item.reasonLabel} • Independent streak: {item.repetitionCount}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleMarkRevision(item, true)}
                            disabled={rowBusyId === item.id}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/20 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-600/35 disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Solved Independently
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMarkRevision(item, false)}
                            disabled={rowBusyId === item.id}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-medium text-amber-200 hover:bg-amber-500/20 disabled:opacity-50"
                          >
                            <RotateCcw className="h-3 w-3" />
                            Needed Hints (Reset 1d)
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
