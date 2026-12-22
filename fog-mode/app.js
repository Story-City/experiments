// Fog mode: the map starts under a foggy, topographic-paper layer and clears
// wherever the player has walked: a band of fog lifts behind you as you walk.
// Cleared ground stays clear the next day.
// Walk / Pin / Hunt reuse the map-modes mockup; every mode clears fog.

const { MODES, COPY } = await import(`./copy.js${window.CACHE_V || ''}`);
const { GEM_COLORS, gemMarkup, gemGhostMarkup } = await import(`./gems.js${window.CACHE_V || ''}`); // Victoria's gems

const params = new URLSearchParams(location.search + location.hash.replace('#', '&'));
// V2 (the bare page) builds the chapter card exactly as mobile-rn's FtueMap draws it today; V1 (?style=1) keeps the first pass.
const APP = params.get('style') !== '1';
// Shown as a full story's map: the tutorial locks the other modes (FtueStory passes lockModes), full stories don't.
const APP_LOCKED = false;
const APP_COPY = { walk: 'Walk', locked: 'Wait up. You\u2019ll learn about those modes later.', skip: 'Skip the Walk', cont: 'Continue', tip: 'Show the tip again' };
// Icons as the app draws them: Ionicons "walk" and "information-circle-outline", MaterialCommunityIcons "skip-forward",
// and the app's own Path and Hunt strokes on a 24-unit grid.
const APP_ICONS = {
  walk: '<svg viewBox="0 0 512 512" class="ion"><path d="M312.55 479.9l-56.42-114-44.62-57a72.37 72.37 0 01-10.06-36.9V143.64H217a40 40 0 0140 40v182.21" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32"/><path d="M127.38 291.78v-74.07s37-74.07 74.07-74.07" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32"/><path d="M368.09 291.78a18.49 18.49 0 01-10.26-3.11L297.7 250a21.18 21.18 0 01-9.7-17.79v-23.7a5.65 5.65 0 018.69-4.77l81.65 54.11a18.52 18.52 0 01-10.29 33.93zM171.91 493.47a18.5 18.5 0 01-14.83-7.41c-6.14-8.18-4-17.18 3.7-25.92l59.95-74.66a7.41 7.41 0 0110.76 2.06c1.56 2.54 3.38 5.65 5.19 9.09 5.24 9.95 6 16.11-1.68 25.7-8 10-52 67.44-52 67.44-2.62 2.98-7.23 3.7-11.09 3.7z"/><circle cx="257" cy="69.56" r="37.04" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/></svg>',
  pin: '<svg viewBox="0 0 24 24" class="drawn"><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/></svg>',
  hunt: '<svg viewBox="0 0 24 24" class="drawn"><path d="M4 8V5h3M20 8V5h-3M4 16v3h3M20 16v3h-3"/><circle cx="12" cy="12" r="3"/></svg>',
  info: '<svg viewBox="0 0 512 512" class="ion"><path d="M248 64C146.39 64 64 146.39 64 248s82.39 184 184 184 184-82.39 184-184S349.61 64 248 64z" fill="none" stroke="currentColor" stroke-miterlimit="10" stroke-width="32"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32" d="M220 220h32v116"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-miterlimit="10" stroke-width="32" d="M208 340h88"/><path d="M248 130a26 26 0 1026 26 26 26 0 00-26-26z"/></svg>',
  skip: '<svg viewBox="0 0 24 24" class="mdi"><path d="M4,5V19L11,12M18,5V19H20V5M11,5V19L18,12"/></svg>',
};

const GOAL = 240; // steps to unlock a chapter in Walk mode
const RING_R = 110; // Walk ring radius at the start of a chapter (map px)
let TRAIL_R = 30; // half-width of the band cleared as you walk (A)
const STEP_PX = 1.4; // map pixels per step
const PACE = 34; // steps per second while "walking"
const W = 390;
const H = 640;
const START = [195, 380];
// Pretend streets for each day's walk.
const TRACKS = [
  [[195, 380], [195, 230], [120, 230], [120, 300], [195, 300], [195, 230], [195, 160], [195, 90], [280, 90]],
  [[195, 380], [280, 380], [280, 300], [280, 230], [280, 160], [360, 160], [360, 90]],
];
const PINS = [
  { at: [195, 90], name: 'Clock tower' },
  { at: [280, 200], name: 'The glint' },
];
// Things on the map. Gems glow through the fog in their own colour; stories hide under it.
const HIDDEN = [
  { at: [120, 250], kind: 'gem', rarity: 'aquamarine' },
  { at: [282, 200], kind: 'gem', rarity: 'topaz' },
  { at: [48, 175], kind: 'story' },
  { at: [352, 330], kind: 'story' },
  { at: [110, 540], kind: 'story' },
  { at: [255, 470], kind: 'gem', rarity: 'hidden' },
].map((h) => (h.kind === 'gem' ? { ...h, color: GEM_COLORS[h.rarity] } : h));
const CLOCK = [195, 90];

