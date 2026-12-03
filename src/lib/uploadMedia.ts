'use client';

/**
 * İstemci tarafında seçilen dosyayı /api/upload üzerinden kalıcı depolamaya
 * (R2 veya /public/uploads) yükler; hata olursa açıklayıcı mesaj döner.
 */
export async function uploadMediaFileToServer(
  file: File
): Promise<{ ok: true; url: string; isVideo: boolean } | { ok: false; error: string }> {
  try {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch('/api/upload', {
      method: 'POST',
      body: form,
    });
    const data = (await res.json()) as {
      ok?: boolean;
      url?: string;
      isVideo?: boolean;
      error?: string;
    };
    if (!res.ok || !data.ok || !data.url) {
      return { ok: false, error: data.error ?? 'Dosya sunucuya yüklenemedi.' };
    }
    return { ok: true, url: data.url, isVideo: Boolean(data.isVideo) };
  } catch {
    return { ok: false, error: 'Dosya yüklenirken bağlantı hatası oluştu.' };
  }
}
