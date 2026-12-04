import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { parseGiveawayInput } from '@/server/communityHelpers';
import { requireAdminUser } from '@/server/auth';
import { mutateDb } from '@/server/db';

/** Çekilişi düzenler. */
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
    const raw = (await request.json().catch(() => ({}))) as object;

    const result = await mutateDb((db) => {
      const gw = db.giveaways.find((g) => g.id === id);
      if (!gw) return { ok: false as const, error: 'Çekiliş bulunamadı.', status: 404 };
      const parsed = parseGiveawayInput({ ...gw, ...raw });
      if (!parsed.ok) return { ok: false as const, error: parsed.error, status: 400 };
      Object.assign(gw, parsed.value);
      return { ok: true as const };
    });

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('PATCH /api/admin/giveaways/[id] failed:', err);
    return NextResponse.json({ ok: false, error: 'Çekiliş güncellenemedi.' }, { status: 500 });
  }
}

/** Kazananı sunucu tarafında kriptografik rastgelelikle seçer. */
export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdminUser();
    if (!admin) {
      return NextResponse.json({ ok: false, error: 'Yönetici yetkisi gerekir.' }, { status: 403 });
    }
    const { id } = await context.params;

    const result = await mutateDb((db) => {
      const gw = db.giveaways.find((g) => g.id === id);
      if (!gw) return { ok: false as const, error: 'Çekiliş bulunamadı.', status: 404 };
      if (gw.winnerName) {
        return { ok: false as const, error: 'Bu çekilişin kazananı zaten belirlendi.', status: 400 };
      }
      const eligible = gw.entries
        .map((userId) => db.users.find((u) => u.id === userId))
        .filter((u): u is NonNullable<typeof u> => Boolean(u));
      if (eligible.length === 0) {
        return { ok: false as const, error: 'Çekilişe katılan geçerli üye yok.', status: 400 };
      }
      const winner = eligible[crypto.randomInt(eligible.length)];
      gw.winnerId = winner.id;
      gw.winnerName = winner.username;
      return { ok: true as const, winnerName: winner.username };
    });

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, winnerName: result.winnerName });
  } catch (err) {
    console.error('POST /api/admin/giveaways/[id] failed:', err);
    return NextResponse.json({ ok: false, error: 'Kazanan seçilemedi.' }, { status: 500 });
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
      const before = db.giveaways.length;
      db.giveaways = db.giveaways.filter((g) => g.id !== id);
      return db.giveaways.length < before;
    });
    if (!removed) {
      return NextResponse.json({ ok: false, error: 'Çekiliş bulunamadı.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/giveaways/[id] failed:', err);
    return NextResponse.json({ ok: false, error: 'Çekiliş silinemedi.' }, { status: 500 });
  }
}
