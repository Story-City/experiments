import { PULLED, PAGES, FEATURES, DUPES, TASKS } from './data.js';
import * as flags from './flags.js';

const TASKS_DB = 'https://app.notion.com/p/e1c023b184634af59c41ac0f74be1ab1';
const STALE_DAYS = 30;
const DAY_MS = 86400000;
const PHONE_MAX = 700;
const SIZES = {
  wide: { left: 16, gap: 28, root: 156, section: 240, sub: 260, link: 260, task: 470 },
  phone: { left: 12, gap: 16, root: 124, section: 186, sub: 200, link: 200, task: 330 },
};
const sizes = () => SIZES[innerWidth <= PHONE_MAX ? 'phone' : 'wide'];
const ROW_H = { group: 44, groupFlagged: 62, leaf: 34 };
const GAP = 8;
const PAD = 24;
const BRANCH = ['#7c5cff', '#ff7a59', '#22a7f0', '#f5b400', '#2fbf71', '#ff5c8a', '#00b8a9', '#9b6bff', '#ff9f1c', '#3d7bfd', '#e05cd6', '#5bbf3a', '#8a8f98', '#c97b3d'];
const PRIORITIES = [['p1', 'P1 · Now'], ['p2', 'P2 · Next'], ['p3', 'P3 · Later']];
const FEATURE_STATUSES = ['Idea', 'Planned', 'In design', 'In development', 'Live'];
const DECIDE_RE = /^(decide|decision|confirm|pick|settle|should)\b|\bdecide\b|\bdecision needed\b|keep or drop/i;
const STATUS_CLASS = { 'In progress': 'st-progress', 'Ready for Review': 'st-review', Blocked: 'st-blocked', Backlog: 'st-todo', 'Ready to Start': 'st-todo' };
const DOUBLE_TAP_MS = 260;
const MAX_TEXT = 200;
const ROOT_NAME = 'Story City app';
const MAP_TITLE = 'Feature map';
const UNTITLED = 'Untitled section';
const NEW_SECTION = { page: 'New page', feature: 'New feature' };
const DRAG_START_PX = 6;
const LONG_PRESS_MS = 380;
const TOUCH_SLOP_PX = 10;
const SPRING_OPEN_MS = 650;
const EDGE_PX = 48;
const SIDE_EDGE_PX = 20;
const EDGE_SPEED = 14;
const TOAST_MS = 2600;
const UNDO_TOAST_MS = 7000;
const MAX_NEST = 12;

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

const pulledMs = Date.parse(PULLED);
const params = new URLSearchParams(location.search);
const state = {
  view: params.get('view') === 'feature' ? 'feature' : 'page',
  q: params.get('q') || '',
  filter: params.get('f') || 'all',
  open: new Set(),
  selected: null,
};
const kinds = () => (state.view === 'page' ? ['page', 'feature'] : ['feature', 'page']);

const dupeCount = {};
for (const t of TASKS) if (t.dupe) dupeCount[t.dupe] = (dupeCount[t.dupe] || 0) + 1;

// ---------- sections: the built-in pages and features, plus ones made on the map ----------

const BASE = { page: PAGES, feature: FEATURES };
const isCustom = (kind, k) => !BASE[kind][k] && !!flags.get(`${kind}:${k}`).created;
const exists = (kind, k) => !!BASE[kind][k] || isCustom(kind, k);

function sections(kind) {
  const custom = flags.keys(`${kind}:`).map((key) => key.slice(kind.length + 1)).filter((k) => isCustom(kind, k));
  custom.sort((a, b) => flags.get(`${kind}:${a}`).created - flags.get(`${kind}:${b}`).created);
  return [...Object.keys(BASE[kind]), ...custom];
}

function parentOf(kind, k) {
  const p = flags.get(`${kind}:${k}`).parent;
  if (!p || !exists(kind, p)) return '';
  let up = p;
  for (let i = 0; i < MAX_NEST && up; i++) {
    if (up === k) return '';
    const next = flags.get(`${kind}:${up}`).parent;
    up = next && exists(kind, next) ? next : '';
  }
  return p;
}
const isInside = (kind, k, ancestor) => { for (let p = parentOf(kind, k), i = 0; p && i < MAX_NEST; p = parentOf(kind, p), i++) if (p === ancestor) return true; return false; };
const topOf = (kind, k) => { let top = k; for (let p = parentOf(kind, k), i = 0; p && i < MAX_NEST; p = parentOf(kind, p), i++) top = p; return top; };

// A link shows another section inside this one without moving or copying it.
function linksOf(kind, k) {
  const v = flags.get(`${kind}:${k}`).links;
  return Array.isArray(v) ? v.filter((r) => { const [lk, lkey] = r.split(':'); return BASE[lk] && exists(lk, lkey); }) : [];
}
const countOf = (kind, k) => TASKS.filter((t) => t[kind] === k || isInside(kind, t[kind], k)).length;

function applyMoves() {
  for (const t of TASKS) {
    t.page0 ??= t.page;
    t.feature0 ??= t.feature;
    const f = flags.get(`task:${t.n}`);
    t.page = f.page && exists('page', f.page) ? f.page : t.page0;
    t.feature = f.feature && exists('feature', f.feature) ? f.feature : t.feature0;
  }
}

