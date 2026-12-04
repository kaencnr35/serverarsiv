import Image from 'next/image';
import Link from 'next/link';
import { BookOpen, Megaphone, Palette, ShieldCheck, Swords } from 'lucide-react';
import { COMMUNITY_LINKS } from '@/config/community';
import { GUIDES_DATA } from '@/data/guides';
import { DiscordIcon } from './SocialIcons';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#2b2d35] bg-[#141519] text-zinc-300">
      <div className="sa-forge-gradient h-[3px] w-full opacity-90" />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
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
            <p className="text-xs leading-relaxed text-[#9c9ea8]">
              Türkiye’nin en güncel Metin2 PvP sunucu listesi, canlı açılış takvimi, lonca tanıtım merkezi ve kapsamlı oyun rehberi platformu.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={COMMUNITY_LINKS.discord}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#5865F2]/35 bg-[#5865F2]/12 px-2.5 py-1.5 text-xs font-bold text-[#c7d0ff] transition-colors hover:border-[#5865F2]/70 hover:bg-[#5865F2]/25 hover:text-white"
              >
                <DiscordIcon className="h-3.5 w-3.5 text-[#8ea1e1]" />
                <span>Discord</span>
              </a>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#2f323b] bg-[#1c1e24] px-2.5 py-1.5 text-[11px] font-semibold text-zinc-300">
                <ShieldCheck className="h-3.5 w-3.5 text-[#f4c861]" />
                <span>Açık &amp; Koyu Tema</span>
              </span>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h3 className="mb-3 font-[family-name:var(--font-display)] text-xs font-extrabold tracking-wider text-[#f4c861] uppercase">
              Platform
            </h3>
            <ul className="space-y-2 text-xs font-semibold text-[#b8bac4]">
              <li>
                <Link href="/" className="transition-colors hover:text-[#f4c861]">
                  Metin2 PvP Sunucular
                </Link>
              </li>
              <li>
                <Link href="/sunucu-ekle" className="transition-colors hover:text-[#f4c861]">
                  Ücretsiz Sunucu Ekle
                </Link>
              </li>
              <li>
                <Link href="/loncalar" className="inline-flex items-center gap-1.5 transition-colors hover:text-[#ff8a5c]">
                  <Swords className="h-3.5 w-3.5 text-[#ff6b2b]" />
                  <span>Lonca Tanıtımları</span>
                </Link>
              </li>
              <li>
                <Link href="/rehberler" className="inline-flex items-center gap-1.5 transition-colors hover:text-[#f4c861]">
                  <BookOpen className="h-3.5 w-3.5 text-[#f4c861]" />
                  <span>Oyun Rehberleri ({GUIDES_DATA.length})</span>
                </Link>
              </li>
              <li>
                <Link href="/lonca-logo" className="inline-flex items-center gap-1.5 transition-colors hover:text-[#f4c861]">
                  <Palette className="h-3.5 w-3.5 text-[#ff8a5c]" />
                  <span>Lonca Logosu Aracı (16×12)</span>
                </Link>
              </li>
              <li>
                <Link href="/reklam" className="inline-flex items-center gap-1.5 text-[#f4c861] transition-colors hover:underline">
                  <Megaphone className="h-3.5 w-3.5" />
                  <span>Reklam &amp; VIP Vitrin</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Popüler Kategoriler */}
          <div>
            <h3 className="mb-3 font-[family-name:var(--font-display)] text-xs font-extrabold tracking-wider text-[#f4c861] uppercase">
              Popüler Kategoriler
            </h3>
            <ul className="space-y-2 text-xs font-semibold text-[#b8bac4]">
              <li>
                <Link href="/kategori/1-99-emek-serverler" className="transition-colors hover:text-[#f4c861]">
                  1-99 Emek Serverler
                </Link>
              </li>
              <li>
                <Link href="/kategori/1-105-emek-serverler" className="transition-colors hover:text-[#f4c861]">
                  1-105 Emek Serverler
                </Link>
              </li>
              <li>
                <Link href="/kategori/1-120-farm-serverler" className="transition-colors hover:text-[#f4c861]">
                  1-120 Farm Serverler
                </Link>
              </li>
              <li>
                <Link href="/kategori/55-120-farm-serverler" className="transition-colors hover:text-[#f4c861]">
                  55-120 Farm Serverler
                </Link>
              </li>
              <li>
                <Link href="/kategori/wslik-serverler" className="transition-colors hover:text-[#f4c861]">
                  WS&apos;lik Serverler
                </Link>
              </li>
              <li>
                <Link href="/kategori/mobil-metin2-serverler" className="transition-colors hover:text-[#f4c861]">
                  Mobil Uyumlu Serverler
                </Link>
              </li>
              <li>
                <Link href="/kategori/aktif-dolu-sunucular" className="transition-colors hover:text-[#f4c861]">
                  Aktif Dolu Sunucular
                </Link>
              </li>
              <li>
                <Link href="/?sekme=yayincilar" className="transition-colors hover:text-[#f4c861]">
                  Yayıncılar &amp; Videolar
                </Link>
              </li>
              <li>
                <Link href="/?sekme=cekilisler" className="transition-colors hover:text-[#f4c861]">
                  EP Çekilişleri
                </Link>
              </li>
              <li>
                <Link href="/?sekme=ekip-bul" className="transition-colors hover:text-[#f4c861]">
                  Ekip &amp; Duo Bul
                </Link>
              </li>
            </ul>
          </div>

          {/* Yasal & Güvenlik */}
          <div>
            <h3 className="mb-3 font-[family-name:var(--font-display)] text-xs font-extrabold tracking-wider text-[#f4c861] uppercase">
              Yasal &amp; İletişim
            </h3>
            <ul className="space-y-2 text-xs font-semibold text-[#b8bac4]">
              <li>
                <Link href="/gizlilik-politikasi" className="transition-colors hover:text-[#f4c861]">
                  Gizlilik Politikası
                </Link>
              </li>
              <li>
                <Link href="/kullanim-kosullari" className="transition-colors hover:text-[#f4c861]">
                  Kullanım Koşulları
                </Link>
              </li>
              <li>
                <Link href="/cerez-politikasi" className="transition-colors hover:text-[#f4c861]">
                  Çerez Politikası
                </Link>
              </li>
              <li>
                <Link href="/telif-iletisim" className="transition-colors hover:text-[#f4c861]">
                  Telif (DMCA) &amp; İletişim
                </Link>
              </li>
              <li>
                <a href="/.well-known/security.txt" className="text-zinc-400 transition-colors hover:text-[#f4c861]">
                  security.txt
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
