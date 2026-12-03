/**
 * Client-side media optimizer to keep heavy banners and animations lag-free:
 * - Converts PNG/JPG/WebP banners cleanly to compressed WebP (max 1400px wide, q=0.82).
 * - Accepts MP4/WebM natively with hardware-accelerated <video> preview.
 * - Preserves animated GIF frames while warning on oversized GIFs (> 2 MB).
 */

export interface OptimizedBannerResult {
  ok: boolean;
  url?: string;
  isVideo?: boolean;
  warning?: string;
  info?: string;
  error?: string;
}

const MAX_VIDEO_BYTES = 8 * 1024 * 1024;
const MAX_GIF_BYTES = 6 * 1024 * 1024;
const MAX_RASTER_BYTES = 8 * 1024 * 1024;

function formatKb(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Dosya okunamadı.'));
      }
    };
    reader.onerror = () => reject(new Error('Dosya okuma hatası.'));
    reader.readAsDataURL(file);
  });
}

function compressRasterToWebp(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      try {
        const maxWidth = 1400;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Canvas başlatılamadı.'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const webpDataUrl = canvas.toDataURL('image/webp', 0.82);
        URL.revokeObjectURL(objectUrl);
        resolve(webpDataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Görsel yüklenemedi.'));
    };
    img.src = objectUrl;
  });
}

export async function optimizeBannerMediaFile(file: File): Promise<OptimizedBannerResult> {
  const mime = file.type.toLowerCase();
  const ext = file.name.toLowerCase().split('.').pop() ?? '';

  if (mime === 'video/mp4' || mime === 'video/webm' || ext === 'mp4' || ext === 'webm') {
    if (file.size <= 0 || file.size > MAX_VIDEO_BYTES) {
      return {
        ok: false,
        error: 'MP4 / WebM banner dosyası en fazla 8 MB olabilir.',
      };
    }
    const url = URL.createObjectURL(file);
    return {
      ok: true,
      url,
      isVideo: true,
      info: `Donanım hızlandırmalı video banner hazır (${formatKb(file.size)}).`,
    };
  }

  if (mime === 'image/gif' || ext === 'gif') {
    if (file.size <= 0 || file.size > MAX_GIF_BYTES) {
      return {
        ok: false,
        error: 'GIF banner dosyası en fazla 6 MB olabilir.',
      };
    }
    try {
      const url = await readFileAsDataUrl(file);
      return {
        ok: true,
        url,
        isVideo: false,
        warning:
          file.size > 2 * 1024 * 1024
            ? "İpucu: 2 MB üzeri GIF yerine MP4/WebM kullanmak sayfa hızını %80'e kadar artırır."
            : undefined,
        info: `GIF banner eklendi (${formatKb(file.size)}) — görünüm dışı otomatik duraklatma aktif.`,
      };
    } catch {
      return { ok: false, error: 'GIF dosyası okunamadı.' };
    }
  }

  if (
    mime === 'image/png' ||
    mime === 'image/jpeg' ||
    mime === 'image/webp' ||
    ['png', 'jpg', 'jpeg', 'webp'].includes(ext)
  ) {
    if (file.size <= 0 || file.size > MAX_RASTER_BYTES) {
      return {
        ok: false,
        error: 'Görsel banner en fazla 8 MB boyutunda olabilir.',
      };
    }
    try {
      const webpUrl = await compressRasterToWebp(file);
      const estimatedBytes = Math.round((webpUrl.length * 3) / 4);
      return {
        ok: true,
        url: webpUrl,
        isVideo: false,
        info: `WebP formatına optimize edildi (${formatKb(file.size)} → ~${formatKb(estimatedBytes)}).`,
      };
    } catch {
      try {
        const fallbackUrl = await readFileAsDataUrl(file);
        return { ok: true, url: fallbackUrl, isVideo: false };
      } catch {
        return { ok: false, error: 'Görsel optimize edilemedi.' };
      }
    }
  }

  return {
    ok: false,
    error: 'Desteklenen banner formatları: GIF, WebP, PNG, JPG, MP4 veya WebM.',
  };
}
