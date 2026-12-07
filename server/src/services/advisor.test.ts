import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanSearchQuery, runCoachAgent, searchCurriculumAndProblems } from './coachAgent.js';
import { answerCoachQuestion, generateRecommendations } from './advisor.js';
import type { LeetCodeProfileData } from '../types/index.js';

test('generateRecommendations returns onboarding guidance when leetcode is null', async () => {
  const result = await generateRecommendations({
    leetcode: null,
    github: { connected: false },
  });

  assert.equal(result.source, 'analytical_engine');
  assert.equal(result.readinessScore, null);
  assert.ok(result.recommendations.length >= 2);
});

test('generateRecommendations identifies easy-heavy ratio and topic gaps from real profile data', async () => {
  const sampleProfile: LeetCodeProfileData = {
    username: 'sample_dev',
    realName: 'Sample Dev',
    avatar: null,
    ranking: 150000,
    reputation: 10,
    totalSolved: 50,
    easySolved: 42,
    mediumSolved: 7,
    hardSolved: 1,
    totalQuestions: { all: 3200, easy: 800, medium: 1700, hard: 700 },
    streak: 2,
    totalActiveDays: 18,
    topics: [
      { tagName: 'Array', tagSlug: 'array', problemsSolved: 30, category: 'fundamental' },
      { tagName: 'String', tagSlug: 'string', problemsSolved: 15, category: 'fundamental' },
    ],
    recentSubmissions: [
      {
        id: '1',
        title: 'Two Sum',
        titleSlug: 'two-sum',
        timestamp: 1700000000,
        lang: 'python3',
        statusDisplay: 'Accepted',
        url: 'https://leetcode.com/problems/two-sum/',
      },
    ],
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

  const result = await generateRecommendations({
    leetcode: sampleProfile,
    github: { connected: true, login: 'sample_dev', syncedSolutionsCount: 0 },
  });

  assert.equal(result.source, 'analytical_engine');
  assert.ok(typeof result.readinessScore === 'number');
  assert.equal(result.readinessBreakdown?.length, 4);
  assert.equal(result.skillRadar?.length, 6);
  assert.equal(result.weeklyPlan?.length, 4);
  assert.ok((result.practiceSuggestions?.length ?? 0) > 0);
  assert.ok(result.recommendations.some((r) => r.id === 'shift-to-medium'));
  assert.ok(result.recommendations.some((r) => r.id === 'topic-gaps'));

  const chat = await answerCoachQuestion({
    question: 'Explain my readiness score',
    input: {
      leetcode: sampleProfile,
      github: { connected: true, login: 'sample_dev', syncedSolutionsCount: 0 },
    },
  });
  assert.equal(chat.source, 'analytical_engine');
  assert.ok(chat.reply.includes('Readiness Index'));
});

test('Readiness Index rewards balanced Medium/Hard profiles above Easy-heavy profiles and excludes solved attempts from suggestions', async () => {
  const baseTopics = [
    { tagName: 'Array', tagSlug: 'array', problemsSolved: 25, category: 'fundamental' as const },
    { tagName: 'Dynamic Programming', tagSlug: 'dynamic-programming', problemsSolved: 15, category: 'advanced' as const },
    { tagName: 'Graph', tagSlug: 'graph', problemsSolved: 10, category: 'intermediate' as const },
  ];
  const easyHeavy = await generateRecommendations({
    leetcode: {
      username: 'easy_heavy',
      realName: null,
      avatar: null,
      ranking: null,
      reputation: null,
      totalSolved: 80,
      easySolved: 72,
      mediumSolved: 7,
      hardSolved: 1,
      totalQuestions: { all: 3000, easy: 800, medium: 1500, hard: 700 },
      streak: 5,
      totalActiveDays: 20,
      topics: [{ tagName: 'Array', tagSlug: 'array', problemsSolved: 50, category: 'fundamental' }],
      recentSubmissions: [],
      contest: null,
      dailyActivity: [],
      availability: { profile: true, submissions: true, topics: true, contest: false, calendar: true, notes: [] },
      fetchedAt: new Date().toISOString(),
    },
    github: { connected: false },
  });

  const balanced = await generateRecommendations({
    leetcode: {
      username: 'balanced_dev',
      realName: null,
      avatar: null,
      ranking: null,
      reputation: null,
      totalSolved: 80,
      easySolved: 20,
      mediumSolved: 48,
      hardSolved: 12,
      totalQuestions: { all: 3000, easy: 800, medium: 1500, hard: 700 },
      streak: 5,
      totalActiveDays: 20,
      topics: baseTopics,
      recentSubmissions: [],
      contest: null,
      dailyActivity: [],
      availability: { profile: true, submissions: true, topics: true, contest: false, calendar: true, notes: [] },
      fetchedAt: new Date().toISOString(),
    },
    github: { connected: false },
    attempts: [
      {
        titleSlug: 'coin-change',
        title: 'Coin Change',
        difficulty: 'Medium',
        topicTags: ['Dynamic Programming'],
        totalAttempts: 1,
        failedAttempts: 0,
        errorTypes: [],
        maxHintLevelUsed: 0,
        solved: true,
        solvedIndependently: true,
        lastOutcome: 'Accepted',
        lastAttemptAt: new Date().toISOString(),
      },
    ],
  });

  assert.ok((balanced.readinessScore ?? 0) > (easyHeavy.readinessScore ?? 0));
  assert.ok(!(balanced.practiceSuggestions ?? []).some((s) => s.titleSlug === 'coin-change'));
});

test('AI Search Agent resolves curriculum days, DSA concepts, and open web queries cleanly', async () => {
  assert.equal(cleanSearchQuery('What is the CAP theorem?'), 'CAP theorem');

  const dayMatch = searchCurriculumAndProblems('Explain Day 38 Monotonic Stack');
  assert.equal(dayMatch.days[0]?.day, 38);
  assert.equal(dayMatch.problems[0]?.titleSlug, 'daily-temperatures');

  const baseline = await generateRecommendations({
    leetcode: null,
    github: { connected: false },
  });

  const webResp = await runCoachAgent({
    question: 'What is CAP theorem?',
    baseline,
    snapshot: { leetcode: null, github: { connected: false } },
    searchWebFn: async () => [
      {
        title: 'CAP theorem',
        url: 'https://en.wikipedia.org/wiki/CAP_theorem',
        snippet: 'States that any distributed data store can provide at most two of Consistency, Availability, and Partition tolerance.',
        kind: 'web',
      },
    ],
    fetchProblemFn: async () => null,
  });

  assert.ok(webResp.reply.includes('CAP theorem'));
  assert.ok(webResp.toolsUsed?.includes('Web Search'));
  assert.equal(webResp.sources?.[0]?.url, 'https://en.wikipedia.org/wiki/CAP_theorem');
  assert.ok((webResp.followUpPrompts?.length ?? 0) >= 1);

  const kadaneResp = await runCoachAgent({
    question: "Explain Kadane's algorithm",
    baseline,
    snapshot: { leetcode: null, github: { connected: false } },
    searchWebFn: async () => [],
    fetchProblemFn: async () => null,
  });
  assert.ok(kadaneResp.reply.includes("Kadane's Algorithm"));
  assert.ok(kadaneResp.reply.includes('O(n) time'));
  assert.equal(kadaneResp.reply.includes('Smart Revision'), false);
  assert.equal(kadaneResp.reply.includes('Mock Interviews'), false);

  assert.equal(cleanSearchQuery('i have a doubt in linkedList'), 'linked List');
  const linkedListResp = await runCoachAgent({
    question: 'i have a doubt in linkedList',
    baseline,
    snapshot: { leetcode: null, github: { connected: false } },
    searchWebFn: async () => [],
    fetchProblemFn: async () => null,
  });
  assert.ok(linkedListResp.reply.includes('Linked List'));
  assert.ok(linkedListResp.reply.includes('dummy'));
  assert.ok(typeof answerCoachQuestion === 'function');
});
