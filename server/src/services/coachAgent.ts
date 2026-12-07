import type {
  CoachChatHistoryTurn,
  CoachChatResponse,
  CoachSourceLink,
  Difficulty,
  LeetCodeProblemDetails,
  RecommendationsResponse,
} from '../types/index.js';
import { TtlCache } from './cache.js';
import { DAY_EXTRA_PROBLEMS } from './dayPracticeSets.js';
import { FIXED_120_DAYS } from './fixed120Curriculum.js';
import { callGeminiText, hashPromptKey } from './geminiClient.js';
import { fetchProblemDetails } from './leetcodeClient.js';
import { PDF_ANTIGRAVITY_SCOPES } from './pdfAntigravityScopes.js';
import { extractProblemParts, htmlToPlainText } from './problemCoach.js';

export interface CoachAgentAdvisorSnapshot {
  leetcode: {
    username: string;
    totalSolved: number;
    easySolved: number;
    mediumSolved: number;
    hardSolved: number;
    streak: number | null;
    topics: Array<{ tagName: string; tagSlug: string; problemsSolved: number }>;
  } | null;
  github: {
    connected: boolean;
    login?: string;
    repoCount?: number;
    syncedSolutionsCount?: number;
    syncedSlugs?: string[];
  };
  attempts?: Array<{
    title: string;
    titleSlug: string;
    difficulty: Difficulty;
    topicTags: string[];
    failedAttempts: number;
    maxHintLevelUsed: number;
    solved: boolean;
  }>;
  completedLessonsCount?: number;
  activeProblemTitle?: string;
  dsaReport?: {
    overallMasteryScore: number;
    independenceScore: number;
  } | null;
}

export interface WebSearchResultItem {
  title: string;
  url: string;
  snippet: string;
  kind: 'web' | 'stackoverflow';
}

interface CurriculumDayHit {
  day: number;
  title: string;
  scope: string;
  primaryProblem: {
    title: string;
    titleSlug: string;
    difficulty: Difficulty;
    url: string;
  };
  score: number;
}

interface ProblemIndexEntry {
  day: number;
  dayTitle: string;
  title: string;
  titleSlug: string;
  difficulty: Difficulty;
  url: string;
  isPrimary: boolean;
}

interface ConceptKnowledgeEntry {
  keywords: string[];
  title: string;
  summary: string;
  complexity: string;
  javaTip: string;
  pitfalls: string;
}

const webSearchCache = new TtlCache<WebSearchResultItem[]>(15 * 60 * 1000, 120);

