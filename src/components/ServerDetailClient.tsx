'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileArchive,
  Film,
  LogIn,
  MessageSquare,
  MousePointerClick,
  Pencil,
  Send,
  ShieldAlert,
  Sparkles,
  Star,
  ThumbsUp,
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useServers } from '@/context/ServerContext';
import { formatOpeningDateTr, isServerOpened } from '@/data/servers';
import { useNowMs } from '@/lib/useIsHydrated';
import { CountdownTimer } from './CountdownTimer';
import { EntityLogo } from './EntityLogo';
import { PromoVideoPlayer } from './PromoVideoPlayer';
import { LevelBadge, MobileBadge, OpenedBadge, PopulationBadge, TypeBadge, VipBadge } from './ServerBadges';
import { SmartMediaBanner } from './SmartMediaBanner';
import { TurnstileWidget } from './TurnstileWidget';

const SYSTEM_LABELS: { key: keyof import('@/types/server').ServerSystems; label: string }[] = [
  { key: 'simya', label: 'Ejderha Taşı Simyası' },
  { key: 'kusak', label: 'Omuz Kuşağı Sistemi' },
  { key: 'kemer', label: 'Kemer Sistemi' },
  { key: 'offlineShop', label: 'Çevrimdışı Pazar' },
  { key: 'otoAv', label: 'Otomatik Av' },
  { key: 'lycan', label: 'Lycan Karakteri' },
];

const VIEWED_SLUGS_THIS_LOAD = new Set<string>();

