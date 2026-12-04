import type {
  LeetCodeProblemMeta,
  LeetCodeProfileData,
  ProblemGuideResponse,
  ProgressiveHintsResponse,
} from '../types';
import { apiFetch } from './api';
import { getLocalValue, setLocalValue } from './storage';

export async function refreshLeetCodeProfile(
  username: string,
  forceRefresh = false
): Promise<LeetCodeProfileData> {
  const clean = username.trim();
  if (!clean) {
    throw new Error('Please enter a LeetCode username first.');
  }

  const qs = forceRefresh ? '?refresh=1' : '';
  const data = await apiFetch<LeetCodeProfileData>(
    `/api/leetcode/profile/${encodeURIComponent(clean)}${qs}`
  );
  await setLocalValue('leetcodeProfile', data);
  return data;
}

export async function getCachedLeetCodeProfile(): Promise<LeetCodeProfileData | null> {
  return getLocalValue('leetcodeProfile');
}

const CLIENT_TTL_MS = 30 * 60 * 1000;
const CLIENT_MAX_CACHE = 50;

interface CachedEntry<T> {
  value: T;
  expiresAt: number;
}

const metaCache = new Map<string, CachedEntry<LeetCodeProblemMeta>>();
const guideCache = new Map<string, CachedEntry<ProblemGuideResponse>>();
const hintsCache = new Map<string, CachedEntry<ProgressiveHintsResponse>>();

function readCached<T>(map: Map<string, CachedEntry<T>>, key: string): T | null {
  const entry = map.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    map.delete(key);
    return null;
  }
  return entry.value;
}

function writeCached<T>(map: Map<string, CachedEntry<T>>, key: string, value: T): void {
  if (map.size >= CLIENT_MAX_CACHE && !map.has(key)) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
  }
  map.set(key, { value, expiresAt: Date.now() + CLIENT_TTL_MS });
}

export async function fetchProblemMetadata(slug: string): Promise<LeetCodeProblemMeta | null> {
  const clean = slug.trim().toLowerCase();
  if (!clean) return null;
  const cached = readCached(metaCache, clean);
  if (cached) return cached;

  try {
    const meta = await apiFetch<LeetCodeProblemMeta>(
      `/api/leetcode/problem/${encodeURIComponent(clean)}`
    );
    if (meta) writeCached(metaCache, clean, meta);
    return meta;
  } catch {
    return null;
  }
}

export async function fetchProblemGuide(slug: string): Promise<ProblemGuideResponse> {
  const clean = slug.trim().toLowerCase();
  const cached = readCached(guideCache, clean);
  if (cached) return cached;

  const guide = await apiFetch<ProblemGuideResponse>(
    `/api/leetcode/problem/${encodeURIComponent(clean)}/guide`
  );
  writeCached(guideCache, clean, guide);
  return guide;
}

export async function fetchProgressiveHints(slug: string): Promise<ProgressiveHintsResponse> {
  const clean = slug.trim().toLowerCase();
  const cached = readCached(hintsCache, clean);
  if (cached) return cached;

  const hints = await apiFetch<ProgressiveHintsResponse>(
    `/api/leetcode/problem/${encodeURIComponent(clean)}/hints`
  );
  writeCached(hintsCache, clean, hints);
  return hints;
}
