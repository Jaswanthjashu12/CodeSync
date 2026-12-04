import assert from 'node:assert/strict';
import test from 'node:test';
import type { LeetCodeProblemDetails } from '../types/index.js';
import { extractProblemParts, generateProblemGuide, htmlToPlainText } from './problemCoach.js';

test('htmlToPlainText and extractProblemParts extract summary and constraints cleanly', () => {
  const html =
    '<p>Given an array of integers <code>nums</code> and an integer <code>target</code>, return indices of the two numbers.</p>' +
    '<p><strong>Example 1:</strong></p><pre>Input: nums = [2,7,11,15], target = 9</pre>' +
    '<p><strong>Constraints:</strong></p><ul><li>2 &lt;= nums.length &lt;= 10<sup>4</sup></li><li>-10<sup>9</sup> &lt;= nums[i] &lt;= 10<sup>9</sup></li></ul>';

  const plain = htmlToPlainText(html);
  const parts = extractProblemParts(plain);

  assert.ok(parts.summary.includes('Given an array of integers nums'));
  assert.ok(!parts.summary.includes('Example 1'));
  assert.equal(parts.examples.length, 1);
  assert.ok(parts.examples[0].includes('target = 9'));
  assert.equal(parts.constraints.length, 2);
  assert.ok(parts.constraints[0].includes('10^4'));
});

test('generateProblemGuide builds structured approach and edge cases for topic tags', async () => {
  const details: LeetCodeProblemDetails = {
    questionId: '2',
    questionFrontendId: '2',
    title: 'Add Two Numbers',
    titleSlug: 'add-two-numbers',
    difficulty: 'Medium',
    topicTags: [
      { name: 'Linked List', slug: 'linked-list' },
      { name: 'Math', slug: 'math' },
    ],
    url: 'https://leetcode.com/problems/add-two-numbers/',
    contentHtml:
      '<p>You are given two non-empty linked lists representing two non-negative integers.</p>' +
      '<p><strong>Constraints:</strong></p><ul><li>1 &lt;= list length &lt;= 100</li></ul>',
    hints: ['Traverse both lists with a carry variable.'],
    isPaidOnly: false,
  };

  const guide = await generateProblemGuide(details);
  assert.equal(guide.titleSlug, 'add-two-numbers');
  assert.equal(guide.source, 'pattern_analyzer');
  assert.ok(guide.approaches.some((a) => a.name.includes('Dummy Node')));
  assert.equal(guide.hints.length, 1);
  assert.ok(guide.edgeCases.length >= 2);
});
