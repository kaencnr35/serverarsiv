import { COMMUNITY_LINKS } from '@/config/community';
import { GUILD_STYLES, KINGDOMS, RECRUIT_STATUSES } from '@/data/guilds';
import { LEVEL_RANGES, SERVER_TYPES } from '@/data/servers';
import {
  isSafeBannerUrl,
  isSafeLogoUrl,
  normalizePromoVideoUrl,
  sanitizeExternalUrl,
  sanitizeText,
} from '@/lib/security';
import { AccentHue, GuildItem, ListingStatus, ServerItem, SiteNotification } from '@/types/server';

/* ------------------------------------------------------------------ */
/* İstatistik alanı                                                    */
/* ------------------------------------------------------------------ */

export type AutoStatKey =
  | 'servers'
  | 'vipServers'
  | 'guilds'
  | 'guides'
  | 'thisWeek'
  | 'likes'
  | 'reviews'
  | 'members';

export interface SiteStat {
  id: string;
  label: string;
  /** Boş bırakılırsa ve `auto` tanımlıysa otomatik hesaplanır. */
  value: string;
  auto?: AutoStatKey;
}

export const AUTO_STAT_OPTIONS: { key: AutoStatKey; label: string }[] = [
  { key: 'servers', label: 'Toplam sunucu sayısı' },
  { key: 'vipServers', label: 'VIP sunucu sayısı' },
  { key: 'guilds', label: 'Lonca sayısı' },
  { key: 'guides', label: 'Rehber sayısı' },
  { key: 'thisWeek', label: 'Bu hafta açılacak sunucu' },
  { key: 'likes', label: 'Toplam beğeni sayısı' },
  { key: 'reviews', label: 'Toplam yorum sayısı' },
  { key: 'members', label: 'Kayıtlı üye sayısı' },
];

export const DEFAULT_STATS: SiteStat[] = [
  { id: 'stat-servers', label: 'Server Sayısı', value: '', auto: 'servers' },
  { id: 'stat-daily', label: 'Günlük Ziyaret', value: '0' },
  { id: 'stat-weekly', label: 'Haftalık Ziyaret', value: '0' },
  { id: 'stat-likes', label: 'Beğeni Sayısı', value: '', auto: 'likes' },
  { id: 'stat-members', label: 'Üye Sayısı', value: '0' },
  { id: 'stat-guilds', label: 'Lonca Sayısı', value: '', auto: 'guilds' },
];

/* ------------------------------------------------------------------ */
/* Site & Reklam Alanı Ayarları                                        */
/* ------------------------------------------------------------------ */

export interface AdBannerItem {
  id: string;
  imageUrl: string;
  targetUrl: string;
  title: string;
}

export interface AdSlotOverride {
  enabled: boolean;
  title: string;
  subtitle: string;
  imageUrl: string;
  targetUrl: string;
  availability: 'available' | 'booked';
  priceNote: string;
  banners: AdBannerItem[];
}

export interface SiteSettings {
  discordUrl: string;
  announcementEnabled: boolean;
  announcementText: string;
  ads: {
    heroTop: AdSlotOverride;
    leftTower: AdSlotOverride;
    rightTower: AdSlotOverride;
    midBanner: AdSlotOverride;
  };
}

export const EMPTY_AD_SLOT: AdSlotOverride = {
  enabled: true,
  title: '',
  subtitle: '',
  imageUrl: '',
  targetUrl: '',
  availability: 'available',
  priceNote: '',
  banners: [],
};

export const DEFAULT_NOTIFICATIONS: SiteNotification[] = [
  {
    id: 'notif-launch',
    title: 'ServerArşiv 2026 Takvimi Yayında',
    message: 'Yeni açılacak 1-99, 1-105, 55-120 ve 65-250 PvP sunucularını anlık takip edin.',
    href: '/?hafta=1',
    badge: 'Duyuru',
    active: true,
    createdAt: '03 Aralık 2026',
  },
  {
    id: 'notif-reklam',
    title: 'VIP & Reklam Alanları Açıldı',
    message: 'Üst manşet, sağ/sol kule ve VIP altı banner müsaitlik durumlarını inceleyin.',
    href: '/reklam',
    badge: 'Reklam',
    active: true,
    createdAt: '03 Aralık 2026',
  },
];

