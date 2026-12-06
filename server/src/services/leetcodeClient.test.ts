import assert from 'node:assert/strict';
import test from 'node:test';
import {
  filterSolvedProblemsByTag,
  matchesProblemTag,
  normalizeTopicStats,
  parseSubmissionCalendar,
} from './leetcodeClient.js';

test('normalizeTopicStats deduplicates slugs, sanitizes negative counts, and sorts descending', () => {
  const result = normalizeTopicStats({
    fundamental: [
      { tagName: 'Array', tagSlug: 'array', problemsSolved: 18 },
      { tagName: 'String', tagSlug: 'string', problemsSolved: -4 },
    ],
    intermediate: [
      { tagName: 'Array', tagSlug: 'ARRAY', problemsSolved: 22 },
      { tagName: 'Hash Table', tagSlug: 'hash-table', problemsSolved: 15 },
    ],
  });

  assert.equal(result.length, 3);
  assert.equal(result[0].tagSlug, 'array');
  assert.equal(result[0].problemsSolved, 22);
  assert.equal(result[1].tagSlug, 'hash-table');
  assert.equal(result[2].problemsSolved, 0);
});

test('parseSubmissionCalendar handles valid, malformed, and out-of-range timestamps gracefully', () => {
  const bad = parseSubmissionCalendar('{not-valid-json');
  assert.equal(bad.ok, false);
  assert.deepEqual(bad.dailyActivity, []);

  const valid = parseSubmissionCalendar(
    JSON.stringify({
      '1704067200': 2,
      '1704067260': 3,
      invalid: 5,
      '-10': 2,
    })
  );
  assert.equal(valid.ok, true);
  assert.equal(valid.dailyActivity.length, 1);
  assert.equal(valid.dailyActivity[0].count, 5);
});

test('matchesProblemTag and filterSolvedProblemsByTag filter and sort solved problems cleanly', async () => {
  assert.equal(
    matchesProblemTag(
      [
        { name: 'Two Pointers', slug: 'two-pointers' },
        { name: 'Array', slug: 'array' },
      ],
      'two-pointers',
      'Two Pointers'
    ),
    true
  );
  assert.equal(matchesProblemTag(['Dynamic Programming'], 'two-pointers', 'Two Pointers'), false);

  const mockDb: Record<string, { id: string; title: string; difficulty: 'Easy' | 'Medium' | 'Hard'; tags: Array<{ name: string; slug: string }> }> = {
    '3sum': {
      id: '15',
      title: '3Sum',
      difficulty: 'Medium',
      tags: [{ name: 'Two Pointers', slug: 'two-pointers' }, { name: 'Array', slug: 'array' }],
    },
    'valid-palindrome': {
      id: '125',
      title: 'Valid Palindrome',
      difficulty: 'Easy',
      tags: [{ name: 'Two Pointers', slug: 'two-pointers' }, { name: 'String', slug: 'string' }],
    },
    'two-sum': {
      id: '1',
      title: 'Two Sum',
      difficulty: 'Easy',
      tags: [{ name: 'Array', slug: 'array' }, { name: 'Hash Table', slug: 'hash-table' }],
    },
  };

  const filtered = await filterSolvedProblemsByTag({
    solvedSlugs: ['valid-palindrome', 'two-sum', '3sum', '3sum'],
    tagSlug: 'two-pointers',
    tagName: 'Two Pointers',
    resolveMeta: async (slug) => {
      const item = mockDb[slug];
      if (!item) return null;
      return {
        questionId: item.id,
        questionFrontendId: item.id,
        title: item.title,
        titleSlug: slug,
        difficulty: item.difficulty,
        topicTags: item.tags,
        url: `https://leetcode.com/problems/${slug}/`,
      };
    },
  });

  assert.deepEqual(
    filtered.map((p) => p.titleSlug),
    ['3sum', 'valid-palindrome']
  );
});
