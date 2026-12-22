// Eight looks for the weekly share picture, all drawn from the same made-up week. Words live in share-copy.js.

const V = window.CACHE_V || '';
const { SHARE_COPY: C } = await import(`./share-copy.js${V}`);
const { paintGlow } = await import(`./share-glow.js${V}`);
const { LOOKS, setFogView } = await import(`./fog-looks.js${V}`);

const W = 342;
const H = 440;
const PX = 3; // canvas pixels per point
const FOG_T = 6;
const FONT = "'Darker Grotesque', system-ui, sans-serif";

const INK = '#0e0a22';
const MIDNIGHT = '#170c35';
const STARLIGHT = '#fbf7ff';
const GOLD = '#ffe08a';
const MINT = '#8af0c8';
const RIM = 'rgba(236,240,255,.95)';

/* ---------- the week: walks along a made-up street grid ---------- */
const ROAD_X = [0, 60, 120, 180, 240, 300, 342];
const ROAD_Y = [0, 60, 130, 250, 330, 440];
const WALKS = [
  [[60, 340], [60, 60], [180, 60], [180, 130], [300, 130], [300, 250], [240, 250], [240, 60]],
  [[120, 60], [120, 250], [300, 250]], [[180, 130], [180, 330]], [[0, 130], [180, 130]], [[240, 250], [342, 250]],
];
const BLOCKS = [[180, 130, 240, 250], [120, 60, 180, 130]];
const HOME = [84, 290, 64];
const OLDER = [[[0, 60], [60, 60]], [[300, 0], [300, 130]], [[180, 330], [342, 330]], [[240, 250], [240, 330]], [[120, 0], [120, 60]], [[300, 130], [342, 130]]];
// The walk without its long ends and without the home stretch, for looks that centre it as one shape.
const SHAPE = [
  [[60, 228], [60, 60], [180, 60], [180, 130], [300, 130], [300, 250], [240, 250], [240, 60]],
  [[120, 60], [120, 238]], [[138, 250], [300, 250]], [[180, 130], [180, 330]], [[24, 130], [180, 130]],
];
const SHAPE_BOX = [24, 60, 300, 330];
const CORNERS = [[60, 60], [120, 60], [180, 60], [240, 60], [24, 130], [60, 130], [120, 130], [180, 130], [240, 130], [300, 130], [60, 228], [138, 250], [180, 250], [240, 250], [300, 250], [180, 330]];
const STAR_EDGES = [[0, 1], [1, 2], [2, 7], [7, 8], [8, 9], [9, 14], [14, 13], [13, 8], [8, 3], [1, 6], [6, 11], [11, 12], [12, 13], [7, 12], [12, 15], [4, 5], [5, 6], [6, 7], [0, 5], [5, 10]];

const layer = () => {
  const c = document.createElement('canvas');
  c.width = W * PX; c.height = H * PX;
  const g = c.getContext('2d');
  g.scale(PX, PX);
  return [c, g];
};
const stamp = (g, c) => g.drawImage(c, 0, 0, W, H);
const lines = (g, paths, width) => {
  g.lineCap = g.lineJoin = 'round';
  g.lineWidth = width;
  for (const p of paths) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
};
const blocks = (g) => BLOCKS.forEach(([a, b, c, d]) => g.fillRect(a, b, c - a, d - b));
const fill = (g, style) => { g.fillStyle = style; g.fillRect(0, 0, W, H); };
const fade = (g, from, to, ...stops) => { const l = g.createLinearGradient(...from, ...to); stops.forEach(([at, c]) => l.addColorStop(at, c)); return l; };
const glowAt = (g, x, y, r, color) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, color); q.addColorStop(1, 'transparent'); fill(g, q); };
const text = (g, t, x, y, size, weight, color, align = 'left', spacing = 0) => {
  g.font = `${weight} ${size}px ${FONT}`;
  g.fillStyle = color;
  g.textAlign = align;
  g.letterSpacing = `${spacing}px`;
  g.fillText(t, x, y);
  g.letterSpacing = '0px';
};
// A repeatable "random" so every visit draws the same picture.
const seeded = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };

