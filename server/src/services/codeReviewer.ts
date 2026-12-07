import type {
  CodeLineExplanation,
  CodeReviewApproach,
  CodeReviewIssue,
  CodeReviewResult,
} from '../types/index.js';
import { callGeminiJson, hashPromptKey } from './geminiClient.js';

export interface CodeReviewInput {
  code: string;
  language: string;
  problemTitle?: string;
  problemSummary?: string;
  sampleInput?: string;
}

function explainLine(trimmed: string, language: string): string {
  if (!trimmed) return 'Blank line.';
  if (trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
    return 'Inline comment documenting logic or complexity.';
  }
  if (/^(class|public\s+class)\s+/.test(trimmed)) return 'Defines the solution class wrapper.';
  if (/^(public|private|protected)?\s*(static\s+)?[\w<>[\]]+\s+\w+\s*\(/.test(trimmed) || /^def\s+/.test(trimmed) || /^function\s+/.test(trimmed)) {
    return 'Entry method signature receiving problem inputs.';
  }
  if (/^if\s*\(/.test(trimmed) || /^if\s+/.test(trimmed)) return 'Conditional guard / branch check (verify boundary conditions).';
  if (/^else\b/.test(trimmed)) return 'Fallback branch when the preceding condition is false.';
  if (/^for\s*\(/.test(trimmed) || /^for\s+/.test(trimmed)) return 'Loop iterating across elements, indices, or search range.';
  if (/^while\s*\(/.test(trimmed) || /^while\s+/.test(trimmed)) return 'Condition-controlled loop repeating while the invariant holds.';
  if (/\b(HashMap|Map|dict|\{\}|HashSet|Set|set\(\))\b/.test(trimmed)) {
    return 'Initializes or accesses a hash-based lookup structure for O(1) average access.';
  }
  if (/\b(Arrays\.sort|Collections\.sort|\.sort\(|sorted\()\b/.test(trimmed)) {
    return 'Sorts collection in O(n log n) time to enable monotonic / two-pointer / binary search logic.';
  }
  if (/^return\b/.test(trimmed)) return 'Returns the computed result from the function.';
  if (trimmed === '}' || trimmed === '};') return 'Closes the preceding code block.';
  if (trimmed.includes('=') && !trimmed.includes('==')) {
    return `Updates state or assigns variable (${language}).`;
  }
  return 'Executes core step within the current block.';
}

function extractVariables(
  lines: string[],
  language: string
): Array<{ name: string; role: string; scope: string }> {
  const vars = new Map<string, { name: string; role: string; scope: string }>();
  const isPy = language.toLowerCase().includes('python');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith('//') || line.startsWith('#')) continue;

    if (isPy) {
      const m = line.match(/^([a-zA-Z_]\w*)\s*=\s*(.+)$/);
      if (m && !['if', 'while', 'for', 'return'].includes(m[1])) {
        vars.set(m[1], {
          name: m[1],
          role: m[2].slice(0, 48),
          scope: `Line ${i + 1}`,
        });
      }
      continue;
    }

    const decl = line.match(
      /^(?:final\s+|const\s+|let\s+|var\s+)?(?:int|long|double|boolean|bool|char|String|var|let|const|Map<[^>]+>|HashMap<[^>]+>|Set<[^>]+>|HashSet<[^>]+>|List<[^>]+>|ArrayList<[^>]+>|int\[\]|ListNode|TreeNode)\s+([a-zA-Z_]\w*)\s*(?:=\s*([^;]+))?/
    );
    if (decl) {
      vars.set(decl[1], {
        name: decl[1],
        role: decl[2] ? `Initialized to ${decl[2].trim().slice(0, 44)}` : 'Local state variable',
        scope: `Line ${i + 1}`,
      });
    }
  }

  return Array.from(vars.values()).slice(0, 12);
}

function checkBracketBalance(code: string): boolean {
  const stack: string[] = [];
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    const prev = i > 0 ? code[i - 1] : '';
    if (ch === "'" && !inDouble && prev !== '\\') inSingle = !inSingle;
    else if (ch === '"' && !inSingle && prev !== '\\') inDouble = !inDouble;
    if (inSingle || inDouble) continue;

    if (ch === '(' || ch === '[' || ch === '{') stack.push(ch);
    else if (ch === ')' || ch === ']' || ch === '}') {
      if (stack.pop() !== pairs[ch]) return false;
    }
  }
  return stack.length === 0;
}

function analyzeStaticCode(input: CodeReviewInput): CodeReviewResult {
  const originalCode = input.code;
  const language = input.language || 'java';
  const isJava = language.toLowerCase().includes('java') && !language.toLowerCase().includes('script');
  const lines = originalCode.split('\n');
  const issues: CodeReviewIssue[] = [];
  const qualitySuggestions: string[] = [];

  if (!checkBracketBalance(originalCode)) {
    issues.push({
      severity: 'bug',
      lineNumber: null,
      title: 'Unbalanced brackets or braces',
      detail: 'Found mismatched parentheses, brackets, or curly braces in the submitted code.',
      fixSuggestion: 'Match every opening `(`, `[`, `{` with its closing counterpart before compiling.',
    });
  }

  let loopDepth = 0;
  let maxLoopDepth = 0;
  let hasSort = false;
  let hasHash = false;
  let hasRecursion = false;
  const braceDepthAtLoopStart: number[] = [];
  let braceDepth = 0;

  // Detect function name for recursion check
  const fnMatch = originalCode.match(/(?:public|private|protected)?\s*(?:static\s+)?[\w<>[\]]+\s+([a-zA-Z_]\w*)\s*\(/);
  const fnName = fnMatch?.[1];
  const stringVars = new Set<string>();
  const improvedLines = [...lines];

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();
    const lineNo = i + 1;

    const strDecl = trimmed.match(/\bString\s+([a-zA-Z_]\w*)/g);
    if (strDecl) {
      for (const match of strDecl) {
        const varName = match.replace(/^String\s+/, '').trim();
        if (varName) stringVars.add(varName);
      }
    }

    // Track braces / loops roughly
    if (/^(for|while)\b/.test(trimmed)) {
      loopDepth += 1;
      maxLoopDepth = Math.max(maxLoopDepth, loopDepth);
      braceDepthAtLoopStart.push(braceDepth);
    }

    if (/\b(Arrays\.sort|Collections\.sort|\.sort\(|sorted\()\b/.test(trimmed)) {
      hasSort = true;
    }
    if (/\b(HashMap|HashSet|Map|Set|dict|set\()\b/.test(trimmed)) {
      hasHash = true;
    }
    if (fnName && i > 0 && new RegExp(`\\b${fnName}\\s*\\(`).test(trimmed) && !/^(public|private|def|function)\b/.test(trimmed)) {
      hasRecursion = true;
    }

    // 1. Midpoint integer overflow check
    const midOverflow = trimmed.match(/\(([a-zA-Z0-9_.()[\]]+)\s*\+\s*([a-zA-Z0-9_.()[\]]+)\)\s*\/\s*2/);
    if (midOverflow && (isJava || language.toLowerCase().includes('cpp') || language.toLowerCase() === 'c')) {
      issues.push({
        severity: 'warning',
        lineNumber: lineNo,
        title: 'Potential integer overflow in midpoint calculation',
        detail: `(${midOverflow[1]} + ${midOverflow[2]}) / 2 can overflow 32-bit signed int when indices exceed 2^30.`,
        fixSuggestion: `Use ${midOverflow[1]} + (${midOverflow[2]} - ${midOverflow[1]}) / 2 instead.`,
      });
      improvedLines[i] = raw.replace(
        midOverflow[0],
        `${midOverflow[1]} + (${midOverflow[2]} - ${midOverflow[1]}) / 2`
      );
    }

    // 2. Off-by-one <= .length / .size()
    if (/<=\s*[\w.]+\.(length|size\(\))/.test(trimmed) || /<=\s*len\(/.test(trimmed)) {
      issues.push({
        severity: 'bug',
        lineNumber: lineNo,
        title: 'Possible off-by-one boundary (<= length)',
        detail: 'Using <= with array/string length often causes IndexOutOfBoundsException on the final iteration.',
        fixSuggestion: 'Verify whether `< length` is intended for 0-based indexing.',
      });
    }

    // 3. Assignment inside condition (= instead of ==)
    if (/^if\s*\([^=!<>]*[^=!<>]=[^=][^)]*\)/.test(trimmed)) {
      issues.push({
        severity: 'bug',
        lineNumber: lineNo,
        title: 'Assignment inside if-condition',
        detail: 'Single `=` inside an `if (...)` condition assigns a value instead of comparing equality.',
        fixSuggestion: 'Use `==` (or `.equals(...)` for Java objects).',
      });
    }

    // 4. Unnecessary nested loops or linear scan inside loop
    if (loopDepth >= 2 && /^(for|while)\b/.test(trimmed)) {
      issues.push({
        severity: 'optimization',
        lineNumber: lineNo,
        title: 'Nested loop detected (O(n^2) or higher)',
        detail: 'Nested loops scale quadratically on large inputs (e.g., n >= 10^4) and frequently trigger Time Limit Exceeded.',
        fixSuggestion: 'Consider precomputing a HashMap/HashSet, prefix array, or using Two Pointers / Sliding Window to reduce to O(n).',
      });
    }

    if (loopDepth >= 1 && /\.(contains|indexOf|remove)\s*\(/.test(trimmed) && /\b(List|ArrayList|Array)\b/i.test(originalCode) && !hasHash) {
      issues.push({
        severity: 'optimization',
        lineNumber: lineNo,
        title: 'Linear list lookup inside loop',
        detail: 'Calling .contains() or .indexOf() on a List inside a loop takes O(n) per iteration, making the loop O(n^2).',
        fixSuggestion: 'Store elements in a HashSet or HashMap for O(1) average lookup.',
      });
    }

    // 5. Repeated calculation / allocation inside loop
    if (loopDepth >= 1 && /\bnew\s+(ArrayList|HashMap|HashSet|StringBuilder)\b/.test(trimmed)) {
      issues.push({
        severity: 'optimization',
        lineNumber: lineNo,
        title: 'Repeated object allocation inside loop',
        detail: 'Allocating new collections on every loop iteration increases GC pressure and memory overhead.',
        fixSuggestion: 'Allocate once before the loop and `.clear()` or reuse if appropriate.',
      });
    }

    // 6. Common Java-specific pitfalls
    if (isJava) {
      if (/==\s*"[^"]*"/.test(trimmed) || /"[^"]*"\s*==/.test(trimmed)) {
        issues.push({
          severity: 'java_pitfall',
          lineNumber: lineNo,
          title: 'Java String comparison using ==',
          detail: '`==` compares object references in Java rather than string content.',
          fixSuggestion: 'Use `.equals(...)` (e.g., `Objects.equals(a, b)`) for String value comparison.',
        });
      }

      const plusEqMatch = trimmed.match(/^([a-zA-Z_]\w*)\s*\+=\s*(.+)/);
      const isStringPlusEq =
        (plusEqMatch && (stringVars.has(plusEqMatch[1]) || plusEqMatch[2].includes('"'))) ||
        /\bString\s+\w+\s*=\s*\w+\s*\+/.test(trimmed);
      if (loopDepth >= 1 && isStringPlusEq) {
        issues.push({
          severity: 'java_pitfall',
          lineNumber: lineNo,
          title: 'String concatenation inside loop in Java',
          detail: 'Strings are immutable in Java; repeated `+=` inside a loop copies the entire string each time (O(n^2) memory & time).',
          fixSuggestion: 'Use `StringBuilder` and call `.append(...)`, then `.toString()` after the loop.',
        });
      }

      if (/\bInteger\b/.test(originalCode) && /\w+\s*==\s*\w+/.test(trimmed) && !trimmed.includes('null')) {
        issues.push({
          severity: 'java_pitfall',
          lineNumber: lineNo,
          title: 'Watch out for boxed Integer == comparison',
          detail: 'Boxed `Integer` references only cache values -128..127 in Java; larger equal integers fail `==`.',
          fixSuggestion: 'Use `.equals(...)` or unbox to `int` via `.intValue()`.',
        });
      }

      if (/\bArrays\.asList\b/.test(trimmed) && /\.(add|remove)\s*\(/.test(originalCode)) {
        issues.push({
          severity: 'java_pitfall',
          lineNumber: lineNo,
          title: 'UnsupportedOperationException risk with Arrays.asList',
          detail: '`Arrays.asList(...)` returns a fixed-size list that throws when `.add()` or `.remove()` is called.',
          fixSuggestion: 'Wrap with `new ArrayList<>(Arrays.asList(...))` if structural mutation is needed.',
        });
      }
    }

    // Update brace depth after checking line
    for (const ch of trimmed) {
      if (ch === '{') braceDepth += 1;
      else if (ch === '}') {
        braceDepth = Math.max(0, braceDepth - 1);
        while (
          braceDepthAtLoopStart.length > 0 &&
          braceDepth <= braceDepthAtLoopStart[braceDepthAtLoopStart.length - 1]
        ) {
          braceDepthAtLoopStart.pop();
          loopDepth = Math.max(0, loopDepth - 1);
        }
      }
    }
  }

  // Missing return check for non-void Java/C++ functions
  if (
    isJava &&
    /\bpublic\s+(?!void\b)[\w<>[\]]+\s+\w+\s*\(/.test(originalCode) &&
    !/\breturn\b/.test(originalCode)
  ) {
    issues.push({
      severity: 'bug',
      lineNumber: null,
      title: 'Missing return statement',
      detail: 'Non-void method signature detected with no `return` statement.',
      fixSuggestion: 'Ensure every control path returns a value matching the method return type.',
    });
  }

  // Complexity estimation
  let timeComplexity = 'O(n)';
  if (maxLoopDepth >= 2) timeComplexity = `O(n^${maxLoopDepth})`;
  else if (hasSort) timeComplexity = 'O(n log n)';
  else if (maxLoopDepth === 0 && !hasRecursion) timeComplexity = 'O(1)';
  else if (hasRecursion) timeComplexity = 'O(V + E) or O(2^n) depending on branching & memoization';

  let spaceComplexity = 'O(1)';
  if (hasHash || /\bnew\s+\w+\[/.test(originalCode)) {
    spaceComplexity = 'O(n)';
  } else if (hasRecursion) {
    spaceComplexity = 'O(h) recursion stack';
  }

  if (issues.length === 0) {
    qualitySuggestions.push('Code structure is clean with no obvious static anti-patterns.');
  } else {
    qualitySuggestions.push('Address the flagged warnings/optimizations above to harden edge cases and complexity.');
  }
  if (!originalCode.includes('//') && !originalCode.includes('#')) {
    qualitySuggestions.push('Add a brief comment stating the invariant and Time/Space complexity.');
  }

  const lineByLine: CodeLineExplanation[] = lines
    .map((line, idx) => ({
      lineNumber: idx + 1,
      code: line,
      explanation: explainLine(line.trim(), language),
    }))
    .filter((entry) => entry.code.trim().length > 0)
    .slice(0, 60);

  const variableTracking = extractVariables(lines, language);
  const sigMatch = originalCode.match(
    /(?:public|private|protected)?\s*(?:static\s+)?[\w<>[\]]+\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)/
  );
  const derivedParams = sigMatch?.[2]?.trim()
    ? `Input matching (${sigMatch[2].trim()})`
    : `Input matching ${input.problemTitle || 'your function parameters'}`;
  const sampleInput = input.sampleInput?.trim() || derivedParams;

  const hasBug = issues.some((x) => x.severity === 'bug');
  const correctnessVerdict: CodeReviewResult['correctnessVerdict'] = hasBug
    ? 'Potential Bug Detected'
    : issues.length > 0
    ? 'Needs Edge-Case Fixes'
    : 'Likely Correct';

  const correctnessSummary = hasBug
    ? `Detected ${issues.filter((x) => x.severity === 'bug').length} potential bug(s) that could fail compilation or boundary tests.`
    : issues.length > 0
    ? `Logic appears structurally sound, with ${issues.length} optimization/edge-case suggestion(s).`
    : 'No static correctness defects detected across control flow, bounds, or language idioms.';

  const approaches: CodeReviewApproach[] = [
    {
      tier: 'Brute Force',
      name: 'Direct Exhaustive Check',
      summary: 'Check all candidate pairs/subarrays/paths with nested iteration to validate problem rules.',
      timeComplexity: 'O(n^2) or higher',
      spaceComplexity: 'O(1)',
    },
    {
      tier: 'Better',
      name: 'Sorting or Auxiliary Precomputation',
      summary: 'Sort inputs or precompute prefix/auxiliary arrays to eliminate inner linear scans.',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
    },
    {
      tier: 'Optimal',
      name: hasHash ? 'Hash Map / Set Lookup' : maxLoopDepth <= 1 ? 'Single-Pass Invariant' : 'Hash / Sliding Window / DP Optimization',
      summary: 'Maintain state incrementally in a single pass or optimal DP/graph traversal without redundant work.',
      timeComplexity: maxLoopDepth >= 2 ? 'O(n) target' : timeComplexity,
      spaceComplexity,
    },
  ];

  const edgeCases = [
    'Empty input or null head / root reference',
    'Single-element input (n = 1)',
    'Duplicate values or negative integers',
    'Large values approaching 32-bit int limits (10^9)',
  ];

  const improvedHeader =
    issues.length > 0
      ? `// Suggested improvements noted (${issues.length} item(s)):\n` +
        issues.map((iss) => `// - ${iss.title}: ${iss.fixSuggestion}`).join('\n') +
        '\n\n'
      : '// No critical changes needed — clean implementation.\n\n';

  return {
    generatedAt: new Date().toISOString(),
    source: 'static_analyzer',
    language,
    problemTitle: input.problemTitle,
    correctnessVerdict,
    correctnessSummary,
    originalCode,
    improvedCode: improvedHeader + improvedLines.join('\n'),
    timeComplexity,
    spaceComplexity,
    lineByLine,
    variableTracking,
    dryRun: {
      sampleInput,
      steps: [
        `Initialize tracked state variables (${variableTracking.slice(0, 3).map((v) => v.name).join(', ') || 'input pointers'}).`,
        `Execute main control flow (${maxLoopDepth >= 2 ? 'nested loops' : maxLoopDepth === 1 ? 'single loop' : 'direct/recursive pass'}) over sample input.`,
        'Verify boundary exit condition and return value match expected output format.',
      ],
      expectedOutputNote: 'Run 1 empty/minimum input and 1 duplicate/boundary case to confirm output.',
    },
    edgeCases,
    issues,
    qualitySuggestions,
    approaches,
  };
}

export async function reviewCode(input: CodeReviewInput): Promise<CodeReviewResult> {
  const baseline = analyzeStaticCode(input);
  if (!input.code.trim()) {
    return baseline;
  }

  const prompt = `You are a Principal Software Engineer reviewing ${input.language} DSA code${
    input.problemTitle ? ` specifically for "${input.problemTitle}"` : ''
  }.
Analyze correctness, complexity, edge cases, unnecessary loops, repeated calculations, overflow, memory waste, and Java pitfalls.
CRITICAL RULES:
- Review ONLY the exact Submitted Code below. Never invent or substitute code from a different problem or algorithm.
- Keep originalCode unchanged; improvedCode MUST keep the exact same method/function signature and fix only bugs/inefficiencies inside the submitted logic.

Code:
\`\`\`${input.language}
${input.code.slice(0, 4200)}
\`\`\`

Return strict JSON matching:
{
  "correctnessVerdict": "Likely Correct" | "Needs Edge-Case Fixes" | "Potential Bug Detected",
  "correctnessSummary": "concise summary",
  "improvedCode": "clean improved version keeping exact method signature & problem logic",
  "timeComplexity": "O(...)",
  "spaceComplexity": "O(...)",
  "dryRun": { "sampleInput": "...", "steps": ["..."], "expectedOutputNote": "..." },
  "edgeCases": ["..."],
  "issues": [{ "severity": "bug"|"warning"|"optimization"|"java_pitfall", "lineNumber": 1, "title": "...", "detail": "...", "fixSuggestion": "..." }],
  "qualitySuggestions": ["..."],
  "approaches": [
    { "tier": "Brute Force", "name": "...", "summary": "...", "timeComplexity": "...", "spaceComplexity": "..." },
    { "tier": "Better", "name": "...", "summary": "...", "timeComplexity": "...", "spaceComplexity": "..." },
    { "tier": "Optimal", "name": "...", "summary": "...", "timeComplexity": "...", "spaceComplexity": "..." }
  ]
}`;

  const parsed = await callGeminiJson<Partial<CodeReviewResult>>({
    prompt,
    temperature: 0.2,
    maxOutputTokens: 1300,
    cacheKey: hashPromptKey(
      'review-v2',
      `${input.language}:${input.problemTitle || ''}:${input.sampleInput || ''}:${input.code}`
    ),
    ttlMs: 20 * 60 * 1000,
  });

  if (!parsed || typeof parsed.correctnessSummary !== 'string') {
    return baseline;
  }

  const candidateImproved =
    typeof parsed.improvedCode === 'string' && parsed.improvedCode.trim()
      ? parsed.improvedCode
      : '';

  return {
    ...baseline,
    source: 'gemini',
    correctnessVerdict: parsed.correctnessVerdict || baseline.correctnessVerdict,
    correctnessSummary: parsed.correctnessSummary || baseline.correctnessSummary,
    originalCode: input.code,
    improvedCode:
      candidateImproved && isImprovedCodeAligned(input.code, candidateImproved)
        ? candidateImproved
        : baseline.improvedCode,
    timeComplexity: parsed.timeComplexity || baseline.timeComplexity,
    spaceComplexity: parsed.spaceComplexity || baseline.spaceComplexity,
    dryRun: parsed.dryRun?.steps?.length ? parsed.dryRun : baseline.dryRun,
    edgeCases: parsed.edgeCases?.length ? parsed.edgeCases : baseline.edgeCases,
    issues: Array.isArray(parsed.issues) ? parsed.issues : baseline.issues,
    qualitySuggestions: parsed.qualitySuggestions?.length
      ? parsed.qualitySuggestions
      : baseline.qualitySuggestions,
    approaches: parsed.approaches?.length ? parsed.approaches : baseline.approaches,
    generatedAt: new Date().toISOString(),
  };
}

export function isImprovedCodeAligned(originalCode: string, improvedCode: string): boolean {
  const fnMatch = originalCode.match(
    /(?:public|private|protected)?\s*(?:static\s+)?[\w<>[\]]+\s+([a-zA-Z_]\w*)\s*\(|def\s+([a-zA-Z_]\w*)\s*\(|function\s+([a-zA-Z_]\w*)\s*\(/
  );
  const fnName = fnMatch?.[1] || fnMatch?.[2] || fnMatch?.[3];
  if (fnName && !new RegExp(`\\b${fnName}\\b`).test(improvedCode)) {
    return false;
  }

  const origTokens = new Set(
    originalCode
      .toLowerCase()
      .split(/[^a-z0-9_]+/)
      .filter((t) => t.length >= 3)
  );
  if (origTokens.size === 0) return true;
  const impTokens = new Set(
    improvedCode
      .toLowerCase()
      .split(/[^a-z0-9_]+/)
      .filter((t) => t.length >= 3)
  );
  let overlap = 0;
  for (const t of origTokens) {
    if (impTokens.has(t)) overlap++;
  }
  return overlap / origTokens.size >= 0.25;
}
