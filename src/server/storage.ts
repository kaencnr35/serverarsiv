import crypto from 'node:crypto';
import { existsSync, mkdirSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

const ALLOWED_UPLOADS = new Map<string, { ext: string; maxBytes: number }>([
  ['image/png', { ext: 'png', maxBytes: 6 * 1024 * 1024 }],
  ['image/jpeg', { ext: 'jpg', maxBytes: 6 * 1024 * 1024 }],
  ['image/webp', { ext: 'webp', maxBytes: 6 * 1024 * 1024 }],
  ['image/gif', { ext: 'gif', maxBytes: 6 * 1024 * 1024 }],
  ['video/mp4', { ext: 'mp4', maxBytes: 8 * 1024 * 1024 }],
  ['video/webm', { ext: 'webm', maxBytes: 8 * 1024 * 1024 }],
]);

function getR2Config() {
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucket = process.env.R2_BUCKET_NAME?.trim();
  const publicUrl = process.env.R2_PUBLIC_URL?.trim()?.replace(/\/+$/, '');
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicUrl) {
    return null;
  }
  return { accountId, accessKeyId, secretAccessKey, bucket, publicUrl };
}

export async function storeUploadedMedia(
  file: File
): Promise<{ ok: true; url: string; isVideo: boolean } | { ok: false; error: string }> {
  const mime = file.type.toLowerCase();
  const rule = ALLOWED_UPLOADS.get(mime);
  if (!rule) {
    return {
      ok: false,
      error: 'Desteklenmeyen dosya türü. Yalnızca PNG, JPG, WEBP, GIF, MP4 veya WebM yüklenebilir.',
    };
  }
  if (file.size <= 0 || file.size > rule.maxBytes) {
    return {
      ok: false,
      error: `Dosya boyutu ${(rule.maxBytes / (1024 * 1024)).toFixed(0)} MB sınırını aşıyor.`,
    };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const fileName = `sa-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${rule.ext}`;
  const isVideo = mime.startsWith('video/');

  const r2 = getR2Config();
  if (r2) {
    const client = new S3Client({
      region: 'auto',
      endpoint: `https://${r2.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: r2.accessKeyId,
        secretAccessKey: r2.secretAccessKey,
      },
    });
    const key = `uploads/${fileName}`;
    await client.send(
      new PutObjectCommand({
        Bucket: r2.bucket,
        Key: key,
        Body: buffer,
        ContentType: mime,
        CacheControl: 'public, max-age=31536000, immutable',
      })
    );
    return { ok: true, url: `${r2.publicUrl}/${key}`, isVideo };
  }

  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  if (!existsSync(uploadsDir)) {
    mkdirSync(uploadsDir, { recursive: true });
  }
  await writeFile(path.join(uploadsDir, fileName), buffer);
  return { ok: true, url: `/uploads/${fileName}`, isVideo };
}
