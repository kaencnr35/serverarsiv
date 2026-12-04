import { NextResponse } from 'next/server';
import { sanitizeText } from '@/lib/security';
import { DesignAssetMeta } from '@/types/server';

export const VERIFY_REQUIRED_ERROR =
  'Bu işlem için e-posta adresinizi onaylamanız gerekir. Gelen kutunuzdaki bağlantıya tıklayın.';

/** E-postası onaylanmamış kullanıcıyı 403 ile durdurur; onaylıysa null döner. */
export function verifiedGate(user: { emailVerified?: boolean }): NextResponse | null {
  if (user.emailVerified !== false) return null;
  return NextResponse.json(
    { ok: false, error: VERIFY_REQUIRED_ERROR, code: 'EMAIL_NOT_VERIFIED' },
    { status: 403 }
  );
}

const TR_MAP: Record<string, string> = {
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

export function slugifyTr(value: string, fallback = 'ilan'): string {
  const cleaned = value
    .split('')
    .map((ch) => TR_MAP[ch] ?? ch)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || fallback;
}

export function sanitizeAssetsMeta(assets: unknown): DesignAssetMeta[] | undefined {
  if (!Array.isArray(assets) || assets.length === 0) return undefined;
  const cleaned: DesignAssetMeta[] = [];
  for (const item of assets.slice(0, 40)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<DesignAssetMeta>;
    const cat =
      obj.category === 'logo' || obj.category === 'banner' ? obj.category : 'design-pack';
    cleaned.push({
      id: sanitizeText(typeof obj.id === 'string' ? obj.id : `asset-${Date.now()}`, 48) || `asset-${Date.now()}`,
      name: sanitizeText(typeof obj.name === 'string' ? obj.name : 'tasarim-dosyasi', 96) || 'tasarim-dosyasi',
      sizeBytes: Math.max(0, Number(obj.sizeBytes) || 0),
      mimeType: sanitizeText(typeof obj.mimeType === 'string' ? obj.mimeType : 'application/octet-stream', 80) || 'application/octet-stream',
      category: cat,
    });
  }
  return cleaned.length > 0 ? cleaned : undefined;
}
