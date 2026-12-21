// The cleared-fog mask, built so every point keeps the strongest clearing any stamp gave it, never the sum.
// Summed soft stamps go hard along a walk (dozens overlap) and stay hazy at its ends and corners (few overlap);
// taking the maximum makes the edge depend only on the distance to the walked path, so it is the same everywhere.
// Stamps go onto an opaque grey canvas with "lighten" (a per-pixel max); sync() turns the changed area into the
// white-with-alpha mask the fog drawing already uses.

const SOFT_FROM = 0.45;

export function createFogMask(mask, res) {
  const grey = document.createElement('canvas');
  grey.width = mask.width;
  grey.height = mask.height;
  const gctx = grey.getContext('2d', { willReadFrequently: true });
  const mctx = mask.getContext('2d');
  let dirty = null;

  function reset() {
    gctx.globalCompositeOperation = 'source-over';
    gctx.fillStyle = '#000';
    gctx.fillRect(0, 0, grey.width, grey.height);
    mctx.clearRect(0, 0, mask.width, mask.height);
    dirty = null;
  }

  function stamp(x, y, r) {
    gctx.save();
    gctx.scale(res, res);
    gctx.globalCompositeOperation = 'lighten';
    const g = gctx.createRadialGradient(x, y, r * SOFT_FROM, x, y, r);
    g.addColorStop(0, '#fff');
    g.addColorStop(1, '#000');
    gctx.fillStyle = g;
    gctx.beginPath();
    gctx.arc(x, y, r, 0, Math.PI * 2);
    gctx.fill();
    gctx.restore();
    const x0 = Math.max(0, Math.floor((x - r) * res) - 1);
    const y0 = Math.max(0, Math.floor((y - r) * res) - 1);
    const x1 = Math.min(grey.width, Math.ceil((x + r) * res) + 1);
    const y1 = Math.min(grey.height, Math.ceil((y + r) * res) + 1);
    dirty = dirty ? [Math.min(dirty[0], x0), Math.min(dirty[1], y0), Math.max(dirty[2], x1), Math.max(dirty[3], y1)] : [x0, y0, x1, y1];
  }

  function sync() {
    if (!dirty) return;
    const [x0, y0, x1, y1] = dirty;
    dirty = null;
    const w = x1 - x0;
    const h = y1 - y0;
    if (w <= 0 || h <= 0) return;
    const src = gctx.getImageData(x0, y0, w, h).data;
    const out = mctx.createImageData(w, h);
    const d = out.data;
    for (let i = 0; i < d.length; i += 4) {
      d[i] = 255;
      d[i + 1] = 255;
      d[i + 2] = 255;
      d[i + 3] = src[i];
    }
    mctx.putImageData(out, x0, y0);
  }

  reset();
  return { stamp, sync, reset };
}
