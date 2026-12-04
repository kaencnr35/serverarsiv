'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Crown,
  Flame,
  ListFilter,
  MessageSquare,
  Palette,
  Plus,
  Sparkles,
  Swords,
  ThumbsUp,
} from 'lucide-react';
import { COMMUNITY_LINKS } from '@/config/community';
import { useAuth } from '@/context/AuthContext';
import { useGuilds } from '@/context/GuildContext';
import { useServers } from '@/context/ServerContext';
import { GUIDES_DATA } from '@/data/guides';
import { isWithinNextSevenDays } from '@/data/servers';
import { useNowMs } from '@/lib/useIsHydrated';
import { LevelRange, ServerType } from '@/types/server';
import { HeroAdSlider, PromoBannerSlider, SideAdBanner, SiteAnnouncementBar } from './AdSpaces';
import { FilterBar, ServerSortOption } from './FilterBar';
import { GuildCard } from './GuildCard';
import {
  GiveawaysTabPanel,
  HomeTabBar,
  HomeTabId,
  StreamersTabPanel,
  TeamFinderTabPanel,
} from './HomeCommunityTabs';
import { DiscordIcon } from './SocialIcons';
import { StandardServerCard } from './StandardServerCard';
import { StatsWidget } from './StatsWidget';
import { VipServerCard } from './VipServerCard';

const SPOTLIGHT_GUIDES = [
  GUIDES_DATA[0],
  GUIDES_DATA[10],
  GUIDES_DATA[26],
  GUIDES_DATA[7],
].filter(Boolean);

const STANDARD_PAGE_SIZE = 10;

