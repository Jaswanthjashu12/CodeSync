import type { GitHubSessionData } from '../types/index.js';
import { fetchWithRetry } from './httpClient.js';

const GITHUB_API = 'https://api.github.com';

export class GitHubApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function githubRequest<T>(
  session: GitHubSessionData,
  endpoint: string,
  init: RequestInit = {}
): Promise<T> {
  const url = endpoint.startsWith('http') ? endpoint : `${GITHUB_API}${endpoint}`;
  const response = await fetchWithRetry(
    url,
    {
      ...init,
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'CodeSync-AI',
        ...(init.headers ?? {}),
      },
    },
    { timeoutMs: 12000, maxRetries: init.method === 'PUT' ? 0 : 2, baseDelayMs: 300 }
  );

  if (!response.ok) {
    let message = `GitHub API error (${response.status})`;
    const remaining = response.headers.get('x-ratelimit-remaining');
    const resetEpoch = response.headers.get('x-ratelimit-reset');
    if ((response.status === 403 || response.status === 429) && remaining === '0' && resetEpoch) {
      const waitMin = Math.max(1, Math.ceil((Number(resetEpoch) * 1000 - Date.now()) / 60000));
      message = `GitHub API rate limit reached. Resets in ~${waitMin} min.`;
    } else {
      try {
        const body = (await response.json()) as { message?: string };
        if (body.message) message = body.message;
      } catch {
        // ignore parse failure
      }
    }
    throw new GitHubApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
