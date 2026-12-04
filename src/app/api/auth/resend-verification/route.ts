import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/server/auth';
import { getBaseUrl } from '@/server/mailer';
import { issueVerificationEmail } from '@/server/verification';

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ ok: false, error: 'Giriş yapmalısınız.' }, { status: 401 });
    }
    const result = await issueVerificationEmail(user.id, getBaseUrl(request));
    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 429 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('POST /api/auth/resend-verification failed:', err);
    return NextResponse.json({ ok: false, error: 'Mail gönderilemedi.' }, { status: 500 });
  }
}
