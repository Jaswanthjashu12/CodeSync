import { DEFAULT_AUTH_STATE, getAuthState, getSettings, saveAuthState } from './storage';

export class ApiRequestError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const inflightGetRequests = new Map<string, Promise<unknown>>();

export async function apiFetch<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    body?: unknown;
    authenticated?: boolean;
  } = {}
): Promise<T> {
  const method = options.method ?? 'GET';
  const settings = await getSettings();
  const baseUrl = settings.backendUrl.replace(/\/+$/, '');
  const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
  const dedupeKey = method === 'GET' ? `${url}::${Boolean(options.authenticated)}` : null;

  if (dedupeKey) {
    const existing = inflightGetRequests.get(dedupeKey);
    if (existing) {
      return existing as Promise<T>;
    }
  }

  const runRequest = async (): Promise<T> => {
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };

    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }

    if (settings.geminiApiKey?.trim()) {
      headers['x-gemini-key'] = settings.geminiApiKey.trim();
    }

    if (options.authenticated) {
      const auth = await getAuthState();
      if (!auth.sessionToken) {
        throw new ApiRequestError('Please connect your GitHub account first.', 401);
      }
      headers['x-session-token'] = auth.sessionToken;
    }

    let response: Response;
    try {
      response = await fetch(url, {
        method,
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      });
    } catch {
      throw new ApiRequestError(
        `Cannot reach CodeSync AI server at ${baseUrl}. Make sure the backend server is running.`,
        0
      );
    }

    const text = await response.text();
    let parsed: Record<string, unknown> = {};
    if (text) {
      try {
        parsed = JSON.parse(text) as Record<string, unknown>;
      } catch {
        parsed = { error: text };
      }
    }

    if (!response.ok) {
      if (response.status === 401 && options.authenticated) {
        await saveAuthState(DEFAULT_AUTH_STATE);
      }
      const msg =
        typeof parsed.error === 'string'
          ? parsed.error
          : `Request failed with status ${response.status}`;
      throw new ApiRequestError(msg, response.status);
    }

    return parsed as T;
  };

  if (!dedupeKey) {
    return runRequest();
  }

  const promise = runRequest().finally(() => {
    inflightGetRequests.delete(dedupeKey);
  });
  inflightGetRequests.set(dedupeKey, promise);
  return promise;
}
