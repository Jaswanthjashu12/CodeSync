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
import { logEvent } from './services/logger.js';

const app = express();

app.use(helmet());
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
    credentials: false,
  })
);
app.use(express.json({ limit: '2mb' }));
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
