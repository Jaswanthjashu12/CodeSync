import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Cpu,
  Download,
  Loader2,
  Play,
  Sparkles,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { runCodeReview } from '../services/sync';
import type { ActiveProblemContext, CodeReviewResult } from '../types';
import { Card, CardHeader, EmptyState, StatusBadge } from './ui/Card';

function isMatchingHistoryReview(
  review: CodeReviewResult | undefined,
  active: ActiveProblemContext | null
): boolean {
  if (!review) return false;
  if (!active) return false;
  const sameTitle =
    Boolean(review.problemTitle && active.title) &&
    review.problemTitle!.trim().toLowerCase() === active.title.trim().toLowerCase();
  const sameCode =
    Boolean(review.originalCode.trim() && active.code.trim()) &&
    review.originalCode.trim() === active.code.trim();
  return sameTitle || sameCode;
}

export function CodeReviewerTab({
  activeProblem,
  history,
  onReviewed,
}: {
  activeProblem: ActiveProblemContext | null;
  history: CodeReviewResult[];
  onReviewed: () => void;
}) {
  const [code, setCode] = useState(activeProblem?.code || '');
  const [language, setLanguage] = useState(activeProblem?.language || 'java');
  const [problemTitle, setProblemTitle] = useState(activeProblem?.title || '');
  const [sampleInput, setSampleInput] = useState('');
  const [reviewing, setReviewing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CodeReviewResult | null>(() =>
    isMatchingHistoryReview(history[0], activeProblem) ? history[0] : null
  );
  const [codeView, setCodeView] = useState<'improved' | 'original' | 'linebyline'>('improved');
  const lastActiveSlugRef = useRef<string>(activeProblem?.titleSlug ?? '');

  useEffect(() => {
    const nextSlug = activeProblem?.titleSlug ?? '';
    if (nextSlug && nextSlug !== lastActiveSlugRef.current) {
      lastActiveSlugRef.current = nextSlug;
      setCode(activeProblem?.code || '');
      setLanguage(activeProblem?.language || 'java');
      setProblemTitle(activeProblem?.title || '');
      setError(null);
      setResult(history.find((h) => isMatchingHistoryReview(h, activeProblem)) ?? null);
    }
  }, [activeProblem, history]);

  function handleLoadActiveCode() {
    if (!activeProblem?.code) {
      setError('No active LeetCode editor code cached yet. Open a problem on leetcode.com first.');
      return;
    }
    setError(null);
    setCode(activeProblem.code);
    setLanguage(activeProblem.language || 'java');
    setProblemTitle(activeProblem.title || '');
    const matching = history.find((h) => isMatchingHistoryReview(h, activeProblem)) ?? null;
    setResult(matching);
  }

  function handleClearEditor() {
    setCode('');
    setProblemTitle('');
    setSampleInput('');
    setResult(null);
    setError(null);
  }

  async function handleRunReview(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) {
      setError('Paste your solution code or load it from the active LeetCode problem.');
      return;
    }
    setReviewing(true);
    setError(null);
    try {
      const reviewed = await runCodeReview({
        code,
        language,
        problemTitle: problemTitle.trim() || undefined,
        sampleInput: sampleInput.trim() || undefined,
      });
      setResult(reviewed);
      onReviewed();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Code review failed.');
    } finally {
      setReviewing(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border-cyan-500/20">
        <CardHeader
          title="AI Code Reviewer"
          subtitle="Analyzes correctness, line-by-line logic, variables, dry run, complexity, edge cases, and Java/DSA pitfalls while preserving your original code"
          icon={<Code2 className="h-4 w-4" />}
          action={
            <div className="flex flex-wrap items-center gap-2">
              {activeProblem?.code ? (
                <button
                  type="button"
                  onClick={handleLoadActiveCode}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-borderSubtle bg-surfaceElevated px-3 py-1.5 text-xs font-medium text-cyan-300 hover:text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  Load Active ({activeProblem.title || 'LeetCode'})
                </button>
              ) : null}
              {code || result ? (
                <button
                  type="button"
                  onClick={handleClearEditor}
                  className="rounded-xl border border-borderSubtle bg-canvas px-3 py-1.5 text-xs text-slate-300 hover:text-white"
                >
                  Clear
                </button>
              ) : null}
            </div>
          }
        />

        <form onSubmit={handleRunReview} className="space-y-4 p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-xl border border-borderSubtle bg-canvas px-3 py-2 text-xs text-white outline-none focus:border-accent"
              >
                <option value="java">Java</option>
                <option value="python3">Python 3</option>
                <option value="cpp">C++</option>
                <option value="javascript">JavaScript</option>
                <option value="typescript">TypeScript</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Problem Title (optional)
              </label>
              <input
                type="text"
                value={problemTitle}
                onChange={(e) => setProblemTitle(e.target.value)}
                placeholder="e.g. Add Two Numbers"
                className="w-full rounded-xl border border-borderSubtle bg-canvas px-3 py-2 text-xs text-white outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Sample Input for Dry Run (optional)
              </label>
              <input
                type="text"
                value={sampleInput}
                onChange={(e) => setSampleInput(e.target.value)}
                placeholder="e.g. nums = [2,7,11,15], target = 9"
                className="w-full rounded-xl border border-borderSubtle bg-canvas px-3 py-2 text-xs text-white outline-none focus:border-accent"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Solution Code</label>
            <textarea
              rows={9}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste your Java, Python, C++, or JS/TS code here..."
              className="w-full rounded-xl border border-borderSubtle bg-canvas p-3 font-mono text-xs text-slate-100 outline-none focus:border-accent"
            />
          </div>

          {error ? (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {error}
            </div>
          ) : null}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={reviewing}
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
            >
              {reviewing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              {reviewing ? 'Reviewing Code...' : 'Analyze Code'}
            </button>
          </div>
        </form>
      </Card>

      {history.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="font-medium text-slate-400">Recent Reviews:</span>
          {history.slice(0, 5).map((item, idx) => (
            <button
              key={`${item.generatedAt}-${idx}`}
              type="button"
              onClick={() => {
                setResult(item);
                setCode(item.originalCode);
                setLanguage(item.language);
                setProblemTitle(item.problemTitle || '');
                setError(null);
              }}
              className={`rounded-lg border px-2.5 py-1 transition ${
                result?.generatedAt === item.generatedAt && result?.originalCode === item.originalCode
                  ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                  : 'border-borderSubtle bg-canvas text-slate-300 hover:border-indigo-500/40'
              }`}
            >
              {item.problemTitle || `${item.language} snippet`}
            </button>
          ))}
        </div>
      ) : null}

      {!result ? (
        <Card>
          <EmptyState
            icon={<Sparkles className="h-5 w-5" />}
            title="Ready to review your solution"
            description="Paste any solution above or load code from an open LeetCode tab to inspect correctness, line-by-line explanations, dry runs, Java pitfalls, and Brute/Better/Optimal complexity paths."
          />
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Verdict + Complexity Summary */}
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge
                    tone={
                      result.correctnessVerdict === 'Likely Correct'
                        ? 'emerald'
                        : result.correctnessVerdict === 'Needs Edge-Case Fixes'
                        ? 'amber'
                        : 'rose'
                    }
                  >
                    {result.correctnessVerdict === 'Likely Correct' ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    )}
                    {result.correctnessVerdict}
                  </StatusBadge>
                  <StatusBadge tone="indigo">
                    {result.source === 'gemini' ? 'Gemini AI' : 'Static + AST Analyzer'}
                  </StatusBadge>
                  {result.problemTitle ? (
                    <StatusBadge tone="cyan">Problem: {result.problemTitle}</StatusBadge>
                  ) : null}
                </div>
                <p className="mt-2 text-xs text-slate-200">{result.correctnessSummary}</p>
              </div>
              <div className="flex gap-3 text-xs">
                <div className="rounded-xl border border-borderSubtle bg-canvas px-3.5 py-2">
                  <div className="text-[10px] text-slate-400">Time Complexity</div>
                  <div className="font-mono font-semibold text-emerald-300">
                    {result.timeComplexity}
                  </div>
                </div>
                <div className="rounded-xl border border-borderSubtle bg-canvas px-3.5 py-2">
                  <div className="text-[10px] text-slate-400">Space Complexity</div>
                  <div className="font-mono font-semibold text-cyan-300">
                    {result.spaceComplexity}
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Issues & Java Pitfalls + Approaches */}
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-6">
              <CardHeader
                title={`Detected Issues & Pitfalls (${result.issues.length})`}
                subtitle="Loops, repeated work, overflow, conditions, memory, and Java idioms"
              />
              <div className="space-y-2.5 p-5 text-xs">
                {result.issues.length === 0 ? (
                  <p className="text-emerald-300">
                    No static bugs, overflow risks, or Java anti-patterns detected.
                  </p>
                ) : (
                  result.issues.map((iss, idx) => (
                    <div
                      key={`${iss.title}-${idx}`}
                      className="rounded-xl border border-borderSubtle bg-canvas p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-white">{iss.title}</span>
                        <StatusBadge
                          tone={
                            iss.severity === 'bug'
                              ? 'rose'
                              : iss.severity === 'java_pitfall' || iss.severity === 'warning'
                              ? 'amber'
                              : 'cyan'
                          }
                        >
                          {iss.lineNumber ? `Line ${iss.lineNumber}` : iss.severity}
                        </StatusBadge>
                      </div>
                      <p className="mt-1 text-slate-400">{iss.detail}</p>
                      <p className="mt-1.5 text-emerald-300">Fix: {iss.fixSuggestion}</p>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader
                title="Brute Force → Better → Optimal"
                subtitle="Algorithmic progression & edge cases"
                icon={<Cpu className="h-4 w-4" />}
              />
              <div className="space-y-3 p-5 text-xs">
                {result.approaches.map((ap) => (
                  <div key={ap.tier} className="rounded-xl border border-borderSubtle bg-canvas p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">
                        {ap.tier}: {ap.name}
                      </span>
                      <span className="font-mono text-[11px] text-cyan-300">
                        {ap.timeComplexity} / {ap.spaceComplexity}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-400">{ap.summary}</p>
                  </div>
                ))}
                <div className="rounded-xl border border-borderSubtle bg-canvas p-3.5">
                  <p className="font-semibold text-slate-200">Edge Cases to Test</p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-400">
                    {result.edgeCases.map((ec) => (
                      <li key={ec}>{ec}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card>
          </div>

          {/* Code Tabs: Suggested Improvements vs Original Preserved vs Line-by-Line */}
          <Card>
            <CardHeader
              title="Code Breakdown & Dry Run"
              subtitle="Original code is preserved intact alongside suggested improvements"
              action={
                <div className="flex gap-1">
                  {(
                    [
                      { key: 'improved', label: 'Suggested Improvements' },
                      { key: 'original', label: 'Original Code' },
                      { key: 'linebyline', label: 'Line-by-Line' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setCodeView(t.key)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                        codeView === t.key
                          ? 'bg-accent text-white'
                          : 'bg-surfaceElevated text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              }
            />
            <div className="space-y-4 p-5 text-xs">
              {codeView === 'improved' ? (
                <pre className="max-h-80 overflow-auto rounded-xl border border-borderSubtle bg-canvas p-4 font-mono text-xs text-emerald-200">
                  {result.improvedCode}
                </pre>
              ) : codeView === 'original' ? (
                <pre className="max-h-80 overflow-auto rounded-xl border border-borderSubtle bg-canvas p-4 font-mono text-xs text-slate-200">
                  {result.originalCode}
                </pre>
              ) : (
                <div className="max-h-80 divide-y divide-borderSubtle/60 overflow-auto rounded-xl border border-borderSubtle bg-canvas">
                  {result.lineByLine.map((l) => (
                    <div key={l.lineNumber} className="grid gap-2 px-3 py-2 md:grid-cols-2">
                      <code className="font-mono text-[11px] text-cyan-200">
                        <span className="mr-2 text-slate-500">{l.lineNumber}</span>
                        {l.code}
                      </code>
                      <span className="text-[11px] text-slate-400">{l.explanation}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-borderSubtle bg-canvas p-4">
                  <p className="font-semibold text-slate-200">Variable Tracking</p>
                  {result.variableTracking.length > 0 ? (
                    <div className="mt-2 space-y-1.5">
                      {result.variableTracking.map((v) => (
                        <div key={`${v.name}-${v.scope}`} className="flex justify-between gap-2">
                          <code className="font-mono text-cyan-300">{v.name}</code>
                          <span className="truncate text-slate-400">
                            {v.scope}: {v.role}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1 text-slate-400">No explicit local variable declarations detected.</p>
                  )}
                </div>

                <div className="rounded-xl border border-borderSubtle bg-canvas p-4">
                  <p className="font-semibold text-slate-200">
                    Dry Run ({result.dryRun.sampleInput})
                  </p>
                  <ol className="mt-2 list-decimal space-y-1 pl-4 text-slate-300">
                    {result.dryRun.steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                  <p className="mt-2 text-[11px] text-slate-400">
                    {result.dryRun.expectedOutputNote}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
