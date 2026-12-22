// Starting a Story (was "How are you walking today?") — versions of the start sheet, on real stories.
// State rides in the address (?v= &story= &place= &off= &who= &names= &ways= &steps= &spots= &near=) so a link reopens the same view.
const CV = window.CACHE_V || '';
const { W } = await import(`./words.js${CV}`);
const { STORIES, byId, KMH, TREAD_KMH, STEPS_KM, LEG_M, PACKS, HUNT_MIN } = await import(`./stories.js${CV}`);

export const VERSIONS = [
  { n: 1, name: 'As it is now', note: 'The Whole New App sheet: every way listed, one free slider for length, a Remember checkbox.' },
  { n: 2, name: 'Honest presets', note: 'Same layout. Length is three choices with real numbers, split into walking and story time.' },
  { n: 3, name: 'One pick', note: 'The best way is already chosen, with the reason. Other ways sit behind one link.' },
  { n: 4, name: 'Time first', note: 'Asks how long you have. The walk never changes; your time decides how many chapters fit.' },
  { n: 5, name: 'Snap slider', note: 'Keeps the trail and slider, but it only stops where a real length exists.' },
  { n: 6, name: 'Cards', note: 'One card per way to swipe through, each showing its own length.' },
  { n: 7, name: 'Compact', note: 'A three-way switch and a − / + length. Everything fits without scrolling.' },
  { n: 8, name: 'No sheet', note: 'Start is one tap. Your way shows as a line above the button; the sheet opens only from Change.' },
  { n: 9, name: 'Melissa’s mix', note: 'From the Dec 9 review: square tiles for the way, its details below, one summary, then three lengths. Time shows in the same 15-minute ranges as Find a Route. No story repeat, no Remember box: it opens on your last pick.' },
  { n: 10, name: 'Victoria', note: 'Her sheet: mode squares, then how much time you have today. In-app start nav stays on Find a Route (same map).' },
  { n: 11, name: 'Same map', note: 'After a route is chosen, navigation stays on the Find a Route map. Only the button changes, to Cancel, until you reach the start.' },
  { n: 12, name: 'Closer nav', note: 'Same map flow as V11, but nav-to-start zooms in much closer. Map photo extends so zoom and Whole route still fill.' },
  { n: 13, name: 'Melissa, Dec 14', note: 'V12 plus Melissa’s changes after Brett’s review. Tap a way card and its name and description rise over the picture (no info button), only the recommended way has a ring, the steps are pips in the top corner, the time page is three rows, Treadmill has its own speed page, and Start Adventure pulses without growing wide. After a route is chosen the map asks you to go to the start and say when you’re there. V10 to V12 stay as Victoria left them.' },
  { n: 15, name: 'UX review fixes', note: 'V13 with the Dec 16 UX review and Melissa’s changes: the sheet opens on Recommended, turned over; Back on every later step; Next until the last step; Walk is called Freeform; ways and time cards 8, 12 or 16px apart (Spacing: Tight, Normal, Loose; opens on Normal) with double that to the title and button; the time page opens on Three cards; centred titles; bigger small print and treadmill line; Freeform’s time page in green; the portal opens on After portal; and the first page is already there when the portal clears; a story set in one place (Dictators Laundromat) gets one wide card, already chosen, then Start Adventure.' },
  { n: 16, name: 'Design review, Dec 18', note: 'V15 with the team design review of Dec 18: Route goes straight to the route cards (no walk length), Step Counting as an option for Freeform, three Recommended looks to try, the info icon as an option, Start Walking on the treadmill, Photo Hunt asks where to start, Passport stories keep the four ways, and adventure setup steps mocked up.' },
];
const OFF_STYLES = ['reason', 'tap', 'folded', 'hidden'];
const LAST = 13;
// Opens on the newest version when the link names no version (Melissa, Dec 18).
const OPEN_V = 16;
// V15 behaves as V13 everywhere, plus its own changes; V16 behaves as V15, plus the Dec 18 design review.
const M13 = () => S.v === 13 || S.v === 15 || S.v === 16;
const V15 = () => S.v === 15 || S.v === 16;
const V16 = () => S.v === 16;
// "Show V2 features" (design review, Dec 18): one switch shared with Find a Route, kept in this browser (or ?v2f=1 in a link).
const V2F_KEY = 'sc:v2features';
function v2fOn() {
  const q = new URLSearchParams(location.search).get('v2f');
  if (q === '1' || q === '0') return q === '1';
  try { return localStorage.getItem(V2F_KEY) === '1'; } catch { return false; }
}
// V11/V12 named the same-map nav; every Victoria sheet (V10+) uses it when Start is “In the app”.
const SAME_MAP_VS = new Set([10, 11, 12, 13, 15, 16]);
const LENS = ['short', 'written', 'long'];
const KF = { short: 0.5, written: 1, long: 2 };
// Two looks for V9: the app as it ships today (its night palette and map-mode colours), or the brand refresh.
const COLS = {
  brand: { door: '#00CD9D', route: '#5B8CFF', tread: '#F5B82E', there: '#5B8CFF', hunt: '#B36BFF', sit: '#5B8CFF', find: '#5B8CFF' },
  app: { door: '#3DDC84', route: '#2F8BFF', tread: '#F2C230', there: '#2F8BFF', hunt: '#B36BFF', sit: '#2F8BFF', find: '#2F8BFF' },
};
const isVicky = () => S.v >= 10;
// Proper flow: stay on Find a Route (Use This Route → Cancel → arrive → Start Adventure). Never the stub Navigate page.
const sameMapNav = () => isVicky();
const appLook = () => (S.v === 9 || isVicky()) && S.look === 'app';
// App map-mode accents (ScriptedFtue MAP_MODE_COLORS): Walk greener, Route pin blue, Hunt purple.
// Treadmill leans cyan-green from the same family as walk/emerald in the app.
const VICKY_COL = { door: '#3DDC84', route: '#2F8BFF', tread: '#00C9B1', there: '#2F8BFF', hunt: '#B36BFF', sit: '#2F8BFF', find: '#2F8BFF' };
const COL = new Proxy({}, { get: (_, k) => (isVicky() ? VICKY_COL : COLS[appLook() ? 'app' : 'brand'])[k] });
const MONO_ASSET_V = '21';
const monoSrc = (file) => `assets/mono/${file}?v=${MONO_ASSET_V}`;
const MONO_ART = { door: monoSrc('walk-card.png'), route: monoSrc('route-card.png'), there: monoSrc('route-card.png'), hunt: monoSrc('hunt-card.png'), tread: monoSrc('tread.png'), sit: monoSrc('sit-card.png'), find: monoSrc('find-card.png') };
const SETUP_PIC = { narrative: monoSrc('narrative-card.png'), interactive: monoSrc('interact-card.png') };
// Stand-in pictures for the setup choices Victoria has not drawn yet: the choice's icon on its card colour.
const SETUP_ICON = {
  under: '<circle cx="12" cy="9" r="3"/><path d="M8 20v-2a4 4 0 0 1 8 0v2"/>',
  over: '<path d="M5 16l1.5-4.5A2 2 0 0 1 8.4 10h7.2a2 2 0 0 1 1.9 1.5L19 16"/><path d="M4 16h16v3H4z"/><circle cx="7.5" cy="19.5" r="1.5"/><circle cx="16.5" cy="19.5" r="1.5"/>',
};
const setupArt = (art, fill) => SETUP_PIC[art] || `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 328 424"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fill}" stop-opacity="0.42"/><stop offset="1" stop-color="#170c35" stop-opacity="0"/></linearGradient></defs><rect width="328" height="424" fill="#170c35"/><rect width="328" height="424" fill="url(#g)"/><g transform="translate(92 80) scale(6)" fill="none" stroke="${fill}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${SETUP_ICON[art] || ''}</g></svg>`)}`;
const cardMono = (id) => (id === 'sit' && S.sitLook !== 'wide' ? monoSrc('home-card.png') : MONO_ART[id]);
const HOME_FILL = '#F2C230';
const cardFill = (id) => (id === 'sit' && S.sitLook !== 'wide' ? HOME_FILL : COL[id]);
// Info dialog tops: same mode monos, cropped + indigo wash like Figma “top of info box”.
const INFO_ART = { door: monoSrc('door.png'), route: monoSrc('route.png'), there: monoSrc('route.png'), hunt: monoSrc('info-hunt.png'), tread: monoSrc('tread.png'), sit: monoSrc('sit-card.png'), find: monoSrc('route.png') };
const MONO_OP_DEFAULT = 82;
const proof = (t) => (isVicky() ? `[${t}]` : t);
const USUAL = { way: 'door', len: 'written' };

const Q = new URLSearchParams(location.search);
const ASKED_V = Number(Q.get('v')) || OPEN_V;
const ASKED_V15 = ASKED_V === 15 || ASKED_V === 16;
const ASKED_V13 = ASKED_V === 13 || ASKED_V15;
const S = {
  v: SAME_MAP_VS.has(ASKED_V) ? ASKED_V : ASKED_V >= 10 ? 10 : Math.min(LAST, Math.max(1, ASKED_V)),
  story: byId[Q.get('story')] ? Q.get('story') : 'incident',
  place: Q.get('place') === 'rural' ? 'rural' : 'city',
  off: OFF_STYLES.includes(Q.get('off')) ? Q.get('off') : 'reason',
  who: Q.get('who') === 'usual' ? 'usual' : 'new',
  names: W.lengthSets[Q.get('names')] ? Q.get('names') : ASKED_V15 ? 'd' : 'a',
  ways: ['a', 'b', 'c'].includes(Q.get('ways')) ? Q.get('ways') : 'b',
  steps: Q.get('steps') === 'off' ? 'off' : 'on',
  spots: Q.get('spots') === 'no' ? 'no' : 'yes',
  near: Q.get('near') === 'far' ? 'far' : 'near',
  look: Q.get('look') === 'brand' ? 'brand' : 'app',
  orig: Q.get('orig') === 'a' ? 'a' : 'b',
  why: Q.get('why') === 'on' ? 'on' : 'off',
  lines: Q.get('lines') === 'b' ? 'b' : 'a',
  lengthStep: Q.get('lengthStep') === 'off' ? 'off' : 'on',
  summary: Q.get('summary') === 'on' ? 'on' : 'off',
  explain: Q.get('explain') === 'on' ? 'on' : 'off',
  headOut: Q.get('headOut') === 'off' ? 'off' : 'on',
  startLook: ['a', 'b', 'c', 'd'].includes(Q.get('startLook')) ? Q.get('startLook') : 'a',
  startNav: Q.get('startNav') === 'in' ? 'in' : Q.get('startNav') === 'out' ? 'out' : (ASKED_V >= 10 ? 'in' : 'out'),
  navBanner: Q.get('navBanner') === 'off' ? 'off' : 'on',
  goStart: ['a', 'b', 'c'].includes(Q.get('goStart')) ? Q.get('goStart') : (ASKED_V13 ? 'b' : 'a'),
  // Victoria: Portal wipe is the default after Start Adventure; Loading stays on the either/or toggle.
  into: ASKED_V === 16 ? 'portal' : ['check', 'snack', 'load', 'portal'].includes(Q.get('into')) ? Q.get('into') : (Q.get('load') === 'on' ? 'load' : (ASKED_V >= 10 ? 'portal' : 'snack')),
  // Portal crossfade variants — Soft matches UnlockModeWelcome dissolve + wipe timings.
  portalFx: ASKED_V === 16 ? 'after' : ['soft', 'long', 'early', 'after'].includes(Q.get('portalFx')) ? Q.get('portalFx') : (ASKED_V15 ? 'after' : 'soft'),
  cards: ['a', 'b', 'd'].includes(Q.get('cards')) ? Q.get('cards') : (SAME_MAP_VS.has(ASKED_V) ? 'a' : (ASKED_V >= 11 ? 'd' : 'a')),
  cardsPicked: Q.has('cards'),
  size: ['a', 'b', 'c'].includes(Q.get('size')) ? Q.get('size') : 'a',
  // Default Rectangle = today’s tall 2×2 tiles; Square is a true 1:1.
  shape: Q.get('shape') === 'sq' ? 'sq' : 'rect',
  gap: ['tight', 'norm', 'loose'].includes(Q.get('gap')) ? Q.get('gap') : 'norm',
  timeLook: ['a', 'b', 'c', 'd', 'e'].includes(Q.get('timeLook')) ? Q.get('timeLook') : (ASKED_V15 ? 'e' : ASKED_V13 ? 'd' : ASKED_V >= 10 ? 'b' : 'a'),
  face: ['a', 'b', 'c'].includes(Q.get('face')) ? Q.get('face') : (ASKED_V13 ? 'c' : 'a'),
  // V13 (Melissa, Dec 15): how a picture card turns over, what a second tap does, what the sheet opens on, how the steps show.
  // Melissa picked C (Rise) on Dec 15. A and B stay in the rail to compare.
  flip: ['a', 'b', 'c'].includes(Q.get('flip')) ? Q.get('flip') : 'c',
  // Melissa's picks, Dec 15: tapping the open card again closes it (B); the sheet opens on all pictures (A).
  flipBack: Q.get('flipBack') === 'a' ? 'a' : 'b',
  flipOpen: Q.get('flipOpen') === 'b' ? 'b' : 'a',
  // Story in one place: two cards, decided (Melissa, Dec 17). Victoria's one landscape card ('wide') is archived; its code stays for the record.
  sitLook: 'two',
  // V16 opens on the bright ring: the picked card has to beat Recommended at a glance (Melissa, Dec 22).
  pickLook: ['now', 'strong', ...(ASKED_V === 16 ? ['ring', 'spot'] : [])].includes(Q.get('pickLook')) ? Q.get('pickLook') : (ASKED_V === 16 ? 'ring' : 'now'),
  setup: Q.get('setup') === 'off' ? 'off' : 'on',
  // C was redone on Dec 21 as two picture cards under the question; C2 keeps the Dec 18 plain boxes.
  setupLook: ['cards', 'textside', 'textrows', 'rows', 'page', 'pagetext'].includes(Q.get('setupLook')) ? Q.get('setupLook') : 'cards',
  petLook: ['grid', 'gallery', 'drum', 'steep', 'names'].includes(Q.get('petLook')) ? Q.get('petLook') : 'drum',
  drumMove: ['free', 'glide', 'one', 'heavy', 'spin'].includes(Q.get('drumMove')) ? Q.get('drumMove') : 'free',
  nameLook: ['box', 'bare'].includes(Q.get('nameLook')) ? Q.get('nameLook') : 'bare',
  pickColor: ['green', 'blue', 'purple', 'way'].includes(Q.get('pickColor')) ? Q.get('pickColor') : 'way',
  nameColor: Q.get('nameColor') === 'pick' ? 'pick' : 'white',
  nameSize: Q.get('nameSize') === '26' ? '26' : '22',
  namePh: ['ask', 'nameit', 'theirs'].includes(Q.get('namePh')) ? Q.get('namePh') : 'theirs',
  petPick: Q.get('petPick') === 'middle' ? 'middle' : 'tap',
  // V16 (Dec 18 design review): ways to make Recommended stand out without looking picked. A band, B glow, C saturation; 'tag' is V15's.
  recLook: ['tag', 'band', 'caps', 'glow', 'sat', 'ring', 'inset'].includes(Q.get('recLook')) ? Q.get('recLook') : 'band',
  treadEst: Q.get('treadEst') === 'below' ? 'below' : 'under',
  // Steps: pips top right for V13 and later, decided (Melissa, Dec 17); the switch is gone, so saved or linked values are ignored.
  pips: ASKED_V13 ? 'b' : 'a',
  treadUnit: Q.get('treadUnit') === 'mph' ? 'mph' : 'kmh',
  cardArt: ['mono', 'icons', 'both'].includes(Q.get('cardArt')) ? Q.get('cardArt') : (ASKED_V >= 10 ? 'mono' : 'icons'),
  monoFit: ['fill', 'in', 'out'].includes(Q.get('monoFit')) ? Q.get('monoFit') : 'fill',
  // Face frame / wash / select — Rows mono variants, all switchable in debug.
  monoFocus: ['face', 'upper', 'scene'].includes(Q.get('monoFocus')) ? Q.get('monoFocus') : 'face',
  monoWash: ['soft', 'mid', 'deep'].includes(Q.get('monoWash')) ? Q.get('monoWash') : 'soft',
  cardOn: ['glow', 'line', 'tint'].includes(Q.get('cardOn')) ? Q.get('cardOn') : 'glow',
  // V16 starts with the info button off: the design review kept the card to two layers (picture, then turned over).
  infoBtn: Q.get('infoBtn') === 'off' || (ASKED_V === 16 && Q.get('infoBtn') !== 'on') ? 'off' : 'on',
  monoOp: Math.min(100, Math.max(40, Number(Q.get('monoOp')) || MONO_OP_DEFAULT)),
  sheetLook: Q.get('sheetLook') === 'hub' ? 'hub' : 'current',
  titleAlign: ['left', 'center'].includes(Q.get('titleAlign')) ? Q.get('titleAlign') : 'current',
};
// The rail can try other names for the three lengths; every version reads them from W.lengths.
function applyNames() { LENS.forEach((k, i) => { W.lengths[k].name = W.lengthSets[S.names][i]; }); }
const F = {};

const $ = (s, el = document) => el.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const n0 = (n) => Math.round(n).toLocaleString('en-CA');
const km1 = (k) => (Math.round(k * 10) / 10).toFixed(1).replace(/\.0$/, '');
const r5 = (m) => Math.max(5, Math.round(m / 5) * 5);
const r100 = (n) => Math.round(n / 100) * 100;
const fmtMins = (m) => (m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`);

