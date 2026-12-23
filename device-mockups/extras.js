import * as THREE from 'three';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { Font } from 'three/addons/loaders/FontLoader.js';

export const STORY_COVERS = [
  { id: 'cover-tales', label: 'Tales from the Incident', url: 'screens/cover-tales.webp' },
  { id: 'cover-frightnight', label: 'Frightnight Ghost Tours', url: 'screens/cover-frightnight.webp' },
  { id: 'cover-barista', label: 'Tips From Your Barista', url: 'screens/cover-barista.webp' },
  { id: 'cover-alice', label: 'Alice Through the Tear', url: 'screens/cover-alice.webp' },
  { id: 'cover-laundromat', label: "Dictator's Laundromat", url: 'screens/cover-laundromat.webp' },
  { id: 'cover-squeaky', label: 'Have You Seen Squeaky?', url: 'screens/cover-squeaky.webp' },
  { id: 'cover-omicron', label: 'Omicron', url: 'screens/cover-omicron.webp' },
  { id: 'cover-cookout', label: 'The Unexpected Cookout', url: 'screens/cover-cookout.webp' },
  { id: 'cover-pirate', label: 'Pirate Captain', url: 'screens/cover-pirate.webp' },
];

export const HOLO_VISUALS = [
  { id: 'mode-cards', label: 'Mode selection cards', url: 'img/holo-mode-cards.webp' },
  { id: 'mode-walk', label: 'Mode · Step Counting', url: 'img/holo-mode-walk.webp' },
  { id: 'mode-route', label: 'Mode · Pick a Route', url: 'img/holo-mode-route.webp' },
  { id: 'mode-hunt', label: 'Mode · Photo Hunt', url: 'img/holo-mode-hunt.webp' },
  { id: 'mode-treadmill', label: 'Mode · Treadmill', url: 'img/holo-mode-treadmill.webp' },
  { id: 'audio-player', label: 'Audio player bar', url: 'img/holo-audio-player.webp' },
  { id: 'brighid', label: 'Character · Brighid', url: 'img/holo-brighid.webp' },
  { id: 'chane', label: 'Character · Chane', url: 'img/holo-chane.webp' },
  { id: 'guide', label: 'Story guide', url: 'img/holo-guide.png' },
  { id: 'gem', label: 'Gem', url: 'img/holo-gem.svg' },
  { id: 'stranger', label: 'Hooded stranger', url: 'img/holo-stranger.webp' },
  { id: 'envelope', label: 'Sealed envelope', url: 'img/holo-envelope.webp' },
  { id: 'vault', label: 'Secret vault', url: 'img/holo-vault.webp' },
  { id: 'compass', label: 'Compass', url: 'img/holo-compass.webp' },
  { id: 'knight', label: 'Knight', url: 'img/holo-knight.webp', retired: true },
  ...STORY_COVERS,
];
const FONT_URL = 'fonts/darker-grotesque-800.ttf';
const BRAND_GLOW = '#00c2ff';
const DEG = Math.PI / 180;

const HOLO_TEXTURE_PX = 1024;
const HOLO_PAD = 0.14;
const HOLO_LINES = 70;
const SCREEN_GAP = 0.004;
const BEAM_BASE = { w: 0.2, h: 0.05 };
const BEAM_MAX_ALPHA = 0.5;
const BEAM_SOFT_REACH = 0.45;

