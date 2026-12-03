'use client';

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useServers } from '@/context/ServerContext';
import { INITIAL_GUILDS } from '@/data/guilds';
import { useIsHydrated } from '@/lib/useIsHydrated';
import { AddGuildInput, GuildItem } from '@/types/server';

interface GuildContextValue {
  guilds: GuildItem[];
  isAddGuildModalOpen: boolean;
  applyingGuild: GuildItem | null;
  openAddGuildModal: () => void;
  closeAddGuildModal: () => void;
  openApplyModal: (guild: GuildItem) => void;
  closeApplyModal: () => void;
  addGuild: (input: AddGuildInput) => Promise<{ ok: boolean; guild?: GuildItem; error?: string }>;
  updateGuild: (id: string, patch: Partial<GuildItem>) => Promise<void>;
  removeGuild: (id: string) => Promise<void>;
}

const GuildContext = createContext<GuildContextValue | undefined>(undefined);

export function GuildProvider({ children }: { children: React.ReactNode }) {
  const { guilds, refreshBootstrap, showToast } = useServers();
  const [isAddGuildModalOpen, setIsAddGuildModalOpen] = useState(false);
  const [applyingGuild, setApplyingGuild] = useState<GuildItem | null>(null);

  const openAddGuildModal = useCallback(() => setIsAddGuildModalOpen(true), []);
  const closeAddGuildModal = useCallback(() => setIsAddGuildModalOpen(false), []);
  const openApplyModal = useCallback((guild: GuildItem) => setApplyingGuild(guild), []);
  const closeApplyModal = useCallback(() => setApplyingGuild(null), []);

  const addGuild = useCallback(
    async (
      input: AddGuildInput
    ): Promise<{ ok: boolean; guild?: GuildItem; error?: string }> => {
      try {
        const res = await fetch('/api/guilds', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          guild?: GuildItem;
          error?: string;
        };
        if (!res.ok || !data.ok || !data.guild) {
          return { ok: false, error: data.error ?? 'Lonca ilanı kaydedilemedi.' };
        }
        await refreshBootstrap();
        const isPending = data.guild.status === 'pending';
        showToast(
          isPending
            ? `"${data.guild.name}" loncası alındı! Yönetici onayından sonra yayına alınacaktır.`
            : `"${data.guild.name}" yayına alındı!`
        );
        return { ok: true, guild: data.guild };
      } catch {
        return { ok: false, error: 'Sunucu ile bağlantı kurulamadı.' };
      }
    },
    [refreshBootstrap, showToast]
  );

  const updateGuild = useCallback(
    async (id: string, patch: Partial<GuildItem>) => {
      const res = await fetch(`/api/guilds/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        await refreshBootstrap();
      }
    },
    [refreshBootstrap]
  );

  const removeGuild = useCallback(
    async (id: string) => {
      const res = await fetch(`/api/guilds/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        await refreshBootstrap();
      }
    },
    [refreshBootstrap]
  );

  return (
    <GuildContext.Provider
      value={{
        guilds,
        isAddGuildModalOpen,
        applyingGuild,
        openAddGuildModal,
        closeAddGuildModal,
        openApplyModal,
        closeApplyModal,
        addGuild,
        updateGuild,
        removeGuild,
      }}
    >
      {children}
    </GuildContext.Provider>
  );
}

export function useGuilds(): GuildContextValue {
  const ctx = useContext(GuildContext);
  if (!ctx) {
    throw new Error('useGuilds must be used within a GuildProvider');
  }
  const isHydrated = useIsHydrated();
  return useMemo(() => (isHydrated ? ctx : { ...ctx, guilds: INITIAL_GUILDS }), [isHydrated, ctx]);
}
