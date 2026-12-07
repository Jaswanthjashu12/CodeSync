import { runCoachAgent } from './coachAgent.js';
import { callGeminiJson, hashPromptKey } from './geminiClient.js';
import type {
  CoachChatHistoryTurn,
  CoachChatResponse,
  Difficulty,
  DSAIntelligenceReport,
  LeetCodeProfileData,
  PracticeSuggestion,
  ProblemAttemptTelemetry,
  ReadinessPillar,
  RecommendationItem,
  RecommendationsResponse,
  RevisionItem,
  SkillRadarPoint,
  WeeklyPlanItem,
} from '../types/index.js';

export interface AdvisorInput {
  leetcode: LeetCodeProfileData | null;
  github: {
    connected: boolean;
    login?: string;
    repoCount?: number;
    recentCommitsCount?: number;
    syncedSolutionsCount?: number;
    syncedSlugs?: string[];
  };
  attempts?: ProblemAttemptTelemetry[];
  revisionItems?: RevisionItem[];
  completedLessonsCount?: number;
  dsaReport?: DSAIntelligenceReport | null;
  activeProblemTitle?: string;
}

const CORE_TOPICS: Array<{ name: string; slug: string }> = [
  { name: 'Array', slug: 'array' },
  { name: 'String', slug: 'string' },
  { name: 'Hash Table', slug: 'hash-table' },
  { name: 'Two Pointers', slug: 'two-pointers' },
  { name: 'Binary Search', slug: 'binary-search' },
  { name: 'Sliding Window', slug: 'sliding-window' },
  { name: 'Linked List', slug: 'linked-list' },
  { name: 'Stack', slug: 'stack' },
  { name: 'Queue', slug: 'queue' },
  { name: 'Tree', slug: 'tree' },
  { name: 'Binary Tree', slug: 'binary-tree' },
  { name: 'Depth-First Search', slug: 'depth-first-search' },
  { name: 'Breadth-First Search', slug: 'breadth-first-search' },
  { name: 'Dynamic Programming', slug: 'dynamic-programming' },
  { name: 'Backtracking', slug: 'backtracking' },
  { name: 'Graph', slug: 'graph' },
  { name: 'Heap (Priority Queue)', slug: 'heap-priority-queue' },
  { name: 'Greedy', slug: 'greedy' },
];

const RADAR_PILLARS: Array<{ label: string; tags: string[]; targetCount: number }> = [
  {
    label: 'Arrays & Strings',
    tags: ['array', 'string', 'hash table', 'two pointers', 'sliding window'],
    targetCount: 35,
  },
  {
    label: 'Search & Linear',
    tags: ['binary search', 'linked list', 'stack', 'queue', 'monotonic stack'],
    targetCount: 20,
  },
  {
    label: 'Trees & Tries',
    tags: ['tree', 'binary tree', 'binary search tree', 'trie'],
    targetCount: 18,
  },
  {
    label: 'Graphs & BFS/DFS',
    tags: ['graph', 'depth-first search', 'breadth-first search', 'union find', 'topological sort'],
    targetCount: 18,
  },
  {
    label: 'DP & Greedy',
    tags: ['dynamic programming', 'memoization', 'greedy'],
    targetCount: 20,
  },
  {
    label: 'Backtrack & Heap',
    tags: ['backtracking', 'recursion', 'heap (priority queue)'],
    targetCount: 15,
  },
];

