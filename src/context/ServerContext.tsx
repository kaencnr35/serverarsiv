'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import { INITIAL_SERVERS } from '@/data/servers';
import {
  contentStore,
  resolveServers,
  sanitizeServerPatch,
} from '@/lib/siteContent';
import {
  isSafeBannerUrl,
  isSafeLogoUrl,
  normalizePromoVideoUrl,
  sanitizeExternalUrl,
  sanitizeText,
} from '@/lib/security';
import { useIsHydrated } from '@/lib/useIsHydrated';
import {
  AddServerInput,
  DesignAssetMeta,
  ServerItem,
  ServerReview,
  UserRole,
} from '@/types/server';

const INTERACTIONS_STORAGE_KEY = 'serverarsiv-interactions-v1';

export interface ActivePromoVideo {
  title: string;
  subtitle: string;
  videoUrl: string;
  logoUrl?: string;
  kind: 'server' | 'guild';
  entityName: string;
}

interface InteractionsStoreState {
  likedServerSlugs: string[];
  clickIncrements: Record<string, number>;
  viewIncrements: Record<string, number>;
  reviewsBySlug: Record<string, ServerReview[]>;
}

const SERVER_INTERACTIONS_SNAPSHOT: InteractionsStoreState = {
  likedServerSlugs: [],
  clickIncrements: {},
  viewIncrements: {},
  reviewsBySlug: {},
};

let cachedInteractionsRaw: string | null | undefined = undefined;
let cachedInteractionsSnapshot: InteractionsStoreState = SERVER_INTERACTIONS_SNAPSHOT;
const interactionListeners = new Set<() => void>();

function normalizeCountMap(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const cleanKey = sanitizeText(k, 64);
    if (!cleanKey) continue;
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
      result[cleanKey] = Math.floor(v);
    }
  }
  return result;
}

function normalizeReviewsMap(raw: unknown): Record<string, ServerReview[]> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, ServerReview[]> = {};
  for (const [slug, arr] of Object.entries(raw as Record<string, unknown>)) {
    const cleanSlug = sanitizeText(slug, 64);
    if (!cleanSlug || !Array.isArray(arr)) continue;
    const validReviews: ServerReview[] = [];
    for (const item of arr) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as Partial<ServerReview>;
      if (typeof obj.comment !== 'string' || !obj.comment.trim()) continue;
      validReviews.push({
        id: sanitizeText(typeof obj.id === 'string' ? obj.id : `rev-${Date.now()}`, 48),
        serverSlug: cleanSlug,
        authorName: sanitizeText(typeof obj.authorName === 'string' ? obj.authorName : 'Oyuncu', 32),
        authorRole: obj.authorRole ?? 'Üye',
        rating: Math.max(1, Math.min(5, Number(obj.rating) || 5)),
        comment: sanitizeText(obj.comment, 400),
        createdAt: sanitizeText(typeof obj.createdAt === 'string' ? obj.createdAt : '03 Aralık 2026', 40),
      });
    }
    if (validReviews.length > 0) {
      result[cleanSlug] = validReviews;
    }
  }
  return result;
}

function parseInteractionsRaw(raw: string | null): InteractionsStoreState {
  if (!raw) return SERVER_INTERACTIONS_SNAPSHOT;
  try {
    const parsed = JSON.parse(raw) as Partial<InteractionsStoreState>;
    const likedServerSlugs = Array.isArray(parsed.likedServerSlugs)
      ? parsed.likedServerSlugs
          .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
          .map((s) => sanitizeText(s, 64))
      : [];
    return {
      likedServerSlugs,
      clickIncrements: normalizeCountMap(parsed.clickIncrements),
      viewIncrements: normalizeCountMap(parsed.viewIncrements),
      reviewsBySlug: normalizeReviewsMap(parsed.reviewsBySlug),
    };
  } catch {
    return SERVER_INTERACTIONS_SNAPSHOT;
  }
}

let interactionsHydrated = false;