function cleared(width = 16, paths = WALKS) {
  const [c, g] = layer();
  g.strokeStyle = g.fillStyle = '#fff';
  lines(g, paths, width);
  blocks(g);
  g.globalCompositeOperation = 'destination-out';
  g.beginPath(); g.arc(...HOME, 0, Math.PI * 2); g.fill();
  return c;
}
function fogSheet(alpha, hole) {
  const [c, g] = layer();
  const [still, s] = layer();
  setFogView({ x: 0, y: 0, w: W, h: H });
  LOOKS.night.paint(s, FOG_T, [170, 200]);
  g.globalAlpha = alpha; stamp(g, still); g.globalAlpha = 1;
  if (!hole) return c;
  g.save(); g.shadowColor = RIM; g.shadowBlur = 6 * PX; stamp(g, hole); g.restore();
  g.globalCompositeOperation = 'destination-out'; stamp(g, hole);
  return c;
}
function tinted(mask, paint) {
  const [c, g] = layer();
  paint(g);
  g.globalCompositeOperation = 'destination-in';
  stamp(g, mask);
  return c;
}
// A street map in the live map's own colours, with no names on it.
function drawMap(g) {
  const rnd = seeded(77);
  fill(g, '#3a5068');
  for (let i = 0; i < ROAD_X.length - 1; i++) for (let j = 0; j < ROAD_Y.length - 1; j++) {
    const x = ROAD_X[i] + 6, y = ROAD_Y[j] + 6, w = ROAD_X[i + 1] - ROAD_X[i] - 12, h = ROAD_Y[j + 1] - ROAD_Y[j] - 12;
    if ((i === 3 && j === 2) || (i === 1 && j === 1)) { g.fillStyle = '#0b7a68'; g.fillRect(x - 3, y - 3, w + 6, h + 6); continue; }
    const rows = Math.max(1, Math.round(h / 36));
    for (let r = 0; r < rows; r++) {
      g.fillStyle = i === 4 && j < 2 ? '#8a72a8' : '#6f93ba';
      g.fillRect(x + rnd() * 8, y + (r * h) / rows, w - 8 - rnd() * 12, h / rows - 6);
    }
  }
  g.strokeStyle = '#8c9bb0';
  lines(g, ROAD_X.slice(1, -1).map((x) => [[x, -10], [x, H + 10]]), 5);
  lines(g, ROAD_Y.slice(1, -1).map((y) => [[-10, y], [W + 10, y]]), 5);
}
function caption(g, sub = C.cap.sub) {
  shade(g);
  words(g, sub);
}
function shade(g) {
  g.fillStyle = fade(g, [0, 270], [0, H], [0, 'rgba(14,10,34,0)'], [0.42, 'rgba(14,10,34,.9)'], [1, INK]);
  g.fillRect(0, 270, W, H - 270);
}
function words(g, sub = C.cap.sub, cap = C.cap) {
  text(g, cap.week, 20, 360, 17, 600, '#fff');
  text(g, cap.big, 20, 393, 36, 800, '#fff');
  text(g, sub, 20, 416, 17, 600, '#fff');
}
// Puts the walk's shape in the middle of a box.
function centred(g, cx, cy, k, draw) {
  const [x0, y0, x1, y1] = SHAPE_BOX;
  g.save();
  g.translate(cx, cy); g.scale(k, k); g.translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
  draw(g);
  g.restore();
}

