'use client';

import { useSyncExternalStore } from 'react';

/**
 * localStorage tabanlı, SSR güvenli küçük bir harici depo.
 * Sunucu ve hidrasyon sırasında her zaman `fallback` döner; istemci hidrasyondan sonra
 * kayıtlı veriyi okur. Böylece sunucu HTML'i ile ilk istemci render'ı birebir aynı kalır.
 */
export interface PersistentStore<T> {
  read: () => T;
  /** Başarıyla kalıcı yazıldıysa true (kota dolduysa bellek içi güncellenir, false döner). */
  write: (next: T) => boolean;
  subscribe: (callback: () => void) => () => void;
  useStore: () => T;
}

export function createPersistentStore<T>(
  key: string,
  fallback: T,
  normalize: (raw: unknown) => T
): PersistentStore<T> {
  let cachedRaw: string | null | undefined = undefined;
  let cached: T = fallback;
  const listeners = new Set<() => void>();

  const read = (): T => {
    if (typeof window === 'undefined') return fallback;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === cachedRaw) return cached;
      cachedRaw = raw;
      if (!raw) {
        cached = fallback;
        return cached;
      }
      try {
        cached = normalize(JSON.parse(raw));
      } catch {
        cached = fallback;
      }
      return cached;
    } catch {
      return fallback;
    }
  };

  const subscribe = (callback: () => void): (() => void) => {
    listeners.add(callback);
    if (typeof window === 'undefined') {
      return () => {
        listeners.delete(callback);
      };
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        cachedRaw = undefined;
        callback();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(callback);
      window.removeEventListener('storage', onStorage);
    };
  };

  const write = (next: T): boolean => {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cached = next;
    let persisted = true;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(key, serialized);
      } catch {
        persisted = false;
      }
    }
    listeners.forEach((fn) => fn());
    return persisted;
  };

  const useStore = (): T => useSyncExternalStore(subscribe, read, () => fallback);

  return { read, write, subscribe, useStore };
}