function readClientInteractionsSnapshot(): InteractionsStoreState {
  if (typeof window === 'undefined') return SERVER_INTERACTIONS_SNAPSHOT;
  try {
    const raw = window.localStorage.getItem(INTERACTIONS_STORAGE_KEY);
    if (raw === cachedInteractionsRaw) {
      return cachedInteractionsSnapshot;
    }
    cachedInteractionsRaw = raw;
    cachedInteractionsSnapshot = parseInteractionsRaw(raw);
    return cachedInteractionsSnapshot;
  } catch {
    return SERVER_INTERACTIONS_SNAPSHOT;
  }
}

function getInteractionsSnapshot(): InteractionsStoreState {
  if (typeof window === 'undefined' || !interactionsHydrated) return SERVER_INTERACTIONS_SNAPSHOT;
  return readClientInteractionsSnapshot();
}

function getServerInteractionsSnapshot(): InteractionsStoreState {
  return SERVER_INTERACTIONS_SNAPSHOT;
}

function subscribeInteractions(callback: () => void): () => void {
  interactionListeners.add(callback);
  if (typeof window === 'undefined') {
    return () => {
      interactionListeners.delete(callback);
    };
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === INTERACTIONS_STORAGE_KEY) {
      cachedInteractionsRaw = undefined;
      callback();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    interactionListeners.delete(callback);
    window.removeEventListener('storage', onStorage);
  };
}

function persistInteractions(next: InteractionsStoreState) {
  const serialized = JSON.stringify(next);
  cachedInteractionsRaw = serialized;
  cachedInteractionsSnapshot = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(INTERACTIONS_STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota errors
    }
  }
  interactionListeners.forEach((fn) => fn());
}

