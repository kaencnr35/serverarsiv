import { NextResponse } from 'next/server';
import { LEVEL_RANGES, SERVER_TYPES } from '@/data/servers';
import {
  isSafeBannerUrl,
  isSafeLogoUrl,
  normalizePromoVideoUrl,
  sanitizeExternalUrl,
  sanitizeText,
} from '@/lib/security';
import { slugifyTr, sanitizeAssetsMeta, verifiedGate } from '@/server/apiHelpers';
import { getAuthenticatedUser, getClientIp } from '@/server/auth';
import { mutateDb } from '@/server/db';
import { verifyTurnstileToken } from '@/server/turnstile';
import { notifyDiscordWebhook } from '@/server/webhook';
import { AddServerInput, LevelRange, ServerItem, ServerType } from '@/types/server';

export async function POST(request: Request) {
  try {
    const authUser = await getAuthenticatedUser();
    if (!authUser) {
      return NextResponse.json(
        { ok: false, error: 'Sunucu ilanı eklemek için giriş yapmalısınız.' },
        { status: 401 }
      );
    }

    const gate = verifiedGate(authUser);
    if (gate) return gate;

    const body = (await request.json().catch(() => ({}))) as Partial<AddServerInput> & {
      turnstileToken?: string;
    };

    const ip = await getClientIp();
    const turnstile = await verifyTurnstileToken(body.turnstileToken, ip);
    if (!turnstile.ok) {
      return NextResponse.json({ ok: false, error: turnstile.error }, { status: 400 });
    }

    const cleanName = sanitizeText(String(body.name ?? ''), 48);
    const cleanTagline = sanitizeText(String(body.tagline ?? ''), 120);
    if (!cleanName || !cleanTagline) {
      return NextResponse.json(
        { ok: false, error: 'Sunucu adı ve kısa tanıtım sloganı zorunludur.' },
        { status: 400 }
      );
    }

    const levelRange: LevelRange = LEVEL_RANGES.includes(body.levelRange as LevelRange)
      ? (body.levelRange as LevelRange)
      : '1-105';
    const type: ServerType = SERVER_TYPES.includes(body.type as ServerType)
      ? (body.type as ServerType)
      : 'Emek';
    const openingDate =
      typeof body.openingDate === 'string' && Number.isFinite(Date.parse(body.openingDate))
        ? body.openingDate
        : '2026-12-04T21:00:00+03:00';

    const isAdmin = authUser.role === 'Yönetici';
    const isVip = isAdmin && Boolean(body.isVip);
    const isFarmOrHigh =
      levelRange === '55-120' || levelRange === '1-120' || levelRange === '65-250';
    const isWslik = type === "WS'lik";

    const cleanFeatures = Array.isArray(body.features)
      ? body.features.map((f) => sanitizeText(String(f), 48)).filter(Boolean).slice(0, 6)
      : [];
    const cleanDescription = sanitizeText(String(body.description ?? ''), 600);
    const cleanLogoUrl = isSafeLogoUrl(body.logoUrl)
      ? (body.logoUrl as string)
      : '/logos/servers/default-server.svg';
    const cleanBannerUrl = isSafeBannerUrl(body.bannerUrl)
      ? (body.bannerUrl as string)
      : '/banners/servers/default-banner.svg';
    const cleanPromoVideoUrl = body.promoVideoUrl
      ? normalizePromoVideoUrl(String(body.promoVideoUrl))
      : '';
    const cleanDesignAssets = sanitizeAssetsMeta(body.designAssets);

    const created = await mutateDb((db) => {
      const baseSlug = slugifyTr(cleanName, 'yeni-sunucu');
      const exists = db.servers.some((s) => s.slug === baseSlug);
      const slug = exists ? `${baseSlug}-${Math.floor(100 + Math.random() * 900)}` : baseSlug;

      const server: ServerItem = {
        id: `srv-${slug}-${Date.now()}`,
        slug,
        name: cleanName,
        tagline: cleanTagline,
        logoUrl: cleanLogoUrl,
        bannerUrl: cleanBannerUrl,
        bannerIsVideo: Boolean(body.bannerIsVideo),
        promoVideoUrl: cleanPromoVideoUrl || undefined,
        promoVideoTitle: cleanPromoVideoUrl
          ? sanitizeText(String(body.promoVideoTitle ?? `${cleanName} Resmi Tanıtım Videosu`), 96)
          : undefined,
        designAssets: cleanDesignAssets,
        levelRange,
        type,
        openingDate,
        isVip,
        vipTier: isVip ? (body.vipTier === 'EFSANE' ? 'EFSANE' : 'ALTIN') : undefined,
        prizePool: body.prizePool ? sanitizeText(String(body.prizePool), 40) : undefined,
        expectedOnline: body.expectedOnline ? sanitizeText(String(body.expectedOnline), 40) : '',
        mobileSupport: Boolean(body.mobileSupport),
        status: isAdmin ? 'approved' : 'pending',
        submittedBy: authUser.id,
        features:
          cleanFeatures.length > 0
            ? cleanFeatures
            : [`${levelRange} Dengeli Yapı`, `${type} Odaklı`, isVip ? 'VIP Tanıtım' : 'Yeni Açılış'],
        systems: body.systems
          ? {
              lycan: Boolean(body.systems.lycan),
              simya: Boolean(body.systems.simya),
              kusak: Boolean(body.systems.kusak),
              offlineShop: Boolean(body.systems.offlineShop),
              otoAv: Boolean(body.systems.otoAv),
              kemer: Boolean(body.systems.kemer),
            }
          : {
              lycan: levelRange === '55-120' || levelRange === '1-120',
              simya: isFarmOrHigh && levelRange !== '65-250',
              kusak: levelRange !== '1-99',
              offlineShop: !isWslik,
              otoAv: type === 'Farm',
              kemer: levelRange !== '1-99',
            },
        description:
          cleanDescription ||
          `${cleanName}, ${levelRange} seviye aralığında ${type} oyun yapısıyla oyuncularla buluşmaya hazırlanıyor. ${cleanTagline}`,
        discordUrl: sanitizeExternalUrl(String(body.discordUrl ?? ''), ''),
        websiteUrl: sanitizeExternalUrl(String(body.websiteUrl ?? ''), ''),
        accentHue: isVip ? 'amber' : isWslik ? 'crimson' : 'orange',
        likes: 0,
        clicks: 0,
        views: 0,
        ratingAvg: 0,
      };

      db.servers.unshift(server);
      return server;
    });

    await notifyDiscordWebhook({
      title: created.status === 'pending' ? 'Yeni Sunucu İlanı Onay Bekliyor' : 'Yeni Sunucu Yayınlandı',
      description: `**${created.name}** (${created.levelRange} • ${created.type}) — Gönderen: ${authUser.username}`,
      color: created.status === 'pending' ? 0xf59e0b : 0x10b981,
      fields: [
        { name: 'Durum', value: created.status === 'pending' ? 'Yönetici Onayı Bekliyor' : 'Yayında', inline: true },
        { name: 'Mobil Uyumlu', value: created.mobileSupport ? 'Evet' : 'Hayır', inline: true },
      ],
    });

    return NextResponse.json({ ok: true, server: created }, { status: 201 });
  } catch (err) {
    console.error('POST /api/servers failed:', err);
    return NextResponse.json({ ok: false, error: 'Sunucu ilanı kaydedilemedi.' }, { status: 500 });
  }
}
