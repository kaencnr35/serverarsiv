import crypto from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { getSessionSecret, sha256HexServer } from './crypto';
import { mutateDb, readDb, StoredServerUser } from './db';

export const SESSION_COOKIE_NAME = 'sa_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 14; // 14 gün

const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_COOLDOWN_MS = 30_000;
const throttleMap = new Map<string, { failedCount: number; lockedUntil: number }>();

export async function getClientIp(): Promise<string> {
  const h = await headers();
  const cfIp = h.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;
  const xff = h.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (xff) return xff;
  return h.get('x-real-ip')?.trim() || '127.0.0.1';
}

export async function getVoterKey(userId?: string | null): Promise<string> {
  if (userId) return `u:${userId}`;
  const ip = await getClientIp();
  return `ip:${sha256HexServer(`${ip}:${getSessionSecret()}`).slice(0, 24)}`;
}

export function checkLoginThrottle(key: string): { ok: true } | { ok: false; retryAfterSeconds: number } {
  const now = Date.now();
  const rec = throttleMap.get(key);
  if (rec && rec.lockedUntil > now) {
    return { ok: false, retryAfterSeconds: Math.ceil((rec.lockedUntil - now) / 1000) };
  }
  return { ok: true };
}

export function recordLoginFailure(key: string): { locked: boolean; retryAfterSeconds?: number } {
  const now = Date.now();
  const prev = throttleMap.get(key) ?? { failedCount: 0, lockedUntil: 0 };
  const nextCount = prev.failedCount + 1;
  if (nextCount >= MAX_LOGIN_ATTEMPTS) {
    throttleMap.set(key, { failedCount: 0, lockedUntil: now + LOGIN_COOLDOWN_MS });
    return { locked: true, retryAfterSeconds: Math.ceil(LOGIN_COOLDOWN_MS / 1000) };
  }
  throttleMap.set(key, { failedCount: nextCount, lockedUntil: 0 });
  return { locked: false };
}

export function clearLoginThrottle(key: string): void {
  throttleMap.delete(key);
}

export async function createSessionForUser(userId: string): Promise<string> {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = sha256HexServer(`${rawToken}:${getSessionSecret()}`);
  const expiresAt = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;

  await mutateDb((db) => {
    db.sessions = db.sessions.filter((s) => s.expiresAt > Date.now());
    db.sessions.push({ tokenHash, userId, expiresAt });
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
    secure: process.env.NODE_ENV === 'production',
  });

  return rawToken;
}

export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const tokenHash = sha256HexServer(`${rawToken}:${getSessionSecret()}`);
    await mutateDb((db) => {
      db.sessions = db.sessions.filter((s) => s.tokenHash !== tokenHash);
    });
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getAuthenticatedUser(): Promise<StoredServerUser | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = sha256HexServer(`${rawToken}:${getSessionSecret()}`);
  const db = await readDb();
  const session = db.sessions.find((s) => s.tokenHash === tokenHash && s.expiresAt > Date.now());
  if (!session) return null;

  return db.users.find((u) => u.id === session.userId) ?? null;
}

export async function requireAdminUser(): Promise<StoredServerUser | null> {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== 'Yönetici') return null;
  return user;
}
