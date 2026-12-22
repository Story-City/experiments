// Saved settings for any experiment's tuning rail: named presets (S1, S2…), the settings in the link,
// and double-click any option to star it (right-click still works). One line in the page turns it on:
//
//   <script type="module" src="../shared/settings-kit/kit.js?slug=<slug>"></script>
//
// It reads the controls inside the rail (an <aside> whose class has "rail", or any [data-settings-kit]):
// on/off buttons with aria-pressed, role="switch", checkboxes, sliders, colour pickers and selects.
// Restoring clicks them or fires their input event, so the page's own handlers do the work.
// Add data-sk-skip to anything in the rail that is not a setting (version pickers, action buttons).
// Options: &presets=off keeps stars and the link but hides presets (for pages with their own).
// &restore=stars opens with only the starred defaults, ignoring the link and this browser's last session.
// On the live site presets and stars save for the team in the hub database (slug kit:<slug>);
// anywhere else they stay in this browser, so local tests never write to the hub.

const ARGS = new URL(import.meta.url).searchParams;
const SLUG = ARGS.get('slug') || location.pathname.split('/').filter(Boolean).slice(-1)[0] || 'page';
const PRESETS_ON = ARGS.get('presets') !== 'off';
const STARS_ONLY = ARGS.get('restore') === 'stars';
const DB_SLUG = `kit:${SLUG}`;
const LOCAL_KEY = `sk:${SLUG}`;
const LAST_KEY = `sk:last:${SLUG}`;
const NAME_KEY = 'sc-name';
const PARAM = 'sk';
const LIVE_HOST = 'story-city.github.io';
const FIREBASE = 'https://www.gstatic.com/firebasejs/10.14.1';
const RAIL_SEL = 'aside[class*="rail"], [data-settings-kit]';
const SKIP_SEL = '[data-sk-skip], #versionPick, .sk-block';
const CONTROL_SEL = 'button[aria-pressed], [role="switch"][aria-checked], input[type="checkbox"], input[type="radio"], input[type="range"], input[type="color"], input[type="number"], select';
const RAIL_WAIT_MS = 8000;
const RAIL_POLL_MS = 200;
const LINK_DEBOUNCE_MS = 300;
const APPLY_PASSES = 4;
const TEXT_MAX = 2000;
const LABEL_MAX = 40;
const TOAST_MS = 2200;

const COPY = {
  title: 'Saved settings',
  save: '+ Save as preset',
  name: 'Preset name',
  namePh: 'e.g. Quiet outline',
  you: 'Your name',
  ok: 'Save',
  cancel: 'Cancel',
  link: 'Copy link',
  reset: 'Reset',
  starHint: 'Double-click any option to star it as the default. Double-click again to remove.',
  starHintNoPresets: 'Double-click any option to star it as the default. The link keeps your settings.',
  namePlaceholder: 'Your name (for stars)',
  starred: '★ Starred',
  unstarred: 'Star removed',
  savedTeam: 'Saved for the team',
  savedLocal: 'Saved in this browser (team presets save on the experiments site)',
  saveFail: 'Could not save, try again',
  tooBig: 'Too many changes to save as one preset',
  copied: 'Link copied',
  copyFail: 'Copy this link from the address bar',
  needName: 'Give the preset a name',
  starredBy: (names) => `★ ${names.join(', ')}`,
  del: (label) => `Delete “${label}”`,
  savedBy: (by) => `Saved by ${by}`,
};

