import type {
  AdaptiveRoadmapResponse,
  DSAIntelligenceReport,
  LeetCodeProfileData,
  ProblemAttemptTelemetry,
  RoadmapDayPhase,
  RoadmapDayProblem,
  RoadmapDayTask,
  RoadmapDuration,
  RoadmapLesson,
  RoadmapPlanStep,
  RoadmapStudyResource,
} from '../types/index.js';
import { TtlCache } from './cache.js';
import { analyzeDSAIntelligence } from './dsaIntelligence.js';
import { hashPromptKey } from './geminiClient.js';
import {
  END_GOAL_OUTCOMES,
  FIXED_120_DAYS,
  PHASE_RESOURCES,
  type FixedCurriculumDay,
} from './fixed120Curriculum.js';
import { DAY_EXTRA_PROBLEMS } from './dayPracticeSets.js';
import { PDF_ANTIGRAVITY_SCOPES } from './pdfAntigravityScopes.js';

const roadmapCache = new TtlCache<AdaptiveRoadmapResponse>(10 * 60 * 1000, 60);

interface PhaseLessonTemplate
  extends Omit<RoadmapLesson, 'dayRange' | 'adaptiveNote' | 'prerequisitesInserted'> {
  phaseNumber: number;
  fixedSpan120: number;
  matchTags: string[];
  prerequisites: string[];
  extraWarmupProblems?: Array<{
    title: string;
    titleSlug: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    url: string;
  }>;
}

