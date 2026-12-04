'use client';

import Link from 'next/link';
import {
  ArrowUpRight,
  Bookmark,
  Calendar,
  MessageSquare,
  MousePointerClick,
  Pencil,
  Play,
  Star,
  ThumbsUp,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useServers } from '@/context/ServerContext';
import { formatOpeningDateTr, isServerOpened } from '@/data/servers';
import { useNowMs } from '@/lib/useIsHydrated';
import { ServerItem } from '@/types/server';
import { CountdownTimer } from './CountdownTimer';
import { EntityLogo } from './EntityLogo';
import { LevelBadge, MobileBadge, OpenedBadge, PopulationBadge, TypeBadge } from './ServerBadges';
import { SmartMediaBanner } from './SmartMediaBanner';

export function StandardServerCard({
  server,
  rank,
}: {
  server: ServerItem;
  rank?: number;
}) {
  const { user, isAdmin, toggleSaveServer } = useAuth();
  const {
    showToast,
    openVideoModal,
    toggleLikeServer,
    getEffectiveServerStats,
  } = useServers();

  const nowMs = useNowMs();

  const isSaved = Boolean(user?.savedServerSlugs.includes(server.slug));
  const stats = getEffectiveServerStats(server);
  const opened = isServerOpened(server.openingDate, nowMs);

  return (
    <article className="sa-perf-card group flex flex-col justify-between gap-4 rounded-xl border border-[#dfd9cc] bg-white p-4 shadow-[0_4px_16px_rgba(20,18,14,0.05)] transition-all duration-200 hover:border-[#d4a13a]/70 hover:shadow-[0_8px_24px_rgba(212,161,58,0.12)] sm:p-5 lg:flex-row lg:items-center lg:gap-5 dark:border-[#2f323b] dark:bg-[#1f2127] dark:shadow-[0_6px_18px_rgba(0,0,0,0.35)] dark:hover:border-[#f4c861]/55 dark:hover:bg-[#24272f]">
      {/* Left: 468x190 Banner Preview + Logo + Server Metadata */}
      <div className="flex min-w-0 flex-1 flex-col gap-3.5 sm:flex-row sm:items-center">
        <div className="w-full shrink-0 sm:w-[204px] 2xl:w-[230px]">
          <SmartMediaBanner
            src={server.bannerUrl}
            alt={`${server.name} tanıtım bannerı`}
            isVideo={server.bannerIsVideo}
          />
        </div>

        <div className="flex min-w-0 flex-1 items-start gap-3">
          <EntityLogo logoUrl={server.logoUrl} name={server.name} kind="server" size="md" />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {typeof rank === 'number' && (
                <span className="rounded-md border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-2 py-0.5 font-mono text-xs font-extrabold text-[#9a6712] dark:border-[#f4c861]/35 dark:text-[#f4c861]">
                  #{rank}
                </span>
              )}
              <h3 className="truncate font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-[#16181d] transition-colors group-hover:text-[#b47b16] sm:text-2xl dark:text-white dark:group-hover:text-[#f4c861]">
                {server.name}
              </h3>
              <LevelBadge levelRange={server.levelRange} />
              <TypeBadge type={server.type} />
              {server.mobileSupport && <MobileBadge compact />}
              {server.population && <PopulationBadge population={server.population} compact />}
              {opened && <OpenedBadge compact />}
            </div>

            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#5c5e68] sm:text-sm dark:text-[#9c9ea8]">
              {server.tagline}
            </p>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs text-[#5c5e68] dark:text-[#9c9ea8]">
              <button
                type="button"
                onClick={() => {
                  const liked = toggleLikeServer(server.slug);
                  showToast(
                    liked
                      ? `"${server.name}" için beğeni oyunu verdiniz!`
                      : `"${server.name}" beğeni oyunuz geri alındı.`
                  );
                }}
                aria-pressed={stats.isLiked}
                aria-label={`${server.name} beğen (${stats.likes})`}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-xs font-bold transition-colors ${
                  stats.isLiked
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] hover:border-emerald-500/50 hover:text-emerald-700 dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200 dark:hover:text-emerald-300'
                }`}
              >
                <ThumbsUp className={`h-3 w-3 ${stats.isLiked ? 'fill-current' : ''}`} />
                <span>{stats.likes.toLocaleString('tr-TR')}</span>
              </button>

              <span className="inline-flex items-center gap-1 font-mono font-bold text-[#9a6712] dark:text-[#f4c861]">
                <Star className="h-3.5 w-3.5 fill-current" />
                <span>{stats.ratingAvg > 0 ? stats.ratingAvg.toFixed(1) : '—'}</span>
              </span>

              <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold">
                <MousePointerClick className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
                <span>{stats.clicks.toLocaleString('tr-TR')}</span>
              </span>

              <span className="inline-flex items-center gap-1 text-xs">
                <MessageSquare className="h-3.5 w-3.5 text-[#5c5e68] dark:text-zinc-400" />
                <span>{stats.reviewCount} yorum</span>
              </span>

              <span className="inline-flex items-center gap-1.5 font-semibold text-[#23252b] dark:text-zinc-200">
                <Calendar className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
                <span>{formatOpeningDateTr(server.openingDate)}</span>
              </span>

              {server.expectedOnline && (
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-[#c88a1e] dark:text-[#f4c861]" />
                  <span>{server.expectedOnline}</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right: Live Countdown + Actions */}
      <div className="flex flex-col gap-3 border-t border-[#ece8df] pt-3.5 sm:flex-row sm:items-center sm:justify-between lg:shrink-0 lg:flex-col lg:items-end lg:gap-2.5 lg:border-t-0 lg:pt-0 xl:flex-row xl:items-center dark:border-[#2f323b]">
        <CountdownTimer targetIso={server.openingDate} variant="standard" />

        <div className="flex items-center gap-2">
          {server.promoVideoUrl && (
            <button
              type="button"
              onClick={() =>
                openVideoModal({
                  title: server.promoVideoTitle || `${server.name} Tanıtım Videosu`,
                  subtitle: server.tagline,
                  videoUrl: server.promoVideoUrl as string,
                  logoUrl: server.logoUrl,
                  kind: 'server',
                  entityName: server.name,
                })
              }
              aria-label={`${server.name} tanıtım videosu`}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3 text-xs font-bold text-[#9a6712] transition-colors hover:border-[#d4a13a] hover:bg-[#d4a13a]/12 dark:border-[#343742] dark:bg-[#15161b] dark:text-[#f4c861]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Video</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              const added = toggleSaveServer(server.slug);
              if (user) {
                showToast(
                  added
                    ? `"${server.name}" kayıtlı sunuculara eklendi.`
                    : `"${server.name}" kayıtlılardan çıkarıldı.`
                );
              }
            }}
            aria-label={isSaved ? `${server.name} kaydını kaldır` : `${server.name} kaydet`}
            className={`inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-colors ${
              isSaved
                ? 'border-[#d4a13a] bg-[#d4a13a]/15 text-[#9a6712] dark:text-[#f4c861]'
                : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#5c5e68] hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-400 dark:hover:text-[#f4c861]'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>

          <Link
            href={`/sunucu/${server.slug}`}
            className="inline-flex h-10 flex-1 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#d4a13a]/45 bg-[#d4a13a]/12 px-3.5 text-xs font-extrabold text-[#9a6712] transition-all hover:border-[#c48e24] hover:bg-gradient-to-r hover:from-[#f4c861] hover:to-[#d4a13a] hover:text-[#141518] hover:shadow-[0_4px_16px_rgba(212,161,58,0.3)] sm:flex-initial sm:text-sm dark:border-[#f4c861]/35 dark:bg-[#d4a13a]/15 dark:text-[#f4c861] dark:hover:text-[#141518]"
          >
            <span>Detayları Gör</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          {isAdmin && (
            <Link
              href={`/admin?tab=servers&edit=${server.slug}`}
              aria-label={`${server.name} yönetici düzenle`}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1 rounded-xl border border-[#e5481d]/40 bg-[#e5481d]/10 px-3 text-xs font-extrabold text-[#c23117] transition-colors hover:bg-[#e5481d]/20 dark:text-[#ff8a5c]"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Düzenle</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
