import { env } from '../config/env.js';
import { TtlCache } from './cache.js';
import { fetchWithRetry } from './httpClient.js';
import { logEvent } from './logger.js';

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

const aiResponseCache = new TtlCache<unknown>(15 * 60 * 1000, 150);

export function stripMarkdownCodeFences(raw: string): string {
  let cleaned = raw.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  }
  return cleaned;
}

export function parseGeminiJson<T>(raw: string): T | null {
  const cleaned = stripMarkdownCodeFences(raw);
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

export function hashPromptKey(prefix: string, input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `${prefix}:${(h >>> 0).toString(36)}`;
}

interface GeminiApiPayload {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    totalTokenCount?: number;
  };
}

export async function callGeminiJson<T>(params: {
  prompt: string;
  temperature?: number;
  maxOutputTokens?: number;
  cacheKey?: string;
  ttlMs?: number;
}): Promise<T | null> {
  if (!env.geminiApiKey) return null;

  const exec = async (): Promise<T | null> => {
    const resp = await fetchWithRetry(
      `${GEMINI_ENDPOINT}?key=${encodeURIComponent(env.geminiApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: params.prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: params.temperature ?? 0.3,
            ...(params.maxOutputTokens ? { maxOutputTokens: params.maxOutputTokens } : {}),
          },
        }),
      },
      { timeoutMs: 15000, maxRetries: 1, baseDelayMs: 500 }
    );

    if (!resp.ok) {
      logEvent('warn', 'gemini_http_error', { status: resp.status, cacheKey: params.cacheKey });
      return null;
    }

    const data = (await resp.json()) as GeminiApiPayload;
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;

    const parsed = parseGeminiJson<T>(rawText);
    logEvent('info', 'gemini_json_call', {
      cacheKey: params.cacheKey,
      promptChars: params.prompt.length,
      totalTokens: data.usageMetadata?.totalTokenCount ?? null,
      validJson: Boolean(parsed),
    });

    return parsed;
  };

  if (params.cacheKey) {
    const cached = aiResponseCache.get(params.cacheKey) as T | undefined;
    if (cached !== undefined) {
      return cached;
    }
    const result = await exec();
    if (result !== null) {
      aiResponseCache.set(params.cacheKey, result, params.ttlMs);
    }
    return result;
  }

  return exec();
}

export async function callGeminiText(params: {
  prompt: string;
  temperature?: number;
  maxOutputTokens?: number;
  cacheKey?: string;
  ttlMs?: number;
}): Promise<string | null> {
  if (!env.geminiApiKey) return null;

  const exec = async (): Promise<string | null> => {
    const resp = await fetchWithRetry(
      `${GEMINI_ENDPOINT}?key=${encodeURIComponent(env.geminiApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: params.prompt }] }],
          generationConfig: {
            temperature: params.temperature ?? 0.4,
            ...(params.maxOutputTokens ? { maxOutputTokens: params.maxOutputTokens } : {}),
          },
        }),
      },
      { timeoutMs: 15000, maxRetries: 1, baseDelayMs: 500 }
    );

    if (!resp.ok) {
      logEvent('warn', 'gemini_http_error', { status: resp.status, cacheKey: params.cacheKey });
      return null;
    }

    const data = (await resp.json()) as GeminiApiPayload;
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
    logEvent('info', 'gemini_text_call', {
      cacheKey: params.cacheKey,
      promptChars: params.prompt.length,
      totalTokens: data.usageMetadata?.totalTokenCount ?? null,
      ok: Boolean(text),
    });
    return text;
  };

  if (params.cacheKey) {
    const cached = aiResponseCache.get(params.cacheKey) as string | undefined;
    if (cached !== undefined) {
      return cached;
    }
    const result = await exec();
    if (result !== null) {
      aiResponseCache.set(params.cacheKey, result, params.ttlMs);
    }
    return result;
  }

  return exec();
}
