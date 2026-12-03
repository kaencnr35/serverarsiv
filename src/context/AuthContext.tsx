'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  generateSaltHex,
  hashPasswordSync,
  isValidEmail,
  sanitizeText,
} from '@/lib/security';
import { useIsHydrated } from '@/lib/useIsHydrated';
import {
  CharacterClass,
  GuildApplication,
  Kingdom,
  UserAccount,
  UserRole,
} from '@/types/server';

const STORAGE_KEY = 'serverarsiv-auth-v1';
const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_COOLDOWN_MS = 30_000;

interface StoredAccount extends UserAccount {
  passwordSalt: string;
  passwordHash: string;
}

// Yönetici hesabı: parola düz metin olarak kodda tutulmaz, yalnızca tuzlu özet saklanır.
const ADMIN_ID = 'usr-admin-serverarsivi';
const ADMIN_USERNAME = 'serverarsivi';

const ADMIN_ACCOUNT: StoredAccount = {
  id: ADMIN_ID,
  username: ADMIN_USERNAME,
  email: 'admin@serverarsiv.com',
  passwordSalt: 'ebebf5478b485ae65feaca321370d759',
  passwordHash: '33ac30a66cf23d79a8946a83b2674f718d9f3ddc42b447202b13c636d7d2f372',
  kingdom: 'Shinsoo',
  favoriteClass: 'Savaşçı',
  role: 'Yönetici',
  bio: 'ServerArşiv site yönetimi.',
  discordTag: '',
  joinedDate: '01 Aralık 2026',
  savedServerSlugs: [],
  savedGuideSlugs: [],
  appliedGuildIds: [],
  guildApplications: [],
};

interface AuthStoreState {
  currentUserId: string | null;
  accounts: StoredAccount[];
}

const SERVER_SNAPSHOT: AuthStoreState = {
  currentUserId: null,
  accounts: [ADMIN_ACCOUNT],
};

let cachedRaw: string | null | undefined = undefined;
let cachedSnapshot: AuthStoreState = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();

const loginThrottleState = {
  failedCount: 0,
  lockedUntil: 0,
};

function toPublicAccount(account: StoredAccount): UserAccount {
  const { passwordSalt, passwordHash, ...publicAccount } = account;
  void passwordSalt;
  void passwordHash;
  return publicAccount;
}

function normalizeGuildApplications(
  rawApps: unknown,
  fallbackId: string,
  fallbackUsername: string
): GuildApplication[] {
  if (!Array.isArray(rawApps)) return [];
  const list: GuildApplication[] = [];
  for (const item of rawApps) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<GuildApplication>;
    if (typeof obj.guildId !== 'string' || !obj.guildId) continue;
    list.push({
      guildId: sanitizeText(obj.guildId, 64),
      applicantId: sanitizeText(typeof obj.applicantId === 'string' ? obj.applicantId : fallbackId, 64),
      applicantUsername: sanitizeText(
        typeof obj.applicantUsername === 'string' ? obj.applicantUsername : fallbackUsername,
        32
      ),
      applicantClass: obj.applicantClass ?? 'Savaşçı',
      applicantKingdom: obj.applicantKingdom ?? 'Shinsoo',
      discordTag: sanitizeText(typeof obj.discordTag === 'string' ? obj.discordTag : '', 48),
      note: sanitizeText(typeof obj.note === 'string' ? obj.note : '', 200),
      appliedAt: sanitizeText(typeof obj.appliedAt === 'string' ? obj.appliedAt : '02 Aralık 2026', 40),
    });
  }
  return list;
}

type LegacyOrStoredAccount = Partial<StoredAccount> & { password?: string };