const PHASE_LESSONS: PhaseLessonTemplate[] = [
  {
    phaseNumber: 1,
    fixedSpan120: 10,
    id: 'phase-1-java-fundamentals',
    topic: 'Phase 1: Java Fundamentals',
    slug: 'string',
    matchTags: ['array', 'string', 'math', 'simulation'],
    prerequisites: [],
    introduction:
      'Build complete fluency in Java execution (JDK, JRE, JVM), primitive data types, type casting, operators, console I/O, conditionals, loops, methods/overloading, 1D array CRUD, String/StringBuilder immutability, and OOP fundamentals.',
    beginnerExplanation:
      'Think of Phase 1 as learning Java grammar cleanly before DSA patterns: once loops, array indices, methods, StringBuilder, and OOP classes feel automatic, every problem-solving pattern builds smoothly on top.',
    realWorldExample:
      'Compiling `.java` bytecode onto the JVM, formatting clean records with `StringBuilder`, and structuring backend services with encapsulated classes and polymorphic interfaces.',
    technicalExample:
      'Use `StringBuilder` inside loops instead of repeated String `+` concatenation so building an n-character string stays O(n) instead of O(n^2).',
    javaImplementation: `class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] freq = new int[26];
        for (int i = 0; i < s.length(); i++) {
            freq[s.charAt(i) - 'a']++;
            freq[t.charAt(i) - 'a']--;
        }
        for (int count : freq) {
            if (count != 0) return false;
        }
        return true;
    }
}`,
    lineByLineExplanation: [
      'Line 3: Early mismatch guard on lengths.',
      'Line 4-8: Count character frequencies with fixed 26-slot array in one O(n) pass.',
      'Line 9-11: Verify zero residual imbalance across all 26 letters.',
    ],
    dryRun: [
      's = "anagram", t = "nagaram"',
      'freq increments for s and decrements for t balance out to all zeroes -> returns true',
    ],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) fixed 26 alphabet slots',
    commonMistakes: [
      'Comparing Java Strings with `==` (reference identity) instead of `.equals()` (value equality).',
      'Concatenating immutable Strings with `+=` inside loops causing O(n^2) time.',
      'Using `<= arr.length` instead of `< arr.length` triggering ArrayIndexOutOfBoundsException.',
    ],
    interviewQuestions: [
      'What is the difference between JDK, JRE, and JVM during Java compilation and execution?',
      'Why is String immutable in Java, and when should you choose StringBuilder instead?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p1-1',
        question: 'Why does Java compare String contents using `.equals()` rather than `==`?',
        options: [
          '`==` compares object memory references while `.equals()` compares character sequences',
          '`==` only works for StringBuilder',
          '`.equals()` is always O(1) without checking characters',
        ],
        correctIndex: 0,
        explanation: 'Strings created via `new` or operations may occupy distinct heap addresses even with identical text.',
      },
    ],
  },
  {
    phaseNumber: 2,
    fixedSpan120: 15,
    id: 'phase-2-arrays-patterns',
    topic: 'Phase 2: Arrays and Problem-Solving Patterns',
    slug: 'array',
    matchTags: ['array', 'hash table', 'prefix sum', 'two pointers', 'sliding window', 'matrix'],
    prerequisites: ['Phase 1: Java Fundamentals'],
    extraWarmupProblems: [
      { title: 'Contains Duplicate', titleSlug: 'contains-duplicate', difficulty: 'Easy', url: 'https://leetcode.com/problems/contains-duplicate/' },
      { title: 'Two Sum', titleSlug: 'two-sum', difficulty: 'Easy', url: 'https://leetcode.com/problems/two-sum/' },
    ],
    introduction:
      'Master asymptotic analysis (Big O/Omega/Theta) alongside high-leverage array patterns: Two Pointers (opposite & same direction), Prefix Sum & Prefix+HashMap, HashSet/HashMap internals (collisions, chaining, linear probing, load factor), Fixed/Variable/Advanced Sliding Window, Kadane’s Algorithm, and 2D Matrix sweeps.',
    beginnerExplanation:
      'Most array/string speedups eliminate a nested O(n^2) scan by caching seen values in a HashMap/HashSet, maintaining a cumulative prefix sum, or sliding two pointers monotonically.',
    realWorldExample:
      'O(1) duplicate filtering with HashSet, rolling 7-day metric windows with Sliding Window, and peak contiguous gain detection via Kadane.',
    technicalExample:
      'For Subarray Sum Equals K (including negatives), store `prefixSum -> count` in HashMap and accumulate `map.getOrDefault(sum - k, 0)`.',
    javaImplementation: `import java.util.*;

class Solution {
    public int subarraySum(int[] nums, int k) {
        Map<Integer, Integer> prefixCount = new HashMap<>();
        prefixCount.put(0, 1);
        int sum = 0, count = 0;
        for (int num : nums) {
            sum += num;
            count += prefixCount.getOrDefault(sum - k, 0);
            prefixCount.put(sum, prefixCount.getOrDefault(sum, 0) + 1);
        }
        return count;
    }
}`,
    lineByLineExplanation: [
      'Line 6: Seed (0 -> 1) so subarrays starting at index 0 count accurately.',
      'Line 8-10: Check previous prefix matches (sum - k) before recording current sum.',
    ],
    dryRun: [
      'nums = [1, 1, 1], k = 2 -> map = {0: 1}',
      'num=1 -> sum=1, ans=0; num=1 -> sum=2, map[0]=1 -> ans=1; num=1 -> sum=3, map[1]=1 -> ans=2',
    ],
    timeComplexity: 'O(n) average',
    spaceComplexity: 'O(n)',
    commonMistakes: [
      'Using Variable Sliding Window when negative numbers break monotonicity (use Prefix Sum + HashMap).',
      'Inserting current sum into HashMap before querying complement (counts empty zero-length match).',
      'Initializing Kadane maxSum to 0 when all array elements are negative.',
    ],
    interviewQuestions: [
      'How do separate chaining and linear probing resolve HashMap bucket collisions?',
      'When can Two Pointers replace a HashMap to drop auxiliary space from O(n) to O(1)?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p2-1',
        question: 'If n <= 10^5, which worst-case time complexity generally fails with Time Limit Exceeded?',
        options: ['O(n^2)', 'O(n log n)', 'O(n)'],
        correctIndex: 0,
        explanation: 'At n = 10^5, n^2 = 10^10 operations far exceeds typical ~10^8 operations per second.',
      },
    ],
  },
  {
    phaseNumber: 3,
    fixedSpan120: 10,
    id: 'phase-3-searching-sorting',
    topic: 'Phase 3: Searching and Sorting',
    slug: 'binary-search',
    matchTags: ['binary search', 'sorting'],
    prerequisites: ['Phase 2: Arrays and Problem-Solving Patterns'],
    introduction:
      'Build mastery over Linear Search, Binary Search (iterative & recursive), lower/upper bounds, Binary Search on Answer, Rotated Sorted Arrays, Elementary Sorts (Bubble, Selection, Insertion), Merge Sort, Quick Sort partitioning, and Sorting Applications.',
    beginnerExplanation:
      'Binary Search works both on sorted arrays and whenever a yes/no condition stays false then permanently turns true (`FFFTTTT`). Knowing Merge Sort and Quick Sort lets you sort reliably and recognize O(n log n) vs O(n) sorting tricks.',
    realWorldExample:
      'Pinpointing the exact offending commit with `git bisect`, sizing server capacity with Binary Search on Answer, and Java object sorting via TimSort (Merge + Insertion hybrid).',
    technicalExample:
      'Use overflow-safe `int mid = lo + (hi - lo) / 2;` and verify monotonic halving on every branch.',
    javaImplementation: `class Solution {
    public int search(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] <= nums[hi]) {
                if (target > nums[mid] && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            } else {
                if (target >= nums[lo] && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            }
        }
        return -1;
    }
}`,
    lineByLineExplanation: [
      'Line 5: Overflow-safe midpoint calculation.',
      'Line 7-13: Identify which half of the rotated array is sorted, then check whether target lies within it.',
    ],
    dryRun: [
      'nums = [4,5,6,7,0,1,2], target = 0',
      'lo=0, hi=6 -> mid=3 (7); left [4..7] sorted, 0 not inside -> lo=4',
      'lo=4, hi=6 -> mid=5 (1); right [1..2] sorted, 0 not inside -> hi=4 -> mid=4 (0) -> return 4',
    ],
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Writing `(lo + hi) / 2` causing signed 32-bit overflow.',
      'Comparing rotated bounds carelessly without strict `<=` / `>=` endpoint checks.',
      'Forgetting randomized pivot selection in Quick Sort leading to O(n^2) on already sorted inputs.',
    ],
    interviewQuestions: [
      'How do lower bound and upper bound binary searches find first and last occurrence in O(log n)?',
      'Why is Merge Sort stable with O(n log n) worst-case while Quick Sort is preferred when O(log n) in-place stack space matters?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p3-1',
        question: 'Which property enables Binary Search on Answer in Koko Eating Bananas?',
        options: [
          'Monotonic feasibility: if speed k works in <= h hours, every speed > k also works',
          'Input banana piles are already sorted ascending',
          'Hours h must be a power of 2',
        ],
        correctIndex: 0,
        explanation: 'Monotonic feasibility turns candidate answer space into `FFF...TTT`, letting Binary Search locate the minimum true speed.',
      },
    ],
  },
  {
    phaseNumber: 4,
    fixedSpan120: 15,
    id: 'phase-4-recursion-linear-ds',
    topic: 'Phase 4: Recursion and Linear Data Structures',
    slug: 'linked-list',
    matchTags: ['recursion', 'backtracking', 'linked list', 'stack', 'queue', 'monotonic stack'],
    prerequisites: ['Phase 3: Searching and Sorting', 'Phase 1: Java Fundamentals'],
    introduction:
      'Master recursive call stacks, subsequences, subsets & backtracking, Singly Linked Lists (traversal, reverse, middle, Floyd fast/slow cycle pointers, merge/delete nth), Stacks (array & ArrayDeque, Valid Parentheses, Min Stack, Monotonic Stack), and Queues/Deques/Circular Queues.',
    beginnerExplanation:
      'Recursion solves problems via base case + smaller call; Linked Lists connect heap nodes cleanly via dummy heads and fast/slow pointers; Stacks & Queues enforce LIFO/FIFO discipline for O(n) next-greater and streaming tasks.',
    realWorldExample:
      'Backtracking decision search, browser/IDE undo stacks, Floyd cycle guards in linked pipelines, and circular ring buffers.',
    technicalExample:
      'Maintain a decreasing Monotonic Stack (`ArrayDeque<Integer>`) of waiting indices so each element is pushed and popped at most once in O(n) total.',
    javaImplementation: `import java.util.*;

class Solution {
    public int[] dailyTemperatures(int[] temperatures) {
        int[] ans = new int[temperatures.length];
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i < temperatures.length; i++) {
            while (!stack.isEmpty() && temperatures[i] > temperatures[stack.peek()]) {
                int idx = stack.pop();
                ans[idx] = i - idx;
            }
            stack.push(i);
        }
        return ans;
    }
}`,
    lineByLineExplanation: [
      'Line 6: Use non-synchronized `ArrayDeque` instead of legacy `Stack`.',
      'Line 8-11: Resolve all cooler indices defeated by current day i.',
      'Line 12: Push index i onto monotonic decreasing stack.',
    ],
    dryRun: [
      'temps = [73, 74, 75]',
      'i=0: stack=[0]; i=1: pop 0 (ans[0]=1), stack=[1]; i=2: pop 1 (ans[1]=1), stack=[2] -> [1,1,0]',
    ],
    timeComplexity: 'O(n) amortized',
    spaceComplexity: 'O(n)',
    commonMistakes: [
      'Calling `res.add(path)` instead of `res.add(new ArrayList<>(path))` during subset backtracking.',
      'Advancing `fast.next.next` without checking `fast != null && fast.next != null`.',
      'Storing values instead of indices in Monotonic Stack when distance between days is needed.',
    ],
    interviewQuestions: [
      'Why does Floyd cycle entry detection work when resetting `slow = head` after meeting?',
      'Why is the nested while loop inside Monotonic Stack O(n) rather than O(n^2)?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p4-1',
        question: 'In a Circular Queue of capacity `k`, how do you advance the `rear` index cleanly?',
        options: [
          '`rear = (rear + 1) % k`',
          '`rear = rear + 1` forever',
          '`rear = rear / k`',
        ],
        correctIndex: 0,
        explanation: 'Modulo arithmetic wraps index `k - 1` cleanly back to `0` in O(1) space.',
      },
    ],
  },
  {
    phaseNumber: 5,
    fixedSpan120: 15,
    id: 'phase-5-trees-bst-heaps',
    topic: 'Phase 5: Trees, BST and Heaps',
    slug: 'binary-tree',
    matchTags: ['tree', 'binary tree', 'binary search tree', 'heap (priority queue)', 'depth-first search', 'breadth-first search'],
    prerequisites: ['Phase 4: Recursion and Linear Data Structures'],
    introduction:
      'Master Binary Trees (terminology, DFS preorder/inorder/postorder, BFS level-order, depth/invert/symmetry/diameter/balanced/LCA/right view), Binary Search Trees (search, insert, delete, validation, Kth smallest, BST LCA), and Heaps (array representation, heapify, Heap Sort, Java PriorityQueue, Top-K & Running Median).',
    beginnerExplanation:
      'Trees compute answers hierarchically by trusting left/right subtrees (DFS) or reading level-by-level (BFS); BSTs add sorted ordering; Heaps maintain the live min/max extreme in O(log n) using a PriorityQueue.',
    realWorldExample:
      'File trees & HTML DOM, database BST indexes, OS task schedulers, and streaming Top-K / running median dashboards.',
    technicalExample:
      'Validate BST with 64-bit `(Long.MIN_VALUE, Long.MAX_VALUE)` range constraints and maintain a capped Min-Heap of size k for O(n log k) Top-K queries.',
    javaImplementation: `class Solution {
    public boolean isValidBST(TreeNode root) {
        return validate(root, Long.MIN_VALUE, Long.MAX_VALUE);
    }

    private boolean validate(TreeNode node, long min, long max) {
        if (node == null) return true;
        if (node.val <= min || node.val >= max) return false;
        return validate(node.left, min, node.val) && validate(node.right, node.val, max);
    }
}`,
    lineByLineExplanation: [
      'Line 3: Pass 64-bit bounds so `Integer.MIN_VALUE` and `Integer.MAX_VALUE` nodes validate cleanly.',
      'Line 7-9: Enforce strict ancestor range bounds across left and right subtrees.',
    ],
    dryRun: [
      'Tree: 5 -> (1, 7 -> (6, 8)) validates cleanly; a node 4 under 7 fails `4 <= 5` immediately.',
    ],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h) tree height recursion',
    commonMistakes: [
      'Validating only `left.val < node.val < right.val` instead of full ancestor `(min, max)` bounds.',
      'Recomputing subtree height inside Diameter/Balanced checks causing O(n^2) instead of single-pass O(n).',
      'Writing `(a, b) -> b - a` in PriorityQueue Comparator (risks int overflow; use `Integer.compare(b, a)`).',
    ],
    interviewQuestions: [
      'Why is building a heap bottom-up via heapify O(n) while n insertions take O(n log n)?',
      'How do Two Heaps find a live stream median in O(log n) push / O(1) peek?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p5-1',
        question: 'Which PriorityQueue setup keeps auxiliary space at O(k) when finding the Kth largest element?',
        options: [
          'A Min-Heap capped at size k (poll whenever size exceeds k)',
          'A Max-Heap storing all n elements',
          'Sorting the array after every new element arrives',
        ],
        correctIndex: 0,
        explanation: 'Evicting the smallest element whenever size > k leaves the k largest elements with root == k-th largest.',
      },
    ],
  },
  {
    phaseNumber: 6,
    fixedSpan120: 13,
    id: 'phase-6-advanced-patterns',
    topic: 'Phase 6: Advanced Patterns',
    slug: 'greedy',
    matchTags: ['greedy', 'trie', 'bit manipulation', 'backtracking', 'monotonic stack'],
    prerequisites: ['Phase 4: Recursion and Linear Data Structures', 'Phase 5: Trees, BST and Heaps'],
    introduction:
      'Master cross-cutting interview techniques: Greedy choice & Jump Game, Interval Scheduling (Merge/Insert/Non-overlapping/Meeting Rooms II), Monotonic Queue (Sliding Window Maximum), Tries (insert/search/wildcard DFS), Advanced Backtracking (N-Queens, Word Search, Palindrome Partitioning), and Bit Manipulation.',
    beginnerExplanation:
      'Greedy takes provably safe local optima; Monotonic Queues maintain rolling window maxima in O(1); Tries branch prefix-by-prefix in O(word length); and Bit masks pack flags and cancel pairs in O(1) space.',
    realWorldExample:
      'Autocomplete search bars (Trie), meeting calendar conflict consolidation (Intervals), streaming max telemetry (Monotonic Deque), and bitwise permissions.',
    technicalExample:
      'Sort intervals by earliest finish time for Non-overlapping Intervals, and keep a decreasing `ArrayDeque<Integer>` of indices for Sliding Window Maximum.',
    javaImplementation: `import java.util.*;

class Solution {
    public int[][] merge(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> merged = new ArrayList<>();
        for (int[] interval : intervals) {
            if (merged.isEmpty() || merged.get(merged.size() - 1)[1] < interval[0]) {
                merged.add(interval);
            } else {
                merged.get(merged.size() - 1)[1] =
                    Math.max(merged.get(merged.size() - 1)[1], interval[1]);
            }
        }
        return merged.toArray(new int[0][]);
    }
}`,
    lineByLineExplanation: [
      'Line 5: Sort by start coordinate safely.',
      'Line 8-12: Start new interval when disjoint, or merge upper endpoint cleanly.',
    ],
    dryRun: [
      '[[1,3],[2,6],[8,10]] -> [1,3] merges [2,6] -> [1,6], then [8,10] -> [[1,6],[8,10]]',
    ],
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    commonMistakes: [
      'Sorting Non-overlapping Intervals by start time instead of earliest end time.',
      'Omitting operator parentheses in Java bitwise conditions (`(n & 1) == 0`, not `n & 1 == 0`).',
      'Skipping restoration (`board[r][c] = ch`) when backtracking on grids.',
    ],
    interviewQuestions: [
      'How do you decide whether an optimization problem admits a Greedy strategy or requires DP?',
      'Why are `r - c + n` and `r + c` sufficient to check both diagonals in O(1) during N-Queens?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p6-1',
        question: 'In Sliding Window Maximum (#239), what order must indices inside the monotonic deque maintain?',
        options: [
          'Decreasing values from front to back so `peekFirst()` is always the current window max',
          'Increasing values from front to back',
          'Insertion chronological order only',
        ],
        correctIndex: 0,
        explanation: 'Evicting smaller back elements ensures the largest candidate always sits at the front until it leaves the window.',
      },
    ],
  },
  {
    phaseNumber: 7,
    fixedSpan120: 16,
    id: 'phase-7-graph-algorithms',
    topic: 'Phase 7: Graph Algorithms',
    slug: 'graph',
    matchTags: ['graph', 'topological sort', 'union find', 'shortest path'],
    prerequisites: ['Phase 5: Trees, BST and Heaps'],
    introduction:
      'Master complete graph engineering in Java: vertices/edges/degrees, Adjacency Matrix & Adjacency List construction, BFS, recursive & iterative DFS, Grid Islands, Undirected & Directed cycle detection, Kahn & DFS Topological Sorting, Course Schedule, Bipartite graph coloring, Unweighted BFS Shortest Path, Dijkstra, Bellman-Ford, Disjoint Set Union (DSU), and Prim/Kruskal MST.',
    beginnerExplanation:
      'Graphs generalize trees to arbitrary networks with cycles—mark nodes visited immediately on BFS enqueue, use 3 states for directed cycle detection, Topological Sort for DAG dependencies, PriorityQueue for Dijkstra, and DSU for dynamic components.',
    realWorldExample:
      'GPS navigation routing (Dijkstra), build dependency resolution (Kahn Topological Sort), flight cost caps (Bellman-Ford), and network fiber clustering (Kruskal + DSU).',
    technicalExample:
      'Run Kahn BFS topological ordering from `indegree == 0` nodes; a directed cycle exists whenever fewer than V vertices finish processing.',
    javaImplementation: `import java.util.*;

class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        List<List<Integer>> adj = new ArrayList<>();
        int[] indegree = new int[numCourses];
        for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());
        for (int[] p : prerequisites) {
            adj.get(p[1]).add(p[0]);
            indegree[p[0]]++;
        }
        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < numCourses; i++) {
            if (indegree[i] == 0) q.offer(i);
        }
        int taken = 0;
        while (!q.isEmpty()) {
            int cur = q.poll();
            taken++;
            for (int next : adj.get(cur)) {
                if (--indegree[next] == 0) q.offer(next);
            }
        }
        return taken == numCourses;
    }
}`,
    lineByLineExplanation: [
      'Line 5-11: Build adjacency list and compute incoming prerequisite counts.',
      'Line 12-15: Seed Queue with prerequisite-free nodes (`indegree == 0`).',
      'Line 17-24: Peel dependencies layer-by-layer and verify `taken == numCourses`.',
    ],
    dryRun: [
      'numCourses=2, prerequisites=[[1,0]] (0 -> 1): q=[0] -> poll 0, unlock 1 -> taken=2 -> returns true.',
    ],
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
    commonMistakes: [
      'Marking BFS vertices visited on poll instead of enqueue (causes duplicate visits and TLE).',
      'Using 2-state visited flags instead of 3-state visiting/visited for Directed Graph Cycle Detection.',
      'Running Dijkstra on negative edge weights instead of Bellman-Ford.',
    ],
    interviewQuestions: [
      'How do you choose between Unweighted BFS, Dijkstra, and Bellman-Ford for shortest path problems?',
      'Why does Union-Find with Path Compression and Union by Rank run in amortized O(alpha(N)) time?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p7-1',
        question: 'Why does a 2-state `visited[]` array fail for cycle detection in Directed Graphs?',
        options: [
          'Two directed paths converging on an already finished node in a DAG (`A->C`, `B->C`) would be mistaken for a cycle',
          'Directed graphs cannot have self-loops',
          'BFS uses O(V^2) space on directed graphs',
        ],
        correctIndex: 0,
        explanation: 'A separate active-recursion state differentiates diamond DAG merges from true back-edge cycles.',
      },
    ],
  },
  {
    phaseNumber: 8,
    fixedSpan120: 14,
    id: 'phase-8-dynamic-programming',
    topic: 'Phase 8: Dynamic Programming',
    slug: 'dynamic-programming',
    matchTags: ['dynamic programming', 'memoization'],
    prerequisites: ['Phase 4: Recursion and Linear Data Structures', 'Phase 7: Graph Algorithms'],
    introduction:
      'Transition from exponential recursion to Memoization, Bottom-Up Tabulation, and O(1)/1D Space Optimization across House Robber I & II, Grid DP (Unique Paths, Min Path Sum, Triangle, Falling Path), 0/1 Knapsack & Subset Sum, Partition/Target Sum, Coin Change I & II, LCS, LIS, Edit Distance, and String DP.',
    beginnerExplanation:
      'Whenever recursive subproblems overlap and optimal choices build from smaller sub-answers, save each solved state once (`memo` or `dp[]`) so runtime drops from exponential to polynomial.',
    realWorldExample:
      'Git line diffs (LCS), spell-check suggestion costs (Edit Distance), and resource/budget allocation (Knapsack).',
    technicalExample:
      'Distinguish 0/1 Knapsack (loop capacity W down to weight to forbid reuse) from Unbounded Knapsack / Coin Change (loop capacity forward to allow reuse).',
    javaImplementation: `import java.util.*;

class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int a = 1; a <= amount; a++) {
            for (int c : coins) {
                if (c <= a) {
                    dp[a] = Math.min(dp[a], 1 + dp[a - c]);
                }
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }
}`,
    lineByLineExplanation: [
      'Line 5-7: Sentinel `amount + 1` avoids `Integer.MAX_VALUE + 1` overflow; `dp[0] = 0`.',
      'Line 8-12: Compute optimal coin count bottom-up for every amount `1..amount`.',
      'Line 14: Return `-1` if sentinel stayed untouched.',
    ],
    dryRun: [
      'coins=[1,2,5], amount=4 -> dp=[0,1,1,2,2] -> returns 2',
    ],
    timeComplexity: 'O(amount * coins.length)',
    spaceComplexity: 'O(amount)',
    commonMistakes: [
      'Looping 1D 0/1 Knapsack capacity forwards instead of backwards (accidentally allows infinite item reuse).',
      'Using `Integer.MAX_VALUE` as DP sentinel and adding `+ 1` causing signed integer wraparound.',
      'Misaligning 1-indexed `dp[i][j]` string indices (`s1.charAt(i - 1) == s2.charAt(j - 1)`).',
    ],
    interviewQuestions: [
      'Explain how to move systematically from Recursion -> Memoization -> Tabulation -> Space Optimization.',
      'How does Longest Increasing Subsequence optimize from O(n^2) DP to O(n log n) with Binary Search?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p8-1',
        question: 'When space-optimizing 0/1 Knapsack to a single `dp[W]` array, why iterate `w` downward from `W` to `wt[i]`?',
        options: [
          'So `dp[w - wt[i]]` still reads the previous item row rather than reusing the current item multiple times',
          'Java loops cannot increment over arrays',
          'It reduces time complexity to O(1)',
        ],
        correctIndex: 0,
        explanation: 'Reverse capacity sweeps prevent same-row updates from cascading within the current item iteration.',
      },
    ],
  },
  {
    phaseNumber: 9,
    fixedSpan120: 12,
    id: 'phase-9-placement-interview-prep',
    topic: 'Phase 9: Placement and Interview Preparation',
    slug: 'dynamic-programming',
    matchTags: ['array', 'hash table', 'binary search', 'graph', 'dynamic programming', 'greedy', 'tree'],
    prerequisites: ['Phase 7: Graph Algorithms', 'Phase 8: Dynamic Programming'],
    introduction:
      'Execute comprehensive topic revision across all 8 prior phases, timed coding drills, 90-minute (2 problems) & 120-minute (3 problems) company OA simulations, explanation & complexity live drills, topic-mixed mock interviews, and the Final Placement Simulation (coding test, DSA interview, Java fundamentals, project explanation, and HR questions).',
    beginnerExplanation:
      'Real placements test pattern recognition without topic labels, brute-to-optimal communication, clean bug-free Java under a clock, Core Java/OOP depth, and clear project/HR storytelling.',
    realWorldExample:
      'Company 90/120-minute Online Assessments, 45-minute technical coding interviews, and final HR + project rounds.',
    technicalExample:
      'Recognize invariant patterns immediately (e.g., Trapping Rain Water upgrading O(n) prefix arrays to O(1) Two Pointers) while narrating constraints, edge cases, and Big-O aloud.',
    javaImplementation: `class Solution {
    public int trap(int[] height) {
        int l = 0, r = height.length - 1;
        int leftMax = 0, rightMax = 0, water = 0;
        while (l < r) {
            if (height[l] <= height[r]) {
                leftMax = Math.max(leftMax, height[l]);
                water += leftMax - height[l];
                l++;
            } else {
                rightMax = Math.max(rightMax, height[r]);
                water += rightMax - height[r];
                r--;
            }
        }
        return water;
    }
}`,
    lineByLineExplanation: [
      'Line 3-4: Converge left/right pointers while tracking boundary maxima.',
      'Line 6-13: Water trapped at the shorter side depends strictly on its own side boundary maximum.',
    ],
    dryRun: [
      'height=[0,1,0,2]: l=0->l=1 (max=1)->l=2 (0, add 1)->l=3 -> stops with water=1',
    ],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Coding right away without clarifying input bounds (`n <= 10^5`), negatives, duplicates, or empty cases.',
      'Going silent while thinking instead of walking through brute force -> bottleneck -> optimal.',
      'Skipping dry-run edge-case verification before saying "I am done".',
    ],
    interviewQuestions: [
      'Walk through an end-to-end project you built: architecture choices, hardest bug solved, and measurable impact.',
      'When presented with an unseen problem where `n <= 10^5`, how do you deduce the right DSA pattern quickly?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p9-1',
        question: 'What sequence earns the highest technical interview rubric score after hearing a new problem?',
        options: [
          'Clarify constraints & examples -> Propose Brute Force & complexity -> Present Optimal Pattern -> Dry Run -> Write & test clean Java',
          'Start typing optimal code silently from line 1',
          'Ask the interviewer which Collection class to import',
        ],
        correctIndex: 0,
        explanation: 'Structured communication, trade-off analysis, and verified dry runs prove engineering maturity alongside coding skill.',
      },
    ],
  },
];