const CURATED_PRACTICE_BANK: Array<{
  title: string;
  titleSlug: string;
  difficulty: Difficulty;
  topic: string;
  reason: string;
}> = [
  {
    title: 'Two Sum',
    titleSlug: 'two-sum',
    difficulty: 'Easy',
    topic: 'Array',
    reason: 'Essential hash-map lookup pattern for O(n) pair matching.',
  },
  {
    title: 'Longest Substring Without Repeating Characters',
    titleSlug: 'longest-substring-without-repeating-characters',
    difficulty: 'Medium',
    topic: 'Sliding Window',
    reason: 'Foundational variable-size sliding window with frequency map.',
  },
  {
    title: 'Container With Most Water',
    titleSlug: 'container-with-most-water',
    difficulty: 'Medium',
    topic: 'Two Pointers',
    reason: 'Teaches greedy inward pointer shrinking proofs.',
  },
  {
    title: 'Search in Rotated Sorted Array',
    titleSlug: 'search-in-rotated-sorted-array',
    difficulty: 'Medium',
    topic: 'Binary Search',
    reason: 'Classic invariant-based binary search on partitioned arrays.',
  },
  {
    title: 'Koko Eating Bananas',
    titleSlug: 'koko-eating-bananas',
    difficulty: 'Medium',
    topic: 'Binary Search',
    reason: 'Introduces binary search on the answer space.',
  },
  {
    title: 'LRU Cache',
    titleSlug: 'lru-cache',
    difficulty: 'Medium',
    topic: 'Linked List',
    reason: 'Combines doubly linked list and hash map for O(1) operations.',
  },
  {
    title: 'Daily Temperatures',
    titleSlug: 'daily-temperatures',
    difficulty: 'Medium',
    topic: 'Stack',
    reason: 'Core monotonic decreasing stack pattern.',
  },
  {
    title: 'Binary Tree Level Order Traversal',
    titleSlug: 'binary-tree-level-order-traversal',
    difficulty: 'Medium',
    topic: 'Queue',
    reason: 'BFS queue traversal foundation for tree problems.',
  },
  {
    title: 'Lowest Common Ancestor of a Binary Tree',
    titleSlug: 'lowest-common-ancestor-of-a-binary-tree',
    difficulty: 'Medium',
    topic: 'Binary Tree',
    reason: 'Post-order recursion pattern across tree subproblems.',
  },
  {
    title: 'Number of Islands',
    titleSlug: 'number-of-islands',
    difficulty: 'Medium',
    topic: 'Depth-First Search',
    reason: 'Grid DFS/BFS connected components baseline.',
  },
  {
    title: 'Course Schedule',
    titleSlug: 'course-schedule',
    difficulty: 'Medium',
    topic: 'Graph',
    reason: 'Cycle detection and topological sort (Kahn BFS / 3-color DFS).',
  },
  {
    title: 'Coin Change',
    titleSlug: 'coin-change',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    reason: 'Unbounded knapsack bottom-up DP state transition.',
  },
  {
    title: 'House Robber',
    titleSlug: 'house-robber',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    reason: '1D DP recurrence with O(1) space optimization.',
  },
  {
    title: 'Subsets',
    titleSlug: 'subsets',
    difficulty: 'Medium',
    topic: 'Backtracking',
    reason: 'Decision-tree backtracking template for combinations.',
  },
  {
    title: 'Kth Largest Element in an Array',
    titleSlug: 'kth-largest-element-in-an-array',
    difficulty: 'Medium',
    topic: 'Heap (Priority Queue)',
    reason: 'Fixed-size min-heap top-k selection pattern.',
  },
  {
    title: 'Jump Game',
    titleSlug: 'jump-game',
    difficulty: 'Medium',
    topic: 'Greedy',
    reason: 'Reachability invariant greedy tracking.',
  },
  {
    title: 'Word Ladder',
    titleSlug: 'word-ladder',
    difficulty: 'Hard',
    topic: 'Breadth-First Search',
    reason: 'Shortest path in an implicit state graph.',
  },
  {
    title: 'Median of Two Sorted Arrays',
    titleSlug: 'median-of-two-sorted-arrays',
    difficulty: 'Hard',
    topic: 'Binary Search',
    reason: 'Partition binary search testing strict boundary precision.',
  },
];

function computeSkillRadar(lc: LeetCodeProfileData): SkillRadarPoint[] {
  const tagMap = new Map((lc.topics ?? []).map((t) => [t.tagName.toLowerCase(), t.problemsSolved]));
  return RADAR_PILLARS.map((pillar) => {
    const solvedCount = pillar.tags.reduce((acc, tag) => acc + (tagMap.get(tag) ?? 0), 0);
    const score = Math.min(100, Math.round((solvedCount / pillar.targetCount) * 100));
    return {
      pillar: pillar.label,
      solvedCount,
      score,
    };
  });
}

