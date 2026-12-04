import { CheckCircle2, Crown, Flame, Pickaxe, Shield, Smartphone, Swords, Users } from 'lucide-react';
import { LevelRange, ServerPopulation, ServerType } from '@/types/server';

export function LevelBadge({ levelRange }: { levelRange: LevelRange }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#d8d1c2] bg-[#f4f1ea] px-2.5 py-1 text-xs font-bold tracking-wide text-[#23252b] dark:border-[#343742] dark:bg-[#17191e] dark:text-zinc-200">
      <Shield className="h-3.5 w-3.5 text-[#c88a1e] dark:text-[#f4c861]" />
      <span>Lv. {levelRange}</span>
    </span>
  );
}

export function TypeBadge({ type }: { type: ServerType }) {
  if (type === 'Emek') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-2.5 py-1 text-xs font-bold text-[#9a6712] dark:border-[#f4c861]/35 dark:bg-[#d4a13a]/15 dark:text-[#f4c861]">
        <Flame className="h-3.5 w-3.5 text-[#c88a1e] dark:text-[#f4c861]" />
        <span>{type}</span>
      </span>
    );
  }

  if (type === 'Farm') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-600/30 bg-emerald-500/12 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300">
        <Pickaxe className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
        <span>{type}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#e5481d]/35 bg-[#e5481d]/12 px-2.5 py-1 text-xs font-bold text-[#c23117] dark:border-[#ff6b2b]/40 dark:bg-[#e5481d]/15 dark:text-[#ff8a5c]">
      <Swords className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
      <span>{type}</span>
    </span>
  );
}

export function VipBadge({ tier = 'EFSANE' }: { tier?: 'EFSANE' | 'ALTIN' }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#b87d14] via-[#d4a13a] to-[#e5481d] px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider text-white uppercase shadow-[0_3px_12px_rgba(212,161,58,0.32)]">
      <Crown className="h-3 w-3 text-[#fff3cc]" />
      <span>{tier === 'EFSANE' ? 'VIP • SPONSORLU' : 'SPONSORLU'}</span>
    </span>
  );
}

export function MobileBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      title="Mobil (Android / iOS) istemci uyumlu"
      className={`inline-flex items-center gap-1 rounded-md border border-sky-500/35 bg-sky-500/12 font-bold text-sky-700 dark:border-sky-400/35 dark:bg-sky-400/15 dark:text-sky-300 ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Smartphone className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      <span>Mobil</span>
    </span>
  );
}

export function OpenedBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 font-extrabold text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-500/18 dark:text-emerald-300 ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <CheckCircle2 className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      <span>Açıldı</span>
    </span>
  );
}

const POP_META: Record<
  ServerPopulation,
  { label: string; cls: string }
> = {
  dolu: {
    label: 'Aktif • Dolu',
    cls: 'border-emerald-500/45 bg-emerald-500/15 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-500/18 dark:text-emerald-300',
  },
  aktif: {
    label: 'Aktif Pazar',
    cls: 'border-[#d4a13a]/45 bg-[#d4a13a]/15 text-[#9a6712] dark:border-[#f4c861]/35 dark:text-[#f4c861]',
  },
  sakin: {
    label: 'Sakin',
    cls: 'border-zinc-400/40 bg-zinc-500/12 text-zinc-700 dark:border-zinc-500/40 dark:text-zinc-300',
  },
  kapandi: {
    label: 'Kapandı',
    cls: 'border-rose-500/40 bg-rose-500/12 text-rose-700 dark:border-rose-400/40 dark:text-rose-300',
  },
};

export function PopulationBadge({
  population,
  compact = false,
}: {
  population: ServerPopulation;
  compact?: boolean;
}) {
  const meta = POP_META[population];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border font-extrabold ${meta.cls} ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Users className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      <span>{meta.label}</span>
    </span>
  );
}
