// Fog mode, home map: your own map from the home screen with no story running.
// Ground you've walked this week is already clear, gems glow through the fog,
// nearby stories sit on top as pins (a couple more hide under the fog), and
// "Go for a Wander" clears more as you walk. Same fog looks as the story view.

const { COPY, HOME, STORIES } = await import(`./copy.js${window.CACHE_V || ''}`);
const { LOOKS, setFogView } = await import(`./fog-looks.js${window.CACHE_V || ''}`);
const { GEM_COLORS, gemMarkup, gemGhostMarkup } = await import(`./gems.js${window.CACHE_V || ''}`); // Victoria's gems

const params = new URLSearchParams(location.search);
const W = 390;
const H = 640;
// The whole neighbourhood: three phone screens wide and tall, with the first screen in the middle.
const WORLD = { x: -390, y: -640, w: 1170, h: 1920 };
const XS = [-390, -340, -260, -180, -110, -35, 40, 120, 195, 280, 360, 440, 515, 600, 680, 740, 780];
const YS = [-640, -590, -510, -440, -360, -290, -210, -130, -60, 15, 90, 160, 230, 300, 380, 470, 560, 640, 710, 790, 870, 940, 1020, 1100, 1170, 1230, 1280];
const MAIN_XS = [-180, 195, 600];
const MAIN_YS = [-290, 300, 870];
// Parks, by their top left street corner.
const PARKS = [[280, 90], [40, 380], [-260, -130], [-260, -60], [440, -360], [515, -360], [515, 640], [-110, 710], [-180, 1020], [360, 1020], [600, 380]];
const ZOOM_MIN = 1 / 3; // the whole neighbourhood
const ZOOM_MAX = 2;
const ZOOM_STEP = 1.5;
const START = [195, 380];
let TRAIL_R = 30;
const STEP_PX = 1.4;
const PACE = 34;
// Walks from earlier this week, already cleared when you open the map.
const HISTORY = [
  [[195, 380], [195, 300], [120, 300], [120, 230]],
  [[195, 380], [195, 470], [120, 470]],
  [[195, 300], [195, 230]],
];
// More walks for the longer "Walked so far" choices, added on top of this week's. Several go all the way round a
// block, so the block clears.
const MONTH = [
  [[195, 380], [280, 380], [280, 470], [195, 470], [195, 380]],
  [[120, 300], [40, 300], [40, 230], [120, 230]],
  [[195, 470], [195, 560], [120, 560], [120, 470], [195, 470]],
  [[195, 230], [195, 160], [120, 160]],
  [[195, 300], [280, 300], [280, 230]],
  [[195, 160], [195, -60], [280, -60], [280, 90], [195, 90]],
  [[195, 560], [195, 710], [280, 710], [280, 560], [195, 560]],
  [[40, 300], [-110, 300], [-110, 380], [40, 380]],
];
const MONTHS = [
  [[280, 230], [360, 230], [360, 300], [280, 300]],
  [[195, 160], [195, 90], [280, 90], [280, 160], [195, 160]],
  [[360, 300], [360, 380], [280, 380]],
  [[120, 160], [40, 160], [40, 90], [120, 90], [120, 160]],
  [[195, 380], [120, 380], [120, 470]],
  [[120, 380], [40, 380], [40, 470], [120, 470]],
  [[280, 470], [360, 470], [360, 560], [280, 560], [280, 470]],
  [[280, 160], [360, 160], [360, 230]],
  [[195, -60], [195, -360], [360, -360], [360, -290], [195, -290]],
  [[195, -290], [-180, -290], [-180, -60], [-35, -60]],
  [[-110, 300], [-260, 300], [-260, 160], [-110, 160], [-110, 300]],
  [[360, 300], [600, 300], [600, 160], [440, 160], [440, 300]],
  [[600, 300], [600, 470], [515, 470], [515, 300]],
  [[195, 710], [195, 870], [440, 870], [440, 790], [195, 790]],
  [[195, 870], [-35, 870], [-35, 710], [120, 710], [120, 870]],
  [[280, -60], [440, -60], [440, 90], [360, 90]],
  [[40, 90], [40, -130], [-35, -130], [-35, 90], [40, 90]],
  [[440, 870], [600, 870], [600, 940], [515, 940], [515, 870]],
  [[600, 160], [680, 160], [680, -60], [600, -60], [600, 160]],
  [[120, 870], [120, 1020], [195, 1020], [195, 870]],
  [[-180, 160], [-180, -60]],
  [[360, 560], [440, 560], [440, 640], [360, 640], [360, 560]],
];
const SPANS = { new: 'New here', week: 'This week', month: 'This month', months: 'Six months' };
// Where "Go for a Wander" goes: a loop out east past Maple Park and back.
const WANDER = [[195, 380], [280, 380], [280, 230], [280, 160], [360, 160], [360, 380], [280, 380], [195, 380]];
const GEMS = [
  { at: [120, 250], rarity: 'aquamarine', found: true }, // found earlier this week
  { at: [282, 200], rarity: 'topaz' }, // by Maple Park
  { at: [255, 470], rarity: 'hidden' },
].map((g) => ({ ...g, color: GEM_COLORS[g.rarity] }));

