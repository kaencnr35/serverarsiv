'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, MailWarning, RefreshCw, XCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useServers } from '@/context/ServerContext';

export function EmailVerifyBanner() {
  const { user, resendVerification, refreshUser } = useAuth();
  const { showToast } = useServers();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [statusNotice, setStatusNotice] = useState<'ok' | 'invalid' | null>(null);

  const mailParam = searchParams.get('mail');

  useEffect(() => {
    if (mailParam !== 'onaylandi' && mailParam !== 'gecersiz') return;
    let active = true;
    const nextState = mailParam === 'onaylandi' ? 'ok' : 'invalid';
    Promise.resolve().then(() => {
      if (!active) return;
      setStatusNotice(nextState);
      if (nextState === 'ok') {
        void refreshUser();
      }
      const url = new URL(window.location.href);
      url.searchParams.delete('mail');
      router.replace(`${url.pathname}${url.search}`, { scroll: false });
    });
    return () => {
      active = false;
    };
  }, [mailParam, refreshUser, router]);

  const handleResend = async () => {
    if (sending) return;
    setSending(true);
    try {
      const res = await resendVerification();
      showToast(
        res.ok
          ? 'Onay e-postası tekrar gönderildi! Gelen kutunuzu ve spam klasörünü kontrol edin.'
          : res.error ?? 'Onay maili gönderilemedi.'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {statusNotice === 'ok' && (
        <div className="border-b border-emerald-500/35 bg-emerald-500/12 px-4 py-2.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                E-posta adresiniz başarıyla onaylandı! Artık ilan ekleyebilir, yorum yazabilir, çekilişlere ve ekip panosuna katılabilirsiniz.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              className="cursor-pointer rounded px-2 py-0.5 text-[11px] hover:bg-emerald-500/15"
            >
              Kapat
            </button>
          </div>
        </div>
      )}

      {statusNotice === 'invalid' && (
        <div className="border-b border-rose-500/35 bg-rose-500/12 px-4 py-2.5 text-xs font-bold text-rose-700 dark:text-rose-300">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 shrink-0" />
              <span>
                E-posta onay bağlantısı geçersiz veya süresi dolmuş. Giriş yaptıysanız aşağıdan yeni bir onay bağlantısı isteyebilirsiniz.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              className="cursor-pointer rounded px-2 py-0.5 text-[11px] hover:bg-rose-500/15"
            >
              Kapat
            </button>
          </div>
        </div>
      )}

      {user && user.emailVerified === false && (
        <div className="border-b border-amber-500/40 bg-amber-500/12 px-4 py-2.5 text-xs font-semibold text-amber-900 dark:bg-amber-500/15 dark:text-amber-200">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <MailWarning className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                <strong>{user.email}</strong> adresi henüz onaylanmadı. İlan ekleme, yorum, çekiliş ve ekip ilanı için e-postanızdaki onay bağlantısına tıklayın.
              </span>
            </div>
            <button
              type="button"
              onClick={handleResend}
              disabled={sending}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-600/40 bg-white px-3 py-1 text-[11px] font-extrabold text-amber-900 transition-colors hover:bg-amber-50 disabled:opacity-60 dark:border-amber-400/40 dark:bg-[#1a1c22] dark:text-amber-300"
            >
              <RefreshCw className={`h-3 w-3 ${sending ? 'animate-spin' : ''}`} />
              <span>{sending ? 'Gönderiliyor...' : 'Onay Mailini Tekrar Gönder'}</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
