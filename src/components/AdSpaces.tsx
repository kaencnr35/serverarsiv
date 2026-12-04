'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Crown, Megaphone, Sparkles } from 'lucide-react';
import { COMMUNITY_LINKS } from '@/config/community';
import { useSiteConfig } from '@/context/ServerContext';
import { AdBannerItem, getEffectiveSlotBanners, isVideoMediaUrl } from '@/lib/siteContent';
import { DiscordIcon } from './SocialIcons';

function UploadedBannerSlide({
  banner,
  fallbackHref,
  fallbackAlt,
  sizes,
}: {
  banner: AdBannerItem;
  fallbackHref: string;
  fallbackAlt: string;
  sizes: string;
}) {
  const href = banner.targetUrl || fallbackHref;
  const alt = banner.title || fallbackAlt;
  const isInternal = href.startsWith('/') && !href.startsWith('//');
  const isVideo = isVideoMediaUrl(banner.imageUrl);

  const media = isVideo ? (
    <video
      key={banner.imageUrl}
      src={banner.imageUrl}
      autoPlay
      loop
      muted
      playsInline
      aria-label={alt}
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.01]"
    />
  ) : (
    <Image
      key={banner.imageUrl}
      src={banner.imageUrl}
      alt={alt}
      fill
      unoptimized
      sizes={sizes}
      className="object-cover transition-transform duration-300 group-hover:scale-[1.01]"
    />
  );

  if (isInternal) {
    return (
      <Link href={href} className="relative block h-full w-full">
        {media}
      </Link>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="relative block h-full w-full"
    >
      {media}
    </a>
  );
}

interface HeroSlide {
  id: string;
  badge: string;
  sizeLabel: string;
  title: string;
  subtitle: string;
  spec: string;
  accentGradient: string;
}

const HERO_AD_SLIDES: HeroSlide[] = [
  {
    id: 'hero-manset-1',
    badge: 'ANASAYFA ÜST MANŞET ALANI',
    sizeLabel: '1280 × 420 px',
    title: 'BU ALANA REKLAM VEREBİLİRSİNİZ',
    subtitle:
      'Sitenin en üst noktasında yer alan tam genişlikli kaydırmalı manşet alanında yeni sunucu açılışınızı veya büyük sezonunuzu binlerce aktif Metin2 oyuncusuna duyurun.',
    spec: 'Ölçü: 1280 × 420 px • Format: JPG / PNG / GIF / WEBP • Dönüşümlü Manşet',
    accentGradient: 'from-[#f4c861] via-[#d4a13a] to-[#e5481d]',
  },
  {
    id: 'hero-manset-2',
    badge: 'SEZON AÇILIŞ MANŞET VİTRİNİ',
    sizeLabel: '1280 × 420 px',
    title: 'AÇILIŞ GÜNÜNDE MAKSİMUM OYUNCU VE LONCA TRAFİĞİ',
    subtitle:
      'Ödül havuzlu açılışlar, büyük lonca turnuvaları ve global sezon lansmanları için ilk ekranda göze çarpan özel tasarım manşet vitrini.',
    spec: 'Ölçü: 1280 × 420 px • Standart İlan Ücretsiz • VIP & Reklam İçin Discord',
    accentGradient: 'from-[#ff8a5c] via-[#e5481d] to-[#f4c861]',
  },
  {
    id: 'hero-manset-3',
    badge: 'VIP ALTI KAYDIRMALI BANNER',
    sizeLabel: '1400 × 200 px',
    title: 'SPONSORLU / VIP SUNUCULAR ALTI GENİŞ BANNER ALANI',
    subtitle:
      'VIP sunucu kartlarını inceleyen her oyuncunun doğrudan gördüğü 1400 × 200 px yatay kaydırmalı banner alanıyla ek görünürlük kazanın.',
    spec: 'Ölçü: 1400 × 200 px • JPG / PNG / GIF / WEBP',
    accentGradient: 'from-[#d4a13a] via-[#f4c861] to-[#c4871e]',
  },
  {
    id: 'hero-manset-4',
    badge: 'SOL & SAĞ SABİT KULE REKLAMLARI',
    sizeLabel: '230 × 950 px',
    title: 'SAYFA BOYUNCA SABİT KALAN İKİ YAN REKLAM ALANI',
    subtitle:
      'Kullanıcı listeyi aşağı kaydırdıkça ekranda sabit kalan sol ve sağ 230 × 950 px dikey kule reklamlarıyla kesintisiz marka görünürlüğü elde edin.',
    spec: 'Ölçü: 230 × 950 px (Sol + Sağ Toplam 2 Alan) • JPG / PNG / GIF / WEBP',
    accentGradient: 'from-[#34d399] via-[#d4a13a] to-[#e5481d]',
  },
];

