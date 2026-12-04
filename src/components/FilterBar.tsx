'use client';

import {
  PauseCircle,
  PlayCircle,
  RotateCcw,
  Search,
  Smartphone,
  X,
} from 'lucide-react';
import { LEVEL_RANGES, SERVER_TYPES } from '@/data/servers';
import { LevelRange, ServerType } from '@/types/server';

export type ServerSortOption = 'opening' | 'likes' | 'rating';

const SORT_OPTIONS: { id: ServerSortOption; label: string }[] = [
  { id: 'opening', label: 'Yaklaşan Açılış' },
  { id: 'likes', label: 'En Çok Beğenilen' },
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
  onlyMobile: boolean;
  onToggleMobile: () => void;
  pauseAnimations: boolean;
  onTogglePauseAnimations: () => void;
  onReset: () => void;
}

const SELECT_CLS =
  'h-9 cursor-pointer rounded-lg border border-[#d8d1c2] bg-[#f6f4ef] px-2.5 text-xs font-bold text-[#23252b] transition-colors focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200 dark:focus:border-[#f4c861]';

export function FilterBar({
  search,
  onSearchChange,
  selectedLevel,
  onLevelChange,
  selectedType,
  onTypeChange,
  sortBy,
  onSortChange,
  onlyMobile,
  onToggleMobile,
  pauseAnimations,
  onTogglePauseAnimations,
  onReset,
}: FilterBarProps) {
  const hasActiveFilter =
    search.trim().length > 0 ||
    selectedLevel !== 'ALL' ||
    selectedType !== 'ALL' ||
    sortBy !== 'opening' ||
    onlyMobile;

  return (
    <section
      aria-label="Sunucu filtreleme"
      className="rounded-xl border border-[#dfd9cc] bg-white p-2.5 shadow-sm transition-colors dark:border-[#2f323b] dark:bg-[#1f2127]"
    >
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        {/* Arama */}
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6b6d78] dark:text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Sunucu ara..."
            aria-label="Sunucu ara"
            className="h-9 w-full rounded-lg border border-[#d8d1c2] bg-[#f6f4ef] pr-8 pl-8 text-xs font-medium text-[#16181d] placeholder:text-[#787a84] transition-colors focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-[#f4c861] dark:focus:bg-[#121316]"
          />
          {search.length > 0 && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Aramayı temizle"
              className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-0.5 text-[#5c5e68] hover:text-[#16181d] dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Kompakt Filtreler */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedLevel}
            onChange={(e) => onLevelChange(e.target.value as LevelRange | 'ALL')}
            aria-label="Level aralığı"
            className={SELECT_CLS}
          >
            <option value="ALL">Level: Tümü</option>
            {LEVEL_RANGES.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>

          <select
            value={selectedType}
            onChange={(e) => onTypeChange(e.target.value as ServerType | 'ALL')}
            aria-label="Sunucu türü"
            className={SELECT_CLS}
          >
            <option value="ALL">Tür: Tümü</option>
            {SERVER_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as ServerSortOption)}
            aria-label="Sıralama"
            className={SELECT_CLS}
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onToggleMobile}
            aria-pressed={onlyMobile}
            className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold transition-colors ${
              onlyMobile
                ? 'border-sky-500/60 bg-sky-500/15 text-sky-700 dark:border-sky-400/60 dark:bg-sky-500/20 dark:text-sky-300'
                : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] hover:border-sky-500/50 hover:text-sky-700 dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200 dark:hover:text-sky-300'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            <span>Mobil</span>
          </button>

          <button
            type="button"
            onClick={onTogglePauseAnimations}
            aria-pressed={pauseAnimations}
            aria-label={pauseAnimations ? 'Animasyonları devam ettir' : 'GIF ve animasyonları duraklat'}
            title={pauseAnimations ? 'Animasyonlar duraklatıldı (Devam ettir)' : 'GIF / animasyonları duraklat'}
            className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
              pauseAnimations
                ? 'border-amber-500/60 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#5c5e68] hover:border-[#d4a13a]/60 hover:text-[#16181d] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300 dark:hover:text-white'
            }`}
          >
            {pauseAnimations ? (
              <PauseCircle className="h-4 w-4 text-[#e5481d]" />
            ) : (
              <PlayCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            )}
          </button>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onReset}
              aria-label="Filtreleri temizle"
              title="Filtreleri temizle"
              className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-[#d8d1c2] bg-white px-2.5 text-xs font-bold text-[#23252b] transition-colors hover:border-[#e5481d] hover:text-[#e5481d] dark:border-[#343742] dark:bg-[#181a20] dark:text-zinc-200 dark:hover:border-[#ff6b2b]/60 dark:hover:text-[#ff8a5c]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Sıfırla</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