const NS = 'http://www.w3.org/2000/svg';
const $ = (id) => document.getElementById(id);
const svg = $('map');
const over = $('overlay');
const el = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.append(n);
  return n;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lerp = (a, b, t) => a + (b - a) * t;
const pathLen = (pts) => pts.slice(1).reduce((s, p, i) => s + dist(pts[i], p), 0);
function pointAt(pts, d) {
  for (let i = 1; i < pts.length; i++) {
    const seg = dist(pts[i - 1], pts[i]);
    if (d <= seg) return [pts[i - 1][0] + ((pts[i][0] - pts[i - 1][0]) * d) / seg, pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * d) / seg];
    d -= seg;
  }
  return pts[pts.length - 1];
}

// --- base map (under the fog) --------------------------------------------------
(function drawStreets() {
  const right = WORLD.x + WORLD.w;
  const bottom = WORLD.y + WORLD.h;
  el('rect', { x: WORLD.x, y: WORLD.y, width: WORLD.w, height: WORLD.h, class: 'ground' }, svg);
  for (let i = 0; i < XS.length - 1; i++) {
    for (let j = 0; j < YS.length - 1; j++) {
      const park = PARKS.some(([x, y]) => x === XS[i] && y === YS[j]);
      el('rect', { x: XS[i] + 8, y: YS[j] + 8, width: XS[i + 1] - XS[i] - 16, height: YS[j + 1] - YS[j] - 16, rx: 6, class: park ? 'park' : 'block' }, svg);
    }
  }
  XS.slice(1, -1).forEach((x) => el('line', { x1: x, y1: WORLD.y, x2: x, y2: bottom, class: MAIN_XS.includes(x) ? 'road main' : 'road' }, svg));
  YS.slice(1, -1).forEach((y) => el('line', { x1: WORLD.x, y1: y, x2: right, y2: y, class: MAIN_YS.includes(y) ? 'road main' : 'road' }, svg));
  [[300, 110], [330, 130], [312, 145], [345, 112], [70, 400], [95, 430], [62, 448]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 9, class: 'tree' }, svg));
  const t1 = el('text', { x: 320, y: 104, class: 'label', 'text-anchor': 'middle' }, svg);
  t1.textContent = 'Maple Park';
  const t2 = el('text', { x: 203, y: 294, class: 'label small' }, svg);
  t2.textContent = 'Main St';
})();
const gemEls = GEMS.map((g) => {
  const n = el('g', { transform: `translate(${g.at[0]} ${g.at[1]})`, class: 'gem' }, svg);
  n.innerHTML = gemMarkup(g.rarity);
  return { ...g, found: !!g.found, n };
});

