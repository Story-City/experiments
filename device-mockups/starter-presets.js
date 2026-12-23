// Positions are in the pixels of a 1024 x 317 row of seven iPhone frames, so the captions keep the places they had in the original drawing.
const PIC = { w: 1024, h: 317 };
const FRAMES = 7;
const FRAME_ASPECT = 1320 / 2868;
const VIEW_H = 2.6;
const TARGET_Y = 1.2;
const CAMERA_RISE = 2.4;
const LENS = 12;
const PHONE_H = 1.5;
const PHONE_BOX = [0.73, 1.5, 0.08];
const CAPTION_BLUE = '#4fd0ff';

const round = (v) => Math.round(v * 1000) / 1000;
const worldX = (px) => round(((px - PIC.w / 2) / PIC.h) * VIEW_H);
const worldY = (py) => round(TARGET_Y + ((PIC.h / 2 - py) / PIC.h) * VIEW_H);

// Row vectors of a phone's YXZ rotation, matching how the stage turns it.
function axes({ x, y, z }) {
  const [a, b, c] = [x, y, z].map((v) => (v * Math.PI) / 180);
  const [sa, ca, sb, cb, sc, cc] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b), Math.sin(c), Math.cos(c)];
  return [
    [cb * cc + sb * sa * sc, -cb * sc + sb * sa * cc, sb * ca],
    [ca * sc, ca * cc, -sa],
    [-sb * cc + cb * sa * sc, sb * sc + cb * sa * cc, cb * ca],
  ];
}

// `at` is where the hologram should appear in the picture; it still belongs to the phone and moves with it.
function hologram({ at: [px, py], out, height, ...spec }, { x, centerY, scale, rows }) {
  const dx = (worldX(px) - x) / scale, dy = (worldY(py) - centerY) / scale;
  const front = PHONE_BOX[2] / 2 + out;
  const dz = (front - rows[0][2] * dx - rows[1][2] * dy) / rows[2][2];
  const local = (i) => round(rows[0][i] * dx + rows[1][i] * dy + rows[2][i] * dz);
  return { out, size: round((height * VIEW_H) / PIC.h / scale), x: local(0), y: local(1), transparency: 8, tintAmount: 0.45, glow: 0.12, lines: 0.3, beam: 0, ...spec };
}

function phone({ x, bottom, height, rot, z = 0, finish = 'black', holos = [], ...spec }) {
  const scale = round((height * VIEW_H) / PHONE_H), lift = Math.max(0, worldY(bottom)), rows = axes(rot);
  const centerY = lift + (scale * PHONE_BOX.reduce((sum, side, i) => sum + side * Math.abs(rows[1][i]), 0)) / 2;
  const place = { x: worldX(x), centerY, scale, rows };
  return {
    finish, model: 'iphone15pro', imageName: null, hidden: false, rot, x: place.x, z, lift, scale, holos: holos.map((o) => hologram(o, place)), ...spec,
  };
}
const caption = (content, x, y) => ({
  content, size: 0.076, depth: 0.005, thickness: 0.001, spacing: 0, lineSpacing: 1.5,
  x: worldX(x), y: worldY(y), z: 0.5, rot: { x: 0, y: 0, z: 0 },
  color: '#ffffff', accent: CAPTION_BLUE, glow: 0, glowColor: '#00c2ff', hidden: false, phoneIndex: -1,
});

const cameraDistance = (VIEW_H * FRAME_ASPECT * FRAMES) / (2 * Math.tan((LENS * Math.PI) / 360));

export const BUILT_IN_PRESETS = [{
  key: 'builtin-story-row', builtIn: true, name: 'Story row', thumb: 'img/preset-story-row.webp?v=21',
  scene: {
    size: 'iphone', bg: 'bg-soft', hazeStrength: 1, customTop: '#241b46', customBottom: '#170c35', frames: FRAMES, fov: LENS,
    shadow: { opacity: 0.45, softness: 12, turn: 32, height: 60, brightness: 2.1 },
    camera: [0, TARGET_Y + CAMERA_RISE, round(cameraDistance)], target: [0, TARGET_Y, 0],
    phones: [
      phone({
        preset: 'app-chat-figure', x: 114, bottom: 296, height: 0.6, rot: { x: -8, y: 22, z: 4 }, z: 0.3,
        holos: [{ visual: 'stranger', at: [47, 236], height: 124, out: 0.3, turn: -22, tintAmount: 0.6 }],
      }),
      phone({
        preset: 'screen-route', x: 200, bottom: 258, height: 0.55, rot: { x: -12, y: -26, z: -4 }, z: -0.4, finish: 'natural',
        holos: [{ visual: 'compass', at: [256, 212], height: 80, out: 0.35, turn: 26 }],
      }),
      phone({
        preset: 'screen-hunt', x: 352, bottom: 296, height: 0.56, rot: { x: -56, y: 24, z: -6 },
        holos: [{ visual: 'mode-cards', at: [356, 176], height: 110, out: 0.5, tilt: 56, tintAmount: 0.34, lines: 0.32, transparency: 8 }],
      }),
      phone({
        preset: 'cover-wall', x: 512, bottom: 130, height: 0.98, rot: { x: 14, y: -20, z: -9 }, finish: 'natural',
        holos: [
          { visual: 'cover-frightnight', at: [466, 244], height: 88, out: 0.1, turn: 34, tintAmount: 0.3 },
          { visual: 'cover-alice', at: [558, 244], height: 88, out: 0.1, turn: 6, tintAmount: 0.3 },
          { visual: 'cover-barista', at: [512, 246], height: 104, out: 0.4, turn: 20, tintAmount: 0.2, transparency: 0 },
        ],
      }),
      phone({
        preset: 'screen-audio', x: 684, bottom: 292, height: 0.6, rot: { x: -8, y: -28, z: 4 },
        holos: [{ visual: 'cover-tales', at: [614, 172], height: 104, out: 0.45, turn: 34, tintAmount: 0.25 }],
      }),
      phone({
        preset: 'app-map-walk-unlocked', x: 822, bottom: 298, height: 0.6, rot: { x: -8, y: -20, z: 10 }, z: 0.3,
        holos: [{ visual: 'vault', at: [758, 268], height: 78, out: 0.4, turn: 20, tintAmount: 0.4 }],
      }),
      phone({
        preset: 'screen-letter', x: 916, bottom: 222, height: 0.52, rot: { x: -14, y: 24, z: -7 }, z: -0.4, finish: 'natural',
        holos: [{ visual: 'envelope', at: [978, 178], height: 84, out: 0.4, turn: -24 }],
      }),
    ],
    images: [{
      visual: 'flow-map', imageName: null, hidden: false, x: 0, y: 0.95, z: -2.2, size: 8.8,
      rot: { x: -52, y: 0, z: 0 }, transparency: 15, corners: 0, blend: 'glow',
    }],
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