const P = {
  door: '<path d="M6 21V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21M4 21h16"/><circle cx="14.5" cy="12.5" r=".6" fill="currentColor"/>',
  route: '<circle cx="5.5" cy="6" r="2"/><circle cx="18.5" cy="18" r="2"/><path d="M7.5 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h7.5"/>',
  tread: '<circle cx="12" cy="4.5" r="1.7"/><path d="M12 7.5l-2 4.5 3.5 2 1 4M10 12l-3 1M4 20.5h16M5.5 17.5l13 0"/>',
  there: '<path d="M12 21s6.5-5.6 6.5-11A6.5 6.5 0 0 0 5.500 10c0 5.400 6.500 11 6.500 11z"/><circle cx="12" cy="10" r="2.3"/>',
  hunt: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.5-2h5L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.2"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.500"/>',
  badge: '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77a4 4 0 0 1 6.74 0a4 4 0 0 1 4.78 4.78a4 4 0 0 1 0 6.74a4 4 0 0 1-4.77 4.78a4 4 0 0 1-6.75 0a4 4 0 0 1-4.78-4.77a4 4 0 0 1 0-6.76"/><path d="m16 9l-5.5 5.5L8 12"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  chevBack16: '<path d="M9 19l7-7-7-7"/>',
  book: '<path d="M4 5.500A2.500 2.500 0 0 1 6.500 3H20v15H6.500A2.500 2.500 0 0 0 4 20.500zM4 20.500A2.500 2.500 0 0 0 6.500 21H20"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
};
const ic = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[k === 'sit' ? 'book' : k === 'find' ? 'route' : k]}</svg>`;

// ------------------------------------------------------------------ what's possible for this story, here
const story = () => byId[S.story];
// V9 can also offer Hunt, the map's third mode (rail: Ways on the sheet, B and C). You find each thing yourself, so it works wherever the story isn't tied to one place.
const withHunt = () => (S.v === 9 || isVicky()) && S.ways !== 'a';
function waysOf(s) {
  if (s.sit) return V15() ? (S.sitLook === 'wide' ? [{ id: 'sit', on: true }] : [{ id: 'sit', on: true }, { id: 'find', on: true }]) : [];
  const hunt = (on, why) => (withHunt() ? [{ id: 'hunt', on, why }] : []);
  if (V16() && s.passport) {
    return [{ id: 'door', on: true }, { id: 'route', on: S.place !== 'rural', why: 'rural' }, ...hunt(true, 'bare'), { id: 'tread', on: true }];
  }
  if (s.place) {
    // V9: the real place is only offered when you're near it (rail: You), and a Passport story can be walked from anywhere, pretending
    const far = (S.v === 9 || isVicky()) && S.near === 'far', virt = (S.v === 9 || isVicky()) && !!s.passport;
    return [{ id: 'there', on: !far, why: 'far' }, { id: 'door', on: virt, why: 'set' }, ...hunt(false, 'huntPlace'), { id: 'tread', on: virt, why: 'set' }];
  }
  // rail: "Nothing to find" pretends this story has no places in it at all, so there is nothing to route to or hunt for
  const bare = S.spots === 'no' && !s.needs;
  return [
    { id: 'door', on: !s.needs, why: 'places' },
    { id: 'route', on: !bare && S.place !== 'rural', why: bare ? 'bare' : 'rural' },
    ...hunt(!bare, 'bare'),
    { id: 'tread', on: !s.needs && !s.camera, why: s.needs ? 'treadPlaces' : 'camera' },
  ];
}
const onWays = (s) => waysOf(s).filter((w) => w.on).map((w) => w.id);
// V9 has no Remember checkbox: it opens on whatever you started with last time.
let lastPick = null;
const usual = () => ((S.v === 9 || isVicky()) && lastPick) || (S.who === 'usual' ? USUAL : null);
const usualFits = (s) => !!usual() && onWays(s).includes(usual().way);
// V15 (Melissa, Dec 17): on a one-place story, finding a place to play is the recommended card.
function bestWay(s) { const on = onWays(s); if (V15() && s.sit && on.includes('find')) return 'find'; if (V16() && s.passport) return S.near === 'far' || !on.includes('route') ? 'door' : 'route'; return on.includes(s.best) ? s.best : on[0] || null; }
function defaultWay(s) { return usualFits(s) ? usual().way : bestWay(s); }
function tagFor(s, id) { return usualFits(s) && id === usual().way ? ((S.v === 9 || isVicky()) ? 'last' : 'usual') : !usualFits(s) && id === bestWay(s) && onWays(s).length > 1 ? 'best' : ''; }
// V16 (Dec 18 design review): no walk length for Route. Placement already aims at 1.5–3 km, and a length could hide Our Pick or a linked route.
const lensFor = (s, way) => (way === 'there' || way === 'hunt' || way === 'sit' || way === 'find' || (way === 'route' && V16()) ? [] : way === 'route' ? LENS.filter((k) => s.packs.includes(k)) : LENS);

function mk(s, lo, hi, kmh, exact) {
  const wm = (k) => k / kmh * 60;
  return { exact, km: [lo, hi], walkMin: (wm(lo) + wm(hi)) / 2, storyMin: s.storyMin, total: [r5(wm(lo) + s.storyMin), r5(wm(hi) + s.storyMin)], steps: [r100(lo * STEPS_KM), r100(hi * STEPS_KM)] };
}
// V13 treadmill page: the app's own limits (useWalkMapTreadmill on feature/SC-3737-treadmill-mode). Kept in tenths of a mph.
const MPH10_MIN = 20, MPH10_MAX = 40, MPH10_DEFAULT = 30, KM_PER_MILE = 1.60934;
let treadMph10 = MPH10_DEFAULT;
// V16 (Melissa, Dec 22): the belt goes down to 1 km/h and opens at 4, in even tenths. Kept in tenths of a km/h; mph shows the same speed.
const KMH10 = { min: 10, max: 64, start: 40 }, MPH10_V16 = { min: 6, max: 40 };
let treadKmh10 = KMH10.start;
const tread16 = () => (S.treadUnit === 'kmh' ? { ...KMH10, now: Math.round(treadKmh10) } : { ...MPH10_V16, now: Math.round(treadKmh10 / KM_PER_MILE) });
const treadAt = () => (V16() ? tread16() : { min: MPH10_MIN, max: MPH10_MAX, now: treadMph10 });
const treadKmh = () => (V16() ? treadKmh10 / 10 : M13() ? treadMph10 / 10 * KM_PER_MILE : TREAD_KMH);
const treadSpeedTxt = () => (V16() ? `${(tread16().now / 10).toFixed(1)} ${S.treadUnit === 'kmh' ? 'km/h' : 'mph'}` : S.treadUnit === 'kmh' ? `${(treadMph10 / 10 * KM_PER_MILE).toFixed(1)} km/h` : `${(treadMph10 / 10).toFixed(1)} mph`);
// The honest length of one sitting. Steps and treadmill are exact (we count them); a route is a range the engine aims for.
export function lenOf(s, way, key = F.len, k) {
  if (s.sit || !way) return { exact: true, km: [0, 0], walkMin: 0, storyMin: s.storyMin, total: [r5(s.storyMin), r5(s.storyMin)], steps: [0, 0] };
  if (way === 'there') return mk(s, s.fixedKm, s.fixedKm, KMH, true);
  if (way === 'hunt') { const find = s.legs * HUNT_MIN, t = r5(find + s.storyMin); return { exact: false, hunt: true, km: [0, 0], walkMin: find, storyMin: s.storyMin, total: [t, t], steps: [0, 0] }; }
  if (way === 'route') return { ...mk(s, ...PACKS[key], KMH, false), missing: !(s.packs || []).includes(key) };
  const f = k ?? KF[key];
  const km = s.legs * LEG_M * f / 1000;
  return { ...mk(s, km, km, way === 'tread' ? treadKmh() : KMH, true), legM: Math.round(LEG_M * f / 10) * 10 };
}
const span = (a, b, f = (x) => x) => (a === b ? f(a) : `${f(a)}–${f(b)}`);
export const totalTxt = (L) => (L.total[0] === L.total[1] ? `About ${fmtMins(L.total[0])}` : L.total[1] < 60 ? `About ${L.total[0]}–${L.total[1]} min` : `About ${fmtMins(L.total[0])} to ${fmtMins(L.total[1])}`);
const shortTotal = (L) => totalTxt(L).replace('About ', '');
function subTxt(s, L) {
  if (L.hunt) return W.mix.finds(s.legs);
  if (!L.km[1]) return 'no walking';
  const each = s.episodes ? W.each : '';
  return L.exact ? `about ${n0(L.steps[0])} steps · ${km1(L.km[0])} km${each}` : `${span(L.km[0], L.km[1], km1)} km · ${span(L.steps[0], L.steps[1], n0)} steps${each}`;
}

// ------------------------------------------------------------------ shared pieces
function head(s, hook = true) {
  if (S.v === 9) return `<div class="grab"></div><h3 class="ask">${esc(W.kicker)}</h3>`;
  return `<div class="grab"></div><div class="head"><img class="thumb" src="covers/${s.cover || s.id}.jpg" alt=""><p class="kicker">${esc(W.kicker)}</p><h3>${esc(s.title)}</h3>${hook ? `<p class="hook">${esc(W.hook.day)}</p>` : ''}</div>`;
}
function wayRow(s, w, meta, plain) {
  const m = W.ways[w.id];
  const tag = tagFor(s, w.id);
  return `<button class="way ${F.way === w.id ? 'on' : ''}" role="radio" aria-checked="${F.way === w.id}" style="--wc:${COL[w.id]}" data-act="way" data-v="${w.id}">${ic(w.id)}<b>${esc(m.name)}</b><small>${esc(m.line)}</small><em class="${plain ? 'plain' : ''}">${esc(meta || m.meta)}</em>${tag ? `<span class="tag">${esc(W.tags[tag])}</span>` : ''}</button>`;
}
function offRow(s, w, style = S.off) {
  const m = W.ways[w.id];
  if (style === 'tap') return `<button class="way off quiet" aria-disabled="true" data-act="tip" data-v="${w.id}">${ic(w.id)}<b>${esc(m.name)}</b><small>${esc(m.line)}</small><span class="info">${ic('info')}</span></button>`;
  return `<button class="way off" aria-disabled="true" data-act="tip" data-v="${w.id}">${ic(w.id)}<b>${esc(m.name)}</b><span class="why">${ic('lock')}<span>${esc(W.off[w.why].line(s))}</span></span></button>`;
}
// The list of ways, with the ones that don't fit shown the way the rail asks: with a reason, quiet until tapped, folded away, or hidden.
function waysList(s, rowOf = (w) => wayRow(s, w), ways = waysOf(s)) {
  const on = ways.filter((w) => w.on), off = ways.filter((w) => !w.on);
  let tail = '';
  if (off.length && S.off === 'folded') tail = `<button class="fold" data-act="foldOff" aria-expanded="${!!F.foldOff}">${ic('chev')}${esc(W.folded(off.length))}</button>${F.foldOff ? off.map((w) => offRow(s, w, 'reason')).join('') : ''}`;
  else if (S.off !== 'hidden') tail = off.map((w) => offRow(s, w)).join('');
  return `<div class="ways" role="radiogroup" aria-label="${esc(W.kicker)}">${on.map(rowOf).join('')}${tail}</div>`;
}
function nothing(s) {
  return `<div class="oneway">${ic('lock')}<span><b>${esc(W.nothing.title)}</b><small>${esc(W.nothing.line(s))}</small></span></div>${waysList(s)}<button class="btn ghost" data-act="again">${esc(W.nothing.go)}</button>`;
}
function sitBody(s) {
  return `<div class="oneway">${ic('book')}<span><b>${esc(W.sit.title)}</b><small>${esc(W.sit.line)}</small></span></div>${lenOut(s, lenOf(s, null))}${goBtn(s)}`;
}
const lenOut = (s, L) => `<div class="len-out" id="lenOut" aria-live="polite"><b>${esc(totalTxt(L))}</b><span>${esc(subTxt(s, L))}</span></div>`;
function split(L, plain) {
  const all = L.walkMin + L.storyMin || 1;
  const w = Math.round(L.walkMin / all * 100);
  const key = plain ? [L.hunt ? W.mix.finding : W.mix.walking, W.mix.story] : [`${r5(L.walkMin)} min ${W.split.walk}`, `${L.storyMin} min ${W.split.story}`];
  return `<div class="split" aria-hidden="true"><i class="w" style="width:${w}%"></i><i class="s" style="width:${100 - w}%"></i></div><p class="splitkey"><span><i style="background:var(--emerald)"></i>${esc(key[0])}</span><span><i style="background:var(--glow)"></i>${esc(key[1])}</span></p>`;
}
// V9 shows time the way Find a Route's cards do: the 15-minute range the sitting falls in.
const rangeOf = (L) => { const m = (L.total[0] + L.total[1]) / 2; return (W.ranges.find((r) => m < r.upTo) || { label: W.rangeLong }).label; };
function mixSub(s, way, L) {
  const bits = [];
  if (way === 'route' || way === 'there') bits.push(W.mix.stops(s.legs));
  else if (way === 'hunt') bits.push(W.mix.finds(s.legs));
  else if (S.steps === 'on') bits.push(W.mix.steps(n0(L.steps[0])));
  if (s.episodes) bits.push(W.mix.each);
  return bits.join(' · ');
}
// what V9 calls a way for this story: the real place is named by its city, and a Passport story's walk is a virtual one
// V15 (Melissa, Dec 17): Hunt is Photo Hunt; a story in a real city offers Original Route or Virtual Walk; a one-place story offers Start Here or Find a <place>.
const placeOf = (s) => s.place || 'place';
function wayLabel(s, id, pt) {
  if (id === 'sit') return proof(S.sitLook === 'wide' ? W.sit.title15 : W.sit.here15);
  if (id === 'find') return proof(W.sit.find15(placeOf(s)));
  if (V15() && s.city && W.mix.placeTiles15[id] && !(V16() && s.passport)) return W.mix.placeTiles15[id];
  if (id === 'door') return (V16() && s.passport ? '' : pt.door) || (V16() ? W.mix.doorTile16 : V15() ? W.mix.doorTile15 : W.mix.doorTile[S.ways]);
  if (id === 'there' && s.city) return pt.there;
  if (id === 'hunt' && V15()) return W.mix.huntTile15;
  if (id === 'route' && V15()) return W.mix.routeTile15;
  return W.ways[id].short;
}
const rankTile = (s, w) => (!w.on ? 2 : onWays(s).length > 1 && bestWay(s) === (w.to || w.id) ? 0 : 1);
const askOf = (s) => (V15() && s.sit ? (S.sitLook === 'wide' ? W.sit.ask15 : W.kickerSit15) : W.kicker);
const mixWayNow = (s, way) => (way === 'sit' ? (S.sitLook === 'wide' ? { name: W.sit.title15, line: W.sit.line15, short: W.sit.title15, meta: '' } : { name: W.sit.here15, line: W.sit.hereLine15, short: W.sit.here15, meta: '' }) : way === 'find' ? { name: W.sit.find15(placeOf(s)), line: W.sit.findLine15(placeOf(s)), short: W.sit.find15(placeOf(s)), meta: '' } : way === 'hunt' && V15() ? { ...W.ways.hunt, name: W.mix.huntTile15 } : way === 'route' && V15() ? { ...W.ways.route, name: W.mix.routeTile15 } : way === 'there' && s.city ? W.mix.there(s) : way === 'door' && s.passport ? (V16() ? { ...W.mix.virtual(s), name: W.mix.doorTile16 } : W.mix.virtual(s)) : W.ways[way]);
// rail: Words under each way. B swaps in the older mockup's line; the names stay.
const mixWay = (s, way) => {
  const m = mixWayNow(s, way);
  if (S.v !== 9 || S.lines !== 'b' || !m) return m;
  const old = W.mix.oldLines[way === 'door' && s.passport ? 'virtual' : way];
  return old ? { ...m, line: old(s) } : m;
};
// rail: Reason under the recommended way. Only the recommended way has one.
function reasonFor(s, way) {
  if (S.v !== 9 || S.why !== 'on' || tagFor(s, way) !== 'best') return '';
  const Y = W.mix.why;
  return way !== s.best ? Y.closest : s.place ? Y.place(s) : s.needs ? Y.places(s) : s.camera ? Y.hunts : Y.any;
}
const mixOut = (s, way, L) => `<div class="len-out" id="lenOut" aria-live="polite"><b>${esc(rangeOf(L))}</b><span>${esc(mixSub(s, way, L))}</span></div>`;
function mixChoices(s, way) {
  const Ls = LENS.map((k) => lenOf(s, way, k)), live = Ls.filter((L) => !L.missing);
  // on a short story two lengths can fall in one 15-minute range; then the step count is what tells them apart
  const same = new Set(live.map(rangeOf)).size < live.length && live.every((L) => L.exact);
  return `<div class="choices">${LENS.map((k, i) => { const L = Ls[i]; return `<button class="choice" data-act="len" data-v="${k}" aria-pressed="${F.len === k}" ${L.missing ? 'disabled' : ''}><b>${esc(W.lengths[k].name)}</b><span>${esc(L.missing ? W.packMissing : same ? W.mix.stepsShort(n0(L.steps[0])) : rangeOf(L))}</span></button>`; }).join('')}</div>`;
}

function lenNote(way) { return way === 'there' ? W.fixedNote : way === 'route' ? W.routeNote : W.lengthNote; }
function choices(s, way) {
  return `<div class="choices">${LENS.map((k) => { const L = lenOf(s, way, k); return `<button class="choice" data-act="len" data-v="${k}" aria-pressed="${F.len === k}" ${L.missing ? 'disabled' : ''}><b>${esc(W.lengths[k].name)}</b><span>${esc(L.missing ? W.packMissing : shortTotal(L))}</span></button>`; }).join('')}</div>`;
}
function chips(s, way) {
  return `<div class="chips">${LENS.map((k) => { const L = lenOf(s, way, k); return `<button class="chip" data-act="len" data-v="${k}" aria-pressed="${F.len === k}" ${L.missing ? 'disabled' : ''}>${esc(W.lengths[k].name)}</button>`; }).join('')}</div>`;
}
const remember = () => `<label class="remember"><input type="checkbox" id="remember" data-act="remember" ${F.remember ? 'checked' : ''}><span><b>${esc(W.remember)}</b><small>${esc(W.rememberNote)}</small></span></label>`;
const goBtn = (s, label) => `<button class="btn primary" id="go" data-act="go">${esc(label || W.go(s))}</button>`;
// A story with one way to walk has nothing to switch to.
const lockWords = () => (V16() && waysOf(story()).filter((w) => w.on).length === 1 ? W.lockOne : W.lock);
const lockline = () => `<p class="lockline">${esc(lockWords())}</p>`;
function trail(p, dots) {
  const pt = (t) => [14 + t * 330, 36 - Math.sin(t * 5.2) * 14 - t * 10];
  const all = Array.from({ length: 34 }, (_, i) => pt(i / 33));
  const faint = all.filter(([x]) => x > 14 + p * 330 + 6).map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1" fill="#46337e"/>`).join('');
  const lit = Array.from({ length: dots }, (_, i) => pt(dots === 1 ? 0 : i / (dots - 1) * p));
  const dot = lit.map(([x, y], i) => (i === lit.length - 1 ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="none" stroke="#00CD9D" stroke-width="1.5"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="#fbf7ff"/>` : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="url(#tg)"/>`)).join('');
  return `<svg class="trail" id="trail" viewBox="0 0 358 64" aria-hidden="true"><defs><linearGradient id="tg" gradientUnits="userSpaceOnUse" x1="14" x2="344"><stop offset="0" stop-color="#F5B82E"/><stop offset="1" stop-color="#00CD9D"/></linearGradient></defs>${faint}${dot}</svg>`;
}

