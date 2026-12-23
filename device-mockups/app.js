import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { STORE_TARGETS, MAX_FRAMES, pad2, canvasToBytes, downloadCanvas, downloadZip } from './export-utils.js';
import { initStorePreview } from './store.js';
import {
  HOLO_VISUALS, STORY_COVERS, buildHologram, setHologramImage, updateHologram, disposeHologram, isHoloHit,
  buildText, rebuildText, updateText, disposeText,
  SCENE_IMAGES, buildSceneImage, loadSceneImage, paintSceneImage, updateSceneImage, disposeSceneImage, isImageOpaqueAt,
} from './extras.js?v=22';
import { listPresets, putPreset, deletePreset, listUploads, putUpload, getDraft, putDraft } from './presets.js?v=22';
import { BUILT_IN_PRESETS } from './starter-presets.js?v=22';

const SIZES = [
  { id: 'iphone', label: 'App Store iPhone 6.9″', w: 1320, h: 2868 },
  { id: 'play', label: 'Google Play phone', w: 1080, h: 1920 },
  { id: 'ipad', label: 'App Store iPad 13″', w: 2064, h: 2752 },
  { id: 'feature', label: 'Google Play feature graphic', w: 1024, h: 500 },
  { id: 'wide', label: 'Wide 16:9', w: 1920, h: 1080 },
  { id: 'square', label: 'Square', w: 2048, h: 2048 },
];

// Every preset is copied from the Approved UI library (experiments/approved-ui); `glow` layers scale with the glow slider.
const BRAND_ACCENT = '#00c2ff';
const PHOTO_BACKGROUNDS = [
  { id: 'bg-soft', label: 'Blue to violet, soft', url: 'img/bg-soft.webp' },
  { id: 'bg1', label: 'Blue to violet, bright', url: 'img/bg-blue-violet.webp' },
  { id: 'bg-soft-mirrored', label: 'Soft, mirrored', url: 'img/bg-soft-mirrored.webp' },
  { id: 'bg-soft-violet', label: 'Soft, more violet', url: 'img/bg-soft-violet.webp' },
  { id: 'bg-soft-teal', label: 'Soft, more teal', url: 'img/bg-soft-teal.webp' },
];
// `retired` backgrounds are no longer offered, but scenes saved with one still need it.
const BACKGROUNDS = [
  ...PHOTO_BACKGROUNDS.map((b) => ({ ...b, swatch: `center/cover url(${b.url})`, base: '#14123a', layers: [{ type: 'image', url: b.url }] })),
  {
    id: 'night', retired: true, label: 'Night + top glow', swatch: '#170c35', source: 'Page header (app.css, likes.css)',
    base: '#170c35',
    layers: [
      { type: 'radial', rx: 1.2, ry: .48, cx: .5, cy: .04, stops: [['rgba(8,3,22,.88)', 0], ['rgba(8,3,22,0)', .7]] },
      { type: 'radial', rx: .9, ry: .36, cx: .5, cy: .08, glow: true, stops: [[BRAND_ACCENT, 0, .16], [BRAND_ACCENT, .68, 0]] },
    ],
  },
  { id: 'nightsolid', retired: true, label: 'Night', swatch: '#170c35', source: '--bg', base: '#170c35' },
  { id: 'raised', retired: true, label: 'Raised', swatch: '#241b46', source: '--raised', base: '#241b46' },
  { id: 'surface', retired: true, label: 'Deep surface', swatch: '#0e0a22', source: 'surface', base: '#0e0a22' },
  {
    id: 'reveal', retired: true, label: 'Reveal panel', swatch: '#2a1f4a', source: 'reveal.css',
    layers: [{ type: 'linear', angle: 135, stops: [['#2a1f4a', 0], ['#0e0a22', .55], ['#1a1238', 1]] }],
  },
  {
    id: 'mapswitch', retired: true, label: 'Map switch', swatch: '#3a1f6e', source: 'map-mode-switch.css',
    layers: [{ type: 'linear', angle: 150, stops: [['#3a1f6e', 0], ['#0a0518', 1]] }],
  },
  {
    id: 'primary', retired: true, label: 'Primary button', swatch: '#00c2ff', source: 'Primary pill (--btn-radial-wash)',
    layers: [
      { type: 'linear', angle: 90, stops: [['#0259a1', 0], [BRAND_ACCENT, 1]] },
      { type: 'radial', rx: 2, ry: .7, cx: .5, cy: .45, glow: true, stops: [['#b36bff', 0, .41], ['#b36bff', .72, 0]] },
    ],
  },
  { id: 'none', label: 'See-through (PNG)', swatch: 'transparent' },
  { id: 'custom', label: 'Custom colours', swatch: 'linear-gradient(#241b46,#170c35)' },
];

const FINISHES = [
  { id: 'black', label: 'Black Titanium', color: '#2b2c30', metal: .88, rough: .30 },
  { id: 'natural', label: 'Natural Titanium', color: '#b8b5ad', metal: .92, rough: .26 },
  { id: 'silver', label: 'White Titanium', color: '#dedfe2', metal: .94, rough: .22 },
  { id: 'gold', label: 'Desert Gold', color: '#d4b590', metal: .93, rough: .25 },
  { id: 'blue', label: 'Blue Titanium', color: '#3b4b5e', metal: .90, rough: .28 },
  { id: 'purple', label: 'Amethyst', color: '#765aa6', metal: .90, rough: .28 },
];

const MODELS = [
  {
    id: 'iphone15pro',
    label: 'iPhone 15 Pro Max (Blender)',
    badge: 'Non-AI · Free CC-BY-4.0',
    note: 'Hand-modelled in Blender by Polyman (@Polyman_3D on Sketchfab). Free for commercial & personal use under CC BY 4.0 (rear Apple logo hidden for store compliance; see CREDITS.md).',
  },
  {
    id: 'cad',
    label: 'Studio Phone (StoryCity CAD)',
    badge: 'Non-AI · CC0 Public Domain',
    note: 'Precision multi-part CAD geometry built from public physical device specs (71.5 × 147.6 × 8.25 mm). 100% StoryCity-owned, no AI, zero attribution required anywhere.',
  },
];

const SCREEN_PRESETS = [
  { id: 'first-page', label: 'First page', url: 'screens/first-page.jpg' },
  { id: 'cover-wall', label: 'Story library wall', url: 'screens/cover-wall.webp?v=19' },
  { id: 'gems-card', label: 'Gems · Open Card', url: 'screens/gems-card.png' },
  { id: 'gems-tip', label: 'Gems · Map & Tip', url: 'screens/gems-onboard.png' },
  { id: 'screen-chat', label: 'Chat · Unknown number', url: 'screens/screen-chat.jpg' },
  { id: 'screen-letter', label: 'Chat · The letter', url: 'screens/screen-letter.jpg' },
  { id: 'screen-route', label: 'Find a route', url: 'screens/screen-route.jpg' },
  { id: 'screen-route-cards', label: 'Find a route · Route cards', url: 'screens/screen-route-cards.jpg' },
  { id: 'screen-hunt', label: 'Map · Find somewhere to hide', url: 'screens/screen-hunt.jpg' },
  { id: 'screen-walk', label: 'Map · Get to the street', url: 'screens/screen-walk.jpg' },
  { id: 'screen-audio', label: 'Audio player · Story scene', url: 'screens/screen-audio.jpg?v=19' },
  { id: 'screen-puzzle', label: 'Colour puzzle', url: 'screens/screen-puzzle.jpg' },
  { id: 'app-sample-intro', label: 'App · Somebody’s messaging you', url: 'screens/app-sample-intro.jpg' },
  { id: 'app-chat-figure', label: 'App · Chat · Figure in the hoodie', url: 'screens/app-chat-figure.jpg' },
  { id: 'app-chat-encrypted', label: 'App · Chat · Encrypted letter', url: 'screens/app-chat-encrypted.jpg' },
  { id: 'app-chat-gem-ask', label: 'App · Chat · Save as a gem', url: 'screens/app-chat-gem-ask.jpg' },
  { id: 'app-puzzle-colours', label: 'App · Colour puzzle', url: 'screens/app-puzzle-colours.jpg' },
  { id: 'app-map-walk-tip', label: 'App · Map · Walk + tip', url: 'screens/app-map-walk-tip.jpg' },
  { id: 'app-map-walk-dark', label: 'App · Map · Walk (dark)', url: 'screens/app-map-walk-dark.jpg' },
  { id: 'app-map-walk-satellite', label: 'App · Map · Walk (satellite)', url: 'screens/app-map-walk-satellite.jpg' },
  { id: 'app-map-walk-unlocked', label: 'App · Map · Chapter unlocked', url: 'screens/app-map-walk-unlocked.jpg' },
  ...STORY_COVERS,
  { id: 'placeholder', label: '[Drop screenshot]', url: null },
];

const POSES = [
  { id: 'hero-left', label: 'Hero tilt', rot: { x: -16, y: 24, z: -6 }, lift: .18 },
  { id: 'floating', label: 'Floating', rot: { x: -28, y: -22, z: 8 }, lift: .38 },
  { id: 'standing', label: 'Standing', rot: { x: 0, y: 0, z: 0 }, lift: 0 },
  { id: 'leaning', label: 'Leaning back', rot: { x: -20, y: 0, z: 0 }, lift: 0 },
  { id: 'lying', label: 'Lying flat', rot: { x: -90, y: -55, z: 0 }, lift: 0 },
];

const CAMERA_VIEWS = [
  { id: 'hero', label: 'Hero front', pos: [0, 0.92, 3.05], target: [0, 0.82, 0] },
  { id: 'angled', label: 'Angled desk', pos: [0.95, 2.0, 1.95], target: [0, 0.15, 0] },
  { id: 'top', label: 'Top down', pos: [0, 3.3, 0.01], target: [0, 0, 0] },
  { id: 'low', label: 'Low dramatic', pos: [1.55, 0.48, 2.35], target: [0, 0.72, 0] },
];

const PHONE = { w: 0.715, h: 1.476, depth: 0.068, bevel: 0.009, radius: 0.118, bezel: 0.022, screenRadius: 0.10 };
const SCREEN_ASPECT = (PHONE.w - 2 * PHONE.bezel) / (PHONE.h - 2 * PHONE.bezel);
const PLACEHOLDER_PX = { w: 660, h: 1434 };
const CLICK_SLOP_PX = 4;
const LIGHT_DISTANCE = 7;
const MAX_PHONE_X = 8;
const SHADOW_HALF_SINGLE = 4;
const CAMERA_NEAR = 0.05;
const CAMERA_FAR = 100;
const MIN_CAMERA_Y = 0.3;
const TEXT_ABOVE_PHONE = 0.18;
const TEXT_SCENE_Y = 1.95;
const PRESET_THUMB_PX = 240;
const SHADOW_HALF_MULTI = 10;
const DEG = Math.PI / 180;

// Materials in Polyman's Blender iPhone 15 Pro Max that stay untinted (glass, lenses, dark internals, screen)
const POLYMAN_LOCKED_MATS = new Set([
  'zFdeDaGNRwzccye', 'ujsvqBWRMnqdwPx', 'hUlRcbieVuIiOXG',
  'jlzuBkUzuJqgiAK', 'xNrofRCqOXXHVZt', 'pIJKfZsazmcpEiU',
]);
const POLYMAN_SCREEN_MESH = 'xXDHkMplTIDAXLN';
const POLYMAN_BACK_LOGO_MESH = 'IykfmVvLplTsTEW';

const state = {
  size: SIZES[0], // App Store iPhone 6.9″ by default
  bg: 'bg-soft',
  hazeStrength: 1,
  customTop: '#241b46',
  customBottom: '#170c35',
  frames: 1,
  fov: 28,
  shadow: { opacity: .45, softness: 12, turn: 32, height: 60, brightness: 2.1 },
  selected: 1,
  phones: [],
  texts: [],
  images: [],
  presets: [],
  uploads: [],
  sizeLayouts: {},
  presetError: '',
};

const $ = (id) => document.getElementById(id);
const stage = $('stage');
const bgCanvas = $('bg');

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
$('gl').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(state.fov, 16 / 9, CAMERA_NEAR, CAMERA_FAR);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: state.shadow.opacity }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const sun = new THREE.DirectionalLight(0xffffff, state.shadow.brightness);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { near: 0.5, far: 20 });
sun.shadow.bias = -0.0005;
scene.add(sun, sun.target);

const fillLight = new THREE.DirectionalLight(0x9ecbff, 0.65);
fillLight.position.set(-3.5, 2.2, 3.0);
scene.add(fillLight);

// GLTF + Draco loader for real Blender .glb models
const draco = new DRACOLoader();
draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/');
const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(draco);
const texLoader = new THREE.TextureLoader();

let polymanTemplatePromise = null;
function loadPolymanTemplate() {
  if (!polymanTemplatePromise) {
    polymanTemplatePromise = gltfLoader.loadAsync('models/iphone-15-pro-max.glb').then((gltf) => gltf.scene);
  }
  return polymanTemplatePromise;
}

