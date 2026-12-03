'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Crown, Flame, Layers, Plus, Sparkles } from 'lucide-react';
import { useServers } from '@/context/ServerContext';
import { CATEGORIES, CategoryDefinition, filterServersByCategory } from '@/data/categories';
import { useNowMs } from '@/lib/useIsHydrated';
import { PromoBannerSlider, SideAdBanner } from './AdSpaces';
import { StandardServerCard } from './StandardServerCard';
import { StatsWidget } from './StatsWidget';
import { VipServerCard } from './VipServerCard';

export function CategoryServersClient({ category }: { category: CategoryDefinition }) {
  const { servers, openAddModal } = useServers();
  const nowMs = useNowMs();

  const matchingServers = useMemo(
    () => filterServersByCategory(servers, category, nowMs),
    [servers, category, nowMs]
  );

  const vipServers = useMemo(
    () =>
      matchingServers
        .filter((s) => s.isVip)
        .sort((a, b) => Date.parse(a.openingDate) - Date.parse(b.openingDate)),
    [matchingServers]
  );

  const standardServers = useMemo(
    () =>
      matchingServers
        .filter((s) => !s.isVip)
        .sort((a, b) => Date.parse(a.openingDate) - Date.parse(b.openingDate)),
    [matchingServers]
  );

  return (
    <div className="mx-auto flex max-w-[1780px] items-start justify-center gap-4 px-4 py-8 sm:px-6 xl:px-4">
      <SideAdBanner side="left" />

      <div className="min-w-0 w-full max-w-7xl flex-1 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[#dfd9cc] bg-white px-3.5 py-2 text-xs font-bold text-[#23252b] shadow-sm transition-colors hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200 dark:hover:text-[#f4c861]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Tüm Sunuculara Dön</span>
          </Link>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-4 py-2 text-xs font-extrabold text-[#141518] shadow"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Ücretsiz Sunucu Ekle</span>
          </button>
        </div>

        {/* Header */}
        <header className="relative overflow-hidden rounded-2xl border border-[#dfd9cc] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-[#2f323b] dark:bg-[#1f2127]">
          <div className="sa-forge-gradient pointer-events-none absolute inset-x-0 top-0 h-1" />
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-3 py-1 text-[11px] font-bold tracking-wider text-[#9a6712] uppercase dark:border-[#f4c861]/35 dark:bg-[#d4a13a]/15 dark:text-[#f4c861]">
            <Flame className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
            <span>ServerArşiv Kategori Arşivi • {matchingServers.length} Sunucu</span>
          </div>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[#16181d] sm:text-4xl dark:text-white">
            {category.h1}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#5c5e68] dark:text-[#9c9ea8]">
            {category.description}
          </p>

          {/* Cross-links to other categories */}
          <nav aria-label="Diğer kategoriler" className="mt-5 flex flex-wrap gap-1.5 border-t border-[#ece8df] pt-4 dark:border-[#2f323b]">
            {CATEGORIES.map((item) => {
              const active = item.slug === category.slug;
              return (
                <Link
                  key={item.slug}
                  href={`/kategori/${item.slug}`}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    active
                      ? 'border-[#d4a13a] bg-[#d4a13a] text-[#141518]'
                      : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] hover:border-[#d4a13a]/60 dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300 dark:hover:text-[#f4c861]'
                  }`}
                >
                  {item.h1.replace(' Metin2 PvP Sunucuları', '')}
                </Link>
              );
            })}
          </nav>
        </header>

        {/* VIP Section */}
        {vipServers.length > 0 && (
          <section
            aria-labelledby="cat-vip-heading"
            className="relative overflow-hidden rounded-2xl border border-[#dec996] bg-gradient-to-b from-[#fbf6ea] via-[#f8f3e6] to-[#f4eee0] p-4 sm:p-6 dark:border-[#d4a13a]/40 dark:from-[#d4a13a]/[0.11] dark:via-[#1c1e24] dark:to-[#17191e]"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="cat-vip-heading"
                className="flex items-center gap-2 font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#16181d] dark:text-white"
              >
                <Crown className="h-5 w-5 text-[#c88a1e] dark:text-[#f4c861]" />
                <span>Sponsorlu / VIP Sunucular</span>
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#d4a13a]/40 bg-white/85 px-2.5 py-0.5 text-xs font-bold text-[#9a6712] dark:bg-[#15161b] dark:text-[#f4c861]">
                <Sparkles className="h-3 w-3" />
                <span>{vipServers.length} Sunucu</span>
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {vipServers.map((s) => (
                <VipServerCard key={s.id} server={s} />
              ))}
            </div>
          </section>
        )}

        <PromoBannerSlider />

        {/* Standard Section */}
        <section className="rounded-2xl border border-[#dfd9cc] bg-[#ece8df]/75 p-4 sm:p-6 dark:border-[#2b2e37] dark:bg-[#181a1f]">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-xl font-extrabold text-[#16181d] sm:text-2xl dark:text-white">
              <Layers className="h-5 w-5 text-[#c88a1e] dark:text-[#f4c861]" />
              <span>Açılış Takvimi Listesi</span>
            </h2>
            <span className="font-mono text-xs font-bold text-[#5c5e68] dark:text-[#9c9ea8]">
              {standardServers.length} standart
            </span>
          </div>

          {standardServers.length > 0 ? (
            <div className="flex flex-col gap-3">
              {standardServers.map((s, idx) => (
                <StandardServerCard key={s.id} server={s} rank={idx + 1} />
              ))}
            </div>
          ) : matchingServers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#d8d1c2] bg-white px-5 py-10 text-center dark:border-[#343742] dark:bg-[#1f2127]">
              <p className="text-sm font-semibold text-[#5c5e68] dark:text-[#9c9ea8]">
                Bu kategoride henüz onaylı sunucu ilanı bulunmuyor. İlk sunucuyu siz ekleyebilirsiniz.
              </p>
              <Link
                href="/sunucu-ekle"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] to-[#d4a13a] px-4 py-2 text-xs font-extrabold text-[#141518]"
              >
                <Plus className="h-4 w-4" />
                <span>Ücretsiz Sunucu Ekle</span>
              </Link>
            </div>
          ) : (
            <div className="rounded-xl border border-[#dfd9cc] bg-white px-5 py-6 text-center text-xs text-[#5c5e68] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-[#9c9ea8]">
              Bu kategorideki tüm mevcut sunucular yukarıdaki VIP vitrininde yer almaktadır.
            </div>
          )}
        </section>

        {/* Bottom SEO Context */}
        <article className="rounded-2xl border border-[#dfd9cc] bg-white p-5 sm:p-6 dark:border-[#2f323b] dark:bg-[#1f2127]">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
            {category.h1} Hakkında
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#5c5e68] sm:text-sm dark:text-zinc-300">
            {category.seoParagraph}
          </p>
        </article>
      </div>

      <div className="hidden w-[148px] shrink-0 flex-col gap-4 xl:flex 2xl:w-[190px] min-[1840px]:w-[230px]">
        <StatsWidget />
        <SideAdBanner side="right" />
      </div>
    </div>
  );
}
