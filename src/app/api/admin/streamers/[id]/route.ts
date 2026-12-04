import { NextResponse } from 'next/server';
import { parseStreamerInput } from '@/server/communityHelpers';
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
    const raw = await request.json().catch(() => ({}));

    const result = await mutateDb((db) => {
      const idx = db.streamers.findIndex((s) => s.id === id);
      if (idx < 0) return { ok: false as const, error: 'Yayıncı bulunamadı.', status: 404 };
      const current = db.streamers[idx];
      const parsed = parseStreamerInput({ ...current, ...(raw as object) }, db.servers);
      if (!parsed.ok) return { ok: false as const, error: parsed.error, status: 400 };
      db.streamers[idx] = { ...current, ...parsed.value };
      return { ok: true as const };
    });

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('PATCH /api/admin/streamers/[id] failed:', err);
    return NextResponse.json({ ok: false, error: 'Yayıncı güncellenemedi.' }, { status: 500 });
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
    const removed = await mutateDb((db) => {
      const before = db.streamers.length;
      db.streamers = db.streamers.filter((s) => s.id !== id);
      return db.streamers.length < before;
    });
    if (!removed) {
      return NextResponse.json({ ok: false, error: 'Yayıncı bulunamadı.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/streamers/[id] failed:', err);
    return NextResponse.json({ ok: false, error: 'Yayıncı silinemedi.' }, { status: 500 });
  }
}
