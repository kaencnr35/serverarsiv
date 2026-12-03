'use client';

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useServers } from '@/context/ServerContext';
import { INITIAL_GUILDS } from '@/data/guilds';
import {
  isSafeLogoUrl,
  normalizePromoVideoUrl,
  sanitizeExternalUrl,
  sanitizeText,
} from '@/lib/security';
import { contentStore, resolveGuilds, sanitizeGuildPatch } from '@/lib/siteContent';
import { useIsHydrated } from '@/lib/useIsHydrated';
import { AddGuildInput, DesignAssetMeta, GuildItem } from '@/types/server';

interface GuildContextValue {
  guilds: GuildItem[];
  isAddGuildModalOpen: boolean;
  applyingGuild: GuildItem | null;
  openAddGuildModal: () => void;
  closeAddGuildModal: () => void;
  openApplyModal: (guild: GuildItem) => void;
  closeApplyModal: () => void;
  addGuild: (input: AddGuildInput) => GuildItem;
  updateGuild: (id: string, patch: Partial<GuildItem>) => void;
  removeGuild: (id: string) => void;
}

const GuildContext = createContext<GuildContextValue | undefined>(undefined);

function slugifyGuild(value: string): string {
  const trMap: Record<string, string> = {
    ç: 'c',
    Ç: 'c',
    ğ: 'g',
    Ğ: 'g',
    ı: 'i',
    İ: 'i',
    ö: 'o',
    Ö: 'o',
    ş: 's',
    Ş: 's',
    ü: 'u',
    Ü: 'u',
  };
  return (
    value
      .split('')
      .map((ch) => trMap[ch] ?? ch)
      .join('')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'lonca'
  );
}

function sanitizeGuildDesignAssets(assets?: DesignAssetMeta[]): DesignAssetMeta[] | undefined {
  if (!Array.isArray(assets) || assets.length === 0) return undefined;
  const cleaned = assets.map((asset) => ({
    id: sanitizeText(asset.id, 48) || `g-asset-${Date.now()}`,
    name: sanitizeText(asset.name, 96) || 'tasarim-dosyasi',
    sizeBytes: Math.max(0, Number(asset.sizeBytes) || 0),
    mimeType: sanitizeText(asset.mimeType, 80) || 'application/octet-stream',
    category: asset.category,
  }));
  return cleaned.length > 0 ? cleaned : undefined;
}

export function GuildProvider({ children }: { children: React.ReactNode }) {
  const content = contentStore.useStore();
  const guilds = useMemo(() => resolveGuilds(content), [content]);
  const [isAddGuildModalOpen, setIsAddGuildModalOpen] = useState(false);
  const [applyingGuild, setApplyingGuild] = useState<GuildItem | null>(null);
  const { showToast } = useServers();

  const openAddGuildModal = useCallback(() => setIsAddGuildModalOpen(true), []);
  const closeAddGuildModal = useCallback(() => setIsAddGuildModalOpen(false), []);
  const openApplyModal = useCallback((guild: GuildItem) => setApplyingGuild(guild), []);
  const closeApplyModal = useCallback(() => setApplyingGuild(null), []);

  const addGuild = useCallback(
    (input: AddGuildInput): GuildItem => {
      const cleanName = sanitizeText(input.name, 40) || 'YENI LONCA';
      const cleanLeader = sanitizeText(input.leader, 32) || 'Lider';
      const cleanTargetServer = sanitizeText(input.targetServer, 48) || 'Belirleniyor';
      const cleanDescription = sanitizeText(input.description, 400);
      const cleanRequirements = input.requirements
        .map((req) => sanitizeText(req, 48))
        .filter(Boolean)
        .slice(0, 6);
      const cleanLogoUrl = isSafeLogoUrl(input.logoUrl)
        ? (input.logoUrl as string)
        : '/logos/guilds/default-guild.svg';
      const cleanPromoVideoUrl = input.promoVideoUrl
        ? normalizePromoVideoUrl(input.promoVideoUrl)
        : '';
      const cleanDesignAssets = sanitizeGuildDesignAssets(input.designAssets);

      const baseSlug = slugifyGuild(cleanName);
      const exists = guilds.some((g) => g.slug === baseSlug);
      const slug = exists ? `${baseSlug}-${Math.floor(100 + Math.random() * 900)}` : baseSlug;

      const newGuild: GuildItem = {
        id: `guild-${slug}-${Date.now()}`,
        slug,
        name: cleanName.toUpperCase(),
        logoUrl: cleanLogoUrl,
        promoVideoUrl: cleanPromoVideoUrl || undefined,
        promoVideoTitle: cleanPromoVideoUrl
          ? sanitizeText(input.promoVideoTitle ?? `${cleanName} Lonca Tanıtım Videosu`, 96)
          : undefined,
        designAssets: cleanDesignAssets,
        kingdom: input.kingdom,
        leader: cleanLeader,
        targetServer: cleanTargetServer,
        serverStyle: input.serverStyle,
        recruitStatus: input.recruitStatus,
        foundedYear: '2026',
        description: cleanDescription,
        requirements:
          cleanRequirements.length > 0
            ? cleanRequirements
            : ['Discord Aktif', 'Savaş Katılımı'],
        achievements: ['Yeni Kurulan Ekip'],
        discordUrl: sanitizeExternalUrl(input.discordUrl ?? '', ''),
        isFeatured: true,
      };

      const current = contentStore.read();
      const persisted = contentStore.write({
        ...current,
        addedGuilds: [newGuild, ...current.addedGuilds],
      });
      const assetNote = cleanDesignAssets?.length
        ? ` (${cleanDesignAssets.length} tasarım dosyası eklendi)`
        : '';
      showToast(
        persisted
          ? `"${newGuild.name}" ücretsiz lonca ilanı olarak eklendi!${assetNote}`
          : `"${newGuild.name}" eklendi ancak tarayıcı depolama alanı dolu; sayfa yenilenince kaybolabilir.`
      );
      return newGuild;
    },
    [guilds, showToast]
  );

  const updateGuild = useCallback((id: string, patch: Partial<GuildItem>) => {
    const clean = sanitizeGuildPatch(patch);
    const current = contentStore.read();
    contentStore.write({
      ...current,
      guildOverrides: {
        ...current.guildOverrides,
        [id]: { ...(current.guildOverrides[id] ?? {}), ...clean },
      },
    });
  }, []);

  const removeGuild = useCallback((id: string) => {
    const current = contentStore.read();
    const { [id]: removedOverride, ...restOverrides } = current.guildOverrides;
    void removedOverride;
    const isAdded = current.addedGuilds.some((g) => g.id === id);
    contentStore.write({
      ...current,
      addedGuilds: current.addedGuilds.filter((g) => g.id !== id),
      guildOverrides: restOverrides,
      deletedGuildIds: isAdded
        ? current.deletedGuildIds
        : Array.from(new Set([...current.deletedGuildIds, id])),
    });
  }, []);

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
