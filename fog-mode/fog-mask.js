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
// Cell shapes clear whole tiles instead of a band: a cell clears once its centre is inside the band's midpoint.
export const SHAPES = ['path', 'squares', 'hex', 'diamonds', 'circles'];
// Diamonds are squares turned 45 degrees, the same size as the squares. Circles sit on the hexagon grid and overlap
// their neighbours so they merge into blobs.
const DIA = 24;
const DOT = 0.62;
// City blocks: the streets both maps draw. A street segment counts as walked once most of it is inside your path;
// a block clears when walked streets close it off from the edge of the map. Every shape does this, filling the block
// with its own tiles.
export const STREET_XS = [0, 40, 120, 195, 280, 360, 390];
export const STREET_YS = [0, 90, 160, 230, 300, 380, 470, 560, 640];
const STREET_SAMPLE = 6;
const STREET_DONE = 0.8;
// The most blocks one loop can clear, so a long walk doesn't clear blocks you never went near.
const LOOP_MAX = 4;
// Hexagons are 26 across their flat sides, so each covers at least as much map as a 24 px square.
const CELL = 26;
// Tiles overlap by a hair so no seam of fog shows between neighbours.
const SEAM = 0.4;
const SQ = 24;
const ROUND = 8;
const HEX = CELL / Math.sqrt(3);
// Tile corners (all but squares) are rounded by blurring the crisp tiles and cutting it back at half strength: straight edges
// stay put, outside corners shave off and inside corners fill in. BLUR is in mask pixels; SHARP sets how soft the
// cut edge is.
const BLUR = 6;
const NO_OP = () => {};
const SHARP = 4;