const CSS = `
.sk-block .sk-row { display: flex; flex-wrap: wrap; gap: 4px; }
.sk-block .sk-chip { position: relative; display: inline-flex; align-items: center; gap: 4px; min-height: 28px; max-height: 34px; padding: 0 10px; border-radius: 999px; border: 1px solid rgba(255,255,255,.18); background: rgba(255,255,255,.06); color: rgba(255,255,255,.85); font: inherit; font-size: 12px; font-weight: 700; cursor: pointer; }
.sk-block .sk-chip b { color: rgba(255,255,255,.55); font-weight: 800; }
.sk-block .sk-chip[aria-pressed="true"] { background: rgba(155,108,255,.22); border-color: rgba(185,150,255,.7); box-shadow: 0 0 10px rgba(155,108,255,.45); color: #fff; }
.sk-block .sk-chip .sk-x { font-style: normal; margin-left: 2px; opacity: .6; padding: 0 2px; }
.sk-block .sk-chip .sk-x:hover { opacity: 1; }
.sk-block .sk-form { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
.sk-block .sk-form input { min-width: 0; min-height: 28px; padding: 0 8px; border-radius: 8px; border: 1px solid rgba(255,255,255,.2); background: rgba(0,0,0,.2); color: #fff; font: inherit; font-size: 12px; }
.sk-block .sk-name { min-height: 28px; padding: 0 8px; border-radius: 8px; border: 1px solid rgba(255,255,255,.2); background: rgba(0,0,0,.2); color: #fff; font: inherit; font-size: 12px; }
.sk-block .sk-note { margin: 0; font-size: 11px; line-height: 1.3; color: rgba(255,255,255,.6); }
.sk-block .sk-toast { margin: 0; font-size: 11px; color: #c9b3ff; min-height: 14px; }
.sk-starred { position: relative; }
.sk-star { position: absolute; top: -5px; right: -4px; z-index: 2; min-width: 15px; height: 15px; padding: 0 3px; border-radius: 999px; background: #9b6cff; color: #fff; font-size: 9px; font-weight: 800; line-height: 15px; text-align: center; pointer-events: none; box-shadow: 0 0 6px rgba(155,108,255,.8); }
.sk-star.is-theirs { background: rgba(23,12,53,.9); color: #c9b3ff; border: 1px solid #9b6cff; line-height: 13px; }
`;

const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private window: lasts until reload */ } };
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const textOf = (n) => clean([...(n?.childNodes || [])].map((c) => (c.nodeType === 1 && c.classList.contains('sk-star') ? '' : c.nodeType === 1 ? textOf(c) : c.textContent)).join(' '));
const toB64 = (obj) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(obj)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64 = (s) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))));

/* ---------- reading the rail ---------- */

let rails = [];

function controls() {
  const list = [];
  for (const rail of rails) {
    for (const c of rail.querySelectorAll(CONTROL_SEL)) if (!c.closest(SKIP_SEL)) list.push(c);
  }
  const seen = new Map();
  return list.map((c) => {
    let key = baseKey(c);
    const n = seen.get(key) || 0;
    seen.set(key, n + 1);
    if (n) key += `#${n}`;
    return { c, key, kind: kindOf(c) };
  });
}

function baseKey(c) {
  if (c.id) return `#${c.id}`;
  for (const a of c.attributes) {
    if (a.name.startsWith('data-') && !a.name.startsWith('data-sk') && a.value) return `${a.name.slice(5)}=${a.value}`;
  }
  return `${groupLabel(c)}›${labelOf(c)}`;
}

function groupLabel(c) {
  const g = c.closest('[role="group"][aria-label], [role="radiogroup"][aria-label]');
  if (g) return clean(g.getAttribute('aria-label'));
  const block = c.closest('section, fieldset, details');
  const h = block?.querySelector('h1, h2, h3, h4, legend, summary');
  return textOf(h) || 'rail';
}

function labelOf(c) {
  const own = c.getAttribute('aria-label') || (c.dataset.skTitle ?? c.title) || (c.matches('button') ? textOf(c) : '');
  if (clean(own)) return clean(own).slice(0, LABEL_MAX);
  const lab = c.closest('label') || (c.id && document.querySelector(`label[for="${c.id}"]`));
  if (lab) return clean((lab.dataset.skTitle ?? lab.title) || textOf(lab)).slice(0, LABEL_MAX);
  const row = c.parentElement;
  return textOf(row).slice(0, LABEL_MAX) || c.type || 'option';
}

