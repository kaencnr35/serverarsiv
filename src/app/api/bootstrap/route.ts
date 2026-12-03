import { NextResponse } from 'next/server';
import { getAuthenticatedUser, getVoterKey } from '@/server/auth';
import { buildBootstrapPayload } from '@/server/db';

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    const voterKey = await getVoterKey(user?.id);
    const data = await buildBootstrapPayload(user, voterKey);
    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    console.error('GET /api/bootstrap failed:', err);
    return NextResponse.json({ error: 'Veriler yüklenemedi.' }, { status: 500 });
  }
}
