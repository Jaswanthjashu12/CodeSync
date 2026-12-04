import type { CompanyPrepProfile, CompanyProblemItem, Difficulty } from '../types/index.js';

interface CompanyTemplate {
  id: string;
  name: string;
  tier: CompanyPrepProfile['tier'];
  focusSummary: string;
  frequentPatterns: CompanyPrepProfile['frequentPatterns'];
  problems: Array<{
    title: string;
    titleSlug: string;
    difficulty: Difficulty;
    topic: string;
    pattern: string;
  }>;
}

const COMPANY_CATALOG: CompanyTemplate[] = [
  {
    id: 'google',
    name: 'Google',
    tier: 'Product / FAANG',
    focusSummary: 'Strong emphasis on Graphs, Dynamic Programming, Binary Search on Answer, Trees, and clean complexity proofs.',
    frequentPatterns: [
      { pattern: 'Graphs & BFS/DFS Shortest Path', confidence: 'Community Estimate' },
      { pattern: 'Dynamic Programming & Memoization', confidence: 'Community Estimate' },
      { pattern: 'Binary Search on Answer Space', confidence: 'Community Estimate' },
    ],
    problems: [
      { title: 'Number of Islands', titleSlug: 'number-of-islands', difficulty: 'Medium', topic: 'Graph', pattern: 'Grid DFS/BFS' },
      { title: 'Course Schedule II', titleSlug: 'course-schedule-ii', difficulty: 'Medium', topic: 'Graph', pattern: 'Topological Sort' },
      { title: 'Koko Eating Bananas', titleSlug: 'koko-eating-bananas', difficulty: 'Medium', topic: 'Binary Search', pattern: 'Binary Search on Answer' },
      { title: 'Word Ladder', titleSlug: 'word-ladder', difficulty: 'Hard', topic: 'Breadth-First Search', pattern: 'Implicit State BFS' },
      { title: 'Merge Intervals', titleSlug: 'merge-intervals', difficulty: 'Medium', topic: 'Array', pattern: 'Interval Sorting' },
    ],
  },
  {
    id: 'amazon',
    name: 'Amazon',
    tier: 'Product / FAANG',
    focusSummary: 'Heavy focus on Trees, BFS/DFS, Heaps, Sliding Window, LRU Cache, and Leadership Principle behavioral alignment.',
    frequentPatterns: [
      { pattern: 'Trees, BFS & Level Order', confidence: 'Community Estimate' },
      { pattern: 'Heaps & Top-K / Merge K', confidence: 'Community Estimate' },
      { pattern: 'HashMap + Doubly Linked List (LRU)', confidence: 'Community Estimate' },
    ],
    problems: [
      { title: 'LRU Cache', titleSlug: 'lru-cache', difficulty: 'Medium', topic: 'Linked List', pattern: 'HashMap + DLL' },
      { title: 'Rotting Oranges', titleSlug: 'rotting-oranges', difficulty: 'Medium', topic: 'Breadth-First Search', pattern: 'Multi-Source BFS' },
      { title: 'Top K Frequent Elements', titleSlug: 'top-k-frequent-elements', difficulty: 'Medium', topic: 'Heap (Priority Queue)', pattern: 'Top-K Heap' },
      { title: 'Two Sum', titleSlug: 'two-sum', difficulty: 'Easy', topic: 'Hash Table', pattern: 'Complement Lookup' },
      { title: 'Word Break', titleSlug: 'word-break', difficulty: 'Medium', topic: 'Dynamic Programming', pattern: '1D String DP' },
    ],
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    tier: 'Product / FAANG',
    focusSummary: 'Balances Linked Lists, Binary Trees, Strings, Arrays, and clean bug-free edge-case handling.',
    frequentPatterns: [
      { pattern: 'Linked List Pointer Manipulation', confidence: 'Community Estimate' },
      { pattern: 'Binary Tree Traversals & LCA', confidence: 'Community Estimate' },
      { pattern: 'String Parsing & Two Pointers', confidence: 'Community Estimate' },
    ],
    problems: [
      { title: 'Add Two Numbers', titleSlug: 'add-two-numbers', difficulty: 'Medium', topic: 'Linked List', pattern: 'Dummy Node & Carry' },
      { title: 'Lowest Common Ancestor of a Binary Tree', titleSlug: 'lowest-common-ancestor-of-a-binary-tree', difficulty: 'Medium', topic: 'Binary Tree', pattern: 'Post-Order DFS' },
      { title: 'Reverse Linked List', titleSlug: 'reverse-linked-list', difficulty: 'Easy', topic: 'Linked List', pattern: 'In-Place Reversal' },
      { title: 'Spiral Matrix', titleSlug: 'spiral-matrix', difficulty: 'Medium', topic: 'Array', pattern: 'Matrix Boundary Simulation' },
    ],
  },
  {
    id: 'adobe',
    name: 'Adobe',
    tier: 'Enterprise / Product',
    focusSummary: 'Focuses on Arrays, Bit Manipulation, DP, Linked Lists, and classic OS/OOP fundamentals.',
    frequentPatterns: [
      { pattern: 'Arrays & Prefix/Kadane Scans', confidence: 'Community Estimate' },
      { pattern: 'Dynamic Programming', confidence: 'Community Estimate' },
    ],
    problems: [
      { title: 'Maximum Subarray', titleSlug: 'maximum-subarray', difficulty: 'Medium', topic: 'Array', pattern: 'Kadane Algorithm' },
      { title: 'Sort Colors', titleSlug: 'sort-colors', difficulty: 'Medium', topic: 'Two Pointers', pattern: 'Dutch National Flag' },
      { title: 'Climbing Stairs', titleSlug: 'climbing-stairs', difficulty: 'Easy', topic: 'Dynamic Programming', pattern: '1D Fibonacci DP' },
      { title: 'Reverse Words in a String', titleSlug: 'reverse-words-in-a-string', difficulty: 'Medium', topic: 'String', pattern: 'Two Pointers' },
    ],
  },
  {
    id: 'flipkart',
    name: 'Flipkart',
    tier: 'Enterprise / Product',
    focusSummary: 'Emphasizes Graphs, Sliding Window, Greedy, Binary Search, and machine-coding design clarity.',
    frequentPatterns: [
      { pattern: 'Sliding Window & Monotonic Stack', confidence: 'Community Estimate' },
      { pattern: 'Graph BFS/DFS & Greedy', confidence: 'Community Estimate' },
    ],
    problems: [
      { title: 'Daily Temperatures', titleSlug: 'daily-temperatures', difficulty: 'Medium', topic: 'Stack', pattern: 'Monotonic Stack' },
      { title: 'Jump Game', titleSlug: 'jump-game', difficulty: 'Medium', topic: 'Greedy', pattern: 'Reachability Bound' },
      { title: 'Search in Rotated Sorted Array', titleSlug: 'search-in-rotated-sorted-array', difficulty: 'Medium', topic: 'Binary Search', pattern: 'Partition Binary Search' },
      { title: 'Coin Change', titleSlug: 'coin-change', difficulty: 'Medium', topic: 'Dynamic Programming', pattern: 'Unbounded Knapsack' },
    ],
  },
  {
    id: 'tcs',
    name: 'TCS',
    tier: 'Service & Mass Hiring',
    focusSummary: 'Tests foundational Arrays, Strings, Math/Number Theory, Hashing, and clean input/output handling.',
    frequentPatterns: [
      { pattern: 'Array & String Manipulation', confidence: 'Community Estimate' },
      { pattern: 'Frequency Counting & Basic Math', confidence: 'Community Estimate' },
    ],
    problems: [
      { title: 'Valid Palindrome', titleSlug: 'valid-palindrome', difficulty: 'Easy', topic: 'String', pattern: 'Two Pointers' },
      { title: 'Valid Anagram', titleSlug: 'valid-anagram', difficulty: 'Easy', topic: 'Hash Table', pattern: 'Frequency Array' },
      { title: 'Move Zeroes', titleSlug: 'move-zeroes', difficulty: 'Easy', topic: 'Two Pointers', pattern: 'In-Place Compaction' },
      { title: 'Rotate Array', titleSlug: 'rotate-array', difficulty: 'Medium', topic: 'Array', pattern: 'Triple Reversal' },
    ],
  },
  {
    id: 'infosys',
    name: 'Infosys',
    tier: 'Service & Mass Hiring',
    focusSummary: 'Focuses on Greedy, Hashing, Sorting, basic DP, and string transformations.',
    frequentPatterns: [
      { pattern: 'Greedy & Sorting', confidence: 'Community Estimate' },
      { pattern: 'HashMap & String Scans', confidence: 'Community Estimate' },
    ],
    problems: [
      { title: 'Best Time to Buy and Sell Stock', titleSlug: 'best-time-to-buy-and-sell-stock', difficulty: 'Easy', topic: 'Array', pattern: 'Running Minimum' },
      { title: 'Contains Duplicate', titleSlug: 'contains-duplicate', difficulty: 'Easy', topic: 'Hash Table', pattern: 'HashSet Lookup' },
      { title: 'House Robber', titleSlug: 'house-robber', difficulty: 'Medium', topic: 'Dynamic Programming', pattern: '1D DP' },
      { title: 'Longest Common Prefix', titleSlug: 'longest-common-prefix', difficulty: 'Easy', topic: 'String', pattern: 'Horizontal Scan' },
    ],
  },
  {
    id: 'accenture',
    name: 'Accenture',
    tier: 'Service & Mass Hiring',
    focusSummary: 'Covers Array arithmetic, String parsing, Stack parentheses, and Binary Search basics.',
    frequentPatterns: [
      { pattern: 'String Parsing & Stack Validation', confidence: 'Community Estimate' },
      { pattern: 'Array & Math Logic', confidence: 'Community Estimate' },
    ],
    problems: [
      { title: 'Valid Parentheses', titleSlug: 'valid-parentheses', difficulty: 'Easy', topic: 'Stack', pattern: 'Bracket Matching' },
      { title: 'Binary Search', titleSlug: 'binary-search', difficulty: 'Easy', topic: 'Binary Search', pattern: 'Classic Binary Search' },
      { title: 'Missing Number', titleSlug: 'missing-number', difficulty: 'Easy', topic: 'Array', pattern: 'XOR / Sum Formula' },
      { title: 'Single Number', titleSlug: 'single-number', difficulty: 'Easy', topic: 'Bit Manipulation', pattern: 'XOR Cancelation' },
    ],
  },
  {
    id: 'cognizant',
    name: 'Cognizant',
    tier: 'Service & Mass Hiring',
    focusSummary: 'Evaluates core coding fluency in Strings, Arrays, Linked Lists, and SQL/Hashing basics.',
    frequentPatterns: [
      { pattern: 'Arrays & Hashing Fundamentals', confidence: 'Community Estimate' },
      { pattern: 'Linked List & Basic Recursion', confidence: 'Community Estimate' },
    ],
    problems: [
      { title: 'Two Sum', titleSlug: 'two-sum', difficulty: 'Easy', topic: 'Array', pattern: 'HashMap Lookup' },
      { title: 'Merge Two Sorted Lists', titleSlug: 'merge-two-sorted-lists', difficulty: 'Easy', topic: 'Linked List', pattern: 'Dummy Pointer Merge' },
      { title: 'Maximum Depth of Binary Tree', titleSlug: 'maximum-depth-of-binary-tree', difficulty: 'Easy', topic: 'Binary Tree', pattern: 'Recursive DFS' },
      { title: 'Subarray Sum Equals K', titleSlug: 'subarray-sum-equals-k', difficulty: 'Medium', topic: 'Hash Table', pattern: 'Prefix Sum + HashMap' },
    ],
  },
];

