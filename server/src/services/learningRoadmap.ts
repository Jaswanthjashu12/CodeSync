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
} from './fixed120Curriculum.js';
import { buildAdaptedPhaseDays, type ResolvedAdaptedDay } from './adaptedTracks.js';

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

function pickEarlierRevisionProblem(dayNumber: number, priorTasks: RoadmapDayTask[]): string {
  if (dayNumber <= 2 || priorTasks.length === 0) {
    return 'Concatenation of Array / Fizz Buzz (Basic Java Arrays & Loops Review)';
  }
  const lookbackIdx = Math.max(0, priorTasks.length - 4);
  const earlier = priorTasks[lookbackIdx];
  const prob = earlier.problems[0];
  return prob
    ? `${prob.title} (${prob.difficulty}) — from Day ${earlier.day}: ${earlier.subTopic}`
    : `Day ${earlier.day}: ${earlier.subTopic}`;
}

const CS_FUNDAMENTAL_ROTATION: Array<{
  subject: string;
  focus: string;
  exercise: string;
}> = [
  {
    subject: 'Java Core & OOP',
    focus: 'Memory model (Stack vs Heap), immutability, equals/hashCode, collections & exceptions',
    exercise: 'Answer 2 core Java interview questions + trace reference vs value passing',
  },
  {
    subject: 'DBMS & SQL',
    focus: 'Normalization (1NF–3NF/BCNF), ACID properties, indexing (B+ Tree) & joins/aggregations',
    exercise: 'Write and trace 2 practical SQL SELECT / GROUP BY / JOIN queries',
  },
  {
    subject: 'Operating Systems',
    focus: 'Processes vs Threads, CPU scheduling, deadlocks (Coffman conditions), paging & virtual memory',
    exercise: 'Explain 1 OS concept using a concrete example + answer 2 interview follow-ups',
  },
  {
    subject: 'Computer Networks',
    focus: 'OSI/TCP-IP layers, HTTP/HTTPS & TLS handshake, DNS resolution, TCP vs UDP & congestion control',
    exercise: 'Trace end-to-end request lifecycle (DNS -> TCP -> TLS -> HTTP) cleanly',
  },
  {
    subject: 'Software Engineering',
    focus: 'SOLID principles, Git branching/rebasing, unit testing, CI/CD & clean API error handling',
    exercise: 'Review 1 SOLID refactor example + explain how you test edge cases',
  },
  {
    subject: 'Basic System Design',
    focus: 'Load balancing, caching (LRU/TTL), horizontal vs vertical scaling, rate limiting & SQL vs NoSQL',
    exercise: 'Design a simple URL shortener or rate limiter API at high level',
  },
  {
    subject: 'Aptitude & Logical Reasoning',
    focus: 'Combinatorics, probability, time/work ratios, modular arithmetic & dry-run puzzles',
    exercise: 'Solve 3 timed placement aptitude / quantitative puzzles cleanly',
  },
];

function getParallelCsFocus(dayNumber: number): {
  subject: string;
  focus: string;
  exercise: string;
} {
  return CS_FUNDAMENTAL_ROTATION[(Math.max(1, dayNumber) - 1) % CS_FUNDAMENTAL_ROTATION.length];
}

