import type {
  DSAIntelligenceReport,
  LeetCodeProfileData,
  ProblemAttemptTelemetry,
  RevisionIntervalDays,
  RevisionItem,
  RevisionPlanResponse,
} from '../types/index.js';

const INTERVAL_LADDER: RevisionIntervalDays[] = [1, 3, 7, 14, 30];

function addDaysIso(baseIso: string, days: number): string {
  const baseMs = new Date(baseIso).getTime();
  const safeMs = Number.isFinite(baseMs) ? baseMs : Date.now();
  return new Date(safeMs + days * 86_400_000).toISOString();
}

export function nextIntervalOnResult(
  current: RevisionIntervalDays,
  solvedIndependently: boolean
): RevisionIntervalDays {
  if (!solvedIndependently) return 1;
  const idx = INTERVAL_LADDER.indexOf(current);
  if (idx < 0 || idx >= INTERVAL_LADDER.length - 1) return 30;
  return INTERVAL_LADDER[idx + 1];
}

export function applyRevisionOutcome(
  item: RevisionItem,
  solvedIndependently: boolean,
  nowIso = new Date().toISOString()
): RevisionItem {
  const nextInterval = nextIntervalOnResult(item.intervalDays, solvedIndependently);
  return {
    ...item,
    intervalDays: nextInterval,
    repetitionCount: solvedIndependently ? item.repetitionCount + 1 : 0,
    lastReviewedAt: nowIso,
    nextDueAt: addDaysIso(nowIso, nextInterval),
    solvedIndependentlyHistory: [...item.solvedIndependentlyHistory, solvedIndependently].slice(-10),
  };
}

export function buildRevisionPlan(params: {
  existingItems: RevisionItem[];
  attempts: ProblemAttemptTelemetry[];
  leetcode: LeetCodeProfileData | null;
  dsaReport?: DSAIntelligenceReport | null;
  nowIso?: string;
}): RevisionPlanResponse {
  const nowIso = params.nowIso ?? new Date().toISOString();
  const nowMs = new Date(nowIso).getTime();
  const bySlug = new Map<string, RevisionItem>();

  for (const existing of params.existingItems) {
    bySlug.set(existing.titleSlug, existing);
  }

  // 1. Seed from real attempt telemetry (failed submissions & hint-dependent solves)
  for (const att of params.attempts) {
    if (bySlug.has(att.titleSlug)) continue;
    if (att.failedAttempts > 0 || att.maxHintLevelUsed >= 3 || att.solved) {
      const reason: RevisionItem['reason'] =
        att.failedAttempts > 0
          ? 'wrong_submission'
          : att.maxHintLevelUsed >= 3
          ? 'used_hints'
          : 'mastered_maintenance';
      const intervalDays: RevisionIntervalDays =
        reason === 'wrong_submission' || reason === 'used_hints' ? 1 : 7;
      const baseTime = att.lastAttemptAt || nowIso;

      bySlug.set(att.titleSlug, {
        id: `rev-${att.titleSlug}`,
        title: att.title,
        titleSlug: att.titleSlug,
        difficulty: att.difficulty,
        topic: att.topicTags[0] || 'DSA',
        reason,
        reasonLabel:
          reason === 'wrong_submission'
            ? `Had ${att.failedAttempts} failed attempt(s)`
            : reason === 'used_hints'
            ? `Used Hint Level ${att.maxHintLevelUsed}`
            : 'Maintenance retention check',
        intervalDays,
        repetitionCount: reason === 'mastered_maintenance' ? 1 : 0,
        lastReviewedAt: baseTime,
        nextDueAt: addDaysIso(baseTime, intervalDays),
        solvedIndependentlyHistory: att.solved ? [att.solvedIndependently] : [],
        url: `https://leetcode.com/problems/${att.titleSlug}/`,
      });
    }
  }

  // 2. Seed from recent LeetCode accepted submissions (forgotten pattern check if > 14d old, else 3d/7d)
  for (const sub of (params.leetcode?.recentSubmissions ?? []).slice(0, 12)) {
    if (bySlug.has(sub.titleSlug)) continue;
    const subIso =
      sub.timestamp > 0 ? new Date(sub.timestamp * 1000).toISOString() : nowIso;
    const ageDays = Math.floor((nowMs - new Date(subIso).getTime()) / 86_400_000);
    const isForgotten = ageDays >= 14;
    const intervalDays: RevisionIntervalDays = isForgotten ? 1 : 3;

    bySlug.set(sub.titleSlug, {
      id: `rev-${sub.titleSlug}`,
      title: sub.title,
      titleSlug: sub.titleSlug,
      difficulty: 'Medium',
      topic: 'Recent Practice',
      reason: isForgotten ? 'forgotten_pattern' : 'mastered_maintenance',
      reasonLabel: isForgotten
        ? `Solved ${ageDays}d ago — verify retention`
        : 'Scheduled spaced repetition',
      intervalDays,
      repetitionCount: 0,
      lastReviewedAt: subIso,
      nextDueAt: isForgotten ? nowIso : addDaysIso(subIso, intervalDays),
      solvedIndependentlyHistory: [],
      url: sub.url,
    });
  }

  // 3. Seed weak-topic drills from DSA intelligence report
  for (const sug of params.dsaReport?.nextRecommendedProblems ?? []) {
    if (bySlug.has(sug.titleSlug)) continue;
    bySlug.set(sug.titleSlug, {
      id: `rev-${sug.titleSlug}`,
      title: sug.title,
      titleSlug: sug.titleSlug,
      difficulty: sug.difficulty,
      topic: sug.topic,
      reason: 'weak_topic',
      reasonLabel: `Weak topic drill (${sug.topic})`,
      intervalDays: 1,
      repetitionCount: 0,
      lastReviewedAt: nowIso,
      nextDueAt: nowIso,
      solvedIndependentlyHistory: [],
      url: sug.url,
    });
  }

  const items = Array.from(bySlug.values()).sort(
    (a, b) => new Date(a.nextDueAt).getTime() - new Date(b.nextDueAt).getTime()
  );

  const dueTodayCount = items.filter((i) => new Date(i.nextDueAt).getTime() <= nowMs).length;
  const masteredCount = items.filter((i) => i.intervalDays >= 14 && i.repetitionCount >= 2).length;
  const upcomingCount = Math.max(0, items.length - dueTodayCount);

  return {
    generatedAt: nowIso,
    dueTodayCount,
    upcomingCount,
    masteredCount,
    items,
  };
}
