'use client';

import Link from 'next/link';
import { CheckCircle2, ExternalLink, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useServers } from '@/context/ServerContext';
import { AddServerForm } from './AddServerForm';

export function AddServerModal() {
  const { isAddModalOpen, closeAddModal, toastMessage, clearToast } = useServers();
  const { user } = useAuth();

  return (
    <>
      {/* Global Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed right-4 bottom-5 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-[#d4a13a]/50 bg-white/95 px-4 py-3 text-sm font-semibold text-[#16181d] shadow-[0_12px_36px_rgba(20,18,14,0.2)] backdrop-blur-md dark:border-[#f4c861]/45 dark:bg-[#1f2127]/95 dark:text-zinc-100 dark:shadow-[0_12px_36px_rgba(0,0,0,0.65)]"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#c88a1e] dark:text-[#f4c861]" />
          <span className="flex-1">{toastMessage}</span>
          <button
            type="button"
            onClick={clearToast}
            aria-label="Bildirimi kapat"
            className="cursor-pointer rounded p-1 text-[#5c5e68] hover:bg-[#ece8df] hover:text-[#16181d] dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-server-title"
        >
          <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#dfd9cc] bg-white p-6 shadow-[0_24px_60px_rgba(0,0,0,0.35)] dark:border-[#2f323b] dark:bg-[#1f2127] dark:shadow-[0_24px_60px_rgba(0,0,0,0.8)]">
            <div className="sa-forge-gradient pointer-events-none absolute inset-x-0 top-0 h-1 rounded-t-2xl" />

            <div className="mb-5 flex items-start justify-between gap-4 border-b border-[#ece8df] pb-4 dark:border-[#2f323b]">
              <div>
                <h2
                  id="add-server-title"
                  className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[#16181d] dark:text-white"
                >
                  {user ? 'Ücretsiz Sunucu İlanı Ekle' : 'Ücretsiz İlan Yüklemek İçin Üyelik Gerekli'}
                </h2>
                <p className="mt-1 text-xs font-medium text-[#5c5e68] dark:text-[#9c9ea8]">
                  {user
                    ? 'Standart sunucu ilanınızı ücretsiz yayınlayın; sistemleri, logonuzu ve 468×190 bannerınızı ekleyin.'
                    : 'Üyelik oluşturarak sunucunuzu ücretsiz listeleyebilir, VIP ve banner reklamları için Discord’dan ulaşabilirsiniz.'}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href="/sunucu-ekle"
                  onClick={closeAddModal}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#d8d1c2] bg-[#f6f4ef] px-2.5 py-1.5 text-[11px] font-bold text-[#9a6712] transition-colors hover:border-[#d4a13a] dark:border-[#343742] dark:bg-[#15161b] dark:text-[#f4c861]"
                >
                  <span>Tam Sayfada Aç</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
                <button
                  type="button"
                  onClick={closeAddModal}
                  aria-label="Kapat"
                  className="cursor-pointer rounded-lg border border-[#d8d1c2] bg-[#f6f4ef] p-1.5 text-[#5c5e68] transition-colors hover:border-[#d4a13a] hover:text-[#16181d] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-400 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <AddServerForm isModal onSuccess={closeAddModal} onCancel={closeAddModal} />
          </div>
        </div>
      )}
    </>
  );
}