function kindOf(c) {
  if (c.matches('button[aria-pressed]')) return isGrouped(c) ? 'pick' : 'toggle';
  if (c.matches('[role="switch"]')) return 'switch';
  if (c.matches('input[type="checkbox"], input[type="radio"]')) return 'check';
  return 'value';
}

const isGrouped = (c) => [...c.parentElement.children].some((s) => s !== c && s.matches('button[aria-pressed]'));

function readOne({ c, kind }) {
  if (kind === 'pick' || kind === 'toggle') return c.getAttribute('aria-pressed') === 'true';
  if (kind === 'switch') return c.getAttribute('aria-checked') === 'true';
  if (kind === 'check') return c.checked;
  return c.value;
}

// { on: [picked keys], v: { key: value } } — group picks only list what is on, the rest follows
function snapshot() {
  const s = { on: [], v: {} };
  for (const x of controls()) {
    const val = readOne(x);
    if (x.kind === 'pick') { if (val) s.on.push(x.key); } else s.v[x.key] = val;
  }
  return s;
}

function diff(from, to) {
  const d = { on: to.on.filter((k) => !from.on.includes(k)), v: {} };
  for (const [k, val] of Object.entries(to.v)) if (from.v[k] !== val) d.v[k] = val;
  return d;
}

const isEmpty = (d) => !d.on.length && !Object.keys(d.v).length;

const groupOf = (key) => key.split('=')[0];

// A preset saved before a control existed has no value for it; treat that as the page's default, not as "anything".
function withDefaults(target) {
  if (!defaults) return target;
  const on = [...target.on, ...defaults.on.filter((k) => !target.on.some((t) => groupOf(t) === groupOf(k)))];
  return { on, v: { ...defaults.v, ...target.v } };
}

function sameAs(s, target) {
  const t = withDefaults(target);
  return t.on.every((k) => s.on.includes(k))
    && s.on.every((k) => t.on.includes(k) || !t.on.some((x) => groupOf(x) === groupOf(k)))
    && Object.entries(t.v).every(([k, v]) => !(k in s.v) || s.v[k] === v);
}

let applying = false;

async function apply(target) {
  applying = true;
  try {
    for (let pass = 0; pass < APPLY_PASSES; pass++) {
      let changed = false;
      for (const x of controls()) {
        const want = x.kind === 'pick' ? (target.on.includes(x.key) ? true : undefined) : target.v[x.key];
        if (want === undefined || want === readOne(x)) continue;
        if (x.kind === 'value') {
          x.c.value = want;
          x.c.dispatchEvent(new Event('input', { bubbles: true }));
          x.c.dispatchEvent(new Event('change', { bubbles: true }));
        } else x.c.click();
        changed = true;
        await nextFrame();
      }
      if (!changed) break;
    }
  } finally { applying = false; }
  afterChange();
}

/* ---------- the link ---------- */

let defaults = null;
let linkTimer = 0;

function writeLink() {
  const d = diff(defaults, snapshot());
  const u = new URL(location.href);
  if (isEmpty(d)) u.searchParams.delete(PARAM); else u.searchParams.set(PARAM, toB64(d));
  history.replaceState(history.state, '', u);
}

function readLink() {
  const raw = new URL(location.href).searchParams.get(PARAM);
  if (!raw) return null;
  try { const d = fromB64(raw); return { on: d.on || [], v: d.v || {} }; } catch (e) { return null; }
}

// Inside the hub viewer, share the viewer page pointed at this page (it keeps the comments panel)
function shareUrl() {
  try {
    const top = window.parent !== window ? window.parent.location : null;
    if (top && top.pathname.endsWith('/view.html')) {
      const root = new URL('../../', import.meta.url);
      const v = new URL(top.href);
      v.searchParams.set('u', location.href.replace(root.href, ''));
      return v.href;
    }
  } catch (e) { /* not the hub viewer */ }
  return location.href;
}

