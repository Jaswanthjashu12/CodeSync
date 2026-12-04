import type {
  Difficulty,
  DifficultyPerformance,
  DSAIntelligenceReport,
  LeetCodeProfileData,
  PatternMasteryMetric,
  PracticeSuggestion,
  ProblemAttemptTelemetry,
  RecommendationItem,
  TopicMasteryMetric,
  WeaknessReportItem,
} from '../types/index.js';

export interface IntelligenceInput {
  leetcode: LeetCodeProfileData | null;
  attempts: ProblemAttemptTelemetry[];
  syncedCount: number;
}

const TOPIC_CATALOG: Array<{
  topic: string;
  slug: string;
  targetSolved: number;
  prerequisites: string[];
}> = [
  { topic: 'Array', slug: 'array', targetSolved: 25, prerequisites: [] },
  { topic: 'String', slug: 'string', targetSolved: 20, prerequisites: ['Array'] },
  { topic: 'Hash Table', slug: 'hash-table', targetSolved: 18, prerequisites: ['Array'] },
  { topic: 'Two Pointers', slug: 'two-pointers', targetSolved: 12, prerequisites: ['Array', 'Sorting'] },
  { topic: 'Sliding Window', slug: 'sliding-window', targetSolved: 12, prerequisites: ['Array', 'Two Pointers', 'Hash Table'] },
  { topic: 'Binary Search', slug: 'binary-search', targetSolved: 14, prerequisites: ['Array', 'Sorting'] },
  { topic: 'Linked List', slug: 'linked-list', targetSolved: 12, prerequisites: ['Two Pointers'] },
  { topic: 'Stack', slug: 'stack', targetSolved: 12, prerequisites: ['Array'] },
  { topic: 'Queue', slug: 'queue', targetSolved: 10, prerequisites: ['Array'] },
  { topic: 'Binary Tree', slug: 'binary-tree', targetSolved: 15, prerequisites: ['Recursion', 'Queue'] },
  { topic: 'Depth-First Search', slug: 'depth-first-search', targetSolved: 14, prerequisites: ['Recursion', 'Binary Tree'] },
  { topic: 'Breadth-First Search', slug: 'breadth-first-search', targetSolved: 12, prerequisites: ['Queue', 'Binary Tree'] },
  { topic: 'Graph', slug: 'graph', targetSolved: 12, prerequisites: ['Depth-First Search', 'Breadth-First Search'] },
  { topic: 'Dynamic Programming', slug: 'dynamic-programming', targetSolved: 18, prerequisites: ['Recursion', 'Array', 'Hash Table'] },
  { topic: 'Backtracking', slug: 'backtracking', targetSolved: 10, prerequisites: ['Recursion'] },
  { topic: 'Heap (Priority Queue)', slug: 'heap-priority-queue', targetSolved: 10, prerequisites: ['Array', 'Binary Tree'] },
  { topic: 'Greedy', slug: 'greedy', targetSolved: 12, prerequisites: ['Sorting', 'Array'] },
];

const PATTERN_CATALOG: Array<{
  pattern: string;
  tags: string[];
  prerequisites: string[];
}> = [
  { pattern: 'Hash Lookup & Prefix Sums', tags: ['Hash Table', 'Array'], prerequisites: ['Array'] },
  { pattern: 'Two Pointers & Partitioning', tags: ['Two Pointers', 'Sorting'], prerequisites: ['Array'] },
  { pattern: 'Sliding Window Invariants', tags: ['Sliding Window'], prerequisites: ['Two Pointers', 'Hash Table'] },
  { pattern: 'Binary Search on Answer / Index', tags: ['Binary Search'], prerequisites: ['Array'] },
  { pattern: 'Fast/Slow & Dummy Pointer Lists', tags: ['Linked List'], prerequisites: ['Two Pointers'] },
  { pattern: 'Monotonic Stack & Deque', tags: ['Stack', 'Monotonic Stack', 'Queue'], prerequisites: ['Stack'] },
  { pattern: 'Tree DFS / BFS Traversals', tags: ['Binary Tree', 'Tree', 'Depth-First Search', 'Breadth-First Search'], prerequisites: ['Recursion', 'Queue'] },
  { pattern: 'Graph Traversal & Topological Sort', tags: ['Graph', 'Topological Sort', 'Union Find'], prerequisites: ['Depth-First Search', 'Breadth-First Search'] },
  { pattern: '1D/2D Dynamic Programming', tags: ['Dynamic Programming', 'Memoization'], prerequisites: ['Recursion', 'Array'] },
  { pattern: 'Backtracking & Pruning', tags: ['Backtracking'], prerequisites: ['Recursion'] },
  { pattern: 'Top-K / K-Way Heap', tags: ['Heap (Priority Queue)'], prerequisites: ['Binary Tree'] },
];