export function HomeClient() {
  const {
    servers,
    streamers,
    giveaways,
    teamPosts,
    pauseAnimations,
    togglePauseAnimations,
    totalLikesCount,
    totalReviewsCount,
    getEffectiveServerStats,
  } = useServers();
  const { guilds, openAddGuildModal } = useGuilds();
  const { user } = useAuth();
  const nowMs = useNowMs();
  const searchParams = useSearchParams();
  const router = useRouter();

  const sekmeParam = searchParams.get('sekme');
  const onlyThisWeekParam = searchParams.get('hafta') === '1';
  const activeTab: HomeTabId =
    sekmeParam === 'bu-hafta' || onlyThisWeekParam
      ? 'bu-hafta'
      : sekmeParam === 'aktif-dolu'
        ? 'aktif-dolu'
        : sekmeParam === 'yayincilar'
          ? 'yayincilar'
          : sekmeParam === 'cekilisler'
            ? 'cekilisler'
            : sekmeParam === 'ekip-bul'
              ? 'ekip-bul'
              : 'tum';

  const onlyThisWeek = activeTab === 'bu-hafta';

  const [search, setSearch] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<LevelRange | 'ALL'>('ALL');
  const [selectedType, setSelectedType] = useState<ServerType | 'ALL'>('ALL');
  const [onlyMobile, setOnlyMobile] = useState(false);
  const [sortBy, setSortBy] = useState<ServerSortOption>('opening');
  const [currentPage, setCurrentPage] = useState(1);

  const handleSelectTab = (next: HomeTabId) => {
    setCurrentPage(1);
    if (next === 'tum') {
      router.replace('/', { scroll: false });
    } else if (next === 'bu-hafta') {
      router.replace('/?hafta=1', { scroll: false });
    } else {
      router.replace(`/?sekme=${next}`, { scroll: false });
    }
  };

  const approvedServers = useMemo(
    () => servers.filter((s) => (s.status ?? 'approved') === 'approved'),
    [servers]
  );

  const thisWeekServersCount = useMemo(
    () => approvedServers.filter((s) => isWithinNextSevenDays(s.openingDate, nowMs)).length,
    [approvedServers, nowMs]
  );

  const activeFullServersCount = useMemo(
    () => approvedServers.filter((s) => s.population === 'dolu' || s.population === 'aktif').length,
    [approvedServers]
  );

  const activeGiveawaysCount = useMemo(
    () => giveaways.filter((g) => g.status === 'active').length,
    [giveaways]
  );

  const approvedGuilds = useMemo(
    () => guilds.filter((g) => (g.status ?? 'approved') === 'approved'),
    [guilds]
  );

  const myPendingServers = useMemo(
    () =>
      user
        ? servers.filter((s) => s.status === 'pending' && s.submittedBy === user.id)
        : [],
    [servers, user]
  );

  const handleToggleThisWeek = () => {
    handleSelectTab(onlyThisWeek ? 'tum' : 'bu-hafta');
  };

  const handleReset = () => {
    setSearch('');
    setSelectedLevel('ALL');
    setSelectedType('ALL');
    setOnlyMobile(false);
    setSortBy('opening');
    setCurrentPage(1);
    if (activeTab === 'bu-hafta' || activeTab === 'aktif-dolu') {
      router.replace('/', { scroll: false });
    }
  };

  const filteredServers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return approvedServers.filter((server) => {
      if (selectedLevel !== 'ALL' && server.levelRange !== selectedLevel) return false;
      if (selectedType !== 'ALL' && server.type !== selectedType) return false;
      if (onlyMobile && !server.mobileSupport) return false;
      if (activeTab === 'bu-hafta' && !isWithinNextSevenDays(server.openingDate, nowMs)) return false;
      if (activeTab === 'aktif-dolu' && server.population !== 'dolu' && server.population !== 'aktif') {
        return false;
      }

      if (q) {
        const haystack = [
          server.name,
          server.tagline,
          server.levelRange,
          server.type,
          ...server.features,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [approvedServers, search, selectedLevel, selectedType, onlyMobile, activeTab, nowMs]);

  const vipServers = useMemo(() => {
    return filteredServers
      .filter((s) => s.isVip)
      .sort((a, b) => Date.parse(a.openingDate) - Date.parse(b.openingDate));
  }, [filteredServers]);

  const standardServers = useMemo(() => {
    const list = filteredServers.filter((s) => !s.isVip);
    return [...list].sort((a, b) => {
      if (sortBy === 'likes') {
        return getEffectiveServerStats(b).likes - getEffectiveServerStats(a).likes;
      }
      if (sortBy === 'rating') {
        return getEffectiveServerStats(b).ratingAvg - getEffectiveServerStats(a).ratingAvg;
      }
      return Date.parse(a.openingDate) - Date.parse(b.openingDate);
    });
  }, [filteredServers, sortBy, getEffectiveServerStats]);

  const totalPages = Math.max(1, Math.ceil(standardServers.length / STANDARD_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedStandardServers = useMemo(() => {
    const start = (safePage - 1) * STANDARD_PAGE_SIZE;
    return standardServers.slice(start, start + STANDARD_PAGE_SIZE);
  }, [standardServers, safePage]);

  const featuredGuilds = useMemo(() => {
    return approvedGuilds.slice(0, 3);
  }, [approvedGuilds]);

  return (
    <div>
      {/* Main 3-Column Content Container with Left & Right Fixed Side Ads (230x950) */}
      <div className="mx-auto flex max-w-[1780px] items-start justify-center gap-4 px-4 pt-5 pb-10 sm:px-6 xl:px-4">
        <SideAdBanner side="left" />

        <div className="min-w-0 w-full max-w-7xl flex-1">
          <SiteAnnouncementBar />
          {/* Compact Top Heading & Live Stats Bar */}
          <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-[#dfd9cc] bg-white px-4 py-3.5 shadow-sm sm:px-5 lg:flex-row lg:items-center lg:justify-between dark:border-[#2f323b] dark:bg-[#1a1c22]">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-[#9a6712] uppercase dark:text-[#f4c861]">
                <Flame className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
                <span>ServerArşiv Canlı Takvim • 2026 Sezonu</span>
              </div>
              <h1 className="mt-0.5 font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[#16181d] sm:text-3xl dark:text-white">
                En Yeni <span className="sa-heading-gradient">Metin2 PvP</span> Sunucuları
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg border border-[#dfd9cc] bg-[#f6f4ef] px-3 py-1.5 font-mono text-xs font-bold text-[#9a6712] dark:border-[#2f323b] dark:bg-[#121318] dark:text-[#f4c861]">
                {approvedServers.length} Sunucu
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#dfd9cc] bg-[#f6f4ef] px-2.5 py-1.5 font-mono text-xs font-bold text-emerald-700 dark:border-[#2f323b] dark:bg-[#121318] dark:text-emerald-400">
                <ThumbsUp className="h-3.5 w-3.5" />
                <span>{totalLikesCount.toLocaleString('tr-TR')}</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#dfd9cc] bg-[#f6f4ef] px-2.5 py-1.5 font-mono text-xs font-bold text-[#5c5e68] dark:border-[#2f323b] dark:bg-[#121318] dark:text-zinc-300">
                <MessageSquare className="h-3.5 w-3.5" />
                <span>{totalReviewsCount} Yorum</span>
              </span>
              <Link
                href="/loncalar"
                className="rounded-lg border border-[#dfd9cc] bg-[#f6f4ef] px-3 py-1.5 font-mono text-xs font-bold text-[#c23117] transition-colors hover:border-[#e5481d]/50 dark:border-[#2f323b] dark:bg-[#121318] dark:text-[#ff8a5c]"
              >
                {approvedGuilds.length} Ekip
              </Link>
              <Link
                href="/rehberler"
                className="rounded-lg border border-[#dfd9cc] bg-[#f6f4ef] px-3 py-1.5 font-mono text-xs font-bold text-[#16181d] transition-colors hover:border-[#d4a13a]/60 dark:border-[#2f323b] dark:bg-[#121318] dark:text-zinc-200"
              >
                {GUIDES_DATA.length} Rehber
              </Link>
              <a
                href={COMMUNITY_LINKS.discord}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#5865F2]/12 px-3 py-1.5 text-xs font-bold text-[#4752c4] transition-colors hover:bg-[#5865F2]/22 dark:bg-[#5865F2]/20 dark:text-[#9eaef5]"
              >
                <DiscordIcon className="h-3.5 w-3.5" />
                <span>Discord</span>
              </a>
            </div>
          </div>

          {/* Mobil / dar ekran için istatistikler (geniş ekranda sağ kolonda) */}
          <StatsWidget className="mb-4 xl:hidden" />

          {/* 1280 x 420 Üst Manşet Kaydırmalı Reklam Alanı */}
          <HeroAdSlider />

          {/* Üst Seçimli Alan (Sekme Çubuğu) */}
          <HomeTabBar
            activeTab={activeTab}
            onSelect={handleSelectTab}
            counts={{
              all: approvedServers.length,
              thisWeek: thisWeekServersCount,
              activeFull: activeFullServersCount,
              streamers: streamers.length,
              giveaways: activeGiveawaysCount,
              teamPosts: teamPosts.length,
            }}
          />

          {activeTab === 'yayincilar' ? (
            <StreamersTabPanel />
          ) : activeTab === 'cekilisler' ? (
            <GiveawaysTabPanel />
          ) : activeTab === 'ekip-bul' ? (
            <TeamFinderTabPanel />
          ) : (
            <>
          {/* Filter Bar */}
          <FilterBar
            search={search}
            onSearchChange={(val) => {
              setSearch(val);
              setCurrentPage(1);
            }}
            selectedLevel={selectedLevel}
            onLevelChange={(val) => {
              setSelectedLevel(val);
              setCurrentPage(1);
            }}
            selectedType={selectedType}
            onTypeChange={(val) => {
              setSelectedType(val);
              setCurrentPage(1);
            }}
            sortBy={sortBy}
            onSortChange={(val) => {
              setSortBy(val);
              setCurrentPage(1);
            }}
            onlyThisWeek={onlyThisWeek}
            onToggleThisWeek={handleToggleThisWeek}
            onlyMobile={onlyMobile}
            onToggleMobile={() => {
              setOnlyMobile((v) => !v);
              setCurrentPage(1);
            }}
            pauseAnimations={pauseAnimations}
            onTogglePauseAnimations={togglePauseAnimations}
            onReset={handleReset}
            totalMatches={filteredServers.length}
          />

          {/* Compact Category Landing Strip + Pending Submission Notice */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <nav aria-label="Hızlı Sunucu Kategorileri" className="flex flex-wrap items-center gap-1.5">
              {[
                { href: '/kategori/1-99-emek-serverler', label: '1-99 Emek' },
                { href: '/kategori/1-105-emek-serverler', label: '1-105 Emek' },
                { href: '/kategori/1-120-farm-serverler', label: '1-120 Farm' },
                { href: '/kategori/wslik-serverler', label: "WS'lik" },
                { href: '/kategori/bu-hafta-acilacaklar', label: 'Bu Hafta' },
                { href: '/kategori/mobil-metin2-serverler', label: 'Mobil Destekli' },
              ].map((cat) => (
                <Link
                  key={cat.href}
                  href={cat.href}
                  className="rounded-lg border border-[#dfd9cc] bg-white px-2.5 py-1 text-[11px] font-bold text-[#5c5e68] transition-colors hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#2f323b] dark:bg-[#1a1c22] dark:text-zinc-300 dark:hover:border-[#f4c861]/60 dark:hover:text-[#f4c861]"
                >
                  {cat.label}
                </Link>
              ))}
            </nav>

            {myPendingServers.length > 0 && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-500/12 px-3 py-1 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                {myPendingServers.length} sunucu ilanınız yönetici onayında bekliyor
              </div>
            )}
          </div>

          {/* Global Empty State */}
          {filteredServers.length === 0 ? (
            <div className="mt-8 space-y-8">
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#dfd9cc] bg-white px-6 py-16 text-center shadow-[var(--shadow-card)] dark:border-[#2f323b] dark:bg-[#1f2127]">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d4a13a]/35 bg-[#d4a13a]/12 text-[#c88a1e] dark:text-[#f4c861]">
                  <ListFilter className="h-7 w-7" />
                </div>
                <h2 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#16181d] dark:text-white">
                  Seçili Filtrelere Uygun Sunucu Bulunamadı
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-[#5c5e68] dark:text-[#9c9ea8]">
                  Arama terimini değiştirerek veya level / tür filtrelerini sıfırlayarak tüm sunucuları tekrar görüntüleyebilirsiniz.
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-5 cursor-pointer rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-5 py-2.5 text-sm font-extrabold text-[#141518] shadow-[0_6px_18px_rgba(212,161,58,0.3)] hover:brightness-105"
                >
                  Filtreleri Sıfırla
                </button>
              </div>
              <PromoBannerSlider />
            </div>
          ) : (
            <div className="mt-8 space-y-10">
              {/* SPONSORLU / VIP SUNUCULAR */}
              <section
                aria-labelledby="vip-heading"
                className="relative overflow-hidden rounded-2xl border border-[#dec996] bg-gradient-to-b from-[#fbf6ea] via-[#f8f3e6] to-[#f4eee0] p-4 shadow-[0_12px_36px_rgba(180,123,22,0.09)] sm:p-6 dark:border-[#d4a13a]/40 dark:bg-gradient-to-b dark:from-[#d4a13a]/[0.11] dark:via-[#1c1e24] dark:to-[#17191e] dark:shadow-[0_16px_42px_rgba(0,0,0,0.48)]"
              >
                <div className="sa-forge-gradient pointer-events-none absolute inset-x-0 top-0 h-1 opacity-90" />

                <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#f4c861] via-[#d4a13a] to-[#e5481d] text-[#141518] shadow-[0_4px_14px_rgba(212,161,58,0.35)]">
                      <Crown className="h-5 w-5" />
                    </div>
                    <div>
                      <h2
                        id="vip-heading"
                        className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[#16181d] sm:text-3xl dark:text-white"
                      >
                        {activeTab === 'bu-hafta' ? (
                          <>
                            Bu Hafta Açılacak <span className="sa-heading-gradient">VIP Sunucular</span>
                          </>
                        ) : activeTab === 'aktif-dolu' ? (
                          <>
                            Aktif Dolu <span className="sa-heading-gradient">VIP Sunucular</span>
                          </>
                        ) : (
                          <>
                            Sponsorlu / <span className="sa-heading-gradient">VIP Sunucular</span>
                          </>
                        )}
                      </h2>
                      <p className="text-xs font-medium text-[#5c5e68] dark:text-[#9c9ea8]">
                        Yüksek oyuncu kapasiteli, ödül havuzlu ve onaylı sezon sunucuları
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#d4a13a]/40 bg-white/85 px-3 py-1 text-xs font-bold text-[#9a6712] dark:border-[#f4c861]/35 dark:bg-[#17191e] dark:text-[#f4c861]">
                    <Sparkles className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
                    <span>{vipServers.length} Öne Çıkan Sunucu</span>
                  </span>
                </div>

                {vipServers.length > 0 ? (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {vipServers.map((server) => (
                      <VipServerCard key={server.id} server={server} />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-[#dfd9cc] bg-white px-5 py-6 text-center sm:flex-row sm:text-left dark:border-[#2f323b] dark:bg-[#1f2127]">
                    <p className="text-sm text-[#5c5e68] dark:text-[#9c9ea8]">
                      Mevcut filtrelerle eşleşen <strong className="text-[#9a6712] dark:text-[#f4c861]">VIP Sunucu</strong> bulunamadı.
                    </p>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="cursor-pointer rounded-lg border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-3.5 py-1.5 text-xs font-bold text-[#9a6712] hover:bg-[#d4a13a]/20 dark:text-[#f4c861]"
                    >
                      Tüm VIP Sunucuları Göster
                    </button>
                  </div>
                )}
              </section>

              {/* KAYDIRMALI BANNER REKLAM ALANI (VIP Altı) */}
              <PromoBannerSlider />

              {/* STANDART SUNUCULAR */}
            <section
              aria-labelledby="standard-heading"
              className="rounded-2xl border border-[#dfd9cc] bg-[#ece8df]/75 p-4 sm:p-6 dark:border-[#2b2e37] dark:bg-[#181a1f]"
            >
              <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                  <CalendarDays className="h-5 w-5 text-[#c88a1e] dark:text-[#f4c861]" />
                  <h2
                    id="standard-heading"
                    className="sa-heading-gradient font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight"
                  >
                    {activeTab === 'bu-hafta'
                      ? 'Bu Hafta Açılacak Standart Sunucular'
                      : activeTab === 'aktif-dolu'
                        ? 'Aktif Dolu Standart Sunucular'
                        : 'Açılış Tarihine Göre Sunucular'}
                  </h2>
                </div>

                <span className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-[#d8d1c2] bg-white px-3 py-1 text-xs font-semibold text-[#5c5e68] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-[#9c9ea8]">
                  <span>Yaklaşanlar Üstte •</span>
                  <strong className="font-mono text-[#16181d] dark:text-white">
                    {standardServers.length}
                  </strong>
                  <span>standart sunucu</span>
                </span>
              </div>

              {standardServers.length > 0 ? (
                <>
                  <div className="flex flex-col gap-3">
                    {paginatedStandardServers.map((server, idx) => (
                      <StandardServerCard
                        key={server.id}
                        server={server}
                        rank={(safePage - 1) * STANDARD_PAGE_SIZE + idx + 1}
                      />
                    ))}
                  </div>

                  {totalPages > 1 && (
                    <nav
                      aria-label="Sunucu listesi sayfalama"
                      className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#dfd9cc] pt-4 dark:border-[#2f323b]"
                    >
                      <span className="text-xs font-semibold text-[#5c5e68] dark:text-[#9c9ea8]">
                        Sayfa <strong className="font-mono text-[#16181d] dark:text-white">{safePage}</strong> / {totalPages} ({standardServers.length} standart sunucu)
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                          disabled={safePage === 1}
                          className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-[#d8d1c2] bg-white px-3 text-xs font-bold text-[#23252b] transition-colors hover:border-[#d4a13a] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#343742] dark:bg-[#1f2127] dark:text-zinc-200"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                          <span>Önceki</span>
                        </button>

                        {Array.from({ length: totalPages }).map((_, idx) => {
                          const pageNum = idx + 1;
                          const active = pageNum === safePage;
                          return (
                            <button
                              key={pageNum}
                              type="button"
                              onClick={() => setCurrentPage(pageNum)}
                              aria-current={active ? 'page' : undefined}
                              className={`inline-flex h-9 min-w-[36px] cursor-pointer items-center justify-center rounded-lg border px-2.5 font-mono text-xs font-extrabold transition-colors ${
                                active
                                  ? 'border-[#c48e24] bg-gradient-to-r from-[#f4c861] to-[#d4a13a] text-[#141518] shadow'
                                  : 'border-[#d8d1c2] bg-white text-[#23252b] hover:border-[#d4a13a] dark:border-[#343742] dark:bg-[#1f2127] dark:text-zinc-200'
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                          disabled={safePage === totalPages}
                          className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-[#d8d1c2] bg-white px-3 text-xs font-bold text-[#23252b] transition-colors hover:border-[#d4a13a] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#343742] dark:bg-[#1f2127] dark:text-zinc-200"
                        >
                          <span>Sonraki</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </nav>
                  )}
                </>
              ) : (
                <div className="rounded-xl border border-[#dfd9cc] bg-white px-5 py-8 text-center text-sm text-[#5c5e68] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-[#9c9ea8]">
                  Bu filtrelere uyan standart sunucu bulunmuyor.
                </div>
              )}
            </section>

            {/* LONCA TANITIM ALANI ÖNİZLEMESİ */}
            <section
              aria-labelledby="guilds-preview-heading"
              className="rounded-2xl border border-[#dfd9cc] bg-white p-5 shadow-[var(--shadow-card)] sm:p-6 dark:border-[#2f323b] dark:bg-[#1f2127]"
            >
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e5481d]/12 text-[#e5481d] dark:bg-[#ff6b2b]/18 dark:text-[#ff8a5c]">
                    <Swords className="h-5 w-5" />
                  </div>
                  <div>
                    <h2
                      id="guilds-preview-heading"
                      className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[#16181d] dark:text-white"
                    >
                      Lonca Tanıtımları ve Alımlar
                    </h2>
                    <p className="text-xs font-medium text-[#5c5e68] dark:text-[#9c9ea8]">
                      Yeni sezon açılışlarına kadro kuran aktif loncalara katılın veya ekibinizi tanıtın
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={openAddGuildModal}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-3.5 py-2 text-xs font-bold text-[#9a6712] transition-colors hover:bg-[#d4a13a]/20 dark:border-[#f4c861]/35 dark:bg-[#d4a13a]/15 dark:text-[#f4c861]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Lonca Ekle</span>
                  </button>

                  <Link
                    href="/loncalar"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-4 py-2 text-xs font-extrabold text-[#141518] shadow-[0_4px_14px_rgba(212,161,58,0.28)] transition-all hover:brightness-105"
                  >
                    <span>Tüm Loncaları Gör ({approvedGuilds.length})</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {featuredGuilds.map((guild) => (
                  <GuildCard key={guild.id} guild={guild} />
                ))}
              </div>
            </section>

            {/* ÖNE ÇIKAN REHBERLER */}
            <section
              aria-labelledby="guides-preview-heading"
              className="rounded-2xl border border-[#dfd9cc] bg-white p-5 shadow-[var(--shadow-card)] sm:p-6 dark:border-[#2f323b] dark:bg-[#1f2127]"
            >
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d4a13a]/15 text-[#b47b16] dark:bg-[#d4a13a]/20 dark:text-[#f4c861]">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div>
                    <h2
                      id="guides-preview-heading"
                      className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[#16181d] dark:text-white"
                    >
                      Öne Çıkan Metin2 Rehberleri
                    </h2>
                    <p className="text-xs font-medium text-[#5c5e68] dark:text-[#9c9ea8]">
                      Efsun tabloları, boss stratejileri, sistem kılavuzları ve teknik çözümler
                    </p>
                  </div>
                </div>

                <Link
                  href="/rehberler"
                  className="inline-flex w-fit items-center gap-2 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-4 py-2 text-xs font-extrabold text-[#141518] shadow-[0_4px_14px_rgba(212,161,58,0.28)] transition-all hover:brightness-105 sm:text-sm"
                >
                  <span>Tüm Rehberleri Keşfet ({GUIDES_DATA.length} Rehber)</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {SPOTLIGHT_GUIDES.map((guide) => (
                  <Link
                    key={guide.id}
                    href={`/rehberler/${guide.slug}`}
                    className="group flex flex-col justify-between rounded-xl border border-[#dfd9cc] bg-[#f7f4ed] p-4 transition-all hover:-translate-y-0.5 hover:border-[#d4a13a]/70 hover:bg-white hover:shadow-md dark:border-[#2f323b] dark:bg-[#17191e] dark:hover:border-[#f4c861]/55 dark:hover:bg-[#1b1d24]"
                  >
                    <div>
                      <span className="inline-block rounded-md bg-[#d4a13a]/15 px-2 py-0.5 text-[11px] font-bold text-[#9a6712] dark:bg-[#d4a13a]/20 dark:text-[#f4c861]">
                        {guide.category}
                      </span>
                      <h3 className="mt-2.5 line-clamp-2 font-[family-name:var(--font-display)] text-base font-extrabold text-[#16181d] transition-colors group-hover:text-[#b47b16] dark:text-white dark:group-hover:text-[#f4c861]">
                        {guide.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#5c5e68] dark:text-[#9c9ea8]">
                        {guide.summary}
                      </p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#9a6712] group-hover:text-[#b47b16] dark:text-[#f4c861]">
                      <span>Rehberi Oku</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        )}
            </>
          )}

        {/* OFFICIAL COMMUNITY SECTION (DISCORD & LONCA LOGO ARACI) */}
        <section
          aria-labelledby="community-join-heading"
          className="mt-10 overflow-hidden rounded-2xl border border-[#dfd9cc] bg-white p-5 shadow-[var(--shadow-card)] sm:p-7 dark:border-[#2f323b] dark:bg-[#1f2127]"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-3 py-1 text-[11px] font-bold tracking-wider text-[#9a6712] uppercase dark:border-[#f4c861]/35 dark:bg-[#d4a13a]/15 dark:text-[#f4c861]">
                <Flame className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
                <span>Resmi Topluluk Kanalları</span>
              </div>
              <h2
                id="community-join-heading"
                className="mt-3 font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[#16181d] sm:text-3xl dark:text-white"
              >
                ServerArşiv Topluluğuna Katıl
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5c5e68] dark:text-[#9c9ea8]">
                Yeni açılacak PvP sunucularını anlık bildirimlerle takip et, lonca alımlarına katıl, çekilişlerden ve VIP iş birliklerinden ilk sen haberdar ol.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:w-[540px] lg:shrink-0">
              <a
                href={COMMUNITY_LINKS.discord}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-3 rounded-xl border border-[#5865F2]/35 bg-[#5865F2]/[0.08] p-4 transition-all hover:-translate-y-0.5 hover:border-[#5865F2]/75 hover:bg-[#5865F2]/[0.14] dark:border-[#5865F2]/40 dark:bg-[#5865F2]/12 dark:hover:bg-[#5865F2]/20"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#5865F2] text-white shadow-[0_4px_14px_rgba(88,101,242,0.35)]">
                    <DiscordIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-[family-name:var(--font-display)] text-base font-extrabold text-[#16181d] dark:text-white">
                      Discord Sunucumuz
                    </div>
                    <div className="text-xs font-medium text-[#5c5e68] dark:text-zinc-300">
                      Sohbet, lonca ve reklam iletişimi
                    </div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#5865F2] transition-transform group-hover:translate-x-0.5 dark:text-[#9eaef5]" />
              </a>

              <Link
                href="/lonca-logo"
                className="group flex items-center justify-between gap-3 rounded-xl border border-[#d4a13a]/40 bg-[#d4a13a]/[0.09] p-4 transition-all hover:-translate-y-0.5 hover:border-[#d4a13a]/80 hover:bg-[#d4a13a]/[0.16] dark:border-[#f4c861]/35 dark:bg-[#d4a13a]/12 dark:hover:bg-[#d4a13a]/20"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#f4c861] via-[#d4a13a] to-[#e5481d] text-[#141518] shadow-[0_4px_14px_rgba(212,161,58,0.35)]">
                    <Palette className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-[family-name:var(--font-display)] text-base font-extrabold text-[#16181d] dark:text-white">
                      Lonca Logosu Aracı
                    </div>
                    <div className="text-xs font-medium text-[#5c5e68] dark:text-zinc-300">
                      16×12 piksel, TGA / BMP / PNG çıktı
                    </div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#9a6712] transition-transform group-hover:translate-x-0.5 dark:text-[#f4c861]" />
              </Link>
            </div>
          </div>
        </section>
        </div>

        {/* Sağ kolon: İstatistikler + 230x950 sabit reklam */}
        <div className="hidden w-[148px] shrink-0 flex-col gap-4 xl:flex 2xl:w-[190px] min-[1840px]:w-[230px]">
          <StatsWidget />
          <SideAdBanner side="right" />
        </div>
      </div>
    </div>
  );
}
