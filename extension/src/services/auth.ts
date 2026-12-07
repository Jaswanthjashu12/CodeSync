import type { AuthState, GitHubUser } from '../types';
import { ApiRequestError, apiFetch } from './api';
import {
  clearGitHubData,
  DEFAULT_AUTH_STATE,
  getAuthState,
  getSettings,
  saveAuthState,
  saveSettings,
  setLocalValue,
} from './storage';

interface AuthResponsePayload {
  sessionToken: string;
  user: GitHubUser;
  scopes: string[];
  authMethod: 'oauth' | 'pat';
}

export async function getOAuthConfig(): Promise<{
  oauthConfigured: boolean;
  callbackUrl: string;
}> {
  return apiFetch<{ oauthConfigured: boolean; callbackUrl: string }>('/auth/github/config');
}

export function hasRepoWriteAccess(auth: AuthState): boolean {
  if (!auth.connected) return false;
  if (auth.authMethod === 'pat') return true;
  return auth.scopes.some((s) => s === 'repo' || s === 'public_repo');
}

export async function buildGitHubAuthStartUrl(options?: {
  enableUpload?: boolean;
  includePrivateRepos?: boolean;
}): Promise<string> {
  const settings = await getSettings();
  const baseUrl = settings.backendUrl.replace(/\/+$/, '');
  const enableUpload = options?.enableUpload ?? settings.enableSolutionUpload;
  const includePrivateRepos =
    options?.includePrivateRepos ?? settings.includePrivateReposInOAuth;

  const url = new URL(`${baseUrl}/auth/github`);
  url.searchParams.set('extensionId', chrome.runtime.id);
  url.searchParams.set('writeAccess', String(Boolean(enableUpload)));
  url.searchParams.set('includePrivateRepos', String(Boolean(includePrivateRepos)));
  return url.toString();
}

export async function startGitHubOAuth(options?: {
  enableUpload?: boolean;
  includePrivateRepos?: boolean;
  openInCurrentTab?: boolean;
}): Promise<void> {
  if (options?.enableUpload !== undefined || options?.includePrivateRepos !== undefined) {
    await saveSettings({
      ...(options.enableUpload !== undefined
        ? {
            enableSolutionUpload: options.enableUpload,
            ...(options.enableUpload ? { autoUploadOnAccept: true } : {}),
          }
        : {}),
      ...(options.includePrivateRepos !== undefined
        ? { includePrivateReposInOAuth: options.includePrivateRepos }
        : {}),
    });
  }

  const authUrl = await buildGitHubAuthStartUrl(options);
  if (options?.openInCurrentTab && typeof window !== 'undefined') {
    window.location.href = authUrl;
    return;
  }

  await chrome.tabs.create({ url: authUrl });
}

export async function claimOAuthTicket(ticket: string): Promise<AuthState> {
  const session = await apiFetch<AuthResponsePayload>('/auth/claim', {
    method: 'POST',
    body: { ticket },
  });

  const nextAuth: AuthState = {
    connected: true,
    sessionToken: session.sessionToken,
    user: session.user,
    scopes: session.scopes,
    authMethod: session.authMethod,
  };
  await saveAuthState(nextAuth);
  if (hasRepoWriteAccess(nextAuth)) {
    await saveSettings({ enableSolutionUpload: true, autoUploadOnAccept: true });
  }
  await setLocalValue('lastError', null);
  return nextAuth;
}

export async function connectGitHubWithPat(personalAccessToken: string): Promise<AuthState> {
  const session = await apiFetch<AuthResponsePayload>('/auth/github/pat', {
    method: 'POST',
    body: { token: personalAccessToken },
  });

  const nextAuth: AuthState = {
    connected: true,
    sessionToken: session.sessionToken,
    user: session.user,
    scopes: session.scopes,
    authMethod: session.authMethod,
  };
  await saveAuthState(nextAuth);
  if (hasRepoWriteAccess(nextAuth)) {
    await saveSettings({ enableSolutionUpload: true, autoUploadOnAccept: true });
  }
  await setLocalValue('lastError', null);
  return nextAuth;
}

export async function verifySession(): Promise<AuthState> {
  const current = await getAuthState();
  if (!current.sessionToken) {
    return DEFAULT_AUTH_STATE;
  }

  try {
    const res = await apiFetch<{
      authenticated: boolean;
      user: GitHubUser;
      scopes: string[];
      authMethod: 'oauth' | 'pat';
    }>('/auth/session', { authenticated: true });

    const nextAuth: AuthState = {
      connected: res.authenticated,
      sessionToken: current.sessionToken,
      user: res.user,
      scopes: res.scopes,
      authMethod: res.authMethod,
    };
    await saveAuthState(nextAuth);
    return nextAuth;
  } catch (err) {
    if (err instanceof ApiRequestError && err.status === 401) {
      await saveAuthState(DEFAULT_AUTH_STATE);
      return DEFAULT_AUTH_STATE;
    }
    return current;
  }
}

export async function disconnectGitHub(): Promise<void> {
  try {
    await apiFetch('/auth/logout', { method: 'POST', authenticated: true });
  } catch {
    // Clear local session regardless of server reachability
  }
  await Promise.all([
    saveAuthState(DEFAULT_AUTH_STATE),
    clearGitHubData(),
  ]);
}