const NS = 'http://www.w3.org/2000/svg';
const $ = (id) => document.getElementById(id);
const svg = $('map');
const over = $('overlay');
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const el = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.append(n);
  return n;
};
const lerp = (a, b, t) => a + (b - a) * t;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => `rgb(${hex(a).map((v, i) => Math.round(lerp(v, hex(b)[i], t))).join(',')})`;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const pathLen = (pts) => pts.slice(1).reduce((s, p, i) => s + dist(pts[i], p), 0);
function pointAt(pts, d) {
  for (let i = 1; i < pts.length; i++) {
    const seg = dist(pts[i - 1], pts[i]);
    if (d <= seg) return [lerp(pts[i - 1][0], pts[i][0], d / seg), lerp(pts[i - 1][1], pts[i][1], d / seg)];
    d -= seg;
  }
  return pts[pts.length - 1];
}
const poly = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');

// --- base map (under the fog) ------------------------------------------------
(function drawStreets() {
  el('rect', { width: W, height: H, class: 'ground' }, svg);
  const xs = [0, 40, 120, 195, 280, 360, 390];
  const ys = [0, 90, 160, 230, 300, 380, 470, 560, 640];
  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < ys.length - 1; j++) {
      const park = (i === 4 && j === 1) || (i === 1 && j === 5);
      el('rect', { x: xs[i] + 8, y: ys[j] + 8, width: Math.max(0, xs[i + 1] - xs[i] - 16), height: Math.max(0, ys[j + 1] - ys[j] - 16), rx: 6, class: park ? 'park' : 'block' }, svg);
    }
  }
  xs.slice(1, -1).forEach((x) => el('line', { x1: x, y1: 0, x2: x, y2: H, class: x === 195 ? 'road main' : 'road' }, svg));
  ys.slice(1, -1).forEach((y) => el('line', { x1: 0, y1: y, x2: W, y2: y, class: y === 300 ? 'road main' : 'road' }, svg));
  [[300, 110], [330, 130], [312, 145], [345, 112], [70, 400], [95, 430], [62, 448]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 9, class: 'tree' }, svg));
  const t1 = el('text', { x: 320, y: 104, class: 'label', 'text-anchor': 'middle' }, svg);
  t1.textContent = 'Maple Park';
  const t2 = el('text', { x: 203, y: 294, class: 'label small' }, svg);
  t2.textContent = 'Main St';
  el('rect', { width: W, height: H, class: 'tint' }, svg); // the app's purple wash over the map (FtueMap mapTint)
  const dest = el('g', { transform: `translate(${CLOCK[0]} ${CLOCK[1]})`, class: 'dest' }, svg);
  el('circle', { r: 13 }, dest);
  el('path', { d: 'M0 -6 v6 l4 3' }, dest);
})();

const hiddenEls = HIDDEN.map((h) => {
  const g = el('g', { transform: `translate(${h.at[0]} ${h.at[1]})`, class: h.kind }, svg);
  if (h.kind === 'story') { el('circle', { r: 11 }, g); el('path', { d: 'M-5 -4 h4 a2 2 0 0 1 1 1 v8 a2 2 0 0 0 -1 -1 h-4z M5 -4 h-4 a2 2 0 0 0 -1 1 v8 a2 2 0 0 1 1 -1 h4z' }, g); }
  else g.innerHTML = gemMarkup(h.rarity);
  return { ...h, found: false, g };
});

