import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import test from 'node:test';
import { env } from '../config/env.js';
import {
  consumeOneTimeTicket,
  consumePendingOAuthState,
  createPkcePair,
  initiateOAuthFlow,
  issueOneTimeTicket,
  resolveScopes,
} from './githubOAuth.js';
import { sessionStore } from './sessionStore.js';

test('resolveScopes requests read:user by default and write scopes only when upload is enabled', () => {
  assert.equal(resolveScopes({ enableUpload: false, includePrivateRepos: false }), 'read:user');
  assert.equal(resolveScopes({ enableUpload: false, includePrivateRepos: true }), 'read:user');
  assert.equal(
    resolveScopes({ enableUpload: true, includePrivateRepos: false }),
    'public_repo read:user'
  );
  assert.equal(
    resolveScopes({ enableUpload: true, includePrivateRepos: true }),
    'repo read:user'
  );
});

test('createPkcePair produces valid S256 code_challenge matching code_verifier', () => {
  const { codeVerifier, codeChallenge } = createPkcePair();
  const expected = crypto.createHash('sha256').update(codeVerifier).digest('base64url');
  assert.equal(codeChallenge, expected);
  assert.ok(codeVerifier.length >= 43);
});

test('initiateOAuthFlow stores single-use state and PKCE verifier when OAuth is configured', () => {
  const prevId = env.githubClientId;
  const prevSecret = env.githubClientSecret;
  env.githubClientId = 'test_client_id';
  env.githubClientSecret = 'test_client_secret';

  try {
    const { authUrl, state } = initiateOAuthFlow({
      extensionId: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      enableUpload: false,
      redirectUri: 'http://localhost:5000/auth/github/callback',
    });

    const parsed = new URL(authUrl);
    assert.equal(parsed.origin, 'https://github.com');
    assert.equal(parsed.pathname, '/login/oauth/authorize');
    assert.equal(
      parsed.searchParams.get('redirect_uri'),
      'http://localhost:5000/auth/github/callback'
    );
    assert.equal(parsed.searchParams.get('scope'), 'read:user');
    assert.equal(parsed.searchParams.get('code_challenge_method'), 'S256');
    assert.ok(parsed.searchParams.get('code_challenge'));

    const pending = consumePendingOAuthState(state);
    assert.ok(pending);
    assert.equal(pending.extensionId, 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa');
    assert.ok(pending.codeVerifier);

    // State cannot be replayed
    assert.equal(consumePendingOAuthState(state), null);
    assert.equal(consumePendingOAuthState('tampered-state'), null);
  } finally {
    env.githubClientId = prevId;
    env.githubClientSecret = prevSecret;
  }
});

test('one-time ticket is single-use and cannot be replayed', () => {
  const ticket = issueOneTimeTicket('session-123');
  assert.equal(consumeOneTimeTicket(ticket), 'session-123');
  assert.equal(consumeOneTimeTicket(ticket), null);
});

test('sealed session token survives in-memory restart/spin-down without forcing GitHub reconnect', () => {
  const session = sessionStore.create({
    accessToken: 'gho_secret_test_token_12345',
    scopes: ['public_repo', 'read:user'],
    authMethod: 'oauth',
    user: {
      id: 42,
      login: 'testdev',
      name: 'Test Dev',
      avatarUrl: 'https://avatars.githubusercontent.com/u/42',
      htmlUrl: 'https://github.com/testdev',
      publicRepos: 5,
    },
  });

  assert.ok(session.sessionId.startsWith('cs1.'));
  assert.ok(!session.sessionId.includes('gho_secret_test_token_12345'));

  // Simulate Render Free Tier restart wiping memory & local disk map
  sessionStore.clearMemoryCacheForTest();

  const restored = sessionStore.get(session.sessionId);
  assert.ok(restored);
  assert.equal(restored.accessToken, 'gho_secret_test_token_12345');
  assert.equal(restored.user.login, 'testdev');
  assert.equal(sessionStore.get(`${session.sessionId}tampered`), null);

  assert.equal(sessionStore.delete(session.sessionId), true);
  assert.equal(sessionStore.get(session.sessionId), null);
});