// --- the fog (same engine as the story view) -----------------------------------
let look = LOOKS[params.get('fog')] ? params.get('fog') : 'swirl';
const RES = 2;
const canvas = $('fog');
const ctx = canvas.getContext('2d');
const layer = document.createElement('canvas');
const lctx = layer.getContext('2d');
const mask = document.createElement('canvas');
mask.width = WORLD.w * RES;
mask.height = WORLD.h * RES;
const mctx = mask.getContext('2d');
const { createFogMask, EDGES, SHAPES } = await import(`./fog-mask.js${window.CACHE_V || ''}`);
const { mountRail, WIDTHS } = await import(`./rail.js${window.CACHE_V || ''}`);
const fogMask = createFogMask(mask, RES, { ox: WORLD.x, oy: WORLD.y, xs: XS, ys: YS, onBlock: (x0, y0, x1, y1) => markGrid(x0, y0, x1, y1, () => true) });
let edge = EDGES[params.get('edge')] !== undefined ? params.get('edge') : 'soft';
let width = WIDTHS[params.get('width')] ? params.get('width') : 'street';
fogMask.setEdge(EDGES[edge]);
let shape = SHAPES.includes(params.get('shape')) ? params.get('shape') : 'path';
fogMask.setShape(shape);
TRAIL_R = WIDTHS[width];
let walked = SPANS[params.get('history')] ? params.get('history') : 'months';
const pastWalks = () => (walked === 'new' ? [] : HISTORY.concat(walked === 'week' ? [] : MONTH, walked === 'months' ? MONTHS : []));
function keepParam(k, v) {
  const u = new URL(location.href);
  u.searchParams.set(k, v);
  history.replaceState(null, '', u);
}
let layerRes = 1;
let rimVersion = 0;
let fogDirty = true;
let view = { x: 0, y: 0, w: W, h: H, s: 1 }; // what's on screen, in map units, and canvas pixels per unit
const t0 = performance.now();
const CELL = 5;
const GX = WORLD.w / CELL;
const GY = WORLD.h / CELL;
let grid = new Uint8Array(GX * GY);
// One decimal under 10%, so a first walk moves the number.
const percent = (v) => (v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
const cleared = () => percent((grid.reduce((s, v) => s + v, 0) / grid.length) * 100);
const isClear = ([x, y]) => grid[Math.floor((y - WORLD.y) / CELL) * GX + Math.floor((x - WORLD.x) / CELL)] === 1;
function markGrid(x0, y0, x1, y1, inside) {
  for (let gy = Math.max(0, Math.floor((y0 - WORLD.y) / CELL)); gy <= Math.min(GY - 1, Math.floor((y1 - WORLD.y) / CELL)); gy++) {
    for (let gx = Math.max(0, Math.floor((x0 - WORLD.x) / CELL)); gx <= Math.min(GX - 1, Math.floor((x1 - WORLD.x) / CELL)); gx++) {
      if (inside(WORLD.x + (gx + 0.5) * CELL, WORLD.y + (gy + 0.5) * CELL)) grid[gy * GX + gx] = 1;
    }
  }
}

function paintLayer() {
  const L = LOOKS[look];
  // Only the part on screen is painted, and never finer than it will be shown
  layerRes = (L.animated ? 1 : RES) * Math.min(1, cam.z);
  const lw = Math.ceil(view.w * layerRes);
  const lh = Math.ceil(view.h * layerRes);
  if (layer.width !== lw || layer.height !== lh) { layer.width = lw; layer.height = lh; }
  lctx.setTransform(layerRes, 0, 0, layerRes, -view.x * layerRes, -view.y * layerRes);
  lctx.clearRect(view.x, view.y, view.w, view.h);
  setFogView(view);
  L.paint(lctx, (performance.now() - t0) / 1000, state.pos);
}
function clearAt(x, y, r) {
  fogMask.stamp(x, y, r);
  rimVersion++;
  const inner = r * 0.75;
  markGrid(x - inner, y - inner, x + inner, y + inner, (px, py) => Math.hypot(px - x, py - y) <= inner);
  fogDirty = true;
}
function clearPath(pts, r) {
  const len = pathLen(pts);
  for (let d = 0; d <= len; d += 4) { const [x, y] = pointAt(pts, d); clearAt(x, y, r); }
}
// --- camera: drag to move, pinch, scroll or the buttons to zoom ---
// At zoom 1 with no dragging this is the view the map has always opened on.
const cam = { x: START[0], y: null, z: 1 };
let screen = { w: W, h: H, s: 1 };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function applyCam() {
  cam.z = clamp(cam.z, ZOOM_MIN, ZOOM_MAX);
  const s = screen.s * cam.z;
  const w = screen.w / s;
  const h = screen.h / s;
  if (cam.y === null) cam.y = h / 2;
  cam.x = clamp(cam.x, WORLD.x + w / 2, WORLD.x + WORLD.w - w / 2);
  cam.y = clamp(cam.y, WORLD.y + h / 2, WORLD.y + WORLD.h - h / 2);
  view = { x: cam.x - w / 2, y: cam.y - h / 2, w, h, s: canvas.width / w };
  const box = `${view.x} ${view.y} ${w} ${h}`;
  svg.setAttribute('viewBox', box);
  over.setAttribute('viewBox', box);
  scaleMarkers();
  const out = document.getElementById('zoomOut');
  out.disabled = cam.z <= ZOOM_MIN + 0.001;
  document.getElementById('zoomIn').disabled = cam.z >= ZOOM_MAX - 0.001;
  if (!LOOKS[look].animated) paintLayer();
  fogDirty = true;
}
// Pins, gems and your dot shrink less than the map does, so they stay readable zoomed out.
const MARKER_SHRINK = 0.6;
const markerScale = () => cam.z ** -MARKER_SHRINK;
const spot = ([x, y]) => `translate(${x} ${y}) scale(${markerScale()})`;
function scaleMarkers() {
  gemEls.forEach((g) => g.n.setAttribute('transform', spot(g.at)));
  over.querySelectorAll('[data-at]').forEach((n) => n.setAttribute('transform', spot(n.dataset.at.split(',').map(Number))));
  svg.querySelectorAll('.label').forEach((n) => {
    const [x, y] = [n.getAttribute('x'), n.getAttribute('y')];
    n.setAttribute('transform', `translate(${x} ${y}) scale(${markerScale()}) translate(${-x} ${-y})`);
  });
  svg.style.setProperty('--marker', markerScale());
  place();
}
// Zoom keeping whatever is under (px, py) on the phone where it is.
function zoomTo(z, px = screen.w / 2, py = screen.h * 0.45) {
  const wx = view.x + (px / screen.w) * view.w;
  const wy = view.y + (py / screen.h) * view.h;
  cam.z = clamp(z, ZOOM_MIN, ZOOM_MAX);
  const s = screen.s * cam.z;
  cam.x = wx + (screen.w / 2 - px) / s;
  cam.y = wy + (screen.h / 2 - py) / s;
  applyCam();
}
let glide = 0;
const GLIDE_MS = 220;
function glideTo(step) {
  cancelAnimationFrame(glide);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { step(1); return; }
  const from = performance.now();
  (function next(now) {
    const k = clamp((now - from) / GLIDE_MS, 0, 1);
    step(1 - (1 - k) ** 3);
    if (k < 1) glide = requestAnimationFrame(next);
  })(from);
}
let zoomGoal = 1;
function zoomBy(f) {
  const from = cam.z;
  zoomGoal = clamp((glide && performance.now() - zoomBy.at < GLIDE_MS ? zoomGoal : from) * f, ZOOM_MIN, ZOOM_MAX);
  zoomBy.at = performance.now();
  const goal = zoomGoal;
  glideTo((k) => zoomTo(from * (goal / from) ** k));
}
function recenter() { free = false; glideHome(1); }
// While you walk the map keeps up, unless you've dragged it somewhere else.
let free = false;
const KEEP_IN = { left: 0.15, right: 0.85, top: 0.2, bottom: 0.6 };
function keepUp() {
  if (free) return;
  const x = (state.pos[0] - view.x) / view.w;
  const y = (state.pos[1] - view.y) / view.h;
  if (x < KEEP_IN.left || x > KEEP_IN.right || y < KEEP_IN.top || y > KEEP_IN.bottom) glideHome(cam.z);
}
function glideHome(z) {
  const from = { ...cam };
  const y = state.pos[1] + (screen.h * 0.05) / (screen.s * z);
  glideTo((k) => { cam.x = lerp(from.x, state.pos[0], k); cam.y = lerp(from.y, y, k); cam.z = lerp(from.z, z, k); applyCam(); });
}
const DRAG_START = 4;
function bindCamera() {
  const phone = $('phone');
  const touches = new Map();
  let moved = false;
  let far = 0;
  const at = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const mid = () => { const p = [...touches.values()]; return [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2]; };
  const gap = () => { const p = [...touches.values()]; return dist(p[0], p[1]); };
  phone.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.map') || touches.size > 1) return;
    cancelAnimationFrame(glide);
    if (!touches.size) { moved = false; far = 0; }
    touches.set(e.pointerId, at(e));
  });
  window.addEventListener('pointermove', (e) => {
    const was = touches.get(e.pointerId);
    if (!was) return;
    const now = at(e);
    if (touches.size === 2) {
      const g0 = gap();
      const m0 = mid();
      touches.set(e.pointerId, now);
      const m1 = mid();
      const s = screen.s * cam.z;
      cam.x -= (m1[0] - m0[0]) / s;
      cam.y -= (m1[1] - m0[1]) / s;
      moved = true;
      applyCam();
      zoomTo(cam.z * (gap() / Math.max(1, g0)), m1[0], m1[1]);
      return;
    }
    far += dist(was, now);
    if (!moved && far < DRAG_START) return;
    moved = true;
    free = true;
    touches.set(e.pointerId, now);
    const s = screen.s * cam.z;
    cam.x -= (now[0] - was[0]) / s;
    cam.y -= (now[1] - was[1]) / s;
    applyCam();
  });
  const lift = (e) => touches.delete(e.pointerId);
  window.addEventListener('pointerup', lift);
  window.addEventListener('pointercancel', lift);
  // A drag that ends on a story pin shouldn't open the story
  phone.addEventListener('click', (e) => { if (moved && e.target.closest('.map')) { e.stopPropagation(); moved = false; } }, true);
  phone.addEventListener('wheel', (e) => {
    if (!e.target.closest('.map')) return;
    e.preventDefault();
    cancelAnimationFrame(glide);
    const [x, y] = at(e);
    zoomTo(cam.z * Math.exp(-clamp(e.deltaY, -60, 60) * (e.ctrlKey ? 0.01 : 0.004)), x, y);
  }, { passive: false });
  $('zoomIn').addEventListener('click', () => zoomBy(ZOOM_STEP));
  $('zoomOut').addEventListener('click', () => zoomBy(1 / ZOOM_STEP));
  $('recenter').addEventListener('click', recenter);
}
function sizeFog() {
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  screen = { w: r.width, h: r.height, s: Math.max(r.width / W, r.height / H) };
  applyCam();
}
let rimKey = '';
const rimOut = document.createElement('canvas');
function rimTinted(c) {
  const key = c.join() + '/' + rimVersion;
  if (key === rimKey) return rimOut;
  rimKey = key;
  rimOut.width = mask.width;
  rimOut.height = mask.height;
  const r = rimOut.getContext('2d');
  r.drawImage(mask, 0, 0);
  r.globalCompositeOperation = 'source-in';
  r.fillStyle = `rgb(${c.join()})`;
  r.fillRect(0, 0, rimOut.width, rimOut.height);
  return rimOut;
}
function drawFog() {
  const animated = LOOKS[look].animated;
  if (!fogDirty && !animated) return;
  fogDirty = false;
  fogMask.sync();
  if (animated) paintLayer();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.s / layerRes, 0, 0, view.s / layerRes, 0, 0);
  ctx.drawImage(layer, 0, 0);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.setTransform(view.s / RES, 0, 0, view.s / RES, (WORLD.x - view.x) * view.s, (WORLD.y - view.y) * view.s);
  ctx.drawImage(mask, 0, 0);
  const tint = LOOKS[look].rim;
  if (tint) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = 0.9;
    ctx.drawImage(rimTinted(tint), 0, 0);
    ctx.globalAlpha = 1;
  }
  ctx.globalCompositeOperation = 'source-over';
}
window.addEventListener('resize', sizeFog);
function setLook(k) {
  look = k;
  document.querySelectorAll('[data-set="look"]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === k)));
  document.querySelectorAll('select.look').forEach((s) => { s.value = k; });
  const u = new URL(location.href);
  u.searchParams.set('fog', k);
  history.replaceState(null, '', u);
  document.body.dataset.look = k;
  paintLayer();
  fogDirty = true;
}

// --- overlay (above the fog) ---------------------------------------------------
const defs = el('defs', {}, over);
defs.innerHTML = '<filter id="gemGlow" x="-2" y="-2" width="5" height="5"><feGaussianBlur stdDeviation="9"/></filter><filter id="fogBlur" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="4.5"/></filter>';
// Walked trails sit in the map layer, under the gems, so they never draw over them.
const firstGem = svg.querySelector('.gem');
const historyG = svg.insertBefore(el('g', { class: 'history' }), firstGem);
const glints = el('g', {}, over);
const trails = svg.insertBefore(el('g', {}), firstGem);
const pins = el('g', {}, over);
const me = el('g', { class: 'me' }, over);
el('circle', { r: 16, class: 'pulse' }, me);
el('circle', { r: 7, class: 'dot' }, me);

function drawGlints() {
  glints.innerHTML = '';
  gemEls.filter((g) => !g.found).forEach((g) => {
    const n = el('g', { class: 'fog-gem', 'data-at': g.at.join(), transform: spot(g.at), style: `color:${g.color}` }, glints);
    el('circle', { r: 15, class: 'fog-gem-glow' }, n);
    el('g', { class: 'fog-gem-ghost' }, n).innerHTML = gemGhostMarkup();
  });
}
const BOOK = 'M-5 -4 h4 a2 2 0 0 1 1 1 v8 a2 2 0 0 0 -1 -1 h-4z M5 -4 h-4 a2 2 0 0 0 -1 1 v8 a2 2 0 0 1 1 -1 h4z';
const storyState = STORIES.map((s) => ({ ...s, shown: !s.hidden }));
function drawPins() {
  pins.innerHTML = '';
  storyState.filter((s) => s.shown).forEach((s) => {
    const g = el('g', { class: `story-pin${s.id === selected ? ' on' : ''}`, 'data-at': s.at.join(), transform: spot(s.at), 'data-id': s.id }, pins);
    el('circle', { r: 20, class: 'hit' }, g);
    el('circle', { r: 13, class: 'pin-ring' }, g);
    el('path', { d: BOOK, class: 'pin-book' }, g);
    g.addEventListener('click', () => openStory(s.id));
  });
}

// --- state + UI --------------------------------------------------------------------
const state = { pos: START.slice(), walking: false, along: 0, walks: 3, lastClear: [-99, -99], lastFind: [-99, -99], lastDot: 0, stepped: 0 };
let selected = null;
function place() { me.setAttribute('transform', spot(state.pos)); }

function toast(text) {
  const t = $('toast');
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { t.hidden = true; }, 2600);
}

