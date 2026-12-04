'use client';

import { FormEvent, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Flame,
  Gift,
  Layers,
  LogIn,
  Play,
  Plus,
  Radio,
  Search,
  Sparkles,
  Trash2,
  Trophy,
  Tv,
  UserPlus,
  Users,
} from 'lucide-react';
import { COMMUNITY_LINKS } from '@/config/community';
import { useAuth } from '@/context/AuthContext';
import { useServers, useSiteConfig } from '@/context/ServerContext';
import { formatOpeningDateTr } from '@/data/servers';
import { StreamPlatform } from '@/types/server';
import { DiscordIcon } from './SocialIcons';

export type HomeTabId =
  | 'tum'
  | 'bu-hafta'
  | 'aktif-dolu'
  | 'yayincilar'
  | 'cekilisler'
  | 'ekip-bul';

interface HomeTabBarProps {
  activeTab: HomeTabId;
  onSelect: (tab: HomeTabId) => void;
  counts: {
    all: number;
    thisWeek: number;
    activeFull: number;
    streamers: number;
    giveaways: number;
    teamPosts: number;
  };
}

export function HomeTabBar({ activeTab, onSelect, counts }: HomeTabBarProps) {
  const tabs: {
    id: HomeTabId;
    label: string;
    count: number;
    highlight?: boolean;
    Icon: typeof Flame;
  }[] = [
    {
      id: 'bu-hafta',
      label: 'Bu Hafta Açılacaklar',
      count: counts.thisWeek,
      highlight: true,
      Icon: CalendarClock,
    },
    {
      id: 'aktif-dolu',
      label: 'Aktif Dolu Sunucular',
      count: counts.activeFull,
      Icon: Flame,
    },
    {
      id: 'yayincilar',
      label: 'Yayıncılar',
      count: counts.streamers,
      Icon: Tv,
    },
    {
      id: 'cekilisler',
      label: 'Çekilişler',
      count: counts.giveaways,
      Icon: Gift,
    },
    {
      id: 'ekip-bul',
      label: 'Ekip Bul',
      count: counts.teamPosts,
      Icon: UserPlus,
    },
    {
      id: 'tum',
      label: 'Tüm Sunucular',
      count: counts.all,
      Icon: Layers,
    },
  ];

  return (
    <div
      role="tablist"
      aria-label="Ana Sayfa Bölümleri"
      className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-[#dfd9cc] bg-white p-2.5 shadow-sm dark:border-[#2f323b] dark:bg-[#1a1c22]"
    >
      {tabs.map(({ id, label, count, highlight, Icon }) => {
        const active = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(id)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition-all sm:px-3.5 sm:text-[13px] ${
              active
                ? 'border-[#c48e24] bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] text-[#141518] shadow-[0_4px_14px_rgba(212,161,58,0.3)]'
                : highlight
                  ? 'border-[#e5481d]/40 bg-[#e5481d]/10 text-[#c23117] hover:bg-[#e5481d]/15 dark:border-[#ff6b2b]/40 dark:bg-[#e5481d]/15 dark:text-[#ff8a5c]'
                  : 'border-[#dfd9cc] bg-[#f6f4ef] text-[#23252b] hover:border-[#d4a13a]/60 hover:text-[#9a6712] dark:border-[#2f323b] dark:bg-[#15161b] dark:text-zinc-200 dark:hover:border-[#f4c861]/50 dark:hover:text-[#f4c861]'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span>{label}</span>
            <span
              className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-extrabold ${
                active
                  ? 'bg-black/15 text-[#141518]'
                  : highlight
                    ? 'bg-[#e5481d]/15 text-[#c23117] dark:bg-[#ff6b2b]/20 dark:text-[#ffb08f]'
                    : 'bg-white text-[#5c5e68] dark:bg-[#1f2127] dark:text-zinc-300'
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Yayıncılar & Video Merkezi Sekmesi                                  */
/* ------------------------------------------------------------------ */

const PLATFORM_BADGE: Record<StreamPlatform, { label: string; cls: string }> = {
  youtube: {
    label: 'YouTube',
    cls: 'border-rose-500/35 bg-rose-500/12 text-rose-700 dark:text-rose-300',
  },
  kick: {
    label: 'Kick',
    cls: 'border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  },
  twitch: {
    label: 'Twitch',
    cls: 'border-purple-500/35 bg-purple-500/12 text-purple-700 dark:text-purple-300',
  },
};

export function StreamersTabPanel() {
  const { streamers, openVideoModal } = useServers();
  const siteConfig = useSiteConfig();
  const discordHref = siteConfig.settings.discordUrl || COMMUNITY_LINKS.discord;
  const [platform, setPlatform] = useState<StreamPlatform | 'ALL'>('ALL');

  const filtered = useMemo(
    () =>
      streamers.filter((s) => platform === 'ALL' || s.platform === platform),
    [streamers, platform]
  );

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#dfd9cc] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-[#2f323b] dark:bg-[#1f2127]">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-[#9a6712] uppercase dark:text-[#f4c861]">
            <Tv className="h-3.5 w-3.5 text-[#e5481d]" />
            <span>Yayıncılar &amp; Video Merkezi</span>
          </div>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#16181d] dark:text-white">
            Bu Hafta Kim Nerede Başlıyor?
          </h2>
          <p className="mt-1 text-xs text-[#5c5e68] dark:text-[#9c9ea8]">
            YouTube, Kick ve Twitch Metin2 yayıncılarının bu sezon başlayacağı sunucular ve tanıtım videoları.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'youtube', 'kick', 'twitch'] as const).map((p) => {
            const active = platform === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPlatform(p)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? 'border-[#d4a13a] bg-[#d4a13a] text-[#141518]'
                    : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] hover:border-[#d4a13a]/60 dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200'
                }`}
              >
                {p === 'ALL' ? 'Tümü' : PLATFORM_BADGE[p].label}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d8d1c2] bg-white px-6 py-12 text-center dark:border-[#343742] dark:bg-[#1f2127]">
          <p className="text-sm font-semibold text-[#5c5e68] dark:text-[#9c9ea8]">
            Bu platformda listelenen yayıncı henüz bulunmuyor.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const badge = PLATFORM_BADGE[item.platform];
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-[#dfd9cc] bg-white p-5 shadow-sm transition-all hover:border-[#d4a13a]/70 dark:border-[#2f323b] dark:bg-[#1f2127]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-extrabold ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                    {item.isLive && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                        <Radio className="h-3 w-3 animate-pulse" />
                        <span>CANLI</span>
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 font-[family-name:var(--font-display)] text-xl font-extrabold text-[#16181d] dark:text-white">
                    {item.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#5c5e68] dark:text-zinc-300">
                    {item.videoTitle}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    {item.serverSlug && item.serverName && (
                      <Link
                        href={`/sunucu/${item.serverSlug}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-2.5 py-1 font-bold text-[#9a6712] hover:bg-[#d4a13a]/20 dark:text-[#f4c861]"
                      >
                        <Flame className="h-3.5 w-3.5 text-[#e5481d]" />
                        <span>Sunucu: {item.serverName}</span>
                      </Link>
                    )}
                    {item.startsAt && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5c5e68] dark:text-zinc-400">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{formatOpeningDateTr(item.startsAt)}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#ece8df] pt-3.5 dark:border-[#2f323b]">
                  {item.videoUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        openVideoModal({
                          title: item.videoTitle,
                          subtitle: `${item.name} • ${item.serverName ?? 'Metin2 PvP'}`,
                          videoUrl: item.videoUrl as string,
                          kind: 'server',
                          entityName: item.name,
                        })
                      }
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] to-[#d4a13a] px-3 py-2 text-xs font-extrabold text-[#141518] hover:brightness-105"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Videoyu İzle</span>
                    </button>
                  )}
                  <a
                    href={item.channelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3 py-2 text-xs font-bold text-[#23252b] hover:border-[#d4a13a] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200"
                  >
                    <span>Kanala Git</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Free Streamer Partner Callout */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#5865F2]/35 bg-[#5865F2]/[0.07] p-5 sm:flex-row sm:items-center dark:border-[#5865F2]/40 dark:bg-[#5865F2]/12">
        <div>
          <h3 className="font-[family-name:var(--font-display)] text-base font-extrabold text-[#16181d] dark:text-white">
            Metin2 Yayıncısı mısınız? Ücretsiz Listelenin
          </h3>
          <p className="mt-1 text-xs text-[#5c5e68] dark:text-zinc-300">
            YouTube, Kick veya Twitch kanalınızı ve bu hafta başlayacağınız sunucuyu ücretsiz eklemek için Discord üzerinden bize ulaşın.
          </p>
        </div>
        <a
          href={discordHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#5865F2] px-4 py-2.5 text-xs font-extrabold text-white hover:brightness-110"
        >
          <DiscordIcon className="h-4 w-4" />
          <span>Yayıncı Başvurusu (Discord)</span>
        </a>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Haftalık EP & Başlangıç Paketi Çekilişleri Sekmesi                  */
/* ------------------------------------------------------------------ */

export function GiveawaysTabPanel() {
  const { giveaways, joinGiveaway, showToast } = useServers();
  const { user, openLoginModal } = useAuth();
  const siteConfig = useSiteConfig();
  const discordHref = siteConfig.settings.discordUrl || COMMUNITY_LINKS.discord;
  const [joiningId, setJoiningId] = useState<string | null>(null);

  const handleJoin = async (id: string, title: string) => {
    if (!user) {
      openLoginModal();
      return;
    }
    if (joiningId) return;
    setJoiningId(id);
    try {
      const res = await joinGiveaway(id);
      showToast(
        res.ok
          ? `"${title}" çekilişine katılımınız onaylandı! Bol şans.`
          : res.error ?? 'Çekilişe katılınamadı.'
      );
    } finally {
      setJoiningId(null);
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#dec996] bg-gradient-to-r from-[#fbf6ea] via-white to-[#f6efe0] p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-[#d4a13a]/40 dark:from-[#d4a13a]/12 dark:via-[#1c1e24] dark:to-[#17191e]">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-[#9a6712] uppercase dark:text-[#f4c861]">
            <Gift className="h-3.5 w-3.5 text-[#e5481d]" />
            <span>Üyelere Özel Ücretsiz Etkinlikler</span>
          </div>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#16181d] dark:text-white">
            Haftalık EP &amp; Başlangıç Paketi Çekilişleri
          </h2>
          <p className="mt-1 text-xs text-[#5c5e68] dark:text-zinc-300">
            E-postası onaylı tüm üyeler tek tıkla ücretsiz katılabilir. Kazananlar sunucu tarafında rastgele seçilir ve burada ilan edilir.
          </p>
        </div>

        <a
          href={discordHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#5865F2] px-4 py-2.5 text-xs font-extrabold text-white hover:brightness-110"
        >
          <DiscordIcon className="h-4 w-4" />
          <span>Çekiliş Sponsoru Ol</span>
        </a>
      </div>

      {giveaways.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d8d1c2] bg-white px-6 py-12 text-center text-sm font-semibold text-[#5c5e68] dark:border-[#343742] dark:bg-[#1f2127] dark:text-[#9c9ea8]">
          Şu anda aktif çekiliş bulunmuyor. Yakında yeni EP çekilişleri eklenecek!
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {giveaways.map((gw) => {
            const ended = gw.status === 'ended';
            return (
              <article
                key={gw.id}
                className="flex flex-col justify-between rounded-2xl border border-[#dfd9cc] bg-white p-5 shadow-sm dark:border-[#2f323b] dark:bg-[#1f2127]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        ended
                          ? 'bg-zinc-500/15 text-zinc-600 dark:text-zinc-400'
                          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>{ended ? 'Tamamlandı' : 'Katılım Açık'}</span>
                    </span>

                    <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#5c5e68] dark:text-zinc-300">
                      <Users className="h-3.5 w-3.5 text-[#c88a1e] dark:text-[#f4c861]" />
                      <span>{gw.entryCount} katılımcı</span>
                    </span>
                  </div>

                  <h3 className="mt-3 font-[family-name:var(--font-display)] text-xl font-extrabold text-[#16181d] dark:text-white">
                    {gw.title}
                  </h3>

                  <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-3 py-1.5 text-xs font-extrabold text-[#9a6712] dark:border-[#f4c861]/35 dark:text-[#f4c861]">
                    <Trophy className="h-4 w-4 text-[#e5481d] dark:text-[#ff6b2b]" />
                    <span>Ödül: {gw.prize}</span>
                  </div>

                  <div className="mt-3 space-y-1 text-xs text-[#5c5e68] dark:text-[#9c9ea8]">
                    <div>
                      Sponsor:{' '}
                      {gw.sponsorUrl ? (
                        gw.sponsorUrl.startsWith('/') ? (
                          <Link
                            href={gw.sponsorUrl}
                            className="font-bold text-[#9a6712] hover:underline dark:text-[#f4c861]"
                          >
                            {gw.sponsor}
                          </Link>
                        ) : (
                          <a
                            href={gw.sponsorUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-[#9a6712] hover:underline dark:text-[#f4c861]"
                          >
                            {gw.sponsor}
                          </a>
                        )
                      ) : (
                        <strong className="text-[#16181d] dark:text-zinc-200">{gw.sponsor}</strong>
                      )}
                    </div>
                    <div className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      <span>Bitiş: {formatOpeningDateTr(gw.endsAt)}</span>
                    </div>
                  </div>

                  {gw.winnerName && (
                    <div className="mt-3 rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-3 py-2 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                      Kazanan Üye: {gw.winnerName}
                    </div>
                  )}
                </div>

                <div className="mt-4 border-t border-[#ece8df] pt-3.5 dark:border-[#2f323b]">
                  {ended ? (
                    <div className="text-center text-xs font-bold text-[#5c5e68] dark:text-zinc-400">
                      {gw.winnerName ? 'Çekiliş sonuçlandı.' : 'Katılım süresi doldu, kazanan açıklanacak.'}
                    </div>
                  ) : gw.joined ? (
                    <div className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 py-2.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Çekilişe Katıldınız</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={joiningId === gw.id}
                      onClick={() => void handleJoin(gw.id, gw.title)}
                      className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] py-2.5 text-xs font-extrabold text-[#141518] shadow hover:brightness-105 disabled:opacity-60"
                    >
                      <Gift className="h-4 w-4" />
                      <span>
                        {joiningId === gw.id
                          ? 'Kaydediliyor...'
                          : user
                            ? 'Ücretsiz Katıl'
                            : 'Katılmak İçin Giriş Yap'}
                      </span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Ekip / Duo / Oyuncu Arama Panosu Sekmesi                            */
/* ------------------------------------------------------------------ */

const TEAM_CLASSES = ['Savaşçı', 'Ninja', 'Sura', 'Şaman', 'Lycan', 'Farklı'];

export function TeamFinderTabPanel() {
  const { teamPosts, createTeamPost, deleteTeamPost, showToast } = useServers();
  const { user, isAdmin, openLoginModal } = useAuth();

  const [kindFilter, setKindFilter] = useState<'ALL' | 'oyuncu' | 'ekip'>('ALL');
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);

  const [kind, setKind] = useState<'oyuncu' | 'ekip'>('oyuncu');
  const [serverName, setServerName] = useState('');
  const [characterClass, setCharacterClass] = useState('Şaman');
  const [activeHours, setActiveHours] = useState('20:00 - 01:00');
  const [discordTag, setDiscordTag] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return teamPosts.filter((p) => {
      if (kindFilter !== 'ALL' && p.kind !== kindFilter) return false;
      if (!q) return true;
      return `${p.serverName} ${p.characterClass} ${p.authorName} ${p.note}`
        .toLowerCase()
        .includes(q);
    });
  }, [teamPosts, kindFilter, query]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      openLoginModal();
      return;
    }
    if (submitting) return;
    setSubmitting(true);
    setFormError('');
    try {
      const res = await createTeamPost({
        kind,
        serverName,
        characterClass,
        activeHours,
        discordTag: discordTag.trim() || user.discordTag || '',
        note,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'İlan kaydedilemedi.');
        return;
      }
      setServerName('');
      setNote('');
      setFormOpen(false);
      showToast('Ekip / oyuncu ilanınız 7 günlüğüne yayına alındı!');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyDiscord = async (tag: string) => {
    try {
      await navigator.clipboard.writeText(tag);
      showToast(`Discord adresi kopyalandı: ${tag}`);
    } catch {
      showToast(`Discord: ${tag}`);
    }
  };

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-[#dfd9cc] bg-white p-5 shadow-sm dark:border-[#2f323b] dark:bg-[#1f2127]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-[#9a6712] uppercase dark:text-[#f4c861]">
              <UserPlus className="h-3.5 w-3.5 text-[#e5481d]" />
              <span>Duo, Farm &amp; Savaş Ekibi Panosu</span>
            </div>
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#16181d] dark:text-white">
              Cuma Açılışı İçin Ekip Arkadaşı Bul
            </h2>
            <p className="mt-1 text-xs text-[#5c5e68] dark:text-[#9c9ea8]">
              Tek başına başlamak istemeyen oyuncular ve kadrosuna Şaman / Farm / Savaş oyuncusu arayan ekipler için 7 günlük hızlı ilan panosu.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!user) {
                openLoginModal();
                return;
              }
              setDiscordTag((prev) => prev || user.discordTag || '');
              setFormOpen((v) => !v);
            }}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-4 py-2.5 text-xs font-extrabold text-[#141518] shadow hover:brightness-105"
          >
            {user ? <Plus className="h-4 w-4 stroke-[2.5]" /> : <LogIn className="h-4 w-4" />}
            <span>{formOpen ? 'Formu Kapat' : 'Ücretsiz Ekip İlanı Ver'}</span>
          </button>
        </div>

        {/* Inline Creation Form */}
        {formOpen && user && (
          <form
            onSubmit={handleSubmit}
            className="mt-4 space-y-3 rounded-xl border border-[#d4a13a]/40 bg-[#fbf6ea]/70 p-4 dark:border-[#f4c861]/30 dark:bg-[#15161b]"
          >
            {formError && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#23252b] dark:text-zinc-200">
                  İlan Türü
                </label>
                <select
                  value={kind}
                  onChange={(e) => setKind(e.target.value as 'oyuncu' | 'ekip')}
                  className="h-9 w-full rounded-xl border border-[#d8d1c2] bg-white px-3 text-xs font-bold dark:border-[#343742] dark:bg-[#1f2127] dark:text-zinc-100"
                >
                  <option value="oyuncu">Ekip / Lonca Arıyorum</option>
                  <option value="ekip">Ekibime Oyuncu Arıyorum</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#23252b] dark:text-zinc-200">
                  Hedef Sunucu *
                </label>
                <input
                  type="text"
                  maxLength={48}
                  value={serverName}
                  onChange={(e) => setServerName(e.target.value)}
                  placeholder="Örn: AresMT2 / 1-99 Emek"
                  className="h-9 w-full rounded-xl border border-[#d8d1c2] bg-white px-3 text-xs dark:border-[#343742] dark:bg-[#1f2127] dark:text-zinc-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#23252b] dark:text-zinc-200">
                  Sınıf
                </label>
                <select
                  value={characterClass}
                  onChange={(e) => setCharacterClass(e.target.value)}
                  className="h-9 w-full rounded-xl border border-[#d8d1c2] bg-white px-3 text-xs font-bold dark:border-[#343742] dark:bg-[#1f2127] dark:text-zinc-100"
                >
                  {TEAM_CLASSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#23252b] dark:text-zinc-200">
                  Aktif Saatler
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={activeHours}
                  onChange={(e) => setActiveHours(e.target.value)}
                  placeholder="Örn: 20:00 - 01:00"
                  className="h-9 w-full rounded-xl border border-[#d8d1c2] bg-white px-3 text-xs dark:border-[#343742] dark:bg-[#1f2127] dark:text-zinc-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#23252b] dark:text-zinc-200">
                  Discord Kullanıcı Adınız *
                </label>
                <input
                  type="text"
                  maxLength={48}
                  value={discordTag}
                  onChange={(e) => setDiscordTag(e.target.value)}
                  placeholder="kullaniciadi"
                  className="h-9 w-full rounded-xl border border-[#d8d1c2] bg-white px-3 text-xs dark:border-[#343742] dark:bg-[#1f2127] dark:text-zinc-100"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-bold text-[#23252b] dark:text-zinc-200">
                  Kısa Not
                </label>
                <input
                  type="text"
                  maxLength={220}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Örn: Mikrofonlu, 22+ yaş, düzenli farm ve boss yapacak duo arıyorum."
                  className="h-9 w-full rounded-xl border border-[#d8d1c2] bg-white px-3 text-xs dark:border-[#343742] dark:bg-[#1f2127] dark:text-zinc-100"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] to-[#d4a13a] px-4 py-2 text-xs font-extrabold text-[#141518] disabled:opacity-60"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{submitting ? 'Yayınlanıyor...' : 'İlanı Yayınla'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Filter Row */}
        <div className="mt-4 flex flex-col gap-2.5 border-t border-[#ece8df] pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#2f323b]">
          <div className="flex flex-wrap gap-1.5">
            {([
              { id: 'ALL', label: 'Tümü' },
              { id: 'oyuncu', label: 'Ekip Arayan Oyuncular' },
              { id: 'ekip', label: 'Oyuncu Arayan Ekipler' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setKindFilter(opt.id)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-bold ${
                  kindFilter === opt.id
                    ? 'border-[#d4a13a] bg-[#d4a13a] text-[#141518]'
                    : 'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6b6d78]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Sunucu veya sınıf ara..."
              className="h-9 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] pr-3 pl-8 text-xs dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d8d1c2] bg-white px-6 py-12 text-center dark:border-[#343742] dark:bg-[#1f2127]">
          <p className="text-sm font-semibold text-[#5c5e68] dark:text-[#9c9ea8]">
            Henüz ekip / oyuncu ilanı açılmadı. İlk ilanı yukarıdaki butondan ücretsiz paylaşabilirsiniz.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => {
            const canDelete = Boolean(user && (user.id === post.authorId || isAdmin));
            return (
              <article
                key={post.id}
                className="flex flex-col justify-between rounded-2xl border border-[#dfd9cc] bg-white p-4 shadow-sm dark:border-[#2f323b] dark:bg-[#1f2127]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                        post.kind === 'ekip'
                          ? 'bg-[#e5481d]/12 text-[#c23117] dark:bg-[#ff6b2b]/18 dark:text-[#ff8a5c]'
                          : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                      }`}
                    >
                      {post.kind === 'ekip' ? 'Oyuncu Arıyor' : 'Ekip Arıyor'}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-[#9a6712] dark:text-[#f4c861]">
                      {post.characterClass}
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-baseline justify-between gap-2">
                    <h3 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
                      {post.serverName}
                    </h3>
                    <span className="text-[11px] font-bold text-[#5c5e68] dark:text-zinc-400">
                      {post.authorName}
                    </span>
                  </div>

                  {post.note && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4a4c54] dark:text-zinc-300">
                      {post.note}
                    </p>
                  )}

                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#5c5e68] dark:text-zinc-400">
                    <Clock className="h-3.5 w-3.5 text-[#c88a1e]" />
                    <span>Aktif saat: {post.activeHours}</span>
                  </div>
                </div>

                <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#ece8df] pt-3 dark:border-[#2f323b]">
                  <button
                    type="button"
                    onClick={() => void handleCopyDiscord(post.discordTag)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#5865F2]/12 px-3 py-1.5 text-xs font-extrabold text-[#4752c4] hover:bg-[#5865F2]/20 dark:bg-[#5865F2]/20 dark:text-[#b5c2ff]"
                  >
                    <DiscordIcon className="h-3.5 w-3.5" />
                    <span className="truncate">{post.discordTag}</span>
                    <Copy className="h-3 w-3 shrink-0" />
                  </button>

                  {canDelete && (
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await deleteTeamPost(post.id);
                        showToast(res.ok ? 'İlan kaldırıldı.' : res.error ?? 'İlan silinemedi.');
                      }}
                      aria-label="İlanı sil"
                      className="inline-flex cursor-pointer items-center rounded-lg border border-rose-500/35 bg-rose-500/10 p-1.5 text-rose-600 dark:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
