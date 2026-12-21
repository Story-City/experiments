// The cleared-fog mask, built so every point keeps the strongest clearing any stamp gave it, never the sum.
// Summed soft stamps go hard along a walk (dozens overlap) and stay hazy at its ends and corners (few overlap);
// taking the maximum makes the edge depend only on the distance to the walked path, so it is the same everywhere.
// Stamps go onto an opaque grey canvas with "lighten" (a per-pixel max); sync() turns the changed area into the
// white-with-alpha mask the fog drawing already uses.
//
// Edge: where the fade starts, as a share of the stamp's reach (0 = fades from the centre line, near 1 = a hard
// line). The reach is stretched or shrunk so the fade's midpoint stays put: the band looks the same width at
// every edge setting and only the edge itself changes.

export const EDGES = { soft: 0.45, clean: 0.72, crisp: 0.9, sharp: 0.985 };
const MID = (1 + EDGES.soft) / 2;

export function createFogMask(mask, res) {
  const grey = document.createElement('canvas');
  grey.width = mask.width;
  grey.height = mask.height;
  const gctx = grey.getContext('2d', { willReadFrequently: true });
  const mctx = mask.getContext('2d');
  let edge = EDGES.soft;
  let stamps = [];
  let dirty = null;

  function clearGrey() {
    gctx.globalCompositeOperation = 'source-over';
    gctx.fillStyle = '#000';
    gctx.fillRect(0, 0, grey.width, grey.height);
  }

  function reset() {
    clearGrey();
    mctx.clearRect(0, 0, mask.width, mask.height);
    stamps = [];
    dirty = null;
  }

  function draw(x, y, r) {
    const reach = (r * MID * 2) / (1 + edge);
    gctx.save();
    gctx.scale(res, res);
    gctx.globalCompositeOperation = 'lighten';
    const g = gctx.createRadialGradient(x, y, reach * edge, x, y, reach);
    g.addColorStop(0, '#fff');
    g.addColorStop(1, '#000');
    gctx.fillStyle = g;
    gctx.beginPath();
    gctx.arc(x, y, reach, 0, Math.PI * 2);
    gctx.fill();
    gctx.restore();
    const x0 = Math.max(0, Math.floor((x - reach) * res) - 1);
    const y0 = Math.max(0, Math.floor((y - reach) * res) - 1);
    const x1 = Math.min(grey.width, Math.ceil((x + reach) * res) + 1);
    const y1 = Math.min(grey.height, Math.ceil((y + reach) * res) + 1);
    dirty = dirty ? [Math.min(dirty[0], x0), Math.min(dirty[1], y0), Math.max(dirty[2], x1), Math.max(dirty[3], y1)] : [x0, y0, x1, y1];
  }

  function stamp(x, y, r) {
    stamps.push([x, y, r]);
    draw(x, y, r);
  }

  function setEdge(v) {
    if (v === edge) return;
    edge = v;
    clearGrey();
    stamps.forEach(([x, y, r]) => draw(x, y, r));
    dirty = [0, 0, grey.width, grey.height];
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
  return { stamp, sync, reset, setEdge };
}
