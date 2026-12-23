import { zipSync } from 'fflate';

export const STORE_TARGETS = [
  { id: 'iphone', store: 'appstore', label: 'App Store iPhone 6.9″', folder: 'app-store-iphone-6.9', w: 1320, h: 2868, maxShots: 10 },
  { id: 'ipad', store: 'appstore', label: 'App Store iPad 13″', folder: 'app-store-ipad-13', w: 2064, h: 2752, maxShots: 10 },
  { id: 'play', store: 'play', label: 'Google Play phone', folder: 'google-play-phone', w: 1080, h: 1920, maxShots: 8 },
];

export const MAX_FRAMES = 10;
const DOWNLOAD_LINK_LIFETIME_MS = 60000;

export const pad2 = (n) => String(n).padStart(2, '0');

export function canvasToBytes(canvas) {
  return new Promise((resolve) => canvas.toBlob(async (blob) => resolve(new Uint8Array(await blob.arrayBuffer())), 'image/png'));
}

export function downloadBlob(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), DOWNLOAD_LINK_LIFETIME_MS);
}

export function downloadCanvas(canvas, name) {
  canvas.toBlob((blob) => downloadBlob(blob, name), 'image/png');
}

export function downloadZip(files, name) {
  const zipped = zipSync(files, { level: 0 });
  downloadBlob(new Blob([zipped], { type: 'application/zip' }), name);
}

export const mediaSize = (m) => ({
  mw: m.naturalWidth || m.videoWidth || m.width,
  mh: m.naturalHeight || m.videoHeight || m.height,
});

export function sliceImage(img, n, w, h) {
  const total = n * w;
  const { mw, mh } = mediaSize(img);
  const k = Math.max(total / mw, h / mh);
  const dw = mw * k, dh = mh * k;
  const ox = (total - dw) / 2, oy = (h - dh) / 2;
  return Array.from({ length: n }, (_, i) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, ox - i * w, oy, dw, dh);
    return c;
  });
}

export function suggestedFrames(img, target) {
  const { mw, mh } = mediaSize(img);
  const n = Math.round((mw / mh) / (target.w / target.h));
  return Math.min(MAX_FRAMES, Math.max(1, n));
}
