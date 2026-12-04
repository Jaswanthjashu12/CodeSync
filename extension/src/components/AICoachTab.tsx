import {
  ArrowRight,
  Bot,
  CalendarDays,
  Compass,
  ExternalLink,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { askAICoach } from '../services/sync';
import type { RecommendationItem, RecommendationsResponse } from '../types';
import { Card, CardHeader, EmptyState, StatusBadge } from './ui/Card';

interface ChatMessage {
  id: string;
  role: 'user' | 'coach';
  text: string;
  source?: string;
}

const QUICK_PROMPTS = [
  'What should I study today?',
  'Why am I weak in Sliding Window?',
  'Give me three problems based on my current level',
  'Explain this problem without giving the solution',
  'Test my knowledge of Binary Search',
  'Prepare me for an interview',
  'What should I revise today?',
];

export function AICoachTab({
  recommendations,
  syncing,
  lastGeneratedLabel,
  onRefresh,
  onOpenSyncTab,
  onConnectGitHub,
}: {
  recommendations: RecommendationsResponse | null;
  syncing: boolean;
  lastGeneratedLabel: string;
  onRefresh: () => void;
  onOpenSyncTab: () => void;
  onConnectGitHub: () => void;
}) {
  const [filter, setFilter] = useState<'all' | 'high' | 'topic_gap' | 'difficulty_progression' | 'sync_hygiene'>('all');
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const filteredRecs = (recommendations?.recommendations ?? []).filter((rec) => {
    if (filter === 'all') return true;
    if (filter === 'high') return rec.priority === 'high';
    return rec.category === filter;
  });

  function handleRecommendationAction(rec: RecommendationItem) {
    if (rec.actionType === 'open_sync') {
      onOpenSyncTab();
      return;
    }
    if (rec.actionType === 'open_settings') {
      chrome.runtime.openOptionsPage();
      return;
    }
    if (rec.actionType === 'connect_github') {
      onConnectGitHub();
      return;
    }
    const firstTopic = rec.suggestedTopics?.[0];
    const slug = firstTopic
      ? firstTopic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      : '';
    const url = slug
      ? `https://leetcode.com/problemset/?topicSlugs=${encodeURIComponent(slug)}`
      : 'https://leetcode.com/problemset/';
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  async function submitCoachQuestion(promptText: string) {
    const clean = promptText.trim();
    if (!clean || asking) return;
    setChatError(null);
    setAsking(true);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    setQuestion('');

    try {
      const resp = await askAICoach(clean);
      setMessages((prev) => [
        ...prev,
        {
          id: `c-${Date.now()}`,
          role: 'coach',
          text: resp.reply,
          source: resp.source === 'gemini' ? 'Gemini AI' : 'Analytical Coach',
        },
      ]);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to reach AI Coach endpoint.');
    } finally {
      setAsking(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Hero: Summary & Readiness Breakdown */}
      <Card className="border-indigo-500/25 bg-gradient-to-br from-surface via-surface to-indigo-950/25">
        <CardHeader
          title="AI Coding Coach & Improvement Plan"
          subtitle={
            recommendations
              ? `Generated ${lastGeneratedLabel} via ${
                  recommendations.source === 'gemini'
                    ? 'Gemini AI'
                    : 'Data-Driven Analytical Engine'
                }`
              : 'Personalized recommendations grounded in your real LeetCode & GitHub metrics'
          }
          icon={<Sparkles className="h-4 w-4" />}
          action={
            <button
              type="button"
              onClick={onRefresh}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
              Refresh Analysis
            </button>
          }
        />

        <div className="p-6">
          {!recommendations ? (
            <EmptyState
              icon={<Sparkles className="h-5 w-5" />}
              title="No coaching analysis generated yet"
              description="Click Refresh Analysis after linking your LeetCode username to generate readiness metrics, skill radar, and a weekly study plan."
            />
          ) : (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-4 lg:col-span-5">
                <div className="rounded-2xl border border-borderSubtle bg-canvas/80 p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">
                      Interview Readiness Index
                    </span>
                    <StatusBadge
                      tone={
                        recommendations.readinessScore === null
                          ? 'slate'
                          : recommendations.readinessScore >= 70
                          ? 'emerald'
                          : recommendations.readinessScore >= 40
                          ? 'cyan'
                          : 'amber'
                      }
                    >
                      {recommendations.readinessScore === null
                        ? 'Awaiting Profile'
                        : recommendations.readinessScore >= 70
                        ? 'Interview Ready'
                        : recommendations.readinessScore >= 40
                        ? 'Building Momentum'
                        : 'Foundation Stage'}
                    </StatusBadge>
                  </div>

                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-4xl font-bold tracking-tight text-white">
                      {recommendations.readinessScore !== null
                        ? recommendations.readinessScore
                        : '—'}
                    </span>
                    <span className="text-sm text-slate-400">/ 100</span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-300">
                    {recommendations.summary}
                  </p>
                </div>

                {recommendations.readinessBreakdown &&
                recommendations.readinessBreakdown.length > 0 ? (
                  <div className="space-y-3 rounded-2xl border border-borderSubtle bg-canvas/80 p-5">
                    <p className="text-xs font-semibold text-slate-200">
                      Readiness Pillar Breakdown
                    </p>
                    {recommendations.readinessBreakdown.map((pillar) => {
                      const pct = Math.round((pillar.score / pillar.maxScore) * 100);
                      return (
                        <div key={pillar.label} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-200">{pillar.label}</span>
                            <span className="font-mono text-[11px] text-slate-300">
                              {pillar.score}/{pillar.maxScore}{' '}
                              <span className="text-slate-500">• {pillar.detail}</span>
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surfaceElevated">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>

              {/* DSA Skill Radar + Weak/Strong Topics */}
              <div className="grid gap-4 lg:col-span-7">
                {recommendations.skillRadar && recommendations.skillRadar.length > 0 ? (
                  <div className="rounded-2xl border border-borderSubtle bg-canvas/80 p-5">
                    <div className="mb-2 flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-semibold text-slate-100">
                          DSA Skill Coverage Radar
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          Normalized proficiency across 6 core interview pillars from your solved
                          topic counts
                        </p>
                      </div>
                      <TrendingUp className="h-4 w-4 text-cyan-400" />
                    </div>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart data={recommendations.skillRadar}>
                          <PolarGrid stroke="#252d40" />
                          <PolarAngleAxis
                            dataKey="pillar"
                            tick={{ fill: '#cbd5e1', fontSize: 11 }}
                          />
                          <PolarRadiusAxis
                            angle={30}
                            domain={[0, 100]}
                            tick={{ fill: '#64748b', fontSize: 10 }}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#111520',
                              borderColor: '#232a3b',
                              borderRadius: '10px',
                              fontSize: '12px',
                              color: '#f1f5f9',
                            }}
                            formatter={(value: number, _name: string, props: { payload?: { solvedCount?: number } }) => [
                              `${value}% (${props.payload?.solvedCount ?? 0} solved)`,
                              'Coverage',
                            ]}
                          />
                          <Radar
                            name="Coverage"
                            dataKey="score"
                            stroke="#22d3ee"
                            fill="#6366f1"
                            fillOpacity={0.35}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="mt-2 grid gap-3 border-t border-borderSubtle/70 pt-3 sm:grid-cols-2">
                      <div>
                        <p className="text-[11px] font-semibold text-emerald-300">
                          Top Strengths
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {(recommendations.strongTopics ?? []).slice(0, 4).map((t) => (
                            <a
                              key={t.tagSlug}
                              href={`https://leetcode.com/problemset/?topicSlugs=${encodeURIComponent(
                                t.tagSlug
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-200 hover:bg-emerald-500/20"
                            >
                              {t.tagName} ({t.problemsSolved})
                            </a>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold text-amber-300">
                          Priority Topic Gaps
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {(recommendations.weakTopics ?? []).slice(0, 4).map((t) => (
                            <a
                              key={t.tagSlug}
                              href={`https://leetcode.com/problemset/?topicSlugs=${encodeURIComponent(
                                t.tagSlug
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-md border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-200 hover:bg-amber-500/20"
                            >
                              {t.tagName} ({t.problemsSolved})
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Actionable Recommendations with Filter */}
      {recommendations ? (
        <Card>
          <CardHeader
            title="Actionable Recommendations"
            subtitle="Filter by focus area and jump directly to the next step"
            icon={<Target className="h-4 w-4" />}
            action={
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { key: 'all', label: 'All' },
                    { key: 'high', label: 'High Priority' },
                    { key: 'topic_gap', label: 'Topic Gaps' },
                    { key: 'difficulty_progression', label: 'Difficulty' },
                    { key: 'sync_hygiene', label: 'GitHub Sync' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setFilter(item.key)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                      filter === item.key
                        ? 'bg-accent text-white'
                        : 'bg-surfaceElevated text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            }
          />
          <div className="grid gap-4 p-5 md:grid-cols-2">
            {filteredRecs.length === 0 ? (
              <p className="col-span-full py-6 text-center text-xs text-slate-400">
                No recommendations in this filter category.
              </p>
            ) : (
              filteredRecs.map((rec) => (
                <div
                  key={rec.id}
                  className="flex flex-col justify-between rounded-2xl border border-borderSubtle bg-canvas p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge
                        tone={
                          rec.priority === 'high'
                            ? 'rose'
                            : rec.priority === 'medium'
                            ? 'amber'
                            : 'cyan'
                        }
                      >
                        {rec.priority.toUpperCase()} PRIORITY
                      </StatusBadge>
                      <span className="text-[11px] text-slate-500">
                        {rec.category.replace('_', ' ')}
                      </span>
                    </div>
                    <h4 className="mt-3 text-sm font-semibold text-white">{rec.title}</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      {rec.description}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-borderSubtle/60 pt-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(rec.suggestedTopics ?? []).map((topic) => {
                        const slug = topic
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/^-|-$/g, '');
                        return (
                          <a
                            key={topic}
                            href={`https://leetcode.com/problemset/?topicSlugs=${encodeURIComponent(
                              slug
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-md border border-borderSubtle bg-surface px-2 py-0.5 text-[11px] text-cyan-300 hover:border-cyan-500/40"
                          >
                            {topic}
                          </a>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRecommendationAction(rec)}
                      className="inline-flex items-center gap-1 rounded-lg bg-surfaceElevated px-2.5 py-1.5 text-[11px] font-semibold text-slate-100 hover:bg-accent hover:text-white"
                    >
                      {rec.actionLabel}
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      ) : null}

      {/* 7-Day Study Cadence & Recommended Next Practice */}
      {recommendations?.weeklyPlan || recommendations?.practiceSuggestions ? (
        <div className="grid gap-6 lg:grid-cols-12">
          {recommendations.weeklyPlan && recommendations.weeklyPlan.length > 0 ? (
            <Card className="lg:col-span-6">
              <CardHeader
                title="7-Day Focus Plan"
                subtitle="Tailored cadence based on your solved mix & topic coverage"
                icon={<CalendarDays className="h-4 w-4" />}
              />
              <div className="divide-y divide-borderSubtle/70">
                {recommendations.weeklyPlan.map((slot) => (
                  <div key={slot.dayRange} className="space-y-1.5 p-4 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-cyan-300">{slot.dayRange}</span>
                      <StatusBadge tone="indigo">{slot.difficultyMix}</StatusBadge>
                    </div>
                    <p className="font-semibold text-white">{slot.focus}</p>
                    <p className="text-slate-400">{slot.goal}</p>
                    {slot.topics.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {slot.topics.map((t) => (
                          <a
                            key={t.slug}
                            href={`https://leetcode.com/problemset/?topicSlugs=${encodeURIComponent(
                              t.slug
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded border border-borderSubtle bg-canvas px-2 py-0.5 text-[11px] text-slate-300 hover:text-cyan-300"
                          >
                            {t.name} ↗
                          </a>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </Card>
          ) : null}

          {recommendations.practiceSuggestions && recommendations.practiceSuggestions.length > 0 ? (
            <Card className="lg:col-span-6">
              <CardHeader
                title="Recommended Next Practice"
                subtitle="Curated problems targeting your underrepresented topics"
                icon={<Compass className="h-4 w-4" />}
              />
              <div className="divide-y divide-borderSubtle/70">
                {recommendations.practiceSuggestions.map((prob) => (
                  <div
                    key={prob.titleSlug}
                    className="flex items-start justify-between gap-3 p-4 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={prob.url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-white hover:text-cyan-300"
                        >
                          {prob.title}
                        </a>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            prob.difficulty === 'Easy'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : prob.difficulty === 'Medium'
                              ? 'bg-amber-500/15 text-amber-300'
                              : 'bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {prob.difficulty}
                        </span>
                        <span className="rounded border border-borderSubtle bg-canvas px-1.5 py-0.5 text-[10px] text-slate-300">
                          {prob.topic}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-400">{prob.reason}</p>
                    </div>
                    <a
                      href={prob.url}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 rounded-lg border border-borderSubtle bg-surfaceElevated p-1.5 text-cyan-300 hover:text-white"
                      title="Solve on LeetCode"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}
        </div>
      ) : null}

      {/* Interactive Ask AI Coach Q&A */}
      <Card>
        <CardHeader
          title="Ask CodeSync AI Coach"
          subtitle="Ask questions grounded in your connected LeetCode & GitHub data"
          icon={<Bot className="h-4 w-4" />}
        />
        <div className="space-y-4 p-5">
          <div className="flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => submitCoachQuestion(p)}
                disabled={asking}
                className="rounded-full border border-borderSubtle bg-canvas px-3 py-1.5 text-xs text-slate-300 hover:border-accent/60 hover:text-white disabled:opacity-50"
              >
                {p}
              </button>
            ))}
          </div>

          {messages.length > 0 ? (
            <div className="max-h-72 space-y-3 overflow-y-auto rounded-xl border border-borderSubtle bg-canvas p-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-2xl rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-accent text-white'
                        : 'border border-borderSubtle bg-surface text-slate-200'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.source ? (
                    <span className="mt-1 text-[10px] text-slate-500">{m.source}</span>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}

          {chatError ? (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {chatError}
            </div>
          ) : null}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitCoachQuestion(question);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about weak topics, difficulty balance, readiness score, or GitHub sync..."
              className="flex-1 rounded-xl border border-borderSubtle bg-canvas px-3.5 py-2.5 text-xs text-white outline-none focus:border-accent"
            />
            <button
              type="submit"
              disabled={asking || !question.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
            >
              {asking ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              Ask
            </button>
          </form>
        </div>
      </Card>
    </div>
  );
}