// --- the fog -----------------------------------------------------------------
// layer: the fog itself, painted by the chosen look (fog-looks.js).
// mask: everywhere that's been cleared (white), at RES pixels per map unit.
const { LOOKS } = await import(`./fog-looks.js${window.CACHE_V || ''}`);
let look = LOOKS[params.get('fog')] ? params.get('fog') : 'swirl';
const RES = 2;
const canvas = $('fog');
const ctx = canvas.getContext('2d');
const layer = document.createElement('canvas');
const lctx = layer.getContext('2d');
const mask = document.createElement('canvas');
mask.width = W * RES;
mask.height = H * RES;
const mctx = mask.getContext('2d');
const { createFogMask, EDGES, SHAPES } = await import(`./fog-mask.js${window.CACHE_V || ''}`);
const { mountRail, WIDTHS } = await import(`./rail.js${window.CACHE_V || ''}`);
const fogMask = createFogMask(mask, RES);
let edge = EDGES[params.get('edge')] !== undefined ? params.get('edge') : 'soft';
let width = WIDTHS[params.get('width')] ? params.get('width') : 'street';
fogMask.setEdge(EDGES[edge]);
let shape = SHAPES.includes(params.get('shape')) ? params.get('shape') : 'path';
fogMask.setShape(shape);
TRAIL_R = WIDTHS[width];
function keepParam(k, v) {
  const u = new URL(location.href);
  u.searchParams.set(k, v);
  history.replaceState(null, '', u);
}
let rimVersion = 0; // bumps whenever the mask changes, so the edge glow is re-tinted
let layerRes = 1;
const t0 = performance.now();

// Animated looks repaint every frame at 1 px per map unit (soft anyway);
// still looks paint once, sharper.
function paintLayer() {
  const L = LOOKS[look];
  layerRes = L.animated ? 1 : RES;
  if (layer.width !== W * layerRes) { layer.width = W * layerRes; layer.height = H * layerRes; }
  lctx.setTransform(layerRes, 0, 0, layerRes, 0, 0);
  lctx.clearRect(0, 0, W, H);
  L.paint(lctx, (performance.now() - t0) / 1000, state.pos);
}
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
const lookPicker = () => `<select class="look" aria-label="${COPY.intro.look}">${Object.entries(LOOKS).map(([k, l]) => `<option value="${k}"${k === look ? ' selected' : ''}>${COPY.intro.look}: ${l.name}</option>`).join('')}</select>`;