/* ---------- presets and stars: hub database on the live site, this browser elsewhere ---------- */

let db = null;
let docs = [];

async function connect(onDocs) {
  if (location.hostname !== LIVE_HOST) return null;
  let config;
  try { ({ default: config } = await import(new URL('../../hub/firebase-config.js', import.meta.url).href)); } catch (e) { return null; }
  if (!config) return null;
  const [{ initializeApp }, auth, fs] = await Promise.all([
    import(`${FIREBASE}/firebase-app.js`), import(`${FIREBASE}/firebase-auth.js`), import(`${FIREBASE}/firebase-firestore.js`),
  ]);
  const app = initializeApp(config, 'sc-settings-kit');
  const a = auth.getAuth(app);
  await new Promise((res) => { const off = auth.onAuthStateChanged(a, async (u) => { off(); if (!u) await auth.signInAnonymously(a); res(); }); });
  const store = fs.getFirestore(app);
  const uid = a.currentUser.uid;
  fs.onSnapshot(fs.query(fs.collection(store, 'comments'), fs.where('slug', '==', DB_SLUG)),
    (snap) => onDocs(snap.docs.map((d) => ({ id: d.id, uid: d.data().author?.uid, text: d.data().text }))), () => {});
  return {
    uid,
    async add(text, name) {
      const ref = await fs.addDoc(fs.collection(store, 'comments'), {
        slug: DB_SLUG, text, status: 'open', parentId: null, notionCommentId: null, source: 'preset',
        url: null, x: null, y: null, sha: null, screenshot: null,
        author: { uid, name: (name || 'Team').slice(0, 60), guest: true }, createdAt: fs.serverTimestamp(),
      });
      return ref.id;
    },
    async update(id, text) { await fs.updateDoc(fs.doc(store, 'comments', id), { text }); },
  };
}

const MY_UID = 'me';
const myUid = () => (db ? db.uid : MY_UID);
const readLocal = () => { try { return JSON.parse(lsGet(LOCAL_KEY) || '[]'); } catch (e) { return []; } };
const writeLocal = () => lsSet(LOCAL_KEY, JSON.stringify(docs));
// A row not yet sent to the hub is `l` + the time it was made. Hub ids are random letters and can also start with "l", so the digits matter: without them a saved row looks unsent and is sent again by every browser.
const isLocalId = (id) => /^l\d{10,}$/.test(String(id || ''));
const readLast = () => { try { return JSON.parse(lsGet(LAST_KEY) || 'null'); } catch (e) { return null; } };
const saveLast = () => lsSet(LAST_KEY, JSON.stringify(snapshot()));

function parsed() {
  return docs.map((d) => { try { return { ...JSON.parse(d.text), id: d.id, uid: d.uid }; } catch (e) { return null; } }).filter(Boolean);
}
const presets = () => parsed().filter((p) => p.kind === 'preset' && !p.deleted).sort((a, b) => (a.ts || 0) - (b.ts || 0));
// One star per person per option, and copies of one star count once.
// A copy is the same option starred at the same instant under another sign-in (the Dec 14 re-send bug made hundreds).
// If anyone holding a copy has changed that star since, the copies are out of date and are dropped.
const stars = () => {
  const who = (p) => (isMine(p) ? 'me' : p.uid);
  const rows = parsed().filter((p) => p.kind === 'star');
  const newest = new Map();
  for (const p of rows) {
    const k = `${who(p)}|${p.key}`;
    if ((p.ts || 0) >= (newest.get(k) ?? -1)) newest.set(k, p.ts || 0);
  }
  const groups = new Map();
  for (const p of rows) {
    const k = `${p.key}|${p.ts || 0}`;
    groups.set(k, [...(groups.get(k) || []), p]);
  }
  const out = [];
  for (const g of groups.values()) {
    if (g.some((p) => newest.get(`${who(p)}|${p.key}`) > (p.ts || 0))) continue;
    const rank = (p) => (isMine(p) ? 2 : 0) + (isLocalId(p.id) ? 0 : 1);
    out.push(g.reduce((best, p) => (rank(p) > rank(best) ? p : best)));
  }
  return out;
};