function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function uvFromBounds(geo, flipX = false) {
  geo.computeBoundingBox();
  const b = geo.boundingBox;
  const pos = geo.attributes.position;
  const arr = new Float32Array(pos.count * 2);
  const dx = Math.max(1e-6, b.max.x - b.min.x);
  const dy = Math.max(1e-6, b.max.y - b.min.y);
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) - b.min.x) / dx;
    const v = (pos.getY(i) - b.min.y) / dy;
    arr[i * 2] = flipX ? 1 - u : u;
    arr[i * 2 + 1] = v;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(arr, 2));
  return geo;
}

// Precision StoryCity CAD phone geometry (public millimeter dimensions, multi-part rails, buttons, port, triple lens rings; 0% AI, CC0)
const CAD_GEO = (() => {
  const { w, h, depth, bevel, radius, bezel, screenRadius } = PHONE;
  const frame = new THREE.ExtrudeGeometry(roundedRect(w - 2 * bevel, h - 2 * bevel, radius - bevel), {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 8, curveSegments: 40,
  });
  frame.center();
  const screenW = w - 2 * bezel, screenH = h - 2 * bezel;
  const plateau = new THREE.ExtrudeGeometry(roundedRect(0.32, 0.33, 0.075), {
    depth: 0.010, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 4, curveSegments: 24,
  });
  const sideBtn = (len) => {
    const g = new THREE.BoxGeometry(0.010, len, 0.020);
    return g;
  };
  return {
    frame,
    frontGlass: new THREE.ShapeGeometry(roundedRect(w - 0.008, h - 0.008, radius - 0.004), 40),
    backGlass: new THREE.ShapeGeometry(roundedRect(w - 0.012, h - 0.012, radius - 0.006), 40),
    screen: uvFromBounds(new THREE.ShapeGeometry(roundedRect(screenW, screenH, screenRadius), 40)),
    island: new THREE.ShapeGeometry(roundedRect(0.182, 0.050, 0.025), 24),
    frontCam: new THREE.CircleGeometry(0.011, 20),
    plateau,
    ringOuter: new THREE.CylinderGeometry(0.062, 0.064, 0.022, 36),
    ringInner: new THREE.CylinderGeometry(0.050, 0.050, 0.024, 36),
    sapphire: new THREE.CylinderGeometry(0.022, 0.022, 0.026, 24),
    flash: new THREE.CylinderGeometry(0.022, 0.022, 0.014, 24),
    lidar: new THREE.CylinderGeometry(0.018, 0.018, 0.014, 24),
    actionBtn: sideBtn(0.055),
    volBtn: sideBtn(0.105),
    pwrBtn: sideBtn(0.145),
    usbc: new THREE.ShapeGeometry(roundedRect(0.088, 0.022, 0.011), 16),
    speakerDot: new THREE.CircleGeometry(0.006, 12),
  };
})();

const darkGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x050508, roughness: 0.08, metalness: 0.05, clearcoat: 1 });
const islandMat = new THREE.MeshBasicMaterial({ color: 0x020204 });
const frontCamMat = new THREE.MeshPhysicalMaterial({ color: 0x0f1f3d, roughness: 0.05, metalness: 0.4, clearcoat: 1 });
const lensBarrelMat = new THREE.MeshPhysicalMaterial({ color: 0x07090e, roughness: 0.12, metalness: 0.35, clearcoat: 1 });
const lensEyeMat = new THREE.MeshPhysicalMaterial({ color: 0x10294a, roughness: 0.04, metalness: 0.6, clearcoat: 1 });
const flashMat = new THREE.MeshStandardMaterial({ color: 0xf7eed7, roughness: 0.25, metalness: 0.1 });
const lidarMat = new THREE.MeshStandardMaterial({ color: 0x1c1a24, roughness: 0.3, metalness: 0.5 });

function buildCadRig(phone) {
  const finish = FINISHES.find((f) => f.id === phone.finish) || FINISHES[0];
  const railMat = new THREE.MeshPhysicalMaterial({ color: finish.color, metalness: finish.metal, roughness: finish.rough, clearcoat: 0.35 });
  const matteBackMat = new THREE.MeshPhysicalMaterial({ color: finish.color, metalness: finish.metal * 0.45, roughness: 0.52, clearcoat: 0.18 });
  const rig = new THREE.Group();
  const frontZ = PHONE.depth / 2 + PHONE.bevel;
  const screenH = PHONE.h - 2 * PHONE.bezel;

  const frame = new THREE.Mesh(CAD_GEO.frame, railMat);
  frame.castShadow = true;
  const frontGlass = new THREE.Mesh(CAD_GEO.frontGlass, darkGlassMat);
  frontGlass.position.z = frontZ + 0.0004;
  const screen = new THREE.Mesh(CAD_GEO.screen, phone.screenMat);
  screen.position.z = frontZ + 0.0009;
  const island = new THREE.Mesh(CAD_GEO.island, islandMat);
  island.position.set(0, screenH / 2 - 0.054, frontZ + 0.0014);
  const frontCam = new THREE.Mesh(CAD_GEO.frontCam, frontCamMat);
  frontCam.position.set(0.055, screenH / 2 - 0.054, frontZ + 0.0018);

  const backGlass = new THREE.Mesh(CAD_GEO.backGlass, matteBackMat);
  backGlass.rotation.y = Math.PI;
  backGlass.position.z = -frontZ - 0.0004;

  // Side buttons (left: Action + Vol Up + Vol Down; right: Side button)
  const mkBtn = (geo, x, y) => {
    const m = new THREE.Mesh(geo, railMat);
    m.position.set(x, y, 0);
    m.castShadow = true;
    return m;
  };
  const halfW = PHONE.w / 2 + 0.003;
  const btns = [
    mkBtn(CAD_GEO.actionBtn, -halfW, 0.38),
    mkBtn(CAD_GEO.volBtn, -halfW, 0.25),
    mkBtn(CAD_GEO.volBtn, -halfW, 0.11),
    mkBtn(CAD_GEO.pwrBtn, halfW, 0.21),
  ];

  // Bottom USB-C + speaker grille dots
  const bottomY = -PHONE.h / 2 - 0.0006;
  const port = new THREE.Mesh(CAD_GEO.usbc, islandMat);
  port.rotation.x = Math.PI / 2;
  port.position.set(0, bottomY, 0);
  rig.add(port);
  for (const s of [-3, -2, -1, 1, 2, 3, 4]) {
    const d = new THREE.Mesh(CAD_GEO.speakerDot, islandMat);
    d.rotation.x = Math.PI / 2;
    d.position.set((s < 0 ? -0.08 : 0.08) + s * 0.022, bottomY, 0);
    rig.add(d);
  }

  // Rear triple-camera plateau (Pro layout)
  const px = PHONE.w / 2 - 0.195, py = PHONE.h / 2 - 0.20;
  const plateau = new THREE.Mesh(CAD_GEO.plateau, darkGlassMat);
  plateau.rotation.y = Math.PI;
  plateau.position.set(px, py, -frontZ + 0.001);
  plateau.castShadow = true;
  rig.add(frame, frontGlass, screen, island, frontCam, backGlass, plateau, ...btns);

  [[-0.072, 0.078], [-0.072, -0.078], [0.072, 0.0]].forEach(([dx, dy]) => {
    const ring = new THREE.Mesh(CAD_GEO.ringOuter, railMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(px + dx, py + dy, -frontZ - 0.016);
    ring.castShadow = true;
    const barrel = new THREE.Mesh(CAD_GEO.ringInner, lensBarrelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(px + dx, py + dy, -frontZ - 0.017);
    const eye = new THREE.Mesh(CAD_GEO.sapphire, lensEyeMat);
    eye.rotation.x = Math.PI / 2;
    eye.position.set(px + dx, py + dy, -frontZ - 0.018);
    rig.add(ring, barrel, eye);
  });
  const fl = new THREE.Mesh(CAD_GEO.flash, flashMat);
  fl.rotation.x = Math.PI / 2;
  fl.position.set(px + 0.072, py + 0.085, -frontZ - 0.010);
  const li = new THREE.Mesh(CAD_GEO.lidar, lidarMat);
  li.rotation.x = Math.PI / 2;
  li.position.set(px + 0.072, py - 0.085, -frontZ - 0.010);
  rig.add(fl, li);

  phone.tintMats = [railMat, matteBackMat];
  return rig;
}

async function buildPolymanRig(phone) {
  const tpl = await loadPolymanTemplate();
  const clone = tpl.clone(true);
  const rig = new THREE.Group();
  // In Polyman's Blender export, root has scale 0.01 (~0.078 x 0.160 units) and front screen faces -Z.
  // Scaling by 9.4 gives ~0.73 x 1.50 scene units, and rotating Y by PI faces the screen +Z!
  clone.scale.multiplyScalar(9.4);
  clone.rotation.y = Math.PI;
  const tintMap = new Map();
  clone.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.name === POLYMAN_BACK_LOGO_MESH) {
      obj.visible = false; // Hide Apple trademark logo on rear glass
      return;
    }
    obj.castShadow = true;
    obj.receiveShadow = true;
    if (obj.name === POLYMAN_SCREEN_MESH) {
      const geo = obj.geometry.clone();
      uvFromBounds(geo, true); // flipX=true because clone.rotation.y = PI flips local X
      obj.geometry = geo;
      obj.material = phone.screenMat;
      return;
    }
    const matName = obj.material?.name || '';
    if (!POLYMAN_LOCKED_MATS.has(matName) && obj.material?.color) {
      if (!tintMap.has(obj.material)) tintMap.set(obj.material, obj.material.clone());
      obj.material = tintMap.get(obj.material);
    }
  });
  phone.tintMats = [...tintMap.values()];
  applyFinishToMats(phone);
  rig.add(clone);
  return rig;
}

async function buildCustomGlbRig(phone, url) {
  const gltf = await gltfLoader.loadAsync(url);
  const root = gltf.scene;
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const s = 1.50 / maxDim;
  const holder = new THREE.Group();
  root.position.sub(center);
  holder.add(root);
  holder.scale.setScalar(s);

  const tintMats = [];
  let foundScreen = false;
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    const nm = `${obj.name} ${obj.material?.name || ''}`.toLowerCase();
    if (!foundScreen && (nm.includes('screen') || nm.includes('display') || obj.name === POLYMAN_SCREEN_MESH)) {
      const geo = obj.geometry.clone();
      uvFromBounds(geo, false);
      obj.geometry = geo;
      obj.material = phone.screenMat;
      foundScreen = true;
    } else if (obj.material?.color) {
      obj.material = obj.material.clone();
      tintMats.push(obj.material);
    }
  });
  if (!foundScreen) {
    // Fallback screen plane right on front face of custom model
    const sw = size.x * s * 0.90, sh = size.y * s * 0.94;
    const plane = new THREE.Mesh(uvFromBounds(new THREE.ShapeGeometry(roundedRect(sw, sh, Math.min(sw, sh) * 0.11), 32)), phone.screenMat);
    plane.position.z = (size.z * s) / 2 + 0.002;
    holder.add(plane);
  }
  phone.tintMats = tintMats;
  return holder;
}

function applyFinishToMats(phone) {
  const f = FINISHES.find((x) => x.id === phone.finish) || FINISHES[0];
  for (const m of phone.tintMats || []) {
    if (m.color) m.color.set(f.color);
    if ('metalness' in m && m.metalness > 0.6) { m.roughness = f.rough; }
    m.needsUpdate = true;
  }
}

async function placeholderTexture(variant) {
  await document.fonts.load('800 64px "Darker Grotesque"').catch(() => {});
  const { w, h } = PLACEHOLDER_PX;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  paintBackground(ctx, w, h, BACKGROUNDS.find((b) => b.id === (variant % 2 ? 'reveal' : 'night')), 1);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = '800 64px "Darker Grotesque", sans-serif';
  ctx.fillText('[Drop your', w / 2, h * 0.42);
  ctx.fillText('screenshot]', w / 2, h * 0.42 + 64);
  const bw = w * 0.84, bh = 92, bx = (w - bw) / 2, by = h * 0.86;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, bh / 2);
  ctx.clip();
  const lin = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  lin.addColorStop(0, '#0087b3'); lin.addColorStop(1, '#00c2ff');
  ctx.fillStyle = lin; ctx.fillRect(bx, by, bw, bh);
  ctx.translate(bx + bw / 2, by + bh * 0.45);
  ctx.scale(bw * 2.12 / 2, bh * 0.76 / 2);
  const rad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  rad.addColorStop(0, 'rgba(179,107,255,.45)'); rad.addColorStop(0.67, 'rgba(179,107,255,0)');
  ctx.fillStyle = rad; ctx.fillRect(-2, -2, 4, 4);
  ctx.restore();
  ctx.fillStyle = '#fff';
  ctx.font = '800 44px "Darker Grotesque", sans-serif';
  ctx.fillText('Start Adventure', w / 2, by + bh / 2 + 15);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function fitCover(tex) {
  if (!tex.image?.width || !tex.image?.height) return;
  const imgA = tex.image.width / tex.image.height;
  tex.repeat.set(1, 1); tex.offset.set(0, 0);
  if (imgA > SCREEN_ASPECT) { tex.repeat.x = SCREEN_ASPECT / imgA; tex.offset.x = (1 - tex.repeat.x) / 2; }
  else { tex.repeat.y = imgA / SCREEN_ASPECT; tex.offset.y = (1 - tex.repeat.y) / 2; }
}