// Coverage grid for the "% uncovered" number and for finding hidden things.
const CELL = 5;
const GX = W / CELL;
const GY = H / CELL;
let grid = new Uint8Array(GX * GY);
// Counted against the same neighbourhood as the main map (home.js WORLD), so both maps show the same number.
const HOOD_AREA = 1170 * 1920;
const percent = (v) => (v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
const cleared = () => percent((grid.reduce((s, v) => s + v, 0) * CELL * CELL * 100) / HOOD_AREA);
const isClear = ([x, y]) => grid[Math.min(GY - 1, Math.floor(y / CELL)) * GX + Math.min(GX - 1, Math.floor(x / CELL))] === 1;

function clearAt(x, y, r) {
  fogMask.stamp(x, y, r);
  rimVersion++;
  const inner = r * 0.75;
  for (let gy = Math.max(0, Math.floor((y - inner) / CELL)); gy <= Math.min(GY - 1, Math.floor((y + inner) / CELL)); gy++) {
    for (let gx = Math.max(0, Math.floor((x - inner) / CELL)); gx <= Math.min(GX - 1, Math.floor((x + inner) / CELL)); gx++) {
      if (Math.hypot(gx * CELL + CELL / 2 - x, gy * CELL + CELL / 2 - y) <= inner) grid[gy * GX + gx] = 1;
    }
  }
  fogDirty = true;
}

// Clears every frame along the stretch walked since the last one, in stamps closer together than a pixel of
// screen, so the front edge glides instead of jumping a few pixels at a time.
const STAMP_GAP = 1;
const JUMP = 40;
function clearAlong(from, to) {
  const d = dist(from, to);
  if (d > JUMP) { clearAt(to[0], to[1], TRAIL_R); return; }
  if (d < 0.01) return;
  const n = Math.max(1, Math.ceil(d / STAMP_GAP));
  for (let i = 1; i <= n; i++) clearAt(lerp(from[0], to[0], i / n), lerp(from[1], to[1], i / n), TRAIL_R);
}

let fogDirty = true;
let view = { s: 1, ox: 0 };
function sizeFog() {
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  // match the SVG's xMidYMin slice
  const s = Math.max(r.width / W, r.height / H);
  view = { s: s * dpr, ox: ((r.width - W * s) / 2) * dpr };
  fogDirty = true;
}
function drawFog() {
  const animated = LOOKS[look].animated;
  if (!fogDirty && !animated) return;
  fogDirty = false;
  fogMask.sync();
  if (animated) paintLayer();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'source-over';
  ctx.setTransform(view.s / layerRes, 0, 0, view.s / layerRes, view.ox, 0);
  ctx.drawImage(layer, 0, 0);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.setTransform(view.s / RES, 0, 0, view.s / RES, view.ox, 0);
  ctx.drawImage(mask, 0, 0);
  const tint = LOOKS[look].rim;
  if (tint) {
    // light the soft edge left between fog and cleared ground
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = 0.9;
    ctx.drawImage(rimTinted(tint), 0, 0);
    ctx.globalAlpha = 1;
  }
  ctx.globalCompositeOperation = 'source-over';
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
window.addEventListener('resize', sizeFog);

// --- overlay (above the fog) -------------------------------------------------
const defs = el('defs', {}, over);
defs.innerHTML = '<filter id="gemGlow" x="-2" y="-2" width="5" height="5"><feGaussianBlur stdDeviation="9"/></filter><filter id="fogBlur" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="4.5"/></filter>';
const glints = el('g', {}, over);
// The walked trail sits in the map layer, under the gems and stories, so it never draws over them.
const trails = svg.insertBefore(el('g', {}), svg.querySelector('.dest'));
const live = el('g', {}, over);
const me = el('g', { class: 'me' }, over);
el('circle', { r: 16, class: 'pulse' }, me);
el('circle', { r: 9, class: 'dot' }, me); // the app's player dot: system blue, thick white edge (22 px across)

function drawGlints() {
  glints.innerHTML = '';
  hiddenEls.filter((h) => h.kind === 'gem' && !h.found).forEach((h) => {
    // a gem under the fog: its colour glows through, soft and blurred, so you
    // know something's there before you can see what it is
    const g = el('g', { class: 'fog-gem', transform: `translate(${h.at[0]} ${h.at[1]})`, style: `color:${h.color}` }, glints);
    el('circle', { r: 15, class: 'fog-gem-glow' }, g);
    el('g', { class: 'fog-gem-ghost' }, g).innerHTML = gemGhostMarkup();
  });
}

// --- state -------------------------------------------------------------------
const state = {
  day: 0,
  mode: 'walk',
  pos: START.slice(),
  walked: 0,
  walking: false,
  indoor: false,
  unlocked: false,
  chapterStart: START.slice(),
  path: null,
  along: 0,
  lastDot: 0,
  lastClear: [-99, -99], lastFind: [-99, -99],
  todayStart: 0,
};
const day = () => COPY.days[state.day];
const PIN = () => PINS[state.day];

function place() { me.setAttribute('transform', `translate(${state.pos[0]} ${state.pos[1]})`); }

function pinRoute(from) {
  const at = PIN().at;
  const onVertical = [40, 120, 195, 280, 360].some((x) => Math.abs(from[0] - x) < 1);
  return onVertical ? [from, [from[0], at[1]], at] : [from, [at[0], from[1]], at];
}
function walkPath(from) {
  const track = TRACKS[state.day];
  let best = 0;
  track.forEach((p, i) => { if (dist(p, from) < dist(track[best], from)) best = i; });
  const ahead = track.slice(best + (dist(track[best], from) < 1 ? 1 : 0));
  return ahead.length ? [from, ...ahead] : [from, ...track.slice(0, -1).reverse()];
}

let ring;
let routeEl;
function drawMode() {
  live.innerHTML = '';
  ring = routeEl = null;
  const { mode } = state;
  document.body.dataset.mode = mode;
  $('viewfinder').hidden = mode !== 'hunt' || state.unlocked;
  if (!state.unlocked) {
    if (mode === 'walk') {
      ring = el('circle', { class: 'ring', r: 0 }, live);
    } else if (mode === 'pin') {
      state.pinTotal = stepsToPin(); // Path progress counts down from how far the pin was when it showed up (as in the app)
      routeEl = el('path', { d: poly(pinRoute(state.pos)), class: 'route' }, live);
      const pin = el('g', { class: 'pin', transform: `translate(${PIN().at[0]} ${PIN().at[1]})` }, live);
      el('path', { d: 'M0 0 C-4 -8 -14 -14 -14 -24 A14 14 0 1 1 14 -24 C14 -14 4 -8 0 0Z', class: 'pin-body' }, pin);
      el('circle', { cy: -24, r: 4, class: 'pin-icon' }, pin);
      const t = el('text', { x: 0, y: -44, class: 'label pin-label', 'text-anchor': 'middle' }, pin);
      t.textContent = PIN().name;
    } else {
      const zone = el('g', { class: 'zone', 'data-follow': '1', transform: `translate(${state.pos[0]} ${state.pos[1]})` }, live);
      el('circle', { r: 110, class: 'zone-fill' }, zone);
      el('circle', { r: 110, class: 'zone-edge' }, zone);
      el('path', { d: 'M0 0 L110 0 A110 110 0 0 0 78 -78 Z', class: 'sweep' }, zone);
    }
  }
  update();
}

const stepsToPin = () => Math.round(pathLen(pinRoute(state.pos)) / STEP_PX);

function update() {
  const left = Math.max(0, GOAL - Math.round(state.walked));
  const t = Math.min(1, state.walked / GOAL);
  if (ring) {
    ring.setAttribute('cx', state.pos[0]);
    ring.setAttribute('cy', state.pos[1]);
    ring.setAttribute('r', ((left / GOAL) * RING_R).toFixed(1));
    ring.setAttribute('stroke', mix(css('--walk-start'), css('--walk-end'), t));
  }
  live.querySelectorAll('[data-follow]').forEach((g) => g.setAttribute('transform', `translate(${state.pos[0]} ${state.pos[1]})`));
  if (routeEl && !state.unlocked) routeEl.setAttribute('d', poly(state.mode === 'pin' && state.path ? [state.pos, ...state.path.filter((p, i) => i > 0 && pathLen(state.path.slice(0, i + 1)) > state.along)] : pinRoute(state.pos)));

  $('uncovered').textContent = COPY.uncovered(cleared());
  renderSwitch();
  renderCard();
  document.documentElement.style.setProperty('--card-h', `${$('card').offsetHeight}px`);
  frameMap();
}

// Like the app's map, keep you in the middle of the open map between the title and the card,
// following you as you walk (but never past the map's edges).
function frameMap() {
  const ph = $('phone').getBoundingClientRect();
  const s = Math.max(ph.width / W, ph.height / H);
  const top = document.querySelector('.fogline').getBoundingClientRect().bottom - ph.top;
  const cardTop = $('card').getBoundingClientRect().top - ph.top;
  const shift = Math.min(top, Math.max(cardTop - H * s, (top + cardTop) / 2 - state.pos[1] * s));
  document.documentElement.style.setProperty('--map-shift', `${shift.toFixed(1)}px`);
}
addEventListener('resize', frameMap);

// The app's step readout: the count over a thick rounded bar, in the mode's colour.
const stepsBar = (walked, goal, color) => APP
  ? `<div class="steps-block"><div class="steps"><b>${Math.round(walked)}</b><span>${COPY.outOf(goal)}</span></div>
    <div class="bar-row"><div class="bar">${walked > 0 ? `<i style="width:${Math.min(100, (walked / goal) * 100)}%;background:${color}"></i>` : ''}</div>
    <button class="skip-walk" type="button" data-skip aria-label="${APP_COPY.skip}">${APP_ICONS.skip}</button></div></div>`
  : `<div class="steps"><b>${Math.round(walked)}</b><span>${COPY.outOf(goal)}</span></div>
  <div class="bar"><i style="width:${Math.min(100, (walked / goal) * 100)}%;background:${color}"></i></div>`;

let switchKey = '';
let cardKey = '';
const ICONS = {
  walk: '<svg viewBox="0 0 24 24"><circle cx="13" cy="4" r="2"/><path d="M10 21l2-6 3 3v3M9 12l2-4 4 2 2 3M11 8l-3 2-1 3"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  hunt: '<svg viewBox="0 0 24 24"><path d="M4 8V5h3M20 8V5h-3M4 16v3h3M20 16v3h-3"/><circle cx="12" cy="12" r="3"/></svg>',
};
function renderSwitch() {
  const key = [state.mode, state.unlocked, state.indoor].join();
  if (key === switchKey) return;
  switchKey = key;
  const sw = $('switch');
  sw.innerHTML = '';
  Object.entries(MODES).forEach(([k, m]) => {
    const b = document.createElement('button');
    b.className = `seg seg-${k}`;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(state.mode === k));
    const locked = APP_LOCKED && !state.unlocked && k !== state.mode;
    b.innerHTML = APP
      ? `${APP_ICONS[k]}<span>${k === 'walk' ? APP_COPY.walk : m.label}</span>${locked ? '<i class="seg-lock"></i>' : ''}`
      : `<span class="seg-icon">${ICONS[k]}</span><span>${m.label}</span>`;
    b.disabled = state.unlocked;
    b.addEventListener('click', () => {
      if (locked) toast(APP_COPY.locked);
      else if (state.indoor && k !== 'walk') toast(COPY.indoorModes);
      else switchTo(k);
    });
    sw.append(b);
  });
}

function renderCard() {
  const { mode, walked } = state;
  $('storyTitle').textContent = `${COPY.storyName} · ${day().chapter}`;
  $('next').textContent = state.mode === 'hunt' ? COPY.huntObjective(day().huntFind) : day().next.replace(/^./, (c) => c.toUpperCase());
  $('hint').textContent = state.indoor ? COPY.hint.indoor : COPY.hint.walk;
  const st = $('status');
  const act = $('actions');
  const key = [mode, state.walking, state.unlocked, state.indoor, walked > 0, state.day].join();
  const rebuild = key !== cardKey;
  cardKey = key;
  if (rebuild) act.innerHTML = '';
  const left = Math.max(0, GOAL - Math.round(walked));
  const btn = (text, cls, fn) => {
    if (!rebuild) return document.createElement('button');
    const b = document.createElement('button');
    b.className = `btn ${cls}`;
    b.textContent = text;
    b.addEventListener('click', fn);
    act.append(b);
    return b;
  };
  const walkLabel = state.walking ? COPY.walkBtn.pause : walked ? COPY.walkBtn.keep : COPY.walkBtn.start;

  if (APP && rebuild && (state.unlocked || mode === 'hunt')) renderDemoWalk('');
  document.body.classList.toggle('arrived', state.unlocked);
  if (APP && state.unlocked) {
    // The app's ChapterUnlocked: the status area says it in the mode's colour, then Continue holds the moment
    const accent = css(`--${mode === 'pin' ? 'pin' : mode === 'hunt' ? 'hunt' : 'walk-end'}`);
    st.innerHTML = `<div class="done" style="color:${accent}">\u2713 ${COPY.unlocked}</div>`;
    btn(APP_COPY.cont, 'continue', state.day === 0 ? dayTwo : showEnd);
    return;
  }
  if (state.unlocked) {
    st.innerHTML = `<div class="done">✓ ${COPY.unlocked}</div><div class="row center">${COPY.unlockedToday(percent(Math.max(0, cleared() - state.todayStart)))}</div>`;
    if (state.day === 0) { btn(COPY.read, 'ghost', () => toast('(Chapter 2 plays here)')); btn(COPY.tomorrow, 'primary', dayTwo); }
    else btn(COPY.read, 'primary', showEnd);
    return;
  }
  if (APP && mode !== 'hunt') {
    // The app's card has no walk buttons: the walk is real. The mockup's pretend controls sit in the dashed row up top.
    const total = mode === 'pin' ? Math.max(1, state.pinTotal || stepsToPin()) : GOAL;
    st.innerHTML = mode === 'pin'
      ? stepsBar(Math.max(0, total - stepsToPin()), total, css('--pin'))
      : stepsBar(walked, GOAL, mix(css('--walk-start'), css('--walk-end'), Math.min(1, walked / GOAL)));
    st.querySelector('[data-skip]').addEventListener('click', unlock);
    if (rebuild) renderDemoWalk(walkLabel);
    return;
  }
  if (mode === 'walk') {
    st.innerHTML = stepsBar(walked, GOAL, mix(css('--walk-start'), css('--walk-end'), Math.min(1, walked / GOAL)))
      + (state.indoor ? `<div class="row center">${COPY.indoorStatus(left)}</div>` : '');
    btn(walkLabel, 'tester', toggleWalk);
    btn(state.indoor ? COPY.outdoorBtn : COPY.indoorBtn, 'ghost', toggleIndoor);
  } else if (mode === 'pin') {
    const total = Math.max(1, state.pinTotal || stepsToPin());
    st.innerHTML = stepsBar(Math.max(0, total - stepsToPin()), total, css('--pin'));
    btn(walkLabel, 'tester', toggleWalk);
  } else {
    st.innerHTML = ''; // as in the app: Hunt's card shows what to find (above) and the camera button, nothing else
    btn('', 'shutter', snap).setAttribute('aria-label', 'Take photo');
  }
}

// V2: Pretend to Walk and Walking Indoors move out of the card into the mockup's dashed controls.
function renderDemoWalk(label) {
  const slot = $('demoWalk');
  if (!slot) return;
  slot.innerHTML = '';
  if (state.unlocked || !label) return;
  const mk = (text, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.addEventListener('click', fn); slot.append(b); };
  mk(label, toggleWalk);
  if (state.mode === 'walk') mk(state.indoor ? COPY.outdoorBtn : COPY.indoorBtn, toggleIndoor);
}

function toast(text) {
  const t = $('toast');
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { t.hidden = true; }, 2600);
}