async function addDoc(obj, name) {
  const text = JSON.stringify(obj);
  if (text.length > TEXT_MAX) throw new Error('too big');
  if (db) {
    const id = await db.add(text, name);
    // Keep a local mirror so a reload before the next snapshot still has the star.
    docs = [...docs.filter((d) => d.id !== id), { id, uid: myUid(), text }];
    writeLocal();
    draw();
    return id;
  }
  const id = `l${Date.now()}`;
  docs = [...docs, { id, uid: MY_UID, text }];
  writeLocal();
  draw();
  return id;
}

async function updateDoc(id, obj) {
  const text = JSON.stringify(obj);
  if (db && !isLocalId(id)) {
    await db.update(id, text);
    docs = docs.map((d) => (d.id === id ? { ...d, text } : d));
    writeLocal();
    draw();
    return;
  }
  docs = docs.map((d) => (d.id === id ? { ...d, text } : d));
  writeLocal();
  draw();
}

const myName = () => clean(lsGet(NAME_KEY)) || 'Someone';
const isMine = (s) => s.uid === myUid() || s.uid === MY_UID || (s.by && s.by === myName() && myName() !== 'Someone');

/* ---------- stars ---------- */

async function toggleStar(x) {
  const key = x.key;
  const label = labelOf(x.c);
  const mine = stars().find((s) => s.key === key && isMine(s));
  const by = myName();
  const on = mine ? !mine.on : true;
  // Remember the current state (colour hex, switch on/off, etc.) so a star restores that default.
  const value = x.kind === 'pick' ? undefined : readOne(x);
  const body = { kind: 'star', key, label, by, on, ts: Date.now() };
  if (on && value !== undefined) body.value = value;
  try {
    if (mine) await updateDoc(mine.id, body);
    else await addDoc(body, by);
    toast(on ? COPY.starred : COPY.unstarred);
    saveLast();
    draw();
  } catch (e) { toast(COPY.saveFail); }
}

function starHitFromEvent(e) {
  const wrap = e.target.closest('label, .accent-pick') || e.target.closest('.tool-value')?.parentElement;
  const hit = e.target.closest(CONTROL_SEL)
    || wrap?.querySelector('input[type="color"]')
    || wrap?.querySelector(CONTROL_SEL);
  if (!hit || hit.closest(SKIP_SEL) || hit.closest('.sk-block')) return null;
  return controls().find((k) => k.c === hit) || null;
}

// Starred picks/values become the default display — including colours you double-clicked.
function starredTarget() {
  const mine = stars().filter((s) => s.on && isMine(s));
  if (!mine.length) return null;
  const target = { on: [], v: {} };
  for (const s of mine) {
    const x = controls().find((k) => k.key === s.key);
    if (!x) continue;
    if (x.kind === 'pick') target.on.push(s.key);
    else if (s.value !== undefined) target.v[s.key] = s.value;
  }
  if (!target.on.length && !Object.keys(target.v).length) return null;
  return target;
}

// Stars win over the last session / link for the same control group or value key.
function mergeStarred(base, starred) {
  const on = base.on.filter((k) => !starred.on.some((s) => groupOf(s) === groupOf(k)));
  return { on: [...on, ...starred.on], v: { ...base.v, ...starred.v } };
}

async function applyStarredDefaults() {
  const target = starredTarget();
  if (!target) return;
  await apply(withDefaults(target));
}

