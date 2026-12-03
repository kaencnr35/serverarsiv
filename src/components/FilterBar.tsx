'use client';

import {
  ArrowDownWideNarrow,
  CalendarClock,
  PauseCircle,
  PlayCircle,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Smartphone,
  X,
} from 'lucide-react';
import { LEVEL_RANGES, SERVER_TYPES } from '@/data/servers';
import { LevelRange, ServerType } from '@/types/server';

export type ServerSortOption = 'opening' | 'likes' | 'rating';

const SORT_OPTIONS: { id: ServerSortOption; label: string }[] = [
  { id: 'opening', label: 'Yaklaşan Açılışlar' },
  { id: 'likes', label: 'En Çok Beğenilenler' },
  { id: 'rating', label: 'En Yüksek Puan' },
];

interface FilterBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  selectedLevel: LevelRange | 'ALL';
  onLevelChange: (val: LevelRange | 'ALL') => void;
  selectedType: ServerType | 'ALL';
  onTypeChange: (val: ServerType | 'ALL') => void;
  sortBy: ServerSortOption;
  onSortChange: (val: ServerSortOption) => void;
  onlyThisWeek: boolean;
  onToggleThisWeek: () => void;
  onlyMobile: boolean;
  onToggleMobile: () => void;
  pauseAnimations: boolean;
  onTogglePauseAnimations: () => void;
  onReset: () => void;
  totalMatches: number;
}