function buildWeeklyPlan(params: {
  lc: LeetCodeProfileData;
  weakTopics: Array<{ tagName: string; tagSlug: string; problemsSolved: number }>;
  syncedCount: number;
  githubConnected: boolean;
}): WeeklyPlanItem[] {
  const { lc, weakTopics, syncedCount, githubConnected } = params;
  const total = lc.totalSolved;
  const easyHeavy = total > 0 && lc.easySolved / total > 0.55;
  const targetMix =
    total < 15
      ? '4 Easy + 1 Medium'
      : easyHeavy
      ? '1 Easy + 3 Medium'
      : '2 Medium + 1 Hard';

  const firstPair = weakTopics.slice(0, 2);
  const secondPair = weakTopics.slice(2, 4);

  return [
    {
      dayRange: 'Days 1–2',
      focus: firstPair.length > 0 ? `Close top gap: ${firstPair.map((t) => t.tagName).join(' & ')}` : 'Core Pattern Drills',
      difficultyMix: targetMix,
      topics: firstPair.map((t) => ({ name: t.tagName, slug: t.tagSlug })),
      goal: 'Solve 2–3 problems using a 25-minute timer before reviewing editorials.',
    },
    {
      dayRange: 'Days 3–4',
      focus: secondPair.length > 0 ? `Build breadth: ${secondPair.map((t) => t.tagName).join(' & ')}` : 'Medium Depth Practice',
      difficultyMix: total < 15 ? '3 Easy + 1 Medium' : '3 Medium',
      topics: secondPair.map((t) => ({ name: t.tagName, slug: t.tagSlug })),
      goal: 'Write time & space complexity notes as comments in every accepted solution.',
    },
    {
      dayRange: 'Days 5–6',
      focus: lc.mediumSolved >= 25 ? 'Timed Mixed Set + 1 Hard Challenge' : 'Pattern Synthesis & Re-solves',
      difficultyMix: lc.mediumSolved >= 25 ? '2 Medium + 1 Hard' : '2 Medium',
      topics: weakTopics.slice(0, 2).map((t) => ({ name: t.tagName, slug: t.tagSlug })),
      goal: 'Re-solve 1 problem you struggled with earlier this week from scratch.',
    },
    {
      dayRange: 'Day 7',
      focus: githubConnected ? 'Portfolio Review & GitHub Sync Hygiene' : 'Connect GitHub & Archive Solutions',
      difficultyMix: 'Review + 1 Light Problem',
      topics: [],
      goal: githubConnected
        ? `Currently ${syncedCount} synced solution(s). Backfill unsolved-in-repo solutions and review commit organization.`
        : 'Connect GitHub OAuth and backfill your accepted LeetCode solutions into topic folders.',
    },
  ];
}

function selectPracticeSuggestions(params: {
  lc: LeetCodeProfileData;
  weakTopics: Array<{ tagName: string; tagSlug: string; problemsSolved: number }>;
  knownSlugs: Set<string>;
}): PracticeSuggestion[] {
  const { lc, weakTopics, knownSlugs } = params;
  const weakSet = new Set(weakTopics.map((w) => w.tagName.toLowerCase()));
  const preferHard = lc.mediumSolved >= 35 && lc.hardSolved < 10;

  const ranked = CURATED_PRACTICE_BANK.filter((item) => !knownSlugs.has(item.titleSlug))
    .map((item) => {
      let weight = 0;
      if (weakSet.has(item.topic.toLowerCase())) weight += 3;
      if (lc.totalSolved < 15 && item.difficulty === 'Easy') weight += 2;
      if (lc.totalSolved >= 15 && item.difficulty === 'Medium') weight += 2;
      if (preferHard && item.difficulty === 'Hard') weight += 2;
      return { item, weight };
    })
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 6);

  return ranked.map(({ item }) => ({
    ...item,
    url: `https://leetcode.com/problems/${item.titleSlug}/`,
  }));
}

