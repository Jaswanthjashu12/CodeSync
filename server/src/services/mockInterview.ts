import { env } from '../config/env.js';
import type {
  Difficulty,
  MockInterviewQuestion,
  MockInterviewReport,
} from '../types/index.js';
import { reviewCode } from './codeReviewer.js';
import { getCompanyProblemsForInterview } from './companyPrep.js';
import { callGeminiJson } from './geminiClient.js';
import { fetchProblemDetails } from './leetcodeClient.js';
import { extractProblemParts, htmlToPlainText } from './problemCoach.js';

const INTERVIEW_BANK: Array<{
  title: string;
  titleSlug: string;
  difficulty: Difficulty;
  topic: string;
  prompt: string;
  constraints: string[];
  hints: string[];
  followUpQuestions: string[];
  expectedComplexity: { time: string; space: string };
}> = [
  {
    title: 'Two Sum',
    titleSlug: 'two-sum',
    difficulty: 'Easy',
    topic: 'Hash Table',
    prompt:
      'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. Assume exactly one valid solution exists and you may not use the same element twice.',
    constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9'],
    hints: [
      'Clarify whether the array is sorted and whether negative numbers can appear.',
      'For each x = nums[i], what exact value do you need to find among earlier elements?',
      'Store value -> index in a HashMap while scanning once.',
    ],
    followUpQuestions: [
      'How would you solve this if the input array were already sorted and O(1) extra space was required?',
      'What changes if multiple valid pairs exist and you must return all unique value pairs?',
    ],
    expectedComplexity: { time: 'O(n)', space: 'O(n)' },
  },
  {
    title: 'Longest Substring Without Repeating Characters',
    titleSlug: 'longest-substring-without-repeating-characters',
    difficulty: 'Medium',
    topic: 'Sliding Window',
    prompt:
      'Given a string s, find the length of the longest substring without repeating characters.',
    constraints: ['0 <= s.length <= 5 * 10^4', 's consists of English letters, digits, symbols and spaces.'],
    hints: [
      'Notice substrings must be contiguous.',
      'Track a window [left..right] with a character count or last-seen index map.',
      'Whenever right introduces a duplicate inside the window, advance left past the previous occurrence.',
    ],
    followUpQuestions: [
      'How can you jump `left` directly in O(1) instead of advancing one step at a time?',
      'What happens when the character set is Unicode vs 128-char ASCII?',
    ],
    expectedComplexity: { time: 'O(n)', space: 'O(min(n, charset))' },
  },
  {
    title: 'Add Two Numbers',
    titleSlug: 'add-two-numbers',
    difficulty: 'Medium',
    topic: 'Linked List',
    prompt:
      'You are given two non-empty linked lists representing two non-negative integers stored in reverse order. Add the two numbers and return the sum as a linked list.',
    constraints: ['1 <= node count <= 100', '0 <= Node.val <= 9'],
    hints: [
      'Use a dummy head node so building the output list needs no head special case.',
      'Maintain a `carry` variable across iterations while l1 != null || l2 != null || carry > 0.',
      'Treat a null list node as digit 0.',
    ],
    followUpQuestions: [
      'What if the digits were stored in forward order (most significant digit first)?',
      'Why avoid converting the linked list into a 64-bit integer?',
    ],
    expectedComplexity: { time: 'O(max(m, n))', space: 'O(max(m, n))' },
  },
  {
    title: 'Course Schedule',
    titleSlug: 'course-schedule',
    difficulty: 'Medium',
    topic: 'Graph',
    prompt:
      'There are numCourses courses labeled 0..numCourses-1 and prerequisites pairs [a, b] meaning you must take b before a. Return true if you can finish all courses.',
    constraints: ['1 <= numCourses <= 2000', '0 <= prerequisites.length <= 5000'],
    hints: [
      'Model prerequisites as a directed graph.',
      'You cannot finish all courses if and only if there is a directed cycle.',
      'Use Kahn BFS topological sort (indegree == 0) or 3-state DFS.',
    ],
    followUpQuestions: [
      'How do you return a valid ordering of courses (Course Schedule II)?',
      'Compare Kahn BFS vs 3-color DFS on memory and cycle reporting.',
    ],
    expectedComplexity: { time: 'O(V + E)', space: 'O(V + E)' },
  },
  {
    title: 'Word Ladder',
    titleSlug: 'word-ladder',
    difficulty: 'Hard',
    topic: 'Breadth-First Search',
    prompt:
      'Given beginWord, endWord, and wordList, return the number of words in the shortest transformation sequence changing one letter at a time where each intermediate word is in wordList.',
    constraints: ['1 <= beginWord.length <= 10', '1 <= wordList.length <= 5000'],
    hints: [
      'Shortest unweighted transformation length signals Breadth-First Search.',
      'Generate 26*L wildcard/neighbor transitions or precompute pattern buckets like `h*t`.',
      'Remove visited words from the dictionary set immediately when enqueued.',
    ],
    followUpQuestions: [
      'How does Bidirectional BFS cut the search frontier significantly?',
      'What is the time complexity in terms of N = wordList.length and L = word length?',
    ],
    expectedComplexity: { time: 'O(N * L^2)', space: 'O(N * L)' },
  },
];

