import type { GitHubIntelligenceReport } from '../types/index.js';

export interface GitHubCommitSummary {
  sha: string;
  message: string;
  repo: string;
  date: string;
  url: string;
}

const CODE_EXTENSIONS = new Set([
  'java',
  'py',
  'cpp',
  'cc',
  'c',
  'js',
  'ts',
  'go',
  'rs',
  'kt',
  'cs',
  'rb',
  'swift',
]);

function extractSolutionKey(filePath: string): { key: string; followsNaming: boolean; ext: string } {
  const filename = filePath.split('/').pop() ?? filePath;
  const dotIdx = filename.lastIndexOf('.');
  const ext = dotIdx > 0 ? filename.slice(dotIdx + 1).toLowerCase() : '';
  const stem = (dotIdx > 0 ? filename.slice(0, dotIdx) : filename).toLowerCase();
  const followsNaming = /^\d{3,4}-[a-z0-9-]+$/.test(stem);
  const normalizedSlug = stem.replace(/^\d{1,4}[-_]+/, '');
  return {
    key: normalizedSlug || stem,
    followsNaming,
    ext,
  };
}

export function analyzeGitHubRepository(params: {
  repoFullName: string;
  readmeContent: string | null;
  treePaths: string[];
  commits: GitHubCommitSummary[];
  nowMs?: number;
}): GitHubIntelligenceReport {
  const nowMs = params.nowMs ?? Date.now();
  const readmeRaw = params.readmeContent ?? '';
  const readmeExists = Boolean(params.readmeContent && readmeRaw.trim().length > 0);
  const readmeLower = readmeRaw.toLowerCase();
  const hasTitle = /^#\s+\S+/m.test(readmeRaw);
  const hasStructureSection =
    readmeLower.includes('structure') ||
    readmeLower.includes('topic') ||
    readmeLower.includes('table') ||
    readmeLower.includes('| problem') ||
    readmeLower.includes('##');
  const hasComplexityNotes =
    readmeLower.includes('complexity') ||
    readmeLower.includes('o(n)') ||
    readmeLower.includes('time') ||
    readmeLower.includes('approach');

  let readmeScore = 0;
  if (readmeExists) readmeScore += 8;
  if (hasTitle) readmeScore += 5;
  if (hasStructureSection) readmeScore += 6;
  if (hasComplexityNotes) readmeScore += 4;
  if (readmeRaw.length >= 250) readmeScore += 2;
  readmeScore = Math.min(25, readmeScore);

  const codeFiles = params.treePaths.filter((p) => {
    const ext = p.includes('.') ? p.split('.').pop()?.toLowerCase() ?? '' : '';
    return CODE_EXTENSIONS.has(ext);
  });

  const topicFolderSet = new Set<string>();
  const extCounts: Record<string, number> = {};
  const keyToPaths: Record<string, string[]> = {};
  let namingMatches = 0;

  for (const filePath of codeFiles) {
    const parts = filePath.split('/').filter(Boolean);
    if (parts.length >= 2) {
      // Capture immediate parent topic folder (ignoring generic root like LeetCode)
      const folder = parts[parts.length - 2];
      if (folder && folder.toLowerCase() !== 'leetcode' && folder.toLowerCase() !== 'src') {
        topicFolderSet.add(folder);
      }
    }

    const { key, followsNaming, ext } = extractSolutionKey(filePath);
    if (followsNaming) namingMatches += 1;
    if (ext) {
      extCounts[ext] = (extCounts[ext] ?? 0) + 1;
    }
    if (key) {
      if (!keyToPaths[key]) keyToPaths[key] = [];
      keyToPaths[key].push(filePath);
    }
  }

  const duplicateSolutions = Object.entries(keyToPaths)
    .filter(([, paths]) => paths.length > 1)
    .map(([key, paths]) => ({ key, paths }))
    .sort((a, b) => b.paths.length - a.paths.length)
    .slice(0, 15);

  const namingConventionRate =
    codeFiles.length > 0 ? Math.round((namingMatches / codeFiles.length) * 100) : 0;

  const byExtension = Object.entries(extCounts)
    .map(([extension, count]) => ({ extension, count }))
    .sort((a, b) => b.count - a.count);

  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  let commitsLast7Days = 0;
  let commitsPrevious7Days = 0;
  const activeDaysSet = new Set<string>();

  for (const c of params.commits) {
    const ts = new Date(c.date).getTime();
    if (Number.isNaN(ts)) continue;
    const ageMs = nowMs - ts;
    if (ageMs >= 0 && ageMs <= sevenDaysMs) {
      commitsLast7Days += 1;
      activeDaysSet.add(new Date(ts).toISOString().slice(0, 10));
    } else if (ageMs > sevenDaysMs && ageMs <= sevenDaysMs * 2) {
      commitsPrevious7Days += 1;
    }
  }

  const activeDaysLast7 = activeDaysSet.size;
  let trendLabel = 'Steady';
  if (commitsLast7Days === 0) {
    trendLabel = 'Inactive (0 commits in 7d)';
  } else if (commitsLast7Days > commitsPrevious7Days) {
    trendLabel = `Accelerating (+${commitsLast7Days - commitsPrevious7Days} vs prior week)`;
  } else if (commitsLast7Days < commitsPrevious7Days) {
    trendLabel = `Slowing (-${commitsPrevious7Days - commitsLast7Days} vs prior week)`;
  }

  const orgScore = Math.min(
    35,
    (codeFiles.length > 0 ? 12 : 0) +
      Math.min(13, topicFolderSet.size * 3) +
      Math.round((namingConventionRate / 100) * 10)
  );
  const dupPenalty = Math.min(15, duplicateSolutions.length * 4);
  const dupScore = Math.max(0, 15 - dupPenalty);
  const activityScore = Math.min(25, commitsLast7Days * 4 + activeDaysLast7 * 2);

  const qualityScore = Math.min(100, readmeScore + orgScore + dupScore + activityScore);

  const documentationSuggestions: string[] = [];
  if (!readmeExists) {
    documentationSuggestions.push(
      'Create a root README.md explaining the repository goal, setup, and topic folder structure.'
    );
  } else {
    if (!hasTitle) {
      documentationSuggestions.push('Add a clear H1 project title (# LeetCode DSA Solutions) to README.md.');
    }
    if (!hasStructureSection) {
      documentationSuggestions.push(
        'Add a topic index / folder structure table in README.md so recruiters can navigate solutions quickly.'
      );
    }
    if (!hasComplexityNotes) {
      documentationSuggestions.push(
        'Document time and space complexity conventions or solution header summaries in README.md.'
      );
    }
  }
  if (duplicateSolutions.length > 0) {
    documentationSuggestions.push(
      `Review ${duplicateSolutions.length} duplicate problem slug(s) across folders (${duplicateSolutions
        .slice(0, 3)
        .map((d) => d.key)
        .join(', ')}) and consolidate into one canonical topic folder.`
    );
  }
  if (namingConventionRate < 70 && codeFiles.length > 0) {
    documentationSuggestions.push(
      'Use consistent numbered slug filenames (e.g. 0001-two-sum.java) inside topic folders to keep chronological & slug ordering clean.'
    );
  }
  if (documentationSuggestions.length === 0) {
    documentationSuggestions.push(
      'Repository documentation and topic structure look strong. Consider adding short intuition notes for Hard problems.'
    );
  }

  const qualityHighlights: string[] = [
    `${codeFiles.length} solution file(s) detected across ${topicFolderSet.size} topic folder(s).`,
    `${namingConventionRate}% follow numbered LeetCode slug naming (e.g. 0001-two-sum.ext).`,
    duplicateSolutions.length === 0
      ? 'Zero duplicate problem slugs detected across repository paths.'
      : `${duplicateSolutions.length} potential duplicate problem slug(s) flagged for cleanup.`,
    `Weekly activity: ${commitsLast7Days} commit(s) across ${activeDaysLast7} active day(s) in the last 7 days.`,
  ];

  return {
    generatedAt: new Date(nowMs).toISOString(),
    repoFullName: params.repoFullName,
    qualityScore,
    readmeStatus: {
      exists: readmeExists,
      length: readmeRaw.length,
      hasTitle,
      hasStructureSection,
      hasComplexityNotes,
      score: readmeScore,
      summary: readmeExists
        ? `README.md found (${readmeRaw.length} chars, score ${readmeScore}/25).`
        : 'No README.md found at repository root (0/25).',
    },
    organization: {
      totalSolutionFiles: codeFiles.length,
      topicFolders: Array.from(topicFolderSet).sort(),
      namingConventionRate,
      byExtension,
    },
    duplicateSolutions,
    weeklyProgressReport: {
      commitsLast7Days,
      commitsPrevious7Days,
      activeDaysLast7,
      trendLabel,
      summary: `${commitsLast7Days} commit(s) this week vs ${commitsPrevious7Days} last week across ${activeDaysLast7} active day(s).`,
    },
    documentationSuggestions,
    qualityHighlights,
  };
}
