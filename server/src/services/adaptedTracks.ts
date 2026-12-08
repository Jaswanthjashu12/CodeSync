import {
  FIXED_120_DAYS,
  type FixedCurriculumDay,
  type FixedDayProblemRef,
} from './fixed120Curriculum.js';
import { DAY_EXTRA_PROBLEMS } from './dayPracticeSets.js';
import { DAY_PROMPT_DETAILS, type DayPromptDetail } from './dayPromptDetails.js';
import { PDF_ANTIGRAVITY_SCOPES } from './pdfAntigravityScopes.js';

export interface AdaptedDaySpec {
  phaseId: string;
  startDay: number;
  endDay: number;
  leadDay: number;
  title?: string;
}

export interface ResolvedAdaptedDay extends FixedCurriculumDay {
  adaptedRangeLabel?: string;
  mergedScope: string;
  mergedExtras: FixedDayProblemRef[];
  detail: DayPromptDetail;
}

function span(phaseId: string, startDay: number, endDay: number, leadDay: number, title?: string): AdaptedDaySpec {
  return { phaseId, startDay, endDay, leadDay, title };
}

/**
 * Lossless, curated adaptations of the 9-Phase 120-Day Java DSA Roadmap into
 * 30-day, 60-day, and 90-day tracks. Every track partitions Days 1..120
 * contiguously across all 9 phases with a distinct leadDay (guaranteeing unique
 * primary problems across every day of the track).
 */
