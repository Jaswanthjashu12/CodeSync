import assert from 'node:assert/strict';
import test from 'node:test';
import { reviewCode } from './codeReviewer.js';

test('reviewCode detects Java pitfalls, midpoint overflow, nested loops, and preserves original code', async () => {
  const buggyJava = `public class Solution {
  public int solve(int[] nums, String target) {
    String res = "";
    int mid = (0 + nums.length) / 2;
    for (int i = 0; i <= nums.length; i++) {
      for (int j = 0; j < nums.length; j++) {
        if (target == "ok") {
          res += nums[i];
        }
      }
    }
    return mid;
  }
}`;

  const result = await reviewCode({
    code: buggyJava,
    language: 'java',
    problemTitle: 'Sample Problem',
  });

  assert.equal(result.originalCode, buggyJava);
  assert.notEqual(result.improvedCode, buggyJava);
  assert.ok(result.issues.some((i) => i.title.includes('overflow')));
  assert.ok(result.issues.some((i) => i.title.includes('Nested loop')));
  assert.ok(result.issues.some((i) => i.title.includes('String comparison using ==')));
  assert.ok(result.issues.some((i) => i.title.includes('String concatenation')));
  assert.ok(result.issues.some((i) => i.title.includes('off-by-one')));
  assert.equal(result.approaches.length, 3);
  assert.ok(result.lineByLine.length > 5);
  assert.ok(result.variableTracking.some((v) => v.name === 'mid'));
});
