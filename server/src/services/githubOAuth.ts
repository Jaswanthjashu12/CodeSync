import crypto from 'node:crypto';
import { env, isOAuthConfigured } from '../config/env.js';
import type { GitHubUser } from '../types/index.js';

interface GitHubTokenResponse {
  access_token?: string;
  scope?: string;
  token_type?: string;
  error?: string;
  error_description?: string;
}

interface GitHubUserApiResponse {
  id: number;
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  public_repos: number;
  total_private_repos?: number;
}

export interface PendingOAuthRequest {
  state: string;
  codeVerifier: string;
  redirectUri: string;
  extensionId?: string;
  enableUpload: boolean;
  includePrivateRepos: boolean;
  createdAt: number;
}

interface PendingTicket {
  sessionId: string;
  createdAt: number;
}

const PENDING_TTL_MS = 10 * 60 * 1000;
const TICKET_TTL_MS = 2 * 60 * 1000;

const pendingAuths = new Map<string, PendingOAuthRequest>();
const claimTickets = new Map<string, PendingTicket>();

function cleanupExpired(): void {
  const now = Date.now();
  for (const [key, item] of pendingAuths.entries()) {
    if (now - item.createdAt > PENDING_TTL_MS) {
      pendingAuths.delete(key);
    }
  }
  for (const [key, item] of claimTickets.entries()) {
    if (now - item.createdAt > TICKET_TTL_MS) {
      claimTickets.delete(key);
    }
  }
}

export function resolveScopes(params: {
  enableUpload: boolean;
  includePrivateRepos: boolean;
}): string {
  // Minimum necessary permission: read:user for profile + public data;
  // only request repository write access when user enables solution uploading.
  if (!params.enableUpload) {
    return 'read:user';
  }
  return params.includePrivateRepos ? 'repo read:user' : 'public_repo read:user';
}

export function createPkcePair(): { codeVerifier: string; codeChallenge: string } {
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');
  return { codeVerifier, codeChallenge };
}

export function initiateOAuthFlow(params: {
  extensionId?: string;
  enableUpload?: boolean;
  includePrivateRepos?: boolean;
  redirectUri?: string;
}): { authUrl: string; state: string } {
  if (!isOAuthConfigured()) {
    throw new Error(
      'GitHub OAuth is not configured. Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in server/.env.'
    );
  }

  cleanupExpired();

  const state = crypto.randomBytes(24).toString('base64url');
  const { codeVerifier, codeChallenge } = createPkcePair();
  const redirectUri = params.redirectUri || env.githubCallbackUrl;
  const enableUpload = Boolean(params.enableUpload);
  const includePrivateRepos = Boolean(params.includePrivateRepos);

  pendingAuths.set(state, {
    state,
    codeVerifier,
    redirectUri,
    extensionId: params.extensionId,
    enableUpload,
    includePrivateRepos,
    createdAt: Date.now(),
  });

  const scope = resolveScopes({ enableUpload, includePrivateRepos });
  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', env.githubClientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('scope', scope);
  url.searchParams.set('state', state);
  url.searchParams.set('code_challenge', codeChallenge);
  url.searchParams.set('code_challenge_method', 'S256');

  return { authUrl: url.toString(), state };
}

export function consumePendingOAuthState(state: string): PendingOAuthRequest | null {
  cleanupExpired();
  const record = pendingAuths.get(state);
  if (!record) return null;
  pendingAuths.delete(state);
  if (Date.now() - record.createdAt > PENDING_TTL_MS) {
    return null;
  }
  return record;
}

export function issueOneTimeTicket(sessionId: string): string {
  cleanupExpired();
  const ticket = crypto.randomBytes(24).toString('base64url');
  claimTickets.set(ticket, { sessionId, createdAt: Date.now() });
  return ticket;
}

export function consumeOneTimeTicket(ticket: string): string | null {
  cleanupExpired();
  const entry = claimTickets.get(ticket);
  if (!entry) return null;
  claimTickets.delete(ticket);
  if (Date.now() - entry.createdAt > TICKET_TTL_MS) {
    return null;
  }
  return entry.sessionId;
}

export async function exchangeCodeForToken(params: {
  code: string;
  redirectUri: string;
  codeVerifier?: string;
}): Promise<{ accessToken: string; scopes: string[] }> {
  if (!isOAuthConfigured()) {
    throw new Error('GitHub OAuth credentials are missing on the server.');
  }

  const body: Record<string, string> = {
    client_id: env.githubClientId,
    client_secret: env.githubClientSecret,
    code: params.code,
    redirect_uri: params.redirectUri,
  };

  if (params.codeVerifier) {
    body.code_verifier = params.codeVerifier;
  }

  const response = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'User-Agent': 'CodeSync-AI',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`GitHub token exchange failed with status ${response.status}.`);
  }

  const payload = (await response.json()) as GitHubTokenResponse;
  if (payload.error || !payload.access_token) {
    throw new Error(
      payload.error_description || payload.error || 'GitHub did not return an access token.'
    );
  }

  const scopes = (payload.scope ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    accessToken: payload.access_token,
    scopes,
  };
}

export async function verifyGitHubToken(
  accessToken: string
): Promise<{ user: GitHubUser; scopes: string[] }> {
  const response = await fetch('https://api.github.com/user', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'CodeSync-AI',
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('GitHub token is invalid or expired.');
    }
    throw new Error(`GitHub verification failed with status ${response.status}.`);
  }

  const headerScopes = (response.headers.get('x-oauth-scopes') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const raw = (await response.json()) as GitHubUserApiResponse;
  return {
    user: {
      id: raw.id,
      login: raw.login,
      name: raw.name,
      avatarUrl: raw.avatar_url,
      htmlUrl: raw.html_url,
      publicRepos: raw.public_repos,
      totalPrivateRepos: raw.total_private_repos,
    },
    scopes: headerScopes,
  };
}
