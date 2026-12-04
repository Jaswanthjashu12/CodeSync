import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeTopicStats, parseSubmissionCalendar } from './leetcodeClient.js';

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
