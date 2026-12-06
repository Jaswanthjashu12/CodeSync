import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { env } from '../config/env.js';
import type { GitHubSessionData } from '../types/index.js';

const SESSION_FILE = path.resolve(process.cwd(), '.codesync-sessions.enc');
const SEALED_PREFIX = 'cs1.';

function deriveKey(): Buffer {
  return crypto.createHash('sha256').update(env.sessionSecret).digest();
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function sealSessionPayload(session: GitHubSessionData): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', deriveKey(), iv);
  const json = JSON.stringify(session);
  const encrypted = Buffer.concat([cipher.update(json, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${SEALED_PREFIX}${iv.toString('base64url')}.${tag.toString('base64url')}.${encrypted.toString('base64url')}`;
}

function unsealSessionPayload(token: string): GitHubSessionData | null {
  if (!token.startsWith(SEALED_PREFIX)) return null;
  const parts = token.slice(SEALED_PREFIX.length).split('.');
  if (parts.length !== 3) return null;
  const [ivB64, tagB64, dataB64] = parts;
  if (!ivB64 || !tagB64 || !dataB64) return null;

  try {
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      deriveKey(),
      Buffer.from(ivB64, 'base64url')
    );
    decipher.setAuthTag(Buffer.from(tagB64, 'base64url'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataB64, 'base64url')),
      decipher.final(),
    ]).toString('utf8');
    const parsed = JSON.parse(decrypted) as GitHubSessionData;
    if (!parsed || typeof parsed.accessToken !== 'string' || !parsed.user?.login) {
      return null;
    }
    return {
      ...parsed,
      sessionId: token,
    };
  } catch {
    return null;
  }
}

function encryptText(plaintext: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', deriveKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return JSON.stringify({
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    data: encrypted.toString('base64'),
  });
}

function decryptText(raw: string): string {
  const parsed = JSON.parse(raw) as { iv: string; tag: string; data: string };
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    deriveKey(),
    Buffer.from(parsed.iv, 'base64')
  );
  decipher.setAuthTag(Buffer.from(parsed.tag, 'base64'));
  return Buffer.concat([
    decipher.update(Buffer.from(parsed.data, 'base64')),
    decipher.final(),
  ]).toString('utf8');
}

class EncryptedSessionStore {
  private sessions = new Map<string, GitHubSessionData>();
  private revokedTokenHashes = new Set<string>();

  constructor() {
    this.load();
  }

  private load(): void {
    try {
      if (!fs.existsSync(SESSION_FILE)) return;
      const raw = fs.readFileSync(SESSION_FILE, 'utf8');
      if (!raw.trim()) return;
      const entries = JSON.parse(decryptText(raw)) as Array<[string, GitHubSessionData]>;
      this.sessions = new Map(entries);
    } catch {
      this.sessions = new Map();
    }
  }

  private save(): void {
    try {
      const encrypted = encryptText(JSON.stringify(Array.from(this.sessions.entries())));
      fs.writeFileSync(SESSION_FILE, encrypted, { encoding: 'utf8', mode: 0o600 });
    } catch {
      // Best-effort local persistence; sealed cs1.* tokens survive restarts statelessly
    }
  }

  create(data: Omit<GitHubSessionData, 'sessionId' | 'createdAt'>): GitHubSessionData {
    const internalId = crypto.randomBytes(16).toString('hex');
    const createdAt = new Date().toISOString();
    const baseSession: GitHubSessionData = {
      ...data,
      sessionId: internalId,
      createdAt,
    };
    const sealedToken = sealSessionPayload(baseSession);
    const session: GitHubSessionData = {
      ...baseSession,
      sessionId: sealedToken,
    };
    this.sessions.set(sealedToken, session);
    this.save();
    return session;
  }

  get(sessionId: string): GitHubSessionData | null {
    if (!sessionId) return null;
    if (this.revokedTokenHashes.has(hashToken(sessionId))) {
      return null;
    }

    const inMemory = this.sessions.get(sessionId);
    if (inMemory) return inMemory;

    // Recover statelessly after server restart or Render free-tier spin-down
    const recovered = unsealSessionPayload(sessionId);
    if (recovered) {
      this.sessions.set(sessionId, recovered);
      return recovered;
    }

    return null;
  }

  delete(sessionId: string): boolean {
    if (!sessionId) return false;
    this.revokedTokenHashes.add(hashToken(sessionId));
    const removed = this.sessions.delete(sessionId);
    if (removed) this.save();
    return removed || sessionId.startsWith(SEALED_PREFIX);
  }

  /** Test helper to simulate an ephemeral server restart / spin-down */
  clearMemoryCacheForTest(): void {
    this.sessions.clear();
  }
}

export const sessionStore = new EncryptedSessionStore();
