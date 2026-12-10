const { PHOTOS, YOU_AT, OTHERS, YOURS, COPY, VICTORIA_CREATE } = await import(`./data.js${window.CACHE_V || ''}`);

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
/* Arrival debug stays hidden. Option one is the only beat, and it plays on Navigate. */
const ARRIVAL_DEBUG = 'option1';
const RING_RADIUS_X = 0.14;
const HAZE_IN_MS = 120;
const SHINE_MS = 1400;
const HOLD_AFTER_SHINE_MS = 280;
const COPY_CELEBRATE_MS = 2000;
const HAZE_OUT_MS = 240;
const CARD_IN_MS = 560;
const CARD_OUT_MS = 360;
const TEXT_SWIPE_MS = 900;
const FLASH_MS = 220;
const MAP_FILL_KEY = 'gem-pins-v5-map-fill';
const MAP_FILL_MESSAGE = 'gem-pins-v5-map-fill';
const GEM_ART = 'img/gem.svg';
const GEM_ART_WHITE = 'img/gem-white.svg';
const GEM_ART_WHITE_V2 = 'img/gem-white-v2.svg';
const GEM_ART_WHITE_V3 = 'img/gem-white-v3.svg';
const GEM_HOLLOW_ART = 'img/gem-hollow.svg';
const OTHER_TABS = ['home', 'feed', 'library', 'you'];
/* Public jam gem mark — same paths / fill as location-gems management tabs */
const PUBLIC_GEM_FILL = '#ffffff';
const GEM_OUTLINE = 'M7 1.5H17L22.5 7.5L12 20.5L1.5 7.5Z';
const GEM_TABLE = 'M7 1.5H17L15 7.5H9Z';
const GEM_SHADE = 'M9 7.5H15L12 20.5Z';
const GEM_FACETS = 'M9 7.5L12 20.5L15 7.5M1.5 7.5H22.5';
const GEM_STROKE_MARK = 1.5;
const PUBLISHED_COLOURS = {
  purple: { tint: '#9370C4', art: GEM_ART },
  white: { tint: '#e4e0f4', art: GEM_ART_WHITE },
  whitev2: { tint: '#FFBCBC', cool: '#E3FFFC', art: GEM_ART_WHITE_V2, hue: true },
  whitev3: { tint: '#FFBCBC', cool: '#8BFEF8', art: GEM_ART_WHITE_V3, hue: true },
};
const DISC_STOPS = [
  { id: 'all', label: () => COPY.discAll, note: () => COPY.discAllNote },
  { id: 'liked', label: () => COPY.discLiked, note: () => COPY.discLikedNote },
  { id: 'holo', label: () => COPY.discHolo, note: () => COPY.discHoloNote, art: GEM_HOLLOW_ART },
];
/* Disc motion constants taken straight from gem-pins-v3 (Disc haze); only the stop list above is trimmed */
const DISC_PATH = { x0: 68, y0: 36, cx: 200, cy: 112, x1: 332, y1: 36 };
const DISC_VB_W = 400;
const DISC_VB_H = 100;
const DISC_STAGE_H = 104;
const DISC_STEP = 18;
const DISC_PX_PER_DEG = 2.6;
const DISC_SCALE_MIN = 0.82;
const DISC_SCALE_MAX = 1.12;
const DISC_FADE_DEG = 36;
const DISC_ANIM_MS = 520;
const NAME_MAX = 40;
const LINE_MAX = 120;
/* Liked disc stop heart — taken straight from gem-pins-v3 */
const GEM_STROKE = 1.5;
const LIKE_PINK_HOT = '#ff7aab';
const HEART_PATH =
  'M15.0007 10.0002C16.2423 8.7835 17.5007 7.32516 17.5007 5.41683C17.5007 4.20125 17.0178 3.03547 16.1582 2.17592C15.2987 1.31638 14.1329 0.833496 12.9173 0.833496C11.4507 0.833496 10.4173 1.25016 9.16732 2.50016C7.91732 1.25016 6.88398 0.833496 5.41732 0.833496C4.20174 0.833496 3.03595 1.31638 2.17641 2.17592C1.31687 3.03547 0.833984 4.20125 0.833984 5.41683C0.833984 7.3335 2.08398 8.79183 3.33398 10.0002L9.16732 15.8335L15.0007 10.0002Z';
/* App icon library: mobile-rn refresh_icon.svg (circular retry arrow), not camera_retake */
const RETAKE_SVG = '<svg viewBox="0 0 14 14" width="22" height="22" aria-hidden="true"><path d="M11.7085 2.29134C10.5001 1.08301 8.8418 0.333008 7.00013 0.333008C3.3168 0.333008 0.341797 3.31634 0.341797 6.99967C0.341797 10.683 3.3168 13.6663 7.00013 13.6663C10.1085 13.6663 12.7001 11.5413 13.4418 8.66634H11.7085C11.0251 10.608 9.17513 11.9997 7.00013 11.9997C4.2418 11.9997 2.00013 9.75801 2.00013 6.99967C2.00013 4.24134 4.2418 1.99967 7.00013 1.99967C8.38346 1.99967 9.6168 2.57467 10.5168 3.48301L7.83346 6.16634H13.6668V0.333008L11.7085 2.29134Z" fill="#CCD2E3"/></svg>';
const ONBOARD_SPRITE = 'img/gems-onboard-clear.svg';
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
let entryMode = false;
let entryPhotoBefore = null;
let arrivalToken = 0;
let arrivalOn = false;
let arrivalPhase = null;
let arrivedId = null;
let youPos = null;
let draftPhoto = null;
let draftShared = false;
let photoTurn = 0;
let cameraFacingFront = false;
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
let discShown = true;
let publishedColour = 'whitev3';
let stopId = 'all';
let discAngle = 0;
let discAnim = 0;
let victoriaCreate = true;
let melissaPhotoTip = false;
let onboardTips = true;

function publishedLook() {
  return PUBLISHED_COLOURS[publishedColour] || PUBLISHED_COLOURS.purple;
}

function gemImg(hollow) {
  const src = hollow ? GEM_HOLLOW_ART : publishedLook().art;
  return `<img src="${src}${window.CACHE_V || ''}" alt="" decoding="async">`;
}

