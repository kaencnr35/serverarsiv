'use client';

import { useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useGuilds } from '@/context/GuildContext';
import { useServers } from '@/context/ServerContext';
import { GUIDES_DATA } from '@/data/guides';
import { isWithinNextSevenDays } from '@/data/servers';
import { contentStore, DEFAULT_CONTENT, resolveStatValue, StatCounts } from '@/lib/siteContent';
import { useIsHydrated } from '@/lib/useIsHydrated';

export function useStatCounts(): StatCounts {
  const { servers, totalLikesCount, totalReviewsCount } = useServers();
  const { guilds } = useGuilds();
  const { accounts } = useAuth();
  return useMemo(
    () => ({
      servers: servers.length,
      vipServers: servers.filter((s) => s.isVip).length,
      guilds: guilds.length,
      guides: GUIDES_DATA.length,
      thisWeek: servers.filter((s) => isWithinNextSevenDays(s.openingDate)).length,
      likes: totalLikesCount,
      reviews: totalReviewsCount,
      members: accounts.length > 0 ? Math.max(0, accounts.length - 1) : 0,
    }),
    [servers, guilds, totalLikesCount, totalReviewsCount, accounts.length]
  );
}

export function StatsWidget({ className = '' }: { className?: string }) {
  const rawContent = contentStore.useStore();
  const isHydrated = useIsHydrated();
  const content = isHydrated ? rawContent : DEFAULT_CONTENT;
  const counts = useStatCounts();

  if (content.stats.length === 0) return null;

  return (
    <section
      aria-label={content.statsTitle}
      className={`overflow-hidden rounded-2xl border border-[#dec996] bg-white shadow-[0_8px_24px_rgba(180,123,22,0.08)] dark:border-[#d4a13a]/40 dark:bg-[#1a1c22] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)] ${className}`}
    >
      <div className="sa-forge-gradient flex items-center gap-1.5 px-3 py-2 text-[#141518]">
        <BarChart3 className="h-3.5 w-3.5 shrink-0" />
        <h2 className="font-[family-name:var(--font-display)] text-xs font-extrabold tracking-wide uppercase">
          {content.statsTitle}
        </h2>
      </div>
      <dl className="divide-y divide-[#ece8df] dark:divide-[#2f323b]">
        {content.stats.map((stat) => (
          <div key={stat.id} className="flex items-center justify-between gap-2 px-3 py-2">
            <dt className="min-w-0 truncate text-[11px] font-semibold text-[#5c5e68] dark:text-[#9c9ea8]">
              {stat.label}
            </dt>
            <dd className="shrink-0 font-mono text-xs font-extrabold text-[#9a6712] dark:text-[#f4c861]">
              {resolveStatValue(stat, counts)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
