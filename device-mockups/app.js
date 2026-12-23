import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const SIZES = [
  { id: 'iphone', label: 'App Store iPhone 6.9″', w: 1320, h: 2868 },
  { id: 'play', label: 'Google Play phone', w: 1080, h: 1920 },
  { id: 'ipad', label: 'App Store iPad 13″', w: 2064, h: 2752 },
  { id: 'feature', label: 'Google Play feature graphic', w: 1024, h: 500 },
  { id: 'wide', label: 'Wide 16:9', w: 1920, h: 1080 },
  { id: 'square', label: 'Square', w: 2048, h: 2048 },
];

// StoryCity app backgrounds & gradients (mobile-rn defaultTheme.ts, ScriptedFtueConstants.ts & Figma App Store board)
const BACKGROUNDS = [
  {
    id: 'night', label: 'App Night + Glow', swatch: '#241b46',
    top: '#241b46', bottom: '#170c35',
    hazes: [['#00c2ff', .20, .20, .62], ['#b36bff', .84, .74, .62]],
  },
  {
    id: 'adventure', label: 'Start Adventure', swatch: '#00a8e8',
    angle: 90, top: '#0087b3', bottom: '#00c2ff',
    hazes: [['#b36bff', .50, .45, .72], ['#241b46', .12, .92, .55]],
  },
  {
    id: 'appblue', label: 'App Primary Blue', swatch: '#009EFF',
    angle: 135, top: '#0259A1', bottom: '#009EFF',
    hazes: [['#6AC1F7', .80, .18, .58], ['#241b46', .15, .85, .58]],
  },
  {
    id: 'portal', label: 'Welcome Portal', swatch: '#2A2458',
    top: '#2A2458', bottom: '#10052E',
    hazes: [['#6B46C1', .22, .25, .60], ['#009EFF', .82, .76, .56]],
  },
  {
    id: 'summons', label: 'Summons Amethyst', swatch: '#4D2C78',
    top: '#4D2C78', bottom: '#05020C',
    hazes: [['#b36bff', .24, .22, .62], ['#FF7AAB', .82, .75, .52]],
  },
  {
    id: 'knight', label: 'Knight Ember', swatch: '#B85C17',
    top: '#3A2040', bottom: '#1A0E06',
    hazes: [['#FD6A01', .78, .24, .58], ['#FFD02F', .20, .78, .48]],
  },
  {
    id: 'vault', label: 'Vault Indigo', swatch: '#2A1A5E',
    top: '#2A1A5E', bottom: '#050609',
    hazes: [['#3FB4FF', .78, .22, .58], ['#8386f1', .22, .78, .58]],
  },
  {
    id: 'dusk', label: 'Dusk', swatch: '#6e3470',
    top: '#2a1b4a', bottom: '#6e3470',
    hazes: [['#ff7aa8', .80, .25, .58], ['#b36bff', .18, .80, .58]],
  },
  {
    id: 'sea', label: 'Deep Sea', swatch: '#0b2b45',
    top: '#0b2b45', bottom: '#06131f',
    hazes: [['#00c2ff', .76, .20, .58], ['#2fd4b0', .20, .84, .55]],
  },
  { id: 'nightsolid', label: 'App Night Solid', swatch: '#170c35', solid: '#170c35' },
  { id: 'raised', label: 'App Raised Solid', swatch: '#241b46', solid: '#241b46' },
  { id: 'none', label: 'See-through (PNG)', swatch: 'transparent' },
  { id: 'mist', label: 'Light Mist', swatch: '#eef0f4', solid: '#eef0f4' },
  { id: 'white', label: 'White', swatch: '#ffffff', solid: '#ffffff' },
  { id: 'custom', label: 'Custom Gradient', swatch: '#b36bff' },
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
  { id: 'gems-card', label: 'Gems · Open Card', url: 'screens/gems-card.png' },
  { id: 'gems-tip', label: 'Gems · Map & Tip', url: 'screens/gems-onboard.png' },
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
  bg: 'night',    // StoryCity App Night + Glow by default
  hazeStrength: 1,
  stars: true,
  customTop: '#241b46',
  customBottom: '#0087b3',
  fov: 28,
  shadow: { opacity: .45, softness: 12, turn: 32, height: 60, brightness: 2.1 },
  selected: 1,
  phones: [],
};

