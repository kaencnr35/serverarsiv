import Image from 'next/image';
import Link from 'next/link';
import { BookOpen, ShieldCheck, Swords, UserCheck } from 'lucide-react';
import { COMMUNITY_LINKS } from '@/config/community';
import { GUIDES_DATA } from '@/data/guides';
import { DiscordIcon } from './SocialIcons';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#2b2d35] bg-[#141519] text-zinc-300">
      <div className="sa-forge-gradient h-[3px] w-full opacity-90" />

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <Image
              src="/logo.png"
              alt="ServerArşiv"
              width={32}
              height={32}
              className="h-8 w-8 object-contain"
            />
            <span className="font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-white">
              SERVER<span className="sa-heading-gradient">ARŞİV</span>
            </span>
          </div>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#9c9ea8]">
            Türkiye’nin en güncel Metin2 PvP sunucu listesi, canlı açılış takvimi, lonca tanıtım merkezi ve kapsamlı oyun rehberi platformu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#b8bac4]">
          <Link href="/" className="transition-colors hover:text-[#f4c861]">
            Sunucular
          </Link>
          <Link href="/?hafta=1" className="transition-colors hover:text-[#f4c861]">
            Bu Hafta Açılacaklar
          </Link>
          <Link
            href="/loncalar"
            className="inline-flex items-center gap-1 transition-colors hover:text-[#ff8a5c]"
          >
            <Swords className="h-3.5 w-3.5 text-[#ff6b2b]" />
            <span>Loncalar</span>
          </Link>
          <Link
            href="/rehberler"
            className="inline-flex items-center gap-1 transition-colors hover:text-[#f4c861]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#f4c861]" />
            <span>Rehberler ({GUIDES_DATA.length})</span>
          </Link>
          <Link
            href="/profil"
            className="inline-flex items-center gap-1 transition-colors hover:text-[#f4c861]"
          >
            <UserCheck className="h-3.5 w-3.5 text-[#d4a13a]" />
            <span>Profilim</span>
          </Link>
          <Link
            href="/lonca-logo"
            className="transition-colors hover:text-[#f4c861]"
          >
            Lonca Logosu Aracı
          </Link>
          <a
            href={COMMUNITY_LINKS.discord}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#5865F2]/35 bg-[#5865F2]/12 px-2.5 py-1 text-[#c7d0ff] transition-colors hover:border-[#5865F2]/70 hover:bg-[#5865F2]/25 hover:text-white"
          >
            <DiscordIcon className="h-3.5 w-3.5 text-[#8ea1e1]" />
            <span>Discord</span>
          </a>
          <a
            href="/.well-known/security.txt"
            className="inline-flex items-center gap-1 text-zinc-400 transition-colors hover:text-[#f4c861]"
          >
            <span>Güvenlik</span>
          </a>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2f323b] bg-[#1c1e24] px-3 py-1 text-zinc-300">
            <ShieldCheck className="h-3.5 w-3.5 text-[#f4c861]" />
            <span>Açık & Koyu Tema</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