function applyScreenPreset(phone, presetId) {
  phone.presetId = presetId;
  const preset = SCREEN_PRESETS.find((s) => s.id === presetId) || SCREEN_PRESETS.find((s) => s.id === 'placeholder');
  if (!preset.url) {
    phone.imageName = null;
    placeholderTexture(phone.id).then((tex) => {
      if (phone.presetId !== 'placeholder') return;
      phone.screenMat.map?.dispose();
      phone.screenMat.map = tex;
      phone.screenMat.needsUpdate = true;
    });
    return;
  }
  phone.imageName = preset.label;
  texLoader.load(preset.url, (tex) => {
    if (phone.presetId !== presetId) return;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    fitCover(tex);
    phone.screenMat.map?.dispose();
    phone.screenMat.map = tex;
    phone.screenMat.needsUpdate = true;
  });
}

let nextId = 1;

function setRig(phone, rig) {
  const box = new THREE.Box3().setFromObject(rig);
  const c = box.getCenter(new THREE.Vector3());
  phone.anchor = { x: c.x, y: c.y, front: box.max.z, top: box.max.y };
  phone.rig = rig;
  phone.group.add(rig);
  for (const holo of phone.holos) updateHologram(holo, phone.anchor);
}

function addHologram(phone, spec = {}) {
  const holo = buildHologram(spec);
  phone.holos.push(holo);
  phone.group.add(holo.group);
  const v = HOLO_VISUALS.find((x) => x.id === holo.visual);
  setHologramImage(holo, { visual: holo.visual, url: v ? v.url : (holo.imageUrl || HOLO_VISUALS[0].url), name: holo.imageName }, phone.anchor);
  return holo;
}

function removeHologram(phone, holo) {
  disposeHologram(holo);
  phone.holos = phone.holos.filter((x) => x !== holo);
  if (state.selected === holo.key) state.selected = phone.id;
  renderPanels();
}

const holoSpec = ({ visual, imageUrl, imageName, imageFile, hidden, tilt, turn, x, y, out, size, transparency, tint, tintAmount, glow, lines, beam, softStart, onTop }) => (
  { visual, imageUrl, imageName, imageFile, hidden, tilt, turn, x, y, out, size, transparency, tint, tintAmount, glow, lines, beam, softStart, onTop });

function addText(spec = {}) {
  const text = buildText({ y: TEXT_SCENE_Y, ...spec });
  state.texts.push(text);
  scene.add(text.group);
  rebuildText(text);
  return text;
}

function removeText(text) {
  disposeText(text);
  state.texts = state.texts.filter((x) => x !== text);
  if (state.selected === text.key) state.selected = 'background';
  renderPanels();
}

const imageUrlFor = ({ visual, imageFile }) => (imageFile ? URL.createObjectURL(imageFile) : (SCENE_IMAGES.find((v) => v.id === visual) || STORY_COVERS[0]).url);

function addSceneImage(spec = {}) {
  const image = buildSceneImage(spec);
  state.images.push(image);
  scene.add(image.group);
  loadSceneImage(image, { visual: image.visual, url: imageUrlFor(image), name: image.imageName }).then(renderPanels);
  return image;
}

function addImageFiles(files) {
  const n = files.length;
  files.forEach((file, i) => {
    rememberUpload(file);
    const image = addSceneImage({ visual: 'upload', imageFile: file, imageName: file.name, y: controls.target.y });
    image.x = xAtScreen(image, n > 1 ? (((i + 0.5) / n) * 2 - 1) * 0.8 : 0);
    updateSceneImage(image);
    state.selected = image.key;
  });
  renderPanels();
}

function removeSceneImage(image) {
  disposeSceneImage(image);
  state.images = state.images.filter((x) => x !== image);
  if (state.selected === image.key) state.selected = 'background';
  renderPanels();
}

const imageSpec = ({ visual, imageName, imageFile, hidden, x, y, z, size, rot, transparency, corners, blend }) => (
  { visual, imageName, imageFile, hidden, x, y, z, size, rot: { ...rot }, transparency, corners, blend });

function attachText(text, phone) {
  text.attachedTo = phone ? phone.id : null;
  text.rot = { x: 0, y: 0, z: 0 };
  if (phone) Object.assign(text, { x: phone.anchor.x, y: phone.anchor.top + TEXT_ABOVE_PHONE, z: 0 });
  else Object.assign(text, { x: 0, y: TEXT_SCENE_Y, z: 0.1 });
  (phone ? phone.group : scene).add(text.group);
  updateText(text);
}

async function swapModel(phone, modelId, customUrl = null, customLabel = null) {
  const token = (phone.loadToken = (phone.loadToken || 0) + 1);
  phone.model = modelId;
  if (customLabel) phone.customModelLabel = customLabel;
  if (customUrl) phone.customModelUrl = customUrl;
  // Show instant CAD rig while async GLB loads so phone is never invisible
  if (!phone.rig) {
    setRig(phone, buildCadRig(phone));
    placePhone(phone);
  }
  let newRig;
  try {
    if (modelId === 'cad') newRig = buildCadRig(phone);
    else if (modelId === 'custom' && phone.customModelUrl) newRig = await buildCustomGlbRig(phone, phone.customModelUrl);
    else newRig = await buildPolymanRig(phone);
  } catch (err) {
    console.warn('Model load fallback to Studio CAD:', err);
    phone.model = 'cad';
    newRig = buildCadRig(phone);
  }
  if (phone.loadToken !== token) return;
  if (phone.rig) phone.group.remove(phone.rig);
  setRig(phone, newRig);
  applyFinishToMats(phone);
  placePhone(phone);
  renderPanels();
}

function buildPhone(spec) {
  const finish = FINISHES.find((f) => f.id === spec.finish) || FINISHES[0];
  const screenMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const group = new THREE.Group();
  group.rotation.order = 'YXZ';
  scene.add(group);
  const phone = {
    id: nextId++, name: '', finish: finish.id, model: spec.model || 'iphone15pro',
    group, rig: null, holos: [], tintMats: [], screenMat, imageName: null, presetId: spec.preset || 'gems-card',
    customModelUrl: spec.customModelUrl || null, customModelLabel: spec.customModelLabel || null,
    customModelFile: spec.customModelFile || null, imageFile: null,
    rot: { x: 0, y: 0, z: 0, ...spec.rot }, x: spec.x ?? 0, z: spec.z ?? 0, lift: spec.lift ?? 0, scale: spec.scale ?? 1,
  };
  group.userData.phoneId = phone.id;
  state.phones.push(phone);
  renamePhones();
  applyScreenPreset(phone, phone.presetId);
  swapModel(phone, phone.model, phone.customModelUrl, phone.customModelLabel);
  return phone;
}

function renamePhones() { state.phones.forEach((p, i) => { p.name = `Phone ${i + 1}`; }); }

function placePhone(p) {
  const g = p.group;
  g.rotation.set(p.rot.x * DEG, p.rot.y * DEG, p.rot.z * DEG);
  g.scale.setScalar(p.scale);
  g.position.set(p.x, 0, p.z);
  g.updateMatrixWorld(true);
  // Only the phone itself decides where the floor is; holograms and attached text must not lift it.
  const box = new THREE.Box3().setFromObject(p.rig || g);
  if (!box.isEmpty()) g.position.y = -box.min.y + p.lift;
}

function setFinish(p, id) {
  p.finish = id;
  applyFinishToMats(p);
}

const uploadUrls = new Map();
function uploadEntry(u) {
  let url = uploadUrls.get(u.id);
  if (!url) { url = URL.createObjectURL(u.file); uploadUrls.set(u.id, url); }
  return { id: `saved-${u.id}`, rawId: u.id, name: u.name, label: u.name.replace(/\.[^.]+$/, ''), file: u.file, url };
}

async function refreshUploads() {
  try {
    const list = await listUploads();
    state.uploads = list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).map(uploadEntry);
  } catch (err) {
    console.warn('Uploads:', err);
  }
}

async function rememberUpload(file, nameOverride = null) {
  if (!file) return;
  try {
    const named = nameOverride && !file.name ? new File([file], nameOverride, { type: file.type || 'image/png' }) : file;
    await putUpload(named);
    await refreshUploads();
    renderInspector();
  } catch (err) {
    console.warn('Upload save:', err);
  }
}

function setScreen(p, file, saveToLibrary = true) {
  p.presetId = 'upload';
  p.imageFile = file;
  if (saveToLibrary) rememberUpload(file);
  const url = URL.createObjectURL(file);
  texLoader.load(url, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    fitCover(tex);
    p.screenMat.map?.dispose();
    p.screenMat.map = tex;
    p.screenMat.needsUpdate = true;
    p.imageName = file.name;
    renderPanels();
  });
}

function setModelFile(p, file) {
  p.customModelFile = file;
  swapModel(p, 'custom', URL.createObjectURL(file), file.name);
}

function toggleHidden(p) {
  p.hidden = !p.hidden;
  p.group.visible = !p.hidden;
  renderPanels();
}

function removePhone(p) {
  for (const t of state.texts) if (t.attachedTo === p.id) attachText(t, null);
  if (p.holos.some((x) => x.key === state.selected)) state.selected = p.id;
  p.holos.forEach(disposeHologram);
  scene.remove(p.group);
  p.screenMat.map?.dispose();
  p.screenMat.dispose();
  state.phones = state.phones.filter((x) => x !== p);
  renamePhones();
  if (state.selected === p.id) state.selected = state.phones[0]?.id ?? 'background';
  renderPanels();
}

function duplicatePhone(p) {
  const copy = buildPhone({
    finish: p.finish, model: p.model, preset: p.presetId === 'upload' ? 'placeholder' : p.presetId,
    customModelUrl: p.customModelUrl, customModelLabel: p.customModelLabel, customModelFile: p.customModelFile,
    rot: { ...p.rot }, x: p.x + 0.52, z: p.z - 0.25, lift: p.lift, scale: p.scale,
  });
  if (p.screenMat.map && p.presetId === 'upload') {
    copy.presetId = 'upload';
    copy.screenMat.map = p.screenMat.map.clone();
    copy.screenMat.map.needsUpdate = true;
    copy.screenMat.needsUpdate = true;
    copy.imageName = p.imageName;
    copy.imageFile = p.imageFile;
  }
  for (const holo of p.holos) addHologram(copy, holoSpec(holo));
  state.selected = copy.id;
  renderPanels();
}

function applyLight() {
  const s = state.shadow;
  floor.material.opacity = s.opacity;
  sun.intensity = s.brightness;
  const half = state.frames > 1 ? SHADOW_HALF_MULTI : SHADOW_HALF_SINGLE;
  Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half });
  sun.shadow.camera.updateProjectionMatrix();
  // The blur radius is in shadow-map texels, so a wider map needs a smaller radius to look equally soft.
  sun.shadow.radius = s.softness * (SHADOW_HALF_SINGLE / half);
  sun.shadow.blurSamples = 16;
  const el = s.height * DEG, az = s.turn * DEG;
  sun.position.set(Math.cos(el) * Math.sin(az) * LIGHT_DISTANCE, Math.sin(el) * LIGHT_DISTANCE, Math.cos(el) * Math.cos(az) * LIGHT_DISTANCE);
}

function applyFov() {
  const n = state.frames;
  const frameAspect = camera.aspect / n;
  // The camera stands n times further back (see setFrames), so the lens narrows by n: same phone size, no edge stretching.
  camera.fov = 2 * Math.atan(Math.tan((state.fov * DEG) / 2) / Math.min(1, frameAspect) / n) / DEG;
  camera.near = CAMERA_NEAR * n;
  camera.far = CAMERA_FAR * n;
  camera.updateProjectionMatrix();
}

function scaleCameraDistance(k) {
  camera.position.sub(controls.target).multiplyScalar(k).add(controls.target);
  camera.position.y = Math.max(MIN_CAMERA_Y, camera.position.y);
  controls.update();
}

function setFrames(n) {
  const k = n / state.frames;
  state.frames = n;
  scaleCameraDistance(k);
  applyLight();
  layoutStage();
  renderInspector();
}

// The world x that shows an item at a horizontal screen position (-1 left edge, 1 right edge), keeping its depth and height.
function xAtScreen(p, slotX) {
  camera.updateMatrixWorld();
  const right = new THREE.Vector3(), up = new THREE.Vector3(), back = new THREE.Vector3();
  camera.matrixWorld.extractBasis(right, up, back);
  const rel = new THREE.Vector3(0, p.group.position.y, p.z).sub(camera.position);
  const slope = slotX * Math.tan((camera.fov * DEG) / 2) * camera.aspect;
  const x = (-slope * rel.dot(back) - rel.dot(right)) / (right.x + slope * back.x);
  return Number.isFinite(x) ? THREE.MathUtils.clamp(Number(x.toFixed(2)), -MAX_PHONE_X, MAX_PHONE_X) : p.x;
}

