'use client';

import Image from 'next/image';
import { isSafeLogoUrl } from '@/lib/security';

interface EntityLogoProps {
  logoUrl?: string;
  name: string;
  kind: 'server' | 'guild';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CONFIG: Record<NonNullable<EntityLogoProps['size']>, { box: string; px: number }> = {
  sm: { box: 'h-10 w-10 rounded-xl', px: 40 },
  md: { box: 'h-12 w-12 rounded-xl', px: 48 },
  lg: { box: 'h-16 w-16 rounded-2xl', px: 64 },
};

export function EntityLogo({
  logoUrl,
  name,
  kind,
  size = 'md',
  className = '',
}: EntityLogoProps) {
  const fallback =
    kind === 'server'
      ? '/logos/servers/default-server.svg'
      : '/logos/guilds/default-guild.svg';

  const safeSrc = isSafeLogoUrl(logoUrl) ? (logoUrl as string) : fallback;
  const { box, px } = SIZE_CONFIG[size];

  return (
    <div
      className={`relative shrink-0 overflow-hidden border border-[#d4a13a]/40 bg-[#15171c] shadow-sm dark:border-[#f4c861]/35 ${box} ${className}`}
    >
      <Image
        src={safeSrc}
        alt={`${name} Logosu`}
        width={px}
        height={px}
        unoptimized
        className="h-full w-full object-cover"
      />
    </div>
  );
}
