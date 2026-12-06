import { Router } from 'express';
import {
  fetchLeetCodeProfile,
  fetchProblemDetails,
  fetchProblemMeta,
  filterSolvedProblemsByTag,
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

leetcodeRouter.post('/solved-by-tag', async (req, res) => {
  try {
    const body = req.body as {
      tagSlug?: unknown;
      tagName?: unknown;
      solvedSlugs?: unknown;
    };
    const tagSlug = typeof body?.tagSlug === 'string' ? body.tagSlug.trim().toLowerCase() : '';
    const tagName = typeof body?.tagName === 'string' ? body.tagName.trim() : '';
    const solvedSlugs = Array.isArray(body?.solvedSlugs)
      ? body.solvedSlugs.filter((s): s is string => typeof s === 'string')
      : [];

    if (!tagSlug && !tagName) {
      res.status(400).json({ error: 'tagSlug or tagName is required.' });
      return;
    }

    const problems = await filterSolvedProblemsByTag({
      solvedSlugs,
      tagSlug: tagSlug || tagName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      tagName,
    });
    res.json({ tagSlug, tagName, problems });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to resolve solved problems for this topic.';
    res.status(502).json({ error: message });
  }
});
