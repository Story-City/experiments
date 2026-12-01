const {
  PHOTOS, YOU_AT: YOU_RAW, OTHERS, YOURS, OTHER_LIKES, YOUR_LIKES, STORY_PINS, STORY_CLUSTER, STEPS,
  VERSIONS, DEFAULT_VERSION, VERSION_COPY, COPY: BASE_COPY,
} = await import(`./data.js${window.CACHE_V || ''}`);
const { mountVersions } = await import(`../shared/versions/versions.js${window.CACHE_V || ''}`);

const $ = (id) => document.getElementById(id);
// The stories drawer covers the bottom of the map, so sample places sit in the band above it
const MAP_BAND_TOP = 0.1;
const MAP_BAND_HEIGHT = 0.43;
const place = ([x, y]) => [x, MAP_BAND_TOP + y * MAP_BAND_HEIGHT];
const YOU_AT = place(YOU_RAW);
const LOCATE_ZOOM = 1.6;
// StepGlance: radius 80 arch, 7 glow strokes widening by these spreads
const STEP_GLOW_SPREADS = [0.82, 0.71, 0.6, 0.49, 0.38, 0.27, 0.16];
const STEP_GLOW_BASE = 8;
const STEP_GLOW_REACH = 34;
const STEP_GLOW_OPACITY = 0.22;
const STEP_GLOW_FIRST = 0.1;
const STEP_GLOW_STEP = 0.01;
const MIN_PER_MAP_WIDTH = 24;
// Victoria's navigate camera (gem-pins V4): zoom towards the gem, gem sits clear above the card
const NAV_ZOOM_MAX = 2.35;
const NAV_EDGE_PX = 44;
const NAV_GEM_ABOVE_CARD_PX = 56;
const CAM_MS = 820;
const TOAST_MS = 2400;
const MAP_FILL_KEY = 'location-gems-v1-map-fill';
const GEM_ART = 'img/gem.svg';
const GEM_HOLLOW_ART = 'img/gem-hollow.svg';
const VERSION_SLUG = 'location-gems-v1';
const LIKES_VERSION = 'v2';
const OTHER_TABS = ['home', 'feed', 'stories', 'library'];

let version = DEFAULT_VERSION;
let COPY = BASE_COPY;

let gems = [];
let nextId = 1;
let openId = null;
let navigating = false;
let savedView = null;
let camAnim = 0;
let toastTimer = 0;
let editingId = null;
let draftPhoto = null;
let draftShared = false;
let photoTurn = 0;
let dialogYes = null;
const view = { z: 1, x: 0, y: 0 };

const readPref = (key, fallback, allowed) => {
  try {
    const v = localStorage.getItem(key);
    return allowed.includes(v) ? v : fallback;
  } catch (e) { return fallback; }
};
const writePref = (key, value) => {
  try { localStorage.setItem(key, value); } catch (e) { /* private window: the choice lasts until reload */ }
};
let mapFill = readPref(MAP_FILL_KEY, 'full', ['full', 'empty']);

// Victoria's gem illustrations: her Figma gem (gems/Variant7) and her hollow gem for private ones
function gemImg(hollow) {
  return `<img src="${hollow ? GEM_HOLLOW_ART : GEM_ART}" alt="" decoding="async">`;
}

function seedGems() {
  nextId = 1;
  const photo = (i) => PHOTOS[i % PHOTOS.length];
  const others = mapFill === 'empty' ? [] : OTHERS.map((g, i) => ({ ...g, at: place(g.at), mine: false, shared: true, photo: photo(i), likes: OTHER_LIKES[i] || 0, liked: false }));
  const yours = mapFill === 'empty' ? [] : YOURS.map((g, i) => ({ ...g, at: place(g.at), mine: true, photo: photo(i + 1), likes: YOUR_LIKES[i] || 0, liked: false }));
  gems = [...others, ...yours].map((g) => ({ ...g, id: nextId++ }));
}

const gemById = (id) => gems.find((g) => g.id === id);
const minAway = (g) => Math.round(Math.hypot(g.at[0] - YOU_AT[0], (g.at[1] - YOU_AT[1]) * 1.6) * MIN_PER_MAP_WIDTH);

