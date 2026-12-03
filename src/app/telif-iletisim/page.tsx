import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { DiscordIcon } from '@/components/SocialIcons';
import { COMMUNITY_LINKS } from '@/config/community';
import { SITE_NAME } from '@/config/site';

export const metadata: Metadata = {
  title: 'Telif Hakları ve İletişim',
  description: `${SITE_NAME} DMCA / telif bildirimleri, VIP reklam sponsorluğu ve resmi iletişim kanalları.`,
  alternates: { canonical: '/telif-iletisim' },
};

export default function CopyrightContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 rounded-xl border border-[#dfd9cc] bg-white px-3.5 py-2 text-xs font-bold text-[#23252b] shadow-sm hover:border-[#d4a13a] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Ana Sayfaya Dön</span>
      </Link>

      <article className="space-y-6 rounded-2xl border border-[#dfd9cc] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-[#2f323b] dark:bg-[#1f2127]">
        <div className="flex items-center gap-2.5 text-xs font-extrabold tracking-wider text-[#9a6712] uppercase dark:text-[#f4c861]">
          <MailCheck className="h-4 w-4 text-[#e5481d]" />
          <span>Telif &amp; Resmi İletişim</span>
        </div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-extrabold text-[#16181d] dark:text-white">
          Telif Hakları (DMCA) &amp; İletişim
        </h1>

        <section className="space-y-2 text-sm leading-relaxed text-[#3a3c44] dark:text-zinc-300">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
            Telif Hakkı ve Marka Bildirimi
          </h2>
          <p>
            Metin2 markası, oyun içi görseller ve ticari unvanlar ilgili hak sahiplerine aittir. {SITE_NAME}, oyuncular ve bağımsız sunucu yöneticileri için bilgilendirme, açılış takvimi ve rehber arşivi işlevi görür. Hak ihlali oluşturduğunu düşündüğünüz herhangi bir görsel veya içerik için destek kanallarımıza ulaştığınızda 24 saat içinde inceleme ve kaldırma işlemi uygulanır.
          </p>
        </section>

        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#5865F2]/35 bg-[#5865F2]/[0.08] p-4 dark:border-[#5865F2]/40 dark:bg-[#5865F2]/12">
          <a
            href={COMMUNITY_LINKS.discord}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#5865F2] px-4 py-2.5 text-xs font-extrabold text-white hover:brightness-110"
          >
            <DiscordIcon className="h-4 w-4" />
            <span>Discord Destek &amp; Reklam İletişim</span>
          </a>
          <a
            href="/.well-known/security.txt"
            className="rounded-xl border border-[#d8d1c2] bg-white px-4 py-2.5 text-xs font-bold text-[#23252b] hover:border-[#d4a13a] dark:border-[#343742] dark:bg-[#1f2127] dark:text-zinc-200"
          >
            security.txt
          </a>
        </div>
      </article>
    </div>
  );
}
