'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useServers } from '@/context/ServerContext';
import { useIsHydrated } from '@/lib/useIsHydrated';
import {
  CharacterClass,
  Kingdom,
  UserAccount,
  UserRole,
} from '@/types/server';

export type AuthModalMode = 'login' | 'register' | 'forgot' | null;

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  kingdom: Kingdom;
  favoriteClass: CharacterClass;
  role: UserRole;
  discordTag?: string;
  turnstileToken?: string;
}

export interface ProfileUpdatePayload {
  username: string;
  kingdom: Kingdom;
  favoriteClass: CharacterClass;
  role: UserRole;
  discordTag: string;
  bio: string;
}

export interface ApplyGuildPayload {
  discordTag: string;
  note?: string;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  user?: UserAccount;
}

interface AuthContextValue {
  user: UserAccount | null;
  isAdmin: boolean;
  accounts: UserAccount[];
  authModalMode: AuthModalMode;
  openLoginModal: () => void;
  openRegisterModal: () => void;
  openForgotModal: () => void;
  closeAuthModal: () => void;
  refreshUser: () => Promise<void>;
  login: (identifier: string, password: string, turnstileToken?: string) => Promise<AuthResult>;
  register: (payload: RegisterPayload) => Promise<AuthResult>;
  resendVerification: () => Promise<AuthResult>;
  requestPasswordReset: (email: string, turnstileToken?: string) => Promise<AuthResult & { message?: string }>;
  logout: () => Promise<void>;
  updateProfile: (payload: ProfileUpdatePayload) => Promise<AuthResult>;
  toggleSaveServer: (slug: string) => boolean;
  toggleSaveGuide: (slug: string) => boolean;
  applyToGuild: (guildId: string, payload: ApplyGuildPayload) => Promise<AuthResult>;
  adminSetUserRole: (userId: string, role: UserRole) => Promise<AuthResult>;
  adminVerifyUser: (userId: string) => Promise<AuthResult>;
  adminDeleteUser: (userId: string) => Promise<AuthResult>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { accounts, refreshBootstrap } = useServers();
  const [user, setUser] = useState<UserAccount | null>(null);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((data: { user?: UserAccount | null }) => {
        if (active) setUser(data.user ?? null);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const openLoginModal = useCallback(() => setAuthModalMode('login'), []);
  const openRegisterModal = useCallback(() => setAuthModalMode('register'), []);
  const openForgotModal = useCallback(() => setAuthModalMode('forgot'), []);
  const closeAuthModal = useCallback(() => setAuthModalMode(null), []);

  const refreshUser = useCallback(async () => {
    try {
      const r = await fetch('/api/auth/me', { cache: 'no-store' });
      if (!r.ok) return;
      const data = (await r.json()) as { user?: UserAccount | null };
      setUser(data.user ?? null);
      await refreshBootstrap();
    } catch {
      // Yoksay
    }
  }, [refreshBootstrap]);

  const resendVerification = useCallback(async (): Promise<AuthResult> => {
    try {
      const res = await fetch('/api/auth/resend-verification', { method: 'POST' });
      const data = (await res.json()) as AuthResult;
      if (!res.ok || !data.ok) {
        return { ok: false, error: data.error ?? 'Onay maili gönderilemedi.' };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Sunucu ile bağlantı kurulamadı.' };
    }
  }, []);

  const requestPasswordReset = useCallback(
    async (
      email: string,
      turnstileToken?: string
    ): Promise<AuthResult & { message?: string }> => {
      try {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, turnstileToken }),
        });
        const data = (await res.json()) as AuthResult & { message?: string };
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error ?? 'İstek gönderilemedi.' };
        }
        return { ok: true, message: data.message };
      } catch {
        return { ok: false, error: 'Sunucu ile bağlantı kurulamadı.' };
      }
    },
    []
  );

  const login = useCallback(
    async (
      identifier: string,
      password: string,
      turnstileToken?: string
    ): Promise<AuthResult> => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, password, turnstileToken }),
        });
        const data = (await res.json()) as AuthResult;
        if (!res.ok || !data.ok || !data.user) {
          return { ok: false, error: data.error ?? 'Giriş yapılamadı.' };
        }
        setUser(data.user);
        setAuthModalMode(null);
        await refreshBootstrap();
        return { ok: true, user: data.user };
      } catch {
        return { ok: false, error: 'Sunucu ile bağlantı kurulamadı.' };
      }
    },
    [refreshBootstrap]
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<AuthResult> => {
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as AuthResult;
        if (!res.ok || !data.ok || !data.user) {
          return { ok: false, error: data.error ?? 'Kayıt tamamlanamadı.' };
        }
        setUser(data.user);
        setAuthModalMode(null);
        await refreshBootstrap();
        return { ok: true, user: data.user };
      } catch {
        return { ok: false, error: 'Sunucu ile bağlantı kurulamadı.' };
      }
    },
    [refreshBootstrap]
  );

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Yoksay
    }
    setUser(null);
    await refreshBootstrap();
  }, [refreshBootstrap]);

  const updateProfile = useCallback(
    async (payload: ProfileUpdatePayload): Promise<AuthResult> => {
      try {
        const res = await fetch('/api/auth/profile', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as AuthResult;
        if (!res.ok || !data.ok || !data.user) {
          return { ok: false, error: data.error ?? 'Profil güncellenemedi.' };
        }
        setUser(data.user);
        return { ok: true, user: data.user };
      } catch {
        return { ok: false, error: 'Sunucu ile bağlantı kurulamadı.' };
      }
    },
    []
  );

  const toggleSaveServer = useCallback(
    (slug: string): boolean => {
      if (!user) {
        setAuthModalMode('login');
        return false;
      }
      const exists = user.savedServerSlugs.includes(slug);
      const added = !exists;
      setUser((prev) =>
        prev
          ? {
              ...prev,
              savedServerSlugs: added
                ? [slug, ...prev.savedServerSlugs]
                : prev.savedServerSlugs.filter((s) => s !== slug),
            }
          : null
      );
      void fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toggleSaveServerSlug: slug }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { user?: UserAccount } | null) => {
          if (data?.user) setUser(data.user);
        })
        .catch(() => undefined);
      return added;
    },
    [user]
  );

  const toggleSaveGuide = useCallback(
    (slug: string): boolean => {
      if (!user) {
        setAuthModalMode('login');
        return false;
      }
      const exists = user.savedGuideSlugs.includes(slug);
      const added = !exists;
      setUser((prev) =>
        prev
          ? {
              ...prev,
              savedGuideSlugs: added
                ? [slug, ...prev.savedGuideSlugs]
                : prev.savedGuideSlugs.filter((s) => s !== slug),
            }
          : null
      );
      void fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toggleSaveGuideSlug: slug }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { user?: UserAccount } | null) => {
          if (data?.user) setUser(data.user);
        })
        .catch(() => undefined);
      return added;
    },
    [user]
  );

  const applyToGuild = useCallback(
    async (guildId: string, payload: ApplyGuildPayload): Promise<AuthResult> => {
      if (!user) {
        setAuthModalMode('login');
        return { ok: false, error: 'Başvuru yapabilmek için giriş yapmalısınız.' };
      }
      try {
        const res = await fetch('/api/auth/guild-apply', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ guildId, ...payload }),
        });
        const data = (await res.json()) as AuthResult;
        if (!res.ok || !data.ok || !data.user) {
          return { ok: false, error: data.error ?? 'Başvuru iletilemedi.' };
        }
        setUser(data.user);
        return { ok: true, user: data.user };
      } catch {
        return { ok: false, error: 'Sunucu ile bağlantı kurulamadı.' };
      }
    },
    [user]
  );

  const adminSetUserRole = useCallback(
    async (userId: string, role: UserRole): Promise<AuthResult> => {
      try {
        const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role }),
        });
        const data = (await res.json()) as AuthResult;
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error ?? 'Rol güncellenemedi.' };
        }
        await refreshBootstrap();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Sunucu hatası.' };
      }
    },
    [refreshBootstrap]
  );

  const adminVerifyUser = useCallback(
    async (userId: string): Promise<AuthResult> => {
      try {
        const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ emailVerified: true }),
        });
        const data = (await res.json()) as AuthResult;
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error ?? 'E-posta onaylanamadı.' };
        }
        await refreshBootstrap();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Sunucu hatası.' };
      }
    },
    [refreshBootstrap]
  );

  const adminDeleteUser = useCallback(
    async (userId: string): Promise<AuthResult> => {
      try {
        const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
          method: 'DELETE',
        });
        const data = (await res.json()) as AuthResult;
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error ?? 'Üye silinemedi.' };
        }
        await refreshBootstrap();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Sunucu hatası.' };
      }
    },
    [refreshBootstrap]
  );

  const isAdmin = user?.role === 'Yönetici';

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        accounts: isAdmin ? accounts : [],
        authModalMode,
        openLoginModal,
        openRegisterModal,
        openForgotModal,
        closeAuthModal,
        refreshUser,
        login,
        register,
        resendVerification,
        requestPasswordReset,
        logout,
        updateProfile,
        toggleSaveServer,
        toggleSaveGuide,
        applyToGuild,
        adminSetUserRole,
        adminVerifyUser,
        adminDeleteUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  const isHydrated = useIsHydrated();
  return useMemo(
    () => (isHydrated ? ctx : { ...ctx, user: null, isAdmin: false, accounts: [] }),
    [isHydrated, ctx]
  );
}
