'use client';

import Link from 'next/link';
import {
  CheckCircle2,
  Crown,
  Film,
  Flag,
  MessageSquare,
  Pencil,
  Play,
  Shield,
  Trophy,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useGuilds } from '@/context/GuildContext';
import { useServers } from '@/context/ServerContext';
import { GuildItem, Kingdom, RecruitStatus } from '@/types/server';
import { EntityLogo } from './EntityLogo';

const KINGDOM_STYLES: Record<Kingdom, { badge: string; label: string }> = {
  Shinsoo: {
    badge:
      'border-rose-500/35 bg-rose-500/12 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300',
    label: 'Shinsoo (Kırmızı)',
  },
  Chunjo: {
    badge:
      'border-[#d4a13a]/40 bg-[#d4a13a]/15 text-[#9a6712] dark:border-[#f4c861]/35 dark:bg-[#d4a13a]/15 dark:text-[#f4c861]',
    label: 'Chunjo (Sarı)',
  },
  Jinno: {
    badge:
      'border-sky-500/35 bg-sky-500/12 text-sky-700 dark:border-sky-400/40 dark:bg-sky-500/15 dark:text-sky-300',
    label: 'Jinno (Mavi)',
  },
};

const RECRUIT_STYLES: Record<RecruitStatus, string> = {
  'Alımlar Açık':
    'border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  'Seçkin Alım':
    'border-[#d4a13a]/40 bg-[#d4a13a]/12 text-[#9a6712] dark:text-[#f4c861]',
  'Alımlar Kapalı':
    'border-zinc-400/35 bg-zinc-500/12 text-zinc-600 dark:border-zinc-600 dark:text-zinc-400',
};

