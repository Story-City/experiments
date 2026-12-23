import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const SIZES = [
  { id: 'wide', label: 'Wide 16:9', w: 1920, h: 1080 },
  { id: 'iphone', label: 'App Store iPhone 6.9″', w: 1320, h: 2868 },
  { id: 'ipad', label: 'App Store iPad 13″', w: 2064, h: 2752 },
  { id: 'play', label: 'Google Play phone', w: 1080, h: 1920 },
  { id: 'feature', label: 'Google Play feature graphic', w: 1024, h: 500 },
  { id: 'square', label: 'Square', w: 2048, h: 2048 },
];

const BACKGROUNDS = [
  { id: 'none', label: 'See-through' },
  { id: 'white', label: 'White', solid: '#ffffff' },
  { id: 'mist', label: 'Mist', solid: '#eef0f4' },
  { id: 'night', label: 'Night', top: '#241b46', bottom: '#170c35', hazes: [['#00c2ff', .2, .22], ['#b36bff', .85, .72]] },
  { id: 'dusk', label: 'Dusk', top: '#2a1b4a', bottom: '#6e3470', hazes: [['#ff7aa8', .8, .25], ['#b36bff', .15, .8]] },
  { id: 'sea', label: 'Deep sea', top: '#0b2b45', bottom: '#06131f', hazes: [['#00c2ff', .75, .2], ['#2fd4b0', .2, .85]] },
  { id: 'custom', label: 'Pick a colour' },
];

const FINISHES = [
  { id: 'black', label: 'Black', color: '#2a2b2e', metal: .85, rough: .32 },
  { id: 'silver', label: 'Silver', color: '#d9dadc', metal: .95, rough: .22 },
  { id: 'gold', label: 'Gold', color: '#d9b98a', metal: .95, rough: .25 },
  { id: 'green', label: 'Green', color: '#7ea58a', metal: .9, rough: .28 },
  { id: 'blue', label: 'Blue', color: '#3d5f80', metal: .9, rough: .28 },
  { id: 'purple', label: 'Purple', color: '#8f6fc4', metal: .9, rough: .28 },
];

const POSES = [
  { id: 'lying', label: 'Lying flat', rot: { x: -90 }, lift: 0 },
  { id: 'standing', label: 'Standing', rot: { x: 0 }, lift: 0 },
  { id: 'leaning', label: 'Leaning back', rot: { x: -22 }, lift: 0 },
  { id: 'floating', label: 'Floating', rot: { x: -28, z: 8 }, lift: .45 },
];

const CAMERA_VIEWS = [
  { id: 'angled', label: 'Angled', pos: [0.95, 2.0, 1.85], target: [0, 0, 0] },
  { id: 'top', label: 'Top down', pos: [0, 3.4, 0.01], target: [0, 0, 0] },
  { id: 'front', label: 'Front', pos: [0, 0.8, 3.4], target: [0, 0.7, 0] },
  { id: 'low', label: 'Low', pos: [1.7, 0.45, 2.4], target: [0, 0.55, 0] },
];

const PHONE = { w: 0.716, h: 1.467, depth: 0.05, bevel: 0.014, radius: 0.115, bezel: 0.028, screenRadius: 0.092 };
const FRONT_Z = PHONE.depth / 2 + PHONE.bevel;
const SCREEN_W = PHONE.w - 2 * PHONE.bezel;
const SCREEN_H = PHONE.h - 2 * PHONE.bezel;
const PLACEHOLDER_PX = { w: 660, h: 1434 };
const CLICK_SLOP_PX = 4;
const LIGHT_DISTANCE = 7;
const DEG = Math.PI / 180;

const state = {
  size: SIZES[0],
  bg: 'mist',
  customBg: '#ffd9e6',
  fov: 30,
  shadow: { opacity: .38, softness: 10, turn: 35, height: 62, brightness: 1.6 },
  selected: 'camera',
  phones: [],
};

const $ = (id) => document.getElementById(id);
const stage = $('stage');
const bgCanvas = $('bg');

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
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

function uvFromBounds(geo) {
  geo.computeBoundingBox();
  const b = geo.boundingBox;
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) - b.min.x) / (b.max.x - b.min.x), (pos.getY(i) - b.min.y) / (b.max.y - b.min.y));
  }
  uv.needsUpdate = true;
  return geo;
}

