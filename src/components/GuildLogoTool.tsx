'use client';

import { ChangeEvent, PointerEvent as ReactPointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  Download,
  Eraser,
  FlipHorizontal2,
  Grid3x3,
  ImagePlus,
  Pencil,
  PaintBucket,
  Pipette,
  Trash2,
  Undo2,
} from 'lucide-react';

const W = 16;
const H = 12;
const CELL = 30;
const MAX_HISTORY = 60;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const KEY_COLOR = '#ff00ff';

type Tool = 'pen' | 'eraser' | 'fill' | 'picker';
type FitMode = 'contain' | 'cover' | 'stretch';
type ScaleMode = 'smooth' | 'pixel';

const PALETTE = [
  '#000000', '#ffffff', '#c0c0c0', '#6b6b6b', '#ff2d2d', '#ff7a1a', '#ffcc33', '#ffee00', '#8be000', '#1fa83a',
  '#00c6a2', '#19c2ff', '#2f6bff', '#1c2e9a', '#7a2fff', '#c13bff', '#ff4fb3', '#8a4b1f', '#d9a066', '#4a5a3a',
];

const TOOLS: { id: Tool; label: string; Icon: typeof Pencil }[] = [
  { id: 'pen', label: 'Kalem', Icon: Pencil },
  { id: 'eraser', label: 'Silgi', Icon: Eraser },
  { id: 'fill', label: 'Kova', Icon: PaintBucket },
  { id: 'picker', label: 'Damlalık', Icon: Pipette },
];

function emptyPixels(): string[] {
  return new Array<string>(W * H).fill('');
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function paintPixels(canvas: HTMLCanvasElement | null, pixels: string[], cell: number, grid: boolean) {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const half = cell / 2;
  if (cell >= 4) {
    for (let y = 0; y < H * 2; y++) {
      for (let x = 0; x < W * 2; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#d4d4d8' : '#f4f4f5';
        ctx.fillRect(x * half, y * half, half, half);
      }
    }
  }
  for (let i = 0; i < pixels.length; i++) {
    const c = pixels[i];
    if (!c) continue;
    ctx.fillStyle = c;
    ctx.fillRect((i % W) * cell, Math.floor(i / W) * cell, cell, cell);
  }
  if (grid) {
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= W; x++) {
      ctx.moveTo(x * cell + 0.5, 0);
      ctx.lineTo(x * cell + 0.5, H * cell);
    }
    for (let y = 0; y <= H; y++) {
      ctx.moveTo(0, y * cell + 0.5);
      ctx.lineTo(W * cell, y * cell + 0.5);
    }
    ctx.stroke();
  }
}

function buildBmp(pixels: string[]): Uint8Array {
  // 24-bit BMP; saydam pikseller oyunun anahtar rengi olan #FF00FF ile doldurulur.
  const rowSize = Math.ceil((W * 3) / 4) * 4;
  const size = 54 + rowSize * H;
  const buf = new ArrayBuffer(size);
  const v = new DataView(buf);
  v.setUint8(0, 0x42);
  v.setUint8(1, 0x4d);
  v.setUint32(2, size, true);
  v.setUint32(10, 54, true);
  v.setUint32(14, 40, true);
  v.setInt32(18, W, true);
  v.setInt32(22, H, true);
  v.setUint16(26, 1, true);
  v.setUint16(28, 24, true);
  v.setUint32(34, rowSize * H, true);
  v.setInt32(38, 2835, true);
  v.setInt32(42, 2835, true);
  for (let y = 0; y < H; y++) {
    const srcRow = H - 1 - y;
    for (let x = 0; x < W; x++) {
      const [r, g, b] = hexToRgb(pixels[srcRow * W + x] || KEY_COLOR);
      const o = 54 + y * rowSize + x * 3;
      v.setUint8(o, b);
      v.setUint8(o + 1, g);
      v.setUint8(o + 2, r);
    }
  }
  return new Uint8Array(buf);
}