export async function startMockInterviewSession(params: {
  company: string;
  difficulty: Difficulty | 'Mixed';
  excludeSlugs?: string[];
}): Promise<MockInterviewQuestion> {
  const companyName = params.company.trim() || 'General';
  const companyPool = getCompanyProblemsForInterview(companyName);
  const exclude = new Set((params.excludeSlugs ?? []).map((s) => s.toLowerCase()));

  // Prefer matching difficulty from company pool, falling back to INTERVIEW_BANK
  const matchingBank = INTERVIEW_BANK.filter((q) => {
    if (exclude.has(q.titleSlug)) return false;
    if (params.difficulty !== 'Mixed' && q.difficulty !== params.difficulty) return false;
    return true;
  });

  const companyCandidate = companyPool.find((p) => {
    if (exclude.has(p.titleSlug)) return false;
    if (params.difficulty !== 'Mixed' && p.difficulty !== params.difficulty) return false;
    return true;
  });

  const chosenFromBank =
    matchingBank.find((b) => companyPool.some((c) => c.titleSlug === b.titleSlug)) ??
    matchingBank[0];

  if (companyCandidate && (!chosenFromBank || companyCandidate.titleSlug !== chosenFromBank.titleSlug)) {
    try {
      const details = await fetchProblemDetails(companyCandidate.titleSlug);
      if (details && details.contentHtml) {
        const plain = htmlToPlainText(details.contentHtml);
        const { summary, constraints } = extractProblemParts(plain);
        return {
          id: `mock-${Date.now()}`,
          title: details.title,
          titleSlug: details.titleSlug,
          difficulty: details.difficulty,
          topic: companyCandidate.topic,
          company: companyName,
          prompt: summary,
          constraints,
          hints:
            details.hints.length > 0
              ? details.hints.map((h) => htmlToPlainText(h))
              : [
                  `Consider what data structure supports ${companyCandidate.pattern}.`,
                  'Check constraints to verify required time complexity.',
                  'Write out base cases and invariant before coding.',
                ],
          followUpQuestions: [
            `How would your ${companyCandidate.pattern} solution behave on huge streaming inputs?`,
            'Can you optimize space complexity further without sacrificing readability?',
          ],
          expectedComplexity: { time: 'Optimal for constraints', space: 'O(1) – O(n)' },
        };
      }
    } catch {
      // Fallback safely to local curated bank
    }
  }

  const fallback = chosenFromBank ?? INTERVIEW_BANK[1];
  return {
    id: `mock-${Date.now()}`,
    title: fallback.title,
    titleSlug: fallback.titleSlug,
    difficulty: fallback.difficulty,
    topic: fallback.topic,
    company: companyName,
    prompt: fallback.prompt,
    constraints: fallback.constraints,
    hints: fallback.hints,
    followUpQuestions: fallback.followUpQuestions,
    expectedComplexity: fallback.expectedComplexity,
  };
}