async function restoreSettings() {
  const fromLink = STARS_ONLY ? null : readLink();
  const last = STARS_ONLY ? null : readLast();
  const hasLast = last && (last.on?.length || Object.keys(last.v || {}).length);
  // Link or last session first, then starred favorites always override those keys so ★ is the default display.
  let base = fromLink ? { on: [...(fromLink.on || [])], v: { ...(fromLink.v || {}) } }
    : hasLast ? fullTarget(last)
      : null;
  const starred = starredTarget();
  if (base && starred) base = mergeStarred(base, starred);
  else if (starred) base = withDefaults(starred);
  if (base) await apply(STARS_ONLY ? base : withoutNamed(base));
}

// A setting the page's own link names (?story=squeaky, ?shape=rect) was asked for on purpose:
// the last session and the stars fill in everything else, never that.
const NOT_SETTINGS = new Set([PARAM, 'v', 'cb']);
function namedInLink() {
  const q = new URLSearchParams(location.search);
  const keys = new Set();
  for (const x of controls()) {
    const c = x.c;
    const name = c.dataset.set || c.name || (c.id || '').replace(/Select$/, '');
    if (name && !NOT_SETTINGS.has(name) && q.has(name)) keys.add(x.key);
  }
  return keys;
}
function withoutNamed(target) {
  const named = namedInLink();
  if (!named.size) return target;
  return { on: target.on.filter((k) => !named.has(k)), v: Object.fromEntries(Object.entries(target.v).filter(([k]) => !named.has(k))) };
}

let pushing = false;
// Live hub used to wipe local stars on connect. Merge remote with local, then push pending rows up.
async function adoptRemoteDocs(list) {
  const remoteIds = new Set(list.map((d) => d.id));
  const pending = readLocal().filter((d) => isLocalId(d.id) && !remoteIds.has(d.id));
  const byId = new Map();
  for (const d of [...readLocal(), ...docs, ...list]) byId.set(d.id, d);
  for (const d of list) byId.set(d.id, d);
  docs = [...byId.values()];
  writeLocal();
  draw();
  // Every save to the hub calls this again, so only one run may send the waiting rows: otherwise each row is sent many times over.
  if (!db || !pending.length || pushing) return;
  pushing = true;
  try {
    for (const d of pending) {
      try {
        const obj = JSON.parse(d.text);
        const saved = obj.kind === 'star' && list.some((r) => {
          if (r.uid !== db.uid) return false;
          try { const o = JSON.parse(r.text); return o.kind === 'star' && o.key === obj.key && (o.ts || 0) >= (obj.ts || 0); } catch (e) { return false; }
        });
        if (!saved) await db.add(d.text, obj.by || myName());
        docs = docs.filter((x) => x.id !== d.id);
        writeLocal();
      } catch (e) { /* keep local mirror until it lands */ }
    }
  } finally { pushing = false; }
}

// starred options go first in their group (CSS order in grid/flex groups, so the page's DOM is untouched)
function starFirst(c, starred) {
  const group = c.parentElement;
  const display = getComputedStyle(group).display;
  if (/flex|grid/.test(display)) { c.style.order = starred ? '-1' : ''; return; }
  if (starred && group.firstElementChild !== c) {
    const firstPlain = [...group.children].find((n) => !n.classList.contains('sk-starred'));
    group.insertBefore(c, firstPlain || null);
  }
}

function drawStars() {
  for (const old of document.querySelectorAll('.sk-star')) old.remove();
  const byKey = new Map();
  for (const s of stars()) if (s.on) byKey.set(s.key, [...(byKey.get(s.key) || []), s]);
  for (const x of controls()) {
    const list = byKey.get(x.key);
    const host = x.kind === 'value' || x.kind === 'check' ? (x.c.closest('label') || x.c.parentElement) : x.c;
    host.classList.toggle('sk-starred', !!list);
    if (x.kind === 'pick' || x.kind === 'toggle') starFirst(x.c, !!list);
    if (!list) { if (host.dataset.skTitle != null) { host.title = host.dataset.skTitle; delete host.dataset.skTitle; } continue; }
    const badge = el('span', 'sk-star', list.length > 1 ? `★${list.length}` : '★');
    badge.setAttribute('aria-hidden', 'true');
    if (!list.some((s) => s.uid === myUid())) badge.classList.add('is-theirs');
    host.append(badge);
    if (host.dataset.skTitle == null) host.dataset.skTitle = host.title || '';
    host.title = [host.dataset.skTitle || labelOf(x.c), COPY.starredBy(list.map((s) => s.by))].join(' · ');
  }
}