// ox, oy: the map position of the mask's top left corner. xs, ys: the streets. onBlock: told about each cleared block.
export function createFogMask(mask, res, { ox = 0, oy = 0, xs = STREET_XS, ys = STREET_YS, onBlock = NO_OP } = {}) {
  const grey = document.createElement('canvas');
  grey.width = mask.width;
  grey.height = mask.height;
  const gctx = grey.getContext('2d', { willReadFrequently: true });
  const mctx = mask.getContext('2d');
  let edge = EDGES.soft;
  let shape = 'path';
  let cells = new Set();
  let stamps = [];
  let dirty = null;
  const hexc = document.createElement('canvas');
  hexc.width = mask.width;
  hexc.height = mask.height;
  const hctx = hexc.getContext('2d', { willReadFrequently: true });
  let hexBox = null;
  let replaying = false;

  function clearGrey() {
    gctx.globalCompositeOperation = 'source-over';
    gctx.fillStyle = '#000';
    gctx.fillRect(0, 0, grey.width, grey.height);
  }

  function reset() {
    clearGrey();
    mctx.clearRect(0, 0, mask.width, mask.height);
    stamps = [];
    cells = new Set();
    resetBlocks();
    hctx.clearRect(0, 0, hexc.width, hexc.height);
    hexBox = null;
    dirty = null;
  }

  function grow(ax0, ay0, ax1, ay1) {
    const [x0, y0, x1, y1] = [ax0 - ox, ay0 - oy, ax1 - ox, ay1 - oy];
    const b = [Math.max(0, Math.floor(x0 * res) - 1), Math.max(0, Math.floor(y0 * res) - 1), Math.min(grey.width, Math.ceil(x1 * res) + 1), Math.min(grey.height, Math.ceil(y1 * res) + 1)];
    dirty = dirty ? [Math.min(dirty[0], b[0]), Math.min(dirty[1], b[1]), Math.max(dirty[2], b[2]), Math.max(dirty[3], b[3])] : b;
  }

  function draw(x, y, r) {
    const reach = (r * MID * 2) / (1 + edge);
    gctx.save();
    gctx.scale(res, res);
    gctx.translate(-ox, -oy);
    gctx.globalCompositeOperation = 'lighten';
    const g = gctx.createRadialGradient(x, y, reach * edge, x, y, reach);
    g.addColorStop(0, '#fff');
    g.addColorStop(1, '#000');
    gctx.fillStyle = g;
    gctx.beginPath();
    gctx.arc(x, y, reach, 0, Math.PI * 2);
    gctx.fill();
    gctx.restore();
    grow(x - reach, y - reach, x + reach, y + reach);
  }

  function fillTile(pts, cx, cy, span) {
    hctx.save();
    hctx.scale(res, res);
    hctx.translate(-ox, -oy);
    hctx.fillStyle = '#fff';
    hctx.beginPath();
    if (pts) pts.forEach(([px, py], k) => hctx[k ? 'lineTo' : 'moveTo'](px, py));
    else hctx.arc(cx, cy, span, 0, Math.PI * 2);
    hctx.closePath();
    hctx.fill();
    hctx.restore();
    const b = [cx - span * 2, cy - span * 2, cx + span * 2, cy + span * 2];
    hexBox = hexBox ? [Math.min(hexBox[0], b[0]), Math.min(hexBox[1], b[1]), Math.max(hexBox[2], b[2]), Math.max(hexBox[3], b[3])] : b;
  }
  const hexPts = (cx, cy) => Array.from({ length: 6 }, (_, k) => {
    const a = Math.PI / 6 + (k * Math.PI) / 3;
    return [cx + (HEX + SEAM) * Math.cos(a), cy + (HEX + SEAM) * Math.sin(a)];
  });
  const fromUV = (u, v) => [(u - v) / Math.SQRT2, (u + v) / Math.SQRT2];
  // City blocks
  const segs = [];
  xs.slice(1, -1).forEach((x) => ys.slice(0, -1).forEach((y, j) => segs.push({ v: true, x, y0: y, y1: ys[j + 1] })));
  ys.slice(1, -1).forEach((y) => xs.slice(0, -1).forEach((x, i) => segs.push({ v: false, y, x0: x, x1: xs[i + 1] })));
  segs.forEach((g) => {
    const len = g.v ? g.y1 - g.y0 : g.x1 - g.x0;
    g.n = Math.max(2, Math.round(len / STREET_SAMPLE));
    g.hit = new Uint8Array(g.n + 1);
  });
  const segMap = new Map(segs.map((g) => [g.v ? `v${g.x},${g.y0}` : `h${g.y},${g.x0}`, g]));
  const segAt = (v, a, b) => segMap.get(`${v ? 'v' : 'h'}${a},${b}`);
  let openBlocks = new Set();
  function resetBlocks() {
    segs.forEach((g) => { g.hit.fill(0); g.done = false; });
    openBlocks = new Set();
  }
  function walkBlocks(x, y, reach) {
    let changed = false;
    segs.forEach((g) => {
      if (g.done) return;
      const near = g.v ? Math.abs(g.x - x) <= reach && y >= g.y0 - reach && y <= g.y1 + reach : Math.abs(g.y - y) <= reach && x >= g.x0 - reach && x <= g.x1 + reach;
      if (!near) return;
      for (let k = 0; k <= g.n; k++) {
        const px = g.v ? g.x : g.x0 + ((g.x1 - g.x0) * k) / g.n;
        const py = g.v ? g.y0 + ((g.y1 - g.y0) * k) / g.n : g.y;
        if (Math.hypot(px - x, py - y) <= reach) g.hit[k] = 1;
      }
      if (g.hit.reduce((a, v) => a + v, 0) / g.hit.length >= STREET_DONE) { g.done = true; changed = true; }
    });
    if (changed) closeBlocks();
  }
  function closeBlocks() {
    const nx = xs.length - 1;
    const ny = ys.length - 1;
    const seen = new Uint8Array(nx * ny);
    for (let start = 0; start < nx * ny; start++) {
      if (seen[start]) continue;
      seen[start] = 1;
      const area = [[start % nx, Math.floor(start / nx)]];
      let edgeOfMap = false;
      for (let k = 0; k < area.length; k++) {
        const [i, j] = area[k];
        if (i === 0 || j === 0 || i === nx - 1 || j === ny - 1) edgeOfMap = true;
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const a = i + di;
          const b = j + dj;
          if (a < 0 || b < 0 || a >= nx || b >= ny || seen[b * nx + a]) continue;
          const wall = di ? segAt(true, xs[Math.max(i, a)], ys[j]) : segAt(false, ys[Math.max(j, b)], xs[i]);
          if (wall && wall.done) continue;
          seen[b * nx + a] = 1;
          area.push([a, b]);
        }
      }
      if (edgeOfMap || area.length > LOOP_MAX) continue;
      for (const [i, j] of area) {
        if (openBlocks.has(i + ',' + j)) continue;
        openBlocks.add(i + ',' + j);
        fillBlock(xs[i], ys[j], xs[i + 1], ys[j + 1]);
        onBlock(xs[i], ys[j], xs[i + 1], ys[j + 1]);
      }
    }
  }

  function boxBlur(a, w, h, r) {
    const t = new Float32Array(a.length);
    for (let y = 0; y < h; y++) {
      let sum = 0;
      const row = y * w;
      for (let x = -r; x <= r; x++) sum += a[row + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) {
        t[row + x] = sum / (2 * r + 1);
        sum += a[row + Math.min(w - 1, x + r + 1)] - a[row + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let y = -r; y <= r; y++) sum += t[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) {
        a[y * w + x] = sum / (2 * r + 1);
        sum += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x];
      }
    }
  }

  function smoothHex(box) {
    const pad = BLUR * 3;
    const ix0 = Math.max(0, Math.floor((box[0] - ox) * res) - pad);
    const iy0 = Math.max(0, Math.floor((box[1] - oy) * res) - pad);
    const ix1 = Math.min(hexc.width, Math.ceil((box[2] - ox) * res) + pad);
    const iy1 = Math.min(hexc.height, Math.ceil((box[3] - oy) * res) + pad);
    const sx0 = Math.max(0, ix0 - pad);
    const sy0 = Math.max(0, iy0 - pad);
    const sw = Math.min(hexc.width, ix1 + pad) - sx0;
    const sh = Math.min(hexc.height, iy1 + pad) - sy0;
    if (sw <= 0 || sh <= 0 || ix1 <= ix0 || iy1 <= iy0) return;
    const src = hctx.getImageData(sx0, sy0, sw, sh).data;
    const a = new Float32Array(sw * sh);
    for (let i = 0; i < a.length; i++) a[i] = src[i * 4 + 3] / 255;
    boxBlur(a, sw, sh, BLUR);
    boxBlur(a, sw, sh, BLUR);
    const w = ix1 - ix0;
    const h = iy1 - iy0;
    const out = gctx.createImageData(w, h);
    const d = out.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const v = Math.min(1, Math.max(0, (a[(y + iy0 - sy0) * sw + (x + ix0 - sx0)] - 0.5) * SHARP + 0.5)) * 255;
        const o = (y * w + x) * 4;
        d[o] = d[o + 1] = d[o + 2] = v;
        d[o + 3] = 255;
      }
    }
    gctx.putImageData(out, ix0, iy0);
    dirty = dirty ? [Math.min(dirty[0], ix0), Math.min(dirty[1], iy0), Math.max(dirty[2], ix1), Math.max(dirty[3], iy1)] : [ix0, iy0, ix1, iy1];
  }

  // Squares merge into blocks with rounded outside and inside corners. Each cell is drawn as four quarters:
  // a filled cell's quarter is rounded where both side neighbours toward that corner are empty; an empty cell's
  // quarter gets a small inside-corner fillet where both side neighbours are filled. Adding a cell only ever adds
  // white, so the cell and its eight neighbours are redrawn and nothing needs erasing.
  const has = (i, j) => cells.has(i + ',' + j);
  function paintSquare(i, j) {
    const cx = (i + 0.5) * SQ;
    const cy = (j + 0.5) * SQ;
    const h = SQ / 2;
    const on = has(i, j);
    gctx.save();
    gctx.scale(res, res);
    gctx.translate(-ox, -oy);
    gctx.fillStyle = '#fff';
    gctx.beginPath();
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const side = has(i + sx, j);
        const vert = has(i, j + sy);
        const px = cx + sx * h;
        const py = cy + sy * h;
        if (on && (side || vert)) {
          const xa = cx - sx * SEAM;
          const xb = px + (side ? sx * SEAM : 0);
          const ya = cy - sy * SEAM;
          const yb = py + (vert ? sy * SEAM : 0);
          gctx.rect(Math.min(xa, xb), Math.min(ya, yb), Math.abs(xb - xa), Math.abs(yb - ya));
        } else if (on) {
          gctx.moveTo(cx - sx * SEAM, cy - sy * SEAM);
          gctx.lineTo(px, cy - sy * SEAM);
          gctx.arcTo(px, py, cx - sx * SEAM, py, ROUND);
          gctx.lineTo(cx - sx * SEAM, py);
          gctx.closePath();
        } else if (side && vert) {
          gctx.moveTo(px + sx * SEAM, py + sy * SEAM);
          gctx.lineTo(px - sx * ROUND, py + sy * SEAM);
          gctx.lineTo(px - sx * ROUND, py);
          gctx.arcTo(px, py, px, py - sy * ROUND, ROUND);
          gctx.lineTo(px + sx * SEAM, py - sy * ROUND);
          gctx.closePath();
        }
      }
    }
    gctx.fill();
    gctx.restore();
    grow(cx - SQ, cy - SQ, cx + SQ, cy + SQ);
  }

  function fillBlock(x0, y0, x1, y1) {
    if (shape === 'path') {
      gctx.save();
      gctx.scale(res, res);
      gctx.translate(-ox, -oy);
      gctx.globalCompositeOperation = 'lighten';
      gctx.fillStyle = '#fff';
      gctx.beginPath();
      gctx.rect(x0, y0, x1 - x0, y1 - y0);
      gctx.fill();
      gctx.restore();
      grow(x0, y0, x1, y1);
      return;
    }
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    const hw = (x1 - x0) / 2;
    const hh = (y1 - y0) / 2;
    cellsIn(cx, cy, Math.hypot(hw, hh), (px, py) => Math.abs(px - cx) <= hw && Math.abs(py - cy) <= hh);
  }

  function drawCells(x, y, r) {
    const reach = r * MID;
    cellsIn(x, y, reach, (px, py) => Math.hypot(px - x, py - y) <= reach);
  }

  function cellsIn(x, y, reach, inside) {
    if (shape === 'squares') {
      for (let j = Math.floor((y - reach) / SQ); j <= Math.floor((y + reach) / SQ); j++) {
        for (let i = Math.floor((x - reach) / SQ); i <= Math.floor((x + reach) / SQ); i++) {
          const key = i + ',' + j;
          if (cells.has(key) || !inside((i + 0.5) * SQ, (j + 0.5) * SQ)) continue;
          cells.add(key);
          for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) paintSquare(i + di, j + dj);
        }
      }
      return;
    }
    const take = (key, cx, cy) => {
      if (cells.has(key) || !inside(cx, cy)) return false;
      cells.add(key);
      return true;
    };
    if (shape === 'hex' || shape === 'circles') {
      const rowH = HEX * 1.5;
      for (let j = Math.floor((y - reach) / rowH) - 1; j <= Math.ceil((y + reach) / rowH) + 1; j++) {
        const shift = j & 1 ? CELL / 2 : 0;
        for (let i = Math.floor((x - reach - shift) / CELL) - 1; i <= Math.ceil((x + reach - shift) / CELL) + 1; i++) {
          const cx = i * CELL + shift;
          const cy = j * rowH;
          if (take(i + ',' + j, cx, cy)) fillTile(shape === 'hex' ? hexPts(cx, cy) : null, cx, cy, shape === 'hex' ? CELL : CELL * DOT);
        }
      }
    } else if (shape === 'diamonds') {
      const u = (x + y) / Math.SQRT2;
      const v = (y - x) / Math.SQRT2;
      for (let j = Math.floor((v - reach) / DIA) - 1; j <= Math.floor((v + reach) / DIA) + 1; j++) {
        for (let i = Math.floor((u - reach) / DIA) - 1; i <= Math.floor((u + reach) / DIA) + 1; i++) {
          const [cx, cy] = fromUV((i + 0.5) * DIA, (j + 0.5) * DIA);
          if (take(i + ',' + j, cx, cy)) fillTile([fromUV(i * DIA, j * DIA), fromUV((i + 1) * DIA, j * DIA), fromUV((i + 1) * DIA, (j + 1) * DIA), fromUV(i * DIA, (j + 1) * DIA)], cx, cy, DIA);
        }
      }
    }
  }

  function render(x, y, r) {
    if (shape === 'path') draw(x, y, r);
    else drawCells(x, y, r);
    walkBlocks(x, y, r * MID);
    if (hexBox && !replaying) { smoothHex(hexBox); hexBox = null; }
  }

  function redraw() {
    clearGrey();
    cells = new Set();
    resetBlocks();
    hctx.clearRect(0, 0, hexc.width, hexc.height);
    hexBox = null;
    replaying = true;
    stamps.forEach(([x, y, r]) => render(x, y, r));
    replaying = false;
    if (hexBox) { smoothHex(hexBox); hexBox = null; }
    dirty = [0, 0, grey.width, grey.height];
  }

  function stamp(x, y, r) {
    stamps.push([x, y, r]);
    render(x, y, r);
  }

  // Many stamps at once (past walks): tile corners are smoothed once at the end instead of after every stamp.
  function batch(fn) {
    replaying = true;
    fn();
    replaying = false;
    if (hexBox) { smoothHex(hexBox); hexBox = null; }
  }

  function setEdge(v) {
    if (v === edge) return;
    edge = v;
    redraw();
  }

  function setShape(v) {
    if (v === shape) return;
    shape = v;
    redraw();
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
  return { stamp, batch, sync, reset, setEdge, setShape };
}
