import type { RoadmapDayPhase } from '../types/index.js';

export interface FixedDayProblemRef {
  title: string;
  titleSlug: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  url: string;
}

export interface FixedCurriculumDay {
  day: number;
  phaseId: string;
  title: string;
  phase: RoadmapDayPhase;
  subTopics: string[];
  practiceNote: string;
  problem: FixedDayProblemRef;
  isWeeklyRevision?: boolean;
  isPhaseAssessment?: boolean;
}

export const END_GOAL_OUTCOMES: string[] = [
  'Write Java code independently without depending on solutions.',
  'Identify common DSA patterns from problem statements.',
  'Solve most Easy and a substantial set of Medium problems.',
  'Explain brute force and optimized solutions.',
  'Analyze time and space complexity.',
  'Implement important data structures and algorithms.',
  'Handle timed coding assessments and technical interviews.',
];

export const PHASE_RESOURCES: Record<
  string,
  Array<{
    title: string;
    kind: 'Guide' | 'Reference' | 'Visualizer';
    url: string;
    note: string;
  }>
> = {
  'phase-1-java-fundamentals': [
    {
      title: 'Oracle Java Tutorials: Getting Started & Language Basics',
      kind: 'Guide',
      url: 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/',
      note: 'JDK/JRE/JVM architecture, primitive types, casting, operators, conditionals, loops, arrays, and OOP',
    },
    {
      title: 'Oracle Java Docs: String & StringBuilder API',
      kind: 'Reference',
      url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/StringBuilder.html',
      note: 'String immutability vs O(n) mutable StringBuilder operations for interviews',
    },
    {
      title: 'GeeksforGeeks: OOP Concepts in Java',
      kind: 'Guide',
      url: 'https://www.geeksforgeeks.org/object-oriented-programming-oops-concept-in-java/',
      note: 'Classes, objects, constructors, encapsulation, inheritance, polymorphism, and abstraction',
    },
  ],
  'phase-2-arrays-patterns': [
    {
      title: 'Big-O Cheat Sheet: Complexity Analysis',
      kind: 'Reference',
      url: 'https://www.bigocheatsheet.com/',
      note: 'Big O, Big Omega, Big Theta, and array/HashMap/HashSet operation complexities',
    },
    {
      title: 'Tech Interview Handbook: Array & Hashing Patterns',
      kind: 'Guide',
      url: 'https://www.techinterviewhandbook.org/algorithms/array/',
      note: 'Two Pointers, Prefix Sum, Hashing, Fixed/Variable Sliding Window, Kadane, and 2D Matrices',
    },
    {
      title: 'Oracle Java Docs: HashMap & HashSet Internals',
      kind: 'Reference',
      url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/HashMap.html',
      note: 'Buckets, hash collisions, chaining, load factor, and table resizing behavior',
    },
  ],
  'phase-3-searching-sorting': [
    {
      title: 'Tech Interview Handbook: Binary Search Patterns',
      kind: 'Guide',
      url: 'https://www.techinterviewhandbook.org/algorithms/binary-search/',
      note: 'Lower/upper bound, Binary Search on Answer, and Rotated Sorted Array templates',
    },
    {
      title: 'VisuAlgo: Sorting Algorithms Visualizer',
      kind: 'Visualizer',
      url: 'https://visualgo.net/en/sorting',
      note: 'Step-by-step trace of Bubble, Selection, Insertion, Merge Sort, and Quick Sort partitioning',
    },
    {
      title: 'CP-Algorithms: Binary Search',
      kind: 'Reference',
      url: 'https://cp-algorithms.com/num_methods/binary_search.html',
      note: 'Invariant-safe midpoint calculations and monotonic search-space bounds',
    },
  ],
  'phase-4-recursion-linear-ds': [
    {
      title: 'VisuAlgo: Linked List, Stack & Queue Visualizer',
      kind: 'Visualizer',
      url: 'https://visualgo.net/en/list',
      note: 'Node links, fast/slow pointers, stack frames, circular queue wrap-around, and deque ops',
    },
    {
      title: 'Tech Interview Handbook: Recursion & Backtracking',
      kind: 'Guide',
      url: 'https://www.techinterviewhandbook.org/algorithms/recursion/',
      note: 'Base cases, call stack traces, subsequences, subsets, permutations, and backtracking',
    },
    {
      title: 'LeetCode Monotonic Stack Problem Tag',
      kind: 'Reference',
      url: 'https://leetcode.com/tag/monotonic-stack/',
      note: 'Daily Temperatures, Next Greater Element, and ArrayDeque O(n) stack patterns',
    },
  ],
  'phase-5-trees-bst-heaps': [
    {
      title: 'Tech Interview Handbook: Tree & BST Guide',
      kind: 'Guide',
      url: 'https://www.techinterviewhandbook.org/algorithms/tree/',
      note: 'Preorder/Inorder/Postorder DFS, Level-Order BFS, diameter, LCA, and BST validation/deletion',
    },
    {
      title: 'VisuAlgo: Binary Search Tree & Binary Heap',
      kind: 'Visualizer',
      url: 'https://visualgo.net/en/heap',
      note: 'Heapify up/down, heap sort, BST invariants, and PriorityQueue operations',
    },
    {
      title: 'Oracle Java Docs: PriorityQueue',
      kind: 'Reference',
      url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/PriorityQueue.html',
      note: 'offer, poll, peek, custom Comparator, and Comparator.reverseOrder() in Java',
    },
  ],
  'phase-6-advanced-patterns': [
    {
      title: 'Tech Interview Handbook: Interval & Greedy Patterns',
      kind: 'Guide',
      url: 'https://www.techinterviewhandbook.org/algorithms/interval/',
      note: 'Greedy choice, Jump Game, Merge/Insert Intervals, Non-overlapping Intervals, and Meeting Rooms',
    },
    {
      title: 'CP-Algorithms: Trie & Bit Manipulation',
      kind: 'Reference',
      url: 'https://cp-algorithms.com/algebra/bit-manipulation.html',
      note: 'AND/OR/XOR masks, Counting Bits, Trie prefix trees, N-Queens, and Word Search',
    },
    {
      title: 'LeetCode Trie & Bit Manipulation Tags',
      kind: 'Reference',
      url: 'https://leetcode.com/tag/trie/',
      note: 'Implement Trie, Design Add and Search Words, Sliding Window Maximum, and N-Queens',
    },
  ],
  'phase-7-graph-algorithms': [
    {
      title: 'Tech Interview Handbook: Graph Algorithms',
      kind: 'Guide',
      url: 'https://www.techinterviewhandbook.org/algorithms/graph/',
      note: 'Adjacency matrix/list, BFS, DFS, Islands, Cycle Detection, Topological Sort, and Bipartite check',
    },
    {
      title: 'CP-Algorithms: Shortest Paths, DSU & MST',
      kind: 'Reference',
      url: 'https://cp-algorithms.com/graph/dijkstra.html',
      note: 'Dijkstra PriorityQueue, Bellman-Ford negative weights, Disjoint Set Union, Prim & Kruskal MST',
    },
    {
      title: 'VisuAlgo: Graph Traversal, MST & Shortest Paths',
      kind: 'Visualizer',
      url: 'https://visualgo.net/en/dfsbfs',
      note: 'Interactive visual trace for BFS, DFS, Kahn Topo Sort, Dijkstra, and Kruskal',
    },
  ],
  'phase-8-dynamic-programming': [
    {
      title: 'Tech Interview Handbook: Dynamic Programming',
      kind: 'Guide',
      url: 'https://www.techinterviewhandbook.org/algorithms/dynamic-programming/',
      note: 'Memoization, tabulation, space optimization, House Robber, Grid DP, and 0/1 Knapsack',
    },
    {
      title: 'CP-Algorithms: Intro to Dynamic Programming',
      kind: 'Reference',
      url: 'https://cp-algorithms.com/dynamic_programming/intro-to-dp.html',
      note: 'Coin Change, LCS, LIS, Edit Distance, and String/Subsequence DP transitions',
    },
    {
      title: 'LeetCode Dynamic Programming Ladder',
      kind: 'Reference',
      url: 'https://leetcode.com/tag/dynamic-programming/',
      note: 'Structured Easy/Medium DP progression through strings and subsequences',
    },
  ],
  'phase-9-placement-interview-prep': [
    {
      title: 'Tech Interview Handbook: Coding Interview Playbook',
      kind: 'Guide',
      url: 'https://www.techinterviewhandbook.org/coding-interview-cheatsheet/',
      note: 'Timed revision tests, company OA simulations, brute-to-optimal communication, and mock rounds',
    },
    {
      title: 'NeetCode 150 Pattern Roadmap',
      kind: 'Reference',
      url: 'https://neetcode.io/roadmap',
      note: 'Mixed interview problem recognition across all 9 phases without topic hints',
    },
    {
      title: 'LeetCode Study Plan: Top Interview 150',
      kind: 'Reference',
      url: 'https://leetcode.com/studyplan/top-interview-150/',
      note: 'Final placement mock simulations and timed multi-problem coding assessments',
    },
  ],
};