const frameCenter = (i) => ((i + 0.5) / state.frames) * 2 - 1;

function screenX(item) {
  camera.updateMatrixWorld();
  return item.group.getWorldPosition(new THREE.Vector3()).project(camera).x;
}

const sceneItems = () => [...state.phones, ...state.images, ...state.texts.filter((t) => !t.attachedTo)];
const itemsInFrame = (i) => sceneItems().filter((it) => Math.floor(((screenX(it) + 1) / 2) * state.frames) === i);
const placeItem = (it) => ({ text: updateText, image: updateSceneImage }[it.kind] || placePhone)(it);

function swapFrames(a, b) {
  const shift = ((b - a) * 2) / state.frames;
  const moves = [
    ...itemsInFrame(a).map((it) => [it, xAtScreen(it, screenX(it) + shift)]),
    ...itemsInFrame(b).map((it) => [it, xAtScreen(it, screenX(it) - shift)]),
  ];
  for (const [it, x] of moves) { it.x = x; placeItem(it); }
  renderInspector();
}

function setView(v) {
  camera.position.set(...v.pos);
  controls.target.set(...v.target);
  scaleCameraDistance(state.frames);
}

function hexAlpha(hex, alpha) {
  const c = hex.replace('#', '');
  const r = parseInt(c.slice(0, 2), 16), g = parseInt(c.slice(2, 4), 16), b = parseInt(c.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function addStops(grad, stops, glowMul) {
  for (const [color, pos, alpha] of stops) {
    grad.addColorStop(pos, alpha === undefined ? color : hexAlpha(color, Math.min(1, alpha * glowMul)));
  }
}

const bgImages = Object.fromEntries(PHOTO_BACKGROUNDS.map(({ url }) => {
  const img = new Image();
  img.onload = () => repaintBg();
  img.src = url;
  return [url, img];
}));

function paintBgImage(ctx, w, h, url) {
  const img = bgImages[url];
  if (!img.naturalWidth) return;
  const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const iw = img.naturalWidth * k, ih = img.naturalHeight * k;
  ctx.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
}

function paintLayer(ctx, w, h, layer, glowMul) {
  if (layer.type === 'image') { paintBgImage(ctx, w, h, layer.url); return; }
  const mul = layer.glow ? glowMul : 1;
  if (layer.type === 'linear') {
    const a = layer.angle * DEG;
    const dx = Math.sin(a), dy = -Math.cos(a);
    const half = (Math.abs(w * dx) + Math.abs(h * dy)) / 2;
    const g = ctx.createLinearGradient(w / 2 - dx * half, h / 2 - dy * half, w / 2 + dx * half, h / 2 + dy * half);
    addStops(g, layer.stops, mul);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    return;
  }
  ctx.save();
  ctx.translate(layer.cx * w, layer.cy * h);
  ctx.scale(layer.rx * w, layer.ry * h);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  addStops(g, layer.stops, mul);
  ctx.fillStyle = g;
  ctx.fillRect(-layer.cx / layer.rx, -layer.cy / layer.ry, 1 / layer.rx, 1 / layer.ry);
  ctx.restore();
}

function paintBackground(ctx, w, h, bg, glowMul = state.hazeStrength) {
  ctx.clearRect(0, 0, w, h);
  if (!bg || bg.id === 'none') return;
  const layers = bg.id === 'custom'
    ? [{ type: 'linear', angle: 180, stops: [[state.customTop, 0], [state.customBottom, 1]] }]
    : bg.layers || [];
  if (bg.base) {
    ctx.fillStyle = bg.base;
    ctx.fillRect(0, 0, w, h);
  }
  for (const layer of layers) paintLayer(ctx, w, h, layer, glowMul);
}

const hasGlow = (bg) => bg?.layers?.some((l) => l.glow);

const currentBg = () => BACKGROUNDS.find((b) => b.id === state.bg);

function layoutStage() {
  const wrap = $('stageWrap').getBoundingClientRect();
  const pad = wrap.width < 600 ? 20 : 48;
  const n = state.frames;
  const { w: fw, h: fh } = state.size;
  const k = Math.min((wrap.width - pad) / (fw * n), (wrap.height - pad) / fh);
  const sw = Math.max(50, Math.floor(fw * n * k)), sh = Math.max(50, Math.floor(fh * k));
  stage.style.width = sw + 'px';
  stage.style.height = sh + 'px';
  renderer.setSize(sw, sh);
  camera.aspect = sw / sh;
  applyFov();
  const dpr = Math.min(2, window.devicePixelRatio);
  bgCanvas.width = sw * dpr; bgCanvas.height = sh * dpr;
  paintBackground(bgCanvas.getContext('2d'), bgCanvas.width, bgCanvas.height, currentBg());
  $('guides').replaceChildren(...Array.from({ length: n }, (_, i) => h('div', {
    class: 'guide', style: `left:${(i / n) * 100}%;width:${100 / n}%`,
  }, n > 1 ? h('span', {}, String(i + 1)) : null)));
  $('export').textContent = n > 1 ? `Export ${n} PNGs · ${fw}×${fh} each` : `Export PNG · ${fw}×${fh}`;
}

function repaintBg() {
  paintBackground(bgCanvas.getContext('2d'), bgCanvas.width, bgCanvas.height, currentBg());
}

function renderFrames(w, h) {
  const n = state.frames;
  const prev = renderer.getSize(new THREE.Vector2());
  const prevRatio = renderer.getPixelRatio();
  const prevAspect = camera.aspect;
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  camera.aspect = (w * n) / h;
  applyFov();
  const bg = currentBg();
  const frames = [];
  for (let i = 0; i < n; i++) {
    camera.setViewOffset(w * n, h, i * w, 0, w, h);
    renderer.render(scene, camera);
    const out = document.createElement('canvas');
    out.width = w; out.height = h;
    const ctx = out.getContext('2d');
    ctx.save();
    ctx.translate(-i * w, 0);
    paintBackground(ctx, w * n, h, bg);
    ctx.restore();
    ctx.drawImage(renderer.domElement, 0, 0);
    frames.push(out);
  }
  camera.clearViewOffset();
  camera.aspect = prevAspect;
  applyFov();
  renderer.setPixelRatio(prevRatio);
  renderer.setSize(prev.x, prev.y, false);
  return frames;
}

async function exportPng() {
  const { w, h, id } = state.size;
  const frames = renderFrames(w, h);
  if (frames.length === 1) {
    downloadCanvas(frames[0], `storycity-mockup-${id}-${w}x${h}.png`);
    return;
  }
  const files = {};
  for (const [i, c] of frames.entries()) files[`storycity-${id}-${pad2(i + 1)}-${w}x${h}.png`] = await canvasToBytes(c);
  downloadZip(files, `storycity-mockup-${id}-${frames.length}-frames.zip`);
}

async function exportAllSizes() {
  const btn = $('exportAll');
  btn.disabled = true;
  const files = {};
  for (const t of STORE_TARGETS) {
    const frames = renderFramesForTarget(t.w, t.h);
    for (const [i, c] of frames.entries()) files[`${t.folder}/${pad2(i + 1)}-${t.w}x${t.h}.png`] = await canvasToBytes(c);
  }
  downloadZip(files, `storycity-store-screenshots-${state.frames}-frames.zip`);
  btn.disabled = false;
}

const raycaster = new THREE.Raycaster();
function ownerKey(o) {
  while (o && o.userData.phoneId === undefined && !o.userData.itemKey) o = o.parent;
  return o?.userData.itemKey ?? o?.userData.phoneId ?? null;
}
function hitAt(clientX, clientY) {
  const r = renderer.domElement.getBoundingClientRect();
  const ndc = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const topHolos = state.phones.flatMap((p) => (p.hidden ? [] : p.holos.filter((h) => !h.hidden && h.onTop !== false).map((h) => h.panel)));
  const topHit = raycaster.intersectObjects(topHolos, false).find((x) => shown(x.object) && isHoloHit(x.uv));
  if (topHit) return ownerKey(topHit.object);
  const hits = raycaster.intersectObjects(sceneItems().map((it) => it.group), true);
  const hit = hits.find((x) => {
    if (!shown(x.object)) return false;
    const k = ownerKey(x.object);
    if (typeof k === 'string' && k.startsWith('holo-')) return isHoloHit(x.uv);
    if (typeof k === 'string' && k.startsWith('image-')) {
      const img = findImage(k);
      return img ? isImageOpaqueAt(img, x.uv) : true;
    }
    return true;
  });
  return hit ? ownerKey(hit.object) : null;
}

const findPhone = (key) => state.phones.find((p) => p.id === key) || null;
const findImage = (key) => state.images.find((x) => x.key === key) || null;
const findText = (key) => state.texts.find((t) => t.key === key) || null;
function findHolo(key) {
  for (const phone of state.phones) {
    const holo = phone.holos.find((x) => x.key === key);
    if (holo) return { phone, holo };
  }
  return null;
}

let downAt = null;
renderer.domElement.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > CLICK_SLOP_PX) return;
  const key = hitAt(e.clientX, e.clientY);
  if (key !== null) { state.selected = key; renderPanels(); }
});

stage.addEventListener('dragover', (e) => { e.preventDefault(); stage.classList.add('drop'); });
stage.addEventListener('dragleave', () => stage.classList.remove('drop'));
stage.addEventListener('drop', (e) => {
  e.preventDefault();
  stage.classList.remove('drop');
  const files = [...e.dataTransfer.files];
  const glb = files.find((f) => /\.(glb|gltf)$/i.test(f.name));
  const hit = hitAt(e.clientX, e.clientY);
  const key = hit ?? state.selected;
  const onHolo = findHolo(key);
  const visual = files.find((f) => f.type.startsWith('image/'));
  if (onHolo && visual) { state.selected = key; setHoloFile(onHolo, visual); return; }
  const pictures = files.filter((f) => f.type.startsWith('image/'));
  if (!glb && pictures.length && (pictures.length > 1 || !findPhone(hit))) { addImageFiles(pictures); return; }
  const p = findPhone(key) || state.phones[0];
  if (!p) return;
  state.selected = p.id;
  if (glb) {
    setModelFile(p, glb);
    return;
  }
  if (pictures[0]) setScreen(p, pictures[0]);
});

async function setHoloFile({ phone, holo }, file, saveToLibrary = true) {
  holo.imageFile = file;
  if (saveToLibrary) rememberUpload(file);
  await setHologramImage(holo, { visual: 'upload', url: URL.createObjectURL(file), name: file.name }, phone.anchor);
  renderPanels();
}

let uploadTarget = null;
let holoTarget = null;
$('holoFile').addEventListener('change', (e) => {
  const f = e.target.files[0];
  const target = holoTarget || findHolo(state.selected);
  if (f && target) setHoloFile(target, f);
  e.target.value = '';
});
let imageTarget = null;
$('imageFiles').addEventListener('change', (e) => {
  const files = [...e.target.files];
  if (imageTarget && files[0]) {
    rememberUpload(files[0]);
    imageTarget.imageFile = files[0];
    loadSceneImage(imageTarget, { visual: 'upload', url: URL.createObjectURL(files[0]), name: files[0].name }).then(renderPanels);
    files.shift();
  }
  if (files.length) addImageFiles(files);
  e.target.value = '';
});
$('file').addEventListener('change', (e) => {
  const f = e.target.files[0];
  const target = uploadTarget || findPhone(state.selected);
  if (f && target) setScreen(target, f);
  e.target.value = '';
});
$('glbFile').addEventListener('change', (e) => {
  const f = e.target.files[0];
  if (f && uploadTarget) setModelFile(uploadTarget, f);
  e.target.value = '';
});

function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v);
  }
  el.append(...kids.flat().filter((k) => k != null));
  return el;
}

const EYE_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-2.6 3.5M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M2 2l20 20"/></svg>';

function icon(svg) {
  const s = document.createElement('span');
  s.className = 'svg-ic';
  s.innerHTML = svg;
  return s;
}

function slider(label, min, max, step, get, set, unit = '') {
  const out = h('span', {}, `${get()}${unit}`);
  const input = h('input', { type: 'range', min, max, step, value: get() });
  input.addEventListener('input', () => { set(Number(input.value)); out.textContent = `${input.value}${unit}`; });
  return h('div', { class: 'field' }, h('label', {}, label, out), input);
}

function chips(label, items, isOn, pick) {
  return h('div', { class: 'field' }, h('label', {}, label),
    h('div', { class: 'chips' }, items.map((it) => h('button', { class: isOn(it) ? 'on' : '', onclick: () => pick(it) }, it.label))));
}

function colorField(label, get, set) {
  const input = h('input', { type: 'color', value: get() });
  input.addEventListener('input', () => set(input.value));
  return h('div', { class: 'field' }, h('label', {}, label), input);
}

const round = (v) => Math.round(v * 1000) / 1000;