// ------------------------------------------------------------------ the eight versions
const bodies = {
  // V1: as built in The Whole New App
  1(s) {
    const way = F.way;
    let len = '';
    if (way === 'route') len = `<p class="lbl">${esc(W.routeLengths)}</p><div class="choices">${W.routes.map((r) => `<button class="choice" data-act="len" data-v="${r.id}" aria-pressed="${F.len === r.id}"><b>${esc(r.t)}</b><span>${esc(r.s)}</span></button>`).join('')}</div>`;
    else if (way === 'there') len = `<p class="lbl">${esc(W.length)}</p>${lenOut(s, lenOf(s, way))}<p class="hint">${esc(W.fixedNote)}</p>`;
    else if (way) { const pct = Math.round((F.k - 0.4) / 2.1 * 100); len = `<p class="lbl">${esc(W.length)}</p>${lenOut(s, lenOf(s, way, null, F.k))}${trail((F.k - 0.4) / 2.1, 24)}<input type="range" class="range" id="lenRange" min="40" max="250" step="10" value="${Math.round(F.k * 100)}" style="--p:${pct}%" aria-label="${esc(W.length)}"><div class="scale" aria-hidden="true"><span>${shortTotal(lenOf(s, way, null, 0.4))}</span><span>${shortTotal(lenOf(s, way, null, 2.5))}</span></div><p class="hint">${esc(W.lengthNote)}</p>`; }
    return `${head(s)}${waysList(s)}${len}${remember()}${goBtn(s)}${lockline()}`;
  },
  // V2: honest presets
  2(s) {
    const way = F.way, L = lenOf(s, way);
    const usual = usualFits(s) ? `<p class="usual">${ic('check')}${esc(W.usualLine(W.ways[USUAL.way].name, W.lengths[USUAL.len].name))}</p>` : '';
    const len = `<p class="lbl">${esc(W.length)}</p>${lenOut(s, L)}${split(L)}${way === 'there' ? '' : `<div style="margin-top:10px">${choices(s, way)}</div>`}<p class="hint">${esc(lenNote(way))}</p>`;
    return `${head(s)}${usual}${waysList(s)}${len}${usualFits(s) ? '' : remember()}${goBtn(s, way === 'route' ? W.goRoute : '')}${lockline()}`;
  },
  // V3: one pick, the rest behind a link
  3(s) {
    const way = F.way, L = lenOf(s, way), m = W.ways[way];
    const others = waysOf(s).filter((w) => w.id !== way);
    const shown = others.filter((w) => w.on || S.off !== 'hidden');
    const big = `<div class="ways"><div class="way on big" style="--wc:${COL[way]}">${ic(way)}<b>${esc(m.name)}</b><small>${esc(m.line)}</small><em class="plain">${esc(`${totalTxt(L)} · ${subTxt(s, L)}`)}</em>${tagFor(s, way) ? `<span class="tag">${esc(W.tags[tagFor(s, way)])}</span>` : ''}</div></div>`;
    const more = shown.length ? `<button class="fold" data-act="open" aria-expanded="${!!F.open}">${ic('chev')}${esc(F.open ? W.fewer : W.otherWays(shown.length))}</button>${F.open ? waysList(s, (w) => wayRow(s, w), others) : ''}` : '';
    return `${head(s)}${big}${way === 'there' ? '' : `<p class="lbl">${esc(W.length)}</p>${chips(s, way)}`}${more}${goBtn(s, way === 'route' ? W.goRoute : '')}${lockline()}`;
  },
  // V4: time first
  4(s) {
    const fit = fits(s, F.way);
    const times = `<p class="lbl">${esc(W.timeFirst)}</p><div class="chips">${W.times.map((t) => `<button class="chip" data-act="time" data-v="${t.id}" aria-pressed="${F.time === t.id}">${esc(t.t)}</button>`).join('')}</div>`;
    return `${head(s, false)}${times}${waysList(s, (w) => wayRow(s, w, fits(s, w.id).txt, true))}<p class="hint">${esc(W.timeNote)}</p>${goBtn(s, fit.all ? '' : W.goChapters(fit.n))}${lockline()}`;
  },
  // V5: snap slider
  5(s) {
    const way = F.way, L = lenOf(s, way);
    let len;
    if (way === 'there') len = `${lenOut(s, L)}<p class="hint">${esc(W.fixedNote)}</p>`;
    else {
      const ok = lensFor(s, way), i = LENS.indexOf(F.len);
      const notches = LENS.map((k, j) => `<span class="${k === F.len ? 'sel' : ''} ${ok.includes(k) ? '' : 'no'}" style="left:${[8, 50, 92][j]}%">${esc(W.lengths[k].name)}</span>`).join('');
      len = `${lenOut(s, L)}${trail([0.3, 0.6, 1][i], s.legs + 1)}<input type="range" class="range" id="snapRange" min="0" max="2" step="1" value="${i}" style="--p:${i * 50}%" aria-label="${esc(W.length)}" aria-valuetext="${esc(W.lengths[F.len].name)}"><div class="notches" aria-hidden="true">${notches}</div><p class="hint">${esc(lenNote(way))}</p>`;
    }
    return `${head(s)}${waysList(s)}<p class="lbl">${esc(W.length)}</p>${len}${remember()}${goBtn(s, way === 'route' ? W.goRoute : '')}${lockline()}`;
  },
  // V6: cards
  6(s) {
    const ways = waysOf(s).filter((w) => w.on || S.off !== 'hidden');
    ways.sort((a, b) => b.on - a.on);
    const card = (w) => {
      const m = W.ways[w.id];
      if (!w.on) return `<button class="card off" aria-disabled="true" data-act="tip" data-v="${w.id}"><span class="art">${ic(S.off === 'tap' ? w.id : 'lock')}</span><b>${esc(m.name)}</b>${S.off === 'tap' ? `<small>${esc(m.line)}</small>` : `<span class="why">${ic('lock')}<span>${esc(W.off[w.why].line(s))}</span></span>`}</button>`;
      const L = lenOf(s, w.id, lensFor(s, w.id).includes(F.len) || w.id === 'there' ? F.len : lensFor(s, w.id)[0]);
      const tag = tagFor(s, w.id);
      return `<button class="card ${F.way === w.id ? 'on' : ''}" role="radio" aria-checked="${F.way === w.id}" style="--wc:${COL[w.id]}" data-act="way" data-v="${w.id}"><span class="art">${ic(w.id)}</span><b>${esc(m.name)}</b><small>${esc(m.line)}</small><em>${esc(tag ? `${W.tags[tag]} · ` : '')}${esc(totalTxt(L))}</em></button>`;
    };
    const dots = ways.length > 1 ? `<div class="dots" aria-hidden="true">${ways.map((w) => `<i class="${w.id === F.way ? 'on' : ''}"></i>`).join('')}</div>` : '';
    return `${head(s)}<div class="deck" role="radiogroup" aria-label="${esc(W.kicker)}">${ways.map(card).join('')}</div>${dots}${F.way === 'there' ? `<p class="hint">${esc(W.fixedNote)}</p>` : `<p class="lbl">${esc(W.length)}</p>${chips(s, F.way)}<p class="hint">${esc(lenNote(F.way))}</p>`}${goBtn(s, F.way === 'route' ? W.goRoute : '')}${lockline()}`;
  },
  // V7: compact
  7(s) {
    const way = F.way, L = lenOf(s, way), m = W.ways[way];
    const ways = waysOf(s).filter((w) => w.on || S.off !== 'hidden');
    const seg = `<div class="seg" role="group" aria-label="${esc(W.kicker)}">${ways.map((w) => (w.on ? `<button style="--wc:${COL[w.id]}" data-act="way" data-v="${w.id}" aria-pressed="${way === w.id}">${ic(w.id)}${esc(W.ways[w.id].short)}</button>` : `<button class="off" aria-disabled="true" data-act="tip" data-v="${w.id}">${ic(S.off === 'tap' ? w.id : 'lock')}${esc(W.ways[w.id].short)}</button>`)).join('')}</div>`;
    const ok = lensFor(s, way), i = ok.indexOf(F.len);
    const step = way === 'there' ? lenOut(s, L) : `<div class="stepper"><button data-act="less" aria-label="Shorter" ${i <= 0 ? 'disabled' : ''}>−</button>${lenOut(s, L)}<button data-act="more" aria-label="Longer" ${i >= ok.length - 1 ? 'disabled' : ''}>+</button></div>`;
    return `${head(s, false)}${seg}<div class="detail"><b>${esc(m.name)}</b><small>${esc(m.line)}</small></div><p class="lbl">${esc(W.length)}${way === 'there' ? '' : ` · ${esc(W.lengths[F.len].name)}`}</p>${step}<p class="hint">${esc(W.autoRemember)}</p>${goBtn(s, way === 'route' ? W.goRoute : '')}`;
  },
  // V9: Melissa's mix. Tiles pick the way, its details sit below, then one summary and three lengths.
  9(s) {
    const way = F.way, L = lenOf(s, way), m = mixWay(s, way), tag = tagFor(s, way);
    const all = waysOf(s), find = (id) => all.find((w) => w.id === id);
    // layout C folds Hunt into the From Here tile, as a Steps | Hunt switch under it
    const inC = S.ways === 'c', door = find('door'), hunt = find('hunt');
    const tilesOf = (inC ? all.filter((w) => w.id !== 'hunt').map((w) => (w.id === 'door' && hunt?.on && !door.on ? { ...w, on: true, to: 'hunt' } : w)) : all).filter((w) => w.on || S.off !== 'hidden');
    const pt = s.city ? W.mix.placeTiles[S.orig] : {};
    const label = (id) => wayLabel(s, id, pt);
    const picked = (id) => way === id || (inC && id === 'door' && way === 'hunt');
    const tiles = `<div class="tiles" role="radiogroup" aria-label="${esc(W.kicker)}" style="--n:${Math.max(3, tilesOf.length)}">${tilesOf.map((w) => (w.on ? `<button class="tile" role="radio" aria-checked="${picked(w.id)}" style="--wc:${COL[picked(w.id) ? way : w.id]}" data-act="way" data-v="${w.to || w.id}">${ic(w.id)}<b>${esc(label(w.id))}</b></button>` : `<button class="tile off" aria-disabled="true" data-act="tip" data-v="${w.id}">${ic(S.off === 'tap' ? w.id : 'lock')}<b>${esc(label(w.id))}</b></button>`)).join('')}</div>`;
    const sw = inC && hunt && (way === 'door' || way === 'hunt') ? `<div class="unlock" role="group" aria-label="${esc(W.mix.unlock)}">${[door, hunt].map((w) => (w.on ? `<button style="--wc:${COL[w.id]}" data-act="way" data-v="${w.id}" aria-pressed="${way === w.id}">${ic(w.id)}${esc(W.mix.unlockNames[w.id])}</button>` : `<button class="off" aria-disabled="true" data-act="tip" data-v="${w.id}">${ic('lock')}${esc(W.mix.unlockNames[w.id])}</button>`)).join('')}</div>` : '';
    const detail = `<div class="detail mix" style="--wc:${COL[way]}"><b>${esc(m.name)}</b>${tag ? `<span class="tag">${esc(W.tags[tag])}</span>` : ''}<small>${esc(m.line)}</small>${reasonFor(s, way) ? `<small class="because">${esc(reasonFor(s, way))}</small>` : ''}${sw}</div>`;
    const len = lensFor(s, way).length ? `<div class="mixlen">${mixChoices(s, way)}</div>` : '';
    return `${head(s)}${tiles}${detail}<div class="sum">${mixOut(s, way, L)}${split(L, true)}</div>${len}${goBtn(s, way === 'route' ? W.goRoute : '')}${lockline()}`;
  },
  // V8: the sheet you get from "Change" is the honest presets one
  8(s) { return bodies[2](s); },
  // V10: Victoria. Step 1 is the mode squares. Step 2 is length, only when the debug switch is on.
  10(s) {
    if (F.step === 3) return vickyHeadOut(s);
    if (F.step === 2) return vickyLength(s);
    return vickyModes(s);
  },
  11(s) { return bodies[10](s); },
  12(s) { return bodies[10](s); },
  13(s) { return F.step === 't' ? m13Tread(s) : bodies[10](s); },
  14(s) { return bodies[10](s); },
  15(s) { return bodies[13](s); },
  16(s) { return F.step === 'a' ? m16Setup(s) : F.step === 'h' ? m16HuntStart(s) : bodies[13](s); },
};
function vickyLayout() {
  return S.cards === 'd' ? 'left' : 'squares';
}
const INFO_ICON = '<svg viewBox="0 0 512 512" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="36" d="M256 48a208 208 0 1 0 0 416 208 208 0 0 0 0-416z"/><circle cx="256" cy="176" r="22" fill="currentColor"/><path fill="currentColor" d="M232 224h48v168h-48z"/></svg>';
// V13: the steps of the sheet in order. Treadmill adds its speed page between the way and the time.
// V15 (Melissa, Dec 16): Treadmill asks the time first and the speed last.
const treadSpeedLast = () => V15() && F.picked && F.way === 'tread';
// V16: a story's Adventure Set Up is the sheet's last step, for ways that start from the sheet (Route and Find finish on Find a Route).
const setupDue = (s) => V16() && !!s.setup && F.picked && !!F.way && !['route', 'find', 'sit'].includes(F.way);
const huntStartOn = (s) => V16() && F.picked && F.way === 'hunt' && !!s.huntStart;
function m13Steps(s) {
  const steps = [1];
  if (s.sit) return steps;
  if (huntStartOn(s)) steps.push('h');
  if (F.picked && F.way === 'tread' && !treadSpeedLast()) steps.push('t');
  if (S.lengthStep === 'on' && (!F.picked || lensFor(s, F.way).length)) steps.push(2);
  if (treadSpeedLast()) steps.push('t');
  if (setupDue(s)) steps.push('a');
  return steps;
}
function m13Pips(s) {
  const steps = m13Steps(s);
  if (steps.length < 2) return '';
  const at = Math.max(0, steps.indexOf(F.step));
  return `<span class="m13-pips is-${S.pips}" role="group" aria-label="Step ${at + 1} of ${steps.length}">${steps.map((st, i) => `<button type="button" class="${i === at ? 'is-now' : i < at ? 'is-done' : ''}" data-act="vstep" data-v="${st}" aria-label="Step ${i + 1} of ${steps.length}" ${i > at && !(F.picked && F.way) ? 'disabled' : ''}></button>`).join('')}</span>`;
}
function v15Back(s) {
  const steps = m13Steps(s), at = steps.indexOf(F.step);
  return V15() && at > 0 ? `<button type="button" class="v15-back" data-act="vstep" data-v="${steps[at - 1]}" aria-label="Back">${ic(V16() ? 'chevBack16' : 'chev')}</button>` : '';
}
function vickyHead(s) {
  const back = v15Back(s);
  if (M13() && S.pips !== 'a') {
    const tread15 = V15() && F.step === 2 && F.way === 'tread';
    const title13 = F.step === 'a' ? (setupTitled(s) ? s.setup[0].title || s.setup[0].q : W.setup16.title) : F.step === 'h' ? W.hunt16.ask : F.step === 't' ? W.tread.title : tread15 ? W.time15.treadTitle : F.step === 2 ? 'How much time do you have today?' : askOf(s);
    const note13 = V16() && s.linked && F.step === 1 ? W.linked16 : F.step === 'a' && setupTitled(s) && s.setup[0].note ? s.setup[0].note : V16() && s.passport && F.step === 1 ? W.passport16(s, S.near !== 'far') : F.step === 't' ? W.tread.body : tread15 ? W.time15.treadNote : V15() && F.step === 2 ? W.time15.note : F.step === 2 ? 'You don’t need to finish the whole story today. You can split it up and come back to finish it.' : '';
    return `<div class="grab"></div>${S.pips === 'b' ? m13Pips(s) : ''}<div class="vicky-top">${back}<h3 class="ask">${esc(proof(title13))}</h3></div>${note13 ? `<p class="vicky-time-note">${esc(proof(note13))}</p>` : ''}`;
  }
  const two = S.lengthStep === 'on';
  const n = F.step === 2 ? 2 : 1;
  const tread15 = V15() && n === 2 && F.way === 'tread';
  const title = F.step === 't' ? W.tread.title : tread15 ? W.time15.treadTitle : n === 2 ? 'How much time do you have today?' : askOf(s);
  const total = 2;
  const dots = two ? `<span class="vicky-count${n >= 2 ? ' is-second' : ''}" role="group" aria-label="${n} of ${total}"><i class="vicky-step-line" aria-hidden="true"><i class="vicky-step-fill"></i></i><button type="button" class="${n === 1 ? 'is-now' : 'is-done'}" data-act="vstep" data-v="1" aria-label="1 of ${total}"></button><button type="button" class="${n === 2 ? 'is-now' : ''}" data-act="vstep" data-v="2" aria-label="2 of ${total}" ${F.picked && F.way ? '' : 'disabled'}></button></span>` : '';
  // Time note sits under the title (not down in the body gap).
  const timeNoteText = tread15 ? W.time15.treadNote : V15() ? W.time15.note : 'You don’t need to finish the whole story today. You can split it up and come back to finish it.';
  const timeNote = n === 2 ? `<p class="vicky-time-note">${esc(proof(timeNoteText))}</p>` : '';
  return `<div class="grab"></div><div class="vicky-top">${back}<h3 class="ask">${esc(proof(title))}</h3>${dots}</div>${timeNote}`;
}
function startRouteLine() {
  return F.routeName ? `<p class="headout-route">${esc(F.routeName)}</p>` : '';
}
function mapShot() {
  if (F.routePicked || F.way === 'route' || F.way === 'there') return 'assets/map-path.png';
  if (F.way === 'hunt') return 'assets/map-hunt.png';
  return 'assets/map-walk.png';
}
function startMap() {
  return `<img class="start-nav-map" src="../gem-pins/img/edmonton-map.jpg" alt="">`;
}
function arrivalBlock() {
  return `<div class="likes-banner is-on" role="status"><div class="likes-haze is-strong" aria-hidden="true"></div><div class="likes-shine is-on" aria-hidden="true"></div><div class="likes-copy is-on"><p class="likes-headline"><span class="likes-rich">${esc(proof('You are right at the start of the story.'))}</span></p><p class="likes-subtitle">${esc(proof('keep walking inside the circle'))}</p></div><button type="button" class="btn primary start-adventure is-pulse" data-act="beginAdventure">Start Adventure</button></div><div class="arrive-ring is-start" aria-hidden="true"></div><p class="arrive-walk">${esc(proof('keep walking inside the circle'))}</p>`;
}
function outsideStart() {
  const map = startMap();
  if (F.navPhase === 'arrived') return `<div class="page headout-page">${map}${arrivalBlock()}</div>`;
  if (F.navPhase === 'away') {
    return `<div class="page headout-page">${map}<div class="headout-card"><div class="headout-head"><img class="headout-elf" src="assets/headout/elf.png" alt=""><b>Before you head out</b></div><img class="headout-art" src="assets/headout/before_you_head_out.png" alt=""><p><b>Step 1.</b> Grab some headphones and stay hydrated!</p><img class="headout-art" src="assets/headout/navigation_app.png" alt=""><p><b>Step 2.</b> Once you reach your starting location <b>come back</b> to <b>Story City App!</b></p></div><button type="button" class="btn primary" data-act="atStart">I'm at the start location</button></div>`;
  }
  const maps = `<div class="headout-apps"><button type="button" data-act="mapsGo"><img src="assets/headout/apple_maps.png" alt=""><span>Apple Maps</span></button><button type="button" data-act="mapsGo"><img src="assets/headout/google_maps.png" alt=""><span>Google Maps</span></button></div>`;
  return `<div class="page headout-page">${map}<div class="headout-card"><div class="headout-head"><img class="headout-elf" src="assets/headout/elf.png" alt=""><b>Before you head out</b><button type="button" class="headout-close" data-act="headClose" aria-label="Close">×</button></div><img class="headout-art" src="assets/headout/before_you_head_out.png" alt=""><p><b>Step 1.</b> Grab some headphones and stay hydrated!</p><img class="headout-art" src="assets/headout/navigation_app.png" alt=""><p><b>Step 2.</b> Once you reach your starting location <b>come back</b> to <b>Story City App!</b></p></div><div class="headout-nav"><b>Choose your Navigation App</b><p>We recommend <b>Google Maps</b> for Accuracy!</p>${maps}</div></div>`;
}
function startNavPage() {
  const going = F.navPhase === 'going';
  const route = F.routeName ? `<p class="start-route">${esc(F.routeName)}</p>` : '';
  if (F.navPhase === 'arrived') return `<div class="page start-nav-page">${startMap()}${arrivalBlock()}</div>`;
  return `<div class="page start-nav-page">${startMap()}${route}<svg class="start-guide" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M28 72 L62 38" fill="none"></path></svg><span class="you-dot is-on" aria-hidden="true"></span><button type="button" class="start-pin" data-act="navArrive" aria-label="Start"><svg viewBox="0 0 21 22" aria-hidden="true"><path d="M8.91362 5.57345C8.91362 6.13345 8.77788 6.64678 8.55163 7.20678C8.09914 8.32678 7.42041 9.35345 6.74168 10.3334C6.19869 11.0801 5.61046 11.8268 5.02222 12.5734C4.75073 12.9468 4.29824 12.9468 4.02675 12.5734C2.89553 11.2201 1.8548 9.86678 0.995073 8.28011C0.678331 7.67345 0.361589 7.06678 0.225843 6.41345C-0.000401609 5.48012 0.135345 4.59345 0.497336 3.70678C1.13082 2.30678 2.17154 1.42012 3.61951 1.09345C5.06747 0.766782 6.42494 1.14012 7.51091 2.16678C8.41589 3.10012 8.86838 4.22012 8.91362 5.57345ZM6.33444 5.62011C6.33444 4.59345 5.61046 3.66012 4.47924 3.61345C3.48376 3.61345 2.57878 4.40678 2.53353 5.57345C2.48829 6.60011 3.34801 7.53345 4.43399 7.53345C5.42946 7.58011 6.28919 6.78678 6.33444 5.62011Z" fill="#CCD2E3"/></svg></button><button type="button" class="nav-btn start-nav-go${going ? ' is-cancel' : ''}" data-act="${going ? 'navStop' : 'navStart'}">${going ? 'Cancel' : 'Navigate'}</button></div>`;
}
function mapPage() {
  if (F.navPhase) return startNavPage();
  const asRoute = isVicky() && (F.routePicked || F.way === 'route' || F.way === 'there');
  return `<div class="page shot"><div class="shot-scroll"><div class="shot-frame"><img class="shot-img" src="${mapShot()}" alt="Unified map">${asRoute ? '<span class="mode-as-route">Route</span>' : ''}<button type="button" class="shot-hit" data-act="chapterMapBack" aria-label="${esc(W.page.back)}" style="left:3%;top:4%;width:12%;height:7%"></button></div></div></div>`;
}
function vickyHeadOut(s) {
  if (!F.routePicked) {
    return `<div class="grab"></div><div class="vicky-top"><h3 class="ask">${esc(proof('Choose a route first'))}</h3></div><div class="vicky-body"></div><button class="btn primary" id="go" data-act="needRoute">${esc(W.goRoute)}</button><p class="lockline">${esc(proof(W.lock))}</p>`;
  }
  const maps = `<div class="headout-apps"><button type="button" data-act="headGo"><img src="assets/headout/apple_maps.png" alt=""><span>Apple Maps</span></button><button type="button" data-act="headGo"><img src="assets/headout/google_maps.png" alt=""><span>Google Maps</span></button></div>`;
  if (S.startLook === 'b') {
    return `<div class="grab"></div><div class="vicky-top"><h3 class="ask">Navigate to Adventure</h3></div><div class="vicky-body">${startRouteLine()}<div class="headout-nav"><b>Choose your Navigation App</b><p>We recommend <b>Google Maps</b> for Accuracy!</p>${maps}</div></div><button class="btn primary" id="go" data-act="headGo">${esc(proof('Continue'))}</button><p class="lockline">${esc(proof(W.lock))}</p>`;
  }
  if (S.startLook === 'c') {
    return `<div class="grab"></div><div class="vicky-top"><h3 class="ask">Select Navigation App</h3></div><div class="vicky-body">${startRouteLine()}<p class="headout-note">We recommend Google Maps, as Apple Maps tends to move location pins to the nearest road which causes walking directions to be inaccurate.</p><button class="btn primary" id="go" data-act="headGo">Google Maps (Recommended)</button><button class="btn ghost headout-alt" data-act="headGo">Apple Maps</button><button class="btn ghost headout-alt" data-act="needRoute">Cancel</button></div><p class="lockline">${esc(proof(W.lock))}</p>`;
  }
  if (S.startLook === 'd') {
    return `<div class="grab"></div><div class="vicky-top"><h3 class="ask">Navigate to Adventure</h3></div><div class="vicky-body">${startRouteLine()}<p class="headout-note">You're about to step into your first adventure, buckle up!</p></div><button class="btn primary" id="go" data-act="headGo">I'm at the start location</button><p class="lockline">${esc(proof(W.lock))}</p>`;
  }
  if (S.startNav === 'in') {
    return `<div class="grab"></div><div class="vicky-top"><h3 class="ask">Navigate to Adventure</h3></div><div class="vicky-body">${startRouteLine()}<img class="vicky-start-map" src="${mapShot()}" alt="Unified map"></div><button class="btn primary" id="go" data-act="headGo">I'm at the start location</button><p class="lockline">${esc(proof(W.lock))}</p>`;
  }
  return `<div class="grab"></div><div class="vicky-body"><div class="headout-card"><div class="headout-head"><img class="headout-elf" src="assets/headout/elf.png" alt=""><b>Before you head out</b></div>${startRouteLine()}<img class="headout-art" src="assets/headout/before_you_head_out.png" alt=""><p><b>Step 1.</b> Grab some headphones and stay hydrated!</p><img class="headout-art" src="assets/headout/navigation_app.png" alt=""><p><b>Step 2.</b> Once you reach your starting location <b>come back</b> to <b>Story City App!</b></p></div><div class="headout-nav"><b>Choose your Navigation App</b><p>We recommend <b>Google Maps</b> for Accuracy!</p>${maps}</div></div><button class="btn primary" id="go" data-act="headGo">${esc(proof('Continue'))}</button><p class="lockline">${esc(proof(W.lock))}</p>`;
}
function vickySquare(s, w, label, nameOf) {
  const id = w.to || w.id;
  const m = nameOf(w.on ? id : w.id);
  // V13: no info button on the Title and Flip faces. The description shows on the card when you tap it.
  const info = S.face === 'c' || (M13() && S.face !== 'a') ? '' : `<button type="button" class="info" data-act="wayinfo" data-v="${w.on ? id : w.id}" aria-label="${esc(m.name)}">${INFO_ICON}</button>`;
  const rec = w.on && (!s.sit || id === 'find') && onWays(s).length > 1 && bestWay(s) === id;
  // Art debug: mono picture, icons only, or both (mono + left mode icon).
  const wantMono = isVicky() && (S.cardArt === 'mono' || S.cardArt === 'both') && !!MONO_ART[id];
  const showIcon = S.cardArt === 'icons' || S.cardArt === 'both' || !wantMono;
  const mono = wantMono;
  const monoImg = mono ? `<img class="vicky-mono-img" src="${cardMono(id)}" alt="" decoding="async">` : '';
  const iconMark = showIcon ? `<span class="vicky-art">${ic(!w.on && S.off !== 'tap' ? 'lock' : id)}</span>` : '';
  const recTag = rec ? `<span class="vicky-rec-tag">${ic(V16() ? 'badge' : 'check')}<span class="vicky-rec-shine">${esc(W.recTag15 || 'Recommended')}</span></span>` : '';
  const bothCls = S.cardArt === 'both' && mono ? ' is-both' : '';
  if (!w.on && V15() && M13()) {
    const told = F.told === w.id;
    const turning = F.turning === w.id;
    const back = W.off15[w.why](s, label(w.id));
    const lock = `<span class="v15-lock" aria-hidden="true">${ic('lock')}</span>`;
    return `<div class="vicky-sq off is-mono m13 is-flip-${S.flip} v15-off${told ? ' is-told' : ''}${turning && told ? ' is-telling is-shake' : ''}${(turning && !told) || F.untold === w.id ? ' is-untold' : ''}" style="--cat-fill:${cardFill(id)}"><button type="button" class="vicky-pick m13-pick" aria-disabled="true" data-act="told" data-v="${w.id}" aria-label="${esc(label(w.id))}. ${esc(back)}"><span class="m13-turn"><span class="m13-face m13-front">${monoImg}<span class="vicky-mono-scrim" aria-hidden="true"></span>${lock}<b>${esc(label(w.id))}</b></span><span class="m13-face m13-back">${lock}<b>${esc(label(w.id))}</b><small>${esc(proof(back))}</small></span></span></button></div>`;
  }
  if (!w.on) {
    const why = proof(S.off === 'tap' ? m.line : W.off[w.why].line(s));
    const body = mono
      ? `<button type="button" class="vicky-pick" aria-disabled="true" data-act="tip" data-v="${w.id}"><span class="vicky-mono-scrim" aria-hidden="true"></span>${S.cardArt === 'both' ? iconMark : ''}<span class="vicky-copy"><b>${esc(label(w.id))}</b><small>${esc(why)}</small></span></button>`
      : `<button type="button" class="vicky-pick" aria-disabled="true" data-act="tip" data-v="${w.id}">${iconMark}<span class="vicky-copy"><b>${esc(label(w.id))}</b><small>${esc(why)}</small></span></button>`;
    return `<div class="vicky-sq off${mono ? ' is-mono' : ''}${bothCls}" style="--cat-fill:${cardFill(id)}">${monoImg}${body}${info}</div>`;
  }
  const on = F.picked && F.way === id;
  const rowLayout = vickyLayout() === 'left';
  // Rows always show the explanation. Title face shows it when selected. Flip keeps it on the back.
  const line = mono
    ? (rowLayout || (S.face === 'b' && on) ? `<small>${esc(proof(m.line))}</small>` : '')
    : (rowLayout || S.face === 'a' || (S.face === 'b' && on) ? `<small>${esc(proof(m.line))}</small>` : '');
  const titleBit = S.cardArt === 'both' && mono
    ? `${iconMark}<span class="vicky-copy"><b>${esc(label(w.id))}</b>${line}</span>`
    : `<span class="vicky-copy"><b>${esc(label(w.id))}</b>${line}</span>`;
  if (M13() && mono && S.face === 'c' && !rowLayout) {
    // V13: the whole card turns over. Front is the picture and the name; back is the name and its description.
    const turn = F.flipIn === id ? ' is-turning-in' : F.flipOut === id ? ' is-turning-out' : '';
    const flipInfo = on && S.infoBtn !== 'off' ? `<button type="button" class="info" data-act="wayinfo" data-v="${id}" aria-label="${esc(m.name)}">${INFO_ICON}</button>` : '';
    const lineHtml = m.line ? `<small>${esc(proof(m.line))}</small>` : '';
    // Recommended looks D and E: the picture and words sit in a second outline inside the card's own, with the word above it (D) or inside it too (E).
    const ringed = rec && V16() && ['ring', 'inset'].includes(S.recLook);
    const face = (html) => (!ringed ? recTag + html : S.recLook === 'ring' ? `${recTag}<span class="rec-in">${html}</span>` : `<span class="rec-in">${recTag}${html}</span>`);
    return `<div class="vicky-sq is-mono m13 is-flip-${S.flip}${on ? ' is-on' : ''}${on && F.turnedBack === id ? ' is-back' : ''}${rec ? ' is-best' : ''}${turn}" style="--cat-fill:${cardFill(id)}"><button type="button" class="vicky-pick m13-pick" role="radio" aria-checked="${on}" data-act="way" data-v="${id}"><span class="m13-turn"><span class="m13-face m13-front">${face(`${monoImg}<span class="vicky-mono-scrim" aria-hidden="true"></span><b>${esc(label(w.id))}</b>`)}</span><span class="m13-face m13-back">${face(`${S.flip === 'b' ? monoImg : ''}<b>${esc(label(w.id))}</b>${lineHtml}`)}</span></span></button>${flipInfo}</div>`;
  }
  let face;
  if (mono && S.face === 'c' && !rowLayout) {
    const flipInfo = on && S.infoBtn !== 'off' ? `<button type="button" class="info" data-act="wayinfo" data-v="${id}" aria-label="${esc(m.name)}">${INFO_ICON}</button>` : '';
    face = `<button type="button" class="vicky-pick" role="radio" aria-checked="${on}" data-act="way" data-v="${id}"><span class="vicky-mono-scrim" aria-hidden="true"></span><span class="vicky-flip${on ? ' is-flipped' : ''}"><span class="vicky-front">${S.cardArt === 'both' ? iconMark : ''}<span class="vicky-copy"><b>${esc(label(w.id))}</b></span></span><span class="vicky-back"><small>${esc(proof(m.line))}</small></span></span></button>${flipInfo}`;
  } else if (mono) {
    face = `<button type="button" class="vicky-pick" role="radio" aria-checked="${on}" data-act="way" data-v="${id}"><span class="vicky-mono-scrim" aria-hidden="true"></span>${titleBit}</button>`;
  } else if (S.face === 'c' && !rowLayout) {
    const flipInfo = on && S.infoBtn !== 'off' ? `<button type="button" class="info" data-act="wayinfo" data-v="${id}" aria-label="${esc(m.name)}">${INFO_ICON}</button>` : '';
    face = `<button type="button" class="vicky-pick" role="radio" aria-checked="${on}" data-act="way" data-v="${id}"><span class="vicky-flip${on ? ' is-flipped' : ''}"><span class="vicky-front"><span class="vicky-art">${ic(id)}</span><b>${esc(label(w.id))}</b></span><span class="vicky-back"><small>${esc(proof(m.line))}</small></span></span></button>${flipInfo}`;
  } else {
    face = `<button type="button" class="vicky-pick" role="radio" aria-checked="${on}" data-act="way" data-v="${id}"><span class="vicky-art">${ic(id)}</span><span class="vicky-copy"><b>${esc(label(w.id))}</b>${line}</span></button>`;
  }
  return `<div class="vicky-sq ${on ? 'is-on' : ''}${rec ? ' is-best' : ''}${mono ? ' is-mono' : ''}${bothCls} is-face-${S.face}" style="--cat-fill:${cardFill(id)}">${monoImg}${recTag}${face}${info}</div>`;
}
function vickyModes(s) {
  const all = waysOf(s), find = (id) => all.find((w) => w.id === id);
  const inC = S.ways === 'c', door = find('door'), hunt = find('hunt');
  const tilesOf = (inC ? all.filter((w) => w.id !== 'hunt').map((w) => (w.id === 'door' && hunt?.on && !door.on ? { ...w, on: true, to: 'hunt' } : w)) : all).filter((w) => w.on || S.off !== 'hidden');
  if (V15()) tilesOf.sort((a, b) => rankTile(s, a) - rankTile(s, b));
  const pt = s.city ? W.mix.placeTiles[S.orig] : {};
  const label = (id) => wayLabel(s, id, pt);
  const nameOf = (id) => mixWay(s, id);
  const squares = tilesOf.map((w) => vickySquare(s, w, label, nameOf)).join('');
  const off = tilesOf.filter((w) => !w.on);
  const folded = S.off === 'folded' && off.length ? `<button class="fold" data-act="foldOff" aria-expanded="${!!F.foldOff}">${ic('chev')}${esc(W.folded(off.length))}</button>` : '';
  const shown = S.off === 'folded' && !F.foldOff ? tilesOf.filter((w) => w.on).map((w) => vickySquare(s, w, label, nameOf)).join('') : squares;
  const sw = inC && hunt && F.picked && (F.way === 'door' || F.way === 'hunt') ? `<div class="unlock" role="group" aria-label="${esc(W.mix.unlock)}">${[door, hunt].map((w) => (w.on ? `<button style="--wc:${COL[w.id]}" data-act="way" data-v="${w.id}" aria-pressed="${F.way === w.id}">${ic(w.id)}${esc(W.mix.unlockNames[w.id])}</button>` : `<button class="off" aria-disabled="true" data-act="tip" data-v="${w.id}">${ic('lock')}${esc(W.mix.unlockNames[w.id])}</button>`)).join('')}</div>` : '';
    const chosen = F.picked && F.way ? mixWay(s, F.way) : null;
  const extra = chosen ? mixSub(s, F.way, lenOf(s, F.way)) : '';
  const detail = S.explain === 'on' && chosen ? `<div class="detail mix" style="--wc:${COL[F.way]}"><b>${esc(chosen.name)}</b><small>${esc(proof(chosen.line))}</small>${extra ? `<small>${esc(proof(extra))}</small>` : ''}</div>` : '';
  const ready = F.picked && F.way;
  const nextLen = ready && S.lengthStep === 'on' && lensFor(s, F.way).length;
  const startCta = ready && !nextLen && F.way && F.way !== 'route' && F.way !== 'find' && !setupDue(s) && !huntStartOn(s);
  const wideSit = s.sit && S.sitLook === 'wide';
  const confirmLabel = wideSit ? 'Start Adventure' : nextLen || (V15() && !ready) || (V16() && ready && F.way === 'route') || (ready && (setupDue(s) || huntStartOn(s))) ? 'Next' : ready && F.way === 'route' ? W.goRoute : ready && F.way === 'find' ? W.sit.findGo15(placeOf(s)) : startCta ? 'Start Adventure' : W.go(s);
  const confirm = `<button class="btn primary${startCta ? ' start-adventure is-pulse' : ''}" id="go" data-act="confirm" ${ready ? '' : 'disabled'}>${esc(proof(confirmLabel))}</button>`;
  const gridCls = [
    `is-${vickyLayout()}`,
    `is-size-${S.size}`,
    `is-shape-${S.shape}`,
    `is-gap-${S.gap}`,
    `is-face-${S.face}`,
    V15() && S.pickLook === 'strong' ? 'is-pick-strong' : '',
    V16() ? recCls() : '',
    (S.cardArt === 'mono' || S.cardArt === 'both') ? 'is-mono' : '',
    S.cardArt === 'both' ? 'is-both' : '',
    (S.cardArt === 'mono' || S.cardArt === 'both') ? `is-mono-${S.monoFit}` : '',
    (S.cardArt === 'mono' || S.cardArt === 'both') ? `is-focus-${S.monoFocus}` : '',
    (S.cardArt === 'mono' || S.cardArt === 'both') ? `is-wash-${S.monoWash}` : '',
    `is-onlook-${S.cardOn}`,
    s.sit && onWays(s).length === 1 ? 'is-sit' : '',
    s.sit && onWays(s).length === 2 ? 'is-sit-two' : '',
  ].filter(Boolean).join(' ');
  const rowN = (S.off === 'folded' && !F.foldOff ? tilesOf.filter((w) => w.on) : tilesOf).length || 4;
  const gridStyle = vickyLayout() === 'left' ? ` style="--rows:${rowN}"` : '';
  const under = M13() && S.pips === 'c' ? m13Pips(s) : '';
  return `${vickyHead(s)}<div class="vicky-body"><div class="vicky-grid ${gridCls}"${gridStyle} role="radiogroup" aria-label="${esc(W.kicker)}">${shown}</div>${sw}${folded}${!F.way && !s.sit ? nothing(s) : ''}</div>${under}<div class="vicky-explain">${detail}</div>${confirm}${isVicky() ? `<p class="lockline">${esc(proof(lockWords()))}</p>` : lockline()}`;
}
function syncSetupGo(s) {
  const go = $('#go');
  if (go) { const ready = setupReady(s); go.disabled = !ready; go.classList.toggle('start-adventure', ready); go.classList.toggle('is-pulse', ready); }
}
// The swipe gallery picks in place: a full render would restart its scroll and its smooth centring.
// Picking B (tap to pick): swiping only brings a pet to the middle; it is picked only when tapped.
const swipePicks = () => !(V16() && S.petPick === 'tap');
function galPick(gal, el, centre, pick = true) {
  if (pick) {
    const [qi, oi] = el.dataset.gal.split(':').map(Number);
    F.setupAns = { ...F.setupAns, [qi]: oi };
    gal.querySelectorAll('.m16-pet').forEach((c) => { const on = c.dataset.gal === el.dataset.gal; c.classList.toggle('is-on', on); c.setAttribute('aria-checked', String(on)); });
  }
  const left = galCentre(gal, el);
  if (centre && Math.abs(left - gal.scrollLeft) > 1) {
    galTapped = true;
    if (gal.classList.contains('is-held')) galGlide(gal, left);
    else gal.scrollTo({ left, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  syncSetupGo(story());
}
const NAME_PH = { nameit: 'Name them', theirs: 'What’s their name?' };
// A · in a box: the box hugs the name, widening as you type, never narrower than NAME_BOX.min or wider than the sheet.
const NAME_BOX = { side: 24, min: 120 };
function nameFit(i) {
  if (!i?.classList.contains('is-name-box')) return;
  const cs = getComputedStyle(i), cx = document.createElement('canvas').getContext('2d');
  cx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const text = cx.measureText(i.value || i.placeholder).width;
  i.style.width = `${Math.max(NAME_BOX.min, Math.ceil(text) + 2 * (NAME_BOX.side + parseFloat(cs.borderLeftWidth)))}px`;
}
let galTimer = 0, galTapped = false;
// Drum motion: how the row moves to the picked pet once you let go. Glide, Heavy and Spin ease out in one movement (Spin carries a flick a long way, like a prize wheel); One at a time moves one pet per swipe.
const DRUM_MOVE = { glide: { ms: 360, ease: (p) => 1 - (1 - p) ** 3 }, one: { ms: 300, ease: (p) => 1 - (1 - p) ** 2 }, heavy: { ms: 620, ease: (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2) }, spin: { ms: 1600, ease: (p) => 1 - (1 - p) ** 4 } };
const DRUM_FLICK = { px: 24, speed: 0.35, carry: 220, spinCarry: 900 };
let galAnim = 0;
function galGlide(gal, left) {
  const m = DRUM_MOVE[S.drumMove] || DRUM_MOVE.glide, from = gal.scrollLeft, t0 = performance.now();
  cancelAnimationFrame(galAnim);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { gal.scrollLeft = left; return; }
  gal.dataset.gliding = '1';
  const step = (now) => {
    const p = Math.min(1, (now - t0) / m.ms);
    gal.scrollLeft = from + (left - from) * m.ease(p);
    if (p < 1) galAnim = requestAnimationFrame(step);
    else { delete gal.dataset.gliding; galWrap(gal); galDrum(gal); }
  };
  galAnim = requestAnimationFrame(step);
}
const galNearest = (gal, x) => [...gal.children].reduce((a, c) => (Math.abs(c.offsetLeft + c.offsetWidth / 2 - x) < Math.abs(a.offsetLeft + a.offsetWidth / 2 - x) ? c : a));
const GAL_DRAG_PX = 4;
const galCentre = (gal, el) => el.offsetLeft - (gal.clientWidth - el.offsetWidth) / 2;
// After a swipe settles in the first or last copy, the same pet in the middle copy takes its place, so either way keeps going.
function galWrap(gal) {
  const n = Number(gal.dataset.n), cards = gal.children;
  if (!n || cards.length < n * 3) return;
  const span = cards[n].offsetLeft - cards[0].offsetLeft;
  const mid = gal.scrollLeft + gal.clientWidth / 2;
  if (mid < cards[n].offsetLeft) gal.scrollLeft += span;
  else if (mid > cards[n * 2].offsetLeft) gal.scrollLeft -= span;
}
const DRUM = { grow: 1.08, shrink: 0.08, farShrink: 0.24, turn: 45, steepTurn: 66, steepShrink: 0.02, steepDepth: 320, fade: 0.5, gap: 12, depth: 600 };
// The pets either side of the middle stay nearly full size; the ones beyond them shrink faster, so the row curves away.
const drumScale = (a, steep) => (a <= 1 ? DRUM.grow - a * DRUM.shrink : DRUM.grow - DRUM.shrink - (Math.min(a, 1.5) - 1) * (steep ? DRUM.steepShrink : DRUM.farShrink));
// B3 (steep) turns the pets beyond the neighbours further round, seen closer up, for a stronger drum.
const drumTurn = (d, steep) => { const a = Math.abs(d); return Math.sign(d) * (a <= 1 ? a * DRUM.turn : DRUM.turn + (a - 1) * (steep ? DRUM.steepTurn : DRUM.turn)); };
// Turned and shrunk cards look narrower than their slot, so each is moved until the gap you see to its neighbour is exactly DRUM.gap.
// The two cards either side of the middle are spread by how far the swipe is between them, so the row moves smoothly.
function drumLayout(gal) {
  const cards = [...gal.children], mid = gal.scrollLeft + gal.clientWidth / 2, steep = gal.classList.contains('is-steep');
  const box = cards.map((c) => {
    const w = c.offsetWidth, at = c.offsetLeft + w / 2;
    const d = Math.max(-1.5, Math.min(1.5, (at - mid) / w)), s = drumScale(Math.abs(d), steep), h = (w * s) / 2, deg = drumTurn(d, steep);
    const P = steep && Math.abs(d) > 1 ? DRUM.depth - (Math.abs(d) - 1) * 2 * (DRUM.depth - DRUM.steepDepth) : DRUM.depth;
    const r = (deg * Math.PI) / 180, flat = h * Math.cos(r), lean = h * Math.sin(r);
    const radius = w / 2 / Math.tan((DRUM.turn * Math.PI) / 360), z = -radius * (1 - Math.cos(r));
    return { c, d, s, deg, at, z, P, right: (flat * P) / (P - z + lean), left: (flat * P) / (P - z - lean) };
  });
  let i = box.findLastIndex((b) => b.at <= mid);
  if (i < 0) i = 0;
  if (i >= box.length - 1) i = box.length - 2;
  const a = box[i], b = box[i + 1];
  const pair = a.right + DRUM.gap + b.left, f = Math.max(0, Math.min(1, (mid - a.at) / (b.at - a.at)));
  a.x = mid - f * pair; b.x = a.x + pair;
  for (let j = i + 2; j < box.length; j++) box[j].x = box[j - 1].x + box[j - 1].right + DRUM.gap + box[j].left;
  for (let j = i - 1; j >= 0; j--) box[j].x = box[j + 1].x - box[j + 1].left - DRUM.gap - box[j].right;
  return box;
}
// The drum: each pet grows and turns to face you as it nears the middle.
// Side pets barely shrink: they sit round a cylinder, pushed back as they turn, so their near edge is about the middle pet's height and the far edge shorter.
function galDrum(gal) {
  if (!gal.classList.contains('is-drum')) return;
  gal.style.setProperty('--drum-p', `${DRUM.depth}px`);
  for (const { c, d, s, deg, at, x, z, P } of drumLayout(gal)) {
    const a = Math.abs(d);
    c.style.setProperty('--drum-s', s.toFixed(3));
    c.style.setProperty('--drum-r', `${deg.toFixed(2)}deg`);
    c.style.setProperty('--drum-o', (1 - Math.min(a, 1) * DRUM.fade).toFixed(3));
    c.style.setProperty('--drum-x', `${(x - at).toFixed(2)}px`);
    c.style.setProperty('--drum-z', `${z.toFixed(2)}px`);
    c.style.setProperty('--drum-p', `${P.toFixed(0)}px`);
    c.style.zIndex = String(Math.round(10 - a * 4));
  }
}
function setupReady(s) {
  return (s.setup || []).every((q, i) => (q.type === 'text' ? String(F.setupAns?.[i] ?? '').trim() !== '' : Number.isInteger(F.setupAns?.[i])));
}
// A2 is band with capitals and no tick, so it takes the band's rules plus its own.
const recCls = () => (S.recLook === 'caps' ? 'is-rec-band is-rec-caps' : S.recLook === 'inset' ? 'is-rec-ring is-rec-inset' : `is-rec-${S.recLook}`);
// A setup that is one two-way choice is laid out like the experiment's other two-card pages (Start Here, the Photo Hunt start).
function m16SetupCards(s) {
  const q = s.setup[0];
  const ids = q.options.map((o) => `su-${o.art}`);
  const fill = COL[F.way] || COL.door;
  ids.forEach((id, i) => { MONO_ART[id] = setupArt(q.options[i].art, fill); });
  const byId = Object.fromEntries(ids.map((id, i) => [id, q.options[i]]));
  const label = (id) => proof(byId[id].name);
  const nameOf = (id) => ({ name: byId[id].name, line: byId[id].line || '', short: byId[id].name, meta: '' });
  const picked = F.setupAns?.[0];
  const keep = { way: F.way, picked: F.picked };
  F.way = picked != null ? ids[picked] : null; F.picked = picked != null;
  const cards = ids.map((id, i) => vickySquare({ ...s, sit: true }, { id, on: true }, label, nameOf).replace(/style="--cat-fill:[^"]*"/, `style="--cat-fill:${fill}"`).replaceAll(`data-act="way" data-v="${id}"`, `data-act="setpick" data-v="0:${i}"`)).join('');
  F.way = keep.way; F.picked = keep.picked;
  const mono = S.cardArt === 'mono' || S.cardArt === 'both';
  const gridCls = ['is-squares', `is-size-${S.size}`, `is-shape-${S.shape}`, `is-gap-${S.gap}`, `is-face-${S.face}`, recCls(), mono ? `is-mono is-mono-${S.monoFit} is-focus-${S.monoFocus} is-wash-${S.monoWash}` : '', `is-onlook-${S.cardOn}`, 'is-sit-two'].filter(Boolean).join(' ');
  const go = F.way === 'tread' ? W.tread.go16 : 'Start Adventure';
  const under = S.pips === 'c' ? m13Pips(s) : '';
  const ready = setupReady(s);
  const grid = `<div class="vicky-grid ${gridCls}" role="radiogroup" ${S.setupLook === 'page' ? 'aria-labelledby="m16q0"' : `aria-label="${esc(proof(q.title || q.q))}"`}>${cards}</div>`;
  const body = S.setupLook === 'page' ? `<div class="vicky-body m16-setup is-two"><div class="m16-ask"><p class="m16-q" id="m16q0">${esc(proof(q.q))}</p>${q.note ? `<p class="m16-qnote">${esc(proof(q.note))}</p>` : ''}</div>${grid}</div>` : `<div class="vicky-body">${grid}</div>`;
  return `${vickyHead(s)}${body}${under}<button class="btn primary${ready ? ' start-adventure is-pulse' : ''}" id="go" data-act="setupGo" ${ready ? '' : 'disabled'}>${esc(proof(go))}</button>`;
}
const setupPage = () => S.setupLook === 'page' || S.setupLook === 'pagetext';
const setupTitled = (s) => !setupPage() && !!s.setup?.length;
const setupShort = (s) => (setupTitled(s) || S.setupLook === 'page') && !!s.setup?.length && s.setup.every((q) => q.type === 'cards');
const setupAsCards = (s) => (S.setupLook === 'cards' || S.setupLook === 'page') && s.setup?.length === 1 && s.setup[0].type === 'cards' && s.setup[0].options.length === 2;
function m16Setup(s) {
  if (setupAsCards(s)) return m16SetupCards(s);
  const ans = F.setupAns || {};
  const qs = s.setup.map((q, qi) => {
    const label = setupTitled(s) && qi === 0 ? '' : `<p class="m16-q" id="m16q${qi}">${esc(proof(q.q))}</p>${q.note ? `<p class="m16-qnote">${esc(proof(q.note))}</p>` : ''}`;
    const named = label ? `aria-labelledby="m16q${qi}"` : `aria-label="${esc(proof(q.title || q.q))}"`;
    if (q.type === 'cards' && S.setupLook === 'rows') {
      const fill = COL[F.way] || COL.door;
      return `<div class="m16-set">${label}<div class="m13-times m16-rows" role="radiogroup" ${named} style="--cat-fill:${fill}">${q.options.map((o, oi) => `<button type="button" class="m13-time${ans[qi] === oi ? ' is-on' : ''}" role="radio" aria-checked="${ans[qi] === oi}" data-act="setpick" data-v="${qi}:${oi}"><span class="m13-time-art" aria-hidden="true"><img src="${setupArt(o.art, fill)}" alt=""></span><span class="m13-time-copy"><b>${esc(proof(o.name))}</b>${o.line ? `<span>${esc(proof(o.line))}</span>` : ''}</span><i class="m13-time-mark" aria-hidden="true"></i></button>`).join('')}</div></div>`;
    }
    // The placeholder already asks the question, so a typed answer has no line above it.
    if (q.type === 'text') return `<div class="m16-set">${q.note ? `<p class="m16-qnote">${esc(proof(q.note))}</p>` : ''}<input class="m16-text is-name-${V16() ? S.nameLook : 'box'}" type="text" data-setup="${qi}" aria-label="${esc(proof(q.q))}" placeholder="${esc((V16() && NAME_PH[S.namePh]) || q.placeholder || '')}" value="${esc(ans[qi] ?? '')}" maxlength="24"></div>`;
    if (q.type === 'chips' && q.pics && S.petLook !== 'names') {
      const pet = (o, oi) => `<button type="button" class="m16-pet${ans[qi] === oi ? ' is-on' : ''}" role="radio" aria-checked="${ans[qi] === oi}" data-act="setpick" data-v="${qi}:${oi}" data-gal="${qi}:${oi}"><img src="assets/pets/${q.pics[oi]}.png" alt="" decoding="async"><span>${esc(o)}</span></button>`;
      // Three copies of the pets let the gallery loop: it settles back into the middle copy after each swipe.
      const copy = (n) => q.options.map(pet).join('').replaceAll('<button type="button" class="m16-pet', n === 1 ? '<button type="button" class="m16-pet' : '<button type="button" tabindex="-1" aria-hidden="true" class="m16-pet');
      if (['gallery', 'drum', 'steep'].includes(S.petLook)) return `<div class="m16-set">${label}<div class="m16-gal${S.petLook === 'gallery' ? '' : ' is-drum'}${S.petLook === 'steep' ? ' is-steep' : ''}${S.petLook !== 'gallery' && S.drumMove !== 'free' ? ' is-held' : ''}" role="radiogroup" ${named} data-n="${q.options.length}">${copy(0)}${copy(1)}${copy(2)}</div><p class="m16-galhint">${esc(proof(W.setup16[swipePicks() ? 'swipe' : 'swipeTap'](q.options.length)))}</p></div>`;
      return `<div class="m16-set">${label}<div class="m16-pets" role="radiogroup" ${named}>${q.options.map(pet).join('')}</div></div>`;
    }
    if (q.type === 'chips') return `<div class="m16-set">${label}<div class="m16-chips" role="radiogroup" ${named}>${q.options.map((o, oi) => `<button type="button" class="m16-chip${ans[qi] === oi ? ' is-on' : ''}" role="radio" aria-checked="${ans[qi] === oi}" data-act="setpick" data-v="${qi}:${oi}">${esc(o)}</button>`).join('')}</div></div>`;
    const textOnly = S.setupLook === 'textside' || S.setupLook === 'textrows';
    // A note under the question already says what the choice changes, so text-only cards show just their names there.
    // The word joiner keeps a hyphenated word like check-ins on one line.
    const lineOf = (o) => (!textOnly ? o.line : q.note ? '' : o.line?.replace(/(\w)-(\w)/g, '$1-\u2060$2'));
    return `<div class="m16-set">${label}<div class="m16-cards${textOnly ? ` is-text is-${S.setupLook}` : ''}" role="radiogroup" ${named}>${q.options.map((o, oi) => `<button type="button" class="m16-card${ans[qi] === oi ? ' is-on' : ''}" role="radio" aria-checked="${ans[qi] === oi}" data-act="setpick" data-v="${qi}:${oi}"><b>${esc(proof(o.name))}</b>${lineOf(o) ? `<small>${esc(proof(lineOf(o)))}</small>` : ''}</button>`).join('')}</div></div>`;
  }).join('');
  const go = F.way === 'tread' ? W.tread.go16 : 'Start Adventure';
  const under = S.pips === 'c' ? m13Pips(s) : '';
  return `${vickyHead(s)}<div class="vicky-body m16-setup" style="--cat-fill:${COL[F.way] || COL.door}">${qs}</div>${under}<button class="btn primary${setupReady(s) ? ' start-adventure is-pulse' : ''}" id="go" data-act="setupGo" ${setupReady(s) ? '' : 'disabled'}>${esc(proof(go))}</button>`;
}
function m16HuntStart(s) {
  const place = s.huntStart;
  const names = { find: { name: W.hunt16.find(place), line: W.hunt16.findLine(place) }, sit: { name: W.hunt16.here, line: W.hunt16.hereLine } };
  const asPlace = { ...s, sit: true, place };
  const label = (id) => proof(names[id].name);
  const nameOf = (id) => ({ ...names[id], short: names[id].name, meta: '' });
  // The cards reuse the way-card renderer, which reads the picked way from F, so the hunt-start pick stands in for it while they draw.
  const keep = { way: F.way, picked: F.picked };
  F.way = F.hstart || null; F.picked = !!F.hstart;
  const cards = ['find', 'sit'].map((id) => vickySquare(asPlace, { id, on: true }, label, nameOf)).join('').replaceAll('data-act="way"', 'data-act="hstart"');
  F.way = keep.way; F.picked = keep.picked;
  const mono = S.cardArt === 'mono' || S.cardArt === 'both';
  const gridCls = ['is-squares', `is-size-${S.size}`, `is-shape-${S.shape}`, `is-gap-${S.gap}`, `is-face-${S.face}`, recCls(), mono ? `is-mono is-mono-${S.monoFit} is-focus-${S.monoFocus} is-wash-${S.monoWash}` : '', `is-onlook-${S.cardOn}`, 'is-sit-two'].filter(Boolean).join(' ');
  const go = F.hstart === 'find' ? W.hunt16.find(place) : 'Start Adventure';
  const under = S.pips === 'c' ? m13Pips(s) : '';
  return `${vickyHead(s)}<div class="vicky-body"><div class="vicky-grid ${gridCls}" role="radiogroup" aria-label="${esc(W.hunt16.ask)}">${cards}</div></div>${under}<button class="btn primary${F.hstart === 'sit' ? ' start-adventure is-pulse' : ''}" id="go" data-act="hgo" ${F.hstart ? '' : 'disabled'}>${esc(proof(go))}</button>`;
}
function vickyLength(s) {
  const way = F.way;
  const Ls = LENS.map((k) => lenOf(s, way, k));
  const live = Ls.filter((L) => !L.missing);
  const same = new Set(live.map(rangeOf)).size < live.length && live.every((L) => L.exact);
  const labelOf = (i) => {
    const L = Ls[i];
    return L.missing ? W.packMissing : same ? W.mix.stepsShort(n0(L.steps[0])) : rangeOf(L);
  };
  const timeFill = COL[way];
  const rows13 = `<div class="m13-times" role="radiogroup" aria-label="${esc(W.length)}" style="--cat-fill:${timeFill}">${LENS.map((k, i) => `<button type="button" class="m13-time${F.len === k ? ' is-on' : ''}" role="radio" aria-checked="${F.len === k}" data-act="len" data-v="${k}" ${Ls[i].missing ? 'disabled' : ''}><span class="m13-time-art" aria-hidden="true">${TRAIL_ART[k]}</span><span class="m13-time-copy"><b>${esc(proof(labelOf(i)))}</b><span>${esc(proof(W.lengths[k].name))}</span></span><i class="m13-time-mark" aria-hidden="true"></i></button>`).join('')}</div>`;
  const cards13 = `<div class="m13-tcards" role="radiogroup" aria-label="${esc(W.length)}" style="--cat-fill:${timeFill}">${LENS.map((k, i) => `<button type="button" class="m13-tcard${F.len === k ? ' is-on' : ''}" role="radio" aria-checked="${F.len === k}" data-act="len" data-v="${k}" ${Ls[i].missing ? 'disabled' : ''}><span class="m13-time-art" aria-hidden="true">${TRAIL_ART[k]}</span><b>${esc(proof(labelOf(i)))}</b><span>${esc(proof(W.lengths[k].name))}</span></button>`).join('')}</div>`;
  const v13Times = M13() && (S.timeLook === 'd' ? rows13 : S.timeLook === 'e' ? cards13 : '');
  const times = v13Times || (S.timeLook === 'b' || S.timeLook === 'd' || S.timeLook === 'e'
    ? `<div class="vicky-bubbles is-size-${S.size}" role="group" aria-label="${esc(W.length)}">${LENS.map((k, i) => `<button type="button" class="vicky-bubble ${F.len === k ? 'is-on' : ''}" data-act="len" data-v="${k}" aria-pressed="${F.len === k}" ${Ls[i].missing ? 'disabled' : ''} style="--cat-fill:${COL[way]}"><b>${esc(proof(labelOf(i)))}</b><span>${esc(proof(W.lengths[k].name))}</span></button>`).join('')}</div>`
    : `<div class="mixlen vicky-times is-jam is-size-${S.size}${S.timeLook === 'c' ? ' is-time' : ''}" role="group" aria-label="${esc(W.length)}" style="--cat-fill:${COL[way]}">${LENS.map((k, i) => `<button class="choice" data-act="len" data-v="${k}" aria-pressed="${F.len === k}" ${Ls[i].missing ? 'disabled' : ''}>${S.timeLook === 'c' ? `<b>${esc(proof(labelOf(i)))}</b><span>${esc(proof(W.lengths[k].name))}</span>` : `<b>${esc(proof(W.lengths[k].name))}</b><span>${esc(proof(labelOf(i)))}</span>`}</button>`).join('')}</div>`);
  const startCta = F.way && F.way !== 'route' && !treadSpeedLast() && !setupDue(s);
  const goAct = treadSpeedLast() ? 'data-act="vstep" data-v="t"' : 'data-act="go"';
  return `${vickyHead(s)}<div class="vicky-body">${times}</div>${M13() && S.pips === 'c' ? m13Pips(s) : ''}<button class="btn primary${startCta ? ' start-adventure is-pulse' : ''}" id="go" ${goAct}>${esc(proof(startCta ? 'Start Adventure' : 'Next'))}</button><p class="lockline">${esc(proof(W.lock))}</p>`;
}
// V13 placeholders for the three lengths: a trail that gets longer. Drawn here as icons until Victoria makes the real pictures.
// The flag from Find a Route's finish pin, so the time pictures end where a route ends.
const FINISH_FLAG = 'M4 4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528z';
const trailArt = (d, fx, fy) => `<svg viewBox="0 0 64 64"><path class="trail" d="${d}"/><circle class="from" cx="${d.match(/M(\d+) (\d+)/)[1]}" cy="${d.match(/M(\d+) (\d+)/)[2]}" r="3.2"/><g transform="translate(${fx - 2.8} ${fy - 15.4}) scale(.7)"><path class="flag" d="${FINISH_FLAG}"/><path class="pole" vector-effect="non-scaling-stroke" d="M4 22V4"/></g></svg>`;
const TRAIL_ART = {
  short: trailArt('M16 48 Q32 48 40 36', 40, 36),
  written: trailArt('M12 50 Q30 54 30 40 T46 30', 46, 30),
  long: trailArt('M10 52 C28 58 34 46 24 40 S26 26 40 30 S50 24 52 22', 52, 22),
};
// Minus and plus, Melissa's pick (Dec 15); the app's own stepper uses triangles.
const STEP_ICON = (up) => `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${up ? 'M6 16h20M16 6v20' : 'M6 16h20'}"/></svg>`;
// V13: the treadmill page. Its one option is the app's: belt speed, with the time it gives.
function m13Tread(s) {
  const L = lenOf(s, 'tread');
  const [num, unit] = treadSpeedTxt().split(' ');
  const mins = Math.max(1, Math.round(L.walkMin / Math.max(1, s.legs || 1)));
  const under = V15() && S.treadEst === 'under';
  const speedOut = under
    ? `<output aria-live="polite"><div class="m13-speed-val"><b>${esc(num)}</b><span>${esc(unit)}</span></div><small class="m13-speed-est">${esc(proof(W.tread.estimateUnder15(mins)))}</small></output>`
    : `<output aria-live="polite"><b>${esc(num)}</b><span>${esc(unit)}</span></output>`;
  const estLine = under ? '' : `<p class="m13-estimate">${esc(proof((V15() ? W.tread.estimate15 : W.tread.estimate)(mins, treadSpeedTxt())))}</p>`;
  return `${vickyHead(s)}<div class="vicky-body m13-tread" style="--cat-fill:${COL.tread}"><div class="m13-speed${under ? ' is-est-under' : ''}" role="group" aria-label="${esc(W.tread.iconLabel)}"><img class="m13-speed-art" src="${MONO_ART.tread}" alt="" decoding="async"><button type="button" data-act="mph" data-v="down" aria-label="${esc(W.tread.down)}" ${treadAt().now <= treadAt().min ? 'disabled' : ''}>${STEP_ICON(false)}</button>${speedOut}<button type="button" data-act="mph" data-v="up" aria-label="${esc(W.tread.up)}" ${treadAt().now >= treadAt().max ? 'disabled' : ''}>${STEP_ICON(true)}</button></div>${estLine}</div>${S.pips === 'c' ? m13Pips(s) : ''}${treadSpeedLast() ? (setupDue(s) ? `<button class="btn primary" id="go" data-act="go">${esc(proof('Next'))}</button>` : `<button class="btn primary start-adventure is-pulse" id="go" data-act="go">${esc(proof(V16() ? W.tread.go16 : 'Start Adventure'))}</button>`) : `<button class="btn primary" id="go" data-act="treadNext">${esc(proof(S.lengthStep === 'on' ? 'Next' : 'Start Adventure'))}</button>`}<p class="lockline m13-later">${esc(proof(W.tread.later))}</p>`;
}
function vickyAfterMode(s, chosen, again) {
  if (F.way === 'find') { vickyRoute(s); return; }
  if (huntStartOn(s) && F.step === 1) { F.step = 'h'; return; }
  if (V16() && s.passport && F.way === 'route') { vickyRoute(s, S.near === 'far' ? {} : { original: s.city }); return; }
  if (M13() && F.way === 'tread' && F.step === 1 && !(V15() && S.lengthStep === 'on' && lensFor(s, 'tread').length)) { F.step = 't'; return; }
  const hunt = waysOf(s).find((w) => w.id === 'hunt');
  if (S.ways === 'c' && chosen === 'door' && hunt?.on && !again) { F.step = 1; return; }
  const lens = lensFor(s, F.way);
  if (S.lengthStep === 'on' && lens.length) { F.step = 2; return; }
  if (F.way === 'sit') {
    // Start Here (Melissa, Dec 17): no walking, so straight through the portal into the story. Option B's wide card still heads out first.
    const wide = S.sitLook === 'wide';
    F.routePicked = wide; F.forceStart = wide;
    vickyStarted(s);
    return;
  }
  acts.go();
}
function vickyRoute(s, extra) {
  const q = new URLSearchParams({ story: s.id, len: F.len || 'written', from: 'walking-today', v: String(S.v), startNav: S.startNav, navBanner: S.navBanner, into: S.into, ...(M13() ? { goStart: S.goStart } : {}), ...(extra || {}) });
  if (s.linked || Q.get('linked')) q.set('linked', s.linked || Q.get('linked'));
  if (Q.get('v2f')) q.set('v2f', Q.get('v2f'));
  if ($('#accentColor')?.value && $('#accentColor').value.toLowerCase() !== '#00c2ff') q.set('ac', $('#accentColor').value);
  if ($('#accentAlpha')?.value && $('#accentAlpha').value !== '100') q.set('aa', $('#accentAlpha').value);
  if ($('#radialColor')?.value && $('#radialColor').value.toLowerCase() !== '#b36bff') q.set('rc', $('#radialColor').value);
  if ($('#radialAmount')?.value && $('#radialAmount').value !== '55') q.set('ra', $('#radialAmount').value);
  if ($('#radialImpact')?.value && $('#radialImpact').value !== '60') q.set('ri', $('#radialImpact').value);
  sessionStorage.setItem('wt-into', S.into);
  if (V16()) sessionStorage.setItem('wt-setup', JSON.stringify({ story: s.id, ans: F.setupAns || {} }));
  location.href = `../find-route/?${q}`;
}
function rememberStart() {
  sessionStorage.setItem('wt-startNav', S.startNav);
  sessionStorage.setItem('wt-startLook', S.startLook);
}
function restoreStart() {
  const nav = sessionStorage.getItem('wt-startNav');
  const look = sessionStorage.getItem('wt-startLook');
  if ((nav === 'in' || nav === 'out') && !(sameMapNav() && !Q.has('startNav'))) S.startNav = nav;
  if (look === 'a' || look === 'b' || look === 'c' || look === 'd') S.startLook = look;
}
function openStartPoint() {
  rememberStart();
  F.headOutDone = false;
  F.startPoint = true;
  F.loading = false;
  F.storyNext = '';
  F.navPhase = 'guide';
  if (!F.routePicked) {
    F.way = 'route';
    F.picked = true;
    vickyRoute(story(), { start: '1' });
    return;
  }
  // Victoria same-map: both In the app and Out of the app stay on Find a Route.
  if (sameMapNav()) {
    vickyRoute(story(), { start: '1', nav: '1', route: F.routeName || '', away: F.routeAway || '', rtime: F.routeTime || '' });
    return;
  }
  F.routeNote = true;
  F.sheet = false;
  if (S.startNav === 'in') {
    F.headOut = false;
    F.chapter = true;
    F.chapterMap = true;
    F.navPhase = 'guide';
    return;
  }
  F.headOut = true;
  F.chapter = false;
  F.chapterMap = false;
  F.navPhase = '';
}
let loadTimer = 0;
let snackTimer = 0;
let portalRevealTimer = 0;
let portalPeekTimer = 0;
let portalAnim = null;
// App UnlockModeWelcome timings (WelcomeHookLoadingLottie + ENTRY_DISSOLVE_MS).
const PORTAL_HOLD_MS = 3400;
const LOAD_HOLD_MS = 3500;
const PORTAL_LOADING_LOTTIE = '../approved-ui/ports/portal/welcome_hook_loading.json';
/** Debug dissolve variants — Soft ≈ app; Long / Early are softer experiments. */
const PORTAL_FX = {
  soft: { veil: 0.4, dissolveMs: 2000, fadeStartMs: 1560, fadeOutMs: 520, peekMs: 0, speed: 0.62 },
  long: { veil: 0.28, dissolveMs: 2600, fadeStartMs: 1800, fadeOutMs: 720, peekMs: 0, speed: 0.55 },
  early: { veil: 0.52, dissolveMs: 1800, fadeStartMs: 1400, fadeOutMs: 560, peekMs: 240, speed: 0.62 },
  // Melissa, Dec 14: none of the story shows until the portal has cleared. The old screen goes dark under the portal first.
  after: { veil: 1, dissolveMs: 700, fadeStartMs: 1560, fadeOutMs: 520, peekMs: 0, speed: 0.62, after: true },
};
function portalFx() {
  return PORTAL_FX[S.portalFx] || PORTAL_FX.soft;
}
function intoLoading() {
  return S.into === 'check' || S.into === 'load' || S.into === 'portal';
}
function writeInto(kind) {
  S.into = kind;
  const u = new URL(location.href);
  u.searchParams.set('into', kind);
  history.replaceState(null, '', u.href);
}
function pinIntoPreview(kind) {
  writeInto(kind);
  F.done = false;
  F.storyNext = '';
  F.info = null;
  F.headOut = false;
  // Keep the sheet / page under the wipe — do not close the slider on Portal preview.
  F.intoHold = true;
  F.portalPending = true;
  if (!F.way) F.way = 'door';
  clearTimeout(loadTimer);
  loadTimer = 0;
  F.loading = true;
  destroyPortal();
  render();
}
function chapterShotBody(s) {
  return `<div class="shot-scroll"><div class="shot-frame"><img class="shot-img" src="now/2.jpg" alt="${esc(s.title)}"><button type="button" class="shot-hit" data-act="chapterBack" aria-label="${esc(W.page.back)}" style="left:3%;top:4%;width:12%;height:7%"></button><button type="button" class="shot-hit" data-act="chapterNext" aria-label="Continue the story" style="left:0;top:12%;width:100%;height:76%"></button><button type="button" class="chapter-map" data-act="openChapterMap" aria-label="Open Map"><svg viewBox="0 0 21 22" aria-hidden="true"><path d="M8.91362 5.57345C8.91362 6.13345 8.77788 6.64678 8.55163 7.20678C8.09914 8.32678 7.42041 9.35345 6.74168 10.3334C6.19869 11.0801 5.61046 11.8268 5.02222 12.5734C4.75073 12.9468 4.29824 12.9468 4.02675 12.5734C2.89553 11.2201 1.8548 9.86678 0.995073 8.28011C0.678331 7.67345 0.361589 7.06678 0.225843 6.41345C-0.000401609 5.48012 0.135345 4.59345 0.497336 3.70678C1.13082 2.30678 2.17154 1.42012 3.61951 1.09345C5.06747 0.766782 6.42494 1.14012 7.51091 2.16678C8.41589 3.10012 8.86838 4.22012 8.91362 5.57345ZM6.33444 5.62011C6.33444 4.59345 5.61046 3.66012 4.47924 3.61345C3.48376 3.61345 2.57878 4.40678 2.53353 5.57345C2.48829 6.60011 3.34801 7.53345 4.43399 7.53345C5.42946 7.58011 6.28919 6.78678 6.33444 5.62011Z" fill="#CCD2E3"/><path d="M1.94586 12.2003C2.30785 12.6203 2.62459 12.9936 2.94134 13.4136C3.75581 14.3936 5.11328 14.3936 5.92776 13.4136C6.87799 12.2936 7.78296 11.1269 8.55219 9.86693C8.73319 9.58693 8.86894 9.30693 9.00468 9.07359C9.04993 8.98026 9.14043 8.93359 9.23093 8.93359C11.0861 8.93359 12.9413 8.93359 14.7965 8.93359C15.1585 8.93359 15.3848 9.12026 15.4753 9.40026C15.5658 9.68026 15.43 9.96026 15.1585 10.1936C13.6201 11.3136 12.0816 12.3869 10.5431 13.5069C7.55672 15.6536 4.52505 17.8003 1.53862 19.9469C1.49337 19.9936 1.44812 20.0403 1.40287 20.0403C1.17663 20.1336 0.905136 20.1336 0.678892 19.9936C0.452648 19.8069 0.36215 19.5269 0.452648 19.2469C0.633643 18.2669 0.859888 17.3336 1.04088 16.3536C1.31238 15.0469 1.62912 13.6936 1.90061 12.3869C1.94586 12.3403 1.94586 12.2469 1.94586 12.2003Z" fill="#CCD2E3"/><path d="M9.90878 21.9999C7.60109 21.9999 5.24814 21.9999 2.94045 21.9999C2.53321 21.9999 2.26172 21.7199 2.26172 21.3465C2.26172 21.0665 2.39747 20.8799 2.57846 20.7399C3.84543 19.8532 5.06715 18.9665 6.33412 18.0332C7.0581 17.5198 7.78208 17.0065 8.46081 16.4932C8.77756 16.2598 9.0943 16.2132 9.45629 16.3998C12.0355 17.8465 14.6599 19.2465 17.2391 20.6465C17.5558 20.8332 17.6916 21.1132 17.6463 21.3932C17.5558 21.7199 17.3296 21.9065 16.9224 21.9065C14.5694 21.9999 12.2617 21.9999 9.90878 21.9999Z" fill="#CCD2E3"/><path d="M19.9989 19.6199C19.9989 20.0866 19.5464 20.4132 19.1844 20.2732C19.1392 20.2732 19.0487 20.2266 19.0034 20.1799C16.4695 18.7799 13.8903 17.3799 11.3563 15.9799C11.2659 15.9332 11.1754 15.8866 11.0849 15.8399C10.6776 15.5599 10.6324 15.0466 11.0396 14.7666C11.2658 14.5799 11.5373 14.3932 11.7636 14.2532C13.5283 12.9932 15.293 11.7332 17.103 10.4732C17.6007 10.1466 18.0532 10.3332 18.1889 10.8932C18.8224 13.7399 19.4106 16.5866 20.0441 19.4332C19.9536 19.5266 19.9536 19.5732 19.9989 19.6199Z" fill="#CCD2E3"/></svg></button></div></div>`;
}
/** Overlay on top of the real previous page (sheet / arrive / cover) — app UnlockModeWelcome pattern. */
function portalOverlayHtml(s) {
  if (!(F.loading && S.into === 'portal')) return '';
  const fx = portalFx();
  return `<div class="portal-stack is-${S.portalFx || 'soft'}" id="portalStack" style="--portal-veil:${fx.veil};--portal-dissolve-ms:${fx.dissolveMs}ms;--portal-fade-ms:${fx.fadeOutMs}ms" aria-hidden="true">
    <div class="portal-veil"></div>
    <div class="page shot portal-chapter" id="portalChapter">${chapterShotBody(s)}</div>
    <div class="portal-loading" id="adventurePortal"><div class="portal-loading-lottie"></div></div>
  </div>`;
}
function finishPortalToChapter() {
  F.loading = false;
  F.portalPending = false;
  F.portalFrom = '';
  F.intoHold = false;
  F.sheet = false;
  F.headOut = false;
  F.navPhase = '';
  F.chapterMap = false;
  F.chapter = true;
  F.routeNote = false;
  destroyPortal();
  render();
}
function startIntoLoading() {
  F.intoHold = false;
  clearTimeout(loadTimer);
  clearTimeout(portalRevealTimer);
  clearTimeout(portalPeekTimer);
  destroyPortal();
  if (!intoLoading()) {
    F.loading = false;
    F.portalPending = false;
    F.portalFrom = '';
    return;
  }
  F.portalPending = true;
  F.loading = true;
  const fx = portalFx();
  const hold = S.into === 'portal' ? Math.max(PORTAL_HOLD_MS, fx.fadeStartMs + fx.fadeOutMs + (fx.after && !V15() ? fx.dissolveMs : 0) + 400) : LOAD_HOLD_MS;
  loadTimer = setTimeout(() => {
    if (F.intoHold) return;
    if (S.into === 'portal') finishPortalToChapter();
    else {
      F.loading = false;
      F.portalPending = false;
      destroyPortal();
      render();
    }
  }, hold);
}
function destroyPortal() {
  clearTimeout(portalRevealTimer);
  clearTimeout(portalPeekTimer);
  portalRevealTimer = 0;
  portalPeekTimer = 0;
  if (portalAnim) {
    portalAnim.destroy();
    portalAnim = null;
  }
}
function mountAdventurePortal() {
  const host = $('#adventurePortal');
  if (!host || !window.lottie) return;
  destroyPortal();
  const lottieHost = host.querySelector('.portal-loading-lottie');
  if (!lottieHost) return;
  const chapter = $('#portalChapter');
  const fx = portalFx();
  if (chapter) {
    chapter.classList.remove('is-in');
    chapter.style.setProperty('--portal-dissolve-ms', `${fx.dissolveMs}ms`);
  }
  // App: destination soft-dissolves in behind the wipe for ~2s from the start.
  if (!fx.after) portalPeekTimer = window.setTimeout(() => chapter?.classList.add('is-in'), fx.peekMs);
  portalAnim = window.lottie.loadAnimation({
    container: lottieHost,
    renderer: 'svg',
    loop: false,
    autoplay: true,
    path: PORTAL_LOADING_LOTTIE,
  });
  portalAnim.setSpeed(fx.speed);
  portalAnim.addEventListener('DOMLoaded', () => {
    const svg = lottieHost.querySelector('svg');
    if (svg) {
      svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      svg.style.overflow = 'visible';
    }
  });
  let wiped = false;
  const fadeWipe = () => {
    if (fx.after && V15()) {
      if (wiped) return;
      wiped = true;
      // The first page is already in place under the portal, so it is there the moment the portal clears.
      if (chapter) { chapter.style.transition = 'none'; chapter.classList.add('is-in'); }
      host.classList.add('is-fading');
      if (F.intoHold) return;
      portalRevealTimer = window.setTimeout(() => { if (!F.intoHold) finishPortalToChapter(); }, fx.fadeOutMs);
      return;
    }
    if (fx.after) {
      if (wiped) return;
      wiped = true;
      host.classList.add('is-fading');
      portalPeekTimer = window.setTimeout(() => {
        chapter?.classList.add('is-in');
        if (F.intoHold) return;
        portalRevealTimer = window.setTimeout(() => { if (!F.intoHold) finishPortalToChapter(); }, fx.dissolveMs);
      }, fx.fadeOutMs);
      return;
    }
    host.classList.add('is-fading');
    $('portalStack')?.classList.add('is-clearing');
    if (F.intoHold) return;
    window.setTimeout(() => {
      if (F.intoHold) return;
      finishPortalToChapter();
    }, fx.fadeOutMs);
  };
  portalAnim.addEventListener('complete', fadeWipe);
  portalRevealTimer = setTimeout(fadeWipe, fx.fadeStartMs);
}
function vickyStarted() {
  F.done = false;
  F.routeNote = S.into === 'snack' && (F.way === 'route' || F.routePicked);
  clearTimeout(loadTimer);
  clearTimeout(snackTimer);
  if (F.routePicked && !F.headOutDone && (S.headOut === 'on' || F.forceStart)) {
    F.routeNote = true;
    F.loading = false;
    F.storyNext = '';
    F.sheet = false;
    if (sameMapNav()) {
      vickyRoute(story(), { start: '1', nav: '1', route: F.routeName || '', away: F.routeAway || '', rtime: F.routeTime || '' });
      return;
    }
    if (S.startNav === 'in') {
      F.headOut = false; F.chapter = true; F.chapterMap = true; F.navPhase = 'guide';
      return;
    }
    F.headOut = true; F.startPoint = true; F.chapter = false; F.chapterMap = false; F.navPhase = '';
    return;
  }
  F.sheet = false; F.headOut = false; F.chapter = false; F.portalPending = true; F.portalFrom = 'cover';
  startIntoLoading();
}
function loadUnits(s) {
  const L = lenOf(s, F.way, F.len);
  const bits = [rangeOf(L), mixSub(s, F.way, L)].filter(Boolean);
  if (F.routeAway) bits.push(`${F.routeAway} to start`);
  if (F.routeTime) bits.push(F.routeTime);
  return bits.join(' · ');
}
// V4: how much of the story fits the time, with the walk as written
function fits(s, way) {
  const L = lenOf(s, way, lensFor(s, way).includes('written') || way === 'there' ? 'written' : lensFor(s, way)[0]);
  const total = (L.total[0] + L.total[1]) / 2;
  if (!F.time || F.time >= total) return { all: true, n: s.chapters, txt: W.fitsAll(s.unit, F.time ? Math.round(F.time - total) : 0) };
  const n = Math.floor(F.time / (total / s.chapters));
  return n < 1 ? { n: 1, txt: W.fitsNone } : { n, txt: n === 1 ? W.fitsOne(s.chapters) : W.fitsSome(n, s.chapters) };
}

// ------------------------------------------------------------------ the phone
// V13, On open › B: the sheet opens with the recommended way already turned over and chosen.
function m13Open() {
  F.told = null; F.untold = null;
  // V15 (Melissa, Dec 17): nothing is picked when the sheet opens; the Recommended tag suggests, a tap chooses.
  if (V15()) return;
  const best = M13() && S.flipOpen === 'b' && S.face === 'c' ? bestWay(story()) : null;
  if (best) { F.way = best; F.picked = true; }
}
function reset(keepSheet) {
  const s = story();
  const way = defaultWay(s);
  const lens = lensFor(s, way);
  const len = usualFits(s) && lens.includes(usual().len) ? usual().len : lens.includes('written') || !lens.length ? 'written' : lens[0];
  Object.assign(F, { way, len, k: 1, time: 40, hstart: null, setupAns: {}, turnedBack: null, remember: false, open: false, foldOff: false, tip: null, info: null, done: false, chapter: false, chapterMap: false, storyNext: '', sheet: keepSheet ?? (S.v !== 8 && !isVicky()), taps: S.v === 8 || isVicky() ? 0 : 1, step: 1, picked: false, portalFrom: '' });
}
// A link can also open on a way, a length or an open sheet (&way= &len= &time= &open=1), for sharing one exact view.
function fromLink() {
  const s = story();
  if (onWays(s).includes(Q.get('way'))) acts.way(Q.get('way'));
  if (lensFor(s, F.way).includes(Q.get('len'))) F.len = Q.get('len');
  if (Q.has('time')) F.time = Number(Q.get('time')) || 0;
  // V16: Back from Find a Route keeps the setup answers (the pet and its name) given before going there.
  if (V16() && Q.has('sheet')) {
    const kept = JSON.parse(sessionStorage.getItem('wt-setup') || 'null');
    if (kept?.story === s.id) F.setupAns = kept.ans;
  }
  if (Q.get('open') === '1') { F.open = true; F.foldOff = true; if (S.v === 8) F.sheet = true; }
  // V15: Back from the map on a one-place story reopens the sheet with Find still picked.
  if (V15() && s.sit && Q.get('sheet') === 'time' && onWays(s).includes('find')) acts.way('find');
  // V16: Back from finding where a Photo Hunt starts reopens that step, with Find still picked.
  if (V16() && Q.get('sheet') === 'hunt' && F.way === 'hunt' && s.huntStart) { F.sheet = true; F.picked = true; F.step = 'h'; F.hstart = 'find'; return; }
  // The all-setups page opens each frame straight on Adventure Set Up.
  if (V16() && Q.get('sheet') === 'setup' && s.setup && F.way) { F.sheet = true; F.picked = true; F.step = 'a'; return; }
  // V15: Back from Find a Route reopens the sheet on the step before it, with Route still picked.
  if (V15() && Q.get('sheet') === 'time' && F.way) {
    F.sheet = true; F.picked = true;
    F.step = S.lengthStep === 'on' && lensFor(s, F.way).length ? 2 : 1;
  }
}
function page(s) {
  if (isVicky()) {
    const episode = !!s.episodes;
    const onMap = episode && F.heroMap;
    const src = onMap ? 'now/overview-map.png' : episode ? 'now/overview-episode.png' : 'now/1.jpg';
    const hit = onMap ? { l: 4.3, t: 68.1, w: 76.8, h: 6.4 } : episode ? { l: 8.3, t: 62.6, w: 76.9, h: 11.7 } : { l: 6.8, t: 59.4, w: 88.8, h: 14.4 };
    const label = episode ? 'Continue S1 E1' : 'Start Adventure';
    const tabs = onMap
      ? `<button type="button" class="shot-hit" data-act="shotTab" data-v="details" aria-label="Details" style="left:5%;top:81.4%;width:30%;height:6.2%"></button><button type="button" class="shot-hit" data-act="shotTab" data-v="episodes" aria-label="Episodes" style="left:35%;top:81.4%;width:30%;height:6.2%"></button><button type="button" class="shot-hit" data-act="shotTab" data-v="reviews" aria-label="Reviews" style="left:65%;top:81.4%;width:30%;height:6.2%"></button><button type="button" class="shot-hit" data-act="shotTab" data-v="season" aria-label="Season 1" style="left:4.3%;top:90.3%;width:21%;height:3.6%"></button>`
      : episode
      ? `<button type="button" class="shot-hit" data-act="shotTab" data-v="details" aria-label="Details" style="left:5%;top:81%;width:30%;height:6.8%"></button><button type="button" class="shot-hit" data-act="shotTab" data-v="episodes" aria-label="Episodes" style="left:35%;top:81%;width:30%;height:6.8%"></button><button type="button" class="shot-hit" data-act="shotTab" data-v="reviews" aria-label="Reviews" style="left:65%;top:81%;width:30%;height:6.8%"></button><button type="button" class="shot-hit" data-act="shotTab" data-v="season" aria-label="Season 1" style="left:4.3%;top:90.2%;width:21%;height:4%"></button>`
      : `<button type="button" class="shot-hit" data-act="shotTab" data-v="details" aria-label="Details" style="left:5%;top:82%;width:46%;height:6.5%"></button><button type="button" class="shot-hit" data-act="shotTab" data-v="reviews" aria-label="Reviews" style="left:51%;top:82%;width:44%;height:6.5%"></button>`;
    const hero = episode
      ? `<button type="button" class="shot-hit" data-act="heroMap" aria-label="Previous" style="left:4%;top:45.5%;width:14%;height:8%"></button><button type="button" class="shot-hit" data-act="heroMap" aria-label="Next" style="left:82%;top:45.5%;width:14%;height:8%"></button>`
      : '';
    const backHit = `<button type="button" class="shot-hit" data-act="storyBack" aria-label="${esc(W.page.back)}" style="left:3%;top:4%;width:12%;height:7%"></button>`;
    if (F.loading && S.into === 'check') return `<div class="page load-check"><div><div class="spinner"></div><p>${esc(F.way === 'route' ? 'Cooking up your route…' : F.way === 'hunt' ? 'Looking for something near you…' : 'Getting your story ready…')}</p></div></div>`;
    if (F.loading && S.into === 'load') {
      const way = F.way || 'door';
      const mode = mixWay(s, way);
      const routeLine = F.routeName || (way === 'route' || F.routePicked ? 'This route is selected' : '');
      return `<div class="page load-page"><img class="load-art" src="covers/${esc(s.cover || s.id)}.jpg" alt=""><div class="load-foot"><p class="load-mode" style="--cat-fill:${COL[way]}"><span class="load-mode-mark">${ic(way)}</span><b>${esc(mode.name)}</b></p>${routeLine ? `<p class="load-route">${esc(F.routeName ? routeLine : proof(routeLine))}</p>` : ''}<p class="load-units">${esc(proof(loadUnits(s)))}</p><p class="load-ready">${esc(proof('Getting your story ready…'))}</p><div class="load-bar" role="progressbar" aria-label="Loading"><i></i></div></div></div>`;
    }
    // Housekeeping only — second location navigation on the unified route map. Do not invent the map here.
    if (F.storyNext === 'routemap') {
      return `<div class="page route-map-stub"><div class="route-map-stub-card"><p class="route-map-stub-kicker">${esc(proof('Route map'))}</p><h2>${esc(proof('Second location navigation'))}</h2><p>${esc(proof('Unified map with the route instead of the pin. To be added later.'))}</p></div></div>`;
    }
    // Portal is an overlay only — chapter sits underneath and soft-reveals through the wipe.
    if (F.storyNext === 'path') return `<div class="page shot"><div class="shot-scroll"><div class="shot-frame"><img class="shot-img" src="now/chapter-path.jpg" alt="${esc(s.title)}">${backHit}<button type="button" class="shot-hit" data-act="pathPick" aria-label="Enter the Whispering Woods" style="left:9%;top:42.9%;width:82%;height:9%"></button><button type="button" class="shot-hit" data-act="pathPick" aria-label="Explore the Temple of Echoes" style="left:9%;top:56.6%;width:82%;height:9%"></button><button type="button" class="shot-hit" data-act="pathPick" aria-label="Visit the Merchant's Quarter" style="left:9%;top:70.4%;width:82%;height:9%"></button><button type="button" class="shot-hit" data-act="pathPick" aria-label="new chapter connection" style="left:9%;top:84.1%;width:82%;height:9%"></button></div></div></div>`;
    if (F.storyNext === 'adventure') return `<div class="page shot"><div class="shot-scroll"><div class="shot-frame"><img class="shot-img" src="now/chapter-adventure.jpg" alt="${esc(s.title)}">${backHit}<button type="button" class="shot-hit" data-act="stepCount" aria-label="Adventure via step count" style="left:8%;top:87.4%;width:40%;height:4.4%"></button><button type="button" class="shot-hit" data-act="cityRoute" aria-label="Adventure via city route" style="left:50%;top:87.4%;width:42%;height:4.4%"></button></div></div></div>`;
    if (F.storyNext === 'route') return `<div class="page shot"><div class="shot-scroll"><div class="shot-frame"><img class="shot-img" src="now/route-near.jpg" alt="${esc(s.title)}">${backHit}<button type="button" class="shot-hit" data-act="routeCard" aria-label="Route" style="left:4%;top:70%;width:92%;height:24%"></button></div></div></div>`;
    if (F.storyNext === 'place') return `<div class="page shot"><div class="shot-scroll"><div class="shot-frame"><img class="shot-img" src="now/route-place.jpg" alt="${esc(s.title)}">${backHit}<button type="button" class="shot-hit" data-act="placeRoute" aria-label="Place This Adventure in Your City!" style="left:8%;top:88.5%;width:84%;height:6%"></button></div></div></div>`;
    if (F.storyNext === 'pin') return `<div class="page shot"><div class="shot-scroll"><div class="shot-frame"><img class="shot-img" src="now/route-pin.jpg" alt="${esc(s.title)}">${backHit}</div></div></div>`;
    if (F.storyNext) return mapPage();
    if (F.headOut) return outsideStart();
    if (F.chapterMap) {
      return mapPage();
    }
    if (F.chapter) {
      return `<div class="page shot">${chapterShotBody(s)}</div>`;
    }
    return `<div class="page shot"><div class="shot-scroll"><div class="shot-frame"><img class="shot-img" src="${src}" alt="${esc(s.title)}">${hero}<button type="button" class="shot-hit" data-act="sheet" aria-label="${esc(label)}" style="left:${hit.l}%;top:${hit.t}%;width:${hit.w}%;height:${hit.h}%"></button>${tabs}</div></div></div>`;
  }
  const L = lenOf(s, F.way);
  const none = S.v === 8 && !F.way && !s.sit;
  if (none) return `<div class="page"><button class="back" aria-label="${esc(W.page.back)}" tabindex="-1">${ic('back')}</button><img class="cover" src="covers/${s.cover || s.id}.jpg" alt=""><h1>${esc(s.title)}</h1><p class="by">${esc(W.page.by(s))}</p><div class="grow"></div><button class="pick none" id="pick" data-act="sheet">${ic('lock')}<span><b>${esc(W.nothing.title)}</b><small>${esc(W.nothing.line(s))}</small></span><u>${esc(W.nothing.why)}</u></button><button class="btn ghost" id="pageGo" data-act="again">${esc(W.nothing.go)}</button></div>`;
  const pick = S.v === 8 && F.way ? `<button class="pick" id="pick" data-act="change">${ic(F.way)}<span><b>${esc(W.ways[F.way].name)}</b><small>${esc(`${totalTxt(L)}${F.way === 'there' ? '' : ` · ${W.lengths[F.len].name}`}`)}</small></span><u>${esc(W.change)}</u></button>` : '';
  return `<div class="page"><button class="back" aria-label="${esc(W.page.back)}" tabindex="-1">${ic('back')}</button><img class="cover" src="covers/${s.cover || s.id}.jpg" alt=""><h1>${esc(s.title)}</h1><p class="by">${esc(W.page.by(s))}</p><div class="grow"></div>${pick}<button class="btn primary" id="pageGo" data-act="${S.v === 8 && (F.way || s.sit) ? 'go' : 'sheet'}">${esc(F.way === 'route' && S.v === 8 ? W.goRoute : W.go(s))}</button>${S.v === 8 && F.way ? lockline() : ''}</div>`;
}
function sheet(s) {
  const body = s.sit && !V15() ? `${head(s, false)}${sitBody(s)}` : !F.way && !(s.sit && V15()) ? `${head(s, false)}${nothing(s)}` : bodies[S.v](s);
  return `<button class="scrim" data-act="close" aria-label="Close"></button><section class="sheet${isVicky() ? ' vicky' : ''}${isVicky() && S.sheetLook === 'hub' ? ' is-hub' : ''}${isVicky() && S.titleAlign !== 'current' ? ` is-title-${S.titleAlign}` : ''}${(M13() && (F.step === 2 || F.step === 't' || F.step === 'h' || (F.step === 'a' && setupShort(s)))) || (V15() && s.sit) ? ' is-m13-short' : ''}" id="sheet" role="dialog" aria-modal="true" aria-label="${esc(W.kicker)}">${body}</section>`;
}
function done(s) {
  const L = S.v === 1 && (F.way === 'door' || F.way === 'tread') ? lenOf(s, F.way, null, F.k) : lenOf(s, F.way);
  const D = W.done;
  const fit = S.v === 4 && F.way ? fits(s, F.way) : null;
  const rows = [
    F.way ? `<li><b>${esc(D.how)}</b> · ${esc((S.v === 9 || isVicky() ? mixWay(s, F.way) : W.ways[F.way]).name)}</li>` : `<li><b>${esc(D.how)}</b> · ${esc(W.sit.title)}</li>`,
    (S.v === 9 || isVicky()) && F.way ? `<li><b>${esc(D.length)}</b> · ${esc([rangeOf(L), mixSub(s, F.way, L)].filter(Boolean).join(', '))}</li>` : `<li><b>${esc(D.length)}</b> · ${esc(totalTxt(L))}${L.km[1] ? `, ${esc(subTxt(s, L))}` : ''}</li>`,
    L.legM ? `<li><b>${esc(D.walks)}</b> · ${s.legs} walks of about ${L.legM} m</li>` : '',
    fit && !fit.all ? `<li><b>${esc(D.next)}</b> · ${esc(fit.txt)}</li>` : '',
    F.way === 'route' && !F.routePicked ? `<li><b>${esc(D.next)}</b> · ${esc(D.nextRoute)}</li>` : '',
  ].join('');
  return `<div class="done" id="done"><span class="tick">${ic('check')}</span><h2>${esc(D.title(s))}</h2><ul>${rows}</ul><div class="grow"></div><p class="lockline" id="tapsLine">${esc(D.taps(F.taps))}</p>${F.way === 'route' && !F.routePicked ? `<a class="btn ghost" href="../find-route/" target="_top">${esc(D.openRoute)}</a>` : ''}<button class="btn primary" data-act="again">${esc(D.again)}</button></div>`;
}
function render() {
  // V16 settled these (Dec 21): Portal with After portal, and 41:53 way cards with normal gaps.
  // They're hidden in V16's panel, so a saved session or star mustn't switch them back on unseen.
  if (V16()) Object.assign(S, { into: 'portal', portalFx: 'after', shape: 'rect', gap: 'norm' });
  if (isVicky() && S.startNav === 'in' && F.routePicked && F.sheet && F.step === 3) {
    F.sheet = false; F.headOut = false; F.chapter = true; F.chapterMap = true; F.storyNext = '';
    if (!F.navPhase) F.navPhase = 'guide';
  }
  const s = story();
  const keep = $('#sheet')?.scrollTop || 0;
  const hadDeck = !!$('.deck'), deck = $('.deck')?.scrollLeft || 0;
  const gal = $('.m16-gal')?.scrollLeft;
  $('#phone').classList.toggle('look-app', appLook());
  $('#phone').classList.toggle('v13', M13());
  $('#phone').classList.toggle('v15', V15());
  $('#phone').classList.toggle('v16', V16());
  ['green', 'blue', 'purple'].forEach((c) => $('#phone').classList.toggle(`pick-${c}`, V16() && S.pickColor === c));
  $('#phone').classList.toggle('pick-ring', V16() && ['ring', 'spot'].includes(S.pickLook));
  $('#phone').classList.toggle('pick-spot', V16() && S.pickLook === 'spot');
  $('#phone').classList.toggle('name-pick', S.nameColor === 'pick');
  $('#phone').classList.toggle('name-26', V16() && S.nameSize === '26');
  $('#phone').dataset.gap = S.gap;
  const snackName = F.routeName || '';
  const snack = '';
    const infoTop = F.info?.img
    ? `<div class="vicky-info-top" aria-hidden="true"><img class="vicky-info-top-img" src="${F.info.img}" alt="" decoding="async"></div>`
    : (F.info ? `<span class="vicky-info-art" style="color:${F.info.color}">${ic(F.info.art)}</span>` : '');
  $('#phone').innerHTML = `${page(s)}${F.sheet ? sheet(s) : ''}${snack}${F.done && (!isVicky() || S.summary === 'on') ? done(s) : ''}${F.tip ? `<div class="tip" id="tip" role="status"><b>${esc(F.tip.title)}</b>${esc(F.tip.text)}</div>` : ''}${F.info ? `<div class="vicky-info" id="vickyInfo"><button type="button" class="vicky-info-back" data-act="closeinfo" aria-label="Close"></button><div class="vicky-info-card${F.info.img ? ' has-art' : ''}" role="dialog" aria-modal="true" aria-labelledby="vickyInfoTitle">${infoTop}<div class="vicky-info-body"><h2 id="vickyInfoTitle">${esc(F.info.title)}</h2>${F.info.approved ? `<p class="vicky-info-approved">${esc(F.info.approved)}</p>` : ''}<p>${esc(F.info.text)}</p><button type="button" class="btn primary" data-act="closeinfo">Got It</button></div></div></div>` : ''}${portalOverlayHtml(s)}`;
  if (snack) clearTimeout(snackTimer);
  const sh = $('#sheet');
  if (sh) { sh.style.animation = F.animate ? '' : 'none'; sh.scrollTop = keep; }
  const dk = $('.deck'), on = dk?.querySelector('.card.on');
  // the cards open on the chosen way; after that the swipe position is the player's
  if (dk) dk.scrollLeft = hadDeck || !on ? deck : on.offsetLeft - dk.offsetLeft - (dk.clientWidth - on.offsetWidth) / 2;
  const galNow = $('.m16-gal');
  if (galNow) {
    if (gal != null) galNow.scrollLeft = gal;
    else { const n = Number(galNow.dataset.n), at = galNow.querySelector('.m16-pet.is-on:not([aria-hidden])') || galNow.children[n]; galTapped = true; galNow.scrollLeft = galCentre(galNow, at); }
    galDrum(galNow);
  }
  nameFit($('.m16-text'));
  fitShortPhone();
  F.animate = false;
  F.flipIn = null; F.flipOut = null;
  rail();
  publishLook();
  if (F.loading && S.into === 'portal') mountAdventurePortal();
  else destroyPortal();
}
// V16 on a short phone: the sheet grows first, then the cards shrink in their own shape, so every card shows whole.
function fitShortPhone() {
  const sh = $('.phone.v16 .sheet.vicky'), body = sh?.querySelector('.vicky-body'), grid = body?.querySelector('.vicky-grid.is-squares');
  if (!grid) return;
  sh.classList.remove('is-short-phone');
  grid.style.width = '';
  const last = grid.lastElementChild;
  // The glow's room runs under the button, so it doesn't count. Boxes are measured after the phone frame's scaling, padding before it.
  const room = (parseFloat(getComputedStyle(body).paddingBottom) || 0) * (body.getBoundingClientRect().height / body.offsetHeight);
  const over = () => last.getBoundingClientRect().bottom - (body.getBoundingClientRect().bottom - room);
  if (over() <= 1) return;
  sh.classList.add('is-short-phone');
  for (let pct = 98; over() > 1 && pct >= 60; pct -= 2) grid.style.width = `${pct}%`;
}
addEventListener('resize', fitShortPhone);
function step(dir) {
  const ok = lensFor(story(), F.way);
  const i = ok.indexOf(F.len) + dir;
  if (ok[i]) F.len = ok[i];
}
// The picked card showing its picture again. A card already turned back has nothing to turn out of when the pick moves.
function turnBack(id) {
  const back = F.turnedBack !== id;
  F.turnedBack = back ? id : null;
  if (back) F.flipOut = id; else F.flipIn = id;
}
function turnTo(id, was) {
  F.flipOut = was != null && F.turnedBack !== was ? was : null;
  if (was != null && F.turnedBack === was) F.turnedBack = null;
  F.flipIn = id;
}
const acts = {
  told(v) {
    if (F.told && F.told !== v) F.untold = F.told;
    F.told = F.told === v ? null : v;
    F.turning = v;
  },
  way(v) {
    const again = F.picked && F.way === v;
    if (M13() && S.face === 'c') {
      // V13 flip: the card you tap turns over and the one that was turned goes back.
      // V15 kept a turned card turned. V16 turns it back on a second tap and keeps the pick (Melissa and Victoria, Dec 21).
      if (again && S.flipBack === 'b' && V16()) { turnBack(v); return; }
      if (again && S.flipBack === 'b' && !V15()) { F.picked = false; F.flipOut = v; return; }
      if (!again) turnTo(v, F.picked ? F.way : null);
    }
    F.way = v; F.picked = true;
    const ok = lensFor(story(), v);
    if (ok.length && !ok.includes(F.len)) F.len = ok.includes('written') ? 'written' : ok[0];
  },
  confirm() { if (isVicky() && F.picked && F.way) { vickyAfterMode(story(), F.way, true); } },
  wayinfo(v) {
    const s = story();
    const m = mixWay(s, v);
    const w = waysOf(s).find((x) => x.id === v);
    const extra = w && !w.on ? W.off[w.why].more(s) : (W.ways[v] ? W.ways[v].meta : '');
    const approved = { door: 'Adventure via step count', route: 'Adventure via city route', hunt: 'Find a place that matches the story, & snap a photo.' }[v] || '';
    const img = (isVicky() && (S.cardArt === 'mono' || S.cardArt === 'both') && INFO_ART[v]) ? INFO_ART[v] : '';
    F.info = { title: m.name, art: v, color: COL[v], approved, text: proof([m.line, extra].filter(Boolean).join(' ')), img };
  },
  closeinfo() { F.info = null; },
  heroMap() { F.heroMap = !F.heroMap; },
  shotTab(v) {
    F.overviewTab = v;
    const sc = $('.shot-scroll');
    if (sc) sc.scrollTop = v === 'episodes' || v === 'season' ? sc.scrollHeight : 0;
  },
  chapterBack() { F.chapter = false; F.chapterMap = false; F.storyNext = ''; },
  openChapterMap() { F.chapterMap = true; F.chapter = true; F.sheet = false; F.navPhase = ''; },
  chapterMapBack() { F.chapterMap = false; F.chapter = true; F.navPhase = ''; },
  chapterNext() {
    F.routeNote = false;
    if (isVicky()) { F.chapterMap = true; F.chapter = true; return; }
    F.chapter = false;
    if (S.summary === 'on') { F.done = true; return; }
    const s = story();
    F.storyNext = s.episodes && F.way === 'route' ? 'route' : s.episodes ? 'adventure' : 'path';
  },
  storyBack() {
    if (F.storyNext === 'pin') F.storyNext = 'place';
    else if (F.storyNext === 'place') F.storyNext = 'route';
    else if (F.storyNext === 'route' && story().episodes && F.way !== 'route') F.storyNext = 'adventure';
    else { F.storyNext = ''; F.chapter = true; }
  },
  pathPick() { if (S.summary === 'on') { F.storyNext = ''; F.done = true; } },
  stepCount() { if (S.summary === 'on') { F.storyNext = ''; F.done = true; } },
  cityRoute() { F.storyNext = 'route'; },
  routeCard() { F.storyNext = 'place'; },
  placeRoute() { F.storyNext = 'pin'; },
  len(v) { F.len = v; },
  vstep(v) {
    if (v === 'h' && huntStartOn(story())) { F.step = 'h'; F.sheet = true; return; }
    if (v === 'a' && setupDue(story())) { F.step = 'a'; F.sheet = true; return; }
    const to = v === 't' ? 't' : Number(v) === 2 ? 2 : 1;
    if (to !== 1 && !F.picked) return;
    if (to === 't' && !(M13() && F.way === 'tread')) return;
    F.step = to; F.sheet = true;
  },
  setpick(v) {
    const [qi, oi] = v.split(':').map(Number);
    const s = story();
    if (setupAsCards(s)) {
      const id = (i) => `su-${s.setup[0].options[i].art}`, was = F.setupAns?.[qi];
      if (was === oi && S.flipBack === 'b') { turnBack(id(oi)); return; }
      if (was !== oi) turnTo(id(oi), was != null ? id(was) : null);
    }
    F.setupAns = { ...F.setupAns, [qi]: oi };
  },
  setupGo() { if (setupReady(story())) acts.go(); },
  hstart(v) {
    if (F.hstart === v && S.flipBack === 'b') { turnBack(v); return; }
    if (F.hstart !== v) turnTo(v, F.hstart || null);
    F.hstart = v;
  },
  hgo() {
    const s = story();
    if (F.hstart === 'find') { vickyRoute(s, { huntStart: s.huntStart, way: 'hunt' }); return; }
    vickyStarted(s);
  },
  mph(v) {
    const { min, max, now } = treadAt(), next = Math.min(max, Math.max(min, now + (v === 'up' ? 1 : -1)));
    if (!V16()) treadMph10 = next;
    else treadKmh10 = S.treadUnit === 'kmh' ? next : next * KM_PER_MILE;
  },
  treadNext() { if (S.lengthStep === 'on' && lensFor(story(), 'tread').length) F.step = 2; else acts.go(); },
  headGo() { F.headOutDone = true; F.headOut = false; F.startPoint = false; F.forceStart = false; vickyStarted(); },
  navStart() { F.navPhase = 'going'; },
  navStop() { F.navPhase = 'guide'; },
  navArrive() { if (F.navPhase === 'going') F.navPhase = 'arrived'; },
  mapsGo() { F.navPhase = 'away'; },
  atStart() { F.navPhase = 'arrived'; },
  beginAdventure() {
    // Keep the real arrive / cover page under the wipe; chapter dissolves in as an overlay.
    F.portalFrom = (F.navPhase === 'arrived' || F.chapterMap) ? 'arrive' : 'cover';
    F.headOutDone = true;
    F.headOut = false;
    F.routeNote = false;
    F.sheet = false;
    F.chapter = false;
    F.portalPending = true;
    startIntoLoading();
  },
  headClose() { F.headOut = false; F.navPhase = ''; F.chapter = false; F.chapterMap = false; F.sheet = false; },
  needRoute() { vickyRoute(story(), { start: '1' }); },
  startJump() { openStartPoint(); },
  view(v) {
    F.done = false;
    F.storyNext = '';
    F.info = null;
    if (v === 'modes') { F.intoHold = false; F.chapter = false; F.loading = false; F.portalPending = false; F.sheet = true; F.step = 1; F.headOut = false; destroyPortal(); m13Open(); return; }
    if (v === 'time') { F.intoHold = false; F.chapter = false; F.loading = false; F.portalPending = false; F.sheet = true; if (!F.picked || !F.way) { F.way = bestWay(story()); F.picked = true; } F.step = 2; F.headOut = false; destroyPortal(); return; }
    if (v === 'start') { F.intoHold = false; F.loading = false; F.portalPending = false; destroyPortal(); openStartPoint(); return; }
    if (v === 'chapter') { F.intoHold = false; F.sheet = false; F.loading = false; F.portalPending = false; F.headOut = false; F.navPhase = ''; F.chapter = true; F.chapterMap = false; F.routeNote = false; destroyPortal(); return; }
    if (v === 'snack') { F.intoHold = false; F.sheet = false; F.loading = false; F.headOut = false; F.navPhase = ''; F.chapter = true; F.chapterMap = false; F.routeNote = true; F.routePicked = true; return; }
    if (v === 'routemap') {
      F.intoHold = false; F.sheet = false; F.loading = false; F.headOut = false; F.navPhase = '';
      F.chapter = false; F.chapterMap = false; F.routeNote = false; F.storyNext = 'routemap';
      return;
    }
    if (v === 'load') { pinIntoPreview('load'); return; }
    if (v === 'portal') { pinIntoPreview('portal'); }
  },
  time(v) { F.time = Number(v); },
  less() { step(-1); },
  more() { step(1); },
  open() { F.open = !F.open; },
  foldOff() { F.foldOff = !F.foldOff; },
  remember() { F.remember = !F.remember; },
  tip(v) { const s = story(), w = waysOf(s).find((x) => x.id === v); F.tip = { title: `${(S.v === 9 || isVicky() ? mixWay(s, v) : W.ways[v]).name}: ${['rural', 'far'].includes(w.why) ? W.offTitleRural.toLowerCase() : W.offTitle.toLowerCase()}`, text: W.off[w.why].more(s) }; },
  sheet() { F.chapter = false; F.sheet = true; F.animate = true; F.taps = 1; if (isVicky()) { F.step = 1; F.picked = false; m13Open(); } },
  change() { F.sheet = true; F.animate = true; },
  close() { F.sheet = false; if (S.v !== 8) F.taps = 0; },
  go() {
    if (setupDue(story()) && F.step !== 'a') { F.step = 'a'; F.sheet = true; return; }
    if ((S.v === 9 || isVicky()) && F.way) lastPick = { way: F.way, len: F.len };
    if (isVicky() && F.way === 'route') { vickyRoute(story()); return; }
    if (isVicky() && F.way && F.way !== 'route') { vickyStarted(story()); return; }
    F.done = true; F.sheet = false;
  },
  again() { F.chapter = false; F.storyNext = ''; reset(); },
};
// A mouse can't swipe a scrolling row, so dragging with it does the same as a finger.
let galDrag = null, galDragged = false;
$('#phone').addEventListener('pointerdown', (e) => {
  const gal = e.target.closest('.m16-gal');
  if (!gal || (e.pointerType === 'mouse' ? e.button !== 0 : !gal.classList.contains('is-held'))) return;
  e.preventDefault();
  cancelAnimationFrame(galAnim); delete gal.dataset.gliding;
  galDrag = { gal, x: e.clientX, left: gal.scrollLeft, moved: false, from: galNearest(gal, gal.scrollLeft + gal.clientWidth / 2), seen: [[e.timeStamp, e.clientX]] };
});
window.addEventListener('pointermove', (e) => {
  if (!galDrag) return;
  const dx = e.clientX - galDrag.x;
  if (!galDrag.moved && Math.abs(dx) < GAL_DRAG_PX) return;
  if (!galDrag.moved) { galDrag.moved = true; galDrag.gal.classList.add('is-dragging'); }
  galDrag.gal.scrollLeft = galDrag.left - dx;
  galDrag.seen = [...galDrag.seen, [e.timeStamp, e.clientX]].filter(([ts]) => e.timeStamp - ts < 100);
});
window.addEventListener('pointerup', () => {
  if (!galDrag) return;
  const { gal, moved, from, seen, x } = galDrag;
  galDrag = null;
  if (!moved) return;
  galDragged = true;
  gal.classList.remove('is-dragging');
  const mid = gal.scrollLeft + gal.clientWidth / 2;
  if (!gal.classList.contains('is-held')) { galPick(gal, galNearest(gal, mid), true, swipePicks()); return; }
  const [[t0, x0]] = seen, [t1, x1] = seen[seen.length - 1], speed = t1 > t0 ? (x1 - x0) / (t1 - t0) : 0;
  let to;
  if (S.drumMove === 'one') {
    const dx = x1 - x, cards = [...gal.children], at = cards.indexOf(from);
    const dir = Math.abs(dx) > DRUM_FLICK.px || Math.abs(speed) > DRUM_FLICK.speed ? -Math.sign(dx || speed) : 0;
    to = cards[Math.max(0, Math.min(cards.length - 1, at + dir))];
  } else to = galNearest(gal, mid - speed * (S.drumMove === 'spin' ? DRUM_FLICK.spinCarry : DRUM_FLICK.carry));
  galPick(gal, to, true, swipePicks());
});
$('#phone').addEventListener('click', (e) => {
  const card = e.target.closest('.m16-gal .m16-pet');
  if (!card) return;
  e.stopPropagation();
  if (galDragged) { galDragged = false; return; }
  galPick(card.parentElement, card, true);
}, true);
$('#phone').addEventListener('scroll', (e) => {
  const gal = e.target;
  if (!(gal instanceof Element) || !gal.classList.contains('m16-gal')) return;
  galDrum(gal);
  clearTimeout(galTimer);
  if (gal.dataset.gliding || galDrag) return;
  galTimer = setTimeout(() => {
    galWrap(gal); galDrum(gal);
    if (galTapped) { galTapped = false; return; }
    const mid = gal.scrollLeft + gal.clientWidth / 2;
    const near = [...gal.children].reduce((a, c) => (Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) < Math.abs(a.offsetLeft + a.offsetWidth / 2 - mid) ? c : a));
    galPick(gal, near, gal.classList.contains('is-drum'), swipePicks());
  }, 140);
}, true);
$('#phone').addEventListener('click', (e) => {
  const had = F.tip;
  const hadInfo = F.info;
  F.tip = null;
  if (!e.target.closest('[data-act="wayinfo"]')) F.info = null;
  const b = e.target.closest('[data-act]');
  if (!b) { if (had || hadInfo) render(); return; }
  if (b.disabled) return;
  const act = b.dataset.act;
  if (!['again', 'close', 'tip', 'foldOff'].includes(act) && !(act === 'tip')) F.taps++;
  if (act === 'sheet') F.taps = 0;
  if (!acts[act]) return;
  // The next step's button sits where this one was, so the second tap of a double tap would skip a question.
  if (V16() && b.id === 'go') {
    if (e.timeStamp - goTappedAt < DOUBLE_TAP_MS) return;
    goTappedAt = e.timeStamp;
  }
  if (act !== 'told' && F.told) { F.untold = F.told; F.told = null; }
  acts[act](b.dataset.v);
  render();
  F.turning = null;
  F.untold = null;
});
$('#phone').addEventListener('input', (e) => {
  const s = story();
  if (e.target.dataset.setup) {
    F.setupAns = { ...F.setupAns, [Number(e.target.dataset.setup)]: e.target.value };
    syncSetupGo(s);
    nameFit(e.target);
    return;
  }
  if (e.target.id === 'lenRange') {
    F.k = Number(e.target.value) / 100;
    e.target.style.setProperty('--p', `${Math.round((F.k - 0.4) / 2.1 * 100)}%`);
    $('#lenOut').outerHTML = lenOut(s, lenOf(s, F.way, null, F.k));
    $('#trail').outerHTML = trail((F.k - 0.4) / 2.1, 24);
    rail();
  }
  if (e.target.id === 'snapRange') {
    const ok = lensFor(s, F.way);
    let want = LENS[Number(e.target.value)];
    if (!ok.includes(want)) want = ok.reduce((a, b) => (Math.abs(LENS.indexOf(b) - LENS.indexOf(want)) < Math.abs(LENS.indexOf(a) - LENS.indexOf(want)) ? b : a));
    F.len = want;
    render();
    $('#snapRange')?.focus();
  }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (F.tip || F.sheet)) { if (F.tip) F.tip = null; else acts.close(); render(); } });

// ------------------------------------------------------------------ the rail
function truth() {
  const s = story(), way = F.way, out = [];
  const packs = (s.packs || []).map((k) => `about ${km1((PACKS[k][0] + PACKS[k][1]) / 2)} km`);
  if (s.sit) out.push(['ok', 'No walking', 'One way to play, so the sheet is a single line and Start. Nothing to choose, nothing to remember.']);
  else if (!way) out.push(['warn', 'Dead end', 'No way fits this story here. The sheet says why and offers another story instead of a dead Start button.']);
  else if (way === 'door') out.push(['', 'Out the Door, in the app today', `Each chapter unlocks after ${LEG_M} m, measured by GPS and shown as 400 steps. One fixed distance for every story.`], ['ok', 'To make length real', 'App-only change: swap the fixed 300 m for the chosen walk. This is exact, because we count it.']);
  else if (way === 'tread') out.push(['ok', 'Treadmill, in the app', 'Designed and built, not released yet. It’s a switch on the map, in Walk or Path. You set your belt speed and the app times each walk: speed × time.'], ['', 'With this sheet', 'Melissa’s lean, Dec 9: picking Treadmill here replaces the switch on the map. Start takes you straight to the treadmill view, and the map switch goes away.']);
  else if (way === 'hunt') out.push(['ok', 'Hunt, in the app today', 'A map mode already: the chapter shows what to look for, and a photo of it unlocks the next one. No distance to measure.'], ['warn', 'Its time here', `A guess: ${HUNT_MIN} min to find each thing. Nobody has timed a hunt yet.`]);
  else if (way === 'route') {
    out.push(['', 'Follow a Route, in the app today', 'The engine takes a shortest and longest distance, aims for the middle, and reports back short, in range or long. Pin-at-a-time sends no length yet.']);
    out.push([packs.length < 3 ? 'warn' : 'ok', 'This story’s routes', `${packs.length} ${packs.length === 1 ? 'length' : 'lengths'}: ${packs.join(', ')}${s.packsKnown ? ' (from the engine’s own settings)' : ' (illustrative; only Squeaky’s are set in the engine today)'}. Stops are real places, so length comes in steps.`]);
    if (s.routeSeen) out.push(['', 'Seen in real use', `Routes the app has built for this story ran ${s.routeSeen}.`]);
  }
  else if (s.passport && way === 'door') out.push(['', 'A virtual walk, in the app today', `Steps mode under another name: each chapter unlocks after ${LEG_M} m wherever you are, while the story talks about ${s.city}.`]);
  else out.push(['', 'The real route', `One length, set by the author’s stops (${km1(s.fixedKm)} km). Nothing to adjust.`]);
  if (s.passport) out.push(['warn', 'Passport, in the app today', '49 of the 206 published stories carry the Passport flag, and every one is listed as play-anywhere. Where a version at the real place exists it is a separate story (The Unexpected Cookout has one per park), so “near it or far from it” is not one story with two ways yet.']);
  if ((S.v === 9 || isVicky()) && s.place && way === 'there') out.push(['warn', 'Minutes to the start', 'Find a Route’s cards already show this. The story page doesn’t know your distance from a fixed-place story today; the numbers here are examples.']);
  if (way && !s.sit) {
    if (S.v === 1) out.push(way === 'route' ? ['warn', 'This version', `Offers 1, 2 and 3 km loops for every story. This story has ${packs.length}.`] : ['warn', 'This slider', '22 positions. Fine for steps, but the same sheet can’t promise that on a route.']);
    else if (S.v === 4) out.push(['ok', 'This version', 'No length control, so nothing new in the engine. Needs a time per chapter (words and audio), which the app already has code for.']);
    else if (S.v === 5) out.push(['ok', 'This slider', 'Three stops. A crossed-out stop is a length this story has no route for.']);
    else if (S.v === 9 || isVicky()) out.push(['ok', 'This version', 'Time is the 15-minute range it falls in, the same ranges Find a Route’s cards use. Those cards show the range and minutes to the start, never steps or distance.']);
    else out.push(['ok', 'This version', 'Three lengths. A route shows a range first and the real length once it’s built.']);
    const lens = lensFor(s, way);
    if (lens.length) out.push(['', 'Story time', `${s.storyMin} min of reading and listening can’t shrink, so the shortest sitting is ${shortTotal(lenOf(s, way, lens[0], 0.4))}.`]);
  }
  return out.map(([c, t, x]) => `<li class="${c}"><b>${esc(t)}</b>${esc(x)}</li>`).join('');
}
function hexToRgb(hex) {
  const h = String(hex || '').replace('#', '');
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return { r: parseInt(n.slice(0, 2), 16), g: parseInt(n.slice(2, 4), 16), b: parseInt(n.slice(4, 6), 16) };
}
function publishLook() {
  const accentColor = $('#accentColor');
  if (!accentColor) return;
  const hex = accentColor.value || '#00c2ff';
  const alpha = (Number($('#accentAlpha')?.value) || 100) / 100;
  const { r, g, b } = hexToRgb(hex);
  const deep = hex === '#00c2ff' ? '#0087b3' : hex === '#009eff' ? '#0259a1' : `rgb(${Math.max(0, r - 40)}, ${Math.max(0, g - 50)}, ${Math.max(0, b - 20)})`;
  const accent = `rgba(${r}, ${g}, ${b}, ${alpha})`;
  const rad = hexToRgb($('#radialColor')?.value || '#b36bff');
  const amount = (Number($('#radialAmount')?.value) || 55) / 100;
  const impact = (Number($('#radialImpact')?.value) || 60) / 100;
  const radAlpha = 0.35 * amount + 0.65 * amount * impact;
  const spreadX = 140 + Math.round(120 * impact);
  const spreadY = 55 + Math.round(35 * impact);
  const fade = 58 + Math.round(22 * (1 - impact));
  const radiusN = Number($('#btnRadius')?.value);
  const radiusPill = !Number.isFinite(radiusN) || radiusN >= 24;
  const radiusPx = radiusPill ? '999px' : `${Math.max(0, radiusN)}px`;
  if ($('#btnRadiusValue')) $('#btnRadiusValue').textContent = radiusPill ? 'pill' : `${Math.max(0, radiusN)}`;
  const spacePct = Number($('#spaceScale')?.value) || 100;
  if ($('#spaceScaleValue')) $('#spaceScaleValue').textContent = `${spacePct}%`;
  const hubH = Math.min(94, Math.max(72, Number($('#sheetHubH')?.value) || 86));
  if ($('#sheetHubHValue')) $('#sheetHubHValue').textContent = `${hubH}%`;
  if ($('#sheetHubH') && Number($('#sheetHubH').value) !== hubH) $('#sheetHubH').value = String(hubH);
  const root = document.documentElement.style;
  root.setProperty('--glass-outline', 'rgba(78, 108, 175, 0.6)');
  root.setProperty('--glass-fill', '#160D34');
  root.setProperty('--sheet-hub-h', `${hubH}%`);
  root.setProperty('--accent', accent);
  document.querySelectorAll('.sheet.vicky .btn.primary').forEach((btn) => {
    btn.style.backgroundImage = `var(--btn-radial-wash), linear-gradient(90deg, var(--accent-deep), var(--accent))`;
    btn.style.borderRadius = 'var(--btn-radius, 999px)';
    btn.style.color = '#fff';
  });
  root.setProperty('--accent-deep', deep);
  root.setProperty('--btn-radial-wash', `radial-gradient(ellipse ${spreadX}% ${spreadY}% at 50% 45%, rgba(${rad.r}, ${rad.g}, ${rad.b}, ${radAlpha}), transparent ${fade}%)`);
  root.setProperty('--btn-radius', radiusPx);
  root.setProperty('--space-scale', String(spacePct / 100));
  try {
    localStorage.setItem('wt-btn-look', JSON.stringify({
      accentColor: hex,
      accentAlpha: String($('#accentAlpha')?.value || 100),
      radialColor: $('#radialColor')?.value || '#b36bff',
      radialAmount: String($('#radialAmount')?.value || 55),
      radialImpact: String($('#radialImpact')?.value || 60),
    }));
  } catch {}
  publishMonoOp();
}
function publishMonoOp() {
  const el = $('#monoOpacity');
  const pct = el ? (Number(el.value) || MONO_OP_DEFAULT) : S.monoOp;
  S.monoOp = Math.min(100, Math.max(40, pct));
  if (el && Number(el.value) !== S.monoOp) el.value = String(S.monoOp);
  if ($('#monoOpacityValue')) $('#monoOpacityValue').textContent = `${S.monoOp}%`;
  document.documentElement.style.setProperty('--mono-opacity', String(S.monoOp / 100));
  const u = new URL(location.href);
  if (S.monoOp === MONO_OP_DEFAULT) u.searchParams.delete('monoOp');
  else u.searchParams.set('monoOp', String(S.monoOp));
  history.replaceState(null, '', u.href);
}
function rail() {
  document.querySelectorAll('[data-set]').forEach((b) => b.setAttribute('aria-pressed', String(String(S[b.dataset.set]) === b.dataset.v)));
  const tools = $('#vickyTools');
  if (tools) tools.hidden = !isVicky();
  const panel = $('#rail'), ver = $('#versionBlock'), jump = $('#jumpTo');
  if (jump) jump.hidden = !isVicky();
  const storyBlock = $('#storyBlock');
  const v2f = $('#v2fBlock');
  if (panel && storyBlock && ver && jump && v2f && (panel.firstElementChild !== storyBlock || storyBlock.nextElementSibling !== ver || ver.nextElementSibling !== jump || jump.nextElementSibling !== v2f)) panel.prepend(storyBlock, ver, jump, v2f);
  const v2fSw = $('#v2fSwitch');
  if (v2fSw) { v2fSw.setAttribute('aria-checked', String(v2fOn())); v2fSw.classList.toggle('is-on', v2fOn()); }
  const storySelect = $('#storySelect');
  if (storySelect && storySelect.value !== S.story) storySelect.value = S.story;
  const design = $('#designRail');
  if (design) design.hidden = !isVicky();
  document.body.classList.toggle('is-vicky', isVicky());
  document.querySelectorAll('[data-melissa]').forEach((el) => { el.hidden = isVicky(); });
  document.querySelectorAll('[data-v13]').forEach((el) => { el.hidden = !M13(); });
  document.querySelectorAll('[data-v13-only]').forEach((el) => { el.hidden = S.v !== 13; });
  document.querySelectorAll('[data-v15]').forEach((el) => { el.hidden = !V15(); });
  const startNavSet = $('#startNavSet');
  if (startNavSet) startNavSet.hidden = V15();
  document.querySelectorAll('[data-v16]').forEach((el) => { el.hidden = !V16(); });
  document.querySelectorAll('[data-not-v16]').forEach((el) => { el.hidden = V16(); });
  const infoBtn = $('#infoBtnSwitch');
  if (infoBtn) {
    const on = S.infoBtn !== 'off';
    infoBtn.setAttribute('aria-checked', String(on));
    infoBtn.classList.toggle('is-on', on);
  }
  const navBanner = $('#navBannerSwitch');
  if (navBanner) {
    const on = S.navBanner === 'on';
    navBanner.setAttribute('aria-checked', String(on));
    navBanner.classList.toggle('is-on', on);
  }
  const headSw = $('#headSwitch');
  if (headSw) {
    const on = S.headOut === 'on';
    headSw.setAttribute('aria-checked', String(on));
    headSw.classList.toggle('is-on', on);
  }
  const sw = $('#lengthSwitch');
  if (sw) {
    const on = S.lengthStep === 'on';
    sw.setAttribute('aria-checked', String(on));
    sw.classList.toggle('is-on', on);
  }
  const explain = $('#explainSwitch');
  if (explain) {
    const on = S.explain === 'on';
    explain.setAttribute('aria-checked', String(on));
    explain.classList.toggle('is-on', on);
  }
  const sum = $('#summarySwitch');
  if (sum) {
    const on = S.summary === 'on';
    sum.setAttribute('aria-checked', String(on));
    sum.classList.toggle('is-on', on);
  }

  $('#truth').innerHTML = truth();
  $('#taps').textContent = F.done ? W.done.taps(F.taps) : `${F.taps} so far`;
}
function setState(k, v) {
  S[k] = k === 'v' ? Number(v) : v;
  if (k === 'names') applyNames();
  if (k === 'who') lastPick = null;
  const u = new URL(location.href);
  u.searchParams.set(k, v);
  if (k === 'v') { location.replace(u.href); return; } // the shared version switcher reads the address on load
  history.replaceState(null, '', u.href);
  if (['cards', 'size', 'shape', 'gap', 'timeLook', 'into', 'face', 'cardArt', 'monoFit', 'monoFocus', 'monoWash', 'cardOn', 'startLook', 'startNav', 'goStart', 'sheetLook', 'titleAlign', 'portalFx', 'flip', 'flipBack', 'flipOpen', 'pips', 'treadUnit'].includes(k) || (V16() && ['recLook', 'pickLook', 'treadEst', 'setupLook', 'petLook', 'nameLook', 'pickColor', 'nameColor', 'nameSize', 'namePh', 'drumMove', 'petPick'].includes(k))) {
    if (k === 'flipOpen') { F.picked = false; m13Open(); }
    if (k === 'portalFx') {
      S.portalFx = v;
      const u = new URL(location.href);
      u.searchParams.set('portalFx', v);
      history.replaceState(null, '', u.href);
      if (F.loading && S.into === 'portal') {
        F.intoHold = true;
        F.portalPending = true;
        destroyPortal();
      }
      render();
      return;
    }
    if (k === 'cards') S.cardsPicked = true;
    if (k === 'into' && (v === 'load' || v === 'portal')) {
      pinIntoPreview(v);
      return;
    }
    if (k === 'into') {
      F.intoHold = false;
      F.loading = false;
      destroyPortal();
    }
    if (k === 'startNav') {
      if (sameMapNav() && !F.routePicked && !F.startPoint && !F.headOut && !F.chapter) { rememberStart(); render(); return; }
      openStartPoint();
    }
    render();
    return;
  }
  reset();
  F.animate = true;
  render();
}
function onLookInput(e) {
  if (e.target.closest('#accentColor, #accentAlpha, #radialColor, #radialAmount, #radialImpact, #btnRadius, #spaceScale, #sheetHubH')) publishLook();
  if (e.target.closest('#monoOpacity')) publishMonoOp();
}
$('#rail').addEventListener('input', onLookInput);
$('#rail').addEventListener('change', onLookInput);
$('#storySelect')?.addEventListener('change', (e) => { if (byId[e.target.value] && e.target.value !== S.story) setState('story', e.target.value); });
$('#jumpSelect')?.addEventListener('change', (e) => { const v = e.target.value; e.target.value = ''; if (v === 'setups' || v === 'navcards') { location.href = `${v}.html`; return; } if (v) { acts.view(v); render(); } });
$('#designRail')?.addEventListener('input', onLookInput);
$('#designRail')?.addEventListener('change', onLookInput);
function showAccent() {
  const accentColor = $('#accentColor');
  if (accentColor && accentColor.value.toLowerCase() === '#009eff' && accentColor.dataset.picked !== '1') accentColor.value = '#00c2ff';
  const monoOp = $('#monoOpacity');
  if (monoOp) monoOp.value = String(S.monoOp);
  publishLook();
}
$('#accentColor')?.addEventListener('pointerdown', () => { $('#accentColor').dataset.picked = '1'; });
setTimeout(showAccent, 0);
setTimeout(showAccent, 500);
setTimeout(showAccent, 1200);
setTimeout(showAccent, 2000);
setTimeout(showAccent, 2800);
$('#rail').addEventListener('click', (e) => {
  if (e.target.closest('#v2fSwitch')) {
    try { localStorage.setItem(V2F_KEY, v2fOn() ? '0' : '1'); } catch {}
    render();
    return;
  }
  if (e.target.closest('#infoBtnSwitch')) {
    S.infoBtn = S.infoBtn === 'off' ? 'on' : 'off';
    const u = new URL(location.href);
    if (S.infoBtn === 'on' && !V16()) u.searchParams.delete('infoBtn');
    else u.searchParams.set('infoBtn', S.infoBtn);
    history.replaceState(null, '', u.href);
    render();
    return;
  }
  if (e.target.closest('#navBannerSwitch')) {
    S.navBanner = S.navBanner === 'on' ? 'off' : 'on';
    const u = new URL(location.href);
    u.searchParams.set('navBanner', S.navBanner);
    history.replaceState(null, '', u.href);
    render();
    return;
  }
  if (e.target.closest('#headSwitch')) {
    S.headOut = S.headOut === 'on' ? 'off' : 'on';
    const u = new URL(location.href);
    u.searchParams.set('headOut', S.headOut);
    history.replaceState(null, '', u.href);
    render();
    return;
  }
  if (e.target.closest('#lengthSwitch')) { setState('lengthStep', S.lengthStep === 'on' ? 'off' : 'on'); return; }
  if (e.target.closest('#explainSwitch')) {
    S.explain = S.explain === 'on' ? 'off' : 'on';
    const u = new URL(location.href);
    u.searchParams.set('explain', S.explain);
    history.replaceState(null, '', u.href);
    render();
    return;
  }
  if (e.target.closest('#summarySwitch')) {
    S.summary = S.summary === 'on' ? 'off' : 'on';
    const u = new URL(location.href);
    u.searchParams.set('summary', S.summary);
    history.replaceState(null, '', u.href);
    if (S.summary === 'on' && isVicky() && (F.chapter || F.storyNext || F.done)) F.done = true;
    if (S.summary === 'off') F.done = false;
    render();
    return;
  }
  if (e.target.closest('#startJump')) { acts.startJump(); render(); return; }
  const viewBtn = e.target.closest('[data-view]');
  if (viewBtn) { acts.view(viewBtn.dataset.view); render(); return; }
  const b = e.target.closest('[data-set]');
  if (b && b.dataset.set === 'startNav' && !e.isTrusted && sameMapNav() && Q.get('startNav') !== b.dataset.v) return;
  if (b) setState(b.dataset.set, b.dataset.v);
});

// Version panel: favourites first, archived ones under the Archived dropdown. Saved per browser.
const V_PREFS_KEY = 'walking-today:versions';
const V_ARCHIVED_FIRST = [1, 2, 3, 4, 5, 6, 7, 8, 9];
// V13 archived Dec 17 (Melissa): V15 carries it on.
const V_ARCHIVED_DEFAULT = [...V_ARCHIVED_FIRST, 13];
const V_HOLD_MS = 550;
function vPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(V_PREFS_KEY));
    if (p && Array.isArray(p.fav) && Array.isArray(p.arch)) {
      // A browser that saved its panel before a version joined the archived defaults gets it archived once; unarchiving it later sticks.
      const seen = Array.isArray(p.seen) ? p.seen : V_ARCHIVED_FIRST;
      const fresh = V_ARCHIVED_DEFAULT.filter((n) => !seen.includes(n));
      if (fresh.length) {
        p.arch = [...new Set([...p.arch, ...fresh])];
        p.seen = [...V_ARCHIVED_DEFAULT];
        saveVPrefs(p);
      }
      return p;
    }
  } catch {}
  return { fav: [], arch: [...V_ARCHIVED_DEFAULT], seen: [...V_ARCHIVED_DEFAULT] };
}
function saveVPrefs(p) {
  try { localStorage.setItem(V_PREFS_KEY, JSON.stringify(p)); } catch {}
}
function layoutVersions() {
  const main = $('#vMain'), arch = $('#vArch'), box = $('#vArchBox');
  if (!main || !arch || !box) return;
  const p = vPrefs();
  const rank = (b) => (p.fav.includes(Number(b.dataset.v)) ? 0 : 1);
  const btns = [...document.querySelectorAll('#versionBlock [data-set="v"]')].sort((a, b) => rank(a) - rank(b) || Number(a.dataset.v) - Number(b.dataset.v));
  btns.forEach((b) => {
    const n = Number(b.dataset.v);
    b.classList.toggle('is-fav', p.fav.includes(n));
    b.setAttribute('aria-haspopup', 'menu');
    (p.arch.includes(n) ? arch : main).append(b);
  });
  $('#vArchN').textContent = `(${arch.children.length})`;
  box.hidden = !arch.children.length;
}