function switchTo(mode) {
  if (mode === state.mode || state.unlocked) return;
  const wasWalking = state.walking;
  stopWalking();
  state.mode = mode;
  drawMode();
  if (state.walked >= 1) toast(COPY.switchToast(Math.round(state.walked)));
  if (wasWalking && mode === 'pin') toggleWalk();
  if (mode === 'hunt') startWander();
}

// --- walking -----------------------------------------------------------------
let raf = 0;
let last = 0;
function stopWalking() {
  state.walking = false;
  cancelAnimationFrame(raf);
}
function toggleWalk() {
  if (state.walking) { stopWalking(); renderCard(); return; }
  state.walking = true;
  state.path = state.mode === 'pin' ? pinRoute(state.pos) : walkPath(state.pos);
  state.along = 0;
  last = performance.now();
  raf = requestAnimationFrame(tick);
  renderCard();
}
function startWander() {
  state.walking = true;
  state.path = walkPath(state.pos);
  state.along = 0;
  last = performance.now();
  raf = requestAnimationFrame(tick);
}
function toggleIndoor() {
  stopWalking();
  state.indoor = !state.indoor;
  document.body.classList.toggle('indoor', state.indoor);
  toast(state.indoor ? COPY.indoorOn : COPY.outdoorOn);
  drawMode();
}

