import { NextResponse } from 'next/server';
import { sanitizeText } from '@/lib/security';
import {
  checkLoginThrottle,
  clearLoginThrottle,
  createSessionForUser,
  getClientIp,
  recordLoginFailure,
} from '@/server/auth';
import { verifyPasswordServer } from '@/server/crypto';
import { readDb, toPublicUser } from '@/server/db';
import { verifyTurnstileToken } from '@/server/turnstile';

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      identifier?: string;
      password?: string;
      turnstileToken?: string;
    };

    const identifier = sanitizeText(String(body.identifier ?? ''), 160).toLowerCase();
    const password = String(body.password ?? '');
    if (!identifier || !password || password.length > 128) {
      return NextResponse.json(
        { ok: false, error: 'Lütfen kullanıcı adı/e-posta ve şifrenizi girin.' },
        { status: 400 }
      );
    }

    const ip = await getClientIp();
    const throttleKey = `${ip}:${identifier}`;
    const throttle = checkLoginThrottle(throttleKey);
    if (!throttle.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: `Çok fazla hatalı giriş denemesi. Lütfen ${throttle.retryAfterSeconds} saniye sonra tekrar deneyin.`,
        },
        { status: 429 }
      );
    }

    // Yönetici girişinde Turnstile yalnızca normal üyelere uygulanabilir; Turnstile anahtarı varsa kontrol et
    const turnstile = await verifyTurnstileToken(body.turnstileToken, ip);
    if (!turnstile.ok) {
      return NextResponse.json({ ok: false, error: turnstile.error }, { status: 400 });
    }

    const db = await readDb();
    const matched = db.users.find(
      (u) => u.email.toLowerCase() === identifier || u.username.toLowerCase() === identifier
    );

    if (!matched || !verifyPasswordServer(password, matched.passwordSalt, matched.passwordHash)) {
      const fail = recordLoginFailure(throttleKey);
      return NextResponse.json(
        {
          ok: false,
          error: fail.locked
            ? `Çok fazla hatalı giriş denemesi. Güvenlik için ${fail.retryAfterSeconds} saniye bekleyin.`
            : 'Kullanıcı bilgileri veya şifre hatalı.',
        },
        { status: fail.locked ? 429 : 401 }
      );
    }

    clearLoginThrottle(throttleKey);
    await createSessionForUser(matched.id);

    return NextResponse.json({ ok: true, user: toPublicUser(matched) });
  } catch (err) {
    console.error('POST /api/auth/login failed:', err);
    return NextResponse.json({ ok: false, error: 'Giriş sırasında sunucu hatası.' }, { status: 500 });
  }
}
