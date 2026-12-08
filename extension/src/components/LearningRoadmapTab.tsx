import {
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  GraduationCap,
  HelpCircle,
  Layers,
  Loader2,
  Play,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { setLocalValue } from '../services/storage';
import { refreshAdaptiveRoadmap } from '../services/sync';
import type {
  AdaptiveRoadmapResponse,
  RoadmapDayPhase,
  RoadmapDuration,
  RoadmapLesson,
  RoadmapProgressState,
} from '../types';
import { Card, CardHeader, EmptyState, StatusBadge } from './ui/Card';

function phaseTone(phase: RoadmapDayPhase): 'amber' | 'cyan' | 'indigo' | 'emerald' | 'slate' {
  switch (phase) {
    case 'Prerequisite Warmup':
      return 'amber';
    case 'Concept & Pattern':
      return 'cyan';
    case 'Core Practice':
      return 'indigo';
    case 'Revision & Quiz':
      return 'emerald';
    default:
      return 'slate';
  }
}

export function LearningRoadmapTab({
  roadmap,
  progress,
  onUpdated,
}: {
  roadmap: AdaptiveRoadmapResponse | null;
  progress: RoadmapProgressState;
  onUpdated: () => void;
}) {
  const [duration, setDuration] = useState<RoadmapDuration>(progress.durationDays || 120);
  const [viewMode, setViewMode] = useState<'daily' | 'curriculum'>('daily');
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [selectedTopicFilter, setSelectedTopicFilter] = useState<string>('all');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    roadmap?.lessons[0]?.id || ''
  );
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);
  const [showMasterPrompt, setShowMasterPrompt] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const autoUpgradedRef = useRef(false);

  async function handleCopyPrompt(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPromptId(key);
      setTimeout(() => {
        setCopiedPromptId((prev) => (prev === key ? null : prev));
      }, 2200);
    } catch {
      setCopiedPromptId(null);
    }
  }

  const completedLessonsSet = useMemo(
    () => new Set(progress.completedLessonIds ?? []),
    [progress.completedLessonIds]
  );

  const completedDaysSet = useMemo(
    () => new Set(progress.completedDays ?? []),
    [progress.completedDays]
  );

  const lessonById = useMemo(() => {
    const map = new Map<string, RoadmapLesson>();
    for (const l of roadmap?.lessons ?? []) {
      map.set(l.id, l);
    }
    return map;
  }, [roadmap?.lessons]);

  const dailyMap = roadmap?.dailyMap ?? [];

  const visibleDailyTasks = useMemo(() => {
    if (selectedTopicFilter === 'all') return dailyMap;
    return dailyMap.filter((d) => d.lessonId === selectedTopicFilter);
  }, [dailyMap, selectedTopicFilter]);

  const activeDayTask = useMemo(() => {
    if (dailyMap.length === 0) return null;
    return dailyMap.find((d) => d.day === selectedDay) ?? visibleDailyTasks[0] ?? dailyMap[0];
  }, [dailyMap, visibleDailyTasks, selectedDay]);

  const nextPendingDay = useMemo(() => {
    return dailyMap.find((d) => !completedDaysSet.has(d.day))?.day ?? 1;
  }, [dailyMap, completedDaysSet]);

  const activeLesson = useMemo(() => {
    if (!roadmap) return null;
    return roadmap.lessons.find((l) => l.id === selectedLessonId) ?? roadmap.lessons[0] ?? null;
  }, [roadmap, selectedLessonId]);

  const activeDayParentLesson = useMemo(() => {
    if (!activeDayTask) return null;
    return lessonById.get(activeDayTask.lessonId) ?? null;
  }, [activeDayTask, lessonById]);

  const handleGenerate = useCallback(
    async (targetDuration: RoadmapDuration) => {
      setDuration(targetDuration);
      setBusy(true);
      setError(null);
      try {
        const next = await refreshAdaptiveRoadmap(targetDuration, { forceSolvedSync: true });
        await setLocalValue('roadmapProgress', {
          ...progress,
          durationDays: targetDuration,
          completedDays: progress.completedDays ?? [],
        });
        if (next.lessons[0]) setSelectedLessonId(next.lessons[0].id);
        setSelectedDay(1);
        setSelectedTopicFilter('all');
        onUpdated();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to generate roadmap.');
      } finally {
        setBusy(false);
      }
    },
    [onUpdated, progress]
  );

  const handleAnalyzeSolved = useCallback(async () => {
    const targetDuration = roadmap?.durationDays ?? duration;
    setBusy(true);
    setError(null);
    setSyncMessage(null);
    try {
      const next = await refreshAdaptiveRoadmap(targetDuration, { forceSolvedSync: true });
      const nextDailyMap = next.dailyMap ?? [];
      const solvedDays = nextDailyMap
        .filter((d) => d.problems.length > 0 && d.problems[0].alreadySolved)
        .map((d) => d.day);
      const mergedCompletedDays = Array.from(
        new Set([...(progress.completedDays ?? []), ...solvedDays])
      ).sort((a, b) => a - b);
      const completedDaysSetNext = new Set(mergedCompletedDays);
      const nextCompletedLessonIds = new Set(progress.completedLessonIds ?? []);
      for (const lesson of next.lessons) {
        const lessonDays = nextDailyMap.filter((d) => d.lessonId === lesson.id).map((d) => d.day);
        if (lessonDays.length > 0 && lessonDays.every((d) => completedDaysSetNext.has(d))) {
          nextCompletedLessonIds.add(lesson.id);
        }
      }
      await setLocalValue('roadmapProgress', {
        ...progress,
        durationDays: targetDuration,
        completedDays: mergedCompletedDays,
        completedLessonIds: Array.from(nextCompletedLessonIds),
      });

      const totalUniqueSolved = new Set(
        next.lessons.flatMap((l) =>
          l.practiceProblems.filter((p) => p.alreadySolved).map((p) => p.titleSlug)
        )
      ).size;
      setSyncMessage(
        `Analyzed LeetCode + GitHub history: ${totalUniqueSolved} roadmap problems solved, ${solvedDays.length} daily tasks marked completed.`
      );
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze solved problems.');
    } finally {
      setBusy(false);
    }
  }, [duration, onUpdated, progress, roadmap?.durationDays]);

  // Automatically upgrade any previously cached roadmap to the Fixed 9-Phase 120-Day Java DSA Roadmap
  useEffect(() => {
    const lessons = roadmap?.lessons ?? [];
    const hasFixed9Phases =
      lessons.length === 9 &&
      lessons[0]?.id === 'phase-1-java-fundamentals' &&
      lessons[8]?.id === 'phase-9-placement-interview-prep';
    const needsUpgrade =
      roadmap &&
      (!hasFixed9Phases ||
        !Array.isArray(roadmap.dailyMap) ||
        roadmap.dailyMap.length === 0 ||
        !roadmap.masterPrompt?.includes('JAVA DSA PLACEMENT TRAINING PROGRAM') ||
        !roadmap.dailyMap[0]?.detailedExplanation ||
        !roadmap.dailyMap[0]?.studyPrompt?.includes('Session 7: Revision and Daily Assessment') ||
        !roadmap.dailyMap[0]?.studyPrompt?.includes(`${roadmap.durationDays}-Day Java DSA Master Prompts`) ||
        !Array.isArray(roadmap.dailyMap[0]?.problems) ||
        roadmap.dailyMap[0].problems.length < 2 ||
        !Array.isArray(roadmap.dailyMap[0]?.moduleProblems) ||
        !Array.isArray(roadmap.dailyMap[0]?.whatToStudy) ||
        !Array.isArray(roadmap.dailyMap[0]?.dailyPlan));
    if (needsUpgrade && !busy && !autoUpgradedRef.current) {
      autoUpgradedRef.current = true;
      handleGenerate(roadmap.durationDays || 120).catch(() => undefined);
    }
  }, [roadmap, busy, handleGenerate]);

  async function saveDailyEvaluation(dayNumber: number, score: number, topicName: string) {
    const existingWeak = progress.weakTopics ?? [];
    const weakTopics =
      score < 75
        ? existingWeak.includes(topicName)
          ? existingWeak
          : [...existingWeak, topicName]
        : existingWeak.filter((t) => t !== topicName);
    await setLocalValue('roadmapProgress', {
      ...progress,
      dailyScores: { ...(progress.dailyScores ?? {}), [dayNumber]: score },
      weakTopics,
    });
    onUpdated();
  }

  async function toggleDayComplete(dayNumber: number, lessonId?: string) {
    const existingDays = progress.completedDays ?? [];
    const exists = existingDays.includes(dayNumber);
    const completedDays = exists
      ? existingDays.filter((d) => d !== dayNumber)
      : [...existingDays, dayNumber].sort((a, b) => a - b);

    // Auto-complete parent lesson when all days for that lesson are done
    let completedLessonIds = [...(progress.completedLessonIds ?? [])];
    if (lessonId && dailyMap.length > 0) {
      const lessonDays = dailyMap.filter((d) => d.lessonId === lessonId).map((d) => d.day);
      const nextSet = new Set(completedDays);
      const allLessonDaysDone = lessonDays.length > 0 && lessonDays.every((d) => nextSet.has(d));
      if (allLessonDaysDone && !completedLessonIds.includes(lessonId)) {
        completedLessonIds.push(lessonId);
      } else if (!allLessonDaysDone && exists) {
        completedLessonIds = completedLessonIds.filter((id) => id !== lessonId);
      }
    }

    await setLocalValue('roadmapProgress', {
      ...progress,
      completedDays,
      completedLessonIds,
    });
    onUpdated();
  }

  async function toggleLessonComplete(lessonId: string) {
    const exists = completedLessonsSet.has(lessonId);
    const completedLessonIds = exists
      ? progress.completedLessonIds.filter((id) => id !== lessonId)
      : [...progress.completedLessonIds, lessonId];
    await setLocalValue('roadmapProgress', {
      ...progress,
      completedLessonIds,
    });
    onUpdated();
  }

  async function submitQuizAnswer(lesson: RoadmapLesson, questionId: string, optionIdx: number) {
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
    const correct = lesson.quiz.filter((q) => {
      const chosen = q.id === questionId ? optionIdx : quizAnswers[q.id];
      return chosen === q.correctIndex;
    }).length;
    const score = Math.round((correct / Math.max(lesson.quiz.length, 1)) * 100);
    await setLocalValue('roadmapProgress', {
      ...progress,
      quizScores: { ...progress.quizScores, [lesson.id]: score },
    });
    onUpdated();
  }

  function jumpToDay(dayNum: number) {
    setSelectedDay(dayNum);
  }

  const completedLessonsCount = roadmap
    ? roadmap.lessons.filter((l) => completedLessonsSet.has(l.id)).length
    : 0;
  const completedDaysCount = dailyMap.filter((d) => completedDaysSet.has(d.day)).length;
  const dayProgressPercent =
    dailyMap.length > 0 ? Math.round((completedDaysCount / dailyMap.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <Card className="border-indigo-500/20">
        <CardHeader
          title="Adaptive DSA Learning Roadmap & Day-by-Day Map"
          subtitle="30 / 60 / 90 / 120-day daily plan adapting prerequisite warmups, practice problems, and quizzes to your mastery"
          icon={<GraduationCap className="h-4 w-4" />}
          action={
            <div className="flex flex-wrap items-center gap-1.5">
              {([30, 60, 90, 120] as const).map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => handleGenerate(days)}
                  disabled={busy}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    (roadmap?.durationDays ?? duration) === days
                      ? 'bg-accent text-white'
                      : 'border border-borderSubtle bg-surfaceElevated text-slate-300 hover:text-white'
                  }`}
                >
                  {days}d
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleGenerate(roadmap?.durationDays ?? duration)}
                disabled={busy}
                className="inline-flex items-center gap-1 rounded-lg border border-borderSubtle bg-surfaceElevated px-2.5 py-1.5 text-xs text-slate-200 hover:text-white"
              >
                {busy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                Adapt
              </button>
              {roadmap ? (
                <button
                  type="button"
                  onClick={handleAnalyzeSolved}
                  disabled={busy}
                  title="Scan all solved LeetCode & GitHub solutions and mark completed"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-60"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Analyze Solved
                </button>
              ) : null}
              {roadmap ? (
                <button
                  type="button"
                  onClick={() => setShowMasterPrompt((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                    showMasterPrompt
                      ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-200'
                      : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {showMasterPrompt
                    ? `Hide Master Prompt (${roadmap.durationDays}d)`
                    : `Master Prompt (${roadmap.durationDays}d)`}
                </button>
              ) : null}
            </div>
          }
        />

        <div className="p-5">
          {error ? (
            <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs text-rose-200">
              {error}
            </div>
          ) : null}
          {syncMessage ? (
            <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-200">
              {syncMessage}
            </div>
          ) : null}

          {!roadmap ? (
            <EmptyState
              icon={<BookOpen className="h-6 w-6" />}
              title="Generate Your Personalized Day-by-Day Roadmap"
              description="Choose 30, 60, 90, or 120 days above to generate a complete day-by-day study schedule with Java implementations, dry runs, interview questions, and daily quizzes."
              action={
                <button
                  type="button"
                  onClick={() => handleGenerate(duration)}
                  className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  Build {duration}-Day Map
                </button>
              }
            />
          ) : (
            <div className="space-y-5">
              {/* Summary + View Mode Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-borderSubtle bg-canvas p-4 text-xs">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-semibold text-white">{roadmap.adaptiveSummary}</p>
                  {roadmap.strugglingTopicsDetected.length > 0 ? (
                    <p className="text-amber-300">
                      Prerequisite boost active for: {roadmap.strugglingTopicsDetected.join(', ')}
                    </p>
                  ) : null}
                  {dailyMap.length > 0 ? (
                    <div className="pt-1.5">
                      <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
                        <span>
                          Day Progress: {completedDaysCount} / {dailyMap.length} days completed ({dayProgressPercent}%)
                        </span>
                        <span>{completedLessonsCount}/{roadmap.lessons.length} topics</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all"
                          style={{ width: `${dayProgressPercent}%` }}
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {dailyMap.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setViewMode('daily');
                        jumpToDay(nextPendingDay);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Next: Day {nextPendingDay}
                    </button>
                  ) : null}

                  <div className="inline-flex rounded-xl border border-borderSubtle bg-surface p-0.5">
                    <button
                      type="button"
                      onClick={() => setViewMode('daily')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                        viewMode === 'daily'
                          ? 'bg-accent text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <CalendarDays className="h-3.5 w-3.5" />
                      Day-by-Day Map
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('curriculum')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                        viewMode === 'curriculum'
                          ? 'bg-accent text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Layers className="h-3.5 w-3.5" />
                      Topic Curriculum
                    </button>
                  </div>
                </div>
              </div>

              {/* MASTER ROADMAP PROMPT PANEL (Dynamic for 30d / 60d / 90d / 120d) */}
              {showMasterPrompt ? (
                <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/5 p-5 text-xs shadow-lg shadow-emerald-950/20">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/20 pb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge tone="emerald">
                          {roadmap.durationDays}-Day Master Prompt
                        </StatusBadge>
                        <StatusBadge tone="indigo">
                          {roadmap.lessons.length} Modules • {roadmap.dailyMap.length} Days
                        </StatusBadge>
                      </div>
                      <h4 className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-white">
                        <Sparkles className="h-4 w-4 text-emerald-300" />
                        Master ChatGPT Roadmap Prompt ({roadmap.durationDays}-Day Plan)
                      </h4>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Paste this single master prompt into ChatGPT to turn it into your complete{' '}
                        {roadmap.durationDays}-day DSA coach, or switch between 30d / 60d / 90d / 120d
                        above to regenerate the matching Master Prompt automatically.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyPrompt(
                            `master-${roadmap.durationDays}`,
                            roadmap.masterPrompt ||
                              `Guide me step by step through my ${roadmap.durationDays}-day DSA roadmap in Java (${roadmap.lessons.map((l) => `${l.topic} (${l.dayRange})`).join(', ')}).`
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/50 bg-emerald-500/20 px-3 py-1.5 font-semibold text-emerald-100 hover:bg-emerald-500/30"
                      >
                        {copiedPromptId === `master-${roadmap.durationDays}` ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Copied {roadmap.durationDays}-Day Master Prompt!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy {roadmap.durationDays}d Master Prompt
                          </>
                        )}
                      </button>
                      <a
                        href="https://chatgpt.com/"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-borderSubtle bg-surfaceElevated px-3 py-1.5 text-slate-200 hover:text-white"
                      >
                        Open ChatGPT
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setShowMasterPrompt(false)}
                        className="rounded-xl border border-borderSubtle bg-canvas px-3 py-1.5 text-slate-300 hover:text-white"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                  <pre className="mt-3 max-h-[380px] overflow-y-auto whitespace-pre-wrap rounded-xl border border-borderSubtle bg-canvas p-4 font-sans text-[11px] leading-relaxed text-slate-200">
                    {roadmap.masterPrompt ||
                      'Master prompt is syncing... click Adapt if it does not appear automatically.'}
                  </pre>
                </div>
              ) : null}

              {/* DAY-BY-DAY MAP VIEW */}
              {viewMode === 'daily' ? (
                dailyMap.length === 0 ? (
                  <div className="flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4 text-xs text-indigo-200">
                    <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                    <span>
                      Upgrading your {roadmap.durationDays}-day plan into individual Day 1, Day 2, Day 3... checkpoints...
                    </span>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Topic Filter Chips for Day-by-Day List */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTopicFilter('all');
                          if (dailyMap[0]) setSelectedDay(dailyMap[0].day);
                        }}
                        className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                          selectedTopicFilter === 'all'
                            ? 'border-accent bg-accent/15 text-white'
                            : 'border-borderSubtle bg-canvas text-slate-400 hover:border-slate-600 hover:text-slate-200'
                        }`}
                      >
                        All Days (1–{dailyMap.length})
                      </button>
                      {roadmap.lessons.map((lesson) => {
                        const isActiveTopic = selectedTopicFilter === lesson.id;
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => {
                              setSelectedTopicFilter(lesson.id);
                              const first = dailyMap.find((d) => d.lessonId === lesson.id);
                              if (first) setSelectedDay(first.day);
                            }}
                            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                              isActiveTopic
                                ? 'border-accent bg-accent/15 text-white'
                                : 'border-borderSubtle bg-canvas text-slate-400 hover:border-slate-600 hover:text-slate-200'
                            }`}
                          >
                            {lesson.topic} ({lesson.dayRange.replace('Days ', 'D')})
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid gap-6 lg:grid-cols-12">
                      {/* Individual Separated Day 1, Day 2, Day 3... Cards */}
                      <div className="max-h-[680px] space-y-3 overflow-y-auto pr-1.5 lg:col-span-4">
                        {visibleDailyTasks.map((dayTask, idx) => {
                          const done = completedDaysSet.has(dayTask.day);
                          const isSelected = activeDayTask?.day === dayTask.day;
                          const prevTopic = idx > 0 ? visibleDailyTasks[idx - 1].topic : null;
                          const showModuleBanner = dayTask.topic !== prevTopic;
                          return (
                            <div key={dayTask.day} className="space-y-2.5">
                              {showModuleBanner ? (
                                <div className="sticky top-0 z-10 flex items-center justify-between rounded-lg border border-indigo-500/25 bg-surfaceElevated/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-300 backdrop-blur-sm">
                                  <span>{dayTask.topic}</span>
                                  <span className="text-slate-400">
                                    {lessonById.get(dayTask.lessonId)?.dayRange ?? ''}
                                  </span>
                                </div>
                              ) : null}

                              <button
                                type="button"
                                onClick={() => setSelectedDay(dayTask.day)}
                                className={`flex w-full items-start justify-between gap-2.5 rounded-xl border p-3.5 text-left text-xs transition ${
                                  isSelected
                                    ? 'border-accent bg-accent/15 shadow-md shadow-indigo-500/10'
                                    : done
                                      ? 'border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50'
                                      : 'border-borderSubtle bg-canvas hover:border-slate-500'
                                }`}
                              >
                                <div className="min-w-0 space-y-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="rounded-md bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                                      DAY {dayTask.day}
                                    </span>
                                    <StatusBadge tone={phaseTone(dayTask.phase)}>
                                      {dayTask.phase}
                                    </StatusBadge>
                                    {dayTask.problems.length > 0 && dayTask.problems[0].alreadySolved ? (
                                      <StatusBadge tone="emerald">LC Solved ✓</StatusBadge>
                                    ) : null}
                                  </div>
                                  <p className="truncate text-[13px] font-semibold text-white">
                                    {dayTask.subTopic || dayTask.topic}
                                  </p>
                                  <p className="truncate text-[11px] text-slate-400">
                                    {dayTask.problems[0]?.title
                                      ? `Solve: ${dayTask.problems[0].title} (${dayTask.problems[0].difficulty})`
                                      : dayTask.focusTitle}
                                  </p>
                                </div>
                                {done ? (
                                  <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-400" />
                                ) : null}
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      {/* Focused Day Workspace */}
                      {activeDayTask ? (
                        <div className="space-y-4 rounded-2xl border border-borderSubtle bg-canvas p-5 text-xs lg:col-span-8">
                          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-borderSubtle pb-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-bold text-cyan-300">
                                  DAY {activeDayTask.day} OF {roadmap.durationDays}
                                </span>
                                <StatusBadge tone="slate">{activeDayTask.topic}</StatusBadge>
                                <StatusBadge tone={phaseTone(activeDayTask.phase)}>
                                  {activeDayTask.phase}
                                </StatusBadge>
                                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                                  <Clock className="h-3 w-3" /> ~{activeDayTask.estimatedMinutes} min
                                </span>
                              </div>
                              <h3 className="mt-1.5 text-base font-bold text-white">
                                {activeDayTask.focusTitle}
                              </h3>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                toggleDayComplete(activeDayTask.day, activeDayTask.lessonId)
                              }
                              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                                completedDaysSet.has(activeDayTask.day)
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-accent text-white hover:bg-accent-hover'
                              }`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {completedDaysSet.has(activeDayTask.day)
                                ? `Day ${activeDayTask.day} Completed`
                                : `Mark Day ${activeDayTask.day} Done`}
                            </button>
                          </div>

                          {/* Daily Performance Evaluation (100 Marks) & Persistent Tracker */}
                          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-borderSubtle bg-surface px-4 py-2.5 text-[11px]">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-slate-200">
                                Day {activeDayTask.day} Self-Evaluation (/100):
                              </span>
                              {([
                                { score: 95, label: '90–100 Excellent' },
                                { score: 82, label: '75–89 Good' },
                                { score: 68, label: '60–74 Needs Revision' },
                                { score: 50, label: '<60 Re-Study' },
                              ] as const).map((tier) => {
                                const saved = progress.dailyScores?.[activeDayTask.day];
                                const active = saved === tier.score;
                                return (
                                  <button
                                    key={tier.score}
                                    type="button"
                                    onClick={() =>
                                      saveDailyEvaluation(
                                        activeDayTask.day,
                                        tier.score,
                                        activeDayTask.subTopic || activeDayTask.topic
                                      )
                                    }
                                    className={`rounded-lg border px-2 py-1 font-medium transition ${
                                      active
                                        ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-200'
                                        : 'border-borderSubtle bg-canvas text-slate-400 hover:text-white'
                                    }`}
                                  >
                                    {tier.label}
                                  </button>
                                );
                              })}
                            </div>
                            {progress.dailyScores?.[activeDayTask.day] !== undefined ? (
                              <StatusBadge
                                tone={
                                  progress.dailyScores[activeDayTask.day] >= 75
                                    ? 'emerald'
                                    : 'amber'
                                }
                              >
                                Saved Score: {progress.dailyScores[activeDayTask.day]}/100
                              </StatusBadge>
                            ) : (
                              <span className="text-slate-500">
                                Record score after completing Practice + Quiz
                              </span>
                            )}
                          </div>

                          {/* What to Study Today */}
                          <div className="rounded-xl border border-borderSubtle bg-surface p-4">
                            <p className="font-semibold text-cyan-300">What to Study Today</p>
                            <p className="mt-1 leading-relaxed text-slate-200">
                              {activeDayTask.conceptGoal}
                            </p>
                            {Array.isArray(activeDayTask.whatToStudy) &&
                            activeDayTask.whatToStudy.length > 0 ? (
                              <ul className="mt-2.5 space-y-1.5 border-t border-borderSubtle/70 pt-2.5 text-slate-300">
                                {activeDayTask.whatToStudy.map((point) => (
                                  <li key={point} className="flex items-start gap-2">
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                                    <span>{point}</span>
                                  </li>
                                ))}
                              </ul>
                            ) : null}
                          </div>

                          {/* Daily Plan (Timed Execution Blocks) */}
                          {Array.isArray(activeDayTask.dailyPlan) &&
                          activeDayTask.dailyPlan.length > 0 ? (
                            <div className="rounded-xl border border-borderSubtle bg-surface p-4">
                              <p className="font-semibold text-emerald-300">
                                Today&apos;s Daily Plan (~{activeDayTask.estimatedMinutes} min)
                              </p>
                              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                                {activeDayTask.dailyPlan.map((step) => (
                                  <div
                                    key={step.timeBlock}
                                    className="rounded-xl border border-borderSubtle bg-canvas p-3"
                                  >
                                    <span className="font-mono text-[10px] font-bold uppercase text-emerald-300">
                                      {step.timeBlock}
                                    </span>
                                    <p className="mt-1 leading-relaxed text-slate-200">
                                      {step.activity}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ) : null}

                          {/* Assigned LeetCode Problems + Full Module Problem Progression */}
                          <div className="space-y-3 rounded-xl border border-borderSubtle bg-surface p-4">
                            <div>
                              <p className="font-semibold text-indigo-300">
                                Today&apos;s Assigned Practice Problem(s)
                              </p>
                              <div className="mt-2.5 space-y-2">
                                {activeDayTask.problems.map((prob, pIndex) => (
                                  <div
                                    key={prob.titleSlug}
                                    className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2.5 ${
                                      prob.alreadySolved
                                        ? 'border-emerald-500/45 bg-emerald-500/10'
                                        : 'border-indigo-500/30 bg-canvas'
                                    }`}
                                  >
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-200">
                                        {pIndex === 0 ? 'Primary' : `Practice ${pIndex}`}
                                      </span>
                                      <span className="font-medium text-white">{prob.title}</span>
                                      <StatusBadge
                                        tone={
                                          prob.difficulty === 'Easy'
                                            ? 'emerald'
                                            : prob.difficulty === 'Medium'
                                              ? 'amber'
                                              : 'rose'
                                        }
                                      >
                                        {prob.difficulty}
                                      </StatusBadge>
                                      {prob.alreadySolved ? (
                                        <StatusBadge tone="emerald">Solved ✓</StatusBadge>
                                      ) : null}
                                    </div>
                                    <a
                                      href={prob.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1.5 rounded-lg border border-borderSubtle bg-surfaceElevated px-2.5 py-1 text-slate-200 hover:border-cyan-500/40 hover:text-cyan-300"
                                    >
                                      Open Problem
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {Array.isArray(activeDayTask.moduleProblems) &&
                            activeDayTask.moduleProblems.length > 0 ? (
                              <details className="border-t border-borderSubtle/70 pt-3">
                                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 text-[11px]">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-semibold text-cyan-300">
                                      View Full Module Problem Pool — {activeDayTask.topic} (
                                      {activeDayTask.moduleProblems.length})
                                    </span>
                                    <StatusBadge tone="emerald">
                                      {
                                        activeDayTask.moduleProblems.filter((p) => p.alreadySolved)
                                          .length
                                      }{' '}
                                      / {activeDayTask.moduleProblems.length} Solved
                                    </StatusBadge>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        handleAnalyzeSolved();
                                      }}
                                      disabled={busy}
                                      className="inline-flex items-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-60"
                                    >
                                      <RefreshCw className={`h-2.5 w-2.5 ${busy ? 'animate-spin' : ''}`} />
                                      Analyze & Mark Solved
                                    </button>
                                    <span className="text-[10px] text-slate-400">
                                      Click to expand phase pool
                                    </span>
                                  </div>
                                </summary>
                                <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                                  {activeDayTask.moduleProblems.map((prob, pIdx) => {
                                    const isToday = activeDayTask.problems.some(
                                      (tp) => tp.titleSlug === prob.titleSlug
                                    );
                                    return (
                                      <a
                                        key={prob.titleSlug}
                                        href={prob.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 transition ${
                                          prob.alreadySolved
                                            ? isToday
                                              ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-100'
                                              : 'border-emerald-500/45 bg-emerald-500/10 text-emerald-100 hover:border-emerald-400'
                                            : isToday
                                              ? 'border-cyan-500/50 bg-cyan-500/10 text-white'
                                              : 'border-borderSubtle bg-canvas text-slate-300 hover:border-slate-500 hover:text-white'
                                        }`}
                                      >
                                        <span className="min-w-0 truncate">
                                          <span className="mr-1.5 font-mono text-[10px] text-slate-500">
                                            {pIdx + 1}.
                                          </span>
                                          {prob.title}
                                        </span>
                                        <div className="flex shrink-0 items-center gap-1.5">
                                          {prob.alreadySolved ? (
                                            <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                                              <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                                              Solved
                                            </span>
                                          ) : null}
                                          <span
                                            className={`text-[10px] font-semibold ${
                                              prob.difficulty === 'Easy'
                                                ? 'text-emerald-300'
                                                : prob.difficulty === 'Medium'
                                                  ? 'text-amber-300'
                                                  : 'text-rose-300'
                                            }`}
                                          >
                                            {prob.difficulty}
                                          </span>
                                          <ExternalLink className="h-3 w-3 text-slate-400" />
                                        </div>
                                      </a>
                                    );
                                  })}
                                </div>
                              </details>
                            ) : null}
                          </div>

                          {/* Study Resources */}
                          {Array.isArray(activeDayTask.resources) &&
                          activeDayTask.resources.length > 0 ? (
                            <div className="rounded-xl border border-borderSubtle bg-surface p-4">
                              <p className="font-semibold text-amber-300">
                                Recommended Study Resources
                              </p>
                              <div className="mt-2.5 space-y-2">
                                {activeDayTask.resources.map((res) => (
                                  <a
                                    key={res.url}
                                    href={res.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-start justify-between gap-3 rounded-xl border border-borderSubtle bg-canvas p-3 transition hover:border-amber-500/40"
                                  >
                                    <div>
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-medium text-white">{res.title}</span>
                                        <StatusBadge tone="amber">{res.kind}</StatusBadge>
                                      </div>
                                      <p className="mt-1 text-[11px] text-slate-400">{res.note}</p>
                                    </div>
                                    <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 text-amber-300" />
                                  </a>
                                ))}
                              </div>
                            </div>
                          ) : null}

                          {/* Ready-to-Copy ChatGPT / AI Tutor Prompt */}
                          {activeDayTask.studyPrompt ? (
                            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="flex items-center gap-1.5 font-semibold text-emerald-300">
                                  <Sparkles className="h-4 w-4" />
                                  ChatGPT / AI Study Prompt for Day {activeDayTask.day}
                                </p>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyPrompt(
                                        `day-${activeDayTask.day}`,
                                        activeDayTask.studyPrompt || ''
                                      )
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
                                  >
                                    {copiedPromptId === `day-${activeDayTask.day}` ? (
                                      <>
                                        <Check className="h-3.5 w-3.5" />
                                        Copied Prompt!
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3.5 w-3.5" />
                                        Copy ChatGPT Prompt
                                      </>
                                    )}
                                  </button>
                                  <a
                                    href="https://chatgpt.com/"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 rounded-lg border border-borderSubtle bg-surfaceElevated px-2.5 py-1 text-[11px] text-slate-200 hover:text-white"
                                  >
                                    Open ChatGPT
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                </div>
                              </div>
                              <pre className="mt-2.5 whitespace-pre-wrap rounded-xl border border-borderSubtle bg-canvas p-3 font-sans text-[11px] leading-relaxed text-slate-200">
                                {activeDayTask.studyPrompt}
                              </pre>
                            </div>
                          ) : null}

                          {activeDayTask.detailedExplanation ? (
                            <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-4">
                              <p className="font-semibold text-indigo-300">
                                Detailed Topic Explanation — {activeDayTask.subTopic || activeDayTask.topic}
                              </p>
                              <div className="mt-2 space-y-2.5 leading-relaxed text-slate-200 whitespace-pre-line">
                                {activeDayTask.detailedExplanation}
                              </div>
                            </div>
                          ) : null}

                          {activeDayParentLesson ? (
                            <div className="space-y-3 rounded-xl border border-borderSubtle bg-surface p-4">
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-borderSubtle pb-2.5">
                                <div>
                                  <p className="font-semibold text-white">
                                    {activeDayParentLesson.topic} — Complete Concept Walkthrough & Java Reference
                                  </p>
                                  <p className="text-[11px] text-slate-400">
                                    Full module span: {activeDayParentLesson.dayRange}
                                  </p>
                                </div>
                                <div className="flex gap-2 font-mono text-[11px]">
                                  <span className="rounded bg-canvas px-2 py-0.5 text-emerald-300">
                                    Time: {activeDayParentLesson.timeComplexity}
                                  </span>
                                  <span className="rounded bg-canvas px-2 py-0.5 text-cyan-300">
                                    Space: {activeDayParentLesson.spaceComplexity}
                                  </span>
                                </div>
                              </div>

                              <div className="grid gap-3 md:grid-cols-2">
                                <div className="rounded-xl border border-borderSubtle bg-canvas p-3">
                                  <p className="font-semibold text-emerald-300">Real-World Analogy</p>
                                  <p className="mt-1 leading-relaxed text-slate-300">
                                    {activeDayParentLesson.realWorldExample}
                                  </p>
                                </div>
                                <div className="rounded-xl border border-borderSubtle bg-canvas p-3">
                                  <p className="font-semibold text-cyan-300">Technical Walkthrough</p>
                                  <p className="mt-1 leading-relaxed text-slate-300">
                                    {activeDayParentLesson.technicalExample}
                                  </p>
                                </div>
                              </div>

                              <div>
                                <p className="font-semibold text-indigo-300">Java Implementation Template</p>
                                <pre className="mt-1.5 overflow-x-auto rounded-xl border border-borderSubtle bg-canvas p-3 font-mono text-[11px] text-slate-100">
                                  {activeDayParentLesson.javaImplementation}
                                </pre>
                              </div>

                              <div className="grid gap-3 md:grid-cols-2">
                                <div className="rounded-xl border border-borderSubtle bg-canvas p-3">
                                  <p className="font-semibold text-slate-200">Line-by-Line Breakdown</p>
                                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-400">
                                    {activeDayParentLesson.lineByLineExplanation.map((line) => (
                                      <li key={line}>{line}</li>
                                    ))}
                                  </ul>
                                </div>
                                <div className="rounded-xl border border-borderSubtle bg-canvas p-3">
                                  <p className="font-semibold text-slate-200">Step-by-Step Dry Run</p>
                                  <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-slate-400">
                                    {activeDayParentLesson.dryRun.map((step) => (
                                      <li key={step}>{step}</li>
                                    ))}
                                  </ol>
                                </div>
                              </div>

                              <div className="grid gap-3 md:grid-cols-2">
                                <div className="rounded-xl border border-borderSubtle bg-canvas p-3">
                                  <p className="font-semibold text-rose-300">Common Mistakes to Avoid</p>
                                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-400">
                                    {activeDayParentLesson.commonMistakes.map((m) => (
                                      <li key={m}>{m}</li>
                                    ))}
                                  </ul>
                                </div>
                                <div className="rounded-xl border border-borderSubtle bg-canvas p-3">
                                  <p className="font-semibold text-amber-300">Interview Follow-Up Questions</p>
                                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-400">
                                    {activeDayParentLesson.interviewQuestions.map((q) => (
                                      <li key={q}>{q}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>

                              <div className="flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedLessonId(activeDayParentLesson.id);
                                    setViewMode('curriculum');
                                  }}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-surfaceElevated px-3 py-1.5 font-medium text-indigo-200 hover:bg-accent hover:text-white"
                                >
                                  <HelpCircle className="h-3.5 w-3.5" />
                                  Open Daily Quiz for {activeDayParentLesson.topic}
                                </button>
                              </div>
                            </div>
                          ) : null}

                          <div className="flex items-center justify-between pt-1">
                            <button
                              type="button"
                              disabled={activeDayTask.day <= 1}
                              onClick={() => jumpToDay(activeDayTask.day - 1)}
                              className="rounded-lg border border-borderSubtle bg-surfaceElevated px-3 py-1.5 text-slate-300 hover:text-white disabled:opacity-40"
                            >
                              Previous Day
                            </button>
                            <button
                              type="button"
                              disabled={activeDayTask.day >= roadmap.durationDays}
                              onClick={() => jumpToDay(activeDayTask.day + 1)}
                              className="rounded-lg border border-borderSubtle bg-surfaceElevated px-3 py-1.5 text-slate-300 hover:text-white disabled:opacity-40"
                            >
                              Next Day
                            </button>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>
                )
              ) : (
                /* TOPIC CURRICULUM VIEW (12-PART LESSONS) */
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="space-y-2 lg:col-span-4">
                    {roadmap.lessons.map((lesson) => {
                      const done = completedLessonsSet.has(lesson.id);
                      const isSelected = activeLesson?.id === lesson.id;
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => setSelectedLessonId(lesson.id)}
                          className={`flex w-full items-start justify-between gap-2 rounded-xl border p-3.5 text-left text-xs transition ${
                            isSelected
                              ? 'border-accent bg-accent/10'
                              : 'border-borderSubtle bg-canvas hover:border-slate-600'
                          }`}
                        >
                          <div className="min-w-0">
                            <span className="text-[10px] font-semibold uppercase tracking-wide text-cyan-300">
                              {lesson.dayRange}
                            </span>
                            <p className="mt-0.5 truncate font-semibold text-white">{lesson.topic}</p>
                            {lesson.adaptiveNote ? (
                              <span className="mt-1 inline-block rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-300">
                                Prerequisite Boost
                              </span>
                            ) : null}
                          </div>
                          {done ? (
                            <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-400" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>

                  {activeLesson ? (
                    <div className="space-y-4 rounded-2xl border border-borderSubtle bg-canvas p-5 text-xs lg:col-span-8">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-borderSubtle pb-3">
                        <div>
                          <span className="text-[11px] font-semibold text-cyan-300">
                            {activeLesson.dayRange}
                          </span>
                          <h3 className="text-base font-bold text-white">{activeLesson.topic}</h3>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {dailyMap.length > 0 ? (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedTopicFilter(activeLesson.id);
                                const firstDay = dailyMap.find((d) => d.lessonId === activeLesson.id)?.day;
                                if (firstDay) {
                                  jumpToDay(firstDay);
                                }
                                setViewMode('daily');
                              }}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-borderSubtle bg-surfaceElevated px-3 py-1.5 text-xs font-medium text-cyan-300 hover:border-cyan-500/40"
                            >
                              <CalendarDays className="h-3.5 w-3.5" />
                              View Daily Map
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => toggleLessonComplete(activeLesson.id)}
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold ${
                              completedLessonsSet.has(activeLesson.id)
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-accent text-white hover:bg-accent-hover'
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {completedLessonsSet.has(activeLesson.id)
                              ? 'Completed'
                              : 'Mark Complete'}
                          </button>
                        </div>
                      </div>

                      {activeLesson.adaptiveNote ? (
                        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-amber-200">
                          {activeLesson.adaptiveNote}
                        </div>
                      ) : null}

                      <div className="grid gap-3 md:grid-cols-2">
                        <div className="rounded-xl border border-borderSubtle bg-surface p-3.5">
                          <p className="font-semibold text-cyan-300">1. Topic Introduction</p>
                          <p className="mt-1 leading-relaxed text-slate-300">
                            {activeLesson.introduction}
                          </p>
                        </div>
                        <div className="rounded-xl border border-borderSubtle bg-surface p-3.5">
                          <p className="font-semibold text-cyan-300">2. Beginner Explanation</p>
                          <p className="mt-1 leading-relaxed text-slate-300">
                            {activeLesson.beginnerExplanation}
                          </p>
                        </div>
                        <div className="rounded-xl border border-borderSubtle bg-surface p-3.5">
                          <p className="font-semibold text-emerald-300">3. Real-World Example</p>
                          <p className="mt-1 leading-relaxed text-slate-300">
                            {activeLesson.realWorldExample}
                          </p>
                        </div>
                        <div className="rounded-xl border border-borderSubtle bg-surface p-3.5">
                          <p className="font-semibold text-emerald-300">4. Technical Example</p>
                          <p className="mt-1 leading-relaxed text-slate-300">
                            {activeLesson.technicalExample}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-xl border border-borderSubtle bg-surface p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-semibold text-indigo-300">5. Java Implementation</p>
                          <div className="flex gap-2 font-mono text-[11px]">
                            <span className="rounded bg-canvas px-2 py-0.5 text-emerald-300">
                              Time: {activeLesson.timeComplexity}
                            </span>
                            <span className="rounded bg-canvas px-2 py-0.5 text-cyan-300">
                              Space: {activeLesson.spaceComplexity}
                            </span>
                          </div>
                        </div>
                        <pre className="mt-2 overflow-x-auto rounded-lg border border-borderSubtle bg-canvas p-3 font-mono text-[11px] text-slate-100">
                          {activeLesson.javaImplementation}
                        </pre>
                      </div>

                      <div className="grid gap-3 md:grid-cols-2">
                        <div className="rounded-xl border border-borderSubtle bg-surface p-3.5">
                          <p className="font-semibold text-slate-200">6. Line-by-Line Breakdown</p>
                          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-400">
                            {activeLesson.lineByLineExplanation.map((line) => (
                              <li key={line}>{line}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="rounded-xl border border-borderSubtle bg-surface p-3.5">
                          <p className="font-semibold text-slate-200">7. Step-by-Step Dry Run</p>
                          <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-slate-400">
                            {activeLesson.dryRun.map((step) => (
                              <li key={step}>{step}</li>
                            ))}
                          </ol>
                        </div>
                      </div>

                      <div className="grid gap-3 md:grid-cols-2">
                        <div className="rounded-xl border border-borderSubtle bg-surface p-3.5">
                          <p className="font-semibold text-rose-300">8. Common Mistakes</p>
                          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-400">
                            {activeLesson.commonMistakes.map((m) => (
                              <li key={m}>{m}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="rounded-xl border border-borderSubtle bg-surface p-3.5">
                          <p className="font-semibold text-amber-300">9. Interview Questions</p>
                          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-400">
                            {activeLesson.interviewQuestions.map((q) => (
                              <li key={q}>{q}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {Array.isArray(activeLesson.resources) && activeLesson.resources.length > 0 ? (
                        <div className="rounded-xl border border-borderSubtle bg-surface p-3.5">
                          <p className="font-semibold text-amber-300">
                            10. Recommended Module Study Resources
                          </p>
                          <div className="mt-2.5 space-y-2">
                            {activeLesson.resources.map((res) => (
                              <a
                                key={res.url}
                                href={res.url}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-start justify-between gap-3 rounded-xl border border-borderSubtle bg-canvas p-3 transition hover:border-amber-500/40"
                              >
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-medium text-white">{res.title}</span>
                                    <StatusBadge tone="amber">{res.kind}</StatusBadge>
                                  </div>
                                  <p className="mt-1 text-[11px] text-slate-400">{res.note}</p>
                                </div>
                                <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 text-amber-300" />
                              </a>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {activeLesson.studyPrompt ? (
                        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="flex items-center gap-1.5 font-semibold text-emerald-300">
                              <Sparkles className="h-4 w-4" />
                              11. ChatGPT Tutor Prompt for {activeLesson.topic}
                            </p>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyPrompt(
                                    `lesson-${activeLesson.id}`,
                                    activeLesson.studyPrompt || ''
                                  )
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
                              >
                                {copiedPromptId === `lesson-${activeLesson.id}` ? (
                                  <>
                                    <Check className="h-3.5 w-3.5" />
                                    Copied Prompt!
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3.5 w-3.5" />
                                    Copy ChatGPT Prompt
                                  </>
                                )}
                              </button>
                              <a
                                href="https://chatgpt.com/"
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg border border-borderSubtle bg-surfaceElevated px-2.5 py-1 text-[11px] text-slate-200 hover:text-white"
                              >
                                Open ChatGPT
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          </div>
                          <pre className="mt-2 whitespace-pre-wrap rounded-xl border border-borderSubtle bg-canvas p-3 font-sans text-[11px] leading-relaxed text-slate-200">
                            {activeLesson.studyPrompt}
                          </pre>
                        </div>
                      ) : null}

                      <div className="rounded-xl border border-borderSubtle bg-surface p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-cyan-300">
                              12. All Problems to Do in This Module ({activeLesson.practiceProblems.length})
                            </p>
                            <StatusBadge tone="emerald">
                              {activeLesson.practiceProblems.filter((p) => p.alreadySolved).length} /{' '}
                              {activeLesson.practiceProblems.length} Solved
                            </StatusBadge>
                          </div>
                          <span className="text-[10px] text-slate-400">
                            Ordered progressively Easy → Medium → Hard
                          </span>
                        </div>
                        <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                          {activeLesson.practiceProblems.map((prob, pIdx) => (
                            <a
                              key={prob.titleSlug}
                              href={prob.url}
                              target="_blank"
                              rel="noreferrer"
                              className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 transition ${
                                prob.alreadySolved
                                  ? 'border-emerald-500/45 bg-emerald-500/10 text-emerald-100 hover:border-emerald-400'
                                  : 'border-borderSubtle bg-canvas text-slate-200 hover:border-cyan-500/40 hover:text-cyan-300'
                              }`}
                            >
                              <span className="min-w-0 truncate">
                                <span className="mr-1.5 font-mono text-[10px] text-slate-500">
                                  {pIdx + 1}.
                                </span>
                                {prob.title}
                              </span>
                              <span className="flex shrink-0 items-center gap-1.5">
                                {prob.alreadySolved ? (
                                  <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                                    <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                                    Solved
                                  </span>
                                ) : null}
                                <span
                                  className={`text-[10px] font-semibold ${
                                    prob.difficulty === 'Easy'
                                      ? 'text-emerald-300'
                                      : prob.difficulty === 'Medium'
                                        ? 'text-amber-300'
                                        : 'text-rose-300'
                                  }`}
                                >
                                  {prob.difficulty}
                                </span>
                                <ExternalLink className="h-3 w-3" />
                              </span>
                            </a>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-4">
                        <div className="flex items-center justify-between">
                          <p className="flex items-center gap-1.5 font-semibold text-indigo-300">
                            <HelpCircle className="h-4 w-4" />
                            13. Daily Knowledge Check
                          </p>
                          {progress.quizScores[activeLesson.id] !== undefined ? (
                            <StatusBadge tone="emerald">
                              Score: {progress.quizScores[activeLesson.id]}%
                            </StatusBadge>
                          ) : null}
                        </div>
                        {activeLesson.quiz.map((q) => {
                          const chosen = quizAnswers[q.id];
                          return (
                            <div key={q.id} className="mt-3 space-y-2">
                              <p className="font-medium text-white">{q.question}</p>
                              <div className="space-y-1.5">
                                {q.options.map((opt, idx) => {
                                  const isPicked = chosen === idx;
                                  const isCorrect = idx === q.correctIndex;
                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => submitQuizAnswer(activeLesson, q.id, idx)}
                                      className={`block w-full rounded-lg border px-3 py-2 text-left transition ${
                                        chosen !== undefined && isCorrect
                                          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                                          : isPicked && !isCorrect
                                            ? 'border-rose-500/50 bg-rose-500/15 text-rose-200'
                                            : 'border-borderSubtle bg-canvas text-slate-300 hover:border-slate-500'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                              {chosen !== undefined ? (
                                <p className="text-[11px] text-cyan-200">{q.explanation}</p>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