function dropDot() {
  const t = Math.min(1, state.walked / GOAL);
  const fill = state.mode === 'walk' ? mix(css('--walk-start'), css('--walk-end'), t) : state.mode === 'pin' ? css('--pin') : css('--hunt');
  el('circle', { cx: state.pos[0], cy: state.pos[1], r: 2.6, fill, class: 'crumb' }, trails);
}

function checkFinds() {
  hiddenEls.forEach((h) => {
    if (h.found || !isClear(h.at)) return;
    h.found = true;
    h.g.classList.add('found');
    toast(h.kind === 'gem' ? COPY.gemFound : COPY.storyFound);
    sparkle(h.at, h.kind === 'gem' ? h.color : css('--story'));
  });
  drawGlints();
}

function tick(now) {
  if (!state.walking) return;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const pace = state.mode === 'hunt' ? PACE * 0.45 : PACE;
  const stepPx = pace * dt * STEP_PX;
  state.walked += stepPx / STEP_PX;
  if (state.indoor) {
    // Indoor steps count toward the chapter but never clear fog (Melissa, Dec 22).
    if (state.walked >= GOAL) return unlock();
    update();
    raf = requestAnimationFrame(tick);
    return;
  }
  const len = pathLen(state.path);
  state.along = Math.min(len, state.along + stepPx);
  state.pos = pointAt(state.path, state.along);
  if (state.walked - state.lastDot >= 6) { dropDot(); state.lastDot = state.walked; }
  clearAlong(state.lastClear, state.pos);
  state.lastClear = state.pos.slice();
  if (dist(state.pos, state.lastFind) > 4) {
    state.lastFind = state.pos.slice();
    checkFinds();
  }
  place();
  if (state.mode === 'walk' && state.walked >= GOAL) return unlock();
  if (state.mode === 'pin' && state.along >= len - 0.5) return unlock();
  if (state.along >= len - 0.5) { state.path = walkPath(state.pos); state.along = 0; }
  update();
  raf = requestAnimationFrame(tick);
}

