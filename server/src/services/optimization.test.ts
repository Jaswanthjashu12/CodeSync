import assert from 'node:assert/strict';
import test from 'node:test';
import type { NextFunction, Request, Response } from 'express';
import { createRateLimiter } from '../middleware/rateLimit.js';
import { TtlCache } from './cache.js';
import { parseGeminiJson } from './geminiClient.js';
import { fetchWithRetry } from './httpClient.js';
import { redactSensitive } from './logger.js';

test('TtlCache caches values, expires past TTL, and deduplicates concurrent fetches', async () => {
  const cache = new TtlCache<number>(1000, 10);
  let calls = 0;

  const [a, b, c] = await Promise.all([
    cache.getOrFetch('key-1', async () => {
      calls += 1;
      await new Promise((r) => setTimeout(r, 15));
      return 42;
    }),
    cache.getOrFetch('key-1', async () => {
      calls += 1;
      return 99;
    }),
    cache.getOrFetch('key-1', async () => {
      calls += 1;
      return 100;
    }),
  ]);

  assert.equal(calls, 1);
  assert.equal(a, 42);
  assert.equal(b, 42);
  assert.equal(c, 42);

  cache.set('key-2', 7, 500, 1000);
  assert.equal(cache.get('key-2', 1200), 7);
  assert.equal(cache.get('key-2', 1600), undefined);
});

test('fetchWithRetry retries transient 503 responses and succeeds on subsequent 200', async () => {
  let attempts = 0;
  const mockFetch = (async () => {
    attempts += 1;
    if (attempts === 1) {
      return new Response('Busy', { status: 503 });
    }
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  }) as unknown as typeof fetch;

  const res = await fetchWithRetry(
    'https://example.test/api',
    {},
    { maxRetries: 2, baseDelayMs: 5, fetchImpl: mockFetch }
  );
  assert.equal(attempts, 2);
  assert.equal(res.status, 200);
});

test('redactSensitive masks tokens, headers, and API keys without altering non-secret fields', () => {
  const sanitized = redactSensitive({
    method: 'POST',
    accessToken: 'ghp_1234567890abcdef',
    authorization: 'Bearer ghp_1234567890abcdef',
    note: 'Failed with token ghp_secret1234567890',
    durationMs: 24,
  }) as Record<string, unknown>;

  assert.equal(sanitized.accessToken, '[REDACTED]');
  assert.equal(sanitized.authorization, '[REDACTED]');
  assert.equal(sanitized.note, 'Failed with token [REDACTED]');
  assert.equal(sanitized.durationMs, 24);
});

test('createRateLimiter blocks requests past maxRequests with HTTP 429', () => {
  const limiter = createRateLimiter({ windowMs: 60000, maxRequests: 2 });
  let nextCount = 0;
  const statuses: number[] = [];

  const mockReq = { ip: '127.0.0.1', socket: {} } as unknown as Request;
  const mockRes = {
    setHeader: () => {},
    status(code: number) {
      statuses.push(code);
      return { json: () => {} };
    },
  } as unknown as Response;
  const next: NextFunction = () => {
    nextCount += 1;
  };

  limiter(mockReq, mockRes, next);
  limiter(mockReq, mockRes, next);
  limiter(mockReq, mockRes, next);

  assert.equal(nextCount, 2);
  assert.deepEqual(statuses, [429]);
});

test('parseGeminiJson recovers valid JSON wrapped in markdown fences and returns null for malformed input', () => {
  const fenced = parseGeminiJson<{ summary: string }>(
    '```json\n{"summary": "HashMap reduces lookup to O(1)"}\n```'
  );
  assert.equal(fenced?.summary, 'HashMap reduces lookup to O(1)');

  const noisy = parseGeminiJson<{ ok: boolean }>('Here is the JSON:\n{"ok": true}\nThanks!');
  assert.equal(noisy?.ok, true);

  const malformed = parseGeminiJson('not valid json {');
  assert.equal(malformed, null);
});
