import { AsyncLocalStorage } from 'node:async_hooks';
import { env } from '../config/env.js';
import { TtlCache } from './cache.js';
import { fetchWithRetry } from './httpClient.js';
import { logEvent } from './logger.js';

const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.0-flash-lite'] as const;
const geminiKeyStorage = new AsyncLocalStorage<string | undefined>();

export function runWithGeminiApiKey<T>(apiKey: string | undefined, fn: () => T): T {
  const cleaned = apiKey?.trim();
  return geminiKeyStorage.run(cleaned || undefined, fn);
}

export function getActiveGeminiApiKey(): string {
  return geminiKeyStorage.getStore() || env.geminiApiKey;
}

function buildGeminiEndpoint(model: string): string {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
}

async function callGeminiWithFallback(params: {
  apiKey: string;
  body: Record<string, unknown>;
  cacheKey?: string;
}): Promise<GeminiApiPayload | null> {
  for (const model of GEMINI_MODELS) {
    try {
      const resp = await fetchWithRetry(
        `${buildGeminiEndpoint(model)}?key=${encodeURIComponent(params.apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params.body),
        },
        { timeoutMs: 12000, maxRetries: 0, baseDelayMs: 300 }
      );

      if (!resp.ok) {
        logEvent('warn', 'gemini_http_error', {
          model,
          status: resp.status,
          cacheKey: params.cacheKey,
        });
        continue;
      }

      const data = (await resp.json()) as GeminiApiPayload;
      if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
        return data;
      }
    } catch (err) {
      logEvent('warn', 'gemini_fetch_error', {
        model,
        cacheKey: params.cacheKey,
        error: err instanceof Error ? err.message : 'unknown',
      });
    }
  }
  return null;
}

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
  const apiKey = getActiveGeminiApiKey();
  if (!apiKey) return null;

  const exec = async (): Promise<T | null> => {
    const data = await callGeminiWithFallback({
      apiKey,
      cacheKey: params.cacheKey,
      body: {
        contents: [{ parts: [{ text: params.prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: params.temperature ?? 0.3,
          ...(params.maxOutputTokens ? { maxOutputTokens: params.maxOutputTokens } : {}),
        },
      },
    });
    if (!data) return null;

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
  const apiKey = getActiveGeminiApiKey();
  if (!apiKey) return null;

  const exec = async (): Promise<string | null> => {
    const data = await callGeminiWithFallback({
      apiKey,
      cacheKey: params.cacheKey,
      body: {
        contents: [{ parts: [{ text: params.prompt }] }],
        generationConfig: {
          temperature: params.temperature ?? 0.4,
          ...(params.maxOutputTokens ? { maxOutputTokens: params.maxOutputTokens } : {}),
        },
      },
    });
    if (!data) return null;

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
