'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  CalendarClock,
  ChevronDown,
  LogIn,
  LogOut,
  Megaphone,
  Menu,
  Palette,
  Plus,
  Shield,
  ShieldCheck,
  Swords,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { COMMUNITY_LINKS } from '@/config/community';
import { useAuth } from '@/context/AuthContext';
import { useGuilds } from '@/context/GuildContext';
import { useServers } from '@/context/ServerContext';
import { GUIDES_DATA } from '@/data/guides';
import { isWithinNextSevenDays } from '@/data/servers';
import { useNowMs } from '@/lib/useIsHydrated';
import { NotificationsBell } from './NotificationsBell';
import { DiscordIcon } from './SocialIcons';
import { ThemeToggle } from './ThemeToggle';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const pathname = usePathname();
  const nowMs = useNowMs();

  const { servers, openAddModal, showToast } = useServers();
  const { guilds, openAddGuildModal } = useGuilds();
  const { user, isAdmin, openLoginModal, openRegisterModal, logout } = useAuth();

  const approvedServers = servers.filter((s) => (s.status ?? 'approved') === 'approved');
  const approvedGuilds = guilds.filter((g) => (g.status ?? 'approved') === 'approved');
  const thisWeekCount = approvedServers.filter((s) =>
    isWithinNextSevenDays(s.openingDate, nowMs)
  ).length;
  const guidesCount = GUIDES_DATA.length;
  const guildsCount = approvedGuilds.length;

  return (
    <header className="sticky top-0 z-40 border-b border-[#dfd9cc] bg-white/92 shadow-[0_4px_20px_rgba(20,18,14,0.06)] backdrop-blur-xl transition-colors dark:border-[#2c2f38] dark:bg-[#17191e]/94 dark:shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
      {/* Top 3px forged gold -> ember bar */}
      <div className="sa-forge-gradient h-[3px] w-full" />

      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-1.5 px-2.5 sm:gap-2 sm:px-4 lg:px-5">
        {/* Logo */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="group flex shrink-0 items-center gap-1.5 focus:outline-none sm:gap-2.5"
        >
          <Image
            src="/logo.png"
            alt="ServerArşiv Logosu"
            width={40}
            height={40}
            priority
            className="h-8 w-8 shrink-0 object-contain drop-shadow-[0_2px_8px_rgba(212,161,58,0.38)] sm:h-10 sm:w-10"
          />
          <div className="flex flex-col leading-none">
            <span className="font-[family-name:var(--font-display)] text-lg font-extrabold tracking-tight sm:text-2xl">
              <span className="text-[#16181d] transition-colors group-hover:text-[#b47b16] dark:text-[#faf8f5] dark:group-hover:text-[#f4c861]">
                SERVER
              </span>
              <span className="sa-heading-gradient">ARŞİV</span>
            </span>
            <span className="whitespace-nowrap text-[8px] font-bold tracking-[0.1em] text-[#5c5e68] uppercase sm:text-[10px] sm:tracking-[0.16em] dark:text-[#9c9ea8]">
              Metin2 PvP Arşivi
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 xl:flex min-[1400px]:gap-1.5" aria-label="Ana menü">
          <Link
            href="/?hafta=1"
            className="inline-flex items-center gap-1 rounded-xl border border-transparent px-2 py-1.5 text-xs font-bold whitespace-nowrap text-[#23252b] transition-colors hover:border-[#dfd9cc] hover:bg-[#f6f4ef] hover:text-[#b47b16] min-[1400px]:gap-1.5 min-[1400px]:px-2.5 min-[1400px]:text-[13px] dark:text-zinc-200 dark:hover:border-[#2f323b] dark:hover:bg-[#1f2127] dark:hover:text-[#f4c861]"
          >
            <CalendarClock className="h-4 w-4 text-[#e5481d] dark:text-[#ff6b2b]" />
            <span className="min-[1400px]:hidden">Bu Hafta</span>
            <span className="hidden min-[1400px]:inline">Bu Hafta Açılacaklar</span>
            <span className="rounded-full bg-[#d4a13a]/15 px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#9a6712] dark:bg-[#d4a13a]/20 dark:text-[#f4c861]">
              {thisWeekCount}
            </span>
          </Link>

          <Link
            href="/loncalar"
            className={`inline-flex items-center gap-1 rounded-xl border px-2 py-1.5 text-xs font-bold whitespace-nowrap transition-colors min-[1400px]:gap-1.5 min-[1400px]:px-2.5 min-[1400px]:text-[13px] ${
              pathname === '/loncalar'
                ? 'border-[#d4a13a]/45 bg-[#d4a13a]/12 text-[#9a6712] dark:border-[#f4c861]/40 dark:bg-[#d4a13a]/15 dark:text-[#f4c861]'
                : 'border-transparent text-[#23252b] hover:border-[#dfd9cc] hover:bg-[#f6f4ef] hover:text-[#b47b16] dark:text-zinc-200 dark:hover:border-[#2f323b] dark:hover:bg-[#1f2127] dark:hover:text-[#f4c861]'
            }`}
          >
            <Swords className="h-4 w-4 text-[#e5481d] dark:text-[#ff6b2b]" />
            <span>Loncalar</span>
            <span className="rounded-full bg-[#e5481d]/12 px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#c23117] dark:bg-[#ff6b2b]/18 dark:text-[#ff8a5c]">
              {guildsCount}
            </span>
          </Link>

          <Link
            href="/rehberler"
            className={`inline-flex items-center gap-1 rounded-xl border px-2 py-1.5 text-xs font-bold whitespace-nowrap transition-colors min-[1400px]:gap-1.5 min-[1400px]:px-2.5 min-[1400px]:text-[13px] ${
              pathname.startsWith('/rehberler')
                ? 'border-[#d4a13a]/45 bg-[#d4a13a]/12 text-[#9a6712] dark:border-[#f4c861]/40 dark:bg-[#d4a13a]/15 dark:text-[#f4c861]'
                : 'border-transparent text-[#23252b] hover:border-[#dfd9cc] hover:bg-[#f6f4ef] hover:text-[#b47b16] dark:text-zinc-200 dark:hover:border-[#2f323b] dark:hover:bg-[#1f2127] dark:hover:text-[#f4c861]'
            }`}
          >
            <BookOpen className="h-4 w-4 text-[#c88a1e] dark:text-[#f4c861]" />
            <span>Rehberler</span>
            <span className="rounded-full bg-[#d4a13a]/15 px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#9a6712] dark:bg-[#d4a13a]/20 dark:text-[#f4c861]">
              {guidesCount}
            </span>
          </Link>

          <Link
            href="/lonca-logo"
            className={`inline-flex items-center gap-1 rounded-xl border px-2 py-1.5 text-xs font-bold whitespace-nowrap transition-colors min-[1400px]:gap-1.5 min-[1400px]:px-2.5 min-[1400px]:text-[13px] ${
              pathname === '/lonca-logo'
                ? 'border-[#d4a13a]/45 bg-[#d4a13a]/12 text-[#9a6712] dark:border-[#f4c861]/40 dark:bg-[#d4a13a]/15 dark:text-[#f4c861]'
                : 'border-transparent text-[#23252b] hover:border-[#dfd9cc] hover:bg-[#f6f4ef] hover:text-[#b47b16] dark:text-zinc-200 dark:hover:border-[#2f323b] dark:hover:bg-[#1f2127] dark:hover:text-[#f4c861]'
            }`}
          >
            <Palette className="h-4 w-4 text-[#e5481d] dark:text-[#ff6b2b]" />
            <span className="min-[1400px]:hidden">Logo</span>
            <span className="hidden min-[1400px]:inline">Lonca Logosu</span>
          </Link>

          <div className="mx-0.5 h-6 w-px bg-[#dfd9cc] dark:bg-[#2f323b]" aria-hidden="true" />

          {/* Official Community Links */}
          <a
            href={COMMUNITY_LINKS.discord}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="ServerArşiv Discord Sunucusu"
            title="Discord Sunucumuza Katıl"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#dfd9cc] bg-[#f6f4ef] text-[#5865F2] transition-colors hover:border-[#5865F2]/60 hover:bg-[#5865F2]/12 dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-[#8ea1e1] dark:hover:border-[#5865F2]/60 dark:hover:bg-[#5865F2]/20"
          >
            <DiscordIcon className="h-4 w-4" />
          </a>

          {/* Notifications & Theme Toggle */}
          <NotificationsBell />
          <ThemeToggle size="compact" />

          <button
            type="button"
            onClick={openAddModal}
            className="ml-0.5 inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-2.5 py-1.5 text-xs font-extrabold whitespace-nowrap text-[#141518] shadow-[0_4px_14px_rgba(212,161,58,0.32)] transition-all hover:brightness-105 active:scale-[0.98] min-[1400px]:px-3 min-[1400px]:py-2 min-[1400px]:text-[13px]"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Sunucu Ekle</span>
          </button>

          {/* Auth Controls */}
          {user ? (
            <div className="relative ml-1">
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#d8d1c2] bg-[#ece8df] px-3 py-1.5 text-xs font-bold text-[#16181d] transition-colors hover:border-[#d4a13a] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-white"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-[#f4c861] to-[#e5481d] text-[10px] font-extrabold text-[#141518]">
                  {user.username.slice(0, 2).toUpperCase()}
                </span>
                <span className="max-w-[96px] truncate">{user.username}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#5c5e68] dark:text-zinc-400" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-[#dfd9cc] bg-white p-1.5 shadow-xl dark:border-[#2f323b] dark:bg-[#1f2127]">
                  <Link
                    href="/profil"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-[#23252b] hover:bg-[#f6f4ef] hover:text-[#9a6712] dark:text-zinc-200 dark:hover:bg-[#17191e] dark:hover:text-[#f4c861]"
                  >
                    <UserCheck className="h-4 w-4 text-[#d4a13a]" />
                    <span>Profilim & Kayıtlılar</span>
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-[#c23117] hover:bg-[#e5481d]/10 dark:text-[#ff8a5c]"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      <span>Yönetim Paneli</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      openAddGuildModal();
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold text-[#23252b] hover:bg-[#f6f4ef] hover:text-[#9a6712] dark:text-zinc-200 dark:hover:bg-[#17191e] dark:hover:text-[#f4c861]"
                  >
                    <Shield className="h-4 w-4 text-[#e5481d]" />
                    <span>Lonca Tanıtımı Ekle</span>
                  </button>
                  <div className="my-1 h-px bg-[#ece8df] dark:bg-[#2f323b]" />
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                      showToast('Çıkış yapıldı.');
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold text-rose-600 hover:bg-rose-500/10 dark:text-rose-300"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Çıkış Yap</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={openLoginModal}
              className="ml-0.5 inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[#d8d1c2] bg-[#ece8df] px-2.5 py-1.5 text-xs font-bold whitespace-nowrap text-[#16181d] transition-colors hover:border-[#d4a13a] hover:text-[#9a6712] min-[1400px]:px-3 min-[1400px]:py-2 min-[1400px]:text-[13px] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200 dark:hover:text-[#f4c861]"
            >
              <LogIn className="h-4 w-4 text-[#c88a1e] dark:text-[#f4c861]" />
              <span>Giriş Yap</span>
            </button>
          )}
        </nav>

        {/* Tablet Nav (md..xl) */}
        <div className="hidden items-center gap-2 md:flex xl:hidden">
          <Link
            href="/loncalar"
            className="rounded-lg px-2 py-1.5 text-xs font-bold text-[#23252b] hover:text-[#b47b16] dark:text-zinc-200"
          >
            Loncalar
          </Link>
          <Link
            href="/rehberler"
            className="rounded-lg px-2 py-1.5 text-xs font-bold text-[#23252b] hover:text-[#b47b16] dark:text-zinc-200"
          >
            Rehberler
          </Link>
          <Link
            href="/lonca-logo"
            className="rounded-lg px-2 py-1.5 text-xs font-bold text-[#23252b] hover:text-[#b47b16] dark:text-zinc-200"
          >
            Lonca Logosu
          </Link>
          {isAdmin && (
            <Link
              href="/admin"
              className="rounded-lg px-2 py-1.5 text-xs font-bold text-[#c23117] dark:text-[#ff8a5c]"
            >
              Admin
            </Link>
          )}
          <NotificationsBell />
          <ThemeToggle size="compact" />
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-gradient-to-r from-[#f4c861] to-[#d4a13a] px-3 py-1.5 text-xs font-extrabold whitespace-nowrap text-[#141518]"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>Sunucu Ekle</span>
          </button>
          {user ? (
            <Link
              href="/profil"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8d1c2] bg-[#ece8df] px-2.5 py-1.5 text-xs font-bold text-[#16181d] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-white"
            >
              <User className="h-3.5 w-3.5 text-[#d4a13a]" />
              <span>{user.username}</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={openLoginModal}
              className="cursor-pointer rounded-lg border border-[#d8d1c2] bg-[#ece8df] px-2.5 py-1.5 text-xs font-bold text-[#16181d] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200"
            >
              Giriş
            </button>
          )}
        </div>

        {/* Mobile Actions (< md) */}
        <div className="flex shrink-0 items-center gap-1 md:hidden">
          <NotificationsBell />
          <ThemeToggle size="compact" />
          {user ? (
            <Link
              href="/profil"
              aria-label="Profilim"
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#d4a13a]/45 bg-[#d4a13a]/15 text-[11px] font-extrabold text-[#9a6712] dark:text-[#f4c861]"
            >
              {user.username.slice(0, 2).toUpperCase()}
            </Link>
          ) : (
            <button
              type="button"
              onClick={openLoginModal}
              aria-label="Üye Girişi"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-[#d8d1c2] bg-[#ece8df] text-[#16181d] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200"
            >
              <User className="h-4 w-4 text-[#c88a1e] dark:text-[#f4c861]" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            aria-expanded={mobileOpen}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-[#d8d1c2] bg-[#ece8df] text-[#16181d] transition-colors hover:border-[#d4a13a] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200 dark:hover:text-[#f4c861]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#dfd9cc] bg-white px-4 py-3.5 xl:hidden dark:border-[#2c2f38] dark:bg-[#17191e]">
          <div className="flex flex-col gap-2">
            <Link
              href="/?hafta=1"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-xl border border-[#dfd9cc] bg-[#f6f4ef] px-3.5 py-2.5 text-sm font-semibold text-[#16181d] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200"
            >
              <span className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-[#e5481d]" />
                Bu Hafta Açılacaklar
              </span>
              <span className="rounded-full bg-[#d4a13a]/15 px-2 py-0.5 font-mono text-xs font-bold text-[#9a6712] dark:text-[#f4c861]">
                {thisWeekCount}
              </span>
            </Link>

            <Link
              href="/loncalar"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-xl border border-[#dfd9cc] bg-[#f6f4ef] px-3.5 py-2.5 text-sm font-semibold text-[#16181d] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200"
            >
              <span className="flex items-center gap-2">
                <Swords className="h-4 w-4 text-[#e5481d]" />
                Loncalar
              </span>
              <span className="rounded-full bg-[#e5481d]/15 px-2 py-0.5 font-mono text-xs font-bold text-[#c23117] dark:text-[#ff8a5c]">
                {guildsCount}
              </span>
            </Link>

            <Link
              href="/rehberler"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-xl border border-[#dfd9cc] bg-[#f6f4ef] px-3.5 py-2.5 text-sm font-semibold text-[#16181d] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200"
            >
              <span className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#c88a1e] dark:text-[#f4c861]" />
                Rehberler
              </span>
              <span className="rounded-full bg-[#d4a13a]/15 px-2 py-0.5 font-mono text-xs font-bold text-[#9a6712] dark:text-[#f4c861]">
                {guidesCount}
              </span>
            </Link>

            <Link
              href="/lonca-logo"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-xl border border-[#dfd9cc] bg-[#f6f4ef] px-3.5 py-2.5 text-sm font-semibold text-[#16181d] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200"
            >
              <span className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-[#e5481d]" />
                Lonca Logosu Aracı
              </span>
              <span className="rounded-full bg-[#e5481d]/15 px-2 py-0.5 font-mono text-xs font-bold text-[#c23117] dark:text-[#ff8a5c]">
                16×12
              </span>
            </Link>

            <Link
              href="/reklam"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-xl border border-[#dfd9cc] bg-[#f6f4ef] px-3.5 py-2.5 text-sm font-semibold text-[#16181d] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200"
            >
              <span className="flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-[#d4a13a]" />
                Reklam &amp; VIP Vitrin
              </span>
              <span className="rounded-full bg-[#d4a13a]/15 px-2 py-0.5 font-mono text-xs font-bold text-[#9a6712] dark:text-[#f4c861]">
                Alanlar
              </span>
            </Link>

            <div className="mt-1 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openAddModal();
                }}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-3 py-2.5 text-xs font-extrabold text-[#141518]"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span>Sunucu Ekle</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openAddGuildModal();
                }}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#dfd9cc] bg-[#f6f4ef] px-3 py-2.5 text-xs font-bold text-[#16181d] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200"
              >
                <Shield className="h-4 w-4 text-[#e5481d]" />
                <span>Lonca Ekle</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <a
                href={COMMUNITY_LINKS.discord}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#5865F2]/35 bg-[#5865F2]/10 px-3 py-2 text-xs font-bold text-[#4752c4] transition-colors hover:bg-[#5865F2]/18 dark:border-[#5865F2]/40 dark:bg-[#5865F2]/15 dark:text-[#9eaef5]"
              >
                <DiscordIcon className="h-4 w-4" />
                <span>Discord</span>
              </a>
            </div>

            {user ? (
              <div className="grid grid-cols-2 gap-2">
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl border border-[#e5481d]/40 bg-[#e5481d]/10 px-3 py-2 text-xs font-bold text-[#c23117] dark:text-[#ff8a5c]"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Yönetim Paneli</span>
                  </Link>
                )}
                <Link
                  href="/profil"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-3 py-2 text-xs font-bold text-[#9a6712] dark:text-[#f4c861]"
                >
                  <UserCheck className="h-4 w-4" />
                  <span>Profilim</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                    showToast('Çıkış yapıldı.');
                  }}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-600 dark:text-rose-300"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Çıkış Yap</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openLoginModal();
                  }}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#dfd9cc] bg-[#f6f4ef] px-3 py-2 text-xs font-bold text-[#16181d] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200"
                >
                  <LogIn className="h-4 w-4 text-[#c88a1e] dark:text-[#f4c861]" />
                  <span>Giriş Yap</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openRegisterModal();
                  }}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#d4a13a]/40 bg-[#d4a13a]/12 px-3 py-2 text-xs font-bold text-[#9a6712] dark:text-[#f4c861]"
                >
                  <User className="h-4 w-4" />
                  <span>Kayıt Ol</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
