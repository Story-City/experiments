// "First sketch": a seven-frame store row measured from a 1024 × 317 px picture. All positions below are in that picture's pixels.
const PIC = { w: 1024, h: 317 };
const FRAMES = 7;
const VIEW_H = 2.6;
const CAMERA_Y = 1.5;
const LENS = 12;
const FRAME_ASPECT = 1320 / 2868;
const PHONE_BOX = { w: 0.73, h: 1.5, r: 0.11 };
const DEG = Math.PI / 180;

const CAPTION_BLUE = '#1a95f5';
const PATH_BLUE = '#1a8fe8';
const FLAG_ORANGE = '#f5823a';
const ART_WALL = 'screens/cover-wall.webp';

const round = (v) => Math.round(v * 1000) / 1000;
const worldX = (px) => round(((px - PIC.w / 2) / PIC.h) * VIEW_H);
const worldY = (py) => round(CAMERA_Y + ((PIC.h / 2 - py) / PIC.h) * VIEW_H);

function phone({ preset, x, y, height, roll, z = 0 }) {
  const scale = round(((height / PIC.h) * VIEW_H) / PHONE_BOX.h);
  const a = Math.abs(roll) * DEG;
  const { w, h, r } = PHONE_BOX;
  const reach = ((h / 2 - r) * Math.cos(a) + (w / 2 - r) * Math.sin(a) + r) * scale;
  return {
    finish: 'black', model: 'iphone15pro', preset, imageName: null, hidden: false, holos: [], edgeGlow: 0.5,
    rot: { x: 0, y: 0, z: roll }, x: worldX(x), z, lift: Math.max(0, round(worldY(y) - reach)), scale,
  };
}

const caption = (content, x, y) => ({
  content, size: 0.076, depth: 0.005, thickness: 0.001, spacing: 0, lineSpacing: 1.5,
  x: worldX(x), y: worldY(y), z: 0.05, rot: { x: 0, y: 0, z: 0 },
  color: '#ffffff', accent: CAPTION_BLUE, glow: 0, glowColor: '#00c2ff', hidden: false, phoneIndex: -1,
});

const cameraDistance = (VIEW_H * FRAME_ASPECT * FRAMES) / (2 * Math.tan((LENS * DEG) / 2));

export const BUILT_IN_PRESETS = [{
  key: 'builtin-first-sketch', builtIn: true, name: 'First sketch', thumb: 'img/preset-first-sketch.webp',
  scene: {
    size: 'iphone', bg: 'sketch', hazeStrength: 1, customTop: '#241b46', customBottom: '#170c35', frames: FRAMES, fov: LENS,
    shadow: { opacity: 0, softness: 12, turn: 32, height: 60, brightness: 2.1 },
    camera: [0, CAMERA_Y, round(cameraDistance)], target: [0, CAMERA_Y, 0],
    phones: [
      phone({ preset: 'screen-chat', x: 131, y: 195.5, height: 219, roll: 7.2 }),
      phone({ preset: 'screen-route', x: 263.5, y: 196.5, height: 184, roll: -7.8 }),
      phone({ preset: 'screen-hunt', x: 358, y: 226, height: 184, roll: -8.2, z: 0.15 }),
      phone({ preset: 'screen-audio', x: 658, y: 190, height: 211, roll: 0 }),
      phone({ preset: 'screen-walk', x: 793, y: 199.5, height: 187, roll: 7.5 }),
      phone({ preset: 'screen-letter', x: 895, y: 145.5, height: 161, roll: -7.5 }),
    ],
    texts: [
      caption('A stranger texts you.\nWill you answer?', 73, 30),
      caption('Follow the map\nthrough your city.', 219.5, 30),
      caption('Walk, follow a path,\nor hunt for clues.', 365.5, 30),
      caption('100+ adventures.\nPick yours.', 511.5, 155.5),
      caption('Hear the story\nas you walk.', 658, 30),
      caption('Every street\nunlocks a chapter.', 804, 30),
      caption('Your city is\nthe game board.', 950.5, 269.5),
    ],
  },
}];