const PHONE_UNIT_BOX = [0.73, 1.5, 0.08];
function phoneUnitHeight(rot = {}) {
  const [a, , c] = [(rot.x || 0) * DEG, (rot.y || 0) * DEG, (rot.z || 0) * DEG];
  const [sa, ca, sc, cc] = [Math.sin(a), Math.cos(a), Math.sin(c), Math.cos(c)];
  const ry = [ca * sc, ca * cc, -sa];
  return PHONE_UNIT_BOX.reduce((sum, side, i) => sum + side * Math.abs(ry[i]), 0);
}

function captureLayout() {
  return {
    fov: state.fov,
    camera: camera.position.toArray().map(round),
    target: controls.target.toArray().map(round),
    phones: state.phones.map((p) => ({
      finish: p.finish, model: p.model, preset: p.presetId, imageName: p.imageName, imageFile: p.imageFile,
      customModelLabel: p.customModelLabel, customModelFile: p.customModelFile, hidden: !!p.hidden,
      rot: { ...p.rot }, x: p.x, z: p.z, lift: p.lift, scale: p.scale,
      holos: p.holos.map((holo) => ({ ...holoSpec(holo), imageUrl: null })),
    })),
    images: state.images.map(imageSpec),
    texts: state.texts.map((t) => ({
      content: t.content, size: t.size, depth: t.depth, thickness: t.thickness, spacing: t.spacing, lineSpacing: t.lineSpacing,
      x: t.x, y: t.y, z: t.z, rot: { ...t.rot }, color: t.color, accent: t.accent, glow: t.glow, glowColor: t.glowColor, hidden: t.hidden,
      phoneIndex: state.phones.findIndex((p) => p.id === t.attachedTo),
    })),
  };
}

const cloneLayout = (l) => ({
  fov: l.fov,
  camera: [...l.camera],
  target: [...l.target],
  phones: (l.phones || []).map((p) => ({ ...p, rot: { ...p.rot }, holos: (p.holos || []).map((h) => ({ ...h })) })),
  images: (l.images || []).map((im) => ({ ...im, rot: { ...im.rot } })),
  texts: (l.texts || []).map((t) => ({ ...t, rot: { ...t.rot } })),
});

function squeezeLayout(base, fromSize, toSize) {
  const fromA = Math.min(1, fromSize.w / fromSize.h);
  const toA = Math.min(1, toSize.w / toSize.h);
  const ky = THREE.MathUtils.clamp(fromA / toA, 0.5, 1.25);
  if (Math.abs(ky - 1) < 0.005) return cloneLayout(base);
  const midY = base.target?.[1] ?? 1.2;
  return {
    fov: base.fov,
    camera: [...base.camera],
    target: [...base.target],
    phones: (base.phones || []).map((p) => {
      const uh = phoneUnitHeight(p.rot);
      const cy = (p.lift ?? 0) + 0.5 * uh * (p.scale ?? 1);
      const cyNew = midY + (cy - midY) * ky;
      const scaleNew = round((p.scale ?? 1) * ky);
      return {
        ...p,
        rot: { ...p.rot },
        scale: scaleNew,
        lift: round(cyNew - 0.5 * uh * scaleNew),
        holos: (p.holos || []).map((h) => ({ ...h })),
      };
    }),
    images: (base.images || []).map((im) => ({
      ...im,
      rot: { ...im.rot },
      y: round(midY + (im.y - midY) * ky),
      size: im.visual === 'flow-map' ? im.size : round(im.size * ky),
    })),
    texts: (base.texts || []).map((t) => (t.phoneIndex >= 0
      ? { ...t, rot: { ...t.rot } }
      : { ...t, rot: { ...t.rot }, y: round(midY + (t.y - midY) * ky), size: round(t.size * ky) })),
  };
}

function captureScene() {
  const { bg, hazeStrength, customTop, customBottom, frames, shadow, size } = state;
  const current = captureLayout();
  const sizeLayouts = {
    ...Object.fromEntries(Object.entries(state.sizeLayouts || {}).map(([k, v]) => [k, cloneLayout(v)])),
    [size.id]: current,
  };
  return {
    size: size.id, bg, hazeStrength, customTop, customBottom, frames, shadow: { ...shadow },
    ...current,
    sizeLayouts,
  };
}

function clearScene() {
  for (const t of state.texts) disposeText(t);
  state.texts = [];
  state.images.forEach(disposeSceneImage);
  state.images = [];
  for (const p of state.phones) {
    p.holos.forEach(disposeHologram);
    p.loadToken += 1;
    scene.remove(p.group);
    p.screenMat.map?.dispose();
    p.screenMat.dispose();
  }
  state.phones = [];
}

function restoreLayout(layout) {
  clearScene();
  state.fov = layout.fov ?? state.fov;
  for (const { holos, hidden, imageFile, imageName, ...spec } of layout.phones || []) {
    const p = buildPhone({ ...spec, customModelUrl: spec.customModelFile ? URL.createObjectURL(spec.customModelFile) : null });
    if (imageFile && spec.preset === 'upload') setScreen(p, imageFile, false);
    p.hidden = hidden;
    p.group.visible = !hidden;
    for (const holo of holos || []) addHologram(p, { ...holo, imageUrl: holo.imageFile ? URL.createObjectURL(holo.imageFile) : null });
  }
  for (const { rot, ...spec } of layout.images || []) addSceneImage({ ...spec, rot: { ...rot } });
  for (const { phoneIndex, rot, ...spec } of layout.texts || []) {
    const t = addText({ ...spec, rot: { ...rot } });
    const p = state.phones[phoneIndex];
    if (p) { t.attachedTo = p.id; p.group.add(t.group); }
  }
  camera.position.fromArray(layout.camera);
  controls.target.fromArray(layout.target);
  controls.update();
  applyLight();
  layoutStage();
}

function canApplyFast(layout) {
  if (state.phones.length !== (layout.phones || []).length) return false;
  if (state.images.length !== (layout.images || []).length) return false;
  if (state.texts.length !== (layout.texts || []).length) return false;
  for (let i = 0; i < state.phones.length; i++) {
    const p = state.phones[i], lp = layout.phones[i];
    if (p.presetId !== lp.preset || p.model !== (lp.model || 'iphone15pro') || p.finish !== lp.finish || p.imageName !== lp.imageName) return false;
    if (p.holos.length !== (lp.holos || []).length) return false;
    for (let j = 0; j < p.holos.length; j++) {
      if (p.holos[j].visual !== lp.holos[j].visual || p.holos[j].imageName !== lp.holos[j].imageName) return false;
    }
  }
  for (let i = 0; i < state.images.length; i++) {
    if (state.images[i].visual !== layout.images[i].visual || state.images[i].imageName !== layout.images[i].imageName) return false;
  }
  for (let i = 0; i < state.texts.length; i++) {
    const t = state.texts[i], lt = layout.texts[i];
    const pi = state.phones.findIndex((p) => p.id === t.attachedTo);
    if (t.content !== lt.content || pi !== lt.phoneIndex || t.depth !== lt.depth || t.thickness !== lt.thickness || t.spacing !== lt.spacing || t.lineSpacing !== lt.lineSpacing) return false;
  }
  return true;
}

function applyLayoutFast(layout) {
  state.fov = layout.fov ?? state.fov;
  state.phones.forEach((p, i) => {
    const lp = layout.phones[i];
    p.rot = { ...lp.rot }; p.x = lp.x; p.z = lp.z; p.lift = lp.lift; p.scale = lp.scale;
    p.hidden = !!lp.hidden; p.group.visible = !p.hidden;
    placePhone(p);
    p.holos.forEach((holo, j) => {
      const { visual, imageUrl, imageName, imageFile, ...rest } = lp.holos[j];
      Object.assign(holo, rest);
      updateHologram(holo, p.anchor);
    });
  });
  state.images.forEach((im, i) => {
    const lim = layout.images[i];
    Object.assign(im, { x: lim.x, y: lim.y, z: lim.z, size: lim.size, rot: { ...lim.rot }, transparency: lim.transparency, blend: lim.blend, hidden: !!lim.hidden });
    updateSceneImage(im);
  });
  state.texts.forEach((t, i) => {
    const lt = layout.texts[i];
    const sizeChanged = t.size !== lt.size;
    Object.assign(t, { x: lt.x, y: lt.y, z: lt.z, size: lt.size, rot: { ...lt.rot }, color: lt.color, accent: lt.accent, glow: lt.glow, glowColor: lt.glowColor, hidden: !!lt.hidden });
    updateText(t);
    if (sizeChanged) rebuildText(t);
  });
  camera.position.fromArray(layout.camera);
  controls.target.fromArray(layout.target);
  controls.update();
  applyLight();
  layoutStage();
}

function applyLayout(layout) {
  if (canApplyFast(layout)) applyLayoutFast(layout);
  else restoreLayout(layout);
}

function restoreScene(saved) {
  const { bg, hazeStrength, customTop, customBottom, frames, shadow } = saved;
  Object.assign(state, { bg, hazeStrength, customTop, customBottom, frames, shadow: { ...shadow } });
  if (!currentBg()) state.bg = 'bg1';
  state.size = SIZES.find((x) => x.id === saved.size) || SIZES[0];
  sizeSelect.value = state.size.id;
  framesSelect.value = String(frames);
  const rawLayouts = saved.sizeLayouts
    ? Object.fromEntries(Object.entries(saved.sizeLayouts).map(([k, v]) => [k, cloneLayout(v)]))
    : {};
  const activeLayout = rawLayouts[state.size.id] || cloneLayout(saved);
  rawLayouts[state.size.id] = activeLayout;
  state.sizeLayouts = rawLayouts;
  restoreLayout(activeLayout);
}

function switchStoreSize(nextSizeId) {
  const nextSize = SIZES.find((s) => s.id === nextSizeId);
  if (!nextSize || nextSize.id === state.size.id) return;
  state.sizeLayouts[state.size.id] = captureLayout();
  const prevSize = state.size;
  state.size = nextSize;
  sizeSelect.value = nextSize.id;
  const baseId = state.sizeLayouts.iphone ? 'iphone' : prevSize.id;
  const baseSize = SIZES.find((s) => s.id === baseId) || prevSize;
  if (!state.sizeLayouts[nextSize.id]) {
    state.sizeLayouts[nextSize.id] = squeezeLayout(state.sizeLayouts[baseId], baseSize, nextSize);
  }
  applyLayout(state.sizeLayouts[nextSize.id]);
  userEdited = true;
  renderPanels();
  persistDraftNow();
}

function resqueezeCurrentStore() {
  if (state.size.id === 'iphone') return;
  const base = state.sizeLayouts.iphone || captureLayout();
  state.sizeLayouts[state.size.id] = squeezeLayout(base, SIZES[0], state.size);
  applyLayout(state.sizeLayouts[state.size.id]);
  userEdited = true;
  renderPanels();
  persistDraftNow();
}

function renderFramesForTarget(w, h) {
  const targetSize = h >= 500 ? SIZES.find((s) => Math.abs(w / h - s.w / s.h) < 0.005) : null;
  if (!targetSize || targetSize.id === state.size.id) return renderFrames(w, h);
  const activeSize = state.size;
  const activeLayout = captureLayout();
  state.sizeLayouts[activeSize.id] = activeLayout;
  const baseId = state.sizeLayouts.iphone ? 'iphone' : activeSize.id;
  const baseSize = SIZES.find((s) => s.id === baseId) || activeSize;
  const tLayout = state.sizeLayouts[targetSize.id] || squeezeLayout(state.sizeLayouts[baseId], baseSize, targetSize);
  if (!canApplyFast(tLayout)) return renderFrames(w, h);
  state.size = targetSize;
  applyLayoutFast(tLayout);
  const frames = renderFrames(w, h);
  state.size = activeSize;
  applyLayoutFast(activeLayout);
  return frames;
}

function sceneThumb() {
  const w = Math.round((PRESET_THUMB_PX * state.size.w) / state.size.h);
  const frames = renderFrames(w, PRESET_THUMB_PX);
  const c = document.createElement('canvas');
  c.width = w * frames.length; c.height = PRESET_THUMB_PX;
  frames.forEach((frame, i) => c.getContext('2d').drawImage(frame, i * w, 0));
  return c.toDataURL('image/webp', 0.85);
}

let savedSnapshot = '';
let userEdited = false;
const hasUnsavedChanges = () => JSON.stringify(captureScene()) !== savedSnapshot;
let teamPresets = [];
const isAppStoreV2 = (x) => {
  const n = x.name.trim().toLowerCase();
  return n === 'app store v2' || n === 'v2' || /\bapp\s*store\s*v2\b/.test(n);
};
const isGooglePreset = (x) => /\b(google|play|android)\b/i.test(x.name);
const presetRank = (x) => (isAppStoreV2(x) ? 2 : isGooglePreset(x) ? 1 : 0);
const orderedUserPresets = () => [...state.presets].sort((a, b) => presetRank(b) - presetRank(a) || a.id - b.id);
const visibleTeamPresets = () => {
  const names = new Set(state.presets.map((x) => x.name.trim().toLowerCase()));
  return teamPresets.filter((x) => !names.has(x.name.trim().toLowerCase()));
};
const allPresets = () => [
  ...orderedUserPresets(),
  ...visibleTeamPresets(),
  ...BUILT_IN_PRESETS,
];
const findPreset = (key) => allPresets().find((x) => x.key === key) || null;

