import type { FixedDayProblemRef } from './fixed120Curriculum.js';

function p(
  title: string,
  titleSlug: string,
  difficulty: 'Easy' | 'Medium' | 'Hard'
): FixedDayProblemRef {
  return {
    title,
    titleSlug,
    difficulty,
    url: `https://leetcode.com/problems/${titleSlug}/`,
  };
}

/**
 * Complementary LeetCode problems for Days 1–120 aligned to the 9-Phase Java DSA Roadmap.
 * Every day pairs its canonical primary problem with 2+ topic-matched problems (including
 * every explicit problem number listed in the roadmap).
 */
export const DAY_EXTRA_PROBLEMS: Record<number, FixedDayProblemRef[]> = {
  // Phase 1: Java Fundamentals (Days 1–10)
  1: [
    p('Build Array from Permutation', 'build-array-from-permutation', 'Easy'),
    p('Final Value of Variable After Performing Operations', 'final-value-of-variable-after-performing-operations', 'Easy'),
  ],
  2: [
    p('Convert the Temperature', 'convert-the-temperature', 'Easy'),
    p('Smallest Even Multiple', 'smallest-even-multiple', 'Easy'),
  ],
  3: [
    p('Number of Steps to Reduce a Number to Zero', 'number-of-steps-to-reduce-a-number-to-zero', 'Easy'),
    p('Sum Multiples', 'sum-multiples', 'Easy'),
  ],
  4: [
    p('Reverse Integer', 'reverse-integer', 'Medium'),
    p('Count of Matches in Tournament', 'count-of-matches-in-tournament', 'Easy'),
  ],
  5: [
    p('Count the Digits That Divide a Number', 'count-the-digits-that-divide-a-number', 'Easy'),
    p('Add Digits', 'add-digits', 'Easy'),
  ],
  6: [
    p('Sum of All Odd Length Subarrays', 'sum-of-all-odd-length-subarrays', 'Easy'),
    p('Create Target Array in the Given Order', 'create-target-array-in-the-given-order', 'Easy'),
  ],
  7: [
    p('Richest Customer Wealth', 'richest-customer-wealth', 'Easy'),
    p('Move Zeroes', 'move-zeroes', 'Easy'),
  ],
  8: [
    p('To Lower Case', 'to-lower-case', 'Easy'),
    p('Reverse Words in a String III', 'reverse-words-in-a-string-iii', 'Easy'),
  ],
  9: [
    p('Valid Palindrome', 'valid-palindrome', 'Easy'),
    p('Reverse String', 'reverse-string', 'Easy'),
  ],
  10: [
    p('Design an Ordered Stream', 'design-an-ordered-stream', 'Easy'),
    p('Range Sum Query - Immutable', 'range-sum-query-immutable', 'Easy'),
  ],

  // Phase 2: Arrays and Problem-Solving Patterns (Days 11–25)
  11: [
    p('How Many Numbers Are Smaller Than the Current Number', 'how-many-numbers-are-smaller-than-the-current-number', 'Easy'),
    p('Check If N and Its Double Exist', 'check-if-n-and-its-double-exist', 'Easy'),
  ],
  12: [
    p('Third Maximum Number', 'third-maximum-number', 'Easy'),
    p('Max Consecutive Ones', 'max-consecutive-ones', 'Easy'),
  ],
  13: [
    p('Container With Most Water', 'container-with-most-water', 'Medium'),
    p('3Sum', '3sum', 'Medium'),
  ],
  14: [
    p('Remove Element', 'remove-element', 'Easy'),
    p('Remove Duplicates from Sorted Array II', 'remove-duplicates-from-sorted-array-ii', 'Medium'),
  ],
  15: [
    p('Find Pivot Index', 'find-pivot-index', 'Easy'),
    p('Find the Highest Altitude', 'find-the-highest-altitude', 'Easy'),
  ],
  16: [
    p('Product of Array Except Self', 'product-of-array-except-self', 'Medium'),
    p('Continuous Subarray Sum', 'continuous-subarray-sum', 'Medium'),
  ],
  17: [
    p('Intersection of Two Arrays', 'intersection-of-two-arrays', 'Easy'),
    p('Happy Number', 'happy-number', 'Easy'),
  ],
  18: [
    p('First Unique Character in a String', 'first-unique-character-in-a-string', 'Easy'),
    p('Majority Element', 'majority-element', 'Easy'),
  ],
  19: [
    p('Design HashSet', 'design-hashset', 'Easy'),
    p('Group Anagrams', 'group-anagrams', 'Medium'),
  ],
  20: [
    p('Number of Sub-arrays of Size K and Average Greater than or Equal to Threshold', 'number-of-sub-arrays-of-size-k-and-average-greater-than-or-equal-to-threshold', 'Medium'),
    p('Maximum Number of Vowels in a Substring of Given Length', 'maximum-number-of-vowels-in-a-substring-of-given-length', 'Medium'),
  ],
  21: [
    p('Minimum Size Subarray Sum', 'minimum-size-subarray-sum', 'Medium'),
    p('Max Consecutive Ones III', 'max-consecutive-ones-iii', 'Medium'),
  ],
  22: [
    p('Fruit Into Baskets', 'fruit-into-baskets', 'Medium'),
    p('Find All Anagrams in a String', 'find-all-anagrams-in-a-string', 'Medium'),
  ],
  23: [
    p('Maximum Product Subarray', 'maximum-product-subarray', 'Medium'),
    p('Maximum Sum Circular Subarray', 'maximum-sum-circular-subarray', 'Medium'),
  ],
  24: [
    p('Set Matrix Zeroes', 'set-matrix-zeroes', 'Medium'),
    p('Transpose Matrix', 'transpose-matrix', 'Easy'),
  ],
  25: [
    p('Rotate Image', 'rotate-image', 'Medium'),
    p('Valid Sudoku', 'valid-sudoku', 'Medium'),
  ],

  // Phase 3: Searching and Sorting (Days 26–35)
  26: [
    p('Guess Number Higher or Lower', 'guess-number-higher-or-lower', 'Easy'),
    p('Sqrt(x)', 'sqrtx', 'Easy'),
  ],
  27: [
    p('First Bad Version', 'first-bad-version', 'Easy'),
    p('Find Smallest Letter Greater Than Target', 'find-smallest-letter-greater-than-target', 'Easy'),
  ],
  28: [
    p('Single Element in a Sorted Array', 'single-element-in-a-sorted-array', 'Medium'),
    p('Find Peak Element', 'find-peak-element', 'Medium'),
  ],
  29: [
    p('Capacity To Ship Packages Within D Days', 'capacity-to-ship-packages-within-d-days', 'Medium'),
    p('Split Array Largest Sum', 'split-array-largest-sum', 'Hard'),
  ],
  30: [
    p('Find Minimum in Rotated Sorted Array', 'find-minimum-in-rotated-sorted-array', 'Medium'),
    p('Search in Rotated Sorted Array II', 'search-in-rotated-sorted-array-ii', 'Medium'),
  ],
  31: [
    p('Squares of a Sorted Array', 'squares-of-a-sorted-array', 'Easy'),
    p('Insertion Sort List', 'insertion-sort-list', 'Medium'),
  ],
  32: [
    p('Merge Sorted Array', 'merge-sorted-array', 'Easy'),
    p('Sort List', 'sort-list', 'Medium'),
  ],
  33: [
    p('Sort Array By Parity II', 'sort-array-by-parity-ii', 'Easy'),
    p('Largest Number', 'largest-number', 'Medium'),
  ],
  34: [
    p('Merge Intervals', 'merge-intervals', 'Medium'),
    p('Custom Sort String', 'custom-sort-string', 'Medium'),
  ],
  35: [
    p('Search a 2D Matrix II', 'search-a-2d-matrix-ii', 'Medium'),
    p('Median of Two Sorted Arrays', 'median-of-two-sorted-arrays', 'Hard'),
  ],

  // Phase 4: Recursion and Linear Data Structures (Days 36–50)
  36: [
    p('Power of Three', 'power-of-three', 'Easy'),
    p('Power of Four', 'power-of-four', 'Easy'),
  ],
  37: [
    p('Count Good Numbers', 'count-good-numbers', 'Medium'),
    p('Find the Winner of the Circular Game', 'find-the-winner-of-the-circular-game', 'Medium'),
  ],
  38: [
    p('Reverse String', 'reverse-string', 'Easy'),
    p('Climbing Stairs', 'climbing-stairs', 'Easy'),
  ],
  39: [
    p('Subsets II', 'subsets-ii', 'Medium'),
    p('Letter Case Permutation', 'letter-case-permutation', 'Medium'),
  ],
  40: [
    p('Combination Sum', 'combination-sum', 'Medium'),
    p('Combination Sum II', 'combination-sum-ii', 'Medium'),
  ],
  41: [
    p('Delete Node in a Linked List', 'delete-node-in-a-linked-list', 'Medium'),
    p('Remove Linked List Elements', 'remove-linked-list-elements', 'Easy'),
  ],
  42: [
    p('Middle of the Linked List', 'middle-of-the-linked-list', 'Easy'),
    p('Palindrome Linked List', 'palindrome-linked-list', 'Easy'),
  ],
  43: [
    p('Linked List Cycle II', 'linked-list-cycle-ii', 'Medium'),
    p('Find the Duplicate Number', 'find-the-duplicate-number', 'Medium'),
  ],
  44: [
    p('Remove Nth Node From End of List', 'remove-nth-node-from-end-of-list', 'Medium'),
    p('Intersection of Two Linked Lists', 'intersection-of-two-linked-lists', 'Easy'),
  ],
  45: [
    p('Remove All Adjacent Duplicates In String', 'remove-all-adjacent-duplicates-in-string', 'Easy'),
    p('Backspace String Compare', 'backspace-string-compare', 'Easy'),
  ],
  46: [
    p('Min Stack', 'min-stack', 'Medium'),
    p('Evaluate Reverse Polish Notation', 'evaluate-reverse-polish-notation', 'Medium'),
  ],
  47: [
    p('Next Greater Element I', 'next-greater-element-i', 'Easy'),
    p('Next Greater Element II', 'next-greater-element-ii', 'Medium'),
  ],
  48: [
    p('Design Circular Deque', 'design-circular-deque', 'Medium'),
    p('Time Needed to Buy Tickets', 'time-needed-to-buy-tickets', 'Easy'),
  ],
  49: [
    p('Implement Stack using Queues', 'implement-stack-using-queues', 'Easy'),
    p('Dota2 Senate', 'dota2-senate', 'Medium'),
  ],
  50: [
    p('Reorder List', 'reorder-list', 'Medium'),
    p('Simplify Path', 'simplify-path', 'Medium'),
  ],

  // Phase 5: Trees, BST and Heaps (Days 51–65)
  51: [
    p('Count Complete Tree Nodes', 'count-complete-tree-nodes', 'Easy'),
    p('Root Equals Sum of Children', 'root-equals-sum-of-children', 'Easy'),
  ],
  52: [
    p('Binary Tree Postorder Traversal', 'binary-tree-postorder-traversal', 'Easy'),
    p('N-ary Tree Preorder Traversal', 'n-ary-tree-preorder-traversal', 'Easy'),
  ],
  53: [
    p('Binary Tree Zigzag Level Order Traversal', 'binary-tree-zigzag-level-order-traversal', 'Medium'),
    p('Average of Levels in Binary Tree', 'average-of-levels-in-binary-tree', 'Easy'),
  ],
  54: [
    p('Minimum Depth of Binary Tree', 'minimum-depth-of-binary-tree', 'Easy'),
    p('Invert Binary Tree', 'invert-binary-tree', 'Easy'),
  ],
  55: [
    p('Symmetric Tree', 'symmetric-tree', 'Easy'),
    p('Path Sum', 'path-sum', 'Easy'),
  ],
  56: [
    p('Balanced Binary Tree', 'balanced-binary-tree', 'Easy'),
    p('Subtree of Another Tree', 'subtree-of-another-tree', 'Easy'),
  ],
  57: [
    p('Binary Tree Right Side View', 'binary-tree-right-side-view', 'Medium'),
    p('Count Good Nodes in Binary Tree', 'count-good-nodes-in-binary-tree', 'Medium'),
  ],
  58: [
    p('Range Sum of BST', 'range-sum-of-bst', 'Easy'),
    p('Convert Sorted Array to Binary Search Tree', 'convert-sorted-array-to-binary-search-tree', 'Easy'),
  ],
  59: [
    p('Search in a Binary Search Tree', 'search-in-a-binary-search-tree', 'Easy'),
    p('Delete Node in a BST', 'delete-node-in-a-bst', 'Medium'),
  ],
  60: [
    p('Lowest Common Ancestor of a Binary Search Tree', 'lowest-common-ancestor-of-a-binary-search-tree', 'Medium'),
    p('Minimum Absolute Difference in BST', 'minimum-absolute-difference-in-bst', 'Easy'),
  ],
  61: [
    p('Take Gifts From the Richest Pile', 'take-gifts-from-the-richest-pile', 'Easy'),
    p('Sort Characters By Frequency', 'sort-characters-by-frequency', 'Medium'),
  ],
  62: [
    p('Final Array State After K Multiplication Operations I', 'final-array-state-after-k-multiplication-operations-i', 'Easy'),
    p('Minimum Number Game', 'minimum-number-game', 'Easy'),
  ],
  63: [
    p('Task Scheduler', 'task-scheduler', 'Medium'),
    p('Reorganize String', 'reorganize-string', 'Medium'),
  ],
  64: [
    p('Last Stone Weight', 'last-stone-weight', 'Easy'),
    p('Kth Smallest Element in a Sorted Matrix', 'kth-smallest-element-in-a-sorted-matrix', 'Medium'),
  ],
  65: [
    p('Find Median from Data Stream', 'find-median-from-data-stream', 'Hard'),
    p('Top K Frequent Words', 'top-k-frequent-words', 'Medium'),
  ],

  // Phase 6: Advanced Patterns (Days 66–78)
  66: [
    p('Best Time to Buy and Sell Stock II', 'best-time-to-buy-and-sell-stock-ii', 'Medium'),
    p('Can Place Flowers', 'can-place-flowers', 'Easy'),
  ],
  67: [
    p('Lemonade Change', 'lemonade-change', 'Easy'),
    p('Maximum Ice Cream Bars', 'maximum-ice-cream-bars', 'Medium'),
  ],
  68: [
    p('Jump Game II', 'jump-game-ii', 'Medium'),
    p('Partition Labels', 'partition-labels', 'Medium'),
  ],
  69: [
    p('Merge Intervals', 'merge-intervals', 'Medium'),
    p('Interval List Intersections', 'interval-list-intersections', 'Medium'),
  ],
  70: [
    p('Meeting Rooms II', 'meeting-rooms-ii', 'Medium'),
    p('Minimum Number of Arrows to Burst Balloons', 'minimum-number-of-arrows-to-burst-balloons', 'Medium'),
  ],
  71: [
    p('Largest Rectangle in Histogram', 'largest-rectangle-in-histogram', 'Hard'),
    p('Car Fleet', 'car-fleet', 'Medium'),
  ],
  72: [
    p('Search Suggestions System', 'search-suggestions-system', 'Medium'),
    p('Replace Words', 'replace-words', 'Medium'),
  ],
  73: [
    p('Design Add and Search Words Data Structure', 'design-add-and-search-words-data-structure', 'Medium'),
    p('Maximum XOR of Two Numbers in an Array', 'maximum-xor-of-two-numbers-in-an-array', 'Medium'),
  ],
  74: [
    p('N-Queens II', 'n-queens-ii', 'Hard'),
    p('Sudoku Solver', 'sudoku-solver', 'Hard'),
  ],
  75: [
    p('Palindrome Partitioning', 'palindrome-partitioning', 'Medium'),
    p('Letter Combinations of a Phone Number', 'letter-combinations-of-a-phone-number', 'Medium'),
  ],
  76: [
    p('Power of Two', 'power-of-two', 'Easy'),
    p('Reverse Bits', 'reverse-bits', 'Easy'),
  ],
  77: [
    p('Number of 1 Bits', 'number-of-1-bits', 'Easy'),
    p('Counting Bits', 'counting-bits', 'Easy'),
  ],
  78: [
    p('Candy', 'candy', 'Hard'),
    p('Hand of Straights', 'hand-of-straights', 'Medium'),
  ],

  // Phase 7: Graph Algorithms (Days 79–94)
  79: [
    p('Maximal Network Rank', 'maximal-network-rank', 'Medium'),
    p('Minimum Number of Vertices to Reach All Nodes', 'minimum-number-of-vertices-to-reach-all-nodes', 'Medium'),
  ],
  80: [
    p('Island Perimeter', 'island-perimeter', 'Easy'),
    p('Flood Fill', 'flood-fill', 'Easy'),
  ],
  81: [
    p('Rotting Oranges', 'rotting-oranges', 'Medium'),
    p('01 Matrix', '01-matrix', 'Medium'),
  ],
  82: [
    p('All Paths From Source to Target', 'all-paths-from-source-to-target', 'Medium'),
    p('Evaluate Division', 'evaluate-division', 'Medium'),
  ],
  83: [
    p('Max Area of Island', 'max-area-of-island', 'Medium'),
    p('Surrounded Regions', 'surrounded-regions', 'Medium'),
  ],
  84: [
    p('Count Unreachable Pairs of Nodes in an Undirected Graph', 'count-unreachable-pairs-of-nodes-in-an-undirected-graph', 'Medium'),
    p('Satisfiability of Equality Equations', 'satisfiability-of-equality-equations', 'Medium'),
  ],
  85: [
    p('Course Schedule', 'course-schedule', 'Medium'),
    p('Loud and Rich', 'loud-and-rich', 'Medium'),
  ],
  86: [
    p('Alien Dictionary', 'alien-dictionary', 'Hard'),
    p('Find All Possible Recipes from Given Supplies', 'find-all-possible-recipes-from-given-supplies', 'Medium'),
  ],
  87: [
    p('Course Schedule II', 'course-schedule-ii', 'Medium'),
    p('Parallel Courses', 'parallel-courses', 'Medium'),
  ],
  88: [
    p('Possible Bipartition', 'possible-bipartition', 'Medium'),
    p('Flower Planting With No Adjacent', 'flower-planting-with-no-adjacent', 'Medium'),
  ],
  89: [
    p('Nearest Exit from Entrance in Maze', 'nearest-exit-from-entrance-in-maze', 'Medium'),
    p('As Far from Land as Possible', 'as-far-from-land-as-possible', 'Medium'),
  ],
  90: [
    p('Path With Minimum Effort', 'path-with-minimum-effort', 'Medium'),
    p('Path with Maximum Probability', 'path-with-maximum-probability', 'Medium'),
  ],
  91: [
    p('Find the City With the Smallest Number of Neighbors at a Threshold Distance', 'find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance', 'Medium'),
    p('Minimum Cost to Reach Destination in Time', 'minimum-cost-to-reach-destination-in-time', 'Hard'),
  ],
  92: [
    p('Number of Operations to Make Network Connected', 'number-of-operations-to-make-network-connected', 'Medium'),
    p('Accounts Merge', 'accounts-merge', 'Medium'),
  ],
  93: [
    p('Connecting Cities With Minimum Cost', 'connecting-cities-with-minimum-cost', 'Medium'),
    p('Swim in Rising Water', 'swim-in-rising-water', 'Hard'),
  ],
  94: [
    p('Pacific Atlantic Water Flow', 'pacific-atlantic-water-flow', 'Medium'),
    p('Open the Lock', 'open-the-lock', 'Medium'),
  ],

  // Phase 8: Dynamic Programming (Days 95–108)
  95: [
    p('Fibonacci Number', 'fibonacci-number', 'Easy'),
    p("Pascal's Triangle", 'pascals-triangle', 'Easy'),
  ],
  96: [
    p('Decode Ways', 'decode-ways', 'Medium'),
    p('Jump Game II', 'jump-game-ii', 'Medium'),
  ],
  97: [
    p('Best Time to Buy and Sell Stock', 'best-time-to-buy-and-sell-stock', 'Easy'),
    p('Counting Bits', 'counting-bits', 'Easy'),
  ],
  98: [
    p('House Robber II', 'house-robber-ii', 'Medium'),
    p('Delete and Earn', 'delete-and-earn', 'Medium'),
  ],
  99: [
    p('Minimum Path Sum', 'minimum-path-sum', 'Medium'),
    p('Unique Paths II', 'unique-paths-ii', 'Medium'),
  ],
  100: [
    p('Minimum Falling Path Sum', 'minimum-falling-path-sum', 'Medium'),
    p('Maximal Square', 'maximal-square', 'Medium'),
  ],
  101: [
    p('Ones and Zeroes', 'ones-and-zeroes', 'Medium'),
    p('Profitable Schemes', 'profitable-schemes', 'Hard'),
  ],
  102: [
    p('Target Sum', 'target-sum', 'Medium'),
    p('Combination Sum IV', 'combination-sum-iv', 'Medium'),
  ],
  103: [
    p('Coin Change II', 'coin-change-ii', 'Medium'),
    p('Perfect Squares', 'perfect-squares', 'Medium'),
  ],
  104: [
    p('Minimum ASCII Delete Sum for Two Strings', 'minimum-ascii-delete-sum-for-two-strings', 'Medium'),
    p('Uncrossed Lines', 'uncrossed-lines', 'Medium'),
  ],
  105: [
    p('Number of Longest Increasing Subsequence', 'number-of-longest-increasing-subsequence', 'Medium'),
    p('Russian Doll Envelopes', 'russian-doll-envelopes', 'Hard'),
  ],
  106: [
    p('Delete Operation for Two Strings', 'delete-operation-for-two-strings', 'Medium'),
    p('Distinct Subsequences', 'distinct-subsequences', 'Hard'),
  ],
  107: [
    p('Longest Palindromic Substring', 'longest-palindromic-substring', 'Medium'),
    p('Palindromic Substrings', 'palindromic-substrings', 'Medium'),
  ],
  108: [
    p('Longest Increasing Path in a Matrix', 'longest-increasing-path-in-a-matrix', 'Hard'),
    p('Best Time to Buy and Sell Stock with Cooldown', 'best-time-to-buy-and-sell-stock-with-cooldown', 'Medium'),
  ],

  // Phase 9: Placement and Interview Preparation (Days 109–120)
  109: [
    p('3Sum', '3sum', 'Medium'),
    p('Longest Consecutive Sequence', 'longest-consecutive-sequence', 'Medium'),
  ],
  110: [
    p('Median of Two Sorted Arrays', 'median-of-two-sorted-arrays', 'Hard'),
    p('Subarray Sum Equals K', 'subarray-sum-equals-k', 'Medium'),
  ],
  111: [
    p('Largest Rectangle in Histogram', 'largest-rectangle-in-histogram', 'Hard'),
    p('Reverse Nodes in k-Group', 'reverse-nodes-in-k-group', 'Hard'),
  ],
  112: [
    p('Find Median from Data Stream', 'find-median-from-data-stream', 'Hard'),
    p('Lowest Common Ancestor of a Binary Tree', 'lowest-common-ancestor-of-a-binary-tree', 'Medium'),
  ],
  113: [
    p('Non-overlapping Intervals', 'non-overlapping-intervals', 'Medium'),
    p('Meeting Rooms II', 'meeting-rooms-ii', 'Medium'),
  ],
  114: [
    p('Network Delay Time', 'network-delay-time', 'Medium'),
    p('Burst Balloons', 'burst-balloons', 'Hard'),
  ],
  115: [
    p('Decode String', 'decode-string', 'Medium'),
    p('Rotting Oranges', 'rotting-oranges', 'Medium'),
  ],
  116: [
    p('Number of Islands', 'number-of-islands', 'Medium'),
    p('Jump Game', 'jump-game', 'Medium'),
  ],
  117: [
    p('Copy List with Random Pointer', 'copy-list-with-random-pointer', 'Medium'),
    p('Course Schedule II', 'course-schedule-ii', 'Medium'),
  ],
  118: [
    p('Search in Rotated Sorted Array', 'search-in-rotated-sorted-array', 'Medium'),
    p('Container With Most Water', 'container-with-most-water', 'Medium'),
  ],
  119: [
    p('Edit Distance', 'edit-distance', 'Medium'),
    p('Alien Dictionary', 'alien-dictionary', 'Hard'),
  ],
  120: [
    p('LRU Cache', 'lru-cache', 'Medium'),
    p('Trapping Rain Water', 'trapping-rain-water', 'Hard'),
  ],
};