const renamed = (key, field, original) => flags.get(key)[field] || original;
const nameOf = (kind, k) => renamed(`${kind}:${k}`, 'name', BASE[kind][k] || UNTITLED);
const pageName = (k) => nameOf('page', k);
const featName = (k) => nameOf('feature', k);
const dupeName = (d) => renamed(`dupe:${d}`, 'name', DUPES[d]);
const taskTitle = (t) => renamed(`task:${t.n}`, 'title', t.title || '(untitled)');
const groupEdit = (kind, k, after) => ({ key: `${kind}:${k}`, field: 'name', original: BASE[kind][k], custom: isCustom(kind, k), after });
const taskEdit = (t, after) => ({ key: `task:${t.n}`, field: 'title', original: t.title, after });
const dupeEdit = (d, after) => ({ key: `dupe:${d}`, field: 'name', original: DUPES[d], after });

const isStale = (t) => pulledMs - Date.parse(t.edited) > STALE_DAYS * DAY_MS;
const taskFlags = (t) => {
  const f = flags.get(`task:${t.n}`);
  return { priority: f.priority || '', decision: f.decision ?? DECIDE_RE.test(t.title), note: f.note || '' };
};
const featureFlags = (k) => {
  const f = flags.get(`feature:${k}`);
  return { priority: f.priority || '', status: f.status || '', owner: f.owner || '', decision: !!f.decision, note: f.note || '' };
};

const FILTERS = [
  ['all', 'All', () => true],
  ['p1', 'P1', (t) => taskFlags(t).priority === 'p1' || featureFlags(t.feature).priority === 'p1'],
  ['decision', 'Decisions', (t) => taskFlags(t).decision],
  ['dupe', 'Likely duplicates', (t) => !!t.dupe],
  ['stale', 'Stale', isStale],
  ['blocked', 'Blocked', (t) => t.status === 'Blocked'],
  ['review', 'Ready for review', (t) => t.status === 'Ready for Review'],
];

function matches(t) {
  const pass = (FILTERS.find((f) => f[0] === state.filter) || FILTERS[0])[2](t);
  if (!pass) return false;
  const q = state.q.trim().toLowerCase();
  if (!q) return true;
  const hay = [taskTitle(t), t.title, `nsc-${t.n}`, String(t.n), pageName(t.page), featName(t.feature), t.dupe ? `${dupeName(t.dupe)} ${DUPES[t.dupe]}` : '', t.owners.join(' ')].join(' ').toLowerCase();
  return q.split(/\s+/).every((w) => hay.includes(w));
}
const narrowing = () => state.filter !== 'all' || state.q.trim() !== '';

// Sections nest (a page inside a page); each section then lists its own tasks grouped by the other kind.
function tree() {
  applyMoves();
  const [k1, k2] = kinds();
  const shown = TASKS.filter(matches);
  const kids = {};
  for (const k of sections(k1)) (kids[parentOf(k1, k)] ??= []).push(k);
  const otherKeys = sections(k2);
  const build = (k, depth, colour) => {
    const id = `${k1}:${k}`;
    const nested = (kids[k] || []).map((c) => build(c, depth + 1, colour)).filter(Boolean);
    const own = shown.filter((t) => t[k1] === k);
    const count = own.length + nested.reduce((s, n) => s + n.count, 0);
    if (!count && narrowing()) return null;
    const n = { id, depth, type: 'section', kind: k1, key: k, label: nameOf(k1, k), edit: groupEdit(k1, k), count, colour, children: nested };
    for (const ref of linksOf(k1, k)) {
      const [lk, lkey] = ref.split(':');
      n.children.push({ id: `${id}/link:${ref}`, depth: depth + 1, type: 'link', ref, kind: lk, key: lkey, host: { kind: k1, key: k }, label: nameOf(lk, lkey), edit: groupEdit(lk, lkey), count: countOf(lk, lkey), colour, children: [] });
    }
    for (const o of otherKeys) {
      const inO = own.filter((t) => t[k2] === o);
      if (!inO.length) continue;
      const sid = `${id}/${o}`;
      n.children.push({
        id: sid, depth: depth + 1, type: 'sub', kind: k2, key: o, label: nameOf(k2, o), edit: groupEdit(k2, o), count: inO.length, colour,
        page: k1 === 'page' ? k : o, feature: k1 === 'feature' ? k : o,
        children: inO.map((t) => ({ id: `${sid}/t${t.n}`, depth: depth + 2, type: 'task', task: t, edit: taskEdit(t), colour, children: [] })),
      });
    }
    return n;
  };
  const root = { id: 'root', depth: 0, type: 'root', label: renamed('map:root', 'name', ROOT_NAME), children: [], edit: { key: 'map:root', field: 'name', original: ROOT_NAME } };
  root.children = (kids[''] || []).map((k, i) => build(k, 1, BRANCH[i % BRANCH.length])).filter(Boolean);
  root.count = shown.length;
  return root;
}

const isOpen = (n) => n.type === 'root' || state.open.has(n.id) || (narrowing() && n.type !== 'task' && n.type !== 'link');

