'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, CheckCircle2, KeyRound, LogIn } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export function ResetPasswordClient() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const { openLoginModal } = useAuth();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!token) {
      setError('Sıfırlama bağlantısı eksik veya hatalı.');
      return;
    }
    if (password.length < 6) {
      setError('Yeni şifreniz en az 6 karakter olmalıdır.');
      return;
    }
    if (password !== confirm) {
      setError('Şifreler birbiriyle eşleşmiyor.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? 'Şifre sıfırlanamadı.');
        return;
      }
      setDone(true);
    } catch {
      setError('Sunucu ile bağlantı kurulamadı.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 rounded-xl border border-[#dfd9cc] bg-white px-3.5 py-2 text-xs font-bold text-[#23252b] shadow-sm hover:border-[#d4a13a] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Ana Sayfaya Dön</span>
      </Link>

      <div className="relative overflow-hidden rounded-2xl border border-[#dfd9cc] bg-white p-6 shadow-[var(--shadow-card)] dark:border-[#2f323b] dark:bg-[#1f2127]">
        <div className="sa-forge-gradient pointer-events-none absolute inset-x-0 top-0 h-1" />

        <div className="flex items-center gap-3 border-b border-[#ece8df] pb-4 dark:border-[#2f323b]">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#f4c861] via-[#d4a13a] to-[#e5481d] text-[#141518]">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-xl font-extrabold text-[#16181d] dark:text-white">
              Yeni Şifre Belirle
            </h1>
            <p className="text-xs text-[#5c5e68] dark:text-[#9c9ea8]">
              Hesabınız için güvenli bir şifre oluşturun.
            </p>
          </div>
        </div>

        {done ? (
          <div className="mt-5 space-y-4 text-center">
            <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-500" />
            <p className="text-sm font-bold text-[#16181d] dark:text-white">
              Şifreniz başarıyla güncellendi!
            </p>
            <p className="text-xs text-[#5c5e68] dark:text-[#9c9ea8]">
              Güvenlik gereği eski oturumlar sonlandırıldı. Yeni şifrenizle giriş yapabilirsiniz.
            </p>
            <button
              type="button"
              onClick={openLoginModal}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-5 py-2.5 text-xs font-extrabold text-[#141518]"
            >
              <LogIn className="h-4 w-4" />
              <span>Giriş Yap</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {error && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="reset-pass" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                Yeni Şifre (En az 6 karakter)
              </label>
              <input
                id="reset-pass"
                type="password"
                maxLength={128}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3.5 text-sm text-[#16181d] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
              />
            </div>

            <div>
              <label htmlFor="reset-confirm" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                Yeni Şifre (Tekrar)
              </label>
              <input
                id="reset-confirm"
                type="password"
                maxLength={128}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="••••••"
                className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3.5 text-sm text-[#16181d] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] py-2.5 text-sm font-extrabold text-[#141518] shadow disabled:opacity-60"
            >
              <KeyRound className="h-4 w-4" />
              <span>{submitting ? 'Kaydediliyor...' : 'Şifreyi Güncelle'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
