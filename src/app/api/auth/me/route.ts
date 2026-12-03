import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/server/auth';
import { toPublicUser } from '@/server/db';

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    return NextResponse.json(
      { user: user ? toPublicUser(user) : null },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('GET /api/auth/me failed:', err);
    return NextResponse.json({ user: null }, { status: 500 });
  }
}