function heartMark() {
  return `<svg class="pin-gem is-heart" viewBox="0 0 19 17" aria-hidden="true">
    <path d="${HEART_PATH}" fill="${LIKE_PINK_HOT}"/>
    <path d="${HEART_PATH}" fill="none" stroke="#fff" stroke-width="${GEM_STROKE}" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

function discStopArt(stop) {
  if (stop.id === 'liked') return heartMark();
  if (stop.id === 'holo') return `<img src="${GEM_HOLLOW_ART}" alt="">`;
  return `<img src="${publishedLook().art}${window.CACHE_V || ''}" alt="">`;
}

function stopDisc(id) {
  if (id === 'liked') return 'var(--like-hot)';
  if (id === 'holo') return '#cdd6ea';
  return publishedLook().tint;
}

function gemSvg(fill) {
  return `<svg viewBox="0 0 24 22" aria-hidden="true">
    <path d="${GEM_OUTLINE}" fill="${fill}"/>
    <path d="${GEM_TABLE}" fill="#fff" fill-opacity="0.3"/>
    <path d="${GEM_SHADE}" fill="#000" fill-opacity="0.22"/>
    <path d="${GEM_FACETS}" fill="none" stroke="#fff" stroke-opacity="0.6" stroke-width="1" stroke-linejoin="round"/>
    <path d="${GEM_OUTLINE}" fill="none" stroke="#fff" stroke-opacity="1" stroke-width="${GEM_STROKE_MARK}" stroke-linejoin="round"/>
  </svg>`;
}

function hollowWhoMark() {
  return `<img src="${GEM_HOLLOW_ART}" alt="" decoding="async">`;
}

function createCopy(key) {
  if (victoriaCreate && Object.prototype.hasOwnProperty.call(VICTORIA_CREATE, key)) return VICTORIA_CREATE[key];
  return COPY[key];
}

function seedGems() {
  nextId = 1;
  const photo = (i) => PHOTOS[i % PHOTOS.length];
  const others = mapFill === 'empty' ? [] : OTHERS.map((g, i) => ({
    ...g,
    mine: false,
    shared: true,
    liked: i % 5 === 0,
    photo: photo(i),
    notes: i === 1
      ? [
          { line: g.line, photo: photo(i) },
          { line: 'The heron is easiest to see from the lane.', photo: photo(i + 1) },
          { line: 'Someone added a small fish under the wing.', photo: photo(i + 2) },
        ]
      : i === 8
        ? [
            { line: g.line, photo: photo(i) },
            { line: 'The top shelf is mostly mysteries this week.', photo: photo(i + 1) },
          ]
        : [],
  }));
  const yours = mapFill === 'empty' ? [] : YOURS.map((g, i) => ({ ...g, mine: true, liked: false, photo: photo(i + 1) }));
  gems = [...others, ...yours].map((g) => ({ ...g, id: nextId++ }));
}

function shown(g) {
  if (stopId === 'liked') return g.liked;
  if (stopId === 'holo') return g.mine && !g.shared;
  return true;
}

const gemById = (id) => gems.find((g) => g.id === id);
const minAway = (g) => {
  const from = youPos || YOU_AT;
  return Math.round(Math.hypot(g.at[0] - from[0], (g.at[1] - from[1]) * 1.6) * MIN_PER_MAP_WIDTH);
};

function applyView() {
  $('world').style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.z})`;
  $('world').style.setProperty('--unscale', String(1 / view.z));
}

