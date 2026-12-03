import { NextResponse } from 'next/server';
import { getAuthenticatedUser, getVoterKey } from '@/server/auth';
import { mutateDb } from '@/server/db';

export async function POST(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const authUser = await getAuthenticatedUser();
    const voterKey = await getVoterKey(authUser?.id);

    const result = await mutateDb((db) => {
      const srv = db.servers.find((s) => s.slug === slug);
      if (!srv) return null;
      const list = db.votes[slug] ?? [];
      const already = list.includes(voterKey);
      if (already) {
        db.votes[slug] = list.filter((v) => v !== voterKey);
        srv.likes = Math.max(0, srv.likes - 1);
      } else {
        db.votes[slug] = [...list, voterKey];
        srv.likes = Math.max(0, srv.likes + 1);
      }
      return { isLiked: !already, likes: srv.likes };
    });

    if (!result) {
      return NextResponse.json({ ok: false, error: 'Sunucu bulunamadı.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error('POST /api/servers/[slug]/like failed:', err);
    return NextResponse.json({ ok: false, error: 'Beğeni işlenemedi.' }, { status: 500 });
  }
}
