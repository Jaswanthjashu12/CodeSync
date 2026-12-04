import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { env } from '../config/env.js';
import type { GitHubSessionData } from '../types/index.js';

const SESSION_FILE = path.resolve(process.cwd(), '.codesync-sessions.enc');

function deriveKey(): Buffer {
  return crypto.createHash('sha256').update(env.sessionSecret).digest();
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
      // Best-effort local persistence
    }
  }

  create(data: Omit<GitHubSessionData, 'sessionId' | 'createdAt'>): GitHubSessionData {
    const sessionId = crypto.randomBytes(32).toString('hex');
    const session: GitHubSessionData = {
      ...data,
      sessionId,
      createdAt: new Date().toISOString(),
    };
    this.sessions.set(sessionId, session);
    this.save();
    return session;
  }

  get(sessionId: string): GitHubSessionData | null {
    if (!sessionId) return null;
    return this.sessions.get(sessionId) ?? null;
  }

  delete(sessionId: string): boolean {
    const removed = this.sessions.delete(sessionId);
    if (removed) this.save();
    return removed;
  }
}

export const sessionStore = new EncryptedSessionStore();
