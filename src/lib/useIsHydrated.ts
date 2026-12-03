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
