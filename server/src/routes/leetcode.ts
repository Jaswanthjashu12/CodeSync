import { Router } from 'express';
import {
  fetchLeetCodeProfile,
  fetchProblemDetails,
  fetchProblemMeta,
} from '../services/leetcodeClient.js';
import { generateProgressiveHints } from '../services/hintEngine.js';
import { generateProblemGuide } from '../services/problemCoach.js';

export const leetcodeRouter = Router();

leetcodeRouter.get('/profile/:username', async (req, res) => {
  try {
    const forceRefresh = req.query.refresh === '1' || req.query.refresh === 'true';
    const profile = await fetchLeetCodeProfile(req.params.username, forceRefresh);
    res.json(profile);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to retrieve LeetCode profile data.';
    const status = message.includes('not found') ? 404 : message.includes('valid') ? 400 : 502;
    res.status(status).json({ error: message });
  }
});

leetcodeRouter.get('/problem/:slug', async (req, res) => {
  try {
    const meta = await fetchProblemMeta(req.params.slug);
    if (!meta) {
      res.status(404).json({ error: 'LeetCode problem metadata not found.' });
      return;
    }
    res.json(meta);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to retrieve LeetCode problem metadata.';
    res.status(502).json({ error: message });
  }
});

leetcodeRouter.get('/problem/:slug/guide', async (req, res) => {
  try {
    const details = await fetchProblemDetails(req.params.slug);
    if (!details) {
      res.status(404).json({ error: 'LeetCode problem details not found.' });
      return;
    }
    const guide = await generateProblemGuide(details);
    res.json(guide);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to generate problem explanation.';
    res.status(502).json({ error: message });
  }
});

leetcodeRouter.get('/problem/:slug/hints', async (req, res) => {
  try {
    const details = await fetchProblemDetails(req.params.slug);
    if (!details) {
      res.status(404).json({ error: 'LeetCode problem details not found.' });
      return;
    }
    const hints = await generateProgressiveHints(details);
    res.json(hints);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to generate progressive hints.';
    res.status(502).json({ error: message });
  }
});
