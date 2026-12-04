'use client';

import { FormEvent, useState } from 'react';
import { Gift, Plus, Radio, Trash2, Trophy, Tv, UserPlus } from 'lucide-react';
import { useServers } from '@/context/ServerContext';
import { formatOpeningDateTr } from '@/data/servers';
import { StreamPlatform } from '@/types/server';

const INPUT_CLS =
  'h-9 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3 text-xs text-[#16181d] placeholder:text-[#787a84] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:placeholder:text-zinc-500';

export function AdminCommunityTab() {
  const {
    servers,
    streamers,
    giveaways,
    teamPosts,
    adminAddStreamer,
    adminUpdateStreamer,
    adminDeleteStreamer,
    adminAddGiveaway,
    adminDrawGiveaway,
    adminDeleteGiveaway,
    deleteTeamPost,
    showToast,
  } = useServers();

  // Streamer Form State
  const [sName, setSName] = useState('');
  const [sPlatform, setSPlatform] = useState<StreamPlatform>('youtube');
  const [sChannel, setSChannel] = useState('');
  const [sVideo, setSVideo] = useState('');
  const [sTitle, setSTitle] = useState('');
  const [sServerSlug, setSServerSlug] = useState('');
  const [sLive, setSLive] = useState(false);
  const [sBusy, setSBusy] = useState(false);

  // Giveaway Form State
  const [gTitle, setGTitle] = useState('');
  const [gPrize, setGPrize] = useState('');
  const [gSponsor, setGSponsor] = useState('');
  const [gSponsorUrl, setGSponsorUrl] = useState('');
  const [gEndsDate, setGEndsDate] = useState('2026-12-12');
  const [gBusy, setGBusy] = useState(false);

  const handleAddStreamer = async (e: FormEvent) => {
    e.preventDefault();
    if (sBusy) return;
    setSBusy(true);
    try {
      const res = await adminAddStreamer({
        name: sName,
        platform: sPlatform,
        channelUrl: sChannel,
        videoUrl: sVideo || undefined,
        videoTitle: sTitle || undefined,
        serverSlug: sServerSlug || undefined,
        isLive: sLive,
      });
      if (!res.ok) {
        showToast(res.error ?? 'Yayıncı eklenemedi.');
        return;
      }
      setSName('');
      setSChannel('');
      setSVideo('');
      setSTitle('');
      setSServerSlug('');
      setSLive(false);
      showToast('Yayıncı eklendi!');
    } finally {
      setSBusy(false);
    }
  };

  const handleAddGiveaway = async (e: FormEvent) => {
    e.preventDefault();
    if (gBusy) return;
    setGBusy(true);
    try {
      const res = await adminAddGiveaway({
        title: gTitle,
        prize: gPrize,
        sponsor: gSponsor,
        sponsorUrl: gSponsorUrl || undefined,
        endsAt: `${gEndsDate || '2026-12-12'}T21:00:00+03:00`,
      });
      if (!res.ok) {
        showToast(res.error ?? 'Çekiliş eklenemedi.');
        return;
      }
      setGTitle('');
      setGPrize('');
      setGSponsor('');
      setGSponsorUrl('');
      showToast('Yeni EP / paket çekilişi başlatıldı!');
    } finally {
      setGBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. YAYINCILAR YÖNETİMİ */}
      <section className="rounded-2xl border border-[#dfd9cc] bg-white p-5 dark:border-[#2f323b] dark:bg-[#1f2127]">
        <div className="mb-4 flex items-center gap-2 border-b border-[#ece8df] pb-3 dark:border-[#2f323b]">
          <Tv className="h-5 w-5 text-[#e5481d]" />
          <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
            Yayıncılar &amp; Video Merkezi ({streamers.length})
          </h2>
        </div>

        <form onSubmit={handleAddStreamer} className="mb-5 grid grid-cols-1 gap-2.5 rounded-xl border border-[#dfd9cc] bg-[#f7f4ed] p-4 sm:grid-cols-2 lg:grid-cols-3 dark:border-[#2f323b] dark:bg-[#15161b]">
          <input
            type="text"
            maxLength={40}
            value={sName}
            onChange={(e) => setSName(e.target.value)}
            placeholder="Yayıncı adı *"
            className={INPUT_CLS}
          />
          <select
            value={sPlatform}
            onChange={(e) => setSPlatform(e.target.value as StreamPlatform)}
            aria-label="Platform"
            className={INPUT_CLS}
          >
            <option value="youtube">YouTube</option>
            <option value="kick">Kick</option>
            <option value="twitch">Twitch</option>
          </select>
          <input
            type="text"
            maxLength={180}
            value={sChannel}
            onChange={(e) => setSChannel(e.target.value)}
            placeholder="Kanal URL (https://youtube.com/... veya kick.com/...) *"
            className={INPUT_CLS}
          />
          <input
            type="text"
            maxLength={200}
            value={sVideo}
            onChange={(e) => setSVideo(e.target.value)}
            placeholder="YouTube Video URL (opsiyonel)"
            className={INPUT_CLS}
          />
          <input
            type="text"
            maxLength={96}
            value={sTitle}
            onChange={(e) => setSTitle(e.target.value)}
            placeholder="Yayın / video başlığı"
            className={INPUT_CLS}
          />
          <select
            value={sServerSlug}
            onChange={(e) => setSServerSlug(e.target.value)}
            aria-label="İlişkili Sunucu"
            className={INPUT_CLS}
          >
            <option value="">Sunucu seçin (opsiyonel)</option>
            {servers.map((srv) => (
              <option key={srv.slug} value={srv.slug}>
                {srv.name} ({srv.levelRange})
              </option>
            ))}
          </select>
          <div className="flex items-center justify-between gap-2 sm:col-span-2 lg:col-span-3">
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#23252b] dark:text-zinc-200">
              <input
                type="checkbox"
                checked={sLive}
                onChange={(e) => setSLive(e.target.checked)}
                className="accent-rose-600"
              />
              <Radio className="h-3.5 w-3.5 text-rose-500" />
              <span>Şu An CANLI Yayında</span>
            </label>
            <button
              type="submit"
              disabled={sBusy}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] to-[#d4a13a] px-4 py-2 text-xs font-extrabold text-[#141518] disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{sBusy ? 'Ekleniyor...' : 'Yayıncı Ekle'}</span>
            </button>
          </div>
        </form>

        <div className="space-y-2">
          {streamers.map((st) => (
            <div
              key={st.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dfd9cc] bg-[#f8f6f0] px-3.5 py-2.5 dark:border-[#2f323b] dark:bg-[#15161b]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#16181d] dark:text-white">
                  <span>{st.name}</span>
                  <span className="rounded bg-[#d4a13a]/15 px-1.5 py-0.5 text-[10px] uppercase text-[#9a6712] dark:text-[#f4c861]">
                    {st.platform}
                  </span>
                  {st.serverName && (
                    <span className="text-[11px] font-semibold text-[#5c5e68] dark:text-zinc-400">
                      • {st.serverName}
                    </span>
                  )}
                </div>
                <div className="truncate text-[11px] text-[#5c5e68] dark:text-zinc-400">
                  {st.videoTitle}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={async () => {
                    const res = await adminUpdateStreamer(st.id, { isLive: !st.isLive });
                    showToast(res.ok ? `${st.name} canlı durumu güncellendi.` : res.error ?? 'Hata');
                  }}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
                    st.isLive
                      ? 'border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      : 'border-[#d8d1c2] bg-white text-[#5c5e68] dark:border-[#343742] dark:bg-[#1f2127] dark:text-zinc-300'
                  }`}
                >
                  {st.isLive ? 'CANLI (Kapat)' : 'Canlı Yap'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await adminDeleteStreamer(st.id);
                    showToast(res.ok ? `${st.name} silindi.` : res.error ?? 'Silinemedi.');
                  }}
                  aria-label={`${st.name} sil`}
                  className="inline-flex cursor-pointer items-center rounded-lg border border-rose-500/35 bg-rose-500/10 p-1.5 text-rose-600 dark:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. ÇEKİLİŞ YÖNETİMİ */}
      <section className="rounded-2xl border border-[#dfd9cc] bg-white p-5 dark:border-[#2f323b] dark:bg-[#1f2127]">
        <div className="mb-4 flex items-center gap-2 border-b border-[#ece8df] pb-3 dark:border-[#2f323b]">
          <Gift className="h-5 w-5 text-[#c88a1e] dark:text-[#f4c861]" />
          <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
            EP &amp; Başlangıç Paketi Çekilişleri ({giveaways.length})
          </h2>
        </div>

        <form onSubmit={handleAddGiveaway} className="mb-5 grid grid-cols-1 gap-2.5 rounded-xl border border-[#dfd9cc] bg-[#f7f4ed] p-4 sm:grid-cols-2 lg:grid-cols-3 dark:border-[#2f323b] dark:bg-[#15161b]">
          <input
            type="text"
            maxLength={80}
            value={gTitle}
            onChange={(e) => setGTitle(e.target.value)}
            placeholder="Çekiliş başlığı *"
            className={INPUT_CLS}
          />
          <input
            type="text"
            maxLength={80}
            value={gPrize}
            onChange={(e) => setGPrize(e.target.value)}
            placeholder="Ödül (Örn: 10 × 500 EP) *"
            className={INPUT_CLS}
          />
          <input
            type="text"
            maxLength={48}
            value={gSponsor}
            onChange={(e) => setGSponsor(e.target.value)}
            placeholder="Sponsor sunucu / marka *"
            className={INPUT_CLS}
          />
          <input
            type="text"
            maxLength={180}
            value={gSponsorUrl}
            onChange={(e) => setGSponsorUrl(e.target.value)}
            placeholder="Sponsor linki (opsiyonel, https://...)"
            className={INPUT_CLS}
          />
          <input
            type="date"
            value={gEndsDate}
            onChange={(e) => setGEndsDate(e.target.value)}
            aria-label="Çekiliş Bitiş Tarihi"
            className={INPUT_CLS}
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={gBusy}
              className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] to-[#d4a13a] px-4 text-xs font-extrabold text-[#141518] disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{gBusy ? 'Oluşturuluyor...' : 'Çekiliş Oluştur'}</span>
            </button>
          </div>
        </form>

        <div className="space-y-2">
          {giveaways.map((gw) => (
            <div
              key={gw.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dfd9cc] bg-[#f8f6f0] px-3.5 py-2.5 dark:border-[#2f323b] dark:bg-[#15161b]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#16181d] dark:text-white">
                  <span>{gw.title}</span>
                  <span className="font-mono text-[11px] text-[#9a6712] dark:text-[#f4c861]">
                    ({gw.entryCount} katılımcı)
                  </span>
                  {gw.winnerName && (
                    <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-700 dark:text-emerald-300">
                      Kazanan: {gw.winnerName}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-[#5c5e68] dark:text-zinc-400">
                  Ödül: {gw.prize} • Sponsor: {gw.sponsor} • Bitiş: {formatOpeningDateTr(gw.endsAt)}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {!gw.winnerName && (
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await adminDrawGiveaway(gw.id);
                      showToast(
                        res.ok
                          ? `Çekiliş kazananı belirlendi: ${res.winnerName}`
                          : res.error ?? 'Kazanan seçilemedi.'
                      );
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white hover:brightness-110"
                  >
                    <Trophy className="h-3.5 w-3.5" />
                    <span>Kazanan Çek</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    const res = await adminDeleteGiveaway(gw.id);
                    showToast(res.ok ? 'Çekiliş silindi.' : res.error ?? 'Silinemedi.');
                  }}
                  aria-label={`${gw.title} sil`}
                  className="inline-flex cursor-pointer items-center rounded-lg border border-rose-500/35 bg-rose-500/10 p-1.5 text-rose-600 dark:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. EKİP BUL İLANLARI MODERASYONU */}
      <section className="rounded-2xl border border-[#dfd9cc] bg-white p-5 dark:border-[#2f323b] dark:bg-[#1f2127]">
        <div className="mb-4 flex items-center gap-2 border-b border-[#ece8df] pb-3 dark:border-[#2f323b]">
          <UserPlus className="h-5 w-5 text-sky-500" />
          <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
            Ekip / Oyuncu Panosu İlanları ({teamPosts.length})
          </h2>
        </div>

        {teamPosts.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#dfd9cc] p-4 text-center text-xs text-[#5c5e68] dark:border-[#2f323b] dark:text-[#9c9ea8]">
            Aktif ekip veya oyuncu ilanı bulunmuyor.
          </p>
        ) : (
          <div className="space-y-2">
            {teamPosts.map((post) => (
              <div
                key={post.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dfd9cc] bg-[#f8f6f0] px-3.5 py-2.5 dark:border-[#2f323b] dark:bg-[#15161b]"
              >
                <div className="min-w-0 flex-1 text-xs">
                  <span className="font-extrabold text-[#16181d] dark:text-white">
                    {post.authorName}
                  </span>{' '}
                  • <span className="font-bold text-[#9a6712] dark:text-[#f4c861]">{post.serverName}</span>{' '}
                  ({post.characterClass} • {post.discordTag})
                  {post.note && (
                    <div className="truncate text-[11px] text-[#5c5e68] dark:text-zinc-400">
                      {post.note}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await deleteTeamPost(post.id);
                    showToast(res.ok ? 'Ekip ilanı silindi.' : res.error ?? 'Silinemedi.');
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1 text-xs font-bold text-rose-600 dark:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Sil</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
