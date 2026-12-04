import assert from 'node:assert/strict';
import test from 'node:test';
import type { LeetCodeProfileData, ProblemAttemptTelemetry } from '../types/index.js';
import { analyzeDSAIntelligence } from './dsaIntelligence.js';

test('analyzeDSAIntelligence incorporates accuracy, hint dependency, and depth into mastery scores', () => {
  const profile: LeetCodeProfileData = {
    username: 'test_user',
    realName: 'Test',
    avatar: null,
    ranking: 100000,
    reputation: 0,
    totalSolved: 40,
    easySolved: 30,
    mediumSolved: 9,
    hardSolved: 1,
    totalQuestions: { all: 3000, easy: 800, medium: 1600, hard: 600 },
    streak: 5,
    totalActiveDays: 20,
    topics: [
      { tagName: 'Array', tagSlug: 'array', problemsSolved: 22, category: 'fundamental' },
      { tagName: 'Sliding Window', tagSlug: 'sliding-window', problemsSolved: 2, category: 'intermediate' },
    ],
    recentSubmissions: [],
    contest: null,
    dailyActivity: [],
    availability: {
      profile: true,
      submissions: true,
      topics: true,
      contest: false,
      calendar: true,
      notes: [],
    },
    fetchedAt: new Date().toISOString(),
  };

  const attempts: ProblemAttemptTelemetry[] = [
    {
      titleSlug: 'longest-substring-without-repeating-characters',
      title: 'Longest Substring Without Repeating Characters',
      difficulty: 'Medium',
      topicTags: ['Sliding Window', 'Hash Table'],
      totalAttempts: 4,
      failedAttempts: 3,
      errorTypes: ['Time Limit Exceeded', 'Time Limit Exceeded', 'Wrong Answer', 'Accepted'],
      maxHintLevelUsed: 5,
      solved: true,
      solvedIndependently: false,
      lastOutcome: 'Accepted',
      lastAttemptAt: new Date().toISOString(),
    },
  ];

  const report = analyzeDSAIntelligence({ leetcode: profile, attempts, syncedCount: 5 });
  assert.ok(report.hintDependencyIndex > 50);
  assert.equal(report.independenceScore, 0);
  assert.ok(report.repeatedMistakePatterns.some((m) => m.errorType === 'Time Limit Exceeded'));

  const arrayTopic = report.topicMastery.find((t) => t.topic === 'Array');
  const swTopic = report.topicMastery.find((t) => t.topic === 'Sliding Window');
  assert.ok(arrayTopic && swTopic);
  assert.ok(arrayTopic.masteryScore > swTopic.masteryScore);
});