function buildTga(pixels: string[]): Uint8Array {
  // 32-bit sıkıştırılmamış TGA (alfa kanallı), sol üst başlangıç.
  const out = new Uint8Array(18 + W * H * 4);
  out[2] = 2;
  out[12] = W & 255;
  out[13] = W >> 8;
  out[14] = H & 255;
  out[15] = H >> 8;
  out[16] = 32;
  out[17] = 0x28;
  for (let i = 0; i < W * H; i++) {
    const c = pixels[i];
    const o = 18 + i * 4;
    if (c) {
      const [r, g, b] = hexToRgb(c);
      out[o] = b;
      out[o + 1] = g;
      out[o + 2] = r;
      out[o + 3] = 255;
    }
  }
  return out;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function GuildLogoTool() {
  const [pixels, setPixels] = useState<string[]>(emptyPixels);
  const [history, setHistory] = useState<string[][]>([]);
  const [tool, setTool] = useState<Tool>('pen');
  const [color, setColor] = useState('#ffcc33');
  const [showGrid, setShowGrid] = useState(true);
  const [fitMode, setFitMode] = useState<FitMode>('contain');
  const [scaleMode, setScaleMode] = useState<ScaleMode>('smooth');
  const [keyTransparent, setKeyTransparent] = useState(true);
  const [source, setSource] = useState<HTMLImageElement | null>(null);
  const [message, setMessage] = useState('');

  const pixelsRef = useRef<string[]>(pixels);
  const drawingRef = useRef(false);
  const mainRef = useRef<HTMLCanvasElement>(null);
  const smallRef = useRef<HTMLCanvasElement>(null);
  const bigRef = useRef<HTMLCanvasElement>(null);
  const plateRef = useRef<HTMLCanvasElement>(null);

  const commit = useCallback((next: string[]) => {
    pixelsRef.current = next;
    setPixels(next);
  }, []);

  const pushHistory = useCallback(() => {
    setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), pixelsRef.current]);
  }, []);

  useEffect(() => {
    paintPixels(mainRef.current, pixels, CELL, showGrid);
    paintPixels(smallRef.current, pixels, 1, false);
    paintPixels(bigRef.current, pixels, 4, false);
    paintPixels(plateRef.current, pixels, 1, false);
  }, [pixels, showGrid]);

  const cellFromEvent = (e: ReactPointerEvent<HTMLCanvasElement>): number | null => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * W);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * H);
    if (x < 0 || y < 0 || x >= W || y >= H) return null;
    return y * W + x;
  };

  const floodFill = (start: number, replacement: string) => {
    const cur = pixelsRef.current;
    const target = cur[start];
    if (target === replacement) return cur;
    const next = cur.slice();
    const stack = [start];
    while (stack.length) {
      const i = stack.pop() as number;
      if (next[i] !== target) continue;
      next[i] = replacement;
      const x = i % W;
      if (x > 0) stack.push(i - 1);
      if (x < W - 1) stack.push(i + 1);
      if (i >= W) stack.push(i - W);
      if (i < W * (H - 1)) stack.push(i + W);
    }
    return next;
  };

  const applyAt = (idx: number) => {
    if (tool === 'picker') {
      const picked = pixelsRef.current[idx];
      if (picked) {
        setColor(picked);
        setTool('pen');
      }
      return;
    }
    if (tool === 'fill') {
      commit(floodFill(idx, color));
      return;
    }
    const value = tool === 'eraser' ? '' : color;
    if (pixelsRef.current[idx] === value) return;
    const next = pixelsRef.current.slice();
    next[idx] = value;
    commit(next);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const idx = cellFromEvent(e);
    if (idx === null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    if (tool !== 'picker') pushHistory();
    applyAt(idx);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || (tool !== 'pen' && tool !== 'eraser')) return;
    const idx = cellFromEvent(e);
    if (idx !== null) applyAt(idx);
  };

  const stopDrawing = () => {
    drawingRef.current = false;
  };

  const undo = () => {
    if (history.length === 0) return;
    commit(history[history.length - 1]);
    setHistory(history.slice(0, -1));
  };

  const clearAll = () => {
    pushHistory();
    commit(emptyPixels());
  };

  const flip = () => {
    pushHistory();
    const next = emptyPixels();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) next[y * W + x] = pixelsRef.current[y * W + (W - 1 - x)];
    commit(next);
  };

  const importImage = useCallback(
    (img: HTMLImageElement, fit: FitMode, scale: ScaleMode, keyAsAlpha: boolean, record: boolean) => {
      const sw = img.naturalWidth;
      const sh = img.naturalHeight;
      if (!sw || !sh) return;
      let dw = W;
      let dh = H;
      if (fit !== 'stretch') {
        const ratio = fit === 'contain' ? Math.min(W / sw, H / sh) : Math.max(W / sw, H / sh);
        dw = Math.max(1, Math.round(sw * ratio));
        dh = Math.max(1, Math.round(sh * ratio));
      }
      // Büyük görselleri yarıya bölerek küçült (daha temiz sonuç).
      let cur: CanvasImageSource = img;
      let cw = sw;
      let ch = sh;
      if (scale === 'smooth') {
        while (cw / 2 >= dw * 2 && ch / 2 >= dh * 2) {
          const step = document.createElement('canvas');
          step.width = Math.floor(cw / 2);
          step.height = Math.floor(ch / 2);
          const sctx = step.getContext('2d');
          if (!sctx) break;
          sctx.imageSmoothingQuality = 'high';
          sctx.drawImage(cur, 0, 0, step.width, step.height);
          cur = step;
          cw = step.width;
          ch = step.height;
        }
      }
      const out = document.createElement('canvas');
      out.width = W;
      out.height = H;
      const ctx = out.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.imageSmoothingEnabled = scale === 'smooth';
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(cur, 0, 0, cw, ch, Math.floor((W - dw) / 2), Math.floor((H - dh) / 2), dw, dh);
      const data = ctx.getImageData(0, 0, W, H).data;
      const next = emptyPixels();
      for (let i = 0; i < W * H; i++) {
        const r = data[i * 4];
        const g = data[i * 4 + 1];
        const b = data[i * 4 + 2];
        const a = data[i * 4 + 3];
        if (a < 128) continue;
        const hex = rgbToHex(r, g, b);
        if (keyAsAlpha && hex === KEY_COLOR) continue;
        next[i] = hex;
      }
      if (record) pushHistory();
      commit(next);
    },
    [commit, pushHistory]
  );

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
      setMessage('Lütfen PNG, JPG, GIF, WEBP veya BMP biçiminde bir görsel seçin.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setMessage('Dosya 5 MB sınırını aşıyor.');
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      setSource(img);
      importImage(img, fitMode, scaleMode, keyTransparent, true);
      setMessage('Görsel 16×12 piksele küçültüldü. Dilerseniz pikselleri elle düzeltin.');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setMessage('Görsel okunamadı. Farklı bir dosya deneyin.');
    };
    img.src = url;
  };

  const exportPng = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    pixelsRef.current.forEach((col, i) => {
      if (!col) return;
      ctx.fillStyle = col;
      ctx.fillRect(i % W, Math.floor(i / W), 1, 1);
    });
    c.toBlob((blob) => blob && downloadBlob(blob, 'lonca-logo.png'), 'image/png');
  };

  const isEmpty = pixels.every((p) => !p);
  const fitOptions: { id: FitMode; label: string }[] = [
    { id: 'contain', label: 'Sığdır (oranı koru)' },
    { id: 'cover', label: 'Doldur (kırp)' },
    { id: 'stretch', label: 'Esnet' },
  ];

  const btn =
    'inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors';
  const btnIdle =
    'border-[#d8d1c2] bg-[#f6f4ef] text-[#23252b] hover:border-[#d4a13a] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200';
  const btnOn =
    'border-[#d4a13a] bg-[#d4a13a]/20 text-[#9a6712] dark:border-[#f4c861]/60 dark:text-[#f4c861]';

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#dfd9cc] bg-white p-3 dark:border-[#2f323b] dark:bg-[#1f2127]">
          {TOOLS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={tool === id}
              onClick={() => setTool(id)}
              className={`${btn} ${tool === id ? btnOn : btnIdle}`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
          <span className="mx-1 h-6 w-px bg-[#dfd9cc] dark:bg-[#2f323b]" aria-hidden="true" />
          <button type="button" onClick={undo} disabled={history.length === 0} className={`${btn} ${btnIdle} disabled:cursor-not-allowed disabled:opacity-45`}>
            <Undo2 className="h-3.5 w-3.5" />
            <span>Geri al</span>
          </button>
          <button type="button" onClick={flip} className={`${btn} ${btnIdle}`}>
            <FlipHorizontal2 className="h-3.5 w-3.5" />
            <span>Çevir</span>
          </button>
          <button type="button" onClick={clearAll} className={`${btn} ${btnIdle}`}>
            <Trash2 className="h-3.5 w-3.5" />
            <span>Temizle</span>
          </button>
          <button type="button" aria-pressed={showGrid} onClick={() => setShowGrid((g) => !g)} className={`${btn} ${showGrid ? btnOn : btnIdle}`}>
            <Grid3x3 className="h-3.5 w-3.5" />
            <span>Izgara</span>
          </button>
        </div>

        <div className="rounded-2xl border border-[#dfd9cc] bg-white p-4 dark:border-[#2f323b] dark:bg-[#1f2127]">
          <canvas
            ref={mainRef}
            width={W * CELL}
            height={H * CELL}
            role="img"
            aria-label="16x12 piksel lonca logosu çizim alanı"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={stopDrawing}
            onPointerCancel={stopDrawing}
            className="mx-auto block aspect-[4/3] w-full max-w-[480px] cursor-crosshair touch-none rounded-lg border border-[#d8d1c2] bg-white [image-rendering:pixelated] dark:border-[#343742]"
          />
          <div className="mx-auto mt-3 flex max-w-[480px] flex-wrap items-center gap-1.5">
            {PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Renk ${c}`}
                onClick={() => {
                  setColor(c);
                  if (tool === 'eraser' || tool === 'picker') setTool('pen');
                }}
                style={{ backgroundColor: c }}
                className={`h-6 w-6 cursor-pointer rounded-md border-2 ${color === c ? 'border-[#d4a13a] ring-2 ring-[#d4a13a]/40' : 'border-[#d8d1c2] dark:border-[#343742]'}`}
              />
            ))}
            <label className="ml-1 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#5c5e68] dark:text-zinc-400">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                aria-label="Özel renk seç"
                className="h-7 w-9 cursor-pointer rounded border border-[#d8d1c2] bg-transparent p-0 dark:border-[#343742]"
              />
              <span className="font-mono">{color}</span>
            </label>
          </div>
        </div>

        <div className="rounded-2xl border border-[#dfd9cc] bg-white p-4 dark:border-[#2f323b] dark:bg-[#1f2127]">
          <h2 className="font-[family-name:var(--font-display)] text-base font-extrabold text-[#16181d] dark:text-white">
            Görselden Oluştur
          </h2>
          <p className="mt-0.5 text-xs text-[#5c5e68] dark:text-[#9c9ea8]">
            Kendi logonuzu yükleyin; 16×12 piksele otomatik küçültülür. Görsel tarayıcınızda işlenir, sunucuya gönderilmez.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1 text-[11px] font-bold text-[#23252b] dark:text-zinc-200">Yerleşim</div>
              <div className="flex flex-wrap gap-1.5">
                {fitOptions.map((o) => (
                  <button key={o.id} type="button" aria-pressed={fitMode === o.id} onClick={() => setFitMode(o.id)} className={`${btn} ${fitMode === o.id ? btnOn : btnIdle}`}>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-1 text-[11px] font-bold text-[#23252b] dark:text-zinc-200">Küçültme</div>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" aria-pressed={scaleMode === 'smooth'} onClick={() => setScaleMode('smooth')} className={`${btn} ${scaleMode === 'smooth' ? btnOn : btnIdle}`}>
                  Yumuşak
                </button>
                <button type="button" aria-pressed={scaleMode === 'pixel'} onClick={() => setScaleMode('pixel')} className={`${btn} ${scaleMode === 'pixel' ? btnOn : btnIdle}`}>
                  Piksel (keskin)
                </button>
              </div>
            </div>
          </div>
          <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#3a3c44] dark:text-zinc-300">
            <input type="checkbox" checked={keyTransparent} onChange={(e) => setKeyTransparent(e.target.checked)} className="h-3.5 w-3.5 accent-[#d4a13a]" />
            <span>Macenta (#FF00FF) pikselleri saydam say</span>
          </label>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <label className={`${btn} border-[#d4a13a]/60 bg-[#d4a13a]/15 text-[#9a6712] hover:bg-[#d4a13a]/25 dark:text-[#f4c861]`}>
              <ImagePlus className="h-3.5 w-3.5" />
              <span>Görsel Yükle</span>
              <input type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/bmp" onChange={onFile} className="sr-only" />
            </label>
            <button
              type="button"
              disabled={!source}
              onClick={() => source && importImage(source, fitMode, scaleMode, keyTransparent, true)}
              className={`${btn} ${btnIdle} disabled:cursor-not-allowed disabled:opacity-45`}
            >
              Resmi yeniden uygula
            </button>
          </div>
          {message && (
            <p role="status" className="mt-2.5 text-xs font-semibold text-[#9a6712] dark:text-[#f4c861]">
              {message}
            </p>
          )}
        </div>
      </div>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-[#dfd9cc] bg-white p-4 dark:border-[#2f323b] dark:bg-[#1f2127]">
          <h2 className="font-[family-name:var(--font-display)] text-base font-extrabold text-[#16181d] dark:text-white">
            Önizleme
          </h2>
          <div className="mt-3 flex items-end gap-4">
            <div>
              <canvas ref={smallRef} width={W} height={H} className="h-[12px] w-[16px] [image-rendering:pixelated]" aria-label="Gerçek boyut önizleme" />
              <div className="mt-1 text-[10px] font-semibold text-[#5c5e68] dark:text-zinc-400">Gerçek boyut</div>
            </div>
            <div>
              <canvas ref={bigRef} width={W * 4} height={H * 4} className="h-[48px] w-[64px] [image-rendering:pixelated]" aria-label="4 kat büyütülmüş önizleme" />
              <div className="mt-1 text-[10px] font-semibold text-[#5c5e68] dark:text-zinc-400">4×</div>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 rounded-lg bg-[#16181d] px-3 py-2 text-xs font-bold text-white">
            <canvas ref={plateRef} width={W} height={H} className="h-[12px] w-[16px] shrink-0 [image-rendering:pixelated]" aria-hidden="true" />
            <span className="text-[#ffcc33]">LoncaAdı</span>
            <span>Oyuncu</span>
          </div>
          <p className="mt-1 text-[10px] text-[#5c5e68] dark:text-zinc-400">Oyun içi isim levhası simülasyonu</p>
        </div>

        <div className="rounded-2xl border border-[#dfd9cc] bg-white p-4 dark:border-[#2f323b] dark:bg-[#1f2127]">
          <h2 className="font-[family-name:var(--font-display)] text-base font-extrabold text-[#16181d] dark:text-white">
            Dışa Aktar
          </h2>
          <div className="mt-3 grid gap-2">
            <button
              type="button"
              disabled={isEmpty}
              onClick={() => downloadBlob(new Blob([buildBmp(pixelsRef.current) as BlobPart], { type: 'image/bmp' }), 'lonca-logo.bmp')}
              className={`${btn} justify-between ${btnIdle} disabled:cursor-not-allowed disabled:opacity-45`}
            >
              <span className="inline-flex items-center gap-1.5"><Download className="h-3.5 w-3.5" />BMP indir</span>
              <span className="font-mono text-[10px] text-[#787a84]">#FF00FF anahtar</span>
            </button>
            <button
              type="button"
              disabled={isEmpty}
              onClick={() => downloadBlob(new Blob([buildTga(pixelsRef.current) as BlobPart], { type: 'image/x-tga' }), 'lonca-logo.tga')}
              className={`${btn} justify-between ${btnIdle} disabled:cursor-not-allowed disabled:opacity-45`}
            >
              <span className="inline-flex items-center gap-1.5"><Download className="h-3.5 w-3.5" />TGA indir</span>
              <span className="font-mono text-[10px] text-[#787a84]">saydam</span>
            </button>
            <button type="button" disabled={isEmpty} onClick={exportPng} className={`${btn} justify-between ${btnIdle} disabled:cursor-not-allowed disabled:opacity-45`}>
              <span className="inline-flex items-center gap-1.5"><Download className="h-3.5 w-3.5" />PNG indir</span>
              <span className="font-mono text-[10px] text-[#787a84]">16×12</span>
            </button>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-[#5c5e68] dark:text-[#9c9ea8]">
            Gerekli biçim ve yükleme klasörü sunucudan sunucuya değişebilir; BMP genellikle saydamlık için macenta (#FF00FF) anahtar rengini kullanır. Sunucunuzun yönergesini kontrol edin.
          </p>
        </div>
      </aside>
    </div>
  );
}
