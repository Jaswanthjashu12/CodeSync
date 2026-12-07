import { Router } from 'express';
import {
  answerCoachQuestion,
  generateRecommendations,
  type AdvisorInput,
} from '../services/advisor.js';

export const recommendationsRouter = Router();

recommendationsRouter.post('/', async (req, res) => {
  try {
    const body = req.body as AdvisorInput;
    const result = await generateRecommendations({
      leetcode: body.leetcode ?? null,
      github: body.github ?? { connected: false },
      attempts: body.attempts,
      dsaReport: body.dsaReport,
    });
    res.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to generate recommendations.';
    res.status(500).json({ error: message });
  }
});

recommendationsRouter.post('/chat', async (req, res) => {
  try {
    const body = req.body as AdvisorInput & {
      question?: string;
      history?: Array<{ role: 'user' | 'assistant'; text: string }>;
    };

    const question = (body.question ?? '').trim();
    if (!question) {
      res.status(400).json({ error: 'Please enter a question for the AI Coach.' });
      return;
    }

    const result = await answerCoachQuestion({
      question,
      history: Array.isArray(body.history) ? body.history.slice(-8) : [],
      input: {
        leetcode: body.leetcode ?? null,
        github: body.github ?? { connected: false },
        attempts: body.attempts,
        revisionItems: body.revisionItems,
        completedLessonsCount: body.completedLessonsCount,
        dsaReport: body.dsaReport,
        activeProblemTitle: body.activeProblemTitle,
      },
    });
    res.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to generate AI Coach response.';
    res.status(500).json({ error: message });
  }
});