const PRACTICE_POOL: Array<{
  title: string;
  titleSlug: string;
  difficulty: Difficulty;
  topic: string;
  reason: string;
}> = [
  { title: 'Best Time to Buy and Sell Stock', titleSlug: 'best-time-to-buy-and-sell-stock', difficulty: 'Easy', topic: 'Array', reason: 'Builds single-pass running-minimum state tracking.' },
  { title: 'Valid Anagram', titleSlug: 'valid-anagram', difficulty: 'Easy', topic: 'Hash Table', reason: 'Reinforces frequency-counting hash map fundamentals.' },
  { title: 'Maximum Average Subarray I', titleSlug: 'maximum-average-subarray-i', difficulty: 'Easy', topic: 'Sliding Window', reason: 'Prerequisite fixed-size sliding window warm-up.' },
  { title: 'Longest Substring Without Repeating Characters', titleSlug: 'longest-substring-without-repeating-characters', difficulty: 'Medium', topic: 'Sliding Window', reason: 'Core variable-size sliding window with hash map.' },
  { title: 'Subarray Sum Equals K', titleSlug: 'subarray-sum-equals-k', difficulty: 'Medium', topic: 'Hash Table', reason: 'Connects prefix sums with hash map complement counting.' },
  { title: '3Sum', titleSlug: '3sum', difficulty: 'Medium', topic: 'Two Pointers', reason: 'Practices sorting + duplicate-skipping two pointers.' },
  { title: 'Koko Eating Bananas', titleSlug: 'koko-eating-bananas', difficulty: 'Medium', topic: 'Binary Search', reason: 'Strengthens monotonic binary search on answer space.' },
  { title: 'Reorder List', titleSlug: 'reorder-list', difficulty: 'Medium', topic: 'Linked List', reason: 'Combines fast/slow middle finding, reversal, and merge.' },
  { title: 'Daily Temperatures', titleSlug: 'daily-temperatures', difficulty: 'Medium', topic: 'Stack', reason: 'Teaches monotonic decreasing stack invariants.' },
  { title: 'Binary Tree Right Side View', titleSlug: 'binary-tree-right-side-view', difficulty: 'Medium', topic: 'Binary Tree', reason: 'Reinforces level-order BFS queue processing.' },
  { title: 'Number of Islands', titleSlug: 'number-of-islands', difficulty: 'Medium', topic: 'Depth-First Search', reason: 'Essential grid DFS/BFS visited marking.' },
  { title: 'Course Schedule II', titleSlug: 'course-schedule-ii', difficulty: 'Medium', topic: 'Graph', reason: 'Practices Kahn BFS topological sorting and cycle detection.' },
  { title: 'Coin Change', titleSlug: 'coin-change', difficulty: 'Medium', topic: 'Dynamic Programming', reason: 'Bottom-up unbounded knapsack DP transition.' },
  { title: 'Combination Sum', titleSlug: 'combination-sum', difficulty: 'Medium', topic: 'Backtracking', reason: 'Core backtracking recursion with index pruning.' },
  { title: 'Top K Frequent Elements', titleSlug: 'top-k-frequent-elements', difficulty: 'Medium', topic: 'Heap (Priority Queue)', reason: 'Pairs hash frequency counts with size-k min-heap or bucket sort.' },
  { title: 'Word Ladder', titleSlug: 'word-ladder', difficulty: 'Hard', topic: 'Breadth-First Search', reason: 'Shortest transformation path via BFS state graph.' },
];