export const DEFAULT_SETTINGS: SiteSettings = {
  discordUrl: COMMUNITY_LINKS.discord,
  announcementEnabled: false,
  announcementText: '',
  ads: {
    heroTop: { ...EMPTY_AD_SLOT, banners: [] },
    leftTower: { ...EMPTY_AD_SLOT, banners: [] },
    rightTower: { ...EMPTY_AD_SLOT, banners: [] },
    midBanner: { ...EMPTY_AD_SLOT, banners: [] },
  },
};

/* ------------------------------------------------------------------ */
/* Kalıcı içerik durumu                                                */
/* ------------------------------------------------------------------ */

export interface SiteContentState {
  statsTitle: string;
  stats: SiteStat[];
  settings: SiteSettings;
  notifications: SiteNotification[];
  addedServers: ServerItem[];
  serverOverrides: Record<string, Partial<ServerItem>>;
  deletedServerSlugs: string[];
  addedGuilds: GuildItem[];
  guildOverrides: Record<string, Partial<GuildItem>>;
  deletedGuildIds: string[];
}

export const DEFAULT_CONTENT: SiteContentState = {
  statsTitle: 'İstatistikler',
  stats: DEFAULT_STATS,
  settings: DEFAULT_SETTINGS,
  notifications: DEFAULT_NOTIFICATIONS,
  addedServers: [],
  serverOverrides: {},
  deletedServerSlugs: [],
  addedGuilds: [],
  guildOverrides: {},
  deletedGuildIds: [],
};

/* ------------------------------------------------------------------ */
/* Doğrulama yardımcıları                                              */
/* ------------------------------------------------------------------ */