const CONCEPT_KB: ConceptKnowledgeEntry[] = [
  {
    keywords: ['two pointer', 'two-pointer', '2 pointer'],
    title: 'Two Pointers Pattern',
    summary:
      'Maintains two monotonic indices (opposite ends or slow/fast) to eliminate nested loops over sorted arrays, palindromes, or partitioning problems.',
    complexity: 'O(n) time, O(1) extra space',
    javaTip: 'Use `int left = 0, right = nums.length - 1;` and avoid sorting if original indices must be preserved.',
    pitfalls: 'Skipping duplicate elements inconsistently in 3Sum or crossing `left <= right` bounds.',
  },
  {
    keywords: ['sliding window', 'subarray', 'substring', 'window'],
    title: 'Sliding Window Pattern',
    summary:
      'Tracks a contiguous range `[left..right]` dynamically (fixed size `k` or variable valid window), shrinking from `left` only when constraints break.',
    complexity: 'O(n) amortized time, O(k) or O(1) space',
    javaTip: 'Prefer `int[] freq = new int[128]` over `HashMap<Character, Integer>` for ASCII strings.',
    pitfalls: 'Variable windows fail on arrays with negative numbers for target-sum problems (use Prefix Sum + HashMap instead).',
  },
  {
    keywords: ['kadane', 'maximum subarray'],
    title: "Kadane's Algorithm",
    summary:
      'Maintains the maximum subarray sum ending at index `i`: `cur = Math.max(nums[i], cur + nums[i])` and updates global best `best = Math.max(best, cur)`.',
    complexity: 'O(n) time, O(1) space',
    javaTip: 'Initialize both `cur = nums[0]` and `best = nums[0]` (NOT `0`) so all-negative arrays return the least negative element.',
    pitfalls: 'Initializing best sum to `0` breaks inputs like `[-5, -2, -9]`.',
  },
  {
    keywords: ['prefix sum', 'range sum', 'subarray sum'],
    title: 'Prefix Sum + HashMap Pattern',
    summary:
      'Stores running sum frequencies (`prefixCount.put(0, 1)`) so `subarray(l..r) == k` reduces to checking `prefixSum - k` in O(1).',
    complexity: 'O(n) time, O(n) space',
    javaTip: 'Always seed `map.put(0, 1)` before scanning so subarrays starting at index `0` count properly.',
    pitfalls: 'Using `int` sum when large values can overflow `2^31 - 1` (use `long`), or forgetting negative modulo normalization `((rem % k) + k) % k`.',
  },
  {
    keywords: ['binary search', 'lower bound', 'upper bound', 'rotated'],
    title: 'Binary Search & Monotonic Answer Space',
    summary:
      'Halves a monotonic predicate search space (`lo <= hi` or boundary `lo < hi`) for sorted arrays, rotated arrays, or min/max feasibility bounds.',
    complexity: 'O(log n) or O(n log R) time, O(1) space',
    javaTip: 'Compute `int mid = lo + (hi - lo) / 2;` to avoid integer overflow on huge bounds.',
    pitfalls: 'Infinite loop with `lo = mid` under floor division, or unsorted inputs without monotonicity.',
  },
  {
    keywords: ['monotonic stack', 'next greater', 'histogram', 'daily temperatures'],
    title: 'Monotonic Stack Pattern',
    summary:
      'Maintains elements in strictly increasing/decreasing order inside `ArrayDeque<Integer>` (storing indices) to resolve Next Greater/Smaller in linear time.',
    complexity: 'O(n) amortized time (each index pushed & popped once), O(n) space',
    javaTip: 'Use `Deque<Integer> st = new ArrayDeque<>();` instead of legacy synchronized `java.util.Stack`.',
    pitfalls: 'Storing values instead of array indices when distance or width `(i - st.peek() - 1)` is needed.',
  },
  {
    keywords: ['dijkstra', 'shortest path', 'network delay'],
    title: "Dijkstra's Shortest Path Algorithm",
    summary:
      'Greedily pops the smallest unsettled distance node from a min-heap (`PriorityQueue`) and relaxes outgoing non-negative edges.',
    complexity: 'O((V + E) log V) time, O(V + E) space',
    javaTip: 'Use `PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[1]));` and skip stale entries (`if (d > dist[u]) continue;`).',
    pitfalls: 'Fails with negative edge weights (use Bellman-Ford or SPFA instead) and `Integer.MAX_VALUE + w` overflow.',
  },
  {
    keywords: ['topological', 'kahns', 'kahn', 'course schedule', 'dag'],
    title: 'Topological Sort (Kahn BFS / 3-Color DFS)',
    summary:
      'Orders nodes of a Directed Acyclic Graph (DAG) by tracking `indegree == 0` nodes in an `ArrayDeque` (or detecting cycles if visited count `< n`).',
    complexity: 'O(V + E) time, O(V + E) space',
    javaTip: 'Track `visitedCount` alongside `indegree[]`; if `visitedCount != numCourses`, a directed cycle exists.',
    pitfalls: 'Undirected cycle detection needs `parent` check; directed cycle detection needs 3 states (`unvisited`, `visiting`, `visited`).',
  },
  {
    keywords: ['union find', 'disjoint set', 'dsu'],
    title: 'Disjoint Set Union (Union-Find)',
    summary:
      'Tracks connected components near O(1) amortized using path compression (`parent[x] = find(parent[x])`) and union by rank/size.',
    complexity: 'O(alpha(N)) per operation (~O(1)), O(N) space',
    javaTip: 'Keep both `parent[]` and `size[]`; merge the smaller component under the larger root.',
    pitfalls: 'Forgetting path compression degrades trees into O(N) chains.',
  },
  {
    keywords: ['dynamic programming', 'knapsack', 'dp', 'memoization', 'lis', 'lcs'],
    title: 'Dynamic Programming (Top-Down & Bottom-Up)',
    summary:
      'Caches overlapping subproblem states defined clearly by index + constraint state (`dp[i]` or `dp[i][w]`), avoiding exponential recomputation.',
    complexity: 'State count x Transition cost',
    javaTip: 'Write clean recurrence + base case first via recursion + `Integer[][] memo`, then convert to bottom-up `dp[][]` or space-compressed 1D `dp[]`.',
    pitfalls: '0/1 Knapsack iterates capacity backward (`w = W..weight`), whereas Unbounded Knapsack iterates forward (`w = weight..W`).',
  },
  {
    keywords: ['backtrack', 'permutation', 'subset', 'n-queens', 'combination'],
    title: 'Backtracking & Recursion Trees',
    summary:
      'Explores decision branches recursively: make a choice -> recurse -> undo the choice (`path.remove(path.size() - 1)`) with early pruning.',
    complexity: 'Typically O(k * 2^N) or O(N * N!) depending on branching factor',
    javaTip: 'Copy `new ArrayList<>(path)` when recording a valid base-case answer so later mutations do not wipe saved results.',
    pitfalls: 'Adding `path` directly by reference instead of cloning it.',
  },
  {
    keywords: ['trie', 'prefix tree'],
    title: 'Trie (Prefix Tree)',
    summary:
      '26-branch tree over characters enabling O(L) prefix lookups, autocomplete, and bitwise maximum XOR queries.',
    complexity: 'O(L) insert/search per word of length L, O(total chars * alphabet) space',
    javaTip: 'Use fixed `TrieNode[] children = new TrieNode[26]` when characters are lowercase `a..z` for minimal overhead.',
    pitfalls: 'Forgetting `boolean isEnd` marks prefixes like `"app"` vs full word `"apple"` identically.',
  },
  {
    keywords: ['heap', 'priorityqueue', 'priority queue', 'top k'],
    title: 'Heap / PriorityQueue & Two Heaps',
    summary:
      'Uses an O(log k) binary heap for Top-K (min-heap of size K), K-way sorted merges, scheduling, or Two Heaps (`maxHeap` + `minHeap`) for streaming median.',
    complexity: 'O(N log K) or O(log N) per push/pop',
    javaTip: 'In Java use `Collections.reverseOrder()` or `(a, b) -> Integer.compare(b, a)` rather than `b - a` (overflow bug on `Integer.MIN_VALUE`).',
    pitfalls: 'Using `a - b` comparator causes signed integer overflow.',
  },
  {
    keywords: ['linked list', 'linkedlist', 'singly linked', 'doubly linked', 'listnode'],
    title: 'Linked List (Dummy Head, Fast/Slow Pointers & In-Place Reversal)',
    summary:
      'Linear nodes linked via `next` (and optionally `prev`) references rather than contiguous arrays, enabling O(1) splicing once positioned.',
    complexity: 'O(N) traversal/search, O(1) head insert/delete, O(1) space for iterative pointer manipulation',
    javaTip: 'Use a `ListNode dummy = new ListNode(0, head);` sentinel to eliminate head edge-case branches, and always save `ListNode next = curr.next;` before mutating `curr.next`.',
    pitfalls: 'NullPointerException when reading `fast.next.next` without checking `fast != null && fast.next != null`, forgetting to break cycles, or losing the remaining list tail during reversal.',
  },
  {
    keywords: ['binary tree', 'binary search tree', 'bst', 'tree traversal', 'preorder', 'inorder', 'postorder'],
    title: 'Binary Trees & BST (DFS Traversals, BFS & Recursion Bounds)',
    summary:
      'Hierarchical pointer structures solved recursively via Preorder/Inorder/Postorder DFS or iteratively layer-by-layer with an `ArrayDeque` BFS queue.',
    complexity: 'O(N) time visiting each node once; O(H) recursion stack (O(log N) balanced, O(N) skewed)',
    javaTip: 'For BST validation pass `(long min, long max)` bounds downward rather than comparing only immediate children; use Inorder DFS for sorted Kth-smallest order.',
    pitfalls: 'Using `Integer.MIN_VALUE`/`Integer.MAX_VALUE` bounds fails when node values equal `-2^31` or `2^31 - 1` (use `Long.MIN_VALUE` / `null` wrappers instead).',
  },
  {
    keywords: ['hashmap', 'hashset', 'hash table', 'hashing', 'collision'],
    title: 'HashMap & HashSet (O(1) Average Lookup & Frequency Counting)',
    summary:
      'Maps keys via `hashCode()` + bucket indexing (Java 8+ converts crowded >=8-node buckets with table >=64 to balanced red-black trees) for amortized O(1) get/put.',
    complexity: 'O(1) average lookup/insert, O(N) space',
    javaTip: 'Use `map.getOrDefault(k, 0) + 1`, `map.merge(k, 1, Integer::sum)`, or `map.computeIfAbsent(k, x -> new ArrayList<>())`.',
    pitfalls: 'Mutating a key object after inserting into a `HashMap`/`HashSet`, or forgetting to override both `equals()` and `hashCode()` on custom keys.',
  },
  {
    keywords: ['stack', 'queue', 'arraydeque', 'lifo', 'fifo'],
    title: 'Stack (LIFO) & Queue / Deque (FIFO)',
    summary:
      'Stacks reverse or match nested structure (brackets, expression evaluation, DFS), while Queues process FIFO level-order frontiers (BFS, sliding maxima with Deque).',
    complexity: 'O(1) amortized `push`/`pop`/`offer`/`poll` per element',
    javaTip: 'In modern Java 17 always prefer `Deque<T> dq = new ArrayDeque<>();` over legacy `Stack<T>` or `LinkedList<T>` (`ArrayDeque` avoids Vector lock overhead & per-node allocations).',
    pitfalls: 'Calling `pop()`/`peek()` on an empty stack (`NoSuchElementException` vs `poll()` returning `null`), and pushing `null` into `ArrayDeque` (disallowed).',
  },
  {
    keywords: ['bfs', 'dfs', 'graph', 'islands', 'shortest path'],
    title: 'Graphs: BFS, DFS & Grid Traversal',
    summary:
      'Explores vertices/edges via adjacency lists (`List<List<Integer>>` or `Map`) with a `visited` guard; BFS guarantees shortest unweighted path, while DFS explores deep paths/cycles.',
    complexity: 'O(V + E) time and O(V + E) space',
    javaTip: 'Mark `visited[v] = true` right when **enqueuing** in BFS (not after polling) to prevent exponential duplicate queue entries.',
    pitfalls: 'Forgetting `visited` on cyclic graphs (infinite recursion / TLE) or building O(V^2) adjacency matrix for sparse graphs (`V <= 10^5`).',
  },
];