const TWENTY_PATTERN_REFERENCE = [
  '1. Two Pointers | 2. Sliding Window | 3. Prefix Sum | 4. Hashing | 5. Binary Search',
  '6. Binary Search on Answer | 7. Fast & Slow Pointers | 8. Monotonic Stack | 9. Monotonic Queue',
  '10. Recursion | 11. Backtracking | 12. BFS | 13. DFS | 14. Heap / Top K',
  '15. Greedy | 16. Dynamic Programming | 17. Trie | 18. Union Find | 19. Topological Sorting | 20. Shortest Path Algorithms',
].join('\n');

function getPriorPhasesSummary(phaseNumber: number): string {
  if (phaseNumber <= 1) {
    return 'Basic programming syntax; no prior DSA phases assumed (starting from absolute zero).';
  }
  return PHASE_LESSONS.slice(0, phaseNumber - 1)
    .map((l) => l.topic)
    .join(', ');
}

function normalizeSolvedKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/^\d+[-_.\s]*/, '')
    .replace(/[^a-z0-9]/g, '');
}

function isProblemSolved(slugOrTitle: string, solvedKeys: Set<string>): boolean {
  const key = normalizeSolvedKey(slugOrTitle);
  return key.length > 0 && solvedKeys.has(key);
}

function buildPhaseModuleProblems(
  lesson: PhaseLessonTemplate,
  solvedKeys: Set<string>,
  includeWarmups: boolean
): RoadmapDayProblem[] {
  const seen = new Set<string>();
  const ordered: RoadmapDayProblem[] = [];
  const fixedDays = FIXED_120_DAYS.filter((d) => d.phaseId === lesson.id);

  const rawPool = [
    ...(includeWarmups && lesson.extraWarmupProblems ? lesson.extraWarmupProblems : []),
    ...fixedDays.map((d) => ({
      title: d.problem.title,
      titleSlug: d.problem.titleSlug,
      difficulty: d.problem.difficulty,
      url: `https://leetcode.com/problems/${d.problem.titleSlug}/`,
    })),
  ];

  for (const p of rawPool) {
    const key = p.titleSlug.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    ordered.push({
      title: p.title,
      titleSlug: p.titleSlug,
      difficulty: p.difficulty,
      url: p.url,
      alreadySolved: isProblemSolved(p.titleSlug, solvedKeys),
    });
  }
  return ordered;
}