/* ---------- the panel ---------- */

let block = null;
let saving = false;
let toastTimer = 0;

function toast(msg) {
  const t = block?.querySelector('.sk-toast');
  if (!t) return;
  t.textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.textContent = ''; }, TOAST_MS);
}

function buildBlock(rail) {
  const style = el('style');
  style.textContent = CSS;
  document.head.append(style);
  // borrow the rail's own panel and title classes so the block matches each experiment
  const sample = [...rail.children].find((c) => c.matches('section, div') && !c.classList.contains('sk-block'));
  const title = sample?.querySelector('h1, h2, h3');
  block = el('section', `${sample?.className || ''} sk-block`.trim());
  const h = el(title?.tagName.toLowerCase() || 'h2', title?.className || '', COPY.title);
  const who = el('input', 'sk-name');
  who.maxLength = LABEL_MAX; who.placeholder = COPY.namePlaceholder; who.setAttribute('aria-label', COPY.you);
  who.value = lsGet(NAME_KEY) || '';
  who.addEventListener('change', () => lsSet(NAME_KEY, clean(who.value)));
  block.append(h, el('div', 'sk-row sk-presets'), el('div', 'sk-row sk-actions'), el('p', 'sk-note', PRESETS_ON ? COPY.starHint : COPY.starHintNoPresets), who, el('p', 'sk-toast'));
  block.querySelector('.sk-toast').setAttribute('role', 'status');
  rail.prepend(block);
}

function chip(label, onClick) {
  const b = el('button', 'sk-chip');
  b.type = 'button';
  if (label != null) b.append(label);
  b.addEventListener('click', onClick);
  return b;
}

function draw() {
  if (!block) return;
  const box = block.querySelector('.sk-presets');
  // A redraw while someone is typing a preset name must keep that form node, or the typing and focus are lost
  const openForm = saving ? box.querySelector('.sk-form') : null;
  for (const n of [...box.children]) if (n !== openForm) n.remove();
  if (PRESETS_ON) {
    const now = snapshot();
    presets().forEach((p, i) => {
      const b = chip(null, () => apply(withDefaults(p.set)));
      b.append(el('b', null, `S${i + 1}`), p.label);
      b.setAttribute('aria-pressed', String(sameAs(now, p.set)));
      b.title = `${p.label} · ${COPY.savedBy(p.by)}`;
      if (p.uid === myUid()) {
        const x = el('i', 'sk-x', '×');
        x.title = COPY.del(p.label);
        x.addEventListener('click', (e) => { e.stopPropagation(); updateDoc(p.id, { ...strip(p), deleted: true }).catch(() => toast(COPY.saveFail)); });
        b.append(x);
      }
      box.insertBefore(b, openForm);
    });
    if (saving && !openForm) box.append(saveForm());
  }
  const act = block.querySelector('.sk-actions');
  act.replaceChildren();
  if (PRESETS_ON && !saving) act.append(chip(COPY.save, () => { saving = true; draw(); block.querySelector('.sk-form input')?.focus(); }));
  act.append(chip(COPY.link, copyLink), chip(COPY.reset, () => apply(fullTarget(defaults))));
  drawStars();
}

const strip = ({ id, uid, ...rest }) => rest;

// Reset needs every pick listed as wanted-on, and every value, so it can undo anything
const fullTarget = (s) => ({ on: [...s.on], v: { ...s.v } });