function drawPins() {
  const box = $('pins');
  box.textContent = '';
  const list = gems.filter(shown);
  for (const g of list) {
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
  const at = youPos || YOU_AT;
  $('youDot').style.left = `${at[0] * 100}%`;
  $('youDot').style.top = `${at[1] * 100}%`;
  const empty = list.length === 0;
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
  setCardMenuOpen(false);
  $('card').hidden = true;
  stopEntryCycle();
  drawPins();
}

function setCardMenuOpen(on) {
  const pop = $('cardMenuPop');
  const btn = $('cardMenu');
  if (!pop || !btn) return;
  pop.hidden = !on;
  btn.setAttribute('aria-expanded', on ? 'true' : 'false');
}

function setRailPage(page) {
  const mvp = page !== 'oos';
  const pageMvp = $('railPageMvp');
  const pageOos = $('railPageOos');
  if (pageMvp) pageMvp.hidden = !mvp;
  if (pageOos) pageOos.hidden = mvp;
  for (const b of document.querySelectorAll('[data-rail-page]')) {
    b.setAttribute('aria-pressed', String(b.dataset.railPage === (mvp ? 'mvp' : 'oos')));
  }
}

const ENTRY_HOLD_MS = 6000;
const ENTRY_FADE_MS = 700;
let entryCycleTimer = 0;
let entryCycleFade = 0;
let entryCycleId = null;
let entryCycleIndex = 0;

function stopEntryCycle() {
  clearTimeout(entryCycleTimer);
  clearTimeout(entryCycleFade);
  entryCycleTimer = 0;
  entryCycleFade = 0;
  entryCycleId = null;
  $('cardLine')?.classList.remove('is-fade');
  $('cardPhoto')?.classList.remove('is-fade');
}

function entryFaces(g) {
  if (g.notes && g.notes.length) return g.notes;
  return [{ line: g.line || '', photo: g.photo }];
}

function paintEntryFace(g, index) {
  const faces = entryFaces(g);
  const face = faces[index % faces.length];
  $('cardLine').textContent = face.line || g.line || '';
  $('cardLine').hidden = !$('cardLine').textContent;
  $('cardPhoto').style.backgroundImage = `url(${face.photo || g.photo})`;
}

function startEntryCycle(g) {
  const faces = entryFaces(g);
  if (entryCycleId === g.id && faces.length > 1) return;
  stopEntryCycle();
  entryCycleId = g.id;
  entryCycleIndex = 0;
  paintEntryFace(g, 0);
  if (faces.length < 2) return;
  const step = () => {
    if (openId !== g.id) return;
    $('cardLine').classList.add('is-fade');
    $('cardPhoto').classList.add('is-fade');
    entryCycleFade = setTimeout(() => {
      entryCycleIndex = (entryCycleIndex + 1) % entryFaces(g).length;
      paintEntryFace(g, entryCycleIndex);
      $('cardLine').classList.remove('is-fade');
      $('cardPhoto').classList.remove('is-fade');
      entryCycleTimer = setTimeout(step, ENTRY_HOLD_MS);
    }, ENTRY_FADE_MS);
  };
  entryCycleTimer = setTimeout(step, ENTRY_HOLD_MS);
}

function paintCard() {
  const g = gemById(openId);
  if (!g) { $('card').hidden = true; return; }
  $('card').hidden = false;
  $('cardGem').innerHTML = gemImg(g.mine && !g.shared);
  $('cardPhoto').style.backgroundImage = `url(${g.photo})`;
  startEntryCycle(g);
  const mins = minAway(g);
  const atThisGem = g.id === arrivedId;
  const here = atThisGem || arrivalPhase === 'here';
  const arriving = arrivalPhase === 'near' || here;
  $('cardAway').textContent = arriving ? COPY.arriveKicker : (mins < 1 ? COPY.rightHere : COPY.minAway(mins));
  $('cardName').textContent = g.name;
  // The line on the card is the gem description, not a status line.
  $('cardLine').textContent = g.line || '';
  $('cardLine').hidden = !g.line;
  $('cardWho').textContent = g.mine ? COPY.yours(g.shared) : COPY.by(g.by);
  $('cardWho').classList.toggle('is-yours', g.mine);
  paintLike(g);
  const menuWrap = $('cardMenuWrap');
  setCardMenuOpen(false);
  const nav = $('navBtn');
  nav.textContent = navigating ? COPY.cancelNav : COPY.navigate;
  nav.classList.toggle('is-cancel', navigating);
  // Own gems keep Navigate until they are inside the circle. Someone else's gem
  // still drops it when the card already says Right here.
  nav.hidden = here || !!arrivalPhase || (!g.mine && !navigating && mins < 1);
  $('card').classList.toggle('is-here', here);
  $('addEntry').hidden = !here;
  $('addEntry').textContent = g.ownEntry ? COPY.updateEntry : COPY.addEntry;
  $('likeBtn').hidden = !g.shared;
  // The pencil is only before a note. After the note, the meatball takes its place.
  $('editBtn').hidden = here || !g.mine || !!g.ownEntry;
  if (menuWrap) menuWrap.hidden = false;
  const editGemBtn = $('editGemBtn');
  const editNoteBtn = $('editNoteBtn');
  const reportBtn = $('reportBtn');
  if (editGemBtn) editGemBtn.hidden = !g.mine;
  if (editNoteBtn) editNoteBtn.hidden = !g.mine;
  if (reportBtn) reportBtn.hidden = g.mine;
}

// Likes only exist on shared gems; you can't like your own
function paintLike(g) {
  const like = $('likeBtn');
  like.hidden = !g.shared;
  like.disabled = false;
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

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function bandSize() {
  const band = $('band');
  return { w: band.offsetWidth, h: band.offsetHeight };
}

function distPx(a, b) {
  const { w, h } = bandSize();
  return Math.hypot((a[0] - b[0]) * w, (a[1] - b[1]) * h);
}

function polyLength(points) {
  let n = 0;
  for (let i = 1; i < points.length; i += 1) n += distPx(points[i - 1], points[i]);
  return n;
}

function pointAt(points, dist) {
  let left = dist;
  for (let i = 1; i < points.length; i += 1) {
    const seg = distPx(points[i - 1], points[i]);
    if (left <= seg || i === points.length - 1) {
      const u = seg === 0 ? 1 : Math.min(1, left / seg);
      return [
        points[i - 1][0] + (points[i][0] - points[i - 1][0]) * u,
        points[i - 1][1] + (points[i][1] - points[i - 1][1]) * u,
      ];
    }
    left -= seg;
  }
  return points[points.length - 1];
}

function placeYou(pos) {
  youPos = pos;
  $('youDot').style.left = `${pos[0] * 100}%`;
  $('youDot').style.top = `${pos[1] * 100}%`;
}

function placeRing(g) {
  const ring = $('arriveRing');
  ring.hidden = false;
  ring.style.left = `${g.at[0] * 100}%`;
  ring.style.top = `${g.at[1] * 100}%`;
}

function hideArriveBanner() {
  const banner = $('likesBanner');
  const card = $('likesJamCard');
  const shine = $('likesShine');
  const copy = $('likesCopy');
  banner.hidden = true;
  banner.setAttribute('aria-hidden', 'true');
  banner.classList.remove('is-on', 'is-out');
  shine.classList.remove('is-on');
  copy.classList.remove('is-on', 'is-swipe');
  card.classList.remove('is-in', 'is-out', 'is-impact');
}

function noteArrived(g) {
  arrivedId = g.id;
  navigating = false;
  $('route').classList.remove('is-on');
}

function clearArrival() {
  arrivalToken += 1;
  arrivalOn = false;
  arrivalPhase = null;
  arrivedId = null;
  youPos = null;
  $('arriveRing').hidden = true;
  $('card').classList.remove('is-here');
  $('addEntry').hidden = true;
  hideArriveBanner();
}

function closeEnough(pos, gem) {
  return distPx(pos, gem.at) <= bandSize().w * RING_RADIUS_X * 0.5;
}

function animateYou(from, to, ms, token, onFrame) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const tick = (now) => {
      if (token !== arrivalToken) { resolve(false); return; }
      const u = Math.min(1, (now - t0) / ms);
      const e = 1 - (1 - u) ** 3;
      placeYou([
        from[0] + (to[0] - from[0]) * e,
        from[1] + (to[1] - from[1]) * e,
      ]);
      if (onFrame) onFrame(youPos);
      if (u < 1) requestAnimationFrame(tick);
      else resolve(true);
    };
    requestAnimationFrame(tick);
  });
}

function distAlongUntilRing(points, gem) {
  const total = polyLength(points);
  const radius = bandSize().w * RING_RADIUS_X;
  if (distPx(points[0], gem.at) <= radius) return 0;
  let lo = 0;
  let hi = total;
  for (let i = 0; i < 16; i += 1) {
    const mid = (lo + hi) / 2;
    if (distPx(pointAt(points, mid), gem.at) > radius) lo = mid;
    else hi = mid;
  }
  return hi;
}

async function playArriveBanner(gem, token) {
  const banner = $('likesBanner');
  const card = $('likesJamCard');
  const shine = $('likesShine');
  const copy = $('likesCopy');
  $('likesPhoto').src = gem.photo;
  $('likesPhoto').alt = gem.name;
  $('likesText').textContent = gem.name;
  $('likesCountLine').innerHTML = `<span class="like-heart" aria-hidden="true">♥</span><span>${gem.likes}</span>`;
  $('likesUser').textContent = gem.mine ? COPY.yours(gem.shared) : COPY.by(gem.by);
  $('likesPlace').textContent = gem.line || '';
  $('likesRich').textContent = COPY.arriveKicker;
  $('likesSubtitle').textContent = COPY.arriveWalk;
  banner.hidden = false;
  banner.setAttribute('aria-hidden', 'false');
  banner.classList.remove('is-out');
  banner.classList.add('is-on');
  copy.classList.remove('is-on', 'is-swipe');
  shine.classList.remove('is-on');
  card.classList.remove('is-in', 'is-out', 'is-impact');
  await wait(HAZE_IN_MS);
  if (token !== arrivalToken) return false;
  shine.classList.add('is-on');
  copy.classList.add('is-on');
  card.classList.add('is-in');
  await wait(CARD_IN_MS);
  if (token !== arrivalToken) return false;
  card.classList.add('is-impact');
  await wait(SHINE_MS + HOLD_AFTER_SHINE_MS);
  if (token !== arrivalToken) return false;
  await wait(COPY_CELEBRATE_MS);
  if (token !== arrivalToken) return false;
  copy.classList.add('is-swipe');
  await wait(TEXT_SWIPE_MS);
  if (token !== arrivalToken) return false;
  card.classList.remove('is-in', 'is-impact');
  card.classList.add('is-out');
  copy.classList.remove('is-on', 'is-swipe');
  await wait(CARD_OUT_MS);
  if (token !== arrivalToken) return false;
  banner.classList.add('is-out');
  await wait(HAZE_OUT_MS);
  if (token !== arrivalToken) return false;
  hideArriveBanner();
  return true;
}