function normalizeStoredAccount(rawAcc: LegacyOrStoredAccount): StoredAccount | null {
  if (typeof rawAcc.id !== 'string' || typeof rawAcc.email !== 'string') {
    return null;
  }
  // Yerleşik yönetici hesabı her zaman koddan gelir; saklanan kopya yok sayılır.
  if (rawAcc.id === ADMIN_ID || rawAcc.username?.toLowerCase() === ADMIN_USERNAME) {
    return null;
  }

  let passwordSalt = typeof rawAcc.passwordSalt === 'string' ? rawAcc.passwordSalt : '';
  let passwordHash = typeof rawAcc.passwordHash === 'string' ? rawAcc.passwordHash : '';

  if ((!passwordSalt || !passwordHash) && typeof rawAcc.password === 'string' && rawAcc.password) {
    passwordSalt = `migrated-${rawAcc.id}`;
    passwordHash = hashPasswordSync(rawAcc.password, passwordSalt);
  }

  if (!passwordSalt || !passwordHash) {
    return null;
  }

  const username =
    sanitizeText(typeof rawAcc.username === 'string' ? rawAcc.username : 'Oyuncu', 32) || 'Oyuncu';

  return {
    id: rawAcc.id,
    username,
    email: rawAcc.email.trim().toLowerCase().slice(0, 160),
    passwordSalt,
    passwordHash,
    kingdom: rawAcc.kingdom ?? 'Shinsoo',
    favoriteClass: rawAcc.favoriteClass ?? 'Savaşçı',
    // Yönetici rolü yalnızca yerleşik yönetici hesabına aittir.
    role: !rawAcc.role || rawAcc.role === 'Yönetici' ? 'Üye' : rawAcc.role,
    bio: sanitizeText(typeof rawAcc.bio === 'string' ? rawAcc.bio : '', 360),
    discordTag: sanitizeText(typeof rawAcc.discordTag === 'string' ? rawAcc.discordTag : '', 48),
    joinedDate: typeof rawAcc.joinedDate === 'string' ? rawAcc.joinedDate : '01 Aralık 2026',
    savedServerSlugs: Array.isArray(rawAcc.savedServerSlugs) ? rawAcc.savedServerSlugs : [],
    savedGuideSlugs: Array.isArray(rawAcc.savedGuideSlugs) ? rawAcc.savedGuideSlugs : [],
    appliedGuildIds: Array.isArray(rawAcc.appliedGuildIds) ? rawAcc.appliedGuildIds : [],
    guildApplications: normalizeGuildApplications(rawAcc.guildApplications, rawAcc.id, username),
  };
}

function parseAuthRaw(raw: string | null): AuthStoreState {
  if (!raw) return SERVER_SNAPSHOT;
  try {
    const parsed = JSON.parse(raw) as {
      currentUserId?: unknown;
      accounts?: LegacyOrStoredAccount[];
    };
    const normalizedAccounts = Array.isArray(parsed.accounts)
      ? parsed.accounts
          .map(normalizeStoredAccount)
          .filter((acc): acc is StoredAccount => acc !== null)
      : [];

    const accounts = [ADMIN_ACCOUNT, ...normalizedAccounts];
    const currentUserId =
      typeof parsed.currentUserId === 'string' &&
      accounts.some((a) => a.id === parsed.currentUserId)
        ? parsed.currentUserId
        : null;
    return { currentUserId, accounts };
  } catch {
    return SERVER_SNAPSHOT;
  }
}

let authHydrated = false;

function readClientSnapshot(): AuthStoreState {
  if (typeof window === 'undefined') return SERVER_SNAPSHOT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedSnapshot;
    }
    cachedRaw = raw;
    cachedSnapshot = parseAuthRaw(raw);
    return cachedSnapshot;
  } catch {
    return SERVER_SNAPSHOT;
  }
}

function getSnapshot(): AuthStoreState {
  if (typeof window === 'undefined' || !authHydrated) return SERVER_SNAPSHOT;
  return readClientSnapshot();
}

function getServerSnapshot(): AuthStoreState {
  return SERVER_SNAPSHOT;
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  if (typeof window === 'undefined') {
    return () => {
      listeners.delete(callback);
    };
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedRaw = undefined;
      callback();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener('storage', onStorage);
  };
}

