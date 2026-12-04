import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config();

const rawAllowedOrigins = process.env.ALLOWED_ORIGINS ?? '';
const port = Number(process.env.PORT ?? 5000);

export const env = {
  port,
  nodeEnv: process.env.NODE_ENV ?? 'development',
  githubClientId: (process.env.GITHUB_CLIENT_ID ?? '').trim(),
  githubClientSecret: (process.env.GITHUB_CLIENT_SECRET ?? '').trim(),
  githubCallbackUrl:
    (process.env.GITHUB_CALLBACK_URL ?? '').trim() ||
    `http://localhost:${port}/auth/github/callback`,
  geminiApiKey: (process.env.GEMINI_API_KEY ?? '').trim(),
  sessionSecret:
    (process.env.SESSION_SECRET ?? '').trim() ||
    crypto.createHash('sha256').update(`codesync-local-${process.cwd()}`).digest('hex'),
  allowedOrigins: rawAllowedOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};

export function isOAuthConfigured(): boolean {
  return Boolean(
    env.githubClientId &&
      env.githubClientSecret &&
      env.githubClientId !== 'your_github_client_id' &&
      env.githubClientSecret !== 'your_github_client_secret'
  );
}
