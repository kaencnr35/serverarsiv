import { NextResponse } from 'next/server';
import { isValidEmail } from '@/lib/security';
import { getClientIp } from '@/server/auth';
import { getBaseUrl } from '@/server/mailer';
import { verifyTurnstileToken } from '@/server/turnstile';
import { issuePasswordReset } from '@/server/verification';

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      email?: string;
      turnstileToken?: string;
    };
    const email = String(body.email ?? '').trim().toLowerCase().slice(0, 160);
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { ok: false, error: 'Geçerli bir e-posta adresi girin.' },
        { status: 400 }
      );
    }

    const ip = await getClientIp();
    const turnstile = await verifyTurnstileToken(body.turnstileToken, ip);
    if (!turnstile.ok) {
      return NextResponse.json({ ok: false, error: turnstile.error }, { status: 400 });
    }

    await issuePasswordReset(email, getBaseUrl(request));
    // Hesap var olsa da olmasa da aynı yanıt döner.
    return NextResponse.json({
      ok: true,
      message: 'Bu e-posta ile kayıtlı bir hesap varsa şifre sıfırlama bağlantısı gönderildi.',
    });
  } catch (err) {
    console.error('POST /api/auth/forgot-password failed:', err);
    return NextResponse.json({ ok: false, error: 'İşlem tamamlanamadı.' }, { status: 500 });
  }
}
