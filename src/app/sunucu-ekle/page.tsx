import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, PlusCircle } from 'lucide-react';
import { AddServerForm } from '@/components/AddServerForm';

export const metadata: Metadata = {
  title: 'Sunucu Ekle | ServerArşiv',
  description:
    'Metin2 PvP sunucunuzu ServerArşiv listesine ücretsiz ekleyin, sistemlerinizi ve 468×190 banner görsellerinizi yayınlayın.',
};

export default function AddServerPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5c5e68] transition-colors hover:text-[#9a6712] dark:text-zinc-400 dark:hover:text-[#f4c861]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Sunucu Listesine Dön</span>
        </Link>
      </div>

      <header className="mb-6 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#f4c861] via-[#d4a13a] to-[#e5481d] text-[#141518] shadow-[0_4px_14px_rgba(212,161,58,0.35)]">
          <PlusCircle className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[#16181d] sm:text-4xl dark:text-white">
            Sunucu <span className="sa-heading-gradient">Ekle</span>
          </h1>
          <p className="mt-1 text-sm text-[#5c5e68] dark:text-[#9c9ea8]">
            Standart sunucu ilanınızı ücretsiz yayınlayın; VIP sıralama ve reklam alanları için Discord üzerinden bize ulaşın.
          </p>
        </div>
      </header>

      <AddServerForm />
    </div>
  );
}