export const SKETCH_BACKGROUND = {
  id: 'sketch', label: 'First sketch path', swatch: 'linear-gradient(90deg,#14306f,#3a1c68)', base: '#1c1147',
  layers: [
    { type: 'radial', rx: .22, ry: .95, cx: 0, cy: .42, glow: true, stops: [['#123a86', 0, .8], ['#123a86', 1, 0]] },
    { type: 'radial', rx: .2, ry: .8, cx: .33, cy: .12, glow: true, stops: [['#4a1f78', 0, .75], ['#4a1f78', 1, 0]] },
    { type: 'radial', rx: .17, ry: .9, cx: .67, cy: .1, glow: true, stops: [['#0f3a80', 0, .75], ['#0f3a80', 1, 0]] },
    { type: 'radial', rx: .22, ry: .8, cx: .8, cy: .95, glow: true, stops: [['#4a1f78', 0, .65], ['#4a1f78', 1, 0]] },
    { type: 'radial', rx: .14, ry: .8, cx: .47, cy: 0, stops: [['rgba(10,5,32,.75)', 0], ['rgba(10,5,32,0)', 1]] },
    { type: 'radial', rx: .16, ry: .9, cx: 1, cy: 0, stops: [['rgba(10,5,32,.85)', 0], ['rgba(10,5,32,0)', 1]] },
    { type: 'radial', rx: .16, ry: .5, cx: 0, cy: 1, stops: [['rgba(10,5,32,.7)', 0], ['rgba(10,5,32,0)', 1]] },
    { type: 'art' },
  ],
};

const WALLS = [
  { x: 503, y: 66, w: 152, h: 96, roll: -6.5, from: 0.02, opacity: 1, fade: [[0, 1], [.55, 1], [1, 0]] },
  { x: 524, y: 250, w: 150, h: 94, roll: -6, from: 0.46, opacity: .42, fade: [[0, .1], [.35, 1], [.8, .8], [1, .2]] },
];
const START = [17.5, 295];
const FINISH = [951, 209];
const PATH = [
  START, [50, 298], [85, 280], [130, 220], [183, 139], [222, 88], [265, 68], [315, 85], [362, 133], [412, 202], [455, 252],
  [508, 274], [560, 235], [605, 162], [640, 108], [680, 72], [715, 61], [750, 70], [787, 104], [820, 145], [848, 182],
  [872, 215], [900, 231], [930, 226], FINISH,
];

let wall = null;
export function loadSketchArt(onReady) {
  const img = new Image();
  img.onload = () => { wall = img; onReady(); };
  img.src = ART_WALL;
}

function paintWall(ctx, { x, y, w, h, roll, from, opacity, fade }, k) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
  const cx = c.getContext('2d');
  cx.drawImage(wall, 0, wall.height * from, wall.width, (wall.width * h) / w, 0, 0, c.width, c.height);
  const mask = cx.createLinearGradient(0, 0, 0, c.height);
  for (const [at, a] of fade) mask.addColorStop(at, `rgba(0,0,0,${a})`);
  cx.globalCompositeOperation = 'destination-in';
  cx.fillStyle = mask;
  cx.fillRect(0, 0, c.width, c.height);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(roll * DEG);
  ctx.globalAlpha = opacity;
  ctx.drawImage(c, -w / 2, -h / 2, w, h);
  ctx.restore();
}

function disc(ctx, [x, y], r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function paintSketchArt(ctx, w, h) {
  // The camera keeps the row's width for every store size, so the art scales with the width and stays centred like the phones do.
  const k = w / PIC.w;
  ctx.save();
  ctx.translate(0, h / 2);
  ctx.scale(k, k);
  ctx.translate(0, -PIC.h / 2);

  ctx.strokeStyle = PATH_BLUE;
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.setLineDash([4.5, 4]);
  ctx.beginPath();
  ctx.moveTo(...START);
  for (let i = 0; i < PATH.length - 1; i++) {
    const a = PATH[i - 1] || PATH[i], b = PATH[i], c = PATH[i + 1], d = PATH[i + 2] || c;
    ctx.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  if (wall) for (const item of WALLS) paintWall(ctx, item, k);

  disc(ctx, START, 6.2, '#fff');
  disc(ctx, START, 4.6, PATH_BLUE);
  disc(ctx, FINISH, 9, '#fff');
  disc(ctx, FINISH, 8, FLAG_ORANGE);
  const [fx, fy] = FINISH;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(fx - 2.6, fy + 4);
  ctx.lineTo(fx - 2.6, fy - 3.6);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(fx - 2.6, fy - 3.8);
  ctx.lineTo(fx + 4, fy - 3.8);
  ctx.lineTo(fx + 2.4, fy - 1.4);
  ctx.lineTo(fx + 4, fy + 1);
  ctx.lineTo(fx - 2.6, fy + 1);
  ctx.fill();
  ctx.restore();
}