export const CURATED_ADAPTED_TRACKS: Record<30 | 60 | 90, AdaptedDaySpec[]> = {
  30: [
    // Phase 1 (2 days: 1–10)
    span('phase-1-java-fundamentals', 1, 5, 3, 'Java Basics, Conditionals, Loops & Methods'),
    span('phase-1-java-fundamentals', 6, 10, 7, 'Arrays, Strings, StringBuilder & OOP Fundamentals'),
    // Phase 2 (5 days: 11–25)
    span('phase-2-arrays-patterns', 11, 14, 13, 'Complexity, Array Ops & Two Pointers'),
    span('phase-2-arrays-patterns', 15, 16, 16, 'Prefix Sum Fundamentals & Advanced'),
    span('phase-2-arrays-patterns', 17, 19, 18, 'HashSet & HashMap Hashing, Collisions & Resizing'),
    span('phase-2-arrays-patterns', 20, 22, 21, 'Sliding Window — Fixed, Variable & Advanced'),
    span('phase-2-arrays-patterns', 23, 25, 23, "Kadane's Algorithm, 2D Matrices & Phase 2 Check"),
    // Phase 3 (3 days: 26–35)
    span('phase-3-searching-sorting', 26, 28, 28, 'Binary Search Fundamentals & Lower/Upper Bounds'),
    span('phase-3-searching-sorting', 29, 30, 30, 'Binary Search on Answer & Rotated Sorted Arrays'),
    span('phase-3-searching-sorting', 31, 35, 34, 'Sorting Algorithms (Merge/Quick) & Phase 3 Assessment'),
    // Phase 4 (5 days: 36–50)
    span('phase-4-recursion-linear-ds', 36, 38, 37, 'Recursion Fundamentals, Power & Array/String Recursion'),
    span('phase-4-recursion-linear-ds', 39, 40, 39, 'Subsets, Subsequences & Backtracking Fundamentals'),
    span('phase-4-recursion-linear-ds', 41, 44, 42, 'Linked Lists — Reversal, Fast/Slow Pointers & Merge'),
    span('phase-4-recursion-linear-ds', 45, 47, 47, 'Stacks, Valid Parentheses, Min Stack & Monotonic Stack'),
    span('phase-4-recursion-linear-ds', 48, 50, 49, 'Queues, Circular Queue & Phase 4 Assessment'),
    // Phase 5 (4 days: 51–65)
    span('phase-5-trees-bst-heaps', 51, 55, 53, 'Binary Trees, Traversals, Level-Order BFS & Depth'),
    span('phase-5-trees-bst-heaps', 56, 57, 57, 'Diameter, Balanced Tree, LCA & Right Side View'),
    span('phase-5-trees-bst-heaps', 58, 60, 59, 'BST Operations, Validation, Kth Smallest & LCA'),
    span('phase-5-trees-bst-heaps', 61, 65, 64, 'Heaps, Heapify, PriorityQueue, Top K & Assessment'),
    // Phase 6 (3 days: 66–78)
    span('phase-6-advanced-patterns', 66, 70, 69, 'Greedy Algorithms, Jump Game & Interval Patterns'),
    span('phase-6-advanced-patterns', 71, 73, 73, 'Monotonic Queue & Trie Implementation/Search'),
    span('phase-6-advanced-patterns', 74, 78, 75, 'N-Queens, Word Search, Bit Manipulation & Assessment'),
    // Phase 7 (3 days: 79–94)
    span('phase-7-graph-algorithms', 79, 84, 83, 'Graph Representation, BFS, DFS, Islands & Undirected Cycles'),
    span('phase-7-graph-algorithms', 85, 88, 87, 'Directed Cycles, Topological Sort & Bipartite Graphs'),
    span('phase-7-graph-algorithms', 89, 94, 90, 'Shortest Paths (BFS/Dijkstra/Bellman-Ford), DSU & MST'),
    // Phase 8 (3 days: 95–108)
    span('phase-8-dynamic-programming', 95, 100, 98, 'DP Memoization, Tabulation, House Robber & Grid DP'),
    span('phase-8-dynamic-programming', 101, 103, 103, '0/1 Knapsack, Partition/Target Sum & Coin Change'),
    span('phase-8-dynamic-programming', 104, 108, 104, 'LCS, LIS, Edit Distance, String DP & Assessment'),
    // Phase 9 (2 days: 109–120)
    span('phase-9-placement-interview-prep', 109, 116, 111, 'DSA Topic Revisions & Timed Company Coding Tests'),
    span('phase-9-placement-interview-prep', 117, 120, 120, 'Final Placement Simulation & Mock Interviews'),
  ],

  60: [
    // Phase 1 (5 days: 1–10)
    span('phase-1-java-fundamentals', 1, 2, 1, 'Java Intro, JDK/JRE/JVM, Variables, Types & I/O'),
    span('phase-1-java-fundamentals', 3, 4, 3, 'Conditionals (if/switch) & Loops (for/while/do-while)'),
    span('phase-1-java-fundamentals', 5, 6, 6, 'Methods, Overloading, Scope & 1D Array Operations'),
    span('phase-1-java-fundamentals', 7, 8, 7, 'Array Problems & Java Strings / StringBuilder'),
    span('phase-1-java-fundamentals', 9, 10, 9, 'String Problems & OOP Fundamentals'),
    // Phase 2 (8 days: 11–25)
    span('phase-2-arrays-patterns', 11, 12, 11, 'Time/Space Complexity & Core Array Operations'),
    span('phase-2-arrays-patterns', 13, 14, 13, 'Two Pointers — Opposite & Same-Direction Pointers'),
    span('phase-2-arrays-patterns', 15, 16, 16, 'Prefix Sum Fundamentals & Advanced'),
    span('phase-2-arrays-patterns', 17, 18, 18, 'HashSet & HashMap Hashing and Frequency Counting'),
    span('phase-2-arrays-patterns', 19, 20, 19, 'HashMap Collisions/Resizing & Fixed Sliding Window'),
    span('phase-2-arrays-patterns', 21, 22, 21, 'Variable & Advanced Sliding Window'),
    span('phase-2-arrays-patterns', 23, 23, 23),
    span('phase-2-arrays-patterns', 24, 25, 25, 'Matrix & 2D Arrays + Phase 2 Assessment'),
    // Phase 3 (5 days: 26–35)
    span('phase-3-searching-sorting', 26, 27, 26, 'Linear & Binary Search — Iterative vs Recursive'),
    span('phase-3-searching-sorting', 28, 29, 29, 'Lower/Upper Bound & Binary Search on Answer'),
    span('phase-3-searching-sorting', 30, 30, 30),
    span('phase-3-searching-sorting', 31, 32, 32, 'Bubble/Selection/Insertion Sort & Merge Sort'),
    span('phase-3-searching-sorting', 33, 35, 34, 'Quick Sort, Sorting Applications & Phase 3 Assessment'),
    // Phase 4 (8 days: 36–50)
    span('phase-4-recursion-linear-ds', 36, 38, 37, 'Recursion Fundamentals, Math & Array/String Recursion'),
    span('phase-4-recursion-linear-ds', 39, 40, 39, 'Subsets, Subsequences & Backtracking Fundamentals'),
    span('phase-4-recursion-linear-ds', 41, 42, 42, 'Linked List Fundamentals, Reversal & Middle'),
    span('phase-4-recursion-linear-ds', 43, 44, 43, 'Fast/Slow Pointers, Merge Lists & Remove Nth Node'),
    span('phase-4-recursion-linear-ds', 45, 46, 46, 'Stack Fundamentals, Valid Parentheses & Min Stack'),
    span('phase-4-recursion-linear-ds', 47, 47, 47),
    span('phase-4-recursion-linear-ds', 48, 49, 49, 'Queue, Deque, Circular Queue & Queue Problems'),
    span('phase-4-recursion-linear-ds', 50, 50, 50),
    // Phase 5 (7 days: 51–65)
    span('phase-5-trees-bst-heaps', 51, 52, 52, 'Binary Trees Terminology & DFS Traversals'),
    span('phase-5-trees-bst-heaps', 53, 54, 53, 'Level Order BFS & Tree Depth/Invert Properties'),
    span('phase-5-trees-bst-heaps', 55, 56, 56, 'Tree Symmetry/Path Sum, Diameter & Balanced Tree'),
    span('phase-5-trees-bst-heaps', 57, 58, 57, 'LCA, Right Side View & BST Search/Insertion'),
    span('phase-5-trees-bst-heaps', 59, 60, 59, 'BST Validation/Deletion, Kth Smallest & BST LCA'),
    span('phase-5-trees-bst-heaps', 61, 63, 63, 'Heap Fundamentals, Heapify/Heap Sort & PriorityQueue'),
    span('phase-5-trees-bst-heaps', 64, 65, 65, 'Heap Problems, Top K, Running Median & Assessment'),
    // Phase 6 (6 days: 66–78)
    span('phase-6-advanced-patterns', 66, 68, 68, 'Greedy Algorithms & Jump Game I & II'),
    span('phase-6-advanced-patterns', 69, 70, 69, 'Intervals — Merge, Insert, Non-overlapping & Meeting Rooms'),
    span('phase-6-advanced-patterns', 71, 71, 71),
    span('phase-6-advanced-patterns', 72, 73, 73, 'Trie Fundamentals, Implement Trie & Word Dictionary'),
    span('phase-6-advanced-patterns', 74, 75, 74, 'N-Queens, Word Search & Palindrome Partitioning'),
    span('phase-6-advanced-patterns', 76, 78, 77, 'Bit Manipulation Fundamentals/Problems & Assessment'),
    // Phase 7 (8 days: 79–94)
    span('phase-7-graph-algorithms', 79, 80, 80, 'Graph Fundamentals, Adjacency Matrix & List'),
    span('phase-7-graph-algorithms', 81, 82, 81, 'Graph BFS & Recursive/Iterative DFS'),
    span('phase-7-graph-algorithms', 83, 84, 83, 'Number of Islands, Max Area & Undirected Cycle Detection'),
    span('phase-7-graph-algorithms', 85, 86, 86, 'Directed Cycle Detection & Topological Sorting (Kahn/DFS)'),
    span('phase-7-graph-algorithms', 87, 88, 87, 'Course Schedule I/II & Bipartite Graph Coloring'),
    span('phase-7-graph-algorithms', 89, 90, 90, "Unweighted Shortest Path BFS & Dijkstra's Algorithm"),
    span('phase-7-graph-algorithms', 91, 92, 92, 'Bellman-Ford & Disjoint Set Union (DSU)'),
    span('phase-7-graph-algorithms', 93, 94, 93, "Prim's & Kruskal's MST + Graph Assessment"),
    // Phase 8 (7 days: 95–108)
    span('phase-8-dynamic-programming', 95, 97, 96, 'DP Intro, Memoization, Tabulation & Space Optimization'),
    span('phase-8-dynamic-programming', 98, 99, 98, 'House Robber I/II & Grid DP (Unique Paths / Min Sum)'),
    span('phase-8-dynamic-programming', 100, 101, 101, 'Triangle, Falling Path Sum & 0/1 Knapsack'),
    span('phase-8-dynamic-programming', 102, 103, 103, 'Partition Equal Subset, Target Sum & Coin Change I/II'),
    span('phase-8-dynamic-programming', 104, 105, 104, 'Longest Common Subsequence & Longest Increasing Subsequence'),
    span('phase-8-dynamic-programming', 106, 107, 106, 'Edit Distance & Advanced String/Subsequence DP'),
    span('phase-8-dynamic-programming', 108, 108, 108),
    // Phase 9 (6 days: 109–120)
    span('phase-9-placement-interview-prep', 109, 110, 109, 'Revision & Timed Test — Arrays, Hashing, Two Pointers, SW & BS'),
    span('phase-9-placement-interview-prep', 111, 112, 111, 'Revision — Recursion, LL, Stacks, Trees, BST & Heaps'),
    span('phase-9-placement-interview-prep', 113, 114, 114, 'Revision — Greedy, Intervals, Trie, Bits, Graphs & DP'),
    span('phase-9-placement-interview-prep', 115, 116, 116, 'Company-Style Coding Tests (90-Min & 120-Min Simulations)'),
    span('phase-9-placement-interview-prep', 117, 119, 118, 'Technical Interview Explanations & Topic-Mixed Mock Rounds'),
    span('phase-9-placement-interview-prep', 120, 120, 120),
  ],

  90: [
    // Phase 1 (7 days: 1–10)
    span('phase-1-java-fundamentals', 1, 2, 1, 'Java Intro, JDK/JRE/JVM, Variables, Types & I/O'),
    span('phase-1-java-fundamentals', 3, 3, 3),
    span('phase-1-java-fundamentals', 4, 5, 4, 'Loops (for/while/do-while), Methods & Overloading'),
    span('phase-1-java-fundamentals', 6, 7, 7, 'Array Operations & Array Practice Problems'),
    span('phase-1-java-fundamentals', 8, 8, 8),
    span('phase-1-java-fundamentals', 9, 9, 9),
    span('phase-1-java-fundamentals', 10, 10, 10),
    // Phase 2 (12 days: 11–25)
    span('phase-2-arrays-patterns', 11, 12, 11, 'Big O/Omega/Theta & Array Operations/Frequency Counting'),
    span('phase-2-arrays-patterns', 13, 13, 13),
    span('phase-2-arrays-patterns', 14, 14, 14),
    span('phase-2-arrays-patterns', 15, 15, 15),
    span('phase-2-arrays-patterns', 16, 16, 16),
    span('phase-2-arrays-patterns', 17, 17, 17),
    span('phase-2-arrays-patterns', 18, 19, 18, 'HashMap Hashing, Collisions, Chaining, Probing & Resizing'),
    span('phase-2-arrays-patterns', 20, 20, 20),
    span('phase-2-arrays-patterns', 21, 21, 21),
    span('phase-2-arrays-patterns', 22, 22, 22),
    span('phase-2-arrays-patterns', 23, 23, 23),
    span('phase-2-arrays-patterns', 24, 25, 25, 'Matrix & 2D Arrays + Phase 2 Assessment'),
    // Phase 3 (8 days: 26–35)
    span('phase-3-searching-sorting', 26, 27, 26, 'Linear & Binary Search — Iterative vs Recursive'),
    span('phase-3-searching-sorting', 28, 28, 28),
    span('phase-3-searching-sorting', 29, 29, 29),
    span('phase-3-searching-sorting', 30, 30, 30),
    span('phase-3-searching-sorting', 31, 31, 31),
    span('phase-3-searching-sorting', 32, 32, 32),
    span('phase-3-searching-sorting', 33, 33, 33),
    span('phase-3-searching-sorting', 34, 35, 34, 'Sorting Applications & Phase 3 Assessment'),
    // Phase 4 (11 days: 36–50)
    span('phase-4-recursion-linear-ds', 36, 37, 37, 'Recursion Fundamentals, Call Stack & Power/Math'),
    span('phase-4-recursion-linear-ds', 38, 38, 38),
    span('phase-4-recursion-linear-ds', 39, 39, 39),
    span('phase-4-recursion-linear-ds', 40, 40, 40),
    span('phase-4-recursion-linear-ds', 41, 42, 42, 'Linked List Operations — Traversal, Reverse & Middle'),
    span('phase-4-recursion-linear-ds', 43, 43, 43),
    span('phase-4-recursion-linear-ds', 44, 44, 44),
    span('phase-4-recursion-linear-ds', 45, 46, 46, 'Stack Fundamentals, Valid Parentheses & Min Stack'),
    span('phase-4-recursion-linear-ds', 47, 47, 47),
    span('phase-4-recursion-linear-ds', 48, 49, 49, 'Queue, Deque, Circular Queue & Queue Problems'),
    span('phase-4-recursion-linear-ds', 50, 50, 50),
    // Phase 5 (11 days: 51–65)
    span('phase-5-trees-bst-heaps', 51, 52, 52, 'Binary Trees Terminology & Preorder/Inorder/Postorder'),
    span('phase-5-trees-bst-heaps', 53, 53, 53),
    span('phase-5-trees-bst-heaps', 54, 54, 54),
    span('phase-5-trees-bst-heaps', 55, 55, 55),
    span('phase-5-trees-bst-heaps', 56, 56, 56),
    span('phase-5-trees-bst-heaps', 57, 57, 57),
    span('phase-5-trees-bst-heaps', 58, 59, 59, 'BST Search, Insert, Deletion & Validation'),
    span('phase-5-trees-bst-heaps', 60, 60, 60),
    span('phase-5-trees-bst-heaps', 61, 63, 63, 'Heap Fundamentals, Heapify/Heap Sort & PriorityQueue'),
    span('phase-5-trees-bst-heaps', 64, 64, 64),
    span('phase-5-trees-bst-heaps', 65, 65, 65),
    // Phase 6 (10 days: 66–78)
    span('phase-6-advanced-patterns', 66, 67, 67, 'Greedy Fundamentals, Assign Cookies & Lemonade Change'),
    span('phase-6-advanced-patterns', 68, 68, 68),
    span('phase-6-advanced-patterns', 69, 69, 69),
    span('phase-6-advanced-patterns', 70, 70, 70),
    span('phase-6-advanced-patterns', 71, 71, 71),
    span('phase-6-advanced-patterns', 72, 73, 73, 'Trie Fundamentals, Implement Trie & Word Dictionary'),
    span('phase-6-advanced-patterns', 74, 74, 74),
    span('phase-6-advanced-patterns', 75, 75, 75),
    span('phase-6-advanced-patterns', 76, 77, 77, 'Bit Manipulation Fundamentals & Problems'),
    span('phase-6-advanced-patterns', 78, 78, 78),
    // Phase 7 (12 days: 79–94)
    span('phase-7-graph-algorithms', 79, 80, 80, 'Graph Fundamentals, Adjacency Matrix & List'),
    span('phase-7-graph-algorithms', 81, 82, 81, 'Graph BFS & Recursive/Iterative DFS'),
    span('phase-7-graph-algorithms', 83, 83, 83),
    span('phase-7-graph-algorithms', 84, 85, 85, 'Cycle Detection in Undirected & Directed Graphs'),
    span('phase-7-graph-algorithms', 86, 86, 86),
    span('phase-7-graph-algorithms', 87, 87, 87),
    span('phase-7-graph-algorithms', 88, 88, 88),
    span('phase-7-graph-algorithms', 89, 89, 89),
    span('phase-7-graph-algorithms', 90, 90, 90),
    span('phase-7-graph-algorithms', 91, 91, 91),
    span('phase-7-graph-algorithms', 92, 93, 92, 'Disjoint Set Union (DSU) & Prim/Kruskal MST'),
    span('phase-7-graph-algorithms', 94, 94, 94),
    // Phase 8 (10 days: 95–108)
    span('phase-8-dynamic-programming', 95, 96, 96, 'DP Intro & Recursion to Memoization'),
    span('phase-8-dynamic-programming', 97, 97, 97),
    span('phase-8-dynamic-programming', 98, 98, 98),
    span('phase-8-dynamic-programming', 99, 100, 99, 'Grid DP — Unique Paths, Min Path, Triangle & Falling Path'),
    span('phase-8-dynamic-programming', 101, 102, 102, '0/1 Knapsack, Partition Equal Subset Sum & Target Sum'),
    span('phase-8-dynamic-programming', 103, 103, 103),
    span('phase-8-dynamic-programming', 104, 104, 104),
    span('phase-8-dynamic-programming', 105, 105, 105),
    span('phase-8-dynamic-programming', 106, 107, 106, 'Edit Distance, String Deletion & Advanced String DP'),
    span('phase-8-dynamic-programming', 108, 108, 108),
    // Phase 9 (9 days: 109–120)
    span('phase-9-placement-interview-prep', 109, 110, 109, 'Timed Revision: Arrays, Hashing, Two Pointers, SW, Prefix & BS'),
    span('phase-9-placement-interview-prep', 111, 111, 111),
    span('phase-9-placement-interview-prep', 112, 112, 112),
    span('phase-9-placement-interview-prep', 113, 114, 114, 'Revision: Greedy, Intervals, Trie, Bits, Graphs & DP'),
    span('phase-9-placement-interview-prep', 115, 115, 115),
    span('phase-9-placement-interview-prep', 116, 116, 116),
    span('phase-9-placement-interview-prep', 117, 117, 117),
    span('phase-9-placement-interview-prep', 118, 119, 118, 'Mock Interviews: Core DS, Trees, Graphs, DP & Heaps'),
    span('phase-9-placement-interview-prep', 120, 120, 120),
  ],
};

