import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Shield } from 'lucide-react';
import { SITE_NAME } from '@/config/site';

export const metadata: Metadata = {
  title: 'Gizlilik Politikası',
  description: `${SITE_NAME} üyelik, oturum güvenliği ve kişisel veri gizliliği politikası.`,
  alternates: { canonical: '/gizlilik-politikasi' },
};

export default function PrivacyPolicyPage() {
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
          <Shield className="h-4 w-4 text-[#e5481d]" />
          <span>Yasal Bilgilendirme</span>
        </div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-extrabold text-[#16181d] dark:text-white">
          Gizlilik Politikası
        </h1>
        <p className="text-xs text-[#5c5e68] dark:text-[#9c9ea8]">Son güncelleme: 03 Aralık 2026</p>

        <section className="space-y-2 text-sm leading-relaxed text-[#3a3c44] dark:text-zinc-300">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
            1. Toplanan Bilgiler
          </h2>
          <p>
            {SITE_NAME} platformuna üye olduğunuzda yalnızca kullanıcı adınız, e-posta adresiniz, seçtiğiniz oyun içi rol/krallık bilgileri ve gönüllü olarak eklediğiniz Discord iletişim adresiniz işlenir. Şifreler tek yönlü kriptografik hash (scrypt) yöntemiyle saklanır ve hiçbir zaman düz metin olarak tutulmaz.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#3a3c44] dark:text-zinc-300">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
            2. Verilerin Kullanım Amacı
          </h2>
          <p>
            Bilgileriniz; oturum güvenliğinizin sağlanması, sunucu ve lonca ilanlarınızın yönetilmesi, lonca başvurularında Discord iletişim bilginizin ilgili lonca liderine iletilmesi ve spam oylamaların engellenmesi amacıyla kullanılır. Üçüncü taraf reklam ağlarına satılmaz veya devredilmez.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#3a3c44] dark:text-zinc-300">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] dark:text-white">
            3. Hesap ve Veri Silme Hakları
          </h2>
          <p>
            Üyelik hesabınızın ve ilanlarınızın kaldırılmasını istediğiniz her an{' '}
            <Link href="/telif-iletisim" className="font-bold text-[#9a6712] underline dark:text-[#f4c861]">
              Telif &amp; İletişim
            </Link>{' '}
            sayfamızda yer alan resmi Discord destek kanalı üzerinden talep oluşturabilirsiniz.
          </p>
        </section>
      </article>
    </div>
  );
}