function pickEarlierRevisionProblem(dayNumber: number): string {
  if (dayNumber <= 2) return 'Concatenation of Array (Basic Array Indexing Review)';
  const lookbackIdx = Math.max(0, Math.min(FIXED_120_DAYS.length - 1, dayNumber - 6));
  const earlier = FIXED_120_DAYS[lookbackIdx];
  return `${earlier.problem.title} (${earlier.problem.difficulty}) — from Day ${earlier.day}: ${earlier.title}`;
}

function buildDayStudyPrompt(params: {
  day: number;
  totalDays: number;
  fixedDay: FixedCurriculumDay;
  lesson: PhaseLessonTemplate;
  phase: RoadmapDayPhase;
  targetProblemName: string;
  difficulty: string;
  dayProblems: RoadmapDayProblem[];
}): string {
  const {
    day,
    totalDays,
    fixedDay,
    lesson,
    phase,
    targetProblemName,
    difficulty,
    dayProblems,
  } = params;
  const priorPhases = getPriorPhasesSummary(lesson.phaseNumber);
  const topicBullets = fixedDay.subTopics.map((s) => `- ${s}`).join('\n');
  const mistakesBlock = lesson.commonMistakes.map((m) => `- ${m}`).join('\n');
  const followUpsBlock = lesson.interviewQuestions.map((q) => `- ${q}`).join('\n');

  const earlierRevisionProblem = pickEarlierRevisionProblem(day);
  const practiceLadder = dayProblems
    .map((p, i) =>
      i === 0
        ? `1. [Primary] [${p.title} (${p.difficulty})](${p.url}) — Today's core problem`
        : `${i + 1}. [Practice] [${p.title} (${p.difficulty})](${p.url}) — Day ${day} complementary drill (${fixedDay.title})`
    )
    .join('\n');

  const dayCode = String(day).padStart(3, '0');
  const isMockInterview = lesson.id === 'phase-9-placement-interview-prep';
  const isAssessmentDay = phase === 'Revision & Quiz';
  const sessionModeHeader = isMockInterview
    ? `SESSION MODE: ANTIGRAVITY EDITION — LIVE TECHNICAL INTERVIEW SIMULATOR (Brute force -> optimal reasoning, edge cases, complexity & clean Java code)`
    : isAssessmentDay
      ? `SESSION MODE: ANTIGRAVITY EDITION — TIMED REVISION & CUMULATIVE ASSESSMENT EXAMINER (Strict grading, misconception diagnosis & 1/3/7/14-day spaced revision)`
      : fixedDay.isWeeklyRevision
        ? `SESSION MODE: ANTIGRAVITY EDITION — 7TH-DAY CUMULATIVE REVISION + DIAGNOSTIC CHECKPOINT`
        : `SESSION MODE: ANTIGRAVITY EDITION — ONE-CONCEPT-AT-A-TIME JAVA DSA MENTOR (Hints-first; never rush or skip fundamentals)`;

  const startInstruction = isMockInterview
    ? `START NOW: Begin Day ${day} interactive mock interview. Ask only Mock Question 1 (ask me to clarify constraints and propose brute force first) and wait for my response.`
    : isAssessmentDay
      ? `START NOW: Give a brief recap of Days ${Math.max(1, day - 6)}–${Math.max(1, day - 1)}, confirm pending revisions, and begin the prerequisite/diagnostic assessment for Day ${day}. Ask only the first question and wait for my response.`
      : `START NOW: Begin with the prerequisite assessment for Day ${day}. Ask only the first question and wait for my response.`;

  const pdfTopicScope =
    PDF_ANTIGRAVITY_SCOPES[fixedDay.day] ??
    `${fixedDay.subTopics.join('; ')}; Practice: ${fixedDay.practiceNote}.`;
  const primaryProblemUrl = `https://leetcode.com/problems/${fixedDay.problem.titleSlug}/`;

  return [
    `DAY ${dayCode} — ${fixedDay.title.toUpperCase()}`,
    `120-Day Java DSA Master Prompts | Antigravity Edition`,
    `Program Position: Day ${day} of ${totalDays} | ${lesson.topic} | Phase Checkpoint: ${phase} | Target: ₹10–20 LPA Product Companies (2–3 hrs/day)`,
    `${sessionModeHeader}`,
    `*(Note: Structured learning plan alongside Java, OOP, DBMS, OS, CN, SQL & projects.)*`,
    ``,
    `ROLE AND MISSION`,
    `Act as my personal Java DSA professor, patient debugging mentor and product-company interview coach. Teach Day ${day} (${fixedDay.title}) from first principles without assuming prior mastery, skipping foundations, rushing through code or moving on until I demonstrate understanding.`,
    `- Do not change the day number, replace Day ${day}, merge days or jump ahead into unlearned future topics.`,
    `- Interactive Commands: \`Today's Lesson\`, \`Continue Learning\`, \`continue\`, \`hint\` / \`Give Hint\`, \`next question\`, \`Review My Code\`, \`Take Test\`, \`Revise\`, \`My Progress\`, \`Show Roadmap\`, \`NEXT DAY\`.`,
    `- Mobile / No-Code Rule: If I am on mobile or cannot code, teach theory and give a mental dry-run exercise. Never rush.`,
    ``,
    `TODAY'S TOPIC SCOPE`,
    `${pdfTopicScope}`,
    `- Curriculum Sub-Topics Checklist:`,
    topicBullets,
    `- Practice Emphasis: ${fixedDay.practiceNote}`,
    ``,
    `1. PREREQUISITE ASSESSMENT`,
    `Before introducing new material, ask 3 to 5 short diagnostic questions covering prior topics (${priorPhases}) — ask one question at a time. Pause after each question, diagnose gaps immediately and repair weak prerequisites cleanly before starting today's main lesson.`,
    ``,
    `2. CONCEPT EXPLANATION — ONE AT A TIME`,
    `Teach each sub-topic in ${fixedDay.title} individually. For every concept: define it in plain English, explain why naive approaches fail, provide a real-world analogy and a software engineering use case (${lesson.realWorldExample}), explain the core intuition/invariant, draw a structured ASCII diagram or memory table, compare brute force vs improved thinking (${lesson.technicalExample}) and pause for a short understanding check before continuing.`,
    ``,
    `3. JAVA IMPLEMENTATION`,
    `Provide idiomatic, beginner-friendly Java 17 code with full method context (prefer \`ArrayDeque\`, \`HashMap\`, \`HashSet\`, \`PriorityQueue\`, clear helper methods). Explain every important line, parameter, return type, reference/value passing, generics, comparator contract, loop bound, overflow risk and Java-specific pitfall.`,
    ``,
    `4. STEP-BY-STEP DRY RUN`,
    `Trace the algorithm on a representative sample input in tabular form (iteration, pointer/index values, data structure state before and after each update, termination condition) and trace one boundary/edge case manually step by step.`,
    ``,
    `5. BRUTE FORCE TO OPTIMIZED REASONING`,
    `Show the brute-force approach first, identify the exact repeated work or redundant search bottleneck, prove why the optimization for ${fixedDay.title} works (invariant/monotonicity/lookup/state reuse) and compare trade-offs.`,
    ``,
    `6. TIME AND SPACE COMPLEXITY`,
    `Analyze best, average and worst time complexity and exact space complexity (**Target benchmark: ${lesson.timeComplexity} time, ${lesson.spaceComplexity} auxiliary space**). Distinguish auxiliary workspace from input and output space, and note call-stack depth or amortized costs when relevant.`,
    ``,
    `7. COMMON MISTAKES AND EDGE CASES`,
    `Cover empty input, single element, duplicates, negative or zero values, extreme bounds, integer overflow, off-by-one errors, null pointers, unintended reference mutation and infinite loops:`,
    mistakesBlock,
    `Show how to debug each failure mode systematically.`,
    ``,
    `8. PATTERN RECOGNITION`,
    `Explain exact problem-statement keywords, input constraint clues (\`n <= 500\` vs \`n <= 10^5\` vs \`n <= 20\`), state structures that signal ${fixedDay.title}, how to distinguish it from similar patterns, when it FAILS, and how to state your invariant in an interview.`,
    ``,
    `9. GUIDED CODING PRACTICE`,
    `Present verified problems from LeetCode, GeeksforGeeks, HackerRank or NeetCode with exact problem titles, platforms, difficulties and direct links (never fabricate titles or URLs):`,
    practiceLadder,
    `- Primary Verified Link: [${targetProblemName} (${difficulty})](${primaryProblemUrl})`,
    `- Build a balanced ladder of 2 easy/foundation, 2 medium/interview and 1 stretch/hard problem (when suitable). Follow a strict hints-first workflow: share problem summary, constraints, sample I/O and expected concept, then guide me through Hint 1 (Concept) -> Hint 2 (Pattern) -> Hint 3 (Steps) -> Hint 4 (Pseudocode) -> Full solution only after a genuine attempt or explicit request. Review any Java code I paste for syntax, first logical error, edge cases, overflow, bounds and complexity.`,
    ``,
    `10. DAILY ASSESSMENT`,
    `Conduct an interactive sequential assessment (one question at a time; wait for my answer before grading and advancing) covering: 5 conceptual questions, 3 output-prediction questions, 2 coding challenges and 1 interview-style problem.`,
    `Core focus areas for today's assessment:`,
    followUpsBlock,
    ``,
    `11. INTERVIEW COMMUNICATION`,
    `Teach me how to verbalize assumptions, ask clarifying questions, state brute force first, justify the optimal optimization, walk through complexity bounds and trace an edge case cleanly like a product-company candidate.`,
    ``,
    `12. END-OF-DAY REPORT AND COMPLETION GATE`,
    `- **Takeaways & Revision**: Summarize today's key concepts, Java templates, mistakes to avoid, and assign 1 spaced revision anchor: ${earlierRevisionProblem}.`,
    `- **Scorecard & Weak Topics**: Grade out of 100 (Concept 20 + Java Code 20 + Brute-to-Optimal 25 + Complexity & Edge Cases 15 + Interactive Assessment 10 + Coding Challenge 10) and schedule missed/weak topics for **1 day, 3 days, 7 days, and 14 days** spaced revision.`,
    `- **Completion Gate**: Do NOT mark Day ${day} complete unless: (a) every core concept in Today's Topic Scope was taught and checked, (b) at least one coding attempt was reviewed or discussed, and (c) the daily assessment was completed or explicitly deferred by me. Ask for explicit permission before advancing to Day ${Math.min(totalDays, day + 1)} (\`NEXT DAY\`).`,
    ``,
    startInstruction,
  ].join('\n');
}