function applyView() {
  $('world').style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.z})`;
  $('world').style.setProperty('--unscale', String(1 / view.z));
}

function drawPins() {
  const box = $('pins');
  box.textContent = '';
  for (const g of gems) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pin';
    b.dataset.id = String(g.id);
    b.style.left = `${g.at[0] * 100}%`;
    b.style.top = `${g.at[1] * 100}%`;
    b.innerHTML = gemImg(g.mine && !g.shared);
    b.setAttribute('aria-label', g.name);
    b.classList.toggle('is-selected', g.id === openId && !navigating);
    b.classList.toggle('is-nav-target', navigating && g.id === openId);
    b.classList.toggle('is-nav-dim', navigating && g.id !== openId);
    b.addEventListener('click', (e) => { e.stopPropagation(); openGem(g.id); });
    box.append(b);
  }
  const you = $('youDot');
  you.style.left = `${YOU_AT[0] * 100}%`;
  you.style.top = `${YOU_AT[1] * 100}%`;
  paintEmpty();
}

function paintEmpty() {
  const empty = gems.length === 0;
  $('emptyCard').hidden = !empty;
  $('phone').classList.toggle('is-empty', empty);
}

function paintRail() {
  for (const b of document.querySelectorAll('[data-map-fill]')) b.setAttribute('aria-pressed', String(b.dataset.mapFill === mapFill));
}

function drawStoryPins() {
  const box = $('storyPins');
  box.textContent = '';
  STORY_PINS.forEach((at) => {
    const [x, y] = place(at);
    const pin = document.createElement('span');
    pin.className = 'story-pin';
    pin.style.left = `${x * 100}%`;
    pin.style.top = `${y * 100}%`;
    pin.append(document.createElement('i'));
    box.append(pin);
  });
  const [cx, cy] = place(STORY_CLUSTER.at);
  const cluster = document.createElement('span');
  cluster.className = 'story-cluster';
  cluster.style.left = `${cx * 100}%`;
  cluster.style.top = `${cy * 100}%`;
  cluster.innerHTML = `<b>${STORY_CLUSTER.count}</b>`;
  box.append(cluster);
}

function drawSteps() {
  const ns = 'http://www.w3.org/2000/svg';
  const d = $('stepsProgress').getAttribute('d');
  const share = Math.min(1, STEPS.today / STEPS.goal);
  const glow = $('stepsGlow');
  glow.textContent = '';
  STEP_GLOW_SPREADS.forEach((spread, i) => {
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', d);
    path.setAttribute('pathLength', '100');
    path.setAttribute('stroke', 'var(--accent)');
    path.setAttribute('stroke-width', String(STEP_GLOW_BASE + STEP_GLOW_REACH * spread));
    path.setAttribute('stroke-opacity', String(STEP_GLOW_OPACITY * (STEP_GLOW_FIRST + STEP_GLOW_STEP * i)));
    path.setAttribute('stroke-dasharray', `${share * 100} 100`);
    glow.append(path);
  });
  const progress = $('stepsProgress');
  progress.setAttribute('pathLength', '100');
  progress.setAttribute('stroke-dasharray', `${share * 100} 100`);
  $('stepsNum').textContent = STEPS.today.toLocaleString('en-CA');
  $('stepsOf').textContent = COPY.stepsOf(STEPS.goal.toLocaleString('en-CA'));
}

function openGem(id) {
  if (navigating && openId !== id) cancelNav();
  openId = id;
  paintCard();
  drawPins();
}

function closeCard() {
  if (navigating) cancelNav();
  openId = null;
  $('card').hidden = true;
  $('phone').classList.remove('is-card');
  drawPins();
}

function paintCard() {
  const g = gemById(openId);
  $('phone').classList.toggle('is-card', !!g);
  if (!g) { $('card').hidden = true; return; }
  $('card').hidden = false;
  $('cardPhoto').style.backgroundImage = `url(${g.photo})`;
  const mins = minAway(g);
  $('cardAway').textContent = mins < 1 ? COPY.rightHere : COPY.minAway(mins);
  $('cardName').textContent = g.name;
  $('cardLine').textContent = g.line || '';
  $('cardLine').hidden = !g.line;
  $('cardWho').textContent = g.mine ? COPY.yours(g.shared) : COPY.by(g.by);
  $('cardWho').classList.toggle('is-yours', g.mine);
  paintLike(g);
  $('editBtn').hidden = !g.mine;
  $('reportBtn').hidden = g.mine;
  const nav = $('navBtn');
  nav.textContent = navigating ? COPY.cancelNav : COPY.navigate;
  nav.classList.toggle('is-cancel', navigating);
  nav.hidden = mins < 1;
}

function paintLike(g) {
  const like = $('likeBtn');
  like.hidden = version !== LIKES_VERSION || !g.shared;
  like.disabled = g.mine;
  like.setAttribute('aria-pressed', String(g.liked));
  like.setAttribute('aria-label', `${g.liked ? COPY.liked : COPY.like}, ${g.likes}`);
  $('likeCount').textContent = String(g.likes);
}

function toggleLike() {
  const g = gemById(openId);
  if (!g || g.mine) return;
  g.liked = !g.liked;
  g.likes += g.liked ? 1 : -1;
  paintLike(g);
}

function routePath(g) {
  // A walking route in the Path mode look: along 101 St to the gem's block, then across to it
  const [x1, y1] = YOU_AT.map((v) => v * 100);
  const [x2, y2] = g.at.map((v) => v * 100);
  return `M${x1} ${y1} L${x1} ${y2} L${x2} ${y2}`;
}

function navTargetView(g) {
  const phone = $('phone').getBoundingClientRect();
  const cardTop = $('card').getBoundingClientRect().top - phone.top;
  const w = phone.width;
  const h = phone.height;
  const top = NAV_EDGE_PX;
  const bottom = cardTop - NAV_GEM_ABOVE_CARD_PX;
  const xs = [YOU_AT[0] * w, g.at[0] * w];
  const ys = [YOU_AT[1] * h, g.at[1] * h];
  const spanX = Math.max(1, Math.abs(xs[1] - xs[0]));
  const spanY = Math.max(1, Math.abs(ys[1] - ys[0]));
  const z = Math.max(1, Math.min(NAV_ZOOM_MAX, (w - NAV_EDGE_PX * 2) / spanX, (bottom - top) / spanY));
  const cx = (xs[0] + xs[1]) / 2;
  const cy = (ys[0] + ys[1]) / 2;
  return { z, x: w / 2 - cx * z, y: (top + bottom) / 2 - cy * z };
}

function animateView(target) {
  cancelAnimationFrame(camAnim);
  const start = { ...view };
  const t0 = performance.now();
  const tick = (now) => {
    const u = Math.min(1, (now - t0) / CAM_MS);
    const e = 1 - (1 - u) ** 3;
    view.z = start.z + (target.z - start.z) * e;
    view.x = start.x + (target.x - start.x) * e;
    view.y = start.y + (target.y - start.y) * e;
    applyView();
    if (u < 1) camAnim = requestAnimationFrame(tick);
  };
  camAnim = requestAnimationFrame(tick);
}

function startNav() {
  const g = gemById(openId);
  if (!g) return;
  navigating = true;
  savedView = { ...view };
  const d = routePath(g);
  $('routeLine').setAttribute('d', d);
  $('route').classList.remove('is-on');
  void $('route').getBoundingClientRect();
  $('route').classList.add('is-on');
  $('phone').classList.add('is-navigating');
  paintCard();
  drawPins();
  requestAnimationFrame(() => animateView(navTargetView(g)));
}

function cancelNav() {
  if (!navigating) return;
  navigating = false;
  $('route').classList.remove('is-on');
  $('phone').classList.remove('is-navigating');
  animateView(savedView || { z: 1, x: 0, y: 0 });
  savedView = null;
  paintCard();
  drawPins();
}

function toast(html) {
  const t = $('toast');
  t.innerHTML = html;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, TOAST_MS);
}

function openCamera() {
  if (navigating) cancelNav();
  editingId = null;
  draftPhoto = PHOTOS[photoTurn % PHOTOS.length];
  photoTurn += 1;
  $('cameraView').style.backgroundImage = `url(${draftPhoto})`;
  $('sheet').hidden = false;
  $('camera').hidden = false;
  $('form').hidden = true;
}

function openForm(gem) {
  editingId = gem ? gem.id : null;
  if (gem) draftPhoto = gem.photo;
  draftShared = gem ? gem.shared : false;
  $('sheet').hidden = false;
  $('camera').hidden = true;
  $('form').hidden = false;
  $('formTitle').innerHTML = gem ? COPY.editGem : COPY.newGem;
  $('formPhoto').style.backgroundImage = `url(${draftPhoto})`;
  $('formPhotoNote').hidden = !gem;
  $('pinNote').hidden = !!gem;
  $('deleteBtn').hidden = !gem;
  $('nameInput').value = gem ? gem.name : '';
  $('lineInput').value = gem ? gem.line || '' : '';
  paintWho();
  if (!gem) $('nameInput').focus();
}

function paintWho() {
  for (const b of $('whoSeg').querySelectorAll('button')) {
    b.setAttribute('aria-checked', String((b.dataset.shared === 'true') === draftShared));
  }
  $('whoNote').innerHTML = draftShared ? COPY.sharedNote : COPY.privateNote;
}

function closeSheet() {
  $('sheet').hidden = true;
  editingId = null;
}

function saveForm(e) {
  e.preventDefault();
  const name = $('nameInput').value.trim();
  if (!name) {
    $('nameInput').focus();
    toast(COPY.nameNeeded);
    return;
  }
  const line = $('lineInput').value.trim();
  if (editingId != null) {
    const g = gemById(editingId);
    Object.assign(g, { name, line, shared: draftShared });
    closeSheet();
    openGem(g.id);
    toast(COPY.updatedToast);
    return;
  }
  const g = { id: nextId++, name, line, shared: draftShared, mine: true, photo: draftPhoto, at: [...YOU_AT], likes: 0, liked: false };
  gems.push(g);
  closeSheet();
  openGem(g.id);
  toast(COPY.savedToast(g.shared));
}

function confirmDialog(title, body, yes, no, onYes) {
  $('dialogNo').innerHTML = no;
  $('dialogTitle').innerHTML = title;
  $('dialogBody').innerHTML = body;
  $('dialogYes').innerHTML = yes;
  dialogYes = onYes;
  $('dialog').hidden = false;
}

function removeGem(id, message) {
  gems = gems.filter((g) => g.id !== id);
  if (openId === id) closeCard();
  drawPins();
  toast(message);
}

function reset() {
  if (navigating) cancelNav();
  closeSheet();
  $('dialog').hidden = true;
  openId = null;
  $('card').hidden = true;
  $('phone').classList.remove('is-card');
  Object.assign(view, { z: 1, x: 0, y: 0 });
  applyView();
  seedGems();
  drawPins();
}

function fillCopy() {
  $('pageLede').innerHTML = COPY.lede;
  $('scopeNote').innerHTML = COPY.scope;
  $('emptyTitle').innerHTML = COPY.emptyTitle;
  $('emptyBody').innerHTML = COPY.emptyBody;
  $('drawerTitle').textContent = COPY.drawerTitle;
  $('storyTitle').textContent = COPY.storyTitle;
  $('storyGenre').textContent = COPY.storyGenre;
  $('storyAge').textContent = COPY.storyAge;
  $('storyMore').textContent = COPY.storyMore;
  $('cardClose').setAttribute('aria-label', COPY.close);
  $('editBtn').setAttribute('aria-label', COPY.edit);
  $('reportBtn').setAttribute('aria-label', COPY.report);
  $('cameraHint').innerHTML = COPY.cameraHint;
  $('cameraCancel').textContent = COPY.cancel;
  $('shutter').setAttribute('aria-label', COPY.shutter);
  $('formCancel').textContent = COPY.cancel;
  $('formSave').textContent = COPY.save;
  $('formPhotoNote').innerHTML = COPY.photoNote;
  $('nameLabel').textContent = COPY.nameLabel;
  $('nameInput').placeholder = COPY.namePlaceholder;
  $('lineLabel').textContent = COPY.lineLabel;
  $('lineInput').placeholder = COPY.linePlaceholder;
  $('whoLabel').textContent = COPY.whoLabel;
  $('pinNote').innerHTML = COPY.pinNote;
  $('deleteBtn').textContent = COPY.deleteGem;
  const seg = $('whoSeg').querySelectorAll('button');
  seg[0].textContent = COPY.private;
  seg[1].textContent = COPY.shared;
  for (const t of document.querySelectorAll('.tab')) {
    t.querySelector(':scope > span:last-child').textContent = COPY.tabs[t.dataset.tab];
  }
}

function bind() {
  $('screen').addEventListener('click', () => { if (openId != null) closeCard(); });
  $('cardClose').addEventListener('click', closeCard);
  $('navBtn').addEventListener('click', () => (navigating ? cancelNav() : startNav()));
  $('likeBtn').addEventListener('click', toggleLike);
  $('editBtn').addEventListener('click', () => openForm(gemById(openId)));
  $('reportBtn').addEventListener('click', () => {
    const id = openId;
    confirmDialog(COPY.reportTitle, COPY.reportBody, COPY.report, COPY.cancel, () => removeGem(id, COPY.reportedToast));
  });
  $('tabCreate').addEventListener('click', openCamera);
  $('cameraCancel').addEventListener('click', closeSheet);
  $('shutter').addEventListener('click', () => {
    $('camera').classList.add('is-flash');
    setTimeout(() => { $('camera').classList.remove('is-flash'); openForm(null); }, 220);
  });
  $('formCancel').addEventListener('click', closeSheet);
  $('form').addEventListener('submit', saveForm);
  for (const b of $('whoSeg').querySelectorAll('button')) {
    b.addEventListener('click', () => { draftShared = b.dataset.shared === 'true'; paintWho(); });
  }
  $('deleteBtn').addEventListener('click', () => {
    const id = editingId;
    const body = gemById(id).shared ? COPY.deleteBody : COPY.deleteBodyPrivate;
    confirmDialog(COPY.deleteTitle, body, COPY.delete, COPY.keep, () => { closeSheet(); removeGem(id, COPY.deletedToast); });
  });
  $('dialogNo').addEventListener('click', () => { $('dialog').hidden = true; dialogYes = null; });
  $('dialogYes').addEventListener('click', () => {
    $('dialog').hidden = true;
    const fn = dialogYes;
    dialogYes = null;
    if (fn) fn();
  });
  for (const t of document.querySelectorAll('.tab')) {
    if (OTHER_TABS.includes(t.dataset.tab)) t.addEventListener('click', () => toast(COPY.otherTab));
  }
  $('profileBtn').addEventListener('click', () => toast(COPY.otherTab));
  $('fitBtn').addEventListener('click', () => animateView({ z: 1, x: 0, y: 0 }));
  $('locateBtn').addEventListener('click', () => {
    const r = $('phone').getBoundingClientRect();
    const z = LOCATE_ZOOM;
    animateView({ z, x: r.width / 2 - YOU_AT[0] * r.width * z, y: r.height * 0.32 - YOU_AT[1] * r.height * z });
  });
  for (const b of document.querySelectorAll('[data-map-fill]')) {
    b.addEventListener('click', () => { mapFill = b.dataset.mapFill; writePref(MAP_FILL_KEY, mapFill); paintRail(); reset(); });
  }
  $('resetBtn').addEventListener('click', reset);
}

function setVersion(id) {
  version = id;
  COPY = { ...BASE_COPY, ...(VERSION_COPY[id] || {}) };
  $('phone').dataset.version = id;
  fillCopy();
  reset();
}

bind();
paintRail();
drawStoryPins();
drawSteps();
mountVersions({ el: $('versions'), slug: VERSION_SLUG, versions: VERSIONS, defaultId: DEFAULT_VERSION, onPick: setVersion });
