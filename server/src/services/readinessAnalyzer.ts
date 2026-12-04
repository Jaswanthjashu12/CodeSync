import type {
  DSAIntelligenceReport,
  LeetCodeProfileData,
  MockInterviewReport,
  PlacementReadinessReport,
  ProblemAttemptTelemetry,
  ReadinessFactorDetail,
  RevisionPlanResponse,
} from '../types/index.js';
import { analyzeDSAIntelligence } from './dsaIntelligence.js';

export function computePlacementReadiness(params: {
  leetcode: LeetCodeProfileData | null;
  attempts: ProblemAttemptTelemetry[];
  dsaReport?: DSAIntelligenceReport | null;
  mockInterviews: MockInterviewReport[];
  revisionPlan?: RevisionPlanResponse | null;
  syncedCount: number;
}): PlacementReadinessReport {
  const lc = params.leetcode;
  const dsa =
    params.dsaReport ??
    analyzeDSAIntelligence({
      leetcode: lc,
      attempts: params.attempts,
      syncedCount: params.syncedCount,
    });

  // 1. DSA Knowledge & Mastery (20 pts)
  const dsaKnowledge = Math.round((dsa.overallMasteryScore / 100) * 20);

  // 2. Problem-Solving Accuracy (15 pts)
  let accuracyPct = 0;
  if (params.attempts.length > 0) {
    const totalAtt = params.attempts.reduce((s, a) => s + Math.max(1, Number(a.totalAttempts) || 1), 0);
    const failed = params.attempts.reduce((s, a) => s + Math.max(0, Number(a.failedAttempts) || 0), 0);
    accuracyPct = Math.max(0, Math.min(100, Math.round(((totalAtt - failed) / totalAtt) * 100)));
  } else if (lc && lc.totalSolved > 0) {
    // Scale baseline confidence proportionally for limited histories instead of flat 75%
    accuracyPct = Math.min(70, Math.round(35 + Math.min(lc.totalSolved, 35)));
  }
  const accuracyScore = Math.min(15, Math.max(0, Math.round((accuracyPct / 100) * 15)));

  // 3. Topic Coverage (15 pts)
  const coveredTopics = dsa.topicMastery.filter((t) => t.solvedCount >= 3).length;
  const totalTopics = Math.max(dsa.topicMastery.length, 1);
  const coverageScore = Math.min(15, Math.max(0, Math.round((coveredTopics / totalTopics) * 15)));

  // 4. Difficulty Distribution (15 pts)
  const med = Math.max(0, Number(lc?.mediumSolved) || 0);
  const hard = Math.max(0, Number(lc?.hardSolved) || 0);
  const diffScore = Math.min(15, Math.max(0, Math.round((med / 70) * 10 + (hard / 20) * 5)));

  // 5. Coding Consistency (10 pts)
  const streak = Math.max(0, Number(lc?.streak) || 0);
  const activeDays = Math.max(0, Number(lc?.totalActiveDays) || 0);
  const consistencyScore = Math.min(
    10,
    Math.max(0, Math.round((streak / 14) * 6 + (activeDays / 45) * 4))
  );

  // 6. Independent Problem Solving (10 pts)
  const independenceScore = Math.round((dsa.independenceScore / 100) * 10);

  // 7. Mock Interview Performance (10 pts)
  const mockAvg =
    params.mockInterviews.length > 0
      ? Math.round(
          params.mockInterviews.reduce((s, m) => s + m.overallScore, 0) /
            params.mockInterviews.length
        )
      : null;
  const mockScore = mockAvg !== null ? Math.round((mockAvg / 100) * 10) : 0;

  // 8. Revision Performance (5 pts)
  const revItems = params.revisionPlan?.items ?? [];
  const revHistory = revItems.flatMap((i) => i.solvedIndependentlyHistory);
  const revIndepRate =
    revHistory.length > 0
      ? Math.round((revHistory.filter(Boolean).length / revHistory.length) * 100)
      : null;
  const revisionScore = revIndepRate !== null ? Math.round((revIndepRate / 100) * 5) : 0;

  const factors: ReadinessFactorDetail[] = [
    {
      id: 'dsa_knowledge',
      label: 'DSA Knowledge & Mastery',
      score: dsaKnowledge,
      maxScore: 20,
      formulaExplanation: 'overallMasteryScore / 100 * 20',
      currentEvidence: `Mastery ${dsa.overallMasteryScore}/100`,
    },
    {
      id: 'accuracy',
      label: 'Problem-Solving Accuracy',
      score: accuracyScore,
      maxScore: 15,
      formulaExplanation: '(successfulSubmissions / totalSubmissions) * 15',
      currentEvidence:
        params.attempts.length > 0
          ? `${accuracyPct}% across ${params.attempts.length} tracked problems`
          : lc && lc.totalSolved > 0
          ? 'Estimated baseline 75% (submit on LeetCode for live accuracy tracking)'
          : 'No attempt data yet',
    },
    {
      id: 'topic_coverage',
      label: 'Topic Coverage',
      score: coverageScore,
      maxScore: 15,
      formulaExplanation: '(topicsWith3PlusSolved / totalCoreTopics) * 15',
      currentEvidence: `${coveredTopics} / ${totalTopics} core topics covered`,
    },
    {
      id: 'difficulty',
      label: 'Difficulty Distribution',
      score: diffScore,
      maxScore: 15,
      formulaExplanation: 'min(10, Medium/70 * 10) + min(5, Hard/20 * 5)',
      currentEvidence: `${med} Medium, ${hard} Hard solved`,
    },
    {
      id: 'consistency',
      label: 'Coding Consistency',
      score: consistencyScore,
      maxScore: 10,
      formulaExplanation: 'min(6, streak/14 * 6) + min(4, activeDays/45 * 4)',
      currentEvidence: `${streak}d streak • ${activeDays} active days`,
    },
    {
      id: 'independence',
      label: 'Independent Solving',
      score: independenceScore,
      maxScore: 10,
      formulaExplanation: 'independenceScore / 100 * 10 (penalizes Hint Level >= 3)',
      currentEvidence: `${dsa.independenceScore}% independent rate`,
    },
    {
      id: 'mock_interviews',
      label: 'Mock Interview Performance',
      score: mockScore,
      maxScore: 10,
      formulaExplanation: 'averageMockInterviewScore / 100 * 10',
      currentEvidence:
        mockAvg !== null
          ? `${mockAvg}/100 avg across ${params.mockInterviews.length} mock session(s)`
          : 'Complete a Mock Interview to unlock up to 10 points',
    },
    {
      id: 'revision',
      label: 'Revision Performance',
      score: revisionScore,
      maxScore: 5,
      formulaExplanation: 'independentRevisionRate / 100 * 5',
      currentEvidence:
        revIndepRate !== null
          ? `${revIndepRate}% independent revision pass rate`
          : 'Complete a Smart Revision item to unlock up to 5 points',
    },
  ];

  const overallScore = Math.max(
    0,
    Math.min(100, factors.reduce((sum, f) => sum + f.score, 0))
  );

  const band: PlacementReadinessReport['band'] =
    overallScore >= 70
      ? 'Interview Competitive'
      : overallScore >= 40
      ? 'Developing Readiness'
      : 'Early Preparation';

  const topicScores = dsa.topicMastery.map((t) => ({
    topic: t.topic,
    score: t.masteryScore,
    status: t.status,
  }));

  const strengths = dsa.topicMastery
    .filter((t) => t.status === 'strong')
    .slice(0, 4)
    .map((t) => `${t.topic} (${t.masteryScore}/100)`);
  if (streak >= 7) strengths.push(`Consistent ${streak}-day coding habit`);

  const weaknesses = dsa.weaknessReport
    .slice(0, 4)
    .map((w) => `${w.topicOrPattern} (${w.evidence})`);

  const recommendedNextSteps: string[] = [
    ...(dsa.weaknessReport[0]
      ? [`Prioritize ${dsa.weaknessReport[0].topicOrPattern}: ${dsa.weaknessReport[0].remediation}`]
      : []),
    ...(mockAvg === null
      ? ['Run at least 1 timed Mock Interview session to benchmark communication and complexity skills.']
      : []),
    ...(revIndepRate === null
      ? ['Review due problems in Smart Revision to solidify spaced-repetition retention.']
      : []),
  ];

  // Weekly trends from real dailyActivity (last 4 weeks) + mock scores
  const daily = lc?.dailyActivity ?? [];
  const now = Date.now();
  const weeklyTrends: PlacementReadinessReport['weeklyTrends'] = [];
  for (let w = 3; w >= 0; w--) {
    const endMs = now - w * 7 * 86_400_000;
    const startMs = endMs - 7 * 86_400_000;
    const solves = daily
      .filter((d) => {
        const t = new Date(d.date).getTime();
        return t >= startMs && t < endMs;
      })
      .reduce((s, d) => s + d.count, 0);

    const mocksInWeek = params.mockInterviews.filter((m) => {
      const t = new Date(m.sessionDate).getTime();
      return t >= startMs && t < endMs;
    });
    const weekMockAvg =
      mocksInWeek.length > 0
        ? Math.round(mocksInWeek.reduce((s, m) => s + m.overallScore, 0) / mocksInWeek.length)
        : null;

    weeklyTrends.push({
      weekLabel: w === 0 ? 'This Week' : `${w}w ago`,
      leetcodeSolves: solves,
      mockAvg: weekMockAvg,
    });
  }

  return {
    generatedAt: new Date().toISOString(),
    overallScore,
    band,
    factors,
    topicScores,
    strengths: strengths.length > 0 ? strengths : ['Building foundational problem-solving metrics'],
    weaknesses: weaknesses.length > 0 ? weaknesses : ['No major gaps detected yet'],
    recommendedNextSteps,
    weeklyTrends,
    disclaimer:
      'Readiness scores reflect historical practice metrics only and never guarantee placement or salary outcomes.',
  };
}
