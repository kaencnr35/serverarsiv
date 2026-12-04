import crypto from 'node:crypto';
import { normalizePromoVideoUrl, sanitizeExternalUrl, sanitizeText } from '@/lib/security';
import { ServerItem, StreamerItem, StreamPlatform } from '@/types/server';

export const STREAM_PLATFORMS: StreamPlatform[] = ['youtube', 'kick', 'twitch'];

const PLATFORM_HOSTS: Record<StreamPlatform, string[]> = {
  youtube: ['youtube.com', 'youtu.be'],
  kick: ['kick.com'],
  twitch: ['twitch.tv'],
};

export function newCommunityId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
}

function hostMatches(url: string, platform: StreamPlatform): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
    return PLATFORM_HOSTS[platform].some((h) => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

function cleanIso(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  const ts = Date.parse(value);
  return Number.isFinite(ts) ? new Date(ts).toISOString() : undefined;
}

export type StreamerInputResult =
  | { ok: true; value: Omit<StreamerItem, 'id' | 'createdAt'> }
  | { ok: false; error: string };

/** Yönetici formundan gelen yayıncı kaydını doğrular ve temizler. */
export function parseStreamerInput(raw: unknown, servers: ServerItem[]): StreamerInputResult {
  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;

  const name = sanitizeText(String(body.name ?? ''), 40);
  if (name.length < 2) return { ok: false, error: 'Yayıncı adı en az 2 karakter olmalıdır.' };

  const platform = STREAM_PLATFORMS.includes(body.platform as StreamPlatform)
    ? (body.platform as StreamPlatform)
    : 'youtube';

  const channelUrl = sanitizeExternalUrl(String(body.channelUrl ?? ''), '');
  if (!channelUrl || !hostMatches(channelUrl, platform)) {
    return {
      ok: false,
      error: `Kanal bağlantısı seçilen platforma (${platform}) ait geçerli bir https adresi olmalıdır.`,
    };
  }

  const videoRaw = String(body.videoUrl ?? '').trim();
  const videoUrl = videoRaw ? normalizePromoVideoUrl(videoRaw) : '';
  if (videoRaw && !videoUrl) {
    return { ok: false, error: 'Video bağlantısı geçerli bir YouTube adresi olmalıdır.' };
  }

  const serverSlug = typeof body.serverSlug === 'string' ? body.serverSlug.trim() : '';
  const server = serverSlug ? servers.find((s) => s.slug === serverSlug) : undefined;

  return {
    ok: true,
    value: {
      name,
      platform,
      channelUrl,
      videoUrl: videoUrl || undefined,
      videoTitle: sanitizeText(String(body.videoTitle ?? ''), 96) || `${name} yayını`,
      serverSlug: server?.slug,
      serverName: server?.name,
      startsAt: cleanIso(body.startsAt),
      isLive: Boolean(body.isLive),
    },
  };
}

export type GiveawayInputResult =
  | {
      ok: true;
      value: { title: string; prize: string; sponsor: string; sponsorUrl?: string; endsAt: string };
    }
  | { ok: false; error: string };

export function parseGiveawayInput(raw: unknown): GiveawayInputResult {
  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const title = sanitizeText(String(body.title ?? ''), 80);
  const prize = sanitizeText(String(body.prize ?? ''), 80);
  const sponsor = sanitizeText(String(body.sponsor ?? ''), 48);
  if (title.length < 3 || prize.length < 2 || sponsor.length < 2) {
    return { ok: false, error: 'Başlık, ödül ve sponsor adı zorunludur.' };
  }
  const endsAt = cleanIso(body.endsAt);
  if (!endsAt) return { ok: false, error: 'Geçerli bir bitiş tarihi seçin.' };
  const sponsorUrl = sanitizeExternalUrl(String(body.sponsorUrl ?? ''), '');
  return {
    ok: true,
    value: { title, prize, sponsor, sponsorUrl: sponsorUrl || undefined, endsAt },
  };
}
