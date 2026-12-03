'use client';

import { Film, X } from 'lucide-react';
import { useServers } from '@/context/ServerContext';
import { EntityLogo } from './EntityLogo';
import { PromoVideoPlayer } from './PromoVideoPlayer';

export function VideoPreviewModal() {
  const { activeVideo, closeVideoModal } = useServers();

  if (!activeVideo) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-preview-title"
    >
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-[#d4a13a]/40 bg-white p-5 shadow-[0_24px_70px_rgba(0,0,0,0.55)] dark:border-[#f4c861]/35 dark:bg-[#1b1d23]">
        <div className="sa-forge-gradient pointer-events-none absolute inset-x-0 top-0 h-1" />

        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#ece8df] pb-3.5 dark:border-[#2f323b]">
          <div className="flex min-w-0 items-center gap-3">
            <EntityLogo
              logoUrl={activeVideo.logoUrl}
              name={activeVideo.entityName}
              kind={activeVideo.kind}
              size="sm"
            />
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#9a6712] uppercase dark:text-[#f4c861]">
                <Film className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
                <span>{activeVideo.kind === 'server' ? 'Sunucu Tanıtım Videosu' : 'Lonca Tanıtım Videosu'}</span>
              </div>
              <h2
                id="video-preview-title"
                className="truncate font-[family-name:var(--font-display)] text-lg font-extrabold text-[#16181d] sm:text-xl dark:text-white"
              >
                {activeVideo.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={closeVideoModal}
            aria-label="Tanıtım videosu penceresini kapat"
            className="cursor-pointer rounded-lg border border-[#d8d1c2] bg-[#f6f4ef] p-1.5 text-[#5c5e68] transition-colors hover:border-[#d4a13a] hover:text-[#16181d] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-400 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <PromoVideoPlayer
          key={activeVideo.videoUrl}
          title={activeVideo.title}
          subtitle={activeVideo.subtitle}
          videoUrl={activeVideo.videoUrl}
          logoUrl={activeVideo.logoUrl}
          kind={activeVideo.kind}
          entityName={activeVideo.entityName}
        />
      </div>
    </div>
  );
}