const GEO = (() => {
  const body = new THREE.ExtrudeGeometry(roundedRect(PHONE.w - 2 * PHONE.bevel, PHONE.h - 2 * PHONE.bevel, PHONE.radius - PHONE.bevel), {
    depth: PHONE.depth, bevelEnabled: true, bevelThickness: PHONE.bevel, bevelSize: PHONE.bevel, bevelSegments: 6, curveSegments: 32,
  });
  body.center();
  const bump = new THREE.ExtrudeGeometry(roundedRect(0.3, 0.3, 0.07), { depth: 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 3, curveSegments: 16 });
  return {
    body,
    glass: new THREE.ShapeGeometry(roundedRect(PHONE.w - 0.012, PHONE.h - 0.012, PHONE.radius - 0.006), 32),
    screen: uvFromBounds(new THREE.ShapeGeometry(roundedRect(SCREEN_W, SCREEN_H, PHONE.screenRadius), 32)),
    island: new THREE.ShapeGeometry(roundedRect(0.19, 0.054, 0.027), 16),
    bump,
    lens: new THREE.CylinderGeometry(0.052, 0.052, 0.02, 32),
  };
})();

const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x060608, roughness: 0.12, metalness: 0, clearcoat: 1 });
const blackMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
const lensMat = new THREE.MeshPhysicalMaterial({ color: 0x0b0d12, roughness: 0.05, metalness: 0.3, clearcoat: 1 });

async function placeholderTexture(variant) {
  await document.fonts.load('800 64px "Darker Grotesque"').catch(() => {});
  const { w, h } = PLACEHOLDER_PX;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  paintBackground(ctx, w, h, BACKGROUNDS.find((b) => b.id === (variant % 2 ? 'dusk' : 'night')));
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
  rad.addColorStop(0, 'rgba(179,107,255,.41)'); rad.addColorStop(0.67, 'rgba(179,107,255,0)');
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
  const imgA = tex.image.width / tex.image.height;
  const scrA = SCREEN_W / SCREEN_H;
  tex.repeat.set(1, 1); tex.offset.set(0, 0);
  if (imgA > scrA) { tex.repeat.x = scrA / imgA; tex.offset.x = (1 - tex.repeat.x) / 2; }
  else { tex.repeat.y = imgA / scrA; tex.offset.y = (1 - tex.repeat.y) / 2; }
}

let nextId = 1;

function buildPhone(spec) {
  const finish = FINISHES.find((f) => f.id === spec.finish) || FINISHES[0];
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: finish.color, metalness: finish.metal, roughness: finish.rough, clearcoat: 0.4 });
  const screenMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  const group = new THREE.Group();
  const body = new THREE.Mesh(GEO.body, bodyMat);
  body.castShadow = true;
  const glass = new THREE.Mesh(GEO.glass, glassMat);
  glass.position.z = FRONT_Z + 0.0005;
  const screen = new THREE.Mesh(GEO.screen, screenMat);
  screen.position.z = FRONT_Z + 0.001;
  const island = new THREE.Mesh(GEO.island, blackMat);
  island.position.set(0, SCREEN_H / 2 - 0.06, FRONT_Z + 0.0015);
  const bump = new THREE.Mesh(GEO.bump, bodyMat);
  bump.rotation.y = Math.PI;
  bump.position.set(PHONE.w / 2 - 0.2, PHONE.h / 2 - 0.2, -FRONT_Z + 0.002);
  bump.castShadow = true;
  group.add(body, glass, screen, island, bump);
  [[-0.06, 0.06], [0.06, -0.06]].forEach(([dx, dy]) => {
    const lens = new THREE.Mesh(GEO.lens, lensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(PHONE.w / 2 - 0.2 + dx, PHONE.h / 2 - 0.2 + dy, -FRONT_Z - 0.016);
    group.add(lens);
  });
  group.rotation.order = 'YXZ';
  scene.add(group);
  const phone = {
    id: nextId++, name: '', finish: finish.id, group, bodyMat, screenMat, imageName: null,
    rot: { x: 0, y: 0, z: 0, ...spec.rot }, x: spec.x ?? 0, z: spec.z ?? 0, lift: spec.lift ?? 0, scale: spec.scale ?? 1,
  };
  group.userData.phoneId = phone.id;
  placeholderTexture(phone.id).then((tex) => { if (!phone.imageName) { screenMat.map = tex; screenMat.needsUpdate = true; } });
  state.phones.push(phone);
  renamePhones();
  placePhone(phone);
  return phone;
}

