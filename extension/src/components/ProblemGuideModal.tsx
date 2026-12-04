import { BookOpen, Lightbulb, Loader2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchProblemGuide } from '../services/leetcode';
import type { ProblemGuideResponse } from '../types';
import { StatusBadge } from './ui/Card';

export function ProblemGuideModal({
  titleSlug,
  problemTitle,
  onClose,
}: {
  titleSlug: string;
  problemTitle: string;
  onClose: () => void;
}) {
  const [guide, setGuide] = useState<ProblemGuideResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showHints, setShowHints] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchProblemGuide(titleSlug)
      .then((res) => {
        if (active) setGuide(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load guide.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [titleSlug]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl border border-borderSubtle bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-borderSubtle px-4 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="h-4 w-4 shrink-0 text-cyan-400" />
            <h3 className="truncate text-sm font-semibold text-white">{problemTitle}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-surfaceElevated hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-accent" />
              <span>Analyzing problem &amp; approach...</span>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-rose-200">
              {error}
            </div>
          ) : guide ? (
            <>
              <div className="flex flex-wrap gap-1.5">
                <StatusBadge tone="indigo">
                  {guide.source === 'gemini' ? 'Gemini AI' : 'Pattern & Hint Analyzer'}
                </StatusBadge>
                <StatusBadge
                  tone={
                    guide.difficulty === 'Easy'
                      ? 'emerald'
                      : guide.difficulty === 'Medium'
                      ? 'amber'
                      : 'rose'
                  }
                >
                  {guide.difficulty}
                </StatusBadge>
                {guide.topicTags.slice(0, 3).map((tag) => (
                  <StatusBadge key={tag} tone="slate">
                    {tag}
                  </StatusBadge>
                ))}
              </div>

              <div className="rounded-xl border border-borderSubtle bg-canvas p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-cyan-400">
                  Problem Explanation
                </p>
                <p className="mt-1 whitespace-pre-line leading-relaxed text-slate-200">
                  {guide.problemSummary}
                </p>
              </div>

              <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-300">
                  Core Intuition
                </p>
                <p className="mt-1 leading-relaxed text-slate-100">{guide.intuition}</p>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-cyan-400">
                  Approach &amp; Complexity
                </p>
                {guide.approaches.map((ap) => (
                  <div
                    key={ap.name}
                    className="rounded-xl border border-borderSubtle bg-canvas p-3"
                  >
                    <p className="font-semibold text-white">{ap.name}</p>
                    <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
                      <span className="rounded bg-surfaceElevated px-2 py-0.5 text-emerald-300">
                        Time: {ap.timeComplexity}
                      </span>
                      <span className="rounded bg-surfaceElevated px-2 py-0.5 text-cyan-300">
                        Space: {ap.spaceComplexity}
                      </span>
                    </div>
                    <ol className="mt-2 list-decimal space-y-1 pl-4 text-slate-300">
                      {ap.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>

              {guide.hints.length > 0 ? (
                <div>
                  <button
                    type="button"
                    onClick={() => setShowHints(!showHints)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-borderSubtle bg-surfaceElevated px-3 py-1.5 text-[11px] font-medium text-amber-300 hover:text-amber-200"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    {showHints
                      ? `Hide Hints (${guide.hints.length})`
                      : `Show Official Hints (${guide.hints.length})`}
                  </button>
                  {showHints ? (
                    <ul className="mt-2 list-disc space-y-1 rounded-xl border border-borderSubtle bg-canvas p-3 pl-6 text-slate-300">
                      {guide.hints.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