// Build fast lookup indices once at module load
const PROBLEM_INDEX: ProblemIndexEntry[] = (() => {
  const seen = new Set<string>();
  const entries: ProblemIndexEntry[] = [];

  for (const d of FIXED_120_DAYS) {
    const primarySlug = d.problem.titleSlug.toLowerCase();
    if (!seen.has(primarySlug)) {
      seen.add(primarySlug);
      entries.push({
        day: d.day,
        dayTitle: d.title,
        title: d.problem.title,
        titleSlug: d.problem.titleSlug,
        difficulty: d.problem.difficulty,
        url: `https://leetcode.com/problems/${d.problem.titleSlug}/`,
        isPrimary: true,
      });
    }
    for (const extra of DAY_EXTRA_PROBLEMS[d.day] ?? []) {
      const slug = extra.titleSlug.toLowerCase();
      if (seen.has(slug)) continue;
      seen.add(slug);
      entries.push({
        day: d.day,
        dayTitle: d.title,
        title: extra.title,
        titleSlug: extra.titleSlug,
        difficulty: extra.difficulty,
        url: `https://leetcode.com/problems/${extra.titleSlug}/`,
        isPrimary: false,
      });
    }
  }
  return entries;
})();

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'what', 'which', 'who', 'whom',
  'how', 'why', 'when', 'where', 'can', 'could', 'would', 'should', 'do', 'does',
  'did', 'for', 'of', 'in', 'on', 'at', 'to', 'from', 'with', 'about', 'into',
  'by', 'and', 'or', 'me', 'my', 'i', 'you', 'your', 'please', 'tell', 'give',
  'explain', 'search', 'find', 'look', 'up', 'show', 'prepare', 'help', 'using',
  'day', 'days', 'have', 'doubt', 'question', 'regarding', 'stuck', 'understand',
]);

function splitCamelCase(text: string): string {
  return text.replace(/([a-z])([A-Z])/g, '$1 $2');
}

