import type {
  LeetCodeProblemDetails,
  ProgressiveHintItem,
  ProgressiveHintsResponse,
} from '../types/index.js';
import { TtlCache } from './cache.js';
import { callGeminiJson, hashPromptKey } from './geminiClient.js';
import { extractProblemParts, generateProblemGuide, htmlToPlainText } from './problemCoach.js';

const hintCache = new TtlCache<ProgressiveHintsResponse>(30 * 60 * 1000, 150);

function buildDeterministicHints(
  details: LeetCodeProblemDetails,
  guideSummary: string,
  constraints: string[],
  intuition: string,
  steps: string[]
): ProgressiveHintItem[] {
  const tags = details.topicTags.map((t) => t.name);
  const officialHints = details.hints.map((h) => htmlToPlainText(h)).filter(Boolean);
  const primaryTag = tags[0] || 'Single-Pass / Hash-Based Lookup';
  const secondaryTag = tags[1] ? ` + ${tags[1]}` : '';

  const constraintLine =
    constraints.length > 0
      ? `Key constraint(s): ${constraints.slice(0, 2).join('; ')}.`
      : 'Check the input size bounds to see whether O(n log n) or O(n) is required.';

  const pseudocodeLines = [
    `// High-level pseudocode for ${details.title}`,
    'function solve(input):',
    '  1. Handle base / empty edge cases immediately.',
    `  2. Initialize helper structure for ${primaryTag}.`,
    '  3. Iterate through input while maintaining the invariant:',
    ...steps.slice(0, 3).map((s, idx) => `     - Step ${idx + 1}: ${s}`),
    '  4. Return accumulated answer.',
  ].join('\n');

  const solutionWalkthrough = [
    `Optimal Pattern: ${tags.join(' / ') || 'Structured Single-Pass'}`,
    '',
    `Core Insight: ${intuition}`,
    '',
    'Step-by-step execution:',
    ...steps.map((s, i) => `${i + 1}. ${s}`),
    ...(officialHints.length > 0 ? ['', `Official LeetCode Hint(s): ${officialHints.join(' | ')}`] : []),
  ].join('\n');

  return [
    {
      level: 1,
      label: 'Hint 1',
      title: 'Understand the Problem',
      content: `${guideSummary}\n\n${constraintLine}`,
    },
    {
      level: 2,
      label: 'Hint 2',
      title: 'Identify the Relevant Concept',
      content:
        officialHints[0] ||
        `Think about which core data structure or concept removes repeated work here. Primary concept area: ${primaryTag}.`,
    },
    {
      level: 3,
      label: 'Hint 3',
      title: 'Identify the Algorithmic Pattern',
      content: `Combine ${primaryTag}${secondaryTag} so each element is processed a bounded number of times instead of nested brute-force re-evaluation.${
        officialHints[1] ? `\n\nAdditional nudge: ${officialHints[1]}` : ''
      }`,
    },
    {
      level: 4,
      label: 'Hint 4',
      title: 'Explain the Approach',
      content: `${intuition}\n\n${steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`,
    },
    {
      level: 5,
      label: 'Hint 5',
      title: 'Structured Pseudocode',
      content: pseudocodeLines,
      isCode: true,
    },
    {
      level: 6,
      label: 'Hint 6',
      title: 'Full Solution Strategy & Walkthrough',
      content: solutionWalkthrough,
    },
  ];
}

