import type { FixedDayProblemRef } from './fixed120Curriculum.js';

// Distinct, topic-matched complementary LeetCode practice problems for each day 1..120.
// Prevents adjacent days from showing identical or overlapping module problem lists.
export const DAY_EXTRA_PROBLEMS: Record<number, FixedDayProblemRef[]> = {
  1: [
    { title: 'Defanging an IP Address', titleSlug: 'defanging-an-ip-address', difficulty: 'Easy' },
    { title: 'Final Value of Variable After Performing Operations', titleSlug: 'final-value-of-variable-after-performing-operations', difficulty: 'Easy' },
    { title: 'Find Words Containing Character', titleSlug: 'find-words-containing-character', difficulty: 'Easy' },
  ],
  2: [
    { title: 'Count the Digits That Divide a Number', titleSlug: 'count-the-digits-that-divide-a-number', difficulty: 'Easy' },
    { title: 'Sum Multiples', titleSlug: 'sum-multiples', difficulty: 'Easy' },
    { title: 'Number of Steps to Reduce a Number to Zero', titleSlug: 'number-of-steps-to-reduce-a-number-to-zero', difficulty: 'Easy' },
  ],
  3: [
    { title: 'Shuffle the Array', titleSlug: 'shuffle-the-array', difficulty: 'Easy' },
    { title: 'Kids With the Greatest Number of Candies', titleSlug: 'kids-with-the-greatest-number-of-candies', difficulty: 'Easy' },
    { title: 'How Many Numbers Are Smaller Than the Current Number', titleSlug: 'how-many-numbers-are-smaller-than-the-current-number', difficulty: 'Easy' },
  ],
  4: [
    { title: 'Valid Anagram', titleSlug: 'valid-anagram', difficulty: 'Easy' },
    { title: 'First Unique Character in a String', titleSlug: 'first-unique-character-in-a-string', difficulty: 'Easy' },
    { title: 'Reverse Words in a String III', titleSlug: 'reverse-words-in-a-string-iii', difficulty: 'Easy' },
  ],
  5: [
    { title: 'Number of Good Pairs', titleSlug: 'number-of-good-pairs', difficulty: 'Easy' },
    { title: 'Contains Duplicate', titleSlug: 'contains-duplicate', difficulty: 'Easy' },
    { title: 'Two Sum', titleSlug: 'two-sum', difficulty: 'Easy' },
  ],
  6: [
    { title: 'Move Zeroes', titleSlug: 'move-zeroes', difficulty: 'Easy' },
    { title: 'Rotate Array', titleSlug: 'rotate-array', difficulty: 'Medium' },
    { title: 'Check if Array Is Sorted and Rotated', titleSlug: 'check-if-array-is-sorted-and-rotated', difficulty: 'Easy' },
  ],
  7: [
    { title: 'Find Pivot Index', titleSlug: 'find-pivot-index', difficulty: 'Easy' },
    { title: 'Maximum Number of Words Found in Sentences', titleSlug: 'maximum-number-of-words-found-in-sentences', difficulty: 'Easy' },
    { title: 'Check If Two String Arrays are Equivalent', titleSlug: 'check-if-two-string-arrays-are-equivalent', difficulty: 'Easy' },
  ],
  8: [
    { title: 'Height Checker', titleSlug: 'height-checker', difficulty: 'Easy' },
    { title: 'Sort an Array', titleSlug: 'sort-an-array', difficulty: 'Medium' },
    { title: 'Squares of a Sorted Array', titleSlug: 'squares-of-a-sorted-array', difficulty: 'Easy' },
  ],
  9: [
    { title: 'Largest Number', titleSlug: 'largest-number', difficulty: 'Medium' },
    { title: 'Custom Sort String', titleSlug: 'custom-sort-string', difficulty: 'Medium' },
    { title: 'Sort Characters By Frequency', titleSlug: 'sort-characters-by-frequency', difficulty: 'Medium' },
  ],
  10: [
    { title: 'Count Primes', titleSlug: 'count-primes', difficulty: 'Medium' },
    { title: 'Reverse Integer', titleSlug: 'reverse-integer', difficulty: 'Medium' },
    { title: 'Number of 1 Bits', titleSlug: 'number-of-1-bits', difficulty: 'Easy' },
  ],
  11: [
    { title: 'Range Sum Query - Immutable', titleSlug: 'range-sum-query-immutable', difficulty: 'Easy' },
    { title: 'Corporate Flight Bookings', titleSlug: 'corporate-flight-bookings', difficulty: 'Medium' },
    { title: 'Car Pooling', titleSlug: 'car-pooling', difficulty: 'Medium' },
  ],
  12: [
    { title: 'Best Time to Buy and Sell Stock', titleSlug: 'best-time-to-buy-and-sell-stock', difficulty: 'Easy' },
    { title: 'Maximum Sum Circular Subarray', titleSlug: 'maximum-sum-circular-subarray', difficulty: 'Medium' },
    { title: 'Maximum Product Subarray', titleSlug: 'maximum-product-subarray', difficulty: 'Medium' },
  ],
  13: [
    { title: 'Intersection of Two Arrays', titleSlug: 'intersection-of-two-arrays', difficulty: 'Easy' },
    { title: 'Happy Number', titleSlug: 'happy-number', difficulty: 'Easy' },
    { title: 'Jewels and Stones', titleSlug: 'jewels-and-stones', difficulty: 'Easy' },
  ],
  14: [
    { title: 'Isomorphic Strings', titleSlug: 'isomorphic-strings', difficulty: 'Easy' },
    { title: 'Word Pattern', titleSlug: 'word-pattern', difficulty: 'Easy' },
    { title: '4Sum II', titleSlug: '4sum-ii', difficulty: 'Medium' },
  ],
  15: [
    { title: 'Contiguous Array', titleSlug: 'contiguous-array', difficulty: 'Medium' },
    { title: 'Continuous Subarray Sum', titleSlug: 'continuous-subarray-sum', difficulty: 'Medium' },
    { title: 'Subarray Sums Divisible by K', titleSlug: 'subarray-sums-divisible-by-k', difficulty: 'Medium' },
  ],
  16: [
    { title: 'Two Sum II - Input Array Is Sorted', titleSlug: 'two-sum-ii-input-array-is-sorted', difficulty: 'Medium' },
    { title: 'Remove Element', titleSlug: 'remove-element', difficulty: 'Easy' },
    { title: 'Reverse Vowels of a String', titleSlug: 'reverse-vowels-of-a-string', difficulty: 'Easy' },
  ],
  17: [
    { title: '3Sum', titleSlug: '3sum', difficulty: 'Medium' },
    { title: '3Sum Closest', titleSlug: '3sum-closest', difficulty: 'Medium' },
    { title: 'Boats to Save People', titleSlug: 'boats-to-save-people', difficulty: 'Medium' },
  ],
  18: [
    { title: 'Number of Sub-arrays of Size K and Average Greater than or Equal to Threshold', titleSlug: 'number-of-sub-arrays-of-size-k-and-average-greater-than-or-equal-to-threshold', difficulty: 'Medium' },
    { title: 'Permutation in String', titleSlug: 'permutation-in-string', difficulty: 'Medium' },
    { title: 'Find All Anagrams in a String', titleSlug: 'find-all-anagrams-in-a-string', difficulty: 'Medium' },
  ],
  19: [
    { title: 'Minimum Size Subarray Sum', titleSlug: 'minimum-size-subarray-sum', difficulty: 'Medium' },
    { title: 'Fruit Into Baskets', titleSlug: 'fruit-into-baskets', difficulty: 'Medium' },
    { title: 'Max Consecutive Ones III', titleSlug: 'max-consecutive-ones-iii', difficulty: 'Medium' },
  ],
  20: [
    { title: 'Longest Repeating Character Replacement', titleSlug: 'longest-repeating-character-replacement', difficulty: 'Medium' },
    { title: 'Subarrays with K Different Integers', titleSlug: 'subarrays-with-k-different-integers', difficulty: 'Hard' },
    { title: 'Count Number of Nice Subarrays', titleSlug: 'count-number-of-nice-subarrays', difficulty: 'Medium' },
  ],
  21: [
    { title: 'Rotate Image', titleSlug: 'rotate-image', difficulty: 'Medium' },
    { title: 'Set Matrix Zeroes', titleSlug: 'set-matrix-zeroes', difficulty: 'Medium' },
    { title: 'Transpose Matrix', titleSlug: 'transpose-matrix', difficulty: 'Easy' },
  ],
  22: [
    { title: 'Encode and Decode Strings', titleSlug: 'encode-and-decode-strings', difficulty: 'Medium' },
    { title: 'Longest Consecutive Sequence', titleSlug: 'longest-consecutive-sequence', difficulty: 'Medium' },
    { title: 'Top K Frequent Elements', titleSlug: 'top-k-frequent-elements', difficulty: 'Medium' },
  ],
  23: [
    { title: 'Search Insert Position', titleSlug: 'search-insert-position', difficulty: 'Easy' },
    { title: 'First Bad Version', titleSlug: 'first-bad-version', difficulty: 'Easy' },
    { title: 'Guess Number Higher or Lower', titleSlug: 'guess-number-higher-or-lower', difficulty: 'Easy' },
  ],
  24: [
    { title: 'Find Smallest Letter Greater Than Target', titleSlug: 'find-smallest-letter-greater-than-target', difficulty: 'Easy' },
    { title: 'Search a 2D Matrix', titleSlug: 'search-a-2d-matrix', difficulty: 'Medium' },
    { title: 'Peak Index in a Mountain Array', titleSlug: 'peak-index-in-a-mountain-array', difficulty: 'Medium' },
  ],
  25: [
    { title: 'Find Minimum in Rotated Sorted Array', titleSlug: 'find-minimum-in-rotated-sorted-array', difficulty: 'Medium' },
    { title: 'Search in Rotated Sorted Array II', titleSlug: 'search-in-rotated-sorted-array-ii', difficulty: 'Medium' },
    { title: 'Find Minimum in Rotated Sorted Array II', titleSlug: 'find-minimum-in-rotated-sorted-array-ii', difficulty: 'Hard' },
  ],
  26: [
    { title: 'Valid Perfect Square', titleSlug: 'valid-perfect-square', difficulty: 'Easy' },
    { title: 'Arranging Coins', titleSlug: 'arranging-coins', difficulty: 'Easy' },
    { title: 'Find the Smallest Divisor Given a Threshold', titleSlug: 'find-the-smallest-divisor-given-a-threshold', difficulty: 'Medium' },
  ],
  27: [
    { title: 'Minimum Number of Days to Make m Bouquets', titleSlug: 'minimum-number-of-days-to-make-m-bouquets', difficulty: 'Medium' },
    { title: 'Magnetic Force Between Two Balls', titleSlug: 'magnetic-force-between-two-balls', difficulty: 'Medium' },
    { title: 'Minimized Maximum of Products Distributed to Any Store', titleSlug: 'minimized-maximum-of-products-distributed-to-any-store', difficulty: 'Medium' },
  ],
  28: [
    { title: 'Split Array Largest Sum', titleSlug: 'split-array-largest-sum', difficulty: 'Hard' },
    { title: 'Find K-th Smallest Pair Distance', titleSlug: 'find-k-th-smallest-pair-distance', difficulty: 'Hard' },
    { title: 'Kth Smallest Element in a Sorted Matrix', titleSlug: 'kth-smallest-element-in-a-sorted-matrix', difficulty: 'Medium' },
  ],
  29: [
    { title: 'Single Element in a Sorted Array', titleSlug: 'single-element-in-a-sorted-array', difficulty: 'Medium' },
    { title: 'Search a 2D Matrix II', titleSlug: 'search-a-2d-matrix-ii', difficulty: 'Medium' },
    { title: 'Koko Eating Bananas', titleSlug: 'koko-eating-bananas', difficulty: 'Medium' },
  ],
  30: [
    { title: 'Time Based Key-Value Store', titleSlug: 'time-based-key-value-store', difficulty: 'Medium' },
    { title: 'Find in Mountain Array', titleSlug: 'find-in-mountain-array', difficulty: 'Hard' },
    { title: 'H-Index II', titleSlug: 'h-index-ii', difficulty: 'Medium' },
  ],
  31: [
    { title: 'Middle of the Linked List', titleSlug: 'middle-of-the-linked-list', difficulty: 'Easy' },
    { title: 'Convert Binary Number in a Linked List to Integer', titleSlug: 'convert-binary-number-in-a-linked-list-to-integer', difficulty: 'Easy' },
    { title: 'Design Linked List', titleSlug: 'design-linked-list', difficulty: 'Medium' },
  ],
  32: [
    { title: 'Remove Duplicates from Sorted List', titleSlug: 'remove-duplicates-from-sorted-list', difficulty: 'Easy' },
    { title: 'Merge Two Sorted Lists', titleSlug: 'merge-two-sorted-lists', difficulty: 'Easy' },
    { title: 'Remove Nth Node From End of List', titleSlug: 'remove-nth-node-from-end-of-list', difficulty: 'Medium' },
  ],
  33: [
    { title: 'Palindrome Linked List', titleSlug: 'palindrome-linked-list', difficulty: 'Easy' },
    { title: 'Reverse Linked List II', titleSlug: 'reverse-linked-list-ii', difficulty: 'Medium' },
    { title: 'Intersection of Two Linked Lists', titleSlug: 'intersection-of-two-linked-lists', difficulty: 'Easy' },
  ],
  34: [
    { title: 'Linked List Cycle', titleSlug: 'linked-list-cycle', difficulty: 'Easy' },
    { title: 'Find the Duplicate Number', titleSlug: 'find-the-duplicate-number', difficulty: 'Medium' },
    { title: 'Add Two Numbers', titleSlug: 'add-two-numbers', difficulty: 'Medium' },
  ],
  35: [
    { title: 'Copy List with Random Pointer', titleSlug: 'copy-list-with-random-pointer', difficulty: 'Medium' },
    { title: 'Flatten a Multilevel Doubly Linked List', titleSlug: 'flatten-a-multilevel-doubly-linked-list', difficulty: 'Medium' },
    { title: 'Rotate List', titleSlug: 'rotate-list', difficulty: 'Medium' },
  ],
  36: [
    { title: 'Min Stack', titleSlug: 'min-stack', difficulty: 'Medium' },
    { title: 'Implement Stack using Queues', titleSlug: 'implement-stack-using-queues', difficulty: 'Easy' },
    { title: 'Baseball Game', titleSlug: 'baseball-game', difficulty: 'Easy' },
  ],
  37: [
    { title: 'Simplify Path', titleSlug: 'simplify-path', difficulty: 'Medium' },
    { title: 'Decode String', titleSlug: 'decode-string', difficulty: 'Medium' },
    { title: 'Basic Calculator II', titleSlug: 'basic-calculator-ii', difficulty: 'Medium' },
  ],
  38: [
    { title: 'Next Greater Element I', titleSlug: 'next-greater-element-i', difficulty: 'Easy' },
    { title: 'Next Greater Element II', titleSlug: 'next-greater-element-ii', difficulty: 'Medium' },
    { title: 'Online Stock Span', titleSlug: 'online-stock-span', difficulty: 'Medium' },
  ],
  39: [
    { title: 'Implement Queue using Stacks', titleSlug: 'implement-queue-using-stacks', difficulty: 'Easy' },
    { title: 'Number of Recent Calls', titleSlug: 'number-of-recent-calls', difficulty: 'Easy' },
    { title: 'Design Circular Deque', titleSlug: 'design-circular-deque', difficulty: 'Medium' },
  ],
  40: [
    { title: 'Jump Game VI', titleSlug: 'jump-game-vi', difficulty: 'Medium' },
    { title: 'Shortest Subarray with Sum at Least K', titleSlug: 'shortest-subarray-with-sum-at-least-k', difficulty: 'Hard' },
    { title: 'Dota2 Senate', titleSlug: 'dota2-senate', difficulty: 'Medium' },
  ],
  41: [
    { title: 'Asteroid Collision', titleSlug: 'asteroid-collision', difficulty: 'Medium' },
    { title: 'Car Fleet', titleSlug: 'car-fleet', difficulty: 'Medium' },
    { title: 'Remove K Digits', titleSlug: 'remove-k-digits', difficulty: 'Medium' },
  ],
  42: [
    { title: 'Maximal Rectangle', titleSlug: 'maximal-rectangle', difficulty: 'Hard' },
    { title: 'Reverse Nodes in k-Group', titleSlug: 'reverse-nodes-in-k-group', difficulty: 'Hard' },
    { title: 'Basic Calculator', titleSlug: 'basic-calculator', difficulty: 'Hard' },
  ],
  43: [
    { title: 'Power of Three', titleSlug: 'power-of-three', difficulty: 'Easy' },
    { title: 'Power of Four', titleSlug: 'power-of-four', difficulty: 'Easy' },
    { title: 'Sum of Digits of String After Convert', titleSlug: 'sum-of-digits-of-string-after-convert', difficulty: 'Easy' },
  ],
  44: [
    { title: 'Count Good Numbers', titleSlug: 'count-good-numbers', difficulty: 'Medium' },
    { title: 'Find the Winner of the Circular Game', titleSlug: 'find-the-winner-of-the-circular-game', difficulty: 'Medium' },
    { title: 'K-th Symbol in Grammar', titleSlug: 'k-th-symbol-in-grammar', difficulty: 'Medium' },
  ],
  45: [
    { title: 'Check if One String Swap Can Make Strings Equal', titleSlug: 'check-if-one-string-swap-can-make-strings-equal', difficulty: 'Easy' },
    { title: 'Is Subsequence', titleSlug: 'is-subsequence', difficulty: 'Easy' },
    { title: 'Merge Strings Alternately', titleSlug: 'merge-strings-alternately', difficulty: 'Easy' },
  ],
  46: [
    { title: 'Climbing Stairs', titleSlug: 'climbing-stairs', difficulty: 'Easy' },
    { title: 'N-th Tribonacci Number', titleSlug: 'n-th-tribonacci-number', difficulty: 'Easy' },
    { title: 'Different Ways to Add Parentheses', titleSlug: 'different-ways-to-add-parentheses', difficulty: 'Medium' },
  ],
  47: [
    { title: 'Subsets II', titleSlug: 'subsets-ii', difficulty: 'Medium' },
    { title: 'Letter Case Permutation', titleSlug: 'letter-case-permutation', difficulty: 'Medium' },
    { title: 'Sum of All Subset XOR Totals', titleSlug: 'sum-of-all-subset-xor-totals', difficulty: 'Easy' },
  ],
  48: [
    { title: 'Letter Combinations of a Phone Number', titleSlug: 'letter-combinations-of-a-phone-number', difficulty: 'Medium' },
    { title: 'Generate Parentheses', titleSlug: 'generate-parentheses', difficulty: 'Medium' },
    { title: 'Binary Watch', titleSlug: 'binary-watch', difficulty: 'Easy' },
  ],
  49: [
    { title: 'Combination Sum II', titleSlug: 'combination-sum-ii', difficulty: 'Medium' },
    { title: 'Combination Sum III', titleSlug: 'combination-sum-iii', difficulty: 'Medium' },
    { title: 'Permutations', titleSlug: 'permutations', difficulty: 'Medium' },
  ],
  50: [
    { title: 'Permutations II', titleSlug: 'permutations-ii', difficulty: 'Medium' },
    { title: 'Restore IP Addresses', titleSlug: 'restore-ip-addresses', difficulty: 'Medium' },
    { title: 'Path with Maximum Gold', titleSlug: 'path-with-maximum-gold', difficulty: 'Medium' },
  ],
  51: [
    { title: 'Sudoku Solver', titleSlug: 'sudoku-solver', difficulty: 'Hard' },
    { title: 'N-Queens II', titleSlug: 'n-queens-ii', difficulty: 'Hard' },
    { title: 'Matchsticks to Square', titleSlug: 'matchsticks-to-square', difficulty: 'Medium' },
  ],
  52: [
    { title: 'Splitting a String Into Descending Consecutive Values', titleSlug: 'splitting-a-string-into-descending-consecutive-values', difficulty: 'Medium' },
    { title: 'Partition to K Equal Sum Subsets', titleSlug: 'partition-to-k-equal-sum-subsets', difficulty: 'Medium' },
    { title: 'Expression Add Operators', titleSlug: 'expression-add-operators', difficulty: 'Hard' },
  ],
  53: [
    { title: 'Maximum Depth of Binary Tree', titleSlug: 'maximum-depth-of-binary-tree', difficulty: 'Easy' },
    { title: 'Invert Binary Tree', titleSlug: 'invert-binary-tree', difficulty: 'Easy' },
    { title: 'Same Tree', titleSlug: 'same-tree', difficulty: 'Easy' },
  ],
  54: [
    { title: 'Binary Tree Preorder Traversal', titleSlug: 'binary-tree-preorder-traversal', difficulty: 'Easy' },
    { title: 'Binary Tree Postorder Traversal', titleSlug: 'binary-tree-postorder-traversal', difficulty: 'Easy' },
    { title: 'N-ary Tree Preorder Traversal', titleSlug: 'n-ary-tree-preorder-traversal', difficulty: 'Easy' },
  ],
  55: [
    { title: 'Binary Tree Zigzag Level Order Traversal', titleSlug: 'binary-tree-zigzag-level-order-traversal', difficulty: 'Medium' },
    { title: 'Average of Levels in Binary Tree', titleSlug: 'average-of-levels-in-binary-tree', difficulty: 'Easy' },
    { title: 'Minimum Depth of Binary Tree', titleSlug: 'minimum-depth-of-binary-tree', difficulty: 'Easy' },
  ],
  56: [
    { title: 'Balanced Binary Tree', titleSlug: 'balanced-binary-tree', difficulty: 'Easy' },
    { title: 'Symmetric Tree', titleSlug: 'symmetric-tree', difficulty: 'Easy' },
    { title: 'Subtree of Another Tree', titleSlug: 'subtree-of-another-tree', difficulty: 'Easy' },
  ],
  57: [
    { title: 'Path Sum', titleSlug: 'path-sum', difficulty: 'Easy' },
    { title: 'Path Sum II', titleSlug: 'path-sum-ii', difficulty: 'Medium' },
    { title: 'Sum Root to Leaf Numbers', titleSlug: 'sum-root-to-leaf-numbers', difficulty: 'Medium' },
  ],
  58: [
    { title: 'Vertical Order Traversal of a Binary Tree', titleSlug: 'vertical-order-traversal-of-a-binary-tree', difficulty: 'Hard' },
    { title: 'Find Bottom Left Tree Value', titleSlug: 'find-bottom-left-tree-value', difficulty: 'Medium' },
    { title: 'Populating Next Right Pointers in Each Node', titleSlug: 'populating-next-right-pointers-in-each-node', difficulty: 'Medium' },
  ],
  59: [
    { title: 'Lowest Common Ancestor of a Binary Search Tree', titleSlug: 'lowest-common-ancestor-of-a-binary-search-tree', difficulty: 'Medium' },
    { title: 'Step-By-Step Directions From a Binary Tree Node to Another', titleSlug: 'step-by-step-directions-from-a-binary-tree-node-to-another', difficulty: 'Medium' },
    { title: 'Maximum Difference Between Node and Ancestor', titleSlug: 'maximum-difference-between-node-and-ancestor', difficulty: 'Medium' },
  ],
  60: [
    { title: 'Construct Binary Tree from Inorder and Postorder Traversal', titleSlug: 'construct-binary-tree-from-inorder-and-postorder-traversal', difficulty: 'Medium' },
    { title: 'Flatten Binary Tree to Linked List', titleSlug: 'flatten-binary-tree-to-linked-list', difficulty: 'Medium' },
    { title: 'Maximum Binary Tree', titleSlug: 'maximum-binary-tree', difficulty: 'Medium' },
  ],
  61: [
    { title: 'Search in a Binary Search Tree', titleSlug: 'search-in-a-binary-search-tree', difficulty: 'Easy' },
    { title: 'Insert into a Binary Search Tree', titleSlug: 'insert-into-a-binary-search-tree', difficulty: 'Medium' },
    { title: 'Minimum Absolute Difference in BST', titleSlug: 'minimum-absolute-difference-in-bst', difficulty: 'Easy' },
  ],
  62: [
    { title: 'Convert Sorted Array to Binary Search Tree', titleSlug: 'convert-sorted-array-to-binary-search-tree', difficulty: 'Easy' },
    { title: 'Range Sum of BST', titleSlug: 'range-sum-of-bst', difficulty: 'Easy' },
    { title: 'Two Sum IV - Input is a BST', titleSlug: 'two-sum-iv-input-is-a-bst', difficulty: 'Easy' },
  ],
  63: [
    { title: 'Recover Binary Search Tree', titleSlug: 'recover-binary-search-tree', difficulty: 'Medium' },
    { title: 'Balance a Binary Search Tree', titleSlug: 'balance-a-binary-search-tree', difficulty: 'Medium' },
    { title: 'Trim a Binary Search Tree', titleSlug: 'trim-a-binary-search-tree', difficulty: 'Medium' },
  ],
  64: [
    { title: 'Count Good Nodes in Binary Tree', titleSlug: 'count-good-nodes-in-binary-tree', difficulty: 'Medium' },
    { title: 'Binary Tree Cameras', titleSlug: 'binary-tree-cameras', difficulty: 'Hard' },
    { title: 'Longest Univalue Path', titleSlug: 'longest-univalue-path', difficulty: 'Medium' },
  ],
  65: [
    { title: 'Maximum Width of Binary Tree', titleSlug: 'maximum-width-of-binary-tree', difficulty: 'Medium' },
    { title: 'All Nodes Distance K in Binary Tree', titleSlug: 'all-nodes-distance-k-in-binary-tree', difficulty: 'Medium' },
    { title: 'Verify Preorder Serialization of a Binary Tree', titleSlug: 'verify-preorder-serialization-of-a-binary-tree', difficulty: 'Medium' },
  ],
  66: [
    { title: 'Kth Largest Sum in a Binary Tree', titleSlug: 'kth-largest-sum-in-a-binary-tree', difficulty: 'Medium' },
    { title: 'Delete Leaves With a Given Value', titleSlug: 'delete-leaves-with-a-given-value', difficulty: 'Medium' },
    { title: 'Find Duplicate Subtrees', titleSlug: 'find-duplicate-subtrees', difficulty: 'Medium' },
  ],
  67: [
    { title: 'Relative Ranks', titleSlug: 'relative-ranks', difficulty: 'Easy' },
    { title: 'Take Gifts From the Richest Pile', titleSlug: 'take-gifts-from-the-richest-pile', difficulty: 'Easy' },
    { title: 'Sort Array by Increasing Frequency', titleSlug: 'sort-array-by-increasing-frequency', difficulty: 'Easy' },
  ],
  68: [
    { title: 'Seat Reservation Manager', titleSlug: 'seat-reservation-manager', difficulty: 'Medium' },
    { title: 'Smallest Number in Infinite Set', titleSlug: 'smallest-number-in-infinite-set', difficulty: 'Medium' },
    { title: 'Design Twitter', titleSlug: 'design-twitter', difficulty: 'Medium' },
  ],
  69: [
    { title: 'Top K Frequent Words', titleSlug: 'top-k-frequent-words', difficulty: 'Medium' },
    { title: 'Find K Closest Elements', titleSlug: 'find-k-closest-elements', difficulty: 'Medium' },
    { title: 'Single-Threaded CPU', titleSlug: 'single-threaded-cpu', difficulty: 'Medium' },
  ],
  70: [
    { title: 'IPO', titleSlug: 'ipo', difficulty: 'Hard' },
    { title: 'Sliding Window Median', titleSlug: 'sliding-window-median', difficulty: 'Hard' },
    { title: 'Maximum Performance of a Team', titleSlug: 'maximum-performance-of-a-team', difficulty: 'Hard' },
  ],
  71: [
    { title: 'Smallest Range Covering Elements from K Lists', titleSlug: 'smallest-range-covering-elements-from-k-lists', difficulty: 'Hard' },
    { title: 'Find K Pairs with Smallest Sums', titleSlug: 'find-k-pairs-with-smallest-sums', difficulty: 'Medium' },
    { title: 'Ugly Number II', titleSlug: 'ugly-number-ii', difficulty: 'Medium' },
  ],
  72: [
    { title: 'Furthest Building You Can Reach', titleSlug: 'furthest-building-you-can-reach', difficulty: 'Medium' },
    { title: 'Least Number of Unique Integers after K Removals', titleSlug: 'least-number-of-unique-integers-after-k-removals', difficulty: 'Medium' },
    { title: 'Process Tasks Using Servers', titleSlug: 'process-tasks-using-servers', difficulty: 'Medium' },
  ],
  73: [
    { title: 'Cheapest Flights Within K Stops', titleSlug: 'cheapest-flights-within-k-stops', difficulty: 'Medium' },
    { title: 'Minimum Cost to Hire K Workers', titleSlug: 'minimum-cost-to-hire-k-workers', difficulty: 'Hard' },
    { title: 'Car Pooling', titleSlug: 'car-pooling', difficulty: 'Medium' },
  ],
  74: [
    { title: 'Sort Integers by The Number of 1 Bits', titleSlug: 'sort-integers-by-the-number-of-1-bits', difficulty: 'Easy' },
    { title: 'Maximum Subsequence Score', titleSlug: 'maximum-subsequence-score', difficulty: 'Medium' },
    { title: 'Minimum Cost to Connect Sticks', titleSlug: 'minimum-cost-to-connect-sticks', difficulty: 'Medium' },
  ],
  75: [
    { title: 'Find the Town Judge', titleSlug: 'find-the-town-judge', difficulty: 'Easy' },
    { title: 'Find Center of Star Graph', titleSlug: 'find-center-of-star-graph', difficulty: 'Easy' },
    { title: 'Keys and Rooms', titleSlug: 'keys-and-rooms', difficulty: 'Medium' },
  ],
  76: [
    { title: 'Minimum Number of Vertices to Reach All Nodes', titleSlug: 'minimum-number-of-vertices-to-reach-all-nodes', difficulty: 'Medium' },
    { title: 'All Paths From Source to Target', titleSlug: 'all-paths-from-source-to-target', difficulty: 'Medium' },
    { title: 'Reconstruct Itinerary', titleSlug: 'reconstruct-itinerary', difficulty: 'Hard' },
  ],
  77: [
    { title: '01 Matrix', titleSlug: '01-matrix', difficulty: 'Medium' },
    { title: 'Walls and Gates', titleSlug: 'walls-and-gates', difficulty: 'Medium' },
    { title: 'Minimum Knight Moves', titleSlug: 'minimum-knight-moves', difficulty: 'Medium' },
  ],
  78: [
    { title: 'Flood Fill', titleSlug: 'flood-fill', difficulty: 'Easy' },
    { title: 'Max Area of Island', titleSlug: 'max-area-of-island', difficulty: 'Medium' },
    { title: 'Surrounded Regions', titleSlug: 'surrounded-regions', difficulty: 'Medium' },
  ],
  79: [
    { title: 'Course Schedule', titleSlug: 'course-schedule', difficulty: 'Medium' },
    { title: 'Detect Cycles in 2D Grid', titleSlug: 'detect-cycles-in-2d-grid', difficulty: 'Medium' },
    { title: 'Longest Cycle in a Graph', titleSlug: 'longest-cycle-in-a-graph', difficulty: 'Hard' },
  ],
  80: [
    { title: 'Number of Closed Islands', titleSlug: 'number-of-closed-islands', difficulty: 'Medium' },
    { title: 'Count Sub Islands', titleSlug: 'count-sub-islands', difficulty: 'Medium' },
    { title: 'Shortest Bridge', titleSlug: 'shortest-bridge', difficulty: 'Medium' },
  ],
  81: [
    { title: 'Possible Bipartition', titleSlug: 'possible-bipartition', difficulty: 'Medium' },
    { title: 'Flower Planting With No Adjacent', titleSlug: 'flower-planting-with-no-adjacent', difficulty: 'Medium' },
    { title: 'Divide Nodes Into the Maximum Number of Groups', titleSlug: 'divide-nodes-into-the-maximum-number-of-groups', difficulty: 'Hard' },
  ],
  82: [
    { title: 'Parallel Courses', titleSlug: 'parallel-courses', difficulty: 'Medium' },
    { title: 'Alien Dictionary', titleSlug: 'alien-dictionary', difficulty: 'Hard' },
    { title: 'Minimum Height Trees', titleSlug: 'minimum-height-trees', difficulty: 'Medium' },
  ],
  83: [
    { title: 'Path With Minimum Effort', titleSlug: 'path-with-minimum-effort', difficulty: 'Medium' },
    { title: 'Path with Maximum Probability', titleSlug: 'path-with-maximum-probability', difficulty: 'Medium' },
    { title: 'Find the City With the Smallest Number of Neighbors at a Threshold Distance', titleSlug: 'find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance', difficulty: 'Medium' },
  ],
  84: [
    { title: 'Number of Ways to Arrive at Destination', titleSlug: 'number-of-ways-to-arrive-at-destination', difficulty: 'Medium' },
    { title: 'Minimum Cost to Make at Least One Valid Path in a Grid', titleSlug: 'minimum-cost-to-make-at-least-one-valid-path-in-a-grid', difficulty: 'Hard' },
    { title: 'Shortest Path Visiting All Nodes', titleSlug: 'shortest-path-visiting-all-nodes', difficulty: 'Hard' },
  ],
  85: [
    { title: 'Number of Connected Components in an Undirected Graph', titleSlug: 'number-of-connected-components-in-an-undirected-graph', difficulty: 'Medium' },
    { title: 'Accounts Merge', titleSlug: 'accounts-merge', difficulty: 'Medium' },
    { title: 'Most Stones Removed with Same Row or Column', titleSlug: 'most-stones-removed-with-same-row-or-column', difficulty: 'Medium' },
  ],
  86: [
    { title: 'Connecting Cities With Minimum Cost', titleSlug: 'connecting-cities-with-minimum-cost', difficulty: 'Medium' },
    { title: 'Critical Connections in a Network', titleSlug: 'critical-connections-in-a-network', difficulty: 'Hard' },
    { title: 'Graph Valid Tree', titleSlug: 'graph-valid-tree', difficulty: 'Medium' },
  ],
  87: [
    { title: 'Word Ladder II', titleSlug: 'word-ladder-ii', difficulty: 'Hard' },
    { title: 'Open the Lock', titleSlug: 'open-the-lock', difficulty: 'Medium' },
    { title: 'Minimum Genetic Mutation', titleSlug: 'minimum-genetic-mutation', difficulty: 'Medium' },
  ],
  88: [
    { title: 'Snakes and Ladders', titleSlug: 'snakes-and-ladders', difficulty: 'Medium' },
    { title: 'Evaluate Division', titleSlug: 'evaluate-division', difficulty: 'Medium' },
    { title: 'Bus Routes', titleSlug: 'bus-routes', difficulty: 'Hard' },
  ],
  89: [
    { title: 'Course Schedule IV', titleSlug: 'course-schedule-iv', difficulty: 'Medium' },
    { title: 'Number of Operations to Make Network Connected', titleSlug: 'number-of-operations-to-make-network-connected', difficulty: 'Medium' },
    { title: 'Reorder Routes to Make All Paths Lead to the City Zero', titleSlug: 'reorder-routes-to-make-all-paths-lead-to-the-city-zero', difficulty: 'Medium' },
  ],
  90: [
    { title: 'Number of Distinct Islands', titleSlug: 'number-of-distinct-islands', difficulty: 'Medium' },
    { title: 'As Far from Land as Possible', titleSlug: 'as-far-from-land-as-possible', difficulty: 'Medium' },
    { title: 'Rotting Oranges', titleSlug: 'rotting-oranges', difficulty: 'Medium' },
  ],
  91: [
    { title: 'Fibonacci Number', titleSlug: 'fibonacci-number', difficulty: 'Easy' },
    { title: 'Divisor Game', titleSlug: 'divisor-game', difficulty: 'Easy' },
    { title: 'Pascal Triangle', titleSlug: 'pascals-triangle', difficulty: 'Easy' },
  ],
  92: [
    { title: 'Decode Ways', titleSlug: 'decode-ways', difficulty: 'Medium' },
    { title: 'Perfect Squares', titleSlug: 'perfect-squares', difficulty: 'Medium' },
    { title: 'Count Ways To Build Good Strings', titleSlug: 'count-ways-to-build-good-strings', difficulty: 'Medium' },
  ],
  93: [
    { title: 'House Robber II', titleSlug: 'house-robber-ii', difficulty: 'Medium' },
    { title: 'Delete and Earn', titleSlug: 'delete-and-earn', difficulty: 'Medium' },
    { title: 'Minimum Cost For Tickets', titleSlug: 'minimum-cost-for-tickets', difficulty: 'Medium' },
  ],
  94: [
    { title: 'Unique Paths II', titleSlug: 'unique-paths-ii', difficulty: 'Medium' },
    { title: 'Minimum Path Sum', titleSlug: 'minimum-path-sum', difficulty: 'Medium' },
    { title: 'Triangle', titleSlug: 'triangle', difficulty: 'Medium' },
  ],
  95: [
    { title: 'Maximal Square', titleSlug: 'maximal-square', difficulty: 'Medium' },
    { title: 'Dungeon Game', titleSlug: 'dungeon-game', difficulty: 'Hard' },
    { title: 'Count Square Submatrices with All Ones', titleSlug: 'count-square-submatrices-with-all-ones', difficulty: 'Medium' },
  ],
  96: [
    { title: 'Last Stone Weight II', titleSlug: 'last-stone-weight-ii', difficulty: 'Medium' },
    { title: 'Profitable Schemes', titleSlug: 'profitable-schemes', difficulty: 'Hard' },
    { title: 'Tallest Billboard', titleSlug: 'tallest-billboard', difficulty: 'Hard' },
  ],
  97: [
    { title: 'Can Partition into Equal Sum Subsets', titleSlug: 'partition-to-k-equal-sum-subsets', difficulty: 'Medium' },
    { title: 'Fair Distribution of Cookies', titleSlug: 'fair-distribution-of-cookies', difficulty: 'Medium' },
    { title: 'Smallest Sufficient Team', titleSlug: 'smallest-sufficient-team', difficulty: 'Hard' },
  ],
  98: [
    { title: 'Coin Change II', titleSlug: 'coin-change-ii', difficulty: 'Medium' },
    { title: 'Combination Sum IV', titleSlug: 'combination-sum-iv', difficulty: 'Medium' },
    { title: 'Integer Break', titleSlug: 'integer-break', difficulty: 'Medium' },
  ],
  99: [
    { title: 'Number of Longest Increasing Subsequence', titleSlug: 'number-of-longest-increasing-subsequence', difficulty: 'Medium' },
    { title: 'Russian Doll Envelopes', titleSlug: 'russian-doll-envelopes', difficulty: 'Hard' },
    { title: 'Maximum Length of Pair Chain', titleSlug: 'maximum-length-of-pair-chain', difficulty: 'Medium' },
  ],
  100: [
    { title: 'Longest Palindromic Substring', titleSlug: 'longest-palindromic-substring', difficulty: 'Medium' },
    { title: 'Palindromic Substrings', titleSlug: 'palindromic-substrings', difficulty: 'Medium' },
    { title: 'Longest Palindromic Subsequence', titleSlug: 'longest-palindromic-subsequence', difficulty: 'Medium' },
  ],
  101: [
    { title: 'Distinct Subsequences', titleSlug: 'distinct-subsequences', difficulty: 'Hard' },
    { title: 'Delete Operation for Two Strings', titleSlug: 'delete-operation-for-two-strings', difficulty: 'Medium' },
    { title: 'Interleaving String', titleSlug: 'interleaving-string', difficulty: 'Medium' },
  ],
  102: [
    { title: 'Minimum Score Triangulation of Polygon', titleSlug: 'minimum-score-triangulation-of-polygon', difficulty: 'Medium' },
    { title: 'Minimum Cost to Cut a Stick', titleSlug: 'minimum-cost-to-cut-a-stick', difficulty: 'Hard' },
    { title: 'Stone Game', titleSlug: 'stone-game', difficulty: 'Medium' },
  ],
  103: [
    { title: 'Best Time to Buy and Sell Stock II', titleSlug: 'best-time-to-buy-and-sell-stock-ii', difficulty: 'Medium' },
    { title: 'Best Time to Buy and Sell Stock III', titleSlug: 'best-time-to-buy-and-sell-stock-iii', difficulty: 'Hard' },
    { title: 'Best Time to Buy and Sell Stock with Transaction Fee', titleSlug: 'best-time-to-buy-and-sell-stock-with-transaction-fee', difficulty: 'Medium' },
  ],
  104: [
    { title: 'Unique Binary Search Trees', titleSlug: 'unique-binary-search-trees', difficulty: 'Medium' },
    { title: 'Unique Binary Search Trees II', titleSlug: 'unique-binary-search-trees-ii', difficulty: 'Medium' },
    { title: 'Longest Increasing Path in a Matrix', titleSlug: 'longest-increasing-path-in-a-matrix', difficulty: 'Hard' },
  ],
  105: [
    { title: 'Word Break II', titleSlug: 'word-break-ii', difficulty: 'Hard' },
    { title: 'Concatenated Words', titleSlug: 'concatenated-words', difficulty: 'Hard' },
    { title: 'Regular Expression Matching', titleSlug: 'regular-expression-matching', difficulty: 'Hard' },
  ],
  106: [
    { title: 'Wildcard Matching', titleSlug: 'wildcard-matching', difficulty: 'Hard' },
    { title: 'Predict the Winner', titleSlug: 'predict-the-winner', difficulty: 'Medium' },
    { title: 'Knight Probability in Chessboard', titleSlug: 'knight-probability-in-chessboard', difficulty: 'Medium' },
  ],
  107: [
    { title: 'Lemonade Change', titleSlug: 'lemonade-change', difficulty: 'Easy' },
    { title: 'Maximum Units on a Truck', titleSlug: 'maximum-units-on-a-truck', difficulty: 'Easy' },
    { title: 'Jump Game', titleSlug: 'jump-game', difficulty: 'Medium' },
  ],
  108: [
    { title: 'Hand of Straights', titleSlug: 'hand-of-straights', difficulty: 'Medium' },
    { title: 'Merge Triplets to Form Target Triplet', titleSlug: 'merge-triplets-to-form-target-triplet', difficulty: 'Medium' },
    { title: 'Partition Labels', titleSlug: 'partition-labels', difficulty: 'Medium' },
  ],
  109: [
    { title: 'Insert Interval', titleSlug: 'insert-interval', difficulty: 'Medium' },
    { title: 'Meeting Rooms II', titleSlug: 'meeting-rooms-ii', difficulty: 'Medium' },
    { title: 'Minimum Number of Arrows to Burst Balloons', titleSlug: 'minimum-number-of-arrows-to-burst-balloons', difficulty: 'Medium' },
  ],
  110: [
    { title: 'Counting Bits', titleSlug: 'counting-bits', difficulty: 'Easy' },
    { title: 'Reverse Bits', titleSlug: 'reverse-bits', difficulty: 'Easy' },
    { title: 'Missing Number', titleSlug: 'missing-number', difficulty: 'Easy' },
  ],
  111: [
    { title: 'Design Add and Search Words Data Structure', titleSlug: 'design-add-and-search-words-data-structure', difficulty: 'Medium' },
    { title: 'Search Suggestions System', titleSlug: 'search-suggestions-system', difficulty: 'Medium' },
    { title: 'Replace Words', titleSlug: 'replace-words', difficulty: 'Medium' },
  ],
  112: [
    { title: 'Maximum XOR of Two Numbers in an Array', titleSlug: 'maximum-xor-of-two-numbers-in-an-array', difficulty: 'Medium' },
    { title: 'Stream of Characters', titleSlug: 'stream-of-characters', difficulty: 'Hard' },
    { title: 'Prefix and Suffix Search', titleSlug: 'prefix-and-suffix-search', difficulty: 'Hard' },
  ],
  113: [
    { title: 'Candy', titleSlug: 'candy', difficulty: 'Hard' },
    { title: 'Valid Parenthesis String', titleSlug: 'valid-parenthesis-string', difficulty: 'Medium' },
    { title: 'Maximum Subarray Min-Product', titleSlug: 'maximum-subarray-min-product', difficulty: 'Medium' },
  ],
  114: [
    { title: 'Task Scheduler II', titleSlug: 'task-scheduler-ii', difficulty: 'Medium' },
    { title: 'Minimum Interval to Include Each Query', titleSlug: 'minimum-interval-to-include-each-query', difficulty: 'Hard' },
    { title: 'Bitwise AND of Numbers Range', titleSlug: 'bitwise-and-of-numbers-range', difficulty: 'Medium' },
  ],
  115: [
    { title: 'Minimum Window Substring', titleSlug: 'minimum-window-substring', difficulty: 'Hard' },
    { title: 'Trapping Rain Water II', titleSlug: 'trapping-rain-water-ii', difficulty: 'Hard' },
    { title: 'First Missing Positive', titleSlug: 'first-missing-positive', difficulty: 'Hard' },
  ],
  116: [
    { title: 'Median of Two Sorted Arrays', titleSlug: 'median-of-two-sorted-arrays', difficulty: 'Hard' },
    { title: 'LFU Cache', titleSlug: 'lfu-cache', difficulty: 'Hard' },
    { title: 'Largest Rectangle in Histogram', titleSlug: 'largest-rectangle-in-histogram', difficulty: 'Hard' },
  ],
  117: [
    { title: 'Serialize and Deserialize Binary Tree', titleSlug: 'serialize-and-deserialize-binary-tree', difficulty: 'Hard' },
    { title: 'Binary Tree Maximum Path Sum', titleSlug: 'binary-tree-maximum-path-sum', difficulty: 'Hard' },
    { title: 'Word Ladder', titleSlug: 'word-ladder', difficulty: 'Hard' },
  ],
  118: [
    { title: 'Edit Distance', titleSlug: 'edit-distance', difficulty: 'Medium' },
    { title: 'Burst Balloons', titleSlug: 'burst-balloons', difficulty: 'Hard' },
    { title: 'Partition Equal Subset Sum', titleSlug: 'partition-equal-subset-sum', difficulty: 'Medium' },
  ],
  119: [
    { title: 'Sliding Window Maximum', titleSlug: 'sliding-window-maximum', difficulty: 'Hard' },
    { title: 'Merge k Sorted Lists', titleSlug: 'merge-k-sorted-lists', difficulty: 'Hard' },
    { title: 'Word Search II', titleSlug: 'word-search-ii', difficulty: 'Hard' },
  ],
  120: [
    { title: 'Design In-Memory File System', titleSlug: 'design-in-memory-file-system', difficulty: 'Hard' },
    { title: 'LFU Cache', titleSlug: 'lfu-cache', difficulty: 'Hard' },
    { title: 'Alien Dictionary', titleSlug: 'alien-dictionary', difficulty: 'Hard' },
  ],
};