export function analyzeDSAIntelligence(input: IntelligenceInput): DSAIntelligenceReport {
  const lc = input.leetcode;
  const attempts = input.attempts ?? [];
  const topicCounts = new Map<string, number>();

  if (lc) {
    for (const t of lc.topics) {
      topicCounts.set(t.tagName.toLowerCase(), t.problemsSolved);
    }
  }

  // Group telemetry attempts by topic & error type
  const topicAttempts = new Map<string, ProblemAttemptTelemetry[]>();
  const errorCounter = new Map<string, number>();

  for (const att of attempts) {
    for (const tag of att.topicTags) {
      const key = tag.toLowerCase();
      const arr = topicAttempts.get(key) ?? [];
      arr.push(att);
      topicAttempts.set(key, arr);
    }
    for (const err of att.errorTypes) {
      if (err !== 'Accepted') {
        errorCounter.set(err, (errorCounter.get(err) ?? 0) + 1);
      }
    }
  }

  // Consistency factor from streak & active days (0 to 1)
  const streak = lc?.streak ?? 0;
  const activeDays = lc?.totalActiveDays ?? 0;
  const consistencyFactor = Math.min(1, (streak / 14) * 0.6 + (activeDays / 45) * 0.4);

  // Depth factor: ratio of Medium + Hard solved (prevents inflating mastery with Easy-only solves)
  const totalSolved = lc?.totalSolved ?? attempts.filter((a) => a.solved).length;
  const mediumPlusHard = (lc?.mediumSolved ?? 0) + (lc?.hardSolved ?? 0) * 1.5;
  const depthFactor = totalSolved > 0 ? Math.min(1, mediumPlusHard / Math.max(totalSolved * 0.55, 1)) : 0;

  // Global hint dependency & independence across tracked telemetry
  const solvedWithTelemetry = attempts.filter((a) => a.solved);
  const hintLevelSum = attempts.reduce((sum, a) => sum + (a.maxHintLevelUsed || 0), 0);
  const avgHintLevel = attempts.length > 0 ? hintLevelSum / attempts.length : 0;
  const hintDependencyIndex = Math.min(100, Math.round((avgHintLevel / 6) * 100));

  const independentSolves = solvedWithTelemetry.filter(
    (a) => a.solvedIndependently && a.maxHintLevelUsed <= 2
  ).length;
  const globalIndependenceScore =
    solvedWithTelemetry.length > 0
      ? Math.round((independentSolves / solvedWithTelemetry.length) * 100)
      : lc && totalSolved > 0
      ? Math.max(50, 85 - Math.round(hintDependencyIndex * 0.4))
      : 0;

  // Multi-factor topic mastery: Volume (35%) + Accuracy (25%) + Independence (25%) + Depth/Consistency (15%)
  const topicMastery: TopicMasteryMetric[] = TOPIC_CATALOG.map((item) => {
    const lcSolved = topicCounts.get(item.topic.toLowerCase()) ?? 0;
    const attList = topicAttempts.get(item.topic.toLowerCase()) ?? [];
    const trackedSolved = attList.filter((a) => a.solved).length;
    const solvedCount = Math.max(lcSolved, trackedSolved);
    const attemptedCount = Math.max(solvedCount, attList.length);

    let accuracyRate = solvedCount > 0 ? 78 : 0;
    if (attList.length > 0) {
      const totalAtt = attList.reduce((s, a) => s + Math.max(1, a.totalAttempts), 0);
      const totalFail = attList.reduce((s, a) => s + a.failedAttempts, 0);
      accuracyRate = Math.max(0, Math.round(((totalAtt - totalFail) / totalAtt) * 100));
    }

    let independenceRate = solvedCount > 0 ? Math.max(40, globalIndependenceScore) : 0;
    const attSolved = attList.filter((a) => a.solved);
    if (attSolved.length > 0) {
      const indep = attSolved.filter((a) => a.solvedIndependently && a.maxHintLevelUsed <= 2).length;
      independenceRate = Math.round((indep / attSolved.length) * 100);
    }

    const volumeScore = Math.min(100, (solvedCount / item.targetSolved) * 100);
    const multiFactor =
      solvedCount === 0 && attList.length === 0
        ? 0
        : Math.round(
            volumeScore * 0.35 +
              accuracyRate * 0.25 +
              independenceRate * 0.25 +
              (depthFactor * 60 + consistencyFactor * 40) * 0.15
          );

    const status: TopicMasteryMetric['status'] =
      solvedCount === 0 && attList.length === 0
        ? 'untested'
        : multiFactor >= 72
        ? 'strong'
        : multiFactor >= 45
        ? 'developing'
        : 'weak';

    return {
      topic: item.topic,
      slug: item.slug,
      solvedCount,
      attemptedCount,
      accuracyRate,
      independenceRate,
      masteryScore: Math.min(100, multiFactor),
      status,
    };
  });

  const topicScoreMap = new Map(topicMastery.map((t) => [t.topic.toLowerCase(), t]));

  const patternMastery: PatternMasteryMetric[] = PATTERN_CATALOG.map((pat) => {
    const matchedTopics = pat.tags
      .map((tag) => topicScoreMap.get(tag.toLowerCase()))
      .filter((m): m is TopicMasteryMetric => Boolean(m));

    const problemsCovered = matchedTopics.reduce((s, m) => s + m.solvedCount, 0);
    const avgScore =
      matchedTopics.length > 0
        ? Math.round(matchedTopics.reduce((s, m) => s + m.masteryScore, 0) / matchedTopics.length)
        : 0;
    const avgIndep =
      matchedTopics.length > 0
        ? Math.round(
            matchedTopics.reduce((s, m) => s + m.independenceRate, 0) / matchedTopics.length
          )
        : 0;

    return {
      pattern: pat.pattern,
      masteryScore: avgScore,
      problemsCovered,
      independentRate: avgIndep,
      status: avgScore >= 70 ? 'mastered' : avgScore >= 40 ? 'practicing' : 'gap',
      prerequisiteTopics: pat.prerequisites,
    };
  });

  // Difficulty performance
  const diffAccuracy = (diff: Difficulty): number | null => {
    const list = attempts.filter((a) => a.difficulty === diff);
    if (list.length === 0) return null;
    const totalA = list.reduce((s, a) => s + Math.max(1, a.totalAttempts), 0);
    const fails = list.reduce((s, a) => s + a.failedAttempts, 0);
    return Math.round(((totalA - fails) / totalA) * 100);
  };

  const easyCount = lc?.easySolved ?? 0;
  const medCount = lc?.mediumSolved ?? 0;
  const hardCount = lc?.hardSolved ?? 0;
  const totalQ = lc?.totalQuestions ?? { all: 0, easy: 0, medium: 0, hard: 0 };

  const difficultyPerformance: DifficultyPerformance[] = [
    {
      difficulty: 'Easy',
      solved: easyCount,
      totalAvailable: totalQ.easy,
      estimatedAccuracy: diffAccuracy('Easy'),
      recommendation:
        totalSolved > 25 && easyCount / Math.max(totalSolved, 1) > 0.6
          ? 'Easy foundation is solid—shift weekly focus toward Medium problems.'
          : 'Use Easy problems for warming up unfamiliar topics.',
    },
    {
      difficulty: 'Medium',
      solved: medCount,
      totalAvailable: totalQ.medium,
      estimatedAccuracy: diffAccuracy('Medium'),
      recommendation:
        medCount < 40
          ? 'Primary interview leverage: aim for 60%+ of weekly solves at Medium difficulty.'
          : 'Strong Medium base—focus on timed solves without hints.',
    },
    {
      difficulty: 'Hard',
      solved: hardCount,
      totalAvailable: totalQ.hard,
      estimatedAccuracy: diffAccuracy('Hard'),
      recommendation:
        medCount >= 35 && hardCount < 8
          ? 'Introduce 1–2 curated Hard problems per week in Graphs and DP.'
          : 'Attempt Hard problems after mastering core Medium patterns.',
    },
  ];

  // Repeated mistake patterns
  const repeatedMistakePatterns = Array.from(errorCounter.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([errorType, occurrences]) => ({
      errorType,
      occurrences,
      insight:
        errorType === 'Time Limit Exceeded'
          ? 'Indicates suboptimal time complexity (e.g., O(n^2) loops instead of Hash Map / Sliding Window / Binary Search).'
          : errorType === 'Wrong Answer'
          ? 'Often caused by boundary/edge-case misses (empty inputs, duplicates, negative numbers, or off-by-one conditions).'
          : errorType === 'Runtime Error'
          ? 'Typically null/empty pointer dereferences, out-of-bounds indexing, or stack overflow in recursion.'
          : 'Review syntax/type assumptions before running.',
    }));

  // Fundamental concept gaps
  const fundamentalGaps: string[] = [];
  for (const pat of patternMastery) {
    if (pat.status === 'gap') {
      const weakPrereqs = pat.prerequisiteTopics.filter(
        (pre) => (topicScoreMap.get(pre.toLowerCase())?.masteryScore ?? 0) < 45
      );
      if (weakPrereqs.length > 0) {
        fundamentalGaps.push(
          `${pat.pattern} is lagging partly because prerequisite(s) need reinforcement: ${weakPrereqs.join(', ')}.`
        );
      }
    }
  }
  if (hintDependencyIndex >= 50) {
    fundamentalGaps.push(
      `High hint reliance detected (Hint Dependency Index ${hintDependencyIndex}/100). Practice solving Mediums up to Hint 2 before coding.`
    );
  }

  // Weakness report
  const weaknessReport: WeaknessReportItem[] = [];
  const weakestTopics = [...topicMastery]
    .filter((t) => t.status === 'weak' || t.status === 'untested')
    .sort((a, b) => a.masteryScore - b.masteryScore)
    .slice(0, 4);

  for (const w of weakestTopics) {
    const meta = TOPIC_CATALOG.find((c) => c.topic === w.topic);
    weaknessReport.push({
      id: `weak-${w.slug}`,
      severity: w.attemptedCount > 0 && w.accuracyRate < 60 ? 'critical' : 'moderate',
      topicOrPattern: w.topic,
      evidence: `${w.solvedCount} solved • Mastery ${w.masteryScore}/100 • Accuracy ${w.accuracyRate}% • Independence ${w.independenceRate}%`,
      rootCause:
        w.solvedCount === 0
          ? 'No solved coverage recorded yet in this foundational interview topic.'
          : w.accuracyRate < 65
          ? 'Multiple failed attempts indicate edge-case or complexity bottlenecks.'
          : 'Low volume and/or high hint dependency keeps retention fragile.',
      remediation: `Solve 3–4 progressive problems in ${w.topic} starting with 1 Easy warm-up then 2 Medium problems without revealing Hint 4+.`,
      recommendedPrerequisites: meta?.prerequisites ?? [],
    });
  }

  // Next problem recommendations based on weakness & difficulty
  const attemptedOrRecent = new Set<string>([
    ...(lc?.recentSubmissions.map((s) => s.titleSlug) ?? []),
    ...attempts.filter((a) => a.solved).map((a) => a.titleSlug),
  ]);
  const weakNames = new Set(weakestTopics.map((w) => w.topic.toLowerCase()));

  const nextRecommendedProblems: PracticeSuggestion[] = PRACTICE_POOL.filter(
    (p) => !attemptedOrRecent.has(p.titleSlug)
  )
    .map((p) => {
      let priority = 0;
      if (weakNames.has(p.topic.toLowerCase())) priority += 4;
      if (totalSolved < 20 && p.difficulty === 'Easy') priority += 2;
      if (totalSolved >= 20 && p.difficulty === 'Medium') priority += 2;
      return { p, priority };
    })
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 5)
    .map(({ p }) => ({
      ...p,
      url: `https://leetcode.com/problems/${p.titleSlug}/`,
    }));

  const overallMasteryScore =
    topicMastery.length > 0
      ? Math.round(
          topicMastery.reduce((s, t) => s + t.masteryScore, 0) / topicMastery.length
        )
      : 0;

  const recommendations: RecommendationItem[] = [
    ...(weakestTopics.length > 0
      ? [
          {
            id: 'intel-weak-topics',
            priority: 'high' as const,
            category: 'topic_gap' as const,
            title: `Target lowest-mastery topics: ${weakestTopics
              .slice(0, 3)
              .map((t) => t.topic)
              .join(', ')}`,
            description: `Multi-factor mastery (volume, accuracy, independence, depth) is lowest in ${weakestTopics
              .slice(0, 3)
              .map((t) => `${t.topic} (${t.masteryScore}/100)`)
              .join(', ')}.`,
            actionLabel: 'Practice Weak Topics',
            actionType: 'practice_topic' as const,
            suggestedTopics: weakestTopics.slice(0, 3).map((t) => t.topic),
          },
        ]
      : []),
    ...(repeatedMistakePatterns[0]
      ? [
          {
            id: 'intel-mistakes',
            priority: 'high' as const,
            category: 'difficulty_progression' as const,
            title: `Address repeated ${repeatedMistakePatterns[0].errorType} errors`,
            description: repeatedMistakePatterns[0].insight,
            actionLabel: 'Open Code Reviewer',
            actionType: 'open_sync' as const,
          },
        ]
      : []),
    ...(hintDependencyIndex >= 45
      ? [
          {
            id: 'intel-hints',
            priority: 'medium' as const,
            category: 'consistency' as const,
            title: 'Reduce dependency on late-stage hints',
            description: `Your Hint Dependency Index is ${hintDependencyIndex}/100. Cap hints at Level 2 (Concept) for 20 minutes before checking algorithmic patterns.`,
            actionLabel: 'Practice Independent Solves',
            actionType: 'practice_topic' as const,
          },
        ]
      : []),
  ];

  return {
    generatedAt: new Date().toISOString(),
    source: 'intelligence_engine',
    overallMasteryScore,
    independenceScore: globalIndependenceScore,
    hintDependencyIndex,
    repeatedMistakePatterns,
    fundamentalGaps,
    topicMastery,
    patternMastery,
    difficultyPerformance,
    weaknessReport,
    nextRecommendedProblems,
    recommendations,
  };
}