// Deterministic star dust positions matching the Figma App Store board
const STARS = Array.from({ length: 34 }, (_, i) => {
  const s = (n) => ((Math.sin((i + 1) * n * 12.9898) * 43758.5453) % 1 + 1) % 1;
  return { x: s(1), y: s(2), r: 0.8 + s(3) * 2.2, a: 0.22 + s(4) * 0.55, four: i % 6 === 0 };
});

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

const camera = new THREE.PerspectiveCamera(state.fov, 16 / 9, 0.05, 100);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: state.shadow.opacity }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const sun = new THREE.DirectionalLight(0xffffff, state.shadow.brightness);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 });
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
  paintBackground(ctx, w, h, BACKGROUNDS.find((b) => b.id === (variant % 2 ? 'portal' : 'night')), 1, true);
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
  const preset = SCREEN_PRESETS.find((s) => s.id === presetId) || SCREEN_PRESETS[2];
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

async function swapModel(phone, modelId, customUrl = null, customLabel = null) {
  const token = (phone.loadToken = (phone.loadToken || 0) + 1);
  phone.model = modelId;
  if (customLabel) phone.customModelLabel = customLabel;
  if (customUrl) phone.customModelUrl = customUrl;
  // Show instant CAD rig while async GLB loads so phone is never invisible
  if (!phone.rig) {
    phone.rig = buildCadRig(phone);
    phone.group.add(phone.rig);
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
  phone.rig = newRig;
  phone.group.add(newRig);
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
    group, rig: null, tintMats: [], screenMat, imageName: null, presetId: spec.preset || 'gems-card',
    customModelUrl: spec.customModelUrl || null, customModelLabel: spec.customModelLabel || null,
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
  const box = new THREE.Box3().setFromObject(g);
  if (!box.isEmpty()) g.position.y = -box.min.y + p.lift;
}

function setFinish(p, id) {
  p.finish = id;
  applyFinishToMats(p);
}

function setScreen(p, file) {
  p.presetId = 'upload';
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

function removePhone(p) {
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
    customModelUrl: p.customModelUrl, customModelLabel: p.customModelLabel,
    rot: { ...p.rot }, x: p.x + 0.52, z: p.z - 0.25, lift: p.lift, scale: p.scale,
  });
  if (p.screenMat.map && p.presetId === 'upload') {
    copy.presetId = 'upload';
    copy.screenMat.map = p.screenMat.map.clone();
    copy.screenMat.map.needsUpdate = true;
    copy.screenMat.needsUpdate = true;
    copy.imageName = p.imageName;
  }
  state.selected = copy.id;
  renderPanels();
}

function applyLight() {
  const s = state.shadow;
  floor.material.opacity = s.opacity;
  sun.intensity = s.brightness;
  sun.shadow.radius = s.softness;
  sun.shadow.blurSamples = 16;
  const el = s.height * DEG, az = s.turn * DEG;
  sun.position.set(Math.cos(el) * Math.sin(az) * LIGHT_DISTANCE, Math.sin(el) * LIGHT_DISTANCE, Math.cos(el) * Math.cos(az) * LIGHT_DISTANCE);
}

function applyFov() {
  const a = camera.aspect;
  camera.fov = a >= 1 ? state.fov : 2 * Math.atan(Math.tan((state.fov * DEG) / 2) / a) / DEG;
  camera.updateProjectionMatrix();
}

function setView(v) {
  camera.position.set(...v.pos);
  controls.target.set(...v.target);
  controls.update();
}

