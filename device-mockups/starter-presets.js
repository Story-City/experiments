export const BG_IMAGE_URL = 'img/bg-blue-violet.webp';

// Positions are in the pixels of a 1024 x 317 row of seven iPhone frames, so the captions keep the places they had in the original drawing.
const PIC = { w: 1024, h: 317 };
const FRAMES = 7;
const FRAME_ASPECT = 1320 / 2868;
const VIEW_H = 2.6;
const TARGET_Y = 1.2;
const CAMERA_RISE = 2.4;
const LENS = 12;
const PHONE_H = 1.5;
const CAPTION_BLUE = '#4fd0ff';

const round = (v) => Math.round(v * 1000) / 1000;
const worldX = (px) => round(((px - PIC.w / 2) / PIC.h) * VIEW_H);
const worldY = (py) => round(TARGET_Y + ((PIC.h / 2 - py) / PIC.h) * VIEW_H);

const phone = ({ x, bottom, height, rot, z = 0, finish = 'black', holos = [], ...spec }) => ({
  finish, model: 'iphone15pro', imageName: null, hidden: false, holos, rot,
  x: worldX(x), z, lift: Math.max(0, worldY(bottom)), scale: round((height * VIEW_H) / PHONE_H), ...spec,
});
const caption = (content, x, y) => ({
  content, size: 0.076, depth: 0.005, thickness: 0.001, spacing: 0, lineSpacing: 1.5,
  x: worldX(x), y: worldY(y), z: 0.5, rot: { x: 0, y: 0, z: 0 },
  color: '#ffffff', accent: CAPTION_BLUE, glow: 0, glowColor: '#00c2ff', hidden: false, phoneIndex: -1,
});
const image = ({ x, y, ...spec }) => ({ x: worldX(x), y: worldY(y), hidden: false, transparency: 0, corners: 0.06, ...spec });

const cameraDistance = (VIEW_H * FRAME_ASPECT * FRAMES) / (2 * Math.tan((LENS * Math.PI) / 360));

export const BUILT_IN_PRESETS = [{
  key: 'builtin-story-row', builtIn: true, name: 'Story row', thumb: 'img/preset-story-row.webp',
  scene: {
    size: 'iphone', bg: 'bg1', hazeStrength: 1, customTop: '#241b46', customBottom: '#170c35', frames: FRAMES, fov: LENS,
    shadow: { opacity: 0.45, softness: 12, turn: 32, height: 60, brightness: 2.1 },
    camera: [0, TARGET_Y + CAMERA_RISE, round(cameraDistance)], target: [0, TARGET_Y, 0],
    phones: [
      phone({ preset: 'screen-chat', x: 88, bottom: 299, height: 0.62, rot: { x: -8, y: 20, z: 4 }, z: 0.3 }),
      phone({ preset: 'screen-route', x: 176, bottom: 258, height: 0.57, rot: { x: -12, y: -26, z: -4 }, z: -0.4, finish: 'natural' }),
      phone({
        preset: 'screen-hunt', x: 350, bottom: 292, height: 0.56, rot: { x: -48, y: 24, z: -6 },
        holos: [{ visual: 'guide', tilt: 48, size: 0.7, out: 0.12, y: 0.12 }],
      }),
      phone({ preset: 'cover-wall', x: 512, bottom: 130, height: 0.98, rot: { x: 14, y: -20, z: -9 }, finish: 'natural' }),
      phone({
        preset: 'screen-audio', x: 666, bottom: 290, height: 0.6, rot: { x: -8, y: -28, z: 4 },
        holos: [{ visual: 'cover-tales', size: 0.66, out: 0.5, y: 0.34, x: -0.4, transparency: 6, tintAmount: 0.2, lines: 0.2 }],
      }),
      phone({ preset: 'screen-walk', x: 806, bottom: 300, height: 0.62, rot: { x: -8, y: -20, z: 10 }, z: 0.3 }),
      phone({ preset: 'screen-letter', x: 905, bottom: 224, height: 0.52, rot: { x: -14, y: 24, z: -7 }, z: -0.4, finish: 'natural' }),
    ],
    images: [
      image({ visual: 'cover-omicron', x: 474, y: 246, z: -0.2, size: 0.72, rot: { x: -6, y: 24, z: 7 } }),
      image({ visual: 'cover-alice', x: 548, y: 246, z: -0.2, size: 0.72, rot: { x: -6, y: -24, z: -7 } }),
      image({ visual: 'cover-barista', x: 511, y: 254, z: 0.2, size: 0.8, rot: { x: -6, y: 0, z: 0 } }),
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