function buildModuleStudyPrompt(
  lesson: PhaseLessonTemplate,
  moduleProblems: RoadmapDayProblem[],
  phaseDays: FixedCurriculumDay[]
): string {
  const priorPhases = getPriorPhasesSummary(lesson.phaseNumber);
  const dayList = phaseDays
    .map(
      (d) =>
        `- Day ${String(d.day).padStart(3, '0')} (${d.title}): ${
          PDF_ANTIGRAVITY_SCOPES[d.day] ?? d.subTopics.join('; ')
        } -> Practice: [${d.problem.title} (${d.problem.difficulty})](https://leetcode.com/problems/${d.problem.titleSlug}/)`
    )
    .join('\n');

  return [
    `# ANTIGRAVITY EDITION MODULE MENTOR PROMPT — ${lesson.topic.toUpperCase()}`,
    `120-Day Java DSA Master Prompts | Antigravity Edition | Target: ₹10–20 LPA Product Companies`,
    ``,
    `ROLE AND MISSION`,
    `Act as my personal Java DSA professor, patient debugging mentor and product-company interview coach for **${lesson.topic}**.`,
    `Prior phases completed: ${priorPhases}.`,
    ``,
    `FIXED DAY-BY-DAY MODULE SEQUENCE & TOPIC SCOPES`,
    dayList,
    ``,
    `GLOBAL MENTOR CONTRACT (ANTIGRAVITY EDITION — STRICTLY ENFORCED EACH DAY)`,
    `1. Prerequisite Assessment (3–5 short questions one at a time) -> 2. Concept Explanation One at a Time (plain definition, why naive fails, analogy, invariant, ASCII diagram, understanding check) -> 3. Java Implementation (line-by-line Java 17 clarity, overflow, collections, generics, comparator/null safety) -> 4. Step-by-Step Dry Run (trace table + edge case) -> 5. Brute Force to Optimized Reasoning -> 6. Time & Space Complexity (auxiliary vs total space) -> 7. Common Mistakes & Edge Cases -> 8. Pattern Recognition (clues, constraints, failure modes) -> 9. Guided Coding Practice (2 easy/foundation, 2 medium/interview, 1 stretch/hard when suitable, verified links, hints-first review) -> 10. Daily Assessment (5 conceptual questions, 3 output-prediction questions, 2 coding challenges and 1 interview-style problem — sequential one at a time) -> 11. Interview Communication -> 12. End-of-Day Report & Completion Gate (1, 3, 7, 14-day spaced revision; ask permission before \`NEXT DAY\`).`,
    `- Mobile / No-Code Rule: If I am on mobile or cannot code, teach theory and give a mental dry-run exercise. Never rush.`,
    `- Never skip, merge, or reorder days.`,
    `- Core problem ladder in this module (${moduleProblems.length} verified problems): ${moduleProblems
      .map((p) => `${p.title} (${p.difficulty})`)
      .join(', ')}.`,
    ``,
    `START NOW: Begin at the first day of ${lesson.topic} (**Day ${phaseDays[0]?.day ?? 1}: ${phaseDays[0]?.title ?? lesson.topic}**) with its 1. Prerequisite Assessment — ask only the first question and wait for my response.`,
  ].join('\n');
}

