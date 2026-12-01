const { PHOTOS, YOU_AT, OTHERS, YOURS, COPY } = await import(`./data.js${window.CACHE_V || ''}`);

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
if (params.get('embed') === '1') document.body.classList.add('is-embed');

const MIN_PER_MAP_WIDTH = 24;
// Victoria's navigate camera (V4): zoom towards the gem, gem sits clear above the card
const NAV_ZOOM_MAX = 2.35;
const NAV_EDGE_PX = 44;
const NAV_GEM_ABOVE_CARD_PX = 56;
const CAM_MS = 820;
const TOAST_MS = 2400;
const FLASH_MS = 220;
const MAP_FILL_KEY = 'gem-pins-v5-map-fill';
const MAP_FILL_MESSAGE = 'gem-pins-v5-map-fill';
const GEM_ART = 'img/gem.svg';
const GEM_HOLLOW_ART = 'img/gem-hollow.svg';
const OTHER_TABS = ['home', 'feed', 'library', 'you'];
// The bar choices in the Gem map pins rail (shared/gem-tabbar keeps them in localStorage); V5 follows them
const BAR_PREFS = {
  look: { key: 'gem-pins-create-look', values: ['subtle', 'capture', 'camera', 'hunt'] },
  labels: { key: 'gem-pins-tab-labels', values: ['on', 'off'] },
  width: { key: 'gem-pins-tab-width', values: ['compact', 'medium', 'spread'] },
  you: { key: 'gem-pins-you', values: ['right', 'left', 'tab'] },
};
const CREATE_ICONS = {
  subtle: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  capture: '<svg viewBox="0 0 24 24" fill="none"><path d="M2 6.5V4a2 2 0 0 1 2-2h2.5M17.5 2H20a2 2 0 0 1 2 2v2.5M22 17.5V20a2 2 0 0 1-2 2h-2.5M6.5 22H4a2 2 0 0 1-2-2v-2.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.1 8.4 10.8 7.4h2.4l.7 1h1.9a1.4 1.4 0 0 1 1.4 1.4v5.4a1.4 1.4 0 0 1-1.4 1.4H8.2a1.4 1.4 0 0 1-1.4-1.4V9.8a1.4 1.4 0 0 1 1.4-1.4Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><circle cx="12" cy="12.6" r="2.1" stroke="currentColor" stroke-width="1.4"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none"><path d="M8.6 5.6 9.7 4h4.6l1.1 1.6H19a2.4 2.4 0 0 1 2.4 2.4v9.6a2.4 2.4 0 0 1-2.4 2.4H5a2.4 2.4 0 0 1-2.4-2.4V8A2.4 2.4 0 0 1 5 5.6Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="12.6" r="3.7" stroke="currentColor" stroke-width="1.7"/></svg>',
};
CREATE_ICONS.hunt = CREATE_ICONS.camera;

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

function gemImg(hollow) {
  return `<img src="${hollow ? GEM_HOLLOW_ART : GEM_ART}" alt="" decoding="async">`;
}

function seedGems() {
  nextId = 1;
  const photo = (i) => PHOTOS[i % PHOTOS.length];
  const others = mapFill === 'empty' ? [] : OTHERS.map((g, i) => ({ ...g, mine: false, shared: true, liked: false, photo: photo(i) }));
  const yours = mapFill === 'empty' ? [] : YOURS.map((g, i) => ({ ...g, mine: true, liked: false, photo: photo(i + 1) }));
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
  $('youDot').style.left = `${YOU_AT[0] * 100}%`;
  $('youDot').style.top = `${YOU_AT[1] * 100}%`;
  const empty = gems.length === 0;
  $('emptyCard').hidden = !empty;
}

function paintRail() {
  for (const b of document.querySelectorAll('[data-map-fill]')) b.setAttribute('aria-pressed', String(b.dataset.mapFill === mapFill));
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
  drawPins();
}

