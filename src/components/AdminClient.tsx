'use client';

import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Bell,
  BookOpen,
  CheckCircle2,
  Clock,
  Crown,
  ImagePlus,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  MessageSquare,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Server,
  Shield,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Swords,
  ThumbsUp,
  Trash2,
  Tv,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useGuilds } from '@/context/GuildContext';
import { useServers, useSiteConfig } from '@/context/ServerContext';
import { GUIDES_DATA } from '@/data/guides';
import { GUILD_STYLES, KINGDOMS, RECRUIT_STATUSES } from '@/data/guilds';
import { formatOpeningDateTr, LEVEL_RANGES, SERVER_TYPES } from '@/data/servers';
import { optimizeBannerMediaFile } from '@/lib/mediaOptimizer';
import { isSafeBannerUrl, isSafeLogoUrl, validateLogoImageFile } from '@/lib/security';
import {
  AdBannerItem,
  AdSlotOverride,
  AUTO_STAT_OPTIONS,
  AutoStatKey,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_SETTINGS,
  DEFAULT_STATS,
  getEffectiveSlotBanners,
  isVideoMediaUrl,
  newAdBannerId,
  newNotificationId,
  newStatId,
  SiteSettings,
  SiteStat,
} from '@/lib/siteContent';
import { uploadMediaFileToServer } from '@/lib/uploadMedia';
import {
  GuildItem,
  Kingdom,
  LevelRange,
  ListingStatus,
  RecruitStatus,
  ServerItem,
  ServerPopulation,
  ServerSystems,
  ServerType,
  SiteNotification,
  UserRole,
} from '@/types/server';
import { AdminCommunityTab } from './AdminCommunityTab';
import { StatsWidget, useStatCounts } from './StatsWidget';

async function uploadOptimizedBanner(
  file: File
): Promise<{ ok: true; url: string; isVideo: boolean } | { ok: false; error: string }> {
  const res = await optimizeBannerMediaFile(file);
  if (!res.ok || !res.url) {
    return { ok: false, error: res.error ?? 'Dosya doğrulanamadı.' };
  }
  let targetFile: File = file;
  if (!res.isVideo && res.url.startsWith('data:image/webp')) {
    try {
      const fetched = await fetch(res.url);
      const blob = await fetched.blob();
      const base = file.name.replace(/\.[^.]+$/, '') || 'banner';
      targetFile = new File([blob], `${base}.webp`, { type: 'image/webp' });
    } catch {
      targetFile = file;
    }
  } else if (res.isVideo && res.url.startsWith('blob:')) {
    URL.revokeObjectURL(res.url);
  }
  return uploadMediaFileToServer(targetFile);
}

type AdminTab = 'overview' | 'servers' | 'guilds' | 'engage' | 'stats' | 'ads' | 'community';

const VALID_TABS: AdminTab[] = [
  'overview',
  'servers',
  'guilds',
  'engage',
  'stats',
  'ads',
  'community',
];

const INPUT_CLS =
  'h-9 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3 text-xs text-[#16181d] placeholder:text-[#787a84] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:placeholder:text-zinc-500';

const SYSTEM_LABELS: { key: keyof ServerSystems; label: string }[] = [
  { key: 'simya', label: 'Simya' },
  { key: 'kusak', label: 'Kuşak' },
  { key: 'kemer', label: 'Kemer' },
  { key: 'offlineShop', label: 'Çevrimdışı Pazar' },
  { key: 'otoAv', label: 'Oto Av' },
  { key: 'lycan', label: 'Lycan' },
];

const AD_SLOT_META: {
  key: keyof SiteSettings['ads'];
  title: string;
  spec: string;
}[] = [
  { key: 'heroTop', title: 'Anasayfa Üst Manşet Slider', spec: '1280 × 420 px' },
  { key: 'leftTower', title: 'Sol Sabit Kule Alanı', spec: '230 × 950 px' },
  { key: 'rightTower', title: 'Sağ Sabit Kule Alanı', spec: '230 × 950 px' },
  { key: 'midBanner', title: 'VIP Altı Kaydırmalı Banner', spec: '1400 × 200 px' },
];

function toDateAndTimeTr(iso: string): { date: string; time: string } {
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return { date: '2026-12-04', time: '21:00' };
  const dateParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(ts);
  const timeParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Istanbul',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(ts);
  return { date: dateParts, time: timeParts };
}

/* ------------------------------------------------------------------ */
/* Giriş Kapısı                                                        */
/* ------------------------------------------------------------------ */

