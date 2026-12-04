import assert from 'node:assert/strict';
import test from 'node:test';
import { buildCompanyPrepProfiles } from './companyPrep.js';
import { evaluateMockInterview, startMockInterviewSession } from './mockInterview.js';
import { computePlacementReadiness } from './readinessAnalyzer.js';

test('buildCompanyPrepProfiles tracks solved progress across all 9 target companies', () => {
  const companies = buildCompanyPrepProfiles({
    solvedSlugs: ['two-sum', 'add-two-numbers', 'lru-cache'],
  });
  assert.ok(companies.length >= 9);
  for (const name of ['Google', 'Amazon', 'Microsoft', 'Adobe', 'Flipkart', 'TCS', 'Infosys', 'Accenture', 'Cognizant']) {
    assert.ok(companies.some((c) => c.name === name));
  }
  const amazon = companies.find((c) => c.name === 'Amazon');
  assert.ok(amazon && amazon.solvedCount >= 2);
});

test('mockInterview evaluates code + explanation and includes non-employer disclaimer', async () => {
  const question = await startMockInterviewSession({
    company: 'Amazon',
    difficulty: 'Easy',
  });
  assert.ok(question.title);

  const report = await evaluateMockInterview({
    question,
    code: `class Solution {
  public int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> map = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
      int comp = target - nums[i];
      if (map.containsKey(comp)) return new int[]{map.get(comp), i};
      map.put(nums[i], i);
    }
    return new int[0];
  }
}`,
    language: 'java',
    explanation: 'Use a HashMap to achieve O(n) time and O(n) space complexity, checking empty/negative edge cases.',
    hintsUsed: 0,
  });

  assert.ok(report.overallScore >= 70);
  assert.ok(report.communicationScore >= 70);
  assert.ok(report.disclaimer.includes('not equivalent to a real employer'));
});

test('computePlacementReadiness explains all 8 factors and never guarantees placement', () => {
  const readiness = computePlacementReadiness({
    leetcode: null,
    attempts: [],
    mockInterviews: [],
    syncedCount: 0,
  });

  assert.equal(readiness.factors.length, 8);
  assert.ok(readiness.factors.every((f) => Boolean(f.formulaExplanation)));
  assert.ok(readiness.disclaimer.includes('never guarantee placement'));
});