function persistState(next: AuthStoreState) {
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedSnapshot = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota errors
    }
  }
  listeners.forEach((fn) => fn());
}

export type AuthModalMode = 'login' | 'register' | null;

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  kingdom: Kingdom;
  favoriteClass: CharacterClass;
  role: UserRole;
  discordTag?: string;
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

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  user: UserAccount | null;
  isAdmin: boolean;
  accounts: UserAccount[];
  authModalMode: AuthModalMode;
  openLoginModal: () => void;
  openRegisterModal: () => void;
  closeAuthModal: () => void;
  login: (identifier: string, password: string) => AuthResult;
  register: (payload: RegisterPayload) => AuthResult;
  logout: () => void;
  updateProfile: (payload: ProfileUpdatePayload) => AuthResult;
  toggleSaveServer: (slug: string) => boolean;
  toggleSaveGuide: (slug: string) => boolean;
  applyToGuild: (guildId: string, payload: ApplyGuildPayload) => AuthResult;
  adminSetUserRole: (userId: string, role: UserRole) => AuthResult;
  adminDeleteUser: (userId: string) => AuthResult;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function formatDateTr(): string {
  return new Intl.DateTimeFormat('tr-TR', {
    timeZone: 'Europe/Istanbul',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(Date.now());
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const store = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>(null);

  useEffect(() => {
    if (!authHydrated) {
      authHydrated = true;
      listeners.forEach((fn) => fn());
    }
  }, []);

  const user = useMemo(() => {
    if (store.currentUserId === null) return null;
    const found = store.accounts.find((a) => a.id === store.currentUserId);
    return found ? toPublicAccount(found) : null;
  }, [store]);

  const openLoginModal = useCallback(() => setAuthModalMode('login'), []);
  const openRegisterModal = useCallback(() => setAuthModalMode('register'), []);
  const closeAuthModal = useCallback(() => setAuthModalMode(null), []);

  const login = useCallback((identifier: string, password: string): AuthResult => {
    const now = Date.now();
    if (loginThrottleState.lockedUntil > now) {
      const remainingSeconds = Math.ceil((loginThrottleState.lockedUntil - now) / 1000);
      return {
        ok: false,
        error: `Çok fazla hatalı giriş denemesi. Lütfen ${remainingSeconds} saniye sonra tekrar deneyin.`,
      };
    }

    const cleanId = sanitizeText(identifier, 160).toLowerCase();
    if (!cleanId || !password || password.length > 128) {
      return { ok: false, error: 'Lütfen kullanıcı adı/e-posta ve şifrenizi girin.' };
    }

    const current = getSnapshot();
    const matched = current.accounts.find((acc) => {
      const idMatches =
        acc.email.toLowerCase() === cleanId || acc.username.toLowerCase() === cleanId;
      if (!idMatches) return false;
      return hashPasswordSync(password, acc.passwordSalt) === acc.passwordHash;
    });

    if (!matched) {
      loginThrottleState.failedCount += 1;
      if (loginThrottleState.failedCount >= MAX_LOGIN_ATTEMPTS) {
        loginThrottleState.lockedUntil = now + LOGIN_COOLDOWN_MS;
        loginThrottleState.failedCount = 0;
        return {
          ok: false,
          error: 'Çok fazla hatalı giriş denemesi. Güvenlik için 30 saniye bekleyin.',
        };
      }
      return { ok: false, error: 'Kullanıcı bilgileri veya şifre hatalı.' };
    }

    loginThrottleState.failedCount = 0;
    loginThrottleState.lockedUntil = 0;
    persistState({ ...current, currentUserId: matched.id });
    setAuthModalMode(null);
    return { ok: true };
  }, []);

  const register = useCallback((payload: RegisterPayload): AuthResult => {
    const username = sanitizeText(payload.username, 32);
    const email = sanitizeText(payload.email, 160).toLowerCase();
    if (username.length < 3) {
      return { ok: false, error: 'Kullanıcı adı en az 3 karakter olmalıdır.' };
    }
    if (payload.role === 'Yönetici') {
      return { ok: false, error: 'Bu rol seçilemez.' };
    }
    if (!isValidEmail(email)) {
      return { ok: false, error: 'Geçerli bir e-posta adresi girin.' };
    }
    if (payload.password.length < 6 || payload.password.length > 128) {
      return { ok: false, error: 'Şifreniz 6 ile 128 karakter arasında olmalıdır.' };
    }

    const current = getSnapshot();
    const exists = current.accounts.some(
      (acc) =>
        acc.email.toLowerCase() === email ||
        acc.username.toLowerCase() === username.toLowerCase()
    );
    if (exists) {
      return { ok: false, error: 'Bu kullanıcı adı veya e-posta zaten kayıtlı.' };
    }

    const passwordSalt = generateSaltHex(16);
    const passwordHash = hashPasswordSync(payload.password, passwordSalt);

    const newAccount: StoredAccount = {
      id: `usr-${Date.now()}`,
      username,
      email,
      passwordSalt,
      passwordHash,
      kingdom: payload.kingdom,
      favoriteClass: payload.favoriteClass,
      role: payload.role,
      bio: sanitizeText(
        `${payload.kingdom} krallığında ${payload.favoriteClass} karakteriyle mücadele ediyorum.`,
        360
      ),
      discordTag: sanitizeText(payload.discordTag ?? '', 48),
      joinedDate: formatDateTr(),
      savedServerSlugs: [],
      savedGuideSlugs: [],
      appliedGuildIds: [],
      guildApplications: [],
    };

    persistState({
      currentUserId: newAccount.id,
      accounts: [newAccount, ...current.accounts],
    });
    setAuthModalMode(null);
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    const current = getSnapshot();
    persistState({ ...current, currentUserId: null });
  }, []);

  const updateProfile = useCallback((payload: ProfileUpdatePayload): AuthResult => {
    const username = sanitizeText(payload.username, 32);
    if (username.length < 3) {
      return { ok: false, error: 'Kullanıcı adı en az 3 karakter olmalıdır.' };
    }
    const current = getSnapshot();
    if (!current.currentUserId) {
      return { ok: false, error: 'Oturum açık değil.' };
    }
    const nextAccounts = current.accounts.map((acc) =>
      acc.id === current.currentUserId
        ? {
            ...acc,
            username,
            kingdom: payload.kingdom,
            favoriteClass: payload.favoriteClass,
            role: (acc.role === 'Yönetici'
              ? 'Yönetici'
              : payload.role === 'Yönetici'
                ? acc.role
                : payload.role) as UserRole,
            discordTag: sanitizeText(payload.discordTag, 48),
            bio: sanitizeText(payload.bio, 360),
          }
        : acc
    );
    persistState({ ...current, accounts: nextAccounts });
    return { ok: true };
  }, []);

  const toggleSaveServer = useCallback((slug: string): boolean => {
    const current = getSnapshot();
    if (!current.currentUserId) {
      setAuthModalMode('login');
      return false;
    }
    let added = false;
    const nextAccounts = current.accounts.map((acc) => {
      if (acc.id !== current.currentUserId) return acc;
      const exists = acc.savedServerSlugs.includes(slug);
      added = !exists;
      return {
        ...acc,
        savedServerSlugs: exists
          ? acc.savedServerSlugs.filter((s) => s !== slug)
          : [slug, ...acc.savedServerSlugs],
      };
    });
    persistState({ ...current, accounts: nextAccounts });
    return added;
  }, []);

  const toggleSaveGuide = useCallback((slug: string): boolean => {
    const current = getSnapshot();
    if (!current.currentUserId) {
      setAuthModalMode('login');
      return false;
    }
    let added = false;
    const nextAccounts = current.accounts.map((acc) => {
      if (acc.id !== current.currentUserId) return acc;
      const exists = acc.savedGuideSlugs.includes(slug);
      added = !exists;
      return {
        ...acc,
        savedGuideSlugs: exists
          ? acc.savedGuideSlugs.filter((s) => s !== slug)
          : [slug, ...acc.savedGuideSlugs],
      };
    });
    persistState({ ...current, accounts: nextAccounts });
    return added;
  }, []);

  const applyToGuild = useCallback(
    (guildId: string, payload: ApplyGuildPayload): AuthResult => {
      const current = getSnapshot();
      if (!current.currentUserId) {
        setAuthModalMode('login');
        return { ok: false, error: 'Başvuru yapabilmek için giriş yapmalısınız.' };
      }

      const discordTag = sanitizeText(payload.discordTag, 48);
      const note = sanitizeText(payload.note ?? '', 200);

      if (!discordTag) {
        return {
          ok: false,
          error: 'Loncanın size ulaşabilmesi için Discord adresinizi yazın.',
        };
      }

      const activeAccount = current.accounts.find((a) => a.id === current.currentUserId);
      if (!activeAccount) {
        return { ok: false, error: 'Kullanıcı oturumu bulunamadı.' };
      }

      if (activeAccount.appliedGuildIds.includes(guildId)) {
        return { ok: false, error: 'Bu loncaya zaten başvuru yaptınız.' };
      }

      const application: GuildApplication = {
        guildId,
        applicantId: activeAccount.id,
        applicantUsername: activeAccount.username,
        applicantClass: activeAccount.favoriteClass,
        applicantKingdom: activeAccount.kingdom,
        discordTag,
        note,
        appliedAt: formatDateTr(),
      };

      const nextAccounts = current.accounts.map((acc) => {
        if (acc.id !== current.currentUserId) return acc;
        return {
          ...acc,
          discordTag: discordTag || acc.discordTag,
          appliedGuildIds: [guildId, ...acc.appliedGuildIds],
          guildApplications: [application, ...acc.guildApplications],
        };
      });

      persistState({ ...current, accounts: nextAccounts });
      return { ok: true };
    },
    []
  );

  const adminSetUserRole = useCallback((userId: string, role: UserRole): AuthResult => {
    const current = getSnapshot();
    const actor = current.accounts.find((a) => a.id === current.currentUserId);
    if (!actor || actor.role !== 'Yönetici') {
      return { ok: false, error: 'Bu işlem için yönetici yetkisi gerekir.' };
    }
    if (userId === ADMIN_ID || role === 'Yönetici') {
      return { ok: false, error: 'Yönetici hesabının rolü değiştirilemez.' };
    }
    persistState({
      ...current,
      accounts: current.accounts.map((acc) => (acc.id === userId ? { ...acc, role } : acc)),
    });
    return { ok: true };
  }, []);

  const adminDeleteUser = useCallback((userId: string): AuthResult => {
    const current = getSnapshot();
    const actor = current.accounts.find((a) => a.id === current.currentUserId);
    if (!actor || actor.role !== 'Yönetici') {
      return { ok: false, error: 'Bu işlem için yönetici yetkisi gerekir.' };
    }
    if (userId === ADMIN_ID) {
      return { ok: false, error: 'Yönetici hesabı silinemez.' };
    }
    persistState({
      ...current,
      accounts: current.accounts.filter((acc) => acc.id !== userId),
    });
    return { ok: true };
  }, []);

  const isAdmin = user?.role === 'Yönetici';
  const publicAccounts = useMemo(
    () => (isAdmin ? store.accounts.map(toPublicAccount) : []),
    [isAdmin, store.accounts]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        accounts: publicAccounts,
        authModalMode,
        openLoginModal,
        openRegisterModal,
        closeAuthModal,
        login,
        register,
        logout,
        updateProfile,
        toggleSaveServer,
        toggleSaveGuide,
        applyToGuild,
        adminSetUserRole,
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