async function beginArrival(g) {
  const token = ++arrivalToken;
  arrivalOn = true;
  arrivalPhase = null;
  youPos = [...YOU_AT];
  placeRing(g);
  await wait(CAM_MS);
  if (token !== arrivalToken) return;
  const points = [[...YOU_AT], [YOU_AT[0], g.at[1]], [...g.at]];
  const total = Math.max(1, polyLength(points));
  const enter = distAlongUntilRing(points, g);
  const edge = pointAt(points, Math.max(0, enter));
  const walkMs = Math.max(700, (enter / total) * 2200);
  if (!await animateYou([...YOU_AT], edge, walkMs, token)) return;
  arrivalPhase = 'near';
  paintCard();
  if (!await playArriveBanner(g, token)) return;
  if (token !== arrivalToken) return;
  const rest = Math.max(700, ((total - enter) / total) * 1800);
  const openHere = (pos) => {
    if (arrivalPhase === 'here' || !closeEnough(pos, g)) return;
    arrivalPhase = 'here';
    noteArrived(g);
    paintCard();
  };
  openHere(edge);
  if (!await animateYou(edge, [...g.at], rest, token, openHere)) return;
  if (token !== arrivalToken) return;
  arrivalPhase = 'here';
  noteArrived(g);
  paintCard();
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
  if (ARRIVAL_DEBUG === 'option1') beginArrival(g);
}

