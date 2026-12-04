'use client';

import { FormEvent, useState } from 'react';
import { KeyRound, LogIn, Mail, UserPlus, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useServers } from '@/context/ServerContext';
import { KINGDOMS } from '@/data/guilds';
import { CharacterClass, Kingdom, UserRole } from '@/types/server';
import { TurnstileWidget } from './TurnstileWidget';

const CLASSES: CharacterClass[] = ['Savaşçı', 'Ninja', 'Sura', 'Şaman', 'Lycan'];
const ROLES: UserRole[] = ['Üye', 'Lonca Lideri', 'Sunucu Sahibi'];

export function AuthModal() {
  const {
    authModalMode,
    openLoginModal,
    openRegisterModal,
    openForgotModal,
    closeAuthModal,
    login,
    register,
    requestPasswordReset,
  } = useAuth();
  const { showToast } = useServers();

  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotInfo, setForgotInfo] = useState('');

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [kingdom, setKingdom] = useState<Kingdom>('Shinsoo');
  const [favoriteClass, setFavoriteClass] = useState<CharacterClass>('Savaşçı');
  const [role, setRole] = useState<UserRole>('Üye');
  const [regDiscord, setRegDiscord] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!authModalMode) return null;

  const isLogin = authModalMode === 'login';
  const isForgot = authModalMode === 'forgot';

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError('');
    try {
      const res = await login(identifier, loginPassword, turnstileToken);
      if (!res.ok) {
        setError(res.error ?? 'Giriş yapılamadı.');
        return;
      }
      setIdentifier('');
      setLoginPassword('');
      setTurnstileToken('');
      showToast('Başarıyla giriş yaptınız!');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError('');
    setForgotInfo('');
    try {
      const res = await requestPasswordReset(forgotEmail, turnstileToken);
      if (!res.ok) {
        setError(res.error ?? 'İstek gönderilemedi.');
        return;
      }
      setForgotInfo(
        res.message ??
          'Bu e-posta ile kayıtlı bir hesap varsa şifre sıfırlama bağlantısı gönderildi.'
      );
      setForgotEmail('');
      setTurnstileToken('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError('');
    try {
      const res = await register({
        username,
        email,
        password: regPassword,
        kingdom,
        favoriteClass,
        role,
        discordTag: regDiscord,
        turnstileToken,
      });
      if (!res.ok) {
        setError(res.error ?? 'Kayıt tamamlanamadı.');
        return;
      }
      setUsername('');
      setEmail('');
      setRegPassword('');
      setRegDiscord('');
      setTurnstileToken('');
      showToast(
        'Üyeliğiniz oluşturuldu! Gelen kutunuzdaki onay bağlantısına tıklayarak tüm özellikleri açabilirsiniz.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#dfd9cc] bg-white p-6 shadow-[0_24px_60px_rgba(0,0,0,0.35)] dark:border-[#2f323b] dark:bg-[#1f2127]">
        <div className="sa-forge-gradient pointer-events-none absolute inset-x-0 top-0 h-1 rounded-t-2xl" />

        <div className="flex items-start justify-between gap-4 border-b border-[#ece8df] pb-4 dark:border-[#2f323b]">
          <div>
            <h2
              id="auth-modal-title"
              className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[#16181d] dark:text-white"
            >
              {isForgot ? 'Şifre Sıfırlama' : isLogin ? 'Üye Girişi' : 'Yeni Üyelik Oluştur'}
            </h2>
            <p className="mt-1 text-xs font-medium text-[#5c5e68] dark:text-[#9c9ea8]">
              {isForgot
                ? 'Kayıtlı e-posta adresinize tek kullanımlık sıfırlama bağlantısı gönderelim.'
                : 'Sunucuları ve rehberleri kaydedin, çekilişlere katılın, ekip ve lonca bulun.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setError('');
              closeAuthModal();
            }}
            aria-label="Kapat"
            className="cursor-pointer rounded-lg border border-[#d8d1c2] bg-[#f6f4ef] p-1.5 text-[#5c5e68] hover:text-[#16181d] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-400 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl border border-[#dfd9cc] bg-[#f6f4ef] p-1 dark:border-[#2f323b] dark:bg-[#15161b]">
          <button
            type="button"
            onClick={() => {
              setError('');
              openLoginModal();
            }}
            className={`cursor-pointer rounded-lg py-2 text-xs font-extrabold transition-all ${
              isLogin
                ? 'bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] text-[#141518] shadow'
                : 'text-[#5c5e68] hover:text-[#16181d] dark:text-[#9c9ea8] dark:hover:text-white'
            }`}
          >
            Giriş Yap
          </button>
          <button
            type="button"
            onClick={() => {
              setError('');
              openRegisterModal();
            }}
            className={`cursor-pointer rounded-lg py-2 text-xs font-extrabold transition-all ${
              !isLogin
                ? 'bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] text-[#141518] shadow'
                : 'text-[#5c5e68] hover:text-[#16181d] dark:text-[#9c9ea8] dark:hover:text-white'
            }`}
          >
            Kayıt Ol
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        {forgotInfo && isForgot && (
          <div className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            {forgotInfo}
          </div>
        )}

        {isForgot ? (
          <form onSubmit={handleForgotSubmit} className="mt-4 space-y-4">
            <div>
              <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                Kayıtlı E-posta Adresi
              </label>
              <input
                id="forgot-email"
                type="email"
                maxLength={160}
                autoComplete="email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="ornek@mail.com"
                className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3.5 text-sm text-[#16181d] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:focus:bg-[#121316]"
              />
            </div>

            <TurnstileWidget onToken={setTurnstileToken} />

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] py-2.5 text-sm font-extrabold text-[#141518] shadow-[0_6px_18px_rgba(212,161,58,0.3)] hover:brightness-105 disabled:opacity-60"
            >
              <Mail className="h-4 w-4" />
              <span>{isSubmitting ? 'Gönderiliyor...' : 'Sıfırlama Bağlantısı Gönder'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setError('');
                setForgotInfo('');
                openLoginModal();
              }}
              className="w-full cursor-pointer text-center text-xs font-bold text-[#9a6712] hover:underline dark:text-[#f4c861]"
            >
              Giriş ekranına dön
            </button>
          </form>
        ) : isLogin ? (
          <form onSubmit={handleLoginSubmit} className="mt-4 space-y-4">
            <div>
              <label htmlFor="auth-id" className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                Kullanıcı Adı veya E-posta
              </label>
              <input
                id="auth-id"
                type="text"
                maxLength={160}
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Kullanıcı adınız veya e-posta"
                className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3.5 text-sm text-[#16181d] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:focus:bg-[#121316]"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="auth-pass" className="text-xs font-bold text-[#23252b] dark:text-zinc-200">
                  Şifre
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setForgotInfo('');
                    openForgotModal();
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold text-[#9a6712] hover:underline dark:text-[#f4c861]"
                >
                  <KeyRound className="h-3 w-3" />
                  <span>Şifremi unuttum</span>
                </button>
              </div>
              <input
                id="auth-pass"
                type="password"
                maxLength={128}
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••"
                className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3.5 text-sm text-[#16181d] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:focus:bg-[#121316]"
              />
            </div>

            <TurnstileWidget onToken={setTurnstileToken} />

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] py-2.5 text-sm font-extrabold text-[#141518] shadow-[0_6px_18px_rgba(212,161,58,0.3)] hover:brightness-105 disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              <span>{isSubmitting ? 'Giriş yapılıyor...' : 'Giriş Yap'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="mt-4 space-y-3.5">
            <div>
              <label htmlFor="reg-user" className="mb-1 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                Kullanıcı Adı *
              </label>
              <input
                id="reg-user"
                type="text"
                maxLength={32}
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Örn: EjderSavasci"
                className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3.5 text-sm text-[#16181d] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:focus:bg-[#121316]"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="mb-1 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                E-posta *
              </label>
              <input
                id="reg-email"
                type="email"
                maxLength={160}
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ornek@mail.com"
                className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3.5 text-sm text-[#16181d] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:focus:bg-[#121316]"
              />
            </div>

            <div>
              <label htmlFor="reg-pass" className="mb-1 block text-xs font-bold text-[#23252b] dark:text-zinc-200">
                Şifre (En az 6 karakter) *
              </label>
              <input
                id="reg-pass"
                type="password"
                maxLength={128}
                autoComplete="new-password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="••••••"
                className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3.5 text-sm text-[#16181d] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:focus:bg-[#121316]"
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label htmlFor="reg-kingdom" className="mb-1 block text-[11px] font-bold text-[#23252b] dark:text-zinc-200">
                  Krallık
                </label>
                <select
                  id="reg-kingdom"
                  value={kingdom}
                  onChange={(e) => setKingdom(e.target.value as Kingdom)}
                  className="h-9 w-full rounded-lg border border-[#d8d1c2] bg-[#f6f4ef] px-2 text-xs text-[#16181d] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
                >
                  {KINGDOMS.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="reg-class" className="mb-1 block text-[11px] font-bold text-[#23252b] dark:text-zinc-200">
                  Sınıf
                </label>
                <select
                  id="reg-class"
                  value={favoriteClass}
                  onChange={(e) => setFavoriteClass(e.target.value as CharacterClass)}
                  className="h-9 w-full rounded-lg border border-[#d8d1c2] bg-[#f6f4ef] px-2 text-xs text-[#16181d] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
                >
                  {CLASSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="reg-role" className="mb-1 block text-[11px] font-bold text-[#23252b] dark:text-zinc-200">
                  Rol
                </label>
                <select
                  id="reg-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="h-9 w-full rounded-lg border border-[#d8d1c2] bg-[#f6f4ef] px-2 text-xs text-[#16181d] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <div>
                <label htmlFor="reg-discord" className="mb-1 block text-[11px] font-bold text-[#23252b] dark:text-zinc-200">
                  Discord (Opsiyonel)
                </label>
                <input
                  id="reg-discord"
                  type="text"
                  maxLength={48}
                  value={regDiscord}
                  onChange={(e) => setRegDiscord(e.target.value)}
                  placeholder="kullaniciadi"
                  className="h-9 w-full rounded-lg border border-[#d8d1c2] bg-[#f6f4ef] px-3 text-xs text-[#16181d] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100"
                />
              </div>
            </div>

            <TurnstileWidget onToken={setTurnstileToken} />

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] py-2.5 text-sm font-extrabold text-[#141518] shadow-[0_6px_18px_rgba(212,161,58,0.3)] hover:brightness-105 disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              <span>{isSubmitting ? 'Oluşturuluyor...' : 'Üyeliği Tamamla'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
