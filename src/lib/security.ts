/**
 * Client & state-layer security utilities: text sanitization, strict URL validation,
 * and synchronous salted SHA-256 hashing for local demo credential storage.
 */

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;
const ANGLE_BRACKETS_RE = /[<>]/g;
const WHITESPACE_RUN_RE = /\s+/g;

/**
 * Strips control characters and HTML angle brackets, normalizes whitespace,
 * and enforces a safe maximum character length.
 */
export function sanitizeText(value: string, maxLength = 240): string {
  const cleaned = value
    .replace(CONTROL_CHARS_RE, " ")
    .replace(ANGLE_BRACKETS_RE, "")
    .replace(WHITESPACE_RUN_RE, " ")
    .trim();

  if (maxLength <= 0) return "";
  return cleaned.length > maxLength ? cleaned.slice(0, maxLength).trim() : cleaned;
}

/**
 * Validates and normalizes external URLs. Only `https:` links (never `javascript:`,
 * `data:`, `vbscript:`, or insecure `http:` unless omitted) are accepted.
 */
export function sanitizeExternalUrl(
  value: string,
  fallback = ""
): string {
  const trimmed = value.replace(CONTROL_CHARS_RE, "").trim();
  if (!trimmed) return fallback;

  const candidate = trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") {
      return fallback;
    }
    if (!parsed.hostname || !parsed.hostname.includes(".")) {
      return fallback;
    }
    return parsed.toString();
  } catch {
    return fallback;
  }
}

/**
 * Validates standard email formatting while enforcing length bounds.
 */
export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  if (trimmed.length < 5 || trimmed.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

const ALLOWED_YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Extracts and validates an 11-character YouTube video ID from official YouTube URLs.
 */
export function extractYouTubeVideoId(rawUrl: string): string | null {
  const trimmed = rawUrl.replace(CONTROL_CHARS_RE, "").trim();
  if (!trimmed) return null;

  const candidate =
    trimmed.startsWith("http://") || trimmed.startsWith("https://")
      ? trimmed
      : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    if (!ALLOWED_YOUTUBE_HOSTS.has(host)) return null;

    let id: string | null = null;
    if (host === "youtu.be") {
      id = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (parsed.pathname === "/watch") {
      id = parsed.searchParams.get("v");
    } else if (parsed.pathname.startsWith("/embed/")) {
      id = parsed.pathname.split("/")[2] ?? null;
    } else if (parsed.pathname.startsWith("/shorts/")) {
      id = parsed.pathname.split("/")[2] ?? null;
    }

    return id && YOUTUBE_ID_RE.test(id) ? id : null;
  } catch {
    return null;
  }
}

/**
 * Normalizes a YouTube promotional video URL to canonical `https://www.youtube.com/watch?v=...` form.
 */
export function normalizePromoVideoUrl(rawUrl: string): string {
  const id = extractYouTubeVideoId(rawUrl);
  return id ? `https://www.youtube.com/watch?v=${id}` : "";
}

/**
 * Builds a privacy-enhanced YouTube embed URL (`youtube-nocookie.com`).
 */
export function buildYouTubeEmbedUrl(rawUrl: string): string | null {
  const id = extractYouTubeVideoId(rawUrl);
  return id
    ? `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&autoplay=1`
    : null;
}

const SAFE_DATA_IMAGE_RE = /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=]+$/i;
const SAFE_LOCAL_LOGO_RE = /^\/logos\/(?:servers|guilds)\/[a-z0-9-]+\.(?:svg|png|webp|jpg|jpeg)$/i;
const SAFE_LOCAL_BANNER_RE = /^\/banners\/servers\/[a-z0-9-]+\.(?:svg|webp|png|jpg|jpeg|gif|mp4|webm)$/i;
const SAFE_LOCAL_UPLOAD_RE = /^\/uploads\/[a-z0-9][a-z0-9._-]*\.(?:png|webp|jpg|jpeg|gif|mp4|webm)$/i;
const SAFE_BLOB_URL_RE = /^blob:(?:https?:\/\/[^\s/$.?#].[^\s]*)?$/i;

function isSafeHttpsMediaUrl(trimmed: string): boolean {
  if (!trimmed.startsWith("https://")) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" && Boolean(parsed.hostname) && parsed.hostname.includes(".");
  } catch {
    return false;
  }
}

/**
 * Validates entity logo sources. Allows local `/logos/...`, `/uploads/...`, https URLs, or raster `data:image/...;base64,...` URIs.
 */
export function isSafeLogoUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    SAFE_LOCAL_LOGO_RE.test(trimmed) ||
    SAFE_LOCAL_UPLOAD_RE.test(trimmed) ||
    SAFE_DATA_IMAGE_RE.test(trimmed) ||
    isSafeHttpsMediaUrl(trimmed)
  );
}

