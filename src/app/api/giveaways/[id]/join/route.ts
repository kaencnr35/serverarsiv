import { NextResponse } from 'next/server';
import { verifiedGate } from '@/server/apiHelpers';
import { getAuthenticatedUser } from '@/server/auth';
import { mutateDb } from '@/server/db';

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: 'Çekilişe katılmak için giriş yapmalısınız.' },
        { status: 401 }
      );
    }
    const gate = verifiedGate(user);
    if (gate) return gate;

    const { id } = await context.params;
    const result = await mutateDb((db) => {
      const gw = db.giveaways.find((g) => g.id === id);
      if (!gw) return { ok: false as const, error: 'Çekiliş bulunamadı.', status: 404 };
      if (gw.winnerName || Date.parse(gw.endsAt) <= Date.now()) {
        return { ok: false as const, error: 'Bu çekiliş sona erdi.', status: 400 };
      }
      if (gw.entries.includes(user.id)) {
        return { ok: false as const, error: 'Bu çekilişe zaten katıldınız.', status: 409 };
      }
      gw.entries.push(user.id);
      return { ok: true as const, entryCount: gw.entries.length };
    });

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, entryCount: result.entryCount });
  } catch (err) {
    console.error('POST /api/giveaways/[id]/join failed:', err);
    return NextResponse.json({ ok: false, error: 'Katılım kaydedilemedi.' }, { status: 500 });
  }
}
