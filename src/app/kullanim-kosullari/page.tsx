import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';
import { SITE_NAME } from '@/config/site';

export const metadata: Metadata = {
  title: 'Kullanım Koşulları',
  description: `${SITE_NAME} sunucu listeleme, lonca tanıtımı ve topluluk kuralları.`,
  alternates: { canonical: '/kullanim-kosullari' },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 rounded-xl border border-[#dfd9cc] bg-white px-3.5 py-2 text-xs font-bold text-[#23252b] shadow-sm hover:border-[#d4a13a] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Ana Sayfaya Dön</span>
      </Link>

      <article className="space-y-5 rounded-2xl border border-[#dfd9cc] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-[#2f323b] dark:bg-[#1f2127]">
        <div className="flex items-center gap-2.5 text-xs font-extrabold tracking-wider text-[#9a6712] uppercase dark:text-[#f4c861]">
          <FileText className="h-4 w-4 text-[#e5481d]" />
          <span>Kullanım Şartları</span>
        </div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-extrabold text-[#16181d] dark:text-white">
          Kullanım Koşulları
        </h1>
        <p className="text-xs text-[#5c5e68] dark:text-[#9c9ea8]">Son güncelleme: 03 Aralık 2026</p>

        <section className="space-y-2 text-sm leading-relaxed text-[#3a3c44] dark:text-zinc-300">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
            1. İlan Yayınlama ve Moderasyon
          </h2>
          <p>
            {SITE_NAME} üzerine üye kullanıcıların gönderdiği tüm standart sunucu ve lonca ilanları ücretsizdir; ancak sahte tarih, yanıltıcı bağlantı veya zararlı içerik barındırmaması için yönetici onayından geçirildikten sonra yayına alınır.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#3a3c44] dark:text-zinc-300">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
            2. Yasaklı İçerikler ve Sorumluluk
          </h2>
          <p>
            Kimlik avı (phishing), zararlı dosya bağlantısı, otomatik bot oy manipülasyonu veya telif hakkı ihlali içeren ilanlar ve yorumlar önceden bildirim yapılmaksızın kaldırılır ve ilgili hesap kalıcı olarak engellenebilir. Listelenen dış bağlantılardaki oyun sunucularının işleyişinden ilgili sunucu yönetimleri sorumludur.
          </p>
        </section>
      </article>
    </div>
  );
}