/**
 * Validates promotional server banner sources (local SVG/raster/video, `/uploads/...`, https URLs, raster data URIs, or client blob video previews).
 */
export function isSafeBannerUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    SAFE_LOCAL_BANNER_RE.test(trimmed) ||
    SAFE_LOCAL_UPLOAD_RE.test(trimmed) ||
    SAFE_DATA_IMAGE_RE.test(trimmed) ||
    SAFE_BLOB_URL_RE.test(trimmed) ||
    isSafeHttpsMediaUrl(trimmed)
  );
}

const ALLOWED_LOGO_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);
const MAX_LOGO_BYTES = 2 * 1024 * 1024;

/**
 * Validates uploaded logo raster images (PNG, JPEG, WEBP, GIF, max 2 MB).
 */
export function validateLogoImageFile(file: File): { ok: boolean; error?: string } {
  if (!ALLOWED_LOGO_MIMES.has(file.type.toLowerCase())) {
    return {
      ok: false,
      error: "Logo yalnızca PNG, JPG, WEBP veya GIF formatında olabilir.",
    };
  }
  if (file.size <= 0 || file.size > MAX_LOGO_BYTES) {
    return {
      ok: false,
      error: "Logo görseli en fazla 2 MB boyutunda olabilir.",
    };
  }
  return { ok: true };
}

const ALLOWED_DESIGN_EXTS = new Set([
  "png",
  "jpg",
  "jpeg",
  "webp",
  "gif",
  "svg",
  "psd",
  "ai",
  "pdf",
  "zip",
  "rar",
]);
const RASTER_BANNER_EXTS = new Set(["png", "jpg", "jpeg", "webp", "gif"]);
const MAX_DESIGN_FILE_BYTES = 25 * 1024 * 1024;

/**
 * Validates admin design assets uploaded alongside a server or guild submission.
 */
export function validateDesignFile(file: File): {
  ok: boolean;
  error?: string;
  category?: "logo" | "banner" | "design-pack";
} {
  const parts = file.name.toLowerCase().split(".");
  const ext = parts.length > 1 ? parts[parts.length - 1] : "";
  if (!ALLOWED_DESIGN_EXTS.has(ext)) {
    return {
      ok: false,
      error: `Desteklenmeyen dosya türü (.${ext || "yok"}). PNG, JPG, WEBP, GIF, SVG, PSD, AI, PDF, ZIP veya RAR yükleyin.`,
    };
  }
  if (file.size <= 0 || file.size > MAX_DESIGN_FILE_BYTES) {
    return {
      ok: false,
      error: `"${file.name}" dosyası 25 MB sınırını aşıyor.`,
    };
  }
  return {
    ok: true,
    category: RASTER_BANNER_EXTS.has(ext) ? "banner" : "design-pack",
  };
}

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
  0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
  0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(value: number, bits: number): number {
  return (value >>> bits) | (value << (32 - bits));
}

function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  const highBits = Math.floor(bitLen / 0x100000000);
  const lowBits = bitLen >>> 0;
  view.setUint32(paddedLen - 8, highBits, false);
  view.setUint32(paddedLen - 4, lowBits, false);

  const hash = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = hash;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    hash[0] = (hash[0] + a) >>> 0;
    hash[1] = (hash[1] + b) >>> 0;
    hash[2] = (hash[2] + c) >>> 0;
    hash[3] = (hash[3] + d) >>> 0;
    hash[4] = (hash[4] + e) >>> 0;
    hash[5] = (hash[5] + f) >>> 0;
    hash[6] = (hash[6] + g) >>> 0;
    hash[7] = (hash[7] + h) >>> 0;
  }

  return Array.from(hash, (v) => v.toString(16).padStart(8, "0")).join("");
}

/**
 * Generates a cryptographic hex salt (only called in client event handlers or static init).
 */
export function generateSaltHex(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
  if (typeof globalThis !== "undefined" && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < byteLength; i++) {
      bytes[i] = (i * 37 + 91) & 0xff;
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Computes an iterated salted SHA-256 hash synchronously so client state and
 * localStorage snapshots stay synchronous without exposing plaintext passwords.
 */
export function hashPasswordSync(password: string, salt: string): string {
  let digest = sha256Hex(`${salt}:${password}:serverarsiv-v1`);
  for (let i = 0; i < 64; i++) {
    digest = sha256Hex(`${digest}:${salt}:${i}`);
  }
  return digest;
}
