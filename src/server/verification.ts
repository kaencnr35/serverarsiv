import crypto from 'node:crypto';
import { getSessionSecret, hashPasswordServer, sha256HexServer } from './crypto';
import { mutateDb } from './db';
import { buildResetEmail, buildVerifyEmail, sendMail } from './mailer';

const VERIFY_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_SENDS_PER_DAY = 5;
const DAY_MS = 24 * 60 * 60 * 1000;

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  'guerrillamail.com',
  'guerrillamail.net',
  '10minutemail.com',
  'tempmail.com',
  'temp-mail.org',
  'yopmail.com',
  'trashmail.com',
  'sharklasers.com',
  'getnada.com',
  'dispostable.com',
  'maildrop.cc',
  'throwawaymail.com',
  'fakeinbox.com',
  'moakt.com',
  'tempail.com',
  'emailondeck.com',
  'mintemail.com',
]);

export function isDisposableEmail(email: string): boolean {
  const domain = email.split('@')[1]?.toLowerCase().trim();
  return Boolean(domain && DISPOSABLE_DOMAINS.has(domain));
}

function newToken(): { raw: string; hash: string } {
  const raw = crypto.randomBytes(32).toString('hex');
  return { raw, hash: hashToken(raw) };
}

function hashToken(raw: string): string {
  return sha256HexServer(`${raw}:${getSessionSecret()}`);
}

type SendCheck = { ok: true } | { ok: false; error: string };

function checkSendLimit(log: number[] | undefined, now: number): SendCheck {
  const recent = (log ?? []).filter((t) => now - t < DAY_MS);
  const last = recent.length > 0 ? Math.max(...recent) : 0;
  if (last && now - last < RESEND_COOLDOWN_MS) {
    const wait = Math.ceil((RESEND_COOLDOWN_MS - (now - last)) / 1000);
    return { ok: false, error: `Yeni mail için ${wait} saniye bekleyin.` };
  }
  if (recent.length >= MAX_SENDS_PER_DAY) {
    return { ok: false, error: 'Bugün için mail gönderme sınırına ulaşıldı. Yarın tekrar deneyin.' };
  }
  return { ok: true };
}

/** Kullanıcıya yeni bir e-posta onay bağlantısı gönderir (hız sınırlı). */
export async function issueVerificationEmail(
  userId: string,
  baseUrl: string
): Promise<{ ok: true; dev?: boolean } | { ok: false; error: string }> {
  const token = newToken();
  const now = Date.now();

  const prepared = await mutateDb((db) => {
    const user = db.users.find((u) => u.id === userId);
    if (!user) return { ok: false as const, error: 'Hesap bulunamadı.' };
    if (user.emailVerified !== false) {
      return { ok: false as const, error: 'E-posta adresiniz zaten onaylı.' };
    }
    const limit = checkSendLimit(user.verifySendLog, now);
    if (!limit.ok) return limit;
    user.verifyTokenHash = token.hash;
    user.verifyExpiresAt = now + VERIFY_TTL_MS;
    user.verifySendLog = [...(user.verifySendLog ?? []).filter((t) => now - t < DAY_MS), now];
    return { ok: true as const, email: user.email, username: user.username };
  });

  if (!prepared.ok) return prepared;

  const link = `${baseUrl}/api/auth/verify?token=${token.raw}`;
  const mail = buildVerifyEmail(prepared.username, link);
  const sent = await sendMail({ ...mail, to: prepared.email });
  if (!sent.ok) return { ok: false, error: sent.error ?? 'E-posta gönderilemedi.' };
  return { ok: true, dev: sent.dev };
}

/** Onay token'ını doğrular; geçerliyse hesabı onaylı yapar ve kullanıcı id'sini döner. */
export async function consumeVerificationToken(raw: string): Promise<string | null> {
  if (!/^[a-f0-9]{64}$/.test(raw)) return null;
  const hash = hashToken(raw);
  const now = Date.now();
  return mutateDb((db) => {
    const user = db.users.find(
      (u) => u.verifyTokenHash === hash && (u.verifyExpiresAt ?? 0) > now
    );
    if (!user) return null;
    user.emailVerified = true;
    user.verifyTokenHash = undefined;
    user.verifyExpiresAt = undefined;
    return user.id;
  });
}

/**
 * Şifre sıfırlama maili gönderir. Hesap yoksa veya limit dolduysa da sessizce başarılı döner
 * (e-posta adreslerinin sızdırılmasını önlemek için).
 */
export async function issuePasswordReset(email: string, baseUrl: string): Promise<void> {
  const token = newToken();
  const now = Date.now();
  const normalized = email.trim().toLowerCase();

  const prepared = await mutateDb((db) => {
    const user = db.users.find((u) => u.email.toLowerCase() === normalized);
    if (!user) return null;
    const limit = checkSendLimit(user.resetSendLog, now);
    if (!limit.ok) return null;
    user.resetTokenHash = token.hash;
    user.resetExpiresAt = now + RESET_TTL_MS;
    user.resetSendLog = [...(user.resetSendLog ?? []).filter((t) => now - t < DAY_MS), now];
    return { email: user.email, username: user.username };
  });

  if (!prepared) return;
  const link = `${baseUrl}/sifre-sifirla?token=${token.raw}`;
  const mail = buildResetEmail(prepared.username, link);
  await sendMail({ ...mail, to: prepared.email });
}

/** Geçerli sıfırlama token'ıyla yeni şifre atar; tüm oturumları düşürür. */
export async function consumePasswordReset(raw: string, newPassword: string): Promise<boolean> {
  if (!/^[a-f0-9]{64}$/.test(raw)) return false;
  const hash = hashToken(raw);
  const now = Date.now();
  const { salt, hash: passwordHash } = hashPasswordServer(newPassword);
  return mutateDb((db) => {
    const user = db.users.find((u) => u.resetTokenHash === hash && (u.resetExpiresAt ?? 0) > now);
    if (!user) return false;
    user.passwordSalt = salt;
    user.passwordHash = passwordHash;
    user.resetTokenHash = undefined;
    user.resetExpiresAt = undefined;
    // Sıfırlama maili alabilmek e-posta sahipliğini de kanıtlar.
    user.emailVerified = true;
    db.sessions = db.sessions.filter((s) => s.userId !== user.id);
    return true;
  });
}