function cancelNav() {
  if (!navigating && !arrivalOn) return;
  navigating = false;
  clearArrival();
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

function paintCameraFacing() {
  $('cameraView')?.classList.toggle('is-front', cameraFacingFront);
}

function showCameraTake() {
  $('cameraTakeBar').hidden = false;
  $('cameraConfirm').hidden = true;
  $('cameraHint').hidden = false;
  for (const el of document.querySelectorAll('.camera .vf')) el.hidden = false;
}

function showCameraConfirm() {
  $('cameraTakeBar').hidden = true;
  $('cameraConfirm').hidden = false;
  $('cameraHint').hidden = true;
  for (const el of document.querySelectorAll('.camera .vf')) el.hidden = true;
  $('cameraShot').style.backgroundImage = `url(${draftPhoto})`;
  if ($('cameraUse')) $('cameraUse').textContent = entryMode ? COPY.addImage : COPY.cameraUse;
}

function paintEntryPhoto() {
  const photo = $('formPhoto');
  const empty = entryMode && !draftPhoto;
  photo.hidden = false;
  photo.classList.toggle('is-empty', empty);
  if (draftPhoto) photo.style.backgroundImage = `url(${draftPhoto})`;
  else photo.style.backgroundImage = '';
  $('entryPhoto').hidden = true;
  $('formRetake').hidden = true;
  const hunt = $('entryHunt');
  if (hunt) hunt.hidden = !(entryMode && !draftPhoto);
  if (entryMode) {
    $('formPhotoNote').hidden = false;
    $('formPhotoNote').textContent = COPY.pictureOptional;
  }
}

function paintEntryChrome() {
  $('form').classList.add('is-entry');
  const tip = $('entrySeeTip');
  if (tip) {
    tip.hidden = false;
    const copy = $('entrySeeCopy');
    if (copy) copy.textContent = COPY.entrySee;
  }
  $('formSave').textContent = COPY.shareNote;
  paintDescTip(false);
  paintFormAddress();
}

function clearEntryChrome() {
  $('phone').classList.remove('is-entry-open');
  const tip = $('entrySeeTip');
  if (tip) tip.hidden = true;
  const hunt = $('entryHunt');
  if (hunt) hunt.hidden = true;
}

function showEntryForm() {
  $('sheet').hidden = false;
  $('camera').hidden = true;
  $('form').hidden = false;
  paintProfileOnMap();
  paintEntryChrome();
  paintEntryPhoto();
  paintSaveEnabled();
}

function openEntry() {
  const g = gemById(openId);
  if (!g) return;
  entryMode = true;
  hideSpot();
  editingId = g.id;
  draftPhoto = g.entryPhoto ? g.photo : null;
  entryPhotoBefore = null;
  draftShared = !!g.shared;
  $('form').classList.add('is-entry');
  $('sheet').hidden = false;
  $('camera').hidden = true;
  $('form').hidden = false;
  paintProfileOnMap();
  $('formTitle').innerHTML = COPY.newGem;
  $('lineLabel').textContent = createCopy('lineLabel');
  $('lineInput').placeholder = createCopy('linePlaceholder');
  $('lineInput').value = g.ownEntry ? (g.line || '') : '';
  $('lineInput').rows = victoriaCreate ? 2 : 3;
  $('nameInput').value = '';
  $('deleteBtn').hidden = true;
  $('pinNote').hidden = true;
  paintCharCounts();
  paintWho();
  paintEntryChrome();
  paintEntryPhoto();
  paintSaveEnabled();
  $('lineInput').focus();
}

function openEntryCamera() {
  entryPhotoBefore = draftPhoto;
  cameraFacingFront = false;
  paintCameraFacing();
  draftPhoto = PHOTOS[photoTurn % PHOTOS.length];
  photoTurn += 1;
  $('cameraView').style.backgroundImage = `url(${draftPhoto})`;
  $('camera').hidden = false;
  $('form').hidden = true;
  showCameraTake();
}

function openCamera() {
  if (navigating) cancelNav();
  entryMode = false;
  clearEntryChrome();
  $('form').classList.remove('is-entry');
  editingId = null;
  cameraFacingFront = false;
  paintCameraFacing();
  draftPhoto = PHOTOS[photoTurn % PHOTOS.length];
  photoTurn += 1;
  $('cameraView').style.backgroundImage = `url(${draftPhoto})`;
  $('sheet').hidden = false;
  $('camera').hidden = false;
  $('form').hidden = true;
  paintProfileOnMap();
  showCameraTake();
}

function openForm(gem, { keepPhoto = false, focusNote = false } = {}) {
  entryMode = false;
  clearEntryChrome();
  $('form').classList.remove('is-entry');
  $('entryPhoto').hidden = true;
  $('formPhoto').classList.remove('is-empty');
  $('lineLabel').textContent = createCopy('lineLabel');
  $('lineInput').placeholder = createCopy('linePlaceholder');
  editingId = gem ? gem.id : null;
  if (gem && !keepPhoto) draftPhoto = gem.photo;
  draftShared = gem ? gem.shared : false;
  $('sheet').hidden = false;
  $('camera').hidden = true;
  $('form').hidden = false;
  paintProfileOnMap();
  $('formTitle').innerHTML = gem ? COPY.editGem : COPY.newGem;
  $('formPhoto').style.backgroundImage = `url(${draftPhoto})`;
  const showMelissaTip = !!gem && melissaPhotoTip && !victoriaCreate;
  $('formPhotoNote').hidden = !showMelissaTip;
  /* Retake lives on camera confirm; Melissa edit tip keeps the form retake only when that tip is on */
  $('formRetake').hidden = !showMelissaTip;
  $('pinNote').hidden = true;
  $('deleteBtn').hidden = !gem;
  $('nameInput').value = gem ? gem.name : '';
  $('lineInput').value = gem ? gem.line || '' : '';
  $('lineInput').rows = victoriaCreate ? 2 : 3;
  if (focusNote) $('lineInput').focus();
  paintCharCounts();
  paintSaveEnabled();
  paintWho();
  paintFormAddress();
  paintDescTip(victoriaCreate && !gem);
  if (!gem) $('nameInput').focus();
}

function retakePhoto() {
  const keepEdit = editingId;
  draftPhoto = PHOTOS[photoTurn % PHOTOS.length];
  photoTurn += 1;
  $('cameraView').style.backgroundImage = `url(${draftPhoto})`;
  $('camera').hidden = false;
  $('form').hidden = true;
  editingId = keepEdit;
  showCameraTake();
}

function paintSaveEnabled() {
  const save = $('formSave');
  if (!save) return;
  save.disabled = entryMode ? !$('lineInput').value.trim() : !$('nameInput').value.trim();
}

function paintWho() {
  for (const b of $('whoSeg').querySelectorAll('button')) {
    b.setAttribute('aria-checked', String((b.dataset.shared === 'true') === draftShared));
  }
  $('whoNote').innerHTML = draftShared ? COPY.sharedNote : COPY.privateNote;
}

function closeSheet() {
  entryMode = false;
  clearEntryChrome();
  $('form').classList.remove('is-entry');
  $('entryPhoto').hidden = true;
  $('formPhoto').classList.remove('is-empty');
  $('sheet').hidden = true;
  editingId = null;
  paintProfileOnMap();
}

function gemFocusView(g) {
  const phone = $('phone').getBoundingClientRect();
  const band = $('band');
  const w = phone.width;
  const h = band.offsetHeight;
  const z = Math.min(NAV_ZOOM_MAX, 1.85);
  const cx = g.at[0] * w;
  const cy = band.offsetTop + g.at[1] * h;
  return { z, x: w / 2 - cx * z, y: phone.height * 0.42 - cy * z };
}

function landGemOnMap(g) {
  closeSheet();
  drawPins();
  animateView(gemFocusView(g));
  setTimeout(() => openGem(g.id), CAM_MS);
}

function settleArrival() {
  arrivalOn = false;
  if (openId != null) arrivedId = openId;
  $('arriveRing').hidden = true;
}

function saveForm(e) {
  e.preventDefault();
  if (entryMode) {
    const note = $('lineInput').value.trim();
    if (!note) {
      $('lineInput').focus();
      paintSaveEnabled();
      return;
    }
    const g = gemById(editingId);
    if (g) {
      if (!g.notes) g.notes = [];
      if (!g.notes.length && g.line) g.notes.push({ line: g.line, photo: g.photo });
      g.notes.push({ line: note, photo: draftPhoto || g.photo });
      g.ownEntry = true;
      g.shared = draftShared;
      if (draftPhoto) g.entryPhoto = true;
    }
    closeSheet();
    settleArrival();
    paintCard();
    drawPins();
    toast(COPY.entryUpdated);
    return;
  }
  const name = $('nameInput').value.trim();
  if (!name) {
    $('nameInput').focus();
    toast(COPY.nameNeeded);
    paintSaveEnabled();
    return;
  }
  const line = $('lineInput').value.trim();
  if (editingId != null) {
    const g = gemById(editingId);
    Object.assign(g, { name, line, shared: draftShared, photo: draftPhoto });
    landGemOnMap(g);
    toast(COPY.updatedToast);
    return;
  }
  const g = { id: nextId++, name, line, shared: draftShared, mine: true, liked: false, likes: 0, photo: draftPhoto, at: [...YOU_AT] };
  gems.push(g);
  landGemOnMap(g);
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
  arrivedId = null;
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
  $('profileBtn').classList.toggle('is-left', you === 'left');
  paintProfileOnMap();
}

function paintProfileOnMap() {
  const you = readBarPref(BAR_PREFS.you);
  const onMap = $('sheet').hidden;
  $('profileBtn').hidden = you === 'tab' || !onMap;
}

function fillCopy() {
  $('emptyTitle').innerHTML = COPY.emptyTitle;
  $('emptyBody').innerHTML = COPY.emptyBody;
  $('profileBtn').setAttribute('aria-label', COPY.profile);
  $('editBtn').setAttribute('aria-label', COPY.edit);
  const editGemLab = $('editGemLab');
  if (editGemLab) editGemLab.textContent = COPY.editGem;
  $('editGemBtn')?.setAttribute('aria-label', COPY.editGem);
  const editNoteLab = $('editNoteLab');
  if (editNoteLab) editNoteLab.textContent = COPY.editNote;
  $('editNoteBtn')?.setAttribute('aria-label', COPY.editNote);
  $('reportBtn').setAttribute('aria-label', COPY.report);
  const reportLab = $('reportLab');
  if (reportLab) reportLab.textContent = COPY.report;
  $('cardMenu')?.setAttribute('aria-label', 'More');
  $('cameraHint').innerHTML = COPY.cameraHint;
  $('cameraCancel')?.setAttribute('aria-label', 'Back');
  $('shutter').setAttribute('aria-label', COPY.shutter);
  $('cameraFlip')?.setAttribute('aria-label', 'Flip camera');
  const retakeLab = $('cameraRetakeLab');
  if (retakeLab) retakeLab.textContent = COPY.retake;
  $('formCancel').setAttribute('aria-label', 'Back');
  $('formSave').textContent = createCopy('save');
  $('formPhotoNote').innerHTML = COPY.photoNote;
  $('formRetake').innerHTML = RETAKE_SVG;
  $('formRetake').setAttribute('aria-label', COPY.retake);
  $('nameLabel').textContent = createCopy('nameLabel');
  $('nameInput').placeholder = createCopy('namePlaceholder');
  $('lineLabel').textContent = createCopy('lineLabel');
  $('lineInput').placeholder = createCopy('linePlaceholder');
  $('lineInput').rows = victoriaCreate ? 2 : 3;
  $('whoLabel').textContent = victoriaCreate ? createCopy('whoLabel') : COPY.whoLabel;
  $('deleteBtn').textContent = COPY.deleteGem;
  document.body.classList.toggle('is-victoria-create', victoriaCreate);
  paintWhoSegLabels();
  for (const t of document.querySelectorAll('.gtb-tab')) {
    t.querySelector(':scope > span:last-child').textContent = COPY.tabs[t.dataset.tab];
    t.setAttribute('aria-label', COPY.tabs[t.dataset.tab]);
  }
  paintDisc();
}

function setSwitch(el, on) {
  if (!el) return;
  el.setAttribute('aria-checked', on ? 'true' : 'false');
}

function discPeriod(n) {
  return (n || 1) * DISC_STEP;
}

function discAngleForIndex(index) {
  return -index * DISC_STEP;
}

function nearestDiscIndex(angle, n) {
  const count = n || 1;
  let idx = Math.round(-angle / DISC_STEP);
  idx %= count;
  if (idx < 0) idx += count;
  return idx;
}

function shortestDelta(from, to) {
  const period = discPeriod(DISC_STOPS.length);
  let d = to - from;
  d = ((d % period) + period * 1.5) % period - period / 2;
  return d;
}

function wrapDiscDeg(deg, n) {
  const period = discPeriod(n);
  return ((deg % period) + period * 1.5) % period - period / 2;
}

/** Same quadratic as SVG M 68 36 Q 200 112 332 36; t -1..1 = ears to centre. From gem-pins-v3. */
function discPointOnArc(t) {
  const u = (t + 1) / 2;
  const omu = 1 - u;
  const a = omu * omu;
  const b = 2 * omu * u;
  const c = u * u;
  const xSvg = a * DISC_PATH.x0 + b * DISC_PATH.cx + c * DISC_PATH.x1;
  const ySvg = a * DISC_PATH.y0 + b * DISC_PATH.cy + c * DISC_PATH.y1;
  return {
    leftPct: (xSvg / DISC_VB_W) * 100,
    topPx: (ySvg / DISC_VB_H) * DISC_STAGE_H,
  };
}

/* paintDiscAngle taken straight from gem-pins-v3; stops list is the only trim */
function paintDiscAngle(angle) {
  const stage = $('discStage');
  const wheel = $('discWheel');
  const arc = $('discArc');
  const titleEl = $('discTitle');
  const noteEl = $('discNote');
  if (!wheel) return;
  const list = DISC_STOPS;
  const n = list.length || 1;
  const nearest = nearestDiscIndex(angle, n);
  const buttons = [...wheel.querySelectorAll('button[data-stop]')];
  buttons.forEach((b, i) => {
    const deg = wrapDiscDeg(angle + i * DISC_STEP, n);
    const t = Math.max(-1, Math.min(1, deg / DISC_FADE_DEG));
    const { leftPct, topPx } = discPointOnArc(t);
    const abs = Math.abs(deg);
    const stepsOut = Math.round(abs / DISC_STEP);
    const proximity = Math.max(0, 1 - abs / DISC_FADE_DEG);
    const scale = DISC_SCALE_MIN + (DISC_SCALE_MAX - DISC_SCALE_MIN) * proximity;
    const on = i === nearest;
    const visible = stepsOut <= 2;
    b.style.left = leftPct + '%';
    b.style.top = topPx + 'px';
    b.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';
    b.style.opacity = visible ? String(0.45 + 0.55 * proximity) : '0';
    b.style.pointerEvents = visible ? 'auto' : 'none';
    b.style.zIndex = String(on ? 5 : 1 + Math.round(proximity * 3));
    b.setAttribute('aria-selected', String(on));
    b.classList.toggle('is-front', on);
    b.style.setProperty('--stop-disc', stopDisc(b.dataset.stop));
  });
  const front = list[nearest];
  if (front) {
    const tint = stopDisc(front.id);
    if (stage) {
      stage.style.setProperty('--disc-tint', tint);
      stage.style.color = tint;
    }
    if (arc) {
      arc.style.color = tint;
      arc.style.setProperty('--disc-tint', tint);
    }
    if (titleEl) titleEl.textContent = front.label();
    if (noteEl) noteEl.textContent = front.note();
  }
}

function snapDiscTo(id, animate) {
  const list = DISC_STOPS;
  const n = list.length || 1;
  const idx = Math.max(0, list.findIndex((s) => s.id === id));
  const target = discAngleForIndex(idx);
  cancelAnimationFrame(discAnim);
  discAnim = 0;
  if (!animate) {
    discAngle = target;
    paintDiscAngle(discAngle);
    return;
  }
  const from = discAngle;
  const delta = shortestDelta(from, target);
  const t0 = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - t0) / DISC_ANIM_MS);
    const eased = 1 - ((1 - t) ** 3);
    discAngle = from + delta * eased;
    paintDiscAngle(discAngle);
    if (t < 1) {
      discAnim = requestAnimationFrame(tick);
      return;
    }
    discAnim = 0;
    discAngle = wrapDiscDeg(target, n);
    paintDiscAngle(discAngle);
  };
  discAnim = requestAnimationFrame(tick);
}

