'use client';

import Link from 'next/link';
import {
  ArrowUpRight,
  Bookmark,
  Calendar,
  Pencil,
  Play,
  Smartphone,
  Trophy,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useServers } from '@/context/ServerContext';
import { formatOpeningDateTr } from '@/data/servers';
import { ServerItem } from '@/types/server';
import { CountdownTimer } from './CountdownTimer';
import { EntityLogo } from './EntityLogo';
import { LevelBadge, TypeBadge, VipBadge } from './ServerBadges';
import { SmartMediaBanner } from './SmartMediaBanner';

export function VipServerCard({ server }: { server: ServerItem }) {
  const { user, isAdmin, toggleSaveServer } = useAuth();
  const { showToast, openVideoModal } = useServers();

  const isSaved = Boolean(user?.savedServerSlugs.includes(server.slug));

  return (
    <article className="sa-perf-card group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#dfd2b0] bg-white p-4 shadow-[0_8px_24px_rgba(20,18,14,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d4a13a] hover:shadow-[0_14px_32px_rgba(212,161,58,0.18)] dark:border-[#3e3729] dark:bg-[#1f2127] dark:shadow-[0_12px_30px_rgba(0,0,0,0.48)] dark:hover:border-[#f4c861]/70">
      {/* Top forged gold -> ember accent strip */}
      <div className="sa-forge-gradient pointer-events-none absolute inset-x-0 top-0 h-1" />

      <div>
        {/* Card Header: VIP Badge, Optional Prize Pool & Bookmark */}
        <div className="flex items-center justify-between gap-2">
          <VipBadge tier={server.vipTier} />
          <div className="flex items-center gap-1.5">
            {server.prizePool && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-2 py-0.5 text-[11px] font-bold text-[#9a6712] dark:border-[#f4c861]/35 dark:bg-[#d4a13a]/15 dark:text-[#f4c861]">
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

        {/* 468x190 Smart Performance Banner */}
        <Link href={`/sunucu/${server.slug}`} className="mt-3 block">
          <SmartMediaBanner
            src={server.bannerUrl}
            alt={`${server.name} tanıtım bannerı`}
            isVideo={server.bannerIsVideo}
          />
        </Link>

        {/* Identity Row: Logo + Name + 2 Core Badges */}
        <div className="mt-3 flex items-center gap-3">
          <EntityLogo logoUrl={server.logoUrl} name={server.name} kind="server" size="sm" />
          <div className="min-w-0 flex-1">
            <Link href={`/sunucu/${server.slug}`} className="block">
              <h3 className="truncate font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-[#16181d] transition-colors group-hover:text-[#b47b16] dark:text-white dark:group-hover:text-[#f4c861]">
                {server.name}
              </h3>
            </Link>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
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
          </div>
        </div>
      </div>

      {/* Bottom: Opening Date, Live Countdown & CTA */}
      <div className="mt-4 space-y-3 border-t border-[#ece8df] pt-3.5 dark:border-[#2f323b]">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5c5e68] dark:text-zinc-300">
          <Calendar className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
          <span>{formatOpeningDateTr(server.openingDate)}</span>
        </div>

        <CountdownTimer targetIso={server.openingDate} variant="vip" />

        <div className="flex items-center gap-2">
          <Link
            href={`/sunucu/${server.slug}`}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-4 py-2 text-sm font-extrabold text-[#141518] shadow-[0_6px_16px_rgba(212,161,58,0.26)] transition-all hover:brightness-105 active:scale-[0.99]"
          >
            <span>İncele</span>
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
              title="Tanıtım Videosu"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#d4a13a]/45 bg-[#d4a13a]/12 text-[#9a6712] transition-colors hover:bg-[#d4a13a]/22 dark:border-[#f4c861]/35 dark:bg-[#d4a13a]/15 dark:text-[#f4c861]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
            </button>
          )}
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
