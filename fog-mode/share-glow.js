// The Glowing Streets share picture. Used by the plan's share screen and looks A to A3 on the Share tab.
// Two views of the same week: 'new' (streets cleared for the first time) and 'all' (everywhere walked, as a heatmap).
// The walk is always zoomed to fit: every street ends inside the picture, clear of the edges and the words.

const W = 342;
const H = 440;
const PX = 3; // canvas pixels per point
const INK = '#0e0a22';
const AMETHYST = '#b36bff';
const SOFT = '#d2b0ff'; // thick lines in pure white overpower the blocks
const GRID_X = [-60, 0, 60, 120, 180, 240, 300, 360, 420];
const GRID_Y = [-70, 0, 60, 130, 250, 330, 440, 560];

// One street is one side of one block: x0, y0, x1, y1, times walked, new this week.
const STREETS = [
  [120, 60, 180, 60, 1, true], [120, 60, 120, 130, 1, true], [180, 60, 180, 130, 2, true], [180, 130, 180, 250, 3, true], [180, 250, 180, 330, 1, true],
  [240, 60, 240, 130, 1, true], [240, 130, 240, 250, 2, true],
  [60, 130, 120, 130, 4, true], [120, 130, 180, 130, 5, true], [180, 130, 240, 130, 5, true], [240, 130, 300, 130, 4, true],
  [120, 250, 180, 250, 1, true], [180, 250, 240, 250, 3, true], [240, 250, 300, 250, 3, true],
  [0, 130, 60, 130, 3, false], [60, 60, 60, 130, 2, false], [60, 60, 120, 60, 1, false], [60, 130, 60, 250, 1, false],
  [120, 130, 120, 250, 1, false], [300, 130, 300, 250, 4, false], [300, 250, 342, 250, 2, false],
];
const BLOCKS = [[180, 130, 240, 250], [120, 60, 180, 130]]; // the blocks with all four sides new
const BLOCK_FILL = 'rgba(179,107,255,.55)';
const HEAT = ['#6f3fe0', '#b45cff', '#ff6bb0', '#ffab5e', '#fff0b8']; // walked once ... walked most
const HOME = [84, 290, 64];
// Thick lines stop short of home with round ends; a fade looks like a bite taken out of them.
const THICK_ENDS = { '60,250': [60, 222], '120,250': { v: [120, 222], h: [152, 250] } };
const FIT = [32, 62, 310, 286]; // where it may sit: centred between the top edge and the words at y 348
const GRID_FADE = [200, 340]; // the grid is gone before the words start
// Each pass: width, colour, glow
const THIN = [[9, 'rgba(179,107,255,.5)', 26], [6, AMETHYST, 12], [3, '#fff', 4]];
const THICK = [[21, 'rgba(179,107,255,.5)', 26], [18, AMETHYST, 12], [13, SOFT, 4]]; // as wide as the Poster look
// Heat passes: width, strength, glow
const HEAT_THIN = [[6, 1, 30], [6, 1, 10]];
const HEAT_THICK = [[13, 1, 30], [13, 1, 10]];

function trimmed([x0, y0, x1, y1, heat], thick) {
  const end = (x, y) => {
    const e = thick && THICK_ENDS[`${x},${y}`];
    if (!e) return [x, y];
    return Array.isArray(e) ? e : x0 === x1 ? e.v : e.h;
  };
  return { a: end(x0, y0), b: end(x1, y1), from: `${x0},${y0}`, to: `${x1},${y1}`, heat };
}
const mix = (level) => {
  const i = Math.min(HEAT.length - 2, Math.max(0, Math.floor(level - 1)));
  const t = level - 1 - i;
  const rgb = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
  const [p, q] = [rgb(HEAT[i]), rgb(HEAT[i + 1])];
  return `rgb(${p.map((v, k) => Math.round(v + (q[k] - v) * t)).join(',')})`;
};