function layout(root) {
  let cursor = PAD;
  const s = sizes();
  const place = (n, x) => {
    n.x = x;
    n.w = s[n.type];
    n.h = n.type === 'task' ? ROW_H.leaf : hasFeatureFlags(n) ? ROW_H.groupFlagged : ROW_H.group;
    const kids = isOpen(n) ? n.children : [];
    if (kids.length) {
      kids.forEach((c) => place(c, x + n.w + s.gap));
      n.y = (kids[0].y + kids[kids.length - 1].y + kids[kids.length - 1].h) / 2 - n.h / 2;
    } else {
      n.y = cursor;
      cursor += n.h + GAP;
    }
    n.visibleKids = kids;
  };
  place(root, s.left);
  return cursor + PAD;
}

function chip(cls, text, title) {
  const c = el('span', `chip ${cls}`, text);
  if (title) c.title = title;
  return c;
}

function hasFeatureFlags(n) {
  if (n.kind !== 'feature') return false;
  const f = featureFlags(n.key);
  return !!(f.priority || f.status || f.decision || f.owner);
}

function featureChips(key, box) {
  const f = featureFlags(key);
  if (f.priority) box.append(chip(`pri-${f.priority}`, f.priority.toUpperCase()));
  if (f.status) box.append(chip('fstatus', f.status));
  if (f.decision) box.append(chip('decide', 'Decision'));
  if (f.owner) box.append(chip('owner', f.owner));
}

const NODE_CLASS = { root: 'd0', section: 'd1', sub: 'd2', link: 'd2 link', task: 'd3' };
const nodeOf = new WeakMap();
const DRAG_HINT = 'Drag to move · double-click to rename';

function nodeEl(n) {
  const b = el('button', `node ${NODE_CLASS[n.type]}`);
  b.type = 'button';
  b.dataset.id = n.id;
  b.style.cssText = `left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px;--c:${n.colour || 'var(--ink)'}`;
  nodeOf.set(b, n);
  if (n.type !== 'root') b.addEventListener('pointerdown', (e) => pressStart(e, b, n));
  if (n.type === 'task') {
    const t = n.task;
    const f = taskFlags(t);
    b.classList.toggle('sel', state.selected === `task:${t.n}`);
    b.append(el('span', `dot ${STATUS_CLASS[t.status] || 'st-todo'}`), el('span', 'nsc', String(t.n)), el('span', 'label', taskTitle(t)));
    const chips = el('span', 'chips');
    if (f.priority) chips.append(chip(`pri-${f.priority}`, f.priority.toUpperCase()));
    if (f.decision) chips.append(chip('decide', 'Decision'));
    if (isStale(t)) chips.append(chip('stale', 'Stale', `Last edited ${t.edited}`));
    if (t.dupe) chips.append(chip('dupe', `${dupeCount[t.dupe] - 1} similar`, `Likely duplicates: ${dupeName(t.dupe)}`));
    b.append(chips);
    b.title = `NSC-${t.n} ${taskTitle(t)}\n${t.status}${t.owners.length ? ' · ' + t.owners.join(', ') : ''}\n${DRAG_HINT}`;
    onTap(b, n, () => openTask(t, n.colour));
    return b;
  }
  const row1 = el('span', 'row1');
  row1.append(el('span', 'label', n.label));
  b.append(row1);
  if (hasFeatureFlags(n)) {
    const chips = el('span', 'chips');
    featureChips(n.key, chips);
    b.classList.add('flagged');
    b.append(chips);
  }
  if (n.type === 'root') {
    b.append(el('span', 'rootsub', `${n.count} open tasks`));
    b.title = 'Double-click to rename · drop a section here to take it out of its parent';
    onTap(b, n, () => {});
    return b;
  }
  if (n.type === 'link') {
    row1.prepend(el('span', 'link-ico', '↗'));
    row1.append(el('span', 'count', String(n.count)));
    const x = el('span', 'unlink', '×');
    x.title = 'Remove this link (the main item stays)';
    x.addEventListener('click', (e) => { e.stopPropagation(); applyDrop(n, null, { unlink: true }); });
    row1.append(x);
    b.title = `Link to ${n.label}: tap to go to the main item · drag to move the link`;
    onTap(b, n, () => follow(n.kind, n.key));
    return b;
  }
  if (n.type === 'section' && n.depth > 1) b.classList.add('nested');
  row1.append(el('span', 'count', String(n.count)));
  b.classList.add(isOpen(n) ? 'open' : 'shut');
  b.setAttribute('aria-expanded', String(isOpen(n)));
  b.title = DRAG_HINT;
  onTap(b, n, (e) => {
    if (n.kind === 'feature' && e.target.closest('.chips')) { openFeature(n); return; }
    if (state.open.has(n.id)) state.open.delete(n.id); else state.open.add(n.id);
    state.focus = n.id;
    render();
  });
  if (n.kind === 'feature') {
    const info = el('span', 'info', '⋯');
    info.title = 'Flags and new task';
    info.addEventListener('click', (e) => { e.stopPropagation(); openFeature(n); });
    row1.append(info);
  }
  row1.append(el('span', 'chev'));
  return b;
}

// One tap runs the node's action after a short wait; a second tap on the same node within that
// wait renames it instead. Native dblclick can't be used: the first click re-renders the map.
let lastTap = { id: null, at: 0 };
let tapTimer;
function onTap(b, n, action) {
  b.addEventListener('click', (e) => {
    const now = Date.now();
    clearTimeout(tapTimer);
    if (lastTap.id === n.id && now - lastTap.at < DOUBLE_TAP_MS) {
      lastTap = { id: null, at: 0 };
      startEdit(b.querySelector('.label'), { ...n.edit, after: render });
      return;
    }
    lastTap = { id: n.id, at: now };
    tapTimer = setTimeout(() => action(e), DOUBLE_TAP_MS);
  });
}

