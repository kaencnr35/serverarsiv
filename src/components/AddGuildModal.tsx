'use client';

import { FormEvent, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Crown, Film, LogIn, Plus, Shield, UserPlus, X } from 'lucide-react';
import { COMMUNITY_LINKS } from '@/config/community';
import { useAuth } from '@/context/AuthContext';
import { useGuilds } from '@/context/GuildContext';
import { GUILD_STYLES, KINGDOMS, RECRUIT_STATUSES } from '@/data/guilds';
import { extractYouTubeVideoId } from '@/lib/security';
import { DesignAssetMeta, Kingdom, LevelRange, RecruitStatus } from '@/types/server';
import { DesignFilesUploader } from './DesignFilesUploader';
import { DiscordIcon } from './SocialIcons';

export function AddGuildModal() {
  const { isAddGuildModalOpen, closeAddGuildModal, addGuild } = useGuilds();
  const { user, openLoginModal, openRegisterModal } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const [name, setName] = useState('');
  const [kingdom, setKingdom] = useState<Kingdom>('Shinsoo');
  const [leader, setLeader] = useState('');
  const [targetServer, setTargetServer] = useState('AresMT2');
  const [serverStyle, setServerStyle] = useState<LevelRange | "WS'lik">('1-99');
  const [recruitStatus, setRecruitStatus] = useState<RecruitStatus>('Alımlar Açık');
  const [description, setDescription] = useState('');
  const [requirementsText, setRequirementsText] = useState('Discord Aktif, Savaş Katılımı');
  const [discordUrl, setDiscordUrl] = useState('');
  const [promoVideoUrl, setPromoVideoUrl] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [logoFileName, setLogoFileName] = useState('');
  const [designAssets, setDesignAssets] = useState<DesignAssetMeta[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isAddGuildModalOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || isSubmitting) return;

    if (!name.trim()) {
      setError('Lütfen lonca adını girin.');
      return;
    }
    const effectiveLeader = leader.trim() || user.username || '';
    if (!effectiveLeader) {
      setError('Lütfen lonca liderinin adını girin.');
      return;
    }
    if (!description.trim()) {
      setError('Lütfen loncanız için kısa bir tanıtım yazısı girin.');
      return;
    }
    if (promoVideoUrl.trim() && !extractYouTubeVideoId(promoVideoUrl)) {
      setError('Lütfen geçerli bir YouTube tanıtım videosu linki girin (youtube.com veya youtu.be).');
      return;
    }

    const requirements = requirementsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    setIsSubmitting(true);
    setError('');
    try {
      const res = await addGuild({
        name,
        logoUrl: logoUrl || undefined,
        promoVideoUrl: promoVideoUrl.trim() || undefined,
        designAssets: designAssets.length > 0 ? designAssets : undefined,
        kingdom,
        leader: effectiveLeader,
        targetServer,
        serverStyle,
        recruitStatus,
        description,
        requirements,
        discordUrl,
      });

      if (!res.ok) {
        setError(res.error ?? 'Lonca ilanı kaydedilemedi.');
        return;
      }

      setName('');
      setLeader('');
      setDescription('');
      setDiscordUrl('');
      setPromoVideoUrl('');
      setLogoUrl('');
      setLogoFileName('');
      setDesignAssets([]);
      setError('');
      closeAddGuildModal();

      if (pathname !== '/loncalar') {
        router.push('/loncalar');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-guild-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#dfd9cc] bg-white p-6 shadow-[0_24px_60px_rgba(0,0,0,0.35)] dark:border-[#2f323b] dark:bg-[#1f2127]">
        <div className="sa-forge-gradient pointer-events-none absolute inset-x-0 top-0 h-1 rounded-t-2xl" />

        <div className="flex items-start justify-between gap-4 border-b border-[#ece8df] pb-4 dark:border-[#2f323b]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d4a13a]/15 text-[#c88a1e] dark:text-[#f4c861]">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="add-guild-title"
                className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[#16181d] dark:text-white"
              >
                {user ? 'Ücretsiz Lonca İlanı Ekle' : 'Ücretsiz Lonca İlanı İçin Üyelik Gerekli'}
              </h2>
              <p className="text-xs font-medium text-[#5c5e68] dark:text-[#9c9ea8]">
                {user
                  ? 'Loncanızı ücretsiz listeleyin, logonuzu ve tanıtım videonuzu ekleyin.'
                  : 'Üyelik oluşturarak loncanızı tamamen ücretsiz yayınlayabilirsiniz.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeAddGuildModal}
            aria-label="Kapat"
            className="cursor-pointer rounded-lg border border-[#d8d1c2] bg-[#f6f4ef] p-1.5 text-[#5c5e68] hover:text-[#16181d] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-400 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!user ? (
          <div className="mt-5 space-y-5">
            <div className="rounded-2xl border border-[#dfd9cc] bg-[#f7f4ed] p-5 text-center dark:border-[#2f323b] dark:bg-[#15161b]">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#f4c861] via-[#d4a13a] to-[#e5481d] text-[#141518] shadow">
                <UserPlus className="h-6 w-6" />
              </div>
              <h3 className="mt-3 font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
                Ücretsiz Lonca Tanıtımı İçin Giriş Yapın
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#5c5e68] dark:text-[#9c9ea8]">
                Üye olduktan sonra lonca ilanınızı ücretsiz yayınlayabilir ve oyuncu başvurularını toplayabilirsiniz. Öne çıkarma ve reklam alanları için Discord üzerinden iletişime geçebilirsiniz.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    closeAddGuildModal();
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
                    closeAddGuildModal();
                    openRegisterModal();
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-5 py-2.5 text-xs font-extrabold text-[#141518] shadow-[0_4px_16px_rgba(212,161,58,0.3)] hover:brightness-105"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Ücretsiz Üyelik Oluştur</span>
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[#5865F2]/35 bg-[#5865F2]/[0.08] p-4 dark:border-[#5865F2]/40 dark:bg-[#5865F2]/12">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-xs font-extrabold text-[#16181d] dark:text-white">
                    Loncanızı Öne Çıkarmak &amp; Reklam Vermek İçin Discord
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#5c5e68] dark:text-zinc-300">
                    Davet Linki:{' '}
                    <span className="font-mono font-bold text-[#4752c4] dark:text-[#9eaef5]">
                      {COMMUNITY_LINKS.discord}
                    </span>
                  </p>
                </div>
                <a
                  href={COMMUNITY_LINKS.discord}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#5865F2] px-4 py-2 text-xs font-extrabold text-white transition-all hover:brightness-110"
                >
                  <DiscordIcon className="h-4 w-4" />
                  <span>Discord&apos;a Katıl</span>
                </a>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="g-name" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                Lonca Adı *
              </label>
              <input
                id="g-name"
                type="text"
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Örn: TURAN"
                className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3.5 text-sm text-[#16181d] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:focus:bg-[#121316]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="g-leader" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                  Lonca Lideri *
                </label>
                <input
                  id="g-leader"
                  type="text"
                  maxLength={32}
                  value={leader}
                  onChange={(e) => setLeader(e.target.value)}
                  placeholder={user.username || 'Örn: KaanEjder'}
                  className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3.5 text-sm text-[#16181d] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:focus:bg-[#121316]"
                />
              </div>

              <div>
                <label htmlFor="g-kingdom" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                  Krallık
                </label>
                <select
                  id="g-kingdom"
                  value={kingdom}
                  onChange={(e) => setKingdom(e.target.value as Kingdom)}
                  className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3 text-sm text-[#16181d] focus:border-[#d4a13a] focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
                >
                  {KINGDOMS.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="g-target" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                  Hedef Sunucu
                </label>
                <input
                  id="g-target"
                  type="text"
                  maxLength={48}
                  value={targetServer}
                  onChange={(e) => setTargetServer(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3 text-sm text-[#16181d] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:focus:bg-[#121316]"
                />
              </div>

              <div>
                <label htmlFor="g-style" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                  Sunucu Yapısı
                </label>
                <select
                  id="g-style"
                  value={serverStyle}
                  onChange={(e) => setServerStyle(e.target.value as LevelRange | "WS'lik")}
                  className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3 text-sm text-[#16181d] focus:border-[#d4a13a] focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
                >
                  {GUILD_STYLES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="g-status" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                  Alım Durumu
                </label>
                <select
                  id="g-status"
                  value={recruitStatus}
                  onChange={(e) => setRecruitStatus(e.target.value as RecruitStatus)}
                  className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3 text-sm text-[#16181d] focus:border-[#d4a13a] focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
                >
                  {RECRUIT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="g-discord" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                  Discord Daveti (Opsiyonel)
                </label>
                <input
                  id="g-discord"
                  type="text"
                  maxLength={180}
                  value={discordUrl}
                  onChange={(e) => setDiscordUrl(e.target.value)}
                  placeholder="https://discord.gg/..."
                  className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3.5 text-sm text-[#16181d] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:focus:bg-[#121316]"
                />
              </div>
            </div>

            {/* Promo Video Input */}
            <div>
              <label
                htmlFor="g-video"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#23252b] dark:text-zinc-200"
              >
                <Film className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
                <span>Tanıtım Videosu (YouTube Linki — Opsiyonel)</span>
              </label>
              <input
                id="g-video"
                type="text"
                maxLength={200}
                value={promoVideoUrl}
                onChange={(e) => setPromoVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3.5 text-sm text-[#16181d] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:focus:bg-[#121316]"
              />
            </div>

            <div>
              <label htmlFor="g-reqs" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                Katılım Şartları (Virgülle ayırın)
              </label>
              <input
                id="g-reqs"
                type="text"
                maxLength={200}
                value={requirementsText}
                onChange={(e) => setRequirementsText(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3.5 text-sm text-[#16181d] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:focus:bg-[#121316]"
              />
            </div>

            <div>
              <label htmlFor="g-desc" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                Lonca Tanıtımı *
              </label>
              <textarea
                id="g-desc"
                rows={3}
                maxLength={400}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Loncanızın oyun tarzını, savaş saatlerini ve hedeflerini yazın..."
                className="w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] p-3 text-sm text-[#16181d] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:focus:bg-[#121316]"
              />
            </div>

            {/* Design Files & Logo Uploader */}
            <DesignFilesUploader
              entityLabel="Lonca"
              logoPreviewUrl={logoUrl}
              logoFileName={logoFileName}
              onLogoChange={(dataUrl, fileName) => {
                setLogoUrl(dataUrl);
                setLogoFileName(fileName);
              }}
              designFiles={designAssets}
              onDesignFilesChange={setDesignAssets}
            />

            {/* Highlight / VIP via Discord Box */}
            <div className="rounded-xl border border-[#5865F2]/40 bg-[#5865F2]/[0.08] p-4 dark:border-[#5865F2]/40 dark:bg-[#5865F2]/12">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5">
                  <Crown className="mt-0.5 h-5 w-5 shrink-0 text-[#c88a1e] dark:text-[#f4c861]" />
                  <div>
                    <div className="text-xs font-extrabold text-[#16181d] dark:text-[#f4c861]">
                      Loncanızı Öne Çıkarmak &amp; Reklam Vermek İçin
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#5c5e68] dark:text-zinc-300">
                      Standart lonca ilanınız ücretsiz yayınlanır. Öne çıkarma ve banner reklamları için Discord üzerinden iletişime geçin:{' '}
                      <span className="font-mono font-bold text-[#4752c4] dark:text-[#9eaef5]">
                        {COMMUNITY_LINKS.discord}
                      </span>
                    </p>
                  </div>
                </div>

                <a
                  href={COMMUNITY_LINKS.discord}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#5865F2] px-4 py-2 text-xs font-extrabold text-white shadow transition-all hover:brightness-110"
                >
                  <DiscordIcon className="h-4 w-4" />
                  <span>Discord İletişim</span>
                </a>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#ece8df] pt-4 dark:border-[#2f323b]">
              <button
                type="button"
                onClick={closeAddGuildModal}
                className="cursor-pointer rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-4 py-2.5 text-xs font-bold text-[#23252b] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200"
              >
                İptal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-5 py-2.5 text-xs font-extrabold text-[#141518] shadow-[0_4px_16px_rgba(212,161,58,0.3)] hover:brightness-105 disabled:opacity-60"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span>{isSubmitting ? 'Gönderiliyor...' : 'Ücretsiz Lonca İlanını Yayınla'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