function buildDayStudyPrompt(params: {
  day: number;
  totalDays: number;
  fixedDay: ResolvedAdaptedDay;
  lesson: PhaseLessonTemplate;
  phase: RoadmapDayPhase;
  targetProblemName: string;
  difficulty: string;
  dayProblems: RoadmapDayProblem[];
  earlierRevisionProblem: string;
}): string {
  const {
    day,
    totalDays,
    fixedDay,
    lesson,
    phase,
    dayProblems,
    earlierRevisionProblem,
  } = params;
  const priorPhases = getPriorPhasesSummary(lesson.phaseNumber);
  const topicBullets = fixedDay.subTopics.map((s) => `- ${s}`).join('\n');
  const mistakesBlock = lesson.commonMistakes.map((m) => `- ${m}`).join('\n');
  const followUpsBlock = lesson.interviewQuestions.map((q) => `- ${q}`).join('\n');
  const csTrack = getParallelCsFocus(day);

  const guidedProblem = dayProblems[0];
  const independentProblems = dayProblems.slice(1);
  const independentBlock = independentProblems
    .map((p, i) => {
      const tier = i === 0 ? 'Beginner/Intermediate' : 'Intermediate/Advanced';
      return [
        `- Problem ${i + 1} (${tier}): **${p.title}** | Difficulty: ${p.difficulty} | Platform: LeetCode`,
        `  - Verified Link: ${p.url}`,
        `  - Related DSA Pattern: ${lesson.topic} (${fixedDay.title})`,
        `  - Why Useful: Builds independent Java speed and pattern transfer for ${fixedDay.title}.`,
      ].join('\n');
    })
    .join('\n');

  const dayCode = String(day).padStart(3, '0');
  const isMockInterview = lesson.id === 'phase-9-placement-interview-prep';
  const isFinalDay = day === totalDays;
  const isAssessmentDay = phase === 'Revision & Quiz';
  const sessionModeHeader = isMockInterview
    ? `SESSION MODE: LIVE TECHNICAL INTERVIEW & PLACEMENT COACH (Brute force -> optimal reasoning, edge cases, complexity & clean Java code)`
    : isAssessmentDay
      ? `SESSION MODE: TIMED REVISION & DAILY ASSESSMENT EXAMINER (Misconception diagnosis & 1/3/7/14-day spaced revision)`
      : `SESSION MODE: PERSONAL JAVA DSA PROFESSOR & PLACEMENT MENTOR (Beginner-first; intuition before code; hints-first)`;

  const startInstruction = isFinalDay
    ? `START NOW: Welcome me to Day ${day} of ${totalDays} (**${fixedDay.title}** — Final Day). Guide me through Session 1 -> Session 7 interactively, finish with the Final Placement Readiness Report (strong/weak areas, coding & pattern mastery, recommended next steps), and wait for my first reply (\`START DAY\`).`
    : isMockInterview
      ? `START NOW: Begin Day ${day} interactive mock preparation (**${fixedDay.title}**). Ask Mock Question 1 (clarify constraints and state brute force first) and wait for my response.`
      : isAssessmentDay
        ? `START NOW: Give a concise recap of Days ${Math.max(1, day - 6)}–${Math.max(1, day - 1)}, list due revisions, and begin Session 1 (**Concept Learning — 20 min**) with a beginner check-in before moving to code.`
        : `START NOW: Begin Day ${day} (**${fixedDay.title}**) at Session 1 (**Concept Learning — 20 min**). Check prerequisites briefly, explain the first concept in simple English with a concrete example, and wait for my response before running \`NEXT\`.`;

  const trackSubtitle =
    totalDays === 120
      ? `120-Day Java DSA Master Prompts | Placement Training Edition`
      : `${totalDays}-Day Java DSA Master Prompts | Placement Training Edition (${fixedDay.adaptedRangeLabel ?? 'Adapted from 120-Day Roadmap'})`;

  const pdfTopicScope = fixedDay.mergedScope;

  return [
    `DAY ${dayCode} — ${fixedDay.title.toUpperCase()}`,
    trackSubtitle,
    `Phase: ${lesson.topic} | Day ${day} of ${totalDays} | Checkpoint: ${phase} | Planned Study Time: ~2 Hours (120 mins) + Parallel ~1h CS Track | Goal: ₹10+ LPA Software Engineering Readiness`,
    `${sessionModeHeader}`,
    ``,
    `1. LEARNING OBJECTIVES & PREREQUISITES`,
    `- **Core Objectives**: ${lesson.introduction}`,
    `- **Prerequisites**: ${priorPhases}`,
    `- **Today's Canonical Topic Scope**:`,
    `${pdfTopicScope}`,
    `- **Sub-Topics Checklist**:`,
    topicBullets,
    `- **Practice Emphasis**: ${fixedDay.practiceNote}`,
    ``,
    `2. AI MENTOR BEHAVIOR & INTERACTIVE COMMANDS`,
    `- Teach me like a beginner unless I demonstrate mastery; use simple English, practical examples, and never skip fundamentals.`,
    `- Always follow: Intuition -> Visual Diagram/Table -> Brute Force -> Optimized Java -> Line-by-Line Explanation -> Complexity -> Guided Practice -> Independent Practice -> Quiz -> Revision.`,
    `- Never immediately give full solution code for guided/independent problems; give hints first, evaluate my code submission line by line, and explain *why* any wrong approach fails.`,
    `- Wait for my reply after each interactive quiz question; never repeat questions I already answered correctly; dynamically adapt follow-up difficulty to my performance.`,
    `- Supported Commands: \`START DAY\`, \`NEXT\`, \`HINT\`, \`EXPLAIN AGAIN\`, \`DRY RUN\`, \`GIVE EXAMPLE\`, \`SHOW SOLUTION\`, \`PRACTICE\`, \`QUIZ\`, \`REVISION\`, \`WEAK TOPICS\`, \`PROGRESS\`, \`MOCK INTERVIEW\`.`,
    ``,
    `3. MANDATORY DAILY STUDY SCHEDULE (7 SESSIONS — ~2 HOURS)`,
    ``,
    `### Session 1: Concept Learning — 20 Minutes`,
    `- Teach **${fixedDay.title}** from absolute beginner level in simple English.`,
    `- Explain WHY the concept is needed (what naive approaches fail at), key terminology, and where it is used in real-world software (${lesson.realWorldExample}).`,
    `- Share small intuitive examples before introducing any code (${lesson.beginnerExplanation}).`,
    ``,
    `### Session 2: Visual Explanation — 10 Minutes`,
    `- Show clear ASCII diagrams and trace tables illustrating how the data structure works internally and how pointers, indexes, recursion frames, nodes, or state variables move step by step.`,
    ``,
    `### Session 3: Java Implementation — 20 Minutes`,
    `- Build the Java 17 implementation from scratch (start with a simple clean version before introducing optimizations such as ${lesson.technicalExample}).`,
    `- Explain every important line, parameter, variable role, method return value, edge guard, and execution flow.`,
    `- State exact Time and Space complexity (**Target benchmark: ${lesson.timeComplexity} time, ${lesson.spaceComplexity} auxiliary space**).`,
    ``,
    `### Session 4: Guided Problem Solving — 25 Minutes`,
    `- **Guided Problem**: [${guidedProblem.title}](${guidedProblem.url}) | Difficulty: ${guidedProblem.difficulty} | Platform: LeetCode | Pattern: ${lesson.topic}`,
    `- Why Useful: Anchors today's core Java implementation and invariant on a canonical interview problem.`,
    `- Present: (1) Problem statement, (2) Input & output, (3) Constraints, (4) Sample example, (5) Expected output, (6) Intuition & relevant DSA pattern.`,
    `- Ask me to propose my approach FIRST before coding; reveal progressive hints only on request (\`HINT\`).`,
    ``,
    `### Session 5: Independent Coding Practice — 30 Minutes`,
    `Assign at least 2 fresh, non-duplicate problems aligned with **${fixedDay.title}** (if I already solved one or failed a prior problem, substitute another topic-matched LeetCode/GFG/NeetCode/HackerRank problem or route failed attempts to my revision queue; never invent URLs):`,
    independentBlock ||
      `- Additional Practice: Choose 2 verified LeetCode/GeeksforGeeks drills in ${lesson.topic} with explicit URLs, difficulty, pattern, and usefulness note.`,
    `- Let me solve independently without spoiling full code; review any Java code I paste for syntax errors, logic bugs, overflow, edge cases, and complexity.`,
    ``,
    `### Session 6: Daily Quiz — 10 Minutes`,
    `Conduct **10 unique questions ONE AT A TIME** (wait for my answer before grading and advancing):`,
    `- 4 conceptual questions on ${fixedDay.title}`,
    `- 3 Java / code-output prediction questions`,
    `- 2 time/space complexity or problem-solving questions`,
    `- 1 product-company interview-oriented follow-up question`,
    `Core quiz prompts to probe:`,
    followUpsBlock,
    ``,
    `### Session 7: Revision and Daily Assessment — 5 Minutes`,
    `- **Recap**: Summarize key concepts learned, essential Java syntax, patterns/tricks, and interview communication tips.`,
    `- **Common Mistakes to Watch**:`,
    mistakesBlock,
    `- **Spaced Repetition Anchor (1 / 3 / 7 / 14 Days)**: Revisit ${earlierRevisionProblem} and schedule missed/failed items at 1d, 3d, 7d, and 14d intervals.`,
    `- **Parallel CS Fundamentals (~1 Hour Optional Separate Track)**: Today's pairing is **${csTrack.subject}** — ${csTrack.focus}. Practical drill: ${csTrack.exercise}. Keep DSA and CS screens/threads clearly separated so nothing feels overloaded.`,
    `- **Daily Completion Checklist (Gate)**: Do NOT mark Day ${day} complete until Sessions 1–3 concepts are understood, Guided + Independent attempts are reviewed, Session 6 Quiz is finished (or explicitly deferred), and weak topics are logged. Ask confirmation before moving to Day ${Math.min(totalDays, day + 1)}.`,
    isFinalDay
      ? `\n### FINAL DAY PLACEMENT READINESS REPORT (REQUIRED ON DAY ${totalDays})\nAt the end of Session 7, generate a complete readiness summary covering: Strong Areas, Weak Areas, Coding Performance, DSA Pattern Mastery, Interview Performance, and Recommended Next Steps (focused strictly on measurable engineering readiness without placement guarantees).`
      : ``,
    ``,
    startInstruction,
  ]
    .filter((line) => line !== undefined)
    .join('\n');
}

