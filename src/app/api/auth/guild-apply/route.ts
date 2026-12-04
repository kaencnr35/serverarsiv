import { NextResponse } from 'next/server';
import { sanitizeText } from '@/lib/security';
import { verifiedGate } from '@/server/apiHelpers';
import { getAuthenticatedUser } from '@/server/auth';
import { formatDateTrServer } from '@/server/crypto';
import { mutateDb, toPublicUser } from '@/server/db';

export async function POST(request: Request) {
  try {
    const authUser = await getAuthenticatedUser();
    if (!authUser) {
      return NextResponse.json(
        { ok: false, error: 'Başvuru yapabilmek için giriş yapmalısınız.' },
        { status: 401 }
      );
    }

    const gate = verifiedGate(authUser);
    if (gate) return gate;

    const body = (await request.json().catch(() => ({}))) as {
      guildId?: string;
      discordTag?: string;
      note?: string;
    };

    const guildId = sanitizeText(String(body.guildId ?? ''), 64);
    const discordTag = sanitizeText(String(body.discordTag ?? ''), 48);
    const note = sanitizeText(String(body.note ?? ''), 200);

    if (!guildId) {
      return NextResponse.json({ ok: false, error: 'Lonca bulunamadı.' }, { status: 400 });
    }
    if (!discordTag) {
      return NextResponse.json(
        { ok: false, error: 'Loncanın size ulaşabilmesi için Discord adresinizi yazın.' },
        { status: 400 }
      );
    }

    const result = await mutateDb((db) => {
      const target = db.users.find((u) => u.id === authUser.id);
      if (!target) return { ok: false as const, error: 'Kullanıcı oturumu bulunamadı.' };
      if (target.appliedGuildIds.includes(guildId)) {
        return { ok: false as const, error: 'Bu loncaya zaten başvuru yaptınız.' };
      }

      target.discordTag = discordTag || target.discordTag;
      target.appliedGuildIds.unshift(guildId);
      target.guildApplications.unshift({
        guildId,
        applicantId: target.id,
        applicantUsername: target.username,
        applicantClass: target.favoriteClass,
        applicantKingdom: target.kingdom,
        discordTag,
        note,
        appliedAt: formatDateTrServer(),
      });

      return { ok: true as const, user: toPublicUser(target) };
    });

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
    }
    return NextResponse.json(result);
  } catch (err) {
    console.error('POST /api/auth/guild-apply failed:', err);
    return NextResponse.json({ ok: false, error: 'Başvuru iletilemedi.' }, { status: 500 });
  }
}
