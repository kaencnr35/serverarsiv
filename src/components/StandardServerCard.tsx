'use client';

import Link from 'next/link';
import {
  ArrowUpRight,
  Bookmark,
  Calendar,
  Pencil,
  Play,
  Smartphone,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useServers } from '@/context/ServerContext';
import { formatOpeningDateTr } from '@/data/servers';
import { ServerItem } from '@/types/server';
import { CountdownTimer } from './CountdownTimer';
import { EntityLogo } from './EntityLogo';
import { LevelBadge, TypeBadge } from './ServerBadges';
import { SmartMediaBanner } from './SmartMediaBanner';

export function StandardServerCard({
  server,
}: {
  server: ServerItem;
  rank?: number;
}) {
  const { user, isAdmin, toggleSaveServer } = useAuth();
  const { showToast, openVideoModal } = useServers();

  const isSaved = Boolean(user?.savedServerSlugs.includes(server.slug));

  return (
    <article className="sa-perf-card group flex flex-col justify-between gap-3.5 rounded-xl border border-[#dfd9cc] bg-white p-3.5 shadow-[0_4px_14px_rgba(20,18,14,0.05)] transition-all duration-200 hover:border-[#d4a13a]/70 hover:shadow-[0_8px_22px_rgba(212,161,58,0.12)] sm:p-4 lg:flex-row lg:items-center lg:gap-4 dark:border-[#2f323b] dark:bg-[#1f2127] dark:shadow-[0_6px_16px_rgba(0,0,0,0.32)] dark:hover:border-[#f4c861]/55 dark:hover:bg-[#24272f]">
      {/* Left: Banner Preview + Logo + Name + 2 Core Tags + Date */}
      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
        <Link href={`/sunucu/${server.slug}`} className="w-full shrink-0 sm:w-[196px]">
          <SmartMediaBanner
            src={server.bannerUrl}
            alt={`${server.name} tanıtım bannerı`}
            isVideo={server.bannerIsVideo}
          />
        </Link>

        <div className="flex min-w-0 flex-1 items-center gap-3">
          <EntityLogo logoUrl={server.logoUrl} name={server.name} kind="server" size="sm" />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/sunucu/${server.slug}`} className="min-w-0">
                <h3 className="truncate font-[family-name:var(--font-display)] text-lg font-extrabold tracking-tight text-[#16181d] transition-colors group-hover:text-[#b47b16] sm:text-xl dark:text-white dark:group-hover:text-[#f4c861]">
                  {server.name}
                </h3>
              </Link>
              <LevelBadge levelRange={server.levelRange} />
              <TypeBadge type={server.type} />
              {server.mobileSupport && (
                <span
                  title="Mobil Uyumlu"
                  aria-label="Mobil Uyumlu"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-sky-500/35 bg-sky-500/10 text-sky-600 dark:text-sky-300"
                >
                  <Smartphone className="h-3.5 w-3.5" />
                </span>
              )}
            </div>

            <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c5e68] dark:text-zinc-400">
              <Calendar className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
              <span>{formatOpeningDateTr(server.openingDate)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Live Countdown + Clean Actions */}
      <div className="flex flex-col gap-2.5 border-t border-[#ece8df] pt-3 sm:flex-row sm:items-center sm:justify-between lg:shrink-0 lg:border-t-0 lg:pt-0 dark:border-[#2f323b]">
        <CountdownTimer targetIso={server.openingDate} variant="standard" />

        <div className="flex items-center gap-1.5">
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
              title="Tanıtım Videosu"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] text-[#9a6712] transition-colors hover:border-[#d4a13a] hover:bg-[#d4a13a]/12 dark:border-[#343742] dark:bg-[#15161b] dark:text-[#f4c861]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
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
            className={`inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-colors ${
              isSaved
                ? 'border-[#d4a13a] bg-[#d4a13a]/15 text-[#9a6712] dark:text-[#f4c861]'
                : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#5c5e68] hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-400 dark:hover:text-[#f4c861]'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
          </button>

          <Link
            href={`/sunucu/${server.slug}`}
            className="inline-flex h-9 flex-1 shrink-0 items-center justify-center gap-1 rounded-xl border border-[#d4a13a]/45 bg-[#d4a13a]/12 px-3.5 text-xs font-extrabold text-[#9a6712] transition-all hover:border-[#c48e24] hover:bg-gradient-to-r hover:from-[#f4c861] hover:to-[#d4a13a] hover:text-[#141518] sm:flex-initial dark:border-[#f4c861]/35 dark:bg-[#d4a13a]/15 dark:text-[#f4c861] dark:hover:text-[#141518]"
          >
            <span>İncele</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          {isAdmin && (
            <Link
              href={`/admin?tab=servers&edit=${server.slug}`}
              aria-label={`${server.name} yönetici düzenle`}
              title="Düzenle"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#e5481d]/40 bg-[#e5481d]/10 text-[#c23117] transition-colors hover:bg-[#e5481d]/20 dark:text-[#ff8a5c]"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
