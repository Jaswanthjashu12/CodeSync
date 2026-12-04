import { Router } from 'express';
import { buildCompanyPrepProfiles } from '../services/companyPrep.js';
import { evaluateMockInterview, startMockInterviewSession } from '../services/mockInterview.js';
import { computePlacementReadiness } from '../services/readinessAnalyzer.js';
import type {
  Difficulty,
  DSAIntelligenceReport,
  LeetCodeProfileData,
  MockInterviewQuestion,
  MockInterviewReport,
  ProblemAttemptTelemetry,
  RevisionPlanResponse,
} from '../types/index.js';

export const placementRouter = Router();

placementRouter.post('/companies', (req, res) => {
  try {
    const body = req.body as {
      solvedSlugs?: string[];
      customCompanies?: Parameters<typeof buildCompanyPrepProfiles>[0]['customCompanies'];
    };
    const companies = buildCompanyPrepProfiles({
      solvedSlugs: Array.isArray(body.solvedSlugs) ? body.solvedSlugs : [],
      customCompanies: Array.isArray(body.customCompanies) ? body.customCompanies : [],
    });
    res.json({ companies });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Unable to load company preparation data.',
    });
  }
});

placementRouter.post('/interview/start', async (req, res) => {
  try {
    const body = req.body as {
      company?: string;
      difficulty?: Difficulty | 'Mixed';
      excludeSlugs?: string[];
    };
    const question = await startMockInterviewSession({
      company: body.company || 'General',
      difficulty: body.difficulty || 'Medium',
      excludeSlugs: Array.isArray(body.excludeSlugs) ? body.excludeSlugs : [],
    });
    res.json({ question });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Unable to start mock interview.',
    });
  }
});

placementRouter.post('/interview/evaluate', async (req, res) => {
  try {
    const body = req.body as {
      question?: MockInterviewQuestion;
      code?: string;
      language?: string;
      explanation?: string;
      hintsUsed?: number;
    };
    if (!body.question || !body.code?.trim()) {
      res.status(400).json({ error: 'Interview question and code submission are required.' });
      return;
    }

    const report = await evaluateMockInterview({
      question: body.question,
      code: body.code,
      language: body.language || 'java',
      explanation: body.explanation || '',
      hintsUsed: Number(body.hintsUsed ?? 0),
    });
    res.json({ report });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Unable to evaluate mock interview.',
    });
  }
});

placementRouter.post('/readiness/analyze', (req, res) => {
  try {
    const body = req.body as {
      leetcode?: LeetCodeProfileData | null;
      attempts?: ProblemAttemptTelemetry[];
      dsaReport?: DSAIntelligenceReport | null;
      mockInterviews?: MockInterviewReport[];
      revisionPlan?: RevisionPlanResponse | null;
      syncedCount?: number;
    };

    const report = computePlacementReadiness({
      leetcode: body.leetcode ?? null,
      attempts: Array.isArray(body.attempts) ? body.attempts : [],
      dsaReport: body.dsaReport ?? null,
      mockInterviews: Array.isArray(body.mockInterviews) ? body.mockInterviews : [],
      revisionPlan: body.revisionPlan ?? null,
      syncedCount: Number(body.syncedCount ?? 0),
    });
    res.json(report);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Unable to compute placement readiness.',
    });
  }
});