function isRecord(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

function str(v: unknown, max: number): string | undefined {
  return typeof v === 'string' ? sanitizeText(v, max) : undefined;
}

function count(v: unknown): number | undefined {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN;
  if (!Number.isFinite(n) || n < 0) return undefined;
  return Math.min(Math.floor(n), 999_999_999);
}

function oneOf<T extends string>(v: unknown, list: readonly T[]): T | undefined {
  return typeof v === 'string' && (list as readonly string[]).includes(v) ? (v as T) : undefined;
}

const ACCENTS: AccentHue[] = ['amber', 'orange', 'crimson', 'emerald'];

/** Yalnızca düzenlenebilir alanları ve güvenli değerleri geçirir. */
export function sanitizeServerPatch(raw: unknown): Partial<ServerItem> {
  if (!isRecord(raw)) return {};
  const out: Partial<ServerItem> = {};

  const name = str(raw.name, 48);
  if (name) out.name = name;
  const tagline = str(raw.tagline, 120);
  if (tagline !== undefined) out.tagline = tagline;
  const description = str(raw.description, 600);
  if (description !== undefined) out.description = description;
  const prizePool = str(raw.prizePool, 40);
  if (prizePool !== undefined) out.prizePool = prizePool || undefined;
  const expectedOnline = str(raw.expectedOnline, 40);
  if (expectedOnline !== undefined) out.expectedOnline = expectedOnline;

  if (typeof raw.logoUrl === 'string' && (raw.logoUrl === '' || isSafeLogoUrl(raw.logoUrl))) {
    out.logoUrl = raw.logoUrl || undefined;
  }
  if (typeof raw.bannerUrl === 'string' && (raw.bannerUrl === '' || isSafeBannerUrl(raw.bannerUrl))) {
    out.bannerUrl = raw.bannerUrl || undefined;
  }
  if (typeof raw.bannerIsVideo === 'boolean') out.bannerIsVideo = raw.bannerIsVideo;
  if (typeof raw.promoVideoUrl === 'string') {
    out.promoVideoUrl = raw.promoVideoUrl ? normalizePromoVideoUrl(raw.promoVideoUrl) || undefined : undefined;
  }

  const level = oneOf(raw.levelRange, LEVEL_RANGES);
  if (level) out.levelRange = level;
  const type = oneOf(raw.type, SERVER_TYPES);
  if (type) out.type = type;
  if (typeof raw.openingDate === 'string' && Number.isFinite(Date.parse(raw.openingDate))) {
    out.openingDate = raw.openingDate;
  }
  if (typeof raw.isVip === 'boolean') out.isVip = raw.isVip;
  if (raw.vipTier === 'EFSANE' || raw.vipTier === 'ALTIN') out.vipTier = raw.vipTier;
  if (raw.vipTier === null || raw.vipTier === '') out.vipTier = undefined;

  if (typeof raw.discordUrl === 'string') out.discordUrl = sanitizeExternalUrl(raw.discordUrl, '');
  if (typeof raw.websiteUrl === 'string') out.websiteUrl = sanitizeExternalUrl(raw.websiteUrl, '');

  const likes = count(raw.likes);
  if (likes !== undefined) out.likes = likes;
  const clicks = count(raw.clicks);
  if (clicks !== undefined) out.clicks = clicks;
  const views = count(raw.views);
  if (views !== undefined) out.views = views;
  const rating = typeof raw.ratingAvg === 'number' ? raw.ratingAvg : Number(raw.ratingAvg);
  if (Number.isFinite(rating)) out.ratingAvg = Math.max(0, Math.min(5, Math.round(rating * 10) / 10));

  if (Array.isArray(raw.features)) {
    out.features = raw.features
      .map((f) => (typeof f === 'string' ? sanitizeText(f, 48) : ''))
      .filter(Boolean)
      .slice(0, 6);
  }
  if (isRecord(raw.systems)) {
    out.systems = {
      lycan: raw.systems.lycan === true,
      simya: raw.systems.simya === true,
      kusak: raw.systems.kusak === true,
      offlineShop: raw.systems.offlineShop === true,
      otoAv: raw.systems.otoAv === true,
      kemer: raw.systems.kemer === true,
    };
  }
  if (typeof raw.mobileSupport === 'boolean') out.mobileSupport = raw.mobileSupport;
  if (raw.population === null || raw.population === '') {
    out.population = undefined;
  } else if (
    raw.population === 'dolu' ||
    raw.population === 'aktif' ||
    raw.population === 'sakin' ||
    raw.population === 'kapandi'
  ) {
    out.population = raw.population;
  }
  const st = oneOf<ListingStatus>(raw.status, ['approved', 'pending', 'rejected']);
  if (st) out.status = st;

  return out;
}

export function sanitizeGuildPatch(raw: unknown): Partial<GuildItem> {
  if (!isRecord(raw)) return {};
  const out: Partial<GuildItem> = {};

  const name = str(raw.name, 40);
  if (name) out.name = name.toUpperCase();
  const leader = str(raw.leader, 32);
  if (leader) out.leader = leader;
  const target = str(raw.targetServer, 48);
  if (target !== undefined) out.targetServer = target;
  const description = str(raw.description, 400);
  if (description !== undefined) out.description = description;
  const founded = str(raw.foundedYear, 8);
  if (founded) out.foundedYear = founded;

  if (typeof raw.logoUrl === 'string' && (raw.logoUrl === '' || isSafeLogoUrl(raw.logoUrl))) {
    out.logoUrl = raw.logoUrl || undefined;
  }
  if (typeof raw.promoVideoUrl === 'string') {
    out.promoVideoUrl = raw.promoVideoUrl ? normalizePromoVideoUrl(raw.promoVideoUrl) || undefined : undefined;
  }

  const kingdom = oneOf(raw.kingdom, KINGDOMS);
  if (kingdom) out.kingdom = kingdom;
  const style = oneOf(raw.serverStyle, GUILD_STYLES);
  if (style) out.serverStyle = style;
  const recruit = oneOf(raw.recruitStatus, RECRUIT_STATUSES);
  if (recruit) out.recruitStatus = recruit;

  if (Array.isArray(raw.requirements)) {
    out.requirements = raw.requirements
      .map((r) => (typeof r === 'string' ? sanitizeText(r, 48) : ''))
      .filter(Boolean)
      .slice(0, 6);
  }
  if (Array.isArray(raw.achievements)) {
    out.achievements = raw.achievements
      .map((a) => (typeof a === 'string' ? sanitizeText(a, 60) : ''))
      .filter(Boolean)
      .slice(0, 6);
  }
  if (typeof raw.discordUrl === 'string') out.discordUrl = sanitizeExternalUrl(raw.discordUrl, '');
  if (typeof raw.isFeatured === 'boolean') out.isFeatured = raw.isFeatured;
  const st = oneOf<ListingStatus>(raw.status, ['approved', 'pending', 'rejected']);
  if (st) out.status = st;

  return out;
}

function normalizeAddedServer(raw: unknown): ServerItem | null {
  if (!isRecord(raw)) return null;
  const id = str(raw.id, 80);
  const slug = str(raw.slug, 64);
  if (!id || !slug || !/^[a-z0-9-]+$/.test(slug)) return null;
  const patch = sanitizeServerPatch(raw);
  if (!patch.name || !patch.levelRange || !patch.type || !patch.openingDate) return null;

  const features = Array.isArray(raw.features)
    ? raw.features
        .map((f) => (typeof f === 'string' ? sanitizeText(f, 48) : ''))
        .filter(Boolean)
        .slice(0, 6)
    : [];
  const sys = isRecord(raw.systems) ? raw.systems : {};

  return {
    id,
    slug,
    name: patch.name,
    tagline: patch.tagline ?? '',
    logoUrl: patch.logoUrl,
    bannerUrl: patch.bannerUrl,
    bannerIsVideo: patch.bannerIsVideo ?? false,
    promoVideoUrl: patch.promoVideoUrl,
    promoVideoTitle: str(raw.promoVideoTitle, 96) || undefined,
    designAssets: Array.isArray(raw.designAssets)
      ? (raw.designAssets as ServerItem['designAssets'])
          ?.filter((a) => isRecord(a) && typeof a.name === 'string')
          .slice(0, 40)
      : undefined,
    levelRange: patch.levelRange,
    type: patch.type,
    openingDate: patch.openingDate,
    isVip: patch.isVip ?? false,
    vipTier: patch.vipTier,
    prizePool: patch.prizePool,
    expectedOnline: patch.expectedOnline ?? '',
    features,
    systems: {
      lycan: sys.lycan === true,
      simya: sys.simya === true,
      kusak: sys.kusak === true,
      offlineShop: sys.offlineShop === true,
      otoAv: sys.otoAv === true,
      kemer: sys.kemer === true,
    },
    description: patch.description ?? '',
    discordUrl: patch.discordUrl ?? '',
    websiteUrl: patch.websiteUrl ?? '',
    accentHue: oneOf(raw.accentHue, ACCENTS) ?? 'orange',
    likes: patch.likes ?? 0,
    clicks: patch.clicks ?? 0,
    views: patch.views ?? 0,
    ratingAvg: patch.ratingAvg ?? 0,
  };
}

function normalizeAddedGuild(raw: unknown): GuildItem | null {
  if (!isRecord(raw)) return null;
  const id = str(raw.id, 80);
  const slug = str(raw.slug, 64);
  if (!id || !slug || !/^[a-z0-9-]+$/.test(slug)) return null;
  const patch = sanitizeGuildPatch(raw);
  if (!patch.name || !patch.kingdom || !patch.serverStyle || !patch.recruitStatus) return null;

  return {
    id,
    slug,
    name: patch.name,
    logoUrl: patch.logoUrl,
    promoVideoUrl: patch.promoVideoUrl,
    promoVideoTitle: str(raw.promoVideoTitle, 96) || undefined,
    designAssets: Array.isArray(raw.designAssets)
      ? (raw.designAssets as GuildItem['designAssets'])
          ?.filter((a) => isRecord(a) && typeof a.name === 'string')
          .slice(0, 40)
      : undefined,
    kingdom: patch.kingdom,
    leader: patch.leader ?? 'Lider',
    targetServer: patch.targetServer ?? '',
    serverStyle: patch.serverStyle,
    recruitStatus: patch.recruitStatus,
    foundedYear: patch.foundedYear ?? '2026',
    description: patch.description ?? '',
    requirements: patch.requirements ?? [],
    achievements: Array.isArray(raw.achievements)
      ? raw.achievements
          .map((a) => (typeof a === 'string' ? sanitizeText(a, 60) : ''))
          .filter(Boolean)
          .slice(0, 6)
      : [],
    discordUrl: patch.discordUrl ?? '',
    isFeatured: patch.isFeatured ?? false,
  };
}

export function normalizeStats(raw: unknown): SiteStat[] {
  if (!Array.isArray(raw)) return DEFAULT_STATS;
  const autoKeys = AUTO_STAT_OPTIONS.map((o) => o.key);
  const list: SiteStat[] = [];
  for (const item of raw.slice(0, 12)) {
    if (!isRecord(item)) continue;
    const label = str(item.label, 32);
    if (!label) continue;
    list.push({
      id: str(item.id, 48) || `stat-${list.length}-${label}`,
      label,
      value: str(item.value, 24) ?? '',
      auto: oneOf(item.auto, autoKeys),
    });
  }
  return list;
}

function normalizeRecordMap<T>(raw: unknown, clean: (v: unknown) => T): Record<string, T> {
  if (!isRecord(raw)) return {};
  const out: Record<string, T> = {};
  for (const [k, v] of Object.entries(raw)) {
    const key = sanitizeText(k, 80);
    if (!key) continue;
    out[key] = clean(v);
  }
  return out;
}

function normalizeStringList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((s): s is string => typeof s === 'string')
    .map((s) => sanitizeText(s, 80))
    .filter(Boolean);
}

function sanitizeBannerTargetUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed.slice(0, 160);
  }
  return sanitizeExternalUrl(trimmed, '');
}

export function isVideoMediaUrl(url: string): boolean {
  return /\.(?:mp4|webm)(?:\?.*)?$/i.test(url.trim());
}

export function newAdBannerId(): string {
  return `banner-${Date.now().toString(36)}-${Math.floor(Math.random() * 10000)}`;
}

/**
 * Bir reklam alanındaki aktif banner listesini döndürür.
 * Eski tek-görsel (`imageUrl`) kayıtlarını geriye dönük uyumlu biçimde destekler.
 */
export function getEffectiveSlotBanners(slot: AdSlotOverride): AdBannerItem[] {
  const fromList = Array.isArray(slot.banners)
    ? slot.banners.filter((b) => Boolean(b && typeof b.imageUrl === 'string' && b.imageUrl.trim()))
    : [];
  if (fromList.length > 0) return fromList;
  const legacyImg = typeof slot.imageUrl === 'string' ? slot.imageUrl.trim() : '';
  if (legacyImg) {
    return [
      {
        id: 'legacy-primary',
        imageUrl: legacyImg,
        targetUrl: typeof slot.targetUrl === 'string' ? slot.targetUrl.trim() : '',
        title: typeof slot.title === 'string' ? slot.title.trim() : '',
      },
    ];
  }
  return [];
}