function computeAnalyticalRecommendations(input: AdvisorInput): RecommendationsResponse {
  const recommendations: RecommendationItem[] = [];
  const lc = input.leetcode;

  if (!lc) {
    return {
      source: 'analytical_engine',
      generatedAt: new Date().toISOString(),
      summary:
        'Connect your LeetCode username to unlock personalized topic-gap analysis, skill radar, weekly study plan, and readiness scoring.',
      readinessScore: null,
      recommendations: [
        {
          id: 'connect-leetcode',
          priority: 'high',
          category: 'consistency',
          title: 'Connect your LeetCode public profile',
          description:
            'Enter your LeetCode username in Settings or the Dashboard to analyze your solved problems, topic distribution, and coding streak.',
          actionLabel: 'Open Settings',
          actionType: 'open_settings',
        },
        ...(input.github.connected
          ? []
          : [
              {
                id: 'connect-github',
                priority: 'high' as const,
                category: 'sync_hygiene' as const,
                title: 'Connect GitHub to archive accepted solutions',
                description:
                  'Link your GitHub account with OAuth and select a target repository so accepted LeetCode solutions sync cleanly into DSA topic folders.',
                actionLabel: 'Connect GitHub',
                actionType: 'connect_github' as const,
              },
            ]),
      ],
    };
  }

  const total = Math.max(lc.totalSolved, 0);
  const easyRatio = total > 0 ? lc.easySolved / total : 0;
  const mediumRatio = total > 0 ? lc.mediumSolved / total : 0;
  const hardRatio = total > 0 ? lc.hardSolved / total : 0;

  // 1. Difficulty progression analysis
  if (total < 15) {
    recommendations.push({
      id: 'early-momentum',
      priority: 'high',
      category: 'difficulty_progression',
      title: 'Build foundation across core Easy patterns',
      description: `You have solved ${total} problems so far (${lc.easySolved} Easy, ${lc.mediumSolved} Medium, ${lc.hardSolved} Hard). Aim for 25–30 core Easy problems across Arrays, Strings, Hash Tables, and Linked Lists before scaling Mediums.`,
      actionLabel: 'Focus on Core Easy',
      actionType: 'practice_topic',
      suggestedTopics: ['Array', 'String', 'Hash Table', 'Two Pointers'],
    });
  } else if (easyRatio > 0.6 && lc.mediumSolved < 40) {
    recommendations.push({
      id: 'shift-to-medium',
      priority: 'high',
      category: 'difficulty_progression',
      title: 'Increase Medium problem ratio',
      description: `${Math.round(easyRatio * 100)}% of your ${total} solved problems are Easy (${lc.easySolved} Easy vs ${lc.mediumSolved} Medium). Technical interviews heavily emphasize Medium problems—aim for a 2:1 Medium-to-Easy weekly mix.`,
      actionLabel: 'Target Medium Problems',
      actionType: 'practice_topic',
      suggestedTopics: ['Sliding Window', 'Binary Search', 'Tree', 'Dynamic Programming'],
    });
  } else if (mediumRatio >= 0.45 && lc.hardSolved < Math.max(5, Math.floor(total * 0.08))) {
    recommendations.push({
      id: 'introduce-hard',
      priority: 'medium',
      category: 'difficulty_progression',
      title: 'Add 1–2 Hard problems per week',
      description: `Your Medium foundation is strong (${lc.mediumSolved} solved, ${Math.round(mediumRatio * 100)}%). With ${lc.hardSolved} Hard solved (${Math.round(hardRatio * 100)}%), tackling curated Hard problems in Graphs and DP will sharpen edge-case rigor.`,
      actionLabel: 'Practice Hard Problems',
      actionType: 'practice_topic',
      suggestedTopics: ['Dynamic Programming', 'Graph', 'Heap (Priority Queue)'],
    });
  }

  // 2. Topic gap analysis
  const solvedByTag = new Map(
    (lc.topics ?? []).map((t) => [t.tagName.toLowerCase(), Math.max(0, Number(t.problemsSolved) || 0)])
  );
  const weakTopics = CORE_TOPICS.map((core) => ({
    tagName: core.name,
    tagSlug: core.slug,
    problemsSolved: solvedByTag.get(core.name.toLowerCase()) ?? 0,
  }))
    .sort((a, b) => a.problemsSolved - b.problemsSolved)
    .slice(0, 6);

  // Only recognize topics with >= 3 solved problems (or >=1 when total < 10) as strong topics
  const strongThreshold = total < 10 ? 1 : 3;
  const strongTopics = (lc.topics ?? [])
    .filter((t) => (Number(t.problemsSolved) || 0) >= strongThreshold)
    .slice(0, 6)
    .map((t) => ({
      tagName: t.tagName,
      tagSlug: t.tagSlug,
      problemsSolved: Math.max(0, Number(t.problemsSolved) || 0),
    }));

  if ((lc.availability?.topics ?? true) && (lc.topics?.length ?? 0) > 0) {
    const gapThreshold = Math.max(3, Math.floor(total * 0.04));
    const weakCoreTopics = weakTopics
      .filter((t) => t.problemsSolved < gapThreshold)
      .slice(0, 4)
      .map((t) => t.tagName);

    if (weakCoreTopics.length > 0) {
      recommendations.push({
        id: 'topic-gaps',
        priority: 'high',
        category: 'topic_gap',
        title: 'Strengthen underrepresented DSA topics',
        description: `Compared to your ${total} total solved problems, these foundational interview topics have the lowest coverage: ${weakCoreTopics.join(', ')}.`,
        actionLabel: 'Practice Weak Topics',
        actionType: 'practice_topic',
        suggestedTopics: weakCoreTopics,
      });
    }

    const topTopic = lc.topics?.[0];
    if (topTopic && topTopic.problemsSolved > 0 && total >= 20 && topTopic.problemsSolved / total > 0.45) {
      recommendations.push({
        id: 'diversify-topics',
        priority: 'medium',
        category: 'topic_gap',
        title: `Diversify beyond ${topTopic.tagName}`,
        description: `${topTopic.tagName} appears in ${topTopic.problemsSolved} of your solved problems. Pairing it with Graph traversals, Binary Search, or Backtracking will broaden pattern recognition.`,
        actionLabel: 'Balance Topic Mix',
        actionType: 'practice_topic',
        suggestedTopics: ['Binary Search', 'Backtracking', 'Depth-First Search'],
      });
    }
  }

  // 3. Consistency & streak analysis
  if (lc.availability.calendar) {
    const streak = lc.streak ?? 0;
    if (streak === 0) {
      recommendations.push({
        id: 'restart-streak',
        priority: 'high',
        category: 'consistency',
        title: 'Restart your daily coding streak',
        description: `Your current LeetCode streak is 0 days (${lc.totalActiveDays ?? 0} active days recorded). Solving even 1 problem per day builds lasting pattern recall.`,
        actionLabel: 'Start Today',
        actionType: 'practice_topic',
      });
    } else if (streak < 7) {
      recommendations.push({
        id: 'grow-streak',
        priority: 'medium',
        category: 'consistency',
        title: `Extend your ${streak}-day streak to a 7-day habit`,
        description: `You are on a ${streak}-day streak. Keep a short 25-minute daily session to lock in a full week of consistency.`,
        actionLabel: 'Maintain Streak',
        actionType: 'practice_topic',
      });
    }
  }

  // 4. GitHub Sync Hygiene
  const synced = input.github.syncedSolutionsCount ?? 0;
  if (!input.github.connected) {
    recommendations.push({
      id: 'connect-github-sync',
      priority: 'high',
      category: 'sync_hygiene',
      title: 'Connect GitHub to version your solutions',
      description:
        'Authenticate with GitHub OAuth so accepted LeetCode submissions are automatically organized into clean topic folders in your repository.',
      actionLabel: 'Connect GitHub',
      actionType: 'connect_github',
    });
  } else if (total > 0 && synced < total) {
    recommendations.push({
      id: 'start-syncing',
      priority: synced === 0 ? 'medium' : 'low',
      category: 'sync_hygiene',
      title:
        synced === 0
          ? 'Backfill your already solved problems to GitHub'
          : `Sync remaining solved solutions (${synced}/${total} archived)`,
      description: `You have ${total} solved problems on LeetCode and ${synced} archived via CodeSync AI. Use GitHub & Sync -> Load Solved Problems to backfill past accepted code.`,
      actionLabel: 'Open Sync Manager',
      actionType: 'open_sync',
    });
  }

  // Normalized 4-pillar readiness score (de-emphasizes raw Easy farming in favor of Medium/Hard depth & topic breadth)
  const safeEasy = Math.max(0, Number(lc.easySolved) || 0);
  const safeMedium = Math.max(0, Number(lc.mediumSolved) || 0);
  const safeHard = Math.max(0, Number(lc.hardSolved) || 0);
  const safeTotal = Math.max(total, safeEasy + safeMedium + safeHard);

  // Effective volume weights Easy at 0.45, Medium at 1.0, Hard at 1.4 so solving 150 Easy doesn't max out volume
  const weightedSolves = safeEasy * 0.45 + safeMedium * 1.0 + safeHard * 1.4;
  const volumeScore = Math.min(25, Math.round((weightedSolves / 110) * 25));
  const depthScore = Math.min(
    35,
    Math.round((safeMedium / 65) * 23 + (safeHard / 20) * 12)
  );
  const hasTopicData = Boolean(lc.availability?.topics ?? true) && (lc.topics?.length ?? 0) > 0;
  const coveredCore = CORE_TOPICS.filter(
    (core) => (solvedByTag.get(core.name.toLowerCase()) ?? 0) >= 3
  ).length;
  const breadthScore = hasTopicData
    ? Math.min(25, Math.round((coveredCore / CORE_TOPICS.length) * 25))
    : 0;
  const streakVal = lc.availability.calendar ? Math.max(0, lc.streak ?? 0) : 0;
  const activeDaysVal = lc.availability.calendar ? Math.max(0, lc.totalActiveDays ?? 0) : 0;
  const consistencyScore = lc.availability.calendar
    ? Math.min(15, Math.round((streakVal / 14) * 10 + (activeDaysVal / 45) * 5))
    : 0;

  const readinessBreakdown: ReadinessPillar[] = [
    {
      label: 'Problem Volume',
      score: volumeScore,
      maxScore: 25,
      detail: `${safeTotal} solved (difficulty-weighted ${Math.round(weightedSolves)} / 110)`,
    },
    {
      label: 'Difficulty Depth',
      score: depthScore,
      maxScore: 35,
      detail: `${safeMedium}M + ${safeHard}H solved`,
    },
    {
      label: 'Topic Breadth',
      score: breadthScore,
      maxScore: 25,
      detail: hasTopicData
        ? `${coveredCore} / ${CORE_TOPICS.length} core topics (3+ solved)`
        : 'Topic breakdown unavailable',
    },
    {
      label: 'Consistency',
      score: consistencyScore,
      maxScore: 15,
      detail: lc.availability.calendar
        ? `${streakVal}-day streak • ${activeDaysVal} active days`
        : 'Calendar unavailable',
    },
  ];

  // Apply modest confidence cap when history is very small (< 10 solved)
  const rawScore = Math.max(0, Math.min(100, volumeScore + depthScore + breadthScore + consistencyScore));
  const clampedScore = safeTotal < 10 ? Math.min(rawScore, safeTotal * 5 + 10) : rawScore;
  const skillRadar = computeSkillRadar(lc);
  const weeklyPlan = buildWeeklyPlan({
    lc,
    weakTopics,
    syncedCount: synced,
    githubConnected: input.github.connected,
  });

  const knownSlugs = new Set<string>([
    ...lc.recentSubmissions.map((s) => s.titleSlug.toLowerCase()),
    ...(input.github.syncedSlugs ?? []).map((s) => s.toLowerCase()),
    ...(input.attempts ?? []).filter((a) => a.solved).map((a) => a.titleSlug.toLowerCase()),
  ]);
  const practiceSuggestions = selectPracticeSuggestions({ lc, weakTopics, knownSlugs });

  const summary = `Based on ${lc.totalSolved} solved problems (${lc.easySolved}E / ${lc.mediumSolved}M / ${lc.hardSolved}H)${
    lc.streak !== null ? ` and a ${lc.streak}-day streak` : ''
  }, your Readiness Index is ${clampedScore}/100. Focus next on ${
    weakTopics.slice(0, 3).map((t) => t.tagName).join(', ') || 'Medium consistency'
  }.`;

  return {
    source: 'analytical_engine',
    generatedAt: new Date().toISOString(),
    summary,
    readinessScore: clampedScore,
    readinessBreakdown,
    skillRadar,
    weakTopics: weakTopics.slice(0, 5),
    strongTopics,
    weeklyPlan,
    practiceSuggestions,
    recommendations: recommendations.slice(0, 6),
  };
}