function dedupeProblems(list: FixedDayProblemRef[], excludeSlug: string): FixedDayProblemRef[] {
  const seen = new Set<string>([excludeSlug]);
  const out: FixedDayProblemRef[] = [];
  for (const item of list) {
    if (!seen.has(item.titleSlug)) {
      seen.add(item.titleSlug);
      out.push(item);
    }
  }
  return out;
}

function getSingleDayDetail(d: FixedCurriculumDay): DayPromptDetail {
  return (
    DAY_PROMPT_DETAILS[d.day] ?? {
      prerequisite: `Prior lessons in ${d.phaseId}`,
      realWorldUse: d.practiceNote,
      visualGuide: `Draw a clean state/trace table walking through ${d.title}.`,
      javaFocus: `Write idiomatic Java 17 code for ${d.title} (${d.problem.title}).`,
      timeComplexity: 'Optimal problem complexity',
      spaceComplexity: 'Minimal auxiliary workspace',
      mistakes: ['Check null/empty, single-element, boundary index, and overflow cases.'],
      quizFocus: [`Explain the key invariant and edge cases of ${d.title}.`],
    }
  );
}

function mergeDetails(sourceDays: FixedCurriculumDay[], lead: FixedCurriculumDay): DayPromptDetail {
  const details = sourceDays.map((sd) => ({ day: sd, meta: getSingleDayDetail(sd) }));
  const leadMeta = getSingleDayDetail(lead);
  const firstMeta = details[0]?.meta ?? leadMeta;

  const uniqueRealWorld = Array.from(new Set(details.map((x) => x.meta.realWorldUse))).slice(0, 2);
  const combinedVisual = details.map((x) => `${x.day.title}: ${x.meta.visualGuide}`).join(' | ');
  const combinedJava = details.map((x) => `${x.day.title}: ${x.meta.javaFocus}`).join(' | ');
  const combinedMistakes = Array.from(new Set(details.flatMap((x) => x.meta.mistakes.slice(0, 2)))).slice(0, 4);
  const combinedQuiz = Array.from(new Set(details.flatMap((x) => x.meta.quizFocus.slice(0, 2)))).slice(0, 4);

  return {
    prerequisite: firstMeta.prerequisite,
    realWorldUse: uniqueRealWorld.join(' '),
    visualGuide: combinedVisual,
    javaFocus: combinedJava,
    timeComplexity: leadMeta.timeComplexity,
    spaceComplexity: leadMeta.spaceComplexity,
    mistakes: combinedMistakes,
    quizFocus: combinedQuiz,
  };
}

