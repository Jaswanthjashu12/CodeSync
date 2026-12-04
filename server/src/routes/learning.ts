import { Router } from 'express';
import { buildAdaptiveRoadmap } from '../services/learningRoadmap.js';
import { applyRevisionOutcome, buildRevisionPlan } from '../services/revisionEngine.js';
import type {
  DSAIntelligenceReport,
  LeetCodeProfileData,
  ProblemAttemptTelemetry,
  RevisionItem,
  RoadmapDuration,
} from '../types/index.js';

export const learningRouter = Router();

learningRouter.post('/learning/roadmap', (req, res) => {
  try {
    const body = req.body as {
      durationDays?: number;
      leetcode?: LeetCodeProfileData | null;
      attempts?: ProblemAttemptTelemetry[];
      dsaReport?: DSAIntelligenceReport | null;
      solvedSlugs?: string[];
    };

    const allowed: RoadmapDuration[] = [30, 60, 90, 120];
    const duration: RoadmapDuration = allowed.includes(body.durationDays as RoadmapDuration)
      ? (body.durationDays as RoadmapDuration)
      : 60;

    const roadmap = buildAdaptiveRoadmap({
      durationDays: duration,
      leetcode: body.leetcode ?? null,
      attempts: Array.isArray(body.attempts) ? body.attempts : [],
      dsaReport: body.dsaReport ?? null,
      solvedSlugs: Array.isArray(body.solvedSlugs) ? body.solvedSlugs : [],
    });
    res.json(roadmap);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Unable to generate adaptive roadmap.',
    });
  }
});

learningRouter.post('/revision/plan', (req, res) => {
  try {
    const body = req.body as {
      existingItems?: RevisionItem[];
      attempts?: ProblemAttemptTelemetry[];
      leetcode?: LeetCodeProfileData | null;
      dsaReport?: DSAIntelligenceReport | null;
    };

    const plan = buildRevisionPlan({
      existingItems: Array.isArray(body.existingItems) ? body.existingItems : [],
      attempts: Array.isArray(body.attempts) ? body.attempts : [],
      leetcode: body.leetcode ?? null,
      dsaReport: body.dsaReport ?? null,
    });
    res.json(plan);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Unable to compute revision plan.',
    });
  }
});

learningRouter.post('/revision/complete', (req, res) => {
  try {
    const body = req.body as {
      item?: RevisionItem;
      solvedIndependently?: boolean;
    };
    if (!body.item) {
      res.status(400).json({ error: 'Revision item is required.' });
      return;
    }
    const updated = applyRevisionOutcome(body.item, Boolean(body.solvedIndependently));
    res.json(updated);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Unable to update revision item.',
    });
  }
});