const vMenu = document.createElement('div');
vMenu.className = 'v-menu';
vMenu.setAttribute('role', 'menu');
vMenu.hidden = true;
document.body.append(vMenu);
let vMenuFor = 0;
function closeVMenu() { vMenu.hidden = true; vMenuFor = 0; }
function openVMenu(btn, x, y) {
  hideVTip();
  const n = Number(btn.dataset.v), p = vPrefs();
  vMenuFor = n;
  vMenu.innerHTML = `<p class="v-menu-head">V${n}</p><button type="button" role="menuitem" data-vm="fav">${p.fav.includes(n) ? 'Remove from favourites' : '★ Favourite'}</button><button type="button" role="menuitem" data-vm="arch">${p.arch.includes(n) ? 'Unarchive' : 'Archive'}</button>`;
  vMenu.hidden = false;
  const r = btn.getBoundingClientRect();
  const px = x || r.left, py = y || r.bottom + 4;
  const w = vMenu.offsetWidth, h = vMenu.offsetHeight;
  vMenu.style.left = `${Math.max(8, Math.min(px, innerWidth - w - 8))}px`;
  vMenu.style.top = `${Math.max(8, Math.min(py, innerHeight - h - 8))}px`;
  vMenu.querySelector('button').focus();
}
vMenu.addEventListener('click', (e) => {
  const item = e.target.closest('[data-vm]');
  if (!item || !vMenuFor) return;
  const p = vPrefs(), n = vMenuFor, list = item.dataset.vm === 'fav' ? p.fav : p.arch;
  const i = list.indexOf(n);
  if (i >= 0) list.splice(i, 1); else list.push(n);
  saveVPrefs(p);
  closeVMenu();
  layoutVersions();
});
document.addEventListener('pointerdown', (e) => { if (!vMenu.hidden && !vMenu.contains(e.target)) closeVMenu(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !vMenu.hidden) closeVMenu(); });
addEventListener('scroll', closeVMenu, true);
addEventListener('resize', closeVMenu);