export async function generateProgressiveHints(
  details: LeetCodeProblemDetails
): Promise<ProgressiveHintsResponse> {
  const cacheKey = hashPromptKey(
    `hints:${details.titleSlug.toLowerCase()}`,
    `${details.contentHtml?.length ?? 0}:${details.topicTags.map((t) => t.name).join(',')}`
  );
  const cached = hintCache.get(cacheKey);
  if (cached) return cached;

  const plain = htmlToPlainText(details.contentHtml);
  const { summary, examples, constraints } = extractProblemParts(plain);
  const guide = await generateProblemGuide(details);
  const optimalApproach = guide.approaches[guide.approaches.length - 1];
  const steps = optimalApproach?.steps ?? [
    'Initialize required state or data structures.',
    'Scan inputs once while enforcing the invariant.',
    'Return the final computed result.',
  ];

  const baselineHints = buildDeterministicHints(
    details,
    summary,
    constraints,
    guide.intuition,
    steps
  );

  const fallbackResp: ProgressiveHintsResponse = {
    title: details.title,
    titleSlug: details.titleSlug,
    difficulty: details.difficulty,
    topicTags: details.topicTags.map((t) => t.name),
    source: 'hint_engine',
    hints: baselineHints,
    generatedAt: new Date().toISOString(),
  };

  if (!details.contentHtml) {
    hintCache.set(cacheKey, fallbackResp);
    return fallbackResp;
  }

  const compactStatement = [
    summary,
    examples.slice(0, 1).join('\n'),
    constraints.slice(0, 4).join('; '),
  ]
    .filter(Boolean)
    .join('\n')
    .slice(0, 2200);

  const prompt = `Create a strictly progressive 6-level hint ladder for LeetCode problem "${details.questionFrontendId}. ${details.title}" (${details.difficulty}).
Tags: ${details.topicTags.map((t) => t.name).join(', ')}
${compactStatement}

Rules:
- Level 1: Clarify what the problem asks and constraints (NO solution, NO code).
- Level 2: Name the relevant concept / data structure (NO pattern/code).
- Level 3: Identify the algorithmic pattern (NO step-by-step code).
- Level 4: Explain the step-by-step approach in plain English.
- Level 5: Provide clean language-agnostic pseudocode.
- Level 6: Reveal the complete optimal solution walkthrough in Java with time/space complexity.

Return strict JSON:
{
  "hints": [
    { "level": 1, "title": "Understand the Problem", "content": "..." },
    { "level": 2, "title": "Identify the Concept", "content": "..." },
    { "level": 3, "title": "Algorithmic Pattern", "content": "..." },
    { "level": 4, "title": "Step-by-Step Approach", "content": "..." },
    { "level": 5, "title": "Pseudocode", "content": "...", "isCode": true },
    { "level": 6, "title": "Complete Java Solution & Explanation", "content": "...", "isCode": true }
  ]
}`;

  const parsed = await callGeminiJson<{
    hints?: Array<{ level: 1 | 2 | 3 | 4 | 5 | 6; title: string; content: string; isCode?: boolean }>;
  }>({
    prompt,
    temperature: 0.25,
    maxOutputTokens: 1200,
    cacheKey: `gemini-${cacheKey}`,
    ttlMs: 30 * 60 * 1000,
  });

  if (!parsed || !Array.isArray(parsed.hints) || parsed.hints.length < 6) {
    hintCache.set(cacheKey, fallbackResp);
    return fallbackResp;
  }

  const sanitizedHints: ProgressiveHintItem[] = parsed.hints.slice(0, 6).map((h, i) => {
    const rawContent = typeof h.content === 'string' && h.content.trim()
      ? h.content.trim()
      : baselineHints[i].content;
    // Prevent code spoiler leakage in Hints 1-3
    const safeContent =
      i < 3 ? rawContent.replace(/```[\s\S]*?```/g, '').trim() || baselineHints[i].content : rawContent;
    return {
      level: ((i + 1) as 1 | 2 | 3 | 4 | 5 | 6),
      label: `Hint ${i + 1}`,
      title: typeof h.title === 'string' && h.title.trim() ? h.title.trim() : baselineHints[i].title,
      content: safeContent,
      isCode: i >= 4,
    };
  });

  const resp: ProgressiveHintsResponse = {
    title: details.title,
    titleSlug: details.titleSlug,
    difficulty: details.difficulty,
    topicTags: details.topicTags.map((t) => t.name),
    source: 'gemini',
    hints: sanitizedHints,
    generatedAt: new Date().toISOString(),
  };

  hintCache.set(cacheKey, resp);
  return resp;
}
