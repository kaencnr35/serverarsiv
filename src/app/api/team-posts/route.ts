import { NextResponse } from 'next/server';
import { sanitizeText } from '@/lib/security';
import { verifiedGate } from '@/server/apiHelpers';
import { getAuthenticatedUser } from '@/server/auth';
import { newCommunityId } from '@/server/communityHelpers';
import { mutateDb } from '@/server/db';
import { TeamPost } from '@/types/server';

const POST_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_ACTIVE_PER_USER = 3;
const CLASSES = ['Savaşçı', 'Ninja', 'Sura', 'Şaman', 'Lycan', 'Farklı'];

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: 'İlan vermek için giriş yapmalısınız.' },
        { status: 401 }
      );
    }
    const gate = verifiedGate(user);
    if (gate) return gate;

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const kind: TeamPost['kind'] = body.kind === 'ekip' ? 'ekip' : 'oyuncu';
    const serverName = sanitizeText(String(body.serverName ?? ''), 48);
    const activeHours = sanitizeText(String(body.activeHours ?? ''), 40);
    const discordTag = sanitizeText(String(body.discordTag ?? user.discordTag ?? ''), 48);
    const note = sanitizeText(String(body.note ?? ''), 220);
    const characterClass = CLASSES.includes(String(body.characterClass))
      ? String(body.characterClass)
      : 'Farklı';

    if (serverName.length < 2) {
      return NextResponse.json({ ok: false, error: 'Sunucu adını yazın.' }, { status: 400 });
    }
    if (!discordTag) {
      return NextResponse.json(
        { ok: false, error: 'İletişim için Discord adresinizi yazın.' },
        { status: 400 }
      );
    }

    const now = Date.now();
    const result = await mutateDb((db) => {
      db.teamPosts = db.teamPosts.filter((p) => Date.parse(p.expiresAt) > now);
      const mine = db.teamPosts.filter((p) => p.authorId === user.id).length;
      if (mine >= MAX_ACTIVE_PER_USER && user.role !== 'Yönetici') {
        return { ok: false as const };
      }
      const post: TeamPost = {
        id: newCommunityId('team'),
        authorId: user.id,
        authorName: user.username,
        kind,
        serverName,
        characterClass,
        activeHours: activeHours || 'Belirtilmedi',
        discordTag,
        note,
        createdAt: new Date(now).toISOString(),
        expiresAt: new Date(now + POST_TTL_MS).toISOString(),
      };
      db.teamPosts.unshift(post);
      return { ok: true as const, post };
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: `En fazla ${MAX_ACTIVE_PER_USER} aktif ilanınız olabilir.` },
        { status: 429 }
      );
    }
    return NextResponse.json({ ok: true, post: result.post }, { status: 201 });
  } catch (err) {
    console.error('POST /api/team-posts failed:', err);
    return NextResponse.json({ ok: false, error: 'İlan kaydedilemedi.' }, { status: 500 });
  }
}