async function harvestPresetUploads(presets) {
  for (const pr of presets) {
    for (const p of pr.scene?.phones || []) {
      if (p.imageFile) await putUpload(p.imageName && !p.imageFile.name ? new File([p.imageFile], p.imageName, { type: p.imageFile.type || 'image/png' }) : p.imageFile);
      for (const h of p.holos || []) {
        if (h.imageFile) await putUpload(h.imageName && !h.imageFile.name ? new File([h.imageFile], h.imageName, { type: h.imageFile.type || 'image/png' }) : h.imageFile);
      }
    }
    for (const im of pr.scene?.images || []) {
      if (im.imageFile) await putUpload(im.imageName && !im.imageFile.name ? new File([im.imageFile], im.imageName, { type: im.imageFile.type || 'image/png' }) : im.imageFile);
    }
  }
}

let harvestedUploads = false;
async function presetAction(action) {
  state.presetError = '';
  try {
    await action();
    state.presets = (await listPresets()).sort((a, b) => a.id - b.id);
  } catch (err) {
    console.warn('Presets:', err);
    state.presetError = 'This browser could not save or open presets. Check that there is free disk space and that the window is not private.';
  }
  renderPanels();
  try {
    if (!harvestedUploads) {
      harvestedUploads = true;
      await harvestPresetUploads(state.presets);
    }
    await refreshUploads();
    renderInspector();
  } catch (err) {
    console.warn('Uploads:', err);
  }
}

let draftSnapshot = '';
let bootReady = false;
function persistDraftNow() {
  if (!bootReady) return;
  const scene = captureScene();
  const snap = JSON.stringify(scene);
  if (snap === draftSnapshot) return;
  draftSnapshot = snap;
  putDraft({ scene, selected: state.selected, userEdited, updatedAt: Date.now() }).catch(() => {});
}

function savePreset(existing = null) {
  return presetAction(async () => {
    const id = existing?.id ?? Date.now();
    const used = state.presets.map((x) => Number(/^Preset (\d+)$/.exec(x.name)?.[1] || 0));
    const name = existing?.name ?? `Preset ${Math.max(0, ...used) + 1}`;
    const scene = captureScene();
    await putPreset({ id, key: `preset-${id}`, name, thumb: sceneThumb(), scene, updatedAt: Date.now() });
    savedSnapshot = JSON.stringify(scene);
    state.selected = `preset-${id}`;
    userEdited = false;
    draftSnapshot = savedSnapshot;
    putDraft({ scene, selected: state.selected, userEdited: false, updatedAt: Date.now() }).catch(() => {});
  });
}

function openPreset(preset, skipConfirm = false) {
  if (!skipConfirm && hasUnsavedChanges() && !window.confirm('Open this preset? The scene on the stage has changes you have not saved, and they will be lost.')) return;
  restoreScene(preset.scene);
  state.selected = preset.key;
  userEdited = false;
  savedSnapshot = JSON.stringify(captureScene());
  draftSnapshot = savedSnapshot;
  if (bootReady) putDraft({ scene: captureScene(), selected: state.selected, userEdited: false, updatedAt: Date.now() }).catch(() => {});
  renderPanels();
}

const PRESET_FILE_FORMAT = 'storycity-device-mockups-preset';
const PRESET_BUNDLE_FORMAT = 'storycity-device-mockups-presets';
const DEFAULT_PRESET_URL = 'presets/default.json';
const FILE_FIELDS = ['imageFile', 'customModelFile'];

const blobToDataUrl = (blob) => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(r.result);
  r.onerror = () => reject(r.error);
  r.readAsDataURL(blob);
});

async function dataUrlToFile(dataUrl, name) {
  const blob = await (await fetch(dataUrl)).blob();
  return new File([blob], name || 'image', { type: blob.type });
}

async function mapLayoutFiles(layout, convert) {
  const walk = async (obj, nameKey) => {
    const out = { ...obj };
    for (const f of FILE_FIELDS) if (out[f]) out[f] = await convert(out[f], f === 'customModelFile' ? out.customModelLabel : out[nameKey]);
    return out;
  };
  return {
    ...layout,
    phones: await Promise.all((layout.phones || []).map(async (p) => ({
      ...(await walk(p, 'imageName')),
      holos: await Promise.all((p.holos || []).map((x) => walk(x, 'imageName'))),
    }))),
    images: await Promise.all((layout.images || []).map((x) => walk(x, 'imageName'))),
  };
}

async function mapSceneFiles(scene, convert) {
  const top = await mapLayoutFiles(scene, convert);
  if (!scene.sizeLayouts) return top;
  const entries = await Promise.all(Object.entries(scene.sizeLayouts).map(async ([k, v]) => [k, await mapLayoutFiles(v, convert)]));
  return { ...top, sizeLayouts: Object.fromEntries(entries) };
}

function saveJsonDownload(obj, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(obj)], { type: 'application/json' }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function serializePreset(preset) {
  return { name: preset.name, thumb: preset.thumb, scene: await mapSceneFiles(preset.scene, (blob) => blobToDataUrl(blob)) };
}

async function downloadPresetFile(preset) {
  const entry = await serializePreset(preset);
  saveJsonDownload({ format: PRESET_FILE_FORMAT, ...entry }, `${preset.name.replace(/[^\w-]+/g, '-') || 'preset'}.json`);
}

async function downloadAllPresetsFile() {
  const presets = await Promise.all(orderedUserPresets().map(serializePreset));
  saveJsonDownload({ format: PRESET_BUNDLE_FORMAT, presets }, 'storycity-presets.json');
}

async function readPresetEntries(data) {
  const raw = data?.format === PRESET_BUNDLE_FORMAT && Array.isArray(data.presets)
    ? data.presets
    : data?.format === PRESET_FILE_FORMAT && data.scene ? [data] : null;
  if (!raw?.length) throw new Error('Not a 3D phone mockups preset file');
  return Promise.all(raw.map(async (item) => ({
    name: item.name || 'Imported preset',
    thumb: item.thumb || '',
    scene: await mapSceneFiles(item.scene, dataUrlToFile),
  })));
}

function importPresetFile(file) {
  return presetAction(async () => {
    const entries = await readPresetEntries(JSON.parse(await file.text()));
    const baseId = Date.now();
    for (const [i, { name, thumb, scene }] of entries.entries()) {
      const id = baseId + i;
      await putPreset({ id, key: `preset-${id}`, name, thumb, scene });
      if (i === 0) state.selected = `preset-${id}`;
    }
  });
}

async function loadTeamPresets() {
  try {
    const res = await fetch(`${DEFAULT_PRESET_URL}${window.CACHE_V || ''}`);
    if (!res.ok) return [];
    const entries = await readPresetEntries(await res.json());
    return entries.map((p, i) => ({ key: `builtin-team-${i}`, builtIn: true, ...p }));
  } catch (err) {
    console.warn('Default preset:', err);
    return [];
  }
}

const NEWER_SCREENS = {
  'screen-chat': 'app-chat-figure',
  'screen-letter': 'app-chat-encrypted',
  'screen-puzzle': 'app-puzzle-colours',
  'screen-walk': 'app-map-walk-unlocked',
};
const AUDIO_UPLOAD_NAME = /audio|player|tap.?to.?play/i;
const FIRST_PHONE_CHAT = 'app-chat-figure';

