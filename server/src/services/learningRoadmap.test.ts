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
    assert.ok(roadmap.masterPrompt?.includes(`${duration}-DAY JAVA DSA PLACEMENT MASTERY PROGRAM`));
    assert.ok(roadmap.masterPrompt?.includes('COMMON TEACHING CONTRACT'));
    assert.ok(roadmap.masterPrompt?.includes('NEXT DAY'));
    assert.ok(roadmap.masterPrompt?.includes('Part H: Daily Homework'));
    assert.equal(roadmap.dailyMap[0].day, 1);
    assert.equal(roadmap.dailyMap[0].subTopic, 'Introduction to DSA');
    assert.equal(roadmap.dailyMap[0].problems[0]?.difficulty, 'Easy');
    assert.equal(roadmap.dailyMap[roadmap.dailyMap.length - 1].day, duration);
    assert.equal(roadmap.dailyMap[roadmap.dailyMap.length - 1].subTopic, 'FINAL DSA INTERVIEW');
    assert.ok(roadmap.dailyMap[0].whatToStudy.length >= 2);
    assert.ok(roadmap.dailyMap[0].dailyPlan.length >= 3);
    assert.ok(roadmap.dailyMap[0].resources.length >= 3);
    assert.ok((roadmap.dailyMap[0].studyPrompt?.length ?? 0) > 1500);
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('COMMON TEACHING CONTRACT'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('Interactive Pacing Protocol'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('Part A: Learning Objectives'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('Part G: Daily Quiz'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('10 MCQs'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('5 Output-Prediction'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('3 Debugging'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('3 Pattern-Identification'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('2 Coding Challenges'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('100-Mark Day'));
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
  assert.equal(full120.dailyMap[17].subTopic, 'Sliding Window – Fundamentals');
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
