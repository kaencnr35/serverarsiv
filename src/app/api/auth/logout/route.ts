import { NextResponse } from 'next/server';
import { destroyCurrentSession } from '@/server/auth';

export async function POST() {
  try {
    await destroyCurrentSession();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('POST /api/auth/logout failed:', err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