function withNewerScreens(scene) {
  const order = scene.phones.map((p, i) => [p.x, i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
  const first = order[0], last = order[order.length - 1];
  const phones = scene.phones.map((p, i) => {
    if (i === last && order.length > 1) return p;
    let next = NEWER_SCREENS[p.preset];
    if (p.preset === 'upload' && AUDIO_UPLOAD_NAME.test(p.imageName || '')) next = 'screen-audio';
    if (i === first && (p.preset === 'screen-chat' || p.preset === 'app-sample-intro')) next = FIRST_PHONE_CHAT;
    return next ? { ...p, preset: next, imageFile: null, imageName: null } : p;
  });
  return { ...scene, phones };
}

function copyWithNewerScreens(preset) {
  return presetAction(async () => {
    const id = Date.now();
    await putPreset({ id, key: `preset-${id}`, name: `${preset.name} · new screens`, thumb: preset.thumb, scene: withNewerScreens(preset.scene) });
    state.selected = `preset-${id}`;
  });
}

function builtInInspector(preset) {
  return [
    h('h3', {}, preset.name),
    h('img', { class: 'preset-thumb', src: preset.thumb, alt: preset.name }),
    h('div', { class: 'field' }, h('button', { class: 'primary wide', onclick: () => openPreset(preset) }, 'Open this preset')),
    h('p', { class: 'note' }, 'This preset comes with the tool. After changing it, use “Save this scene” to keep your own version.'),
  ];
}

function presetInspector(preset) {
  if (preset.builtIn) return builtInInspector(preset);
  const name = h('input', { type: 'text', value: preset.name, 'aria-label': 'Preset name' });
  name.addEventListener('change', () => presetAction(() => putPreset({ ...preset, name: name.value.trim() || preset.name })));
  return [
    h('h3', {}, 'Preset'),
    h('img', { class: 'preset-thumb', src: preset.thumb, alt: preset.name }),
    h('div', { class: 'field' }, h('label', {}, 'Name'), name),
    h('div', { class: 'field' },
      h('button', { class: 'primary wide', onclick: () => openPreset(preset) }, 'Open this preset'),
      h('button', { class: 'wide', onclick: () => {
        if (window.confirm(`Replace “${preset.name}” with the scene on the stage?`)) savePreset(preset);
      } }, 'Replace with current scene'),
      h('button', { class: 'wide', onclick: () => copyWithNewerScreens(preset) }, 'Make a copy with the newest screens'),
      h('button', { class: 'wide', onclick: () => downloadPresetFile(preset) }, 'Download backup file'),
      h('button', { class: 'wide', onclick: () => {
        if (window.confirm(`Delete “${preset.name}”?`)) presetAction(() => deletePreset(preset.id));
      } }, 'Delete')),
    h('p', { class: 'note' }, 'Presets are saved in this browser on this computer. Download a backup file to keep a copy anywhere, or to open it on another computer.'),
  ];
}

function renderElements() {
  const row = (key, ic, name, extra = []) => h('div', {
    class: 'el' + (state.selected === key ? ' on' : ''),
    onclick: () => { state.selected = key; renderPanels(); },
  }, h('span', { class: 'ic' }, ic), h('span', { class: 'nm' }, name), extra);
  const stop = (fn) => (e) => { e.stopPropagation(); fn(); };
  const eye = (item, what, fn) => h('button', {
    class: 'eye' + (item.hidden ? ' off' : ''), title: `${item.hidden ? 'Show' : 'Hide'} ${what}`,
    'aria-pressed': String(!!item.hidden), onclick: stop(fn),
  }, icon(item.hidden ? EYE_OFF_SVG : EYE_SVG));
  const holoRow = (p, holo) => {
    const el = row(holo.key, '◇', holo.name, [
      eye(holo, 'hologram', () => { holo.hidden = !holo.hidden; updateHologram(holo, p.anchor); renderPanels(); }),
      h('button', { title: 'Remove', onclick: stop(() => removeHologram(p, holo)) }, '✕'),
    ]);
    el.classList.add('child');
    return el;
  };
  $('elements').replaceChildren(
    h('h3', {}, 'Scene'),
    row('background', '▦', 'Background'),
    row('camera', '◎', 'Camera'),
    row('shadows', '◐', 'Light & shadow'),
    row('frames', '▥', 'Swap frames'),
    h('h3', { style: 'margin-top:14px' }, 'Devices'),
    ...state.phones.flatMap((p) => [row(p.id, '▯', p.name + (p.hidden ? ' (hidden)' : ''), [
      eye(p, 'phone', () => toggleHidden(p)),
      h('button', { title: 'Duplicate', onclick: stop(() => duplicatePhone(p)) }, '⧉'),
      h('button', { title: 'Remove', onclick: stop(() => removePhone(p)) }, '✕'),
    ]), ...p.holos.map((holo) => holoRow(p, holo))]),
    h('button', { class: 'add', onclick: () => {
      const p = buildPhone({
        finish: 'natural', model: 'iphone15pro', preset: 'gems-tip',
        rot: { x: -20, y: -22, z: 6 }, x: (Math.random() - .5) * 0.9, z: -0.35, lift: 0.25,
      });
      state.selected = p.id; renderPanels();
    } }, '+ Add phone'),
    h('h3', { style: 'margin-top:14px' }, 'Images'),
    ...state.images.map((x) => row(x.key, '▣', imageLabel(x), [
      eye(x, 'image', () => { x.hidden = !x.hidden; updateSceneImage(x); renderPanels(); }),
      h('button', { title: 'Duplicate', onclick: stop(() => { state.selected = addSceneImage({ ...imageSpec(x), x: x.x + 0.3 }).key; renderPanels(); }) }, '⧉'),
      h('button', { title: 'Remove', onclick: stop(() => removeSceneImage(x)) }, '✕'),
    ])),
    h('button', { class: 'add', onclick: () => { imageTarget = null; $('imageFiles').multiple = true; $('imageFiles').click(); } }, '+ Add images'),
    h('button', { class: 'add', onclick: () => { state.selected = addSceneImage({ y: controls.target.y }).key; renderPanels(); } }, '+ Add a story cover'),
    h('h3', { style: 'margin-top:14px' }, 'My presets'),
    ...allPresets().map((x) => row(x.key, h('img', { class: 'preset-ic', src: x.thumb, alt: '' }), x.name)),
    h('button', { class: 'add', onclick: () => savePreset() }, '+ Save this scene'),
    state.presets.length ? h('button', { class: 'add', onclick: () => downloadAllPresetsFile() }, '↓ Download my presets for team') : '',
    h('button', { class: 'add', onclick: () => $('presetFile').click() }, '+ Open a backup file'),
    state.presetError ? h('p', { class: 'note warn' }, state.presetError) : '',
    h('h3', { style: 'margin-top:14px' }, '3D text'),
    ...state.texts.map((t) => row(t.key, 'T', t.content.replaceAll('\n', ' ') || t.name, [
      eye(t, 'text', () => { t.hidden = !t.hidden; updateText(t); renderPanels(); }),
      h('button', { title: 'Remove', onclick: stop(() => removeText(t)) }, '✕'),
    ])),
    state.texts.length > 1 ? row('all-text', 'T', 'All text together') : '',
    h('button', { class: 'add', onclick: () => { state.selected = addText().key; renderPanels(); } }, '+ Add 3D text'),
  );
}

const placeChips = (item) => (state.frames > 1
  ? [chips('Place in frame', Array.from({ length: state.frames }, (_, i) => ({ i, label: `Frame ${i + 1}` })), () => false,
    ({ i }) => { item.x = xAtScreen(item, frameCenter(i)); placeItem(item); renderInspector(); })]
  : []);

function framesInspector() {
  const n = state.frames;
  const label = (it) => (it.kind === 'text' ? `“${it.content.replaceAll('\n', ' ')}”` : it.kind === 'image' ? imageLabel(it) : it.name);
  if (n < 2) return [h('h3', {}, 'Swap frames'), h('p', { class: 'note' }, 'Choose two or more frames at the top of the page first.')];
  return [
    h('h3', {}, 'Swap frames'),
    ...Array.from({ length: n }, (_, i) => h('div', { class: 'frame-row' },
      h('strong', {}, String(i + 1)),
      h('span', { class: 'nm' }, itemsInFrame(i).map(label).join(', ') || 'Empty'),
      h('button', { title: `Swap with frame ${i}`, onclick: () => swapFrames(i, i - 1), ...(i === 0 ? { disabled: '' } : {}) }, '←'),
      h('button', { title: `Swap with frame ${i + 2}`, onclick: () => swapFrames(i, i + 1), ...(i === n - 1 ? { disabled: '' } : {}) }, '→'))),
    h('p', { class: 'note' }, 'The arrows swap everything in a frame with its neighbour. Holograms and attached text travel with their phone.'),
  ];
}

function holoInspector({ phone, holo }) {
  const upd = () => updateHologram(holo, phone.anchor);
  const num = (label, min, max, step, key, unit) => slider(label, min, max, step, () => holo[key], (v) => { holo[key] = v; upd(); }, unit);
  const pick = async (v) => {
    holo.imageFile = null;
    await setHologramImage(holo, { visual: v.id, url: v.url, name: null }, phone.anchor);
    renderInspector();
  };
  const pickUpload = async (u) => {
    holo.imageFile = u.file;
    await setHologramImage(holo, { visual: 'upload', url: u.url, name: u.name }, phone.anchor);
    renderPanels();
  };
  return [
    h('h3', {}, `Hologram on ${phone.name}`),
    h('div', { class: 'field' }, h('label', {}, 'Visual', h('span', {}, holo.imageName || '')),
      h('div', { class: 'chips' },
        HOLO_VISUALS.filter((v) => !v.retired).map((v) => h('button', { class: holo.visual === v.id ? 'on' : '', onclick: () => pick(v) }, v.label)),
        state.uploads.map((u) => h('button', {
          class: holo.visual === 'upload' && holo.imageName === u.name ? 'on' : '', onclick: () => pickUpload(u),
        }, `Uploaded · ${u.label}`)),
        h('button', {
          class: holo.visual === 'upload' && !state.uploads.some((u) => u.name === holo.imageName) ? 'on' : '',
          onclick: () => { holoTarget = { phone, holo }; $('holoFile').click(); },
        }, 'Choose image…'))),
    chips('Layering', [{ label: 'Always on top', on: true }, { label: 'In 3D space', on: false }], (o) => (holo.onTop !== false) === o.on,
      (o) => { holo.onTop = o.on; upd(); renderInspector(); }),
    chips('Direction', [{ label: 'Facing out', tilt: 0 }, { label: 'Standing up', tilt: 90 }], (d) => holo.tilt === d.tilt,
      (d) => { holo.tilt = d.tilt; holo.turn = 0; upd(); renderInspector(); }),
    num('Transparency', 0, 100, 1, 'transparency', '%'),
    num('Size', .2, 3, .01, 'size'),
    num('Distance from the screen', 0, 1.5, .01, 'out'),
    num('Move left / right', -2, 2, .01, 'x'),
    num('Move up / down', -2, 2, .01, 'y'),
    num('Tilt from the screen', 0, 90, 1, 'tilt', '°'),
    num('Turn', -90, 90, 1, 'turn', '°'),
    colorField('Hologram colour', () => holo.tint, (v) => { holo.tint = v; upd(); }),
    num('Colour strength', 0, 1, .01, 'tintAmount'),
    num('Glow', 0, 1, .01, 'glow'),
    num('Lines', 0, 1, .01, 'lines'),
    num('Light beam', 0, 1, .01, 'beam'),
    chips('Soften where the beam starts', [{ label: 'Off', on: false }, { label: 'On', on: true }], (o) => holo.softStart === o.on,
      (o) => { holo.softStart = o.on; upd(); renderInspector(); }),
  ];
}

const imageLabel = (x) => x.imageName || SCENE_IMAGES.find((v) => v.id === x.visual)?.label || x.name;

function imageInspector(x) {
  const num = (label, min, max, step, key, unit) => slider(label, min, max, step, () => x[key], (v) => { x[key] = v; updateSceneImage(x); }, unit);
  const turn = (label, limit, axis) => slider(label, -limit, limit, 1, () => x.rot[axis], (v) => { x.rot[axis] = v; updateSceneImage(x); }, '°');
  const pick = async (v) => {
    x.imageFile = null;
    await loadSceneImage(x, { visual: v.id, url: v.url, name: null });
    renderPanels();
  };
  const pickUpload = async (u) => {
    x.imageFile = u.file;
    await loadSceneImage(x, { visual: 'upload', url: u.url, name: u.name });
    renderPanels();
  };
  return [
    h('h3', {}, 'Image'),
    h('div', { class: 'field' }, h('label', {}, 'Picture', h('span', {}, imageLabel(x))),
      h('div', { class: 'chips' },
        SCENE_IMAGES.filter((v) => !v.retired).map((v) => h('button', { class: x.visual === v.id ? 'on' : '', onclick: () => pick(v) }, v.label)),
        state.uploads.map((u) => h('button', {
          class: x.visual === 'upload' && x.imageName === u.name ? 'on' : '', onclick: () => pickUpload(u),
        }, `Uploaded · ${u.label}`)),
        h('button', {
          class: x.visual === 'upload' && !state.uploads.some((u) => u.name === x.imageName) ? 'on' : '',
          onclick: () => { imageTarget = x; $('imageFiles').multiple = false; $('imageFiles').click(); },
        }, 'Choose image…'))),
    chips('Blend', [{ label: 'Normal', v: 'normal' }, { label: 'Light glow', v: 'glow' }], (o) => (x.blend || 'normal') === o.v,
      (o) => { x.blend = o.v; updateSceneImage(x); renderInspector(); }),
    ...placeChips(x),
    num('Size', .1, 10, .01, 'size'),
    num('Move left / right', -MAX_PHONE_X, MAX_PHONE_X, .01, 'x'),
    num('Move up / down', -1, 3, .01, 'y'),
    num('Move back / forward', -3, 3, .01, 'z'),
    turn('Turn', 180, 'y'),
    turn('Tilt back', 90, 'x'),
    turn('Roll', 180, 'z'),
    num('Transparency', 0, 100, 1, 'transparency', '%'),
    slider('Rounded corners', 0, .5, .01, () => x.corners, (v) => { x.corners = v; paintSceneImage(x); }),
  ];
}

function textInspector(t) {
  const area = h('textarea', { rows: 2, 'aria-label': 'Text' });
  area.value = t.content;
  area.addEventListener('input', () => { t.content = area.value; rebuildText(t); renderElements(); });
  const move = (label, min, max, key) => slider(label, min, max, .01, () => t[key], (v) => { t[key] = v; updateText(t); });
  const turn = (label, limit, axis) => slider(label, -limit, limit, 1, () => t.rot[axis], (v) => { t.rot[axis] = v; updateText(t); }, '°');
  const shape = (label, min, max, step, key) => slider(label, min, max, step, () => t[key], (v) => { t[key] = v; rebuildText(t); });
  return [
    h('h3', {}, '3D text'),
    h('div', { class: 'field' }, h('label', {}, 'Text'), area),
    chips('Attached to', [{ label: 'Scene', phone: null }, ...state.phones.map((p) => ({ label: p.name, phone: p }))],
      (o) => (o.phone?.id ?? null) === t.attachedTo, (o) => { attachText(t, o.phone); renderInspector(); }),
    ...(t.attachedTo ? [] : placeChips(t)),
    shape('Size', .05, .8, .01, 'size'),
    shape('Depth', .005, .4, .005, 'depth'),
    shape('Thickness', 0, .03, .001, 'thickness'),
    shape('Letter spacing', -.03, .2, .002, 'spacing'),
    shape('Line spacing', .6, 2, .05, 'lineSpacing'),
    colorField('Text colour', () => t.color, (v) => { t.color = v; updateText(t); }),
    colorField('Colour after the first line', () => t.accent || t.color, (v) => { t.accent = v; updateText(t); }),
    slider('Glow', 0, 1, .01, () => t.glow, (v) => { t.glow = v; updateText(t); }),
    colorField('Glow colour', () => t.glowColor, (v) => { t.glowColor = v; updateText(t); }),
    move('Move left / right (X)', -MAX_PHONE_X, MAX_PHONE_X, 'x'),
    move('Move up / down (Y)', -1, 3, 'y'),
    move('Move back / forward (Z)', -3, 3, 'z'),
    turn('Turn', 180, 'y'),
    turn('Tilt back', 90, 'x'),
    turn('Roll', 180, 'z'),
  ];
}

function allTextInspector() {
  const texts = state.texts, free = () => texts.filter((x) => !x.attachedTo), first = texts[0];
  const each = (fn, rebuild) => { for (const x of texts) { fn(x); (rebuild ? rebuildText : updateText)(x); } };
  const shape = (label, min, max, step, key) => slider(label, min, max, step, () => first[key], (v) => each((x) => { x[key] = v; }, true));
  const style = (key) => (v) => each((x) => { x[key] = v; });
  let lastShift = 0;
  return [
    h('h3', {}, `All text (${texts.length})`),
    h('p', { class: 'note' }, 'Every change here is applied to all 3D text at once. Text attached to a phone keeps its place on that phone.'),
    h('div', { class: 'field' }, h('button', { class: 'primary wide', onclick: () => { for (const x of free()) { x.y = round(controls.target.y); updateText(x); } } }, 'Centre all text vertically on the screen')),
    slider('Move all up / down', -1.5, 1.5, .01, () => 0, (v) => { for (const x of free()) { x.y = round(x.y + v - lastShift); updateText(x); } lastShift = v; }),
    slider('Move all back / forward', -3, 3, .01, () => first.z, (v) => { for (const x of free()) { x.z = v; updateText(x); } }),
    shape('Size', .05, .8, .01, 'size'),
    shape('Depth', .005, .4, .005, 'depth'),
    shape('Thickness', 0, .03, .001, 'thickness'),
    shape('Letter spacing', -.03, .2, .002, 'spacing'),
    shape('Line spacing', .6, 2, .05, 'lineSpacing'),
    colorField('Text colour', () => first.color, style('color')),
    colorField('Colour after the first line', () => first.accent || first.color, style('accent')),
    slider('Glow', 0, 1, .01, () => first.glow, style('glow')),
    colorField('Glow colour', () => first.glowColor, style('glowColor')),
    slider('Tilt back', -90, 90, 1, () => first.rot.x, (v) => each((x) => { x.rot.x = v; }), '°'),
    slider('Turn', -180, 180, 1, () => first.rot.y, (v) => each((x) => { x.rot.y = v; }), '°'),
  ];
}

function renderInspector() {
  const ins = $('inspector');
  const sel = state.selected;
  if (sel === 'camera') {
    ins.replaceChildren(h('h3', {}, 'Camera'),
      chips('View', CAMERA_VIEWS, () => false, (v) => setView(v)),
      slider('Lens (lower is flatter)', 12, 70, 1, () => state.fov, (v) => { state.fov = v; applyFov(); }, '°'),
      h('p', { class: 'note' }, 'Drag the canvas to orbit around the phones, scroll to zoom, right-drag to pan.'));
    return;
  }
  if (sel === 'shadows') {
    const s = state.shadow;
    ins.replaceChildren(h('h3', {}, 'Light & shadow'),
      slider('Shadow strength', 0, 1, .01, () => s.opacity, (v) => { s.opacity = v; applyLight(); }),
      slider('Shadow softness', 1, 25, 1, () => s.softness, (v) => { s.softness = v; applyLight(); }),
      slider('Light direction', 0, 360, 1, () => s.turn, (v) => { s.turn = v; applyLight(); }, '°'),
      slider('Light height', 15, 88, 1, () => s.height, (v) => { s.height = v; applyLight(); }, '°'),
      slider('Light brightness', 0, 4, .05, () => s.brightness, (v) => { s.brightness = v; applyLight(); }));
    return;
  }
  if (sel === 'background') {
    const bg = currentBg();
    const kids = [
      h('h3', {}, 'Background'),
      h('div', { class: 'field' }, h('label', {}, 'Choose a background'),
        h('div', { class: 'chips' }, BACKGROUNDS.filter((b) => !b.retired || b.id === state.bg).map((b) => h('button', {
          class: 'bg-chip' + (b.id === state.bg ? ' on' : ''),
          onclick: () => { state.bg = b.id; repaintBg(); renderInspector(); },
        }, h('span', { class: 'bg-dot', style: `background:${b.swatch}` }), b.label)))),
    ];
    if (bg?.source) kids.push(h('p', { class: 'note' }, `Taken from Approved UI: ${bg.source}.`));
    if (state.bg === 'custom') {
      const topIn = h('input', { type: 'color', value: state.customTop });
      const botIn = h('input', { type: 'color', value: state.customBottom });
      topIn.addEventListener('input', () => { state.customTop = topIn.value; repaintBg(); });
      botIn.addEventListener('input', () => { state.customBottom = botIn.value; repaintBg(); });
      kids.push(h('div', { class: 'field' }, h('label', {}, 'Top & bottom colours'), h('div', { class: 'row-inline' }, topIn, botIn)));
    }
    if (hasGlow(bg)) {
      kids.push(slider('Glow strength (1 = as approved)', 0, 2, .05, () => state.hazeStrength, (v) => { state.hazeStrength = v; repaintBg(); }));
    }
    kids.push(h('p', { class: 'note' }, 'See-through exports only the phones and their shadows. With several frames, one background runs across all of them.'));
    ins.replaceChildren(...kids);
    return;
  }
  if (sel === 'frames') { ins.replaceChildren(...framesInspector()); return; }
  const holoSel = findHolo(sel);
  if (holoSel) { ins.replaceChildren(...holoInspector(holoSel)); return; }
  if (sel === 'all-text' && state.texts.length) { ins.replaceChildren(...allTextInspector()); return; }
  const textSel = findText(sel);
  if (textSel) { ins.replaceChildren(...textInspector(textSel)); return; }
  const imageSel = findImage(sel);
  if (imageSel) { ins.replaceChildren(...imageInspector(imageSel)); return; }
  const presetSel = findPreset(sel);
  if (presetSel) { ins.replaceChildren(...presetInspector(presetSel)); return; }
  const p = findPhone(sel);
  if (!p) { state.selected = 'background'; renderInspector(); return; }
  const upd = () => placePhone(p);
  const activeModel = MODELS.find((m) => m.id === p.model);
  ins.replaceChildren(
    h('h3', {}, p.name),
    h('div', { class: 'field' }, h('label', {}, 'Visibility'),
      h('div', { class: 'chips' },
        h('button', { class: p.hidden ? '' : 'on', onclick: () => { if (p.hidden) toggleHidden(p); } }, 'Shown'),
        h('button', { class: p.hidden ? 'on' : '', onclick: () => { if (!p.hidden) toggleHidden(p); } }, 'Hidden'))),
    h('div', { class: 'field' },
      h('label', {}, '3D phone model', h('span', { class: 'badge' }, activeModel ? activeModel.badge : 'Custom .glb')),
      h('div', { class: 'chips' },
        ...MODELS.map((m) => h('button', {
          class: p.model === m.id ? 'on' : '',
          onclick: () => swapModel(p, m.id),
        }, m.label)),
        h('button', {
          class: p.model === 'custom' ? 'on' : '',
          onclick: () => { uploadTarget = p; $('glbFile').click(); },
        }, p.customModelLabel ? `.glb: ${p.customModelLabel}` : 'Choose .glb…'),
      )),
    h('p', { class: 'note' }, activeModel ? activeModel.note : `Loaded custom model (${p.customModelLabel}).`),
    h('div', { class: 'field' },
      h('label', {}, 'Screen', h('span', {}, p.imageName || 'placeholder')),
      h('div', { class: 'chips' },
        ...SCREEN_PRESETS.map((sp) => h('button', {
          class: p.presetId === sp.id ? 'on' : '',
          onclick: () => { applyScreenPreset(p, sp.id); renderInspector(); },
        }, sp.label)),
        ...state.uploads.map((u) => h('button', {
          class: p.presetId === 'upload' && p.imageName === u.name ? 'on' : '',
          onclick: () => setScreen(p, u.file, false),
        }, `Uploaded · ${u.label}`)),
        h('button', {
          class: p.presetId === 'upload' && !state.uploads.some((u) => u.name === p.imageName) ? 'on' : '',
          onclick: () => { uploadTarget = p; $('file').click(); },
        }, 'Choose image…'),
      )),
    h('div', { class: 'field' }, h('label', {}, 'Hologram'),
      h('div', { class: 'chips' },
        p.holos.map((x, i) => h('button', { onclick: () => { state.selected = x.key; renderPanels(); } }, `Edit hologram ${i + 1}`)),
        h('button', { onclick: () => { state.selected = addHologram(p).key; renderPanels(); } }, '+ Add hologram'))),
    h('div', { class: 'field' }, h('label', {}, 'Hardware finish', h('span', {}, FINISHES.find((f) => f.id === p.finish).label)),
      h('div', { class: 'chips' }, FINISHES.map((f) => h('button', {
        class: 'swatch' + (f.id === p.finish ? ' on' : ''), title: f.label, style: `background:${f.color}`,
        onclick: () => { setFinish(p, f.id); renderInspector(); },
      })))),
    chips('Pose', POSES, () => false, (pose) => { p.rot = { x: 0, y: 0, z: 0, ...pose.rot }; p.lift = pose.lift; upd(); renderInspector(); }),
    slider('Turn', -180, 180, 1, () => p.rot.y, (v) => { p.rot.y = v; upd(); }, '°'),
    slider('Tilt back', -90, 90, 1, () => p.rot.x, (v) => { p.rot.x = v; upd(); }, '°'),
    slider('Roll', -180, 180, 1, () => p.rot.z, (v) => { p.rot.z = v; upd(); }, '°'),
    ...placeChips(p),
    slider('Move left / right', -MAX_PHONE_X, MAX_PHONE_X, .01, () => p.x, (v) => { p.x = v; upd(); }),
    slider('Move back / forward', -3, 3, .01, () => p.z, (v) => { p.z = v; upd(); }),
    slider('Lift off the floor', -0.5, 2, .01, () => p.lift, (v) => { p.lift = v; upd(); }),
    slider('Size', .4, 2.5, .01, () => p.scale, (v) => { p.scale = v; upd(); }),
  );
}

function prependStoreBanner(ins) {
  if (state.size.id === 'iphone' || findPreset(state.selected) || ins.querySelector('[data-store-banner]')) return;
  ins.prepend(h('div', { class: 'field', 'data-store-banner': '1', style: 'padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,.08);margin-bottom:10px' },
    h('p', { class: 'note', style: 'margin:0 0 8px' }, `Editing ${state.size.label} only — changes here stay on this store size and do not affect App Store iPhone 6.9″.`),
    h('button', { class: 'wide', onclick: resqueezeCurrentStore }, 'Re-squeeze from iPhone 6.9″')));
}

function renderPanels() {
  renderElements();
  renderInspector();
  prependStoreBanner($('inspector'));
}

const sizeSelect = $('size');
SIZES.forEach((s) => sizeSelect.append(h('option', { value: s.id }, `${s.label} · ${s.w}×${s.h}`)));
sizeSelect.addEventListener('change', () => switchStoreSize(sizeSelect.value));
$('export').addEventListener('click', exportPng);
$('exportAll').addEventListener('click', exportAllSizes);

const framesSelect = $('frames');
for (let n = 1; n <= MAX_FRAMES; n++) framesSelect.append(h('option', { value: n }, n === 1 ? '1 (single)' : `${n} side by side`));
framesSelect.addEventListener('change', () => { userEdited = true; setFrames(Number(framesSelect.value)); });

const storePreview = initStorePreview({
  renderSceneFrames: (w, hgt) => renderFramesForTarget(w, hgt),
  sceneFrameCount: () => state.frames,
});

function showView(view) {
  for (const b of $('views').querySelectorAll('button')) b.classList.toggle('on', b.dataset.view === view);
  document.body.dataset.view = view;
  $('layout').hidden = view !== 'studio';
  $('store').hidden = view !== 'store';
  if (view === 'store') storePreview.refresh();
  else layoutStage();
}
$('views').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-view]');
  if (b) showView(b.dataset.view);
});

