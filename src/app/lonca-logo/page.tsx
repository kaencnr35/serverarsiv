import type { Metadata } from 'next';
import { Palette } from 'lucide-react';
import { GuildLogoTool } from '@/components/GuildLogoTool';

export const metadata: Metadata = {
  title: 'Lonca Logosu Aracı (16×12) | ServerArşiv',
  description:
    'Metin2 lonca amblemini 16×12 piksel olarak çizin veya görselinizden otomatik oluşturun; TGA, BMP ve PNG olarak indirin.',
};

export default function GuildLogoPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#f4c861] via-[#d4a13a] to-[#e5481d] text-[#141518] shadow-[0_4px_14px_rgba(212,161,58,0.35)]">
          <Palette className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[#16181d] sm:text-4xl dark:text-white">
            Lonca Logosu <span className="sa-heading-gradient">Aracı</span>
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#5c5e68] dark:text-[#9c9ea8]">
            Lonca amblemi 16×12 pikseldir. Piksel piksel çizin ya da kendi görselinizi yükleyip otomatik küçültün,
            ardından oyuna uygun biçimde indirin.
          </p>
        </div>
      </header>

      <GuildLogoTool />

      <section className="mt-8 grid gap-4 sm:grid-cols-3" aria-label="İpuçları">
        {[
          ['Sade tutun', 'Çok küçük alanda ince detaylar kaybolur. Kalın hatlar ve 2–3 ana renk en iyi sonucu verir.'],
          ['Kontrast kullanın', 'Koyu zemin üzerinde açık, açık zemin üzerinde koyu renkler logonun okunurluğunu artırır.'],
          ['1× önizlemeyi izleyin', 'Gerçek boyut önizlemesi oyundaki görünüme en yakın sonucu gösterir.'],
        ].map(([title, text]) => (
          <div key={title} className="rounded-2xl border border-[#dfd9cc] bg-white p-4 dark:border-[#2f323b] dark:bg-[#1f2127]">
            <h3 className="font-[family-name:var(--font-display)] text-sm font-extrabold text-[#16181d] dark:text-white">{title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#5c5e68] dark:text-[#9c9ea8]">{text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