function renamePhones() { state.phones.forEach((p, i) => { p.name = `iPhone ${i + 1}`; }); }

function placePhone(p) {
  const g = p.group;
  g.rotation.set(p.rot.x * DEG, p.rot.y * DEG, p.rot.z * DEG);
  g.scale.setScalar(p.scale);
  g.position.set(p.x, 0, p.z);
  g.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(g);
  g.position.y = -box.min.y + p.lift;
}

function setFinish(p, id) {
  const f = FINISHES.find((x) => x.id === id);
  p.finish = id;
  p.bodyMat.color.set(f.color); p.bodyMat.metalness = f.metal; p.bodyMat.roughness = f.rough;
}

function setScreen(p, file) {
  const url = URL.createObjectURL(file);
  new THREE.TextureLoader().load(url, (tex) => {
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
  p.bodyMat.dispose();
  p.screenMat.map?.dispose();
  p.screenMat.dispose();
  state.phones = state.phones.filter((x) => x !== p);
  renamePhones();
  if (state.selected === p.id) state.selected = 'camera';
  renderPanels();
}

function duplicatePhone(p) {
  const copy = buildPhone({ finish: p.finish, rot: { ...p.rot }, x: p.x + 0.5, z: p.z + 0.3, lift: p.lift, scale: p.scale });
  if (p.screenMat.map && p.imageName) {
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

function paintBackground(ctx, w, h, bg) {
  ctx.clearRect(0, 0, w, h);
  if (!bg || bg.id === 'none') return;
  if (bg.id === 'custom') { ctx.fillStyle = state.customBg; ctx.fillRect(0, 0, w, h); return; }
  if (bg.solid) { ctx.fillStyle = bg.solid; ctx.fillRect(0, 0, w, h); return; }
  const lin = ctx.createLinearGradient(0, 0, 0, h);
  lin.addColorStop(0, bg.top); lin.addColorStop(1, bg.bottom);
  ctx.fillStyle = lin; ctx.fillRect(0, 0, w, h);
  const r = Math.max(w, h) * 0.55;
  for (const [color, fx, fy] of bg.hazes) {
    const g = ctx.createRadialGradient(fx * w, fy * h, 0, fx * w, fy * h, r);
    g.addColorStop(0, color + '73'); g.addColorStop(1, color + '00');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }
}

const currentBg = () => BACKGROUNDS.find((b) => b.id === state.bg);

function layoutStage() {
  const wrap = $('stageWrap').getBoundingClientRect();
  const pad = 48;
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
  const file = [...e.dataTransfer.files].find((f) => f.type.startsWith('image/'));
  if (!file) return;
  const p = phoneAt(e.clientX, e.clientY) || state.phones.find((x) => x.id === state.selected) || state.phones[0];
  if (!p) return;
  state.selected = p.id;
  setScreen(p, file);
});

let uploadTarget = null;
$('file').addEventListener('change', (e) => {
  const f = e.target.files[0];
  if (f && uploadTarget) setScreen(uploadTarget, f);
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
    h('h3', {}, 'Elements'),
    row('camera', '◎', 'Camera'),
    row('shadows', '◐', 'Light and shadow'),
    row('background', '▦', 'Background'),
    ...state.phones.map((p) => row(p.id, '▯', p.name, [
      h('button', { title: 'Duplicate', onclick: stop(() => duplicatePhone(p)) }, '⧉'),
      h('button', { title: 'Remove', onclick: stop(() => removePhone(p)) }, '✕'),
    ])),
    h('button', { class: 'add', onclick: () => {
      const p = buildPhone({ rot: { x: -90, y: -20 }, x: (Math.random() - .5) * 1.2, z: (Math.random() - .5) * 1.2 });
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
      h('p', { class: 'note' }, 'Drag the picture to turn around the phones, scroll to zoom, right-drag to slide.'));
    return;
  }
  if (sel === 'shadows') {
    const s = state.shadow;
    ins.replaceChildren(h('h3', {}, 'Light and shadow'),
      slider('Shadow strength', 0, 1, .01, () => s.opacity, (v) => { s.opacity = v; applyLight(); }),
      slider('Shadow softness', 1, 25, 1, () => s.softness, (v) => { s.softness = v; applyLight(); }),
      slider('Light direction', 0, 360, 1, () => s.turn, (v) => { s.turn = v; applyLight(); }, '°'),
      slider('Light height', 15, 88, 1, () => s.height, (v) => { s.height = v; applyLight(); }, '°'),
      slider('Light brightness', 0, 4, .05, () => s.brightness, (v) => { s.brightness = v; applyLight(); }));
    return;
  }
  if (sel === 'background') {
    const kids = [h('h3', {}, 'Background'),
      chips('Fill', BACKGROUNDS, (b) => b.id === state.bg, (b) => { state.bg = b.id; layoutStage(); renderInspector(); })];
    if (state.bg === 'custom') {
      const input = h('input', { type: 'color', value: state.customBg });
      input.addEventListener('input', () => { state.customBg = input.value; layoutStage(); });
      kids.push(h('div', { class: 'field' }, h('label', {}, 'Colour'), input));
    }
    kids.push(h('p', { class: 'note' }, 'See-through exports a PNG with only the phones and their shadows, ready to drop on any Figma background.'));
    ins.replaceChildren(...kids);
    return;
  }
  const p = state.phones.find((x) => x.id === sel);
  if (!p) { state.selected = 'camera'; renderInspector(); return; }
  const upd = () => placePhone(p);
  ins.replaceChildren(h('h3', {}, p.name),
    h('div', { class: 'field' }, h('label', {}, 'Screen', h('span', {}, p.imageName || 'placeholder')),
      h('button', { onclick: () => { uploadTarget = p; $('file').click(); } }, 'Choose screenshot…')),
    h('div', { class: 'field' }, h('label', {}, 'Finish', h('span', {}, FINISHES.find((f) => f.id === p.finish).label)),
      h('div', { class: 'chips' }, FINISHES.map((f) => h('button', {
        class: 'swatch' + (f.id === p.finish ? ' on' : ''), title: f.label, style: `background:${f.color}`,
        onclick: () => { setFinish(p, f.id); renderInspector(); },
      })))),
    chips('Pose', POSES, () => false, (pose) => { p.rot = { x: 0, y: p.rot.y, z: 0, ...pose.rot }; p.lift = pose.lift; upd(); renderInspector(); }),
    slider('Turn', -180, 180, 1, () => p.rot.y, (v) => { p.rot.y = v; upd(); }, '°'),
    slider('Tilt back', -90, 90, 1, () => p.rot.x, (v) => { p.rot.x = v; upd(); }, '°'),
    slider('Roll', -180, 180, 1, () => p.rot.z, (v) => { p.rot.z = v; upd(); }, '°'),
    slider('Move left / right', -3, 3, .01, () => p.x, (v) => { p.x = v; upd(); }),
    slider('Move back / forward', -3, 3, .01, () => p.z, (v) => { p.z = v; upd(); }),
    slider('Lift off the floor', 0, 2, .01, () => p.lift, (v) => { p.lift = v; upd(); }),
    slider('Size', .4, 2.5, .01, () => p.scale, (v) => { p.scale = v; upd(); }));
}

function renderPanels() { renderElements(); renderInspector(); }

const sizeSelect = $('size');
SIZES.forEach((s) => sizeSelect.append(h('option', { value: s.id }, `${s.label} · ${s.w}×${s.h}`)));
sizeSelect.addEventListener('change', () => { state.size = SIZES.find((s) => s.id === sizeSelect.value); layoutStage(); });
$('export').addEventListener('click', exportPng);

buildPhone({ finish: 'green', rot: { x: -90, y: -62 }, x: -0.15, z: -0.55 });
buildPhone({ finish: 'gold', rot: { x: -90, y: -62 }, x: 0.25, z: 0.5 });
setView(CAMERA_VIEWS[0]);
applyLight();
renderPanels();
new ResizeObserver(layoutStage).observe($('stageWrap'));
layoutStage();

renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, camera);
});
