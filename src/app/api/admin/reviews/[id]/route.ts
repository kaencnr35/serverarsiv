import { NextResponse } from 'next/server';
import { requireAdminUser } from '@/server/auth';
import { mutateDb } from '@/server/db';

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdminUser();
    if (!admin) {
      return NextResponse.json({ ok: false, error: 'Yönetici yetkisi gerekir.' }, { status: 403 });
    }

    const { id } = await context.params;
    const deleted = await mutateDb((db) => {
      const target = db.reviews.find((r) => r.id === id);
      if (!target) return false;
      db.reviews = db.reviews.filter((r) => r.id !== id);
      const srv = db.servers.find((s) => s.slug === target.serverSlug);
      if (srv) {
        const rest = db.reviews.filter((r) => r.serverSlug === target.serverSlug);
        srv.ratingAvg =
          rest.length > 0
            ? Number((rest.reduce((a, r) => a + r.rating, 0) / rest.length).toFixed(1))
            : 0;
      }
      return true;
    });

    if (!deleted) {
      return NextResponse.json({ ok: false, error: 'Yorum bulunamadı.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/reviews/[id] failed:', err);
    return NextResponse.json({ ok: false, error: 'Yorum silinemedi.' }, { status: 500 });
  }
}
