export const DEFAULT_ROOT_FOLDER = 'LeetCode';

export const RECOMMENDED_FOLDERS = [
  'Arrays',
  'Strings',
  'BinarySearch',
  'LinkedList',
  'Stack',
  'Queue',
  'Trees',
  'Graphs',
  'DynamicProgramming',
  'Backtracking',
  'Heap',
  'Greedy',
  'TwoPointers',
  'SlidingWindow',
  'Hashing',
  'BitManipulation',
  'Math',
  'General',
] as const;

const TAG_TO_FOLDER_MAP: Record<string, string> = {
  array: 'Arrays',
  arrays: 'Arrays',
  matrix: 'Arrays',
  string: 'Strings',
  strings: 'Strings',
  'binary search': 'BinarySearch',
  'binary-search': 'BinarySearch',
  'linked list': 'LinkedList',
  'linked-list': 'LinkedList',
  stack: 'Stack',
  'monotonic stack': 'Stack',
  queue: 'Queue',
  'monotonic queue': 'Queue',
  tree: 'Trees',
  trees: 'Trees',
  'binary tree': 'Trees',
  'binary search tree': 'Trees',
  trie: 'Trees',
  graph: 'Graphs',
  'depth-first search': 'Graphs',
  'breadth-first search': 'Graphs',
  'topological sort': 'Graphs',
  'union find': 'Graphs',
  'shortest path': 'Graphs',
  'dynamic programming': 'DynamicProgramming',
  memoization: 'DynamicProgramming',
  backtracking: 'Backtracking',
  recursion: 'Backtracking',
  'heap (priority queue)': 'Heap',
  heap: 'Heap',
  greedy: 'Greedy',
  'two pointers': 'TwoPointers',
  'sliding window': 'SlidingWindow',
  'hash table': 'Hashing',
  'hash function': 'Hashing',
  'rolling hash': 'Hashing',
  'bit manipulation': 'BitManipulation',
  bitmask: 'BitManipulation',
  math: 'Math',
  geometry: 'Math',
  combinatorics: 'Math',
  'number theory': 'Math',
  sorting: 'Arrays',
  'prefix sum': 'Arrays',
  'counting sort': 'Arrays',
  simulation: 'Arrays',
  'divide and conquer': 'BinarySearch',
  'segment tree': 'Trees',
  'binary indexed tree': 'Trees',
  'ordered set': 'Trees',
  'topological-sort': 'Graphs',
  'union-find': 'Graphs',
};

export function resolveTopicFolder(topicTags: string[], rootFolder = DEFAULT_ROOT_FOLDER): string {
  const cleanRoot = rootFolder.replace(/^\/+|\/+$/g, '') || DEFAULT_ROOT_FOLDER;
  for (const tag of topicTags) {
    const raw = tag.trim().toLowerCase();
    const spaced = raw.replace(/[-_]+/g, ' ');
    const mapped = TAG_TO_FOLDER_MAP[raw] ?? TAG_TO_FOLDER_MAP[spaced];
    if (mapped) {
      return `${cleanRoot}/${mapped}`;
    }
  }
  return `${cleanRoot}/General`;
}

const LANGUAGE_EXTENSIONS: Record<string, string> = {
  python: 'py',
  python3: 'py',
  pythondata: 'py',
  javascript: 'js',
  nodejs: 'js',
  typescript: 'ts',
  java: 'java',
  cpp: 'cpp',
  'c++': 'cpp',
  c: 'c',
  csharp: 'cs',
  'c#': 'cs',
  golang: 'go',
  go: 'go',
  rust: 'rs',
  kotlin: 'kt',
  swift: 'swift',
  ruby: 'rb',
  scala: 'scala',
  php: 'php',
  dart: 'dart',
  mysql: 'sql',
  mssql: 'sql',
  oraclesql: 'sql',
  postgresql: 'sql',
  bash: 'sh',
  elixir: 'ex',
  erlang: 'erl',
  racket: 'rkt',
};

export function getExtensionForLanguage(lang: string): string {
  const raw = lang.trim().toLowerCase();
  if (LANGUAGE_EXTENSIONS[raw]) return LANGUAGE_EXTENSIONS[raw];

  // Strip parenthesized runtime suffixes or version numbers (e.g. "Java (OpenJDK 17)", "C++17", "Python 3")
  const stripped = raw
    .replace(/\(.*?\)/g, '')
    .replace(/\s+/g, '')
    .replace(/\d+$/, '');
  if (LANGUAGE_EXTENSIONS[stripped]) return LANGUAGE_EXTENSIONS[stripped];
  if (stripped.includes('c++') || stripped.startsWith('cpp')) return 'cpp';
  if (stripped.startsWith('python')) return 'py';
  if (stripped.startsWith('java') && !stripped.includes('script')) return 'java';
  if (stripped.includes('javascript') || stripped.includes('node')) return 'js';
  if (stripped.includes('typescript')) return 'ts';
  if (stripped.includes('csharp') || stripped === 'c#') return 'cs';
  return 'txt';
}

export function buildSolutionFilename(params: {
  questionFrontendId?: string;
  titleSlug: string;
  language: string;
}): string {
  const slug = params.titleSlug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const prefix = params.questionFrontendId ? `${params.questionFrontendId.padStart(4, '0')}-` : '';
  const ext = getExtensionForLanguage(params.language);
  return `${prefix}${slug}.${ext}`;
}

export function formatSolutionWithHeader(params: {
  title: string;
  titleSlug: string;
  difficulty?: string;
  language: string;
  code: string;
  includeHeader: boolean;
}): string {
  if (!params.includeHeader) {
    return params.code;
  }

  const ext = getExtensionForLanguage(params.language);
  const hashComment = ext === 'py' || ext === 'rb' || ext === 'sh' || ext === 'ex';
  const sqlComment = ext === 'sql';
  const linePrefix = hashComment ? '# ' : sqlComment ? '-- ' : '// ';

  const headerLines = [
    `${linePrefix}LeetCode: ${params.title}`,
    `${linePrefix}URL: https://leetcode.com/problems/${params.titleSlug}/`,
    ...(params.difficulty ? [`${linePrefix}Difficulty: ${params.difficulty}`] : []),
    `${linePrefix}Synced by CodeSync AI`,
    '',
  ];

  // Avoid duplicating header if already present
  if (params.code.includes('Synced by CodeSync AI')) {
    return params.code;
  }

  return `${headerLines.join('\n')}${params.code}`;
}
