import assert from 'node:assert/strict';
import test from 'node:test';
import type { LeetCodeProblemDetails } from '../types/index.js';
import { generateProgressiveHints } from './hintEngine.js';

test('generateProgressiveHints builds 6 progressive levels without dumping solution in Hint 1-3', async () => {
  const details: LeetCodeProblemDetails = {
    questionId: '1',
    questionFrontendId: '1',
    title: 'Two Sum',
    titleSlug: 'two-sum',
    difficulty: 'Easy',
    topicTags: [
      { name: 'Array', slug: 'array' },
      { name: 'Hash Table', slug: 'hash-table' },
    ],
    url: 'https://leetcode.com/problems/two-sum/',
    contentHtml:
      '<p>Given an array of integers nums and an integer target, return indices of the two numbers.</p>' +
      '<p><strong>Constraints:</strong></p><ul><li>2 &lt;= nums.length &lt;= 10^4</li></ul>',
    hints: ['Use a hash map to store value to index mappings.'],
    isPaidOnly: false,
  };

  const res = await generateProgressiveHints(details);
  assert.equal(res.hints.length, 6);
  assert.equal(res.hints[0].level, 1);
  assert.equal(res.hints[5].level, 6);
  assert.equal(res.hints[4].isCode, true);
  assert.ok(!res.hints[0].content.includes('function solve'));
});