const vTip = document.createElement('div');
vTip.className = 'v-tip-card';
vTip.setAttribute('role', 'tooltip');
vTip.id = 'vTipCard';
vTip.hidden = true;
document.body.append(vTip);
function hideVTip() { vTip.hidden = true; }
function showVTip(btn) {
  const V = VERSIONS.find((x) => x.n === Number(btn.dataset.v));
  if (!V || !vMenu.hidden) return;
  vTip.innerHTML = `<b>V${V.n} · ${esc(V.name)}.</b> ${esc(V.note)}`;
  vTip.hidden = false;
  const block = $('#versionBlock').getBoundingClientRect(), r = btn.getBoundingClientRect();
  vTip.style.width = `${block.width}px`;
  vTip.style.left = `${block.left}px`;
  const below = r.bottom + 8, h = vTip.offsetHeight;
  vTip.style.top = `${below + h <= innerHeight - 8 ? below : Math.max(8, r.top - h - 8)}px`;
  btn.setAttribute('aria-describedby', vTip.id);
}

const vBlock = $('#versionBlock');
if (vBlock) {
  let hold = 0, held = false;
  vBlock.addEventListener('contextmenu', (e) => {
    const b = e.target.closest('[data-set="v"]');
    if (!b) return;
    e.preventDefault();
    openVMenu(b, e.clientX, e.clientY);
  });
  vBlock.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-set="v"]');
    held = false;
    if (!b || e.pointerType !== 'touch') return;
    hold = setTimeout(() => { held = true; openVMenu(b); }, V_HOLD_MS);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => vBlock.addEventListener(t, () => clearTimeout(hold)));
  vBlock.addEventListener('click', (e) => { if (held) { e.preventDefault(); e.stopPropagation(); held = false; } }, true);
  vBlock.addEventListener('pointerover', (e) => { const b = e.target.closest('[data-set="v"]'); if (b && e.pointerType === 'mouse') showVTip(b); });
  vBlock.addEventListener('pointerout', (e) => { if (e.target.closest('[data-set="v"]')) hideVTip(); });
  vBlock.addEventListener('focusin', (e) => { const b = e.target.closest('[data-set="v"]'); if (b) showVTip(b); });
  vBlock.addEventListener('focusout', hideVTip);
}

