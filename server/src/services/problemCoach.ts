import type {
  LeetCodeProblemDetails,
  ProblemApproachItem,
  ProblemGuideResponse,
} from '../types/index.js';
import { TtlCache } from './cache.js';
import { callGeminiJson, hashPromptKey } from './geminiClient.js';

const guideCache = new TtlCache<ProblemGuideResponse>(30 * 60 * 1000, 150);

export function htmlToPlainText(html: string | null | undefined): string {
  if (!html) return '';
  return html
    .replace(/<sup>(.*?)<\/sup>/gi, '^$1')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|tr|h[1-6])>/gi, '\n')
    .replace(/<li>/gi, '- ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\r/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function extractProblemParts(plainText: string): {
  summary: string;
  examples: string[];
  constraints: string[];
} {
  if (!plainText) {
    return {
      summary: 'Problem statement text is unavailable (this problem may be LeetCode Premium-only).',
      examples: [],
      constraints: [],
    };
  }

  const exampleIdx = plainText.search(/\bExample\s*1\s*:/i);
  const rawSummary = (exampleIdx > 0 ? plainText.slice(0, exampleIdx) : plainText.slice(0, 750)).trim();
  const summary =
    rawSummary.length > 650 ? `${rawSummary.slice(0, 647).trimEnd()}...` : rawSummary;

  const constraintsIdx = plainText.search(/\bConstraints\s*:/i);
  const examplesBlock =
    exampleIdx >= 0
      ? plainText.slice(exampleIdx, constraintsIdx > exampleIdx ? constraintsIdx : exampleIdx + 900)
      : '';
  const examples = examplesBlock
    ? examplesBlock
        .split(/(?=Example\s*\d+\s*:)/i)
        .map((chunk) => chunk.replace(/\s*\n\s*/g, ' | ').trim())
        .filter((chunk) => /^Example\s*\d+/i.test(chunk))
        .slice(0, 2)
    : [];

  const constraintsMatch = plainText.match(/Constraints:\s*([\s\S]*?)(?:\n\s*Follow-up:|\n\s*Note:|$)/i);
  const constraints = constraintsMatch
    ? constraintsMatch[1]
        .split('\n')
        .map((line) => line.replace(/^[-•\s]+/, '').trim())
        .filter(Boolean)
        .slice(0, 8)
    : [];

  return { summary, examples, constraints };
}

interface PatternTemplate {
  intuition: string;
  approach: ProblemApproachItem;
  edgeCases: string[];
}