export function buildAdaptedPhaseDays(
  totalDays: 30 | 60 | 90 | 120,
  phaseId: string
): ResolvedAdaptedDay[] {
  const dayByNumber = new Map(FIXED_120_DAYS.map((d) => [d.day, d]));

  if (totalDays === 120) {
    return FIXED_120_DAYS.filter((d) => d.phaseId === phaseId).map((d) => ({
      ...d,
      mergedScope:
        PDF_ANTIGRAVITY_SCOPES[d.day] ??
        `${d.subTopics.join('; ')}; Practice: ${d.practiceNote}.`,
      mergedExtras: DAY_EXTRA_PROBLEMS[d.day] ?? [],
      detail: getSingleDayDetail(d),
    }));
  }

  const specs = CURATED_ADAPTED_TRACKS[totalDays].filter((s) => s.phaseId === phaseId);
  return specs.map((spec) => {
    const lead = dayByNumber.get(spec.leadDay);
    if (!lead) {
      throw new Error(`Invalid leadDay ${spec.leadDay} in ${totalDays}-day track`);
    }

    const sourceDays: FixedCurriculumDay[] = [];
    for (let d = spec.startDay; d <= spec.endDay; d++) {
      const match = dayByNumber.get(d);
      if (match) sourceDays.push(match);
    }

    if (sourceDays.length <= 1) {
      return {
        ...lead,
        adaptedRangeLabel: `120-Day Day ${lead.day}`,
        mergedScope:
          PDF_ANTIGRAVITY_SCOPES[lead.day] ??
          `${lead.subTopics.join('; ')}; Practice: ${lead.practiceNote}.`,
        mergedExtras: DAY_EXTRA_PROBLEMS[lead.day] ?? [],
        detail: getSingleDayDetail(lead),
      };
    }

    const mergedSubTopics = sourceDays.map(
      (d) => `[120-Day Day ${d.day}] ${d.title}: ${d.subTopics.slice(0, 2).join('; ')}`
    );
    const mergedScope = [
      `Accelerated from 120-Day Roadmap Days ${spec.startDay}–${spec.endDay}:`,
      ...sourceDays.map(
        (d) =>
          `• Day ${d.day} (${d.title}): ${PDF_ANTIGRAVITY_SCOPES[d.day] ?? d.subTopics.join('; ')}`
      ),
    ].join('\n');

    const candidateExtras: FixedDayProblemRef[] = [...(DAY_EXTRA_PROBLEMS[lead.day] ?? [])];
    for (const d of sourceDays) {
      if (d.day !== lead.day) {
        candidateExtras.push(d.problem);
        const firstExtra = (DAY_EXTRA_PROBLEMS[d.day] ?? [])[0];
        if (firstExtra) candidateExtras.push(firstExtra);
      }
    }

    return {
      day: lead.day,
      phaseId: spec.phaseId,
      title: spec.title ?? lead.title,
      phase: sourceDays.some((d) => d.isPhaseAssessment) ? 'Revision & Quiz' : lead.phase,
      subTopics: mergedSubTopics,
      practiceNote: `Compressed ${totalDays}-Day Track covering 120-Day Days ${spec.startDay}–${spec.endDay}: ${sourceDays
        .map((d) => `${d.title} (${d.problem.title})`)
        .join(' + ')}.`,
      problem: lead.problem,
      isWeeklyRevision: sourceDays.some((d) => d.isWeeklyRevision),
      isPhaseAssessment: sourceDays.some((d) => d.isPhaseAssessment),
      adaptedRangeLabel: `Adapts 120-Day Days ${spec.startDay}–${spec.endDay}`,
      mergedScope,
      mergedExtras: dedupeProblems(candidateExtras, lead.problem.titleSlug).slice(0, 5),
      detail: mergeDetails(sourceDays, lead),
    };
  });
}