const MOBILE_QUERY = window.matchMedia('(max-width: 820px)');
function showPane(pane) {
  $('layout').dataset.pane = pane;
  for (const b of $('mtabs').querySelectorAll('button')) b.classList.toggle('on', b.dataset.pane === pane);
}
$('mtabs').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-pane]');
  if (b) showPane(b.dataset.pane);
});
$('elements').addEventListener('click', (e) => {
  if (!MOBILE_QUERY.matches || e.target.closest('button')) return;
  if (e.target.closest('.el')) showPane('inspector');
});

// Start immediately on the v2 7-frame banner.
new ResizeObserver(layoutStage).observe($('stageWrap'));
restoreScene(BUILT_IN_PRESETS[0].scene);
state.selected = BUILT_IN_PRESETS[0].key;
renderPanels();
savedSnapshot = JSON.stringify(captureScene());
draftSnapshot = savedSnapshot;

controls.addEventListener('end', () => { if (bootReady) userEdited = true; });
$('inspector').addEventListener('input', () => { if (bootReady && !findPreset(state.selected)) userEdited = true; });
$('inspector').addEventListener('click', (e) => { if (bootReady && e.target.closest('.chips button') && !findPreset(state.selected)) userEdited = true; });
stage.addEventListener('drop', () => { if (bootReady) userEdited = true; });

const rawSlug = new URLSearchParams(window.location.search).get('preset')?.toLowerCase();
if (!rawSlug) window.history.replaceState(null, '', `${window.location.pathname}?preset=story-row`);
const linkedSlug = rawSlug === 'story-row' ? null : rawSlug;
const linkedBuiltin = linkedSlug ? findPreset(`builtin-${linkedSlug}`) : null;
if (linkedBuiltin) openPreset(linkedBuiltin, true);

(async () => {
  const lockWarn = setTimeout(() => {
    state.presetError = 'An older open tab of 3D phone mockups is pausing your saved presets. Close your other tabs of this page and they will appear here automatically.';
    renderPanels();
  }, 800);
  const [loadedTeam] = await Promise.all([
    loadTeamPresets(),
    presetAction(async () => {}),
  ]);
  clearTimeout(lockWarn);
  teamPresets = loadedTeam;
  if (!userEdited) {
    if (linkedSlug) {
      const savedMatch = allPresets().find((x) => x.name.trim().toLowerCase() === linkedSlug || x.key.toLowerCase() === linkedSlug);
      if (savedMatch) openPreset(savedMatch, true);
    } else if (state.presets.length) {
      openPreset(orderedUserPresets()[0], true);
    } else if (teamPresets.length) {
      openPreset(teamPresets[0], true);
    } else {
      const draft = await getDraft().catch(() => null);
      if (draft?.userEdited && draft?.scene) {
        restoreScene(draft.scene);
        userEdited = true;
        draftSnapshot = JSON.stringify(captureScene());
      }
      renderPanels();
    }
  } else {
    renderPanels();
  }
  bootReady = true;
  persistDraftNow();
})();

setInterval(persistDraftNow, 1500);
window.addEventListener('pagehide', persistDraftNow);

const presetFileInput = h('input', { type: 'file', id: 'presetFile', accept: '.json,application/json', hidden: '' });
document.body.append(presetFileInput);
presetFileInput.addEventListener('change', (e) => {
  const f = e.target.files[0];
  if (f) importPresetFile(f);
  e.target.value = '';
});

renderer.setAnimationLoop(() => {
  if (document.body.dataset.view === 'store') return;
  controls.update();
  renderer.render(scene, camera);
});
