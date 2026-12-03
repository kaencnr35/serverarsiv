'use client';

import { FormEvent, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  Columns2,
  Crown,
  Film,
  Globe,
  Layers,
  LayoutGrid,
  LogIn,
  Megaphone,
  Plus,
  Smartphone,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { COMMUNITY_LINKS } from '@/config/community';
import { useAuth } from '@/context/AuthContext';
import { useServers, useSiteConfig } from '@/context/ServerContext';
import { LEVEL_RANGES, SERVER_TYPES } from '@/data/servers';
import { extractYouTubeVideoId } from '@/lib/security';
import {
  DesignAssetMeta,
  LevelRange,
  ServerSystems,
  ServerType,
} from '@/types/server';
import { DesignFilesUploader } from './DesignFilesUploader';
import { DiscordIcon } from './SocialIcons';
import { TurnstileWidget } from './TurnstileWidget';

const PROMO_SLOTS = [
  {
    id: 'vip-top',
    title: 'VIP Üst Sıra Listelenme',
    badge: 'Sponsorlu / VIP Vitrin',
    desc: 'Anasayfa ve kategori listelerinin en üstünde altın VIP rozeti ve büyük banner vitrini ile öne çıkın.',
    Icon: Crown,
  },
  {
    id: 'hero-top',
    title: 'Üst Manşet Slider Banner',
    badge: '1280 × 420 px',
    desc: 'Sayfa açılışında ilk göze çarpan tam genişlikli dönüşümlü manşet vitrini (JPG / PNG / GIF / WEBP).',
    Icon: LayoutGrid,
  },
  {
    id: 'side-towers',
    title: 'Sol & Sağ Sabit Kule Banner',
    badge: '230 × 950 px (2 Alan)',
    desc: 'Sayfa aşağı kaydırılsa bile ekranda sabit kalan çift dikey kule reklam alanı.',
    Icon: Columns2,
  },
  {
    id: 'mid-banner',
    title: 'VIP Altı Geniş Kaydırmalı Banner',
    badge: '1400 × 200 px',
    desc: 'Sponsorlu sunucuların hemen altında yer alan geniş yatay kaydırmalı banner alanı.',
    Icon: Layers,
  },
  {
    id: 'right-panel',
    title: 'Sağ Panel Vitrin & Duyuru',
    badge: 'Sabit Sağ Kolon',
    desc: 'İstatistikler ve sağ kule ile uyumlu yüksek görünürlüklü duyuru ve yönlendirme vitrini.',
    Icon: Megaphone,
  },
  {
    id: 'discord-role',
    title: 'Discord Duyuru & Özel Rol',
    badge: 'Sunucu Sahibi Rolü',
    desc: 'Resmi Discord sunucumuzda duyuru kanalı paylaşımı ve sponsor sunucuya özel sunucu sahibi rolü.',
    Icon: Bell,
  },
];

const SYSTEM_TOGGLES: { key: keyof ServerSystems; label: string }[] = [
  { key: 'simya', label: 'Ejderha Taşı Simyası' },
  { key: 'kusak', label: 'Omuz Kuşağı' },
  { key: 'kemer', label: 'Kemer Sistemi' },
  { key: 'offlineShop', label: 'Çevrimdışı Pazar' },
  { key: 'otoAv', label: 'Otomatik Av' },
  { key: 'lycan', label: 'Lycan Karakteri' },
];

function PromoShowcaseGrid({ discordHref }: { discordHref: string }) {
  return (
    <div className="space-y-4 rounded-2xl border border-[#5865F2]/35 bg-[#5865F2]/[0.06] p-4 sm:p-5 dark:border-[#5865F2]/40 dark:bg-[#5865F2]/10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-[#9a6712] uppercase dark:text-[#f4c861]">
            <Crown className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
            <span>Öne Çıkarma, VIP &amp; Reklam Alanları</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#5c5e68] dark:text-zinc-300">
            Standart sunucu ilanları üyelere tamamen ücretsizdir. VIP vitrin ve banner reklam alanları için yalnızca Discord üzerinden iletişime geçebilirsiniz.
          </p>
        </div>

        <a
          href={discordHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#5865F2] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_4px_14px_rgba(88,101,242,0.34)] transition-all hover:brightness-110"
        >
          <DiscordIcon className="h-4 w-4" />
          <span>Discord Üzerinden İletişime Geç</span>
        </a>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {PROMO_SLOTS.map(({ id, title, badge, desc, Icon }) => (
          <div
            key={id}
            className="flex items-start gap-3 rounded-xl border border-[#dfd9cc] bg-white/90 p-3 dark:border-[#2f323b] dark:bg-[#17191e]"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#d4a13a]/15 text-[#9a6712] dark:text-[#f4c861]">
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-xs font-extrabold text-[#16181d] dark:text-white">
                  {title}
                </span>
                <span className="rounded bg-[#d4a13a]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#9a6712] dark:text-[#f4c861]">
                  {badge}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#5c5e68] dark:text-[#9c9ea8]">
                {desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center text-[11px] font-semibold text-[#5c5e68] dark:text-zinc-300">
        Resmi Discord Daveti:{' '}
        <a
          href={discordHref}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono font-bold text-[#4752c4] underline-offset-2 hover:underline dark:text-[#9eaef5]"
        >
          {discordHref}
        </a>
      </div>
    </div>
  );
}

interface AddServerFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  isModal?: boolean;
}

export function AddServerForm({
  onSuccess,
  onCancel,
  isModal = false,
}: AddServerFormProps) {
  const { addServer } = useServers();
  const { user, isAdmin, openLoginModal, openRegisterModal } = useAuth();
  const content = useSiteConfig();
  const discordHref = content.settings.discordUrl || COMMUNITY_LINKS.discord;

  const pathname = usePathname();
  const router = useRouter();

  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [levelRange, setLevelRange] = useState<LevelRange>('1-105');
  const [type, setType] = useState<ServerType>('Emek');
  const [dateStr, setDateStr] = useState('2026-12-04');
  const [timeStr, setTimeStr] = useState('21:00');
  const [prizePool, setPrizePool] = useState('');
  const [expectedOnline, setExpectedOnline] = useState('');

  const [websiteUrl, setWebsiteUrl] = useState('');
  const [discordUrl, setDiscordUrl] = useState('');
  const [promoVideoUrl, setPromoVideoUrl] = useState('');

  const [systems, setSystems] = useState<ServerSystems>({
    simya: false,
    kusak: true,
    kemer: true,
    offlineShop: true,
    otoAv: false,
    lycan: false,
  });
  const [featuresText, setFeaturesText] = useState('');
  const [description, setDescription] = useState('');

  const [logoUrl, setLogoUrl] = useState('');
  const [logoFileName, setLogoFileName] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [bannerIsVideo, setBannerIsVideo] = useState(false);
  const [bannerInfo, setBannerInfo] = useState('');
  const [designAssets, setDesignAssets] = useState<DesignAssetMeta[]>([]);

  const [publishAsVip, setPublishAsVip] = useState(false);
  const [vipTier, setVipTier] = useState<'ALTIN' | 'EFSANE'>('ALTIN');
  const [mobileSupport, setMobileSupport] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const toggleSystem = (key: keyof ServerSystems) => {
    setSystems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || isSubmitting) return;

    if (!name.trim()) {
      setError('Lütfen sunucu adını girin.');
      return;
    }
    if (!tagline.trim()) {
      setError('Lütfen kısa tanıtım sloganını girin.');
      return;
    }
    if (!dateStr) {
      setError('Lütfen açılış tarihini seçin.');
      return;
    }
    if (promoVideoUrl.trim() && !extractYouTubeVideoId(promoVideoUrl)) {
      setError('Lütfen geçerli bir YouTube tanıtım videosu linki girin (youtube.com veya youtu.be).');
      return;
    }

    const openingIso = `${dateStr}T${timeStr || '21:00'}:00+03:00`;
    const parsedFeatures = featuresText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 6);

    setIsSubmitting(true);
    setError('');
    try {
      const res = await addServer({
        name,
        tagline,
        description: description.trim() || undefined,
        logoUrl: logoUrl || undefined,
        bannerUrl: bannerUrl || undefined,
        bannerIsVideo,
        promoVideoUrl: promoVideoUrl.trim() || undefined,
        designAssets: designAssets.length > 0 ? designAssets : undefined,
        levelRange,
        type,
        openingDate: openingIso,
        isVip: isAdmin && publishAsVip,
        vipTier: isAdmin && publishAsVip ? vipTier : undefined,
        mobileSupport,
        prizePool,
        expectedOnline: expectedOnline.trim() || undefined,
        features: parsedFeatures.length > 0 ? parsedFeatures : undefined,
        systems,
        discordUrl,
        websiteUrl,
        turnstileToken,
      });

      if (!res.ok) {
        setError(res.error ?? 'Sunucu ilanı kaydedilemedi.');
        return;
      }

      setName('');
      setTagline('');
      setDescription('');
      setFeaturesText('');
      setPrizePool('');
      setExpectedOnline('');
      setWebsiteUrl('');
      setDiscordUrl('');
      setPromoVideoUrl('');
      setLogoUrl('');
      setLogoFileName('');
      setBannerUrl('');
      setBannerIsVideo(false);
      setBannerInfo('');
      setDesignAssets([]);
      setMobileSupport(false);
      setPublishAsVip(false);
      setTurnstileToken('');
      setError('');

      onSuccess?.();
      if (pathname !== '/') {
        router.push('/');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputCls =
    'h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3.5 text-sm text-[#16181d] placeholder:text-[#787a84] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:bg-[#121316]';

  if (!user) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#dfd9cc] bg-[#f7f4ed] p-6 text-center dark:border-[#2f323b] dark:bg-[#15161b]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#f4c861] via-[#d4a13a] to-[#e5481d] text-[#141518] shadow">
            <UserPlus className="h-6 w-6" />
          </div>
          <h3 className="mt-3 font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
            Üyelik Oluşturan Herkes Ücretsiz İlan Yükleyebilir
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#5c5e68] dark:text-[#9c9ea8]">
            Giriş yaptıktan veya üye olduktan sonra sunucunuzun açılış bilgilerini, sistemlerini, logosunu ve 468×190 banner görselini ücretsiz yayınlayabilirsiniz.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (isModal) onCancel?.();
                openLoginModal();
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#d8d1c2] bg-white px-4 py-2.5 text-xs font-extrabold text-[#16181d] hover:border-[#d4a13a] dark:border-[#343742] dark:bg-[#1f2127] dark:text-white"
            >
              <LogIn className="h-4 w-4 text-[#c88a1e] dark:text-[#f4c861]" />
              <span>Giriş Yap</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (isModal) onCancel?.();
                openRegisterModal();
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-5 py-2.5 text-xs font-extrabold text-[#141518] shadow-[0_4px_16px_rgba(212,161,58,0.3)] hover:brightness-105"
            >
              <UserPlus className="h-4 w-4" />
              <span>Ücretsiz Üyelik Oluştur</span>
            </button>
          </div>
        </div>

        <PromoShowcaseGrid discordHref={discordHref} />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* 1. Temel Bilgiler */}
      <fieldset className="space-y-4 rounded-2xl border border-[#dfd9cc] bg-white p-4 sm:p-5 dark:border-[#2f323b] dark:bg-[#1a1c22]">
        <legend className="px-2 font-[family-name:var(--font-display)] text-sm font-extrabold text-[#9a6712] dark:text-[#f4c861]">
          1. Temel Bilgiler
        </legend>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="srv-name" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
              Sunucu Adı *
            </label>
            <input
              id="srv-name"
              type="text"
              maxLength={48}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Örn: EjderhaMT2"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="srv-tagline" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
              Kısa Slogan *
            </label>
            <input
              id="srv-tagline"
              type="text"
              maxLength={120}
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Örn: Simyasız 1-105 orta emek, haftalık turnuva."
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="srv-level" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
              Level Aralığı
            </label>
            <select
              id="srv-level"
              value={levelRange}
              onChange={(e) => setLevelRange(e.target.value as LevelRange)}
              className={inputCls}
            >
              {LEVEL_RANGES.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="srv-type" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
              Sunucu Türü
            </label>
            <select
              id="srv-type"
              value={type}
              onChange={(e) => setType(e.target.value as ServerType)}
              className={inputCls}
            >
              {SERVER_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="srv-date" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
              Açılış Tarihi *
            </label>
            <input
              id="srv-date"
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="srv-time" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
              Açılış Saati (TR)
            </label>
            <input
              id="srv-time"
              type="time"
              value={timeStr}
              onChange={(e) => setTimeStr(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="srv-prize" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
              Ödül Havuzu (Opsiyonel)
            </label>
            <input
              id="srv-prize"
              type="text"
              maxLength={40}
              value={prizePool}
              onChange={(e) => setPrizePool(e.target.value)}
              placeholder="Örn: 150.000 TL Ödül"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="srv-online" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
              Kapasite Notu (Opsiyonel)
            </label>
            <input
              id="srv-online"
              type="text"
              maxLength={40}
              value={expectedOnline}
              onChange={(e) => setExpectedOnline(e.target.value)}
              placeholder="Örn: Yüksek Kapasite"
              className={inputCls}
            />
          </div>
        </div>
      </fieldset>

      {/* 2. Bağlantılar & Video */}
      <fieldset className="space-y-4 rounded-2xl border border-[#dfd9cc] bg-white p-4 sm:p-5 dark:border-[#2f323b] dark:bg-[#1a1c22]">
        <legend className="px-2 font-[family-name:var(--font-display)] text-sm font-extrabold text-[#9a6712] dark:text-[#f4c861]">
          2. Bağlantılar &amp; Video
        </legend>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="srv-web" className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#23252b] dark:text-zinc-200">
              <Globe className="h-3.5 w-3.5 text-[#c88a1e] dark:text-[#f4c861]" />
              <span>Resmi Web Sitesi URL (Opsiyonel)</span>
            </label>
            <input
              id="srv-web"
              type="text"
              maxLength={180}
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://sunucunuz.com"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="srv-discord" className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#23252b] dark:text-zinc-200">
              <DiscordIcon className="h-3.5 w-3.5 text-[#5865F2]" />
              <span>Sunucu Discord Linki (Opsiyonel)</span>
            </label>
            <input
              id="srv-discord"
              type="text"
              maxLength={180}
              value={discordUrl}
              onChange={(e) => setDiscordUrl(e.target.value)}
              placeholder="https://discord.gg/..."
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="srv-video"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#23252b] dark:text-zinc-200"
          >
            <Film className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
            <span>Tanıtım Videosu (YouTube Linki — Opsiyonel)</span>
          </label>
          <input
            id="srv-video"
            type="text"
            maxLength={200}
            value={promoVideoUrl}
            onChange={(e) => setPromoVideoUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className={inputCls}
          />
        </div>
      </fieldset>

      {/* 3. Sistemler & Açıklama */}
      <fieldset className="space-y-4 rounded-2xl border border-[#dfd9cc] bg-white p-4 sm:p-5 dark:border-[#2f323b] dark:bg-[#1a1c22]">
        <legend className="px-2 font-[family-name:var(--font-display)] text-sm font-extrabold text-[#9a6712] dark:text-[#f4c861]">
          3. Sistemler &amp; Açıklama
        </legend>

        <div>
          <div className="mb-2 text-xs font-bold text-[#23252b] dark:text-zinc-200">
            Aktif Oyun Sistemleri &amp; Platform
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {SYSTEM_TOGGLES.map(({ key, label }) => (
              <label
                key={key}
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                  systems[key]
                    ? 'border-[#d4a13a] bg-[#d4a13a]/15 text-[#9a6712] dark:border-[#f4c861]/50 dark:text-[#f4c861]'
                    : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#5c5e68] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={systems[key]}
                  onChange={() => toggleSystem(key)}
                  className="h-3.5 w-3.5 accent-[#d4a13a]"
                />
                <span>{label}</span>
              </label>
            ))}
            <label
              className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-colors sm:col-span-3 ${
                mobileSupport
                  ? 'border-sky-500/60 bg-sky-500/15 text-sky-700 dark:border-sky-400/50 dark:text-sky-300'
                  : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#5c5e68] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300'
              }`}
            >
              <input
                type="checkbox"
                checked={mobileSupport}
                onChange={(e) => setMobileSupport(e.target.checked)}
                className="h-3.5 w-3.5 accent-sky-600"
              />
              <Smartphone className="h-3.5 w-3.5 shrink-0" />
              <span>Mobil Uyumlu (Android / iOS İstemci Desteği Var)</span>
            </label>
          </div>
        </div>

        <div>
          <label htmlFor="srv-features" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
            Özellik Etiketleri (Virgülle ayırın, en fazla 6 adet)
          </label>
          <input
            id="srv-features"
            type="text"
            maxLength={220}
            value={featuresText}
            onChange={(e) => setFeaturesText(e.target.value)}
            placeholder="Örn: Eski Tarz Dolunay Drop, Oto Toplama, Lonca Arena"
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="srv-desc" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
            Detaylı Sunucu Açıklaması (Opsiyonel)
          </label>
          <textarea
            id="srv-desc"
            rows={3}
            maxLength={600}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Sunucunuzun oynanış yapısını, drop dengesini, etkinlik takvimini ve oyunculara sunduğu ayrıcalıkları anlatın..."
            className="w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] p-3.5 text-sm text-[#16181d] placeholder:text-[#787a84] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:bg-[#121316]"
          />
        </div>
      </fieldset>

      {/* 4. Logo, Banner & Tasarım Dosyaları */}
      <DesignFilesUploader
        entityLabel="Sunucu"
        logoPreviewUrl={logoUrl}
        logoFileName={logoFileName}
        onLogoChange={(dataUrl, fileName) => {
          setLogoUrl(dataUrl);
          setLogoFileName(fileName);
        }}
        bannerPreviewUrl={bannerUrl}
        bannerIsVideo={bannerIsVideo}
        bannerInfo={bannerInfo}
        onBannerChange={(url, isVideo, info) => {
          setBannerUrl(url);
          setBannerIsVideo(isVideo);
          setBannerInfo(info ?? '');
        }}
        designFiles={designAssets}
        onDesignFilesChange={setDesignAssets}
      />

      {/* Admin-Only VIP Option */}
      {isAdmin && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d4a13a]/45 bg-[#d4a13a]/12 p-3.5 dark:border-[#f4c861]/35 dark:bg-[#d4a13a]/15">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-extrabold text-[#9a6712] dark:text-[#f4c861]">
            <input
              type="checkbox"
              checked={publishAsVip}
              onChange={(e) => setPublishAsVip(e.target.checked)}
              className="h-4 w-4 accent-[#d4a13a]"
            />
            <Sparkles className="h-4 w-4" />
            <span>Yönetici Seçeneği: VIP olarak yayınla</span>
          </label>

          {publishAsVip && (
            <select
              value={vipTier}
              onChange={(e) => setVipTier(e.target.value as 'ALTIN' | 'EFSANE')}
              aria-label="VIP Seviyesi"
              className="h-9 rounded-lg border border-[#d4a13a]/50 bg-white px-3 text-xs font-bold text-[#16181d] dark:border-[#f4c861]/40 dark:bg-[#15161b] dark:text-zinc-100"
            >
              <option value="ALTIN">ALTIN VIP</option>
              <option value="EFSANE">EFSANE VIP</option>
            </select>
          )}
        </div>
      )}

      {/* 5. Öne Çıkarma & VIP Reklam Alanları (Discord) */}
      <PromoShowcaseGrid discordHref={discordHref} />

      {!isAdmin && (
        <div className="rounded-xl border border-[#d4a13a]/35 bg-[#d4a13a]/10 px-4 py-2.5 text-xs font-semibold text-[#9a6712] dark:border-[#f4c861]/30 dark:bg-[#d4a13a]/12 dark:text-[#f4c861]">
          Standart ilanlar spam ve güvenlik kontrolü amacıyla yönetici onayından sonra canlı takvimde yayınlanır.
        </div>
      )}

      <TurnstileWidget onToken={setTurnstileToken} />

      <div className="flex items-center justify-end gap-2.5 border-t border-[#ece8df] pt-4 dark:border-[#2f323b]">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-4 py-2.5 text-xs font-bold text-[#23252b] hover:bg-[#e7e2d7] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            İptal
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-5 py-2.5 text-xs font-extrabold text-[#141518] shadow-[0_4px_16px_rgba(212,161,58,0.3)] hover:brightness-105 disabled:opacity-60 sm:text-sm"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>
            {isSubmitting
              ? 'Gönderiliyor...'
              : isAdmin && publishAsVip
                ? 'VIP Sunucuyu Yayınla'
                : 'Ücretsiz İlanı Gönder'}
          </span>
        </button>
      </div>
    </form>
  );
}