function editable(node, ed) {
  node.classList.add('editable');
  node.title = 'Double-click to rename';
  let last = 0;
  node.addEventListener('click', (e) => {
    const now = Date.now();
    if (now - last < DOUBLE_TAP_MS * 2) { e.preventDefault(); last = 0; startEdit(node, ed); } else last = now;
  });
  return node;
}

function startEdit(anchor, ed) {
  if (!anchor || document.querySelector('.edit')) return;
  const current = anchor.textContent;
  const r = anchor.getBoundingClientRect();
  const left = Math.max(8, r.left - 6);
  const width = Math.min(Math.max(r.width + 12, 220), innerWidth - left - 8);
  const inp = Object.assign(el('input', 'edit'), { value: current, maxLength: MAX_TEXT, type: 'text' });
  inp.style.cssText = `left:${left}px;top:${r.top + r.height / 2}px;width:${width}px`;
  inp.setAttribute('aria-label', 'Rename');
  document.body.append(inp);
  inp.focus();
  inp.select();
  let done = false;
  const finish = (save) => {
    if (done) return;
    done = true;
    const v = inp.value.trim();
    inp.remove();
    if (!save || v === current) return;
    if (!v && ed.custom) { removeSection(ed.key); return; }
    const value = !v || v === ed.original ? '' : v;
    flags.set(ed.key, ed.field, value).then((res) => {
      toast(value ? `Renamed ${res.shared ? 'for everyone' : 'in this browser only'}. Notion is unchanged.` : 'Back to the original name.');
      (ed.after || render)();
    });
  };
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); finish(true); }
    if (e.key === 'Escape') { e.stopPropagation(); finish(false); }
  });
  inp.addEventListener('blur', () => finish(true));
}

// ---------- moving things: drag a task, a group of tasks or a section onto another node ----------

const tasksOf = (n) => (n.type === 'task' ? [n.task] : n.children.map((c) => c.task));

// Where a dropped task lands: dropping on a task or sub-group takes its page and feature;
// dropping on a section changes only that section's kind.
function placementFor(target) {
  if (target.type === 'task') return { page: target.task.page, feature: target.task.feature };
  if (target.type === 'sub') return { page: target.page, feature: target.feature };
  if (target.type === 'section') return { [target.kind]: target.key };
  return null;
}

function linkPlan(drag, target) {
  if (!target || target.type !== 'section' || !['section', 'sub', 'link'].includes(drag.type)) return null;
  const ref = `${drag.kind}:${drag.key}`;
  if (ref === `${target.kind}:${target.key}` || linksOf(target.kind, target.key).includes(ref)) return null;
  return { link: ref, target };
}

function dropPlan(drag, target) {
  if (!target || target.id === drag.id) return null;
  if (drag.type === 'link') {
    if (target.type === 'root') return { unlink: true };
    const lp = linkPlan(drag, target);
    return lp && { ...lp, relink: true };
  }
  if (drag.type === 'section') {
    if (target.type === 'root') return parentOf(drag.kind, drag.key) ? { nest: '' } : null;
    if (target.type === 'task' || target.kind !== drag.kind || target.key === drag.key) return null;
    if (isInside(drag.kind, target.key, drag.key) || parentOf(drag.kind, drag.key) === target.key) return null;
    return { nest: target.key };
  }
  const to = placementFor(target);
  if (!to) return null;
  const moving = tasksOf(drag).filter((t) => Object.entries(to).some(([k, v]) => t[k] !== v));
  return moving.length ? { to, moving } : null;
}

function describe(drag, target, plan) {
  if (plan.unlink) return `Removed the link to ${drag.label}`;
  if (plan.link) return `${plan.relink ? 'Moved the link to' : 'Linked'} ${drag.label} ${plan.relink ? 'into' : 'in'} ${target.label}`;
  if (plan.nest === '') return `Moved ${drag.label} back to the top level`;
  if (plan.nest) return `Put ${drag.label} inside ${target.label ?? target.task?.title}`;
  const where = Object.entries(plan.to).map(([k, v]) => nameOf(k, v)).join(' › ');
  return plan.moving.length === 1 ? `Moved NSC-${plan.moving[0].n} to ${where}` : `Moved ${plan.moving.length} tasks to ${where}`;
}