const BEAM_VERTEX = `
attribute vec2 beamUv;
varying vec2 vBeam;
void main() { vBeam = beamUv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const BEAM_FRAGMENT = `
uniform vec3 tint;
uniform float strength, softReach;
varying vec2 vBeam;
void main() {
  float start = softReach > 0.0 ? smoothstep(0.0, softReach, vBeam.y) : 1.0;
  gl_FragColor = vec4(tint, strength * (1.0 - vBeam.y) * start);
  #include <colorspace_fragment>
}`;

const HALO_TEXTURE_PX = 1024;
const HALO_PAD_EM = 1.7;
const HALO_BLURS_EM = [0.08, 0.2, 0.2, 0.5, 0.5];
const HALO_GAP = 0.004;
const LINE_HEIGHT_EM = 0.86;
const CAP_HEIGHT_EM = 0.6;
const MAX_BEVEL_DEPTH = 0.008;
const SIDE_GLOW = 0.22;
const SIDE_SHADE = 0.12;

const HOLO_VERTEX = `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const HOLO_FRAGMENT = `
#define HALO_SAMPLES 72
#define GOLDEN_ANGLE 2.39996
uniform sampler2D map;
uniform vec3 tint;
uniform vec2 haloRadius;
uniform float tintAmount, opacity, glow, lines, lineCount;
varying vec2 vUv;
void main() {
  vec4 c = texture2D(map, vUv);
  float halo = 0.0;
  for (int i = 0; i < HALO_SAMPLES; i++) {
    float a = float(i) * GOLDEN_ANGLE;
    float r = (float(i) + 0.5) / float(HALO_SAMPLES);
    halo += texture2D(map, vUv + vec2(cos(a), sin(a)) * haloRadius * r).a;
  }
  halo /= float(HALO_SAMPLES);
  // Lines fade out once they are too small to draw cleanly, otherwise small previews shimmer.
  float visible = 1.0 - smoothstep(0.2, 0.5, fwidth(vUv.y) * lineCount);
  float scan = 1.0 - lines * visible * (0.5 + 0.5 * sin(vUv.y * lineCount * 6.28318));
  float lum = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
  vec3 holo = tint * (0.35 + 1.3 * lum) + vec3(0.5 * lum * lum);
  float bodyA = c.a * scan;
  float haloA = halo * glow * (1.0 - c.a);
  float a = bodyA + haloA;
  gl_FragColor = vec4((mix(c.rgb, holo, tintAmount) * bodyA + tint * haloA) / max(a, 0.0001), a * opacity);
  #include <colorspace_fragment>
}`;

let nextId = 1;
const noRaycast = () => {};

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

export function isHoloHit(uv) {
  return !!uv && Math.abs(uv.x - 0.5) <= 0.5 - HOLO_PAD && Math.abs(uv.y - 0.5) <= 0.5 - HOLO_PAD;
}

export function buildHologram(spec = {}) {
  const id = nextId++;
  const holo = {
    kind: 'holo', key: `holo-${id}`, name: 'Hologram', hidden: false,
    visual: 'guide', imageUrl: null, imageName: null,
    tilt: 0, turn: 0, x: 0, y: 0.15, out: 0.4, size: 0.75,
    transparency: 20, tint: BRAND_GLOW, tintAmount: 0.5, glow: 0.15, lines: 0.35, beam: 0, softStart: true, onTop: true,
    ...spec, content: { w: 1, h: 1 },
  };
  if (holo.onTop === undefined) holo.onTop = true;
  holo.panel = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    vertexShader: HOLO_VERTEX, fragmentShader: HOLO_FRAGMENT,
    transparent: true, depthWrite: false, depthTest: !holo.onTop, side: THREE.DoubleSide,
    uniforms: {
      map: { value: null }, tint: { value: new THREE.Color() }, haloRadius: { value: new THREE.Vector2() },
      tintAmount: { value: 0 }, opacity: { value: 1 }, glow: { value: 0 }, lines: { value: 0 }, lineCount: { value: HOLO_LINES },
    },
  }));
  holo.panel.visible = false;
  holo.holder = new THREE.Group();
  holo.holder.add(holo.panel);
  const beamGeo = new THREE.BufferGeometry();
  beamGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(8 * 3), 3));
  beamGeo.setAttribute('beamUv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 1]), 2));
  beamGeo.setIndex([0, 1, 2, 3].flatMap((i) => { const j = (i + 1) % 4; return [i, j, 4 + j, i, 4 + j, 4 + i]; }));
  holo.beamMesh = new THREE.Mesh(beamGeo, new THREE.ShaderMaterial({
    vertexShader: BEAM_VERTEX, fragmentShader: BEAM_FRAGMENT, transparent: true, depthWrite: false, depthTest: !holo.onTop, side: THREE.DoubleSide,
    uniforms: { tint: { value: new THREE.Color() }, strength: { value: 0 }, softReach: { value: 0 } },
  }));
  holo.beamMesh.frustumCulled = false;
  holo.beamMesh.raycast = noRaycast;
  holo.beamMesh.renderOrder = holo.onTop ? 10 : 1;
  holo.panel.renderOrder = holo.onTop ? 11 : 2;
  holo.group = new THREE.Group();
  holo.group.userData.itemKey = holo.key;
  holo.group.add(holo.holder, holo.beamMesh);
  return holo;
}