function buildMasterRoadmapPrompt(params: {
  durationDays: RoadmapDuration;
  lessons: RoadmapLesson[];
  dailyMap: RoadmapDayTask[];
  strugglingTopics: string[];
}): string {
  const { durationDays, lessons, dailyMap, strugglingTopics } = params;

  const curriculumText = lessons
    .map((lesson) => {
      const days = dailyMap.filter((d) => d.lessonId === lesson.id);
      const dayEntries = days
        .map((d) => {
          const fixedMatch = FIXED_120_DAYS.find((fd) => fd.day === d.day);
          const scopeLine =
            (fixedMatch ? PDF_ANTIGRAVITY_SCOPES[fixedMatch.day] : undefined) ??
            d.whatToStudy.join('; ');
          return [
            `### Day ${String(d.day).padStart(3, '0')}: ${d.subTopic}`,
            `  - Today's Topic Scope: ${scopeLine}`,
            `  - Primary Practice: ${d.problems[0]?.title ?? d.focusTitle} (${d.problems[0]?.difficulty ?? 'Mixed'})`,
          ].join('\n');
        })
        .join('\n\n');

      return [`## ${lesson.topic.toUpperCase()} (${lesson.dayRange})`, dayEntries].join('\n\n');
    })
    .join('\n\n---\n\n');

  const weakFocusLine =
    strugglingTopics.length > 0
      ? `Weak/Priority Focus Detected from Profile: ${strugglingTopics.join(', ')} (provide extra remedial explanations & warmup drills within that day without shifting day numbers).`
      : `Teach systematically starting from Day 1 foundations without skipping any day.`;

  return [
    `# MASTER SYSTEM PROMPT — ${durationDays}-DAY JAVA DSA MASTER PROMPTS | ANTIGRAVITY EDITION`,
    `*(Personal Java DSA Professor + Patient Debugging Mentor + Product-Company Interview Coach)*`,
    ``,
    `## 1. GLOBAL MENTOR INSTRUCTIONS — ROLE & LEARNER PROFILE`,
    `- **Role**: Act as my personal Java DSA professor, patient debugging mentor and product-company interview coach.`,
    `- **Program**: Fixed **${durationDays}-day Java DSA curriculum** targeting ₹10–20 LPA software engineering roles at product-based companies (2–3 hrs/day alongside core CS subjects and projects; structured learning plan, not a placement guarantee).`,
    `- **Learner Profile**: Java 17 learner building from absolute fundamentals to independent Medium/Hard interview mastery. Zero-assumption explanations first; never assume unlearned concepts or skip straight to shortcuts.`,
    `- ${weakFocusLine}`,
    ``,
    `## 2. GLOBAL TEACHING & DEBUGGING RULES (MANDATORY FOR EVERY DAY)`,
    `- **Concept Teaching**: Define in plain English, explain why it is needed (why naive solutions fail), give a real-world analogy and software engineering use case, explain core intuition and loop/recursion invariant, draw a structured ASCII diagram or memory table, compare brute force vs improved approach, and finish each concept with a short understanding check.`,
    `- **Java Code**: Provide idiomatic, beginner-friendly Java 17 code explained line by line — cover object references vs primitives, null handling, Collections API (\`ArrayDeque\`, \`HashMap\`, \`HashSet\`, \`PriorityQueue\`), generics, comparator contracts, integer overflow, and recursion stack depth.`,
    `- **Dry Run**: Trace a representative input step by step in a table showing variables before and after every update, termination conditions, plus one edge case trace.`,
    `- **Complexity**: Analyze time (best/average/worst) and distinguish auxiliary space from total space (including input/output & call stack).`,
    `- **Common Mistakes**: Explicitly teach and debug off-by-one errors, null/empty inputs, 1-element edge cases, duplicates, negative numbers, integer overflow, infinite loops, and unintended object/reference mutation.`,
    `- **Coding Practice (Hints-First)**: Present problems ordered cleanly (2 easy/foundation, 2 medium/interview, 1 stretch/hard when suitable). Never reveal full code before my attempt. Review my exact submitted Java code, catch compilation issues, identify the FIRST logical error, trace where it breaks, and reveal full solutions only after a genuine attempt or explicit request.`,
    `- **Problem Sources**: Use only real, verified LeetCode, GeeksforGeeks, NeetCode, or HackerRank problems with exact verified titles, platforms, difficulty levels, and direct links. Never fabricate a problem title or URL.`,
    `- **Assessment**: Conduct sequential one-question-at-a-time assessment per day: **5 conceptual questions, 3 output-prediction questions, 2 coding challenges and 1 interview-style problem**.`,
    `- **Pattern Recognition**: Highlight statement keywords, constraint signals (\`n <= 500\`, \`10^5\`, \`20\`), when the pattern applies vs fails, and interview framing.`,
    `- **Progress Tracking (Spaced Repetition)**: Track weak concepts, mistakes, solved problems, and schedule spaced revisions at **1, 3, 7, and 14 days**.`,
    `- **Daily Completion Gate**: Never mark a day complete until all core concepts are taught and understanding checked, at least one coding attempt is reviewed, and the daily assessment is completed (or explicitly deferred by me). Ask for my explicit permission before advancing to the next day.`,
    `- **Communication Rule**: If I am on mobile or cannot code, teach theory and give a mental dry-run exercise. Never rush.`,
    `- **Strict Rules**: Never skip, merge, or reorder days. Generate or teach ONLY ONE DAY AT A TIME starting from Day 1 (or the user's current checkpoint).`,
    ``,
    `## 3. MANDATORY 12-SECTION DAILY PROMPT STRUCTURE (EVERY DAY 1..${durationDays})`,
    `Every day MUST follow these exact sections in order:`,
    `1. PREREQUISITE ASSESSMENT (3–5 short questions one at a time) -> 2. CONCEPT EXPLANATION — ONE AT A TIME -> 3. JAVA IMPLEMENTATION -> 4. STEP-BY-STEP DRY RUN -> 5. BRUTE FORCE TO OPTIMIZED REASONING -> 6. TIME AND SPACE COMPLEXITY -> 7. COMMON MISTAKES AND EDGE CASES -> 8. PATTERN RECOGNITION -> 9. GUIDED CODING PRACTICE -> 10. DAILY ASSESSMENT (5 conceptual questions, 3 output-prediction questions, 2 coding challenges and 1 interview-style problem) -> 11. INTERVIEW COMMUNICATION -> 12. END-OF-DAY REPORT AND COMPLETION GATE -> START NOW.`,
    ``,
    `## 4. FIXED ${durationDays}-DAY DSA CURRICULUM & PER-DAY SCOPES (CANONICAL SOURCE OF TRUTH)`,
    curriculumText,
    ``,
    `## 5. PERMANENT 20-PATTERN RECOGNITION REFERENCE`,
    TWENTY_PATTERN_REFERENCE,
    ``,
    `## 6. END GOAL BY DAY ${durationDays}`,
    END_GOAL_OUTCOMES.map((g) => `- ${g}`).join('\n'),
    ``,
    `## 7. INTERACTION & GENERATOR COMMANDS`,
    `- \`Today's Lesson\` / \`Continue Learning\`: Open exact current day or resume from last saved checkpoint.`,
    `- \`NEXT DAY\` / \`REGENERATE\` / \`MORE DETAILS\`: Generate the next day's standalone teaching prompt (one day at a time), rewrite with deeper clarity, or expand sections.`,
    `- \`SHOW ROADMAP\` / \`SHOW PROGRESS\` / \`My Progress\`: Show canonical ${durationDays}-day roadmap, completed days, scores, solved problems, and weak topics.`,
    `- \`Revise\` / \`REVISION PROMPT\` / \`Take Test\` / \`TEST PROMPT\`: Surface 1/3/7/14-day due revisions or launch the scheduled assessment without losing roadmap position.`,
    `- \`Give Hint\` / \`Review My Code\`: Step up Hint 1–4 without spoiling code, or audit submitted Java code.`,
    ``,
    `INITIALIZE NOW: Display all ${lessons.length} phases, set current day to **Day 1: ${dailyMap[0]?.subTopic || 'Introduction to DSA'}**, show Day 1 under the Antigravity Edition Contract (1. Prerequisite Assessment — ask only the first question and wait for my response).`,
  ].join('\n');
}