function sanitizeAdSlot(raw: unknown): AdSlotOverride {
  if (!isRecord(raw)) return { ...EMPTY_AD_SLOT, banners: [] };
  const title = str(raw.title, 80) ?? '';
  const subtitle = str(raw.subtitle, 220) ?? '';
  const targetUrl = sanitizeBannerTargetUrl(raw.targetUrl);
  const rawImg = typeof raw.imageUrl === 'string' ? raw.imageUrl.trim() : '';
  const legacyImageUrl =
    rawImg && (isSafeBannerUrl(rawImg) || isSafeLogoUrl(rawImg)) ? rawImg : '';

  let banners: AdBannerItem[] = [];
  if (Array.isArray(raw.banners)) {
    for (const item of raw.banners.slice(0, 15)) {
      if (!isRecord(item)) continue;
      const itemImg = typeof item.imageUrl === 'string' ? item.imageUrl.trim() : '';
      if (!itemImg || (!isSafeBannerUrl(itemImg) && !isSafeLogoUrl(itemImg))) continue;
      banners.push({
        id: str(item.id, 48) || `banner-${banners.length}`,
        imageUrl: itemImg,
        targetUrl: sanitizeBannerTargetUrl(item.targetUrl),
        title: str(item.title, 80) ?? '',
      });
    }
  } else if (legacyImageUrl) {
    banners = [
      {
        id: 'legacy-primary',
        imageUrl: legacyImageUrl,
        targetUrl,
        title,
      },
    ];
  }

  return {
    enabled: raw.enabled !== false,
    title,
    subtitle,
    imageUrl: banners[0]?.imageUrl ?? '',
    targetUrl,
    availability: raw.availability === 'booked' ? 'booked' : 'available',
    priceNote: str(raw.priceNote, 80) ?? '',
    banners,
  };
}