function hexAlpha(hex, alpha) {
  const c = hex.replace('#', '');
  const r = parseInt(c.slice(0, 2), 16), g = parseInt(c.slice(2, 4), 16), b = parseInt(c.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function paintBackground(ctx, w, h, bg, hazeMul = state.hazeStrength, drawStars = state.stars) {
  ctx.clearRect(0, 0, w, h);
  if (!bg || bg.id === 'none') return;
  if (bg.solid) {
    ctx.fillStyle = bg.solid;
    ctx.fillRect(0, 0, w, h);
    return;
  }
  const top = bg.id === 'custom' ? state.customTop : bg.top;
  const bottom = bg.id === 'custom' ? state.customBottom : bg.bottom;
  const ang = ((bg.angle ?? 180) - 90) * DEG;
  const cx = w / 2, cy = h / 2, rad = Math.hypot(w, h) / 2;
  const lin = bg.angle
    ? ctx.createLinearGradient(cx - Math.cos(ang) * rad, cy - Math.sin(ang) * rad, cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad)
    : ctx.createLinearGradient(0, 0, 0, h);
  lin.addColorStop(0, top);
  lin.addColorStop(1, bottom);
  ctx.fillStyle = lin;
  ctx.fillRect(0, 0, w, h);

  const hazes = bg.hazes || (bg.id === 'custom' ? [['#00c2ff', .22, .22, .55], ['#b36bff', .82, .76, .55]] : []);
  if (hazeMul > 0 && hazes.length) {
    const maxDim = Math.max(w, h);
    for (const [color, fx, fy, rf = 0.58] of hazes) {
      const r = maxDim * rf;
      const g = ctx.createRadialGradient(fx * w, fy * h, 0, fx * w, fy * h, r);
      g.addColorStop(0, hexAlpha(color, Math.min(1, 0.46 * hazeMul)));
      g.addColorStop(0.65, hexAlpha(color, Math.min(1, 0.14 * hazeMul)));
      g.addColorStop(1, hexAlpha(color, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  }

  if (drawStars) {
    const scale = Math.max(w, h) / 1400;
    ctx.save();
    for (const st of STARS) {
      const sx = st.x * w, sy = st.y * h, sr = st.r * scale;
      ctx.fillStyle = `rgba(255,255,255,${st.a})`;
      if (st.four) {
        ctx.beginPath();
        const arm = sr * 2.6, waist = sr * 0.55;
        ctx.moveTo(sx, sy - arm);
        ctx.quadraticCurveTo(sx + waist, sy - waist, sx + arm, sy);
        ctx.quadraticCurveTo(sx + waist, sy + waist, sx, sy + arm);
        ctx.quadraticCurveTo(sx - waist, sy + waist, sx - arm, sy);
        ctx.quadraticCurveTo(sx - waist, sy - waist, sx, sy - arm);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}

const currentBg = () => BACKGROUNDS.find((b) => b.id === state.bg);

function layoutStage() {
  const wrap = $('stageWrap').getBoundingClientRect();
  const pad = wrap.width < 600 ? 20 : 48;
  const { w, h } = state.size;
  const k = Math.min((wrap.width - pad) / w, (wrap.height - pad) / h);
  const sw = Math.max(50, Math.floor(w * k)), sh = Math.max(50, Math.floor(h * k));
  stage.style.width = sw + 'px';
  stage.style.height = sh + 'px';
  renderer.setSize(sw, sh);
  camera.aspect = sw / sh;
  applyFov();
  const dpr = Math.min(2, window.devicePixelRatio);
  bgCanvas.width = sw * dpr; bgCanvas.height = sh * dpr;
  paintBackground(bgCanvas.getContext('2d'), bgCanvas.width, bgCanvas.height, currentBg());
  $('export').textContent = `Export PNG · ${w}×${h}`;
}

function repaintBg() {
  paintBackground(bgCanvas.getContext('2d'), bgCanvas.width, bgCanvas.height, currentBg());
}

function exportPng() {
  const { w, h, id } = state.size;
  const prev = renderer.getSize(new THREE.Vector2());
  const prevRatio = renderer.getPixelRatio();
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  renderer.render(scene, camera);
  const out = document.createElement('canvas');
  out.width = w; out.height = h;
  const ctx = out.getContext('2d');
  paintBackground(ctx, w, h, currentBg());
  ctx.drawImage(renderer.domElement, 0, 0);
  renderer.setPixelRatio(prevRatio);
  renderer.setSize(prev.x, prev.y, false);
  out.toBlob((blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `storycity-mockup-${id}-${w}x${h}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }, 'image/png');
}

const raycaster = new THREE.Raycaster();
function phoneAt(clientX, clientY) {
  const r = renderer.domElement.getBoundingClientRect();
  const ndc = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hit = raycaster.intersectObjects(state.phones.map((p) => p.group), true)[0];
  if (!hit) return null;
  let o = hit.object;
  while (o && o.userData.phoneId === undefined) o = o.parent;
  return state.phones.find((p) => p.id === o?.userData.phoneId) || null;
}

let downAt = null;
renderer.domElement.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > CLICK_SLOP_PX) return;
  const p = phoneAt(e.clientX, e.clientY);
  if (p) { state.selected = p.id; renderPanels(); }
});

stage.addEventListener('dragover', (e) => { e.preventDefault(); stage.classList.add('drop'); });
stage.addEventListener('dragleave', () => stage.classList.remove('drop'));
stage.addEventListener('drop', (e) => {
  e.preventDefault();
  stage.classList.remove('drop');
  const files = [...e.dataTransfer.files];
  const glb = files.find((f) => /\.(glb|gltf)$/i.test(f.name));
  const p = phoneAt(e.clientX, e.clientY) || state.phones.find((x) => x.id === state.selected) || state.phones[0];
  if (!p) return;
  state.selected = p.id;
  if (glb) {
    swapModel(p, 'custom', URL.createObjectURL(glb), glb.name);
    return;
  }
  const img = files.find((f) => f.type.startsWith('image/'));
  if (img) setScreen(p, img);
});

let uploadTarget = null;
$('file').addEventListener('change', (e) => {
  const f = e.target.files[0];
  if (f && uploadTarget) setScreen(uploadTarget, f);
  e.target.value = '';
});
$('glbFile').addEventListener('change', (e) => {
  const f = e.target.files[0];
  if (f && uploadTarget) swapModel(uploadTarget, 'custom', URL.createObjectURL(f), f.name);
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

function renderElements() {
  const row = (key, ic, name, extra = []) => h('div', {
    class: 'el' + (state.selected === key ? ' on' : ''),
    onclick: () => { state.selected = key; renderPanels(); },
  }, h('span', { class: 'ic' }, ic), h('span', { class: 'nm' }, name), extra);
  const stop = (fn) => (e) => { e.stopPropagation(); fn(); };
  $('elements').replaceChildren(
    h('h3', {}, 'Scene'),
    row('background', '▦', 'App backgrounds'),
    row('camera', '◎', 'Camera'),
    row('shadows', '◐', 'Light & shadow'),
    h('h3', { style: 'margin-top:14px' }, 'Devices'),
    ...state.phones.map((p) => row(p.id, '▯', p.name, [
      h('button', { title: 'Duplicate', onclick: stop(() => duplicatePhone(p)) }, '⧉'),
      h('button', { title: 'Remove', onclick: stop(() => removePhone(p)) }, '✕'),
    ])),
    h('button', { class: 'add', onclick: () => {
      const p = buildPhone({
        finish: 'natural', model: 'iphone15pro', preset: 'gems-tip',
        rot: { x: -20, y: -22, z: 6 }, x: (Math.random() - .5) * 0.9, z: -0.35, lift: 0.25,
      });
      state.selected = p.id; renderPanels();
    } }, '+ Add phone'),
  );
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
      h('h3', {}, 'App backgrounds & gradients'),
      h('div', { class: 'field' }, h('label', {}, 'StoryCity & utility presets'),
        h('div', { class: 'chips' }, BACKGROUNDS.map((b) => h('button', {
          class: 'bg-chip' + (b.id === state.bg ? ' on' : ''),
          onclick: () => { state.bg = b.id; repaintBg(); renderInspector(); },
        }, h('span', { class: 'bg-dot', style: `background:${b.swatch}` }), b.label)))),
    ];
    if (state.bg === 'custom') {
      const topIn = h('input', { type: 'color', value: state.customTop });
      const botIn = h('input', { type: 'color', value: state.customBottom });
      topIn.addEventListener('input', () => { state.customTop = topIn.value; repaintBg(); });
      botIn.addEventListener('input', () => { state.customBottom = botIn.value; repaintBg(); });
      kids.push(h('div', { class: 'field' }, h('label', {}, 'Top & bottom colours'), h('div', { class: 'row-inline' }, topIn, botIn)));
    }
    if (!bg?.solid && bg?.id !== 'none') {
      kids.push(slider('Glow haze strength', 0, 1.6, .05, () => state.hazeStrength, (v) => { state.hazeStrength = v; repaintBg(); }));
      const starBtn = h('button', {
        class: state.stars ? 'on' : '',
        onclick: () => { state.stars = !state.stars; repaintBg(); renderInspector(); },
      }, state.stars ? '★ Star dust: On' : '☆ Star dust: Off');
      kids.push(h('div', { class: 'field' }, h('label', {}, 'Sparkles'), h('div', { class: 'chips' }, starBtn)));
    }
    kids.push(h('p', { class: 'note' }, 'App Night + Glow, Start Adventure, App Primary Blue, Welcome Portal, Summons, Knight and Vault use the exact colours from the StoryCity app theme. See-through exports only the phones and their shadows.'));
    ins.replaceChildren(...kids);
    return;
  }
  const p = state.phones.find((x) => x.id === sel);
  if (!p) { state.selected = 'background'; renderInspector(); return; }
  const upd = () => placePhone(p);
  const activeModel = MODELS.find((m) => m.id === p.model);
  ins.replaceChildren(
    h('h3', {}, p.name),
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
        h('button', {
          class: p.presetId === 'upload' ? 'on' : '',
          onclick: () => { uploadTarget = p; $('file').click(); },
        }, 'Choose image…'),
      )),
    h('div', { class: 'field' }, h('label', {}, 'Hardware finish', h('span', {}, FINISHES.find((f) => f.id === p.finish).label)),
      h('div', { class: 'chips' }, FINISHES.map((f) => h('button', {
        class: 'swatch' + (f.id === p.finish ? ' on' : ''), title: f.label, style: `background:${f.color}`,
        onclick: () => { setFinish(p, f.id); renderInspector(); },
      })))),
    chips('Pose', POSES, () => false, (pose) => { p.rot = { x: 0, y: 0, z: 0, ...pose.rot }; p.lift = pose.lift; upd(); renderInspector(); }),
    slider('Turn', -180, 180, 1, () => p.rot.y, (v) => { p.rot.y = v; upd(); }, '°'),
    slider('Tilt back', -90, 90, 1, () => p.rot.x, (v) => { p.rot.x = v; upd(); }, '°'),
    slider('Roll', -180, 180, 1, () => p.rot.z, (v) => { p.rot.z = v; upd(); }, '°'),
    slider('Move left / right', -3, 3, .01, () => p.x, (v) => { p.x = v; upd(); }),
    slider('Move back / forward', -3, 3, .01, () => p.z, (v) => { p.z = v; upd(); }),
    slider('Lift off the floor', 0, 2, .01, () => p.lift, (v) => { p.lift = v; upd(); }),
    slider('Size', .4, 2.5, .01, () => p.scale, (v) => { p.scale = v; upd(); }),
  );
}

function renderPanels() { renderElements(); renderInspector(); }

const sizeSelect = $('size');
SIZES.forEach((s) => sizeSelect.append(h('option', { value: s.id }, `${s.label} · ${s.w}×${s.h}`)));
sizeSelect.addEventListener('change', () => { state.size = SIZES.find((s) => s.id === sizeSelect.value); layoutStage(); });
$('export').addEventListener('click', exportPng);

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

// Open with two real Blender iPhone 15 Pro Max models showing Gems V5 over StoryCity App Night + Glow
buildPhone({ finish: 'black', model: 'iphone15pro', preset: 'gems-card', rot: { x: -14, y: 20, z: -4 }, x: -0.22, z: 0.22, lift: 0.12 });
buildPhone({ finish: 'natural', model: 'iphone15pro', preset: 'gems-tip', rot: { x: -20, y: -22, z: 6 }, x: 0.30, z: -0.35, lift: 0.28, scale: 0.94 });
setView(CAMERA_VIEWS[0]);
applyLight();
renderPanels();
new ResizeObserver(layoutStage).observe($('stageWrap'));
layoutStage();

renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, camera);
});
