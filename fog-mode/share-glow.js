// The Glowing Streets share picture. Used by the plan's share screen and look A on the Share tab.
// The shape is the real one: the week's walks go through the map's own fog clearing (fog-mask.js) at the map's own
// width, so the picture shows exactly what cleared, whole blocks included.
// Three views of the same week: 'new' (fog cleared for the first time), 'all' (everywhere walked, in purple) and
// 'heat' (everywhere walked, coloured by how often).

const { createFogMask, EDGES } = await import(`./fog-mask.js${window.CACHE_V || ''}`);

const W = 342;
const H = 440;
const PX = 3; // canvas pixels per point
const INK = '#0e0a22';
const AMETHYST = '#b36bff';
const STREET = '#a45ff0';
const FULL_BLOCK = '#dcbfff';
const EDGE_LIGHT = '#e4d0ff';
const HEAT = ['#6f3fe0', '#b45cff', '#ff6bb0', '#ffab5e', '#fff0b8']; // walked once ... walked most
const HEAT_BLOCK = '#3b2390'; // inside a cleared block: clear, but not walked

const CLEAR_R = 20; // the map's path width: 25 m each side
const BAND = CLEAR_R * (1 + EDGES.soft) / 2; // where the cleared edge falls, each side of the street
const STAMP_EVERY = 3;
const OFF = 4000;
const RES = 2;
const MAP = 1.4; // the week below is drawn small; this brings its blocks to the map's scale
const m = (v) => v * MAP;
const XS = [-60, 0, 60, 120, 180, 240, 300, 342, 420].map(m);
const YS = [-10, 60, 130, 250, 330, 400].map(m);
const WORLD = { x: m(-60), y: m(-10), w: m(480), h: m(410) };
const HOME = [84, 290, 78].map(m); // nothing walked in here is ever drawn

// One street is one side of one block: x0, y0, x1, y1, times walked, new this week.
const STREETS = [
  [120, 60, 180, 60, 1, true], [120, 60, 120, 130, 1, true], [180, 60, 180, 130, 2, true], [180, 130, 180, 250, 3, true], [180, 250, 180, 330, 1, true],
  [240, 60, 240, 130, 1, true], [240, 130, 240, 250, 2, true],
  [60, 130, 120, 130, 4, true], [120, 130, 180, 130, 5, true], [180, 130, 240, 130, 5, true], [240, 130, 300, 130, 4, true],
  [120, 250, 180, 250, 1, true], [180, 250, 240, 250, 3, true], [240, 250, 300, 250, 3, true],
  [0, 130, 60, 130, 3, false], [60, 60, 60, 130, 2, false], [60, 60, 120, 60, 1, false], [60, 130, 60, 250, 1, false],
  [120, 130, 120, 250, 1, false], [300, 130, 300, 250, 4, false], [300, 250, 342, 250, 2, false],
].map(([x0, y0, x1, y1, heat, fresh]) => ({ a: [m(x0), m(y0)], b: [m(x1), m(y1)], heat, fresh }));
const FIT = [32, 62, 310, 286]; // where it may sit: centred between the top edge and the words at y 348

const sheet = (w, h, scale) => {
  const c = document.createElement('canvas');
  c.width = Math.round(w * scale); c.height = Math.round(h * scale);
  return c;
};
const mix = (level) => {
  const i = Math.min(HEAT.length - 2, Math.max(0, Math.floor(level - 1)));
  const t = level - 1 - i;
  const rgb = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
  const [p, q] = [rgb(HEAT[i]), rgb(HEAT[i + 1])];
  return `rgb(${p.map((v, k) => Math.round(v + (q[k] - v) * t)).join(',')})`;
};

// Walks the streets on the map and hands back the cleared fog and the blocks that closed.
function clearFog(streets) {
  const mask = sheet(WORLD.w, WORLD.h, RES);
  const blocks = [];
  const fog = createFogMask(mask, RES, { ox: WORLD.x, oy: WORLD.y, xs: XS, ys: YS, onBlock: (...b) => blocks.push(b) });
  fog.setEdge(EDGES.crisp);
  for (const { a, b } of streets) {
    const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / STAMP_EVERY);
    for (let i = 0; i <= steps; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / steps;
      const y = a[1] + ((b[1] - a[1]) * i) / steps;
      if (Math.hypot(x - HOME[0], y - HOME[1]) > HOME[2]) fog.stamp(x, y, CLEAR_R);
    }
  }
  fog.sync();
  return { mask, blocks };
}