export async function generateRecommendations(input: AdvisorInput): Promise<RecommendationsResponse> {
  const baseline = computeAnalyticalRecommendations(input);

  if (!input.leetcode) {
    return baseline;
  }

  const lc = input.leetcode;
  const topTopics = (lc.topics ?? []).slice(0, 8).map((t) => `${t.tagName}:${t.problemsSolved}`);
  const weakTopics = (baseline.weakTopics ?? []).slice(0, 4).map((t) => `${t.tagName}:${t.problemsSolved}`);
  const stateSignature = `${lc.username}:${lc.totalSolved}:${lc.mediumSolved}:${lc.hardSolved}:${lc.streak ?? 'na'}:${input.github.syncedSolutionsCount ?? 0}`;

  const prompt = `You are a technical interview coach. Use ONLY these verified metrics—never fabricate numbers.
User=${lc.username}, Total=${lc.totalSolved} (${lc.easySolved}E/${lc.mediumSolved}M/${lc.hardSolved}H), Streak=${lc.streak ?? 'n/a'}, Readiness=${baseline.readinessScore}/100
Strong=${topTopics.join(',') || 'n/a'} | WeakCore=${weakTopics.join(',') || 'n/a'} | GitHub=${input.github.connected}, Synced=${input.github.syncedSolutionsCount ?? 0}

Return strict JSON:
{
  "summary": "2 concise sentences explaining main strength and primary gap",
  "recommendations": [
    {
      "priority": "high" | "medium" | "low",
      "category": "topic_gap" | "difficulty_progression" | "consistency" | "sync_hygiene" | "ai_insight",
      "title": "short title",
      "description": "specific reason + actionable advice citing actual numbers",
      "actionLabel": "short CTA",
      "suggestedTopics": ["Topic1", "Topic2"]
    }
  ]
}
Provide 4 to 5 items.`;

  const parsed = await callGeminiJson<{
    summary?: string;
    recommendations?: Array<Omit<RecommendationItem, 'id'>>;
  }>({
    prompt,
    temperature: 0.3,
    maxOutputTokens: 900,
    cacheKey: hashPromptKey('advisor', stateSignature),
    ttlMs: 10 * 60 * 1000,
  });

  if (!parsed || !Array.isArray(parsed.recommendations) || parsed.recommendations.length === 0) {
    return baseline;
  }

  const validItems = parsed.recommendations
    .filter((item) => item && typeof item.title === 'string' && typeof item.description === 'string')
    .slice(0, 6);
  if (validItems.length === 0) return baseline;

  return {
    ...baseline,
    source: 'gemini',
    generatedAt: new Date().toISOString(),
    summary:
      typeof parsed.summary === 'string' && parsed.summary.trim().length > 15
        ? parsed.summary.trim()
        : baseline.summary,
    recommendations: validItems.map((item, idx) => ({
      ...item,
      id: `ai-${idx + 1}`,
    })),
  };
}

export async function answerCoachQuestion(params: {
  question: string;
  input: AdvisorInput;
  history?: CoachChatHistoryTurn[];
}): Promise<CoachChatResponse> {
  const baseline = computeAnalyticalRecommendations(params.input);
  return runCoachAgent({
    question: params.question,
    history: params.history,
    baseline,
    snapshot: {
      leetcode: params.input.leetcode
        ? {
            username: params.input.leetcode.username,
            totalSolved: params.input.leetcode.totalSolved,
            easySolved: params.input.leetcode.easySolved,
            mediumSolved: params.input.leetcode.mediumSolved,
            hardSolved: params.input.leetcode.hardSolved,
            streak: params.input.leetcode.streak,
            topics: params.input.leetcode.topics,
          }
        : null,
      github: {
        connected: params.input.github.connected,
        login: params.input.github.login,
        repoCount: params.input.github.repoCount,
        syncedSolutionsCount: params.input.github.syncedSolutionsCount,
        syncedSlugs: params.input.github.syncedSlugs,
      },
      attempts: params.input.attempts,
      completedLessonsCount: params.input.completedLessonsCount,
      activeProblemTitle: params.input.activeProblemTitle,
      dsaReport: params.input.dsaReport,
    },
  });
}
