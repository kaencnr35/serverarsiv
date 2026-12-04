import { NextResponse } from 'next/server';
import { consumePasswordReset } from '@/server/verification';

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      token?: string;
      password?: string;
    };
    const password = String(body.password ?? '');
    if (password.length < 6 || password.length > 128) {
      return NextResponse.json(
        { ok: false, error: 'Şifreniz 6 ile 128 karakter arasında olmalıdır.' },
        { status: 400 }
      );
    }
    const ok = await consumePasswordReset(String(body.token ?? ''), password);
    if (!ok) {
      return NextResponse.json(
        { ok: false, error: 'Bağlantı geçersiz veya süresi dolmuş. Yeni bir sıfırlama isteyin.' },
        { status: 400 }
      );
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('POST /api/auth/reset-password failed:', err);
    return NextResponse.json({ ok: false, error: 'Şifre güncellenemedi.' }, { status: 500 });
  }
}