export async function setHologramImage(holo, { visual, url, name }, anchor) {
  const token = (holo.loadToken = (holo.loadToken || 0) + 1);
  const img = await loadImage(url);
  if (holo.loadToken !== token) return;
  const iw = img.naturalWidth || HOLO_TEXTURE_PX, ih = img.naturalHeight || HOLO_TEXTURE_PX;
  const k = (HOLO_TEXTURE_PX * (1 - 2 * HOLO_PAD)) / Math.max(iw, ih);
  const pad = HOLO_TEXTURE_PX * HOLO_PAD;
  const c = document.createElement('canvas');
  c.width = Math.round(iw * k + 2 * pad); c.height = Math.round(ih * k + 2 * pad);
  c.getContext('2d').drawImage(img, pad, pad, iw * k, ih * k);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const u = holo.panel.material.uniforms;
  u.map.value?.dispose();
  u.map.value = tex;
  u.haloRadius.value.set((pad * 0.9) / c.width, (pad * 0.9) / c.height);
  const longest = Math.max(iw, ih);
  holo.content = { w: iw / longest, h: ih / longest };
  Object.assign(holo, { visual, imageUrl: url, imageName: name });
  holo.panel.visible = true;
  updateHologram(holo, anchor);
}

export function updateHologram(holo, anchor) {
  const { panel, holder, beamMesh } = holo;
  const w = holo.content.w * holo.size, h = holo.content.h * holo.size;
  const padWorld = (HOLO_PAD / (1 - 2 * HOLO_PAD)) * holo.size;
  panel.scale.set(w + 2 * padWorld, h + 2 * padWorld, 1);
  // As it tilts towards standing, the pivot slides to the bottom edge so the visual never sinks into the phone.
  panel.position.y = (h / 2) * Math.sin(holo.tilt * DEG);
  holder.position.set(anchor.x + holo.x, anchor.y + holo.y, anchor.front + SCREEN_GAP + holo.out);
  holder.rotation.set(holo.tilt * DEG, holo.turn * DEG, 0);
  holder.updateMatrix();
  panel.updateMatrix();

  const opacity = 1 - holo.transparency / 100;
  const onTop = holo.onTop !== false;
  panel.material.depthTest = !onTop;
  beamMesh.material.depthTest = !onTop;
  beamMesh.renderOrder = onTop ? 10 : 1;
  panel.renderOrder = onTop ? 11 : 2;
  const u = panel.material.uniforms;
  u.tint.value.set(holo.tint);
  u.tintAmount.value = holo.tintAmount;
  u.opacity.value = opacity;
  u.glow.value = holo.glow * 2;
  u.lines.value = holo.lines;

  const beam = beamMesh.material.uniforms;
  beam.tint.value.set(holo.tint);
  beam.strength.value = holo.beam * BEAM_MAX_ALPHA * opacity;
  beam.softReach.value = holo.softStart ? BEAM_SOFT_REACH : 0;
  const pos = beamMesh.geometry.attributes.position;
  const v = new THREE.Vector3();
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy], i) => {
    pos.setXYZ(i, anchor.x + holo.x + sx * BEAM_BASE.w, anchor.y + holo.y + sy * BEAM_BASE.h, anchor.front + SCREEN_GAP);
    v.set((sx * w) / 2, panel.position.y + (sy * h) / 2, 0).applyMatrix4(holder.matrix);
    pos.setXYZ(4 + i, v.x, v.y, v.z);
  });
  pos.needsUpdate = true;
  beamMesh.visible = panel.visible && holo.beam > 0;
  holo.group.visible = !holo.hidden;
}