export const FIXED_120_DAYS: FixedCurriculumDay[] = [
  // =========================================================================
  // PHASE 1 — Java Fundamentals (Days 1–10)
  // =========================================================================
  {
    day: 1,
    phaseId: 'phase-1-java-fundamentals',
    title: 'Java Introduction, JDK/JRE/JVM & Compilation',
    phase: 'Concept & Pattern',
    subTopics: [
      'Java introduction and platform independence (Write Once, Run Anywhere)',
      'JDK vs JRE vs JVM architecture and bytecode execution flow',
      'First Java program structure: class, public static void main(String[] args)',
      'Compilation (javac) and execution (java) steps and package imports',
    ],
    practiceNote:
      'Set up and run your first Java class via javac/java, trace bytecode flow from .java to .class to JVM, then solve Concatenation of Array (#1929) in Java.',
    problem: {
      title: 'Concatenation of Array',
      titleSlug: 'concatenation-of-array',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/concatenation-of-array/',
    },
  },
  {
    day: 2,
    phaseId: 'phase-1-java-fundamentals',
    title: 'Variables, Data Types, Casting, Operators & I/O',
    phase: 'Concept & Pattern',
    subTopics: [
      'Variables and 8 primitive data types (byte, short, int, long, float, double, char, boolean)',
      'Implicit widening vs explicit narrowing type casting',
      'Arithmetic, relational, logical, assignment, and bitwise/ternary operators',
      'Console Input/Output using Scanner, System.out.print/println, and BufferedReader',
    ],
    practiceNote:
      'Practice Scanner input parsing and safe int/long casting in Java, then solve Add Two Integers (#2235).',
    problem: {
      title: 'Add Two Integers',
      titleSlug: 'add-two-integers',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/add-two-integers/',
    },
  },
  {
    day: 3,
    phaseId: 'phase-1-java-fundamentals',
    title: 'Conditional Statements — if, else-if, switch',
    phase: 'Concept & Pattern',
    subTopics: [
      'if, else, and else-if branch chaining and order of conditions',
      'switch statements, break fall-through prevention, and Java enhanced switch expressions',
      'Modulo (%) divisibility checks and parity branching',
    ],
    practiceNote:
      'Focus problems: Fizz Buzz (#412) and Number of Steps to Reduce a Number to Zero (#1342) using clean if/else-if and switch patterns.',
    problem: {
      title: 'Fizz Buzz',
      titleSlug: 'fizz-buzz',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/fizz-buzz/',
    },
  },
  {
    day: 4,
    phaseId: 'phase-1-java-fundamentals',
    title: 'Loops — for, while, do-while',
    phase: 'Concept & Pattern',
    subTopics: [
      'for, while, do-while, and enhanced for-each loops',
      'Digit extraction (% 10) and reduction (/ 10) patterns',
      'Loop termination invariants and int overflow guards (Integer.MAX_VALUE / MIN_VALUE)',
    ],
    practiceNote:
      'Focus problems: Palindrome Number (#9) and Reverse Integer (#7) using while-loop digit extraction with overflow checks.',
    problem: {
      title: 'Palindrome Number',
      titleSlug: 'palindrome-number',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/palindrome-number/',
    },
  },
  {
    day: 5,
    phaseId: 'phase-1-java-fundamentals',
    title: 'Methods, Parameters, Return Types, Overloading & Scope',
    phase: 'Concept & Pattern',
    subTopics: [
      'Method declaration, parameters, return types, and Java pass-by-value semantics',
      'Method overloading (signature resolution by parameter types/count)',
      'Variable scope: local, block, method parameters, and class/static fields',
    ],
    practiceNote:
      'Write modular helper methods and overloaded utilities in Java, then solve Subtract the Product and Sum of Digits of an Integer (#1281).',
    problem: {
      title: 'Subtract the Product and Sum of Digits of an Integer',
      titleSlug: 'subtract-the-product-and-sum-of-digits-of-an-integer',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/subtract-the-product-and-sum-of-digits-of-an-integer/',
    },
  },
  {
    day: 6,
    phaseId: 'phase-1-java-fundamentals',
    title: 'Arrays — Declaration, Traversal, Insertion, Deletion & Updating',
    phase: 'Concept & Pattern',
    subTopics: [
      '1D array declaration, static initialization, heap allocation, and .length property',
      'Forward and backward array traversal without off-by-one bounds bugs',
      'Simulating insertion, deletion (element shifting), and in-place updating in fixed arrays',
    ],
    practiceNote:
      'Implement manual array insertion, deletion shifting, and updates in Java, then solve Shuffle the Array (#1470).',
    problem: {
      title: 'Shuffle the Array',
      titleSlug: 'shuffle-the-array',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/shuffle-the-array/',
    },
  },
  {
    day: 7,
    phaseId: 'phase-1-java-fundamentals',
    title: 'Array Problems — Running Sum, Wealth & Move Zeroes',
    phase: 'Core Practice',
    subTopics: [
      'Cumulative 1D running sum accumulation',
      'Row-wise 2D array summation and max tracking',
      'In-place array compaction preserving relative non-zero order',
    ],
    practiceNote:
      'Focus problems: Running Sum of 1d Array (#1480), Richest Customer Wealth (#1672), and Move Zeroes (#283).',
    problem: {
      title: 'Running Sum of 1d Array',
      titleSlug: 'running-sum-of-1d-array',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/running-sum-of-1d-array/',
    },
  },
  {
    day: 8,
    phaseId: 'phase-1-java-fundamentals',
    title: 'Strings — String, StringBuilder, Immutability & Methods',
    phase: 'Concept & Pattern',
    subTopics: [
      'Java String Pool, immutability, and why == differs from .equals()',
      'Mutable StringBuilder (append, insert, reverse, deleteCharAt, toString)',
      'Core String methods: charAt, length, substring, indexOf, split, toCharArray, trim',
    ],
    practiceNote:
      'Compare repeated + concatenation vs StringBuilder in Java loops, then solve Defanging an IP Address (#1108).',
    problem: {
      title: 'Defanging an IP Address',
      titleSlug: 'defanging-an-ip-address',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/defanging-an-ip-address/',
    },
  },
  {
    day: 9,
    phaseId: 'phase-1-java-fundamentals',
    title: 'String Problems — Anagram, Palindrome & Reverse String',
    phase: 'Core Practice',
    subTopics: [
      '26-letter frequency counting vs character sorting for anagrams',
      'Alphanumeric filtering and Character.toLowerCase() palindrome checking',
      'In-place char[] two-pointer reversal',
    ],
    practiceNote:
      'Focus problems: Valid Anagram (#242), Valid Palindrome (#125), and Reverse String (#344).',
    problem: {
      title: 'Valid Anagram',
      titleSlug: 'valid-anagram',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/valid-anagram/',
    },
  },
  {
    day: 10,
    phaseId: 'phase-1-java-fundamentals',
    title: 'OOP Fundamentals — Classes, Constructors & 4 Pillars',
    phase: 'Concept & Pattern',
    subTopics: [
      'Classes, objects, this keyword, default and parameterized constructors',
      'Encapsulation (private fields, getters/setters) and Inheritance (extends, super)',
      'Polymorphism (compile-time overloading vs runtime overriding) and Abstraction (abstract classes & interfaces)',
    ],
    practiceNote:
      'Build clean Java classes modeling encapsulation, inheritance, polymorphism, and abstraction, then solve Design Parking System (#1603).',
    problem: {
      title: 'Design Parking System',
      titleSlug: 'design-parking-system',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/design-parking-system/',
    },
    isPhaseAssessment: true,
  },

  // =========================================================================
  // PHASE 2 — Arrays and Problem-Solving Patterns (Days 11–25)
  // =========================================================================
  {
    day: 11,
    phaseId: 'phase-2-arrays-patterns',
    title: 'Time & Space Complexity — Big O, Omega & Theta',
    phase: 'Concept & Pattern',
    subTopics: [
      'Asymptotic notations: Big O (upper bound), Big Omega (lower bound), Big Theta (tight bound)',
      'Best, average, and worst-case runtime analysis',
      'Constraint-to-complexity mapping (10^8 ops/sec rule: O(n), O(n log n), O(n^2)) and auxiliary space',
    ],
    practiceNote:
      'Analyze nested vs single-pass loops and recursive stack space, then solve Kids With the Greatest Number of Candies (#1431) in O(n) time.',
    problem: {
      title: 'Kids With the Greatest Number of Candies',
      titleSlug: 'kids-with-the-greatest-number-of-candies',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/kids-with-the-greatest-number-of-candies/',
    },
  },
  {
    day: 12,
    phaseId: 'phase-2-arrays-patterns',
    title: 'Array Operations — Min/Max, Second Largest & Frequency Counting',
    phase: 'Concept & Pattern',
    subTopics: [
      'Single-pass minimum and maximum element tracking',
      'Finding second largest distinct element in one pass without sorting',
      'Fixed-range frequency arrays vs counting pairs in arrays',
    ],
    practiceNote:
      'Implement min/max and second-largest scans in Java, then solve Number of Good Pairs (#1512) using frequency counting.',
    problem: {
      title: 'Number of Good Pairs',
      titleSlug: 'number-of-good-pairs',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/number-of-good-pairs/',
    },
  },
  {
    day: 13,
    phaseId: 'phase-2-arrays-patterns',
    title: 'Two Pointers — Opposite-Direction Pointers',
    phase: 'Concept & Pattern',
    subTopics: [
      'Converging left=0 and right=n-1 pointers on sorted arrays',
      'Monotonic pointer shrinking criteria and greedy height discard invariant',
      'Avoiding O(n^2) brute-force pairs with O(n) / O(1) space sweeps',
    ],
    practiceNote:
      'Focus problems: Two Sum II - Input Array Is Sorted (#167) and Container With Most Water (#11).',
    problem: {
      title: 'Two Sum II - Input Array Is Sorted',
      titleSlug: 'two-sum-ii-input-array-is-sorted',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/',
    },
  },
  {
    day: 14,
    phaseId: 'phase-2-arrays-patterns',
    title: 'Two Pointers — Same-Direction Pointers',
    phase: 'Concept & Pattern',
    subTopics: [
      'Slow-write and fast-read same-direction pointer pattern',
      'In-place array deduplication and element filtering in O(1) extra space',
      'Maintaining sorted prefix invariants',
    ],
    practiceNote:
      'Focus problems: Remove Duplicates from Sorted Array (#26) and Remove Element (#27).',
    problem: {
      title: 'Remove Duplicates from Sorted Array',
      titleSlug: 'remove-duplicates-from-sorted-array',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/remove-duplicates-from-sorted-array/',
    },
  },
  {
    day: 15,
    phaseId: 'phase-2-arrays-patterns',
    title: 'Prefix Sum Fundamentals',
    phase: 'Concept & Pattern',
    subTopics: [
      'Precomputing cumulative prefix sums for O(1) range sum queries',
      'Zero-indexed vs 1-indexed padded prefix arrays (prefix[r+1] - prefix[l])',
      'Equilibrium / pivot index equality checks using leftSum and totalSum',
    ],
    practiceNote:
      'Focus problems: Range Sum Query - Immutable (#303) and Find Pivot Index (#724).',
    problem: {
      title: 'Range Sum Query - Immutable',
      titleSlug: 'range-sum-query-immutable',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/range-sum-query-immutable/',
    },
  },
  {
    day: 16,
    phaseId: 'phase-2-arrays-patterns',
    title: 'Prefix Sum Advanced',
    phase: 'Concept & Pattern',
    subTopics: [
      'Prefix Sum + HashMap counting for arbitrary arrays including negatives',
      'Why prefixCount.put(0, 1) handles prefix-from-zero subarrays',
      'Left/Right prefix-suffix products in O(1) extra space (without division)',
    ],
    practiceNote:
      'Focus problems: Subarray Sum Equals K (#560) and Product of Array Except Self (#238).',
    problem: {
      title: 'Subarray Sum Equals K',
      titleSlug: 'subarray-sum-equals-k',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/subarray-sum-equals-k/',
    },
  },
  {
    day: 17,
    phaseId: 'phase-2-arrays-patterns',
    title: 'HashSet — Implementation, Add, Remove & Contains',
    phase: 'Concept & Pattern',
    subTopics: [
      'HashSet internal HashMap backing and O(1) average add/remove/contains',
      'equals() and hashCode() contract in Java collections',
      'Deduplicating streams and computing O(n) set intersections',
    ],
    practiceNote:
      'Focus problems: Contains Duplicate (#217) and Intersection of Two Arrays (#349).',
    problem: {
      title: 'Contains Duplicate',
      titleSlug: 'contains-duplicate',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/contains-duplicate/',
    },
  },
  {
    day: 18,
    phaseId: 'phase-2-arrays-patterns',
    title: 'HashMap — Hashing, Buckets, Collisions & Frequency Counting',
    phase: 'Concept & Pattern',
    subTopics: [
      'Hash functions, bucket arrays, key-value mapping, get, put, remove, getOrDefault',
      'Handling collisions and frequency map patterns',
      'Complement lookup before insertion in Two Sum',
    ],
    practiceNote:
      'Focus problems: Two Sum (#1) and First Unique Character in a String (#387).',
    problem: {
      title: 'Two Sum',
      titleSlug: 'two-sum',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/two-sum/',
    },
  },
  {
    day: 19,
    phaseId: 'phase-2-arrays-patterns',
    title: 'HashMap Advanced — Chaining, Linear Probing, Load Factor & Resizing',
    phase: 'Concept & Pattern',
    subTopics: [
      'Separate chaining (linked list / red-black tree bins in Java 8+) vs open addressing (linear probing)',
      'Load factor (0.75 default), capacity doubling, and rehashing cost (amortized O(1))',
      'Implementing custom bucket-based HashMap operations cleanly',
    ],
    practiceNote:
      'Design a collision-safe HashMap from scratch with chaining/probing and resizing concepts, then solve Design HashMap (#706).',
    problem: {
      title: 'Design HashMap',
      titleSlug: 'design-hashmap',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/design-hashmap/',
    },
  },
  {
    day: 20,
    phaseId: 'phase-2-arrays-patterns',
    title: 'Fixed-Size Sliding Window',
    phase: 'Concept & Pattern',
    subTopics: [
      'Fixed-window invariant: add incoming right element, subtract outgoing left element',
      'Converting O(n*k) subarray recalculation into O(n) rolling sum/average',
      'Solving Maximum Sum Subarray of Size K and Maximum Average Subarray I (#643)',
    ],
    practiceNote:
      'Focus problems: Maximum Average Subarray I (#643) and Maximum Sum Subarray of Size K (core fixed-window template).',
    problem: {
      title: 'Maximum Average Subarray I',
      titleSlug: 'maximum-average-subarray-i',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/maximum-average-subarray-i/',
    },
  },
  {
    day: 21,
    phaseId: 'phase-2-arrays-patterns',
    title: 'Variable-Size Sliding Window',
    phase: 'Concept & Pattern',
    subTopics: [
      'Expand right pointer to include elements, shrink left pointer while window violates/satisfies condition',
      'Tracking character last-seen indices or window frequencies',
      'Longest valid window vs shortest valid window templates',
    ],
    practiceNote:
      'Focus problems: Longest Substring Without Repeating Characters (#3) and Minimum Size Subarray Sum (#209).',
    problem: {
      title: 'Longest Substring Without Repeating Characters',
      titleSlug: 'longest-substring-without-repeating-characters',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
    },
  },
  {
    day: 22,
    phaseId: 'phase-2-arrays-patterns',
    title: 'Advanced Sliding Window',
    phase: 'Concept & Pattern',
    subTopics: [
      'Matching fixed character frequency counts with matched-counter optimization',
      'At-most-K distinct elements sliding window state management',
      'Amortized O(n) pointer movement proof',
    ],
    practiceNote:
      'Focus problems: Permutation in String (#567) and Fruit Into Baskets (#904).',
    problem: {
      title: 'Permutation in String',
      titleSlug: 'permutation-in-string',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/permutation-in-string/',
    },
  },
  {
    day: 23,
    phaseId: 'phase-2-arrays-patterns',
    title: "Kadane's Algorithm",
    phase: 'Concept & Pattern',
    subTopics: [
      'Extending current subarray vs starting fresh at nums[i] (all-negative safety)',
      'Handling negative-number sign flips in Maximum Product Subarray with curMax and curMin',
      'O(n) time / O(1) space linear subarray optimization',
    ],
    practiceNote:
      'Focus problems: Maximum Subarray (#53) and Maximum Product Subarray (#152).',
    problem: {
      title: 'Maximum Subarray',
      titleSlug: 'maximum-subarray',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/maximum-subarray/',
    },
  },
  {
    day: 24,
    phaseId: 'phase-2-arrays-patterns',
    title: 'Matrix and 2D Arrays',
    phase: 'Concept & Pattern',
    subTopics: [
      'Row-major traversal, primary & secondary diagonal indices (i == j, i + j == n - 1)',
      'In-place zero propagation markers using first row and first column in O(1) space',
      'Preventing premature overwrite corruption during matrix scans',
    ],
    practiceNote:
      'Focus problems: Matrix Diagonal Sum (#1572) and Set Matrix Zeroes (#73).',
    problem: {
      title: 'Matrix Diagonal Sum',
      titleSlug: 'matrix-diagonal-sum',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/matrix-diagonal-sum/',
    },
  },
  {
    day: 25,
    phaseId: 'phase-2-arrays-patterns',
    title: 'Matrix Advanced & Phase 2 Assessment',
    phase: 'Revision & Quiz',
    subTopics: [
      'Boundary shrinking (top, bottom, left, right) spiral matrix traversal',
      'In-place 90-degree clockwise rotation via Transpose + Row Reversal',
      'Phase 2 timed check across Arrays, Two Pointers, Prefix Sum, Hashing & Sliding Window',
    ],
    practiceNote:
      'Focus problems: Spiral Matrix (#54) and Rotate Image (#48), followed by a Phase 2 pattern-recognition self-check.',
    problem: {
      title: 'Spiral Matrix',
      titleSlug: 'spiral-matrix',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/spiral-matrix/',
    },
    isPhaseAssessment: true,
  },

  // =========================================================================
  // PHASE 3 — Searching and Sorting (Days 26–35)
  // =========================================================================
  {
    day: 26,
    phaseId: 'phase-3-searching-sorting',
    title: 'Linear Search & Binary Search Fundamentals',
    phase: 'Concept & Pattern',
    subTopics: [
      'Linear Search O(n) vs Binary Search O(log n) sorted prerequisite',
      'Overflow-safe midpoint `lo + (hi - lo) / 2` and termination guarantees',
      'Choosing closed `[lo, hi]` vs half-open `[lo, hi)` bounds cleanly',
    ],
    practiceNote:
      'Focus problem: Binary Search (#704) plus dry-running target present/absent trace tables.',
    problem: {
      title: 'Binary Search',
      titleSlug: 'binary-search',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/binary-search/',
    },
  },
  {
    day: 27,
    phaseId: 'phase-3-searching-sorting',
    title: 'Binary Search — Iterative vs Recursive',
    phase: 'Concept & Pattern',
    subTopics: [
      'Iterative O(1) space vs Recursive O(log n) stack frame implementation',
      'Finding exact insertion index when target does not exist',
      'Minimizing API calls in FFFTTTT monotonic boundary detection',
    ],
    practiceNote:
      'Focus problems: Search Insert Position (#35) and First Bad Version (#278).',
    problem: {
      title: 'Search Insert Position',
      titleSlug: 'search-insert-position',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/search-insert-position/',
    },
  },
  {
    day: 28,
    phaseId: 'phase-3-searching-sorting',
    title: 'First & Last Occurrence, Lower Bound & Upper Bound',
    phase: 'Concept & Pattern',
    subTopics: [
      'Lower bound (first index >= target) vs Upper bound (first index > target)',
      'Left-biased and right-biased binary searches for duplicate elements',
      'Counting element occurrences in O(log n)',
    ],
    practiceNote:
      'Focus problem: Find First and Last Position of Element in Sorted Array (#34) using clean lower/upper bound helpers.',
    problem: {
      title: 'Find First and Last Position of Element in Sorted Array',
      titleSlug: 'find-first-and-last-position-of-element-in-sorted-array',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/',
    },
  },
  {
    day: 29,
    phaseId: 'phase-3-searching-sorting',
    title: 'Binary Search on Answer',
    phase: 'Concept & Pattern',
    subTopics: [
      'Identifying monotonic feasibility predicates on hidden answer ranges [minAns, maxAns]',
      'Writing greedy `canComplete(candidate)` validators in O(n)',
      'Computing total runtime O(n log(maxAns - minAns))',
    ],
    practiceNote:
      'Focus problems: Koko Eating Bananas (#875) and Capacity To Ship Packages Within D Days (#1011).',
    problem: {
      title: 'Koko Eating Bananas',
      titleSlug: 'koko-eating-bananas',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/koko-eating-bananas/',
    },
  },
  {
    day: 30,
    phaseId: 'phase-3-searching-sorting',
    title: 'Rotated Sorted Array',
    phase: 'Concept & Pattern',
    subTopics: [
      'Key invariant: at least one half (`[lo..mid]` or `[mid..hi]`) is always strictly sorted',
      'Checking whether target falls inside the sorted half before discarding',
      'Finding minimum/pivot index in a rotated sorted array',
    ],
    practiceNote:
      'Focus problems: Search in Rotated Sorted Array (#33) and Find Minimum in Rotated Sorted Array (#153).',
    problem: {
      title: 'Search in Rotated Sorted Array',
      titleSlug: 'search-in-rotated-sorted-array',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/',
    },
  },
  {
    day: 31,
    phaseId: 'phase-3-searching-sorting',
    title: 'Bubble Sort, Selection Sort & Insertion Sort',
    phase: 'Concept & Pattern',
    subTopics: [
      'Bubble Sort (adjacent swaps + early sorted exit), Selection Sort (min swap per pass), Insertion Sort (adaptive nearly-sorted shift)',
      'Best/Average/Worst time complexities, in-place O(1) space, and stability comparisons',
      'Why Arrays.sort() / TimSort favors insertion sort on tiny subarrays',
    ],
    practiceNote:
      'Code Bubble, Selection, and Insertion Sort in Java from scratch, trace stability, then solve Height Checker (#1051).',
    problem: {
      title: 'Height Checker',
      titleSlug: 'height-checker',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/height-checker/',
    },
  },
  {
    day: 32,
    phaseId: 'phase-3-searching-sorting',
    title: 'Merge Sort — Divide and Conquer & Complexity',
    phase: 'Concept & Pattern',
    subTopics: [
      'Divide-and-conquer recursion tree (log n depth, n work per level)',
      'Two-pointer linear merge helper preserving stability (<= from left half)',
      'Time O(n log n) worst-case guarantee and O(n) auxiliary merge space',
    ],
    practiceNote:
      'Implement top-down Merge Sort from scratch in Java without built-in Arrays.sort, then solve Sort an Array (#912).',
    problem: {
      title: 'Sort an Array',
      titleSlug: 'sort-an-array',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/sort-an-array/',
    },
  },
  {
    day: 33,
    phaseId: 'phase-3-searching-sorting',
    title: 'Quick Sort — Partitioning & Implementation',
    phase: 'Concept & Pattern',
    subTopics: [
      'Lomuto vs Hoare partitioning around a pivot',
      'Average O(n log n) vs worst-case O(n^2) sorted-input pitfall and randomized pivot fix',
      'In-place O(log n) average stack space vs Merge Sort stability',
    ],
    practiceNote:
      'Implement Quick Sort partitioning cleanly in Java and apply two-way partitioning to Sort Array By Parity (#905).',
    problem: {
      title: 'Sort Array By Parity',
      titleSlug: 'sort-array-by-parity',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/sort-array-by-parity/',
    },
  },
  {
    day: 34,
    phaseId: 'phase-3-searching-sorting',
    title: 'Sorting Applications',
    phase: 'Concept & Pattern',
    subTopics: [
      'Dutch National Flag 3-way partitioning (`low`, `mid`, `high`) in single O(n) pass',
      'Custom Comparator lambda sorting (`Integer.compare`) for 2D interval arrays',
      'Merging overlapping intervals greedily after start-time sort',
    ],
    practiceNote:
      'Focus problems: Sort Colors (#75) and Merge Intervals (#56).',
    problem: {
      title: 'Sort Colors',
      titleSlug: 'sort-colors',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/sort-colors/',
    },
  },
  {
    day: 35,
    phaseId: 'phase-3-searching-sorting',
    title: 'Searching & Sorting Assessment',
    phase: 'Revision & Quiz',
    subTopics: [
      'Timed mixed questions combining Binary Search, Rotated Arrays, BS on Answer & Custom Sorting',
      'Index flattening (`mid / cols`, `mid % cols`) for sorted 2D matrices',
      'Edge-case checklist: empty arrays, single element, duplicates, integer overflow',
    ],
    practiceNote:
      'Complete a timed mixed Searching & Sorting assessment anchored by Search a 2D Matrix (#74) plus review of Days 26–34.',
    problem: {
      title: 'Search a 2D Matrix',
      titleSlug: 'search-a-2d-matrix',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/search-a-2d-matrix/',
    },
    isPhaseAssessment: true,
  },

  // =========================================================================
  // PHASE 4 — Recursion and Linear Data Structures (Days 36–50)
  // =========================================================================
  {
    day: 36,
    phaseId: 'phase-4-recursion-linear-ds',
    title: 'Recursion Fundamentals — Base Case, Recursive Case & Call Stack',
    phase: 'Concept & Pattern',
    subTopics: [
      'Anatomy of recursion: terminating base case + smaller self-similar subproblem',
      'Tracing stack frames (push on call, pop on return) and StackOverflowError causes',
      'Thinking inductively: trust the recursive leap of faith',
    ],
    practiceNote:
      'Draw call stack frames for recursive trace examples in Java, then solve Power of Two (#231) recursively.',
    problem: {
      title: 'Power of Two',
      titleSlug: 'power-of-two',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/power-of-two/',
    },
  },
  {
    day: 37,
    phaseId: 'phase-4-recursion-linear-ds',
    title: 'Recursion Problems — Factorial, Sum of Digits, Reverse & Power',
    phase: 'Core Practice',
    subTopics: [
      'Factorial and sum of digits recursive relations',
      'Recursive string reversal and fast binary exponentiation (`x^n` in O(log n))',
      'Handling negative exponents (`n = Integer.MIN_VALUE`) cleanly with `long`',
    ],
    practiceNote:
      'Write recursive Java solutions for factorial, digit sum, reverse string, and fast power, then solve Pow(x, n) (#50).',
    problem: {
      title: 'Pow(x, n)',
      titleSlug: 'powx-n',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/powx-n/',
    },
  },
  {
    day: 38,
    phaseId: 'phase-4-recursion-linear-ds',
    title: 'Recursion on Arrays and Strings',
    phase: 'Core Practice',
    subTopics: [
      'Passing index/left-right bounds down recursive calls over arrays and char[]',
      'Multi-branch recursion trees and noticing overlapping Fibonacci calls',
      'Exponential O(2^n) vs linear O(n) call-stack depth distinction',
    ],
    practiceNote:
      'Focus problems: Fibonacci Number (#509) and Reverse String (#344) implemented recursively.',
    problem: {
      title: 'Fibonacci Number',
      titleSlug: 'fibonacci-number',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/fibonacci-number/',
    },
  },
  {
    day: 39,
    phaseId: 'phase-4-recursion-linear-ds',
    title: 'Recursion Patterns — Subsequences & Subsets',
    phase: 'Concept & Pattern',
    subTopics: [
      'Take / Do-Not-Take binary decision tree generating 2^n subsets/subsequences',
      'Iterative loop backtracking starting from index `idx` and snapshotting paths',
      'Handling duplicates via sorting + skipping `i > start && nums[i] == nums[i - 1]`',
    ],
    practiceNote:
      'Focus problems: Subsets (#78) and Subsets II (#90).',
    problem: {
      title: 'Subsets',
      titleSlug: 'subsets',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/subsets/',
    },
  },
  {
    day: 40,
    phaseId: 'phase-4-recursion-linear-ds',
    title: 'Backtracking Fundamentals',
    phase: 'Concept & Pattern',
    subTopics: [
      'Choose -> Explore -> Undo state restoration template',
      'Tracking `used[]` booleans in Permutations vs `start` index with reuse in Combination Sum',
      'Pruning infeasible branches early when remaining target < 0',
    ],
    practiceNote:
      'Focus problems: Permutations (#46) and Combination Sum (#39).',
    problem: {
      title: 'Permutations',
      titleSlug: 'permutations',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/permutations/',
    },
  },
  {
    day: 41,
    phaseId: 'phase-4-recursion-linear-ds',
    title: 'Linked List Fundamentals — Nodes, Head, Tail, Insertion & Deletion',
    phase: 'Concept & Pattern',
    subTopics: [
      'Singly & doubly ListNode pointer structure in Java',
      'Traversal, insertion at head/tail/index, and deletion with prev pointer rewiring',
      'Sentinel dummy node technique eliminating null-head corner cases',
    ],
    practiceNote:
      'Implement a full Singly Linked List in Java supporting get, addAtHead, addAtTail, addAtIndex, and deleteAtIndex via Design Linked List (#707).',
    problem: {
      title: 'Design Linked List',
      titleSlug: 'design-linked-list',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/design-linked-list/',
    },
  },
  {
    day: 42,
    phaseId: 'phase-4-recursion-linear-ds',
    title: 'Linked List Operations — Reverse & Middle',
    phase: 'Concept & Pattern',
    subTopics: [
      'Iterative 3-pointer (`prev`, `curr`, `nextTemp`) reversal and recursive reversal',
      'Tortoise-and-Hare single-pass middle node discovery (`fast != null && fast.next != null`)',
      'Handling even-length second-middle convention cleanly',
    ],
    practiceNote:
      'Focus problems: Reverse Linked List (#206) and Middle of the Linked List (#876).',
    problem: {
      title: 'Reverse Linked List',
      titleSlug: 'reverse-linked-list',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/reverse-linked-list/',
    },
  },
  {
    day: 43,
    phaseId: 'phase-4-recursion-linear-ds',
    title: 'Fast and Slow Pointers',
    phase: 'Concept & Pattern',
    subTopics: [
      "Floyd's Tortoise & Hare cycle detection invariant",
      'Mathematical proof for resetting slow = head to locate exact cycle entry node',
      'Guarding fast.next before fast.next.next to prevent NullPointerException',
    ],
    practiceNote:
      'Focus problems: Linked List Cycle (#141) and Linked List Cycle II (#142).',
    problem: {
      title: 'Linked List Cycle',
      titleSlug: 'linked-list-cycle',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/linked-list-cycle/',
    },
  },
  {
    day: 44,
    phaseId: 'phase-4-recursion-linear-ds',
    title: 'Linked List Advanced',
    phase: 'Core Practice',
    subTopics: [
      'Dummy-tail splicing for Merge Two Sorted Lists in O(1) extra space',
      'Two-pointer n-gap window to delete Nth Node From End in one pass',
      'Preserving list integrity without mutating unintended references',
    ],
    practiceNote:
      'Focus problems: Merge Two Sorted Lists (#21) and Remove Nth Node From End of List (#19).',
    problem: {
      title: 'Merge Two Sorted Lists',
      titleSlug: 'merge-two-sorted-lists',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/merge-two-sorted-lists/',
    },
  },
  {
    day: 45,
    phaseId: 'phase-4-recursion-linear-ds',
    title: 'Stack Fundamentals — Array & ArrayDeque Implementation',
    phase: 'Concept & Pattern',
    subTopics: [
      'LIFO discipline: push, pop, peek, isEmpty in O(1)',
      'Building a Stack with a fixed/dynamic array and via `Deque<Integer> = new ArrayDeque<>()`',
      'Why Java prefers ArrayDeque over legacy synchronized java.util.Stack',
    ],
    practiceNote:
      'Implement an array-backed Stack and ArrayDeque solution, then solve Baseball Game (#682).',
    problem: {
      title: 'Baseball Game',
      titleSlug: 'baseball-game',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/baseball-game/',
    },
  },
  {
    day: 46,
    phaseId: 'phase-4-recursion-linear-ds',
    title: 'Stack Problems — Valid Parentheses & Min Stack',
    phase: 'Concept & Pattern',
    subTopics: [
      'Bracket nesting matching and leftover-stack check at termination',
      'O(1) getMin() invariant using paired min-history or auxiliary min-stack',
      'Safeguarding empty stack peek/pop calls',
    ],
    practiceNote:
      'Focus problems: Valid Parentheses (#20) and Min Stack (#155).',
    problem: {
      title: 'Valid Parentheses',
      titleSlug: 'valid-parentheses',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/valid-parentheses/',
    },
  },
  {
    day: 47,
    phaseId: 'phase-4-recursion-linear-ds',
    title: 'Monotonic Stack',
    phase: 'Concept & Pattern',
    subTopics: [
      'Maintaining monotonic decreasing stack of waiting array indices',
      'Resolving next greater / warmer element distance `(i - idx)` upon pop',
      'Amortized O(n) proof: every element pushed and popped at most once',
    ],
    practiceNote:
      'Focus problems: Daily Temperatures (#739) and Next Greater Element I (#496).',
    problem: {
      title: 'Daily Temperatures',
      titleSlug: 'daily-temperatures',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/daily-temperatures/',
    },
  },
  {
    day: 48,
    phaseId: 'phase-4-recursion-linear-ds',
    title: 'Queue, Deque & Circular Queue Implementation',
    phase: 'Concept & Pattern',
    subTopics: [
      'FIFO Queue operations: offer, poll, peek and Deque double-ended operations',
      'Modulo wrap-around `(rear + 1) % capacity` and empty/full tracking in Circular Queue',
      'Choosing ArrayDeque vs LinkedList in Java',
    ],
    practiceNote:
      'Implement a ring-buffer Circular Queue from scratch with Design Circular Queue (#622).',
    problem: {
      title: 'Design Circular Queue',
      titleSlug: 'design-circular-queue',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/design-circular-queue/',
    },
  },
  {
    day: 49,
    phaseId: 'phase-4-recursion-linear-ds',
    title: 'Queue Problems',
    phase: 'Core Practice',
    subTopics: [
      'Evicting expired timestamps `< t - 3000` with a sliding FIFO Queue',
      'Simulating LIFO stack push/pop ordering using Queue rotation',
      'Amortized O(1) vs O(n) trade-offs between Queue/Stack adapters',
    ],
    practiceNote:
      'Focus problems: Number of Recent Calls (#933) and Implement Stack using Queues (#225).',
    problem: {
      title: 'Number of Recent Calls',
      titleSlug: 'number-of-recent-calls',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/number-of-recent-calls/',
    },
  },
  {
    day: 50,
    phaseId: 'phase-4-recursion-linear-ds',
    title: 'Phase 4 Assessment — Linked List, Stack, Queue & Recursion',
    phase: 'Revision & Quiz',
    subTopics: [
      'Timed mixed problem-solving across Recursion, Backtracking, Linked Lists, Stacks & Queues',
      'In-stack / out-stack amortized O(1) Queue simulation',
      'Identifying pointer corruption, stack underflow, and missing base cases under time pressure',
    ],
    practiceNote:
      'Complete the Phase 4 mixed assessment featuring Implement Queue using Stacks (#232) and timed drills from Days 36–49.',
    problem: {
      title: 'Implement Queue using Stacks',
      titleSlug: 'implement-queue-using-stacks',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/implement-queue-using-stacks/',
    },
    isPhaseAssessment: true,
  },

  // =========================================================================
  // PHASE 5 — Trees, BST and Heaps (Days 51–65)
  // =========================================================================
  {
    day: 51,
    phaseId: 'phase-5-trees-bst-heaps',
    title: 'Binary Trees — Terminology, Structure, Height & Depth',
    phase: 'Concept & Pattern',
    subTopics: [
      'Root, parent, child, sibling, leaf nodes, subtrees, depth vs height',
      'Full, complete, perfect, balanced, and skewed binary tree bounds',
      'TreeNode structure and recursive decomposition intuition',
    ],
    practiceNote:
      'Model TreeNode in Java, trace node depth/height definitions, and solve Binary Tree Preorder Traversal (#144).',
    problem: {
      title: 'Binary Tree Preorder Traversal',
      titleSlug: 'binary-tree-preorder-traversal',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/binary-tree-preorder-traversal/',
    },
  },
  {
    day: 52,
    phaseId: 'phase-5-trees-bst-heaps',
    title: 'Tree Traversals — Preorder, Inorder & Postorder',
    phase: 'Concept & Pattern',
    subTopics: [
      'DFS traversal orders: Preorder (Root-L-R), Inorder (L-Root-R), Postorder (L-R-Root)',
      'Recursive DFS vs iterative stack-based traversal mechanics',
      'When each order applies (copy/serialize, sorted BST read, bottom-up delete/compute)',
    ],
    practiceNote:
      'Implement recursive and iterative Preorder, Inorder (#94), and Postorder (#145) traversals in Java.',
    problem: {
      title: 'Binary Tree Inorder Traversal',
      titleSlug: 'binary-tree-inorder-traversal',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/binary-tree-inorder-traversal/',
    },
  },
  {
    day: 53,
    phaseId: 'phase-5-trees-bst-heaps',
    title: 'Level Order Traversal Using BFS & Queue',
    phase: 'Concept & Pattern',
    subTopics: [
      'Breadth-First Search floor-by-floor grouping using `queue.size()` snapshots',
      'Time O(n) and worst-case O(n) width queue space',
      'Adapting BFS snapshots for right-side views and depth counts',
    ],
    practiceNote:
      'Focus problem: Binary Tree Level Order Traversal (#102) using Queue level snapshots.',
    problem: {
      title: 'Binary Tree Level Order Traversal',
      titleSlug: 'binary-tree-level-order-traversal',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
    },
  },
  {
    day: 54,
    phaseId: 'phase-5-trees-bst-heaps',
    title: 'Tree Properties — Maximum/Minimum Depth & Invert Tree',
    phase: 'Core Practice',
    subTopics: [
      'Post-order height computation `1 + max(left, right)` vs min-depth one-child trap',
      'Structural subtree pointer swapping in Invert Binary Tree',
      'Base cases when a node has only one non-null child',
    ],
    practiceNote:
      'Focus problems: Maximum Depth of Binary Tree (#104), Minimum Depth of Binary Tree (#111), and Invert Binary Tree (#226).',
    problem: {
      title: 'Maximum Depth of Binary Tree',
      titleSlug: 'maximum-depth-of-binary-tree',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/',
    },
  },
  {
    day: 55,
    phaseId: 'phase-5-trees-bst-heaps',
    title: 'Tree Problems — Same Tree, Symmetric Tree & Path Sum',
    phase: 'Core Practice',
    subTopics: [
      'Synchronized dual-tree structural and value equivalence DFS',
      'Mirror symmetry recursion (`left.left vs right.right`, `left.right vs right.left`)',
      'Root-to-leaf path sum checking only at leaf nodes (`left == null && right == null`)',
    ],
    practiceNote:
      'Focus problems: Same Tree (#100), Symmetric Tree (#101), and Path Sum (#112).',
    problem: {
      title: 'Same Tree',
      titleSlug: 'same-tree',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/same-tree/',
    },
  },
  {
    day: 56,
    phaseId: 'phase-5-trees-bst-heaps',
    title: 'Diameter & Balanced Binary Tree',
    phase: 'Concept & Pattern',
    subTopics: [
      'Single-pass O(n) post-order DFS combining subtree height return with global/sentinel update',
      'Updating longest path edges `leftH + rightH` at every node',
      'Returning `-1` imbalance sentinel to short-circuit height-balanced checks in O(n)',
    ],
    practiceNote:
      'Focus problems: Diameter of Binary Tree (#543) and Balanced Binary Tree (#110) without O(n^2) height recomputation.',
    problem: {
      title: 'Diameter of Binary Tree',
      titleSlug: 'diameter-of-binary-tree',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/diameter-of-binary-tree/',
    },
  },
  {
    day: 57,
    phaseId: 'phase-5-trees-bst-heaps',
    title: 'Lowest Common Ancestor & Right Side View',
    phase: 'Concept & Pattern',
    subTopics: [
      'Bottom-up LCA propagation: split node where both `left` and `right` return non-null',
      'Extracting rightmost node per level via BFS last index or right-first DFS (`depth == res.size()`)',
      'Time O(n) and recursion/queue space analysis',
    ],
    practiceNote:
      'Focus problems: Lowest Common Ancestor of a Binary Tree (#236) and Binary Tree Right Side View (#199).',
    problem: {
      title: 'Lowest Common Ancestor of a Binary Tree',
      titleSlug: 'lowest-common-ancestor-of-a-binary-tree',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/',
    },
  },
  {
    day: 58,
    phaseId: 'phase-5-trees-bst-heaps',
    title: 'Binary Search Tree — Properties, Searching & Insertion',
    phase: 'Concept & Pattern',
    subTopics: [
      'BST ordering invariant: entire left subtree < node.val < entire right subtree',
      'O(h) average O(log n) search and leaf-level recursive/iterative insertion',
      'Balanced vs skewed BST worst-case O(n) behavior',
    ],
    practiceNote:
      'Implement BST insert and search helpers in Java, then solve Insert into a Binary Search Tree (#701).',
    problem: {
      title: 'Insert into a Binary Search Tree',
      titleSlug: 'insert-into-a-binary-search-tree',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/insert-into-a-binary-search-tree/',
    },
  },
  {
    day: 59,
    phaseId: 'phase-5-trees-bst-heaps',
    title: 'BST Deletion, Validation & Min/Max',
    phase: 'Concept & Pattern',
    subTopics: [
      'Propagating strict 64-bit `(Long.MIN_VALUE, Long.MAX_VALUE)` range constraints for BST validation',
      'Finding BST minimum/maximum and handling 0, 1, or 2-child deletion via inorder successor',
      'Iterative O(h) BST search',
    ],
    practiceNote:
      'Focus problems: Validate Binary Search Tree (#98), Search in a Binary Search Tree (#700), and Delete Node in a BST (#450).',
    problem: {
      title: 'Validate Binary Search Tree',
      titleSlug: 'validate-binary-search-tree',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/validate-binary-search-tree/',
    },
  },
  {
    day: 60,
    phaseId: 'phase-5-trees-bst-heaps',
    title: 'BST Advanced — Kth Smallest & LCA of BST',
    phase: 'Concept & Pattern',
    subTopics: [
      'Inorder traversal yields sorted ascending order on any valid BST',
      'Early stopping iterative/recursive Inorder at count == k',
      'Exploiting BST ordering for O(h) time / O(1) space LCA split check',
    ],
    practiceNote:
      'Focus problems: Kth Smallest Element in a BST (#230) and Lowest Common Ancestor of a Binary Search Tree (#235).',
    problem: {
      title: 'Kth Smallest Element in a BST',
      titleSlug: 'kth-smallest-element-in-a-bst',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/',
    },
  },
  {
    day: 61,
    phaseId: 'phase-5-trees-bst-heaps',
    title: 'Heap Fundamentals — Min/Max Heap & Array Representation',
    phase: 'Concept & Pattern',
    subTopics: [
      'Complete binary tree order property for Min-Heap vs Max-Heap',
      '0-indexed array parent/child math: `parent=(i-1)/2`, `left=2i+1`, `right=2i+2`',
      'Streaming k-th extreme maintenance in O(log k) time',
    ],
    practiceNote:
      'Trace heap array index arithmetic in Java, then solve Kth Largest Element in a Stream (#703).',
    problem: {
      title: 'Kth Largest Element in a Stream',
      titleSlug: 'kth-largest-element-in-a-stream',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/kth-largest-element-in-a-stream/',
    },
  },
  {
    day: 62,
    phaseId: 'phase-5-trees-bst-heaps',
    title: 'Heapify Up/Down, Insertion, Deletion & Heap Sort',
    phase: 'Concept & Pattern',
    subTopics: [
      'Sift-up insertion and root-swap sift-down deletion in O(log n)',
      'Bottom-up O(n) Floyd heapify build proof',
      'In-place O(n log n) / O(1) extra space Heap Sort mechanics',
    ],
    practiceNote:
      'Code heapifyUp, heapifyDown, insert, extractMin, and Heap Sort manually in Java, then solve Relative Ranks (#506).',
    problem: {
      title: 'Relative Ranks',
      titleSlug: 'relative-ranks',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/relative-ranks/',
    },
  },
  {
    day: 63,
    phaseId: 'phase-5-trees-bst-heaps',
    title: 'Java PriorityQueue — offer, poll, peek & Comparators',
    phase: 'Concept & Pattern',
    subTopics: [
      'Java PriorityQueue default Min-Heap ordering vs `Comparator.reverseOrder()` Max-Heap',
      'Safe comparator design with `Integer.compare(b, a)` avoiding subtraction overflow',
      'Ordering custom pairs/coordinates inside capped heaps',
    ],
    practiceNote:
      'Master PriorityQueue offer/poll/peek and custom Comparators via K Closest Points to Origin (#973).',
    problem: {
      title: 'K Closest Points to Origin',
      titleSlug: 'k-closest-points-to-origin',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/k-closest-points-to-origin/',
    },
  },
  {
    day: 64,
    phaseId: 'phase-5-trees-bst-heaps',
    title: 'Heap Problems — Kth Largest & Last Stone Weight',
    phase: 'Core Practice',
    subTopics: [
      'O(n log k) Min-Heap of fixed size k vs sorting O(n log n)',
      'Repeated max-two extraction and difference re-insertion simulation',
      'Handling empty/single-element heap edge cases',
    ],
    practiceNote:
      'Focus problems: Kth Largest Element in an Array (#215) and Last Stone Weight (#1046).',
    problem: {
      title: 'Kth Largest Element in an Array',
      titleSlug: 'kth-largest-element-in-an-array',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/',
    },
  },
  {
    day: 65,
    phaseId: 'phase-5-trees-bst-heaps',
    title: 'Top K Frequent, Running Median & Phase 5 Assessment',
    phase: 'Revision & Quiz',
    subTopics: [
      'Frequency Map + capped Min-Heap / Bucket Sort O(n) Top-K extraction',
      'Dual-heap invariant (Max-Heap lower half, Min-Heap upper half, |sizes| <= 1) for O(log n) median',
      'Phase 5 assessment spanning Binary Trees, BSTs, and Heaps',
    ],
    practiceNote:
      'Focus problems: Top K Frequent Elements (#347) and Find Median from Data Stream (#295) as your Phase 5 assessment.',
    problem: {
      title: 'Top K Frequent Elements',
      titleSlug: 'top-k-frequent-elements',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/top-k-frequent-elements/',
    },
    isPhaseAssessment: true,
  },

  // =========================================================================
  // PHASE 6 — Advanced Patterns (Days 66–78)
  // =========================================================================
  {
    day: 66,
    phaseId: 'phase-6-advanced-patterns',
    title: 'Greedy Algorithms — Greedy Choice & Sorting-Based Greedy',
    phase: 'Concept & Pattern',
    subTopics: [
      'Greedy-choice property and exchange-argument proof intuition',
      'When sorting unlocks locally optimal choices vs when DP is required',
      'Sorting descending by unit value / ratio before filling capacity',
    ],
    practiceNote:
      'Verify greedy exchange reasoning on classic knapsack/fractional problems, then solve Maximum Units on a Truck (#1710).',
    problem: {
      title: 'Maximum Units on a Truck',
      titleSlug: 'maximum-units-on-a-truck',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/maximum-units-on-a-truck/',
    },
  },
  {
    day: 67,
    phaseId: 'phase-6-advanced-patterns',
    title: 'Greedy Problems — Assign Cookies & Lemonade Change',
    phase: 'Core Practice',
    subTopics: [
      'Two-pointer greedy matching on sorted greed vs cookie sizes',
      'Prioritizing higher-denomination change ($10+$5 before three $5 bills)',
      'Proving zero future regret for greedy bill selection',
    ],
    practiceNote:
      'Focus problems: Assign Cookies (#455) and Lemonade Change (#860).',
    problem: {
      title: 'Assign Cookies',
      titleSlug: 'assign-cookies',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/assign-cookies/',
    },
  },
  {
    day: 68,
    phaseId: 'phase-6-advanced-patterns',
    title: 'Jump Game I & II',
    phase: 'Concept & Pattern',
    subTopics: [
      'Tracking `maxReach` frontier greedily in O(n) time / O(1) space',
      'BFS-like implicit level window `[currentEnd, farthest]` for minimum jumps',
      'Converting O(n^2) DP reachability to O(n) greedy',
    ],
    practiceNote:
      'Focus problems: Jump Game (#55) and Jump Game II (#45).',
    problem: {
      title: 'Jump Game',
      titleSlug: 'jump-game',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/jump-game/',
    },
  },
  {
    day: 69,
    phaseId: 'phase-6-advanced-patterns',
    title: 'Interval Problems — Merge & Insert Intervals',
    phase: 'Concept & Pattern',
    subTopics: [
      'Three-phase split: strictly before, overlapping merge `[min(start), max(end)]`, strictly after',
      'Start-time sorting and contiguous merging invariants',
      'Handling empty lists and head/tail boundary insertions',
    ],
    practiceNote:
      'Focus problems: Merge Intervals (#56) and Insert Interval (#57).',
    problem: {
      title: 'Insert Interval',
      titleSlug: 'insert-interval',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/insert-interval/',
    },
  },
  {
    day: 70,
    phaseId: 'phase-6-advanced-patterns',
    title: 'Non-overlapping Intervals & Meeting Rooms II',
    phase: 'Concept & Pattern',
    subTopics: [
      'Activity selection: sorting by earliest end time maximizes compatible intervals',
      'Min-heap of active room end times vs chronological start/end two-pointer sweep',
      'Distinguishing removal count vs concurrent peak resource count',
    ],
    practiceNote:
      'Focus problems: Non-overlapping Intervals (#435) and Meeting Rooms II (#253).',
    problem: {
      title: 'Non-overlapping Intervals',
      titleSlug: 'non-overlapping-intervals',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/non-overlapping-intervals/',
    },
  },
  {
    day: 71,
    phaseId: 'phase-6-advanced-patterns',
    title: 'Monotonic Queue & Advanced Stack Applications',
    phase: 'Concept & Pattern',
    subTopics: [
      'Decreasing ArrayDeque storing indices: evict out-of-window front, pop smaller values at back',
      'Guaranteeing O(1) window-maximum read via `deque.peekFirst()`',
      'O(n) amortized runtime across all window shifts',
    ],
    practiceNote:
      'Focus problem: Sliding Window Maximum (#239) using a monotonic ArrayDeque.',
    problem: {
      title: 'Sliding Window Maximum',
      titleSlug: 'sliding-window-maximum',
      difficulty: 'Hard',
      url: 'https://leetcode.com/problems/sliding-window-maximum/',
    },
  },
  {
    day: 72,
    phaseId: 'phase-6-advanced-patterns',
    title: 'Trie Fundamentals — Insertion, Search & Prefix Search',
    phase: 'Concept & Pattern',
    subTopics: [
      'Prefix tree node design: `TrieNode[26] children` + `boolean isEnd`',
      'O(L) character-by-character insert, exact match search, and startsWith prefix query',
      'Memory vs latency comparison against HashSet string lookups',
    ],
    practiceNote:
      'Design TrieNode insert/search/startsWith cleanly on paper/Java, and solve Longest Common Prefix (#14) with prefix thinking.',
    problem: {
      title: 'Longest Common Prefix',
      titleSlug: 'longest-common-prefix',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/longest-common-prefix/',
    },
  },
  {
    day: 73,
    phaseId: 'phase-6-advanced-patterns',
    title: 'Trie Problems — Implement Trie & Add/Search Words',
    phase: 'Core Practice',
    subTopics: [
      'Full `Trie` class implementation supporting dynamic lower-case dictionaries',
      'DFS branching across all 26 children on `.` wildcard queries',
      'Null child fast-exit pruning',
    ],
    practiceNote:
      'Focus problems: Implement Trie (Prefix Tree) (#208) and Design Add and Search Words Data Structure (#211).',
    problem: {
      title: 'Implement Trie (Prefix Tree)',
      titleSlug: 'implement-trie-prefix-tree',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/implement-trie-prefix-tree/',
    },
  },
  {
    day: 74,
    phaseId: 'phase-6-advanced-patterns',
    title: 'Advanced Backtracking — N-Queens',
    phase: 'Concept & Pattern',
    subTopics: [
      'Row-by-row queen placement reducing branching factor from n^2 to n!',
      'O(1) attack checks via `cols[c]`, `diag1[r - c + n]`, and `diag2[r + c]` sets/arrays',
      'Building board strings cleanly at base case `row == n`',
    ],
    practiceNote:
      'Focus problem: N-Queens (#51) with O(1) column and diagonal attack tracking.',
    problem: {
      title: 'N-Queens',
      titleSlug: 'n-queens',
      difficulty: 'Hard',
      url: 'https://leetcode.com/problems/n-queens/',
    },
  },
  {
    day: 75,
    phaseId: 'phase-6-advanced-patterns',
    title: 'Word Search & Palindrome Partitioning',
    phase: 'Core Practice',
    subTopics: [
      'In-place grid visited marking (`board[r][c] = "#"`) and backtracking restoration',
      '4-directional pruning and palindrome substring partitioning tree',
      'Time complexity bounds for grid vs string partitioning DFS',
    ],
    practiceNote:
      'Focus problems: Word Search (#79) and Palindrome Partitioning (#131).',
    problem: {
      title: 'Word Search',
      titleSlug: 'word-search',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/word-search/',
    },
  },
  {
    day: 76,
    phaseId: 'phase-6-advanced-patterns',
    title: 'Bit Manipulation — AND, OR, XOR, Shifts & Bit Masks',
    phase: 'Concept & Pattern',
    subTopics: [
      'AND (&), OR (|), XOR (^), NOT (~), left/right arithmetic & unsigned (`>>>`) shifts',
      'Bit masks: check `(n & (1 << i))`, set, clear, toggle, and Brian Kernighan `n & (n - 1)`',
      'XOR cancellation properties (`a ^ a == 0`, `a ^ 0 == a`) and operator precedence pitfalls',
    ],
    practiceNote:
      'Practice bit mask helpers in Java, then solve Missing Number (#268) in O(n) time / O(1) space using XOR.',
    problem: {
      title: 'Missing Number',
      titleSlug: 'missing-number',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/missing-number/',
    },
  },
  {
    day: 77,
    phaseId: 'phase-6-advanced-patterns',
    title: 'Bit Manipulation Problems',
    phase: 'Core Practice',
    subTopics: [
      'Linear XOR reduction across pairs to isolate the single odd element',
      'Bit counting via `n &= (n - 1)` vs DP relation `bits[i] = bits[i >> 1] + (i & 1)`',
      'Unsigned right shift safety for negative 32-bit ints in Java',
    ],
    practiceNote:
      'Focus problems: Single Number (#136), Number of 1 Bits (#191), and Counting Bits (#338).',
    problem: {
      title: 'Single Number',
      titleSlug: 'single-number',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/single-number/',
    },
  },
  {
    day: 78,
    phaseId: 'phase-6-advanced-patterns',
    title: 'Phase 6 Assessment — Advanced Patterns',
    phase: 'Revision & Quiz',
    subTopics: [
      'Timed synthesis of Greedy, Intervals, Monotonic Deque, Trie, Backtracking & Bit Manipulation',
      'Single-pass circular greedy tank deficit reset proof',
      'Reviewing Java precedence, greedy counterexamples, and trie memory cleanup',
    ],
    practiceNote:
      'Complete your Phase 6 mixed timed assessment anchored by Gas Station (#134) and review Days 66–77.',
    problem: {
      title: 'Gas Station',
      titleSlug: 'gas-station',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/gas-station/',
    },
    isPhaseAssessment: true,
  },

  // =========================================================================
  // PHASE 7 — Graph Algorithms (Days 79–94)
  // =========================================================================
  {
    day: 79,
    phaseId: 'phase-7-graph-algorithms',
    title: 'Graph Fundamentals — Vertices, Edges, Directed & Undirected',
    phase: 'Concept & Pattern',
    subTopics: [
      'Vertices (V), Edges (E), directed vs undirected, weighted vs unweighted graphs',
      'Degree, in-degree, out-degree, connected components, and sparse vs dense graphs',
      'Implicit grid graphs vs explicit node-edge graphs',
    ],
    practiceNote:
      'Compute in-degree and out-degree counts on directed edges to solve Find the Town Judge (#997).',
    problem: {
      title: 'Find the Town Judge',
      titleSlug: 'find-the-town-judge',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/find-the-town-judge/',
    },
  },
  {
    day: 80,
    phaseId: 'phase-7-graph-algorithms',
    title: 'Graph Representation — Adjacency Matrix & Adjacency List in Java',
    phase: 'Concept & Pattern',
    subTopics: [
      'Adjacency Matrix `int[V][V]` O(V^2) space vs Adjacency List `List<List<Integer>>` O(V + E)',
      'Building undirected vs directed weighted/unweighted graphs from `int[][] edges`',
      'When matrix lookup O(1) vs list neighbor iteration O(deg) wins',
    ],
    practiceNote:
      'Write clean Java helpers constructing both Adjacency Matrix and Adjacency List, then solve Find Center of Star Graph (#1791).',
    problem: {
      title: 'Find Center of Star Graph',
      titleSlug: 'find-center-of-star-graph',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/find-center-of-star-graph/',
    },
  },
  {
    day: 81,
    phaseId: 'phase-7-graph-algorithms',
    title: 'BFS — Implementation and Graph Traversal',
    phase: 'Concept & Pattern',
    subTopics: [
      'Queue-driven level-by-level traversal with `boolean[] visited`',
      'Marking nodes visited immediately upon enqueue (not pop) to avoid duplicate queue entries',
      'O(V + E) time and O(V) space reachability analysis',
    ],
    practiceNote:
      'Focus problem: Find if Path Exists in Graph (#1971) implemented cleanly using Graph BFS.',
    problem: {
      title: 'Find if Path Exists in Graph',
      titleSlug: 'find-if-path-exists-in-graph',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/find-if-path-exists-in-graph/',
    },
  },
  {
    day: 82,
    phaseId: 'phase-7-graph-algorithms',
    title: 'DFS — Recursive and Iterative Implementations',
    phase: 'Concept & Pattern',
    subTopics: [
      'Recursive DFS helper vs explicit `ArrayDeque` iterative DFS',
      'Pre-check `if (!visited[v])` before exploring neighbors',
      'Comparing DFS stack depth vs BFS queue footprint',
    ],
    practiceNote:
      'Implement both recursive and iterative DFS in Java, then solve Keys and Rooms (#841).',
    problem: {
      title: 'Keys and Rooms',
      titleSlug: 'keys-and-rooms',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/keys-and-rooms/',
    },
  },
  {
    day: 83,
    phaseId: 'phase-7-graph-algorithms',
    title: 'Grid Graphs — Number of Islands & Max Area of Island',
    phase: 'Concept & Pattern',
    subTopics: [
      'Modeling 2D grids as 4-connected implicit graphs with `DIRS = {{1,0},{-1,0},{0,1},{0,-1}}`',
      'Flood-fill sinking (`grid[r][c] = "0"`) vs separate visited matrix',
      'Counting connected components vs returning component size from DFS',
    ],
    practiceNote:
      'Focus problems: Number of Islands (#200) and Max Area of Island (#695).',
    problem: {
      title: 'Number of Islands',
      titleSlug: 'number-of-islands',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/number-of-islands/',
    },
  },
  {
    day: 84,
    phaseId: 'phase-7-graph-algorithms',
    title: 'Cycle Detection in Undirected Graphs',
    phase: 'Concept & Pattern',
    subTopics: [
      'Tracking `parent` node in undirected DFS/BFS (`if visited[next] && next != parent -> cycle`)',
      'Multi-component graph scanning across unvisited vertices',
      'Distinguishing tree back-edges from trivial immediate parent links',
    ],
    practiceNote:
      'Implement undirected cycle detection using BFS/DFS `(node, parent)` in Java, and practice connected province DFS on Number of Provinces (#547).',
    problem: {
      title: 'Number of Provinces',
      titleSlug: 'number-of-provinces',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/number-of-provinces/',
    },
  },
  {
    day: 85,
    phaseId: 'phase-7-graph-algorithms',
    title: 'Cycle Detection in Directed Graphs',
    phase: 'Concept & Pattern',
    subTopics: [
      '3-state DFS coloring: `0 = unvisited`, `1 = visiting (on active recursion stack)`, `2 = safe / visited`',
      'Why a 2-state visited array fails on directed diamond DAGs (`A -> B -> D`, `A -> C -> D`)',
      'Identifying cycle-free safe nodes via DFS state transitions',
    ],
    practiceNote:
      'Implement 3-color directed cycle detection in Java and solve Find Eventual Safe States (#802).',
    problem: {
      title: 'Find Eventual Safe States',
      titleSlug: 'find-eventual-safe-states',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/find-eventual-safe-states/',
    },
  },
  {
    day: 86,
    phaseId: 'phase-7-graph-algorithms',
    title: "Topological Sorting — Kahn's Algorithm & DFS",
    phase: 'Concept & Pattern',
    subTopics: [
      'DAG prerequisite: every directed edge u -> v places u before v',
      "Kahn's BFS algorithm (`indegree == 0` queue) vs post-order DFS stack reversal",
      'Detecting cycles when sorted output size < V',
    ],
    practiceNote:
      "Implement both Kahn's BFS topological sort and DFS post-order topological sort in Java, then solve Minimum Number of Vertices to Reach All Nodes (#1557).",
    problem: {
      title: 'Minimum Number of Vertices to Reach All Nodes',
      titleSlug: 'minimum-number-of-vertices-to-reach-all-nodes',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/minimum-number-of-vertices-to-reach-all-nodes/',
    },
  },
  {
    day: 87,
    phaseId: 'phase-7-graph-algorithms',
    title: 'Course Schedule I & II',
    phase: 'Core Practice',
    subTopics: [
      'Encoding `[course, prereq]` pairs into `prereq -> course` edges',
      'Computing valid build/course ordering and returning `new int[0]` on cycle',
      'Time/space complexity O(V + E)',
    ],
    practiceNote:
      'Focus problems: Course Schedule (#207) and Course Schedule II (#210).',
    problem: {
      title: 'Course Schedule',
      titleSlug: 'course-schedule',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/course-schedule/',
    },
  },
  {
    day: 88,
    phaseId: 'phase-7-graph-algorithms',
    title: 'Bipartite Graph and Graph Coloring',
    phase: 'Concept & Pattern',
    subTopics: [
      '2-coloring vertices (`+1` vs `-1`) across disconnected components using BFS or DFS',
      'Odd-length cycle equivalence: a graph is bipartite iff it contains no odd cycles',
      'Returning false immediately on same-color neighbor conflict',
    ],
    practiceNote:
      'Focus problem: Is Graph Bipartite? (#785) using 2-coloring BFS and DFS.',
    problem: {
      title: 'Is Graph Bipartite?',
      titleSlug: 'is-graph-bipartite',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/is-graph-bipartite/',
    },
  },
  {
    day: 89,
    phaseId: 'phase-7-graph-algorithms',
    title: 'Shortest Path — BFS in Unweighted Graphs',
    phase: 'Concept & Pattern',
    subTopics: [
      'Why unweighted BFS guarantees minimum edge-count path on first discovery',
      'Level-by-level `steps` counter on 8-directional / 4-directional grid BFS',
      'Blocking visited cells immediately upon enqueue',
    ],
    practiceNote:
      'Implement shortest path BFS on unweighted adjacency lists and grids, solving Shortest Path in Binary Matrix (#1091).',
    problem: {
      title: 'Shortest Path in Binary Matrix',
      titleSlug: 'shortest-path-in-binary-matrix',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/shortest-path-in-binary-matrix/',
    },
  },
  {
    day: 90,
    phaseId: 'phase-7-graph-algorithms',
    title: "Dijkstra's Algorithm Using PriorityQueue",
    phase: 'Concept & Pattern',
    subTopics: [
      'Greedy shortest-path relaxation for non-negative edge weights in O((V + E) log V)',
      'Lazy deletion skip `if (dist > best[u]) continue;` inside `PriorityQueue<int[]>`',
      'Why negative weights violate Dijkstra greedy finality',
    ],
    practiceNote:
      "Implement Dijkstra's Algorithm with Java PriorityQueue from scratch, then solve Network Delay Time (#743).",
    problem: {
      title: 'Network Delay Time',
      titleSlug: 'network-delay-time',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/network-delay-time/',
    },
  },
  {
    day: 91,
    phaseId: 'phase-7-graph-algorithms',
    title: 'Bellman-Ford Algorithm & Negative Weights',
    phase: 'Concept & Pattern',
    subTopics: [
      'V - 1 edge-relaxation sweeps using temporary copy `nextDist` for bounded-hop shortest paths',
      'Handling negative edge weights and V-th pass negative-cycle detection',
      'Time complexity O(V * E) and INF overflow guards',
    ],
    practiceNote:
      'Implement Bellman-Ford edge relaxation in Java, then solve Cheapest Flights Within K Stops (#787).',
    problem: {
      title: 'Cheapest Flights Within K Stops',
      titleSlug: 'cheapest-flights-within-k-stops',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/cheapest-flights-within-k-stops/',
    },
  },
  {
    day: 92,
    phaseId: 'phase-7-graph-algorithms',
    title: 'Disjoint Set Union (DSU) — Path Compression & Union by Rank/Size',
    phase: 'Concept & Pattern',
    subTopics: [
      'Disjoint Set Union `find(x)` with recursive path compression',
      '`union(u, v)` balancing trees via rank or component size',
      'Near-constant amortized O(alpha(N)) cycle detection and dynamic connectivity',
    ],
    practiceNote:
      'Write a reusable DSU Java class with Path Compression & Union by Size/Rank, then solve Redundant Connection (#684).',
    problem: {
      title: 'Redundant Connection',
      titleSlug: 'redundant-connection',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/redundant-connection/',
    },
  },
  {
    day: 93,
    phaseId: 'phase-7-graph-algorithms',
    title: "Minimum Spanning Tree — Prim's and Kruskal's Algorithms",
    phase: 'Concept & Pattern',
    subTopics: [
      "Kruskal's edge-sorted + DSU MST vs Prim's cut-property PriorityQueue MST",
      'Stopping early once `edgesUsed == V - 1`',
      'Comparing O(E log E) sparse Kruskal vs dense Prim',
    ],
    practiceNote:
      "Implement both Kruskal's (sort + DSU) and Prim's (min-heap) algorithms in Java on Min Cost to Connect All Points (#1584).",
    problem: {
      title: 'Min Cost to Connect All Points',
      titleSlug: 'min-cost-to-connect-all-points',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/min-cost-to-connect-all-points/',
    },
  },
  {
    day: 94,
    phaseId: 'phase-7-graph-algorithms',
    title: 'Graph Assessment — Mixed BFS, DFS, Shortest Path & DSU',
    phase: 'Revision & Quiz',
    subTopics: [
      'Selecting the right graph algorithm from problem constraints (BFS vs DFS vs Topo vs Dijkstra vs DSU)',
      'Graph deep-cloning with HashMap<Node, Node> visited map',
      'Timed Phase 7 mixed Graph assessment across Days 79–93',
    ],
    practiceNote:
      'Complete your timed Graph Assessment featuring Clone Graph (#133) alongside mixed BFS/DFS/Shortest Path/DSU drills.',
    problem: {
      title: 'Clone Graph',
      titleSlug: 'clone-graph',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/clone-graph/',
    },
    isPhaseAssessment: true,
  },

  // =========================================================================
  // PHASE 8 — Dynamic Programming (Days 95–108)
  // =========================================================================
  {
    day: 95,
    phaseId: 'phase-8-dynamic-programming',
    title: 'DP Introduction — Overlapping Subproblems & Optimal Substructure',
    phase: 'Concept & Pattern',
    subTopics: [
      'Two requirements for DP: overlapping subproblems + optimal substructure',
      'Identifying state definition, recurrence relation, and base cases',
      'Why Greedy fails when local choices affect future optimal paths',
    ],
    practiceNote:
      'Draw the subproblem DAG for Climbing Stairs and solve Min Cost Climbing Stairs (#746).',
    problem: {
      title: 'Min Cost Climbing Stairs',
      titleSlug: 'min-cost-climbing-stairs',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/min-cost-climbing-stairs/',
    },
  },
  {
    day: 96,
    phaseId: 'phase-8-dynamic-programming',
    title: 'Recursion to Memoization — Fibonacci & Climbing Stairs',
    phase: 'Concept & Pattern',
    subTopics: [
      'Top-down transformation: add `Integer[] memo` or `int[]` initialized to `-1` to recursive DFS',
      'Shrinking O(2^n) recursion trees down to O(n) unique state evaluations',
      'Solving Fibonacci and Climbing Stairs (#70) via Memoization',
    ],
    practiceNote:
      'Focus problems: Climbing Stairs (#70) and Fibonacci memoization upgrade from naive recursion.',
    problem: {
      title: 'Climbing Stairs',
      titleSlug: 'climbing-stairs',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/climbing-stairs/',
    },
  },
  {
    day: 97,
    phaseId: 'phase-8-dynamic-programming',
    title: 'Tabulation and Space Optimization',
    phase: 'Concept & Pattern',
    subTopics: [
      'Converting top-down memoization to bottom-up iterative `dp[]` tables (eliminating stack frames)',
      'Order of computation (ensuring dependencies are already computed)',
      'Rolling variables compression reducing O(n) table space down to O(1)',
    ],
    practiceNote:
      'Write Recursive -> Memoized -> Tabulated -> O(1) Space-Optimized solutions for N-th Tribonacci Number (#1137).',
    problem: {
      title: 'N-th Tribonacci Number',
      titleSlug: 'n-th-tribonacci-number',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/n-th-tribonacci-number/',
    },
  },
  {
    day: 98,
    phaseId: 'phase-8-dynamic-programming',
    title: 'House Robber I & II (Linear & Circular 1D DP)',
    phase: 'Concept & Pattern',
    subTopics: [
      'Take-or-skip recurrence `dp[i] = max(dp[i-1], nums[i] + dp[i-2])`',
      'Rolling two-variable compression `(prev1, prev2)` in O(1) space',
      'Breaking circular adjacency in House Robber II via max(rob(0..n-2), rob(1..n-1))',
    ],
    practiceNote:
      'Focus problems: House Robber (#198) and House Robber II (#213).',
    problem: {
      title: 'House Robber',
      titleSlug: 'house-robber',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/house-robber/',
    },
  },
  {
    day: 99,
    phaseId: 'phase-8-dynamic-programming',
    title: 'Grid DP — Unique Paths & Minimum Path Sum',
    phase: 'Concept & Pattern',
    subTopics: [
      '2D state `dp[r][c]` transitioning from top `[r-1][c]` and left `[r][c-1]`',
      'Grid base cases along first row and first column',
      'Compressing 2D `dp[m][n]` down to a rolling 1D `dp[n]` row',
    ],
    practiceNote:
      'Focus problems: Unique Paths (#62) and Minimum Path Sum (#64).',
    problem: {
      title: 'Unique Paths',
      titleSlug: 'unique-paths',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/unique-paths/',
    },
  },
  {
    day: 100,
    phaseId: 'phase-8-dynamic-programming',
    title: 'Grid & Falling Path DP — Triangle & Falling Path Sum',
    phase: 'Concept & Pattern',
    subTopics: [
      'Bottom-up triangle collapse from row n-2 up to 0 without boundary conditionals',
      'Three-way upper transitions `(c-1, c, c+1)` with boundary clamps',
      'Comparing top-down vs bottom-up ergonomics on variable-width grids',
    ],
    practiceNote:
      'Focus problems: Triangle (#120) and Minimum Falling Path Sum (#931).',
    problem: {
      title: 'Triangle',
      titleSlug: 'triangle',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/triangle/',
    },
  },
  {
    day: 101,
    phaseId: 'phase-8-dynamic-programming',
    title: '0/1 Knapsack Fundamentals & Subset Sum',
    phase: 'Concept & Pattern',
    subTopics: [
      'Item-once choice (`include` vs `exclude`) in `dp[i][w]`',
      'Converting 2D `dp[n][W]` to 1D `dp[W]` iterating capacity W down to wt[i]',
      'Boolean `canFormSum` transition for Subset Sum',
    ],
    practiceNote:
      'Implement classic 0/1 Knapsack and Subset Sum (memo, 2D table, 1D reverse-loop) in Java, then solve Last Stone Weight II (#1049).',
    problem: {
      title: 'Last Stone Weight II',
      titleSlug: 'last-stone-weight-ii',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/last-stone-weight-ii/',
    },
  },
  {
    day: 102,
    phaseId: 'phase-8-dynamic-programming',
    title: 'Partition Equal Subset Sum & Target Sum',
    phase: 'Core Practice',
    subTopics: [
      'Odd totalSum short-circuit check (`total % 2 != 0`) -> target = total / 2',
      'Transforming +/- sign assignment into subset count `(total + target) / 2`',
      '1D backward capacity loop guaranteeing each element is used at most once',
    ],
    practiceNote:
      'Focus problems: Partition Equal Subset Sum (#416) and Target Sum (#494).',
    problem: {
      title: 'Partition Equal Subset Sum',
      titleSlug: 'partition-equal-subset-sum',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/partition-equal-subset-sum/',
    },
  },
  {
    day: 103,
    phaseId: 'phase-8-dynamic-programming',
    title: 'Coin Change I & II (Unbounded Knapsack)',
    phase: 'Concept & Pattern',
    subTopics: [
      'Unbounded forward loop allowing infinite coin reuse',
      'Sentinel `amount + 1` preventing `Integer.MAX_VALUE + 1` negative overflow',
      'Combinations order (outer coins, inner amount) vs permutations order in Coin Change II',
    ],
    practiceNote:
      'Focus problems: Coin Change (#322) and Coin Change II (#518).',
    problem: {
      title: 'Coin Change',
      titleSlug: 'coin-change',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/coin-change/',
    },
  },
  {
    day: 104,
    phaseId: 'phase-8-dynamic-programming',
    title: 'Longest Common Subsequence (LCS)',
    phase: 'Concept & Pattern',
    subTopics: [
      'Dual-string 2D DP `dp[i][j]` for prefixes `s1[0..i-1]`, `s2[0..j-1]`',
      'Transition: match `1 + dp[i-1][j-1]` else `max(dp[i-1][j], dp[i][j-1])`',
      'Reconstructing the actual LCS string or compressing to O(min(m, n)) space',
    ],
    practiceNote:
      'Focus problem: Longest Common Subsequence (#1143) with both 2D tabulation and 1D space optimization.',
    problem: {
      title: 'Longest Common Subsequence',
      titleSlug: 'longest-common-subsequence',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/longest-common-subsequence/',
    },
  },
  {
    day: 105,
    phaseId: 'phase-8-dynamic-programming',
    title: 'Longest Increasing Subsequence (LIS)',
    phase: 'Concept & Pattern',
    subTopics: [
      'O(n^2) DP state: `dp[i] = max(dp[j] + 1)` over all `j < i` with `nums[j] < nums[i]`',
      'Strict increasing (`<`) vs non-decreasing (`<=`) nuance',
      'Bonus O(n log n) Patience Sorting tails + Binary Search optimization',
    ],
    practiceNote:
      'Focus problem: Longest Increasing Subsequence (#300) solved in both O(n^2) DP and O(n log n) Patience Binary Search.',
    problem: {
      title: 'Longest Increasing Subsequence',
      titleSlug: 'longest-increasing-subsequence',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/longest-increasing-subsequence/',
    },
  },
  {
    day: 106,
    phaseId: 'phase-8-dynamic-programming',
    title: 'Edit Distance & Delete Operation for Two Strings',
    phase: 'Concept & Pattern',
    subTopics: [
      '3-operation recurrence: Insert `dp[i][j-1]`, Delete `dp[i-1][j]`, Replace `dp[i-1][j-1]`',
      'Empty-string base rows/cols (`dp[i][0] = i`, `dp[0][j] = j`)',
      'Connecting Delete Operation (`m + n - 2 * LCS`) back to LCS',
    ],
    practiceNote:
      'Focus problems: Edit Distance (#72) and Delete Operation for Two Strings (#583).',
    problem: {
      title: 'Edit Distance',
      titleSlug: 'edit-distance',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/edit-distance/',
    },
  },
  {
    day: 107,
    phaseId: 'phase-8-dynamic-programming',
    title: 'DP on Strings & Subsequences — Advanced Practice',
    phase: 'Core Practice',
    subTopics: [
      'Reducing Longest Palindromic Subsequence to `LCS(s, reverse(s))` vs `[i][j]` interval DP',
      'Subsequence counting and dictionary segmentation states',
      'Debugging off-by-one 1-indexed DP padding',
    ],
    practiceNote:
      'Deepen string/subsequence DP fluency via Longest Palindromic Subsequence (#516) and interval/string variants.',
    problem: {
      title: 'Longest Palindromic Subsequence',
      titleSlug: 'longest-palindromic-subsequence',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/longest-palindromic-subsequence/',
    },
  },
  {
    day: 108,
    phaseId: 'phase-8-dynamic-programming',
    title: 'DP Assessment — Mixed Easy and Medium Problems',
    phase: 'Revision & Quiz',
    subTopics: [
      'Timed mixed DP set spanning 1D, Grid, Knapsack, Coin Change, LCS, LIS & String DP',
      'State-formulation speed drill: defining `dp[...]` meaning in one sentence before coding',
      'Word-prefix segmentation DP (`dp[i] = any(dp[j] && dict.contains(s[j..i]))`)',
    ],
    practiceNote:
      'Complete the timed Phase 8 DP Assessment featuring Word Break (#139) plus mixed Easy/Medium DP checkpoints.',
    problem: {
      title: 'Word Break',
      titleSlug: 'word-break',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/word-break/',
    },
    isPhaseAssessment: true,
  },

  // =========================================================================
  // PHASE 9 — Placement and Interview Preparation (Days 109–120)
  // =========================================================================
  {
    day: 109,
    phaseId: 'phase-9-placement-interview-prep',
    title: 'Arrays, Strings, Hashing & Two Pointers Revision + Timed Test',
    phase: 'Revision & Quiz',
    subTopics: [
      'High-speed pattern trigger review: HashMap complements, Two Pointers, Kadane & 2D Matrices',
      'Timed 45-minute problem drill without looking at hints',
      'Space optimization upgrade from O(n) prefix max arrays to O(1) two pointers',
    ],
    practiceNote:
      'Revise Phase 1–2 core patterns and run a timed test centered on Trapping Rain Water (#42).',
    problem: {
      title: 'Trapping Rain Water',
      titleSlug: 'trapping-rain-water',
      difficulty: 'Hard',
      url: 'https://leetcode.com/problems/trapping-rain-water/',
    },
    isWeeklyRevision: true,
  },
  {
    day: 110,
    phaseId: 'phase-9-placement-interview-prep',
    title: 'Sliding Window, Prefix Sum & Binary Search Revision + Timed Test',
    phase: 'Revision & Quiz',
    subTopics: [
      'Distinguishing Sliding Window vs Prefix Sum + HashMap when negatives appear',
      'Reviewing Binary Search bounds, Rotated Arrays & Binary Search on Answer',
      'Timed test execution with zero off-by-one boundary mistakes',
    ],
    practiceNote:
      'Revise Sliding Window, Prefix Sum, and Binary Search patterns under a timed test featuring Minimum Window Substring (#76).',
    problem: {
      title: 'Minimum Window Substring',
      titleSlug: 'minimum-window-substring',
      difficulty: 'Hard',
      url: 'https://leetcode.com/problems/minimum-window-substring/',
    },
    isWeeklyRevision: true,
  },
  {
    day: 111,
    phaseId: 'phase-9-placement-interview-prep',
    title: 'Recursion, Backtracking, Linked Lists & Stacks Revision',
    phase: 'Revision & Quiz',
    subTopics: [
      'Subsets/Permutations/Combination Sum template recall',
      'Fast/slow pointers, dummy nodes, and Monotonic Stack O(n) proofs',
      'Combining HashMap + Doubly Linked List cleanly under pressure',
    ],
    practiceNote:
      'Revise Phase 4 topics and build LRU Cache (#146) cleanly from scratch in Java.',
    problem: {
      title: 'LRU Cache',
      titleSlug: 'lru-cache',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/lru-cache/',
    },
    isWeeklyRevision: true,
  },
  {
    day: 112,
    phaseId: 'phase-9-placement-interview-prep',
    title: 'Trees, BST & Heap Revision',
    phase: 'Revision & Quiz',
    subTopics: [
      'DFS traversals, BFS level snapshots, LCA & BST validation range checks',
      'Top-K Min-Heap vs Two-Heaps median invariants and PriorityQueue comparators',
      'Post-order branch clamping for tree path optimization',
    ],
    practiceNote:
      'Revise Trees, BSTs, and Heaps with Binary Tree Maximum Path Sum (#124) and weak-topic cleanups.',
    problem: {
      title: 'Binary Tree Maximum Path Sum',
      titleSlug: 'binary-tree-maximum-path-sum',
      difficulty: 'Hard',
      url: 'https://leetcode.com/problems/binary-tree-maximum-path-sum/',
    },
    isWeeklyRevision: true,
  },
  {
    day: 113,
    phaseId: 'phase-9-placement-interview-prep',
    title: 'Greedy, Intervals, Trie & Bit Manipulation Revision',
    phase: 'Revision & Quiz',
    subTopics: [
      'Interval sorting criteria (start vs earliest end), Greedy exchange checks & Monotonic Deque',
      'TrieNode[26] implementation, N-Queens attack tracking & XOR bit tricks',
      'Fusing Trie prefix pruning with 4-directional grid DFS',
    ],
    practiceNote:
      'Revise Phase 6 patterns end-to-end and solve Word Search II (#212).',
    problem: {
      title: 'Word Search II',
      titleSlug: 'word-search-ii',
      difficulty: 'Hard',
      url: 'https://leetcode.com/problems/word-search-ii/',
    },
    isWeeklyRevision: true,
  },
  {
    day: 114,
    phaseId: 'phase-9-placement-interview-prep',
    title: 'Graph & Dynamic Programming Revision',
    phase: 'Revision & Quiz',
    subTopics: [
      'Graph decision tree: Unweighted BFS vs Topo Sort vs Dijkstra vs Bellman-Ford vs DSU',
      'DP state taxonomy: 1D, Grid, 0/1 & Unbounded Knapsack, LCS, LIS & Edit Distance',
      'Shortest transformation chain via unweighted BFS word-ladder graph',
    ],
    practiceNote:
      'Revise Phases 7–8 (Graphs & DP) comprehensively and solve Word Ladder (#127).',
    problem: {
      title: 'Word Ladder',
      titleSlug: 'word-ladder',
      difficulty: 'Hard',
      url: 'https://leetcode.com/problems/word-ladder/',
    },
    isWeeklyRevision: true,
  },
  {
    day: 115,
    phaseId: 'phase-9-placement-interview-prep',
    title: 'Company-Style Coding Test — 2 Problems in 90 Minutes',
    phase: 'Mixed Drills & Edge Cases',
    subTopics: [
      '90-minute OA discipline: 5m constraints check, 35m Problem 1, 45m Problem 2, 5m edge tests',
      'Writing clean compilable Java without IDE autocomplete or editorial hints',
      'Passing hidden stress & boundary test cases cleanly',
    ],
    practiceNote:
      'Simulate a 90-minute 2-problem company OA starting with Generate Parentheses (#22) + Decode String (#394) without hints.',
    problem: {
      title: 'Generate Parentheses',
      titleSlug: 'generate-parentheses',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/generate-parentheses/',
    },
  },
  {
    day: 116,
    phaseId: 'phase-9-placement-interview-prep',
    title: 'Company-Style Coding Test — 3 Problems in 120 Minutes',
    phase: 'Mixed Drills & Edge Cases',
    subTopics: [
      '120-minute 3-problem OA pacing (1 Easy + 1 Medium + 1 Medium/Hard)',
      'Triage strategy: lock 100% pass on first two before tackling full third optimization',
      'Testing integer bounds, empty inputs, and duplicate keys before submitting',
    ],
    practiceNote:
      'Simulate a full 120-minute 3-problem OA led by Merge k Sorted Lists (#23) + Number of Islands (#200) + Jump Game (#55).',
    problem: {
      title: 'Merge k Sorted Lists',
      titleSlug: 'merge-k-sorted-lists',
      difficulty: 'Hard',
      url: 'https://leetcode.com/problems/merge-k-sorted-lists/',
    },
  },
  {
    day: 117,
    phaseId: 'phase-9-placement-interview-prep',
    title: 'Technical Interview — Explanations, Complexity, Edge Cases & Java',
    phase: 'Mixed Drills & Edge Cases',
    subTopics: [
      'Articulating brute-force baseline, bottleneck, and optimal pattern transition clearly',
      'Stating exact Time/Space Big-O with justification and walking through dry runs aloud',
      'Defending Java collection choices (HashMap/ArrayDeque/PriorityQueue) and null/overflow guards',
    ],
    practiceNote:
      'Practice speaking every step aloud — brute force, memoized DAG DFS, complexity, and edge cases — on Longest Increasing Path in a Matrix (#329).',
    problem: {
      title: 'Longest Increasing Path in a Matrix',
      titleSlug: 'longest-increasing-path-in-a-matrix',
      difficulty: 'Hard',
      url: 'https://leetcode.com/problems/longest-increasing-path-in-a-matrix/',
    },
  },
  {
    day: 118,
    phaseId: 'phase-9-placement-interview-prep',
    title: 'Mock Interview — Arrays, Strings, Hashing, Binary Search & Trees',
    phase: 'Mixed Drills & Edge Cases',
    subTopics: [
      '45-minute live technical mock without topic labels across Arrays, Strings, Hashing, BS & Trees',
      'Clarifying constraints (`n <= 10^5`, duplicates, empty/skewed trees) upfront',
      'Live coding & dry-running tree construction with index maps',
    ],
    practiceNote:
      'Run a 45-minute mock round across Arrays, Hashing, Binary Search & Trees anchored by Construct Binary Tree from Preorder and Inorder Traversal (#105).',
    problem: {
      title: 'Construct Binary Tree from Preorder and Inorder Traversal',
      titleSlug: 'construct-binary-tree-from-preorder-and-inorder-traversal',
      difficulty: 'Medium',
      url: 'https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/',
    },
  },
  {
    day: 119,
    phaseId: 'phase-9-placement-interview-prep',
    title: 'Mock Interview — Graphs, DP, Heaps, Recursion & Advanced Patterns',
    phase: 'Mixed Drills & Edge Cases',
    subTopics: [
      '45-minute hard/medium-hard mock covering Graphs, DP, Heaps, Recursion & in-place O(1) space tricks',
      'Recognizing cyclic-sort index placement and multi-pattern combinations',
      'Writing bug-free Java under follow-up constraint escalation',
    ],
    practiceNote:
      'Run a 45-minute mock round across Graphs, DP, Heaps & Advanced Patterns led by First Missing Positive (#41).',
    problem: {
      title: 'First Missing Positive',
      titleSlug: 'first-missing-positive',
      difficulty: 'Hard',
      url: 'https://leetcode.com/problems/first-missing-positive/',
    },
  },
  {
    day: 120,
    phaseId: 'phase-9-placement-interview-prep',
    title: 'Final Placement Simulation',
    phase: 'Mixed Drills & Edge Cases',
    subTopics: [
      'Full end-to-end simulation: timed coding test + DSA technical interview',
      'Core Java & OOP fundamentals rapid-fire (JDK/JVM, collections, immutability, OOP pillars)',
      'Project architecture walkthrough (problem, tech choices, trade-offs, impact) & behavioral HR questions',
    ],
    practiceNote:
      'Complete the Final Placement Simulation: solve Serialize and Deserialize Binary Tree (#297), answer core Java/OOP questions, and deliver your project + HR pitch.',
    problem: {
      title: 'Serialize and Deserialize Binary Tree',
      titleSlug: 'serialize-and-deserialize-binary-tree',
      difficulty: 'Hard',
      url: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/',
    },
    isPhaseAssessment: true,
  },
];
