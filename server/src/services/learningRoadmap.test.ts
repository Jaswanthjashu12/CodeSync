import assert from 'node:assert/strict';
import test from 'node:test';
import type { ProblemAttemptTelemetry } from '../types/index.js';
import { CURATED_ADAPTED_TRACKS } from './adaptedTracks.js';
import { DAY_PROMPT_DETAILS } from './dayPromptDetails.js';
import { buildAdaptiveRoadmap } from './learningRoadmap.js';

test('buildAdaptiveRoadmap follows fixed 9-phase 120-day curriculum and reinforces struggling topics', () => {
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
    assert.equal(roadmap.lessons.length, 9);
    assert.equal(roadmap.lessons[0].id, 'phase-1-java-fundamentals');
    assert.equal(roadmap.lessons[8].id, 'phase-9-placement-interview-prep');
    assert.equal(roadmap.dailyMap.length, duration);
    assert.ok((roadmap.masterPrompt?.length ?? 0) > 1000);
    assert.ok(roadmap.masterPrompt?.includes(`${duration}-DAY JAVA DSA PLACEMENT TRAINING PROGRAM`));
    assert.ok(roadmap.masterPrompt?.includes('MANDATORY 7-SESSION DAILY STUDY SCHEDULE'));
    assert.ok(roadmap.masterPrompt?.includes('END GOAL BY DAY'));
    assert.ok(roadmap.masterPrompt?.includes('START DAY'));
    assert.ok(roadmap.masterPrompt?.includes('MOCK INTERVIEW'));
    assert.ok(roadmap.masterPrompt?.includes('4 conceptual, 3 Java/code-output, 2 complexity/problem-solving, 1 interview-oriented'));
    assert.ok(roadmap.masterPrompt?.includes('Parallel CS Fundamentals'));
    assert.equal(roadmap.dailyMap[0].day, 1);
    assert.ok(roadmap.dailyMap[0].subTopic.includes('Java'));
    assert.equal(roadmap.dailyMap[0].estimatedMinutes, 120);
    assert.equal(roadmap.dailyMap[0].problems[0]?.difficulty, 'Easy');
    assert.equal(roadmap.dailyMap[roadmap.dailyMap.length - 1].day, duration);
    assert.ok(
      roadmap.dailyMap[roadmap.dailyMap.length - 1].subTopic.includes('Final Placement Simulation')
    );
    assert.ok(roadmap.dailyMap[0].whatToStudy.length >= 2);
    assert.equal(roadmap.dailyMap[0].dailyPlan.length, 7);
    assert.ok(roadmap.dailyMap[0].resources.length >= 3);
    assert.ok((roadmap.dailyMap[0].studyPrompt?.length ?? 0) > 1500);
    assert.ok(
      roadmap.dailyMap[0].studyPrompt?.includes(
        `${duration}-Day Java DSA Master Prompts | Placement Training Edition`
      )
    );
    const uniqueTrackPrimaries = new Set(
      roadmap.dailyMap.map((d) => d.problems[0]?.titleSlug).filter(Boolean)
    );
    assert.equal(uniqueTrackPrimaries.size, duration);
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('1. LEARNING OBJECTIVES & PREREQUISITES'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('2. AI MENTOR BEHAVIOR & INTERACTIVE COMMANDS'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('Session 1: Concept Learning — 20 Minutes'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('Session 4: Guided Problem Solving — 25 Minutes'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('Session 5: Independent Coding Practice — 30 Minutes'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('Session 6: Daily Quiz — 10 Minutes'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('Session 7: Revision and Daily Assessment — 5 Minutes'));
    assert.ok(roadmap.dailyMap[0].studyPrompt?.includes('START NOW'));
    assert.ok(roadmap.dailyMap[roadmap.dailyMap.length - 1].studyPrompt?.includes('FINAL DAY PLACEMENT READINESS REPORT'));
    assert.ok((roadmap.dailyMap[0].moduleProblems?.length ?? 0) >= 8);
    assert.ok(roadmap.dailyMap[0].detailedExplanation.includes('Session 1 — Concept Learning'));
    assert.notEqual(
      roadmap.dailyMap[0].problems[0]?.titleSlug,
      roadmap.dailyMap[1].problems[0]?.titleSlug
    );
    const phase2Lesson = roadmap.lessons.find((l) => l.id === 'phase-2-arrays-patterns');
    assert.ok(phase2Lesson);
    assert.ok(phase2Lesson.prerequisitesInserted.includes('Phase 1: Java Fundamentals'));
    assert.ok(roadmap.strugglingTopicsDetected.includes('Phase 2: Arrays and Problem-Solving Patterns'));
    assert.ok(phase2Lesson.practiceProblems.some((p) => p.titleSlug === 'contains-duplicate'));
    assert.ok(phase2Lesson.javaImplementation.includes('class Solution'));
    assert.ok(phase2Lesson.quiz.length >= 1);
  }

  const full120 = buildAdaptiveRoadmap({
    durationDays: 120,
    leetcode: null,
    attempts: [],
    solvedSlugs: ['fizz-buzz', 'FizzBuzz.java', 'two-sum'],
  });
  assert.equal(full120.dailyMap[2].subTopic, 'Conditional Statements — if, else-if, switch');
  assert.equal(full120.dailyMap[2].problems[0]?.titleSlug, 'fizz-buzz');
  assert.equal(full120.dailyMap[2].problems[0]?.alreadySolved, true);
  assert.equal(full120.dailyMap[17].problems[0]?.titleSlug, 'two-sum');
  assert.equal(full120.dailyMap[17].problems[0]?.alreadySolved, true);
  assert.equal(full120.dailyMap[9].subTopic, 'OOP Fundamentals — Classes, Constructors & 4 Pillars');
  assert.equal(full120.dailyMap[10].subTopic, 'Time & Space Complexity — Big O, Omega & Theta');
  assert.equal(full120.dailyMap[19].subTopic, 'Fixed-Size Sliding Window');
  assert.equal(full120.dailyMap[24].subTopic, 'Matrix Advanced & Phase 2 Assessment');
  assert.equal(full120.dailyMap[25].subTopic, 'Linear Search & Binary Search Fundamentals');
  assert.equal(full120.dailyMap[35].subTopic, 'Recursion Fundamentals — Base Case, Recursive Case & Call Stack');
  assert.equal(full120.dailyMap[40].subTopic, 'Linked List Fundamentals — Nodes, Head, Tail, Insertion & Deletion');
  assert.equal(full120.dailyMap[46].subTopic, 'Monotonic Stack');
  assert.equal(full120.dailyMap[50].subTopic, 'Binary Trees — Terminology, Structure, Height & Depth');
  assert.equal(full120.dailyMap[60].subTopic, 'Heap Fundamentals — Min/Max Heap & Array Representation');
  assert.equal(full120.dailyMap[65].subTopic, 'Greedy Algorithms — Greedy Choice & Sorting-Based Greedy');
  assert.equal(full120.dailyMap[78].subTopic, 'Graph Fundamentals — Vertices, Edges, Directed & Undirected');
  assert.equal(full120.dailyMap[94].subTopic, 'DP Introduction — Overlapping Subproblems & Optimal Substructure');
  assert.equal(full120.dailyMap[108].subTopic, 'Arrays, Strings, Hashing & Two Pointers Revision + Timed Test');
  assert.equal(full120.dailyMap[119].subTopic, 'Final Placement Simulation');
  assert.equal(full120.dailyMap.filter((d) => d.subTopic.includes('Timed Recall')).length, 0);
});

test('all 120 daily mentor prompts exist in order with 7-session schedule, CS fundamentals, and valid problem links', () => {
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
    assert.ok(task.studyPrompt?.includes('Topic-Matched 7-Session Mentor Prompt'), `Day ${expectedDay} is topic-matched`);
    assert.ok(task.studyPrompt?.includes('1. LEARNING OBJECTIVES & PREREQUISITES'), `Day ${expectedDay} includes objectives & prerequisites`);
    assert.ok(task.studyPrompt?.includes('2. AI MENTOR BEHAVIOR & INTERACTIVE COMMANDS'), `Day ${expectedDay} includes AI behavior & commands`);
    assert.ok(task.studyPrompt?.includes('Session 7: Revision and Daily Assessment — 5 Minutes'), `Day ${expectedDay} includes Session 7`);
    assert.ok(DAY_PROMPT_DETAILS[expectedDay], `Day ${expectedDay} has dedicated day-level teaching metadata`);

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

  // Verify zero cross-topic boilerplate bleed between distinct days
  const day1Prompt = roadmap.dailyMap[0].studyPrompt ?? '';
  assert.ok(day1Prompt.includes('javac'));
  assert.ok(day1Prompt.includes('None — starting from absolute zero'));
  assert.equal(day1Prompt.includes('fixed 26 alphabet slots'), false);
  assert.equal(day1Prompt.includes('StringBuilder'), false);

  const day47Prompt = roadmap.dailyMap[46].studyPrompt ?? '';
  assert.ok(day47Prompt.includes('monotonic decreasing stack'));
  assert.ok(day47Prompt.includes('Daily Temperatures'));
  assert.equal(day47Prompt.includes('Floyd cycle entry detection'), false);
  assert.equal(day47Prompt.includes('res.add(path)'), false);
});

test('30, 60, and 90-day adapted tracks partition Days 1..120 contiguously with zero skipped concepts', () => {
  for (const duration of [30, 60, 90] as const) {
    const specs = CURATED_ADAPTED_TRACKS[duration];
    assert.equal(specs.length, duration);
    let expectedStart = 1;
    const leadDays = new Set<number>();
    for (const s of specs) {
      assert.equal(s.startDay, expectedStart, `${duration}d track contiguous start check`);
      assert.ok(s.endDay >= s.startDay, `${duration}d track valid endDay`);
      assert.ok(s.leadDay >= s.startDay && s.leadDay <= s.endDay, `${duration}d leadDay inside span`);
      assert.equal(leadDays.has(s.leadDay), false, `${duration}d duplicate leadDay ${s.leadDay}`);
      leadDays.add(s.leadDay);
      expectedStart = s.endDay + 1;
    }
    assert.equal(expectedStart, 121, `${duration}d track covers all 1..120 days`);

    const adapted = buildAdaptiveRoadmap({ durationDays: duration, leetcode: null, attempts: [] });
    assert.equal(adapted.dailyMap.length, duration);
    for (let i = 0; i < duration; i++) {
      assert.equal(adapted.dailyMap[i].day, i + 1);
      assert.ok(adapted.dailyMap[i].problems.length >= 3);
      assert.ok(adapted.dailyMap[i].studyPrompt?.includes('Session 7: Revision and Daily Assessment — 5 Minutes'));
    }
  }
});