const DOUBLE_TAP_MS = 500;
let goTappedAt = -DOUBLE_TAP_MS;

// frame=1: just the phone, filling its frame (the all-setups page shows many side by side).
const FRAME = Q.get('frame') === '1';
if (FRAME) document.documentElement.classList.add('is-frame');
function fit() {
  const wide = innerWidth > 760;
  const s = FRAME ? innerWidth / 390 : Math.min(1, wide ? (innerHeight - 32) / 844 : (innerWidth - 32) / 390);
  document.documentElement.style.setProperty('--s', (FRAME ? s : Math.max(0.5, s)).toFixed(3));
}
addEventListener('resize', fit);
fit();
layoutVersions();
applyNames();
reset();
fromLink();
  if (Q.get('started') === '1' && isVicky()) {
  restoreStart();
  if (Q.get('way')) F.way = Q.get('way');
  if (lensFor(story(), F.way).includes(Q.get('len'))) F.len = Q.get('len');
  F.picked = true;
  F.routePicked = F.way === 'route';
  if (Q.get('route')) F.routeName = Q.get('route');
  if (Q.get('away')) F.routeAway = Q.get('away');
  if (Q.get('rtime')) F.routeTime = Q.get('rtime');
  if (Q.get('start') === '1') F.forceStart = true;
  if (Q.get('begun') === '1') {
    F.headOutDone = true;
    // Came from map Start Adventure on Find a Route — keep that frame under the portal.
    F.portalFrom = 'arrive';
  }
  if (['load', 'portal', 'check', 'snack'].includes(Q.get('into'))) S.into = Q.get('into');
  else if (['load', 'portal'].includes(sessionStorage.getItem('wt-into'))) S.into = sessionStorage.getItem('wt-into');
  else if (isVicky() && !['load', 'portal', 'check', 'snack'].includes(S.into)) S.into = 'portal';
  vickyStarted();
}
F.animate = true;
render();
window.__walking = { S, F, story, waysOf, lenOf, totalTxt, VERSIONS };
