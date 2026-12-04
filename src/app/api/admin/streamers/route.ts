import { NextResponse } from 'next/server';
import { newCommunityId, parseStreamerInput } from '@/server/communityHelpers';
import { requireAdminUser } from '@/server/auth';
import { mutateDb } from '@/server/db';
import { StreamerItem } from '@/types/server';

export async function POST(request: Request) {
  try {
    const admin = await requireAdminUser();
    if (!admin) {
      return NextResponse.json({ ok: false, error: 'Yönetici yetkisi gerekir.' }, { status: 403 });
    }
    const raw = await request.json().catch(() => ({}));

    const result = await mutateDb((db) => {
      const parsed = parseStreamerInput(raw, db.servers);
      if (!parsed.ok) return parsed;
      const item: StreamerItem = {
        id: newCommunityId('str'),
        createdAt: new Date().toISOString(),
        ...parsed.value,
      };
      db.streamers.unshift(item);
      return { ok: true as const, item };
    });

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
    }
    return NextResponse.json({ ok: true, streamer: result.item }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/streamers failed:', err);
    return NextResponse.json({ ok: false, error: 'Yayıncı eklenemedi.' }, { status: 500 });
  }
}
