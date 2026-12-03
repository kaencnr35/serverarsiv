'use client';

import { useSyncExternalStore } from 'react';

function noopSubscribe(): () => void {
  return () => {};
}

function getClientSnapshot(): boolean {
  return true;
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * Returns `false` during SSR and the consuming component's own hydration pass
 * (even inside `<Suspense>`), then flips to `true` cleanly on the client.
 */
export function useIsHydrated(): boolean {
  return useSyncExternalStore(noopSubscribe, getClientSnapshot, getServerSnapshot);
}

let cachedNowMs: number | undefined;

function subscribeNowMs(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const id = window.setInterval(() => {
    cachedNowMs = Date.now();
    callback();
  }, 60_000);
  return () => window.clearInterval(id);
}

function getNowClientSnapshot(): number | undefined {
  if (cachedNowMs === undefined) {
    cachedNowMs = Date.now();
  }
  return cachedNowMs;
}

function getNowServerSnapshot(): number | undefined {
  return undefined;
}

/**
 * SSR ve ilk hidrasyonda `undefined` döner; istemcide canlı zaman damgası sağlar.
 */
export function useNowMs(): number | undefined {
  return useSyncExternalStore(subscribeNowMs, getNowClientSnapshot, getNowServerSnapshot);
}
