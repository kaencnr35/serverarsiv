import { NextResponse } from 'next/server';
import { newCommunityId, parseGiveawayInput } from '@/server/communityHelpers';
import { requireAdminUser } from '@/server/auth';
import { mutateDb, StoredGiveaway } from '@/server/db';

export async function POST(request: Request) {
  try {
    const admin = await requireAdminUser();
    if (!admin) {
      return NextResponse.json({ ok: false, error: 'Yönetici yetkisi gerekir.' }, { status: 403 });
    }
    const parsed = parseGiveawayInput(await request.json().catch(() => ({})));
    if (!parsed.ok) {
      return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });
    }

    const item: StoredGiveaway = {
      id: newCommunityId('gw'),
      createdAt: new Date().toISOString(),
      entries: [],
      ...parsed.value,
    };
    await mutateDb((db) => {
      db.giveaways.unshift(item);
    });
    return NextResponse.json({ ok: true, id: item.id }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/giveaways failed:', err);
    return NextResponse.json({ ok: false, error: 'Çekiliş oluşturulamadı.' }, { status: 500 });
  }
}
