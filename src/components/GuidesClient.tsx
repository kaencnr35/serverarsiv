'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Clock,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useServers } from '@/context/ServerContext';
import { GUIDE_CATEGORIES, GUIDES_DATA } from '@/data/guides';
import { GuideCategory, GuideDifficulty } from '@/types/server';

const CATEGORY_BADGE_STYLES: Record<GuideCategory, string> = {
  'Başlangıç & Kasılma':
    'border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  'Farm, Balıkçılık & Ekonomi':
    'border-[#d4a13a]/40 bg-[#d4a13a]/12 text-[#9a6712] dark:text-[#f4c861]',
  'Sınıf & Efsun Rehberleri':
    'border-sky-500/30 bg-sky-500/12 text-sky-700 dark:text-sky-300',
  'Sistemler & Geliştirme':
    'border-amber-600/35 bg-amber-500/12 text-amber-800 dark:text-amber-300',
  'Zindan & Boss Rehberleri':
    'border-[#e5481d]/35 bg-[#e5481d]/12 text-[#c23117] dark:text-[#ff8a5c]',
  'Ekipman & İtem Rehberi':
    'border-teal-600/30 bg-teal-500/12 text-teal-700 dark:text-teal-300',
  'Meslek & Yan Beceriler':
    'border-lime-600/30 bg-lime-500/12 text-lime-700 dark:text-lime-300',
  'Teknik Yardım & Hata Çözümleri':
    'border-orange-500/35 bg-orange-500/12 text-orange-700 dark:text-orange-300',
  'Sunucu Kurulum & Geliştirme':
    'border-rose-500/35 bg-rose-500/12 text-rose-700 dark:text-rose-300',
};

const DIFFICULTY_STYLES: Record<GuideDifficulty, string> = {
  Başlangıç: 'text-emerald-700 bg-emerald-500/10 dark:text-emerald-300',
  Orta: 'text-[#9a6712] bg-[#d4a13a]/15 dark:text-[#f4c861]',
  İleri: 'text-rose-700 bg-rose-500/10 dark:text-rose-300',
  Geliştirici: 'text-orange-700 bg-orange-500/15 dark:text-orange-300',
};

