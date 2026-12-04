import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeGitHubRepository } from './githubIntelligence.js';

test('analyzeGitHubRepository checks README completeness, DSA organization, duplicates, and weekly progress', () => {
  const now = Date.parse('2026-12-03T12:00:00Z');
  const report = analyzeGitHubRepository({
    repoFullName: 'alice/leetcode-solutions',
    readmeContent:
      '# LeetCode DSA Solutions\n\n## Topic Structure\nOrganized by topic folder.\n\n## Complexity Notes\nIncludes time and space complexity.\n' +
      ' '.repeat(140),
    treePaths: [
      'LeetCode/Array/0001-two-sum.java',
      'LeetCode/HashTable/0001-two-sum.py',
      'LeetCode/DynamicProgramming/0198-house-robber.java',
      'LeetCode/Graph/0200-number-of-islands.java',
      'README.md',
    ],
    commits: [
      {
        sha: 'abc1234',
        message: 'Solve Two Sum',
        repo: 'alice/leetcode-solutions',
        date: '2026-12-02T10:00:00Z',
        url: 'https://github.com/alice/leetcode-solutions/commit/abc1234',
      },
      {
        sha: 'def5678',
        message: 'Solve House Robber',
        repo: 'alice/leetcode-solutions',
        date: '2026-12-01T10:00:00Z',
        url: 'https://github.com/alice/leetcode-solutions/commit/def5678',
      },
      {
        sha: 'ghi9012',
        message: 'Earlier commit',
        repo: 'alice/leetcode-solutions',
        date: '2026-11-22T10:00:00Z',
        url: 'https://github.com/alice/leetcode-solutions/commit/ghi9012',
      },
    ],
    nowMs: now,
  });

  assert.equal(report.readmeStatus.exists, true);
  assert.equal(report.readmeStatus.score, 25);
  assert.equal(report.organization.totalSolutionFiles, 4);
  assert.equal(report.organization.namingConventionRate, 100);
  assert.ok(report.organization.topicFolders.includes('DynamicProgramming'));
  assert.equal(report.duplicateSolutions.length, 1);
  assert.equal(report.duplicateSolutions[0].key, 'two-sum');
  assert.equal(report.weeklyProgressReport.commitsLast7Days, 2);
  assert.equal(report.weeklyProgressReport.commitsPrevious7Days, 1);
  assert.equal(report.weeklyProgressReport.activeDaysLast7, 2);
  assert.ok(report.qualityScore >= 70);
});
