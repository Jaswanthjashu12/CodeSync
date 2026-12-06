import assert from 'node:assert/strict';
import test from 'node:test';
import type { ProblemAttemptTelemetry } from '../types/index.js';
import { buildAdaptiveRoadmap } from './learningRoadmap.js';

test('buildAdaptiveRoadmap follows fixed 11-phase 120-day curriculum and reinforces struggling topics', () => {
  const attempts: ProblemAttemptTelemetry[] = [
    {
      titleSlug: 'longest-substring-without-repeating-characters',
      title: 'Longest Substring Without Repeating Characters',
      difficulty: 'Medium',
      topicTags: ['Sliding Window'],
      totalAttempts: 3,
      failedAttempts: 2,
      errorTypes: ['Wrong Answer', 'Time Limit Exceeded', 'Accepted'],
      maxHintLevelUsed: 4,
      solved: true,
      solvedIndependently: false,
      lastOutcome: 'Accepted',
      lastAttemptAt: new Date().toISOString(),
    },
  ];

  for (const duration of [30, 60, 90, 120] as const) {
    const roadmap = buildAdaptiveRoadmap({
      durationDays: duration,
      leetcode: null,
      attempts,
    });
    assert.equal(roadmap.durationDays, duration);
    assert.equal(roadmap.lessons.length, 11);
    assert.equal(roadmap.lessons[0].id, 'phase-1-foundations');
    assert.equal(roadmap.lessons[10].id, 'phase-11-placement-mastery');
    assert.equal(roadmap.dailyMap.length, duration);
    assert.ok((roadmap.masterPrompt?.length ?? 0) > 1000);
    assert.ok(roadmap.masterPrompt?.includes(`${duration}-DAY JAVA DSA MASTER PROMPTS | ANTIGRAVITY EDITION`));
    assert.ok(roadmap.masterPrompt?.includes('GLOBAL MENTOR INSTRUCTIONS'));
    assert.ok(roadmap.masterPrompt?.includes('NEXT DAY'));
    assert.ok(roadmap.masterPrompt?.includes('12. END-OF-DAY REPORT AND COMPLETION GATE'));
    assert.ok(roadmap.masterPrompt?.includes('5 conceptual questions, 3 output-prediction questions, 2 coding challenges and 1 interview-style problem'));
    assert.ok(roadmap.masterPrompt?.includes('If I am on mobile or cannot code, teach theory and give a mental dry-run exercise'));
    assert.equal(roadmap.dailyMap[0].day, 1);
    assert.equal(roadmap.dailyMap[0].subTopic, 'Introduction to DSA');
    assert.equal(roadmap.dailyMap[0].problems[0]?.difficulty, 'Easy');
    assert.equal(roadmap.dailyMap[roadmap.dailyMap.length - 1].day, duration);
    assert.equal(roadmap.dailyMap[roadmap.dailyMap.length - 1].subTopic, 'FINAL DSA INTERVIEW');
    assert.ok(roadmap.dailyMap[0].whatToStudy.length >= 2);
    assert.ok(roadmap.dailyMap[0].dailyPlan.length >= 3);
    assert.ok(roadmap.dailyMap[0].resources.length >= 3);
    assert.ok((roadmap.dailyMap[0].studyPrompt?.length ?? 0) > 1500);
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('120-Day Java DSA Master Prompts | Antigravity Edition'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('ROLE AND MISSION'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes("TODAY'S TOPIC SCOPE"));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('1. PREREQUISITE ASSESSMENT'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('9. GUIDED CODING PRACTICE'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('10. DAILY ASSESSMENT'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('5 conceptual questions, 3 output-prediction questions, 2 coding challenges and 1 interview-style problem'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('12. END-OF-DAY REPORT AND COMPLETION GATE'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('START NOW'));
    assert.ok((roadmap.dailyMap[0].moduleProblems?.length ?? 0) >= 8);
    assert.ok(roadmap.dailyMap[0].detailedExplanation.includes('Part A — Learning Objectives'));
    assert.notEqual(
      roadmap.dailyMap[0].problems[0]?.titleSlug,
      roadmap.dailyMap[1].problems[0]?.titleSlug
    );
    const phase2Lesson = roadmap.lessons.find((l) => l.id === 'phase-2-arrays-hashing');
    assert.ok(phase2Lesson);
    assert.ok(phase2Lesson.prerequisitesInserted.includes('Phase 1: Programming & DSA Foundations'));
    assert.ok(roadmap.strugglingTopicsDetected.includes('Phase 2: Arrays, Hashing & Core Patterns'));
    assert.ok(phase2Lesson.practiceProblems.some((p) => p.titleSlug === 'contains-duplicate'));
    assert.ok(phase2Lesson.javaImplementation.includes('class Solution'));
    assert.ok(phase2Lesson.quiz.length >= 1);
  }

  const full120 = buildAdaptiveRoadmap({
    durationDays: 120,
    leetcode: null,
    attempts: [],
    solvedSlugs: ['build-array-from-permutation', 'BuildArrayFromPermutation.java', 'two-sum'],
  });
  assert.equal(full120.dailyMap[2].subTopic, 'Methods and Arrays');
  assert.equal(full120.dailyMap[2].problems[0]?.titleSlug, 'build-array-from-permutation');
  assert.equal(full120.dailyMap[2].problems[0]?.alreadySolved, true);
  assert.equal(full120.dailyMap[13].problems[0]?.titleSlug, 'two-sum');
  assert.equal(full120.dailyMap[13].problems[0]?.alreadySolved, true);
  assert.equal(full120.dailyMap[6].subTopic, 'FOUNDATION REVISION TEST 1');
  assert.equal(full120.dailyMap[12].subTopic, 'Hashing Fundamentals');
  assert.equal(full120.dailyMap[17].subTopic, 'Sliding Window — Fundamentals (Fixed Size)');
  assert.equal(full120.dailyMap[21].subTopic, 'PHASE 2 ASSESSMENT');
  assert.equal(full120.dailyMap[22].subTopic, 'Linear Search and Binary Search');
  assert.equal(full120.dailyMap[30].subTopic, 'Linked List Fundamentals');
  assert.equal(full120.dailyMap[37].subTopic, 'Monotonic Stack');
  assert.equal(full120.dailyMap[42].subTopic, 'Recursion Fundamentals');
  assert.equal(full120.dailyMap[52].subTopic, 'Tree Fundamentals');
  assert.equal(full120.dailyMap[66].subTopic, 'Heap Fundamentals');
  assert.equal(full120.dailyMap[74].subTopic, 'Graph Fundamentals');
  assert.equal(full120.dailyMap[90].subTopic, 'Introduction to Dynamic Programming');
  assert.equal(full120.dailyMap[106].subTopic, 'Greedy Fundamentals');
  assert.equal(full120.dailyMap[119].subTopic, 'FINAL DSA INTERVIEW');
  assert.equal(full120.dailyMap.filter((d) => d.subTopic.includes('Timed Recall')).length, 0);
});

test('all 120 Antigravity Edition days exist in order with populated prompt fields and valid problem links', () => {
  const roadmap = buildAdaptiveRoadmap({
    durationDays: 120,
    leetcode: null,
    attempts: [],
  });

  assert.equal(roadmap.dailyMap.length, 120);
  const urlPattern = /^https:\/\/[^\s)]+$/;
  const primarySlugs = new Set<string>();

  roadmap.dailyMap.forEach((task, index) => {
    const expectedDay = index + 1;
    const expectedHeader = `DAY ${String(expectedDay).padStart(3, '0')} —`;
    assert.equal(task.day, expectedDay, `Expected day ${expectedDay}`);
    assert.ok(task.subTopic.trim().length > 0, `Day ${expectedDay} subTopic populated`);
    assert.ok(task.focusTitle.trim().length > 0, `Day ${expectedDay} focusTitle populated`);
    assert.ok(task.whatToStudy.length > 0, `Day ${expectedDay} whatToStudy populated`);
    assert.ok(task.dailyPlan.length > 0, `Day ${expectedDay} dailyPlan populated`);
    assert.ok(task.detailedExplanation.trim().length > 0, `Day ${expectedDay} detailedExplanation populated`);
    assert.ok((task.studyPrompt?.trim().length ?? 0) > 1000, `Day ${expectedDay} studyPrompt populated`);
    assert.ok(task.studyPrompt?.includes(expectedHeader), `Day ${expectedDay} includes ${expectedHeader}`);
    assert.ok(task.studyPrompt?.includes('Antigravity Edition'), `Day ${expectedDay} includes Antigravity Edition`);
    assert.ok(task.studyPrompt?.includes('ROLE AND MISSION'), `Day ${expectedDay} includes ROLE AND MISSION`);
    assert.ok(task.studyPrompt?.includes("TODAY'S TOPIC SCOPE"), `Day ${expectedDay} includes TODAY'S TOPIC SCOPE`);
    assert.ok(task.studyPrompt?.includes('12. END-OF-DAY REPORT AND COMPLETION GATE'), `Day ${expectedDay} includes section 12`);

    assert.ok(task.problems.length >= 3, `Day ${expectedDay} has at least 3 distinct practice problems`);
    primarySlugs.add(task.problems[0].titleSlug);
    if (index > 0) {
      const prevSet = new Set(roadmap.dailyMap[index - 1].problems.map((p) => p.titleSlug));
      const sharedWithPrev = task.problems.filter((p) => prevSet.has(p.titleSlug)).length;
      assert.ok(
        sharedWithPrev <= 1,
        `Day ${expectedDay} should not repeat Day ${expectedDay - 1}'s problem set (shared=${sharedWithPrev})`
      );
    }
    for (const problem of task.problems) {
      assert.ok(problem.title.trim().length > 0, `Day ${expectedDay} problem title populated`);
      assert.match(problem.url, /^https:\/\/leetcode\.com\/problems\/[a-z0-9-]+\/?$/, `Day ${expectedDay} valid LeetCode URL: ${problem.url}`);
      assert.ok(task.studyPrompt?.includes(problem.url), `Day ${expectedDay} studyPrompt includes problem link ${problem.url}`);
    }
    assert.ok(task.resources.length >= 1, `Day ${expectedDay} has study resources`);
    for (const resource of task.resources) {
      assert.match(resource.url, urlPattern, `Day ${expectedDay} valid resource URL: ${resource.url}`);
    }
  });

  assert.equal(primarySlugs.size, 120, 'Every day 1..120 must have a unique primary problem');
});