function tokenize(text: string): string[] {
  return splitCamelCase(text)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

export function cleanSearchQuery(raw: string): string {
  const expanded = splitCamelCase(raw.trim());
  const cleaned = expanded
    .replace(
      /^(please\s+)?(i\s+have\s+a\s+doubt(\s+(in|on|about))?|i\s+have\s+a\s+question(\s+(in|on|about))?|doubt(\s+(in|on|about))?|help\s+me(\s+with)?|can\s+you(\s+please)?\s+(explain|tell\s+me|search|help)|search(\s+the\s+web|\s+online)?(\s+for)?|look\s+up|find(\s+out)?|tell\s+me(\s+about)?|explain|what\s+is(\s+the)?|what\s+are|who\s+is|how\s+does|how\s+do|how\s+to|define)\s+/i,
      ''
    )
    .replace(/[?!.]+$/g, '')
    .trim();
  return cleaned || expanded;
}

export function searchCurriculumAndProblems(query: string): {
  days: CurriculumDayHit[];
  problems: ProblemIndexEntry[];
} {
  const lower = query.toLowerCase().trim();
  const explicitDayMatch = lower.match(/\bday\s*#?\s*(\d{1,3})\b/i);
  const explicitDayNum = explicitDayMatch ? Number(explicitDayMatch[1]) : null;
  const tokens = tokenize(lower);

  const dayHits: CurriculumDayHit[] = [];
  for (const d of FIXED_120_DAYS) {
    const scope = PDF_ANTIGRAVITY_SCOPES[d.day] ?? d.subTopics.join('; ');
    let score = 0;
    if (explicitDayNum && d.day === explicitDayNum) {
      score += 100;
    }
    const hay = `${d.title} ${scope} ${d.subTopics.join(' ')} ${d.problem.title}`.toLowerCase();
    for (const tok of tokens) {
      if (d.title.toLowerCase().includes(tok)) score += 6;
      else if (scope.toLowerCase().includes(tok)) score += 3;
      else if (hay.includes(tok)) score += 2;
    }
    if (score >= 4) {
      dayHits.push({
        day: d.day,
        title: d.title,
        scope,
        primaryProblem: {
          ...d.problem,
          url: `https://leetcode.com/problems/${d.problem.titleSlug}/`,
        },
        score,
      });
    }
  }
  dayHits.sort((a, b) => b.score - a.score || a.day - b.day);

  const problemHits = PROBLEM_INDEX.map((p) => {
    const titleLow = p.title.toLowerCase();
    const slugLow = p.titleSlug.toLowerCase();
    const titleWords = new Set(tokenize(titleLow));
    const dayWords = new Set(tokenize(p.dayTitle));
    let score = 0;
    if (explicitDayNum && p.day === explicitDayNum) score += p.isPrimary ? 80 : 40;
    if (lower.includes(titleLow) || lower.includes(slugLow)) score += 50;
    for (const tok of tokens) {
      if (titleWords.has(tok) || (tok.length >= 5 && titleLow.includes(tok))) score += 6;
      else if (tok.length >= 5 && slugLow.includes(tok)) score += 4;
      else if (dayWords.has(tok)) score += 3;
    }
    return { p, score };
  })
    .filter((x) => x.score >= 6)
    .sort((a, b) => b.score - a.score || (a.p.isPrimary ? -1 : 1))
    .slice(0, 5)
    .map((x) => x.p);

  return {
    days: dayHits.slice(0, 3),
    problems: problemHits,
  };
}

function findConceptMatch(query: string): ConceptKnowledgeEntry | null {
  const normalized = splitCamelCase(query).toLowerCase();
  for (const entry of CONCEPT_KB) {
    if (
      entry.keywords.some((kw) => {
        const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`).test(normalized);
      })
    ) {
      return entry;
    }
  }
  return null;
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 2800): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'CodeSync-AI-Agent/1.0',
      },
    });
    if (!resp.ok) return null;
    return (await resp.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function searchWebKnowledge(rawQuery: string): Promise<WebSearchResultItem[]> {
  const q = cleanSearchQuery(rawQuery);
  if (q.length < 2) return [];

  const cacheKey = q.toLowerCase();
  const cached = webSearchCache.get(cacheKey);
  if (cached) return cached;

  const isTechQuery = /\b(java|python|c\+\+|javascript|typescript|react|sql|algorithm|error|exception|nullpointer|leetcode|binary|graph|tree|dp|heap|stack|queue|api|http|spring|docker|git|time complexity|big o)\b/i.test(
    rawQuery
  );

  const wikiSearchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    q
  )}&utf8=&format=json&srlimit=2`;
  const ddgUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(
    q
  )}&format=json&no_html=1&skip_disambig=1`;
  const soUrl = `https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&site=stackoverflow&pagesize=2&q=${encodeURIComponent(
    q
  )}`;

  const [wikiRes, ddgRes, soRes] = await Promise.allSettled([
    fetchJsonWithTimeout<{
      query?: { search?: Array<{ title: string; snippet?: string }> };
    }>(wikiSearchUrl),
    fetchJsonWithTimeout<{
      Heading?: string;
      AbstractText?: string;
      AbstractURL?: string;
      RelatedTopics?: Array<{ Text?: string; FirstURL?: string }>;
    }>(ddgUrl),
    isTechQuery
      ? fetchJsonWithTimeout<{
          items?: Array<{ title: string; link: string; answer_count?: number; is_answered?: boolean }>;
        }>(soUrl, 2400)
      : Promise.resolve(null),
  ]);

  const results: WebSearchResultItem[] = [];

  if (ddgRes.status === 'fulfilled' && ddgRes.value) {
    const ddg = ddgRes.value;
    if (ddg.AbstractText && ddg.AbstractURL) {
      results.push({
        title: ddg.Heading || q,
        url: ddg.AbstractURL,
        snippet: ddg.AbstractText.slice(0, 380),
        kind: 'web',
      });
    } else if (Array.isArray(ddg.RelatedTopics)) {
      const firstTopic = ddg.RelatedTopics.find((t) => t.Text && t.FirstURL);
      if (firstTopic?.Text && firstTopic.FirstURL) {
        results.push({
          title: q,
          url: firstTopic.FirstURL,
          snippet: firstTopic.Text.slice(0, 280),
          kind: 'web',
        });
      }
    }
  }

  if (wikiRes.status === 'fulfilled' && wikiRes.value?.query?.search?.length) {
    const topWiki = wikiRes.value.query.search[0];
    const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      topWiki.title.replace(/\s+/g, '_')
    )}`;
    const summary = await fetchJsonWithTimeout<{
      title?: string;
      extract?: string;
      content_urls?: { desktop?: { page?: string } };
    }>(summaryUrl, 2200);

    const wikiExtract =
      summary?.extract ||
      (topWiki.snippet ?? '').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#039;/g, "'");
    const wikiPageUrl =
      summary?.content_urls?.desktop?.page ||
      `https://en.wikipedia.org/wiki/${encodeURIComponent(topWiki.title.replace(/\s+/g, '_'))}`;

    if (wikiExtract && !results.some((r) => r.url === wikiPageUrl)) {
      results.push({
        title: summary?.title || topWiki.title,
        url: wikiPageUrl,
        snippet: wikiExtract.slice(0, 420),
        kind: 'web',
      });
    }
  }

  if (soRes.status === 'fulfilled' && soRes.value?.items?.length) {
    for (const item of soRes.value.items.slice(0, 2)) {
      results.push({
        title: item.title.replace(/&#39;/g, "'").replace(/&quot;/g, '"'),
        url: item.link,
        snippet: `StackOverflow discussion (${item.answer_count ?? 0} answers${
          item.is_answered ? ', accepted/answered' : ''
        })`,
        kind: 'stackoverflow',
      });
    }
  }

  webSearchCache.set(cacheKey, results);
  return results;
}

function shouldRunWebSearch(query: string, hasProblemOrConcept: boolean): boolean {
  const lower = query.toLowerCase();
  const isPureProfileCheck =
    /\b(my weakness|why am i weak|readiness|my score|github|sync status|what should i study today|study today|my progress|my stats|three problems|3 problems)\b/i.test(
      lower
    ) && !/\b(search|what is|who is|explain|how does)\b/i.test(lower);

  if (isPureProfileCheck) return false;
  if (/\b(search|look up|what is|what are|who is|how does|how do|explain|why does|compare|difference between)\b/i.test(lower)) {
    return true;
  }
  return !hasProblemOrConcept || query.trim().split(/\s+/).length >= 2;
}

function extractExplicitLeetCodeSlug(query: string): string | null {
  const urlMatch = query.match(/leetcode\.com\/problems\/([a-z0-9-]+)/i);
  if (urlMatch) return urlMatch[1].toLowerCase();
  return null;
}

export async function runCoachAgent(params: {
  question: string;
  snapshot: CoachAgentAdvisorSnapshot;
  baseline: RecommendationsResponse;
  history?: CoachChatHistoryTurn[];
  searchWebFn?: (q: string) => Promise<WebSearchResultItem[]>;
  fetchProblemFn?: (slug: string) => Promise<LeetCodeProblemDetails | null>;
}): Promise<CoachChatResponse> {
  const { question, snapshot, baseline, history = [] } = params;
  const searchWeb = params.searchWebFn ?? searchWebKnowledge;
  const fetchProblem = params.fetchProblemFn ?? fetchProblemDetails;
  const q = question.trim();
  const lower = q.toLowerCase();

  const curriculumMatches = searchCurriculumAndProblems(q);
  const conceptMatch = findConceptMatch(q);
  const explicitSlug = extractExplicitLeetCodeSlug(q);
  const topMatchedProblem = curriculumMatches.problems[0];
  const candidateSlug =
    explicitSlug ||
    (topMatchedProblem &&
    (lower.includes(topMatchedProblem.title.toLowerCase()) ||
      /\b(problem|solve|hint|hints|explain|leetcode)\b/i.test(lower))
      ? topMatchedProblem.titleSlug
      : null);

  const needWeb = shouldRunWebSearch(
    q,
    Boolean(conceptMatch || candidateSlug || curriculumMatches.days.length > 0)
  );

  const [problemDetailsRes, webResultsRes] = await Promise.allSettled([
    candidateSlug ? fetchProblem(candidateSlug) : Promise.resolve(null),
    needWeb ? searchWeb(q) : Promise.resolve([] as WebSearchResultItem[]),
  ]);

  const problemDetails =
    problemDetailsRes.status === 'fulfilled' ? problemDetailsRes.value : null;
  const webResults = webResultsRes.status === 'fulfilled' ? webResultsRes.value : [];

  const toolsUsed: string[] = [];
  if (snapshot.leetcode) toolsUsed.push('Profile Analytics');
  if (curriculumMatches.days.length > 0 || curriculumMatches.problems.length > 0 || conceptMatch) {
    toolsUsed.push('120-Day DSA Index');
  }
  if (problemDetails) toolsUsed.push('LeetCode Problem Tool');
  if (webResults.length > 0) toolsUsed.push('Web Search');

  const sources: CoachSourceLink[] = [];
  const addSource = (item: CoachSourceLink) => {
    if (!sources.some((s) => s.url === item.url)) {
      sources.push(item);
    }
  };

  if (problemDetails) {
    addSource({
      title: `${problemDetails.questionFrontendId ? `${problemDetails.questionFrontendId}. ` : ''}${problemDetails.title} (${problemDetails.difficulty})`,
      url: problemDetails.url,
      kind: 'leetcode',
      snippet: problemDetails.topicTags.map((t) => t.name).join(', '),
    });
  }
  for (const p of curriculumMatches.problems.slice(0, 3)) {
    addSource({
      title: `${p.title} (${p.difficulty}) — Day ${p.day}`,
      url: p.url,
      kind: 'leetcode',
      snippet: `Topic: ${p.dayTitle}`,
    });
  }
  for (const w of webResults.slice(0, 3)) {
    addSource({
      title: w.title,
      url: w.url,
      kind: w.kind,
      snippet: w.snippet,
    });
  }

  // Build grounded Gemini prompt if GEMINI_API_KEY is configured
  const lc = snapshot.leetcode;
  const weakList = (baseline.weakTopics ?? []).slice(0, 4);
  const strongList = (baseline.strongTopics ?? []).slice(0, 3);
  const historyBlock = history
    .slice(-6)
    .map((h) => `${h.role === 'user' ? 'User' : 'Agent'}: ${h.text.slice(0, 240)}`)
    .join('\n');

  const contextLines: string[] = [];
  if (lc) {
    contextLines.push(
      `UserProfile: ${lc.username}, Solved=${lc.totalSolved}(${lc.easySolved}E/${lc.mediumSolved}M/${lc.hardSolved}H), Streak=${lc.streak ?? 'n/a'}, Readiness=${baseline.readinessScore}/100, Strong=${strongList.map((t) => `${t.tagName}:${t.problemsSolved}`).join(',')}, Weak=${weakList.map((t) => `${t.tagName}:${t.problemsSolved}`).join(',')}`
    );
  }
  if (snapshot.github.connected) {
    contextLines.push(
      `GitHub: @${snapshot.github.login ?? 'user'}, Repos=${snapshot.github.repoCount ?? 0}, Synced=${snapshot.github.syncedSolutionsCount ?? 0}`
    );
  }
  if (curriculumMatches.days.length > 0) {
    contextLines.push(
      `CurriculumMatches:\n${curriculumMatches.days
        .map(
          (d) =>
            `- Day ${d.day} (${d.title}): ${d.scope} | Primary=${d.primaryProblem.title} (${d.primaryProblem.difficulty})`
        )
        .join('\n')}`
    );
  }
  if (conceptMatch) {
    contextLines.push(
      `ConceptKB (${conceptMatch.title}): ${conceptMatch.summary} Complexity=${conceptMatch.complexity}. JavaTip=${conceptMatch.javaTip}`
    );
  }
  if (problemDetails) {
    const plain = htmlToPlainText(problemDetails.contentHtml ?? '');
    const parts = extractProblemParts(plain);
    contextLines.push(
      `LeetCodeProblem (${problemDetails.title}, ${problemDetails.difficulty}, Tags=${problemDetails.topicTags
        .map((t) => t.name)
        .join(', ')}): ${parts.summary.slice(0, 350)}`
    );
  }
  if (webResults.length > 0) {
    contextLines.push(
      `LiveWebSearchResults:\n${webResults
        .map((w) => `- [${w.title}](${w.url}): ${w.snippet}`)
        .join('\n')}`
    );
  }

  const geminiPrompt = `You are CodeSync AI Search & Coding Agent inside a developer extension.
Answer the user's question accurately, concisely, and helpfully using your tools/context below plus your general CS/software engineering knowledge.
- If the question is about DSA, Java, Coding, System Design, or any general/web topic, give a direct clear explanation with actionable steps or complexity.
- If a LeetCode problem is discussed without explicit request for full code, teach approach/intuition & hints first.
- Never mention removed tabs (Smart Revision, Mock Interviews, Company Preparation, Placement Readiness). Refer only to Overview, LeetCode Analytics, AI DSA Mentor, AI Code Reviewer, Learning Roadmap, Daily Prompt Hub, GitHub Intelligence, Settings, and AI Coach.
${historyBlock ? `\nRecentConversation:\n${historyBlock}` : ''}
${contextLines.length > 0 ? `\nRetrievedContext:\n${contextLines.join('\n')}` : ''}

User Question: ${q}`;

  const geminiReply = await callGeminiText({
    prompt: geminiPrompt,
    temperature: 0.35,
    maxOutputTokens: 650,
    cacheKey: hashPromptKey(
      'coach-agent-v2',
      `${lc?.username ?? 'anon'}:${history.length}:${q.toLowerCase()}`
    ),
    ttlMs: 5 * 60 * 1000,
  });

  const followUpPrompts = buildFollowUpPrompts(q, conceptMatch, problemDetails, curriculumMatches.days[0]);

  if (geminiReply) {
    return {
      source: 'gemini',
      reply: geminiReply,
      suggestedTopics: weakList.slice(0, 3).map((t) => t.tagName),
      toolsUsed: toolsUsed.length > 0 ? ['Gemini AI', ...toolsUsed] : ['Gemini AI'],
      sources: sources.slice(0, 5),
      followUpPrompts,
      answeredAt: new Date().toISOString(),
    };
  }

  // Deterministic multi-tool Agent Synthesizer (works with zero API keys!)
  const reply = synthesizeAgentReply({
    question: q,
    snapshot,
    baseline,
    curriculumMatches,
    conceptMatch,
    problemDetails,
    webResults,
  });

  return {
    source: 'analytical_engine',
    reply,
    suggestedTopics: weakList.slice(0, 3).map((t) => t.tagName),
    toolsUsed: toolsUsed.length > 0 ? toolsUsed : ['Agent Synthesizer'],
    sources: sources.slice(0, 5),
    followUpPrompts,
    answeredAt: new Date().toISOString(),
  };
}

function buildFollowUpPrompts(
  query: string,
  concept: ConceptKnowledgeEntry | null,
  problem: LeetCodeProblemDetails | null,
  dayHit?: CurriculumDayHit
): string[] {
  const suggestions: string[] = [];
  if (problem) {
    suggestions.push(`What is the optimal complexity for ${problem.title}?`);
    suggestions.push(`Give me edge cases for ${problem.title} in Java`);
  } else if (concept) {
    suggestions.push(`Give me practice problems for ${concept.title}`);
    suggestions.push(`Common Java pitfalls in ${concept.title}`);
  } else if (dayHit) {
    suggestions.push(`Summarize Day ${dayHit.day} ${dayHit.title}`);
    suggestions.push(`Practice problem for Day ${dayHit.day}`);
  } else {
    suggestions.push('What should I study today?');
    suggestions.push('Give me 3 problems based on my level');
    if (!/\bweak\b/i.test(query)) suggestions.push('Analyze my weakest DSA topics');
  }
  return suggestions.slice(0, 3);
}

function synthesizeAgentReply(params: {
  question: string;
  snapshot: CoachAgentAdvisorSnapshot;
  baseline: RecommendationsResponse;
  curriculumMatches: { days: CurriculumDayHit[]; problems: ProblemIndexEntry[] };
  conceptMatch: ConceptKnowledgeEntry | null;
  problemDetails: LeetCodeProblemDetails | null;
  webResults: WebSearchResultItem[];
}): string {
  const {
    question,
    snapshot,
    baseline,
    curriculumMatches,
    conceptMatch,
    problemDetails,
    webResults,
  } = params;
  const lower = question.toLowerCase();
  const lc = snapshot.leetcode;
  const weakList = (baseline.weakTopics ?? []).slice(0, 4);
  const strongList = (baseline.strongTopics ?? []).slice(0, 3);
  const attempts = snapshot.attempts ?? [];
  const dsa = snapshot.dsaReport;
  const synced = snapshot.github.syncedSolutionsCount ?? 0;

  // 1) Specific personal coaching intents
  if (lower.includes('study today') || lower.includes('what should i study')) {
    const topPick = (baseline.practiceSuggestions ?? [])[0];
    const nextDay = Math.min(120, (snapshot.completedLessonsCount ?? 0) + 1);
    const dayObj = FIXED_120_DAYS[nextDay - 1];
    return [
      `**Today's High-Impact Study Plan:**`,
      `- **1. 120-Day Roadmap (Day ${nextDay}: ${dayObj?.title ?? 'Foundations'})**: Focus on \`${dayObj?.subTopics[0] ?? 'core concepts'}\` and solve **${dayObj?.problem.title ?? 'today\'s target'}** (${dayObj?.problem.difficulty ?? 'Easy'}).`,
      `- **2. Weakest Topic Priority (${weakList[0]?.tagName || 'Medium Patterns'})**: ${
        topPick
          ? `Solve **${topPick.title}** (${topPick.difficulty}) — ${topPick.reason}.`
          : 'Practice 2 Medium problems without hints beyond Hint Level 2.'
      }`,
      `- **3. Daily Hygiene**: Keep your streak alive (${lc?.streak ?? 0}d current) and sync clean Java code in **GitHub Intelligence**.`,
    ].join('\n');
  }

  if (lower.includes('why am i weak') || lower.includes('weak in') || lower.includes('weakest')) {
    const matchedWeak =
      weakList.find((w) => lower.includes(w.tagName.toLowerCase())) ?? weakList[0];
    if (!lc) {
      return 'Connect your public LeetCode username in **Settings** first so I can compute your topic solve counts, accuracy, and weakest DSA gaps.';
    }
    if (matchedWeak) {
      const topicAttempts = attempts.filter((a) =>
        a.topicTags.some((t) => t.toLowerCase() === matchedWeak.tagName.toLowerCase())
      );
      const failed = topicAttempts.reduce((s, a) => s + a.failedAttempts, 0);
      const maxHint = topicAttempts.reduce((m, a) => Math.max(m, a.maxHintLevelUsed), 0);
      return [
        `**Weakness Diagnosis — ${matchedWeak.tagName} (${matchedWeak.problemsSolved} solved):**`,
        topicAttempts.length > 0
          ? `- Recorded **${failed} failed attempt(s)** and max **Hint Level ${maxHint}/6** across tracked problems.`
          : `- Low total volume compared to your stronger tags (${strongList.map((s) => `${s.tagName} ${s.problemsSolved}`).join(', ') || 'Arrays'}).`,
        `- **Action Plan**: Open **Learning Roadmap**, drill the prerequisite pattern, and complete 2 Easy + 2 Medium problems stopping at Hint Level 2.`,
      ].join('\n');
    }
  }

  if (lower.includes('three problems') || lower.includes('3 problems') || /\bmy level\b/.test(lower)) {
    const picks = (baseline.practiceSuggestions ?? []).slice(0, 3);
    if (!lc || picks.length === 0) {
      return 'Link your LeetCode profile and click **Refresh Analysis** so I can pick 3 problems calibrated to your Easy/Medium/Hard ratio.';
    }
    return [
      `**3 Problems Matched to Your Level (${lc.totalSolved} solved — ${lc.easySolved}E / ${lc.mediumSolved}M / ${lc.hardSolved}H):**`,
      ...picks.map((p, idx) => `- **${idx + 1}. ${p.title}** (${p.difficulty} • ${p.topic}) — ${p.reason}`),
    ].join('\n');
  }

  if (lower.includes('without giving') || lower.includes('without solution')) {
    const probName = problemDetails?.title || snapshot.activeProblemTitle || 'your current problem';
    return [
      `**No-Spoiler Strategy for ${probName}:**`,
      `- **Step 1 (Brute Force)**: Identify the naive loop/recursion and pinpoint what work is repeated.`,
      `- **Step 2 (Constraints -> Complexity)**: \`n <= 10^5\` requires O(n) or O(n log n); \`n <= 20\` signals backtracking/bitmask.`,
      `- **Step 3 (Data Structure)**: HashMap for O(1) lookup, Two Pointers/Sliding Window for contiguous/sorted ranges, or Monotonic Stack/Heap for ordering.`,
      `- Use **AI DSA Mentor** or the LeetCode page **Hints (1–6)** overlay to step through Hints 1–3 before coding.`,
    ].join('\n');
  }

  if (lower.includes('github') || lower.includes('sync status') || lower.includes('portfolio')) {
    return snapshot.github.connected
      ? `**GitHub Portfolio Status:** Connected as **@${snapshot.github.login ?? 'user'}** across **${snapshot.github.repoCount ?? 0} repo(s)** with **${synced} synced solution(s)**${
          lc ? ` out of ${lc.totalSolved} solved on LeetCode` : ''
        }. Open **GitHub Intelligence** to check README completeness and missing topic folders.`
      : 'GitHub is not connected yet. Click **Connect GitHub** in the header or **Settings** so accepted solutions auto-commit cleanly by DSA folder.';
  }

  if (lower.includes('readiness') || (lower.includes('my score') && lc)) {
    const breakdownText = (baseline.readinessBreakdown ?? [])
      .map((p) => `- **${p.label}**: ${p.score}/${p.maxScore} (${p.detail})`)
      .join('\n');
    return [
      `**Current AI Coach Readiness Index: ${baseline.readinessScore}/100**${
        dsa ? ` (DSA Mastery ${dsa.overallMasteryScore}/100, Independence ${dsa.independenceScore}%)` : ''
      }`,
      breakdownText,
      `- Highest leverage next focus: strengthen **${weakList[0]?.tagName || 'Medium DSA patterns'}**.`,
    ].join('\n');
  }

  // 2) Agentic Search / Concept / LeetCode / Curriculum / General Web Query Synthesis
  const sections: string[] = [];

  if (problemDetails) {
    const plain = htmlToPlainText(problemDetails.contentHtml ?? '');
    const parts = extractProblemParts(plain);
    sections.push(
      [
        `**LeetCode Problem — ${problemDetails.questionFrontendId ? `${problemDetails.questionFrontendId}. ` : ''}${problemDetails.title} (${problemDetails.difficulty})**`,
        `- **Topics**: ${problemDetails.topicTags.map((t) => t.name).join(', ') || 'General DSA'}`,
        parts.summary ? `- **Summary**: ${parts.summary.slice(0, 320)}${parts.summary.length > 320 ? '...' : ''}` : '',
        parts.constraints.length > 0 ? `- **Key Constraints**: ${parts.constraints.slice(0, 3).join(' | ')}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    );
  }

  if (conceptMatch) {
    sections.push(
      [
        `**${conceptMatch.title}**`,
        `- **Core Idea**: ${conceptMatch.summary}`,
        `- **Complexity**: \`${conceptMatch.complexity}\``,
        `- **Java Tip**: ${conceptMatch.javaTip}`,
        `- **Watch Out**: ${conceptMatch.pitfalls}`,
      ].join('\n')
    );
  }

  if (curriculumMatches.days.length > 0) {
    const topDay = curriculumMatches.days[0];
    sections.push(
      [
        `**120-Day Antigravity Curriculum Match — Day ${String(topDay.day).padStart(3, '0')}: ${topDay.title}**`,
        `- **Scope**: ${topDay.scope}`,
        `- **Primary Practice**: ${topDay.primaryProblem.title} (${topDay.primaryProblem.difficulty})`,
        ...(curriculumMatches.days.slice(1).map((d) => `- Related: Day ${d.day} (${d.title})`)),
      ].join('\n')
    );
  } else if (curriculumMatches.problems.length > 0 && !problemDetails) {
    sections.push(
      [
        `**Matching Practice Problems from Curriculum:**`,
        ...curriculumMatches.problems.slice(0, 4).map((p) => `- **${p.title}** (${p.difficulty}) — Day ${p.day}: ${p.dayTitle}`),
      ].join('\n')
    );
  }

  if (webResults.length > 0) {
    sections.push(
      [
        `**Web Search Summary:**`,
        ...webResults.slice(0, 2).map((w) => `- **${w.title}**: ${w.snippet}`),
      ].join('\n')
    );
  }

  if (sections.length > 0) {
    return sections.join('\n\n');
  }

  if (lc) {
    return [
      `I couldn't find an exact external web extract for *"${question}"*, so here is your live workspace snapshot:`,
      `- **Solved**: ${lc.totalSolved} (${lc.easySolved}E / ${lc.mediumSolved}M / ${lc.hardSolved}H) | **Readiness**: ${baseline.readinessScore}/100`,
      `- **Strongest**: ${strongList.map((t) => `${t.tagName} (${t.problemsSolved})`).join(', ') || 'N/A'}`,
      `- **Priority Gaps**: ${weakList.map((t) => `${t.tagName} (${t.problemsSolved})`).join(', ') || 'N/A'}`,
      `Try asking a specific keyword (e.g. *"What is Dijkstra algorithm?"*, *"Day 38"*, *"Search Binary Search"*, or *"Java HashMap internal working"*).`,
    ].join('\n');
  }

  return `I searched locally and online for *"${question}"* cleanly, but got no matching extract. Try a clearer topic keyword (e.g. *"Two Pointers"*, *"Day 19 Sliding Window"*, *"Java ConcurrentHashMap"*, or *"What is CAP theorem?"*).`;
}
