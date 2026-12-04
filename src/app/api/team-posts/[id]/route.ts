import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/server/auth';
import { mutateDb } from '@/server/db';

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ ok: false, error: 'Giriş yapmalısınız.' }, { status: 401 });
    }
    const { id } = await context.params;
    const result = await mutateDb((db) => {
      const post = db.teamPosts.find((p) => p.id === id);
      if (!post) return 'missing' as const;
      if (post.authorId !== user.id && user.role !== 'Yönetici') return 'forbidden' as const;
      db.teamPosts = db.teamPosts.filter((p) => p.id !== id);
      return 'ok' as const;
    });
    if (result === 'missing') {
      return NextResponse.json({ ok: false, error: 'İlan bulunamadı.' }, { status: 404 });
    }
    if (result === 'forbidden') {
      return NextResponse.json({ ok: false, error: 'Bu ilanı silme yetkiniz yok.' }, { status: 403 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/team-posts/[id] failed:', err);
    return NextResponse.json({ ok: false, error: 'İlan silinemedi.' }, { status: 500 });
  }
}