function renderHud() {
  $('chip').textContent = HOME.chip;
  $('hudTitle').textContent = HOME.title;
  $('uncovered').textContent = COPY.uncovered(cleared());
  $('week').textContent = HOME.week(state.walks, gemEls.filter((g) => g.found).length, SPANS[walked], walked === 'new');
}
function renderCard() {
  $('hint').textContent = HOME.hint;
  $('hint').style.display = gemEls.find((g) => g.rarity === 'topaz').found ? 'none' : ''; // the hint is about that gem
  $('nearLabel').textContent = HOME.nearLabel;
  const near = $('near');
  near.innerHTML = '';
  storyState.filter((s) => s.shown).forEach((s) => {
    const b = document.createElement('button');
    b.className = `near-story${s.id === selected ? ' on' : ''}`;
    b.innerHTML = `<span class="ns-name">${s.name}</span><span class="ns-meta">${s.meta}</span>`;
    b.addEventListener('click', () => openStory(s.id));
    near.append(b);
  });
  renderActions();
}
function renderActions() {
  const act = $('actions');
  act.innerHTML = '';
  const b = document.createElement('button');
  b.className = 'btn primary walk';
  b.textContent = state.walking ? HOME.pause : state.stepped ? HOME.keep : HOME.wander;
  b.addEventListener('click', toggleWander);
  act.append(b);
}