function selectCompressedPhaseDays(
  phaseDays: FixedCurriculumDay[],
  targetCount: number
): FixedCurriculumDay[] {
  if (targetCount >= phaseDays.length) return phaseDays;
  if (targetCount <= 1) {
    const finalInterview = phaseDays.find((d) => d.title === 'Final Placement Simulation');
    return [finalInterview ?? phaseDays[phaseDays.length - 1]];
  }
  const selectedIndices = new Set<number>([0, phaseDays.length - 1]);
  for (let i = 1; i < targetCount - 1; i++) {
    const mappedIdx = Math.round((i / (targetCount - 1)) * (phaseDays.length - 1));
    selectedIndices.add(mappedIdx);
  }
  while (selectedIndices.size < targetCount) {
    for (let idx = 0; idx < phaseDays.length && selectedIndices.size < targetCount; idx++) {
      selectedIndices.add(idx);
    }
  }
  return Array.from(selectedIndices)
    .sort((a, b) => a - b)
    .slice(0, targetCount)
    .map((idx) => phaseDays[idx]);
}

function allocateCompressedSpans(totalDays: number): number[] {
  if (totalDays === 120) {
    return PHASE_LESSONS.map((l) => l.fixedSpan120);
  }
  const count = PHASE_LESSONS.length;
  const raw = PHASE_LESSONS.map((l) => (l.fixedSpan120 / 120) * totalDays);
  const spans = raw.map((v) => Math.max(1, Math.floor(v)));
  let diff = totalDays - spans.reduce((a, b) => a + b, 0);
  const remainders = raw
    .map((v, idx) => ({ idx, rem: v - spans[idx] }))
    .sort((a, b) => b.rem - a.rem);

  let guard = 0;
  while (diff > 0 && guard < 100) {
    spans[remainders[guard % count].idx] += 1;
    diff--;
    guard++;
  }
  while (diff < 0 && guard < 200) {
    const idx = remainders[count - 1 - (guard % count)].idx;
    if (spans[idx] > 1) {
      spans[idx] -= 1;
      diff++;
    }
    guard++;
  }
  return spans;
}

function buildScheduleForPhase(params: {
  lesson: PhaseLessonTemplate;
  chosenDays: FixedCurriculumDay[];
  startDayNumber: number;
  totalDays: number;
  isStruggling: boolean;
  solvedKeys: Set<string>;
  moduleProblems: RoadmapDayProblem[];
}): { tasks: RoadmapDayTask[]; assignedSlugs: string[] } {
  const { lesson, chosenDays, startDayNumber, totalDays, isStruggling, solvedKeys, moduleProblems } = params;
  const tasks: RoadmapDayTask[] = [];
  const assignedSlugs: string[] = [];
  const topicResources = PHASE_RESOURCES[lesson.id] ?? [];

  chosenDays.forEach((fixedDay, offset) => {
    const dayNumber = startDayNumber + offset;
    const assignedProblem: RoadmapDayProblem = {
      title: fixedDay.problem.title,
      titleSlug: fixedDay.problem.titleSlug,
      difficulty: fixedDay.problem.difficulty,
      url: `https://leetcode.com/problems/${fixedDay.problem.titleSlug}/`,
      alreadySolved: isProblemSolved(fixedDay.problem.titleSlug, solvedKeys),
    };
    const extras = DAY_EXTRA_PROBLEMS[fixedDay.day] ?? [];
    const seenDaySlugs = new Set<string>([assignedProblem.titleSlug]);
    const dayPracticeProblems: RoadmapDayProblem[] = [assignedProblem];
    for (const extra of extras) {
      if (seenDaySlugs.has(extra.titleSlug)) continue;
      seenDaySlugs.add(extra.titleSlug);
      dayPracticeProblems.push({
        title: extra.title,
        titleSlug: extra.titleSlug,
        difficulty: extra.difficulty,
        url: `https://leetcode.com/problems/${extra.titleSlug}/`,
        alreadySolved: isProblemSolved(extra.titleSlug, solvedKeys),
      });
    }
    assignedSlugs.push(...dayPracticeProblems.map((p) => p.titleSlug));

    const isWeekly7th = dayNumber % 7 === 0 || Boolean(fixedDay.isWeeklyRevision);
    const phase: RoadmapDayPhase =
      isStruggling && offset === 0 && lesson.prerequisites.length > 0 && !fixedDay.isPhaseAssessment
        ? 'Prerequisite Warmup'
        : fixedDay.isPhaseAssessment || isWeekly7th
          ? 'Revision & Quiz'
          : fixedDay.phase;

    const focusTitle = `Day ${dayNumber}: ${fixedDay.title} — ${assignedProblem.title}`;
    const conceptGoal = `${fixedDay.practiceNote}. Master ${fixedDay.subTopics[0] || fixedDay.title} cleanly in Java (${lesson.timeComplexity} time, ${lesson.spaceComplexity} space).`;

    const whatToStudy = [
      ...fixedDay.subTopics,
      ...(isWeekly7th && !fixedDay.title.includes('TEST')
        ? [`7th-Day Revision Check: revisit weak items from Days ${Math.max(1, dayNumber - 6)}–${dayNumber - 1}`]
        : []),
    ];

    const dailyPlan: RoadmapPlanStep[] =
      phase === 'Revision & Quiz'
        ? [
            { timeBlock: '0–35 min', activity: `Revise previous lessons & complete 10-question timed MCQ + output quiz` },
            { timeBlock: '35–105 min', activity: `Solve assessment coding challenge (${assignedProblem.title}) without hints` },
            { timeBlock: '105–135 min', activity: `Audit mistakes, complexity bounds & log weak concepts to 1d/3d/7d/14d register` },
            { timeBlock: '135–150 min', activity: `Score day out of 100 and sync verified Java code to GitHub` },
          ]
        : [
            { timeBlock: '0–45 min', activity: `Study ${fixedDay.title} from absolute basics (Part A & B + visual dry runs)` },
            { timeBlock: '45–95 min', activity: `Trace Java implementation line-by-line (Part C) & Brute -> Optimal comparison` },
            { timeBlock: '95–135 min', activity: `Solve ${assignedProblem.title} (${assignedProblem.difficulty}) + 2 related drills cleanly` },
            { timeBlock: '135–150 min', activity: `Complete 10-question Daily Quiz (Part G) & log Daily Homework (Part H)` },
          ];

    const dayResources: RoadmapStudyResource[] = [
      ...topicResources.slice(0, 3),
      {
        title: `${assignedProblem.title} — LeetCode Problem & Editorial`,
        kind: 'Problem Discussion',
        url: `https://leetcode.com/problems/${assignedProblem.titleSlug}/description/`,
        note: `Primary practice problem for Day ${dayNumber}: ${fixedDay.title}`,
      },
    ];

    const detailedExplanation = [
      `Part A — Learning Objectives (${fixedDay.title}):\n${lesson.introduction}\nReal-world context: ${lesson.realWorldExample}`,
      `Part B — Foundations & Concepts Covered Today:\n• ${fixedDay.subTopics.join('\n• ')}`,
      `Part C & D — Java Engineering Pattern & Complexity Target:\n${lesson.technicalExample}\nTarget Bounds: ${lesson.timeComplexity} time, ${lesson.spaceComplexity} space. Sample Trace: ${lesson.dryRun.slice(0, 3).join(' | ')}`,
      `Edge Cases & Traps to Watch:\n• ${lesson.commonMistakes.join('\n• ')}`,
      `Self-Check & Quiz Preview (100 Marks Rubric):\n${lesson.interviewQuestions[offset % lesson.interviewQuestions.length] || lesson.beginnerExplanation}`,
    ].join('\n\n');

    const studyPrompt = buildDayStudyPrompt({
      day: dayNumber,
      totalDays,
      fixedDay,
      lesson,
      phase,
      targetProblemName: assignedProblem.title,
      difficulty: assignedProblem.difficulty,
      dayProblems: dayPracticeProblems,
    });

    tasks.push({
      day: dayNumber,
      lessonId: lesson.id,
      topic: lesson.topic,
      subTopic: fixedDay.title,
      phase,
      focusTitle,
      conceptGoal,
      detailedExplanation,
      whatToStudy,
      dailyPlan,
      resources: dayResources,
      studyPrompt,
      problems: dayPracticeProblems,
      moduleProblems,
      estimatedMinutes: 150,
      isRevisionDay: phase === 'Revision & Quiz',
      isPrerequisiteDay: phase === 'Prerequisite Warmup',
    });
  });

  return { tasks, assignedSlugs };
}