async function applyDrop(drag, target, plan) {
  let changes;
  if (plan.unlink || plan.link) {
    changes = [];
    if (drag.type === 'link') {
      const { kind, key } = drag.host;
      changes.push({ key: `${kind}:${key}`, field: 'links', value: linksOf(kind, key).filter((r) => r !== drag.ref) });
    }
    if (plan.link) {
      changes.push({ key: `${target.kind}:${target.key}`, field: 'links', value: [...linksOf(target.kind, target.key), plan.link] });
      state.open.add(target.id);
    }
  } else if ('nest' in plan) {
    changes = [{ key: `${drag.kind}:${drag.key}`, field: 'parent', value: plan.nest }];
    if (plan.nest) state.open.add(`${drag.kind}:${plan.nest}`);
    state.focus = `${drag.kind}:${drag.key}`;
  } else {
    changes = [];
    for (const t of plan.moving) {
      for (const [k, v] of Object.entries(plan.to)) {
        if (t[k] !== v) changes.push({ key: `task:${t.n}`, field: k, value: v === t[`${k}0`] ? '' : v });
      }
    }
    const [k1] = kinds();
    const home = plan.to[k1] ?? plan.moving[0][k1];
    for (let p = home, i = 0; p && i < MAX_NEST; p = parentOf(k1, p), i++) state.open.add(`${k1}:${p}`);
    if (plan.to[kinds()[1]] || drag.type === 'task') state.open.add(`${k1}:${home}/${plan.to[kinds()[1]] ?? plan.moving[0][kinds()[1]]}`);
  }
  const undo = changes.map((c) => ({ ...c, value: flags.get(c.key)[c.field] ?? '' }));
  const res = await flags.setMany(changes);
  render();
  toast(`${describe(drag, target, plan)}${res.shared ? '' : ' (this browser only)'}.`, { label: 'Undo', run: async () => { await flags.setMany(undo); render(); toast('Undone.'); } });
}

let press = null;
let drag = null;
let swallowClickUntil = 0;

function pressStart(e, b, n) {
  if (e.button !== 0 || document.querySelector('.edit')) return;
  press = { x: e.clientX, y: e.clientY, b, n, touch: e.pointerType !== 'mouse', timer: null };
  if (press.touch) press.timer = setTimeout(() => { if (press) beginDrag(press.x, press.y); }, LONG_PRESS_MS);
  addEventListener('pointermove', pressMove);
  addEventListener('pointerup', pressEnd);
  addEventListener('pointercancel', pressCancel);
}

function pressMove(e) {
  if (drag) { dragMove(e.clientX, e.clientY); return; }
  if (!press) return;
  const dist = Math.hypot(e.clientX - press.x, e.clientY - press.y);
  if (press.touch) { if (dist > TOUCH_SLOP_PX) pressCancel(); return; }
  if (dist > DRAG_START_PX) { beginDrag(press.x, press.y); dragMove(e.clientX, e.clientY); }
}

function beginDrag(x, y) {
  const { b, n } = press;
  clearTimeout(press.timer);
  const r = b.getBoundingClientRect();
  const ghost = b.cloneNode(true);
  ghost.classList.add('ghost');
  ghost.style.cssText = `${b.style.cssText};left:0;top:0;width:${r.width}px;height:${r.height}px`;
  document.body.append(ghost);
  b.classList.add('dragging');
  document.body.classList.add('is-dragging');
  drag = { n, ghost, dx: x - r.left, dy: y - r.top, x, y, over: null, overEl: null, springTimer: null, scrollTimer: setInterval(edgeScroll, 16) };
  clearTimeout(tapTimer);
  dragMove(x, y);
}

function dragMove(x, y) {
  drag.x = x;
  drag.y = y;
  drag.ghost.style.transform = `translate(${x - drag.dx}px, ${y - drag.dy}px)`;
  const hit = document.elementFromPoint(x, y)?.closest('.node:not(.ghost)');
  const target = hit ? nodeOf.get(hit) : null;
  const plan = target ? dropPlan(drag.n, target) : null;
  const link = target && drag.n.type !== 'link' ? linkPlan(drag.n, target) : null;
  if (hit !== drag.overEl) {
    drag.overEl?.classList.remove('drop-ok', 'drop-no');
    clearTimeout(drag.springTimer);
    drag.overEl = hit;
    if (hit && hit.dataset.id !== drag.n.id) hit.classList.add(plan || link ? 'drop-ok' : 'drop-no');
    if (target && target.type !== 'task' && target.type !== 'root' && !isOpen(target)) {
      drag.springTimer = setTimeout(() => { state.open.add(target.id); render(); drag && dragMove(drag.x, drag.y); }, SPRING_OPEN_MS);
    }
  }
  drag.over = plan || link ? { target, plan, link } : null;
}

// A section or group dropped on a section can either move there or show there as a link.
function dropMenu(x, y, drag, over) {
  closeDropMenu();
  const m = el('div', 'dropmenu');
  m.setAttribute('role', 'menu');
  const opt = (label, hint, run) => {
    const b = el('button', 'dm-b'); b.type = 'button';
    b.append(el('strong', null, label), el('span', null, hint));
    b.addEventListener('click', () => { closeDropMenu(); run(); });
    m.append(b);
  };
  const into = over.target.label;
  if (over.plan) opt(drag.type === 'section' ? `Move inside ${into}` : `Move ${drag.type === 'sub' ? 'these tasks' : 'here'} to ${into}`, 'It leaves where it is now', () => applyDrop(drag, over.target, over.plan));
  opt(`Show a link in ${into}`, `${drag.label} stays where it is; the link takes you there`, () => applyDrop(drag, over.target, over.link));
  const cancel = el('button', 'dm-cancel', 'Cancel'); cancel.type = 'button';
  cancel.addEventListener('click', closeDropMenu);
  m.append(cancel);
  document.body.append(m);
  const r = m.getBoundingClientRect();
  m.style.left = `${Math.max(8, Math.min(x - r.width / 2, innerWidth - r.width - 8))}px`;
  m.style.top = `${Math.max(8, Math.min(y + 12, innerHeight - r.height - 8))}px`;
  m.querySelector('button').focus();
}
function closeDropMenu() { document.querySelector('.dropmenu')?.remove(); }
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.dropmenu')) closeDropMenu(); }, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDropMenu(); });