export function sanitizeNotifications(raw: unknown): SiteNotification[] {
  if (!Array.isArray(raw)) return DEFAULT_NOTIFICATIONS;
  const out: SiteNotification[] = [];
  for (const item of raw.slice(0, 10)) {
    if (!isRecord(item)) continue;
    const title = str(item.title, 80);
    const message = str(item.message, 200);
    if (!title || !message) continue;
    const rawHref = typeof item.href === 'string' ? item.href.trim() : '';
    const href = rawHref.startsWith('/')
      ? rawHref.slice(0, 120)
      : sanitizeExternalUrl(rawHref, '');
    out.push({
      id: str(item.id, 48) || `notif-${out.length}`,
      title,
      message,
      href: href || undefined,
      badge: str(item.badge, 24) || undefined,
      active: item.active !== false,
      createdAt: str(item.createdAt, 40) || '03 Aralık 2026',
    });
  }
  return out;
}

export function newNotificationId(): string {
  return `notif-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
}

export function sanitizeSiteSettings(raw: unknown): SiteSettings {
  if (!isRecord(raw)) return DEFAULT_SETTINGS;
  const ads = isRecord(raw.ads) ? raw.ads : {};
  return {
    discordUrl:
      typeof raw.discordUrl === 'string'
        ? sanitizeExternalUrl(raw.discordUrl, COMMUNITY_LINKS.discord)
        : COMMUNITY_LINKS.discord,
    announcementEnabled: raw.announcementEnabled === true,
    announcementText: str(raw.announcementText, 240) ?? '',
    ads: {
      heroTop: sanitizeAdSlot(ads.heroTop),
      leftTower: sanitizeAdSlot(ads.leftTower),
      rightTower: sanitizeAdSlot(ads.rightTower),
      midBanner: sanitizeAdSlot(ads.midBanner),
    },
  };
}

export function normalizeContent(raw: unknown): SiteContentState {
  if (!isRecord(raw)) return DEFAULT_CONTENT;
  return {
    statsTitle: str(raw.statsTitle, 32) || DEFAULT_CONTENT.statsTitle,
    stats: normalizeStats(raw.stats),
    settings: sanitizeSiteSettings(raw.settings),
    notifications: sanitizeNotifications(raw.notifications),
    addedServers: Array.isArray(raw.addedServers)
      ? raw.addedServers.map(normalizeAddedServer).filter((s): s is ServerItem => s !== null)
      : [],
    serverOverrides: normalizeRecordMap(raw.serverOverrides, sanitizeServerPatch),
    deletedServerSlugs: normalizeStringList(raw.deletedServerSlugs),
    addedGuilds: Array.isArray(raw.addedGuilds)
      ? raw.addedGuilds.map(normalizeAddedGuild).filter((g): g is GuildItem => g !== null)
      : [],
    guildOverrides: normalizeRecordMap(raw.guildOverrides, sanitizeGuildPatch),
    deletedGuildIds: normalizeStringList(raw.deletedGuildIds),
  };
}

/** Yeni bir `stat` için benzersiz kimlik. */
export function newStatId(): string {
  return `stat-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
}

export interface StatCounts {
  servers: number;
  vipServers: number;
  guilds: number;
  guides: number;
  thisWeek: number;
  likes: number;
  reviews: number;
  members: number;
}

/** Elle girilmiş değer varsa onu, yoksa otomatik sayacı (yoksa 0) döndürür. */
export function resolveStatValue(stat: SiteStat, counts: StatCounts): string {
  const manual = stat.value.trim();
  if (manual) return manual;
  if (stat.auto) return counts[stat.auto].toLocaleString('tr-TR');
  return '0';
}
