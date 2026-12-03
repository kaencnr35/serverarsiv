import { NextResponse } from 'next/server';
import { sanitizeGuildPatch } from '@/lib/siteContent';
import { requireAdminUser } from '@/server/auth';
import { mutateDb } from '@/server/db';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdminUser();
    if (!admin) {
      return NextResponse.json({ ok: false, error: 'Yönetici yetkisi gerekir.' }, { status: 403 });
    }

    const { id } = await context.params;
    const rawPatch = await request.json().catch(() => ({}));
    const patch = sanitizeGuildPatch(rawPatch);

    const updated = await mutateDb((db) => {
      const idx = db.guilds.findIndex((g) => g.id === id);
      if (idx === -1) return null;
      db.guilds[idx] = { ...db.guilds[idx], ...patch };
      return db.guilds[idx];
    });

    if (!updated) {
      return NextResponse.json({ ok: false, error: 'Lonca bulunamadı.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, guild: updated });
  } catch (err) {
    console.error('PATCH /api/guilds/[id] failed:', err);
    return NextResponse.json({ ok: false, error: 'Lonca güncellenemedi.' }, { status: 500 });
  }
}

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
      const before = db.guilds.length;
      db.guilds = db.guilds.filter((g) => g.id !== id);
      return db.guilds.length < before;
    });

    if (!deleted) {
      return NextResponse.json({ ok: false, error: 'Lonca bulunamadı.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/guilds/[id] failed:', err);
    return NextResponse.json({ ok: false, error: 'Lonca silinemedi.' }, { status: 500 });
  }
}