export function FilterBar({
  search,
  onSearchChange,
  selectedLevel,
  onLevelChange,
  selectedType,
  onTypeChange,
  sortBy,
  onSortChange,
  onlyThisWeek,
  onToggleThisWeek,
  onlyMobile,
  onToggleMobile,
  pauseAnimations,
  onTogglePauseAnimations,
  onReset,
  totalMatches,
}: FilterBarProps) {
  const hasActiveFilter =
    search.trim().length > 0 ||
    selectedLevel !== 'ALL' ||
    selectedType !== 'ALL' ||
    sortBy !== 'opening' ||
    onlyThisWeek ||
    onlyMobile;

  return (
    <section
      aria-label="Sunucu filtreleme ve performans ayarları"
      className="relative rounded-2xl border border-[#dfd9cc] bg-white p-4 shadow-[0_8px_28px_rgba(20,18,14,0.06)] transition-colors sm:p-5 dark:border-[#2f323b] dark:bg-[#1f2127] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
    >
      <div className="flex flex-col gap-4">
        {/* Top Row: Search Input + This Week Toggle + Animation Pause + Match Count */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6b6d78] dark:text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Sunucu adı veya özellik ara (ör. AresMT2, oto av, dolunay)..."
              aria-label="Sunucu ara"
              className="h-11 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] pr-10 pl-10 text-sm font-medium text-[#16181d] placeholder:text-[#787a84] transition-colors focus:border-[#d4a13a] focus:bg-white focus:ring-2 focus:ring-[#d4a13a]/20 focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-[#f4c861] dark:focus:bg-[#121316]"
            />
            {search.length > 0 && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Aramayı temizle"
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[#5c5e68] transition-colors hover:bg-[#e5dfd2] hover:text-[#16181d] dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleThisWeek}
              aria-pressed={onlyThisWeek}
              className={`inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-xs font-bold transition-all sm:text-sm ${
                onlyThisWeek
                  ? 'border-[#d4a13a] bg-[#d4a13a]/15 text-[#9a6712] shadow-[0_2px_14px_rgba(212,161,58,0.2)] dark:border-[#f4c861]/70 dark:bg-[#d4a13a]/20 dark:text-[#f4c861]'
                  : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] hover:border-[#d4a13a]/60 hover:text-[#9a6712] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200 dark:hover:border-[#f4c861]/50 dark:hover:text-[#f4c861]'
              }`}
            >
              <CalendarClock className="h-4 w-4 text-[#e5481d] dark:text-[#ff6b2b]" />
              <span>Bu Hafta Açılacaklar</span>
            </button>

            <button
              type="button"
              onClick={onToggleMobile}
              aria-pressed={onlyMobile}
              className={`inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-all sm:text-sm ${
                onlyMobile
                  ? 'border-sky-500/60 bg-sky-500/15 text-sky-700 shadow-[0_2px_12px_rgba(14,165,233,0.18)] dark:border-sky-400/60 dark:bg-sky-500/20 dark:text-sky-300'
                  : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] hover:border-sky-500/50 hover:text-sky-700 dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200 dark:hover:text-sky-300'
              }`}
            >
              <Smartphone className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              <span>Mobil Uyumlu</span>
            </button>

            <button
              type="button"
              onClick={onTogglePauseAnimations}
              aria-pressed={pauseAnimations}
              title="Yoğun GIF ve animasyonları tek tıkla duraklatarak CPU kullanımını düşürün"
              className={`inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-all ${
                pauseAnimations
                  ? 'border-amber-500/60 bg-amber-500/15 text-amber-800 dark:text-amber-300'
                  : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] hover:border-[#d4a13a]/60 dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200'
              }`}
            >
              {pauseAnimations ? (
                <PauseCircle className="h-4 w-4 text-[#e5481d]" />
              ) : (
                <PlayCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              )}
              <span>{pauseAnimations ? 'GIF Duraklatıldı' : 'GIF / Animasyon: Akıcı'}</span>
            </button>

            <div className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#dfd9cc] bg-[#f6f4ef] px-3.5 text-xs font-semibold text-[#5c5e68] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#c88a1e] dark:text-[#f4c861]" />
              <span>
                <strong className="font-mono text-[#16181d] dark:text-white">{totalMatches}</strong> sunucu
              </span>
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-[#d8d1c2] bg-white px-3.5 text-xs font-bold text-[#23252b] transition-colors hover:border-[#e5481d] hover:text-[#e5481d] dark:border-[#343742] dark:bg-[#181a20] dark:text-zinc-200 dark:hover:border-[#ff6b2b]/60 dark:hover:text-[#ff8a5c]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Temizle</span>
              </button>
            )}
          </div>
        </div>

        {/* Middle Row: Level Range Chips & Server Type Chips */}
        <div className="flex flex-col gap-3 border-t border-[#ece8df] pt-3.5 lg:flex-row lg:items-center lg:justify-between dark:border-[#2f323b]">
          {/* Level Aralığı */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[11px] font-bold tracking-wider text-[#5c5e68] uppercase dark:text-[#9c9ea8]">
              Level Aralığı:
            </span>
            <button
              type="button"
              onClick={() => onLevelChange('ALL')}
              aria-pressed={selectedLevel === 'ALL'}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-bold transition-all ${
                selectedLevel === 'ALL'
                  ? 'border-[#c48e24] bg-[#d4a13a] text-[#141518] shadow-[0_2px_12px_rgba(212,161,58,0.32)]'
                  : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] hover:border-[#d4a13a]/60 hover:text-[#9a6712] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300 dark:hover:text-white'
              }`}
            >
              Tümü
            </button>
            {LEVEL_RANGES.map((level) => {
              const active = selectedLevel === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => onLevelChange(active ? 'ALL' : level)}
                  aria-pressed={active}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition-all ${
                    active
                      ? 'border-[#c48e24] bg-[#d4a13a] text-[#141518] shadow-[0_2px_12px_rgba(212,161,58,0.32)]'
                      : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] hover:border-[#d4a13a]/60 hover:text-[#9a6712] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300 dark:hover:border-[#f4c861]/50 dark:hover:text-[#f4c861]'
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>

          {/* Tür */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[11px] font-bold tracking-wider text-[#5c5e68] uppercase dark:text-[#9c9ea8]">
              Sunucu Türü:
            </span>
            <button
              type="button"
              onClick={() => onTypeChange('ALL')}
              aria-pressed={selectedType === 'ALL'}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-bold transition-all ${
                selectedType === 'ALL'
                  ? 'border-[#dc381c] bg-[#e5481d] text-white shadow-[0_2px_12px_rgba(229,72,29,0.35)]'
                  : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] hover:border-[#e5481d]/50 hover:text-[#c23117] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300 dark:hover:text-white'
              }`}
            >
              Tümü
            </button>
            {SERVER_TYPES.map((type) => {
              const active = selectedType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => onTypeChange(active ? 'ALL' : type)}
                  aria-pressed={active}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-bold transition-all ${
                    active
                      ? 'border-[#dc381c] bg-[#e5481d] text-white shadow-[0_2px_12px_rgba(229,72,29,0.35)]'
                      : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] hover:border-[#e5481d]/50 hover:text-[#c23117] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300 dark:hover:border-[#ff6b2b]/60 dark:hover:text-[#ff8a5c]'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Row: Ranking Sort Options */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[#ece8df] pt-3 dark:border-[#2f323b]">
          <span className="mr-1 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#5c5e68] uppercase dark:text-[#9c9ea8]">
            <ArrowDownWideNarrow className="h-3.5 w-3.5 text-[#c88a1e] dark:text-[#f4c861]" />
            <span>Sıralama:</span>
          </span>
          {SORT_OPTIONS.map((opt) => {
            const active = sortBy === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSortChange(opt.id)}
                aria-pressed={active}
                className={`cursor-pointer rounded-lg border px-3 py-1 text-xs font-bold transition-all ${
                  active
                    ? 'border-[#c48e24] bg-[#23252b] text-[#f4c861] dark:bg-[#f4c861] dark:text-[#141518]'
                    : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] hover:border-[#d4a13a]/60 dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
