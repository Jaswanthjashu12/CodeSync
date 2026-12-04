import { Router } from 'express';
import { reviewCode } from '../services/codeReviewer.js';
import { analyzeDSAIntelligence, type IntelligenceInput } from '../services/dsaIntelligence.js';

export const intelligenceRouter = Router();

intelligenceRouter.post('/intelligence/analyze', (req, res) => {
  try {
    const body = req.body as Partial<IntelligenceInput>;
    const report = analyzeDSAIntelligence({
      leetcode: body.leetcode ?? null,
      attempts: Array.isArray(body.attempts) ? body.attempts : [],
      syncedCount: Number(body.syncedCount ?? 0),
    });
    res.json(report);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to analyze DSA intelligence.',
    });
  }
});

intelligenceRouter.post('/code-review', async (req, res) => {
  try {
    const body = req.body as {
      code?: string;
      language?: string;
      problemTitle?: string;
      problemSummary?: string;
      sampleInput?: string;
    };

    if (!body.code || !body.code.trim()) {
      res.status(400).json({ error: 'Please provide source code to review.' });
      return;
    }

    const result = await reviewCode({
      code: body.code,
      language: body.language || 'java',
      problemTitle: body.problemTitle,
      problemSummary: body.problemSummary,
      sampleInput: body.sampleInput,
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Code review failed.',
    });
  }
});
