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
  const isMockInterview = lesson.id === 'phase-11-placement-mastery';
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
    `## 6. INTERACTION & GENERATOR COMMANDS`,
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
    `roadmap-v16:${params.durationDays}`,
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
