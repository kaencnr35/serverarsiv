'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useServers } from '@/context/ServerContext';
import { isSafeBannerUrl } from '@/lib/security';

interface SmartMediaBannerProps {
  src?: string;
  alt: string;
  isVideo?: boolean;
  priority?: boolean;
  showBadge?: boolean;
  className?: string;
}

export function SmartMediaBanner({
  src,
  alt,
  isVideo = false,
  priority = false,
  showBadge = true,
  className = '',
}: SmartMediaBannerProps) {
  const { pauseAnimations } = useServers();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [hasEntered, setHasEntered] = useState(priority);
  const [isInView, setIsInView] = useState(priority);
  const [frozenGifUrl, setFrozenGifUrl] = useState<string | null>(null);

  const safeSrc = isSafeBannerUrl(src) ? (src as string) : '/banners/servers/default-banner.svg';
  const lowerSrc = safeSrc.toLowerCase();
  const detectedVideo =
    isVideo || lowerSrc.endsWith('.mp4') || lowerSrc.endsWith('.webm') || lowerSrc.startsWith('blob:');
  const detectedGif =
    !detectedVideo && (lowerSrc.endsWith('.gif') || lowerSrc.startsWith('data:image/gif'));

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setHasEntered(true);
            setIsInView(true);
          } else {
            setIsInView(false);
          }
        }
      },
      { rootMargin: '150px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Automatically pause/resume HTML5 <video> banners when offscreen or paused globally
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !detectedVideo) return;

    if (isInView && !pauseAnimations) {
      video.play().catch(() => {
        // Autoplay policy guard
      });
    } else {
      video.pause();
    }
  }, [detectedVideo, isInView, pauseAnimations]);

  const shouldFreezeVisual = pauseAnimations || !isInView;

  const captureFirstGifFrame = (imgEl: HTMLImageElement) => {
    if (!detectedGif || frozenGifUrl) return;
    try {
      const w = imgEl.naturalWidth || 468;
      const h = imgEl.naturalHeight || 190;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(imgEl, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/png');
      if (dataUrl.startsWith('data:image/png')) {
        setFrozenGifUrl(dataUrl);
      }
    } catch {
      // Ignore canvas taint errors on fallback
    }
  };

  const displaySrc =
    detectedGif && shouldFreezeVisual && frozenGifUrl ? frozenGifUrl : safeSrc;

  return (
    <div
      ref={containerRef}
      className={`relative aspect-[468/190] w-full overflow-hidden rounded-xl border border-[#dfd9cc] bg-[#14151a] shadow-inner dark:border-[#2f323b] ${className}`}
    >
      {!hasEntered ? (
        <div className="h-full w-full animate-pulse bg-gradient-to-r from-[#1c1e24] via-[#252830] to-[#1c1e24]" />
      ) : detectedVideo ? (
        <video
          ref={videoRef}
          src={safeSrc}
          autoPlay={!pauseAnimations && isInView}
          loop
          muted
          playsInline
          preload="metadata"
          aria-label={alt}
          className="h-full w-full object-cover"
        />
      ) : (
        <Image
          src={displaySrc}
          alt={alt}
          width={468}
          height={190}
          unoptimized
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={(e) => {
            if (detectedGif && e.currentTarget) {
              captureFirstGifFrame(e.currentTarget);
            }
          }}
          className="h-full w-full object-cover"
        />
      )}

      {showBadge && (detectedVideo || detectedGif || pauseAnimations) && (
        <span className="pointer-events-none absolute right-2 bottom-2 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#f4c861] backdrop-blur-xs">
          {pauseAnimations ? 'DURAKLATILDI' : detectedVideo ? 'MP4' : 'GIF'}
        </span>
      )}
    </div>
  );
}