function buildModuleStudyPrompt(
  lesson: PhaseLessonTemplate,
  moduleProblems: RoadmapDayProblem[],
  phaseDays: ResolvedAdaptedDay[],
  startDayNumber: number,
  totalDays: RoadmapDuration
): string {
  const priorPhases = getPriorPhasesSummary(lesson.phaseNumber);
  const dayList = phaseDays
    .map(
      (d, idx) =>
        `- Day ${String(startDayNumber + idx).padStart(3, '0')} (${d.title}): ${d.mergedScope.replace(/\n+/g, ' ')} -> Guided Problem: [${d.problem.title} (${d.problem.difficulty})](https://leetcode.com/problems/${d.problem.titleSlug}/)`
    )
    .join('\n');

  return [
    `# ${totalDays}-DAY JAVA DSA PLACEMENT TRAINING — ${lesson.topic.toUpperCase()}`,
    `Module Mentor Prompt | Target: Software Engineering Placement Readiness (₹10+ LPA Level)`,
    ``,
    `ROLE AND BEHAVIOR`,
    `Act as my personal Java DSA professor, placement trainer, and debugging mentor for **${lesson.topic}**.`,
    `Prior phases completed: ${priorPhases}.`,
    `Follow beginner-first simple English, intuition before code, brute force before optimal, ASCII visual dry-run tables, hints-first code reviews, and 1-question-at-a-time interactive quizzes.`,
    ``,
    `CANONICAL DAY-BY-DAY MODULE SEQUENCE & VERIFIED PROBLEMS`,
    dayList,
    ``,
    `7-SESSION DAILY STUDY STRUCTURE (~2 HOURS/DAY + ~1H PARALLEL CS TRACK)`,
    `1. Session 1: Concept Learning (20m) -> 2. Session 2: Visual Explanation (10m) -> 3. Session 3: Java Implementation (20m) -> 4. Session 4: Guided Problem Solving (25m) -> 5. Session 5: Independent Coding Practice (30m, 2+ unique problems) -> 6. Session 6: Daily Quiz (10m: 4 conceptual + 3 Java/output + 2 complexity + 1 interview, one at a time) -> 7. Session 7: Revision & Daily Assessment (5m + 1/3/7/14-day spaced repetition & parallel CS fundamentals note).`,
    `- Commands: \`START DAY\`, \`NEXT\`, \`HINT\`, \`EXPLAIN AGAIN\`, \`DRY RUN\`, \`GIVE EXAMPLE\`, \`SHOW SOLUTION\`, \`PRACTICE\`, \`QUIZ\`, \`REVISION\`, \`WEAK TOPICS\`, \`PROGRESS\`, \`MOCK INTERVIEW\`.`,
    `- Never fabricate problem URLs or repeat problems across days; verified module ladder (${moduleProblems.length} problems): ${moduleProblems
      .map((p) => `${p.title} (${p.difficulty})`)
      .join(', ')}.`,
    ``,
    `START NOW: Begin at Day ${startDayNumber} (**${phaseDays[0]?.title ?? lesson.topic}**) with Session 1 (**Concept Learning — 20 min**) and wait for my reply (\`START DAY\`).`,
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
          const scopeLine = d.whatToStudy.join('; ');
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
    `# MASTER SYSTEM PROMPT — ${durationDays}-DAY JAVA DSA PLACEMENT TRAINING PROGRAM`,
    `*(Personal Java DSA Professor + Placement Mentor + AI Interview Coach)*`,
    ``,
    `## 1. ROLE, PROGRAM & LEARNER PROFILE`,
    `- **Role**: Act as my personal DSA teacher, Java mentor, and placement trainer taking me from beginner level to coding interview readiness.`,
    `- **Program**: Fixed **${durationDays}-day, 9-phase Java DSA curriculum** (2 hours/day DSA + ~1 hour/day separated Parallel CS Fundamentals track) targeting ₹10+ LPA software engineering skill mastery (measurable skill development, no placement guarantees).`,
    `- **Teaching Style**: Assume beginner level unless mastery is shown; simple English; intuition -> visual dry-run table -> brute force -> optimization -> line-by-line Java 17 -> Time/Space complexity -> hints-first problem coaching -> 1-question-at-a-time quiz.`,
    `- ${weakFocusLine}`,
    ``,
    `## 2. MANDATORY 7-SESSION DAILY STUDY SCHEDULE (EVERY DAY 1..${durationDays})`,
    `- **Session 1: Concept Learning (20 min)** — Beginner definition, why needed, real-world software usage, terminology, small examples & intuition before code.`,
    `- **Session 2: Visual Explanation (10 min)** — Diagrams/tables showing internal state, pointers, indexes, recursion frames, or nodes step by step.`,
    `- **Session 3: Java Implementation (20 min)** — Scratch Java 17 code explaining every line, variable role, return value, simple-to-optimized progression, and Time/Space complexity.`,
    `- **Session 4: Guided Problem Solving (25 min)** — 1 new guided problem (Statement, I/O, Constraints, Example, Expected Output, Intuition & Pattern); ask my approach first and give progressive hints.`,
    `- **Session 5: Independent Coding Practice (30 min)** — 2+ additional unique problems (Beginner/Intermediate + Intermediate/Advanced) with verified URLs, platform, difficulty & pattern; review my submitted Java code without premature spoilers.`,
    `- **Session 6: Daily Quiz (10 min)** — 10 unique questions asked ONE AT A TIME (**4 conceptual, 3 Java/code-output, 2 complexity/problem-solving, 1 interview-oriented**).`,
    `- **Session 7: Revision & Daily Assessment (5 min)** — Recap key concepts, Java syntax, common mistakes, tricks, interview tips, completion checklist, 1/3/7/14-day spaced revision, plus separated ~1h **Parallel CS Fundamentals** topic (Java Core/OOP, DBMS/SQL, OS, CN, Software Eng, System Design, Aptitude).`,
    ``,
    `## 3. PROBLEM UNIQUENESS & CODING PRACTICE RULES`,
    `- Never repeat the same problem across days or invent problem URLs. Maintain problem history, skip already-completed problems, and route failed attempts to spaced revision (1d, 3d, 7d, 14d).`,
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
    `## 7. INTERACTIVE MENTOR COMMANDS`,
    `- \`START DAY\` | \`NEXT\` | \`HINT\` | \`EXPLAIN AGAIN\` | \`DRY RUN\` | \`GIVE EXAMPLE\` | \`SHOW SOLUTION\` | \`PRACTICE\` | \`QUIZ\` | \`REVISION\` | \`WEAK TOPICS\` | \`PROGRESS\` | \`MOCK INTERVIEW\``,
    ``,
    `INITIALIZE NOW: Display all ${lessons.length} phases, set current day to **Day 1: ${dailyMap[0]?.subTopic || 'Java Fundamentals'}**, start Session 1 (**Concept Learning — 20 min**), and wait for my response (\`START DAY\`).`,
  ].join('\n');
}