export function GuildCard({ guild }: { guild: GuildItem }) {
  const { user, isAdmin, openLoginModal } = useAuth();
  const { openApplyModal } = useGuilds();
  const { showToast, openVideoModal } = useServers();

  const kStyle = KINGDOM_STYLES[guild.kingdom];
  const hasApplied = Boolean(user?.appliedGuildIds.includes(guild.id));
  const applicationRecord = user?.guildApplications.find((a) => a.guildId === guild.id);
  const isClosed = guild.recruitStatus === 'Alımlar Kapalı';

  const handleApply = () => {
    if (isClosed) {
      showToast(`"${guild.name}" loncasının alımları şu anda kapalı.`);
      return;
    }
    if (hasApplied) {
      showToast(`"${guild.name}" loncasına zaten başvurdunuz.`);
      return;
    }
    if (!user) {
      openLoginModal();
      showToast('Loncaya başvurmak için önce giriş yapın.');
      return;
    }
    openApplyModal(guild);
  };

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#dfd9cc] bg-white p-5 shadow-[0_8px_24px_rgba(20,18,14,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d4a13a]/70 hover:shadow-[0_14px_32px_rgba(212,161,58,0.14)] dark:border-[#2f323b] dark:bg-[#1f2127] dark:shadow-[0_10px_28px_rgba(0,0,0,0.42)] dark:hover:border-[#f4c861]/55">
      <div>
        {/* Top Row: Kingdom + Recruit Status */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${kStyle.badge}`}
          >
            <Flag className="h-3 w-3" />
            <span>{kStyle.label}</span>
          </span>

          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${RECRUIT_STYLES[guild.recruitStatus]}`}
          >
            {guild.recruitStatus}
          </span>
        </div>

        {/* Identity Row with Graphic Guild Logo (No text/tag badge) */}
        <div className="mt-4 flex items-start gap-3.5">
          <EntityLogo logoUrl={guild.logoUrl} name={guild.name} kind="guild" size="md" />
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-[#16181d] transition-colors group-hover:text-[#b47b16] sm:text-2xl dark:text-white dark:group-hover:text-[#f4c861]">
              {guild.name}
            </h3>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#5c5e68] dark:text-[#9c9ea8]">
              <span className="inline-flex items-center gap-1">
                <Crown className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
                <span>Lider: {guild.leader}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Shield className="h-3.5 w-3.5 text-[#c88a1e] dark:text-[#f4c861]" />
                <span>
                  Hedef: {guild.targetServer} ({guild.serverStyle})
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Description */}
        <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-[#3a3c44] sm:text-sm dark:text-zinc-300">
          {guild.description}
        </p>

        {/* Achievements */}
        {guild.achievements.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {guild.achievements.map((ach) => (
              <span
                key={ach}
                className="inline-flex items-center gap-1 rounded-md border border-[#d4a13a]/35 bg-[#d4a13a]/12 px-2 py-0.5 text-[11px] font-bold text-[#9a6712] dark:text-[#f4c861]"
              >
                <Trophy className="h-3 w-3" />
                <span>{ach}</span>
              </span>
            ))}
          </div>
        )}

        {/* Requirements */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {guild.requirements.slice(0, 3).map((req) => (
            <span
              key={req}
              className="rounded-md border border-[#e7e2d7] bg-[#f8f6f0] px-2 py-0.5 text-[11px] font-medium text-[#4a4c54] dark:border-[#2f323b] dark:bg-[#17191e] dark:text-zinc-300"
            >
              {req}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom: Promo Video Card, Application Contact Badge & CTA Buttons */}
      <div className="mt-5 space-y-3 border-t border-[#ece8df] pt-4 dark:border-[#2f323b]">
        {guild.promoVideoUrl && (
          <button
            type="button"
            onClick={() =>
              openVideoModal({
                title: guild.promoVideoTitle || `${guild.name} Lonca Tanıtım Videosu`,
                subtitle: guild.description,
                videoUrl: guild.promoVideoUrl as string,
                logoUrl: guild.logoUrl,
                kind: 'guild',
                entityName: guild.name,
              })
            }
            className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#d4a13a]/35 bg-[#f7f4ed] px-3.5 py-2.5 text-left transition-colors hover:border-[#d4a13a] hover:bg-[#d4a13a]/12 dark:border-[#2f323b] dark:bg-[#15161b] dark:hover:border-[#f4c861]/55 dark:hover:bg-[#1b1d24]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#f4c861] to-[#e5481d] text-[#141518] shadow-sm">
                <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[10px] font-extrabold tracking-wider text-[#9a6712] uppercase dark:text-[#f4c861]">
                  <Film className="h-3 w-3" />
                  <span>Lonca Tanıtım Videosu</span>
                </div>
                <div className="truncate text-xs font-bold text-[#16181d] dark:text-zinc-200">
                  {guild.promoVideoTitle || `${guild.name} Savaş & Ekip Fragmanı`}
                </div>
              </div>
            </div>
            <span className="shrink-0 rounded-md border border-[#d4a13a]/40 bg-white px-2 py-0.5 text-[11px] font-extrabold text-[#9a6712] dark:border-[#f4c861]/30 dark:bg-[#1f2127] dark:text-[#f4c861]">
              İzle
            </span>
          </button>
        )}

        {hasApplied && applicationRecord && (
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
            İletilen iletişim:{' '}
            {applicationRecord.discordTag && (
              <span className="font-mono font-bold">DC: {applicationRecord.discordTag}</span>
            )}
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleApply}
            disabled={isClosed}
            className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all sm:text-sm ${
              hasApplied
                ? 'border border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                : isClosed
                  ? 'cursor-not-allowed border border-[#dfd9cc] bg-[#f6f4ef] text-[#787a84] dark:border-[#2f323b] dark:bg-[#15161b] dark:text-zinc-500'
                  : 'bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] text-[#141518] shadow-[0_4px_14px_rgba(212,161,58,0.28)] hover:brightness-105'
            }`}
          >
            {hasApplied ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>Başvuru İletildi</span>
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                <span>{isClosed ? 'Alımlar Kapalı' : 'Başvuru Yap'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (guild.discordUrl) {
                window.open(guild.discordUrl, '_blank', 'noopener,noreferrer');
              } else {
                showToast(`${guild.name} için henüz Discord bağlantısı eklenmemiş.`);
              }
            }}
            aria-label={`${guild.name} Discord`}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3.5 py-2.5 text-xs font-bold text-[#23252b] transition-colors hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200 dark:hover:text-[#f4c861]"
          >
            <MessageSquare className="h-4 w-4 text-[#e5481d] dark:text-[#ff6b2b]" />
            <span>Discord</span>
          </button>

          {isAdmin && (
            <Link
              href={`/admin?tab=guilds&edit=${guild.id}`}
              aria-label={`${guild.name} yönetici düzenle`}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#e5481d]/40 bg-[#e5481d]/10 px-3 py-2.5 text-xs font-extrabold text-[#c23117] transition-colors hover:bg-[#e5481d]/20 dark:text-[#ff8a5c]"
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
