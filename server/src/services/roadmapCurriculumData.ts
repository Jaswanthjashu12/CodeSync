import type { Difficulty, RoadmapStudyResource } from '../types/index.js';

export interface DailyTopicTrackStep {
  subTopic: string;
  whatToStudy: string[];
  problem: {
    title: string;
    titleSlug: string;
    difficulty: Difficulty;
  };
}

export interface TopicRichTrack {
  resources: RoadmapStudyResource[];
  steps: DailyTopicTrackStep[];
}

export const TOPIC_RICH_TRACKS: Record<string, TopicRichTrack> = {
  'lesson-basics-fundamentals': {
    resources: [
      {
        title: 'Big-O Cheat Sheet: Time & Space Complexity Guide',
        kind: 'Reference',
        url: 'https://www.bigocheatsheet.com/',
        note: 'Visual chart of O(1), O(log n), O(n), O(n log n), and O(n^2) growth rates',
      },
      {
        title: 'Tech Interview Handbook: Coding Interview Best Practices',
        kind: 'Guide',
        url: 'https://www.techinterviewhandbook.org/coding-interview-cheatsheet/',
        note: 'Step-by-step problem-solving habits, constraints to Big-O mapping, and clean code',
      },
      {
        title: 'Oracle Java Docs: Arrays & StringBuilder',
        kind: 'Reference',
        url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Arrays.html',
        note: 'Java primitive arrays, StringBuilder vs String concatenation, and loop essentials',
      },
    ],
    steps: [
      {
        subTopic: 'Big-O Complexity & Array Indexing Basics',
        whatToStudy: [
          'Understanding O(1) index lookup vs O(n) single loop vs O(n^2) nested loops',
          'Reading constraints (n <= 10^3 allows O(n^2); n <= 10^5 requires O(n) / O(n log n))',
        ],
        problem: { title: 'Concatenation of Array', titleSlug: 'concatenation-of-array', difficulty: 'Easy' },
      },
      {
        subTopic: 'Linear Scan & Running Accumulation Loops',
        whatToStudy: [
          'Maintaining a running accumulator variable without mutating earlier state',
          'Checking off-by-one loop bounds: i = 0 vs i < nums.length',
        ],
        problem: { title: 'Running Sum of 1d Array', titleSlug: 'running-sum-of-1d-array', difficulty: 'Easy' },
      },
      {
        subTopic: 'Index Mapping & Array Value Indirection',
        whatToStudy: [
          'Understanding ans[i] = nums[nums[i]] safely within valid 0..n-1 index bounds',
          'Dry-running loop variables step by step on a small 4-element trace table',
        ],
        problem: { title: 'Build Array from Permutation', titleSlug: 'build-array-from-permutation', difficulty: 'Easy' },
      },
      {
        subTopic: 'Nested Loop Counting vs 2D Matrix Traversal',
        whatToStudy: [
          'Outer row loop + inner column loop traversal (grid[r][c])',
          'Tracking local row max/sum independently of global answer',
        ],
        problem: { title: 'Richest Customer Wealth', titleSlug: 'richest-customer-wealth', difficulty: 'Easy' },
      },
      {
        subTopic: 'Strings, ASCII Values & StringBuilder Invariants',
        whatToStudy: [
          'Why Java String is immutable and concatenating in a loop causes O(n^2) copies',
          'Using char arithmetic (c - \'a\') and StringBuilder for O(n) string building',
        ],
        problem: { title: 'Defanging an IP Address', titleSlug: 'defanging-an-ip-address', difficulty: 'Easy' },
      },
      {
        subTopic: 'Basic Math: Modulo, Integer Division & Digit Loops',
        whatToStudy: [
          'Extracting digits with n % 10 and n /= 10 safely',
          'Avoiding signed 32-bit integer overflow when reversing or summing integers',
        ],
        problem: { title: 'Subtract the Product and Sum of Digits of an Integer', titleSlug: 'subtract-the-product-and-sum-of-digits-of-an-integer', difficulty: 'Easy' },
      },
      {
        subTopic: 'Intro to Recursion & Call Stack Frames',
        whatToStudy: [
          'Every recursive function needs a terminating Base Case + smaller Subproblem step',
          'Converting simple tail recursion cleanly into an O(1)-space iterative loop',
        ],
        problem: { title: 'Fibonacci Number', titleSlug: 'fibonacci-number', difficulty: 'Easy' },
      },
      {
        subTopic: 'Character Case & ASCII Range Loops',
        whatToStudy: [
          'Checking char bounds (\'A\' <= c && c <= \'Z\') cleanly without regex overhead',
          'Building transformed output with fixed char[] / StringBuilder',
        ],
        problem: { title: 'To Lower Case', titleSlug: 'to-lower-case', difficulty: 'Easy' },
      },
      {
        subTopic: 'Single-Pass Global Maximum Comparison',
        whatToStudy: [
          'Separating finding maxVal in pass 1 from evaluating candies[i] + extra >= maxVal in pass 2',
          'Handling single-element or all-equal arrays cleanly',
        ],
        problem: { title: 'Kids With the Greatest Number of Candies', titleSlug: 'kids-with-the-greatest-number-of-candies', difficulty: 'Easy' },
      },
      {
        subTopic: 'Frequency Counting for Pair Combinations',
        whatToStudy: [
          'Counting k * (k - 1) / 2 pairs per distinct value in O(n) vs nested loops O(n^2)',
          'Pre-allocating small counting array int[101] based on value bounds',
        ],
        problem: { title: 'Number of Good Pairs', titleSlug: 'number-of-good-pairs', difficulty: 'Easy' },
      },
      {
        subTopic: 'Bitwise XOR Identity Basics (a ^ a = 0)',
        whatToStudy: [
          'Applying commutative/associative XOR cancellation to achieve O(1) space',
          'Tracing bit states step-by-step on duplicates + one unique value',
        ],
        problem: { title: 'Single Number', titleSlug: 'single-number', difficulty: 'Easy' },
      },
      {
        subTopic: 'Reverse-Order Array Carry Arithmetic',
        whatToStudy: [
          'Simulating grade-school carry right-to-left without integer conversion overflow',
          'Handling all-9s expansion [9,9] -> [1,0,0] cleanly',
        ],
        problem: { title: 'Plus One', titleSlug: 'plus-one', difficulty: 'Easy' },
      },
    ],
  },
  'lesson-arrays-core': {
    resources: [
      {
        title: 'Tech Interview Handbook: Array Cheat Sheet',
        kind: 'Guide',
        url: 'https://www.techinterviewhandbook.org/algorithms/array/',
        note: 'Core array patterns, prefix sums, intervals, and in-place indexing',
      },
      {
        title: 'LeetCode Prefix Sum & Matrix Problem Track',
        kind: 'Reference',
        url: 'https://leetcode.com/tag/prefix-sum/',
        note: 'Prefix sum equilibrium, immutable range sums, and subarray invariants',
      },
      {
        title: 'Oracle Java Docs: java.util.Arrays',
        kind: 'Reference',
        url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Arrays.html',
        note: 'Sorting primitives/comparators, copying ranges, and zero-overhead primitive arrays',
      },
    ],
    steps: [
      {
        subTopic: 'Left & Right Prefix Equilibrium Index',
        whatToStudy: [
          'Computing rightSum dynamically as totalSum - leftSum - nums[i] in O(1) extra space',
          'Checking left-edge index 0 and right-edge index n - 1 cleanly',
        ],
        problem: { title: 'Find Pivot Index', titleSlug: 'find-pivot-index', difficulty: 'Easy' },
      },
      {
        subTopic: 'Immutable Prefix Sum Array Queries',
        whatToStudy: [
          'Using 1-based prefix[n + 1] array with prefix[0] = 0 to eliminate left == 0 branches',
          'Answering range sum [L..R] in O(1) via prefix[R + 1] - prefix[L]',
        ],
        problem: { title: 'Range Sum Query - Immutable', titleSlug: 'range-sum-query-immutable', difficulty: 'Easy' },
      },
      {
        subTopic: 'Single-Pass Running Minimum & Max Profit',
        whatToStudy: [
          'Tracking minimum price seen so far before day i in one O(n) pass',
          'Why selling cannot happen before buying day',
        ],
        problem: { title: 'Best Time to Buy and Sell Stock', titleSlug: 'best-time-to-buy-and-sell-stock', difficulty: 'Easy' },
      },
      {
        subTopic: 'Boyer-Moore Majority Voting (O(1) Space)',
        whatToStudy: [
          'Tracking candidate + count in O(1) space without extra allocation',
          'Understanding why majority (> n/2) survives pairwise cancellation',
        ],
        problem: { title: 'Majority Element', titleSlug: 'majority-element', difficulty: 'Easy' },
      },
      {
        subTopic: 'Gauss Sum & Bitwise XOR Missing Index',
        whatToStudy: [
          'Computing n * (n + 1) / 2 or XOR across 0..n and indices in O(1) space',
          'Preventing integer overflow for large n bounds',
        ],
        problem: { title: 'Missing Number', titleSlug: 'missing-number', difficulty: 'Easy' },
      },
      {
        subTopic: 'Kadane Maximum Subarray State Transition',
        whatToStudy: [
          'Choosing Math.max(nums[i], curSum + nums[i]) cleanly at every index',
          'Initializing bestSum = nums[0] for all-negative arrays',
        ],
        problem: { title: 'Maximum Subarray', titleSlug: 'maximum-subarray', difficulty: 'Medium' },
      },
      {
        subTopic: 'In-Place Triple Array Reversal Rotation',
        whatToStudy: [
          'Normalizing k = k % nums.length to handle k >= n cleanly',
          'Reversing full array, first k elements, and remaining n - k in O(1) space',
        ],
        problem: { title: 'Rotate Array', titleSlug: 'rotate-array', difficulty: 'Medium' },
      },
      {
        subTopic: 'Prefix & Suffix Product Decomposition',
        whatToStudy: [
          'Replacing division with left-prefix and right-suffix running products',
          'Reusing the answer array to achieve O(1) extra space',
        ],
        problem: { title: 'Product of Array Except Self', titleSlug: 'product-of-array-except-self', difficulty: 'Medium' },
      },
      {
        subTopic: 'Interval Sorting & Greedy Overlap Merging',
        whatToStudy: [
          'Sorting intervals by start time via Integer.compare(a[0], b[0])',
          'Extending last merged end = Math.max(last[1], curr[1]) on overlap',
        ],
        problem: { title: 'Merge Intervals', titleSlug: 'merge-intervals', difficulty: 'Medium' },
      },
      {
        subTopic: '2D Matrix Four-Boundary Spiral Simulation',
        whatToStudy: [
          'Shrinking top, bottom, left, right walls cleanly after each sweep',
          'Guarding top <= bottom and left <= right before upward/leftward sweeps on rectangular grids',
        ],
        problem: { title: 'Spiral Matrix', titleSlug: 'spiral-matrix', difficulty: 'Medium' },
      },
      {
        subTopic: 'In-Place Constant-Space Row & Column Flags',
        whatToStudy: [
          'Using row 0 and col 0 inside matrix as marker flags plus 1 extra boolean for first column',
          'Zeroing inner cells before updating the first row and first column',
        ],
        problem: { title: 'Set Matrix Zeroes', titleSlug: 'set-matrix-zeroes', difficulty: 'Medium' },
      },
      {
        subTopic: 'Cyclic Sort / In-Place Index Placement',
        whatToStudy: [
          'Swapping nums[i] into index nums[i] - 1 within O(n) time & O(1) space',
          'Preventing infinite swap loops when duplicates exist',
        ],
        problem: { title: 'First Missing Positive', titleSlug: 'first-missing-positive', difficulty: 'Hard' },
      },
    ],
  },
  'lesson-two-pointers': {
    resources: [
      {
        title: 'Tech Interview Handbook: Two Pointers & Sorting',
        kind: 'Guide',
        url: 'https://www.techinterviewhandbook.org/algorithms/array/',
        note: 'Converging vs slow-fast pointer templates, invariants, and complexity',
      },
      {
        title: 'LeetCode Explore & Problems: Two Pointers',
        kind: 'Reference',
        url: 'https://leetcode.com/tag/two-pointers/',
        note: 'Curated Two Pointers problem ladder & community patterns',
      },
      {
        title: 'VisuAlgo: Sorting & Partition Pointers',
        kind: 'Visualizer',
        url: 'https://visualgo.net/en/sorting',
        note: 'Visualize slow/fast partition pointers and Dutch National Flag swaps step by step',
      },
    ],
    steps: [
      {
        subTopic: 'Opposite-End Palindrome Verification',
        whatToStudy: [
          'Skipping non-alphanumeric characters cleanly with left < right',
          'Normalizing uppercase vs lowercase characters on the fly in O(1) space',
        ],
        problem: { title: 'Valid Palindrome', titleSlug: 'valid-palindrome', difficulty: 'Easy' },
      },
      {
        subTopic: 'Converging Pointers on Sorted Array',
        whatToStudy: [
          'Proving why advancing the pointer at smaller sum never skips a valid pair',
          'Returning 1-based indices cleanly when numbers[l] + numbers[r] == target',
        ],
        problem: { title: 'Two Sum II - Input Array Is Sorted', titleSlug: 'two-sum-ii-input-array-is-sorted', difficulty: 'Medium' },
      },
      {
        subTopic: 'Greedy Height-Limited Container Shrinking',
        whatToStudy: [
          'Why only shrinking the shorter wall can possibly increase area',
          'Checking width * Math.min(height[l], height[r]) at every step',
        ],
        problem: { title: 'Container With Most Water', titleSlug: 'container-with-most-water', difficulty: 'Medium' },
      },
      {
        subTopic: 'Fix One + Two Sum with Duplicate Skipping',
        whatToStudy: [
          'Sorting first and breaking early when nums[i] > 0',
          'Skipping consecutive equal values at i, left, and right to guarantee unique triplets',
        ],
        problem: { title: '3Sum', titleSlug: '3sum', difficulty: 'Medium' },
      },
      {
        subTopic: 'Slow/Fast In-Place Write Pointer',
        whatToStudy: [
          'Maintaining nums[0..slow-1] invariant with zero extra allocation',
          'Preserving relative order of non-zero elements',
        ],
        problem: { title: 'Move Zeroes', titleSlug: 'move-zeroes', difficulty: 'Easy' },
      },
      {
        subTopic: 'Sorted Squaring from Both Ends',
        whatToStudy: [
          'Comparing abs(nums[left]) vs abs(nums[right]) to fill result backwards',
          'Achieving O(n) without re-sorting squared negatives',
        ],
        problem: { title: 'Squares of a Sorted Array', titleSlug: 'squares-of-a-sorted-array', difficulty: 'Easy' },
      },
      {
        subTopic: 'Dutch National Flag 3-Way Partition',
        whatToStudy: [
          'Maintaining low, mid, high invariants in a single pass',
          'Why mid stays put after swapping with high (uninspected element)',
        ],
        problem: { title: 'Sort Colors', titleSlug: 'sort-colors', difficulty: 'Medium' },
      },
      {
        subTopic: 'In-Place Array Deduplication Read/Write Index',
        whatToStudy: [
          'Maintaining write pointer k only when nums[i] != nums[k - 1]',
          'Confirming O(1) auxiliary space invariant',
        ],
        problem: { title: 'Remove Duplicates from Sorted Array', titleSlug: 'remove-duplicates-from-sorted-array', difficulty: 'Easy' },
      },
      {
        subTopic: 'Reverse Two-Pointer Merge Without Overwriting',
        whatToStudy: [
          'Merging from back index m + n - 1 downward so nums1 elements are never overwritten',
          'Draining remaining nums2 elements if i < 0',
        ],
        problem: { title: 'Merge Sorted Array', titleSlug: 'merge-sorted-array', difficulty: 'Easy' },
      },
      {
        subTopic: 'Sorted Grouping with Greedy Two Ends',
        whatToStudy: [
          'Pairing lightest + heaviest within weight limit, else advancing heaviest alone',
          'Minimizing rescue trip count cleanly in O(n log n)',
        ],
        problem: { title: 'Boats to Save People', titleSlug: 'boats-to-save-people', difficulty: 'Medium' },
      },
      {
        subTopic: 'Backspace / In-Place Character Reversal',
        whatToStudy: [
          'Opposite-end char[] swap while left < right in O(1) space',
          'Verifying zero-length & single-character boundary cases',
        ],
        problem: { title: 'Reverse String', titleSlug: 'reverse-string', difficulty: 'Easy' },
      },
      {
        subTopic: 'Prefix-Max / Right-Max Elevation Water',
        whatToStudy: [
          'Tracking leftMax and rightMax with two converging pointers in O(1) space',
          'Why the smaller max strictly determines trapped water at that side',
        ],
        problem: { title: 'Trapping Rain Water', titleSlug: 'trapping-rain-water', difficulty: 'Hard' },
      },
    ],
  },
  'lesson-sliding-window': {
    resources: [
      {
        title: 'LeetCode Sliding Window Pattern Overview',
        kind: 'Guide',
        url: 'https://leetcode.com/tag/sliding-window/',
        note: 'Fixed-size vs shrinkable dynamic window problems and invariants',
      },
      {
        title: 'Tech Interview Handbook: Substring & Window Techniques',
        kind: 'Reference',
        url: 'https://www.techinterviewhandbook.org/algorithms/string/',
        note: 'Character frequency arrays int[128], have-vs-need counters, and complexity',
      },
      {
        title: 'VisuAlgo: Array & Window Bounds Trace',
        kind: 'Visualizer',
        url: 'https://visualgo.net/en/sorting',
        note: 'Trace contiguous index ranges [left..right] and monotonic updates cleanly',
      },
    ],
    steps: [
      {
        subTopic: 'Tracking Minimum Cost / Profit Window',
        whatToStudy: [
          'Maintaining minPriceSoFar as the implicit left boundary',
          'Updating maxProfit in one forward pass O(n)',
        ],
        problem: { title: 'Best Time to Buy and Sell Stock', titleSlug: 'best-time-to-buy-and-sell-stock', difficulty: 'Easy' },
      },
      {
        subTopic: 'Fixed-Size Window Sum Invariant',
        whatToStudy: [
          'Adding nums[right] and subtracting nums[right - k] in O(1) per shift',
          'Recording result only once right >= k - 1',
        ],
        problem: { title: 'Maximum Average Subarray I', titleSlug: 'maximum-average-subarray-i', difficulty: 'Easy' },
      },
      {
        subTopic: 'Dynamic Window with Last-Seen Index / Set',
        whatToStudy: [
          'Expanding right and advancing left past duplicate occurrences',
          'Never moving left backward (left = Math.max(left, lastIdx + 1))',
        ],
        problem: { title: 'Longest Substring Without Repeating Characters', titleSlug: 'longest-substring-without-repeating-characters', difficulty: 'Medium' },
      },
      {
        subTopic: 'Window Validity via Max Frequency Counter',
        whatToStudy: [
          'Checking (right - left + 1) - maxFreq <= k before shrinking left',
          'Why maxFreq does not need to decrement when shrinking for longest window',
        ],
        problem: { title: 'Longest Repeating Character Replacement', titleSlug: 'longest-repeating-character-replacement', difficulty: 'Medium' },
      },
      {
        subTopic: 'Fixed Anagram Matching Between Windows',
        whatToStudy: [
          'Comparing int[26] window signature with target string frequency',
          'Updating matched character count incrementally in O(1)',
        ],
        problem: { title: 'Permutation in String', titleSlug: 'permutation-in-string', difficulty: 'Medium' },
      },
      {
        subTopic: 'Minimum-Length Shrinkable Sum Window',
        whatToStudy: [
          'Shrinking while windowSum >= target to record minimal (right - left + 1)',
          'Returning 0 cleanly when no valid subarray exists',
        ],
        problem: { title: 'Minimum Size Subarray Sum', titleSlug: 'minimum-size-subarray-sum', difficulty: 'Medium' },
      },
      {
        subTopic: 'At-Most-K Zero Flips Variable Window',
        whatToStudy: [
          'Counting zeros inside [left, right] and advancing left until zeros <= k',
          'Applying atMost(k) template for binary constraint problems',
        ],
        problem: { title: 'Max Consecutive Ones III', titleSlug: 'max-consecutive-ones-iii', difficulty: 'Medium' },
      },
      {
        subTopic: 'K-Window Membership Pruning with HashSet',
        whatToStudy: [
          'Evicting nums[i - k - 1] from HashSet before testing current nums[i]',
          'Guarding k == 0 edge case cleanly',
        ],
        problem: { title: 'Contains Duplicate II', titleSlug: 'contains-duplicate-ii', difficulty: 'Easy' },
      },
      {
        subTopic: 'Fixed Vowel-Count Slide Window',
        whatToStudy: [
          'Incrementing count on entering vowel, decrementing on exiting vowel at i - k',
          'Early-returning k immediately if maxCount == k',
        ],
        problem: { title: 'Maximum Number of Vowels in a Substring of Given Length', titleSlug: 'maximum-number-of-vowels-in-a-substring-of-given-length', difficulty: 'Medium' },
      },
      {
        subTopic: 'At-Most-Two Distinct Types Window',
        whatToStudy: [
          'Shrinking left while basketMap.size() > 2 and deleting keys reaching count 0',
          'Computing window length r - l + 1 after invariant restored',
        ],
        problem: { title: 'Fruit Into Baskets', titleSlug: 'fruit-into-baskets', difficulty: 'Medium' },
      },
      {
        subTopic: 'Subarray Count Accumulator in Multiplicative Window',
        whatToStudy: [
          'Adding (right - left + 1) to count once product < k holds',
          'Guarding k <= 1 early return immediately',
        ],
        problem: { title: 'Subarray Product Less Than K', titleSlug: 'subarray-product-less-than-k', difficulty: 'Medium' },
      },
      {
        subTopic: 'Dual-Frequency Matched-Count Minimum Window',
        whatToStudy: [
          'Tracking have vs need across distinct required characters',
          'Expanding to satisfy need, then shrinking left while maintaining have == need',
        ],
        problem: { title: 'Minimum Window Substring', titleSlug: 'minimum-window-substring', difficulty: 'Hard' },
      },
    ],
  },
  'lesson-binary-search': {
    resources: [
      {
        title: 'CP-Algorithms: Binary Search',
        kind: 'Reference',
        url: 'https://cp-algorithms.com/num_methods/binary_search.html',
        note: 'Lower-bound, upper-bound, and monotonic answer space proofs',
      },
      {
        title: 'Tech Interview Handbook: Sorting & Searching',
        kind: 'Guide',
        url: 'https://www.techinterviewhandbook.org/algorithms/sorting-searching/',
        note: 'Binary search on rotated arrays, answer bounds, and overflow safety',
      },
      {
        title: 'VisuAlgo: Binary Search Tree & Search',
        kind: 'Visualizer',
        url: 'https://visualgo.net/en/bst',
        note: 'Interactive halving trace and invariant checks',
      },
    ],
    steps: [
      {
        subTopic: 'Classic Exact Search & Overflow-Safe Mid',
        whatToStudy: [
          'Writing mid = lo + (hi - lo) / 2 to avoid signed int overflow',
          'Consistent lo <= hi loop termination with mid +/- 1 updates',
        ],
        problem: { title: 'Binary Search', titleSlug: 'binary-search', difficulty: 'Easy' },
      },
      {
        subTopic: 'Lower-Bound Insertion Index',
        whatToStudy: [
          'Finding the first index where nums[idx] >= target',
          'Tracing edge cases: smaller than all elements, larger than all elements',
        ],
        problem: { title: 'Search Insert Position', titleSlug: 'search-insert-position', difficulty: 'Easy' },
      },
      {
        subTopic: 'Flattened 2D Matrix Coordinate Mapping',
        whatToStudy: [
          'Converting 1D mid into row = mid / cols, col = mid % cols',
          'Checking empty grid / single-row edge cases without overflow',
        ],
        problem: { title: 'Search a 2D Matrix', titleSlug: 'search-a-2d-matrix', difficulty: 'Medium' },
      },
      {
        subTopic: 'Finding Rotation Pivot / Minimum',
        whatToStudy: [
          'Comparing nums[mid] against nums[hi] to locate sorted half vs inflection half',
          'Handling single-element & non-rotated arrays cleanly',
        ],
        problem: { title: 'Find Minimum in Rotated Sorted Array', titleSlug: 'find-minimum-in-rotated-sorted-array', difficulty: 'Medium' },
      },
      {
        subTopic: 'Partitioned Sorted Half Search',
        whatToStudy: [
          'Detecting which half [lo..mid] or [mid..hi] is strictly sorted',
          'Testing whether target falls strictly within that sorted interval',
        ],
        problem: { title: 'Search in Rotated Sorted Array', titleSlug: 'search-in-rotated-sorted-array', difficulty: 'Medium' },
      },
      {
        subTopic: 'Binary Search on Answer Space',
        whatToStudy: [
          'Modeling monotonic feasible(speed) predicate over [1, maxPile]',
          'Computing ceiling division (pile + speed - 1) / speed cleanly with long sums',
        ],
        problem: { title: 'Koko Eating Bananas', titleSlug: 'koko-eating-bananas', difficulty: 'Medium' },
      },
      {
        subTopic: 'Capacity Scheduling on Answer Bounds',
        whatToStudy: [
          'Choosing tight search range [max(weights), sum(weights)]',
          'Simulating greedy day packing inside canShip(capacity)',
        ],
        problem: { title: 'Capacity To Ship Packages Within D Days', titleSlug: 'capacity-to-ship-packages-within-d-days', difficulty: 'Medium' },
      },
      {
        subTopic: 'Monotonic Integer Square Root Using Long',
        whatToStudy: [
          'Casting mid * mid to long to prevent int overflow on large inputs',
          'Recording floor answer whenever mid * mid <= x',
        ],
        problem: { title: 'Sqrt(x)', titleSlug: 'sqrtx', difficulty: 'Easy' },
      },
      {
        subTopic: 'First True Binary Predicate Boundary',
        whatToStudy: [
          'Reducing monotonic false..false..true..true transition to O(log n) API calls',
          'Closing interval hi = mid cleanly when predicate holds',
        ],
        problem: { title: 'First Bad Version', titleSlug: 'first-bad-version', difficulty: 'Easy' },
      },
      {
        subTopic: 'Slope-Guided Local Peak Halving',
        whatToStudy: [
          'Deciding search half from nums[mid] < nums[mid + 1] ascending gradient',
          'Avoiding out-of-bounds access when lo == hi',
        ],
        problem: { title: 'Find Peak Element', titleSlug: 'find-peak-element', difficulty: 'Medium' },
      },
      {
        subTopic: 'Leftmost & Rightmost Occurrence Binary Search',
        whatToStudy: [
          'Running biased lower-bound and upper-bound helpers cleanly in O(log n)',
          'Recording candidate mid index and continuing left/right until interval closes',
        ],
        problem: { title: 'Find First and Last Position of Element in Sorted Array', titleSlug: 'find-first-and-last-position-of-element-in-sorted-array', difficulty: 'Medium' },
      },
      {
        subTopic: 'Dual-Array Partition Binary Search',
        whatToStudy: [
          'Binary searching cut position i on smaller array, j = half - i on larger',
          'Validating maxLeftA <= minRightB and maxLeftB <= minRightA with -INF/+INF sentinels',
        ],
        problem: { title: 'Median of Two Sorted Arrays', titleSlug: 'median-of-two-sorted-arrays', difficulty: 'Hard' },
      },
    ],
  },
  'lesson-linked-list': {
    resources: [
      {
        title: 'Tech Interview Handbook: Linked List',
        kind: 'Guide',
        url: 'https://www.techinterviewhandbook.org/algorithms/linked-list/',
        note: 'Dummy node, fast-slow pointers, and in-place reversal patterns',
      },
      {
        title: 'VisuAlgo: Linked List & Pointers',
        kind: 'Visualizer',
        url: 'https://visualgo.net/en/list',
        note: 'Watch next-pointer rewiring without losing node references',
      },
      {
        title: 'LeetCode Linked List Tag & Patterns',
        kind: 'Reference',
        url: 'https://leetcode.com/tag/linked-list/',
        note: 'Practice progression for sentinel heads, cycle entry, and k-group reversal',
      },
    ],
    steps: [
      {
        subTopic: 'Iterative 3-Pointer List Reversal',
        whatToStudy: [
          'Saving next = curr.next before setting curr.next = prev',
          'Returning prev when curr reaches null',
        ],
        problem: { title: 'Reverse Linked List', titleSlug: 'reverse-linked-list', difficulty: 'Easy' },
      },
      {
        subTopic: 'Dummy Head List Merging',
        whatToStudy: [
          'Eliminating empty-head branches with ListNode dummy = new ListNode(0)',
          'Attaching leftover tail list after loop completes',
        ],
        problem: { title: 'Merge Two Sorted Lists', titleSlug: 'merge-two-sorted-lists', difficulty: 'Easy' },
      },
      {
        subTopic: 'Floyd Tortoise & Hare Cycle Detection',
        whatToStudy: [
          'Why fast moves 2 steps vs slow 1 step guarantees meeting inside a cycle',
          'Guarding while (fast != null && fast.next != null) to avoid NPE',
        ],
        problem: { title: 'Linked List Cycle', titleSlug: 'linked-list-cycle', difficulty: 'Easy' },
      },
      {
        subTopic: 'Two-Pointer Nth Node From End Deletion',
        whatToStudy: [
          'Advancing fast n + 1 steps ahead from dummy node so slow stops at predecessor',
          'Safely removing head when n equals list length',
        ],
        problem: { title: 'Remove Nth Node From End of List', titleSlug: 'remove-nth-node-from-end-of-list', difficulty: 'Medium' },
      },
      {
        subTopic: 'Find Middle + Reverse Second Half + Interleave',
        whatToStudy: [
          'Splitting at slow, severing slow.next = null to prevent cycles',
          'Merging alternating nodes cleanly without extra list allocation',
        ],
        problem: { title: 'Reorder List', titleSlug: 'reorder-list', difficulty: 'Medium' },
      },
      {
        subTopic: 'Carry Propagation Across Unequal Lists',
        whatToStudy: [
          'Handling carry after both lists exhaust (e.g. 99 + 1)',
          'Building digit nodes with dummy tail traversal',
        ],
        problem: { title: 'Add Two Numbers', titleSlug: 'add-two-numbers', difficulty: 'Medium' },
      },
      {
        subTopic: 'Adjacent Pairwise Pointer Rewiring',
        whatToStudy: [
          'Using dummy head + prev pointer so prev.next = second cleanly handles head changes',
          'Relinking first.next = second.next and second.next = first without losing tail',
        ],
        problem: { title: 'Swap Nodes in Pairs', titleSlug: 'swap-nodes-in-pairs', difficulty: 'Medium' },
      },
      {
        subTopic: 'Fast/Slow Exact Middle Pointer Locator',
        whatToStudy: [
          'Why slow returns the second middle node cleanly on even-length lists',
          'Constant O(1) space without pre-counting length',
        ],
        problem: { title: 'Middle of the Linked List', titleSlug: 'middle-of-the-linked-list', difficulty: 'Easy' },
      },
      {
        subTopic: 'Half-Reversal Symmetry Verification',
        whatToStudy: [
          'Combining Middle-Find + Reverse-Second-Half + Two-Pointer Compare',
          'Preserving O(1) space without extra List array copy',
        ],
        problem: { title: 'Palindrome Linked List', titleSlug: 'palindrome-linked-list', difficulty: 'Easy' },
      },
      {
        subTopic: 'Equalizing Two Paths Without Length Pass',
        whatToStudy: [
          'Redirecting pA = (pA == null) ? headB : pA.next so both travel A + B steps',
          'Clean convergence at intersection node or null when disjoint',
        ],
        problem: { title: 'Intersection of Two Linked Lists', titleSlug: 'intersection-of-two-linked-lists', difficulty: 'Easy' },
      },
      {
        subTopic: 'K-Way Sorted Merge with Min-Heap',
        whatToStudy: [
          'Keeping heap size <= k heads for O(N log k) merge runtime',
          'Checking node != null before adding heads or advancing node.next',
        ],
        problem: { title: 'Merge k Sorted Lists', titleSlug: 'merge-k-sorted-lists', difficulty: 'Hard' },
      },
      {
        subTopic: 'K-Group Sublist Reversal Pointer Stitching',
        whatToStudy: [
          'Checking k nodes ahead exist before reversing a segment; leaving shorter tail intact',
          'Reattaching groupPrev.next and advancing groupPrev cleanly after each chunk',
        ],
        problem: { title: 'Reverse Nodes in k-Group', titleSlug: 'reverse-nodes-in-k-group', difficulty: 'Hard' },
      },
    ],
  },
  'lesson-stack-queue': {
    resources: [
      {
        title: 'Tech Interview Handbook: Stack & Queue',
        kind: 'Guide',
        url: 'https://www.techinterviewhandbook.org/algorithms/stack/',
        note: 'Monotonic stacks, bracket matching, and deque windows',
      },
      {
        title: 'Oracle Java Docs: ArrayDeque',
        kind: 'Reference',
        url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/ArrayDeque.html',
        note: 'Why ArrayDeque is preferred over legacy java.util.Stack',
      },
      {
        title: 'LeetCode Monotonic Stack Problem Set',
        kind: 'Reference',
        url: 'https://leetcode.com/tag/monotonic-stack/',
        note: 'Next-greater element, span, asteroid collision, and histogram drills',
      },
    ],
    steps: [
      {
        subTopic: 'LIFO Matching with Expected Closing Pairs',
        whatToStudy: [
          'Pushing expected closing bracket onto Deque for cleaner O(1) pop verification',
          'Checking stack.isEmpty() both before pop and at return',
        ],
        problem: { title: 'Valid Parentheses', titleSlug: 'valid-parentheses', difficulty: 'Easy' },
      },
      {
        subTopic: 'Synchronized Running-Minimum Stack',
        whatToStudy: [
          'Storing (value, currentMin) pairs to support O(1) getMin alongside pop',
          'Avoiding stale mins when duplicate minimum values are pushed',
        ],
        problem: { title: 'Min Stack', titleSlug: 'min-stack', difficulty: 'Medium' },
      },
      {
        subTopic: 'Postfix Operator Evaluation Order',
        whatToStudy: [
          'Popping right operand before left operand for subtraction and division',
          'Confirming Java integer division truncates toward zero as required',
        ],
        problem: { title: 'Evaluate Reverse Polish Notation', titleSlug: 'evaluate-reverse-polish-notation', difficulty: 'Medium' },
      },
      {
        subTopic: 'Monotonic Decreasing Stack (Next Greater)',
        whatToStudy: [
          'Storing indices instead of values to compute exact distance i - prevIdx',
          'Why each index enters and exits the stack at most once -> O(n) total',
        ],
        problem: { title: 'Daily Temperatures', titleSlug: 'daily-temperatures', difficulty: 'Medium' },
      },
      {
        subTopic: 'Time-to-Reach Sorting + Fleet Monotonic Stack',
        whatToStudy: [
          'Sorting cars descending by starting position toward target',
          'Merging trailing faster cars when arrivalTime <= leadCarArrivalTime',
        ],
        problem: { title: 'Car Fleet', titleSlug: 'car-fleet', difficulty: 'Medium' },
      },
      {
        subTopic: 'Monotonic Increasing Boundary Stack (Histograms)',
        whatToStudy: [
          'Finding left/right smaller bar indices upon popping taller bar',
          'Flushing remaining bars using sentinel height 0 at index n',
        ],
        problem: { title: 'Largest Rectangle in Histogram', titleSlug: 'largest-rectangle-in-histogram', difficulty: 'Hard' },
      },
      {
        subTopic: 'Two-Stack Amortized O(1) Queue Simulation',
        whatToStudy: [
          'Lazy transfer from inputStack to outputStack only when outputStack is empty',
          'Proving amortized O(1) cost per push/pop operation',
        ],
        problem: { title: 'Implement Queue using Stacks', titleSlug: 'implement-queue-using-stacks', difficulty: 'Easy' },
      },
      {
        subTopic: 'Stack Simulation with Undo & Previous Peek',
        whatToStudy: [
          'Managing pop (\'C\'), double (\'D\'), and top-2 sum (\'+\') operations cleanly',
          'Summing final stack safely after all operations',
        ],
        problem: { title: 'Baseball Game', titleSlug: 'baseball-game', difficulty: 'Easy' },
      },
      {
        subTopic: 'Canonical Directory Stack Normalization',
        whatToStudy: [
          'Splitting on "/" and ignoring "" or ".", popping on ".."',
          'Joining remaining segments with String.join cleanly',
        ],
        problem: { title: 'Simplify Path', titleSlug: 'simplify-path', difficulty: 'Medium' },
      },
      {
        subTopic: 'Directional Collision Resolution Stack',
        whatToStudy: [
          'Understanding why only right-moving (>0) followed by left-moving (<0) asteroids collide',
          'Tracking alive flag across equal-size vs larger-asteroid pops',
        ],
        problem: { title: 'Asteroid Collision', titleSlug: 'asteroid-collision', difficulty: 'Medium' },
      },
      {
        subTopic: 'Valid Open/Close Stack & Backtracking Balance',
        whatToStudy: [
          'Enforcing open < n and close < open invariants at every step',
          'Pruning invalid branches early before string completion',
        ],
        problem: { title: 'Generate Parentheses', titleSlug: 'generate-parentheses', difficulty: 'Medium' },
      },
      {
        subTopic: 'Monotonic Decreasing Deque (Sliding Max)',
        whatToStudy: [
          'Popping out-of-window front index when deque.peekFirst() <= i - k',
          'Popping smaller back indices before pushing current i',
        ],
        problem: { title: 'Sliding Window Maximum', titleSlug: 'sliding-window-maximum', difficulty: 'Hard' },
      },
    ],
  },
  'lesson-hashing': {
    resources: [
      {
        title: 'Tech Interview Handbook: Hash Table Patterns',
        kind: 'Guide',
        url: 'https://www.techinterviewhandbook.org/algorithms/hash-table/',
        note: 'Hash functions, O(1) lookup, frequency maps, collisions, and design trade-offs',
      },
      {
        title: 'Oracle Java Docs: HashMap & HashSet',
        kind: 'Reference',
        url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/HashMap.html',
        note: 'Java HashMap buckets, equals()/hashCode() contract, getOrDefault, computeIfAbsent',
      },
      {
        title: 'VisuAlgo: Hash Table (Chaining & Open Addressing)',
        kind: 'Visualizer',
        url: 'https://visualgo.net/en/hashtable',
        note: 'Explore chaining vs linear/quadratic probing and load-factor resizing live',
      },
    ],
    steps: [
      {
        subTopic: 'HashSet Uniqueness & Early Duplicate Exit',
        whatToStudy: [
          'Comparing HashSet O(n) average lookup vs O(n log n) sorting',
          'Using !seen.add(x) to detect duplicates and short-circuit immediately',
        ],
        problem: { title: 'Contains Duplicate', titleSlug: 'contains-duplicate', difficulty: 'Easy' },
      },
      {
        subTopic: 'Complement Lookup Pattern with HashMap',
        whatToStudy: [
          'Checking seen.containsKey(target - nums[i]) BEFORE putting nums[i]',
          'Storing value -> index to guarantee distinct pair indices in one pass',
        ],
        problem: { title: 'Two Sum', titleSlug: 'two-sum', difficulty: 'Easy' },
      },
      {
        subTopic: 'Frequency Hashing & int[26] Array Optimization',
        whatToStudy: [
          'Replacing boxed HashMap<Character, Integer> with fixed int[26] for ASCII lowercase',
          'Balancing single-array increments/decrements across equal-length strings',
        ],
        problem: { title: 'Valid Anagram', titleSlug: 'valid-anagram', difficulty: 'Easy' },
      },
      {
        subTopic: 'HashSet Membership Filtering & Deduplication',
        whatToStudy: [
          'Building smaller set first for O(min(n, m)) auxiliary memory footprint',
          'Removing matched elements from set to prevent duplicate output entries',
        ],
        problem: { title: 'Intersection of Two Arrays', titleSlug: 'intersection-of-two-arrays', difficulty: 'Easy' },
      },
      {
        subTopic: 'Bijective Two-Way Key Mapping',
        whatToStudy: [
          'Why one-way char mapping fails "ab" -> "aa": enforcing reverse bijection map or last-seen index',
          'Validating deterministic mapping at every position i',
        ],
        problem: { title: 'Isomorphic Strings', titleSlug: 'isomorphic-strings', difficulty: 'Easy' },
      },
      {
        subTopic: 'Canonical Frequency Keys & computeIfAbsent',
        whatToStudy: [
          'Hashing O(k) 26-char count signature strings vs O(k log k) sorted word keys',
          'Using map.computeIfAbsent(key, k -> new ArrayList<>()).add(word)',
        ],
        problem: { title: 'Group Anagrams', titleSlug: 'group-anagrams', difficulty: 'Medium' },
      },
      {
        subTopic: 'Prefix Sum + Cumulative Frequency HashMap',
        whatToStudy: [
          'Transforming subarray [l..r] == k into lookup map.getOrDefault(prefixSum - k, 0)',
          'Seeding countMap.put(0, 1) before iterating so full-prefix subarrays count properly',
        ],
        problem: { title: 'Subarray Sum Equals K', titleSlug: 'subarray-sum-equals-k', difficulty: 'Medium' },
      },
      {
        subTopic: 'Composite Grid Row, Column & Box Signatures',
        whatToStudy: [
          'Encoding unique per-row, per-col, and (r / 3, c / 3) 3x3 sub-box keys cleanly',
          'Using compact integer bitmasks or boolean[9][9] tables vs String keys',
        ],
        problem: { title: 'Valid Sudoku', titleSlug: 'valid-sudoku', difficulty: 'Medium' },
      },
      {
        subTopic: 'HashSet Sequence Boundary Start Detection',
        whatToStudy: [
          'Only expanding upward when !numSet.contains(num - 1) so each streak runs once',
          'Proving amortized O(n) total inner-while lookups',
        ],
        problem: { title: 'Longest Consecutive Sequence', titleSlug: 'longest-consecutive-sequence', difficulty: 'Medium' },
      },
      {
        subTopic: 'Frequency HashMap + Bucket Sort Top-K',
        whatToStudy: [
          'Combining HashMap<Val, Freq> with List<Integer>[n + 1] frequency buckets',
          'Achieving true O(n) Top-K selection compared to O(n log k) Min-Heap',
        ],
        problem: { title: 'Top K Frequent Elements', titleSlug: 'top-k-frequent-elements', difficulty: 'Medium' },
      },
      {
        subTopic: 'O(1) Index Map + Swap-With-Tail Deletion',
        whatToStudy: [
          'Pairing ArrayList<Integer> for O(1) getRandom with HashMap<Val, Index> for lookup',
          'Swapping target element with last list element before O(1) removeLast()',
        ],
        problem: { title: 'Insert Delete GetRandom O(1)', titleSlug: 'insert-delete-getrandom-o1', difficulty: 'Medium' },
      },
      {
        subTopic: 'HashMap + Timestamped Binary Search Per Key',
        whatToStudy: [
          'Mapping each key to an append-only list of (timestamp, value) pairs',
          'Running upper-bound binary search inside get(key, timestamp) in O(log k)',
        ],
        problem: { title: 'Time Based Key-Value Store', titleSlug: 'time-based-key-value-store', difficulty: 'Medium' },
      },
      {
        subTopic: 'HashMap + Doubly Linked List O(1) LRU Cache',
        whatToStudy: [
          'Storing HashMap<Key, Node> to jump directly into sentinel Doubly Linked List in O(1)',
          'Unlinking & promoting node on get(), plus evicting tail.prev at capacity',
        ],
        problem: { title: 'LRU Cache', titleSlug: 'lru-cache', difficulty: 'Medium' },
      },
    ],
  },
  'lesson-trees-dfs-bfs': {
    resources: [
      {
        title: 'Tech Interview Handbook: Binary Tree Patterns',
        kind: 'Guide',
        url: 'https://www.techinterviewhandbook.org/algorithms/tree/',
        note: 'DFS traversals, BFS level order, BST bounds, and recursion templates',
      },
      {
        title: 'VisuAlgo: Binary Search Tree & Traversal',
        kind: 'Visualizer',
        url: 'https://visualgo.net/en/bst',
        note: 'Step-by-step tree traversal and height calculation animations',
      },
      {
        title: 'LeetCode Binary Tree Explore & Problems',
        kind: 'Reference',
        url: 'https://leetcode.com/tag/binary-tree/',
        note: 'LCA, diameter, level-order BFS, and BST validation progression',
      },
    ],
    steps: [
      {
        subTopic: 'Top-Down vs Bottom-Up Tree Recursion',
        whatToStudy: [
          'Swapping left/right pointers cleanly with DFS or Queue',
          'Base case handling when root == null',
        ],
        problem: { title: 'Invert Binary Tree', titleSlug: 'invert-binary-tree', difficulty: 'Easy' },
      },
      {
        subTopic: 'Post-Order Depth & Height Computation',
        whatToStudy: [
          'Computing 1 + Math.max(depth(left), depth(right))',
          'Comparing recursive stack space O(h) vs level-order BFS O(w)',
        ],
        problem: { title: 'Maximum Depth of Binary Tree', titleSlug: 'maximum-depth-of-binary-tree', difficulty: 'Easy' },
      },
      {
        subTopic: 'Global Best State vs Subtree Return Value',
        whatToStudy: [
          'Updating maxDiameter = leftHeight + rightHeight while returning height',
          'Avoiding O(n^2) repeated height recomputation',
        ],
        problem: { title: 'Diameter of Binary Tree', titleSlug: 'diameter-of-binary-tree', difficulty: 'Easy' },
      },
      {
        subTopic: 'Queue Level-Size Snapshotting (BFS)',
        whatToStudy: [
          'Capturing int levelSize = queue.size() before polling a level',
          'Constructing per-level lists cleanly in O(n)',
        ],
        problem: { title: 'Binary Tree Level Order Traversal', titleSlug: 'binary-tree-level-order-traversal', difficulty: 'Medium' },
      },
      {
        subTopic: 'BST Range-Bound Invariant Validation',
        whatToStudy: [
          'Passing Long.MIN_VALUE and Long.MAX_VALUE bounds down the recursion',
          'Why checking only immediate left < root < right fails subtle BST violations',
        ],
        problem: { title: 'Validate Binary Search Tree', titleSlug: 'validate-binary-search-tree', difficulty: 'Medium' },
      },
      {
        subTopic: 'Lowest Common Ancestor Post-Order Split',
        whatToStudy: [
          'Returning node when left != null && right != null across subtrees',
          'Contrast general binary tree LCA vs BST value-guided O(h) LCA',
        ],
        problem: { title: 'Lowest Common Ancestor of a Binary Tree', titleSlug: 'lowest-common-ancestor-of-a-binary-tree', difficulty: 'Medium' },
      },
      {
        subTopic: 'Preorder + Inorder Index Partitioning',
        whatToStudy: [
          'Mapping inorder values to indices in a HashMap for O(1) root split',
          'Advancing global preorder cursor cleanly left-then-right',
        ],
        problem: { title: 'Construct Binary Tree from Preorder and Inorder Traversal', titleSlug: 'construct-binary-tree-from-preorder-and-inorder-traversal', difficulty: 'Medium' },
      },
      {
        subTopic: 'Trie Prefix Node Structure & Word Marks',
        whatToStudy: [
          'Using TrieNode[26] children + boolean isEnd flags',
          'Shared traversal helper distinguishing search vs startsWith',
        ],
        problem: { title: 'Implement Trie (Prefix Tree)', titleSlug: 'implement-trie-prefix-tree', difficulty: 'Medium' },
      },
      {
        subTopic: 'Recursive Structural Equality Check',
        whatToStudy: [
          'Guarding null == null (true) vs one-null mismatch (false) before val compare',
          'Recursing symmetrically left-with-left and right-with-right',
        ],
        problem: { title: 'Same Tree', titleSlug: 'same-tree', difficulty: 'Easy' },
      },
      {
        subTopic: 'Subtree Matching via Root-Trigger Recursion',
        whatToStudy: [
          'Calling isSameTree helper whenever root.val == subRoot.val',
          'Recursing down left/right subtrees cleanly',
        ],
        problem: { title: 'Subtree of Another Tree', titleSlug: 'subtree-of-another-tree', difficulty: 'Easy' },
      },
      {
        subTopic: 'Rightmost Level-Order BFS Snapshot',
        whatToStudy: [
          'Adding node.val when i == levelSize - 1 in BFS (or preorder root->right->left)',
          'Comparing space trade-off O(w) vs O(h)',
        ],
        problem: { title: 'Binary Tree Right Side View', titleSlug: 'binary-tree-right-side-view', difficulty: 'Medium' },
      },
      {
        subTopic: 'Path Sum Split vs Single-Branch Return',
        whatToStudy: [
          'Clamping negative branch gains via Math.max(0, dfs(child))',
          'Updating global max with leftGain + node.val + rightGain',
        ],
        problem: { title: 'Binary Tree Maximum Path Sum', titleSlug: 'binary-tree-maximum-path-sum', difficulty: 'Hard' },
      },
    ],
  },
  'lesson-graphs': {
    resources: [
      {
        title: 'Tech Interview Handbook: Graph Algorithms',
        kind: 'Guide',
        url: 'https://www.techinterviewhandbook.org/algorithms/graph/',
        note: 'BFS, DFS, Cycle Detection, Topological Sort, and Union-Find',
      },
      {
        title: 'CP-Algorithms: Graph Traversal & Shortest Paths',
        kind: 'Reference',
        url: 'https://cp-algorithms.com/graph/breadth-first-search.html',
        note: 'Shortest path in unweighted/weighted graphs & DAG topo sort',
      },
      {
        title: 'VisuAlgo: Graph Traversal & Shortest Paths',
        kind: 'Visualizer',
        url: 'https://visualgo.net/en/dfsbfs',
        note: 'Interactive DFS, BFS, and Kahn topological sort walkthroughs',
      },
    ],
    steps: [
      {
        subTopic: 'Grid Flood Fill & Connected Components',
        whatToStudy: [
          'Exploring 4-directional grid neighbors with bounds + visited marking',
          'Marking visited BEFORE pushing into BFS queue to prevent duplicate visits',
        ],
        problem: { title: 'Number of Islands', titleSlug: 'number-of-islands', difficulty: 'Medium' },
      },
      {
        subTopic: 'Multi-Source Simultaneous BFS',
        whatToStudy: [
          'Seeding ALL initial rotten cells into the queue at minute 0',
          'Decrementing freshCount cleanly rather than re-scanning grid',
        ],
        problem: { title: 'Rotting Oranges', titleSlug: 'rotting-oranges', difficulty: 'Medium' },
      },
      {
        subTopic: 'Graph Deep Clone via Old->New Node Map',
        whatToStudy: [
          'Avoiding infinite cycles using Map<Node, Node> visited mapping',
          'Reconstructing neighbor lists recursively or via BFS queue',
        ],
        problem: { title: 'Clone Graph', titleSlug: 'clone-graph', difficulty: 'Medium' },
      },
      {
        subTopic: 'Reverse Border Reachability DFS/BFS',
        whatToStudy: [
          'Flowing uphill from Pacific & Atlantic borders instead of testing every cell',
          'Intersecting two boolean[][] reachability matrices',
        ],
        problem: { title: 'Pacific Atlantic Water Flow', titleSlug: 'pacific-atlantic-water-flow', difficulty: 'Medium' },
      },
      {
        subTopic: 'Directed Cycle Detection (Kahn BFS / 3-Color DFS)',
        whatToStudy: [
          'Tracking indegree[] array and processing nodes reaching indegree == 0',
          'Comparing processed count == numCourses to prove no cycle exists',
        ],
        problem: { title: 'Course Schedule', titleSlug: 'course-schedule', difficulty: 'Medium' },
      },
      {
        subTopic: 'Topological Ordering Construction',
        whatToStudy: [
          'Emitting valid course order as zero-indegree nodes leave the queue',
          'Returning empty int[0] safely when cycle leaves unvisited nodes',
        ],
        problem: { title: 'Course Schedule II', titleSlug: 'course-schedule-ii', difficulty: 'Medium' },
      },
      {
        subTopic: 'Disjoint Set Union (Path Compression & Rank)',
        whatToStudy: [
          'Implementing find(x) with path compression + union(a, b) with rank/size',
          'Detecting first edge where find(u) == find(v)',
        ],
        problem: { title: 'Redundant Connection', titleSlug: 'redundant-connection', difficulty: 'Medium' },
      },
      {
        subTopic: 'Dijkstra Shortest Path on Weighted Graph',
        whatToStudy: [
          'Using PriorityQueue<[node, dist]> with stale-distance skip (d > best[u])',
          'Checking unreachable nodes carefully before taking max time',
        ],
        problem: { title: 'Network Delay Time', titleSlug: 'network-delay-time', difficulty: 'Medium' },
      },
      {
        subTopic: '2D Color Flood Fill Guarding Same-Color Loop',
        whatToStudy: [
          'Early-returning if image[sr][sc] == newColor to prevent infinite recursion',
          '4-neighbor bounds check template for grid DFS',
        ],
        problem: { title: 'Flood Fill', titleSlug: 'flood-fill', difficulty: 'Easy' },
      },
      {
        subTopic: 'Adjacency List Graph Construction & Reachability',
        whatToStudy: [
          'Building bidirectional ArrayList<Integer>[] from edge pairs cleanly',
          'Using boolean[] visited during BFS/DFS from source to destination',
        ],
        problem: { title: 'Find if Path Exists in Graph', titleSlug: 'find-if-path-exists-in-graph', difficulty: 'Easy' },
      },
      {
        subTopic: 'Reverse Border-Escaping Region Capture',
        whatToStudy: [
          'Marking border-connected \'O\' cells safe (\'T\') before flipping interior \'O\' -> \'X\'',
          'Restoring safe \'T\' cells cleanly in final pass',
        ],
        problem: { title: 'Surrounded Regions', titleSlug: 'surrounded-regions', difficulty: 'Medium' },
      },
      {
        subTopic: 'Implicit State Graph Shortest Transformation',
        whatToStudy: [
          'Generating 1-letter wildcards or a..z substitutions with O(1) wordSet lookup',
          'Removing words from wordSet as soon as enqueued for BFS shortest path',
        ],
        problem: { title: 'Word Ladder', titleSlug: 'word-ladder', difficulty: 'Hard' },
      },
    ],
  },
  'lesson-dp': {
    resources: [
      {
        title: 'Tech Interview Handbook: Dynamic Programming',
        kind: 'Guide',
        url: 'https://www.techinterviewhandbook.org/algorithms/dynamic-programming/',
        note: 'State formulation, transitions, base cases, and space optimization',
      },
      {
        title: 'CP-Algorithms: Knapsack & Sequence DP',
        kind: 'Reference',
        url: 'https://cp-algorithms.com/dynamic_programming/intro-to-dp.html',
        note: 'Top-down memoization vs bottom-up tabulation conversions',
      },
      {
        title: 'LeetCode Dynamic Programming Problem Set',
        kind: 'Reference',
        url: 'https://leetcode.com/tag/dynamic-programming/',
        note: '1D stairs/robber, 0/1 knapsack, LIS, LCS, and 2D edit distance ladder',
      },
    ],
    steps: [
      {
        subTopic: '1D Fibonacci-Pattern State & O(1) Rolling Vars',
        whatToStudy: [
          'Relating dp[i] = dp[i - 1] + dp[i - 2] to exact steps to reach stair i',
          'Collapsing array into two variables prev2 and prev1',
        ],
        problem: { title: 'Climbing Stairs', titleSlug: 'climbing-stairs', difficulty: 'Easy' },
      },
      {
        subTopic: '1D Take-or-Skip Non-Adjacent DP',
        whatToStudy: [
          'Defining dp[i] = max(dp[i-1], dp[i-2] + nums[i]) cleanly',
          'Handling single-house & two-house inputs cleanly',
        ],
        problem: { title: 'House Robber', titleSlug: 'house-robber', difficulty: 'Medium' },
      },
      {
        subTopic: 'Circular Constraint Splitting',
        whatToStudy: [
          'Breaking circular dependency into two linear runs: [0..n-2] and [1..n-1]',
          'Edge case when nums.length == 1',
        ],
        problem: { title: 'House Robber II', titleSlug: 'house-robber-ii', difficulty: 'Medium' },
      },
      {
        subTopic: 'Unbounded Knapsack Minimum Transition',
        whatToStudy: [
          'Initializing dp[1..amount] = amount + 1 (overflow-safe INF sentinel)',
          'Inner coin loop updating dp[a] = Math.min(dp[a], 1 + dp[a - coin])',
        ],
        problem: { title: 'Coin Change', titleSlug: 'coin-change', difficulty: 'Medium' },
      },
      {
        subTopic: 'Prefix-Word Segmentation DP',
        whatToStudy: [
          'Putting dictionary words in HashSet and capping substring checks at maxWordLen',
          'Checking dp[j] && dict.contains(s.substring(j, i)) cleanly',
        ],
        problem: { title: 'Word Break', titleSlug: 'word-break', difficulty: 'Medium' },
      },
      {
        subTopic: 'Longest Increasing Subsequence (O(n^2) vs Binary Search)',
        whatToStudy: [
          'dp[i] ending-at-i recurrence vs tails[] patience-sorting O(n log n)',
          'Using strictly greater checks cleanly',
        ],
        problem: { title: 'Longest Increasing Subsequence', titleSlug: 'longest-increasing-subsequence', difficulty: 'Medium' },
      },
      {
        subTopic: '0/1 Knapsack Subset Target Sum',
        whatToStudy: [
          'Iterating target sum BACKWARDS (from target down to num) in 1D boolean DP',
          'Returning false immediately when totalSum is odd',
        ],
        problem: { title: 'Partition Equal Subset Sum', titleSlug: 'partition-equal-subset-sum', difficulty: 'Medium' },
      },
      {
        subTopic: '2D Grid Path & Sequence Matching (LCS)',
        whatToStudy: [
          'Formulating dp[i][j] on prefixes s1[0..i-1], s2[0..j-1]',
          'Space-optimizing 2D DP table down to 1D row',
        ],
        problem: { title: 'Longest Common Subsequence', titleSlug: 'longest-common-subsequence', difficulty: 'Medium' },
      },
      {
        subTopic: '1D Minimum Cost Step Recurrence',
        whatToStudy: [
          'Computing min(dp[i-1] + cost[i-1], dp[i-2] + cost[i-2]) down to step n',
          'Distinguishing top step index n from array bounds 0..n-1',
        ],
        problem: { title: 'Min Cost Climbing Stairs', titleSlug: 'min-cost-climbing-stairs', difficulty: 'Easy' },
      },
      {
        subTopic: 'Kadane Running Subarray Sum vs Reset',
        whatToStudy: [
          'At each nums[i], choose max(nums[i], currSum + nums[i])',
          'Handling all-negative arrays without initializing best to 0',
        ],
        problem: { title: 'Maximum Subarray', titleSlug: 'maximum-subarray', difficulty: 'Medium' },
      },
      {
        subTopic: '2D Grid Path Summation & 1D Rolling Row',
        whatToStudy: [
          'Recurrence dp[r][c] = dp[r-1][c] + dp[r][c-1] with first row/col initialized to 1',
          'Compressing 2D table down to 1D int[n] array',
        ],
        problem: { title: 'Unique Paths', titleSlug: 'unique-paths', difficulty: 'Medium' },
      },
      {
        subTopic: '2D Edit Operations (Insert / Delete / Replace)',
        whatToStudy: [
          'Initializing row 0 and col 0 base deletion/insertion costs',
          'Transitioning cleanly on char match vs 1 + min(3 neighbors)',
        ],
        problem: { title: 'Edit Distance', titleSlug: 'edit-distance', difficulty: 'Medium' },
      },
    ],
  },
  'lesson-backtracking-heaps': {
    resources: [
      {
        title: 'Tech Interview Handbook: Recursion & Backtracking',
        kind: 'Guide',
        url: 'https://www.techinterviewhandbook.org/algorithms/recursion/',
        note: 'Decision tree choose -> explore -> un-choose templates and pruning',
      },
      {
        title: 'Oracle Java Docs: PriorityQueue (Heap)',
        kind: 'Reference',
        url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/PriorityQueue.html',
        note: 'Min-heap default ordering, max-heap comparators, and Integer.compare safety',
      },
      {
        title: 'VisuAlgo: Binary Heap (Priority Queue)',
        kind: 'Visualizer',
        url: 'https://visualgo.net/en/heap',
        note: 'Inspect O(log n) sift-up, sift-down, and O(n) heapify animations',
      },
    ],
    steps: [
      {
        subTopic: 'Power-Set Recursion & Defensive Snapshot Copy',
        whatToStudy: [
          'Appending new ArrayList<>(path) so later pops do not mutate saved subsets',
          'Start-index progression vs include/exclude branching',
        ],
        problem: { title: 'Subsets', titleSlug: 'subsets', difficulty: 'Medium' },
      },
      {
        subTopic: 'Unlimited Reuse with Early Target Pruning',
        whatToStudy: [
          'Passing i (not i + 1) to allow reuse while keeping start index ordered',
          'Sorting candidates and breaking immediately when candidates[i] > remaining',
        ],
        problem: { title: 'Combination Sum', titleSlug: 'combination-sum', difficulty: 'Medium' },
      },
      {
        subTopic: 'Depth-Bounded Permutation with Used Flags',
        whatToStudy: [
          'Using boolean[] used to pick unused indices in O(n * n!)',
          'Comparing swap-based vs used-array permutation state restoration',
        ],
        problem: { title: 'Permutations', titleSlug: 'permutations', difficulty: 'Medium' },
      },
      {
        subTopic: 'Grid Path Search with In-Place Visited Marking',
        whatToStudy: [
          'Checking index == word.length() base condition first cleanly',
          'Restoring grid[r][c] character during backtrack cleanup',
        ],
        problem: { title: 'Word Search', titleSlug: 'word-search', difficulty: 'Medium' },
      },
      {
        subTopic: 'Fixed Size-K Min-Heap Selection',
        whatToStudy: [
          'Maintaining size-k min-heap in O(n log k) time & O(k) space',
          'Why top of min-heap holds the k-th largest seen so far',
        ],
        problem: { title: 'Kth Largest Element in an Array', titleSlug: 'kth-largest-element-in-an-array', difficulty: 'Medium' },
      },
      {
        subTopic: 'Greedy + Max-Heap Task Cooldown Scheduling',
        whatToStudy: [
          'Combining max-heap of counts + cooldown queue [count, availableTime]',
          'Analytical O(n) formula cross-check for verification',
        ],
        problem: { title: 'Task Scheduler', titleSlug: 'task-scheduler', difficulty: 'Medium' },
      },
      {
        subTopic: 'Dual-Heap Balanced Streaming Median',
        whatToStudy: [
          'Keeping maxHeap (lower half) size >= minHeap (upper half) within 1 element',
          'Using PriorityQueue<>((a, b) -> Integer.compare(b, a)) to avoid overflow',
        ],
        problem: { title: 'Find Median from Data Stream', titleSlug: 'find-median-from-data-stream', difficulty: 'Hard' },
      },
      {
        subTopic: 'Max-Heap Simulation of Greedy Collisions',
        whatToStudy: [
          'Polling two heaviest elements, pushing positive difference y - x back into PriorityQueue',
          'Returning 0 safely when heap empties',
        ],
        problem: { title: 'Last Stone Weight', titleSlug: 'last-stone-weight', difficulty: 'Easy' },
      },
      {
        subTopic: 'Fixed Min-Heap Streaming Maintenance',
        whatToStudy: [
          'Keeping heap capped at k largest elements cleanly inside constructor and add()',
          'Why peeking min-heap top returns exact k-th largest in O(1)',
        ],
        problem: { title: 'Kth Largest Element in a Stream', titleSlug: 'kth-largest-element-in-a-stream', difficulty: 'Easy' },
      },
      {
        subTopic: 'Distance Comparator Min/Max-Heap Selection',
        whatToStudy: [
          'Comparing squared Euclidean distance x^2 + y^2 directly without Math.sqrt',
          'Using max-heap of size k cleanly for O(n log k) selection',
        ],
        problem: { title: 'K Closest Points to Origin', titleSlug: 'k-closest-points-to-origin', difficulty: 'Medium' },
      },
      {
        subTopic: 'Digit-to-Character Multi-Branch Backtracking',
        whatToStudy: [
          'Appending and deleting last character on StringBuilder at each digit depth',
          'Guarding empty input digits string immediately',
        ],
        problem: { title: 'Letter Combinations of a Phone Number', titleSlug: 'letter-combinations-of-a-phone-number', difficulty: 'Medium' },
      },
      {
        subTopic: 'N-Queens Conflict Tracking with Diagonal Sets',
        whatToStudy: [
          'Identifying diagonals cleanly via (row - col) and (row + col)',
          'Pruning invalid placements before recursing down rows',
        ],
        problem: { title: 'N-Queens', titleSlug: 'n-queens', difficulty: 'Hard' },
      },
    ],
  },
};
