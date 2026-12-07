// The organised map (V2 onward): one tree of areas and features, and every open task in exactly one feature.
// model.js holds the starting tree; edits made on the map are saved on top of it through flags.js
// (hub database on the live site, this browser anywhere else). V1 (app.js) does not use this file.
//
// For a view (outline.js, board.js, grid.js, tree.js):
//   nodes()                 every area and feature, in order: { id, kind, parent, name, state, places: [placeId],
//                           blurb, src, custom, depth }. kind is 'area' for a top-level node (parent ''),
//                           'feature' for anything inside one; dragging can turn one into the other.
//   node(id) · kids(id)     one node · its children in order ('' = the areas)
//   trail(id)               names from the area down to the node
//   tasks()                 open tasks: { n, title, name (title after renames), status, owners, edited, url, dupe,
//                           home (feature id), place (place id, or '' for no single place), priority,
//                           decision, note, stale }
//   tasksIn(id, deep)       tasks whose home is the node (deep: or anything inside it)
//   stats(id)               { tasks, dupes, decisions, p1, stale, blocked, review } for the node and everything inside
//   STATES · PLACES         the five feature states · the places a feature can show up
//   placeName(id) · dupeName(key) · dupeSize(key)
//   matches(task, q, filter) · FILTERS
//   suggest(text)           { homes: [node], similar: [task] } for a task someone is about to file
//   rename(id, name) · setState(id, state) · setField(id, field, value) · togglePlace(id, placeId)
//   move(id, parentId, beforeId) · addNode(parentId) · removeNode(id) · moveTask(n, featureId)
//   setTask(n, field, value) · setTaskPlace(n, placeId)
//   onChange(cb) · init()   cb runs after every change, local or from someone else

import { PULLED, DUPES, TASKS } from './data.js';
import * as flags from './flags.js';
import { NODES, PLACES as SEED_PLACES, AKA, homeOf, placeOf } from './model.js';

export const STATES = [
  { id: 'live', label: 'Live', hint: 'In the app today' },
  { id: 'building', label: 'Building', hint: 'Being built or about to ship' },
  { id: 'designed', label: 'Designed', hint: 'Mocked up or prototyped, not built' },
  { id: 'idea', label: 'Idea', hint: 'Talked about, nothing drawn yet' },
  { id: 'parked', label: 'Parked', hint: 'Not right now. Kept here so nobody files it again' },
];
export const PLACES = SEED_PLACES;
export const INBOX = 'inbox';
const INBOX_NODE = { id: INBOX, kind: 'area', parent: '', name: 'Needs a home', state: '', places: [], blurb: 'New tasks nobody has put under a feature yet. Drag each one to its feature.', src: '' };

const STALE_DAYS = 30;
const DAY_MS = 86400000;
const ORDER_STEP = 1000;
const MAX_DEPTH = 8;
const NEW_NAME = 'New feature';
const TOP = '/';
const NO_PLACE = '-';
const SIMILAR_WORDS = 2;
const PARTIAL_SLACK = 0.4;
const NAME_WEIGHT = 2;
const TASK_WEIGHT = 0.5;
const DECIDE_RE = /^(decide|decision|confirm|pick|settle|should)\b|\bdecide\b|\bdecision needed\b|keep or drop/i;
const key = (id) => `m:${id}`;
const taskKey = (n) => `task:${n}`;
export const pulledMs = Date.parse(PULLED);

const seedOrder = new Map(NODES.map((n, i) => [n.id, (i + 1) * ORDER_STEP]));
const seedById = new Map(NODES.map((n) => [n.id, n]));

let cache = null;
const listeners = new Set();
const changed = () => { cache = null; listeners.forEach((cb) => cb()); };
export const onChange = (cb) => { listeners.add(cb); return () => listeners.delete(cb); };
export const init = () => flags.init(changed);

