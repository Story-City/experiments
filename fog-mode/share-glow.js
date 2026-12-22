// The Glowing Streets share picture. Used by the plan's share screen and look A on the Share tab.
// The walk is always zoomed to fit: every street ends inside the picture, clear of the edges and the words.

const W = 342;
const H = 440;
const PX = 3; // canvas pixels per point
const INK = '#0e0a22';
const AMETHYST = '#b36bff';
const GRID_X = [-60, 0, 60, 120, 180, 240, 300, 360, 420];
const GRID_Y = [-70, 0, 60, 130, 250, 330, 440, 560];
const WALKS = [
  [[60, 330], [60, 60], [180, 60], [180, 330]], [[0, 130], [300, 130], [300, 250]],
  [[120, 60], [120, 250], [342, 250]], [[240, 60], [240, 250]],
];
const BLOCKS = [[180, 130, 240, 250], [120, 60, 180, 130]];
const BLOCK_FILL = 'rgba(179,107,255,.55)';
const HOME = [84, 290, 64];
const WALK_BOX = [0, 60, 342, 330]; // left, top, right, bottom of everything walked
const FIT = [32, 44, 310, 268]; // where it may sit in the picture
const PASSES = [[9, 'rgba(179,107,255,.5)', 26], [6, AMETHYST, 12], [3, '#fff', 4]]; // width, colour, glow

function trace(g, paths) {
  g.beginPath();
  for (const p of paths) p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
}

export function paintGlow(canvas, { grid = true } = {}) {
  canvas.width = W * PX; canvas.height = H * PX;
  const g = canvas.getContext('2d');
  g.scale(PX, PX);
  g.fillStyle = INK; g.fillRect(0, 0, W, H);
  const haze = g.createRadialGradient(180, 160, 0, 180, 160, 260);
  haze.addColorStop(0, 'rgba(110,60,200,.42)'); haze.addColorStop(1, 'transparent');
  g.fillStyle = haze; g.fillRect(0, 0, W, H);

  const [x0, y0, x1, y1] = WALK_BOX;
  const [fx0, fy0, fx1, fy1] = FIT;
  const k = Math.min((fx1 - fx0) / (x1 - x0), (fy1 - fy0) / (y1 - y0));
  const place = (c) => { c.translate((fx0 + fx1) / 2, (fy0 + fy1) / 2); c.scale(k, k); c.translate(-(x0 + x1) / 2, -(y0 + y1) / 2); };

  if (grid) {
    g.save();
    place(g);
    g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1.5;
    trace(g, [...GRID_X.map((x) => [[x, -200], [x, 700]]), ...GRID_Y.map((y) => [[-200, y], [600, y]])]);
    g.stroke();
    g.restore();
  }

  const lit = document.createElement('canvas');
  lit.width = canvas.width; lit.height = canvas.height;
  const l = lit.getContext('2d');
  l.scale(PX, PX);
  place(l);
  l.fillStyle = BLOCK_FILL;
  for (const [a, b, c, d] of BLOCKS) l.fillRect(a, b, c - a, d - b);
  l.lineCap = l.lineJoin = 'round';
  trace(l, WALKS);
  for (const [width, color, blur] of PASSES) {
    l.lineWidth = width; l.strokeStyle = color; l.shadowColor = AMETHYST; l.shadowBlur = blur * PX;
    l.stroke();
  }
  l.shadowBlur = 0;
  l.globalCompositeOperation = 'destination-out';
  const [hx, hy, r] = HOME;
  const hide = l.createRadialGradient(hx, hy, r * 0.8, hx, hy, r * 1.2);
  hide.addColorStop(0, '#000'); hide.addColorStop(1, 'transparent');
  l.fillStyle = hide; l.fillRect(-200, -200, 900, 1100);
  g.drawImage(lit, 0, 0, W, H);
}
