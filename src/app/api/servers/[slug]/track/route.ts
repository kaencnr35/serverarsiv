import { NextResponse } from 'next/server';
import { mutateDb } from '@/server/db';

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { type?: string };
    const metric = body.type === 'view' ? 'views' : 'clicks';

    const result = await mutateDb((db) => {
      const srv = db.servers.find((s) => s.slug === slug);
      if (!srv) return null;
      srv[metric] = Math.max(0, srv[metric] + 1);
      return { clicks: srv.clicks, views: srv.views };
    });

    if (!result) {
      return NextResponse.json({ ok: false, error: 'Sunucu bulunamadı.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error('POST /api/servers/[slug]/track failed:', err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