export function disposeHologram(holo) {
  holo.loadToken = (holo.loadToken || 0) + 1;
  holo.group.removeFromParent();
  holo.panel.material.uniforms.map.value?.dispose();
  for (const m of [holo.panel, holo.beamMesh]) { m.geometry.dispose(); m.material.dispose(); }
}

export const SCENE_IMAGES = [
  { id: 'flow-map', label: 'Flowing map', url: 'img/flow-map.webp?v=19', castsShadow: false, defaultBlend: 'glow' },
  ...HOLO_VISUALS,
  { id: 'cover-wall', label: 'Story library wall', url: 'screens/cover-wall.webp?v=19' },
];
const SCENE_IMAGE_MAX_PX = 2048;
const HIT_GRID = 64;

export function isImageOpaqueAt(image, uv) {
  if (!uv || !image.alphaGrid) return true;
  const gx = Math.min(HIT_GRID - 1, Math.max(0, Math.floor(uv.x * HIT_GRID)));
  const gy = Math.min(HIT_GRID - 1, Math.max(0, Math.floor((1 - uv.y) * HIT_GRID)));
  return image.alphaGrid[gy * HIT_GRID + gx] > 28;
}

export function buildSceneImage(spec = {}) {
  const id = nextId++;
  const defBlend = SCENE_IMAGES.find((v) => v.id === (spec.visual || 'cover-tales'))?.defaultBlend || 'normal';
  const image = {
    kind: 'image', key: `image-${id}`, name: 'Image', hidden: false, visual: 'cover-tales', imageUrl: null, imageName: null, imageFile: null,
    x: 0, y: 1, z: 0.4, size: 0.8, rot: { x: 0, y: 0, z: 0 }, transparency: 0, corners: 0.06, blend: defBlend, blendExplicit: spec.blend !== undefined, ...spec, content: { w: 1, h: 1 },
  };
  image.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  }));
  image.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.2 });
  image.mesh.renderOrder = 1;
  image.mesh.castShadow = true;
  image.mesh.visible = false;
  image.group = new THREE.Group();
  image.group.rotation.order = 'YXZ';
  image.group.userData.itemKey = image.key;
  image.group.add(image.mesh);
  updateSceneImage(image);
  return image;
}

export async function loadSceneImage(image, { visual, url, name }) {
  const token = (image.loadToken = (image.loadToken || 0) + 1);
  const img = await loadImage(url);
  if (image.loadToken !== token) return;
  const meta = SCENE_IMAGES.find((v) => v.id === visual);
  Object.assign(image, { visual, imageUrl: url, imageName: name, source: img });
  if (meta?.defaultBlend && !image.blendExplicit) image.blend = meta.defaultBlend;
  image.mesh.castShadow = meta?.castsShadow ?? true;
  paintSceneImage(image);
}