export function ServerDetailClient({ slug }: { slug: string }) {
  const {
    servers,
    streamers,
    showToast,
    toggleLikeServer,
    recordServerClick,
    recordServerView,
    getServerReviews,
    getEffectiveServerStats,
    addServerReview,
  } = useServers();
  const { user, isAdmin, toggleSaveServer, openLoginModal } = useAuth();
  const nowMs = useNowMs();
  const server = servers.find((s) => s.slug === slug);

  const [selectedRating, setSelectedRating] = useState(5);
  const [commentText, setCommentText] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    if (!server || VIEWED_SLUGS_THIS_LOAD.has(server.slug)) return;
    VIEWED_SLUGS_THIS_LOAD.add(server.slug);
    const timer = window.setTimeout(() => {
      recordServerView(server.slug);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [server, recordServerView]);

  if (!server) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-[#dfd9cc] bg-white p-10 shadow-[var(--shadow-card)] dark:border-[#2f323b] dark:bg-[#1f2127]">
          <ShieldAlert className="mx-auto h-12 w-12 text-[#e5481d]" />
          <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-extrabold text-[#16181d] dark:text-white">
            Sunucu Bulunamadı
          </h1>
          <p className="mt-2 text-sm text-[#5c5e68] dark:text-[#9c9ea8]">
            Aradığınız sunucu listeden kaldırılmış veya bağlantı adresi hatalı olabilir.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-5 py-2.5 text-sm font-extrabold text-[#141518]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Ana Sayfaya Dön</span>
          </Link>
        </div>
      </div>
    );
  }

  const isSaved = Boolean(user?.savedServerSlugs.includes(server.slug));
  const stats = getEffectiveServerStats(server);
  const reviews = getServerReviews(server.slug);

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmittingReview) return;
    if (!user) {
      openLoginModal();
      return;
    }
    setIsSubmittingReview(true);
    setReviewError('');
    try {
      const res = await addServerReview(server.slug, {
        rating: selectedRating,
        comment: commentText,
        turnstileToken,
      });
      if (!res.ok) {
        setReviewError(res.error ?? 'Yorum kaydedilemedi.');
        return;
      }
      setCommentText('');
      setTurnstileToken('');
      setSelectedRating(5);
      showToast('Değerlendirmeniz ve puanınız yayınlandı!');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 rounded-xl border border-[#dfd9cc] bg-white px-3.5 py-2 text-xs font-bold text-[#23252b] shadow-sm transition-colors hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200 dark:hover:text-[#f4c861]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Sunucu Listesine Dön</span>
      </Link>

      {/* Hero Card */}
      <section
        className={`relative overflow-hidden rounded-3xl border p-6 shadow-[var(--shadow-card)] sm:p-8 ${
          server.isVip
            ? 'border-[#dec996] bg-gradient-to-b from-[#fbf6ea] via-white to-white dark:border-[#d4a13a]/45 dark:bg-gradient-to-b dark:from-[#d4a13a]/[0.12] dark:via-[#1f2127] dark:to-[#1a1c21]'
            : 'border-[#dfd9cc] bg-white dark:border-[#2f323b] dark:bg-[#1f2127]'
        }`}
      >
        {server.isVip && (
          <div className="sa-forge-gradient pointer-events-none absolute inset-x-0 top-0 h-1.5" />
        )}

        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <EntityLogo logoUrl={server.logoUrl} name={server.name} kind="server" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {server.isVip && <VipBadge tier={server.vipTier} />}
                <LevelBadge levelRange={server.levelRange} />
                <TypeBadge type={server.type} />
                {server.mobileSupport && <MobileBadge />}
                {server.population && <PopulationBadge population={server.population} />}
                {isServerOpened(server.openingDate, nowMs) && <OpenedBadge />}
              </div>

              <h1 className="mt-2.5 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[#16181d] sm:text-5xl dark:text-white">
                {server.name}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#5c5e68] dark:text-zinc-300">
                {server.tagline}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#5c5e68] dark:text-[#9c9ea8]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#23252b] dark:text-zinc-200">
                  <Calendar className="h-4 w-4 text-[#e5481d] dark:text-[#ff6b2b]" />
                  <span>Açılış: {formatOpeningDateTr(server.openingDate)}</span>
                </span>
                {server.expectedOnline && (
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-[#c88a1e] dark:text-[#f4c861]" />
                    <span>{server.expectedOnline}</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1 font-mono font-bold text-[#9a6712] dark:text-[#f4c861]">
                  <Star className="h-4 w-4 fill-current" />
                  <span>
                    {stats.ratingAvg > 0
                      ? `${stats.ratingAvg.toFixed(1)} (${stats.reviewCount} yorum)`
                      : 'Henüz puan yok'}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 font-mono font-semibold">
                  <Eye className="h-4 w-4 text-[#c88a1e] dark:text-[#f4c861]" />
                  <span>{stats.views.toLocaleString('tr-TR')} görüntülenme</span>
                </span>
                <span className="inline-flex items-center gap-1 font-mono font-semibold">
                  <MousePointerClick className="h-4 w-4 text-[#e5481d] dark:text-[#ff6b2b]" />
                  <span>{stats.clicks.toLocaleString('tr-TR')} ziyaret</span>
                </span>
                {server.prizePool && (
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#9a6712] dark:text-[#f4c861]">
                    <Trophy className="h-4 w-4 text-[#c88a1e] dark:text-[#f4c861]" />
                    <span>{server.prizePool}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start gap-4 border-t border-[#ece8df] pt-5 lg:items-end lg:border-t-0 lg:pt-0 dark:border-[#2f323b]">
            <CountdownTimer targetIso={server.openingDate} variant="detail" />

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const liked = toggleLikeServer(server.slug);
                  showToast(
                    liked
                      ? `"${server.name}" için beğeni oyunu verdiniz!`
                      : `"${server.name}" beğeni oyunuz geri alındı.`
                  );
                }}
                aria-pressed={stats.isLiked}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-extrabold transition-colors ${
                  stats.isLiked
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-800 hover:bg-emerald-500/20 dark:text-emerald-300'
                }`}
              >
                <ThumbsUp className={`h-4 w-4 ${stats.isLiked ? 'fill-current' : ''}`} />
                <span>{stats.isLiked ? 'Beğenildi' : 'Beğen / Oy Ver'}</span>
                <span className="font-mono">({stats.likes.toLocaleString('tr-TR')})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  recordServerClick(server.slug);
                  if (server.websiteUrl) {
                    window.open(server.websiteUrl, '_blank', 'noopener,noreferrer');
                  } else {
                    showToast(`${server.name} için henüz web sitesi eklenmemiş.`);
                  }
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-5 py-2.5 text-sm font-extrabold text-[#141518] shadow-[0_6px_18px_rgba(212,161,58,0.3)] transition-all hover:brightness-105"
              >
                <span>Resmi Web Sitesi</span>
                <ExternalLink className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  recordServerClick(server.slug);
                  if (server.discordUrl) {
                    window.open(server.discordUrl, '_blank', 'noopener,noreferrer');
                  } else {
                    showToast(`${server.name} için henüz Discord bağlantısı eklenmemiş.`);
                  }
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-4 py-2.5 text-sm font-bold text-[#23252b] transition-colors hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200 dark:hover:border-[#f4c861]/60 dark:hover:text-[#f4c861]"
              >
                <MessageSquare className="h-4 w-4 text-[#e5481d] dark:text-[#ff6b2b]" />
                <span>Discord</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const added = toggleSaveServer(server.slug);
                  if (user) {
                    showToast(
                      added
                        ? `"${server.name}" kayıtlı sunuculara eklendi.`
                        : `"${server.name}" kayıtlılardan çıkarıldı.`
                    );
                  }
                }}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors ${
                  isSaved
                    ? 'border-[#d4a13a] bg-[#d4a13a]/15 text-[#9a6712] dark:text-[#f4c861]'
                    : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] hover:border-[#d4a13a] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current text-[#c88a1e] dark:text-[#f4c861]' : ''}`} />
                <span>{isSaved ? 'Kaydedildi' : 'Kaydet'}</span>
              </button>

              {isAdmin && (
                <Link
                  href={`/admin?tab=servers&edit=${server.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e5481d]/40 bg-[#e5481d]/10 px-4 py-2.5 text-sm font-extrabold text-[#c23117] transition-colors hover:bg-[#e5481d]/20 dark:text-[#ff8a5c]"
                >
                  <Pencil className="h-4 w-4" />
                  <span>Yönetici Düzenle</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Featured 468x190 Showcase Banner */}
        <div className="mt-6 border-t border-[#ece8df] pt-5 dark:border-[#2f323b]">
          <div className="mx-auto max-w-xl">
            <SmartMediaBanner
              src={server.bannerUrl}
              alt={`${server.name} tanıtım bannerı`}
              isVideo={server.bannerIsVideo}
              priority
            />
          </div>
        </div>
      </section>

      {/* Promo Video Showcase */}
      <section
        id="tanitim-videosu"
        className="mt-6 rounded-2xl border border-[#dfd9cc] bg-white p-5 shadow-[var(--shadow-card)] sm:p-6 dark:border-[#2f323b] dark:bg-[#1f2127]"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Film className="h-5 w-5 text-[#e5481d] dark:text-[#ff6b2b]" />
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[#16181d] dark:text-white">
              Sunucu Tanıtım Videosu
            </h2>
          </div>
          <span className="rounded-full border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-3 py-0.5 text-[11px] font-bold text-[#9a6712] dark:text-[#f4c861]">
            Resmi Fragman &amp; Sistem İncelemesi
          </span>
        </div>

        <PromoVideoPlayer
          title={server.promoVideoTitle || `${server.name} Tanıtım Videosu`}
          subtitle={server.tagline}
          videoUrl={server.promoVideoUrl}
          logoUrl={server.logoUrl}
          kind="server"
          entityName={server.name}
        />
      </section>

      {/* Details Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Description & Features */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-[#dfd9cc] bg-white p-6 shadow-[var(--shadow-card)] dark:border-[#2f323b] dark:bg-[#1f2127]">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[#16181d] dark:text-white">
              Sunucu Hakkında
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#3a3c44] dark:text-zinc-300">
              {server.description}
            </p>
          </section>

          <section className="rounded-2xl border border-[#dfd9cc] bg-white p-6 shadow-[var(--shadow-card)] dark:border-[#2f323b] dark:bg-[#1f2127]">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#e5481d] dark:text-[#ff6b2b]" />
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[#16181d] dark:text-white">
                Öne Çıkan Özellikler
              </h2>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {server.features.map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-2.5 rounded-xl border border-[#dfd9cc] bg-[#f7f4ed] px-4 py-3 text-sm font-semibold text-[#23252b] dark:border-[#2f323b] dark:bg-[#15161b] dark:text-zinc-200"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#c88a1e] dark:text-[#f4c861]" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Comments & Star Rating Section */}
          <section
            id="yorumlar"
            className="rounded-2xl border border-[#dfd9cc] bg-white p-6 shadow-[var(--shadow-card)] dark:border-[#2f323b] dark:bg-[#1f2127]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ece8df] pb-4 dark:border-[#2f323b]">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[#16181d] dark:text-white">
                  Yorumlar ve Değerlendirmeler
                </h2>
                <p className="mt-0.5 text-xs text-[#5c5e68] dark:text-[#9c9ea8]">
                  Oyuncu deneyimleri • Ortalama Puan:{' '}
                  <strong className="font-mono text-[#9a6712] dark:text-[#f4c861]">
                    {stats.ratingAvg > 0 ? `${stats.ratingAvg.toFixed(1)} / 5.0` : 'Henüz puan yok'}
                  </strong>
                </p>
              </div>
              <span className="rounded-full border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-3 py-1 font-mono text-xs font-bold text-[#9a6712] dark:text-[#f4c861]">
                {reviews.length} Yorum
              </span>
            </div>

            {user ? (
              <form onSubmit={handleReviewSubmit} className="mt-4 space-y-3 rounded-xl border border-[#dfd9cc] bg-[#f7f4ed] p-4 dark:border-[#2f323b] dark:bg-[#15161b]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#16181d] dark:text-white">
                    Bu sunucuyu nasıl değerlendirirsiniz?
                  </span>
                  <div className="flex items-center gap-1" role="radiogroup" aria-label="Yıldız puanı seç">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setSelectedRating(star)}
                        aria-label={`${star} yıldız`}
                        aria-pressed={selectedRating >= star}
                        className="cursor-pointer rounded p-0.5 transition-transform hover:scale-110"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            selectedRating >= star
                              ? 'fill-[#f4c861] text-[#d4a13a]'
                              : 'text-[#b8b1a2] dark:text-zinc-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {reviewError && (
                  <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
                    {reviewError}
                  </div>
                )}

                <textarea
                  rows={3}
                  maxLength={400}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Sunucu ekonomisi, drop dengesi veya açılış tecrübeniz hakkında yorum yazın..."
                  className="w-full rounded-xl border border-[#d8d1c2] bg-white p-3 text-sm text-[#16181d] focus:border-[#d4a13a] focus:outline-none dark:border-[#343742] dark:bg-[#121316] dark:text-zinc-100"
                />

                <TurnstileWidget onToken={setTurnstileToken} />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-4 py-2 text-xs font-extrabold text-[#141518] shadow hover:brightness-105 disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{isSubmittingReview ? 'Gönderiliyor...' : 'Yorumu Gönder'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-4 flex flex-col items-center justify-between gap-3 rounded-xl border border-[#dfd9cc] bg-[#f7f4ed] p-4 sm:flex-row dark:border-[#2f323b] dark:bg-[#15161b]">
                <p className="text-xs font-semibold text-[#5c5e68] dark:text-zinc-300">
                  Sunucuya puan vermek ve yorum yazmak için üye girişi yapmalısınız.
                </p>
                <button
                  type="button"
                  onClick={openLoginModal}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-4 py-2 text-xs font-extrabold text-[#141518]"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Yorum yapmak için giriş yapın</span>
                </button>
              </div>
            )}

            <div className="mt-4 space-y-3">
              {reviews.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#dfd9cc] px-4 py-6 text-center text-xs text-[#5c5e68] dark:border-[#2f323b] dark:text-zinc-400">
                  Henüz yorum yapılmadı. İlk değerlendirmeyi siz paylaşabilirsiniz.
                </div>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-[#ece8df] bg-[#f8f6f0] p-4 dark:border-[#2f323b] dark:bg-[#15161b]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-[#16181d] dark:text-white">
                          {rev.authorName}
                        </span>
                        <span className="rounded bg-[#d4a13a]/15 px-2 py-0.5 text-[10px] font-bold text-[#9a6712] dark:text-[#f4c861]">
                          {rev.authorRole}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-0.5 text-[#d4a13a] dark:text-[#f4c861]">
                          {Array.from({ length: 5 }).map((_, idx) => (
                            <Star
                              key={idx}
                              className={`h-3.5 w-3.5 ${
                                idx < rev.rating
                                  ? 'fill-current'
                                  : 'text-[#d0c9b9] dark:text-zinc-700'
                              }`}
                            />
                          ))}
                        </span>
                        <span className="text-[11px] text-[#5c5e68] dark:text-zinc-400">
                          {rev.createdAt}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#3a3c44] sm:text-sm dark:text-zinc-300">
                      {rev.comment}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Systems Matrix */}
        <aside className="rounded-2xl border border-[#dfd9cc] bg-white p-6 shadow-[var(--shadow-card)] dark:border-[#2f323b] dark:bg-[#1f2127]">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[#16181d] dark:text-white">
            Oyun Sistemleri
          </h2>
          <p className="mt-1 text-xs font-medium text-[#5c5e68] dark:text-[#9c9ea8]">
            Sunucuda aktif ve pasif olan temel sistemler
          </p>

          <div className="mt-4 space-y-2.5">
            {SYSTEM_LABELS.map(({ key, label }) => {
              const active = server.systems[key];
              return (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-xl border border-[#dfd9cc] bg-[#f7f4ed] px-3.5 py-2.5 dark:border-[#2f323b] dark:bg-[#15161b]"
                >
                  <span className="text-xs font-semibold text-[#23252b] dark:text-zinc-200">
                    {label}
                  </span>
                  {active ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Aktif
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#e6e1d6] px-2.5 py-0.5 text-[11px] font-semibold text-[#6b6d78] dark:bg-zinc-800 dark:text-zinc-500">
                      <XCircle className="h-3.5 w-3.5" />
                      Yok
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {server.designAssets && server.designAssets.length > 0 && (
            <div className="mt-5 rounded-xl border border-[#d4a13a]/35 bg-[#d4a13a]/10 p-3.5 dark:border-[#f4c861]/30 dark:bg-[#d4a13a]/12">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#9a6712] dark:text-[#f4c861]">
                <FileArchive className="h-4 w-4 shrink-0" />
                <span>Tasarım Dosyaları ({server.designAssets.length} adet)</span>
              </div>
              <p className="mt-1 text-[11px] text-[#5c5e68] dark:text-zinc-300">
                Bu ilanla birlikte{' '}
                <strong className="font-mono">{server.designAssets.length} adet</strong>{' '}
                tasarım dosyası yüklendi.
              </p>
            </div>
          )}

          {streamers.filter((st) => st.serverSlug === server.slug).length > 0 && (
            <div className="mt-5 rounded-xl border border-[#e5481d]/30 bg-[#e5481d]/[0.07] p-3.5 dark:border-[#ff6b2b]/35 dark:bg-[#e5481d]/10">
              <div className="text-xs font-extrabold text-[#c23117] dark:text-[#ff8a5c]">
                Bu Sunucuda Oynayan Yayıncılar
              </div>
              <div className="mt-2 space-y-2">
                {streamers
                  .filter((st) => st.serverSlug === server.slug)
                  .map((st) => (
                    <a
                      key={st.id}
                      href={st.channelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-lg border border-[#dfd9cc] bg-white px-2.5 py-2 text-xs font-bold text-[#16181d] hover:border-[#d4a13a] dark:border-[#2f323b] dark:bg-[#15161b] dark:text-white"
                    >
                      <span className="truncate">{st.name}</span>
                      <span className="shrink-0 rounded bg-[#d4a13a]/15 px-1.5 py-0.5 text-[10px] uppercase text-[#9a6712] dark:text-[#f4c861]">
                        {st.platform}
                      </span>
                    </a>
                  ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
