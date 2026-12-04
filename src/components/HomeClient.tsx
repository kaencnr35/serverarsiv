'use client';

import { useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Crown,
  ListFilter,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useServers } from '@/context/ServerContext';
import { isWithinNextSevenDays } from '@/data/servers';
import { useNowMs } from '@/lib/useIsHydrated';
import { LevelRange, ServerType } from '@/types/server';
import { HeroAdSlider, PromoBannerSlider, SideAdBanner, SiteAnnouncementBar } from './AdSpaces';
import { FilterBar, ServerSortOption } from './FilterBar';
import {
  GiveawaysTabPanel,
  HomeTabBar,
  HomeTabId,
  StreamersTabPanel,
  TeamFinderTabPanel,
} from './HomeCommunityTabs';
import { StandardServerCard } from './StandardServerCard';
import { StatsWidget } from './StatsWidget';
import { VipServerCard } from './VipServerCard';

const STANDARD_PAGE_SIZE = 10;

export function HomeClient() {
  const {
    servers,
    streamers,
    giveaways,
    teamPosts,
    pauseAnimations,
    togglePauseAnimations,
    getEffectiveServerStats,
  } = useServers();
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

  const myPendingServers = useMemo(
    () =>
      user
        ? servers.filter((s) => s.status === 'pending' && s.submittedBy === user.id)
        : [],
    [servers, user]
  );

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

  return (
    <div>
      {/* Main 3-Column Content Container with Left & Right Fixed Side Ads (230x950) */}
      <div className="mx-auto flex max-w-[1780px] items-start justify-center gap-4 px-4 pt-5 pb-10 sm:px-6 xl:px-4">
        <SideAdBanner side="left" />

        <div className="min-w-0 w-full max-w-7xl flex-1">
          <h1 className="sr-only">En Yeni Metin2 PvP Sunucuları — ServerArşiv</h1>
          <SiteAnnouncementBar />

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
              {/* Kompakt Tek Satır Filtre Çubuğu */}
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
                onlyMobile={onlyMobile}
                onToggleMobile={() => {
                  setOnlyMobile((v) => !v);
                  setCurrentPage(1);
                }}
                pauseAnimations={pauseAnimations}
                onTogglePauseAnimations={togglePauseAnimations}
                onReset={handleReset}
              />

              {myPendingServers.length > 0 && (
                <div className="mt-3 w-fit rounded-lg border border-amber-500/40 bg-amber-500/12 px-3 py-1 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                  {myPendingServers.length} sunucu ilanınız yönetici onayında bekliyor
                </div>
              )}

              {/* Global Empty State */}
              {filteredServers.length === 0 ? (
                <div className="mt-5 space-y-6">
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-[#dfd9cc] bg-white px-6 py-12 text-center shadow-[var(--shadow-card)] dark:border-[#2f323b] dark:bg-[#1f2127]">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#d4a13a]/35 bg-[#d4a13a]/12 text-[#c88a1e] dark:text-[#f4c861]">
                      <ListFilter className="h-6 w-6" />
                    </div>
                    <h2 className="mt-3 font-[family-name:var(--font-display)] text-xl font-extrabold text-[#16181d] dark:text-white">
                      Seçili Filtrelere Uygun Sunucu Bulunamadı
                    </h2>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="mt-4 cursor-pointer rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-5 py-2 text-xs font-extrabold text-[#141518] shadow-[0_6px_18px_rgba(212,161,58,0.3)] hover:brightness-105"
                    >
                      Filtreleri Sıfırla
                    </button>
                  </div>
                  <PromoBannerSlider />
                </div>
              ) : (
                <div className="mt-5 space-y-6">
                  {/* SPONSORLU / VIP SUNUCULAR */}
                  <section
                    aria-labelledby="vip-heading"
                    className="relative overflow-hidden rounded-2xl border border-[#dec996] bg-gradient-to-b from-[#fbf6ea] via-[#f8f3e6] to-[#f4eee0] p-4 shadow-[0_12px_36px_rgba(180,123,22,0.09)] sm:p-5 dark:border-[#d4a13a]/40 dark:bg-gradient-to-b dark:from-[#d4a13a]/[0.11] dark:via-[#1c1e24] dark:to-[#17191e] dark:shadow-[0_16px_42px_rgba(0,0,0,0.48)]"
                  >
                    <div className="sa-forge-gradient pointer-events-none absolute inset-x-0 top-0 h-1 opacity-90" />

                    <div className="mb-4 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#f4c861] via-[#d4a13a] to-[#e5481d] text-[#141518] shadow-[0_4px_12px_rgba(212,161,58,0.3)]">
                          <Crown className="h-4 w-4" />
                        </div>
                        <h2
                          id="vip-heading"
                          className="font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-[#16181d] sm:text-2xl dark:text-white"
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
                      </div>

                      <span className="rounded-lg border border-[#d4a13a]/40 bg-white/85 px-2.5 py-1 font-mono text-xs font-extrabold text-[#9a6712] dark:border-[#f4c861]/35 dark:bg-[#17191e] dark:text-[#f4c861]">
                        {vipServers.length}
                      </span>
                    </div>

                    {vipServers.length > 0 ? (
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {vipServers.map((server) => (
                          <VipServerCard key={server.id} server={server} />
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-[#dfd9cc] bg-white px-5 py-5 text-center sm:flex-row sm:text-left dark:border-[#2f323b] dark:bg-[#1f2127]">
                        <p className="text-xs font-medium text-[#5c5e68] dark:text-[#9c9ea8]">
                          Bu filtrede <strong className="text-[#9a6712] dark:text-[#f4c861]">VIP Sunucu</strong> bulunamadı.
                        </p>
                        <button
                          type="button"
                          onClick={handleReset}
                          className="cursor-pointer rounded-lg border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-3 py-1.5 text-xs font-bold text-[#9a6712] hover:bg-[#d4a13a]/20 dark:text-[#f4c861]"
                        >
                          Tümünü Göster
                        </button>
                      </div>
                    )}
                  </section>

                  {/* KAYDIRMALI BANNER REKLAM ALANI (VIP Altı) */}
                  <PromoBannerSlider />

                  {/* STANDART SUNUCULAR */}
                  <section
                    aria-labelledby="standard-heading"
                    className="rounded-2xl border border-[#dfd9cc] bg-[#ece8df]/75 p-4 sm:p-5 dark:border-[#2b2e37] dark:bg-[#181a1f]"
                  >
                    <div className="mb-3.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="h-5 w-5 text-[#c88a1e] dark:text-[#f4c861]" />
                        <h2
                          id="standard-heading"
                          className="sa-heading-gradient font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight sm:text-2xl"
                        >
                          {activeTab === 'bu-hafta'
                            ? 'Bu Hafta Açılacak Sunucular'
                            : activeTab === 'aktif-dolu'
                              ? 'Aktif Dolu Sunucular'
                              : 'Sunucular'}
                        </h2>
                      </div>

                      <span className="rounded-lg border border-[#d8d1c2] bg-white px-2.5 py-1 font-mono text-xs font-extrabold text-[#16181d] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-white">
                        {standardServers.length}
                      </span>
                    </div>

                    {standardServers.length > 0 ? (
                      <>
                        <div className="flex flex-col gap-2.5">
                          {paginatedStandardServers.map((server) => (
                            <StandardServerCard key={server.id} server={server} />
                          ))}
                        </div>

                        {totalPages > 1 && (
                          <nav
                            aria-label="Sunucu listesi sayfalama"
                            className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#dfd9cc] pt-3.5 dark:border-[#2f323b]"
                          >
                            <span className="text-xs font-semibold text-[#5c5e68] dark:text-[#9c9ea8]">
                              Sayfa <strong className="font-mono text-[#16181d] dark:text-white">{safePage}</strong> / {totalPages}
                            </span>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                disabled={safePage === 1}
                                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#d8d1c2] bg-white px-2.5 text-xs font-bold text-[#23252b] transition-colors hover:border-[#d4a13a] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#343742] dark:bg-[#1f2127] dark:text-zinc-200"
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
                                    className={`inline-flex h-8 min-w-[32px] cursor-pointer items-center justify-center rounded-lg border px-2 font-mono text-xs font-extrabold transition-colors ${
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
                                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#d8d1c2] bg-white px-2.5 text-xs font-bold text-[#23252b] transition-colors hover:border-[#d4a13a] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#343742] dark:bg-[#1f2127] dark:text-zinc-200"
                              >
                                <span>Sonraki</span>
                                <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </nav>
                        )}
                      </>
                    ) : (
                      <div className="rounded-xl border border-[#dfd9cc] bg-white px-5 py-6 text-center text-xs font-medium text-[#5c5e68] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-[#9c9ea8]">
                        Bu filtrelere uyan standart sunucu bulunmuyor.
                      </div>
                    )}
                  </section>
                </div>
              )}
            </>
          )}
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
