import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import { env, isOAuthConfigured } from './config/env.js';
import { createRateLimiter } from './middleware/rateLimit.js';
import { authRouter } from './routes/auth.js';
import { githubRouter } from './routes/github.js';
import { intelligenceRouter } from './routes/intelligence.js';
import { learningRouter } from './routes/learning.js';
import { leetcodeRouter } from './routes/leetcode.js';
import { placementRouter } from './routes/placement.js';
import { recommendationsRouter } from './routes/recommendations.js';
import { runWithGeminiApiKey } from './services/geminiClient.js';
import { logEvent } from './services/logger.js';

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }
      if (env.allowedOrigins.length > 0) {
        callback(null, env.allowedOrigins.includes(origin));
        return;
      }
      const isLocalOrExtension =
        origin.startsWith('chrome-extension://') ||
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:');
      callback(null, isLocalOrExtension);
    },
    allowedHeaders: ['Content-Type', 'Accept', 'x-session-token', 'x-gemini-key'],
    credentials: false,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use((req, _res, next) => {
  const headerKey = req.header('x-gemini-key');
  runWithGeminiApiKey(headerKey, next);
});
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    logEvent('info', 'http_request', {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      durationMs: Date.now() - start,
    });
  });
  next();
});
app.use('/api', createRateLimiter({ windowMs: 60 * 1000, maxRequests: 120 }));

const EXTENSION_ZIP_PATH = path.resolve(process.cwd(), 'public', 'codesync-ai-extension.zip');

app.get('/', (_req, res) => {
  const hasZip = fs.existsSync(EXTENSION_ZIP_PATH);
  const oauthReady = isOAuthConfigured();
  const geminiReady = Boolean(env.geminiApiKey);
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>CodeSync AI — Install Chrome Extension</title>
    <style>
      :root { color-scheme: dark; }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        background: radial-gradient(circle at top, #18233d 0%, #0b1120 60%);
        color: #e2e8f0;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
      }
      .card {
        width: 100%;
        max-width: 720px;
        background: rgba(15, 23, 42, 0.92);
        border: 1px solid rgba(148, 163, 184, 0.2);
        border-radius: 20px;
        padding: 28px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
      }
      .badge-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
      .badge {
        font-size: 12px;
        font-weight: 600;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(16, 185, 129, 0.14);
        border: 1px solid rgba(16, 185, 129, 0.35);
        color: #6ee7b7;
      }
      .badge.info {
        background: rgba(99, 102, 241, 0.14);
        border-color: rgba(99, 102, 241, 0.35);
        color: #a5b4fc;
      }
      h1 { margin: 0 0 8px; font-size: 28px; color: #fff; }
      p.sub { margin: 0 0 20px; color: #94a3b8; line-height: 1.55; }
      .actions { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 24px; }
      a.btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 11px 18px;
        border-radius: 12px;
        font-size: 14px;
        font-weight: 600;
        text-decoration: none;
      }
      a.primary {
        background: linear-gradient(135deg, #4f46e5, #0891b2);
        color: #fff;
      }
      a.secondary {
        background: rgba(30, 41, 59, 0.9);
        border: 1px solid rgba(148, 163, 184, 0.25);
        color: #e2e8f0;
      }
      .steps {
        background: rgba(2, 6, 23, 0.65);
        border: 1px solid rgba(148, 163, 184, 0.16);
        border-radius: 14px;
        padding: 18px 20px;
      }
      .steps h2 { margin: 0 0 12px; font-size: 15px; color: #67e8f9; }
      ol { margin: 0; padding-left: 20px; line-height: 1.7; font-size: 14px; color: #cbd5e1; }
      code {
        background: rgba(30, 41, 59, 0.9);
        padding: 2px 6px;
        border-radius: 6px;
        font-size: 12.5px;
        color: #93c5fd;
      }
    </style>
  </head>
  <body>
    <main class="card">
      <div class="badge-row">
        <span class="badge">Backend Online</span>
        <span class="badge info">GitHub OAuth: ${oauthReady ? 'Ready' : 'Setup Pending'}</span>
        <span class="badge info">Gemini AI: ${geminiReady ? 'Enabled' : 'Analytical Mode'}</span>
      </div>
      <h1>CodeSync AI — LeetCode + GitHub Sync</h1>
      <p class="sub">
        Install the Chrome extension in under 30 seconds. Your LeetCode analytics, 120-day Java DSA
        roadmap, AI code reviewer, and GitHub sync connect directly to this live server.
      </p>
      <div class="actions">
        ${
          hasZip
            ? '<a class="btn primary" href="/download/extension.zip">Download Chrome Extension (.zip)</a>'
            : '<a class="btn primary" href="https://github.com/Jaswanthjashu12/CodeSync" target="_blank" rel="noreferrer">View on GitHub</a>'
        }
        <a class="btn secondary" href="https://github.com/Jaswanthjashu12/CodeSync" target="_blank" rel="noreferrer">GitHub Repository</a>
        <a class="btn secondary" href="/health">API Health JSON</a>
      </div>
      <section class="steps">
        <h2>How to Install in Chrome (For Friends &amp; Testers)</h2>
        <ol>
          <li>Download and unzip <code>CodeSync-AI-Extension.zip</code> into any folder on your computer.</li>
          <li>Open Chrome and go to <code>chrome://extensions</code>, then turn ON <strong>Developer mode</strong> (top-right).</li>
          <li>Click <strong>Load unpacked</strong> and select the unzipped folder (the folder containing <code>manifest.json</code>).</li>
          <li>Click the <strong>CodeSync AI</strong> extension icon in Chrome, enter your <strong>LeetCode username</strong>, click <strong>Connect GitHub</strong>, and click <strong>Open Full Dashboard</strong>.</li>
        </ol>
      </section>
    </main>
  </body>
</html>`;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
});

app.get('/download/extension.zip', (_req, res) => {
  if (!fs.existsSync(EXTENSION_ZIP_PATH)) {
    res.status(404).json({ error: 'Extension archive not found.' });
    return;
  }
  res.download(EXTENSION_ZIP_PATH, 'CodeSync-AI-Extension.zip');
});

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'codesync-ai-server',
    oauthConfigured: isOAuthConfigured(),
    geminiEnabled: Boolean(env.geminiApiKey),
    timestamp: new Date().toISOString(),
  });
});

app.use('/auth', authRouter);
app.use('/api/auth', authRouter);
app.use('/api/leetcode', leetcodeRouter);
app.use('/api/github', githubRouter);
app.use('/api/recommendations', recommendationsRouter);
app.use('/api', intelligenceRouter);
app.use('/api', learningRouter);
app.use('/api', placementRouter);

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  logEvent('error', 'unhandled_express_error', { message: err.message || 'Internal server error' });
  res.status(500).json({
    error: err.message || 'Internal server error',
  });
});

process.on('unhandledRejection', (reason) => {
  logEvent('error', 'unhandled_promise_rejection', {
    message: reason instanceof Error ? reason.message : String(reason),
  });
});

app.listen(env.port, () => {
  logEvent('info', 'server_listening', { url: `http://localhost:${env.port}` });
});
