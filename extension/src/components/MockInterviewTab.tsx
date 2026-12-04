import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Loader2,
  MessageSquare,
  Play,
  Send,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { startMockInterview, submitMockInterview } from '../services/sync';
import type {
  Difficulty,
  MockInterviewQuestion,
  MockInterviewReport,
} from '../types';
import { Card, CardHeader, EmptyState, StatusBadge } from './ui/Card';

const INTERVIEW_COMPANIES = [
  'General',
  'Google',
  'Amazon',
  'Microsoft',
  'Adobe',
  'Flipkart',
  'TCS',
  'Infosys',
  'Accenture',
  'Cognizant',
];

function difficultyTone(d: Difficulty): 'emerald' | 'amber' | 'rose' {
  if (d === 'Easy') return 'emerald';
  if (d === 'Medium') return 'amber';
  return 'rose';
}

export function MockInterviewTab({
  history,
  initialCompany,
  onUpdated,
}: {
  history: MockInterviewReport[];
  initialCompany?: string;
  onUpdated: () => void;
}) {
  const [company, setCompany] = useState(initialCompany || 'Google');
  const [difficulty, setDifficulty] = useState<Difficulty | 'Mixed'>('Medium');
  const [question, setQuestion] = useState<MockInterviewQuestion | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [language, setLanguage] = useState('java');
  const [code, setCode] = useState(
    `class Solution {\n    public void solve() {\n        // Write your solution here\n    }\n}`
  );
  const [explanation, setExplanation] = useState('');
  const [activeReport, setActiveReport] = useState<MockInterviewReport | null>(
    history[0] ?? null
  );
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialCompany) {
      setCompany(initialCompany);
    }
  }, [initialCompany]);

  useEffect(() => {
    if (!activeReport && history.length > 0) {
      setActiveReport(history[0]);
    }
  }, [history, activeReport]);

  async function handleStart() {
    setStarting(true);
    setError(null);
    try {
      const q = await startMockInterview({
        company,
        difficulty,
        excludeSlugs: history.slice(0, 6).map((h) => h.questionSlug),
      });
      setQuestion(q);
      setHintsUsed(0);
      setExplanation('');
      setCode(
        language === 'java'
          ? `// ${q.title} (${q.company})\nclass Solution {\n    // Write your approach here\n}`
          : `# ${q.title} (${q.company})\n`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start mock interview.');
    } finally {
      setStarting(false);
    }
  }

  async function handleEvaluate() {
    if (!question) return;
    if (!code.trim()) {
      setError('Write or paste your code solution before submitting for evaluation.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const report = await submitMockInterview({
        question,
        code,
        language,
        explanation,
        hintsUsed,
      });
      setActiveReport(report);
      setQuestion(null);
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to evaluate mock interview.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="AI Mock Interview Simulator"
          subtitle="One question at a time with progressive hints, code & complexity review, explanation scoring, and follow-up probes"
          icon={<Award className="h-4 w-4" />}
          action={
            <button
              type="button"
              onClick={handleStart}
              disabled={starting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
            >
              {starting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              {question ? 'New Question' : 'Start Interview'}
            </button>
          }
        />

        <div className="space-y-4 p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Company Focus</label>
              <select
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full rounded-xl border border-borderSubtle bg-canvas px-3 py-2 text-xs text-slate-200 outline-none focus:border-accent"
              >
                {INTERVIEW_COMPANIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty | 'Mixed')}
                className="w-full rounded-xl border border-borderSubtle bg-canvas px-3 py-2 text-xs text-slate-200 outline-none focus:border-accent"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
                <option value="Mixed">Mixed</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-xl border border-borderSubtle bg-canvas px-3 py-2 text-xs text-slate-200 outline-none focus:border-accent"
              >
                <option value="java">Java</option>
                <option value="python3">Python</option>
                <option value="cpp">C++</option>
                <option value="javascript">JavaScript</option>
              </select>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Practice simulator only: AI mock interview scores and feedback are not equivalent to a real employer technical assessment.
            </span>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
              {error}
            </div>
          )}
        </div>
      </Card>

      {question && (
        <Card>
          <div className="space-y-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge tone="indigo">{question.company}</StatusBadge>
                  <StatusBadge tone={difficultyTone(question.difficulty)}>
                    {question.difficulty}
                  </StatusBadge>
                  <StatusBadge tone="slate">{question.topic}</StatusBadge>
                </div>
                <h3 className="mt-2 text-lg font-semibold text-white">{question.title}</h3>
              </div>
              <a
                href={`https://leetcode.com/problems/${question.titleSlug}/`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-borderSubtle bg-surfaceElevated px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
              >
                Open Problem
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <p className="rounded-xl border border-borderSubtle bg-canvas p-3.5 text-sm leading-relaxed text-slate-200">
              {question.prompt}
            </p>

            {question.constraints.length > 0 && (
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Constraints & Expectations
                </p>
                <ul className="mt-1.5 space-y-1 text-xs text-slate-300">
                  {question.constraints.map((c) => (
                    <li key={c}>• {c}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-xl border border-borderSubtle bg-canvas p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                  <HelpCircle className="h-4 w-4 text-indigo-400" />
                  <span>
                    Progressive Interviewer Hints ({hintsUsed}/{question.hints.length} used)
                  </span>
                </div>
                {hintsUsed < question.hints.length && (
                  <button
                    type="button"
                    onClick={() => setHintsUsed((n) => Math.min(question.hints.length, n + 1))}
                    className="rounded-xl border border-borderSubtle bg-surfaceElevated px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
                  >
                    Reveal Hint {hintsUsed + 1}
                  </button>
                )}
              </div>
              {hintsUsed > 0 && (
                <div className="mt-2.5 space-y-2">
                  {question.hints.slice(0, hintsUsed).map((h, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-indigo-500/20 bg-indigo-500/10 p-2.5 text-xs text-slate-200"
                    >
                      <strong className="text-indigo-300">Hint {i + 1}: </strong>
                      {h}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Your Solution Code ({language})
                </label>
                <textarea
                  rows={12}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  spellCheck={false}
                  className="w-full rounded-xl border border-borderSubtle bg-canvas p-3 font-mono text-xs leading-relaxed text-slate-200 outline-none focus:border-accent"
                  placeholder="Write your solution code here..."
                />
              </div>
              <div className="flex flex-col">
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Walk-Through & Complexity Explanation
                </label>
                <textarea
                  rows={9}
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  className="w-full flex-1 rounded-xl border border-borderSubtle bg-canvas p-3 text-xs leading-relaxed text-slate-200 outline-none focus:border-accent"
                  placeholder="Explain your approach, why you chose this data structure, edge cases, and exact O(...) time and space complexity as you would to an interviewer..."
                />
                <button
                  type="button"
                  onClick={handleEvaluate}
                  disabled={submitting}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Submit & Generate Interview Report
                </button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {activeReport ? (
        <Card>
          <CardHeader
            title={`Interview Report: ${activeReport.questionTitle}`}
            subtitle={`${activeReport.company} • ${activeReport.difficulty} • ${new Date(
              activeReport.sessionDate
            ).toLocaleString()}`}
            action={
              <StatusBadge
                tone={
                  activeReport.overallScore >= 75
                    ? 'emerald'
                    : activeReport.overallScore >= 55
                      ? 'amber'
                      : 'rose'
                }
              >
                Overall {activeReport.overallScore}/100
              </StatusBadge>
            }
          />

          <div className="space-y-4 p-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-borderSubtle bg-canvas p-3">
                <div className="text-xs text-slate-400">Problem Solving</div>
                <div className="mt-1 text-xl font-bold text-white">
                  {activeReport.problemSolvingScore}/100
                </div>
              </div>
              <div className="rounded-xl border border-borderSubtle bg-canvas p-3">
                <div className="text-xs text-slate-400">Code Correctness</div>
                <div className="mt-1 text-xl font-bold text-emerald-300">
                  {activeReport.codeCorrectnessScore}/100
                </div>
              </div>
              <div className="rounded-xl border border-borderSubtle bg-canvas p-3">
                <div className="text-xs text-slate-400">Communication</div>
                <div className="mt-1 text-xl font-bold text-indigo-300">
                  {activeReport.communicationScore}/100
                </div>
              </div>
              <div className="rounded-xl border border-borderSubtle bg-canvas p-3">
                <div className="text-xs text-slate-400">Hints Used</div>
                <div className="mt-1 text-xl font-bold text-amber-300">
                  {activeReport.hintsUsed}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-borderSubtle bg-canvas p-3.5">
                <div className="text-xs font-medium text-slate-400">Time Complexity Evaluation</div>
                <div className="mt-1 font-mono text-xs text-slate-200">
                  {activeReport.timeComplexityAssessment}
                </div>
              </div>
              <div className="rounded-xl border border-borderSubtle bg-canvas p-3.5">
                <div className="text-xs font-medium text-slate-400">Space Complexity Evaluation</div>
                <div className="mt-1 font-mono text-xs text-slate-200">
                  {activeReport.spaceComplexityAssessment}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/10 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
                <MessageSquare className="h-4 w-4" />
                Follow-Up Interviewer Question
              </div>
              <p className="mt-1 text-sm text-slate-100">{activeReport.followUpPrompt}</p>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Areas for Improvement
              </h4>
              <ul className="mt-2 space-y-1.5">
                {activeReport.areasForImprovement.map((area) => (
                  <li
                    key={area}
                    className="flex items-start gap-2 rounded-lg border border-borderSubtle bg-canvas p-2.5 text-xs text-slate-300"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-xs text-slate-500">{activeReport.disclaimer}</p>
          </div>
        </Card>
      ) : (
        !question && (
          <Card>
            <EmptyState
              icon={<Award className="h-6 w-6 text-indigo-400" />}
              title="No mock interview completed yet"
              description="Select a target company and difficulty above, then click Start Interview to practice under realistic interview conditions."
            />
          </Card>
        )
      )}

      {history.length > 0 && (
        <Card>
          <CardHeader
            title={`Past Mock Interview Sessions (${history.length})`}
            subtitle="Click any previous session to inspect its evaluation report"
          />
          <div className="space-y-2 p-5">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveReport(item)}
                className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition ${
                  activeReport?.id === item.id
                    ? 'border-indigo-500/50 bg-indigo-500/10'
                    : 'border-borderSubtle bg-canvas hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="text-sm font-medium text-white">{item.questionTitle}</div>
                  <div className="mt-0.5 text-xs text-slate-400">
                    {item.company} • {item.difficulty} • {item.hintsUsed} hint(s) •{' '}
                    {new Date(item.sessionDate).toLocaleDateString()}
                  </div>
                </div>
                <StatusBadge tone="indigo">{item.overallScore}/100</StatusBadge>
              </button>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
