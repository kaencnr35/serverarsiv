'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { INITIAL_PUBLIC_GIVEAWAYS, INITIAL_STREAMERS } from '@/data/community';
import { INITIAL_GUILDS } from '@/data/guilds';
import { INITIAL_SERVERS } from '@/data/servers';
import {
  DEFAULT_NOTIFICATIONS,
  DEFAULT_SETTINGS,
  DEFAULT_STATS,
  SiteSettings,
  SiteStat,
} from '@/lib/siteContent';
import { useIsHydrated } from '@/lib/useIsHydrated';
import {
  AddServerInput,
  GiveawayItem,
  GuildItem,
  ServerItem,
  ServerReview,
  SiteNotification,
  StreamerItem,
  StreamPlatform,
  TeamPost,
  UserAccount,
} from '@/types/server';

export interface ActivePromoVideo {
  title: string;
  subtitle: string;
  videoUrl: string;
  logoUrl?: string;
  kind: 'server' | 'guild';
  entityName: string;
}

export interface EffectiveServerStats {
  likes: number;
  clicks: number;
  views: number;
  ratingAvg: number;
  reviewCount: number;
  isLiked: boolean;
}

export interface SiteConfigState {
  statsTitle: string;
  stats: SiteStat[];
  settings: SiteSettings;
  notifications: SiteNotification[];
  memberCount: number;
}

interface BootstrapState {
  servers: ServerItem[];
  guilds: GuildItem[];
  likedServerSlugs: string[];
  reviewsBySlug: Record<string, ServerReview[]>;
  notifications: SiteNotification[];
  statsTitle: string;
  stats: SiteStat[];
  settings: SiteSettings;
  memberCount: number;
  accounts: UserAccount[];
  streamers: StreamerItem[];
  giveaways: GiveawayItem[];
  teamPosts: TeamPost[];
}

const DEFAULT_BOOTSTRAP: BootstrapState = {
  servers: INITIAL_SERVERS,
  guilds: INITIAL_GUILDS,
  likedServerSlugs: [],
  reviewsBySlug: {},
  notifications: DEFAULT_NOTIFICATIONS,
  statsTitle: 'İstatistikler',
  stats: DEFAULT_STATS,
  settings: DEFAULT_SETTINGS,
  memberCount: 0,
  accounts: [],
  streamers: INITIAL_STREAMERS,
  giveaways: INITIAL_PUBLIC_GIVEAWAYS,
  teamPosts: [],
};

export interface StreamerCreateInput {
  name: string;
  platform: StreamPlatform;
  channelUrl: string;
  videoUrl?: string;
  videoTitle?: string;
  serverSlug?: string;
  startsAt?: string;
  isLive?: boolean;
}

export interface GiveawayCreateInput {
  title: string;
  prize: string;
  sponsor: string;
  sponsorUrl?: string;
  endsAt: string;
}

export interface TeamPostCreateInput {
  kind: 'oyuncu' | 'ekip';
  serverName: string;
  characterClass: string;
  activeHours: string;
  discordTag: string;
  note: string;
}

interface ServerContextValue {
  servers: ServerItem[];
  guilds: GuildItem[];
  accounts: UserAccount[];
  streamers: StreamerItem[];
  giveaways: GiveawayItem[];
  teamPosts: TeamPost[];
  siteConfig: SiteConfigState;
  isAddModalOpen: boolean;
  toastMessage: string | null;
  activeVideo: ActivePromoVideo | null;
  pauseAnimations: boolean;
  totalLikesCount: number;
  totalReviewsCount: number;
  allReviews: ServerReview[];
  refreshBootstrap: () => Promise<void>;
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
    payload: { rating: number; comment: string; turnstileToken?: string }
  ) => Promise<{ ok: boolean; error?: string }>;
  adminDeleteReview: (slug: string, reviewId: string) => Promise<void>;
  adminResetAllInteractions: () => Promise<void>;
  addServer: (
    input: AddServerInput & { turnstileToken?: string }
  ) => Promise<{ ok: boolean; server?: ServerItem; error?: string }>;
  updateServer: (slug: string, patch: Partial<ServerItem>) => Promise<void>;
  removeServer: (slug: string) => Promise<void>;
  saveAdminConfig: (patch: {
    statsTitle?: string;
    stats?: SiteStat[];
    settings?: SiteSettings;
    notifications?: SiteNotification[];
  }) => Promise<boolean>;
  joinGiveaway: (id: string) => Promise<{ ok: boolean; error?: string }>;
  createTeamPost: (input: TeamPostCreateInput) => Promise<{ ok: boolean; error?: string }>;
  deleteTeamPost: (id: string) => Promise<{ ok: boolean; error?: string }>;
  adminAddStreamer: (input: StreamerCreateInput) => Promise<{ ok: boolean; error?: string }>;
  adminUpdateStreamer: (
    id: string,
    patch: Partial<StreamerCreateInput>
  ) => Promise<{ ok: boolean; error?: string }>;
  adminDeleteStreamer: (id: string) => Promise<{ ok: boolean; error?: string }>;
  adminAddGiveaway: (input: GiveawayCreateInput) => Promise<{ ok: boolean; error?: string }>;
  adminDrawGiveaway: (id: string) => Promise<{ ok: boolean; winnerName?: string; error?: string }>;
  adminDeleteGiveaway: (id: string) => Promise<{ ok: boolean; error?: string }>;
  showToast: (message: string) => void;
  clearToast: () => void;
}