// Takes you to a section's main place, switching view when it belongs to the other one.
function follow(kind, key) {
  if (kind !== kinds()[0]) {
    state.view = kind;
    state.open.clear();
    sync();
  }
  for (let p = parentOf(kind, key), i = 0; p && i < MAX_NEST; p = parentOf(kind, p), i++) state.open.add(`${kind}:${p}`);
  state.open.add(`${kind}:${key}`);
  state.focus = `${kind}:${key}`;
  state.flash = state.focus;
  render();
}

function edgeScroll() {
  if (!drag) return;
  const r = $('stage').getBoundingClientRect();
  const dy = drag.y < r.top + EDGE_PX ? -EDGE_SPEED : drag.y > r.bottom - EDGE_PX ? EDGE_SPEED : 0;
  const dx = drag.x < r.left + SIDE_EDGE_PX ? -EDGE_SPEED : drag.x > r.right - SIDE_EDGE_PX ? EDGE_SPEED : 0;
  if (dx || dy) { $('stage').scrollBy(dx, dy); dragMove(drag.x, drag.y); }
}

function endListeners() {
  removeEventListener('pointermove', pressMove);
  removeEventListener('pointerup', pressEnd);
  removeEventListener('pointercancel', pressCancel);
}

function finishDrag() {
  const d = drag;
  drag = null;
  clearInterval(d.scrollTimer);
  clearTimeout(d.springTimer);
  d.ghost.remove();
  d.overEl?.classList.remove('drop-ok', 'drop-no');
  document.querySelectorAll('.node.dragging').forEach((x) => x.classList.remove('dragging'));
  document.body.classList.remove('is-dragging');
  swallowClickUntil = Date.now() + 500;
  return d;
}

function pressEnd() {
  endListeners();
  if (press) clearTimeout(press.timer);
  press = null;
  if (!drag) return;
  const d = finishDrag();
  if (!d.over) return;
  if (d.over.link) dropMenu(d.x, d.y, d.n, d.over);
  else applyDrop(d.n, d.over.target, d.over.plan);
}

function pressCancel() {
  endListeners();
  if (press) clearTimeout(press.timer);
  press = null;
  if (drag) finishDrag();
}

