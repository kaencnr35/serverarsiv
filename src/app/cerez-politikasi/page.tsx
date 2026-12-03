import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Cookie } from 'lucide-react';
import { SITE_NAME } from '@/config/site';

export const metadata: Metadata = {
  title: 'Çerez Politikası',
  description: `${SITE_NAME} zorunlu oturum ve tema tercihi çerezleri hakkında bilgilendirme.`,
  alternates: { canonical: '/cerez-politikasi' },
};

export default function CookiePolicyPage() {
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
          <Cookie className="h-4 w-4 text-[#e5481d]" />
          <span>Çerez Bilgilendirmesi</span>
        </div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-extrabold text-[#16181d] dark:text-white">
          Çerez Politikası
        </h1>

        <section className="space-y-2 text-sm leading-relaxed text-[#3a3c44] dark:text-zinc-300">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
            1. Kullanılan Çerezler ve Yerel Depolama
          </h2>
          <p>
            {SITE_NAME}, üye ve yönetici girişlerinin güvenliğini sağlamak için yalnızca zorunlu HttpOnly oturum çerezi (<code>sa_session</code>) kullanır. Ayrıca koyu/açık tema tercihiniz ve okuduğunuz bildirim listesi tarayıcınızın yerel depolama alanında (<code>localStorage</code>) saklanır.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#3a3c44] dark:text-zinc-300">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
            2. Üçüncü Taraf Çerezler
          </h2>
          <p>
            Platformda bot saldırılarını ve otomatik form gönderimlerini engellemek amacıyla Cloudflare Turnstile güvenlik doğrulaması etkinleştirildiğinde Cloudflare tarafından teknik güvenlik çerezleri kullanılabilir. Kişiselleştirilmiş üçüncü taraf reklam takip çerezi kullanılmamaktadır.
          </p>
        </section>
      </article>
    </div>
  );
}