function colourPurple(c, blocks) {
  c.fillStyle = STREET; c.fillRect(WORLD.x, WORLD.y, WORLD.w, WORLD.h);
  // A soft glow from the middle: the cleared shape stays one piece, with its full blocks brighter.
  // The block itself is drawn off the sheet, so only its blurred shadow lands here.
  c.fillStyle = FULL_BLOCK; c.shadowColor = FULL_BLOCK; c.shadowBlur = BAND * 1.6 * RES; c.shadowOffsetX = OFF * RES;
  for (const [x0, y0, x1, y1] of blocks) c.fillRect(x0 + BAND - OFF, y0 + BAND, x1 - x0 - BAND * 2, y1 - y0 - BAND * 2);
  c.shadowOffsetX = 0;
  c.shadowBlur = 0;
}
// Heat spills from busy streets into quiet ones, so it reads as heat and not as separate sticks.
function colourHeat(c, streets) {
  c.fillStyle = HEAT_BLOCK; c.fillRect(WORLD.x, WORLD.y, WORLD.w, WORLD.h);
  const corner = {};
  for (const s of streets) for (const k of [s.a, s.b]) corner[k] = Math.max(corner[k] || 0, s.heat);
  c.lineCap = 'round';
  c.lineWidth = BAND * 2 + 1;
  for (const s of [...streets].sort((p, q) => p.heat - q.heat)) {
    const flow = c.createLinearGradient(...s.a, ...s.b);
    flow.addColorStop(0, mix(corner[s.a])); flow.addColorStop(0.4, mix(s.heat)); flow.addColorStop(0.6, mix(s.heat)); flow.addColorStop(1, mix(corner[s.b]));
    c.beginPath(); c.moveTo(...s.a); c.lineTo(...s.b);
    c.strokeStyle = flow; c.stroke();
  }
}

export function paintGlow(canvas, { view = 'new' } = {}) {
  const heat = view === 'heat';
  const streets = STREETS.filter((s) => view !== 'new' || s.fresh);
  const { mask, blocks } = clearFog(streets);

  const lit = sheet(WORLD.w, WORLD.h, RES);
  const c = lit.getContext('2d');
  c.scale(RES, RES); c.translate(-WORLD.x, -WORLD.y);
  if (heat) colourHeat(c, streets); else colourPurple(c, blocks);
  c.globalCompositeOperation = 'destination-in';
  c.drawImage(mask, WORLD.x, WORLD.y, WORLD.w, WORLD.h);

  canvas.width = W * PX; canvas.height = H * PX;
  const g = canvas.getContext('2d');
  g.scale(PX, PX);
  g.fillStyle = INK; g.fillRect(0, 0, W, H);
  const haze = g.createRadialGradient(180, 160, 0, 180, 160, 260);
  haze.addColorStop(0, 'rgba(110,60,200,.42)'); haze.addColorStop(1, 'transparent');
  g.fillStyle = haze; g.fillRect(0, 0, W, H);

  const xs = streets.flatMap((s) => [s.a[0], s.b[0]]);
  const ys = streets.flatMap((s) => [s.a[1], s.b[1]]);
  const [x0, x1] = [Math.min(...xs) - BAND, Math.max(...xs) + BAND];
  const [y0, y1] = [Math.min(...ys) - BAND, Math.max(...ys) + BAND];
  const [fx0, fy0, fx1, fy1] = FIT;
  const k = Math.min((fx1 - fx0) / (x1 - x0), (fy1 - fy0) / (y1 - y0));
  g.translate((fx0 + fx1) / 2, (fy0 + fy1) / 2); g.scale(k, k); g.translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
  const put = (sheetToDraw) => g.drawImage(sheetToDraw, WORLD.x, WORLD.y, WORLD.w, WORLD.h);
  g.save();
  g.imageSmoothingQuality = 'high';
  g.shadowColor = heat ? 'rgba(180,92,255,.8)' : AMETHYST; g.shadowBlur = 18 * PX;
  put(lit);
  g.shadowColor = EDGE_LIGHT; g.shadowBlur = heat ? 0 : 3 * PX;
  put(lit);
  g.restore();
}
