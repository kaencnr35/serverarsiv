import { NextResponse } from 'next/server';
import { createSessionForUser } from '@/server/auth';
import { getBaseUrl } from '@/server/mailer';
import { consumeVerificationToken } from '@/server/verification';

export async function GET(request: Request) {
  const base = getBaseUrl(request);
  try {
    const token = new URL(request.url).searchParams.get('token') ?? '';
    const userId = await consumeVerificationToken(token);
    if (userId) {
      await createSessionForUser(userId);
      return NextResponse.redirect(new URL('/?mail=onaylandi', base));
    }
    return NextResponse.redirect(new URL('/?mail=gecersiz', base));
  } catch (err) {
    console.error('GET /api/auth/verify failed:', err);
    return NextResponse.redirect(new URL('/?mail=gecersiz', base));
  }
}