export function buildCompanyPrepProfiles(params: {
  solvedSlugs: string[];
  customCompanies?: CompanyTemplate[];
}): CompanyPrepProfile[] {
  const solvedSet = new Set(params.solvedSlugs.map((s) => s.toLowerCase()));
  const allTemplates = [...COMPANY_CATALOG, ...(params.customCompanies ?? [])];

  return allTemplates.map((company) => {
    const problems: CompanyProblemItem[] = company.problems.map((p) => ({
      ...p,
      url: `https://leetcode.com/problems/${p.titleSlug}/`,
      solvedByUser: solvedSet.has(p.titleSlug.toLowerCase()),
    }));

    const solvedCount = problems.filter((p) => p.solvedByUser).length;
    const totalCount = problems.length;
    const progressPercent = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;

    return {
      id: company.id,
      name: company.name,
      tier: company.tier,
      focusSummary: company.focusSummary,
      frequentPatterns: company.frequentPatterns,
      problems,
      solvedCount,
      totalCount,
      progressPercent,
      sourceNote:
        'Curated representative practice set based on public interview patterns (community estimate, not an official company question bank).',
    };
  });
}

export function getCompanyProblemsForInterview(companyName: string) {
  const match = COMPANY_CATALOG.find(
    (c) => c.name.toLowerCase() === companyName.trim().toLowerCase() || c.id === companyName.trim().toLowerCase()
  );
  return match?.problems ?? COMPANY_CATALOG.flatMap((c) => c.problems);
}