function fillDiscWheel() {
  const wheel = $('discWheel');
  if (!wheel) return;
  wheel.replaceChildren();
  for (const stop of DISC_STOPS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.stop = stop.id;
    b.setAttribute('role', 'option');
    b.setAttribute('aria-label', stop.label());
    b.innerHTML = discStopArt(stop);
    wheel.append(b);
  }
  const idx = Math.max(0, DISC_STOPS.findIndex((s) => s.id === stopId));
  discAngle = discAngleForIndex(idx);
  paintDiscAngle(discAngle);
}

function paintPublishedColourPick() {
  const look = publishedLook();
  document.body.classList.toggle('is-published-white', publishedColour === 'white');
  document.body.classList.toggle('is-published-hue', !!look.hue);
  if (look.hue) {
    document.body.style.setProperty('--gem-line', look.tint);
    document.body.style.setProperty('--gem-hue-cool', look.cool);
  } else {
    document.body.style.removeProperty('--gem-line');
    document.body.style.removeProperty('--gem-hue-cool');
  }
  for (const b of document.querySelectorAll('[data-published-colour]')) {
    b.setAttribute('aria-pressed', String(b.dataset.publishedColour === publishedColour));
  }
}

function paintDisc() {
  const top = $('discTop');
  const phone = $('phone');
  if (!top) return;
  top.hidden = !discShown;
  if (phone) {
    phone.classList.toggle('is-layout-disc-haze', discShown);
    phone.classList.remove('is-layout-disc');
  }
  setSwitch($('debugDisc'), discShown);
  paintPublishedColourPick();
  if (discShown) fillDiscWheel();
}