const PATTERN_GUIDES: Record<string, PatternTemplate> = {
  'hash table': {
    intuition:
      'Replace repeated O(n) linear scans with an O(1) average-time Hash Map or Hash Set lookup as you iterate once.',
    approach: {
      name: 'Hash Map / Set Single-Pass Approach',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      steps: [
        'Initialize a hash map (key -> index/count) or set to remember seen elements.',
        'Iterate through the input and compute the complement or key required for the current element.',
        'Check if the target key already exists in the map before inserting the current element.',
        'Return or accumulate the result when a match is found.',
      ],
    },
    edgeCases: ['Duplicate values overwriting earlier map entries', 'Zero or negative numbers as keys'],
  },
  'two pointers': {
    intuition:
      'Use two indices moving monotonically (inward from both ends, or fast/slow in the same direction) to eliminate nested loops.',
    approach: {
      name: 'Two Pointers Scan',
      timeComplexity: 'O(n) (or O(n log n) if sorting first)',
      spaceComplexity: 'O(1)',
      steps: [
        'Sort the array first if order does not matter and monotonic comparisons help.',
        'Place left = 0 and right = n - 1 (or slow = 0, fast = 0 for same-direction partitioning).',
        'Evaluate the condition at (left, right) and advance whichever pointer cannot improve the current state.',
        'Stop when pointers meet or cross.',
      ],
    },
    edgeCases: ['Array of length 0 or 1', 'Skipping duplicate elements when collecting unique tuples'],
  },
  'sliding window': {
    intuition:
      'Maintain a contiguous window [left, right] whose validity is tracked incrementally; expand right and shrink left only when the invariant breaks.',
    approach: {
      name: 'Variable / Fixed Sliding Window',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(k) where k is distinct elements',
      steps: [
        'Track window state (sum, frequency map, or distinct count) with left = 0.',
        'Advance right from 0 to n - 1, adding nums[right] / s[right] into the window state.',
        'While the window violates the problem constraint (or meets it for minimum window), update the answer and shrink from left.',
        'Record the optimal window length or count.',
      ],
    },
    edgeCases: ['Window becomes empty (left > right)', 'All elements satisfy or none satisfy the condition'],
  },
  'binary search': {
    intuition:
      'Exploit sorted order or a monotonic true/false predicate over the search space to halve candidates each step.',
    approach: {
      name: 'Binary Search (Index or Answer Space)',
      timeComplexity: 'O(log n) or O(n log M)',
      spaceComplexity: 'O(1)',
      steps: [
        'Define inclusive search bounds [lo, hi] covering all valid indices or answer values.',
        'Compute mid = lo + Math.floor((hi - lo) / 2) to prevent integer overflow.',
        'Check the monotonic condition at mid and discard the half that cannot contain the answer.',
        'Verify whether lo or hi holds the final boundary after the loop terminates.',
      ],
    },
    edgeCases: ['Single-element input', 'Target smaller than min or larger than max', 'Infinite loop on lo = mid without +1'],
  },
  'linked list': {
    intuition:
      'Use a dummy head node and explicit prev/curr/next pointers (or slow/fast pointers) so head insertions and deletions need no special cases.',
    approach: {
      name: 'Dummy Node & Pointer Manipulation',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      steps: [
        'Create a sentinel dummy node pointing to head to simplify edge cases at index 0.',
        'Save next references before rewiring curr.next so remaining nodes are not lost.',
        'For carry/merge/cycle problems, advance pointers cleanly while nodes remain (and handle trailing carry if applicable).',
        'Return dummy.next.',
      ],
    },
    edgeCases: ['Empty list (head === null)', 'Single node list', 'Different list lengths or final carry node'],
  },
  stack: {
    intuition:
      'Use LIFO ordering (or a monotonic stack) to match the most recent unresolved element or find the next greater/smaller boundary in O(n).',
    approach: {
      name: 'Stack / Monotonic Stack',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      steps: [
        'Initialize an empty stack storing values or indices.',
        'For each incoming element, pop while the top violates the monotonic or matching invariant and resolve popped items.',
        'Push the current element/index onto the stack.',
        'Check if any leftover items remain in the stack after traversal.',
      ],
    },
    edgeCases: ['Popping from an empty stack', 'Unmatched items left at the end'],
  },
  queue: {
    intuition:
      'Use FIFO ordering for level-by-level traversal, sliding-window maximums (deque), or chronological task scheduling.',
    approach: {
      name: 'FIFO Queue / Deque Processing',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      steps: [
        'Seed the queue with initial starting elements or root nodes.',
        'Process elements in FIFO order (tracking level size when grouping by distance/level).',
        'Enqueue valid unvisited neighbors or next states.',
      ],
    },
    edgeCases: ['Empty initial queue', 'Marking visited before enqueueing to avoid duplicates'],
  },
  'binary tree': {
    intuition:
      'Decompose the tree recursively into left and right subtrees (DFS), or traverse level-by-level with a queue (BFS).',
    approach: {
      name: 'Tree DFS / BFS Traversal',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(h) DFS / O(w) BFS',
      steps: [
        'Handle the base case: if node is null, return the neutral identity value.',
        'Choose pre-order (root first), in-order (BST sorted), or post-order (combine children results).',
        'Combine left and right subtree return values cleanly and return up the call stack.',
      ],
    },
    edgeCases: ['Null root', 'Skewed tree of height n (recursion depth)', 'Negative node values in path sums'],
  },
  tree: {
    intuition:
      'Decompose the problem into subtree subproblems via DFS recursion or level-order BFS.',
    approach: {
      name: 'Recursive DFS / Level-Order BFS',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(h)',
      steps: [
        'Define what information each recursive call returns from a subtree.',
        'Handle null nodes cleanly as the base case.',
        'Combine left and right child results at the current node.',
      ],
    },
    edgeCases: ['Empty tree', 'Leaf node vs internal node handling'],
  },
  graph: {
    intuition:
      'Model entities as vertices and relationships as adjacency lists, then traverse with BFS (shortest unweighted path), DFS (components/cycles), or Topological Sort.',
    approach: {
      name: 'Adjacency List + BFS / DFS / Topo Sort',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V + E)',
      steps: [
        'Build an adjacency list (and in-degree array if directed dependency / topological order).',
        'Maintain a visited set or state array (unvisited / visiting / visited) to prevent infinite loops.',
        'Traverse from all unvisited nodes or multi-source BFS seeds.',
      ],
    },
    edgeCases: ['Disconnected components', 'Self-loops or cycles', 'Directed vs undirected edges'],
  },
  'depth-first search': {
    intuition:
      'Explore each branch fully before backtracking, tracking visited states to avoid revisiting nodes or grid cells.',
    approach: {
      name: 'DFS Recursion / Explicit Stack',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V)',
      steps: [
        'Mark the current node/cell visited immediately on entry.',
        'Explore each valid neighbor recursively.',
        'Aggregate or return the path/component result.',
      ],
    },
    edgeCases: ['Grid out-of-bounds checks', 'Stack overflow on deep paths'],
  },
  'breadth-first search': {
    intuition:
      'Explore nodes wave by wave from the starting state(s) to guarantee minimum steps / shortest unweighted distance.',
    approach: {
      name: 'Level-by-Level BFS',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V)',
      steps: [
        'Push initial state(s) into a queue and mark them visited immediately.',
        'Loop over queue.length per wave so distance increments once per level.',
        'Return steps immediately upon reaching the target state.',
      ],
    },
    edgeCases: ['Target unreachable (return -1)', 'Marking visited on enqueue, not dequeue'],
  },
  'dynamic programming': {
    intuition:
      'Identify overlapping subproblems and define dp[i] (or dp[i][j]) so each state depends only on smaller solved states.',
    approach: {
      name: 'State Transition DP (Memoization / Bottom-Up)',
      timeComplexity: 'O(states * transitions)',
      spaceComplexity: 'O(states) (often reducible)',
      steps: [
        'Define the exact meaning of dp[state] in one sentence.',
        'Write base cases for empty/zero-size inputs.',
        'Derive the recurrence transition from previous states and iterate in topological dependency order.',
        'Optimize space to 1D/rolling variables if only the previous row/step is needed.',
      ],
    },
    edgeCases: ['Base case initialization (0 vs Infinity vs -Infinity)', 'Integer overflow / modulo arithmetic'],
  },
  backtracking: {
    intuition:
      'Build candidates incrementally via a decision tree, pruning invalid branches early and undoing each choice after recursion.',
    approach: {
      name: 'Choose-Explore-Unchoose Backtracking',
      timeComplexity: 'Exponential (pruned by constraints)',
      spaceComplexity: 'O(depth) recursion + path',
      steps: [
        'When the current path satisfies the completion condition, push a copy to results.',
        'Iterate over valid choices from startIndex (sort first if pruning duplicates).',
        'Append choice, recurse, and pop/undo choice on return.',
      ],
    },
    edgeCases: ['Cloning the path array before pushing to results', 'Skipping duplicate choices at the same level'],
  },
  'heap (priority queue)': {
    intuition:
      'Maintain a min-heap or max-heap of size k (or over active candidates) to fetch the next extreme value in O(log k) / O(log n).',
    approach: {
      name: 'Priority Queue (Top-K / K-Way Merge)',
      timeComplexity: 'O(n log k) or O(n log n)',
      spaceComplexity: 'O(k) or O(n)',
      steps: [
        'Choose min-heap vs max-heap (use a size-k min-heap to keep the k largest items).',
        'Push items into the heap and pop when size exceeds k (or merge smallest heads).',
        'Read the top or drain the heap for the final result.',
      ],
    },
    edgeCases: ['k larger than input length', 'Tie-breaking comparator ordering'],
  },
  greedy: {
    intuition:
      'Make the locally optimal choice at each step (often after sorting by end/cost/ratio) that preserves feasibility for future steps.',
    approach: {
      name: 'Greedy Scan (with Sorting / Running Bound)',
      timeComplexity: 'O(n log n) or O(n)',
      spaceComplexity: 'O(1)',
      steps: [
        'Sort or order decisions by the critical greedy key (e.g., earliest finish time).',
        'Maintain the running state/bound as you scan once.',
        'Verify with a counterexample check that local choice never blocks a better global outcome.',
      ],
    },
    edgeCases: ['Equal tie values during sort', 'Negative contributions'],
  },
};