export async function evaluateMockInterview(params: {
  question: MockInterviewQuestion;
  code: string;
  language: string;
  explanation: string;
  hintsUsed: number;
}): Promise<MockInterviewReport> {
  const review = await reviewCode({
    code: params.code,
    language: params.language,
    problemTitle: params.question.title,
  });

  const bugCount = review.issues.filter((i) => i.severity === 'bug').length;
  const warnCount = review.issues.length - bugCount;

  const codeCorrectnessScore = Math.max(
    15,
    Math.min(
      100,
      (review.correctnessVerdict === 'Likely Correct'
        ? 92
        : review.correctnessVerdict === 'Needs Edge-Case Fixes'
        ? 76
        : 45) -
        bugCount * 15 -
        warnCount * 5
    )
  );

  // Communication & explanation scoring based on real explanation depth & complexity articulation
  const expLower = params.explanation.toLowerCase();
  let communicationScore = 30;
  if (params.explanation.trim().length >= 60) communicationScore += 20;
  if (params.explanation.trim().length >= 160) communicationScore += 15;
  if (/o\(|time|complexity/.test(expLower)) communicationScore += 15;
  if (/space|memory|o\(1\)|o\(n\)/.test(expLower)) communicationScore += 10;
  if (/edge|null|empty|base|overflow|duplicate/.test(expLower)) communicationScore += 10;
  communicationScore = Math.min(100, communicationScore);

  const hintPenalty = Math.min(30, params.hintsUsed * 8);
  const problemSolvingScore = Math.max(
    20,
    Math.round(codeCorrectnessScore * 0.75 + 25 - hintPenalty)
  );
  const overallScore = Math.round(
    problemSolvingScore * 0.4 + codeCorrectnessScore * 0.35 + communicationScore * 0.25
  );

  const areasForImprovement = [
    ...review.issues.slice(0, 3).map((i) => `${i.title}: ${i.fixSuggestion}`),
    ...(communicationScore < 75
      ? [
          'Articulate explicit Time Complexity, Space Complexity, and at least 2 edge cases before coding.',
        ]
      : []),
    ...(params.hintsUsed >= 2
      ? ['Practice identifying the pattern independently before requesting hints.']
      : []),
  ];

  let source: MockInterviewReport['source'] = 'interview_evaluator';
  let followUpPrompt =
    params.question.followUpQuestions[0] ||
    'How would you test and optimize this solution if input size increased 100x?';

  if (env.geminiApiKey && params.code.trim()) {
    const prompt = `You are conducting a technical DSA mock interview for "${params.question.title}" (${params.question.company}).
Evaluate the candidate's code and verbal explanation briefly. Return strict JSON:
{
  "followUpPrompt": "one sharp interview follow-up question tailored to their code",
  "areasForImprovement": ["improvement 1", "improvement 2"]
}
Candidate Explanation: ${params.explanation.slice(0, 1000)}
Candidate Code (${params.language}):
${params.code.slice(0, 2600)}`;

    const parsed = await callGeminiJson<{
      followUpPrompt?: string;
      areasForImprovement?: string[];
    }>({
      prompt,
      temperature: 0.3,
      maxOutputTokens: 500,
    });
    if (parsed) {
      if (parsed.followUpPrompt) followUpPrompt = parsed.followUpPrompt;
      if (Array.isArray(parsed.areasForImprovement) && parsed.areasForImprovement.length > 0) {
        areasForImprovement.splice(
          0,
          areasForImprovement.length,
          ...parsed.areasForImprovement.slice(0, 4)
        );
      }
      source = 'gemini';
    }
  }

  return {
    id: `report-${Date.now()}`,
    sessionDate: new Date().toISOString(),
    company: params.question.company,
    questionTitle: params.question.title,
    questionSlug: params.question.titleSlug,
    difficulty: params.question.difficulty,
    hintsUsed: params.hintsUsed,
    problemSolvingScore,
    codeCorrectnessScore,
    communicationScore,
    overallScore,
    timeComplexityAssessment: `Detected ${review.timeComplexity} (Expected: ${params.question.expectedComplexity.time})`,
    spaceComplexityAssessment: `Detected ${review.spaceComplexity} (Expected: ${params.question.expectedComplexity.space})`,
    areasForImprovement:
      areasForImprovement.length > 0
        ? areasForImprovement
        : ['Strong performance—practice harder follow-up constraints under a 25-minute timer.'],
    followUpPrompt,
    disclaimer:
      'AI mock interview feedback is a practice simulation and is not equivalent to a real employer hiring assessment.',
    source,
  };
}