function saveForm() {
  const f = el('form', 'sk-form');
  const n = el('input');
  n.maxLength = LABEL_MAX; n.placeholder = COPY.namePh; n.setAttribute('aria-label', COPY.name);
  const who = el('input');
  who.maxLength = LABEL_MAX; who.placeholder = COPY.you; who.setAttribute('aria-label', COPY.you);
  who.value = lsGet(NAME_KEY) || '';
  const ok = chip(COPY.ok, () => {});
  ok.type = 'submit';
  const no = chip(COPY.cancel, () => { saving = false; draw(); });
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const label = clean(n.value);
    if (!label) { toast(COPY.needName); n.focus(); return; }
    const by = clean(who.value) || 'Someone';
    lsSet(NAME_KEY, by);
    try {
      await addDoc({ kind: 'preset', label, by, ts: Date.now(), set: snapshot() }, by);
      saving = false;
      draw();
      toast(db ? COPY.savedTeam : COPY.savedLocal);
    } catch (err) { toast(err.message === 'too big' ? COPY.tooBig : COPY.saveFail); }
  });
  f.append(n, who, ok, no);
  return f;
}

async function copyLink() {
  writeLink();
  const url = shareUrl();
  try { await navigator.clipboard.writeText(url); toast(COPY.copied); } catch (e) { toast(COPY.copyFail); }
}

function afterChange() {
  if (applying) return;
  clearTimeout(linkTimer);
  linkTimer = setTimeout(() => { writeLink(); saveLast(); draw(); }, LINK_DEBOUNCE_MS);
}

/* ---------- start ---------- */

async function findRails() {
  const until = Date.now() + RAIL_WAIT_MS;
  while (Date.now() < until) {
    const found = [...document.querySelectorAll(RAIL_SEL)].filter((r) => !r.parentElement.closest(RAIL_SEL));
    if (found.length && found.some((r) => r.querySelector(CONTROL_SEL))) return found;
    await new Promise((r) => setTimeout(r, RAIL_POLL_MS));
  }
  return [];
}

async function start() {
  rails = await findRails();
  if (!rails.length) return;
  await nextFrame();
  defaults = snapshot();
  docs = readLocal();
  buildBlock(rails.find((r) => r.matches('aside[class*="rail"]')) || rails[0]);
  for (const rail of rails) {
    const fromRail = (e) => { if (!e.target.closest('.sk-block')) afterChange(); };
    rail.addEventListener('click', fromRail);
    rail.addEventListener('input', fromRail);
    rail.addEventListener('change', fromRail);
    let starLock = 0;
    const onStar = (e) => {
      const x = starHitFromEvent(e);
      if (!x) return;
      const now = Date.now();
      if (now - starLock < 400) return;
      starLock = now;
      e.preventDefault();
      e.stopPropagation();
      // Colour inputs open a picker on click; blur so a double-click can star the chosen hex.
      if (x.c.matches?.('input[type="color"]')) x.c.blur();
      toggleStar(x);
    };
    // click.detail === 2 is more reliable than dblclick on colour wheels.
    rail.addEventListener('click', (e) => { if (e.detail === 2) onStar(e); });
    rail.addEventListener('dblclick', onStar);
    rail.addEventListener('contextmenu', onStar);
  }
  draw();
  await restoreSettings();
  connect((list) => {
    adoptRemoteDocs(list).then(() => {
      if (!readLink()) restoreSettings();
    });
  }).then((d) => {
    if (d) db = d;
  }).catch(() => {});
}

// on a real phone: the mockup fills the screen and the settings move to a side drawer (shared/phone-mode)
if (!document.querySelector('script[data-sc-phone]')) {
  const phoneMode = document.createElement('script');
  phoneMode.type = 'module';
  phoneMode.dataset.scPhone = '';
  phoneMode.src = new URL('../phone-mode/phone.js', import.meta.url).href;
  document.head.append(phoneMode);
}

start();