function buildPatternGuide(details: LeetCodeProblemDetails): ProblemGuideResponse {
  const plain = htmlToPlainText(details.contentHtml);
  const { summary, constraints } = extractProblemParts(plain);
  const tagNames = details.topicTags.map((t) => t.name);
  const cleanHints = details.hints.map((h) => htmlToPlainText(h)).filter(Boolean);

  const matchedTemplates: PatternTemplate[] = [];
  for (const tag of tagNames) {
    const tpl = PATTERN_GUIDES[tag.toLowerCase()];
    if (tpl && !matchedTemplates.includes(tpl)) {
      matchedTemplates.push(tpl);
    }
  }

  const approaches: ProblemApproachItem[] = [
    {
      name: '1. Clarify & Brute Force Baseline',
      timeComplexity: 'Verify correctness first',
      spaceComplexity: 'O(1) – O(n)',
      steps: [
        'Trace 1–2 small examples by hand to confirm exact input/output rules and boundary conditions.',
        'Check constraints to determine maximum acceptable time complexity (e.g., n <= 10^5 needs O(n) or O(n log n); n <= 20 allows backtracking/bitmask).',
        'Sketch the straightforward brute-force check first so you have a correctness reference.',
      ],
    },
  ];

  for (const tpl of matchedTemplates.slice(0, 2)) {
    approaches.push(tpl.approach);
  }

  if (matchedTemplates.length === 0) {
    approaches.push({
      name: '2. Structured Single-Pass / Invariant Approach',
      timeComplexity: 'O(n) – O(n log n) target',
      spaceComplexity: 'O(1) – O(n)',
      steps: [
        'Identify repeated work in the brute-force approach (duplicate scans, recomputed subproblems, or unordered data).',
        'Choose the matching data structure (Hash Map, Stack, Queue, or sorted Two Pointers) to maintain your invariant in one pass.',
        'Dry-run edge cases before submitting.',
      ],
    });
  }

  const intuition =
    matchedTemplates.length > 0
      ? matchedTemplates
          .slice(0, 2)
          .map((t) => t.intuition)
          .join(' ')
      : `Examine the constraints (${constraints[0] || 'input size'}) and look for repeated work in the brute-force solution that can be eliminated with ${
          tagNames.length > 0 ? tagNames.join(', ') : 'a single-pass invariant'
        }.`;

  const edgeCases = Array.from(
    new Set([
      ...matchedTemplates.flatMap((t) => t.edgeCases),
      'Minimum input size allowed by constraints',
      'Maximum bounds / potential 32-bit integer overflow',
    ])
  ).slice(0, 5);

  return {
    title: details.title,
    titleSlug: details.titleSlug,
    questionFrontendId: details.questionFrontendId,
    difficulty: details.difficulty,
    topicTags: tagNames,
    source: 'pattern_analyzer',
    problemSummary: summary,
    constraints,
    intuition,
    approaches,
    edgeCases,
    hints: cleanHints,
    generatedAt: new Date().toISOString(),
  };
}

