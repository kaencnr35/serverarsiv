'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Calendar,
  LogIn,
  LogOut,
  Save,
  Server,
  Swords,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useGuilds } from '@/context/GuildContext';
import { useServers } from '@/context/ServerContext';
import { KINGDOMS } from '@/data/guilds';
import { GUIDES_DATA } from '@/data/guides';
import { formatOpeningDateTr } from '@/data/servers';
import { CharacterClass, Kingdom, UserRole } from '@/types/server';
import { EntityLogo } from './EntityLogo';
import { GuildCard } from './GuildCard';
import { DiscordIcon } from './SocialIcons';

const CLASSES: CharacterClass[] = ['Savaşçı', 'Ninja', 'Sura', 'Şaman', 'Lycan'];
const ROLES: UserRole[] = ['Üye', 'Lonca Lideri', 'Sunucu Sahibi'];

type ProfileTab = 'servers' | 'guides' | 'guilds';

export function ProfileClient() {
  const {
    user,
    openLoginModal,
    openRegisterModal,
    logout,
    updateProfile,
    toggleSaveServer,
    toggleSaveGuide,
  } = useAuth();
  const { servers, showToast } = useServers();
  const { guilds } = useGuilds();

  const [activeTab, setActiveTab] = useState<ProfileTab>('servers');
  const [isEditing, setIsEditing] = useState(false);

  const [editUsername, setEditUsername] = useState('');
  const [editKingdom, setEditKingdom] = useState<Kingdom>('Shinsoo');
  const [editClass, setEditClass] = useState<CharacterClass>('Savaşçı');
  const [editRole, setEditRole] = useState<UserRole>('Üye');
  const [editDiscord, setEditDiscord] = useState('');
  const [editBio, setEditBio] = useState('');

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 rounded-xl border border-[#dfd9cc] bg-white px-3.5 py-2 text-xs font-bold text-[#23252b] shadow-sm transition-colors hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200 dark:hover:text-[#f4c861]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Ana Sayfaya Dön</span>
        </Link>

        <div className="rounded-3xl border border-[#dfd9cc] bg-white p-8 text-center shadow-[var(--shadow-card)] sm:p-12 dark:border-[#2f323b] dark:bg-[#1f2127]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f4c861] via-[#d4a13a] to-[#e5481d] text-[#141518] shadow-lg">
            <UserCheck className="h-8 w-8" />
          </div>
          <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-extrabold text-[#16181d] dark:text-white">
            Üye Profili ve Kayıtlılar
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5c5e68] dark:text-[#9c9ea8]">
            Beğendiğiniz sunucuları ve Metin2 rehberlerini kaydetmek, loncalara başvurmak ve profilinizi düzenlemek için giriş yapın.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={openLoginModal}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-5 py-2.5 text-sm font-extrabold text-[#141518] shadow-[0_6px_18px_rgba(212,161,58,0.3)]"
            >
              <LogIn className="h-4 w-4" />
              <span>Giriş Yap</span>
            </button>
            <button
              type="button"
              onClick={openRegisterModal}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-5 py-2.5 text-sm font-bold text-[#23252b] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200"
            >
              <UserPlus className="h-4 w-4" />
              <span>Kayıt Ol</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const startEditing = () => {
    setEditUsername(user.username);
    setEditKingdom(user.kingdom);
    setEditClass(user.favoriteClass);
    setEditRole(user.role);
    setEditDiscord(user.discordTag);
    setEditBio(user.bio);
    setIsEditing(true);
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    const res = await updateProfile({
      username: editUsername,
      kingdom: editKingdom,
      favoriteClass: editClass,
      role: editRole,
      discordTag: editDiscord,
      bio: editBio,
    });
    if (!res.ok) {
      showToast(res.error ?? 'Profil güncellenemedi.');
      return;
    }
    setIsEditing(false);
    showToast('Profil bilgileriniz güncellendi!');
  };

  const savedServers = servers.filter((s) => user.savedServerSlugs.includes(s.slug));
  const savedGuides = GUIDES_DATA.filter((g) => user.savedGuideSlugs.includes(g.slug));
  const appliedGuilds = guilds.filter((g) => user.appliedGuildIds.includes(g.id));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 rounded-xl border border-[#dfd9cc] bg-white px-3.5 py-2 text-xs font-bold text-[#23252b] shadow-sm transition-colors hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200 dark:hover:text-[#f4c861]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Ana Sayfaya Dön</span>
      </Link>

      {/* Profile Header Card */}
      <section className="relative overflow-hidden rounded-3xl border border-[#dfd9cc] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-[#2f323b] dark:bg-[#1f2127]">
        <div className="sa-forge-gradient pointer-events-none absolute inset-x-0 top-0 h-1.5" />

        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f4c861] via-[#d4a13a] to-[#e5481d] font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#141518] shadow-lg">
              {user.username.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-[family-name:var(--font-display)] text-3xl font-extrabold text-[#16181d] dark:text-white">
                  {user.username}
                </h1>
                <span className="rounded-full bg-[#d4a13a]/15 px-2.5 py-0.5 text-xs font-bold text-[#9a6712] dark:bg-[#d4a13a]/20 dark:text-[#f4c861]">
                  {user.role}
                </span>
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs font-semibold text-[#5c5e68] dark:text-[#9c9ea8]">
                <span>Krallık: {user.kingdom}</span>
                <span>•</span>
                <span>Sınıf: {user.favoriteClass}</span>
                <span>•</span>
                <span>Katılım: {user.joinedDate}</span>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {user.discordTag && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#5865F2]/35 bg-[#5865F2]/10 px-2.5 py-1 text-xs font-bold text-[#4752c4] dark:border-[#5865F2]/40 dark:bg-[#5865F2]/15 dark:text-[#9eaef5]">
                    <DiscordIcon className="h-3.5 w-3.5" />
                    <span>{user.discordTag}</span>
                  </span>
                )}
                {!user.discordTag && (
                  <button
                    type="button"
                    onClick={startEditing}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-[#d4a13a]/60 bg-[#d4a13a]/10 px-2.5 py-1 text-xs font-bold text-[#9a6712] hover:bg-[#d4a13a]/18 dark:text-[#f4c861]"
                  >
                    <span>Loncaların ulaşması için Discord adresini ekle</span>
                  </button>
                )}
              </div>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#3a3c44] dark:text-zinc-300">
                {user.bio}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={() => (isEditing ? setIsEditing(false) : startEditing())}
              className="cursor-pointer rounded-xl border border-[#d4a13a]/45 bg-[#d4a13a]/12 px-4 py-2 text-xs font-bold text-[#9a6712] hover:bg-[#d4a13a]/20 dark:border-[#f4c861]/35 dark:bg-[#d4a13a]/15 dark:text-[#f4c861]"
            >
              {isEditing ? 'Düzenlemeyi İptal Et' : 'Profili Düzenle'}
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                showToast('Çıkış yapıldı.');
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Çıkış Yap</span>
            </button>
          </div>
        </div>

        {/* Edit Profile Form */}
        {isEditing && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-6 grid grid-cols-1 gap-4 border-t border-[#ece8df] pt-6 sm:grid-cols-2 dark:border-[#2f323b]"
          >
            <div>
              <label className="mb-1 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                Kullanıcı Adı
              </label>
              <input
                type="text"
                maxLength={32}
                value={editUsername}
                onChange={(e) => setEditUsername(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3 text-sm text-[#16181d] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                Discord Kullanıcı Adı
              </label>
              <input
                type="text"
                maxLength={48}
                value={editDiscord}
                onChange={(e) => setEditDiscord(e.target.value)}
                placeholder="kullanici#0000"
                className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3 text-sm text-[#16181d] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
              />
            </div>

            <div className="flex items-end">
              <p className="rounded-xl border border-[#dfd9cc] bg-[#f7f4ed] px-3 py-2 text-[11px] leading-relaxed text-[#5c5e68] dark:border-[#2f323b] dark:bg-[#15161b] dark:text-zinc-400">
                Loncalara başvurduğunuzda Discord adresiniz otomatik iletilir.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:col-span-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                  Krallık
                </label>
                <select
                  value={editKingdom}
                  onChange={(e) => setEditKingdom(e.target.value as Kingdom)}
                  className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3 text-xs text-[#16181d] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
                >
                  {KINGDOMS.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                  Favori Sınıf
                </label>
                <select
                  value={editClass}
                  onChange={(e) => setEditClass(e.target.value as CharacterClass)}
                  className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3 text-xs text-[#16181d] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
                >
                  {CLASSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                  Rol
                </label>
                <select
                  value={editRole}
                  disabled={user.role === 'Yönetici'}
                  onChange={(e) => setEditRole(e.target.value as UserRole)}
                  className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3 text-xs text-[#16181d] disabled:opacity-70 dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
                >
                  {(user.role === 'Yönetici' ? (['Yönetici'] as UserRole[]) : ROLES).map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                Hakkında / Biyografi
              </label>
              <textarea
                rows={2}
                maxLength={360}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                className="w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] p-3 text-sm text-[#16181d] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
              />
            </div>

            <div className="flex justify-end sm:col-span-2">
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-5 py-2.5 text-xs font-extrabold text-[#141518]"
              >
                <Save className="h-4 w-4" />
                <span>Değişiklikleri Kaydet</span>
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Tabs */}
      <div className="mt-7 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('servers')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-extrabold transition-all sm:text-sm ${
            activeTab === 'servers'
              ? 'border-[#c48e24] bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] text-[#141518] shadow'
              : 'border-[#dfd9cc] bg-white text-[#23252b] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200'
          }`}
        >
          <Server className="h-4 w-4" />
          <span>Kayıtlı Sunucular ({savedServers.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('guides')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-extrabold transition-all sm:text-sm ${
            activeTab === 'guides'
              ? 'border-[#c48e24] bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] text-[#141518] shadow'
              : 'border-[#dfd9cc] bg-white text-[#23252b] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Kayıtlı Rehberler ({savedGuides.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('guilds')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-extrabold transition-all sm:text-sm ${
            activeTab === 'guilds'
              ? 'border-[#c48e24] bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] text-[#141518] shadow'
              : 'border-[#dfd9cc] bg-white text-[#23252b] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200'
          }`}
        >
          <Swords className="h-4 w-4" />
          <span>Lonca Başvurularım ({appliedGuilds.length})</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="mt-5">
        {activeTab === 'servers' && (
          <div className="space-y-3">
            {savedServers.length === 0 ? (
              <div className="rounded-2xl border border-[#dfd9cc] bg-white p-8 text-center text-sm text-[#5c5e68] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-[#9c9ea8]">
                Henüz kaydettiğiniz bir sunucu yok. Ana sayfadan sunucu kartlarındaki kaydet ikonuna tıklayabilirsiniz.
              </div>
            ) : (
              savedServers.map((srv) => (
                <div
                  key={srv.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#dfd9cc] bg-white p-5 shadow-sm sm:flex-row sm:items-center dark:border-[#2f323b] dark:bg-[#1f2127]"
                >
                  <div className="flex items-start gap-3.5">
                    <EntityLogo logoUrl={srv.logoUrl} name={srv.name} kind="server" size="sm" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-[family-name:var(--font-display)] text-xl font-extrabold text-[#16181d] dark:text-white">
                          {srv.name}
                        </h3>
                        <span className="rounded bg-[#d4a13a]/15 px-2 py-0.5 font-mono text-xs font-bold text-[#9a6712] dark:text-[#f4c861]">
                          Lv. {srv.levelRange}
                        </span>
                        <span className="rounded bg-[#e5481d]/12 px-2 py-0.5 text-xs font-bold text-[#c23117] dark:text-[#ff8a5c]">
                          {srv.type}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#5c5e68] dark:text-[#9c9ea8]">{srv.tagline}</p>
                      <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#23252b] dark:text-zinc-300">
                        <Calendar className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
                        <span>Açılış: {formatOpeningDateTr(srv.openingDate)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        toggleSaveServer(srv.slug);
                        showToast(`"${srv.name}" kayıtlılardan çıkarıldı.`);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3 py-2 text-xs font-bold text-[#5c5e68] hover:text-rose-600 dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-300"
                    >
                      <Bookmark className="h-3.5 w-3.5 fill-current" />
                      <span>Kaldır</span>
                    </button>
                    <Link
                      href={`/sunucu/${srv.slug}`}
                      className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-4 py-2 text-xs font-extrabold text-[#141518]"
                    >
                      <span>Detay</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'guides' && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {savedGuides.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-[#dfd9cc] bg-white p-8 text-center text-sm text-[#5c5e68] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-[#9c9ea8]">
                Henüz kaydettiğiniz bir rehber bulunmuyor. Rehberler sayfasından dilediğiniz kılavuzu kaydedebilirsiniz.
              </div>
            ) : (
              savedGuides.map((guide) => (
                <div
                  key={guide.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#dfd9cc] bg-white p-5 shadow-sm dark:border-[#2f323b] dark:bg-[#1f2127]"
                >
                  <div>
                    <span className="rounded bg-[#d4a13a]/15 px-2 py-0.5 text-[11px] font-bold text-[#9a6712] dark:text-[#f4c861]">
                      {guide.category}
                    </span>
                    <h3 className="mt-2 font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
                      {guide.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-[#5c5e68] dark:text-[#9c9ea8]">
                      {guide.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#ece8df] pt-3 dark:border-[#2f323b]">
                    <button
                      type="button"
                      onClick={() => {
                        toggleSaveGuide(guide.slug);
                        showToast('Rehber kayıtlılardan çıkarıldı.');
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#5c5e68] hover:text-rose-600 dark:text-zinc-400"
                    >
                      <Bookmark className="h-3.5 w-3.5 fill-current" />
                      <span>Kaldır</span>
                    </button>
                    <Link
                      href={`/rehberler/${guide.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#9a6712] hover:underline dark:text-[#f4c861]"
                    >
                      <span>Rehberi Oku</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'guilds' && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {appliedGuilds.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-[#dfd9cc] bg-white p-8 text-center text-sm text-[#5c5e68] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-[#9c9ea8]">
                Henüz bir loncaya başvuru yapmadınız.{' '}
                <Link href="/loncalar" className="font-bold text-[#9a6712] underline dark:text-[#f4c861]">
                  Lonca Tanıtımları
                </Link>{' '}
                sayfasından ekipleri inceleyebilirsiniz.
              </div>
            ) : (
              appliedGuilds.map((guild) => {
                const appInfo = user.guildApplications.find((a) => a.guildId === guild.id);
                return (
                  <div key={guild.id} className="flex flex-col gap-2.5">
                    {appInfo && (
                      <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-300">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                          <span>Başvuru Tarihi: {appInfo.appliedAt}</span>
                          <div className="flex flex-wrap gap-2 font-mono">
                            {appInfo.discordTag && <span>DC: {appInfo.discordTag}</span>}
                          </div>
                        </div>
                        {appInfo.note && (
                          <p className="mt-1 text-[11px] opacity-90">Not: {appInfo.note}</p>
                        )}
                      </div>
                    )}
                    <GuildCard guild={guild} />
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