export function SiteAnnouncementBar() {
  const content = useSiteConfig();
  const { announcementEnabled, announcementText } = content.settings;

  if (!announcementEnabled || !announcementText.trim()) return null;

  return (
    <div
      role="region"
      aria-label="Site Duyurusu"
      className="mb-4 flex items-center gap-2.5 rounded-xl border border-[#d4a13a]/45 bg-[#d4a13a]/12 px-4 py-2.5 text-xs font-bold text-[#9a6712] shadow-xs dark:border-[#f4c861]/35 dark:bg-[#d4a13a]/15 dark:text-[#f4c861]"
    >
      <Megaphone className="h-4 w-4 shrink-0 text-[#e5481d] dark:text-[#ff6b2b]" />
      <span className="min-w-0 flex-1 leading-relaxed">{announcementText}</span>
    </div>
  );
}

export function HeroAdSlider() {
  const content = useSiteConfig();
  const slot = content.settings.ads.heroTop;
  const discordHref = content.settings.discordUrl || COMMUNITY_LINKS.discord;
  const uploadedBanners = getEffectiveSlotBanners(slot);
  const hasUploaded = uploadedBanners.length > 0;
  const slideCount = hasUploaded ? uploadedBanners.length : HERO_AD_SLIDES.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || !slot.enabled || slideCount <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => prev + 1);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isPaused, slot.enabled, slideCount]);

  if (!slot.enabled) return null;

  if (hasUploaded) {
    const safeIndex = activeIndex % uploadedBanners.length;
    const currentBanner = uploadedBanners[safeIndex];
    const goPrevBanner = () =>
      setActiveIndex(
        (prev) => (prev % uploadedBanners.length - 1 + uploadedBanners.length) % uploadedBanners.length
      );
    const goNextBanner = () =>
      setActiveIndex((prev) => (prev % uploadedBanners.length + 1) % uploadedBanners.length);

    return (
      <section
        aria-label="Üst Manşet Reklam Alanı"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        className="group relative mb-6 w-full overflow-hidden rounded-2xl border border-[#d4a13a]/60 bg-[#121318] shadow-[0_14px_38px_rgba(0,0,0,0.28)] aspect-[1280/420]"
      >
        <UploadedBannerSlide
          banner={currentBanner}
          fallbackHref={slot.targetUrl || discordHref}
          fallbackAlt={slot.title || 'Üst Manşet Banner'}
          sizes="(max-width: 1280px) 100vw, 1280px"
        />

        {uploadedBanners.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrevBanner}
              aria-label="Önceki üst manşet bannerı"
              className="absolute top-1/2 left-3 z-10 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-sm transition-all hover:border-[#f4c861] hover:bg-black/80 hover:text-[#f4c861]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNextBanner}
              aria-label="Sonraki üst manşet bannerı"
              className="absolute top-1/2 right-3 z-10 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-sm transition-all hover:border-[#f4c861] hover:bg-black/80 hover:text-[#f4c861]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute inset-x-0 bottom-3 z-10 flex items-center justify-center gap-1.5">
              {uploadedBanners.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Üst manşet banner ${idx + 1}`}
                  className={`h-2 cursor-pointer rounded-full shadow-sm transition-all ${
                    idx === safeIndex
                      ? 'w-7 bg-[#f4c861]'
                      : 'w-2 bg-white/55 hover:bg-white/90'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </section>
    );
  }

  const safePlaceholderIndex = activeIndex % HERO_AD_SLIDES.length;
  const baseSlide = HERO_AD_SLIDES[safePlaceholderIndex];
  const currentSlide =
    safePlaceholderIndex === 0 && (slot.title || slot.subtitle)
      ? {
          ...baseSlide,
          title: slot.title || baseSlide.title,
          subtitle: slot.subtitle || baseSlide.subtitle,
        }
      : baseSlide;
  const goPrev = () =>
    setActiveIndex(
      (prev) => (prev % HERO_AD_SLIDES.length - 1 + HERO_AD_SLIDES.length) % HERO_AD_SLIDES.length
    );
  const goNext = () =>
    setActiveIndex((prev) => (prev % HERO_AD_SLIDES.length + 1) % HERO_AD_SLIDES.length);

  return (
    <section
      aria-label="Üst Manşet Kaydırmalı Reklam Alanı"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className="relative mb-6 flex w-full flex-col justify-between overflow-hidden rounded-2xl border-2 border-dashed border-[#d4a13a]/70 bg-gradient-to-br from-[#fbf6ea] via-white to-[#f5ede0] p-4 shadow-[0_14px_38px_rgba(180,123,22,0.12)] sm:p-6 md:aspect-[1280/420] dark:border-[#f4c861]/50 dark:from-[#1b1d24] dark:via-[#15171d] dark:to-[#111318] dark:shadow-[0_18px_46px_rgba(0,0,0,0.58)]"
    >
      <div className="bg-forum-grid pointer-events-none absolute inset-0 opacity-45 dark:opacity-65" />
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${currentSlide.accentGradient}`}
      />
      <div className="pointer-events-none absolute -top-24 right-10 h-56 w-72 rounded-full bg-[#d4a13a]/14 blur-3xl dark:bg-[#d4a13a]/18" />
      <div className="pointer-events-none absolute -bottom-24 left-10 h-52 w-72 rounded-full bg-[#e5481d]/12 blur-3xl dark:bg-[#e5481d]/18" />

      {/* Top Row: Badge + Exact Dimension Pill + Controls */}
      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4a13a]/40 bg-[#d4a13a]/15 px-3 py-1 text-[11px] font-extrabold tracking-wider text-[#9a6712] uppercase dark:border-[#f4c861]/40 dark:bg-[#d4a13a]/18 dark:text-[#f4c861]">
            <Megaphone className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
            <span>{currentSlide.badge}</span>
          </span>
          <span className="rounded-lg border border-[#d4a13a]/50 bg-white/90 px-2.5 py-1 font-mono text-xs font-extrabold text-[#16181d] shadow-xs dark:border-[#f4c861]/40 dark:bg-[#121318] dark:text-[#f4c861]">
            {currentSlide.sizeLabel}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="mr-1 rounded-md border border-[#dfd9cc] bg-white/90 px-2.5 py-1 font-mono text-[11px] font-bold text-[#5c5e68] dark:border-[#2f323b] dark:bg-[#121318] dark:text-zinc-300">
            {safePlaceholderIndex + 1} / {HERO_AD_SLIDES.length}
          </span>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Önceki manşet reklam slaytı"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#d8d1c2] bg-white text-[#23252b] transition-colors hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200 dark:hover:text-[#f4c861]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Sonraki manşet reklam slaytı"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#d8d1c2] bg-white text-[#23252b] transition-colors hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200 dark:hover:text-[#f4c861]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Center Showcase */}
      <div className="relative my-4 flex flex-col justify-between gap-4 rounded-xl border border-[#dfd9cc] bg-white/85 p-4 backdrop-blur-sm sm:p-6 md:my-auto md:flex-row md:items-center dark:border-[#2f323b] dark:bg-[#121318]/80">
        <div className="min-w-0 flex-1">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-[#16181d] sm:text-3xl dark:text-white">
            {currentSlide.title}
          </h2>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#5c5e68] sm:text-sm dark:text-zinc-300">
            {currentSlide.subtitle}
          </p>
          <div className="mt-3 inline-block rounded-lg border border-[#e7e2d7] bg-[#f8f6f0] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#4a4c54] dark:border-[#2f323b] dark:bg-[#1a1c23] dark:text-zinc-300">
            {currentSlide.spec}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5 md:flex-col md:items-stretch">
          <a
            href={slot.targetUrl || discordHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5865F2] px-5 py-3 text-xs font-extrabold text-white shadow-[0_6px_18px_rgba(88,101,242,0.34)] transition-all hover:brightness-110 sm:text-sm"
          >
            <DiscordIcon className="h-4 w-4 shrink-0" />
            <span>Discord&apos;dan Reklam Ver</span>
          </a>
          <Link
            href="/reklam"
            className="inline-flex items-center justify-center rounded-xl border border-[#d4a13a]/45 bg-white/90 px-4 py-2 text-[11px] font-extrabold text-[#9a6712] transition-colors hover:bg-[#d4a13a]/10 dark:border-[#f4c861]/35 dark:bg-[#15161b] dark:text-[#f4c861]"
          >
            Reklam Alanları &amp; Ölçüler
          </Link>
        </div>
      </div>

      {/* Bottom Pagination Dots */}
      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {HERO_AD_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Manşet slayt ${idx + 1}: ${slide.badge}`}
              className={`h-2 cursor-pointer rounded-full transition-all ${
                idx === safePlaceholderIndex
                  ? 'w-8 bg-[#d4a13a] dark:bg-[#f4c861]'
                  : 'w-2 bg-[#d8d1c2] hover:bg-[#b8ad96] dark:bg-[#343742] dark:hover:bg-zinc-500'
              }`}
            />
          ))}
        </div>

        <span className="text-[11px] font-semibold text-[#5c5e68] dark:text-zinc-400">
          Standart ilanlar üyelere ücretsizdir • Öne çıkarma ve bannerlar için Discord&apos;dan ulaşın
        </span>
      </div>
    </section>
  );
}