export async function generateProblemGuide(
  details: LeetCodeProblemDetails
): Promise<ProblemGuideResponse> {
  const slugKey = details.titleSlug.trim().toLowerCase();
  const cacheKey = hashPromptKey(
    `guide:${slugKey}`,
    `${details.contentHtml?.length ?? 0}:${details.topicTags.map((t) => t.name).join(',')}`
  );
  const cached = guideCache.get(cacheKey);
  if (cached) return cached;

  const baseline = buildPatternGuide(details);

  if (!details.contentHtml) {
    guideCache.set(cacheKey, baseline);
    return baseline;
  }

  const plain = htmlToPlainText(details.contentHtml);
  const { summary, examples, constraints } = extractProblemParts(plain);
  const compactContext = [
    summary,
    examples.length > 0 ? `Examples:\n${examples.join('\n')}` : '',
    constraints.length > 0 ? `Constraints:\n${constraints.join('; ')}` : '',
  ]
    .filter(Boolean)
    .join('\n\n')
    .slice(0, 2400);

  const prompt = `You are a senior DSA mentor. Explain this specific LeetCode problem accurately WITHOUT giving full copy-paste code.
Problem: ${details.questionFrontendId}. ${details.title} (${details.difficulty})
Tags: ${baseline.topicTags.join(', ') || 'None'}
Official Hints: ${baseline.hints.slice(0, 2).join(' | ') || 'None'}
${compactContext}

Rules:
- Ground intuition, steps, complexity, and edge cases in the specific problem statement, examples, and constraints above.
- Avoid generic boilerplate. Keep approaches ordered from baseline to optimal.
- Return strict JSON:
{
  "problemSummary": "2-3 crisp sentences explaining what this problem asks and its input/output format",
  "intuition": "2 concise sentences on the exact invariant/insight solving this problem",
  "approaches": [
    {
      "name": "Approach name",
      "timeComplexity": "O(...)",
      "spaceComplexity": "O(...)",
      "steps": ["specific step 1", "specific step 2", "specific step 3"]
    }
  ],
  "edgeCases": ["specific edge case 1", "specific edge case 2", "specific edge case 3"]
}`;

  const parsed = await callGeminiJson<{
    problemSummary?: string;
    intuition?: string;
    approaches?: ProblemApproachItem[];
    edgeCases?: string[];
  }>({
    prompt,
    temperature: 0.25,
    maxOutputTokens: 900,
    cacheKey: `gemini-${cacheKey}`,
    ttlMs: 30 * 60 * 1000,
  });

  const validApproaches = Array.isArray(parsed?.approaches)
    ? parsed.approaches.filter(
        (a) =>
          a &&
          typeof a.name === 'string' &&
          a.name.trim().length > 2 &&
          typeof a.timeComplexity === 'string' &&
          typeof a.spaceComplexity === 'string' &&
          Array.isArray(a.steps) &&
          a.steps.length > 0
      )
    : [];

  if (
    !parsed ||
    typeof parsed.problemSummary !== 'string' ||
    parsed.problemSummary.trim().length < 20 ||
    validApproaches.length === 0
  ) {
    guideCache.set(cacheKey, baseline);
    return baseline;
  }

  const enriched: ProblemGuideResponse = {
    ...baseline,
    source: 'gemini',
    problemSummary: parsed.problemSummary.trim(),
    intuition:
      typeof parsed.intuition === 'string' && parsed.intuition.trim().length >= 15
        ? parsed.intuition.trim()
        : baseline.intuition,
    approaches: validApproaches.slice(0, 3),
    edgeCases:
      Array.isArray(parsed.edgeCases) && parsed.edgeCases.length > 0
        ? parsed.edgeCases.filter((e) => typeof e === 'string' && e.trim()).slice(0, 5)
        : baseline.edgeCases,
    generatedAt: new Date().toISOString(),
  };

  guideCache.set(cacheKey, enriched);
  return enriched;
}