function setDiscShown(on) {
  discShown = !!on;
  if (!discShown) stopId = 'all';
  paintDisc();
  drawPins();
}

function setPublishedColour(colour) {
  if (!Object.prototype.hasOwnProperty.call(PUBLISHED_COLOURS, colour)) return;
  publishedColour = colour;
  paintPublishedColourPick();
  if (discShown) fillDiscWheel();
  drawPins();
  if (openId != null) {
    const g = gemById(openId);
    if (g) $('cardGem').innerHTML = gemImg(g.mine && !g.shared);
  }
}

function paintWhoSegLabels() {
  const privateLab = document.querySelector('[data-who-lab="private"]');
  const publicLab = document.querySelector('[data-who-lab="public"]');
  if (privateLab) privateLab.textContent = victoriaCreate ? createCopy('private') : COPY.private;
  if (publicLab) publicLab.textContent = victoriaCreate ? createCopy('public') : COPY.shared;
  const privIco = $('whoPrivateIco');
  const pubIco = $('whoPublicIco');
  if (privIco) privIco.innerHTML = victoriaCreate ? hollowWhoMark() : '';
  if (pubIco) pubIco.innerHTML = victoriaCreate ? gemSvg(PUBLIC_GEM_FILL) : '';
}

function paintFormAddress() {
  const addr = $('formAddress');
  if (!addr) return;
  addr.hidden = !victoriaCreate;
  if (victoriaCreate) $('formAddressText').textContent = VICTORIA_CREATE.addressSpoof;
}

const TIP_OUT_MS = 360;

function paintDescTip(on) {
  const tip = $('formDescTip');
  if (!tip) return;
  tip.classList.remove('is-out');
  tip.style.transform = '';
  if (!on) {
    tip.hidden = true;
    tip.classList.remove('is-on');
    return;
  }
  const copy = $('formDescTipCopy');
  if (copy) {
    copy.textContent = VICTORIA_CREATE.descTip;
    copy.classList.remove('is-swap');
    void copy.offsetWidth;
    copy.classList.add('is-swap');
  }
  tip.hidden = false;
  tip.classList.add('is-on');
}

function dismissDescTip() {
  const tip = $('formDescTip');
  if (!tip || tip.hidden) return;
  tip.classList.remove('is-on');
  tip.classList.add('is-out');
  setTimeout(() => {
    tip.hidden = true;
    tip.classList.remove('is-out');
    tip.style.transform = '';
  }, TIP_OUT_MS);
}

function hideSpot() {
  const spot = $('gemsSpot');
  const tip = $('gemsSpotTip');
  if (!spot) return;
  tip?.classList.remove('is-on');
  tip?.classList.add('is-out');
  setTimeout(() => {
    tip?.classList.remove('is-out');
    if (tip) tip.style.transform = '';
    spot.hidden = true;
    spot.onclick = null;
  }, TIP_OUT_MS);
}

function forceHuntLook() {
  try { localStorage.setItem(BAR_PREFS.look.key, 'hunt'); } catch (_) { /* private window */ }
  paintBar();
}

/** Approved-ui / location-gems spotlight hole + tip.png — overlays only. */
function placeSpotlightHole(target) {
  const spot = $('gemsSpot');
  const tip = $('gemsSpotTip');
  const phone = $('phone');
  if (!spot || !tip || !phone || !target) return;
  const hr = phone.getBoundingClientRect();
  const tr = target.getBoundingClientRect();
  const cx = tr.left - hr.left + tr.width / 2;
  const cy = tr.top - hr.top + tr.height / 2;
  const rad = Math.max(26, Math.min(120, Math.max(tr.width, tr.height) / 2 + 8));
  spot.style.setProperty('--x', `${cx}px`);
  spot.style.setProperty('--y', `${cy}px`);
  spot.style.setProperty('--r', `${rad}px`);
  spot.classList.toggle('above', cy > hr.height * 0.55);
  spot.hidden = false;
  const copy = $('gemsSpotCopy');
  if (copy) copy.textContent = VICTORIA_CREATE.createTip;
  const char = $('gemsSpotChar');
  if (char && !char.getAttribute('src')) char.src = ONBOARD_SPRITE;
  tip.classList.remove('is-out');
  tip.style.transform = '';
  tip.classList.add('is-on');
  spot.onclick = () => hideSpot();
  copy?.addEventListener('click', (e) => { e.stopPropagation(); hideSpot(); }, { once: true });
}

function runOnboardCreateTip() {
  forceHuntLook();
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      placeSpotlightHole($('tabCreate'));
    });
  });
}

function setVictoriaCreate(on) {
  victoriaCreate = !!on;
  setSwitch($('debugVictoriaCreate'), victoriaCreate);
  fillCopy();
  paintCharCounts();
  paintFormAddress();
  if (!$('form').hidden) openForm(editingId != null ? gemById(editingId) : null);
  else paintDescTip(false);
}

function setOnboardTips(on) {
  onboardTips = !!on;
  setSwitch($('debugOnboardTips'), onboardTips);
  if (onboardTips) runOnboardCreateTip();
  else hideSpot();
}

function setMelissaPhotoTip(on) {
  melissaPhotoTip = !!on;
  setSwitch($('debugPhotoTip'), melissaPhotoTip);
  if (!$('form').hidden) openForm(editingId != null ? gemById(editingId) : null);
}

function paintCharCounts() {
  const name = $('nameInput');
  const line = $('lineInput');
  const nameCount = $('nameCount');
  const lineCount = $('lineCount');
  if (nameCount && name) nameCount.textContent = name.value.length + '/' + NAME_MAX;
  if (lineCount && line) lineCount.textContent = line.value.length + '/' + LINE_MAX;
}

function pickDiscStop(id) {
  stopId = id;
  if (openId != null && !shown(gemById(openId) || {})) {
    openId = null;
    $('card').hidden = true;
  }
  drawPins();
  snapDiscTo(id, true);
}