/* ---------- the looks ---------- */
let view = 'new';
const DRAW = {
  now(g) { fill(g, INK); stamp(g, fogSheet(0.82, cleared())); caption(g); },

  glow(g, options) {
    const [c] = layer();
    paintGlow(c, { ...options, view });
    stamp(g, c);
    const cap = view === 'all' ? C.capAll : C.cap;
    words(g, cap.sub, cap);
  },

  glowOnly(g) { DRAW.glow(g, { grid: false }); },
  glowThick(g) { DRAW.glow(g, { grid: false, thick: true }); },

  map(g) { drawMap(g); stamp(g, fogSheet(0.97, cleared(22))); caption(g); },

  poster(g) {
    fill(g, STARLIGHT);
    centred(g, W / 2, 176, 0.92, (q) => {
      const ink = fade(q, [24, 60], [300, 330], [0, '#5b2bd0'], [0.55, '#2b1d5e'], [1, '#0b7a68']);
      q.strokeStyle = q.fillStyle = ink;
      blocks(q);
      lines(q, SHAPE, 13);
    });
    g.fillStyle = MIDNIGHT; g.fillRect(24, 340, W - 48, 1.5);
    text(g, C.cap.week, 24, 371, 26, 800, MIDNIGHT);
    text(g, C.poster.line, 24, 393, 17, 600, MIDNIGHT);
    text(g, C.poster.date, 24, 414, 17, 600, '#5d5280');
  },

  fresh(g) {
    fill(g, INK);
    stamp(g, fogSheet(0.82));
    const [old, o] = layer();
    o.strokeStyle = '#fff'; lines(o, OLDER, 16);
    g.globalAlpha = 0.42; stamp(g, tinted(old, (q) => fill(q, '#d9d4f5'))); g.globalAlpha = 1;
    const mask = cleared(16);
    const shine = tinted(mask, (q) => fill(q, fade(q, [0, 40], [W, 330], [0, '#fff'], [0.35, GOLD], [0.68, MINT], [1, '#fff'])));
    g.save(); g.shadowColor = 'rgba(255,224,138,.75)'; g.shadowBlur = 14 * PX; stamp(g, shine); g.restore();
    caption(g, C.cap.soFar);
  },

  stamp(g) {
    fill(g, fade(g, [0, 0], [W, H], [0, '#2b1d5e'], [1, MIDNIGHT]));
    g.save();
    g.translate(W / 2, H / 2); g.rotate(-0.05); g.translate(-W / 2, -H / 2);
    const x = 37, y = 45, w = 268, h = 350, hole = 5.5;
    const [paper, p] = layer();
    p.fillStyle = STARLIGHT; p.fillRect(x, y, w, h);
    p.globalCompositeOperation = 'destination-out';
    const nx = 16, ny = 21;
    const bite = (a, b) => { p.beginPath(); p.arc(a, b, hole, 0, Math.PI * 2); p.fill(); };
    for (let i = 0; i <= nx; i++) { bite(x + (i * w) / nx, y); bite(x + (i * w) / nx, y + h); }
    for (let j = 0; j <= ny; j++) { bite(x, y + (j * h) / ny); bite(x + w, y + (j * h) / ny); }
    g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 18 * PX; g.shadowOffsetY = 6 * PX; stamp(g, paper); g.restore();
    const ix = x + 16, iy = y + 16, iw = w - 32, ih = h - 32;
    g.save();
    g.beginPath(); g.rect(ix, iy, iw, ih); g.clip();
    fill(g, fade(g, [ix, iy], [ix + iw, iy + ih], [0, '#0f8f7c'], [0.55, '#12507f'], [1, '#3b2488']));
    centred(g, ix + iw / 2 + 4, iy + 148, 0.66, (q) => { q.strokeStyle = q.fillStyle = STARLIGHT; blocks(q); lines(q, SHAPE, 13); });
    text(g, C.stamp.city, ix + 14, iy + 27, 17, 800, STARLIGHT, 'left', 1.2);
    text(g, C.stamp.n, ix + 14, iy + ih - 32, 60, 900, STARLIGHT);
    text(g, C.stamp.unit, ix + 14, iy + ih - 14, 19, 700, STARLIGHT);
    g.restore();
    g.strokeStyle = 'rgba(23,12,53,.82)'; g.lineWidth = 2;
    const cx = x + w - 48, cy = y + h - 62;
    for (const r of [36, 29]) { g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = 'rgba(251,247,255,.88)'; if (r === 36) g.fill(); g.stroke(); }
    text(g, C.stamp.mark[0], cx, cy + 1, 16, 900, MIDNIGHT, 'center');
    text(g, C.stamp.mark[1], cx, cy + 15, 14, 800, MIDNIGHT, 'center');
    g.restore();
  },

  stars(g) {
    fill(g, fade(g, [0, 0], [0, H], [0, '#0a0720'], [0.6, '#1b1047'], [1, '#2a1a66']));
    glowAt(g, 90, 90, 200, 'rgba(0,158,255,.16)');
    glowAt(g, 270, 240, 220, 'rgba(179,107,255,.24)');
    const rnd = seeded(2026);
    for (let i = 0; i < 170; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + rnd() * 0.5})`; g.beginPath(); g.arc(rnd() * W, rnd() * 332, 0.4 + rnd() * 0.8, 0, Math.PI * 2); g.fill(); }
    g.save();
    g.translate(W / 2, 176); g.rotate(-0.24); g.scale(0.94, 0.94); g.translate(-162, -186);
    // Real star patterns are never on a grid, so each corner drifts a little.
    const pts = CORNERS.map(([x, y]) => [x + (rnd() - 0.5) * 20, y + (rnd() - 0.5) * 20]);
    g.fillStyle = 'rgba(179,107,255,.2)';
    for (const quad of [[7, 8, 13, 12], [1, 2, 7, 6]]) { g.beginPath(); quad.forEach((k, i) => (i ? g.lineTo(...pts[k]) : g.moveTo(...pts[k]))); g.fill(); }
    g.strokeStyle = 'rgba(214,196,255,.7)';
    lines(g, STAR_EDGES.map(([a, b]) => [pts[a], pts[b]]), 1.2);
    pts.forEach(([x, y], i) => {
      const r = i % 5 === 1 ? 9 : 5.5;
      g.save(); g.shadowColor = '#c49bff'; g.shadowBlur = 12 * PX; g.fillStyle = '#fff';
      g.beginPath();
      for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, q = k % 2 ? r * 0.26 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
      g.closePath(); g.fill(); g.restore();
    });
    g.restore();
    text(g, C.cap.week, W / 2, 360, 17, 600, '#fff', 'center');
    text(g, C.cap.big, W / 2, 393, 36, 800, '#fff', 'center');
    text(g, C.cap.sub, W / 2, 416, 17, 600, '#fff', 'center');
  },

  number(g) {
    drawMap(g);
    const [hole, q] = layer();
    text(q, C.number.n, W / 2 - 6, 292, 350, 900, '#fff', 'center', -12);
    stamp(g, fogSheet(0.97, hole));
    text(g, C.number.unit, W / 2, 372, 30, 800, '#fff', 'center');
    text(g, C.number.city, W / 2, 402, 17, 600, '#fff', 'center');
  },

  book(g) {
    fill(g, fade(g, [0, 0], [W, H], [0, '#0c4a41'], [0.6, '#083832'], [1, '#052722']));
    const rnd = seeded(9);
    for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.05)'; g.fillRect(rnd() * W, rnd() * H, 2.5, 0.8); }
    g.fillStyle = fade(g, [0, 0], [30, 0], [0, 'rgba(0,0,0,.5)'], [0.55, 'rgba(0,0,0,.12)'], [0.7, 'rgba(255,255,255,.14)'], [0.82, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,0)']);
    g.fillRect(0, 0, 30, H);
    const foil = fade(g, [40, 20], [320, 420], [0, '#fff3c9'], [0.3, '#e2b84f'], [0.55, '#fff0bd'], [0.8, '#c99a35'], [1, '#ffe9a8']);
    g.strokeStyle = foil;
    const bx = 44, by = 20, bw = W - 64, bh = H - 40;
    g.lineWidth = 2; g.strokeRect(bx, by, bw, bh);
    g.lineWidth = 1; g.strokeRect(bx + 6, by + 6, bw - 12, bh - 12);
    const mid = bx + bw / 2;
    text(g, C.book.title[0], mid, 72, 24, 700, foil, 'center');
    text(g, C.book.title[1], mid, 104, 35, 800, foil, 'center');
    centred(g, mid + 2, 246, 0.76, (q) => {
      q.strokeStyle = q.fillStyle = fade(q, [24, 60], [300, 330], [0, '#fff3c9'], [0.35, '#e2b84f'], [0.6, '#fff0bd'], [1, '#c99a35']);
      blocks(q); lines(q, SHAPE, 9);
    });
    text(g, C.book.by, mid, 396, 19, 700, foil, 'center');
  },
};

const $ = (id) => document.getElementById(id);
$('kicker').textContent = C.kicker;
$('title').textContent = C.title;
$('lead').textContent = C.lead;
await Promise.all([600, 700, 800, 900].map((w) => document.fonts.load(`${w} 40px 'Darker Grotesque'`))).catch(() => {});
for (const [id, [letter, name, what]] of [...Object.entries(C.looks), ['now', C.now]]) {
  const f = document.createElement('figure');
  f.dataset.look = id;
  const [c, g] = layer();
  DRAW[id](g);
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', `${name}: ${C.cap.big} ${C.cap.sub}`);
  f.innerHTML = `<figcaption><b><i>${letter}</i>${name}</b><span>${what}</span></figcaption>`;
  f.prepend(c);
  $('looks').append(f);
}

const VIEW_LOOKS = ['glow', 'glowOnly', 'glowThick'];
$('showLabel').textContent = C.show.label;
$('showHint').textContent = C.show.hint;
$('show').innerHTML = ['new', 'all'].map((v) => `<button type="button" data-view="${v}" aria-pressed="${v === view}">${C.show[v]}</button>`).join('');
$('show').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  view = b.dataset.view;
  $('show').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  const cap = view === 'all' ? C.capAll : C.cap;
  for (const id of VIEW_LOOKS) {
    const [c, g] = layer();
    DRAW[id](g);
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', `${C.looks[id][1]}: ${cap.big} ${cap.sub}`);
    document.querySelector(`[data-look="${id}"] canvas`).replaceWith(c);
  }
});
