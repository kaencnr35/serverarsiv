import { NextResponse } from 'next/server';
import { sanitizeText } from '@/lib/security';
import { verifiedGate } from '@/server/apiHelpers';
import { getAuthenticatedUser, getClientIp } from '@/server/auth';
import { formatDateTrServer } from '@/server/crypto';
import { mutateDb } from '@/server/db';
import { verifyTurnstileToken } from '@/server/turnstile';
import { notifyDiscordWebhook } from '@/server/webhook';
import { ServerReview } from '@/types/server';

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const authUser = await getAuthenticatedUser();
    if (!authUser) {
      return NextResponse.json(
        { ok: false, error: 'Değerlendirme yazabilmek için giriş yapmalısınız.' },
        { status: 401 }
      );
    }

    const gate = verifiedGate(authUser);
    if (gate) return gate;

    const { slug } = await context.params;
    const body = (await request.json().catch(() => ({}))) as {
      rating?: number;
      comment?: string;
      turnstileToken?: string;
    };

    const ip = await getClientIp();
    const turnstile = await verifyTurnstileToken(body.turnstileToken, ip);
    if (!turnstile.ok) {
      return NextResponse.json({ ok: false, error: turnstile.error }, { status: 400 });
    }

    const cleanComment = sanitizeText(String(body.comment ?? ''), 400);
    if (cleanComment.length < 5) {
      return NextResponse.json(
        { ok: false, error: 'Lütfen en az 5 karakterlik bir değerlendirme yazın.' },
        { status: 400 }
      );
    }
    const rating = Math.max(1, Math.min(5, Math.round(Number(body.rating) || 5)));

    const created = await mutateDb((db) => {
      const srv = db.servers.find((s) => s.slug === slug);
      if (!srv) return null;

      const review: ServerReview = {
        id: `rev-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        serverSlug: slug,
        authorName: authUser.username,
        authorRole: authUser.role,
        rating,
        comment: cleanComment,
        createdAt: formatDateTrServer(),
      };
      db.reviews.unshift(review);

      const serverReviews = db.reviews.filter((r) => r.serverSlug === slug);
      const sum = serverReviews.reduce((acc, r) => acc + r.rating, 0);
      srv.ratingAvg = Number((sum / serverReviews.length).toFixed(1));

      return { review, ratingAvg: srv.ratingAvg, serverName: srv.name };
    });

    if (!created) {
      return NextResponse.json({ ok: false, error: 'Sunucu bulunamadı.' }, { status: 404 });
    }

    await notifyDiscordWebhook({
      title: `Yeni Sunucu Değerlendirmesi: ${created.serverName}`,
      description: `${created.review.comment}`,
      color: 0xd4a13a,
      fields: [
        { name: 'Üye', value: authUser.username, inline: true },
        { name: 'Puan', value: `${created.review.rating}/5`, inline: true },
      ],
    });

    return NextResponse.json({ ok: true, ...created }, { status: 201 });
  } catch (err) {
    console.error('POST /api/servers/[slug]/reviews failed:', err);
    return NextResponse.json({ ok: false, error: 'Yorum kaydedilemedi.' }, { status: 500 });
  }
}
