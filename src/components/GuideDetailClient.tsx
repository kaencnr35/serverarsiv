'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Lightbulb,
  ListChecks,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useServers } from '@/context/ServerContext';
import { GUIDES_DATA, getGuideBySlug } from '@/data/guides';
import { formatOpeningDateTr, isWithinNextSevenDays } from '@/data/servers';
import { useNowMs } from '@/lib/useIsHydrated';

export function GuideDetailClient({ slug }: { slug: string }) {
  const guide = getGuideBySlug(slug);
  const { user, toggleSaveGuide } = useAuth();
  const { servers, showToast } = useServers();
  const nowMs = useNowMs();

  if (!guide) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-[#dfd9cc] bg-white p-10 shadow-[var(--shadow-card)] dark:border-[#2f323b] dark:bg-[#1f2127]">
          <ShieldAlert className="mx-auto h-12 w-12 text-[#e5481d]" />
          <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-extrabold text-[#16181d] dark:text-white">
            Rehber Bulunamadı
          </h1>
          <p className="mt-2 text-sm text-[#5c5e68] dark:text-[#9c9ea8]">
            Aradığınız rehber kaldırılmış veya bağlantı adresi hatalı olabilir.
          </p>
          <Link
            href="/rehberler"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-5 py-2.5 text-sm font-extrabold text-[#141518]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Tüm Rehberlere Dön</span>
          </Link>
        </div>
      </div>
    );
  }

  const isSaved = Boolean(user?.savedGuideSlugs.includes(guide.slug));
  const upcomingMatchingServers = servers
    .filter((s) => (s.status ?? 'approved') === 'approved')
    .sort((a, b) => {
      const aWeek = isWithinNextSevenDays(a.openingDate, nowMs) ? 0 : 1;
      const bWeek = isWithinNextSevenDays(b.openingDate, nowMs) ? 0 : 1;
      if (aWeek !== bWeek) return aWeek - bWeek;
      if (a.isVip !== b.isVip) return a.isVip ? -1 : 1;
      return Date.parse(a.openingDate) - Date.parse(b.openingDate);
    })
    .slice(0, 4);
  const relatedGuides = GUIDES_DATA.filter(
    (g) => g.slug !== guide.slug && g.category === guide.category
  ).slice(0, 3);
  const fallbackRelated =
    relatedGuides.length >= 3
      ? relatedGuides
      : [
          ...relatedGuides,
          ...GUIDES_DATA.filter(
            (g) => g.slug !== guide.slug && !relatedGuides.some((r) => r.slug === g.slug)
          ).slice(0, 3 - relatedGuides.length),
        ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#5c5e68] dark:text-[#9c9ea8]">
          <Link
            href="/rehberler"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#dfd9cc] bg-white px-3.5 py-2 text-[#23252b] shadow-sm transition-colors hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200 dark:hover:text-[#f4c861]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Tüm Rehberler</span>
          </Link>
          <span>/</span>
          <span className="text-[#9a6712] dark:text-[#f4c861]">{guide.category}</span>
        </div>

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
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition-all ${
            isSaved
              ? 'border-[#d4a13a] bg-[#d4a13a]/15 text-[#9a6712] dark:text-[#f4c861]'
              : 'border-[#dfd9cc] bg-white text-[#23252b] hover:border-[#d4a13a] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current text-[#c88a1e] dark:text-[#f4c861]' : ''}`} />
          <span>{isSaved ? 'Kaydedildi' : 'Rehberi Kaydet'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Main Editorial Article */}
        <article className="lg:col-span-8">
          {/* Header Box */}
          <header className="relative overflow-hidden rounded-3xl border border-[#dfd9cc] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-[#2f323b] dark:bg-[#1f2127]">
            <div className="sa-forge-gradient pointer-events-none absolute inset-x-0 top-0 h-1.5" />

            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-3 py-1 text-[#9a6712] dark:text-[#f4c861]">
                <BookOpen className="h-3.5 w-3.5" />
                <span>{guide.category}</span>
              </span>
              <span className="rounded-full border border-[#dfd9cc] bg-[#f6f4ef] px-3 py-1 text-[#23252b] dark:border-[#2f323b] dark:bg-[#15161b] dark:text-zinc-200">
                Seviye: {guide.difficulty}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#dfd9cc] bg-[#f6f4ef] px-3 py-1 text-[#5c5e68] dark:border-[#2f323b] dark:bg-[#15161b] dark:text-zinc-300">
                <Clock className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
                {guide.readTime}
              </span>
              <span className="rounded-full bg-emerald-500/12 px-3 py-1 text-emerald-700 dark:text-emerald-300">
                {guide.updatedLabel}
              </span>
            </div>

            <h1 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-extrabold leading-tight tracking-tight text-[#16181d] sm:text-4xl dark:text-white">
              {guide.title}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[#3a3c44] sm:text-base dark:text-zinc-300">
              {guide.summary}
            </p>

            {/* Key Takeaways / Highlights */}
            {guide.highlights.length > 0 && (
              <div className="mt-6 rounded-2xl border border-[#dec996] bg-[#fbf6ea] p-4 sm:p-5 dark:border-[#3e3729] dark:bg-[#17191e]">
                <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-[#9a6712] uppercase dark:text-[#f4c861]">
                  <Sparkles className="h-4 w-4 text-[#e5481d] dark:text-[#ff6b2b]" />
                  <span>Öne Çıkan Kritik Noktalar</span>
                </div>
                <ul className="mt-3 space-y-2">
                  {guide.highlights.map((hl) => (
                    <li
                      key={hl}
                      className="flex items-start gap-2 text-xs leading-relaxed font-semibold text-[#23252b] sm:text-sm dark:text-zinc-200"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#c88a1e] dark:text-[#f4c861]" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </header>

          {/* Sections */}
          <div className="mt-6 space-y-6">
            {guide.sections.map((section, idx) => (
              <section
                key={section.heading}
                id={`bolum-${idx + 1}`}
                className="scroll-mt-24 rounded-2xl border border-[#dfd9cc] bg-white p-6 shadow-[var(--shadow-card)] sm:p-7 dark:border-[#2f323b] dark:bg-[#1f2127]"
              >
                <h2 className="font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-[#16181d] sm:text-2xl dark:text-white">
                  <span className="mr-2 font-mono text-[#c88a1e] dark:text-[#f4c861]">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  {section.heading}
                </h2>

                <div className="mt-3 space-y-3">
                  {section.paragraphs.map((p) => (
                    <p
                      key={p}
                      className="text-sm leading-relaxed text-[#2f3138] sm:text-[15px] dark:text-zinc-300"
                    >
                      {p}
                    </p>
                  ))}
                </div>

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="mt-4 space-y-2.5 rounded-xl border border-[#ece8df] bg-[#f8f6f0] p-4 dark:border-[#2f323b] dark:bg-[#17191e]">
                    {section.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[#23252b] dark:text-zinc-200"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#e5481d] dark:bg-[#ff6b2b]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.table && (
                  <div className="mt-5 overflow-x-auto rounded-xl border border-[#dfd9cc] dark:border-[#2f323b]">
                    <table className="w-full min-w-[520px] border-collapse text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-[#f4eee0] text-[#16181d] dark:bg-[#15161b] dark:text-[#f4c861]">
                          {section.table.headers.map((header) => (
                            <th key={header} className="border-b border-[#dfd9cc] px-4 py-3 font-extrabold dark:border-[#2f323b]">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ece8df] dark:divide-[#2c2f38]">
                        {section.table.rows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className="bg-white transition-colors even:bg-[#faf8f4] hover:bg-[#fbf6ea] dark:bg-[#1f2127] dark:even:bg-[#1b1d22] dark:hover:bg-[#252830]"
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3 leading-relaxed ${
                                  cIdx === 0
                                    ? 'font-bold text-[#16181d] dark:text-white'
                                    : 'text-[#3a3c44] dark:text-zinc-300'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {section.tip && (
                  <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#d4a13a]/40 bg-[#d4a13a]/12 p-4 dark:border-[#f4c861]/30 dark:bg-[#d4a13a]/12">
                    <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-[#b47b16] dark:text-[#f4c861]" />
                    <p className="text-xs leading-relaxed font-semibold text-[#6e4909] sm:text-sm dark:text-[#fae6b0]">
                      {section.tip}
                    </p>
                  </div>
                )}
              </section>
            ))}
          </div>
        </article>

        {/* Sidebar: Table of Contents & Related Guides */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="sticky top-24 space-y-6">
            {/* TOC */}
            <div className="rounded-2xl border border-[#dfd9cc] bg-white p-5 shadow-[var(--shadow-card)] dark:border-[#2f323b] dark:bg-[#1f2127]">
              <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-[#16181d] uppercase dark:text-white">
                <ListChecks className="h-4 w-4 text-[#c88a1e] dark:text-[#f4c861]" />
                <span>İçindekiler</span>
              </div>
              <nav className="mt-3 space-y-1.5" aria-label="Rehber başlıkları">
                {guide.sections.map((sec, idx) => (
                  <a
                    key={sec.heading}
                    href={`#bolum-${idx + 1}`}
                    className="block rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#5c5e68] transition-colors hover:bg-[#f6f4ef] hover:text-[#9a6712] dark:text-[#9c9ea8] dark:hover:bg-[#15161b] dark:hover:text-[#f4c861]"
                  >
                    <span className="mr-1.5 font-mono text-[#c88a1e] dark:text-[#f4c861]">
                      {idx + 1}.
                    </span>
                    {sec.heading}
                  </a>
                ))}
              </nav>

              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#ece8df] pt-3 dark:border-[#2f323b]">
                {guide.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-[#e7e2d7] bg-[#f8f6f0] px-2 py-0.5 text-[11px] font-semibold text-[#5c5e68] dark:border-[#2f323b] dark:bg-[#17191e] dark:text-zinc-400"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Upcoming Servers SEO Conversion Widget */}
            {upcomingMatchingServers.length > 0 && (
              <div className="rounded-2xl border border-[#dec996] bg-gradient-to-b from-[#fbf6ea] to-white p-5 shadow-[var(--shadow-card)] dark:border-[#d4a13a]/40 dark:from-[#d4a13a]/12 dark:to-[#1f2127]">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-[family-name:var(--font-display)] text-base font-extrabold text-[#16181d] dark:text-white">
                    Bu Hafta Açılacak Sunucular
                  </h3>
                  <Link
                    href="/?hafta=1"
                    className="text-[11px] font-bold text-[#9a6712] hover:underline dark:text-[#f4c861]"
                  >
                    Tümü →
                  </Link>
                </div>
                <div className="mt-3 space-y-2">
                  {upcomingMatchingServers.map((srv) => (
                    <Link
                      key={srv.id}
                      href={`/sunucu/${srv.slug}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#dfd9cc] bg-white px-3 py-2.5 text-xs transition-colors hover:border-[#d4a13a] dark:border-[#2f323b] dark:bg-[#15161b] dark:hover:border-[#f4c861]/55"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-extrabold text-[#16181d] dark:text-white">
                          {srv.name}
                        </div>
                        <div className="text-[10px] font-semibold text-[#5c5e68] dark:text-zinc-400">
                          {formatOpeningDateTr(srv.openingDate)}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-md bg-[#d4a13a]/15 px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#9a6712] dark:text-[#f4c861]">
                        {srv.levelRange} {srv.type}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Related Guides */}
            <div className="rounded-2xl border border-[#dfd9cc] bg-white p-5 shadow-[var(--shadow-card)] dark:border-[#2f323b] dark:bg-[#1f2127]">
              <h3 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
                İlgili Rehberler
              </h3>
              <div className="mt-3 space-y-2.5">
                {fallbackRelated.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/rehberler/${rel.slug}`}
                    className="group block rounded-xl border border-[#e7e2d7] bg-[#f8f6f0] p-3 transition-colors hover:border-[#d4a13a]/60 dark:border-[#2f323b] dark:bg-[#17191e] dark:hover:border-[#f4c861]/50"
                  >
                    <div className="text-[10px] font-bold text-[#9a6712] dark:text-[#f4c861]">
                      {rel.category}
                    </div>
                    <div className="mt-1 line-clamp-2 text-xs font-bold text-[#16181d] group-hover:text-[#b47b16] dark:text-white dark:group-hover:text-[#f4c861]">
                      {rel.title}
                    </div>
                    <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#5c5e68] dark:text-[#9c9ea8]">
                      <span>Oku</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