function paintCard() {
  const g = gemById(openId);
  if (!g) { $('card').hidden = true; return; }
  $('card').hidden = false;
  $('cardGem').innerHTML = gemImg(g.mine && !g.shared);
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

// Likes only exist on shared gems; you can't like your own
function paintLike(g) {
  const like = $('likeBtn');
  like.hidden = !g.shared;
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
  // A walking route in the app's Path mode look: down the street to the gem's block, then across to it
  const [x1, y1] = YOU_AT.map((v) => v * 100);
  const [x2, y2] = g.at.map((v) => v * 100);
  return `M${x1} ${y1} L${x1} ${y2} L${x2} ${y2}`;
}

function navTargetView(g) {
  const phone = $('phone').getBoundingClientRect();
  const cardTop = $('card').getBoundingClientRect().top - phone.top;
  const band = $('band');
  const w = phone.width;
  const h = band.offsetHeight;
  const top = NAV_EDGE_PX;
  const bottom = cardTop - NAV_GEM_ABOVE_CARD_PX;
  const xs = [YOU_AT[0] * w, g.at[0] * w];
  const ys = [band.offsetTop + YOU_AT[1] * h, band.offsetTop + g.at[1] * h];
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
  $('routeLine').setAttribute('d', routePath(g));
  $('route').classList.add('is-on');
  paintCard();
  drawPins();
  requestAnimationFrame(() => animateView(navTargetView(g)));
}

function cancelNav() {
  if (!navigating) return;
  navigating = false;
  $('route').classList.remove('is-on');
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
  const g = { id: nextId++, name, line, shared: draftShared, mine: true, liked: false, likes: 0, photo: draftPhoto, at: [...YOU_AT] };
  gems.push(g);
  closeSheet();
  openGem(g.id);
  toast(COPY.savedToast(g.shared));
}

function confirmDialog(title, body, yes, no, onYes) {
  $('dialogTitle').innerHTML = title;
  $('dialogBody').innerHTML = body;
  $('dialogYes').innerHTML = yes;
  $('dialogNo').innerHTML = no;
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
  Object.assign(view, { z: 1, x: 0, y: 0 });
  applyView();
  seedGems();
  drawPins();
}

function setMapFill(fill) {
  mapFill = fill;
  writePref(MAP_FILL_KEY, mapFill);
  paintRail();
  reset();
}

function readBarPref({ key, values }) {
  try {
    const v = localStorage.getItem(key);
    return values.includes(v) ? v : values[0];
  } catch (e) { return values[0]; }
}

function paintBar() {
  const nav = $('tabbar');
  const look = readBarPref(BAR_PREFS.look);
  const width = readBarPref(BAR_PREFS.width);
  const you = readBarPref(BAR_PREFS.you);
  nav.querySelector('.gtb-add-plus').innerHTML = CREATE_ICONS[look];
  BAR_PREFS.look.values.forEach((l) => nav.classList.toggle(`is-${l}`, l === look));
  nav.classList.toggle('is-no-labels', readBarPref(BAR_PREFS.labels) === 'off');
  nav.classList.toggle('is-medium', width === 'medium');
  nav.classList.toggle('is-spread', width === 'spread');
  nav.classList.toggle('has-you-tab', you === 'tab');
  $('tabYou').hidden = you !== 'tab';
  $('profileBtn').hidden = you === 'tab';
  $('profileBtn').classList.toggle('is-left', you === 'left');
}

function fillCopy() {
  $('emptyTitle').innerHTML = COPY.emptyTitle;
  $('emptyBody').innerHTML = COPY.emptyBody;
  $('profileBtn').setAttribute('aria-label', COPY.profile);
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
  for (const t of document.querySelectorAll('.gtb-tab')) {
    t.querySelector(':scope > span:last-child').textContent = COPY.tabs[t.dataset.tab];
    t.setAttribute('aria-label', COPY.tabs[t.dataset.tab]);
  }
}

function bind() {
  $('screen').addEventListener('click', () => { if (openId != null) closeCard(); });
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
    setTimeout(() => { $('camera').classList.remove('is-flash'); openForm(null); }, FLASH_MS);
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
  for (const t of document.querySelectorAll('.gtb-tab')) {
    if (OTHER_TABS.includes(t.dataset.tab)) t.addEventListener('click', () => toast(COPY.otherTab));
  }
  $('profileBtn').addEventListener('click', () => toast(COPY.otherTab));
  for (const b of document.querySelectorAll('[data-map-fill]')) {
    b.addEventListener('click', () => setMapFill(b.dataset.mapFill));
  }
  $('resetBtn').addEventListener('click', reset);
  // The rail writes these from the parent page, which fires a storage event here
  window.addEventListener('storage', (e) => {
    if (Object.values(BAR_PREFS).some((p) => p.key === e.key)) paintBar();
  });
  // The Gem map pins page sends the rail's choices into this frame
  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.type === MAP_FILL_MESSAGE && ['full', 'empty'].includes(d.fill)) setMapFill(d.fill);
    if (d.type === 'gem-pins-v5-reset') reset();
  });
}

fillCopy();
paintBar();
bind();
paintRail();
reset();
