'use client';

import Link from 'next/link';
import {
  ArrowUpRight,
  Bookmark,
  Calendar,
  MousePointerClick,
  Pencil,
  Play,
  Star,
  ThumbsUp,
  Trophy,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useServers } from '@/context/ServerContext';
import { formatOpeningDateTr, isServerOpened } from '@/data/servers';
import { useNowMs } from '@/lib/useIsHydrated';
import { ServerItem } from '@/types/server';
import { CountdownTimer } from './CountdownTimer';
import { EntityLogo } from './EntityLogo';
import { LevelBadge, MobileBadge, OpenedBadge, PopulationBadge, TypeBadge, VipBadge } from './ServerBadges';
import { SmartMediaBanner } from './SmartMediaBanner';

export function VipServerCard({ server }: { server: ServerItem }) {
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
    <article className="sa-perf-card group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#dfd2b0] bg-white p-5 shadow-[0_10px_28px_rgba(20,18,14,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-[#d4a13a] hover:shadow-[0_16px_36px_rgba(212,161,58,0.18)] dark:border-[#3e3729] dark:bg-[#1f2127] dark:shadow-[0_14px_36px_rgba(0,0,0,0.52)] dark:hover:border-[#f4c861]/70 dark:hover:shadow-[0_18px_40px_rgba(212,161,58,0.18)]">
      {/* Top forged gold -> ember accent strip */}
      <div className="sa-forge-gradient pointer-events-none absolute inset-x-0 top-0 h-1" />
      <div className="pointer-events-none absolute -top-16 -right-16 h-36 w-36 rounded-full bg-[#d4a13a]/12 blur-2xl transition-opacity group-hover:bg-[#d4a13a]/22" />

      <div>
        {/* Card Header: Badges, Prize Pool & Bookmark */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <VipBadge tier={server.vipTier} />
          <div className="flex items-center gap-1.5">
            {server.prizePool && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#9a6712] dark:border-[#f4c861]/35 dark:bg-[#d4a13a]/15 dark:text-[#f4c861]">
                <Trophy className="h-3 w-3 text-[#c88a1e] dark:text-[#f4c861]" />
                <span>{server.prizePool}</span>
              </span>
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
              className={`cursor-pointer rounded-lg border p-1.5 transition-colors ${
                isSaved
                  ? 'border-[#d4a13a] bg-[#d4a13a]/15 text-[#9a6712] dark:text-[#f4c861]'
                  : 'border-[#dfd9cc] bg-[#f6f4ef] text-[#5c5e68] hover:text-[#9a6712] dark:border-[#2f323b] dark:bg-[#15161b] dark:text-zinc-400 dark:hover:text-[#f4c861]'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Identity Row */}
        <div className="mt-4 flex items-start gap-3.5">
          <EntityLogo logoUrl={server.logoUrl} name={server.name} kind="server" size="md" />
          <div className="min-w-0">
            <h3 className="truncate font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[#16181d] transition-colors group-hover:text-[#b47b16] dark:text-white dark:group-hover:text-[#f4c861]">
              {server.name}
            </h3>
            <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#5c5e68] dark:text-[#9c9ea8]">
              {server.tagline}
            </p>
          </div>
        </div>

        {/* 468x190 Smart Performance Banner */}
        <div className="mt-3.5">
          <SmartMediaBanner
            src={server.bannerUrl}
            alt={`${server.name} tanıtım bannerı`}
            isVideo={server.bannerIsVideo}
          />
        </div>

        {/* Level, Type & Community Stats */}
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
          <LevelBadge levelRange={server.levelRange} />
          <TypeBadge type={server.type} />
          {server.mobileSupport && <MobileBadge compact />}
          {server.population && <PopulationBadge population={server.population} compact />}
          {opened && <OpenedBadge compact />}
          {server.expectedOnline && (
            <span className="inline-flex items-center gap-1 rounded-md border border-[#dfd9cc] bg-[#f6f4ef] px-2 py-1 text-[11px] font-semibold text-[#5c5e68] dark:border-[#2f323b] dark:bg-[#15161b] dark:text-zinc-300">
              <Users className="h-3 w-3 text-[#c88a1e] dark:text-[#f4c861]" />
              <span>{server.expectedOnline}</span>
            </span>
          )}
        </div>

        {/* Interactive Vote + Rating + Clicks Strip */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ece8df] bg-[#f8f6f0] px-3 py-2 dark:border-[#2f323b] dark:bg-[#15161b]">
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
            aria-label={`${server.name} sunucusunu beğen (${stats.likes})`}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-extrabold transition-colors ${
              stats.isLiked
                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'border-[#d8d1c2] bg-white text-[#23252b] hover:border-emerald-500/50 hover:text-emerald-700 dark:border-[#343742] dark:bg-[#1f2127] dark:text-zinc-200 dark:hover:text-emerald-300'
            }`}
          >
            <ThumbsUp className={`h-3.5 w-3.5 ${stats.isLiked ? 'fill-current' : ''}`} />
            <span>{stats.likes.toLocaleString('tr-TR')}</span>
          </button>

          <div className="flex items-center gap-2.5 text-xs font-bold">
            <span className="inline-flex items-center gap-1 text-[#9a6712] dark:text-[#f4c861]">
              <Star className="h-3.5 w-3.5 fill-current" />
              <span className="font-mono">{stats.ratingAvg > 0 ? stats.ratingAvg.toFixed(1) : '—'}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[#5c5e68] dark:text-zinc-400">
              <MousePointerClick className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
              <span className="font-mono">{stats.clicks.toLocaleString('tr-TR')}</span>
            </span>
          </div>
        </div>

        {/* Feature Tags */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {server.features.slice(0, 3).map((feat) => (
            <span
              key={feat}
              className="rounded-md border border-[#e7e2d7] bg-[#f8f6f0] px-2 py-0.5 text-[11px] font-medium text-[#4a4c54] dark:border-[#2f323b] dark:bg-[#17191e] dark:text-zinc-300"
            >
              {feat}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom: Opening Date, Live Countdown & CTA */}
      <div className="mt-5 space-y-3.5 border-t border-[#ece8df] pt-4 dark:border-[#2f323b]">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#23252b] dark:text-zinc-300">
          <Calendar className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
          <span>Açılış: {formatOpeningDateTr(server.openingDate)}</span>
        </div>

        <CountdownTimer targetIso={server.openingDate} variant="vip" />

        <div className="flex items-center gap-2">
          <Link
            href={`/sunucu/${server.slug}`}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-4 py-2.5 text-sm font-extrabold text-[#141518] shadow-[0_6px_18px_rgba(212,161,58,0.28)] transition-all hover:brightness-105 active:scale-[0.99]"
          >
            <span>Detayları Gör</span>
            <ArrowUpRight className="h-4 w-4 stroke-[2.5]" />
          </Link>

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
              aria-label={`${server.name} tanıtım videosunu izle`}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#d4a13a]/45 bg-[#d4a13a]/12 px-3 text-xs font-extrabold text-[#9a6712] transition-colors hover:bg-[#d4a13a]/22 dark:border-[#f4c861]/35 dark:bg-[#d4a13a]/15 dark:text-[#f4c861]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Video</span>
            </button>
          )}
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