function drawNew(l, streets, thick) {
  l.fillStyle = BLOCK_FILL;
  for (const [a, b, c, d] of BLOCKS) l.fillRect(a, b, c - a, d - b);
  l.beginPath();
  for (const s of streets) { l.moveTo(...s.a); l.lineTo(...s.b); }
  for (const [width, color, blur] of thick ? THICK : THIN) {
    l.lineWidth = width; l.strokeStyle = color; l.shadowColor = AMETHYST; l.shadowBlur = blur * PX;
    l.stroke();
  }
}
// Heat spills from busy streets into quiet ones, so it reads as heat and not as separate sticks.
function drawHeat(l, streets, thick) {
  const corner = {};
  for (const s of streets) for (const k of [s.from, s.to]) (corner[k] ||= []).push(s.heat);
  const at = (k) => Math.max(...corner[k]); // busy roads stay hot straight through a crossing
  const cool = [...streets].sort((p, q) => p.heat - q.heat);
  for (const [width, strength, blur] of thick ? HEAT_THICK : HEAT_THIN) {
    l.globalAlpha = strength;
    for (const s of cool) {
      const flow = l.createLinearGradient(...s.a, ...s.b);
      flow.addColorStop(0, mix(at(s.from))); flow.addColorStop(0.35, mix(s.heat)); flow.addColorStop(0.65, mix(s.heat)); flow.addColorStop(1, mix(at(s.to)));
      l.beginPath(); l.moveTo(...s.a); l.lineTo(...s.b);
      l.lineWidth = width; l.strokeStyle = flow; l.shadowColor = mix(s.heat); l.shadowBlur = blur * PX;
      l.stroke();
    }
  }
  l.globalAlpha = 1;
}
function hideHome(l) {
  l.shadowBlur = 0;
  l.globalCompositeOperation = 'destination-out';
  const [hx, hy, r] = HOME;
  const hide = l.createRadialGradient(hx, hy, r * 0.8, hx, hy, r * 1.2);
  hide.addColorStop(0, '#000'); hide.addColorStop(1, 'transparent');
  l.fillStyle = hide; l.fillRect(-200, -200, 900, 1100);
}

export function paintGlow(canvas, { grid = true, thick = false, view = 'new' } = {}) {
  canvas.width = W * PX; canvas.height = H * PX;
  const g = canvas.getContext('2d');
  g.scale(PX, PX);
  g.fillStyle = INK; g.fillRect(0, 0, W, H);
  const haze = g.createRadialGradient(180, 160, 0, 180, 160, 260);
  haze.addColorStop(0, 'rgba(110,60,200,.42)'); haze.addColorStop(1, 'transparent');
  g.fillStyle = haze; g.fillRect(0, 0, W, H);

  const shown = STREETS.filter((s) => view === 'all' || s[5]);
  const xs = shown.flatMap((s) => [s[0], s[2]]);
  const ys = shown.flatMap((s) => [s[1], s[3]]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const [fx0, fy0, fx1, fy1] = FIT;
  const k = Math.min((fx1 - fx0) / (x1 - x0), (fy1 - fy0) / (y1 - y0));
  const place = (c) => { c.translate((fx0 + fx1) / 2, (fy0 + fy1) / 2); c.scale(k, k); c.translate(-(x0 + x1) / 2, -(y0 + y1) / 2); };

  if (grid) {
    g.save();
    place(g);
    g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1.5;
    g.beginPath();
    for (const x of GRID_X) { g.moveTo(x, -200); g.lineTo(x, 700); }
    for (const y of GRID_Y) { g.moveTo(-200, y); g.lineTo(600, y); }
    g.stroke();
    g.restore();
    const fade = g.createLinearGradient(0, GRID_FADE[0], 0, GRID_FADE[1]);
    fade.addColorStop(0, 'rgba(14,10,34,0)'); fade.addColorStop(1, INK);
    g.fillStyle = fade; g.fillRect(0, GRID_FADE[0], W, H);
  }

  const lit = document.createElement('canvas');
  lit.width = canvas.width; lit.height = canvas.height;
  const l = lit.getContext('2d');
  l.scale(PX, PX);
  place(l);
  l.lineCap = l.lineJoin = 'round';
  const streets = shown.map((s) => trimmed(s, thick));
  if (view === 'all') drawHeat(l, streets, thick); else drawNew(l, streets, thick);
  if (!thick) hideHome(l);
  g.drawImage(lit, 0, 0, W, H);
}
