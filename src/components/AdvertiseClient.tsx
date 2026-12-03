'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  Clock,
  Columns2,
  Crown,
  Layers,
  LayoutGrid,
  Megaphone,
  ShieldCheck,
} from 'lucide-react';
import { COMMUNITY_LINKS } from '@/config/community';
import { useSiteConfig } from '@/context/ServerContext';
import { DiscordIcon } from './SocialIcons';

export function AdvertiseClient() {
  const siteConfig = useSiteConfig();
  const discordHref = siteConfig.settings.discordUrl || COMMUNITY_LINKS.discord;
  const { ads } = siteConfig.settings;

  const bannerPackages = [
    {
      key: 'heroTop' as const,
      slot: ads.heroTop,
      title: 'Anasayfa Üst Manşet Slider',
      size: '1280 × 420 px',
      formats: 'JPG / PNG / GIF / WEBP',
      placement: 'Site açılışında tüm ziyaretçilerin gördüğü tam genişlikli ana vitrin.',
      Icon: LayoutGrid,
    },
    {
      key: 'midBanner' as const,
      slot: ads.midBanner,
      title: 'VIP Altı Kaydırmalı Banner',
      size: '1400 × 200 px',
      formats: 'JPG / PNG / GIF / WEBP',
      placement: 'Sponsorlu / VIP sunucu vitrininin hemen altında geniş yatay banner alanı.',
      Icon: Layers,
    },
    {
      key: 'leftTower' as const,
      slot: ads.leftTower,
      title: 'Sol Sabit Kule Alanı',
      size: '230 × 950 px',
      formats: 'JPG / PNG / GIF / WEBP',
      placement: 'Masaüstünde sayfa aşağı kaydırıldıkça ekranda sabit kalan sol kule.',
      Icon: Columns2,
    },
    {
      key: 'rightTower' as const,
      slot: ads.rightTower,
      title: 'Sağ Sabit Kule Alanı',
      size: '230 × 950 px',
      formats: 'JPG / PNG / GIF / WEBP',
      placement: 'İstatistikler kutusunun altında sayfa boyunca sabit kalan sağ kule.',
      Icon: Columns2,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 rounded-xl border border-[#dfd9cc] bg-white px-3.5 py-2 text-xs font-bold text-[#23252b] shadow-sm transition-colors hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200 dark:hover:text-[#f4c861]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Ana Sayfaya Dön</span>
      </Link>

      {/* Hero Header */}
      <section className="relative overflow-hidden rounded-2xl border border-[#dec996] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-[#d4a13a]/40 dark:bg-[#1f2127]">
        <div className="sa-forge-gradient pointer-events-none absolute inset-x-0 top-0 h-1" />
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-3 py-1 text-[11px] font-extrabold tracking-wider text-[#9a6712] uppercase dark:border-[#f4c861]/35 dark:bg-[#d4a13a]/15 dark:text-[#f4c861]">
              <Megaphone className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
              <span>Reklam &amp; Sponsorluk Merkezimiz</span>
            </div>
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[#16181d] sm:text-4xl dark:text-white">
              Sunucunuzu <span className="sa-heading-gradient">Zirveye</span> Taşıyın
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#5c5e68] dark:text-[#9c9ea8]">
              ServerArşiv üzerinde standart sunucu ve lonca ilanları tüm üyelere{' '}
              <strong className="text-[#16181d] dark:text-white">ücretsizdir</strong>. Açılış haftanızda VIP vitrin ve sektör standardı banner reklam alanları için yalnızca resmi Discord sunucumuz üzerinden iletişime geçebilirsiniz.
            </p>
          </div>

          <a
            href={discordHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#5865F2] px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_8px_22px_rgba(88,101,242,0.35)] transition-all hover:brightness-110"
          >
            <DiscordIcon className="h-5 w-5" />
            <span>Discord&apos;dan İletişime Geç</span>
          </a>
        </div>
      </section>

      {/* Banner Slots Live Status Grid */}
      <section aria-labelledby="slots-heading" className="mt-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="slots-heading"
            className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#16181d] dark:text-white"
          >
            Görsel Banner Alanları &amp; Anlık Müsaitlik
          </h2>
          <span className="text-xs font-semibold text-[#5c5e68] dark:text-[#9c9ea8]">
            Ölçüler Metin2 PvP &amp; sektör standartlarına birebir uyumludur
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {bannerPackages.map((item) => {
            const Icon = item.Icon;
            const isBooked = item.slot.availability === 'booked';
            return (
              <div
                key={item.key}
                className="flex flex-col justify-between rounded-2xl border border-[#dfd9cc] bg-white p-5 shadow-sm transition-colors hover:border-[#d4a13a]/60 dark:border-[#2f323b] dark:bg-[#1f2127]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d4a13a]/15 text-[#9a6712] dark:bg-[#d4a13a]/20 dark:text-[#f4c861]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
                          {item.title}
                        </h3>
                        <span className="font-mono text-xs font-bold text-[#9a6712] dark:text-[#f4c861]">
                          {item.size} • {item.formats}
                        </span>
                      </div>
                    </div>

                    {isBooked ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/12 px-2.5 py-1 text-[11px] font-extrabold text-rose-700 dark:text-rose-300">
                        <Clock className="h-3.5 w-3.5" />
                        <span>Dolu</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/12 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Müsait</span>
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-[#5c5e68] dark:text-zinc-300">
                    {item.placement}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#ece8df] pt-3 dark:border-[#2f323b]">
                  <span className="text-xs font-bold text-[#23252b] dark:text-zinc-200">
                    {item.slot.priceNote?.trim() || 'Haftalık / Aylık rezervasyon — Discord'}
                  </span>
                  <a
                    href={discordHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#5865F2] px-3 py-1.5 text-xs font-extrabold text-white transition-all hover:brightness-110"
                  >
                    <DiscordIcon className="h-3.5 w-3.5" />
                    <span>{isBooked ? 'Sıra Ayırt' : 'Rezervasyon Yap'}</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* VIP & Discord Packages */}
      <section className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[#dec996] bg-gradient-to-br from-[#fbf6ea] via-white to-[#f6efe0] p-6 dark:border-[#d4a13a]/40 dark:from-[#d4a13a]/12 dark:via-[#1c1e24] dark:to-[#17191e]">
          <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-[#9a6712] uppercase dark:text-[#f4c861]">
            <Crown className="h-4 w-4 text-[#e5481d]" />
            <span>VIP Sunucu Vitrin Paketleri</span>
          </div>
          <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#16181d] dark:text-white">
            Efsane VIP &amp; Altın Sponsorlu Vitrin
          </h3>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#4a4c54] dark:text-zinc-300">
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#c88a1e] dark:text-[#f4c861]" />
              <span>Anasayfa ve tüm ilgili kategori sayfalarının en üstünde büyük kart vitrini.</span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#c88a1e] dark:text-[#f4c861]" />
              <span>468 × 190 px MP4/WebM/WebP animasyonlu banner + ödül havuzu rozeti + doğrudan video oynatma.</span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#c88a1e] dark:text-[#f4c861]" />
              <span>Onay süreci beklemeksizin hızlı kurulum ve teknik görsel desteği.</span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[#5865F2]/35 bg-[#5865F2]/[0.06] p-6 dark:border-[#5865F2]/40 dark:bg-[#5865F2]/10">
          <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-[#4752c4] uppercase dark:text-[#9eaef5]">
            <Bell className="h-4 w-4" />
            <span>Topluluk &amp; Duyuru Desteği</span>
          </div>
          <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#16181d] dark:text-white">
            Discord Duyuru, Sabit Bildirim &amp; Özel Rol
          </h3>
          <p className="mt-2.5 text-xs leading-relaxed text-[#5c5e68] dark:text-zinc-300">
            Sponsorlu sunuculara ServerArşiv resmi Discord sunucusunda özel duyuru paylaşımı, Sunucu Sahibi rolü ve site üstü bildirim zilinde açılış hatırlatma yayını sağlanır.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <a
              href={discordHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#5865F2] px-4 py-2.5 text-xs font-extrabold text-white hover:brightness-110"
            >
              <DiscordIcon className="h-4 w-4" />
              <span>Discord&apos;a Katıl ve Teklif Al</span>
            </a>
            <Link
              href="/sunucu-ekle"
              className="inline-flex items-center rounded-xl border border-[#d8d1c2] bg-white px-4 py-2.5 text-xs font-bold text-[#23252b] hover:border-[#d4a13a] dark:border-[#343742] dark:bg-[#1f2127] dark:text-zinc-200"
            >
              Ücretsiz İlan Yükle
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