document.addEventListener('click', (e) => { if (Date.now() < swallowClickUntil && e.target.closest?.('#stage')) { e.stopPropagation(); e.preventDefault(); swallowClickUntil = 0; } }, true);
document.addEventListener('touchmove', (e) => { if (drag) e.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', (e) => { if (drag || press?.touch) e.preventDefault(); });

async function addSection() {
  const [k1] = kinds();
  const k = `x${Date.now().toString(36)}`;
  const res = await flags.setMany([{ key: `${k1}:${k}`, field: 'created', value: Date.now() }, { key: `${k1}:${k}`, field: 'name', value: NEW_SECTION[k1] }]);
  state.focus = `${k1}:${k}`;
  render();
  toast(`Added ${NEW_SECTION[k1].toLowerCase()}${res.shared ? '' : ' (this browser only)'}. Name it, then drag things into it.`);
  const b = document.querySelector(`.node[data-id="${k1}:${k}"] .label`);
  startEdit(b, groupEdit(k1, k));
}

async function removeSection(key) {
  await flags.set(key, 'created', '');
  render();
  toast('Section removed. Anything inside went back where it was.');
}

// ---------- drawing ----------

function linkPath(p, c) {
  const x1 = p.x + p.w, y1 = p.y + p.h / 2, x2 = c.x, y2 = c.y + c.h / 2;
  const mx = (x1 + x2) / 2;
  return `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
}

function render() {
  const root = tree();
  const height = layout(root);
  const nodes = $('nodes');
  const svg = $('links');
  nodes.replaceChildren();
  let paths = '';
  let maxX = 0;
  let focusNode = null;
  const walk = (n) => {
    const b = nodeEl(n);
    if (drag && n.id === drag.n.id) b.classList.add('dragging');
    if (n.id === state.flash) { b.classList.add('flash'); state.flash = null; }
    nodes.append(b);
    if (n.id === state.focus) focusNode = n;
    maxX = Math.max(maxX, n.x + n.w);
    for (const c of n.visibleKids) {
      paths += `<path d="${linkPath(n, c)}" stroke="${c.colour}" />`;
      walk(c);
    }
  };
  walk(root);
  const width = maxX + PAD;
  svg.setAttribute('width', width);
  svg.setAttribute('height', height);
  svg.innerHTML = paths;
  $('canvas').style.cssText = `width:${width}px;height:${height}px`;
  if (focusNode) {
    const stage = $('stage');
    stage.scrollTo({ left: Math.max(0, focusNode.x - PAD), top: Math.max(0, focusNode.y + focusNode.h / 2 - stage.clientHeight / 3), behavior: 'smooth' });
    state.focus = null;
  }
  if (!root.children.length) nodes.append(Object.assign(el('p', 'empty', 'Nothing matches. Clear the search or pick All.'), { style: `top:${PAD + 60}px` }));
  renderTop(root);
}

function renderTop(root) {
  document.querySelectorAll('.switch button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.view === state.view)));
  const box = $('filters');
  box.replaceChildren();
  for (const [id, label, fn] of FILTERS) {
    const b = el('button', 'filter', `${label}${id === 'all' ? '' : ' ' + TASKS.filter(fn).length}`);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(state.filter === id));
    b.addEventListener('click', () => { state.filter = id; sync(); render(); });
    box.append(b);
  }
  $('title').textContent = renamed('map:title', 'name', MAP_TITLE);
  $('addSection').textContent = `+ ${NEW_SECTION[kinds()[0]]}`;
  $('sub').textContent = `Find the feature before you file a design task. ${root.count} of ${TASKS.length} open tasks · from Notion ${new Date(pulledMs).toLocaleDateString('en', { month: 'short', day: 'numeric', timeZone: 'UTC' })}.`;
}

function sync() {
  const p = new URLSearchParams();
  if (state.view !== 'page') p.set('view', state.view);
  if (state.q) p.set('q', state.q);
  if (state.filter !== 'all') p.set('f', state.filter);
  history.replaceState(null, '', `${location.pathname}${p.toString() ? '?' + p : ''}`);
}

// ---------- panel ----------

function closePanel() { $('panel').hidden = true; state.selected = null; render(); }

function panelShell(kicker, title, colour, ed) {
  const p = $('panel');
  p.replaceChildren();
  p.style.setProperty('--c', colour || 'var(--ink)');
  const head = el('div', 'p-head');
  const x = el('button', 'p-close', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close');
  x.addEventListener('click', closePanel);
  head.append(el('p', 'p-kicker', kicker), x);
  const h = el('h2', 'p-title', title);
  p.append(head, ed ? editable(h, ed) : h);
  p.hidden = false;
  return p;
}

function segmented(label, options, value, onPick) {
  const wrap = el('div', 'field');
  wrap.append(el('span', 'f-label', label));
  const row = el('div', 'seg');
  for (const [v, text] of [['', 'None'], ...options]) {
    const b = el('button', 'seg-b', text); b.type = 'button';
    b.setAttribute('aria-pressed', String(value === v));
    b.addEventListener('click', () => onPick(v));
    row.append(b);
  }
  wrap.append(row);
  return wrap;
}

function toggle(label, on, onFlip) {
  const b = el('button', 'tog', label); b.type = 'button';
  b.setAttribute('aria-pressed', String(on));
  b.addEventListener('click', () => onFlip(!on));
  return b;
}

function noteField(value, onSave) {
  const wrap = el('label', 'field');
  wrap.append(el('span', 'f-label', 'Note'));
  const t = Object.assign(el('textarea'), { rows: 2, maxLength: 300, value, placeholder: 'One line for the team (optional)' });
  t.addEventListener('change', () => onSave(t.value.trim()));
  wrap.append(t);
  return wrap;
}

async function setFlag(key, field, value) {
  const res = await flags.set(key, field, value);
  toast(res.shared ? 'Saved for everyone' : 'Saved in this browser only (shared saving works on the experiments site)');
  render();
}

function taskRow(t, onClick) {
  const r = el('button', 'p-task'); r.type = 'button';
  r.append(el('span', `dot ${STATUS_CLASS[t.status] || 'st-todo'}`), el('span', 'nsc', String(t.n)), el('span', 'label', taskTitle(t)));
  r.addEventListener('click', onClick || (() => openTask(t)));
  return r;
}

function colourFor(t) {
  const [k1] = kinds();
  const tops = sections(k1).filter((k) => !parentOf(k1, k));
  return BRANCH[Math.max(0, tops.indexOf(topOf(k1, t[k1]))) % BRANCH.length];
}

function openTask(t, colour = colourFor(t)) {
  state.selected = `task:${t.n}`;
  const reopen = () => openTask(t, colour);
  const p = panelShell(`NSC-${t.n}`, taskTitle(t), colour, taskEdit(t, reopen));
  const meta = el('dl', 'meta');
  const row = (k, v) => { meta.append(el('dt', null, k)); const d = el('dd'); d.append(v); meta.append(d); };
  const st = el('span'); st.append(el('span', `dot ${STATUS_CLASS[t.status] || 'st-todo'}`), document.createTextNode(` ${t.status}`));
  row('Notion status', st);
  row('On point', document.createTextNode(t.owners.join(', ') || 'Nobody yet'));
  if (t.types.length) row('Type', document.createTextNode(t.types.join(', ')));
  row('Last edited', document.createTextNode(`${t.edited}${isStale(t) ? ' (stale)' : ''}`));
  if (taskTitle(t) !== (t.title || '(untitled)')) row('Notion title', document.createTextNode(t.title));
  row('Page', editable(el('span', null, pageName(t.page)), groupEdit('page', t.page, reopen)));
  row('Feature', editable(el('span', null, featName(t.feature)), groupEdit('feature', t.feature, reopen)));
  p.append(meta);
  const open = Object.assign(el('a', 'p-link', 'Open in Notion ↗'), { href: t.url, target: '_blank', rel: 'noopener' });
  p.append(open);

  const f = taskFlags(t);
  p.append(el('h3', 'p-sec', 'Flags'));
  p.append(segmented('Priority', PRIORITIES, f.priority, (v) => setFlag(`task:${t.n}`, 'priority', v).then(reopen)));
  const tg = el('div', 'field');
  tg.append(toggle('Decision needed', f.decision, (v) => setFlag(`task:${t.n}`, 'decision', v).then(reopen)));
  p.append(tg);
  p.append(noteField(f.note, (v) => setFlag(`task:${t.n}`, 'note', v)));
  p.append(el('p', 'hint', 'Status and who’s on point come from Notion. Change those there. To move this task, drag it on the map.'));

  if (t.dupe) {
    const sec = el('h3', 'p-sec', 'Likely duplicates · ');
    sec.append(editable(el('span', null, dupeName(t.dupe)), dupeEdit(t.dupe, reopen)));
    p.append(sec);
    for (const o of TASKS.filter((x) => x.dupe === t.dupe && x.n !== t.n)) p.append(taskRow(o));
  }
  const uniq = TASKS.filter((x) => x.feature === t.feature && x.page === t.page && x.n !== t.n && !(t.dupe && x.dupe === t.dupe));
  if (uniq.length) {
    p.append(el('h3', 'p-sec', `Same page and feature (${uniq.length})`));
    for (const o of uniq) p.append(taskRow(o));
  }
  render();
}

function openFeature(n) {
  const key = n.kind === 'feature' ? n.key : null;
  if (!key) return;
  const page = n.type === 'sub' ? n.page : null;
  state.selected = `feature:${key}`;
  const p = panelShell(page ? `Feature · on ${pageName(page)}` : 'Feature', featName(key), n.colour, groupEdit('feature', key, () => openFeature(n)));
  const f = featureFlags(key);
  p.append(segmented('Status', FEATURE_STATUSES.map((s) => [s, s]), f.status, (v) => setFlag(`feature:${key}`, 'status', v).then(() => openFeature(n))));
  p.append(segmented('Priority', PRIORITIES, f.priority, (v) => setFlag(`feature:${key}`, 'priority', v).then(() => openFeature(n))));
  const ow = el('label', 'field');
  ow.append(el('span', 'f-label', 'Owner'));
  const oi = Object.assign(el('input'), { value: f.owner, maxLength: 40, placeholder: 'Who leads this feature' });
  oi.addEventListener('change', () => setFlag(`feature:${key}`, 'owner', oi.value.trim()));
  ow.append(oi);
  p.append(ow);
  const tg = el('div', 'field');
  tg.append(toggle('Decision needed', f.decision, (v) => setFlag(`feature:${key}`, 'decision', v).then(() => openFeature(n))));
  p.append(tg, noteField(f.note, (v) => setFlag(`feature:${key}`, 'note', v)));
  p.append(el('p', 'hint', 'Feature flags apply in both views, on every page the feature appears on.'));

  p.append(el('h3', 'p-sec', 'Add a task'));
  const existing = TASKS.filter((t) => t.feature === key && (!page || t.page === page));
  p.append(el('p', 'hint', `Check these ${existing.length} open tasks first. Likely duplicates are at the top.`));
  existing.sort((a, b) => (b.dupe ? 1 : 0) - (a.dupe ? 1 : 0) || a.n - b.n).forEach((t) => p.append(taskRow(t)));
  const add = el('button', 'p-add', 'Nothing fits: start a task in Notion'); add.type = 'button';
  add.addEventListener('click', async () => {
    const text = `Feature: ${featName(key)}${page ? `\nPage: ${pageName(page)}` : ''}\nChecked the feature map: no open task covers this.`;
    try { await navigator.clipboard.writeText(text); toast('Copied the feature line. Paste it into the new task.'); } catch (e) { toast('Opening Notion…'); }
    window.open(TASKS_DB, '_blank', 'noopener');
  });
  p.append(add);
  render();
}

let toastTimer;
function toast(msg, action) {
  const t = $('toast');
  t.replaceChildren(document.createTextNode(msg));
  if (action) {
    const b = el('button', 'toast-act', action.label); b.type = 'button';
    b.addEventListener('click', () => { t.hidden = true; action.run(); });
    t.append(b);
  }
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, action ? UNDO_TOAST_MS : TOAST_MS);
}

// ---------- wiring ----------

document.querySelectorAll('.switch button').forEach((b) => b.addEventListener('click', () => {
  state.view = b.dataset.view;
  state.open.clear();
  sync();
  render();
}));
const q = $('q');
q.value = state.q;
q.addEventListener('input', () => { state.q = q.value; sync(); render(); });
$('expand').addEventListener('click', () => {
  const openAll = (n) => { if (n.type === 'task') return; if (n.type !== 'root') state.open.add(n.id); n.children.forEach(openAll); };
  openAll(tree());
  render();
});
$('collapse').addEventListener('click', () => { state.open.clear(); state.q = ''; q.value = ''; state.filter = 'all'; sync(); render(); });
$('addSection').addEventListener('click', addSection);
editable($('title'), { key: 'map:title', field: 'name', original: MAP_TITLE, after: render });
$('legendBtn').addEventListener('click', () => { $('legend').hidden = !$('legend').hidden; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('panel').hidden) closePanel(); });

let lastPhone = innerWidth <= PHONE_MAX;
addEventListener('resize', () => { const p = innerWidth <= PHONE_MAX; if (p !== lastPhone) { lastPhone = p; render(); } });

render();
flags.init(() => { if (!drag) render(); });