function formatDateTr(): string {
  return new Intl.DateTimeFormat('tr-TR', {
    timeZone: 'Europe/Istanbul',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(Date.now());
}

export interface EffectiveServerStats {
  likes: number;
  clicks: number;
  views: number;
  ratingAvg: number;
  reviewCount: number;
  isLiked: boolean;
}

interface ServerContextValue {
  servers: ServerItem[];
  isAddModalOpen: boolean;
  toastMessage: string | null;
  activeVideo: ActivePromoVideo | null;
  pauseAnimations: boolean;
  totalLikesCount: number;
  totalReviewsCount: number;
  allReviews: ServerReview[];
  openAddModal: () => void;
  closeAddModal: () => void;
  openVideoModal: (video: ActivePromoVideo) => void;
  closeVideoModal: () => void;
  togglePauseAnimations: () => void;
  toggleLikeServer: (slug: string) => boolean;
  recordServerClick: (slug: string) => void;
  recordServerView: (slug: string) => void;
  getServerReviews: (slug: string) => ServerReview[];
  getEffectiveServerStats: (server: ServerItem) => EffectiveServerStats;
  addServerReview: (
    slug: string,
    payload: { authorName: string; authorRole: UserRole; rating: number; comment: string }
  ) => { ok: boolean; error?: string };
  adminDeleteReview: (slug: string, reviewId: string) => void;
  adminResetAllInteractions: () => void;
  addServer: (input: AddServerInput) => ServerItem;
  updateServer: (slug: string, patch: Partial<ServerItem>) => void;
  removeServer: (slug: string) => void;
  showToast: (message: string) => void;
  clearToast: () => void;
}

const ServerContext = createContext<ServerContextValue | undefined>(undefined);

function slugifyName(value: string): string {
  const trMap: Record<string, string> = {
    ç: 'c',
    Ç: 'c',
    ğ: 'g',
    Ğ: 'g',
    ı: 'i',
    İ: 'i',
    ö: 'o',
    Ö: 'o',
    ş: 's',
    Ş: 's',
    ü: 'u',
    Ü: 'u',
  };

  const replaced = value
    .split('')
    .map((ch) => trMap[ch] ?? ch)
    .join('')
    .toLowerCase();

  const cleaned = replaced
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return cleaned || 'yeni-sunucu';
}

function sanitizeDesignAssets(assets?: DesignAssetMeta[]): DesignAssetMeta[] | undefined {
  if (!Array.isArray(assets) || assets.length === 0) return undefined;
  const cleaned = assets.map((asset) => ({
    id: sanitizeText(asset.id, 48) || `asset-${Date.now()}`,
    name: sanitizeText(asset.name, 96) || 'tasarim-dosyasi',
    sizeBytes: Math.max(0, Number(asset.sizeBytes) || 0),
    mimeType: sanitizeText(asset.mimeType, 80) || 'application/octet-stream',
    category: asset.category,
  }));
  return cleaned.length > 0 ? cleaned : undefined;
}

export function ServerProvider({ children }: { children: React.ReactNode }) {
  const content = contentStore.useStore();
  const servers = useMemo(() => resolveServers(content), [content]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeVideo, setActiveVideo] = useState<ActivePromoVideo | null>(null);
  const [pauseAnimations, setPauseAnimations] = useState(false);

  const interactions = useSyncExternalStore(
    subscribeInteractions,
    getInteractionsSnapshot,
    getServerInteractionsSnapshot
  );

  useEffect(() => {
    if (!interactionsHydrated) {
      interactionsHydrated = true;
      interactionListeners.forEach((fn) => fn());
    }
  }, []);

  const openAddModal = useCallback(() => setIsAddModalOpen(true), []);
  const closeAddModal = useCallback(() => setIsAddModalOpen(false), []);
  const openVideoModal = useCallback((video: ActivePromoVideo) => setActiveVideo(video), []);
  const closeVideoModal = useCallback(() => setActiveVideo(null), []);
  const clearToast = useCallback(() => setToastMessage(null), []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 4200);
  }, []);

  const togglePauseAnimations = useCallback(() => {
    setPauseAnimations((prev) => {
      const next = !prev;
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('sa-pause-animations', next);
      }
      return next;
    });
  }, []);

  const toggleLikeServer = useCallback((slug: string): boolean => {
    const cleanSlug = sanitizeText(slug, 64);
    if (!cleanSlug) return false;
    const current = getInteractionsSnapshot();
    const exists = current.likedServerSlugs.includes(cleanSlug);
    const likedServerSlugs = exists
      ? current.likedServerSlugs.filter((s) => s !== cleanSlug)
      : [cleanSlug, ...current.likedServerSlugs];
    persistInteractions({ ...current, likedServerSlugs });
    return !exists;
  }, []);

  const recordServerClick = useCallback((slug: string) => {
    const cleanSlug = sanitizeText(slug, 64);
    if (!cleanSlug) return;
    const current = getInteractionsSnapshot();
    persistInteractions({
      ...current,
      clickIncrements: {
        ...current.clickIncrements,
        [cleanSlug]: (current.clickIncrements[cleanSlug] ?? 0) + 1,
      },
    });
  }, []);

  const recordServerView = useCallback((slug: string) => {
    const cleanSlug = sanitizeText(slug, 64);
    if (!cleanSlug) return;
    const current = getInteractionsSnapshot();
    persistInteractions({
      ...current,
      viewIncrements: {
        ...current.viewIncrements,
        [cleanSlug]: (current.viewIncrements[cleanSlug] ?? 0) + 1,
      },
    });
  }, []);

  const getServerReviews = useCallback(
    (slug: string): ServerReview[] => {
      const srv = servers.find((s) => s.slug === slug);
      const userReviews = interactions.reviewsBySlug[slug] ?? [];
      const baseReviews = srv?.initialReviews ?? [];
      return [...userReviews, ...baseReviews];
    },
    [servers, interactions.reviewsBySlug]
  );

  const getEffectiveServerStats = useCallback(
    (server: ServerItem): EffectiveServerStats => {
      const isLiked = interactions.likedServerSlugs.includes(server.slug);
      const userReviews = interactions.reviewsBySlug[server.slug] ?? [];
      const baseReviews = server.initialReviews ?? [];
      const allReviews = [...userReviews, ...baseReviews];

      let ratingAvg = server.ratingAvg;
      if (userReviews.length > 0) {
        const userSum = userReviews.reduce((sum, r) => sum + r.rating, 0);
        if (baseReviews.length === 0 && server.ratingAvg === 0) {
          ratingAvg = Number((userSum / userReviews.length).toFixed(1));
        } else {
          const weightedBaseCount = Math.max(1, baseReviews.length);
          ratingAvg = Number(
            (
              (server.ratingAvg * weightedBaseCount + userSum) /
              (weightedBaseCount + userReviews.length)
            ).toFixed(1)
          );
        }
      }

      return {
        likes: server.likes + (isLiked ? 1 : 0),
        clicks: server.clicks + (interactions.clickIncrements[server.slug] ?? 0),
        views: server.views + (interactions.viewIncrements[server.slug] ?? 0),
        ratingAvg,
        reviewCount: allReviews.length,
        isLiked,
      };
    },
    [interactions]
  );

  const addServerReview = useCallback(
    (
      slug: string,
      payload: { authorName: string; authorRole: UserRole; rating: number; comment: string }
    ): { ok: boolean; error?: string } => {
      const cleanComment = sanitizeText(payload.comment, 400);
      if (cleanComment.length < 5) {
        return { ok: false, error: 'Lütfen en az 5 karakterlik bir değerlendirme yazın.' };
      }
      const rating = Math.max(1, Math.min(5, Math.round(payload.rating) || 5));
      const cleanSlug = sanitizeText(slug, 64);

      const newReview: ServerReview = {
        id: `rev-${Date.now()}`,
        serverSlug: cleanSlug,
        authorName: sanitizeText(payload.authorName, 32) || 'Oyuncu',
        authorRole: payload.authorRole,
        rating,
        comment: cleanComment,
        createdAt: formatDateTr(),
      };

      const current = getInteractionsSnapshot();
      const existing = current.reviewsBySlug[cleanSlug] ?? [];
      persistInteractions({
        ...current,
        reviewsBySlug: {
          ...current.reviewsBySlug,
          [cleanSlug]: [newReview, ...existing],
        },
      });
      return { ok: true };
    },
    []
  );

  const { totalLikesCount, totalReviewsCount, allReviews } = useMemo(() => {
    let likesSum = 0;
    let reviewsSum = 0;
    const collected: ServerReview[] = [];
    for (const s of servers) {
      const isLiked = interactions.likedServerSlugs.includes(s.slug);
      likesSum += s.likes + (isLiked ? 1 : 0);
      const userRevs = interactions.reviewsBySlug[s.slug] ?? [];
      const baseRevs = s.initialReviews ?? [];
      reviewsSum += baseRevs.length + userRevs.length;
      collected.push(...userRevs, ...baseRevs);
    }
    return { totalLikesCount: likesSum, totalReviewsCount: reviewsSum, allReviews: collected };
  }, [servers, interactions.likedServerSlugs, interactions.reviewsBySlug]);

  const adminDeleteReview = useCallback((slug: string, reviewId: string) => {
    const cleanSlug = sanitizeText(slug, 64);
    const current = getInteractionsSnapshot();
    const existing = current.reviewsBySlug[cleanSlug] ?? [];
    const filtered = existing.filter((r) => r.id !== reviewId);
    const nextReviews = { ...current.reviewsBySlug };
    if (filtered.length > 0) {
      nextReviews[cleanSlug] = filtered;
    } else {
      delete nextReviews[cleanSlug];
    }
    persistInteractions({
      ...current,
      reviewsBySlug: nextReviews,
    });
  }, []);

  const adminResetAllInteractions = useCallback(() => {
    persistInteractions(SERVER_INTERACTIONS_SNAPSHOT);
    const current = contentStore.read();
    const zeroStats = { likes: 0, clicks: 0, views: 0, ratingAvg: 0 };
    const nextOverrides: Record<string, Partial<ServerItem>> = {};
    for (const [slug, patch] of Object.entries(current.serverOverrides)) {
      nextOverrides[slug] = { ...patch, ...zeroStats };
    }
    const nextAdded = current.addedServers.map((s) => ({ ...s, ...zeroStats }));
    contentStore.write({
      ...current,
      addedServers: nextAdded,
      serverOverrides: nextOverrides,
    });
  }, []);

  const addServer = useCallback(
    (input: AddServerInput): ServerItem => {
      const cleanName = sanitizeText(input.name, 48) || 'Yeni Sunucu';
      const cleanTagline = sanitizeText(input.tagline, 120) || 'Özel PvP Dünyası';
      const cleanDescription = input.description
        ? sanitizeText(input.description, 600)
        : '';
      const cleanPrizePool = input.prizePool ? sanitizeText(input.prizePool, 40) : '';
      const cleanExpectedOnline = input.expectedOnline
        ? sanitizeText(input.expectedOnline, 40)
        : '';
      const cleanLogoUrl = isSafeLogoUrl(input.logoUrl)
        ? (input.logoUrl as string)
        : '/logos/servers/default-server.svg';
      const cleanBannerUrl = isSafeBannerUrl(input.bannerUrl)
        ? (input.bannerUrl as string)
        : '/banners/servers/default-banner.svg';
      const cleanPromoVideoUrl = input.promoVideoUrl
        ? normalizePromoVideoUrl(input.promoVideoUrl)
        : '';
      const cleanDesignAssets = sanitizeDesignAssets(input.designAssets);
      const cleanFeatures = Array.isArray(input.features)
        ? input.features
            .map((f) => sanitizeText(f, 48))
            .filter(Boolean)
            .slice(0, 6)
        : [];

      const baseSlug = slugifyName(cleanName);
      const uniqueSuffix = Math.floor(100 + Math.random() * 900);
      const exists = servers.some((s) => s.slug === baseSlug);
      const slug = exists ? `${baseSlug}-${uniqueSuffix}` : baseSlug;

      const isFarmOrHigh =
        input.levelRange === '55-120' ||
        input.levelRange === '1-120' ||
        input.levelRange === '65-250';
      const isWslik = input.type === "WS'lik";

      const newServer: ServerItem = {
        id: `srv-${slug}-${Date.now()}`,
        slug,
        name: cleanName,
        tagline: cleanTagline,
        logoUrl: cleanLogoUrl,
        bannerUrl: cleanBannerUrl,
        bannerIsVideo: Boolean(input.bannerIsVideo),
        promoVideoUrl: cleanPromoVideoUrl || undefined,
        promoVideoTitle: cleanPromoVideoUrl
          ? sanitizeText(input.promoVideoTitle ?? `${cleanName} Resmi Tanıtım Videosu`, 96)
          : undefined,
        designAssets: cleanDesignAssets,
        levelRange: input.levelRange,
        type: input.type,
        openingDate: input.openingDate,
        isVip: input.isVip,
        vipTier: input.isVip ? (input.vipTier ?? 'ALTIN') : undefined,
        prizePool: cleanPrizePool || undefined,
        expectedOnline: cleanExpectedOnline,
        features:
          cleanFeatures.length > 0
            ? cleanFeatures
            : [
                `${input.levelRange} Dengeli Yapı`,
                `${input.type} Odaklı`,
                input.isVip ? 'VIP Tanıtım' : 'Yeni Açılış',
              ],
        systems: input.systems
          ? {
              lycan: Boolean(input.systems.lycan),
              simya: Boolean(input.systems.simya),
              kusak: Boolean(input.systems.kusak),
              offlineShop: Boolean(input.systems.offlineShop),
              otoAv: Boolean(input.systems.otoAv),
              kemer: Boolean(input.systems.kemer),
            }
          : {
              lycan: input.levelRange === '55-120' || input.levelRange === '1-120',
              simya: isFarmOrHigh && input.levelRange !== '65-250',
              kusak: input.levelRange !== '1-99',
              offlineShop: !isWslik,
              otoAv: input.type === 'Farm',
              kemer: input.levelRange !== '1-99',
            },
        description:
          cleanDescription ||
          `${cleanName}, ${input.levelRange} seviye aralığında ${input.type} oyun yapısıyla oyuncularla buluşmaya hazırlanıyor. ${cleanTagline}`,
        discordUrl: sanitizeExternalUrl(input.discordUrl ?? '', ''),
        websiteUrl: sanitizeExternalUrl(input.websiteUrl ?? '', ''),
        accentHue: input.isVip ? 'amber' : isWslik ? 'crimson' : 'orange',
        likes: 0,
        clicks: 0,
        views: 0,
        ratingAvg: 0,
      };

      const current = contentStore.read();
      const persisted = contentStore.write({
        ...current,
        addedServers: [newServer, ...current.addedServers],
      });
      const assetNote = cleanDesignAssets?.length
        ? ` (${cleanDesignAssets.length} tasarım dosyası eklendi)`
        : '';
      showToast(
        persisted
          ? `"${newServer.name}" ücretsiz ilan olarak eklendi!${assetNote}`
          : `"${newServer.name}" eklendi ancak tarayıcı depolama alanı dolu; sayfa yenilenince kaybolabilir. Daha küçük görseller kullanın.`
      );
      return newServer;
    },
    [servers, showToast]
  );

  const updateServer = useCallback((slug: string, patch: Partial<ServerItem>) => {
    const clean = sanitizeServerPatch(patch);
    const current = contentStore.read();
    contentStore.write({
      ...current,
      serverOverrides: {
        ...current.serverOverrides,
        [slug]: { ...(current.serverOverrides[slug] ?? {}), ...clean },
      },
    });
  }, []);

  const removeServer = useCallback((slug: string) => {
    const current = contentStore.read();
    const { [slug]: removedOverride, ...restOverrides } = current.serverOverrides;
    void removedOverride;
    const isAdded = current.addedServers.some((s) => s.slug === slug);
    contentStore.write({
      ...current,
      addedServers: current.addedServers.filter((s) => s.slug !== slug),
      serverOverrides: restOverrides,
      deletedServerSlugs: isAdded
        ? current.deletedServerSlugs
        : Array.from(new Set([...current.deletedServerSlugs, slug])),
    });
  }, []);

  return (
    <ServerContext.Provider
      value={{
        servers,
        isAddModalOpen,
        toastMessage,
        activeVideo,
        pauseAnimations,
        totalLikesCount,
        totalReviewsCount,
        allReviews,
        openAddModal,
        closeAddModal,
        openVideoModal,
        closeVideoModal,
        togglePauseAnimations,
        toggleLikeServer,
        recordServerClick,
        recordServerView,
        getServerReviews,
        getEffectiveServerStats,
        addServerReview,
        adminDeleteReview,
        adminResetAllInteractions,
        addServer,
        updateServer,
        removeServer,
        showToast,
        clearToast,
      }}
    >
      {children}
    </ServerContext.Provider>
  );
}