function build() {
  const list = NODES.map((n) => ({ ...n }));
  for (const k of flags.keys('m:')) {
    const id = k.slice(2);
    const f = flags.get(k);
    if (!seedById.has(id) && f.created) list.push({ id, parent: '', name: NEW_NAME, state: 'idea', places: [], blurb: '', src: '', custom: true, created: f.created });
  }
  const byId = new Map(list.map((n) => [n.id, n]));
  for (const n of list) {
    const f = flags.get(key(n.id));
    n.seedName = n.name;
    if (f.name) n.name = f.name;
    if (f.state) n.state = f.state;
    if (Array.isArray(f.places)) n.places = f.places.filter((p) => PLACES.some((x) => x.id === p));
    if (f.parent === TOP) n.parent = ''; else if (f.parent && byId.has(f.parent)) n.parent = f.parent;
    n.order = f.order ?? seedOrder.get(n.id) ?? n.created;
    n.note = f.note || '';
    n.owner = f.owner || '';
    n.priority = f.priority || '';
    n.decision = !!f.decision;
  }
  // A node whose parent chain loops, or runs too deep, goes back to the top of its area list.
  for (const n of list) {
    let up = n.parent;
    for (let i = 0; up && i <= MAX_DEPTH; i++) { if (up === n.id || i === MAX_DEPTH) { n.parent = ''; break; } up = byId.get(up)?.parent; }
  }
  for (const n of list) n.kind = n.parent ? 'feature' : 'area';
  const children = new Map();
  for (const n of list) { if (!children.has(n.parent)) children.set(n.parent, []); children.get(n.parent).push(n); }
  children.forEach((arr) => arr.sort((a, b) => a.order - b.order));
  const ordered = [];
  const walk = (parent, depth) => { for (const n of children.get(parent) || []) { n.depth = depth; ordered.push(n); walk(n.id, depth + 1); } };
  walk('', 0);

  const taskList = TASKS.map((t) => {
    const f = flags.get(taskKey(t.n));
    const seedHome = homeOf(t);
    const home = f.m && byId.has(f.m) ? f.m : byId.has(seedHome) ? seedHome : INBOX;
    return {
      ...t, home, seedHome, name: f.title || t.title || '(untitled)',
      place: f.place !== undefined ? (f.place === NO_PLACE ? '' : f.place) : placeOf(t),
      priority: f.priority || '', decision: f.decision ?? DECIDE_RE.test(t.title || ''), note: f.note || '',
      stale: pulledMs - Date.parse(t.edited) > STALE_DAYS * DAY_MS,
    };
  });
  if (taskList.some((t) => t.home === INBOX)) {
    const inbox = { ...INBOX_NODE, depth: 0, order: Infinity, seedName: INBOX_NODE.name };
    ordered.push(inbox); byId.set(INBOX, inbox); children.get('')?.push(inbox);
  }
  const byHome = new Map();
  for (const t of taskList) { if (!byHome.has(t.home)) byHome.set(t.home, []); byHome.get(t.home).push(t); }
  const dupeSizes = {};
  for (const t of taskList) if (t.dupe) dupeSizes[t.dupe] = (dupeSizes[t.dupe] || 0) + 1;
  return { ordered, byId, children, taskList, byHome, dupeSizes };
}
const data = () => (cache ??= build());

export const nodes = () => data().ordered;
export const node = (id) => data().byId.get(id);
export const kids = (id) => data().children.get(id) || [];
export const tasks = () => data().taskList;
export const placeName = (id) => PLACES.find((p) => p.id === id)?.name || id;
export const dupeName = (d) => flags.get(`dupe:${d}`).name || DUPES[d] || d;
export const dupeSize = (d) => data().dupeSizes[d] || 0;
export const stateOf = (id) => STATES.find((s) => s.id === id);

export function trail(id) {
  const out = [];
  for (let n = node(id), i = 0; n && i <= MAX_DEPTH; n = node(n.parent), i++) out.unshift(n.name);
  return out;
}
export function inside(id, ancestor) {
  for (let n = node(id), i = 0; n && i <= MAX_DEPTH; n = node(n.parent), i++) if (n.parent === ancestor) return true;
  return false;
}
export function areaOf(id) {
  let n = node(id);
  for (let i = 0; n && n.parent && i <= MAX_DEPTH; i++) n = node(n.parent);
  return n;
}
export function tasksIn(id, deep = true) {
  const own = data().byHome.get(id) || [];
  return deep ? own.concat(...kids(id).map((c) => tasksIn(c.id, true))) : own;
}
export function stats(id) {
  const list = tasksIn(id, true);
  return {
    tasks: list.length, dupes: list.filter((t) => t.dupe).length, decisions: list.filter((t) => t.decision).length,
    p1: list.filter((t) => t.priority === 'p1').length, stale: list.filter((t) => t.stale).length,
    blocked: list.filter((t) => t.status === 'Blocked').length, review: list.filter((t) => t.status === 'Ready for Review').length,
  };
}