function bindDisc() {
  const stage = $('discStage');
  if (!stage || stage.dataset.bound === '1') return;
  stage.dataset.bound = '1';
  let drag = null;
  stage.addEventListener('pointerdown', (e) => {
    if (!discShown) return;
    cancelAnimationFrame(discAnim);
    discAnim = 0;
    const btn = e.target.closest('button[data-stop]');
    drag = { id: e.pointerId, x: e.clientX, startAngle: discAngle, moved: false, btn };
    try { stage.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const delta = e.clientX - drag.x;
    if (Math.abs(delta) > 4) drag.moved = true;
    if (!drag.moved) return;
    discAngle = drag.startAngle - delta / DISC_PX_PER_DEG;
    paintDiscAngle(discAngle);
    const next = DISC_STOPS[nearestDiscIndex(discAngle, DISC_STOPS.length)];
    if (next && next.id !== stopId) {
      stopId = next.id;
      drawPins();
    }
  });
  const end = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const { moved, btn } = drag;
    drag = null;
    if (!moved && btn && btn.dataset.stop) {
      pickDiscStop(btn.dataset.stop);
      return;
    }
    const idx = nearestDiscIndex(discAngle, DISC_STOPS.length);
    pickDiscStop(DISC_STOPS[idx].id);
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  stage.addEventListener('wheel', (e) => {
    if (!discShown) return;
    e.preventDefault();
    cancelAnimationFrame(discAnim);
    discAnim = 0;
    const delta = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY);
    discAngle -= delta / DISC_PX_PER_DEG;
    paintDiscAngle(discAngle);
    clearTimeout(stage._discWheelSnap);
    stage._discWheelSnap = setTimeout(() => {
      const idx = nearestDiscIndex(discAngle, DISC_STOPS.length);
      pickDiscStop(DISC_STOPS[idx].id);
    }, 90);
  }, { passive: false });
}

function bind() {
  $('screen').addEventListener('click', () => { if (openId != null && !arrivalOn) closeCard(); });
  $('navBtn').addEventListener('click', () => (navigating ? cancelNav() : startNav()));
  $('addEntry').addEventListener('click', (e) => { e.stopPropagation(); openEntry(); });
  $('entryPhoto').addEventListener('click', openEntryCamera);
  $('entryHunt')?.addEventListener('click', openEntryCamera);
  $('likeBtn').addEventListener('click', toggleLike);
  $('editBtn').addEventListener('click', () => openForm(gemById(openId)));
  $('editGemBtn')?.addEventListener('click', () => {
    setCardMenuOpen(false);
    openForm(gemById(openId));
  });
  $('editNoteBtn')?.addEventListener('click', () => {
    setCardMenuOpen(false);
    openForm(gemById(openId), { focusNote: true });
  });
  $('cardMenu')?.addEventListener('click', (e) => {
    e.stopPropagation();
    setCardMenuOpen(!!$('cardMenuPop')?.hidden);
  });
  $('cardMenuPop')?.addEventListener('click', (e) => e.stopPropagation());
  $('reportBtn').addEventListener('click', () => {
    const id = openId;
    setCardMenuOpen(false);
    confirmDialog(COPY.reportTitle, COPY.reportBody, COPY.report, COPY.cancel, () => removeGem(id, COPY.reportedToast));
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('.card-menu-wrap')) return;
    setCardMenuOpen(false);
  });
  for (const b of document.querySelectorAll('[data-rail-page]')) {
    b.addEventListener('click', () => setRailPage(b.dataset.railPage));
  }
  $('tabCreate').addEventListener('click', () => {
    if (entryMode) openEntryCamera();
    else openCamera();
  });
  $('cameraCancel').addEventListener('click', () => {
    if (!$('cameraConfirm').hidden) showCameraTake();
    else if (entryMode) {
      draftPhoto = entryPhotoBefore;
      showEntryForm();
    } else closeSheet();
  });
  $('cameraFlip')?.addEventListener('click', () => {
    cameraFacingFront = !cameraFacingFront;
    paintCameraFacing();
  });
  $('shutter').addEventListener('click', () => {
    $('camera').classList.add('is-flash');
    setTimeout(() => {
      $('camera').classList.remove('is-flash');
      showCameraConfirm();
    }, FLASH_MS);
  });
  $('cameraRetake')?.addEventListener('click', () => {
    draftPhoto = PHOTOS[photoTurn % PHOTOS.length];
    photoTurn += 1;
    $('cameraView').style.backgroundImage = `url(${draftPhoto})`;
    showCameraTake();
  });
  $('cameraUse')?.addEventListener('click', () => {
    if (entryMode) showEntryForm();
    else openForm(editingId != null ? gemById(editingId) : null, { keepPhoto: true });
  });
  $('formRetake').addEventListener('click', () => {
    if (!entryMode) retakePhoto();
  });
  $('formCancel').addEventListener('click', closeSheet);
  $('form').addEventListener('submit', saveForm);
  $('nameInput').addEventListener('input', () => { paintCharCounts(); paintSaveEnabled(); });
  $('lineInput').addEventListener('input', () => { paintCharCounts(); paintSaveEnabled(); });
  $('debugDisc')?.addEventListener('click', () => setDiscShown(!discShown));
  for (const b of document.querySelectorAll('[data-published-colour]')) {
    b.addEventListener('click', () => setPublishedColour(b.dataset.publishedColour));
  }
  $('debugVictoriaCreate')?.addEventListener('click', () => setVictoriaCreate(!victoriaCreate));
  $('debugOnboardTips')?.addEventListener('click', () => setOnboardTips(!onboardTips));
  $('debugPhotoTip')?.addEventListener('click', () => setMelissaPhotoTip(!melissaPhotoTip));
  $('formDescTip')?.addEventListener('click', () => dismissDescTip());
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
    if (d.type === 'gem-pins-v5-disc') setDiscShown(d.show !== false);
    if (d.type === 'gem-pins-v5-published-colour') setPublishedColour(d.colour);
    if (d.type === 'gem-pins-v5-victoria-create') setVictoriaCreate(!!d.on);
    if (d.type === 'gem-pins-v5-onboard-tips') setOnboardTips(!!d.on);
    if (d.type === 'gem-pins-v5-photo-tip') setMelissaPhotoTip(!!d.on);
  });
}

fillCopy();
paintBar();
bind();
bindDisc();
paintDisc();
paintRail();
setSwitch($('debugVictoriaCreate'), victoriaCreate);
setSwitch($('debugOnboardTips'), onboardTips);
reset();
if (onboardTips) runOnboardCreateTip();