function sparkle(at, color) {
  const g = el('g', { class: 'burst', transform: `translate(${at[0]} ${at[1]})` }, over);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    // The app's Burst: 10 rays, 16 long, starting 10 out from the centre
    el('line', { x1: Math.cos(a) * 10, y1: Math.sin(a) * 10, x2: Math.cos(a) * (APP ? 26 : 24), y2: Math.sin(a) * (APP ? 26 : 24), stroke: color }, g);
  }
  setTimeout(() => g.remove(), 900);
}

function unlock() {
  stopWalking();
  state.unlocked = true;
  $('viewfinder').hidden = true;
  // In the tutorial the burst takes the mode's colour (MAP_MODE_ACCENTS)
  sparkle(state.pos, APP ? css(`--${state.mode === 'pin' ? 'pin' : state.mode === 'hunt' ? 'hunt' : 'walk-end'}`) : css('--walk-end'));
  drawMode();
}

// --- pretend camera (Hunt) ---------------------------------------------------
function snap() {
  stopWalking();
  const cam = document.createElement('div');
  cam.className = 'cam';
  cam.innerHTML = `<div class="cam-view"><img src="img/tree-photo.jpg" alt=""></div>
    <div class="cam-top">Pointing at ${day().huntFind}…</div><div class="cam-focus"></div>
    <div class="cam-bottom"><span>PHOTO</span><button class="cam-shutter" aria-label="Take photo"></button></div><div class="cam-flash"></div>`;
  $('phone').append(cam);
  let done = false;
  const shoot = () => {
    if (done) return;
    done = true;
    cam.classList.add('snapped');
    setTimeout(() => { cam.remove(); unlock(); }, 380);
  };
  cam.querySelector('.cam-shutter').addEventListener('click', shoot);
  setTimeout(shoot, 1700);
}