function openStory(id) {
  const s = storyState.find((x) => x.id === id);
  selected = id;
  drawPins();
  renderCard();
  const sh = $('sheet');
  sh.innerHTML = `<div class="sheet-card"><div class="kicker">${s.meta}</div><h1>${s.name}</h1><p>${s.blurb}</p>
    <button class="btn primary" id="go">${HOME.start}</button><button class="btn ghost" id="no">${HOME.close}</button></div>`;
  sh.hidden = false;
  document.body.classList.add('sheet-open');
  sh.querySelector('#go').addEventListener('click', () => { closeSheet(); toast(HOME.starting(s.name)); });
  sh.querySelector('#no').addEventListener('click', closeSheet);
}
function closeSheet() {
  $('sheet').hidden = true;
  document.body.classList.remove('sheet-open');
  selected = null;
  drawPins();
  renderCard();
}
$('sheet').addEventListener('click', (e) => { if (e.target.id === 'sheet') closeSheet(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('sheet').hidden) closeSheet(); });

// --- wandering -----------------------------------------------------------------------
let raf = 0;
let last = 0;
function toggleWander() {
  if (state.walking) { state.walking = false; cancelAnimationFrame(raf); renderActions(); return; }
  if (!state.stepped) toast(HOME.wanderToast);
  state.walking = true;
  free = false;
  last = performance.now();
  raf = requestAnimationFrame(tick);
  renderActions();
}
function checkFinds() {
  gemEls.forEach((g) => {
    if (g.found || !isClear(g.at)) return;
    g.found = true;
    g.n.classList.add('found');
    toast(HOME.gemFound);
    renderCard();
  });
  storyState.forEach((s) => {
    if (s.shown || !isClear(s.at)) return;
    s.shown = true;
    toast(HOME.storyFound(s.name));
    drawPins();
    renderCard();
  });
  drawGlints();
}
function tick(now) {
  if (!state.walking) return;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const px = PACE * dt * STEP_PX;
  const len = pathLen(WANDER);
  state.along = (state.along + px) % len;
  state.stepped += px / STEP_PX;
  state.pos = pointAt(WANDER, state.along);
  if (state.stepped - state.lastDot >= 6) {
    el('circle', { cx: state.pos[0], cy: state.pos[1], r: 2.6, class: 'crumb', fill: '#F5B82E' }, trails);
    state.lastDot = state.stepped;
  }
  // Every frame, in stamps a pixel apart, so the front edge glides
  const gap = dist(state.pos, state.lastClear);
  if (gap > 40) clearAt(state.pos[0], state.pos[1], TRAIL_R);
  else for (let i = 1, n = Math.ceil(gap); i <= n; i++) clearAt(lerp(state.lastClear[0], state.pos[0], i / n), lerp(state.lastClear[1], state.pos[1], i / n), TRAIL_R);
  if (gap > 0) state.lastClear = state.pos.slice();
  if (dist(state.pos, state.lastFind || [-99, -99]) > 4) { state.lastFind = state.pos.slice(); checkFinds(); }
  place();
  keepUp();
  renderHud();
  raf = requestAnimationFrame(tick);
}