export function GuidesClient() {
  const [selectedCategory, setSelectedCategory] = useState<GuideCategory | 'Tümü'>('Tümü');
  const [search, setSearch] = useState('');
  const { user, toggleSaveGuide } = useAuth();
  const { showToast } = useServers();

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Tümü: GUIDES_DATA.length };
    for (const cat of GUIDE_CATEGORIES) {
      counts[cat] = GUIDES_DATA.filter((g) => g.category === cat).length;
    }
    return counts;
  }, []);

  const visibleGuides = useMemo(() => {
    const q = search.trim().toLowerCase();
    return GUIDES_DATA.filter((g) => {
      if (selectedCategory !== 'Tümü' && g.category !== selectedCategory) return false;
      if (!q) return true;
      const haystack = [
        g.title,
        g.summary,
        g.category,
        ...g.tags,
        ...g.highlights,
        ...g.sections.map((s) => `${s.heading} ${s.paragraphs.join(' ')}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [selectedCategory, search]);

  const handleReset = () => {
    setSelectedCategory('Tümü');
    setSearch('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 rounded-xl border border-[#dfd9cc] bg-white px-3.5 py-2 text-xs font-bold text-[#23252b] shadow-sm transition-colors hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200 dark:hover:text-[#f4c861]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Sunucu Listesine Dön</span>
      </Link>

      {/* Header & Search Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#dfd9cc] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-[#2f323b] dark:bg-[#1f2127]">
        <div className="sa-forge-gradient pointer-events-none absolute inset-x-0 top-0 h-1" />

        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-3 py-1 text-[11px] font-bold tracking-wider text-[#9a6712] uppercase dark:border-[#f4c861]/35 dark:bg-[#d4a13a]/15 dark:text-[#f4c861]">
              <BookOpen className="h-3.5 w-3.5 text-[#c88a1e] dark:text-[#f4c861]" />
              <span>Oyuncu Kütüphanesi & Bilgi Bankası</span>
            </div>

            <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[#16181d] sm:text-4xl dark:text-white">
              Metin2 <span className="sa-heading-gradient">Kapsamlı Oyun Rehberleri</span>
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#5c5e68] dark:text-[#9c9ea8]">
              Başlangıç rotalarından 5/5 efsun tablolarına, Solo Hidra & Zodyak taktiklerinden teknik hata çözümlerine ve sunucu geliştirme rehberlerine kadar eksiksiz bilgi bankası.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-1 rounded-xl border border-[#dec996] bg-[#fbf6ea] px-4 py-3 dark:border-[#3e3729] dark:bg-[#17191e]">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9a6712] dark:text-[#f4c861]">
              <Sparkles className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
              <span>{GUIDES_DATA.length} Detaylı Rehber</span>
            </div>
            <div className="font-mono text-[11px] font-semibold text-[#5c5e68] dark:text-zinc-400">
              {GUIDE_CATEGORIES.length} Ana Kategori
            </div>
          </div>
        </div>

        {/* Search Input */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6b6d78] dark:text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rehber, efsun, boss, eşya veya hata kodu ara (ör. hidra, balık, dds, zihinsel, ch)..."
              aria-label="Rehberlerde ara"
              className="h-11 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] pr-10 pl-10 text-sm font-medium text-[#16181d] placeholder:text-[#787a84] transition-colors focus:border-[#d4a13a] focus:bg-white focus:ring-2 focus:ring-[#d4a13a]/20 focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-[#f4c861] dark:focus:bg-[#121316]"
            />
            {search.length > 0 && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Rehber aramasını temizle"
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[#5c5e68] hover:bg-[#e5dfd2] hover:text-[#16181d] dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-[#dfd9cc] bg-[#f6f4ef] px-4 text-xs font-semibold text-[#5c5e68] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300">
            <Layers className="h-4 w-4 text-[#c88a1e] dark:text-[#f4c861]" />
            <span>
              <strong className="font-mono text-[#16181d] dark:text-white">
                {visibleGuides.length}
              </strong>{' '}
              rehber listeleniyor
            </span>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#ece8df] pt-4 dark:border-[#2f323b]">
          <button
            type="button"
            onClick={() => setSelectedCategory('Tümü')}
            aria-pressed={selectedCategory === 'Tümü'}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-extrabold transition-all ${
              selectedCategory === 'Tümü'
                ? 'border-[#c48e24] bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] text-[#141518] shadow-[0_2px_12px_rgba(212,161,58,0.3)]'
                : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300 dark:hover:text-white'
            }`}
          >
            <span>Tümü</span>
            <span className="font-mono text-[11px] opacity-85">({categoryCounts['Tümü']})</span>
          </button>

          {GUIDE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(active ? 'Tümü' : cat)}
                aria-pressed={active}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-extrabold transition-all ${
                  active
                    ? 'border-[#c48e24] bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] text-[#141518] shadow-[0_2px_12px_rgba(212,161,58,0.3)]'
                    : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300 dark:hover:border-[#f4c861]/50 dark:hover:text-[#f4c861]'
                }`}
              >
                <span>{cat}</span>
                <span className="font-mono text-[11px] opacity-85">({categoryCounts[cat]})</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Guides Grid */}
      {visibleGuides.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-[#dfd9cc] bg-white px-6 py-14 text-center shadow-[var(--shadow-card)] dark:border-[#2f323b] dark:bg-[#1f2127]">
          <Search className="h-10 w-10 text-[#c88a1e] dark:text-[#f4c861]" />
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#16181d] dark:text-white">
            Aramanızla Eşleşen Rehber Bulunamadı
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-[#5c5e68] dark:text-[#9c9ea8]">
            Farklı bir anahtar kelime deneyebilir veya tüm rehber kategorilerini tekrar görüntüleyebilirsiniz.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-5 py-2.5 text-sm font-extrabold text-[#141518]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Filtreleri Sıfırla</span>
          </button>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleGuides.map((guide) => {
            const isSaved = Boolean(user?.savedGuideSlugs.includes(guide.slug));
            return (
              <article
                key={guide.id}
                className="group flex flex-col justify-between rounded-2xl border border-[#dfd9cc] bg-white p-5 shadow-[0_6px_20px_rgba(20,18,14,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d4a13a]/70 hover:shadow-[0_14px_30px_rgba(212,161,58,0.14)] dark:border-[#2f323b] dark:bg-[#1f2127] dark:hover:border-[#f4c861]/55"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-[11px] font-bold ${CATEGORY_BADGE_STYLES[guide.category]}`}
                    >
                      {guide.category}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        const added = toggleSaveGuide(guide.slug);
                        if (user) {
                          showToast(
                            added
                              ? `"${guide.title}" profilinize kaydedildi.`
                              : `"${guide.title}" kayıtlılardan çıkarıldı.`
                          );
                        }
                      }}
                      aria-label={isSaved ? 'Rehberi kayıttan çıkar' : 'Rehberi kaydet'}
                      className={`cursor-pointer rounded-lg border p-1.5 transition-colors ${
                        isSaved
                          ? 'border-[#d4a13a] bg-[#d4a13a]/15 text-[#9a6712] dark:text-[#f4c861]'
                          : 'border-[#dfd9cc] bg-[#f6f4ef] text-[#5c5e68] hover:text-[#9a6712] dark:border-[#2f323b] dark:bg-[#15161b] dark:text-zinc-400 dark:hover:text-[#f4c861]'
                      }`}
                    >
                      <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <Link href={`/rehberler/${guide.slug}`} className="block">
                    <h2 className="mt-3 line-clamp-2 font-[family-name:var(--font-display)] text-lg font-extrabold leading-snug tracking-tight text-[#16181d] transition-colors group-hover:text-[#b47b16] sm:text-xl dark:text-white dark:group-hover:text-[#f4c861]">
                      {guide.title}
                    </h2>
                  </Link>

                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#5c5e68] dark:text-[#9c9ea8]">
                    {guide.summary}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {guide.tags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-[#e7e2d7] bg-[#f8f6f0] px-2 py-0.5 text-[11px] font-semibold text-[#5c5e68] dark:border-[#2f323b] dark:bg-[#17191e] dark:text-zinc-400"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#ece8df] pt-3.5 dark:border-[#2f323b]">
                  <div className="flex items-center gap-2 text-[11px] font-semibold">
                    <span className={`rounded px-2 py-0.5 font-bold ${DIFFICULTY_STYLES[guide.difficulty]}`}>
                      {guide.difficulty}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#5c5e68] dark:text-[#9c9ea8]">
                      <Clock className="h-3 w-3" />
                      {guide.readTime}
                    </span>
                  </div>

                  <Link
                    href={`/rehberler/${guide.slug}`}
                    className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-3.5 py-2 text-xs font-extrabold text-[#141518] shadow-sm transition-all hover:brightness-105"
                  >
                    <span>Rehberi Oku</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