// --- sheets: intro, next day, end --------------------------------------------
function sheet(html, wire) {
  const s = $('sheet');
  s.innerHTML = `<div class="sheet-card">${html}</div>`;
  s.hidden = false;
  document.body.classList.add('sheet-open');
  wire(s);
}
function closeSheet() {
  $('sheet').hidden = true;
  document.body.classList.remove('sheet-open');
}

function startDay(n) {
  stopWalking();
  Object.assign(state, { day: n, mode: 'walk', pos: START.slice(), walked: 0, unlocked: false, indoor: false, lastDot: 0, chapterStart: START.slice(), lastClear: [-99, -99], lastFind: [-99, -99], todayStart: cleared() });
  trails.innerHTML = '';
  document.body.classList.remove('indoor');
  place();
  drawMode();
}

function dayTwo() {
  const pct = percent(Math.max(0, cleared() - state.todayStart));
  startDay(1);
  sheet(`<div class="kicker">${COPY.dayTwo.kicker}</div><h1>${COPY.dayTwo.title}</h1><p>${COPY.dayTwo.body(pct)}</p>
    <button class="btn primary" id="go">${COPY.dayTwo.start}</button>`, (s) => {
    s.querySelector('#go').addEventListener('click', () => { closeSheet(); toast(COPY.glint); });
  });
}

function showEnd() {
  sheet(`<div class="kicker">${COPY.end.kicker}</div><h1>${COPY.end.title(cleared())}</h1><p>${COPY.end.body(hiddenEls.filter((h) => h.found && h.kind === 'gem').length)}</p>
    <button class="btn primary" id="remind">${COPY.end.remind}</button><button class="btn ghost" id="again">${COPY.end.again}</button>`, (s) => {
    s.querySelector('#remind').addEventListener('click', () => { closeSheet(); toast('(The reminder picker opens here)'); });
    s.querySelector('#again').addEventListener('click', () => { closeSheet(); reset(); });
  });
}

// Opens straight on the map (no intro or location ask), in a small clearing around you.
function reset() {
  grid = new Uint8Array(GX * GY);
  fogMask.reset();
  hiddenEls.forEach((h) => { h.found = false; h.g.classList.remove('found'); });
  clearAt(START[0], START[1], TRAIL_R);
  drawGlints();
  startDay(0);
}

$('resetBtn').addEventListener('click', () => reset());
$('card').querySelector('.recenter')?.addEventListener('click', () => toast(COPY.recentered));
// Esc or a tap outside the card closes a sheet
const closable = () => !$('sheet').hidden;
$('sheet').addEventListener('click', (e) => { if (e.target.id === 'sheet' && closable()) $('sheet').querySelector('.btn.primary')?.click(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && closable()) $('sheet').querySelector('.btn.primary')?.click(); });

(function frame() {
  const sw = live.querySelector('.zone .sweep');
  if (sw) sw.setAttribute('transform', `rotate(${-((performance.now() / 12) % 360)})`);
  drawFog();
  requestAnimationFrame(frame);
})();

if (APP) {
  document.body.classList.add('app-exact');
  $('tipBtn').innerHTML = APP_ICONS.info;
  $('tipBtn').setAttribute('aria-label', APP_COPY.tip);
  $('tipBtn').addEventListener('click', () => toast(state.indoor ? COPY.hint.indoor : COPY.hint.walk));
}
$('lookSlot').innerHTML = lookPicker();
$('lookSlot').querySelector('select').addEventListener('change', (e) => setLook(e.target.value));
mountRail({
  screen: 'story',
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
document.body.dataset.look = look;
paintLayer();
sizeFog();
reset();