export function paintSceneImage(image) {
  const img = image.source;
  if (!img) return;
  const iw = img.naturalWidth || HOLO_TEXTURE_PX, ih = img.naturalHeight || HOLO_TEXTURE_PX;
  const longest = Math.max(iw, ih);
  const k = img.src.endsWith('.svg') ? HOLO_TEXTURE_PX / longest : Math.min(1, SCENE_IMAGE_MAX_PX / longest);
  const c = document.createElement('canvas');
  c.width = Math.round(iw * k); c.height = Math.round(ih * k);
  const ctx = c.getContext('2d');
  ctx.beginPath();
  ctx.roundRect(0, 0, c.width, c.height, image.corners * Math.min(c.width, c.height));
  ctx.clip();
  ctx.drawImage(img, 0, 0, c.width, c.height);
  const hc = document.createElement('canvas');
  hc.width = HIT_GRID; hc.height = HIT_GRID;
  const hctx = hc.getContext('2d');
  hctx.drawImage(c, 0, 0, HIT_GRID, HIT_GRID);
  const hd = hctx.getImageData(0, 0, HIT_GRID, HIT_GRID).data;
  image.alphaGrid = Uint8Array.from({ length: HIT_GRID * HIT_GRID }, (_, i) => hd[i * 4 + 3]);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  image.mesh.material.map?.dispose();
  image.mesh.material.map = tex;
  image.mesh.material.needsUpdate = true;
  image.mesh.customDepthMaterial.map = tex;
  image.mesh.customDepthMaterial.needsUpdate = true;
  image.content = { w: iw / longest, h: ih / longest };
  image.mesh.visible = true;
  updateSceneImage(image);
}

export function updateSceneImage(image) {
  image.group.position.set(image.x, image.y, image.z);
  image.group.rotation.set(image.rot.x * DEG, image.rot.y * DEG, image.rot.z * DEG);
  image.group.visible = !image.hidden;
  image.mesh.scale.set(image.content.w * image.size, image.content.h * image.size, 1);
  image.mesh.material.opacity = 1 - image.transparency / 100;
  const wantBlend = image.blend === 'glow' ? THREE.AdditiveBlending : THREE.NormalBlending;
  if (image.mesh.material.blending !== wantBlend) {
    image.mesh.material.blending = wantBlend;
    image.mesh.material.needsUpdate = true;
  }
}

export function disposeSceneImage(image) {
  image.loadToken = (image.loadToken || 0) + 1;
  image.group.removeFromParent();
  image.mesh.material.map?.dispose();
  image.mesh.customDepthMaterial?.dispose();
  image.mesh.geometry.dispose();
  image.mesh.material.dispose();
}

let fontPromise = null;
const loadFont = () => (fontPromise ||= new TTFLoader().loadAsync(FONT_URL).then((json) => new Font(json)));

export function buildText(spec = {}) {
  const id = nextId++;
  const text = {
    kind: 'text', key: `text-${id}`, name: 'Text', hidden: false, attachedTo: null,
    content: '[Your headline]', size: 0.16, depth: 0.05, thickness: 0.004, spacing: 0, lineSpacing: 1,
    x: 0, y: 1.95, z: 0.1, rot: { x: 0, y: 0, z: 0 },
    color: '#ffffff', accent: null, glow: 0.7, glowColor: BRAND_GLOW, ...spec,
  };
  text.faceMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  text.accentMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  text.sideMat = new THREE.MeshPhysicalMaterial({ roughness: 0.35, metalness: 0.2, clearcoat: 0.4 });
  text.glyphs = new THREE.Group();
  text.halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  }));
  text.halo.raycast = noRaycast;
  text.group = new THREE.Group();
  text.group.rotation.order = 'YXZ';
  text.group.userData.itemKey = text.key;
  text.group.add(text.halo, text.glyphs);
  updateText(text);
  return text;
}

export function updateText(text) {
  text.group.position.set(text.x, text.y, text.z);
  text.group.rotation.set(text.rot.x * DEG, text.rot.y * DEG, text.rot.z * DEG);
  text.group.scale.setScalar(text.builtSize ? text.size / text.builtSize : 1);
  text.group.visible = !text.hidden;
  text.faceMat.color.set(text.color);
  text.accentMat.color.set(text.accent || text.color);
  text.sideMat.color.set(text.color).multiplyScalar(SIDE_SHADE);
  text.sideMat.emissive.set(text.glowColor);
  text.sideMat.emissiveIntensity = text.glow * SIDE_GLOW;
  text.halo.material.color.set(text.glowColor);
  text.halo.material.opacity = text.glow;
  text.halo.visible = text.glow > 0 && !!text.halo.material.map;
}

