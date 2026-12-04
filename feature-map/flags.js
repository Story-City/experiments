// Flags (priority, status, owner, decision, note) on tasks and features.
// On the experiments site they are saved in the hub database as append-only entries under one slug;
// the newest entry per key and field wins. Anywhere else they stay in this browser.
const SLUG = 'feature-map';
const LOCAL_KEY = 'feature-map-flags';
const NAME_KEY = 'sc-name';
const LIVE = location.pathname.includes('/experiments/');

let store = null;
let shared = [];
let local = [];

try { local = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]'); } catch (e) { local = []; }

let folded = {};
function fold() {
  folded = {};
  const entries = [...shared, ...(store ? [] : local)].sort((a, b) => a.ts - b.ts);
  for (const e of entries) (folded[e.key] ??= {})[e.field] = e.value;
}
fold();

export function get(key) {
  const f = folded[key] || {};
  const out = {};
  for (const [k, v] of Object.entries(f)) if (v !== '' && v !== null) out[k] = v;
  return out;
}

export async function init(onChange) {
  if (!LIVE) return;
  try {
    store = await import('../hub/store.js');
    const ctx = await store.init();
    if (!ctx?.enabled) { store = null; return; }
    store.watchComments(SLUG, (docs) => {
      shared = docs.map((d) => { try { const v = JSON.parse(d.text); return v.kind === 'flag' ? v : null; } catch (e) { return null; } }).filter(Boolean);
      fold();
      onChange();
    });
  } catch (e) {
    store = null;
  }
}

function myName() {
  try { return localStorage.getItem(NAME_KEY) || 'Someone'; } catch (e) { return 'Someone'; }
}

export function keys(prefix) {
  return Object.keys(folded).filter((k) => k.startsWith(prefix));
}

export function set(key, field, value) {
  return setMany([{ key, field, value }]);
}

// Shows the change at once, then saves; entries in one call share a timestamp order.
export async function setMany(changes) {
  const by = myName();
  const now = Date.now();
  const entries = changes.map((c, i) => ({ kind: 'flag', key: c.key, field: c.field, value: c.value, by, ts: now + i }));
  if (store) {
    const u = store.user();
    shared.push(...entries);
    fold();
    for (const entry of entries) {
      await store.addComment({ slug: SLUG, text: JSON.stringify(entry), url: null, x: null, y: null, sha: null, screenshot: null, author: { uid: u.uid, name: by.slice(0, 60), guest: !u.email } });
    }
    return { shared: true };
  }
  local.push(...entries);
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(local)); } catch (e) { /* this browser keeps it for the session only */ }
  fold();
  return { shared: false };
}