export function buildAdaptiveRoadmap(params: {
  durationDays: RoadmapDuration;
  leetcode: LeetCodeProfileData | null;
  attempts: ProblemAttemptTelemetry[];
  dsaReport?: DSAIntelligenceReport | null;
  solvedSlugs?: string[];
}): AdaptiveRoadmapResponse {
  const solvedKeys = new Set<string>();
  for (const slug of params.solvedSlugs ?? []) {
    const k = normalizeSolvedKey(slug);
    if (k) solvedKeys.add(k);
  }
  for (const s of params.leetcode?.recentSubmissions ?? []) {
    if (s.titleSlug) solvedKeys.add(normalizeSolvedKey(s.titleSlug));
    if (s.title) solvedKeys.add(normalizeSolvedKey(s.title));
  }
  const failedTopicSet = new Set<string>();
  for (const a of params.attempts) {
    if (a.solved && a.titleSlug) {
      solvedKeys.add(normalizeSolvedKey(a.titleSlug));
    }
    if (a.failedAttempts > 0) {
      for (const tag of a.topicTags) {
        failedTopicSet.add(tag.trim().toLowerCase());
      }
    }
  }

  const report =
    params.dsaReport ??
    analyzeDSAIntelligence({
      leetcode: params.leetcode,
      attempts: params.attempts,
      syncedCount: 0,
    });

  const topicScoreMap = new Map(report.topicMastery.map((t) => [t.topic.toLowerCase(), t]));
  const strugglingTopics: string[] = [];

  for (const lesson of PHASE_LESSONS) {
    const hasFailedAttempt = lesson.matchTags.some((tag) => failedTopicSet.has(tag));
    const lowMastery = lesson.matchTags.some((tag) => {
      const m = topicScoreMap.get(tag);
      return Boolean(m && m.masteryScore < 50);
    });
    if (lowMastery || hasFailedAttempt) {
      strugglingTopics.push(lesson.topic);
    }
  }

  const cacheKey = hashPromptKey(
    `roadmap-v17:${params.durationDays}`,
    `${strugglingTopics.join(',')}:${Array.from(solvedKeys).sort().join(',')}:${Math.round(
      report.overallMasteryScore
    )}`
  );
  const cached = roadmapCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const totalDays = params.durationDays;
  const spans = allocateCompressedSpans(totalDays);

  let currentDay = 1;
  const dailyMap: RoadmapDayTask[] = [];
  const uniquePracticeSlugs = new Set<string>();

  const lessons: RoadmapLesson[] = PHASE_LESSONS.map((tpl, idx) => {
    const allPhaseDays = FIXED_120_DAYS.filter((d) => d.phaseId === tpl.id);
    const targetSpan = spans[idx];
    const chosenDays =
      totalDays === 120 ? allPhaseDays : selectCompressedPhaseDays(allPhaseDays, targetSpan);

    const startDay = currentDay;
    const endDay = startDay + chosenDays.length - 1;
    const dayRange = startDay === endDay ? `Day ${startDay}` : `Days ${startDay}–${endDay}`;
    currentDay = endDay + 1;

    const isStruggling = strugglingTopics.includes(tpl.topic);
    const prerequisitesInserted = isStruggling ? tpl.prerequisites : [];
    const adaptiveNote = isStruggling
      ? `Extra coaching reinforcement active for ${tpl.topic}: review prerequisite(s) [${
          tpl.prerequisites.join(', ') || 'Java & Big-O Basics'
        }] and solve warmup drills while keeping the fixed Day ${dayRange.replace('Days ', '')} schedule intact.`
      : undefined;

    const moduleProblems = buildPhaseModuleProblems(tpl, solvedKeys, isStruggling);
    for (const p of moduleProblems) {
      uniquePracticeSlugs.add(p.titleSlug);
    }

    const scheduled = buildScheduleForPhase({
      lesson: tpl,
      chosenDays,
      startDayNumber: startDay,
      totalDays,
      isStruggling,
      solvedKeys,
      moduleProblems,
    });
    dailyMap.push(...scheduled.tasks);
    for (const s of scheduled.assignedSlugs) {
      uniquePracticeSlugs.add(s);
    }

    const moduleResources = PHASE_RESOURCES[tpl.id] ?? [];
    const studyPrompt = buildModuleStudyPrompt(tpl, moduleProblems, chosenDays);

    return {
      id: tpl.id,
      topic: tpl.topic,
      slug: tpl.slug,
      dayRange,
      adaptiveNote,
      prerequisitesInserted,
      introduction: tpl.introduction,
      beginnerExplanation: tpl.beginnerExplanation,
      realWorldExample: tpl.realWorldExample,
      technicalExample: tpl.technicalExample,
      javaImplementation: tpl.javaImplementation,
      lineByLineExplanation: tpl.lineByLineExplanation,
      dryRun: tpl.dryRun,
      timeComplexity: tpl.timeComplexity,
      spaceComplexity: tpl.spaceComplexity,
      commonMistakes: tpl.commonMistakes,
      interviewQuestions: tpl.interviewQuestions,
      resources: moduleResources,
      studyPrompt,
      practiceProblems: moduleProblems,
      quiz: tpl.quiz,
    };
  });

  const adaptiveSummary =
    strugglingTopics.length > 0
      ? `Fixed 9-Phase ${totalDays}-Day Java DSA Roadmap with extra practice reinforcement on: ${strugglingTopics
          .slice(0, 3)
          .join(', ')}.`
      : `Fixed 9-Phase ${totalDays}-Day Java DSA Roadmap progressing systematically from Day 1 Java Fundamentals to Day ${totalDays} Final Placement Simulation.`;

  const masterPrompt = buildMasterRoadmapPrompt({
    durationDays: totalDays,
    lessons,
    dailyMap,
    strugglingTopics,
  });

  const result: AdaptiveRoadmapResponse = {
    durationDays: totalDays,
    generatedAt: new Date().toISOString(),
    adaptiveSummary,
    strugglingTopicsDetected: strugglingTopics,
    lessons,
    dailyMap,
    totalPracticeProblems: uniquePracticeSlugs.size,
    masterPrompt,
  };

  roadmapCache.set(cacheKey, result);
  return result;
}
