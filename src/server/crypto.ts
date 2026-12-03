import crypto from 'node:crypto';
import { hashPasswordSync } from '@/lib/security';

export const ADMIN_USER_ID = 'usr-admin-serverarsivi';
export const ADMIN_USERNAME = 'serverarsivi';

export function getAdminCredentialsSeed(): { salt: string; hash: string } {
  const envSalt = process.env.ADMIN_PASSWORD_SALT?.trim();
  const envHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (envSalt && envHash) {
    return { salt: envSalt, hash: envHash };
  }
  return {
    salt: 'ebebf5478b485ae65feaca321370d759',
    hash: '33ac30a66cf23d79a8946a83b2674f718d9f3ddc42b447202b13c636d7d2f372',
  };
}

export function getSessionSecret(): string {
  const fromEnv = process.env.SESSION_SECRET?.trim();
  if (fromEnv && fromEnv.length >= 16) return fromEnv;
  const fallbackSeed = process.env.DISCORD_PUBLIC_KEY || 'serverarsiv-local-dev-secret-2026';
  return crypto.createHash('sha256').update(fallbackSeed).digest('hex');
}

export function sha256HexServer(input: string): string {
  return crypto.createHash('sha256').update(input, 'utf8').digest('hex');
}

export function hashPasswordServer(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 32).toString('hex');
  return { salt, hash: `scrypt:${derived}` };
}

export function verifyPasswordServer(password: string, salt: string, storedHash: string): boolean {
  if (!password || !salt || !storedHash) return false;
  if (storedHash.startsWith('scrypt:')) {
    const expectedHex = storedHash.slice('scrypt:'.length);
    const derived = crypto.scryptSync(password, salt, 32);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }
  const computedHex = hashPasswordSync(password, salt);
  const a = Buffer.from(computedHex, 'utf8');
  const b = Buffer.from(storedHash, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function formatDateTrServer(): string {
  return new Intl.DateTimeFormat('tr-TR', {
    timeZone: 'Europe/Istanbul',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(Date.now());
}
