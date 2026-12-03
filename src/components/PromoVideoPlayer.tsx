'use client';

import { useState } from 'react';
import { ExternalLink, Film, Play, Sparkles } from 'lucide-react';
import { buildYouTubeEmbedUrl, normalizePromoVideoUrl } from '@/lib/security';
import { EntityLogo } from './EntityLogo';

interface PromoVideoPlayerProps {
  title: string;
  subtitle?: string;
  videoUrl?: string;
  logoUrl?: string;
  kind: 'server' | 'guild';
  entityName: string;
  compact?: boolean;
}

export function PromoVideoPlayer({
  title,
  subtitle,
  videoUrl,
  logoUrl,
  kind,
  entityName,
  compact = false,
}: PromoVideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const safeWatchUrl = videoUrl ? normalizePromoVideoUrl(videoUrl) : '';
  const embedUrl = videoUrl ? buildYouTubeEmbedUrl(videoUrl) : null;

  if (!embedUrl || !safeWatchUrl) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#dfd9cc] bg-[#f7f4ed] px-5 py-10 text-center dark:border-[#2f323b] dark:bg-[#15161b]">
        <Film className="h-8 w-8 text-[#c88a1e] dark:text-[#f4c861]" />
        <p className="mt-2.5 text-sm font-bold text-[#16181d] dark:text-white">
          Tanıtım Videosu Henüz Eklenmedi
        </p>
        <p className="mt-1 max-w-md text-xs text-[#5c5e68] dark:text-[#9c9ea8]">
          {kind === 'server'
            ? 'Sunucu yöneticisi resmi YouTube fragman bağlantısı eklediğinde burada doğrudan izlenebilecektir.'
            : 'Lonca lideri ekip tanıtım videosu bağlantısı eklediğinde burada doğrudan izlenebilecektir.'}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#d4a13a]/40 bg-[#121318] shadow-[0_14px_34px_rgba(0,0,0,0.38)] dark:border-[#f4c861]/35">
      <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-[#1b1d24] via-[#13151b] to-[#0d0e12]">
        {isPlaying ? (
          <iframe
            src={embedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="h-full w-full border-0"
          />
        ) : (
          <div className="relative flex h-full w-full flex-col justify-between p-4 sm:p-6">
            <div className="bg-forum-grid pointer-events-none absolute inset-0 opacity-50" />
            <div className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#d4a13a]/16 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-[#e5481d]/16 blur-3xl" />

            {/* Top Meta Bar */}
            <div className="relative flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4a13a]/45 bg-[#d4a13a]/15 px-3 py-1 text-[11px] font-extrabold tracking-wider text-[#f4c861] uppercase backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-[#ff6b2b]" />
                <span>HD Tanıtım Videosu</span>
              </span>

              <a
                href={safeWatchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold text-zinc-200 backdrop-blur-sm transition-colors hover:border-[#f4c861]/60 hover:text-[#f4c861]"
              >
                <span>YouTube&apos;da Aç</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            {/* Center Play CTA */}
            <div className="relative my-auto flex flex-col items-center text-center">
              <button
                type="button"
                onClick={() => setIsPlaying(true)}
                aria-label={`${title} tanıtım videosunu oynat`}
                className="group flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border-2 border-[#f4c861]/80 bg-gradient-to-br from-[#f4c861] via-[#d4a13a] to-[#e5481d] text-[#141518] shadow-[0_0_32px_rgba(212,161,58,0.45)] transition-transform duration-200 hover:scale-110 active:scale-95 sm:h-20 sm:w-20"
              >
                <Play className="ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8" />
              </button>

              {!compact && (
                <div className="mt-4 max-w-xl px-2">
                  <h3 className="font-[family-name:var(--font-display)] text-lg font-extrabold tracking-tight text-white sm:text-2xl">
                    {title}
                  </h3>
                  {subtitle && (
                    <p className="mt-1 line-clamp-2 text-xs text-zinc-300 sm:text-sm">
                      {subtitle}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Entity Identity */}
            <div className="relative flex items-center justify-between gap-3 border-t border-white/10 pt-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <EntityLogo logoUrl={logoUrl} name={entityName} kind={kind} size="sm" />
                <div className="min-w-0">
                  <div className="truncate text-xs font-extrabold text-white sm:text-sm">
                    {entityName}
                  </div>
                  <div className="truncate text-[11px] text-zinc-400">
                    {compact ? title : 'Oynatmak için tıklayın • Gizlilik korumalı oynatıcı'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsPlaying(true)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-3.5 py-2 text-xs font-extrabold text-[#141518] shadow transition-all hover:brightness-105"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Videoyu Başlat</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