function tracePath(ctx, points, ox, oy) {
  points.forEach((p, i) => (i ? ctx.lineTo(p.x + ox, p.y + oy) : ctx.moveTo(p.x + ox, p.y + oy)));
  ctx.closePath();
}

function paintHalo(text, placed, w, h) {
  const pad = text.size * HALO_PAD_EM;
  const worldW = w + 2 * pad, worldH = h + 2 * pad;
  const k = HALO_TEXTURE_PX / Math.max(worldW, worldH);
  const c = document.createElement('canvas');
  c.width = Math.ceil(worldW * k); c.height = Math.ceil(worldH * k);
  const ctx = c.getContext('2d');
  // Only the blurred shadow lands on the canvas: the letters themselves are drawn one canvas-width off to the left.
  const away = c.width * 2;
  ctx.shadowColor = '#fff';
  ctx.shadowOffsetX = away;
  ctx.setTransform(k, 0, 0, -k, c.width / 2 - away, c.height / 2);
  ctx.beginPath();
  for (const { shape, x, y } of placed) {
    tracePath(ctx, shape.getPoints(8), x, y);
    for (const hole of shape.holes) tracePath(ctx, hole.getPoints(8), x, y);
  }
  for (const blur of HALO_BLURS_EM) {
    ctx.shadowBlur = blur * text.size * k * 2;
    ctx.fill('evenodd');
  }
  text.halo.material.map?.dispose();
  text.halo.material.map = new THREE.CanvasTexture(c);
  text.halo.material.needsUpdate = true;
  text.halo.scale.set(worldW, worldH, 1);
}

export async function rebuildText(text) {
  const token = (text.buildToken = (text.buildToken || 0) + 1);
  const font = await loadFont();
  if (text.buildToken !== token) return;
  const { glyphs, resolution } = font.data;
  const lines = text.content.split('\n');
  const lineStep = text.size * LINE_HEIGHT_EM * text.lineSpacing;
  const blockH = (lines.length - 1) * lineStep + text.size * CAP_HEIGHT_EM;
  const placed = [];
  let blockW = 0;
  lines.forEach((line, row) => {
    const chars = [...line];
    const advances = chars.map((ch) => ((glyphs[ch] || glyphs['?']).ha * text.size) / resolution + text.spacing);
    const width = advances.reduce((a, b) => a + b, 0) - (chars.length ? text.spacing : 0);
    blockW = Math.max(blockW, width);
    let x = -width / 2;
    const y = blockH / 2 - text.size * CAP_HEIGHT_EM - row * lineStep;
    chars.forEach((ch, i) => {
      for (const shape of font.generateShapes(ch, text.size)) placed.push({ shape, x, y, row });
      x += advances[i];
    });
  });

  clearGlyphs(text);
  const bevelThickness = Math.min(MAX_BEVEL_DEPTH, text.depth / 3);
  for (const { shape, x, y, row } of placed) {
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: text.depth, curveSegments: 8, bevelEnabled: true, bevelSegments: 3, bevelThickness, bevelSize: text.thickness,
    });
    const mesh = new THREE.Mesh(geo, [row ? text.accentMat : text.faceMat, text.sideMat]);
    mesh.position.set(x, y, 0);
    mesh.castShadow = true;
    text.glyphs.add(mesh);
  }
  text.halo.position.z = -bevelThickness - HALO_GAP;
  if (placed.length) paintHalo(text, placed, blockW, blockH);
  text.halo.scale.multiplyScalar(placed.length ? 1 : 0);
  text.builtSize = text.size;
  updateText(text);
}

function clearGlyphs(text) {
  for (const m of [...text.glyphs.children]) { m.geometry.dispose(); text.glyphs.remove(m); }
}

export function disposeText(text) {
  text.buildToken = (text.buildToken || 0) + 1;
  clearGlyphs(text);
  text.group.removeFromParent();
  text.halo.material.map?.dispose();
  text.halo.geometry.dispose();
  for (const m of [text.halo.material, text.faceMat, text.accentMat, text.sideMat]) m.dispose();
}
