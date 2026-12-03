'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Swords,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useGuilds } from '@/context/GuildContext';
import { GUILD_STYLES, KINGDOMS, RECRUIT_STATUSES } from '@/data/guilds';
import { Kingdom, LevelRange, RecruitStatus } from '@/types/server';
import { SideAdBanner } from './AdSpaces';
import { GuildCard } from './GuildCard';

export function GuildsClient() {
  const { guilds, openAddGuildModal } = useGuilds();
  const { user } = useAuth();

  const approvedGuilds = useMemo(
    () => guilds.filter((g) => (g.status ?? 'approved') === 'approved'),
    [guilds]
  );

  const myPendingGuilds = useMemo(
    () =>
      user ? guilds.filter((g) => g.status === 'pending' && g.submittedBy === user.id) : [],
    [guilds, user]
  );

  const [search, setSearch] = useState('');
  const [selectedKingdom, setSelectedKingdom] = useState<Kingdom | 'ALL'>('ALL');
  const [selectedStyle, setSelectedStyle] = useState<LevelRange | "WS'lik" | 'ALL'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<RecruitStatus | 'ALL'>('ALL');

  const filteredGuilds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return approvedGuilds.filter((g) => {
      if (selectedKingdom !== 'ALL' && g.kingdom !== selectedKingdom) return false;
      if (selectedStyle !== 'ALL' && g.serverStyle !== selectedStyle) return false;
      if (selectedStatus !== 'ALL' && g.recruitStatus !== selectedStatus) return false;
      if (!q) return true;
      const haystack = [
        g.name,
        g.leader,
        g.targetServer,
        g.kingdom,
        g.description,
        ...g.requirements,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [approvedGuilds, search, selectedKingdom, selectedStyle, selectedStatus]);

  const hasFilters =
    search.trim().length > 0 ||
    selectedKingdom !== 'ALL' ||
    selectedStyle !== 'ALL' ||
    selectedStatus !== 'ALL';

  const handleReset = () => {
    setSearch('');
    setSelectedKingdom('ALL');
    setSelectedStyle('ALL');
    setSelectedStatus('ALL');
  };

  return (
    <div className="mx-auto flex max-w-[1780px] items-start justify-center gap-4 px-4 py-8 sm:px-6 xl:px-4">
      <SideAdBanner side="left" />

      <div className="min-w-0 w-full max-w-7xl flex-1">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 rounded-xl border border-[#dfd9cc] bg-white px-3.5 py-2 text-xs font-bold text-[#23252b] shadow-sm transition-colors hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200 dark:hover:text-[#f4c861]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Ana Sayfaya Dön</span>
        </Link>

      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#dfd9cc] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-[#2f323b] dark:bg-[#1f2127]">
        <div className="sa-forge-gradient pointer-events-none absolute inset-x-0 top-0 h-1" />

        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#e5481d]/35 bg-[#e5481d]/10 px-3 py-1 text-[11px] font-bold tracking-wider text-[#c23117] uppercase dark:text-[#ff8a5c]">
              <Swords className="h-3.5 w-3.5" />
              <span>Lonca Tanıtım & Alım Merkezi</span>
            </div>
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[#16181d] sm:text-4xl dark:text-white">
              Metin2 PvP <span className="sa-heading-gradient">Lonca Tanıtımları</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5c5e68] dark:text-[#9c9ea8]">
              Yeni sezon açılışlarına hazırlanan güçlü loncaları inceleyin, krallık ve sunucu yapısına göre filtreleyin, tek tıkla katılım başvurusu gönderin veya kendi loncanızı tanıtın.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <div className="rounded-xl border border-[#dfd9cc] bg-[#f6f4ef] px-4 py-2.5 dark:border-[#2f323b] dark:bg-[#15161b]">
              <div className="text-[10px] font-bold tracking-wider text-[#5c5e68] uppercase dark:text-[#9c9ea8]">
                Aktif Lonca
              </div>
              <div className="font-mono text-xl font-bold text-[#9a6712] dark:text-[#f4c861]">
                {approvedGuilds.length} Ekip
              </div>
            </div>

            {myPendingGuilds.length > 0 && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/12 px-3 py-2 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                {myPendingGuilds.length} lonca ilanınız onay bekliyor
              </div>
            )}

            <button
              type="button"
              onClick={openAddGuildModal}
              className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-5 text-sm font-extrabold text-[#141518] shadow-[0_6px_18px_rgba(212,161,58,0.3)] transition-all hover:brightness-105"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>Lonca Tanıtımı Ekle</span>
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="mt-6 space-y-4 border-t border-[#ece8df] pt-5 dark:border-[#2f323b]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6b6d78] dark:text-zinc-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Lonca adı, lider, krallık veya hedef sunucu ara..."
                aria-label="Loncalarda ara"
                className="h-11 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] pr-10 pl-10 text-sm font-medium text-[#16181d] placeholder:text-[#787a84] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:bg-[#121316]"
              />
              {search.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Lonca aramasını temizle"
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded p-1 text-[#5c5e68] hover:text-[#16181d] dark:text-zinc-400"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#dfd9cc] bg-[#f6f4ef] px-4 text-xs font-semibold text-[#5c5e68] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300">
              <Users className="h-4 w-4 text-[#c88a1e] dark:text-[#f4c861]" />
              <span>
                <strong className="font-mono text-[#16181d] dark:text-white">
                  {filteredGuilds.length}
                </strong>{' '}
                lonca
              </span>
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-[#d8d1c2] bg-white px-4 text-xs font-bold text-[#23252b] hover:border-[#e5481d] hover:text-[#e5481d] dark:border-[#343742] dark:bg-[#181a20] dark:text-zinc-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Temizle</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Kingdom Filter */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-bold tracking-wider text-[#5c5e68] uppercase dark:text-[#9c9ea8]">
                Krallık:
              </span>
              <button
                type="button"
                onClick={() => setSelectedKingdom('ALL')}
                className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold transition-all ${
                  selectedKingdom === 'ALL'
                    ? 'border-[#c48e24] bg-[#d4a13a] text-[#141518]'
                    : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300'
                }`}
              >
                Tümü
              </button>
              {KINGDOMS.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSelectedKingdom(selectedKingdom === k ? 'ALL' : k)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold transition-all ${
                    selectedKingdom === k
                      ? 'border-[#c48e24] bg-[#d4a13a] text-[#141518]'
                      : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>

            {/* Style Filter */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-bold tracking-wider text-[#5c5e68] uppercase dark:text-[#9c9ea8]">
                Yapı:
              </span>
              <button
                type="button"
                onClick={() => setSelectedStyle('ALL')}
                className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold transition-all ${
                  selectedStyle === 'ALL'
                    ? 'border-[#dc381c] bg-[#e5481d] text-white'
                    : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300'
                }`}
              >
                Tümü
              </button>
              {GUILD_STYLES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSelectedStyle(selectedStyle === st ? 'ALL' : st)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-xs font-bold transition-all ${
                    selectedStyle === st
                      ? 'border-[#dc381c] bg-[#e5481d] text-white'
                      : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Recruit Status Filter */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-bold tracking-wider text-[#5c5e68] uppercase dark:text-[#9c9ea8]">
                Durum:
              </span>
              {RECRUIT_STATUSES.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setSelectedStatus(selectedStatus === status ? 'ALL' : status)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold transition-all ${
                    selectedStatus === status
                      ? 'border-[#c48e24] bg-[#23252b] text-[#f4c861] dark:bg-[#f4c861] dark:text-[#141518]'
                      : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Guild Grid */}
      {filteredGuilds.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-[#dfd9cc] bg-white px-6 py-14 text-center shadow-[var(--shadow-card)] dark:border-[#2f323b] dark:bg-[#1f2127]">
          <Shield className="h-10 w-10 text-[#c88a1e] dark:text-[#f4c861]" />
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#16181d] dark:text-white">
            Filtrelere Uygun Lonca Bulunamadı
          </h2>
          <p className="mt-1.5 text-sm text-[#5c5e68] dark:text-[#9c9ea8]">
            Filtreleri temizleyebilir veya yeni bir lonca tanıtımı oluşturabilirsiniz.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-5 cursor-pointer rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-5 py-2.5 text-sm font-extrabold text-[#141518]"
          >
            Filtreleri Sıfırla
          </button>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredGuilds.map((guild) => (
            <GuildCard key={guild.id} guild={guild} />
          ))}
        </div>
      )}
      </div>

      <SideAdBanner side="right" />
    </div>
  );
}