export const FILTERS = [
  ['all', 'All', () => true],
  ['p1', 'P1', (t) => t.priority === 'p1'],
  ['decision', 'Decisions', (t) => t.decision],
  ['dupe', 'Likely duplicates', (t) => !!t.dupe],
  ['stale', 'Stale', (t) => t.stale],
  ['blocked', 'Blocked', (t) => t.status === 'Blocked'],
  ['review', 'Ready for review', (t) => t.status === 'Ready for Review'],
];
export function matches(t, q, filter = 'all') {
  if (!(FILTERS.find((f) => f[0] === filter) || FILTERS[0])[2](t)) return false;
  const words = (q || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = [t.name, t.title, `nsc-${t.n}`, trail(t.home).join(' '), t.dupe ? dupeName(t.dupe) : '', t.owners.join(' ')].join(' ').toLowerCase();
  return words.every((w) => hay.includes(w));
}
// For the "File a task" box: where a new task probably belongs, and the open tasks most like it.
const STOP = new Set('a an and are as at be but by can do for from how if in into is it its of on or should so that the their then there this to we what when where which who why will with you your new add make design review decide task'.split(' '));
const STEM_MIN = 4;
const words = (s) => (s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w)).map((w) => w.replace(/(ing|ed|es|s)$/, (m) => (w.length - m.length >= STEM_MIN ? '' : m)));
const overlap = (qs, text) => { const ts = new Set(words(text)); return qs.reduce((s, w) => s + (ts.has(w) ? 1 : [...ts].some((t) => t.length >= STEM_MIN && w.length >= STEM_MIN && (t.startsWith(w) || w.startsWith(t))) ? 0.6 : 0), 0); };
export function suggest(text, maxHomes = 3, maxTasks = 6) {
  const qs = [...new Set(words(text))];
  if (!qs.length) return { homes: [], similar: [] };
  const need = Math.min(SIMILAR_WORDS, qs.length) - PARTIAL_SLACK;
  const taskScores = tasks().map((t) => ({ t, score: overlap(qs, t.name) })).filter((x) => x.score >= need);
  const homeScore = new Map();
  for (const n of nodes()) {
    if (n.kind !== 'feature') continue;
    const own = overlap(qs, `${n.name} ${n.seedName}`) * NAME_WEIGHT + overlap(qs, `${n.blurb} ${AKA[n.id] || ''}`);
    const viaTasks = taskScores.filter((x) => x.t.home === n.id).reduce((s, x) => s + x.score, 0) * TASK_WEIGHT;
    if (own + viaTasks > 0) homeScore.set(n.id, own + viaTasks);
  }
  return {
    homes: [...homeScore].sort((a, b) => b[1] - a[1]).slice(0, maxHomes).map(([id]) => node(id)),
    similar: taskScores.sort((a, b) => b.score - a.score).slice(0, maxTasks).map((x) => x.t),
  };
}

export function nodeMatches(n, q) {
  const words = (q || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return false;
  const hay = `${n.name} ${n.seedName} ${n.blurb || ''} ${AKA[n.id] || ''}`.toLowerCase();
  return words.every((w) => hay.includes(w));
}

// ---------- changes (each returns { shared, undo } once saved) ----------

async function save(changes) {
  const undoList = changes.map((c) => ({ ...c, value: flags.get(c.key)[c.field] ?? '' }));
  const res = await flags.setMany(changes);
  changed();
  return { shared: res.shared, undo: async () => { await flags.setMany(undoList); changed(); } };
}
export const setField = (id, field, value) => save([{ key: key(id), field, value }]);
export const rename = (id, name) => setField(id, 'name', !name || name === seedById.get(id)?.name ? '' : name);
export const setState = (id, state) => setField(id, 'state', state === seedById.get(id)?.state ? '' : state);
export const setTask = (n, field, value) => save([{ key: taskKey(n), field, value }]);
export function togglePlace(id, placeId) {
  const cur = node(id).places;
  return setField(id, 'places', cur.includes(placeId) ? cur.filter((p) => p !== placeId) : [...cur, placeId]);
}
export const setTaskPlace = (n, placeId) => setTask(n, 'place', placeId || NO_PLACE);
export function moveTask(n, featureId) {
  const t = tasks().find((x) => x.n === n);
  return setTask(n, 'm', featureId === t.seedHome ? '' : featureId);
}
// parentId '' is the top level (the node becomes an area).
export const canMove = (id, parentId) => {
  if (!node(id) || id === INBOX || parentId === INBOX || id === parentId) return false;
  return parentId === '' || (!!node(parentId) && !inside(parentId, id));
};
// Puts a node inside parentId, just before beforeId (or last when beforeId is null).
export function move(id, parentId, beforeId = null) {
  const n = node(id);
  const sibs = kids(parentId).filter((s) => s.id !== id && s.id !== INBOX);
  const at = beforeId ? sibs.findIndex((s) => s.id === beforeId) : -1;
  const prev = at === -1 ? sibs[sibs.length - 1] : sibs[at - 1];
  const next = at === -1 ? null : sibs[at];
  const order = prev && next ? (prev.order + next.order) / 2 : prev ? prev.order + ORDER_STEP : next ? next.order - ORDER_STEP : ORDER_STEP;
  const changes = [{ key: key(id), field: 'order', value: order }];
  if (n.parent !== parentId) changes.unshift({ key: key(id), field: 'parent', value: parentId || (seedById.get(id)?.parent ? TOP : '') });
  return save(changes);
}
export async function addNode(parentId) {
  const id = `x${Date.now().toString(36)}`;
  const last = kids(parentId).filter((s) => s.id !== INBOX).pop();
  const res = await save([
    { key: key(id), field: 'created', value: Date.now() },
    ...(parentId ? [{ key: key(id), field: 'parent', value: parentId }] : []),
    { key: key(id), field: 'order', value: (last?.order ?? 0) + ORDER_STEP },
  ]);
  return { ...res, id };
}
// Only features made on the map can be removed; anything inside goes back where it started.
export const removeNode = (id) => (node(id)?.custom ? save([{ key: key(id), field: 'created', value: '' }]) : null);
