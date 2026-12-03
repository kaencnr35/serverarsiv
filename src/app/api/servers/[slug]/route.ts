import { NextResponse } from 'next/server';
import { sanitizeServerPatch } from '@/lib/siteContent';
import { requireAdminUser } from '@/server/auth';
import { mutateDb } from '@/server/db';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const admin = await requireAdminUser();
    if (!admin) {
      return NextResponse.json({ ok: false, error: 'Yönetici yetkisi gerekir.' }, { status: 403 });
    }

    const { slug } = await context.params;
    const rawPatch = await request.json().catch(() => ({}));
    const patch = sanitizeServerPatch(rawPatch);

    const updated = await mutateDb((db) => {
      const idx = db.servers.findIndex((s) => s.slug === slug);
      if (idx === -1) return null;
      db.servers[idx] = { ...db.servers[idx], ...patch };
      return db.servers[idx];
    });

    if (!updated) {
      return NextResponse.json({ ok: false, error: 'Sunucu bulunamadı.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, server: updated });
  } catch (err) {
    console.error('PATCH /api/servers/[slug] failed:', err);
    return NextResponse.json({ ok: false, error: 'Sunucu güncellenemedi.' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const admin = await requireAdminUser();
    if (!admin) {
      return NextResponse.json({ ok: false, error: 'Yönetici yetkisi gerekir.' }, { status: 403 });
    }

    const { slug } = await context.params;
    const deleted = await mutateDb((db) => {
      const before = db.servers.length;
      db.servers = db.servers.filter((s) => s.slug !== slug);
      delete db.votes[slug];
      db.reviews = db.reviews.filter((r) => r.serverSlug !== slug);
      return db.servers.length < before;
    });

    if (!deleted) {
      return NextResponse.json({ ok: false, error: 'Sunucu bulunamadı.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/servers/[slug] failed:', err);
    return NextResponse.json({ ok: false, error: 'Sunucu silinemedi.' }, { status: 500 });
  }
}