export function useServers(): ServerContextValue {
  const ctx = useContext(ServerContext);
  if (!ctx) {
    throw new Error('useServers must be used within a ServerProvider');
  }
  const isHydrated = useIsHydrated();

  const baseTotalLikesCount = useMemo(
    () => INITIAL_SERVERS.reduce((sum, s) => sum + s.likes, 0),
    []
  );
  const baseTotalReviewsCount = useMemo(
    () => INITIAL_SERVERS.reduce((sum, s) => sum + (s.initialReviews?.length ?? 0), 0),
    []
  );
  const getBaseServerReviews = useCallback(
    (slug: string) => INITIAL_SERVERS.find((s) => s.slug === slug)?.initialReviews ?? [],
    []
  );
  const getBaseServerStats = useCallback(
    (server: ServerItem): EffectiveServerStats => ({
      likes: server.likes,
      clicks: server.clicks,
      views: server.views,
      ratingAvg: server.ratingAvg,
      reviewCount: server.initialReviews?.length ?? 0,
      isLiked: false,
    }),
    []
  );

  return useMemo(
    () =>
      isHydrated
        ? ctx
        : {
            ...ctx,
            servers: INITIAL_SERVERS,
            totalLikesCount: baseTotalLikesCount,
            totalReviewsCount: baseTotalReviewsCount,
            allReviews: [],
            getServerReviews: getBaseServerReviews,
            getEffectiveServerStats: getBaseServerStats,
          },
    [
      isHydrated,
      ctx,
      baseTotalLikesCount,
      baseTotalReviewsCount,
      getBaseServerReviews,
      getBaseServerStats,
    ]
  );
}
