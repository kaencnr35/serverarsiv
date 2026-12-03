import { NextResponse } from 'next/server';
import { requireAdminUser } from '@/server/auth';
import { mutateDb } from '@/server/db';

export async function POST() {
  try {
    const admin = await requireAdminUser();
    if (!admin) {
      return NextResponse.json({ ok: false, error: 'Yönetici yetkisi gerekir.' }, { status: 403 });
    }

    await mutateDb((db) => {
      db.reviews = [];
      db.votes = {};
      db.servers = db.servers.map((s) => ({
        ...s,
        likes: 0,
        clicks: 0,
        views: 0,
        ratingAvg: 0,
      }));
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('POST /api/admin/reset-stats failed:', err);
    return NextResponse.json({ ok: false, error: 'Sayaçlar sıfırlanamadı.' }, { status: 500 });
  }
}