function reset() {
  state.walking = false;
  cancelAnimationFrame(raf);
  Object.assign(state, { pos: START.slice(), along: 0, walks: pastWalks().length, lastClear: [-99, -99], lastFind: [-99, -99], lastDot: 0, stepped: 0 });
  grid = new Uint8Array(GX * GY);
  fogMask.reset();
  trails.innerHTML = '';
  historyG.innerHTML = '';
  gemEls.forEach((g) => { g.found = walked !== 'new' && !!GEMS.find((x) => x.at === g.at).found; g.n.classList.remove('found'); });
  storyState.forEach((s) => { s.shown = !s.hidden; });
  // earlier walks: cleared, with a faint dotted line so you can see where you went
  fogMask.batch(() => pastWalks().forEach((p, i) => {
    clearPath(p, TRAIL_R);
    if (i >= HISTORY.length) return;
    el('path', { d: p.map((q, i) => `${i ? 'L' : 'M'}${q[0]} ${q[1]}`).join(' '), class: 'history-line' }, historyG);
  }));
  if (walked === 'new') clearAt(START[0], START[1], TRAIL_R);
  gemEls.forEach((g) => { g.found ||= isClear(g.at); });
  storyState.forEach((s) => { s.shown ||= isClear(s.at); });
  selected = null;
  place();
  drawGlints();
  drawPins();
  renderHud();
  renderCard();
}

