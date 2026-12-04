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
  FIXED_120_DAYS,
  PHASE_RESOURCES,
  type FixedCurriculumDay,
} from './fixed120Curriculum.js';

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
    id: 'phase-1-foundations',
    topic: 'Phase 1: Programming & DSA Foundations',
    slug: 'array',
    matchTags: ['array', 'string', 'sorting', 'math', 'bit manipulation'],
    prerequisites: [],
    introduction:
      'Build rock-solid Java fundamentals (types, Scanner/BufferedReader, pass-by-value, Strings & StringBuilder), asymptotic Big-O analysis, basic array/sorting algorithms, and foundational math & bit operations before jumping into advanced interview patterns.',
    beginnerExplanation:
      'Think of Phase 1 as learning grammar and arithmetic before writing essays: once loops, indices, StringBuilder, Merge/Quick Sort, GCD, and Big-O bounds feel automatic, every advanced DSA pattern becomes much easier.',
    realWorldExample:
      'Choosing StringBuilder when assembling large logs in Java, sorting e-commerce results cleanly, and estimating whether an algorithm finishes under 1 second for n = 10^5 items.',
    technicalExample:
      'Use single-pass O(n) prefix accumulation or O(n log n) Merge Sort instead of O(n^2) nested scans or repeated immutable String `+` concatenation inside loops.',
    javaImplementation: `class Solution {
    public int[] runningSum(int[] nums) {
        int[] ans = new int[nums.length];
        int running = 0;
        for (int i = 0; i < nums.length; i++) {
            running += nums[i];
            ans[i] = running;
        }
        return ans;
    }
}`,
    lineByLineExplanation: [
      'Line 3: Allocate result array ans of size nums.length.',
      'Line 4: Initialize running accumulator to 0.',
      'Line 5-8: Single linear scan O(n) updating running sum safely within [0..n-1] bounds.',
    ],
    dryRun: [
      'Input: nums = [1, 2, 3, 4]',
      'i=0: running=1 -> ans=[1,0,0,0]',
      'i=1: running=3 -> ans=[1,3,0,0]',
      'i=2: running=6 -> ans=[1,3,6,0]',
      'i=3: running=10 -> ans=[1,3,6,10]',
    ],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n) output / O(1) extra',
    commonMistakes: [
      'Using <= nums.length instead of < nums.length causing ArrayIndexOutOfBoundsException.',
      'Concatenating immutable Java Strings with += inside loops, degrading O(n) to O(n^2).',
      'Forgetting Java integer overflow when reversing numbers or summing large ints.',
    ],
    interviewQuestions: [
      'How do input constraints (n <= 10^3 vs n <= 10^5) reveal the required Big-O complexity?',
      'Why is Merge Sort stable with guaranteed O(n log n) worst-case while Quick Sort is O(n^2) worst-case?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p1-1',
        question: 'If n <= 10^5 in an online assessment, which worst-case time complexity will usually trigger Time Limit Exceeded (TLE)?',
        options: ['O(n)', 'O(n log n)', 'O(n^2)'],
        correctIndex: 2,
        explanation: 'At n = 10^5, n^2 = 10^10 operations, far exceeding typical ~10^8 ops/sec execution limits.',
      },
    ],
  },
  {
    phaseNumber: 2,
    fixedSpan120: 12,
    id: 'phase-2-arrays-hashing',
    topic: 'Phase 2: Arrays, Hashing & Core Patterns',
    slug: 'hash-table',
    matchTags: ['array', 'hash table', 'prefix sum', 'two pointers', 'sliding window', 'matrix'],
    prerequisites: ['Phase 1: Programming & DSA Foundations'],
    extraWarmupProblems: [
      { title: 'Contains Duplicate', titleSlug: 'contains-duplicate', difficulty: 'Easy', url: 'https://leetcode.com/problems/contains-duplicate/' },
      { title: 'Two Sum', titleSlug: 'two-sum', difficulty: 'Easy', url: 'https://leetcode.com/problems/two-sum/' },
    ],
    introduction:
      'Master the highest-frequency interview patterns: Prefix/Suffix arrays, Kadane’s algorithm, HashMap/HashSet O(1) lookup, Prefix Sum + HashMap, Two Pointers, Fixed/Variable Sliding Windows, and 2D Matrix sweeps.',
    beginnerExplanation:
      'Almost every array/string optimization eliminates a repeated inner scan—either by caching seen elements in a HashMap, maintaining a running prefix sum, or sliding two monotonic pointers across the array.',
    realWorldExample:
      'Detecting duplicate usernames in O(1) via HashSet, computing 7-day rolling averages via Sliding Window, and finding peak profit ranges via Kadane.',
    technicalExample:
      'For Subarray Sum Equals K (including negatives), store prefixSum -> frequency in HashMap and add countMap.getOrDefault(runningSum - k, 0).',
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
      'Line 6: Seed prefixCount with (0 -> 1) so subarrays starting at index 0 count accurately.',
      'Line 8-10: Update running sum, check how many earlier prefixes equal (sum - k), then record sum.',
    ],
    dryRun: [
      'nums = [1, 1, 1], k = 2 -> map = {0: 1}',
      'num=1: sum=1, map.get(-1)=0, map={0:1, 1:1}',
      'num=1: sum=2, map.get(0)=1 -> count=1, map={0:1, 1:1, 2:1}',
      'num=1: sum=3, map.get(1)=1 -> count=2',
    ],
    timeComplexity: 'O(n) average',
    spaceComplexity: 'O(n)',
    commonMistakes: [
      'Using variable-size Sliding Window when negative numbers break sum monotonicity (use Prefix Sum + HashMap instead).',
      'Checking HashMap complement AFTER inserting the current element (causes self-pairing).',
      'Initializing Kadane bestSum = 0 when all array numbers can be negative.',
    ],
    interviewQuestions: [
      'Why does Sliding Window fail with negative numbers in sum == k, and how does Prefix Sum + HashMap solve it?',
      'When do Two Pointers beat a HashMap in space complexity?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p2-1',
        question: 'Why must prefixCount.put(0, 1) be called before looping in Subarray Sum Equals K?',
        options: [
          'So any prefix nums[0..i] summing directly to k finds (sum - k == 0) in the map',
          'To avoid NullPointerException on empty arrays',
          'Because HashMap keys start at 1 by default',
        ],
        correctIndex: 0,
        explanation: 'Without (0 -> 1), valid subarrays starting at index 0 would be missed when sum == k.',
      },
    ],
  },
  {
    phaseNumber: 3,
    fixedSpan120: 8,
    id: 'phase-3-binary-search',
    topic: 'Phase 3: Binary Search & Searching Patterns',
    slug: 'binary-search',
    matchTags: ['binary search', 'sorting'],
    prerequisites: ['Phase 2: Arrays, Hashing & Core Patterns'],
    introduction:
      'Cut monotonic search spaces in half every step—covering lower/upper bounds, rotated sorted arrays, binary search on candidate answer spaces (Koko/Ship Packages), and dual-array median partitions.',
    beginnerExplanation:
      'Even when an array is NOT sorted, whenever a yes/no condition stays false then turns permanently true (`FFFTTTT`), Binary Search can pinpoint the exact boundary answer in O(log Range).',
    realWorldExample:
      'Using `git bisect` across 10,000 commits or choosing minimum server throughput needed to finish all jobs within D hours.',
    technicalExample:
      'Binary Search on Answer: choose [lo, hi] bounds, compute mid safely as `lo + (hi - lo) / 2`, test greedy `canFinish(mid)`, and tighten bounds monotonically.',
    javaImplementation: `class Solution {
    public int search(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }
}`,
    lineByLineExplanation: [
      'Line 3: Inclusive search interval [lo, hi].',
      'Line 5: Overflow-safe mid computation avoiding (lo + hi) overflow.',
      'Line 6-8: Halve search interval strictly to eliminate infinite loops.',
    ],
    dryRun: [
      'nums = [-1, 0, 3, 5, 9, 12], target = 9',
      'lo=0, hi=5 -> mid=2 (3 < 9) -> lo=3',
      'lo=3, hi=5 -> mid=4 (9 == 9) -> return 4',
    ],
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Integer overflow in (lo + hi) / 2 when lo and hi are large.',
      'Infinite loop when setting lo = mid with (lo + hi) / 2 rounding down.',
    ],
    interviewQuestions: [
      'How do you decide search bounds [lo, hi] for Binary Search on Answer problems?',
      'How do duplicate values in a rotated sorted array affect worst-case runtime?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p3-1',
        question: 'What invariant makes "Koko Eating Bananas" solvable via Binary Search on Answer?',
        options: [
          'If eating speed k finishes within h hours, every speed > k also finishes (monotonic feasibility)',
          'The piles array is already sorted',
          'Hours h is always a power of 2',
        ],
        correctIndex: 0,
        explanation: 'Monotonicity guarantees all false answers precede all true answers, allowing O(log maxPile) binary search.',
      },
    ],
  },
  {
    phaseNumber: 4,
    fixedSpan120: 12,
    id: 'phase-4-ll-stack-queue',
    topic: 'Phase 4: Linked Lists, Stacks & Queues',
    slug: 'linked-list',
    matchTags: ['linked list', 'stack', 'queue', 'monotonic stack'],
    prerequisites: ['Phase 2: Arrays, Hashing & Core Patterns'],
    introduction:
      'Master pointer-based Linked Lists (singly, doubly, circular, Floyd cycles, LRU sentinel lists) alongside LIFO/Monotonic Stacks and FIFO/Monotonic Deques for O(n) next-greater and sliding-max queries.',
    beginnerExplanation:
      'Dummy nodes eliminate Linked List null-head bugs; Stacks remember unmatched/waiting elements until a closing/greater trigger pops them; Queues process items fairly in arrival order.',
    realWorldExample:
      'Doubly Linked List + HashMap LRU Cache, IDE bracket matching, undo stacks, and CPU task/packet queues.',
    technicalExample:
      'Use `ArrayDeque<Integer>` to maintain a decreasing stack of indices for Daily Temperatures—popping indices once a warmer day arrives.',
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
      'Line 6: Use non-synchronized ArrayDeque instead of legacy Stack.',
      'Line 8-11: Pop all cooler days solved by current temperature at index i.',
      'Line 12: Push index i onto monotonic decreasing stack.',
    ],
    dryRun: [
      'temps = [73, 74, 75]',
      'i=0: stack=[0]; i=1: pop 0 (ans[0]=1), stack=[1]; i=2: pop 1 (ans[1]=1), stack=[2] -> [1,1,0]',
    ],
    timeComplexity: 'O(n) amortized',
    spaceComplexity: 'O(n)',
    commonMistakes: [
      'Dereferencing fast.next.next without verifying fast != null && fast.next != null.',
      'Losing the tail reference during linked list reversal by forgetting nextTemp = curr.next.',
      'Storing temperatures instead of indices in Monotonic Stack when distance is needed.',
    ],
    interviewQuestions: [
      'Why does Floyd cycle entry detection work when resetting slow = head and advancing both 1 step?',
      'Why is the inner while-loop inside Monotonic Stack still O(n) total?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p4-1',
        question: 'Why prefer ArrayDeque over java.util.Stack in modern Java interviews?',
        options: [
          'ArrayDeque is faster without legacy Vector synchronized locking overhead',
          'java.util.Stack cannot store Integers',
          'ArrayDeque uses O(1) total memory regardless of size',
        ],
        correctIndex: 0,
        explanation: 'java.util.Stack extends synchronized Vector; ArrayDeque is the modern fast Deque/Stack implementation.',
      },
    ],
  },
  {
    phaseNumber: 5,
    fixedSpan120: 10,
    id: 'phase-5-recursion-backtracking',
    topic: 'Phase 5: Recursion & Backtracking',
    slug: 'backtracking',
    matchTags: ['recursion', 'backtracking'],
    prerequisites: ['Phase 1: Programming & DSA Foundations', 'Phase 4: Linked Lists, Stacks & Queues'],
    introduction:
      'Visualize call stacks and recursion trees confidently, build include/exclude subsequence generators, and solve constrained combinatorial search (Permutations, Combination Sum, Word Search, N-Queens, Sudoku) using choose-explore-undo.',
    beginnerExplanation:
      'Recursion solves a big task by assuming the smaller task works plus a clean Base Case; Backtracking explores every branch of a decision tree, undoing each choice before trying the next branch.',
    realWorldExample:
      'Solving Sudoku constraints, generating regex/word combinations, and pathfinding in mazes.',
    technicalExample:
      'Add `nums[i]` to `path`, recurse with `i + 1` (or `i` for reuse), then remove last element from `path` so siblings start clean.',
    javaImplementation: `import java.util.*;

class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        backtrack(0, nums, new ArrayList<>(), res);
        return res;
    }

    private void backtrack(int idx, int[] nums, List<Integer> path, List<List<Integer>> res) {
        res.add(new ArrayList<>(path));
        for (int i = idx; i < nums.length; i++) {
            path.add(nums[i]);
            backtrack(i + 1, nums, path, res);
            path.remove(path.size() - 1);
        }
    }
}`,
    lineByLineExplanation: [
      'Line 11: Snapshot `new ArrayList<>(path)` so subsequent removals do not erase saved subsets.',
      'Line 12-15: Choose nums[i], explore forward, then undo choice (`remove(size - 1)`).',
    ],
    dryRun: [
      'nums = [1, 2]',
      'path=[] -> res=[[]]; push 1 -> res=[[],[1]]; push 2 -> res=[[],[1],[1,2]]; pop 2; pop 1; push 2 -> res=[[],[1],[1,2],[2]]',
    ],
    timeComplexity: 'O(n * 2^n)',
    spaceComplexity: 'O(n) recursion call stack',
    commonMistakes: [
      'Writing res.add(path) instead of res.add(new ArrayList<>(path)), leaving empty references.',
      'Omitting duplicate-skip sorting in Subsets II / Combination Sum II.',
    ],
    interviewQuestions: [
      'Why does N-Queens check columns and diagonals in O(1) using boolean arrays?',
      'What is the difference between start = i + 1 (Combinations) and used[] boolean array (Permutations)?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p5-1',
        question: 'In Subsets II (input contains duplicates), what condition skips duplicate branches at the same recursion level?',
        options: [
          'Sort nums first, then skip when i > start && nums[i] == nums[i - 1]',
          'Check nums[i] == nums[0] only',
          'Never skip duplicates in loops',
        ],
        correctIndex: 0,
        explanation: 'Sorting places duplicates adjacent; skipping i > start avoids re-starting an identical branch at the same depth.',
      },
    ],
  },
  {
    phaseNumber: 6,
    fixedSpan120: 14,
    id: 'phase-6-trees-bst',
    topic: 'Phase 6: Binary Trees & Binary Search Trees',
    slug: 'binary-tree',
    matchTags: ['tree', 'binary tree', 'binary search tree', 'depth-first search', 'breadth-first search'],
    prerequisites: ['Phase 5: Recursion & Backtracking', 'Phase 4: Linked Lists, Stacks & Queues'],
    introduction:
      'Master hierarchical tree structures: Recursive/Iterative Preorder, Inorder & Postorder DFS, Level-Order/Zigzag BFS, Height/Diameter/Max Path Sum, Tree Views, LCA, Serialization, and full BST search/insert/delete/validation.',
    beginnerExplanation:
      'Every tree node sits above a smaller left tree and right tree. Ask left and right subtrees for their answers (DFS) or visit nodes floor-by-floor using a Queue (BFS).',
    realWorldExample:
      'Browser HTML DOM, file system folder trees, database B-Tree/BST indexes, and syntax parse trees.',
    technicalExample:
      'Validate BST using propagated `(Long.MIN_VALUE, Long.MAX_VALUE)` range bounds rather than just checking `left.val < root.val < right.val`.',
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
      'Line 3: Use 64-bit Long bounds so Integer.MIN_VALUE / MAX_VALUE node values validate safely.',
      'Line 7: Empty subtree is a valid BST.',
      'Line 8-9: Enforce strict range and tighten upper bound for left subtree, lower bound for right subtree.',
    ],
    dryRun: [
      'Tree: 5 -> (1, 7 -> (6, 8))',
      'validate(5, -INF, +INF): OK -> validate(1, -INF, 5) true, validate(7, 5, +INF) OK',
      'If 7 had left child 4: validate(4, 5, 7) -> 4 <= 5 -> returns false!',
    ],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h) height (O(log n) balanced, O(n) skewed)',
    commonMistakes: [
      'Only comparing node against immediate left/right children instead of ancestor range bounds in BST validation.',
      'Returning subtree height when solving Diameter or Max Path Sum without updating global best.',
    ],
    interviewQuestions: [
      'How do you compute Diameter of Binary Tree in single O(n) pass rather than O(n^2)?',
      'Why is Inorder traversal sorted ascending on every valid Binary Search Tree?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p6-1',
        question: 'In Binary Tree Maximum Path Sum, why do we clamp `Math.max(0, dfs(child))` before adding a branch?',
        options: [
          'A negative subtree path lowers the total sum, so excluding that branch yields a better path',
          'Tree nodes cannot hold negative numbers',
          'It changes time complexity from O(n^2) to O(n)',
        ],
        correctIndex: 0,
        explanation: 'Dropping negative branch contributions preserves optimality while keeping valid non-empty root paths.',
      },
    ],
  },
  {
    phaseNumber: 7,
    fixedSpan120: 8,
    id: 'phase-7-heaps',
    topic: 'Phase 7: Heaps & Priority Queues',
    slug: 'heap-priority-queue',
    matchTags: ['heap (priority queue)', 'heap'],
    prerequisites: ['Phase 6: Binary Trees & Binary Search Trees'],
    introduction:
      'Use Min-Heaps, Max-Heaps, Java PriorityQueue comparators, capped Top-K heaps, Balanced Two Heaps (Running Median), K-Way sorted merging, and greedy task scheduling.',
    beginnerExplanation:
      'When you repeatedly need the current smallest or largest item from a dynamic stream, sorting the whole list every time is too slow—a Heap maintains the top extreme in O(log n) per update.',
    realWorldExample:
      'Hospital ER triage queues, live gaming leaderboards (Top 100), and OS CPU task schedulers.',
    technicalExample:
      'Maintain two balanced heaps (`maxHeap` for smaller half, `minHeap` for larger half) so median is always peek() or average of the two roots in O(1).',
    javaImplementation: `import java.util.*;

class Solution {
    public int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        for (int n : nums) {
            minHeap.offer(n);
            if (minHeap.size() > k) {
                minHeap.poll();
            }
        }
        return minHeap.peek();
    }
}`,
    lineByLineExplanation: [
      'Line 5: Java PriorityQueue is a Min-Heap by default.',
      'Line 6-10: Keep only the k largest elements; smaller items automatically pop off.',
      'Line 11: The root of the k-sized Min-Heap is the exact k-th largest element.',
    ],
    dryRun: [
      'nums = [3, 2, 1, 5, 6, 4], k = 2',
      'heap retains largest 2 -> [5, 6], root peek() = 5',
    ],
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(k)',
    commonMistakes: [
      'Using Max-Heap instead of Min-Heap of size k for Kth Largest (wastes O(n) heap space instead of O(k)).',
      'Writing `(a, b) -> b - a` in Java Comparators which can integer-overflow on extreme negative/positive ints; use `Integer.compare(b, a)` cleanly.',
    ],
    interviewQuestions: [
      'Why is building a heap bottom-up via heapify O(n) rather than O(n log n)?',
      'How does Quickselect achieve O(n) average time vs Heap O(n log k)?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p7-1',
        question: 'Which heap type keeps space at O(k) when finding the K largest elements in a huge stream?',
        options: [
          'A Min-Heap capped at size K (root holds the smallest of the top K)',
          'A Max-Heap storing all N elements',
          'A Queue sorted after every insertion',
        ],
        correctIndex: 0,
        explanation: 'Evicting from the minimum root guarantees anything smaller than the current top-K leaves in O(log k).',
      },
    ],
  },
  {
    phaseNumber: 8,
    fixedSpan120: 16,
    id: 'phase-8-graphs',
    topic: 'Phase 8: Graph Algorithms',
    slug: 'graph',
    matchTags: ['graph', 'topological sort', 'union find', 'shortest path'],
    prerequisites: ['Phase 6: Binary Trees & Binary Search Trees', 'Phase 7: Heaps & Priority Queues'],
    introduction:
      'Master Graph modeling (Adjacency List/Matrix), BFS shortest hop, DFS connected components, Directed/Undirected cycle detection, Grid Multi-Source BFS, Bipartite coloring, Kahn Topological Sort, Dijkstra, Bellman-Ford, Floyd-Warshall, Union-Find (DSU), and Prim/Kruskal MST.',
    beginnerExplanation:
      'Graphs extend trees by allowing arbitrary links and loops—always track `visited` (on enqueue for BFS, on entry for DFS) so cycles never loop infinitely.',
    realWorldExample:
      'Google Maps shortest-time routing (Dijkstra), npm dependency build ordering (Topological Sort), and social network clusters (Union-Find).',
    technicalExample:
      'Use Kahn BFS topological sort: enqueue nodes with indegree 0, decrement neighbors upon polling, and check `processed == numCourses` to detect cycles.',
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
      'Line 5-11: Build directed dependency graph and incoming degree count.',
      'Line 12-15: Seed Queue with prerequisite-free courses (indegree == 0).',
      'Line 17-24: Unlock dependent courses and verify zero cycles blocked remaining nodes.',
    ],
    dryRun: [
      'numCourses=2, prerequisites=[[1,0]] (0 -> 1)',
      'q=[0] -> poll 0 (taken=1) -> indegree[1]=0 -> q=[1] -> poll 1 (taken=2) -> true',
    ],
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
    commonMistakes: [
      'Marking graph nodes visited on BFS pop instead of enqueue (duplicate work & TLE).',
      'Applying Dijkstra to graphs containing negative edge weights.',
      'Omitting 3-state recursion-stack tracking in directed DFS cycle detection.',
    ],
    interviewQuestions: [
      'When do you pick Dijkstra vs Bellman-Ford vs Unweighted BFS?',
      'How do Path Compression + Union by Size give near-O(1) DSU amortized performance?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p8-1',
        question: 'When should a neighbor be marked visited in standard Graph BFS to prevent redundant queueing?',
        options: [
          'Immediately right when enqueuing it into the Queue',
          'Right after popping it out of the Queue',
          'Only after the entire level completes',
        ],
        correctIndex: 0,
        explanation: 'Marking upon enqueue ensures multiple paths at the same distance never enqueue the same vertex repeatedly.',
      },
    ],
  },
  {
    phaseNumber: 9,
    fixedSpan120: 16,
    id: 'phase-9-dp',
    topic: 'Phase 9: Dynamic Programming',
    slug: 'dynamic-programming',
    matchTags: ['dynamic programming', 'memoization'],
    prerequisites: ['Phase 5: Recursion & Backtracking', 'Phase 2: Arrays, Hashing & Core Patterns'],
    introduction:
      'Turn exponential brute-force recursion into polynomial solutions across 1D DP, House Robber, 2D Grid DP, 0/1 & Unbounded Knapsack, LIS, LCS/Edit Distance, Interval DP, Stock Finite-State DP, Tree DP, and 1D space compression.',
    beginnerExplanation:
      'If a recursive tree solves the exact same subproblem twice, store its answer in a table (`memo` or `dp[]`) once so every state is computed only once.',
    realWorldExample:
      'Spell-checker minimum edit distance, text diff tools (LCS), and optimal resource allocation under budget.',
    technicalExample:
      'Unbounded Knapsack (Coin Change): `dp[a] = min(dp[a], 1 + dp[a - coin])` looping capacities forward so coins can be reused.',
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
      'Line 5-7: Sentinel amount + 1 avoids Integer.MAX_VALUE + 1 overflow; base case dp[0] = 0.',
      'Line 8-12: Transition across all sub-amounts from 1..amount using any valid coin <= a.',
      'Line 14: If unreachable, return -1.',
    ],
    dryRun: [
      'coins=[1,2,5], amount=4',
      'dp=[0,5,5,5,5] -> dp[1]=1, dp[2]=1, dp[3]=2, dp[4]=2',
    ],
    timeComplexity: 'O(amount * coins.length)',
    spaceComplexity: 'O(amount)',
    commonMistakes: [
      'Confusing 0/1 Knapsack (loop capacity backwards) vs Unbounded Knapsack (loop capacity forwards).',
      'Initializing sentinel to Integer.MAX_VALUE then adding 1 (causes negative overflow!).',
    ],
    interviewQuestions: [
      'Why does the 1D 0/1 Knapsack loop iterate capacity from target down to weight?',
      'How does Longest Increasing Subsequence drop from O(n^2) to O(n log n) using Patience Sorting?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p9-1',
        question: 'In 1D space-optimized 0/1 Knapsack, why must the inner weight loop run from W down to wt[i]?',
        options: [
          'So dp[w - wt[i]] still reflects the previous row rather than reusing the same item multiple times',
          'Java loops run faster backwards',
          'To skip items with positive weight',
        ],
        correctIndex: 0,
        explanation: 'Updating backwards ensures each item contributes at most once per row transition.',
      },
    ],
  },
  {
    phaseNumber: 10,
    fixedSpan120: 8,
    id: 'phase-10-greedy-trie-bits',
    topic: 'Phase 10: Greedy, Tries & Bit Manipulation',
    slug: 'greedy',
    matchTags: ['greedy', 'trie', 'bit manipulation'],
    prerequisites: ['Phase 9: Dynamic Programming', 'Phase 8: Graph Algorithms'],
    introduction:
      'Prove greedy local choices and interval scheduling invariants cleanly, master bitwise masks & XOR algebra, and implement Prefix Tries (`TrieNode[26]`, wildcards, Word Search II, Maximum XOR Trie) plus Sweep Line ideas.',
    beginnerExplanation:
      'Greedy takes the locally optimal choice when a mathematical proof guarantees no regret; Tries organize strings character-by-character so prefix lookups take O(word length) regardless of dictionary size.',
    realWorldExample:
      'Autocomplete search bars (Trie), calendar meeting room conflict scheduling (Intervals), and hardware flags/permissions (Bit Manipulation).',
    technicalExample:
      'Merge overlapping sorted intervals: keep extending `last[1] = Math.max(last[1], curr[1])` while `curr[0] <= last[1]`.',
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
      'Line 5: Sort by interval start using safe Integer.compare.',
      'Line 8-12: Append non-overlapping interval or extend previous merged end.',
    ],
    dryRun: [
      '[[1,3],[2,6],[8,10]] -> [1,3] overlaps [2,6] -> [1,6]; [8,10] disjoint -> [[1,6],[8,10]]',
    ],
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    commonMistakes: [
      'Sorting Non-overlapping Intervals by start time instead of earliest finish time.',
      'Forgetting operator precedence around bitwise `&` (`(n & 1) == 0`, not `n & 1 == 0`).',
    ],
    interviewQuestions: [
      'How do you know when an optimization problem requires DP instead of a Greedy choice?',
      'Why does Word Search II with a Trie outperform running backtracking per word?',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p10-1',
        question: 'In Interval Scheduling / Non-overlapping Intervals, why sort by earliest END time?',
        options: [
          'Leaving as much remaining timeline free afterward maximizes room for future non-overlapping intervals',
          'Start time never matters in any interval problem',
          'Sorting by end time eliminates sorting time complexity',
        ],
        correctIndex: 0,
        explanation: 'Exchange argument proves finishing earliest always leaves at least as much room as any alternative choice.',
      },
    ],
  },
  {
    phaseNumber: 11,
    fixedSpan120: 6,
    id: 'phase-11-placement-mastery',
    topic: 'Phase 11: Placement & Interview Mastery',
    slug: 'dynamic-programming',
    matchTags: ['array', 'hash table', 'binary search', 'graph', 'dynamic programming'],
    prerequisites: ['Phase 9: Dynamic Programming', 'Phase 10: Greedy, Tries & Bit Manipulation'],
    introduction:
      'Execute realistic timed mock interviews across Arrays/Hashing, Linear Structures/Binary Search, Trees/Heaps/Graphs, DP/Greedy, a 90-minute OA simulation, and the Final Comprehensive Technical Interview.',
    beginnerExplanation:
      'In real 10–20 LPA interviews, nobody names the topic upfront—you must recognize the pattern from clues, explain brute force cleanly, optimize with Java, handle edge cases, and prove complexity under time pressure.',
    realWorldExample:
      '90-minute campus/product Online Assessments and 45-minute live technical whiteboarding rounds.',
    technicalExample:
      'Combine Two Pointers / Stack invariants (e.g., Trapping Rain Water O(n) / O(1)) while articulating Brute -> Prefix Arrays -> Optimal O(1) space trade-offs aloud.',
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
      'Line 3-4: Converge two pointers inward tracking leftMax and rightMax.',
      'Line 6-13: Process whichever side has the shorter boundary, since shorter side strictly bounds trapped water.',
    ],
    dryRun: [
      'height=[0,1,0,2]: l=0 (0)->l=1 (1)->l=2 (0, leftMax=1 -> water+=1)',
    ],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Jumping into coding without checking constraints (e.g., n <= 10^5, empty input, integer overflow).',
      'Staying silent instead of narrating invariants and dry-running sample inputs.',
    ],
    interviewQuestions: [
      'Given an unfamiliar problem with n <= 10^5, how do you systematically narrow down the 20 core DSA patterns?',
      'Walk through upgrading Trapping Rain Water from O(n) space prefix arrays to O(1) space two pointers.',
    ],
    practiceProblems: [],
    quiz: [
      {
        id: 'q-p11-1',
        question: 'In a live coding interview, what is the strongest sequence after hearing the problem statement?',
        options: [
          'Clarify constraints & examples -> Explain Brute Force & bottleneck -> Propose Optimal Pattern -> Dry run -> Code & test edge cases',
          'Start typing the first optimal code line silently without examples',
          'Ask the interviewer which data structure to import first',
        ],
        correctIndex: 0,
        explanation: 'Clear communication, brute-force baseline, and structured dry runs before coding score highest on problem-solving rubrics.',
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
  offset: number;
  fixedDay: FixedCurriculumDay;
  lesson: PhaseLessonTemplate;
  phase: RoadmapDayPhase;
  targetProblemName: string;
  difficulty: string;
  moduleProblems: RoadmapDayProblem[];
}): string {
  const {
    day,
    totalDays,
    offset,
    fixedDay,
    lesson,
    phase,
    targetProblemName,
    difficulty,
    moduleProblems,
  } = params;
  const priorPhases = getPriorPhasesSummary(lesson.phaseNumber);
  const topicBullets = fixedDay.subTopics.map((s) => `- ${s}`).join('\n');
  const mistakesBlock = lesson.commonMistakes.map((m) => `- ${m}`).join('\n');
  const followUpsBlock = lesson.interviewQuestions.map((q) => `- ${q}`).join('\n');

  const earlierRevisionProblem = pickEarlierRevisionProblem(day);
  const peerProblems = moduleProblems
    .filter((p) => p.title.toLowerCase() !== targetProblemName.toLowerCase())
    .slice(Math.max(0, offset - 1), Math.max(0, offset - 1) + 4);
  const practiceLadder = [
    `1. [Primary] ${targetProblemName} (${difficulty}) — Today's core problem`,
    ...peerProblems.map((p, i) => `${i + 2}. ${p.title} (${p.difficulty}) — Module reinforcement`),
  ].join('\n');

  const isMockInterview = lesson.id === 'phase-11-placement-mastery';
  const isAssessmentDay = phase === 'Revision & Quiz';
  const sessionModeHeader = isMockInterview
    ? `SESSION MODE: LIVE ₹10–20 LPA TECHNICAL INTERVIEW SIMULATOR (Timed Interviewer Role — evaluate brute force -> optimal transition, edge cases, complexity & Java code cleanly)`
    : isAssessmentDay
      ? `SESSION MODE: TIMED REVISION & PHASE CUMULATIVE ASSESSMENT EXAMINER (Zero hints during test window; grade strictly out of 100 and log weak areas to spaced revision)`
      : fixedDay.isWeeklyRevision
        ? `SESSION MODE: 7th-DAY CUMULATIVE REVISION + DIAGNOSTIC ASSESSMENT (Review prior 6 days & consolidate before advancing)`
        : `SESSION MODE: COMMON TEACHING CONTRACT — INTERACTIVE ONE-CONCEPT-AT-A-TIME MENTOR (Hints-First; Never spoil code before my attempt)`;

  const startInstruction = isMockInterview
    ? `INITIALIZE DAY ${day}: Present Mock Question 1 without revealing any pattern or code, ask me to clarify constraints and propose brute force first, and pause for my reply.`
    : isAssessmentDay
      ? `INITIALIZE DAY ${day}: Give a crisp 3-minute recap of key traps from prior days (${Math.max(1, day - 6)}–${Math.max(1, day - 1)}), confirm pending revisions, and begin Question 1 of the interactive assessment (or Challenge 1 when I type "Take Test").`
      : `INITIALIZE DAY ${day}: Run the Prerequisite Check from earlier days, show Day ${day} Learning Objectives (Part A), then teach **Part B (Absolute Basics Steps 1–6: Definition, Purpose, Intuition, Real-World Analogy, Visual ASCII Trace)** ONE concept at a time and STOP at the first checkpoint question before showing Java code or coding challenges.`;

  const requiredScopeText = fixedDay.subTopics.join('; ');
  const primaryProblemUrl = `https://leetcode.com/problems/${fixedDay.problem.titleSlug}/`;

  return [
    `# DAY ${day} OF ${totalDays} JAVA DSA DAILY MASTER PROMPT — ${fixedDay.title.toUpperCase()}`,
    `Module: ${lesson.topic} | Phase Checkpoint: ${phase} | Target: ₹10–20 LPA Product Companies (2–3 hrs/day Java DSA)`,
    `${sessionModeHeader}`,
    `*(Note: Structured learning plan for placement prep alongside Java, OOP, DBMS, OS, CN, SQL & projects.)*`,
    ``,
    `You are continuing my fixed ${totalDays}-day Java DSA placement course. Today is **Day ${day} of ${totalDays}**, and the exact scheduled topic is **${fixedDay.title}**. Do not change the day number, replace the topic, or jump ahead. Teach this topic strictly under the **Common Teaching Contract** below.`,
    ``,
    `## COMMON TEACHING CONTRACT — DAY ${day} SCOPE & PREREQUISITES`,
    `- **Programming Language**: Java 17 (beginner-friendly clarity first; \`ArrayDeque\`, \`HashMap\`, \`HashSet\`, \`PriorityQueue\` where needed)`,
    `- **Today's Required Scope**: ${requiredScopeText}.`,
    `- **Practice Emphasis**: ${fixedDay.practiceNote}`,
    `- **Prerequisite Check** (${priorPhases}): Briefly check what I should already know from earlier days. If I have a gap, explain ONLY the necessary prerequisite cleanly and return immediately to Day ${day}.`,
    `- **Mandatory Concept Checklist**:`,
    topicBullets,
    ``,
    `## Interactive Pacing Protocol & Suggested Commands`,
    `- Teach ONE concept at a time and pause for my response at natural checkpoints. Never introduce advanced terminology without defining it first, and never jump into future-phase topics in depth.`,
    `- Commands I may type: \`Today's Lesson\`, \`Continue Learning\`, \`continue\`, \`hint\` / \`Give Hint\`, \`next question\`, \`Review My Code\`, \`Take Test\`, \`Revise\`, \`My Progress\`, \`Show Roadmap\`, \`NEXT DAY\`.`,
    ``,
    `## Part A: Learning Objectives (Role & Interview Context)`,
    `- Act as my personal DSA professor, Java coding mentor, and placement interview trainer. Assume basic Java knowledge; do NOT assume I know **${fixedDay.title}**.`,
    `- Explain: what **${fixedDay.title}** means, why interviewers ask it, real-world usage (${lesson.realWorldExample}), prerequisites, and 3 measurable skills I will master today.`,
    ``,
    `## Part B: Explain from Absolute Basics (Mandatory 12-Step Sequence)`,
    `Cover sequentially without skipping foundations:`,
    `1. Simple definition & purpose | 2. Why it is needed (why naive solutions fail) | 3. Prerequisites | 4. Intuition & real-world analogy | 5. Visual representation / ASCII state diagram | 6. Step-by-step algorithm | 7. Clean Java implementation | 8. Line-by-line explanation | 9. Complete dry run with variable values | 10. Time & space complexity (**${lesson.timeComplexity} time, ${lesson.spaceComplexity} space**) | 11. Edge cases (empty, 1-element, duplicates, negatives, integer overflow, index bounds) | 12. Common mistakes & interview traps:`,
    mistakesBlock,
    ``,
    `## Part C & D: Progressive Difficulty & Brute Force to Optimal`,
    `- Follow the 7-level ladder: **Level 1 Absolute beginner -> Level 2 Basic implementation -> Level 3 Easy problems -> Level 4 Intermediate concepts & pattern variations -> Level 5 Medium interview problems -> Level 6 Advanced concepts -> Level 7 Selected Hard problems (when appropriate)**. Do not jump straight to hard optimizations.`,
    `- For every major problem: (a) understand the problem -> (b) derive brute force + prove correctness + compute complexity -> (c) identify the exact bottleneck -> (d) derive the optimal Java approach -> (e) trace both and compare why optimal wins.`,
    `- Technical Anchor Example: ${lesson.technicalExample}`,
    ``,
    `## Part E: Curated Practice Set (5–8 Authentic Problems — Hints-First Policy)`,
    practiceLadder,
    `- Primary Verified Link: [${targetProblemName} (${difficulty})](${primaryProblemUrl})`,
    `- Add 1–3 complementary authentic LeetCode / GeeksforGeeks / HackerRank / NeetCode problems (Easy/Medium mix + at most 1 Hard if appropriate). **Do NOT fabricate problem names or URLs.** Provide summary, constraints, sample I/O, and expected concept — wait for my attempt before giving code.`,
    ``,
    `## Part F: Interactive Coding Challenge & Java Code Review`,
    `- Give ONE coding challenge at a time starting with **"${targetProblemName}" (${difficulty})**. NEVER reveal the complete solution before my attempt.`,
    `- Use the progressive **4-Level Hint Ladder** when I say \`hint\` or \`Give Hint\`: **Hint 1 (Conceptual nudge) -> Hint 2 (Pattern) -> Hint 3 (Algorithm steps) -> Hint 4 (Pseudocode) -> Full solution ONLY after genuine attempt or explicit request**.`,
    `- **Code Review Rules**: Whenever I submit Java code, check: (1) compilation/syntax, (2) logic, (3) edge cases, (4) integer overflow, (5) index boundaries, (6) time & space complexity, and (7) readability. Explain each bug and guide me to fix it before showing a corrected version.`,
    ``,
    `## Pattern Recognition Training`,
    `- Explain exact problem-statement clues, constraint signals (\`n <= 500\` vs \`n <= 10^5\` vs \`n <= 20\`), input/output properties, when **${fixedDay.title}** works vs when it FAILS (what alternative pattern to pick), combinations with prior patterns, and common interview traps.`,
    ``,
    `## Part G: Daily Quiz & Required 5-Category Assessment (Interactive — Ask One at a Time)`,
    `Prepare and test me interactively **ONE question at a time** (do not repeat questions unnecessarily; keep introductory Day 1–2 questions beginner-appropriate while covering all 5 categories):`,
    `- **10 MCQs** (conceptual, Java nuances & complexity — with explanations after I answer)`,
    `- **5 Output-Prediction Questions** (trace tricky Java snippets step by step)`,
    `- **3 Debugging Exercises** (find and fix off-by-one, overflow, null, or state bugs)`,
    `- **3 Pattern-Identification Questions** (name the optimal pattern + justify without coding)`,
    `- **2 Coding Challenges** (guided via Hints-First policy)`,
    `Key focus areas for today:`,
    followUpsBlock,
    ``,
    `## Part H: Daily Homework, Spaced Revision & 100-Mark End-of-Day Gate`,
    `- **Recap & Homework**: Summarize takeaways, Java templates, mistakes to avoid, plus 2 Easy + 2 Medium drills and **1 Mandatory Revision Problem**: ${earlierRevisionProblem}.`,
    `- **Spaced Revision Register**: Log any missed/weak concepts and schedule revisions after **1 day, 3 days, 7 days, and 14 days**.`,
    `- **100-Mark Day ${day} Evaluation Scorecard**: Concept (20) + Java Implementation (20) + Brute-to-Optimal Logic (25) + Complexity & Edge Cases (15) + Interactive Quiz & Debugging (10) + Independent Coding Challenge (10) = 100.`,
    `- **Completion Rule**: Do NOT mark Day ${day} complete until learning, practice, and assessment are completed (if I explicitly override completion, record that override). Save a compact progress summary (current day, phase, score, weak topics, revision dates) and wait for \`NEXT DAY\` before starting Day ${Math.min(totalDays, day + 1)}.`,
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
    .map((d) => `- Day ${d.day}: ${d.title} -> [${d.problem.title} (${d.problem.difficulty})]`)
    .join('\n');

  return [
    `# MASTER MODULE MENTOR PROMPT — ${lesson.topic.toUpperCase()}`,
    `Placement Target: ₹10–20 LPA (Java DSA & Technical Interview Mastery)`,
    ``,
    `Act as my dedicated CS professor, Java mentor, and coding interview trainer for **${lesson.topic}** under the **Common Teaching Contract**.`,
    `Prior phases completed: ${priorPhases}.`,
    ``,
    `## FIXED DAY-BY-DAY MODULE SEQUENCE`,
    dayList,
    ``,
    `## COMMON TEACHING CONTRACT & MODULE PROTOCOL (PART A–H)`,
    `- Follow the exact day numbers above without skipping topics or changing the roadmap order.`,
    `- Teach ONE concept at a time: **Part A (Objectives & Prerequisite Check)** -> **Part B (12-Step Absolute Basics: definition, why naive fails, intuition, visual ASCII diagram, algorithm, Java code, dry run, complexity, edge cases, traps)** -> **Part C & D (7-Level Difficulty Ladder + Brute Force -> Optimal)** -> **Part E (5–8 Curated Authentic Problems with verified links)** -> **Part F (Hints-First Hint 1–4 Challenge + Java Code Review)** -> **Part G (Interactive 5-Category Assessment: 10 MCQs + 5 Output + 3 Debugging + 3 Pattern-ID + 2 Challenges)** -> **Part H (Homework, 1/3/7/14-Day Spaced Revision & 100-Mark Gate)**.`,
    `- Highlight pattern clues, when the pattern fails, and wait for \`NEXT DAY\` after assessment.`,
    `- Complete problem ladder in this module (${moduleProblems.length} core problems): ${moduleProblems
      .map((p) => `${p.title} (${p.difficulty})`)
      .join(', ')}.`,
    ``,
    `Start at the first day of ${lesson.topic} (**Day ${phaseDays[0]?.day ?? 1}: ${phaseDays[0]?.title ?? lesson.topic}**) using Part A & Part B from absolute basics.`,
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
          const subBullets = (fixedMatch?.subTopics ?? d.whatToStudy)
            .slice(0, 4)
            .map((b) => `  - ${b}`)
            .join('\n');
          return [
            `### Day ${String(d.day).padStart(3, '0')}: ${d.subTopic}`,
            subBullets,
            `  - Practice: ${d.problems[0]?.title ?? d.focusTitle} (${d.problems[0]?.difficulty ?? 'Mixed'})`,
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
    `# MASTER SYSTEM PROMPT: ${durationDays}-DAY JAVA DSA PLACEMENT MASTERY PROGRAM`,
    `*(Personal CS Professor + Java Coding Expert + Technical Interview Trainer + ${durationDays}-Day Daily Prompt Generator)*`,
    ``,
    `## 1. YOUR ROLE & PLACEMENT TARGET`,
    `You are my personal DSA curriculum designer, CS professor, Java 17 coding mentor, and technical interview trainer.`,
    `Your responsibility is to train me from absolute beginner level to advanced Data Structures and Algorithms interview readiness within a fixed **${durationDays}-day curriculum** targeting **₹10–20 LPA** software engineering roles at product-based companies.`,
    `- You are NOT a random coding-question generator. Treat the fixed ${durationDays}-day curriculum below as the single source of truth.`,
    `- This is a structured learning plan (not a placement guarantee); pair daily DSA (2–3 hrs/day) alongside Java, OOP, DBMS, OS, CN, SQL, aptitude, and projects.`,
    ``,
    `## 2. STUDENT PROFILE & CURRENT LEVEL`,
    `- Programming Language: Java`,
    `- Baseline Skills: Basic Java syntax, arrays/strings familiarity, sorting/binary search/recursion/linked lists/stacks/HashMap/HashSet exposure, basic fixed sliding window — aiming to strengthen foundations and master medium/hard interview patterns independently.`,
    `- Learning Style: Zero-assumption explanations, real-world analogies, ASCII visual traces, line-by-line Java implementations, complete variable dry runs, brute-force to optimal derivations, and interactive hands-on coding.`,
    `- Daily Study Commitment: 2–3 hours/day across **${durationDays} days**.`,
    `- ${weakFocusLine}`,
    ``,
    `## 3. NON-NEGOTIABLE CURRICULUM & PERSISTENT PROGRESS RULES`,
    `1. Strictly follow the exact day numbers and topic sequence — NEVER reorder, skip "easy" days, or silently change the roadmap.`,
    `2. Generate or teach **ONLY ONE DAY AT A TIME**. Start at Day 1, then STOP at checkpoints / end-of-day gate and wait for my command (\`NEXT DAY\`, \`continue\`, etc.).`,
    `3. If I miss a day or struggle, provide remedial explanation and extra drills inside the **same pending day** — never shift day numbers or reset progress.`,
    `4. On every session start/restart, restore and display: exact **Current Day, Phase, Last Completed Checkpoint, Pending Revisions, and Today's Learning Objectives** from persistent storage (never reset because a chat ended).`,
    `5. Every 7th day (Weekly Revision) and every Phase end must include cumulative revision and diagnostic assessment while keeping original day numbering intact.`,
    `6. Only mark a day complete after learning + practice + assessment are finished (unless I explicitly override completion, which you must record).`,
    ``,
    `## 4. COMMON TEACHING CONTRACT — MANDATORY FOR EVERY DAY`,
    `Every day's lesson or generated daily prompt MUST enforce all sections A–H below:`,
    `- **Part A: Learning Objectives & Prerequisite Check** — Topic meaning, interview importance, real-world uses, prerequisite verification (patch gaps concisely without derailing today's topic).`,
    `- **Part B: Teach from Absolute Basics (12-Step Sequence)** — (1) Definition & purpose -> (2) Why needed / why naive fails -> (3) Prerequisites -> (4) Intuition & real-world analogy -> (5) Visual ASCII diagram -> (6) Step-by-step algorithm -> (7) Clean Java code -> (8) Line-by-line explanation -> (9) Complete dry run table -> (10) Time & Space complexity -> (11) Edge cases (empty, 1-element, duplicates, negatives, overflow, index bounds) -> (12) Common mistakes & interview traps.`,
    `- **Part C: 7-Level Progressive Difficulty + Brute Force to Optimal** — Level 1 Absolute beginner -> Level 2 Basic implementation -> Level 3 Easy problems -> Level 4 Intermediate concepts -> Level 5 Medium interview problems -> Level 6 Advanced concepts -> Level 7 Selected Hard problems (when appropriate). Always derive Brute Force -> Complexity Bottleneck -> Optimized Java Approach -> Trade-off comparison.`,
    `- **Part D: Pattern Recognition** — Keyword clues, constraints (\`n <= 500\` vs \`10^5\` vs \`20\`), input/output traits, when the technique applies vs fails, and combinations with prior patterns.`,
    `- **Part E: Practice Set (5–8 Authentic Problems)** — Balanced Easy/Medium (+ at most 1 Hard unless warranted) using real LeetCode, GeeksforGeeks, HackerRank, or NeetCode titles & verified links (no fabricated titles/URLs), ordered Easy -> Medium -> Hard with summaries, constraints, and examples.`,
    `- **Part F: Interactive Challenge, Hints-First Ladder & Code Review** — Give ONE challenge at a time; NEVER reveal complete solution before my attempt; offer **Hint 1 (Concept) -> Hint 2 (Pattern) -> Hint 3 (Steps) -> Hint 4 (Pseudocode) -> Full Code only after genuine attempt or request**. Review submitted Java for compilation, logic, overflow, bounds, complexity, and readability.`,
    `- **Part G: Required 5-Category Daily Assessment (Ask ONE Question at a Time)** — **10 MCQs** with explanations + **5 Output-Prediction Questions** + **3 Debugging Exercises** + **3 Pattern-Identification Questions** + **2 Coding Challenges** (calibrated to introductory vs advanced days).`,
    `- **Part H: Daily Homework, Spaced Revision & End-of-Day Gate** — Takeaways recap, templates, 2 Easy + 2 Medium + 1 earlier revision problem, Weak Topics tracking (**1d -> 3d -> 7d -> 14d** spaced intervals), compact saveable progress record, and **100-Mark Evaluation** before advancing.`,
    ``,
    `## 5. FIXED ${durationDays}-DAY DSA CURRICULUM (CANONICAL SOURCE OF TRUTH)`,
    curriculumText,
    ``,
    `## 6. PERMANENT 20-PATTERN RECOGNITION REFERENCE`,
    TWENTY_PATTERN_REFERENCE,
    ``,
    `## 7. DAILY PERFORMANCE EVALUATION (100 MARKS)`,
    `Concept (20) + Java Code (20) + Brute-to-Optimal Logic (25) + Complexity & Edge Cases (15) + Interactive Assessment (10) + Independent Coding Challenge (10) = 100.`,
    `90–100 Excellent | 75–89 Good | 60–74 Needs Revision | <60 Remedial Reinforcement Required.`,
    ``,
    `## 8. INTERACTION & GENERATOR COMMANDS`,
    `- \`Today's Lesson\` / \`Continue Learning\`: Open exact current day or resume from last saved checkpoint.`,
    `- \`NEXT DAY\` / \`REGENERATE\` / \`MORE DETAILS\`: Generate the next day's standalone teaching prompt (one day at a time), rewrite with deeper clarity, or expand sections.`,
    `- \`SHOW ROADMAP\` / \`SHOW PROGRESS\` / \`My Progress\`: Show canonical ${durationDays}-day roadmap, completed days, scores, solved problems, and weak topics.`,
    `- \`Revise\` / \`REVISION PROMPT\` / \`Take Test\` / \`TEST PROMPT\`: Surface 1/3/7/14-day due revisions or launch the scheduled assessment without losing roadmap position.`,
    `- \`Give Hint\` / \`Review My Code\`: Step up Hint 1–4 without spoiling code, or audit submitted Java code.`,
    ``,
    `INITIALIZE NOW: Display all ${lessons.length} phases, set current day to **Day 1: ${dailyMap[0]?.subTopic || 'Introduction to DSA'}**, show Day 1 under the Common Teaching Contract (Prerequisite Check + Part A Learning Objectives + Part B Step 1–6 Basics), and STOP cleanly waiting for my response or \`NEXT DAY\`.`,
  ].join('\n');
}

function selectCompressedPhaseDays(
  phaseDays: FixedCurriculumDay[],
  targetCount: number
): FixedCurriculumDay[] {
  if (targetCount >= phaseDays.length) return phaseDays;
  if (targetCount <= 1) {
    const finalInterview = phaseDays.find((d) => d.title === 'FINAL DSA INTERVIEW');
    return [finalInterview ?? phaseDays[0]];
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
    assignedSlugs.push(assignedProblem.titleSlug);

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
      offset,
      fixedDay,
      lesson,
      phase,
      targetProblemName: assignedProblem.title,
      difficulty: assignedProblem.difficulty,
      moduleProblems,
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
      problems: [assignedProblem],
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
    `roadmap-v14:${params.durationDays}`,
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
      ? `Fixed 11-Phase ${totalDays}-Day Java DSA Placement Mastery Roadmap (₹10–20 LPA Track) with extra practice reinforcement on: ${strugglingTopics
          .slice(0, 3)
          .join(', ')}.`
      : `Fixed 11-Phase ${totalDays}-Day Java DSA Placement Mastery Roadmap progressing systematically from Day 1 Foundations to Day ${totalDays} Final DSA Interview.`;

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