function AdminLoginGate() {
  const { user, login, logout } = useAuth();
  const { showToast } = useServers();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError('');
    try {
      const res = await login(username, password);
      if (!res.ok) {
        setError(res.error ?? 'Giriş yapılamadı.');
        return;
      }
      if (res.user?.role !== 'Yönetici' && username.trim().toLowerCase() !== 'serverarsivi') {
        setError('Bu hesap yönetici yetkisine sahip değil.');
        return;
      }
      setPassword('');
      showToast('Yönetici paneline hoş geldiniz.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="relative overflow-hidden rounded-2xl border border-[#dfd9cc] bg-white p-6 shadow-[0_18px_46px_rgba(20,18,14,0.12)] dark:border-[#2f323b] dark:bg-[#1f2127] dark:shadow-[0_18px_46px_rgba(0,0,0,0.55)]">
        <div className="sa-forge-gradient pointer-events-none absolute inset-x-0 top-0 h-1" />

        <div className="flex items-center gap-3 border-b border-[#ece8df] pb-4 dark:border-[#2f323b]">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#f4c861] via-[#d4a13a] to-[#e5481d] text-[#141518] shadow">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-xl font-extrabold text-[#16181d] dark:text-white">
              Yönetici Paneli Girişi
            </h1>
            <p className="text-xs font-medium text-[#5c5e68] dark:text-[#9c9ea8]">
              Site ayarları ve ilan yönetimi için yönetici girişi gerekir.
            </p>
          </div>
        </div>

        {user && (
          <div className="mt-4 space-y-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-300">
            <p className="font-semibold">
              Şu anda <strong>{user.username}</strong> ({user.role}) hesabıyla oturum açıksınız. Yönetim paneli yalnızca yönetici hesabına açıktır.
            </p>
            <button
              type="button"
              onClick={() => {
                logout();
                showToast('Oturum kapatıldı.');
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-500/50 bg-white px-3 py-1.5 font-extrabold text-[#9a6712] dark:bg-[#15161b] dark:text-[#f4c861]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Çıkış Yap ve Yönetici Girişi Yap</span>
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="admin-user" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
              Yönetici Kullanıcı Adı
            </label>
            <input
              id="admin-user"
              type="text"
              autoComplete="username"
              maxLength={64}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Kullanıcı adı"
              className={INPUT_CLS}
            />
          </div>

          <div>
            <label htmlFor="admin-pass" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
              Şifre
            </label>
            <input
              id="admin-pass"
              type="password"
              autoComplete="current-password"
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              className={INPUT_CLS}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] py-2.5 text-xs font-extrabold text-[#141518] shadow hover:brightness-105 disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{isSubmitting ? 'Doğrulanıyor...' : 'Yönetim Paneline Gir'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sunucu Düzenleme Formu                                              */
/* ------------------------------------------------------------------ */

function ServerEditorForm({
  server,
  onSave,
  onClose,
}: {
  server: ServerItem;
  onSave: (slug: string, patch: Partial<ServerItem>) => Promise<void> | void;
  onClose: () => void;
}) {
  const { showToast } = useServers();
  const initialDt = toDateAndTimeTr(server.openingDate);

  const [name, setName] = useState(server.name);
  const [tagline, setTagline] = useState(server.tagline);
  const [description, setDescription] = useState(server.description);
  const [levelRange, setLevelRange] = useState<LevelRange>(server.levelRange);
  const [type, setType] = useState<ServerType>(server.type);
  const [dateStr, setDateStr] = useState(initialDt.date);
  const [timeStr, setTimeStr] = useState(initialDt.time);
  const [isVip, setIsVip] = useState(server.isVip);
  const [vipTier, setVipTier] = useState<'ALTIN' | 'EFSANE'>(server.vipTier ?? 'ALTIN');
  const [mobileSupport, setMobileSupport] = useState(Boolean(server.mobileSupport));
  const [population, setPopulation] = useState<ServerPopulation | ''>(server.population ?? '');
  const [listingStatus, setListingStatus] = useState<ListingStatus>(server.status ?? 'approved');
  const [prizePool, setPrizePool] = useState(server.prizePool ?? '');
  const [expectedOnline, setExpectedOnline] = useState(server.expectedOnline);
  const [featuresText, setFeaturesText] = useState(server.features.join(', '));
  const [systems, setSystems] = useState<ServerSystems>(server.systems);
  const [logoUrl, setLogoUrl] = useState(server.logoUrl ?? '');
  const [bannerUrl, setBannerUrl] = useState(server.bannerUrl ?? '');
  const [bannerIsVideo, setBannerIsVideo] = useState(Boolean(server.bannerIsVideo));
  const [promoVideoUrl, setPromoVideoUrl] = useState(server.promoVideoUrl ?? '');
  const [websiteUrl, setWebsiteUrl] = useState(server.websiteUrl);
  const [discordUrl, setDiscordUrl] = useState(server.discordUrl);
  const [likes, setLikes] = useState(String(server.likes));
  const [clicks, setClicks] = useState(String(server.clicks));
  const [views, setViews] = useState(String(server.views));
  const [ratingAvg, setRatingAvg] = useState(String(server.ratingAvg));

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const check = validateLogoImageFile(file);
    if (!check.ok) {
      showToast(check.error ?? 'Logo yüklenemedi.');
      return;
    }
    const uploaded = await uploadMediaFileToServer(file);
    if (!uploaded.ok) {
      showToast(uploaded.error);
      return;
    }
    setLogoUrl(uploaded.url);
    showToast('Logo sunucuya yüklendi.');
  };

  const handleBannerUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const uploaded = await uploadOptimizedBanner(file);
    if (!uploaded.ok) {
      showToast(uploaded.error);
      return;
    }
    setBannerUrl(uploaded.url);
    setBannerIsVideo(uploaded.isVideo);
    showToast('Banner sunucuya yüklendi.');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const openingIso = `${dateStr}T${timeStr || '21:00'}:00+03:00`;
    await onSave(server.slug, {
      name,
      tagline,
      description,
      levelRange,
      type,
      openingDate: openingIso,
      isVip,
      vipTier: isVip ? vipTier : undefined,
      mobileSupport,
      population: population || undefined,
      status: listingStatus,
      prizePool,
      expectedOnline,
      features: featuresText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 6),
      systems,
      logoUrl,
      bannerUrl,
      bannerIsVideo,
      promoVideoUrl,
      websiteUrl,
      discordUrl,
      likes: Math.max(0, Number(likes) || 0),
      clicks: Math.max(0, Number(clicks) || 0),
      views: Math.max(0, Number(views) || 0),
      ratingAvg: Math.max(0, Math.min(5, Number(ratingAvg) || 0)),
    });
    showToast(`"${name}" sunucu ilanı güncellendi.`);
    onClose();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border-2 border-[#d4a13a]/60 bg-white p-5 shadow-lg dark:border-[#f4c861]/45 dark:bg-[#1f2127]"
    >
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#ece8df] pb-3 dark:border-[#2f323b]">
        <h3 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
          Sunucu Düzenle: <span className="text-[#9a6712] dark:text-[#f4c861]">{server.name}</span>
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-lg border border-[#d8d1c2] p-1 text-[#5c5e68] hover:text-[#16181d] dark:border-[#343742] dark:text-zinc-400 dark:hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Sunucu Adı</label>
          <input type="text" maxLength={48} value={name} onChange={(e) => setName(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Slogan</label>
          <input type="text" maxLength={120} value={tagline} onChange={(e) => setTagline(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Ödül Havuzu</label>
          <input type="text" maxLength={40} value={prizePool} onChange={(e) => setPrizePool(e.target.value)} className={INPUT_CLS} />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Level</label>
          <select value={levelRange} onChange={(e) => setLevelRange(e.target.value as LevelRange)} className={INPUT_CLS}>
            {LEVEL_RANGES.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Tür</label>
          <select value={type} onChange={(e) => setType(e.target.value as ServerType)} className={INPUT_CLS}>
            {SERVER_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Kapasite Notu</label>
          <input type="text" maxLength={40} value={expectedOnline} onChange={(e) => setExpectedOnline(e.target.value)} className={INPUT_CLS} />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Açılış Tarihi</label>
          <input type="date" value={dateStr} onChange={(e) => setDateStr(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Açılış Saati (TR)</label>
          <input type="time" value={timeStr} onChange={(e) => setTimeStr(e.target.value)} className={INPUT_CLS} />
        </div>
        <div className="flex items-end gap-2">
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-[#d4a13a]/45 bg-[#d4a13a]/12 px-3 text-xs font-extrabold text-[#9a6712] dark:text-[#f4c861]">
            <input type="checkbox" checked={isVip} onChange={(e) => setIsVip(e.target.checked)} className="accent-[#d4a13a]" />
            <span>VIP Vitrin</span>
          </label>
          {isVip && (
            <select value={vipTier} onChange={(e) => setVipTier(e.target.value as 'ALTIN' | 'EFSANE')} className={`${INPUT_CLS} flex-1`}>
              <option value="ALTIN">ALTIN</option>
              <option value="EFSANE">EFSANE</option>
            </select>
          )}
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Web Sitesi URL</label>
          <input type="text" maxLength={180} value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Discord URL</label>
          <input type="text" maxLength={180} value={discordUrl} onChange={(e) => setDiscordUrl(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">YouTube Video URL</label>
          <input type="text" maxLength={200} value={promoVideoUrl} onChange={(e) => setPromoVideoUrl(e.target.value)} className={INPUT_CLS} />
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Logo URL veya Yükle</label>
              <div className="flex gap-1.5">
                <input type="text" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="/logos/servers/..." className={INPUT_CLS} />
                <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-2.5 text-xs font-bold text-[#9a6712] dark:border-[#343742] dark:bg-[#15161b] dark:text-[#f4c861]">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="sr-only" />
                </label>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">468×190 Banner URL veya Yükle</label>
              <div className="flex gap-1.5">
                <input type="text" value={bannerUrl} onChange={(e) => setBannerUrl(e.target.value)} placeholder="/banners/servers/..." className={INPUT_CLS} />
                <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-2.5 text-xs font-bold text-[#9a6712] dark:border-[#343742] dark:bg-[#15161b] dark:text-[#f4c861]">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <input type="file" accept="image/*,video/mp4,video/webm" onChange={handleBannerUpload} className="sr-only" />
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <div className="mb-1 text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Sistemler</div>
          <div className="flex flex-wrap gap-2">
            {SYSTEM_LABELS.map(({ key, label }) => (
              <label key={key} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#d8d1c2] bg-[#f6f4ef] px-2.5 py-1 text-xs font-bold dark:border-[#343742] dark:bg-[#15161b]">
                <input
                  type="checkbox"
                  checked={systems[key]}
                  onChange={() => setSystems((p) => ({ ...p, [key]: !p[key] }))}
                  className="accent-[#d4a13a]"
                />
                <span>{label}</span>
              </label>
            ))}
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-sky-500/45 bg-sky-500/12 px-2.5 py-1 text-xs font-bold text-sky-700 dark:text-sky-300">
              <input
                type="checkbox"
                checked={mobileSupport}
                onChange={(e) => setMobileSupport(e.target.checked)}
                className="accent-sky-600"
              />
              <Smartphone className="h-3.5 w-3.5" />
              <span>Mobil Uyumlu</span>
            </label>
            <select
              value={population}
              onChange={(e) => setPopulation(e.target.value as ServerPopulation | '')}
              aria-label="Aktif Doluluk Durumu"
              className="h-8 rounded-lg border border-[#d8d1c2] bg-white px-2 text-xs font-bold dark:border-[#343742] dark:bg-[#15161b]"
            >
              <option value="">Doluluk: Belirtilmedi</option>
              <option value="dolu">Aktif • Dolu</option>
              <option value="aktif">Aktif Pazar</option>
              <option value="sakin">Sakin</option>
              <option value="kapandi">Kapandı</option>
            </select>
            <select
              value={listingStatus}
              onChange={(e) => setListingStatus(e.target.value as ListingStatus)}
              aria-label="İlan Onay Durumu"
              className="h-8 rounded-lg border border-[#d8d1c2] bg-white px-2 text-xs font-bold dark:border-[#343742] dark:bg-[#15161b]"
            >
              <option value="approved">Durum: Onaylı (Yayında)</option>
              <option value="pending">Durum: Onay Bekliyor</option>
              <option value="rejected">Durum: Reddedildi</option>
            </select>
          </div>
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Özellik Etiketleri (virgülle)</label>
          <input type="text" value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} className={INPUT_CLS} />
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Açıklama</label>
          <textarea
            rows={2}
            maxLength={600}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] p-2.5 text-xs text-[#16181d] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Beğeni (Temel)</label>
          <input type="number" min={0} value={likes} onChange={(e) => setLikes(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Ziyaret (Temel)</label>
          <input type="number" min={0} value={clicks} onChange={(e) => setClicks(e.target.value)} className={INPUT_CLS} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Görüntülenme</label>
            <input type="number" min={0} value={views} onChange={(e) => setViews(e.target.value)} className={INPUT_CLS} />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Puan (0-5)</label>
            <input type="number" min={0} max={5} step="0.1" value={ratingAvg} onChange={(e) => setRatingAvg(e.target.value)} className={INPUT_CLS} />
          </div>
        </div>
      </div>

      <div className="mt-4 flex justify-end gap-2 border-t border-[#ece8df] pt-3 dark:border-[#2f323b]">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-4 py-2 text-xs font-bold dark:border-[#343742] dark:bg-[#15161b]"
        >
          İptal
        </button>
        <button
          type="submit"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] to-[#d4a13a] px-4 py-2 text-xs font-extrabold text-[#141518]"
        >
          <Save className="h-3.5 w-3.5" />
          <span>Değişiklikleri Kaydet</span>
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Lonca Düzenleme Formu                                               */
/* ------------------------------------------------------------------ */

function GuildEditorForm({
  guild,
  onSave,
  onClose,
}: {
  guild: GuildItem;
  onSave: (id: string, patch: Partial<GuildItem>) => Promise<void> | void;
  onClose: () => void;
}) {
  const { showToast } = useServers();
  const [name, setName] = useState(guild.name);
  const [kingdom, setKingdom] = useState<Kingdom>(guild.kingdom);
  const [leader, setLeader] = useState(guild.leader);
  const [targetServer, setTargetServer] = useState(guild.targetServer);
  const [serverStyle, setServerStyle] = useState<LevelRange | "WS'lik">(guild.serverStyle);
  const [recruitStatus, setRecruitStatus] = useState<RecruitStatus>(guild.recruitStatus);
  const [foundedYear, setFoundedYear] = useState(guild.foundedYear);
  const [description, setDescription] = useState(guild.description);
  const [requirementsText, setRequirementsText] = useState(guild.requirements.join(', '));
  const [achievementsText, setAchievementsText] = useState(guild.achievements.join(', '));
  const [logoUrl, setLogoUrl] = useState(guild.logoUrl ?? '');
  const [promoVideoUrl, setPromoVideoUrl] = useState(guild.promoVideoUrl ?? '');
  const [discordUrl, setDiscordUrl] = useState(guild.discordUrl);
  const [isFeatured, setIsFeatured] = useState(Boolean(guild.isFeatured));
  const [listingStatus, setListingStatus] = useState<ListingStatus>(guild.status ?? 'approved');

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const check = validateLogoImageFile(file);
    if (!check.ok) {
      showToast(check.error ?? 'Logo yüklenemedi.');
      return;
    }
    const uploaded = await uploadMediaFileToServer(file);
    if (!uploaded.ok) {
      showToast(uploaded.error);
      return;
    }
    setLogoUrl(uploaded.url);
    showToast('Lonca logosu sunucuya yüklendi.');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSave(guild.id, {
      name,
      kingdom,
      leader,
      targetServer,
      serverStyle,
      recruitStatus,
      foundedYear,
      description,
      requirements: requirementsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 6),
      achievements: achievementsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 6),
      logoUrl,
      promoVideoUrl,
      discordUrl,
      isFeatured,
      status: listingStatus,
    });
    showToast(`"${name}" loncası güncellendi.`);
    onClose();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border-2 border-[#d4a13a]/60 bg-white p-5 shadow-lg dark:border-[#f4c861]/45 dark:bg-[#1f2127]"
    >
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#ece8df] pb-3 dark:border-[#2f323b]">
        <h3 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
          Lonca Düzenle: <span className="text-[#9a6712] dark:text-[#f4c861]">{guild.name}</span>
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-lg border border-[#d8d1c2] p-1 text-[#5c5e68] hover:text-[#16181d] dark:border-[#343742] dark:text-zinc-400 dark:hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Lonca Adı</label>
          <input type="text" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Lider</label>
          <input type="text" maxLength={32} value={leader} onChange={(e) => setLeader(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Hedef Sunucu</label>
          <input type="text" maxLength={48} value={targetServer} onChange={(e) => setTargetServer(e.target.value)} className={INPUT_CLS} />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Krallık</label>
          <select value={kingdom} onChange={(e) => setKingdom(e.target.value as Kingdom)} className={INPUT_CLS}>
            {KINGDOMS.map((k) => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Oyun Tarzı</label>
          <select value={serverStyle} onChange={(e) => setServerStyle(e.target.value as LevelRange | "WS'lik")} className={INPUT_CLS}>
            {GUILD_STYLES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Alım Durumu</label>
          <select value={recruitStatus} onChange={(e) => setRecruitStatus(e.target.value as RecruitStatus)} className={INPUT_CLS}>
            {RECRUIT_STATUSES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Kuruluş Yılı</label>
          <input type="text" maxLength={8} value={foundedYear} onChange={(e) => setFoundedYear(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Discord URL</label>
          <input type="text" maxLength={180} value={discordUrl} onChange={(e) => setDiscordUrl(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">YouTube Video URL</label>
          <input type="text" maxLength={200} value={promoVideoUrl} onChange={(e) => setPromoVideoUrl(e.target.value)} className={INPUT_CLS} />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Logo URL veya Yükle</label>
          <div className="flex gap-1.5">
            <input type="text" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} className={INPUT_CLS} />
            <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-2.5 text-xs font-bold text-[#9a6712] dark:border-[#343742] dark:bg-[#15161b] dark:text-[#f4c861]">
              <ImagePlus className="h-3.5 w-3.5" />
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="sr-only" />
            </label>
          </div>
        </div>
        <div className="flex items-end gap-2">
          <label className="inline-flex h-9 flex-1 cursor-pointer items-center gap-2 rounded-xl border border-[#d4a13a]/45 bg-[#d4a13a]/12 px-3 text-xs font-extrabold text-[#9a6712] dark:text-[#f4c861]">
            <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="accent-[#d4a13a]" />
            <span>Öne Çıkan</span>
          </label>
          <select
            value={listingStatus}
            onChange={(e) => setListingStatus(e.target.value as ListingStatus)}
            aria-label="Lonca Onay Durumu"
            className="h-9 rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-2 text-xs font-bold dark:border-[#343742] dark:bg-[#15161b]"
          >
            <option value="approved">Onaylı</option>
            <option value="pending">Bekliyor</option>
            <option value="rejected">Red</option>
          </select>
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Katılım Şartları (virgülle)</label>
          <input type="text" value={requirementsText} onChange={(e) => setRequirementsText(e.target.value)} className={INPUT_CLS} />
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Başarılar (virgülle)</label>
          <input type="text" value={achievementsText} onChange={(e) => setAchievementsText(e.target.value)} className={INPUT_CLS} />
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <label className="mb-1 block text-[11px] font-bold text-[#5c5e68] dark:text-zinc-300">Açıklama</label>
          <textarea
            rows={2}
            maxLength={400}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] p-2.5 text-xs text-[#16181d] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
          />
        </div>
      </div>

      <div className="mt-4 flex justify-end gap-2 border-t border-[#ece8df] pt-3 dark:border-[#2f323b]">
        <button type="button" onClick={onClose} className="cursor-pointer rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-4 py-2 text-xs font-bold dark:border-[#343742] dark:bg-[#15161b]">
          İptal
        </button>
        <button type="submit" className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] to-[#d4a13a] px-4 py-2 text-xs font-extrabold text-[#141518]">
          <Save className="h-3.5 w-3.5" />
          <span>Kaydet</span>
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* İstatistikler & Reklam Sekme Bileşenleri                            */
/* ------------------------------------------------------------------ */

function StatsEditorPanel({
  initialTitle,
  initialStats,
  onSave,
  onResetDefault,
}: {
  initialTitle: string;
  initialStats: SiteStat[];
  onSave: (title: string, stats: SiteStat[]) => void;
  onResetDefault: () => void;
}) {
  const [statsTitle, setStatsTitle] = useState(initialTitle);
  const [statsDraft, setStatsDraft] = useState<SiteStat[]>(initialStats);

  const zeroManualStats = () => {
    setStatsDraft((prev) =>
      prev.map((row) => (row.auto ? { ...row, value: '' } : { ...row, value: '0' }))
    );
  };

  const moveStat = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= statsDraft.length) return;
    const copy = statsDraft.slice();
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setStatsDraft(copy);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-4 rounded-2xl border border-[#dfd9cc] bg-white p-5 dark:border-[#2f323b] dark:bg-[#1f2127]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
            Sağ Panel İstatistikleri Düzenleyicisi
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={zeroManualStats}
              className="cursor-pointer rounded-lg border border-[#d8d1c2] bg-[#f6f4ef] px-2.5 py-1.5 text-xs font-bold dark:border-[#343742] dark:bg-[#15161b]"
            >
              Tüm Manuel Değerleri 0 Yap
            </button>
            <button
              type="button"
              onClick={onResetDefault}
              className="cursor-pointer rounded-lg border border-[#d8d1c2] bg-[#f6f4ef] px-2.5 py-1.5 text-xs font-bold dark:border-[#343742] dark:bg-[#15161b]"
            >
              Varsayılana Dön
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
            Widget Başlığı
          </label>
          <input
            type="text"
            maxLength={32}
            value={statsTitle}
            onChange={(e) => setStatsTitle(e.target.value)}
            className={INPUT_CLS}
          />
        </div>

        <div className="space-y-2.5">
          {statsDraft.map((row, idx) => (
            <div
              key={row.id}
              className="grid grid-cols-1 gap-2 rounded-xl border border-[#dfd9cc] bg-[#f7f4ed] p-3 sm:grid-cols-[1fr_170px_130px_auto] dark:border-[#2f323b] dark:bg-[#15161b]"
            >
              <input
                type="text"
                maxLength={32}
                value={row.label}
                onChange={(e) =>
                  setStatsDraft((p) =>
                    p.map((item) => (item.id === row.id ? { ...item, label: e.target.value } : item))
                  )
                }
                placeholder="Etiket (ör. Günlük Ziyaret)"
                aria-label="İstatistik etiketi"
                className={INPUT_CLS}
              />

              <select
                value={row.auto ?? 'manual'}
                aria-label="Kaynak türü"
                onChange={(e) => {
                  const val = e.target.value;
                  setStatsDraft((p) =>
                    p.map((item) =>
                      item.id === row.id
                        ? { ...item, auto: val === 'manual' ? undefined : (val as AutoStatKey) }
                        : item
                    )
                  );
                }}
                className={INPUT_CLS}
              >
                <option value="manual">Manuel Değer</option>
                {AUTO_STAT_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    Oto: {opt.label}
                  </option>
                ))}
              </select>

              <input
                type="text"
                maxLength={24}
                value={row.value}
                onChange={(e) =>
                  setStatsDraft((p) =>
                    p.map((item) => (item.id === row.id ? { ...item, value: e.target.value } : item))
                  )
                }
                placeholder={row.auto ? 'Otomatik (veya ez)' : '0'}
                aria-label="İstatistik değeri"
                className={`${INPUT_CLS} font-mono`}
              />

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveStat(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Yukarı taşı"
                  className="inline-flex h-9 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#d8d1c2] bg-white disabled:opacity-40 dark:border-[#343742] dark:bg-[#1f2127]"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveStat(idx, 1)}
                  disabled={idx === statsDraft.length - 1}
                  aria-label="Aşağı taşı"
                  className="inline-flex h-9 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#d8d1c2] bg-white disabled:opacity-40 dark:border-[#343742] dark:bg-[#1f2127]"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setStatsDraft((p) => p.filter((item) => item.id !== row.id))}
                  aria-label="Satırı sil"
                  className="inline-flex h-9 w-8 cursor-pointer items-center justify-center rounded-lg border border-rose-500/35 bg-rose-500/10 text-rose-600 dark:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <button
            type="button"
            onClick={() =>
              setStatsDraft((p) =>
                p.length >= 12 ? p : [...p, { id: newStatId(), label: 'Yeni Sayaç', value: '0' }]
              )
            }
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#d4a13a]/45 bg-[#d4a13a]/12 px-3.5 py-2 text-xs font-extrabold text-[#9a6712] dark:text-[#f4c861]"
          >
            <Plus className="h-4 w-4" />
            <span>Satır Ekle</span>
          </button>

          <button
            type="button"
            onClick={() => onSave(statsTitle, statsDraft)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] to-[#d4a13a] px-5 py-2 text-xs font-extrabold text-[#141518]"
          >
            <Save className="h-4 w-4" />
            <span>İstatistikleri Kaydet</span>
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div className="text-xs font-bold text-[#5c5e68] uppercase dark:text-zinc-400">
          Canlı Önizleme (Kayıtlı)
        </div>
        <StatsWidget />
      </div>
    </div>
  );
}

function normalizeSettingsForDraft(settings: SiteSettings): SiteSettings {
  const hydrateSlot = (slot: AdSlotOverride): AdSlotOverride => {
    const banners = getEffectiveSlotBanners(slot);
    return {
      ...slot,
      banners,
      imageUrl: banners[0]?.imageUrl ?? '',
    };
  };
  return {
    ...settings,
    ads: {
      heroTop: hydrateSlot(settings.ads.heroTop),
      leftTower: hydrateSlot(settings.ads.leftTower),
      rightTower: hydrateSlot(settings.ads.rightTower),
      midBanner: hydrateSlot(settings.ads.midBanner),
    },
  };
}

function AdsSettingsPanel({
  initialSettings,
  initialNotifications,
  onSave,
  onReset,
  showToast,
}: {
  initialSettings: SiteSettings;
  initialNotifications: SiteNotification[];
  onSave: (settings: SiteSettings, notifications: SiteNotification[]) => Promise<void> | void;
  onReset: () => Promise<void> | void;
  showToast: (msg: string) => void;
}) {
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(() =>
    normalizeSettingsForDraft(initialSettings)
  );
  const [notifDraft, setNotifDraft] = useState<SiteNotification[]>(initialNotifications);
  const [newBannerUrls, setNewBannerUrls] = useState<Record<keyof SiteSettings['ads'], string>>({
    heroTop: '',
    leftTower: '',
    rightTower: '',
    midBanner: '',
  });
  const [uploadingSlot, setUploadingSlot] = useState<keyof SiteSettings['ads'] | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [newBadge, setNewBadge] = useState('Duyuru');
  const [newHref, setNewHref] = useState('');

  const updateAdSlot = (key: keyof SiteSettings['ads'], patch: Partial<AdSlotOverride>) => {
    setSettingsDraft((prev) => ({
      ...prev,
      ads: {
        ...prev.ads,
        [key]: { ...prev.ads[key], ...patch },
      },
    }));
  };

  const updateSlotBanners = (
    key: keyof SiteSettings['ads'],
    updater: (current: AdBannerItem[]) => AdBannerItem[]
  ) => {
    setSettingsDraft((prev) => {
      const slot = prev.ads[key];
      const nextBanners = updater(slot.banners).slice(0, 15);
      return {
        ...prev,
        ads: {
          ...prev.ads,
          [key]: {
            ...slot,
            banners: nextBanners,
            imageUrl: nextBanners[0]?.imageUrl ?? '',
          },
        },
      };
    });
  };

  const handleAdImagesUpload = async (
    key: keyof SiteSettings['ads'],
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    const existingCount = settingsDraft.ads[key].banners.length;
    const remaining = Math.max(0, 15 - existingCount);
    if (remaining === 0) {
      showToast('Bu reklam alanına en fazla 15 banner ekleyebilirsiniz.');
      return;
    }

    setUploadingSlot(key);
    const added: AdBannerItem[] = [];
    try {
      for (const file of files.slice(0, remaining)) {
        const uploaded = await uploadOptimizedBanner(file);
        if (!uploaded.ok) {
          showToast(uploaded.error);
          continue;
        }
        added.push({
          id: newAdBannerId(),
          imageUrl: uploaded.url,
          targetUrl: '',
          title: '',
        });
      }
      if (added.length > 0) {
        updateSlotBanners(key, (curr) => [...curr, ...added]);
        showToast(
          added.length === 1
            ? 'Banner yüklendi. Yayınlamak için "Ayarları Kaydet" butonuna tıklayın.'
            : `${added.length} banner yüklendi. Yayınlamak için "Ayarları Kaydet" butonuna tıklayın.`
        );
      }
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleAddBannerByUrl = (key: keyof SiteSettings['ads']) => {
    const raw = (newBannerUrls[key] ?? '').trim();
    if (!raw || (!isSafeBannerUrl(raw) && !isSafeLogoUrl(raw))) {
      showToast('Geçerli bir görsel/video URL girin (https://..., /uploads/... veya /banners/...).');
      return;
    }
    if (settingsDraft.ads[key].banners.length >= 15) {
      showToast('Bu reklam alanına en fazla 15 banner ekleyebilirsiniz.');
      return;
    }
    updateSlotBanners(key, (curr) => [
      ...curr,
      {
        id: newAdBannerId(),
        imageUrl: raw,
        targetUrl: '',
        title: '',
      },
    ]);
    setNewBannerUrls((prev) => ({ ...prev, [key]: '' }));
    showToast('Banner listeye eklendi. Yayınlamak için "Ayarları Kaydet" butonuna tıklayın.');
  };

  const moveSlotBanner = (key: keyof SiteSettings['ads'], index: number, dir: -1 | 1) => {
    updateSlotBanners(key, (curr) => {
      const target = index + dir;
      if (target < 0 || target >= curr.length) return curr;
      const copy = [...curr];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const patchSlotBanner = (
    key: keyof SiteSettings['ads'],
    bannerId: string,
    patch: Partial<AdBannerItem>
  ) => {
    updateSlotBanners(key, (curr) =>
      curr.map((b) => (b.id === bannerId ? { ...b, ...patch } : b))
    );
  };

  const removeSlotBanner = (key: keyof SiteSettings['ads'], bannerId: string) => {
    updateSlotBanners(key, (curr) => curr.filter((b) => b.id !== bannerId));
  };

  const addNotificationItem = () => {
    if (!newTitle.trim() || !newMessage.trim()) {
      showToast('Bildirim başlığı ve mesajı gereklidir.');
      return;
    }
    const nowTr = new Intl.DateTimeFormat('tr-TR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
    setNotifDraft((prev) => [
      {
        id: newNotificationId(),
        title: newTitle.trim().slice(0, 80),
        message: newMessage.trim().slice(0, 220),
        badge: newBadge.trim() || 'Duyuru',
        href: newHref.trim() || undefined,
        createdAt: nowTr,
        active: true,
      },
      ...prev,
    ]);
    setNewTitle('');
    setNewMessage('');
    setNewHref('');
  };

  return (
    <div className="space-y-5 rounded-2xl border border-[#dfd9cc] bg-white p-5 dark:border-[#2f323b] dark:bg-[#1f2127]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ece8df] pb-3 dark:border-[#2f323b]">
        <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
          Site, Reklam Alanları &amp; Bildirim Kontrolü
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void onReset()}
            className="cursor-pointer rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3 py-2 text-xs font-bold dark:border-[#343742] dark:bg-[#15161b]"
          >
            Varsayılana Dön
          </button>
          <button
            type="button"
            onClick={() => void onSave(settingsDraft, notifDraft)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] to-[#d4a13a] px-4 py-2 text-xs font-extrabold text-[#141518]"
          >
            <Save className="h-4 w-4" />
            <span>Ayarları Kaydet</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
            Site Geneli Discord Davet Linki
          </label>
          <input
            type="text"
            maxLength={180}
            value={settingsDraft.discordUrl}
            onChange={(e) => setSettingsDraft((p) => ({ ...p, discordUrl: e.target.value }))}
            className={INPUT_CLS}
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-xs font-bold text-[#23252b] dark:text-zinc-200">
              Üst Duyuru Bandı
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#9a6712] dark:text-[#f4c861]">
              <input
                type="checkbox"
                checked={settingsDraft.announcementEnabled}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, announcementEnabled: e.target.checked }))
                }
                className="accent-[#d4a13a]"
              />
              <span>Aktif</span>
            </label>
          </div>
          <input
            type="text"
            maxLength={240}
            value={settingsDraft.announcementText}
            onChange={(e) =>
              setSettingsDraft((p) => ({ ...p, announcementText: e.target.value }))
            }
            placeholder="Anasayfa üstünde görünecek duyuru metni..."
            className={INPUT_CLS}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {AD_SLOT_META.map(({ key, title, spec }) => {
          const slot = settingsDraft.ads[key];
          const banners = slot.banners;
          const isTower = key === 'leftTower' || key === 'rightTower';
          const isUploading = uploadingSlot === key;
          return (
            <div
              key={key}
              className="flex flex-col justify-between space-y-3 rounded-xl border border-[#dfd9cc] bg-[#f7f4ed] p-4 dark:border-[#2f323b] dark:bg-[#15161b]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-[#16181d] dark:text-white">
                        {title}
                      </span>
                      <span className="rounded-md border border-[#d4a13a]/40 bg-[#d4a13a]/15 px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#9a6712] dark:text-[#f4c861]">
                        {banners.length} Banner
                      </span>
                    </div>
                    <div className="font-mono text-[11px] font-bold text-[#9a6712] dark:text-[#f4c861]">
                      Ölçü: {spec}
                    </div>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#d8d1c2] bg-white px-2.5 py-1 text-xs font-bold dark:border-[#343742] dark:bg-[#1f2127]">
                    <input
                      type="checkbox"
                      checked={slot.enabled}
                      onChange={(e) => updateAdSlot(key, { enabled: e.target.checked })}
                      className="accent-[#d4a13a]"
                    />
                    <span>Görünür</span>
                  </label>
                </div>

                {/* Çoklu Banner Listesi */}
                <div className="space-y-2 rounded-xl border border-[#e3ddd1] bg-white/80 p-3 dark:border-[#2b2e37] dark:bg-[#1b1d24]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold tracking-wide text-[#23252b] uppercase dark:text-zinc-200">
                      Yüklü Bannerlar ({banners.length}/15)
                    </span>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#f4c861] to-[#d4a13a] px-2.5 py-1 text-[11px] font-extrabold text-[#141518] transition-all hover:brightness-105">
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>{isUploading ? 'Yükleniyor...' : 'Banner Yükle (Çoklu)'}</span>
                      <input
                        type="file"
                        multiple
                        disabled={isUploading}
                        accept="image/*,video/mp4,video/webm"
                        onChange={(e) => handleAdImagesUpload(key, e)}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  {banners.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-[#d8d1c2] px-3 py-2.5 text-[11px] text-[#5c5e68] dark:border-[#343742] dark:text-zinc-400">
                      Henüz banner eklenmedi (varsayılan reklam davet alanı görünür). Birden fazla banner eklerseniz otomatik kaydırmalı olarak döner.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {banners.map((banner, idx) => (
                        <div
                          key={banner.id}
                          className="flex flex-col gap-2 rounded-xl border border-[#dfd9cc] bg-[#f8f6f0] p-2.5 dark:border-[#2f323b] dark:bg-[#14151a]"
                        >
                          <div className="flex items-start gap-2.5">
                            <div
                              className={`relative shrink-0 overflow-hidden rounded-lg border border-[#d8d1c2] bg-[#121318] dark:border-[#343742] ${
                                isTower ? 'h-16 w-10' : 'h-12 w-24'
                              }`}
                            >
                              {isVideoMediaUrl(banner.imageUrl) ? (
                                <video
                                  src={banner.imageUrl}
                                  muted
                                  loop
                                  playsInline
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={banner.imageUrl}
                                  alt={banner.title || `${title} banner ${idx + 1}`}
                                  className="h-full w-full object-cover"
                                />
                              )}
                            </div>

                            <div className="min-w-0 flex-1 space-y-1.5">
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="font-mono text-[10px] font-extrabold text-[#9a6712] dark:text-[#f4c861]">
                                  Banner #{idx + 1}
                                </span>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => moveSlotBanner(key, idx, -1)}
                                    disabled={idx === 0}
                                    aria-label={`Banner ${idx + 1} yukarı taşı`}
                                    className="cursor-pointer rounded-md border border-[#d8d1c2] bg-white p-1 text-[#23252b] disabled:opacity-35 dark:border-[#343742] dark:bg-[#1f2127] dark:text-zinc-200"
                                  >
                                    <ArrowUp className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => moveSlotBanner(key, idx, 1)}
                                    disabled={idx === banners.length - 1}
                                    aria-label={`Banner ${idx + 1} aşağı taşı`}
                                    className="cursor-pointer rounded-md border border-[#d8d1c2] bg-white p-1 text-[#23252b] disabled:opacity-35 dark:border-[#343742] dark:bg-[#1f2127] dark:text-zinc-200"
                                  >
                                    <ArrowDown className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => removeSlotBanner(key, banner.id)}
                                    aria-label={`Banner ${idx + 1} sil`}
                                    className="cursor-pointer rounded-md border border-rose-500/35 bg-rose-500/10 p-1 text-rose-600 dark:text-rose-300"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>

                              <input
                                type="text"
                                maxLength={180}
                                value={banner.targetUrl}
                                onChange={(e) =>
                                  patchSlotBanner(key, banner.id, { targetUrl: e.target.value })
                                }
                                placeholder="Tıklama linki (https://... veya /sunucu/...)"
                                className={INPUT_CLS}
                              />
                              <input
                                type="text"
                                maxLength={80}
                                value={banner.title}
                                onChange={(e) =>
                                  patchSlotBanner(key, banner.id, { title: e.target.value })
                                }
                                placeholder="Açıklama / Alt metin (opsiyonel)"
                                className={INPUT_CLS}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* URL ile Yeni Banner Ekle */}
                  <div className="flex gap-1.5 pt-1">
                    <input
                      type="text"
                      value={newBannerUrls[key] ?? ''}
                      onChange={(e) =>
                        setNewBannerUrls((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddBannerByUrl(key);
                        }
                      }}
                      placeholder="Görsel/Video URL ile yeni banner ekle..."
                      className={INPUT_CLS}
                    />
                    <button
                      type="button"
                      onClick={() => handleAddBannerByUrl(key)}
                      className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#d4a13a]/50 bg-white px-3 text-xs font-extrabold text-[#9a6712] hover:bg-[#d4a13a]/10 dark:border-[#343742] dark:bg-[#1f2127] dark:text-[#f4c861]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Ekle</span>
                    </button>
                  </div>
                </div>

                {/* /reklam Müsaitlik & Fiyat Notu */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <select
                    value={slot.availability ?? 'available'}
                    onChange={(e) =>
                      updateAdSlot(key, {
                        availability: e.target.value === 'booked' ? 'booked' : 'available',
                      })
                    }
                    aria-label={`${title} müsaitlik durumu`}
                    className={INPUT_CLS}
                  >
                    <option value="available">Durum: Müsait (/reklam)</option>
                    <option value="booked">Durum: Dolu (/reklam)</option>
                  </select>
                  <input
                    type="text"
                    maxLength={80}
                    value={slot.priceNote ?? ''}
                    onChange={(e) => updateAdSlot(key, { priceNote: e.target.value })}
                    placeholder="Ücret / rezervasyon notu (Discord)"
                    className={INPUT_CLS}
                  />
                </div>

                {/* Boş Alan / Varsayılan Metin Ayarları */}
                <details className="rounded-xl border border-[#e3ddd1] bg-white/60 px-3 py-2 dark:border-[#2b2e37] dark:bg-[#1b1d24]/60">
                  <summary className="cursor-pointer text-[11px] font-bold text-[#5c5e68] select-none dark:text-zinc-300">
                    Boş Alan Varsayılan Başlık &amp; Link Ayarları (Opsiyonel)
                  </summary>
                  <div className="mt-2.5 space-y-2">
                    <input
                      type="text"
                      maxLength={80}
                      value={slot.title}
                      onChange={(e) => updateAdSlot(key, { title: e.target.value })}
                      placeholder="Özel başlık (boşsa varsayılan vitrin)"
                      className={INPUT_CLS}
                    />
                    <input
                      type="text"
                      maxLength={220}
                      value={slot.subtitle}
                      onChange={(e) => updateAdSlot(key, { subtitle: e.target.value })}
                      placeholder="Özel alt açıklama (opsiyonel)"
                      className={INPUT_CLS}
                    />
                    <input
                      type="text"
                      maxLength={180}
                      value={slot.targetUrl}
                      onChange={(e) => updateAdSlot(key, { targetUrl: e.target.value })}
                      placeholder="Varsayılan tıklama linki (boşsa Discord)"
                      className={INPUT_CLS}
                    />
                  </div>
                </details>
              </div>
            </div>
          );
        })}
      </div>

      {/* Site Bildirimleri (Zil Menüsü) Yönetimi */}
      <div className="space-y-3 rounded-xl border border-[#dfd9cc] bg-[#f7f4ed] p-4 dark:border-[#2f323b] dark:bg-[#15161b]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#16181d] dark:text-white">
            <Bell className="h-4 w-4 text-[#d4a13a]" />
            <span>Üst Bildirim Zili Duyuruları ({notifDraft.length})</span>
          </div>
          <span className="text-[11px] font-semibold text-[#5c5e68] dark:text-zinc-400">
            Eklediğiniz veya düzenlediğiniz bildirimler yukarıdaki &quot;Ayarları Kaydet&quot; butonuyla yayınlanır.
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
          <input
            type="text"
            maxLength={80}
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Bildirim başlığı..."
            className={INPUT_CLS}
          />
          <input
            type="text"
            maxLength={220}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Kısa mesaj..."
            className={`${INPUT_CLS} sm:col-span-2`}
          />
          <div className="flex gap-1.5">
            <select
              value={newBadge}
              onChange={(e) => setNewBadge(e.target.value)}
              className={INPUT_CLS}
            >
              <option value="Duyuru">Duyuru</option>
              <option value="Açılış">Açılış</option>
              <option value="Reklam">Reklam</option>
              <option value="Rehber">Rehber</option>
            </select>
            <button
              type="button"
              onClick={addNotificationItem}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-gradient-to-r from-[#f4c861] to-[#d4a13a] px-3 text-xs font-extrabold text-[#141518]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Ekle</span>
            </button>
          </div>
        </div>
        <input
          type="text"
          maxLength={140}
          value={newHref}
          onChange={(e) => setNewHref(e.target.value)}
          placeholder="Hedef link (opsiyonel, ör. /sunucu/aresmt2 veya /reklam)"
          className={INPUT_CLS}
        />

        <div className="space-y-2 pt-1">
          {notifDraft.map((n) => (
            <div
              key={n.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dfd9cc] bg-white px-3 py-2 dark:border-[#2f323b] dark:bg-[#1f2127]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#16181d] dark:text-white">
                  <span>{n.title}</span>
                  <span className="font-mono text-[10px] font-semibold text-[#5c5e68] dark:text-zinc-400">
                    ({n.createdAt})
                  </span>
                </div>
                <p className="truncate text-[11px] text-[#5c5e68] dark:text-zinc-300">{n.message}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#d8d1c2] px-2 py-1 text-[11px] font-bold dark:border-[#343742]">
                  <input
                    type="checkbox"
                    checked={n.active !== false}
                    onChange={(e) =>
                      setNotifDraft((prev) =>
                        prev.map((item) =>
                          item.id === n.id ? { ...item, active: e.target.checked } : item
                        )
                      )
                    }
                    className="accent-[#d4a13a]"
                  />
                  <span>Aktif</span>
                </label>
                <button
                  type="button"
                  onClick={() => setNotifDraft((prev) => prev.filter((item) => item.id !== n.id))}
                  aria-label="Bildirimi sil"
                  className="inline-flex cursor-pointer items-center rounded-lg border border-rose-500/35 bg-rose-500/10 p-1.5 text-rose-600 dark:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Ana Yönetici Paneli                                                 */
/* ------------------------------------------------------------------ */

export function AdminClient() {
  const { user, isAdmin, accounts, adminSetUserRole, adminVerifyUser, adminDeleteUser, logout } =
    useAuth();
  const {
    servers,
    allReviews,
    totalLikesCount,
    totalReviewsCount,
    openAddModal,
    updateServer,
    removeServer,
    adminDeleteReview,
    adminResetAllInteractions,
    saveAdminConfig,
    showToast,
  } = useServers();
  const { guilds, openAddGuildModal, updateGuild, removeGuild } = useGuilds();

  const content = useSiteConfig();
  const counts = useStatCounts();
  const searchParams = useSearchParams();

  const paramTab = searchParams.get('tab');
  const paramEdit = searchParams.get('edit');
  const urlTab =
    paramTab && VALID_TABS.includes(paramTab as AdminTab) ? (paramTab as AdminTab) : null;

  const [tabOverride, setTabOverride] = useState<AdminTab | null>(null);
  const [serverQuery, setServerQuery] = useState('');
  const [serverVipFilter, setServerVipFilter] = useState<'ALL' | 'VIP' | 'STD' | 'PENDING'>('ALL');
  const [editingServerOverride, setEditingServerOverride] = useState<string | null | undefined>(
    undefined
  );
  const [confirmDeleteServer, setConfirmDeleteServer] = useState<string | null>(null);

  const [guildQuery, setGuildQuery] = useState('');
  const [editingGuildOverride, setEditingGuildOverride] = useState<string | null | undefined>(
    undefined
  );
  const [confirmDeleteGuild, setConfirmDeleteGuild] = useState<string | null>(null);
  const [confirmResetStats, setConfirmResetStats] = useState(false);
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<string | null>(null);

  const pendingServers = useMemo(
    () => servers.filter((s) => s.status === 'pending'),
    [servers]
  );
  const pendingGuilds = useMemo(
    () => guilds.filter((g) => g.status === 'pending'),
    [guilds]
  );
  const pendingTotal = pendingServers.length + pendingGuilds.length;

  const activeTab = tabOverride ?? urlTab ?? 'overview';
  const editingServerSlug =
    editingServerOverride !== undefined
      ? editingServerOverride
      : urlTab !== 'guilds'
        ? paramEdit
        : null;
  const editingGuildId =
    editingGuildOverride !== undefined
      ? editingGuildOverride
      : urlTab === 'guilds'
        ? paramEdit
        : null;

  const filteredServers = useMemo(() => {
    const q = serverQuery.trim().toLowerCase();
    return servers.filter((s) => {
      if (serverVipFilter === 'PENDING' && s.status !== 'pending') return false;
      if (serverVipFilter === 'VIP' && !s.isVip) return false;
      if (serverVipFilter === 'STD' && s.isVip) return false;
      if (q && !`${s.name} ${s.slug} ${s.levelRange} ${s.type}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [servers, serverQuery, serverVipFilter]);

  const filteredGuilds = useMemo(() => {
    const q = guildQuery.trim().toLowerCase();
    return guilds.filter(
      (g) => !q || `${g.name} ${g.leader} ${g.kingdom} ${g.targetServer}`.toLowerCase().includes(q)
    );
  }, [guilds, guildQuery]);

  if (!isAdmin) {
    return <AdminLoginGate />;
  }

  const editingServer = editingServerSlug
    ? servers.find((s) => s.slug === editingServerSlug) ?? null
    : null;
  const editingGuild = editingGuildId
    ? guilds.find((g) => g.id === editingGuildId) ?? null
    : null;

  const saveStatsConfig = async (title: string, statsRows: SiteStat[]) => {
    const cleanRows = statsRows.filter((r) => r.label.trim().length > 0);
    const ok = await saveAdminConfig({
      statsTitle: title.trim() || 'İstatistikler',
      stats: cleanRows,
    });
    showToast(ok ? 'Sağ panel istatistikleri güncellendi!' : 'Ayarlar kaydedilemedi.');
  };

  const resetDefaultStats = async () => {
    const ok = await saveAdminConfig({
      statsTitle: 'İstatistikler',
      stats: DEFAULT_STATS,
    });
    showToast(ok ? 'İstatistikler varsayılanlara döndürüldü.' : 'İşlem başarısız.');
  };

  const saveSettings = async (nextSettings: SiteSettings, nextNotifs: SiteNotification[]) => {
    const ok = await saveAdminConfig({
      settings: nextSettings,
      notifications: nextNotifs,
    });
    showToast(ok ? 'Site, reklam ve bildirim ayarları kaydedildi!' : 'Ayarlar kaydedilemedi.');
  };

  const resetSettings = async () => {
    const ok = await saveAdminConfig({
      settings: DEFAULT_SETTINGS,
      notifications: DEFAULT_NOTIFICATIONS,
    });
    showToast(ok ? 'Reklam ve bildirim ayarları sıfırlandı.' : 'İşlem başarısız.');
  };

  const tabs: { id: AdminTab; label: string; Icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Genel Bakış', Icon: LayoutDashboard },
    { id: 'servers', label: `Sunucular (${servers.length})`, Icon: Server },
    { id: 'guilds', label: `Loncalar (${guilds.length})`, Icon: Swords },
    { id: 'engage', label: 'Yayıncı & Çekiliş', Icon: Tv },
    { id: 'stats', label: 'İstatistikler', Icon: BarChart3 },
    { id: 'ads', label: 'Reklam & Site', Icon: Megaphone },
    { id: 'community', label: `Yorum & Üyeler (${allReviews.length})`, Icon: Users },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-6 flex flex-col gap-3 rounded-2xl border border-[#dec996] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-[#d4a13a]/40 dark:bg-[#1a1c22]">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#f4c861] via-[#d4a13a] to-[#e5481d] text-[#141518] shadow">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold tracking-wider text-[#9a6712] uppercase dark:text-[#f4c861]">
              <span>Yönetici Oturumu: {user?.username}</span>
            </div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#16181d] sm:text-3xl dark:text-white">
              ServerArşiv <span className="sa-heading-gradient">Yönetim Paneli</span>
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3.5 py-2 text-xs font-bold text-[#23252b] hover:border-[#d4a13a] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200"
          >
            Siteye Dön
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              showToast('Yönetici çıkış yaptı.');
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-600 dark:text-rose-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Çıkış Yap</span>
          </button>
        </div>
      </header>

      {/* Tabs */}
      <nav aria-label="Yönetim sekmeleri" className="mb-6 flex flex-wrap gap-2">
        {tabs.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTabOverride(id)}
              aria-pressed={active}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition-colors ${
                active
                  ? 'border-[#c48e24] bg-gradient-to-r from-[#f4c861] to-[#d4a13a] text-[#141518] shadow'
                  : 'border-[#dfd9cc] bg-white text-[#23252b] hover:border-[#d4a13a] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* TAB 1: GENEL BAKIŞ */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {pendingTotal > 0 && (
            <section className="rounded-2xl border-2 border-amber-500/50 bg-amber-500/10 p-5 dark:border-amber-400/40 dark:bg-amber-500/12">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-extrabold text-amber-800 dark:text-amber-300">
                  <Clock className="h-4 w-4" />
                  <span>Onay Bekleyen İlanlar ({pendingTotal})</span>
                </div>
                <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-200/80">
                  Onayladığınız ilanlar anında ana listede yayınlanır.
                </span>
              </div>

              <div className="space-y-2">
                {pendingServers.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dfd9cc] bg-white px-4 py-2.5 dark:border-[#2f323b] dark:bg-[#1f2127]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-[#16181d] dark:text-white">
                        <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-800 dark:text-amber-300">
                          SUNUCU
                        </span>
                        <span>{s.name}</span>
                        <span className="font-mono text-[11px] font-semibold text-[#5c5e68] dark:text-zinc-400">
                          {s.levelRange} • {s.type}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#5c5e68] dark:text-zinc-400">
                        {s.tagline}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          await updateServer(s.slug, { status: 'approved' });
                          showToast(`"${s.name}" onaylandı ve yayınlandı!`);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white hover:brightness-110"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Onayla &amp; Yayınla</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await updateServer(s.slug, { status: 'rejected' });
                          showToast(`"${s.name}" reddedildi.`);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-xs font-bold text-rose-700 dark:text-rose-300"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Reddet</span>
                      </button>
                    </div>
                  </div>
                ))}

                {pendingGuilds.map((g) => (
                  <div
                    key={g.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dfd9cc] bg-white px-4 py-2.5 dark:border-[#2f323b] dark:bg-[#1f2127]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-[#16181d] dark:text-white">
                        <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-800 dark:text-amber-300">
                          LONCA
                        </span>
                        <span>{g.name}</span>
                        <span className="font-mono text-[11px] font-semibold text-[#5c5e68] dark:text-zinc-400">
                          {g.kingdom} • Hedef: {g.targetServer}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#5c5e68] dark:text-zinc-400">
                        Lider: {g.leader}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          await updateGuild(g.id, { status: 'approved' });
                          showToast(`"${g.name}" loncası onaylandı!`);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white hover:brightness-110"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Onayla &amp; Yayınla</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await updateGuild(g.id, { status: 'rejected' });
                          showToast(`"${g.name}" loncası reddedildi.`);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-xs font-bold text-rose-700 dark:text-rose-300"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Reddet</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {[
              { label: 'Toplam Sunucu', value: servers.length, Icon: Server },
              { label: 'VIP Sunucu', value: counts.vipServers, Icon: Crown },
              { label: 'Loncalar', value: guilds.length, Icon: Swords },
              { label: 'Rehberler', value: GUIDES_DATA.length, Icon: BookOpen },
              { label: 'Kayıtlı Üye', value: counts.members, Icon: Users },
              { label: 'Yorumlar', value: totalReviewsCount, Icon: MessageSquare },
              { label: 'Toplam Beğeni', value: totalLikesCount, Icon: ThumbsUp },
            ].map(({ label, value, Icon }) => (
              <div
                key={label}
                className="rounded-2xl border border-[#dfd9cc] bg-white p-4 dark:border-[#2f323b] dark:bg-[#1f2127]"
              >
                <Icon className="h-4 w-4 text-[#c88a1e] dark:text-[#f4c861]" />
                <div className="mt-2 font-mono text-2xl font-extrabold text-[#16181d] dark:text-white">
                  {value.toLocaleString('tr-TR')}
                </div>
                <div className="text-[11px] font-semibold text-[#5c5e68] dark:text-[#9c9ea8]">{label}</div>
              </div>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div className="space-y-4 rounded-2xl border border-[#dfd9cc] bg-white p-5 dark:border-[#2f323b] dark:bg-[#1f2127]">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
                Hızlı Yönetim İşlemleri
              </h2>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] to-[#d4a13a] px-4 py-2 text-xs font-extrabold text-[#141518]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Sunucu Ekle</span>
                </button>
                <button
                  type="button"
                  onClick={openAddGuildModal}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#d4a13a]/45 bg-[#d4a13a]/12 px-4 py-2 text-xs font-extrabold text-[#9a6712] dark:text-[#f4c861]"
                >
                  <Shield className="h-4 w-4" />
                  <span>Lonca Ekle</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTabOverride('stats')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-4 py-2 text-xs font-bold dark:border-[#343742] dark:bg-[#15161b]"
                >
                  <BarChart3 className="h-4 w-4" />
                  <span>İstatistikleri Düzenle</span>
                </button>
              </div>

              <div className="border-t border-[#ece8df] pt-4 dark:border-[#2f323b]">
                <div className="text-xs font-bold text-[#16181d] dark:text-white">
                  Sayaç Sıfırlama
                </div>
                <p className="mt-1 text-xs text-[#5c5e68] dark:text-[#9c9ea8]">
                  Tüm sunucu beğeni, ziyaret, görüntülenme, puan ve kullanıcı yorumlarını 0&apos;a döndürür.
                </p>
                {!confirmResetStats ? (
                  <button
                    type="button"
                    onClick={() => setConfirmResetStats(true)}
                    className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-700 dark:text-rose-300"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Tüm Beğeni / Ziyaret / Yorumları Sıfırla (0)</span>
                  </button>
                ) : (
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-rose-600 dark:text-rose-300">Emin misiniz?</span>
                    <button
                      type="button"
                      onClick={() => {
                        adminResetAllInteractions();
                        setConfirmResetStats(false);
                        showToast('Tüm beğeni, tıklama, görüntülenme ve yorumlar sıfırlandı.');
                      }}
                      className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-extrabold text-white"
                    >
                      Evet, Sıfırla
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetStats(false)}
                      className="cursor-pointer rounded-lg border border-[#d8d1c2] px-3 py-1.5 text-xs font-bold dark:border-[#343742]"
                    >
                      Vazgeç
                    </button>
                  </div>
                )}
              </div>
            </div>

            <StatsWidget />
          </div>
        </div>
      )}

      {/* TAB 2: SUNUCULAR */}
      {activeTab === 'servers' && (
        <div className="space-y-5">
          {editingServer && (
            <ServerEditorForm
              key={editingServer.slug}
              server={editingServer}
              onSave={updateServer}
              onClose={() => setEditingServerOverride(null)}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dfd9cc] bg-white p-4 dark:border-[#2f323b] dark:bg-[#1f2127]">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={serverQuery}
                onChange={(e) => setServerQuery(e.target.value)}
                placeholder="Sunucu ara..."
                className="h-9 w-56 rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3 text-xs dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
              />
              {(['ALL', 'VIP', 'STD', 'PENDING'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setServerVipFilter(f)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
                    serverVipFilter === f
                      ? 'border-[#d4a13a] bg-[#d4a13a]/20 text-[#9a6712] dark:text-[#f4c861]'
                      : 'border-[#d8d1c2] bg-[#f6f4ef] dark:border-[#343742] dark:bg-[#15161b]'
                  }`}
                >
                  {f === 'ALL'
                    ? 'Tümü'
                    : f === 'VIP'
                      ? 'Sadece VIP'
                      : f === 'STD'
                        ? 'Standart'
                        : `Onay Bekleyen (${pendingServers.length})`}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] to-[#d4a13a] px-3.5 py-2 text-xs font-extrabold text-[#141518]"
            >
              <Plus className="h-4 w-4" />
              <span>Yeni Sunucu Ekle</span>
            </button>
          </div>

          <div className="space-y-2">
            {filteredServers.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dfd9cc] bg-white px-4 py-3 dark:border-[#2f323b] dark:bg-[#1f2127]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-[family-name:var(--font-display)] text-base font-extrabold text-[#16181d] dark:text-white">
                      {s.name}
                    </span>
                    {s.status === 'pending' && (
                      <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-extrabold text-amber-800 dark:text-amber-300">
                        ONAY BEKLİYOR
                      </span>
                    )}
                    {s.status === 'rejected' && (
                      <span className="rounded bg-rose-500/20 px-2 py-0.5 text-[10px] font-extrabold text-rose-700 dark:text-rose-300">
                        REDDEDİLDİ
                      </span>
                    )}
                    {s.isVip && (
                      <span className="rounded bg-[#d4a13a]/20 px-2 py-0.5 text-[10px] font-extrabold text-[#9a6712] dark:text-[#f4c861]">
                        VIP {s.vipTier ?? 'ALTIN'}
                      </span>
                    )}
                    <span className="rounded bg-[#f6f4ef] px-2 py-0.5 font-mono text-[11px] font-bold dark:bg-[#15161b]">
                      {s.levelRange} • {s.type}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-[#5c5e68] dark:text-[#9c9ea8]">
                    Açılış: {formatOpeningDateTr(s.openingDate)} • {s.tagline}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {s.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={async () => {
                          await updateServer(s.slug, { status: 'approved' });
                          showToast(`"${s.name}" onaylandı ve yayınlandı!`);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-extrabold text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Onayla</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await updateServer(s.slug, { status: 'rejected' });
                          showToast(`"${s.name}" reddedildi.`);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-xs font-bold text-rose-700 dark:text-rose-300"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Reddet</span>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      await updateServer(s.slug, { isVip: !s.isVip, vipTier: !s.isVip ? 'ALTIN' : undefined });
                      showToast(`"${s.name}" ${!s.isVip ? 'VIP vitrine taşındı.' : 'standart listeye alındı.'}`);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-2.5 py-1.5 text-xs font-bold text-[#9a6712] dark:text-[#f4c861]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{s.isVip ? 'VIP Kaldır' : 'VIP Yap'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingServerOverride(s.slug)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#d8d1c2] bg-[#f6f4ef] px-2.5 py-1.5 text-xs font-bold dark:border-[#343742] dark:bg-[#15161b]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Düzenle</span>
                  </button>
                  {confirmDeleteServer === s.slug ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          removeServer(s.slug);
                          if (editingServerSlug === s.slug) setEditingServerOverride(null);
                          setConfirmDeleteServer(null);
                          showToast(`"${s.name}" silindi.`);
                        }}
                        className="cursor-pointer rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-extrabold text-white"
                      >
                        Silmeyi Onayla
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteServer(null)}
                        className="cursor-pointer rounded-lg border border-[#d8d1c2] px-2 py-1.5 text-xs font-bold dark:border-[#343742]"
                      >
                        İptal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteServer(s.slug)}
                      aria-label={`${s.name} sil`}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1.5 text-xs font-bold text-rose-600 dark:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Sil</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: LONCALAR */}
      {activeTab === 'guilds' && (
        <div className="space-y-5">
          {editingGuild && (
            <GuildEditorForm
              key={editingGuild.id}
              guild={editingGuild}
              onSave={updateGuild}
              onClose={() => setEditingGuildOverride(null)}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dfd9cc] bg-white p-4 dark:border-[#2f323b] dark:bg-[#1f2127]">
            <input
              type="search"
              value={guildQuery}
              onChange={(e) => setGuildQuery(e.target.value)}
              placeholder="Lonca ara..."
              className="h-9 w-60 rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3 text-xs dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
            />
            <button
              type="button"
              onClick={openAddGuildModal}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] to-[#d4a13a] px-3.5 py-2 text-xs font-extrabold text-[#141518]"
            >
              <Plus className="h-4 w-4" />
              <span>Yeni Lonca Ekle</span>
            </button>
          </div>

          <div className="space-y-2">
            {filteredGuilds.map((g) => (
              <div
                key={g.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dfd9cc] bg-white px-4 py-3 dark:border-[#2f323b] dark:bg-[#1f2127]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-[family-name:var(--font-display)] text-base font-extrabold text-[#16181d] dark:text-white">
                      {g.name}
                    </span>
                    <span className="rounded bg-[#f6f4ef] px-2 py-0.5 text-[11px] font-bold dark:bg-[#15161b]">
                      {g.kingdom} • {g.serverStyle} • {g.recruitStatus}
                    </span>
                    {g.status === 'pending' && (
                      <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-extrabold text-amber-800 dark:text-amber-300">
                        ONAY BEKLİYOR
                      </span>
                    )}
                    {g.isFeatured && (
                      <span className="rounded bg-[#d4a13a]/20 px-2 py-0.5 text-[10px] font-extrabold text-[#9a6712] dark:text-[#f4c861]">
                        ÖNE ÇIKAN
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-xs text-[#5c5e68] dark:text-[#9c9ea8]">
                    Lider: {g.leader} • Hedef: {g.targetServer}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {g.status === 'pending' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await updateGuild(g.id, { status: 'approved' });
                        showToast(`"${g.name}" loncası onaylandı!`);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-extrabold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Onayla</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      updateGuild(g.id, { isFeatured: !g.isFeatured });
                      showToast(`"${g.name}" güncellendi.`);
                    }}
                    className="cursor-pointer rounded-lg border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-2.5 py-1.5 text-xs font-bold text-[#9a6712] dark:text-[#f4c861]"
                  >
                    {g.isFeatured ? 'Öne Çıkarmayı Kaldır' : 'Öne Çıkar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingGuildOverride(g.id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#d8d1c2] bg-[#f6f4ef] px-2.5 py-1.5 text-xs font-bold dark:border-[#343742] dark:bg-[#15161b]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Düzenle</span>
                  </button>
                  {confirmDeleteGuild === g.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          removeGuild(g.id);
                          if (editingGuildId === g.id) setEditingGuildOverride(null);
                          setConfirmDeleteGuild(null);
                          showToast(`"${g.name}" silindi.`);
                        }}
                        className="cursor-pointer rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-extrabold text-white"
                      >
                        Onayla
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteGuild(null)}
                        className="cursor-pointer rounded-lg border border-[#d8d1c2] px-2 py-1.5 text-xs font-bold dark:border-[#343742]"
                      >
                        İptal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteGuild(g.id)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1.5 text-xs font-bold text-rose-600 dark:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Sil</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: YAYINCI, ÇEKİLİŞ & EKİP PANOSU */}
      {activeTab === 'engage' && <AdminCommunityTab />}

      {/* TAB 4: İSTATİSTİKLER */}
      {activeTab === 'stats' && (
        <StatsEditorPanel
          key={`${content.statsTitle}-${JSON.stringify(content.stats)}`}
          initialTitle={content.statsTitle}
          initialStats={content.stats}
          onSave={saveStatsConfig}
          onResetDefault={resetDefaultStats}
        />
      )}

      {/* TAB 5: REKLAM & SİTE */}
      {activeTab === 'ads' && (
        <AdsSettingsPanel
          key={`${JSON.stringify(content.settings)}-${JSON.stringify(content.notifications)}`}
          initialSettings={content.settings}
          initialNotifications={content.notifications}
          onSave={saveSettings}
          onReset={resetSettings}
          showToast={showToast}
        />
      )}

      {/* TAB 6: YORUMLAR & ÜYELER */}
      {activeTab === 'community' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#dfd9cc] bg-white p-5 dark:border-[#2f323b] dark:bg-[#1f2127]">
            <h2 className="mb-3 font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
              Yorum Moderasyonu ({allReviews.length})
            </h2>
            {allReviews.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#dfd9cc] p-4 text-center text-xs text-[#5c5e68] dark:border-[#2f323b] dark:text-[#9c9ea8]">
                Henüz sunucu yorumu bulunmuyor.
              </p>
            ) : (
              <div className="space-y-2.5">
                {allReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#dfd9cc] bg-[#f7f4ed] p-3 dark:border-[#2f323b] dark:bg-[#15161b]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                        <span className="text-[#16181d] dark:text-white">{rev.authorName}</span>
                        <span className="font-mono text-[#9a6712] dark:text-[#f4c861]">
                          ★ {rev.rating}/5
                        </span>
                        <span className="text-[11px] text-[#5c5e68] dark:text-zinc-400">
                          {rev.serverSlug}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#3a3c44] dark:text-zinc-300">{rev.comment}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        adminDeleteReview(rev.serverSlug, rev.id);
                        showToast('Yorum silindi.');
                      }}
                      aria-label="Yorumu sil"
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1.5 text-xs font-bold text-rose-600 dark:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Sil</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#dfd9cc] bg-white p-5 dark:border-[#2f323b] dark:bg-[#1f2127]">
            <h2 className="mb-3 font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
              Kayıtlı Hesaplar ({accounts.length})
            </h2>
            <div className="space-y-2.5">
              {accounts.map((acc) => {
                const locked = acc.role === 'Yönetici';
                return (
                  <div
                    key={acc.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dfd9cc] bg-[#f7f4ed] p-3 dark:border-[#2f323b] dark:bg-[#15161b]"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#16181d] dark:text-white">
                        <span>{acc.username}</span>
                        {locked ? (
                          <span className="rounded bg-[#e5481d]/15 px-1.5 py-0.5 text-[10px] text-[#c23117] dark:text-[#ff8a5c]">
                            Yönetici
                          </span>
                        ) : acc.emailVerified === false ? (
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-800 dark:text-amber-300">
                            Mail Onaysız
                          </span>
                        ) : (
                          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-700 dark:text-emerald-300">
                            Mail Onaylı
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#5c5e68] dark:text-zinc-400">
                        {acc.email} • {acc.kingdom}
                      </div>
                    </div>

                    {!locked && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {acc.emailVerified === false && (
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await adminVerifyUser(acc.id);
                              showToast(
                                res.ok
                                  ? `${acc.username} hesabı manuel onaylandı.`
                                  : res.error ?? 'Onaylanamadı.'
                              );
                            }}
                            className="cursor-pointer rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-extrabold text-white"
                          >
                            Mail Onayla
                          </button>
                        )}
                        <select
                          value={acc.role}
                          aria-label={`${acc.username} rolü`}
                          onChange={(e) => {
                            adminSetUserRole(acc.id, e.target.value as UserRole);
                            showToast(`${acc.username} rolü güncellendi.`);
                          }}
                          className="h-8 rounded-lg border border-[#d8d1c2] bg-white px-2 text-xs font-bold dark:border-[#343742] dark:bg-[#1f2127]"
                        >
                          <option value="Üye">Üye</option>
                          <option value="Lonca Lideri">Lonca Lideri</option>
                          <option value="Sunucu Sahibi">Sunucu Sahibi</option>
                        </select>
                        {confirmDeleteUserId === acc.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              adminDeleteUser(acc.id);
                              setConfirmDeleteUserId(null);
                              showToast(`${acc.username} hesabı silindi.`);
                            }}
                            className="cursor-pointer rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-extrabold text-white"
                          >
                            Onayla
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteUserId(acc.id)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2 py-1.5 text-xs font-bold text-rose-600 dark:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