$('lookSlot').innerHTML = `<select class="look" aria-label="${COPY.intro.look}">${Object.entries(LOOKS).map(([k, l]) => `<option value="${k}"${k === look ? ' selected' : ''}>${COPY.intro.look}: ${l.name}</option>`).join('')}</select>`;
$('lookSlot').querySelector('select').addEventListener('change', (e) => setLook(e.target.value));
mountRail({
  screen: 'main',
  history: walked,
  onHistory: (v) => { walked = v; keepParam('history', v); reset(); },
  looks: LOOKS,
  look,
  onLook: setLook,
  shape,
  onShape: (v) => { shape = v; fogMask.setShape(v); fogDirty = true; keepParam('shape', v); },
  edge,
  onEdge: (v) => { edge = v; fogMask.setEdge(EDGES[v]); fogDirty = true; keepParam('edge', v); },
  width,
  onWidth: (v) => { width = v; TRAIL_R = WIDTHS[v]; keepParam('width', v); },
});
$('resetBtn').addEventListener('click', reset);
document.body.dataset.look = look;
const askedZoom = Number(params.get('zoom'));
if (askedZoom > 0) cam.z = askedZoom;
bindCamera();
sizeFog();
reset();
(function frame() { drawFog(); requestAnimationFrame(frame); })();
