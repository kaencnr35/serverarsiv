import { NextResponse } from 'next/server';
import { GUILD_STYLES, KINGDOMS, RECRUIT_STATUSES } from '@/data/guilds';
import {
  isSafeLogoUrl,
  normalizePromoVideoUrl,
  sanitizeExternalUrl,
  sanitizeText,
} from '@/lib/security';
import { sanitizeAssetsMeta, slugifyTr, verifiedGate } from '@/server/apiHelpers';
import { getAuthenticatedUser } from '@/server/auth';
import { mutateDb } from '@/server/db';
import { notifyDiscordWebhook } from '@/server/webhook';
import { AddGuildInput, GuildItem, Kingdom, LevelRange, RecruitStatus } from '@/types/server';

export async function POST(request: Request) {
  try {
    const authUser = await getAuthenticatedUser();
    if (!authUser) {
      return NextResponse.json(
        { ok: false, error: 'Lonca ilanı eklemek için giriş yapmalısınız.' },
        { status: 401 }
      );
    }

    const gate = verifiedGate(authUser);
    if (gate) return gate;

    const body = (await request.json().catch(() => ({}))) as Partial<AddGuildInput>;
    const cleanName = sanitizeText(String(body.name ?? ''), 40);
    const cleanLeader = sanitizeText(String(body.leader ?? authUser.username), 32) || authUser.username;
    const cleanDescription = sanitizeText(String(body.description ?? ''), 400);
    if (!cleanName || !cleanDescription) {
      return NextResponse.json(
        { ok: false, error: 'Lonca adı ve tanıtım metni zorunludur.' },
        { status: 400 }
      );
    }

    const kingdom: Kingdom = KINGDOMS.includes(body.kingdom as Kingdom)
      ? (body.kingdom as Kingdom)
      : 'Shinsoo';
    const serverStyle = GUILD_STYLES.includes(body.serverStyle as LevelRange | "WS'lik")
      ? (body.serverStyle as LevelRange | "WS'lik")
      : '1-99';
    const recruitStatus: RecruitStatus = RECRUIT_STATUSES.includes(body.recruitStatus as RecruitStatus)
      ? (body.recruitStatus as RecruitStatus)
      : 'Alımlar Açık';

    const cleanRequirements = Array.isArray(body.requirements)
      ? body.requirements.map((r) => sanitizeText(String(r), 48)).filter(Boolean).slice(0, 6)
      : [];
    const cleanLogoUrl = isSafeLogoUrl(body.logoUrl)
      ? (body.logoUrl as string)
      : '/logos/guilds/default-guild.svg';
    const cleanPromoVideoUrl = body.promoVideoUrl
      ? normalizePromoVideoUrl(String(body.promoVideoUrl))
      : '';
    const cleanDesignAssets = sanitizeAssetsMeta(body.designAssets);
    const isAdmin = authUser.role === 'Yönetici';

    const created = await mutateDb((db) => {
      const baseSlug = slugifyTr(cleanName, 'lonca');
      const exists = db.guilds.some((g) => g.slug === baseSlug);
      const slug = exists ? `${baseSlug}-${Math.floor(100 + Math.random() * 900)}` : baseSlug;

      const guild: GuildItem = {
        id: `guild-${slug}-${Date.now()}`,
        slug,
        name: cleanName.toUpperCase(),
        logoUrl: cleanLogoUrl,
        promoVideoUrl: cleanPromoVideoUrl || undefined,
        promoVideoTitle: cleanPromoVideoUrl
          ? sanitizeText(String(body.promoVideoTitle ?? `${cleanName} Lonca Tanıtım Videosu`), 96)
          : undefined,
        designAssets: cleanDesignAssets,
        kingdom,
        leader: cleanLeader,
        targetServer: sanitizeText(String(body.targetServer ?? ''), 48) || 'Belirleniyor',
        serverStyle,
        recruitStatus,
        foundedYear: '2026',
        description: cleanDescription,
        requirements:
          cleanRequirements.length > 0 ? cleanRequirements : ['Discord Aktif', 'Savaş Katılımı'],
        achievements: ['Yeni Kurulan Ekip'],
        discordUrl: sanitizeExternalUrl(String(body.discordUrl ?? ''), ''),
        isFeatured: isAdmin,
        status: isAdmin ? 'approved' : 'pending',
        submittedBy: authUser.id,
      };
      db.guilds.unshift(guild);
      return guild;
    });

    await notifyDiscordWebhook({
      title: created.status === 'pending' ? 'Yeni Lonca Tanıtımı Onay Bekliyor' : 'Yeni Lonca Yayınlandı',
      description: `**${created.name}** (${created.kingdom}) — Lider: ${created.leader}`,
      color: created.status === 'pending' ? 0xf59e0b : 0x10b981,
    });

    return NextResponse.json({ ok: true, guild: created }, { status: 201 });
  } catch (err) {
    console.error('POST /api/guilds failed:', err);
    return NextResponse.json({ ok: false, error: 'Lonca kaydedilemedi.' }, { status: 500 });
  }
}