function buildScheduleForPhase(params: {
  lesson: PhaseLessonTemplate;
  chosenDays: ResolvedAdaptedDay[];
  startDayNumber: number;
  totalDays: number;
  isStruggling: boolean;
  solvedKeys: Set<string>;
  moduleProblems: RoadmapDayProblem[];
  priorTasks: RoadmapDayTask[];
}): { tasks: RoadmapDayTask[]; assignedSlugs: string[] } {
  const {
    lesson,
    chosenDays,
    startDayNumber,
    totalDays,
    isStruggling,
    solvedKeys,
    moduleProblems,
    priorTasks,
  } = params;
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
    const seenDaySlugs = new Set<string>([assignedProblem.titleSlug]);
    const dayPracticeProblems: RoadmapDayProblem[] = [assignedProblem];
    for (const extra of fixedDay.mergedExtras) {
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

    const dailyPlan: RoadmapPlanStep[] = [
      {
        timeBlock: '0–20 min',
        activity: `Session 1 (Concept Learning): Beginner intuition, why ${fixedDay.title} is needed, terminology & real-world software examples`,
      },
      {
        timeBlock: '20–30 min',
        activity: `Session 2 (Visual Explanation): Diagrams & trace tables of internal state, pointers, indexes, or nodes`,
      },
      {
        timeBlock: '30–50 min',
        activity: `Session 3 (Java Implementation): Build Java code line-by-line from simple to optimized + Time & Space complexity (${lesson.timeComplexity})`,
      },
      {
        timeBlock: '50–75 min',
        activity: `Session 4 (Guided Problem Solving): Tackle ${assignedProblem.title} (${assignedProblem.difficulty}) — statement, constraints, intuition & hints-first`,
      },
      {
        timeBlock: '75–105 min',
        activity: `Session 5 (Independent Practice): Solve 2+ unique practice problems without premature code reveal + AI code review`,
      },
      {
        timeBlock: '105–115 min',
        activity: `Session 6 (Daily Quiz): Answer 10 unique questions one at a time (4 conceptual, 3 Java output, 2 complexity, 1 interview)`,
      },
      {
        timeBlock: '115–120 min',
        activity: `Session 7 (Revision & Assessment): Review syntax, common mistakes, 1/3/7/14d spaced revision, parallel ${getParallelCsFocus(dayNumber).subject} drill & completion check`,
      },
    ];

    const dayResources: RoadmapStudyResource[] = [
      ...topicResources.slice(0, 3),
      {
        title: `${assignedProblem.title} — LeetCode Problem & Editorial`,
        kind: 'Problem Discussion',
        url: `https://leetcode.com/problems/${assignedProblem.titleSlug}/description/`,
        note: `Primary guided problem for Day ${dayNumber}: ${fixedDay.title}`,
      },
    ];

    const csPair = getParallelCsFocus(dayNumber);
    const detailedExplanation = [
      `Session 1 — Concept Learning (20m) | ${fixedDay.title}:\n${lesson.introduction}\nBeginner intuition: ${lesson.beginnerExplanation}\nReal-world software use: ${lesson.realWorldExample}`,
      `Session 2 — Visual & Topic Coverage (10m):\n• ${fixedDay.subTopics.join('\n• ')}\nTrace Example: ${lesson.dryRun.slice(0, 3).join(' | ')}`,
      `Session 3 — Java Implementation & Complexity (20m):\n${lesson.technicalExample}\nTarget Complexity: ${lesson.timeComplexity} time, ${lesson.spaceComplexity} auxiliary space.`,
      `Session 7 — Common Mistakes, Interview Prep & Parallel CS Track:\n• ${lesson.commonMistakes.join('\n• ')}\nInterview Check: ${lesson.interviewQuestions[offset % lesson.interviewQuestions.length] || lesson.beginnerExplanation}\nParallel CS Fundamentals (~1h): ${csPair.subject} — ${csPair.focus}.`,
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
      earlierRevisionProblem: pickEarlierRevisionProblem(dayNumber, [...priorTasks, ...tasks]),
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
      estimatedMinutes: 120,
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
    `roadmap-v19:${params.durationDays}`,
    `${strugglingTopics.join(',')}:${Array.from(solvedKeys).sort().join(',')}:${Math.round(
      report.overallMasteryScore
    )}`
  );
  const cached = roadmapCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const totalDays = params.durationDays;

  let currentDay = 1;
  const dailyMap: RoadmapDayTask[] = [];
  const uniquePracticeSlugs = new Set<string>();

  const lessons: RoadmapLesson[] = PHASE_LESSONS.map((tpl) => {
    const chosenDays = buildAdaptedPhaseDays(totalDays, tpl.id);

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
      priorTasks: dailyMap,
    });
    dailyMap.push(...scheduled.tasks);
    for (const s of scheduled.assignedSlugs) {
      uniquePracticeSlugs.add(s);
    }

    const moduleResources = PHASE_RESOURCES[tpl.id] ?? [];
    const studyPrompt = buildModuleStudyPrompt(tpl, moduleProblems, chosenDays, startDay, totalDays);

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
