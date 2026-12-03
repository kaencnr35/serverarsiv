'use client';

import { useMemo, useRef, useState, useSyncExternalStore, useEffect } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, Megaphone, Sparkles, Swords } from 'lucide-react';
import { useSiteConfig } from '@/context/ServerContext';
import { useIsHydrated } from '@/lib/useIsHydrated';

const SEEN_STORAGE_KEY = 'serverarsiv-seen-notifs';
const SEEN_EVENT = 'sa-seen-notifs-change';
const EMPTY_ARRAY: string[] = [];
let cachedRawSeen: string | null = null;
let cachedParsedSeen: string[] = EMPTY_ARRAY;

function subscribeSeen(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener('storage', handler);
  window.addEventListener(SEEN_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(SEEN_EVENT, handler);
  };
}

function getSeenClientSnapshot(): string[] {
  try {
    const raw = window.localStorage.getItem(SEEN_STORAGE_KEY);
    if (raw === cachedRawSeen) return cachedParsedSeen;
    cachedRawSeen = raw;
    if (!raw) {
      cachedParsedSeen = EMPTY_ARRAY;
      return cachedParsedSeen;
    }
    const parsed = JSON.parse(raw);
    cachedParsedSeen = Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === 'string')
      : EMPTY_ARRAY;
    return cachedParsedSeen;
  } catch {
    return EMPTY_ARRAY;
  }
}

function getSeenServerSnapshot(): string[] {
  return EMPTY_ARRAY;
}

function getBadgeMeta(badge?: string) {
  const normalized = (badge ?? '').trim().toLowerCase();
  if (normalized === 'açılış' || normalized === 'sunucu') {
    return {
      label: badge || 'Açılış',
      cls: 'bg-[#d4a13a]/15 text-[#9a6712] dark:bg-[#d4a13a]/20 dark:text-[#f4c861]',
      Icon: Sparkles,
    };
  }
  if (normalized === 'rehber' || normalized === 'reklam') {
    return {
      label: badge || 'Bilgi',
      cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
      Icon: Swords,
    };
  }
  return {
    label: badge || 'Duyuru',
    cls: 'bg-[#e5481d]/12 text-[#c23117] dark:bg-[#ff6b2b]/18 dark:text-[#ff8a5c]',
    Icon: Megaphone,
  };
}

export function NotificationsBell() {
  const { notifications } = useSiteConfig();
  const isHydrated = useIsHydrated();
  const [open, setOpen] = useState(false);
  const seenIds = useSyncExternalStore(subscribeSeen, getSeenClientSnapshot, getSeenServerSnapshot);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeNotifs = useMemo(
    () => notifications.filter((n) => n.active !== false),
    [notifications]
  );

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const unreadCount = useMemo(() => {
    if (!isHydrated) return 0;
    return activeNotifs.filter((n) => !seenIds.includes(n.id)).length;
  }, [activeNotifs, seenIds, isHydrated]);

  const markAllRead = () => {
    const ids = activeNotifs.map((n) => n.id);
    try {
      window.localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(ids));
      window.dispatchEvent(new Event(SEEN_EVENT));
    } catch {
      // Yoksay
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={`Bildirimler (${unreadCount} okunmamış)`}
        title="Bildirimler"
        className="relative inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#dfd9cc] bg-[#f6f4ef] text-[#23252b] transition-colors hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#2f323b] dark:bg-[#1f2127] dark:text-zinc-200 dark:hover:border-[#f4c861]/60 dark:hover:text-[#f4c861]"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#e5481d] px-1 font-mono text-[9px] font-extrabold text-white shadow"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Site Bildirimleri"
          className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-[#dfd9cc] bg-white shadow-[0_18px_40px_rgba(0,0,0,0.22)] dark:border-[#2f323b] dark:bg-[#1f2127] dark:shadow-[0_18px_46px_rgba(0,0,0,0.65)]"
        >
          <div className="flex items-center justify-between border-b border-[#ece8df] px-3.5 py-2.5 dark:border-[#2f323b]">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#16181d] dark:text-white">
              <Bell className="h-3.5 w-3.5 text-[#d4a13a]" />
              <span>Bildirimler</span>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold text-[#9a6712] hover:underline dark:text-[#f4c861]"
              >
                <CheckCheck className="h-3 w-3" />
                <span>Tümünü okundu say</span>
              </button>
            )}
          </div>

          <div className="max-h-72 divide-y divide-[#ece8df] overflow-y-auto dark:divide-[#2f323b]">
            {activeNotifs.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-[#5c5e68] dark:text-zinc-400">
                Şu anda aktif bildirim bulunmuyor.
              </div>
            ) : (
              activeNotifs.map((item) => {
                const meta = getBadgeMeta(item.badge);
                const Icon = meta.Icon;
                const isUnread = !seenIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className={`p-3 transition-colors ${
                      isUnread ? 'bg-[#d4a13a]/[0.06] dark:bg-[#d4a13a]/[0.08]' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-extrabold ${meta.cls}`}
                      >
                        <Icon className="h-3 w-3" />
                        <span>{meta.label}</span>
                      </span>
                      <span className="font-mono text-[10px] text-[#5c5e68] dark:text-zinc-400">
                        {item.createdAt}
                      </span>
                    </div>
                    <div className="mt-1.5 text-xs font-extrabold text-[#16181d] dark:text-white">
                      {item.title}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#5c5e68] dark:text-zinc-300">
                      {item.message}
                    </p>
                    {item.href && (
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="mt-1.5 inline-block text-[11px] font-bold text-[#9a6712] hover:underline dark:text-[#f4c861]"
                      >
                        İncele →
                      </Link>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