const ServerContext = createContext<ServerContextValue | undefined>(undefined);

export function ServerProvider({ children }: { children: React.ReactNode }) {
  const [bootstrap, setBootstrap] = useState<BootstrapState>(DEFAULT_BOOTSTRAP);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeVideo, setActiveVideo] = useState<ActivePromoVideo | null>(null);
  const [pauseAnimations, setPauseAnimations] = useState(false);

  const refreshBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as Partial<BootstrapState>;
      setBootstrap((prev) => ({
        ...prev,
        ...data,
        servers: Array.isArray(data.servers) ? data.servers : prev.servers,
        guilds: Array.isArray(data.guilds) ? data.guilds : prev.guilds,
        likedServerSlugs: Array.isArray(data.likedServerSlugs)
          ? data.likedServerSlugs
          : prev.likedServerSlugs,
        reviewsBySlug: data.reviewsBySlug ?? prev.reviewsBySlug,
        notifications: Array.isArray(data.notifications)
          ? data.notifications
          : prev.notifications,
        statsTitle: data.statsTitle ?? prev.statsTitle,
        stats: Array.isArray(data.stats) ? data.stats : prev.stats,
        settings: data.settings ?? prev.settings,
        memberCount: typeof data.memberCount === 'number' ? data.memberCount : prev.memberCount,
        accounts: Array.isArray(data.accounts) ? data.accounts : prev.accounts,
        streamers: Array.isArray(data.streamers) ? data.streamers : prev.streamers,
        giveaways: Array.isArray(data.giveaways) ? data.giveaways : prev.giveaways,
        teamPosts: Array.isArray(data.teamPosts) ? data.teamPosts : prev.teamPosts,
      }));
    } catch {
      // Ağ hatasında mevcut görünümü koru
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/bootstrap', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<BootstrapState> | null) => {
        if (!active || !data) return;
        setBootstrap((prev) => ({
          ...prev,
          ...data,
          servers: Array.isArray(data.servers) ? data.servers : prev.servers,
          guilds: Array.isArray(data.guilds) ? data.guilds : prev.guilds,
          likedServerSlugs: Array.isArray(data.likedServerSlugs)
            ? data.likedServerSlugs
            : prev.likedServerSlugs,
          reviewsBySlug: data.reviewsBySlug ?? prev.reviewsBySlug,
          notifications: Array.isArray(data.notifications)
            ? data.notifications
            : prev.notifications,
          statsTitle: data.statsTitle ?? prev.statsTitle,
          stats: Array.isArray(data.stats) ? data.stats : prev.stats,
          settings: data.settings ?? prev.settings,
          memberCount: typeof data.memberCount === 'number' ? data.memberCount : prev.memberCount,
          accounts: Array.isArray(data.accounts) ? data.accounts : prev.accounts,
        }));
      })
      .catch(() => {
        // Ağ hatasında mevcut görünümü koru
      });
    return () => {
      active = false;
    };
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

  const toggleLikeServer = useCallback(
    (slug: string): boolean => {
      const wasLiked = bootstrap.likedServerSlugs.includes(slug);
      const nextLiked = !wasLiked;

      setBootstrap((prev) => ({
        ...prev,
        likedServerSlugs: nextLiked
          ? [slug, ...prev.likedServerSlugs]
          : prev.likedServerSlugs.filter((s) => s !== slug),
        servers: prev.servers.map((s) =>
          s.slug === slug ? { ...s, likes: Math.max(0, s.likes + (nextLiked ? 1 : -1)) } : s
        ),
      }));

      void fetch(`/api/servers/${encodeURIComponent(slug)}/like`, { method: 'POST' })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { likes?: number; isLiked?: boolean } | null) => {
          if (!data || typeof data.likes !== 'number') return;
          setBootstrap((prev) => ({
            ...prev,
            likedServerSlugs: data.isLiked
              ? Array.from(new Set([slug, ...prev.likedServerSlugs]))
              : prev.likedServerSlugs.filter((s) => s !== slug),
            servers: prev.servers.map((s) =>
              s.slug === slug ? { ...s, likes: data.likes as number } : s
            ),
          }));
        })
        .catch(() => undefined);

      return nextLiked;
    },
    [bootstrap.likedServerSlugs]
  );

  const recordServerClick = useCallback((slug: string) => {
    setBootstrap((prev) => ({
      ...prev,
      servers: prev.servers.map((s) => (s.slug === slug ? { ...s, clicks: s.clicks + 1 } : s)),
    }));
    void fetch(`/api/servers/${encodeURIComponent(slug)}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'click' }),
    }).catch(() => undefined);
  }, []);

  const recordServerView = useCallback((slug: string) => {
    setBootstrap((prev) => ({
      ...prev,
      servers: prev.servers.map((s) => (s.slug === slug ? { ...s, views: s.views + 1 } : s)),
    }));
    void fetch(`/api/servers/${encodeURIComponent(slug)}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'view' }),
    }).catch(() => undefined);
  }, []);

  const getServerReviews = useCallback(
    (slug: string): ServerReview[] => bootstrap.reviewsBySlug[slug] ?? [],
    [bootstrap.reviewsBySlug]
  );

  const getEffectiveServerStats = useCallback(
    (server: ServerItem): EffectiveServerStats => {
      const isLiked = bootstrap.likedServerSlugs.includes(server.slug);
      const reviews = bootstrap.reviewsBySlug[server.slug] ?? [];
      return {
        likes: server.likes,
        clicks: server.clicks,
        views: server.views,
        ratingAvg: server.ratingAvg,
        reviewCount: reviews.length,
        isLiked,
      };
    },
    [bootstrap.likedServerSlugs, bootstrap.reviewsBySlug]
  );

  const addServerReview = useCallback(
    async (
      slug: string,
      payload: { rating: number; comment: string; turnstileToken?: string }
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch(`/api/servers/${encodeURIComponent(slug)}/reviews`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          review?: ServerReview;
          ratingAvg?: number;
          error?: string;
        };
        if (!res.ok || !data.ok || !data.review) {
          return { ok: false, error: data.error ?? 'Yorum kaydedilemedi.' };
        }
        setBootstrap((prev) => ({
          ...prev,
          reviewsBySlug: {
            ...prev.reviewsBySlug,
            [slug]: [data.review as ServerReview, ...(prev.reviewsBySlug[slug] ?? [])],
          },
          servers: prev.servers.map((s) =>
            s.slug === slug && typeof data.ratingAvg === 'number'
              ? { ...s, ratingAvg: data.ratingAvg }
              : s
          ),
        }));
        return { ok: true };
      } catch {
        return { ok: false, error: 'Sunucu ile bağlantı kurulamadı.' };
      }
    },
    []
  );

  const adminDeleteReview = useCallback(
    async (slug: string, reviewId: string) => {
      const res = await fetch(`/api/admin/reviews/${encodeURIComponent(reviewId)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        await refreshBootstrap();
      } else {
        setBootstrap((prev) => ({
          ...prev,
          reviewsBySlug: {
            ...prev.reviewsBySlug,
            [slug]: (prev.reviewsBySlug[slug] ?? []).filter((r) => r.id !== reviewId),
          },
        }));
      }
    },
    [refreshBootstrap]
  );

  const adminResetAllInteractions = useCallback(async () => {
    const res = await fetch('/api/admin/reset-stats', { method: 'POST' });
    if (res.ok) {
      await refreshBootstrap();
    }
  }, [refreshBootstrap]);

  const { totalLikesCount, totalReviewsCount, allReviews } = useMemo(() => {
    let likesSum = 0;
    let reviewsSum = 0;
    const collected: ServerReview[] = [];
    for (const s of bootstrap.servers) {
      if ((s.status ?? 'approved') === 'approved') {
        likesSum += s.likes;
      }
      const revs = bootstrap.reviewsBySlug[s.slug] ?? [];
      reviewsSum += revs.length;
      collected.push(...revs);
    }
    return { totalLikesCount: likesSum, totalReviewsCount: reviewsSum, allReviews: collected };
  }, [bootstrap.servers, bootstrap.reviewsBySlug]);

  const addServer = useCallback(
    async (
      input: AddServerInput & { turnstileToken?: string }
    ): Promise<{ ok: boolean; server?: ServerItem; error?: string }> => {
      try {
        const res = await fetch('/api/servers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          server?: ServerItem;
          error?: string;
        };
        if (!res.ok || !data.ok || !data.server) {
          return { ok: false, error: data.error ?? 'İlan kaydedilemedi.' };
        }
        await refreshBootstrap();
        const isPending = data.server.status === 'pending';
        showToast(
          isPending
            ? `"${data.server.name}" ilanı alındı! Yönetici onayından sonra yayına alınacaktır.`
            : `"${data.server.name}" yayına alındı!`
        );
        return { ok: true, server: data.server };
      } catch {
        return { ok: false, error: 'Sunucu ile bağlantı kurulamadı.' };
      }
    },
    [refreshBootstrap, showToast]
  );

  const updateServer = useCallback(
    async (slug: string, patch: Partial<ServerItem>) => {
      const res = await fetch(`/api/servers/${encodeURIComponent(slug)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        await refreshBootstrap();
      }
    },
    [refreshBootstrap]
  );

  const removeServer = useCallback(
    async (slug: string) => {
      const res = await fetch(`/api/servers/${encodeURIComponent(slug)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        await refreshBootstrap();
      }
    },
    [refreshBootstrap]
  );

  const saveAdminConfig = useCallback(
    async (patch: {
      statsTitle?: string;
      stats?: SiteStat[];
      settings?: SiteSettings;
      notifications?: SiteNotification[];
    }): Promise<boolean> => {
      try {
        const res = await fetch('/api/admin/config', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        });
        if (!res.ok) return false;
        await refreshBootstrap();
        return true;
      } catch {
        return false;
      }
    },
    [refreshBootstrap]
  );

  const siteConfig: SiteConfigState = useMemo(
    () => ({
      statsTitle: bootstrap.statsTitle,
      stats: bootstrap.stats,
      settings: bootstrap.settings,
      notifications: bootstrap.notifications,
      memberCount: bootstrap.memberCount,
    }),
    [
      bootstrap.statsTitle,
      bootstrap.stats,
      bootstrap.settings,
      bootstrap.notifications,
      bootstrap.memberCount,
    ]
  );

  const joinGiveaway = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch(`/api/giveaways/${encodeURIComponent(id)}/join`, {
          method: 'POST',
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error ?? 'Çekilişe katılınamadı.' };
        }
        await refreshBootstrap();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Sunucu ile bağlantı kurulamadı.' };
      }
    },
    [refreshBootstrap]
  );

  const createTeamPost = useCallback(
    async (input: TeamPostCreateInput): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/team-posts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error ?? 'İlan kaydedilemedi.' };
        }
        await refreshBootstrap();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Sunucu ile bağlantı kurulamadı.' };
      }
    },
    [refreshBootstrap]
  );

  const deleteTeamPost = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch(`/api/team-posts/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error ?? 'İlan silinemedi.' };
        }
        await refreshBootstrap();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Sunucu ile bağlantı kurulamadı.' };
      }
    },
    [refreshBootstrap]
  );

  const adminAddStreamer = useCallback(
    async (input: StreamerCreateInput): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/admin/streamers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error ?? 'Yayıncı eklenemedi.' };
        }
        await refreshBootstrap();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Sunucu ile bağlantı kurulamadı.' };
      }
    },
    [refreshBootstrap]
  );

  const adminUpdateStreamer = useCallback(
    async (
      id: string,
      patch: Partial<StreamerCreateInput>
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch(`/api/admin/streamers/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error ?? 'Yayıncı güncellenemedi.' };
        }
        await refreshBootstrap();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Sunucu ile bağlantı kurulamadı.' };
      }
    },
    [refreshBootstrap]
  );

  const adminDeleteStreamer = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch(`/api/admin/streamers/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error ?? 'Yayıncı silinemedi.' };
        }
        await refreshBootstrap();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Sunucu ile bağlantı kurulamadı.' };
      }
    },
    [refreshBootstrap]
  );

  const adminAddGiveaway = useCallback(
    async (input: GiveawayCreateInput): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/admin/giveaways', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error ?? 'Çekiliş oluşturulamadı.' };
        }
        await refreshBootstrap();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Sunucu ile bağlantı kurulamadı.' };
      }
    },
    [refreshBootstrap]
  );

  const adminDrawGiveaway = useCallback(
    async (id: string): Promise<{ ok: boolean; winnerName?: string; error?: string }> => {
      try {
        const res = await fetch(`/api/admin/giveaways/${encodeURIComponent(id)}`, {
          method: 'POST',
        });
        const data = (await res.json()) as { ok?: boolean; winnerName?: string; error?: string };
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error ?? 'Kazanan seçilemedi.' };
        }
        await refreshBootstrap();
        return { ok: true, winnerName: data.winnerName };
      } catch {
        return { ok: false, error: 'Sunucu ile bağlantı kurulamadı.' };
      }
    },
    [refreshBootstrap]
  );

  const adminDeleteGiveaway = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch(`/api/admin/giveaways/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error ?? 'Çekiliş silinemedi.' };
        }
        await refreshBootstrap();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Sunucu ile bağlantı kurulamadı.' };
      }
    },
    [refreshBootstrap]
  );

  return (
    <ServerContext.Provider
      value={{
        servers: bootstrap.servers,
        guilds: bootstrap.guilds,
        accounts: bootstrap.accounts,
        streamers: bootstrap.streamers,
        giveaways: bootstrap.giveaways,
        teamPosts: bootstrap.teamPosts,
        siteConfig,
        isAddModalOpen,
        toastMessage,
        activeVideo,
        pauseAnimations,
        totalLikesCount,
        totalReviewsCount,
        allReviews,
        refreshBootstrap,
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
        saveAdminConfig,
        joinGiveaway,
        createTeamPost,
        deleteTeamPost,
        adminAddStreamer,
        adminUpdateStreamer,
        adminDeleteStreamer,
        adminAddGiveaway,
        adminDrawGiveaway,
        adminDeleteGiveaway,
        showToast,
        clearToast,
      }}
    >
      {children}
    </ServerContext.Provider>
  );
}

const BASE_SITE_CONFIG: SiteConfigState = {
  statsTitle: DEFAULT_BOOTSTRAP.statsTitle,
  stats: DEFAULT_BOOTSTRAP.stats,
  settings: DEFAULT_BOOTSTRAP.settings,
  notifications: DEFAULT_BOOTSTRAP.notifications,
  memberCount: 0,
};

export function useServers(): ServerContextValue {
  const ctx = useContext(ServerContext);
  if (!ctx) {
    throw new Error('useServers must be used within a ServerProvider');
  }
  const isHydrated = useIsHydrated();

  const getBaseServerReviews = useCallback(() => [], []);
  const getBaseServerStats = useCallback(
    (server: ServerItem): EffectiveServerStats => ({
      likes: server.likes,
      clicks: server.clicks,
      views: server.views,
      ratingAvg: server.ratingAvg,
      reviewCount: 0,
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
            guilds: INITIAL_GUILDS,
            accounts: [],
            streamers: INITIAL_STREAMERS,
            giveaways: INITIAL_PUBLIC_GIVEAWAYS,
            teamPosts: [],
            siteConfig: BASE_SITE_CONFIG,
            totalLikesCount: 0,
            totalReviewsCount: 0,
            allReviews: [],
            getServerReviews: getBaseServerReviews,
            getEffectiveServerStats: getBaseServerStats,
          },
    [isHydrated, ctx, getBaseServerReviews, getBaseServerStats]
  );
}

export function useSiteConfig(): SiteConfigState {
  return useServers().siteConfig;
}
