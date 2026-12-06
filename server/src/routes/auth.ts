import { Router } from 'express';
import { env, isOAuthConfigured } from '../config/env.js';
import {
  consumeOneTimeTicket,
  consumePendingOAuthState,
  exchangeCodeForToken,
  initiateOAuthFlow,
  issueOneTimeTicket,
  verifyGitHubToken,
} from '../services/githubOAuth.js';
import { sessionStore } from '../services/sessionStore.js';

export const authRouter = Router();

function buildCompleteRedirect(params: {
  query: Record<string, string>;
}): string {
  const url = new URL('/auth/github/complete', env.githubCallbackUrl);
  for (const [k, v] of Object.entries(params.query)) {
    url.searchParams.set(k, v);
  }
  return url.toString();
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

authRouter.get('/github/config', (_req, res) => {
  res.json({
    oauthConfigured: isOAuthConfigured(),
    callbackUrl: env.githubCallbackUrl,
  });
});

// Requirement 2: GET /auth/github initiates GitHub OAuth with state + PKCE
authRouter.get('/github', (req, res) => {
  const extensionId =
    typeof req.query.extensionId === 'string' ? req.query.extensionId.trim() : undefined;
  const enableUpload = req.query.writeAccess === 'true' || req.query.enableUpload === 'true';
  const includePrivateRepos = req.query.includePrivateRepos === 'true';

  try {
    const { authUrl } = initiateOAuthFlow({
      extensionId,
      enableUpload,
      includePrivateRepos,
      redirectUri: env.githubCallbackUrl,
    });
    res.redirect(302, authUrl);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to initiate GitHub OAuth.';
    res.redirect(
      302,
      buildCompleteRedirect({
        query: { oauth: 'error', message },
      })
    );
  }
});

// Requirement 3, 4, 5, 6, 7, 8: GET /auth/github/callback validates state + PKCE,
// exchanges code on backend, fetches profile, stores encrypted token, redirects to dashboard.
authRouter.get('/github/callback', async (req, res) => {
  const oauthError =
    (typeof req.query.error_description === 'string' && req.query.error_description) ||
    (typeof req.query.error === 'string' && req.query.error) ||
    '';
  const code = typeof req.query.code === 'string' ? req.query.code.trim() : '';
  const state = typeof req.query.state === 'string' ? req.query.state.trim() : '';

  const pending = state ? consumePendingOAuthState(state) : null;

  if (oauthError) {
    res.redirect(
      302,
      buildCompleteRedirect({
        query: { oauth: 'error', message: `GitHub authorization declined: ${oauthError}` },
      })
    );
    return;
  }

  if (!code || !state || !pending) {
    const message = 'Invalid or expired OAuth state. Please restart GitHub sign-in from CodeSync AI.';
    res.redirect(
      302,
      buildCompleteRedirect({
        query: { oauth: 'error', message },
      })
    );
    return;
  }

  try {
    const { accessToken, scopes } = await exchangeCodeForToken({
      code,
      redirectUri: pending.redirectUri,
      codeVerifier: pending.codeVerifier,
    });

    const verified = await verifyGitHubToken(accessToken);
    const effectiveScopes = scopes.length > 0 ? scopes : verified.scopes;

    const session = sessionStore.create({
      accessToken,
      scopes: effectiveScopes,
      authMethod: 'oauth',
      user: verified.user,
    });

    const ticket = issueOneTimeTicket(session.sessionId);
    res.redirect(
      302,
      buildCompleteRedirect({
        query: { oauth: 'success', ticket, login: verified.user.login },
      })
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'GitHub OAuth token exchange failed.';
    res.redirect(
      302,
      buildCompleteRedirect({
        query: { oauth: 'error', message },
      })
    );
  }
});

authRouter.get('/github/complete', (req, res) => {
  const oauth = typeof req.query.oauth === 'string' ? req.query.oauth : 'success';
  const login = typeof req.query.login === 'string' ? req.query.login : '';
  const message = typeof req.query.message === 'string' ? req.query.message : '';

  if (oauth === 'error') {
    res.status(400).send(`
      <html>
        <head><title>CodeSync AI — GitHub Auth Error</title></head>
        <body style="font-family:Inter,system-ui,sans-serif;background:#090b10;color:#fda4af;padding:48px;text-align:center;">
          <h2>GitHub Authentication Failed</h2>
          <p style="color:#cbd5e1;">${escapeHtml(message || 'Please return to CodeSync AI and try again.')}</p>
        </body>
      </html>
    `);
    return;
  }

  res.status(200).send(`
    <html>
      <head><title>CodeSync AI — Connected</title></head>
      <body style="font-family:Inter,system-ui,sans-serif;background:#090b10;color:#f1f5f9;padding:48px;text-align:center;">
        <h2>Connected${login ? ` as @${escapeHtml(login)}` : ''}</h2>
        <p style="color:#94a3b8;">Redirecting to your CodeSync AI Dashboard...</p>
      </body>
    </html>
  `);
});

// Exchanges the short-lived one-time redirect ticket for an opaque session token (never the GitHub access_token)
authRouter.post('/claim', (req, res) => {
  const { ticket } = req.body as { ticket?: string };
  if (!ticket) {
    res.status(400).json({ error: 'OAuth ticket is required.' });
    return;
  }

  const sessionId = consumeOneTimeTicket(ticket);
  if (!sessionId) {
    res.status(401).json({ error: 'OAuth ticket is invalid or expired. Please reconnect GitHub.' });
    return;
  }

  const session = sessionStore.get(sessionId);
  if (!session) {
    res.status(401).json({ error: 'Session no longer exists.' });
    return;
  }

  res.json({
    sessionToken: session.sessionId,
    user: session.user,
    scopes: session.scopes,
    authMethod: session.authMethod,
  });
});

// Optional Personal Access Token fallback (also stored encrypted server-side only)
authRouter.post('/github/pat', async (req, res) => {
  try {
    const { token } = req.body as { token?: string };
    const cleaned = (token ?? '').trim();
    if (!cleaned) {
      res.status(400).json({ error: 'A GitHub Personal Access Token is required.' });
      return;
    }

    const verified = await verifyGitHubToken(cleaned);
    const session = sessionStore.create({
      accessToken: cleaned,
      scopes: verified.scopes,
      authMethod: 'pat',
      user: verified.user,
    });

    res.json({
      sessionToken: session.sessionId,
      user: session.user,
      scopes: session.scopes,
      authMethod: session.authMethod,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Token verification failed.';
    res.status(401).json({ error: message });
  }
});

authRouter.get('/session', async (req, res) => {
  const sessionToken = req.header('x-session-token') || '';
  const session = sessionStore.get(sessionToken);
  if (!session) {
    res.status(401).json({ error: 'Session is missing or expired.' });
    return;
  }

  try {
    const verified = await verifyGitHubToken(session.accessToken);
    session.user = verified.user;
    if (verified.scopes.length > 0) {
      session.scopes = verified.scopes;
    }
    res.json({
      authenticated: true,
      user: session.user,
      scopes: session.scopes,
      authMethod: session.authMethod,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'GitHub session verification failed.';
    if (/invalid or expired|revoked/i.test(msg)) {
      sessionStore.delete(sessionToken);
      res.status(401).json({ error: 'GitHub session expired or revoked.' });
      return;
    }
    res.status(502).json({ error: msg });
  }
});

authRouter.post('/logout', (req, res) => {
  const sessionToken = req.header('x-session-token') || '';
  if (sessionToken) {
    sessionStore.delete(sessionToken);
  }
  res.json({ ok: true });
});