interface SideAdBannerProps {
  side: 'left' | 'right';
}

export function SideAdBanner({ side }: SideAdBannerProps) {
  const isLeft = side === 'left';
  const content = useSiteConfig();
  const slot = isLeft ? content.settings.ads.leftTower : content.settings.ads.rightTower;
  const discordHref = content.settings.discordUrl || COMMUNITY_LINKS.discord;
  const uploadedBanners = getEffectiveSlotBanners(slot);
  const hasUploaded = uploadedBanners.length > 0;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || !slot.enabled || uploadedBanners.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => prev + 1);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [isPaused, slot.enabled, uploadedBanners.length]);

  if (!slot.enabled) return null;

  if (hasUploaded) {
    const safeIndex = activeIndex % uploadedBanners.length;
    const currentBanner = uploadedBanners[safeIndex];
    const goPrevBanner = () =>
      setActiveIndex(
        (prev) => (prev % uploadedBanners.length - 1 + uploadedBanners.length) % uploadedBanners.length
      );
    const goNextBanner = () =>
      setActiveIndex((prev) => (prev % uploadedBanners.length + 1) % uploadedBanners.length);

    return (
      <aside
        aria-label={isLeft ? 'Sol sabit reklam alanı' : 'Sağ sabit reklam alanı'}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        className="group relative hidden aspect-[230/950] w-[148px] shrink-0 overflow-hidden rounded-2xl border border-[#d4a13a]/55 bg-[#121318] shadow-[0_10px_28px_rgba(20,18,14,0.14)] xl:sticky xl:top-20 xl:block 2xl:w-[190px] min-[1840px]:w-[230px] dark:border-[#f4c861]/45 dark:shadow-[0_14px_34px_rgba(0,0,0,0.48)]"
      >
        <UploadedBannerSlide
          banner={currentBanner}
          fallbackHref={slot.targetUrl || discordHref}
          fallbackAlt={slot.title || (isLeft ? 'Sol sabit kule banner' : 'Sağ sabit kule banner')}
          sizes="230px"
        />

        {uploadedBanners.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrevBanner}
              aria-label={isLeft ? 'Önceki sol kule bannerı' : 'Önceki sağ kule bannerı'}
              className="absolute top-1/2 left-1.5 z-10 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/55 text-white opacity-0 backdrop-blur-sm transition-all group-hover:opacity-100 hover:border-[#f4c861] hover:bg-black/80 hover:text-[#f4c861] focus:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNextBanner}
              aria-label={isLeft ? 'Sonraki sol kule bannerı' : 'Sonraki sağ kule bannerı'}
              className="absolute top-1/2 right-1.5 z-10 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/55 text-white opacity-0 backdrop-blur-sm transition-all group-hover:opacity-100 hover:border-[#f4c861] hover:bg-black/80 hover:text-[#f4c861] focus:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="absolute inset-x-0 bottom-2.5 z-10 flex items-center justify-center gap-1">
              {uploadedBanners.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`${isLeft ? 'Sol' : 'Sağ'} kule banner ${idx + 1}`}
                  className={`h-1.5 cursor-pointer rounded-full shadow-sm transition-all ${
                    idx === safeIndex
                      ? 'w-5 bg-[#f4c861]'
                      : 'w-1.5 bg-white/55 hover:bg-white/90'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </aside>
    );
  }

  return (
    <aside
      aria-label={isLeft ? 'Sol sabit reklam alanı' : 'Sağ sabit reklam alanı'}
      className="hidden aspect-[230/950] w-[148px] shrink-0 flex-col justify-between overflow-hidden rounded-2xl border-2 border-dashed border-[#d4a13a]/65 bg-gradient-to-b from-[#fbf6ea] via-white to-[#f6efe0] p-3 text-center shadow-[0_10px_28px_rgba(20,18,14,0.07)] xl:sticky xl:top-20 xl:flex 2xl:w-[190px] 2xl:p-3.5 min-[1840px]:w-[230px] min-[1840px]:p-4 dark:border-[#f4c861]/45 dark:from-[#1d1f26] dark:via-[#181a20] dark:to-[#15171c] dark:shadow-[0_14px_34px_rgba(0,0,0,0.48)]"
    >
      {/* Top Badge & Dimensions */}
      <div className="space-y-2">
        <div className="inline-flex w-full items-center justify-center gap-1 rounded-lg bg-[#d4a13a]/15 px-2 py-1 text-[10px] font-extrabold tracking-wider text-[#9a6712] uppercase dark:bg-[#d4a13a]/20 dark:text-[#f4c861]">
          <Megaphone className="h-3 w-3 shrink-0" />
          <span>{isLeft ? 'SOL SABİT REKLAM' : 'SAĞ SABİT REKLAM'}</span>
        </div>

        <div className="rounded-xl border border-[#d4a13a]/40 bg-white/80 px-2 py-2.5 dark:border-[#f4c861]/30 dark:bg-[#121318]/80">
          <div className="font-mono text-sm font-extrabold tracking-tight text-[#16181d] 2xl:text-base dark:text-[#f4c861]">
            230 × 950 px
          </div>
          <div className="mt-0.5 text-[10px] font-bold text-[#5c5e68] dark:text-zinc-400">
            Dikey Kule (Sabit)
          </div>
        </div>
      </div>

      {/* Center Callout */}
      <div className="my-auto space-y-2.5 py-2">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#f4c861] via-[#d4a13a] to-[#e5481d] text-[#141518] shadow-[0_6px_16px_rgba(212,161,58,0.32)]">
          <Sparkles className="h-5 w-5" />
        </div>
        <h3 className="font-[family-name:var(--font-display)] text-sm font-extrabold leading-snug tracking-tight text-[#16181d] 2xl:text-[15px] dark:text-white">
          {slot.title || 'BU ALANA REKLAM VEREBİLİRSİNİZ'}
        </h3>
        <p className="text-[11px] leading-relaxed font-medium text-[#5c5e68] dark:text-[#9c9ea8]">
          {slot.subtitle || 'Sayfa kaydırılsa bile sabit kalan yüksek görünürlüklü yan vitrin alanı.'}
        </p>
        <div className="inline-block rounded-md border border-[#dfd9cc] bg-[#f6f4ef] px-2 py-1 font-mono text-[10px] font-bold text-[#4a4c54] dark:border-[#2f323b] dark:bg-[#121318] dark:text-zinc-300">
          JPG • PNG
          <br />
          GIF • WEBP
        </div>
      </div>

      {/* Bottom Direct Contact */}
      <div className="space-y-1.5 border-t border-[#e7dfd0] pt-3 dark:border-[#2f323b]">
        <div className="text-[10px] font-bold tracking-wider text-[#5c5e68] uppercase dark:text-zinc-400">
          Discord İle Öne Çıkar
        </div>
        <a
          href={slot.targetUrl || discordHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#5865F2] px-2.5 py-2 text-[11px] font-bold text-white transition-all hover:brightness-110"
        >
          <DiscordIcon className="h-3.5 w-3.5 shrink-0" />
          <span>Discord İletişim</span>
        </a>
        <Link
          href="/reklam"
          className="block text-[10px] font-bold text-[#9a6712] underline-offset-2 hover:underline dark:text-[#f4c861]"
        >
          Tüm Reklam Slotları
        </Link>
      </div>
    </aside>
  );
}

interface BannerSlide {
  id: string;
  badge: string;
  sizeLabel: string;
  title: string;
  subtitle: string;
  spec: string;
  accentGradient: string;
}

const BANNER_SLIDES: BannerSlide[] = [
  {
    id: 'slide-showcase',
    badge: 'VIP ALTI KAYDIRMALI BANNER',
    sizeLabel: '1400 × 200 px',
    title: 'BU ALANA REKLAM VEREBİLİRSİNİZ',
    subtitle:
      'Sponsorlu / VIP sunucuların hemen altında yer alan tam genişlikli kaydırmalı banner vitrininde sunucunuzu binlerce aktif oyuncuya gösterin.',
    spec: 'Ölçü: 1400 × 200 px • JPG / PNG / GIF / WEBP • Dönüşümlü Banner',
    accentGradient: 'from-[#f4c861] via-[#d4a13a] to-[#e5481d]',
  },
  {
    id: 'slide-vip-bundle',
    badge: 'VIP + BANNER AÇILIŞ PAKETİ',
    sizeLabel: '1400 × 200 px',
    title: 'SUNUCUNUZU AÇILIŞ HAFTASINDA ZİRVEYE TAŞIYIN',
    subtitle:
      'VIP vitrin kartı + 1280 × 420 üst manşet + 230 × 950 sağ/sol kule kombinasyonuyla açılış günü maksimum oyuncu ve lonca trafiği yakalayın.',
    spec: 'Öne Çıkarma ve VIP Hizmetler İçin Discord Üzerinden İletişime Geçin',
    accentGradient: 'from-[#ff8a5c] via-[#e5481d] to-[#f4c861]',
  },
  {
    id: 'slide-skyscrapers',
    badge: 'SOL & SAĞ SABİT KULE ALANLARI',
    sizeLabel: '230 × 950 px',
    title: 'SAĞ & SOL SABİT REKLAM ALANLARI MÜSAİT',
    subtitle:
      'Kullanıcı listeyi aşağı kaydırırken dahi ekranda sabit kalan 230 × 950 px sol ve sağ dikey kule slotlarını haftalık veya sezonluk kiralayın.',
    spec: '230 × 950 px (Sol + Sağ) • JPG / PNG / GIF / WEBP',
    accentGradient: 'from-[#d4a13a] via-[#f4c861] to-[#c4871e]',
  },
  {
    id: 'slide-guild-sponsor',
    badge: 'LONCA & YAYINCI SPONSORLUK ALANI',
    sizeLabel: '1400 × 200 px',
    title: 'LONCA VE YAYINCI TANITIM BANNER ALANI',
    subtitle:
      'Büyük lonca buluşmaları, YouTube/Twitch yayın etkinlikleri ve turnuva duyuruları için özel kaydırmalı banner alanı.',
    spec: '1400 × 200 px • JPG / PNG / GIF / WEBP',
    accentGradient: 'from-[#34d399] via-[#d4a13a] to-[#e5481d]',
  },
];

export function PromoBannerSlider() {
  const content = useSiteConfig();
  const slot = content.settings.ads.midBanner;
  const discordHref = content.settings.discordUrl || COMMUNITY_LINKS.discord;
  const uploadedBanners = getEffectiveSlotBanners(slot);
  const hasUploaded = uploadedBanners.length > 0;
  const slideCount = hasUploaded ? uploadedBanners.length : BANNER_SLIDES.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || !slot.enabled || slideCount <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => prev + 1);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isPaused, slot.enabled, slideCount]);

  if (!slot.enabled) return null;

  if (hasUploaded) {
    const safeIndex = activeIndex % uploadedBanners.length;
    const currentBanner = uploadedBanners[safeIndex];
    const goPrevBanner = () =>
      setActiveIndex(
        (prev) => (prev % uploadedBanners.length - 1 + uploadedBanners.length) % uploadedBanners.length
      );
    const goNextBanner = () =>
      setActiveIndex((prev) => (prev % uploadedBanners.length + 1) % uploadedBanners.length);

    return (
      <section
        aria-label="VIP Altı Reklam Banner Alanı"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        className="group relative w-full overflow-hidden rounded-2xl border border-[#d4a13a]/60 bg-[#121318] shadow-[0_10px_28px_rgba(0,0,0,0.28)] aspect-[1400/200]"
      >
        <UploadedBannerSlide
          banner={currentBanner}
          fallbackHref={slot.targetUrl || discordHref}
          fallbackAlt={slot.title || 'VIP Altı Banner'}
          sizes="(max-width: 1280px) 100vw, 1280px"
        />

        {uploadedBanners.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrevBanner}
              aria-label="Önceki orta banner"
              className="absolute top-1/2 left-2.5 z-10 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-sm transition-all hover:border-[#f4c861] hover:bg-black/80 hover:text-[#f4c861]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNextBanner}
              aria-label="Sonraki orta banner"
              className="absolute top-1/2 right-2.5 z-10 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-sm transition-all hover:border-[#f4c861] hover:bg-black/80 hover:text-[#f4c861]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <div className="absolute inset-x-0 bottom-2 z-10 flex items-center justify-center gap-1.5">
              {uploadedBanners.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Orta banner ${idx + 1}`}
                  className={`h-1.5 cursor-pointer rounded-full shadow-sm transition-all ${
                    idx === safeIndex
                      ? 'w-6 bg-[#f4c861]'
                      : 'w-1.5 bg-white/55 hover:bg-white/90'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </section>
    );
  }

  const safePlaceholderIndex = activeIndex % BANNER_SLIDES.length;
  const baseSlide = BANNER_SLIDES[safePlaceholderIndex];
  const currentSlide =
    safePlaceholderIndex === 0 && (slot.title || slot.subtitle)
      ? {
          ...baseSlide,
          title: slot.title || baseSlide.title,
          subtitle: slot.subtitle || baseSlide.subtitle,
        }
      : baseSlide;
  const goPrev = () =>
    setActiveIndex(
      (prev) => (prev % BANNER_SLIDES.length - 1 + BANNER_SLIDES.length) % BANNER_SLIDES.length
    );
  const goNext = () =>
    setActiveIndex((prev) => (prev % BANNER_SLIDES.length + 1) % BANNER_SLIDES.length);

  return (
    <section
      aria-label="VIP Altı Kaydırmalı Reklam Banner Alanı"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className="relative overflow-hidden rounded-2xl border-2 border-dashed border-[#d4a13a]/70 bg-gradient-to-r from-[#fbf6ea] via-white to-[#f7efe0] p-4 shadow-[0_10px_28px_rgba(180,123,22,0.1)] sm:p-5 dark:border-[#f4c861]/45 dark:from-[#1d1f26] dark:via-[#181a20] dark:to-[#15171c] dark:shadow-[0_14px_34px_rgba(0,0,0,0.48)]"
    >
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${currentSlide.accentGradient}`}
      />

      {/* Header meta row */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d4a13a]/15 px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider text-[#9a6712] uppercase dark:bg-[#d4a13a]/20 dark:text-[#f4c861]">
            <Crown className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
            <span>{currentSlide.badge}</span>
          </span>
          <span className="rounded-md border border-[#d4a13a]/40 bg-white/80 px-2 py-0.5 font-mono text-xs font-extrabold text-[#16181d] dark:border-[#f4c861]/35 dark:bg-[#121318] dark:text-[#f4c861]">
            {currentSlide.sizeLabel}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="mr-1 rounded-md border border-[#dfd9cc] bg-[#f6f4ef] px-2 py-0.5 font-mono text-[11px] font-bold text-[#5c5e68] dark:border-[#2f323b] dark:bg-[#121318] dark:text-zinc-300">
            {safePlaceholderIndex + 1} / {BANNER_SLIDES.length}
          </span>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Önceki reklam alanı slaytı"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#d8d1c2] bg-white text-[#23252b] transition-colors hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200 dark:hover:text-[#f4c861]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Sonraki reklam alanı slaytı"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#d8d1c2] bg-white text-[#23252b] transition-colors hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200 dark:hover:text-[#f4c861]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Slide Content (1400x200 proportional banner feel) */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#dfd9cc] bg-white/85 p-4 lg:min-h-[144px] lg:flex-row lg:items-center lg:px-6 dark:border-[#2f323b] dark:bg-[#121318]/85">
        <div className="min-w-0 flex-1">
          <h3 className="font-[family-name:var(--font-display)] text-lg font-extrabold tracking-tight text-[#16181d] sm:text-2xl dark:text-white">
            {currentSlide.title}
          </h3>
          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[#5c5e68] sm:text-sm dark:text-[#9c9ea8]">
            {currentSlide.subtitle}
          </p>
          <div className="mt-2 inline-block rounded-md border border-[#e7e2d7] bg-[#f8f6f0] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#4a4c54] dark:border-[#2f323b] dark:bg-[#191b22] dark:text-zinc-300">
            {currentSlide.spec}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <a
            href={slot.targetUrl || discordHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#5865F2] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_4px_14px_rgba(88,101,242,0.32)] transition-all hover:brightness-110"
          >
            <DiscordIcon className="h-4 w-4" />
            <span>Discord&apos;dan Reklam Ver</span>
          </a>
        </div>
      </div>

      {/* Bottom Dots & Mobile Side-Ad Notice */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {BANNER_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Slayt ${idx + 1}: ${slide.badge}`}
              className={`h-2 cursor-pointer rounded-full transition-all ${
                idx === safePlaceholderIndex
                  ? 'w-7 bg-[#d4a13a] dark:bg-[#f4c861]'
                  : 'w-2 bg-[#d8d1c2] hover:bg-[#b8ad96] dark:bg-[#343742] dark:hover:bg-zinc-500'
              }`}
            />
          ))}
        </div>

        <p className="text-[11px] font-semibold text-[#5c5e68] xl:hidden dark:text-zinc-400">
          Masaüstünde ayrıca Sol &amp; Sağ <strong className="font-mono text-[#9a6712] dark:text-[#f4c861]">230 × 950 px</strong> sabit kule reklam alanları mevcuttur.
        </p>
      </div>
    </section>
  );
}
