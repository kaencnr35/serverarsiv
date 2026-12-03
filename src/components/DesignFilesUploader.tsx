'use client';

import { ChangeEvent, DragEvent, useRef, useState } from 'react';
import Image from 'next/image';
import { FileArchive, Film, ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import { optimizeBannerMediaFile } from '@/lib/mediaOptimizer';
import { validateDesignFile, validateLogoImageFile } from '@/lib/security';
import { uploadMediaFileToServer } from '@/lib/uploadMedia';
import { DesignAssetMeta } from '@/types/server';
import { SmartMediaBanner } from './SmartMediaBanner';

interface DesignFilesUploaderProps {
  entityLabel: 'Sunucu' | 'Lonca';
  logoPreviewUrl: string;
  logoFileName: string;
  onLogoChange: (dataUrl: string, fileName: string, meta: DesignAssetMeta | null) => void;
  bannerPreviewUrl?: string;
  bannerIsVideo?: boolean;
  bannerInfo?: string;
  onBannerChange?: (url: string, isVideo: boolean, info?: string) => void;
  designFiles: DesignAssetMeta[];
  onDesignFilesChange: (files: DesignAssetMeta[]) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const DESIGN_DIMENSIONS = [
  { label: 'Logo', size: '256 × 256 px' },
  { label: 'Sunucu Banner', size: '468 × 190 px' },
  { label: 'Üst Manşet', size: '1280 × 420 px' },
  { label: 'VIP Altı Banner', size: '1400 × 200 px' },
  { label: 'Sağ / Sol Sabit', size: '230 × 950 px' },
];

export function DesignFilesUploader({
  entityLabel,
  logoPreviewUrl,
  logoFileName,
  onLogoChange,
  bannerPreviewUrl = '',
  bannerIsVideo = false,
  bannerInfo = '',
  onBannerChange,
  designFiles,
  onDesignFilesChange,
}: DesignFilesUploaderProps) {
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const bannerInputRef = useRef<HTMLInputElement | null>(null);
  const assetsInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [bannerWarning, setBannerWarning] = useState('');
  const [isOptimizingBanner, setIsOptimizingBanner] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleLogoFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const check = validateLogoImageFile(file);
    if (!check.ok) {
      setUploadError(check.error ?? 'Logo yüklenemedi.');
      return;
    }

    setUploadError('');
    const uploaded = await uploadMediaFileToServer(file);
    if (!uploaded.ok) {
      setUploadError(uploaded.error);
      return;
    }

    onLogoChange(uploaded.url, file.name, {
      id: `logo-${Date.now()}`,
      name: file.name,
      sizeBytes: file.size,
      mimeType: file.type,
      category: 'logo',
    });
  };

  const handleBannerFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onBannerChange) return;

    setIsOptimizingBanner(true);
    setUploadError('');
    setBannerWarning('');

    const result = await optimizeBannerMediaFile(file);
    if (!result.ok || !result.url) {
      setIsOptimizingBanner(false);
      setUploadError(result.error ?? 'Banner dosyası eklenemedi.');
      return;
    }

    let uploadTarget: File = file;
    if (!result.isVideo && result.url.startsWith('data:image/webp')) {
      try {
        const res = await fetch(result.url);
        const blob = await res.blob();
        const base = file.name.replace(/\.[^.]+$/, '') || 'banner';
        uploadTarget = new File([blob], `${base}.webp`, { type: 'image/webp' });
      } catch {
        uploadTarget = file;
      }
    } else if (result.isVideo && result.url.startsWith('blob:')) {
      URL.revokeObjectURL(result.url);
    }

    const uploaded = await uploadMediaFileToServer(uploadTarget);
    setIsOptimizingBanner(false);

    if (!uploaded.ok) {
      setUploadError(uploaded.error);
      return;
    }

    if (result.warning) {
      setBannerWarning(result.warning);
    }
    onBannerChange(uploaded.url, uploaded.isVideo, result.info ?? '');
  };

  const processDesignFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const accepted: DesignAssetMeta[] = [];
    for (const file of Array.from(fileList)) {
      const check = validateDesignFile(file);
      if (!check.ok) {
        setUploadError(check.error ?? 'Dosya doğrulanamadı.');
        continue;
      }
      accepted.push({
        id: `asset-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        sizeBytes: file.size,
        mimeType: file.type || 'application/octet-stream',
        category: check.category ?? 'design-pack',
      });
    }

    if (accepted.length > 0) {
      setUploadError('');
      onDesignFilesChange([...designFiles, ...accepted]);
    }
  };

  const handleAssetsChange = (e: ChangeEvent<HTMLInputElement>) => {
    processDesignFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    processDesignFiles(e.dataTransfer.files);
  };

  const removeDesignFile = (id: string) => {
    onDesignFilesChange(designFiles.filter((f) => f.id !== id));
  };

  return (
    <div className="space-y-3 rounded-xl border border-[#dfd9cc] bg-[#f7f4ed] p-3.5 dark:border-[#343742] dark:bg-[#15161b]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[#16181d] dark:text-[#f4c861]">
          <FileArchive className="h-4 w-4 text-[#e5481d] dark:text-[#ff6b2b]" />
          <span>Tasarım Dosyalarını Ekle</span>
        </div>
        <span className="rounded bg-[#d4a13a]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#9a6712] dark:text-[#f4c861]">
          {designFiles.length > 0 ? `${designFiles.length} Dosya` : 'Sınırsız Dosya'}
        </span>
      </div>

      {/* Clear Design Measurements Guide */}
      <div className="rounded-xl border border-[#dfd9cc] bg-white/90 p-2.5 dark:border-[#2f323b] dark:bg-[#1b1d24]">
        <div className="mb-1.5 text-[10px] font-extrabold tracking-wider text-[#5c5e68] uppercase dark:text-zinc-400">
          Tasarım Ölçüleri
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-5">
          {DESIGN_DIMENSIONS.map((dim) => (
            <div
              key={dim.label}
              className="rounded-lg border border-[#e7e2d7] bg-[#f8f6f0] px-2 py-1.5 text-center dark:border-[#2f323b] dark:bg-[#121318]"
            >
              <div className="text-[10px] font-bold text-[#5c5e68] dark:text-zinc-400">
                {dim.label}
              </div>
              <div className="font-mono text-[11px] font-extrabold text-[#9a6712] dark:text-[#f4c861]">
                {dim.size}
              </div>
            </div>
          ))}
        </div>
      </div>

      {uploadError && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
          {uploadError}
        </div>
      )}

      {/* 1. Entity Logo Upload */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#dfd9cc] bg-white p-3 sm:flex-row sm:items-center sm:justify-between dark:border-[#2f323b] dark:bg-[#1b1d24]">
        <div className="flex items-center gap-3">
          {logoPreviewUrl ? (
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#d4a13a]/50 bg-[#15171c]">
              <Image
                src={logoPreviewUrl}
                alt={`${entityLabel} Logo Önizleme`}
                width={48}
                height={48}
                unoptimized
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-dashed border-[#d4a13a]/50 bg-[#f6f4ef] text-[#c88a1e] dark:bg-[#121318] dark:text-[#f4c861]">
              <ImagePlus className="h-5 w-5" />
            </div>
          )}

          <div className="min-w-0">
            <div className="text-xs font-bold text-[#16181d] dark:text-white">
              {entityLabel} Logosu (256 × 256 px • Kartlarda Görünür)
            </div>
            <div className="truncate text-[11px] text-[#5c5e68] dark:text-zinc-400">
              {logoFileName ? `Seçili: ${logoFileName}` : 'PNG, JPG, WEBP veya GIF • Max 2 MB'}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <input
            ref={logoInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleLogoFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => logoInputRef.current?.click()}
            className="cursor-pointer rounded-lg border border-[#d4a13a]/45 bg-[#d4a13a]/12 px-3 py-1.5 text-xs font-bold text-[#9a6712] hover:bg-[#d4a13a]/22 dark:text-[#f4c861]"
          >
            {logoPreviewUrl ? 'Logoyu Değiştir' : 'Logo Yükle'}
          </button>
          {logoPreviewUrl && (
            <button
              type="button"
              onClick={() => onLogoChange('', '', null)}
              aria-label="Seçili logoyu kaldır"
              className="cursor-pointer rounded-lg border border-rose-500/35 bg-rose-500/10 p-1.5 text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 2. Server 468x190 Optimized Banner Upload (for Servers) */}
      {entityLabel === 'Sunucu' && onBannerChange && (
        <div className="space-y-2.5 rounded-xl border border-[#dfd9cc] bg-white p-3 dark:border-[#2f323b] dark:bg-[#1b1d24]">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#16181d] dark:text-white">
                <Film className="h-3.5 w-3.5 text-[#e5481d] dark:text-[#ff6b2b]" />
                <span>Sunucu Tanıtım Bannerı (468 × 190 px • Opsiyonel)</span>
              </div>
              <div className="mt-0.5 text-[11px] text-[#5c5e68] dark:text-zinc-400">
                {bannerInfo || 'GIF, WebP, PNG, JPG, MP4 veya WebM • PNG/JPG otomatik WebP sıkıştırılır'}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <input
                ref={bannerInputRef}
                type="file"
                accept="image/gif,image/webp,image/png,image/jpeg,video/mp4,video/webm"
                onChange={handleBannerFile}
                className="hidden"
              />
              <button
                type="button"
                disabled={isOptimizingBanner}
                onClick={() => bannerInputRef.current?.click()}
                className="cursor-pointer rounded-lg border border-[#d4a13a]/45 bg-[#d4a13a]/12 px-3 py-1.5 text-xs font-bold text-[#9a6712] hover:bg-[#d4a13a]/22 disabled:opacity-50 dark:text-[#f4c861]"
              >
                {isOptimizingBanner
                  ? 'Optimize Ediliyor...'
                  : bannerPreviewUrl
                    ? 'Bannerı Değiştir'
                    : '468×190 Banner Yükle'}
              </button>
              {bannerPreviewUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setBannerWarning('');
                    onBannerChange('', false, '');
                  }}
                  aria-label="Seçili bannerı kaldır"
                  className="cursor-pointer rounded-lg border border-rose-500/35 bg-rose-500/10 p-1.5 text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {bannerWarning && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
              {bannerWarning}
            </div>
          )}

          {bannerPreviewUrl && (
            <div className="max-w-xs">
              <SmartMediaBanner
                src={bannerPreviewUrl}
                alt="Sunucu Banner Önizleme"
                isVideo={bannerIsVideo}
                priority
              />
            </div>
          )}
        </div>
      )}

      {/* 3. Unlimited Design Files Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed p-3.5 text-center transition-colors ${
          isDragging
            ? 'border-[#d4a13a] bg-[#d4a13a]/12'
            : 'border-[#d8d1c2] bg-white/80 dark:border-[#343742] dark:bg-[#191b22]'
        }`}
      >
        <input
          ref={assetsInputRef}
          type="file"
          multiple
          accept=".png,.jpg,.jpeg,.webp,.gif,.svg,.psd,.ai,.pdf,.zip,.rar"
          onChange={handleAssetsChange}
          className="hidden"
        />
        <UploadCloud className="mx-auto h-6 w-6 text-[#c88a1e] dark:text-[#f4c861]" />
        <p className="mt-1.5 text-xs font-bold text-[#16181d] dark:text-white">
          Tasarım Dosyalarınızı Sürükleyin veya Seçin
        </p>
        <p className="mt-0.5 text-[11px] text-[#5c5e68] dark:text-zinc-400">
          PNG, JPG, WEBP, GIF, SVG, PSD, AI, PDF, ZIP, RAR • İstediğiniz kadar dosya yükleyebilirsiniz (Dosya başı max 25 MB).
        </p>
        <button
          type="button"
          onClick={() => assetsInputRef.current?.click()}
          className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#d8d1c2] bg-[#f6f4ef] px-3.5 py-1.5 text-xs font-bold text-[#23252b] hover:border-[#d4a13a] hover:text-[#9a6712] dark:border-[#343742] dark:bg-[#121318] dark:text-zinc-200 dark:hover:text-[#f4c861]"
        >
          <span>Dosya Seç</span>
        </button>
      </div>

      {designFiles.length > 0 && (
        <ul className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
          {designFiles.map((file) => (
            <li
              key={file.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-[#dfd9cc] bg-white px-3 py-1.5 text-xs dark:border-[#2f323b] dark:bg-[#1b1d24]"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                    file.category === 'banner'
                      ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                      : 'bg-[#d4a13a]/15 text-[#9a6712] dark:text-[#f4c861]'
                  }`}
                >
                  {file.category === 'banner' ? 'Görsel / Banner' : 'Tasarım Paketi'}
                </span>
                <span className="truncate font-semibold text-[#16181d] dark:text-zinc-200">
                  {file.name}
                </span>
                <span className="shrink-0 font-mono text-[10px] text-[#5c5e68] dark:text-zinc-400">
                  {formatFileSize(file.sizeBytes)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => removeDesignFile(file.id)}
                aria-label={`${file.name} dosyasını kaldır`}
                className="cursor-pointer rounded p-1 text-[#5c5e68] hover:text-rose-600 dark:text-zinc-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
