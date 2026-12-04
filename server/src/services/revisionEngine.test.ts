import assert from 'node:assert/strict';
import test from 'node:test';
import type { ProblemAttemptTelemetry } from '../types/index.js';
import { applyRevisionOutcome, buildRevisionPlan } from './revisionEngine.js';

test('buildRevisionPlan seeds failed & hint-assisted problems and advances 1->3->7->14->30 on independent solve', () => {
  const attempts: ProblemAttemptTelemetry[] = [
    {
      titleSlug: 'coin-change',
      title: 'Coin Change',
      difficulty: 'Medium',
      topicTags: ['Dynamic Programming'],
      totalAttempts: 2,
      failedAttempts: 1,
      errorTypes: ['Wrong Answer', 'Accepted'],
      maxHintLevelUsed: 4,
      solved: true,
      solvedIndependently: false,
      lastOutcome: 'Accepted',
      lastAttemptAt: '2026-12-01T10:00:00.000Z',
    },
  ];

  const plan = buildRevisionPlan({
    existingItems: [],
    attempts,
    leetcode: null,
    nowIso: '2026-12-03T10:00:00.000Z',
  });

  const item = plan.items.find((i) => i.titleSlug === 'coin-change');
  assert.ok(item);
  assert.equal(item.intervalDays, 1);
  assert.equal(item.reason, 'wrong_submission');

  const step1 = applyRevisionOutcome(item, true, '2026-12-03T10:00:00.000Z');
  assert.equal(step1.intervalDays, 3);
  const step2 = applyRevisionOutcome(step1, true, '2026-12-06T10:00:00.000Z');
  assert.equal(step2.intervalDays, 7);
  const step3 = applyRevisionOutcome(step2, true, '2026-12-13T10:00:00.000Z');
  assert.equal(step3.intervalDays, 14);
  const step4 = applyRevisionOutcome(step3, true, '2026-12-27T10:00:00.000Z');
  assert.equal(step4.intervalDays, 30);

  // Failing/using hints resets interval to 1 day
  const reset = applyRevisionOutcome(step4, false, '2027-01-26T10:00:00.000Z');
  assert.equal(reset.intervalDays, 1);
  assert.equal(reset.repetitionCount, 0);
});
