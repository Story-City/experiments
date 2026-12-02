import { PULLED, PAGES, FEATURES, DUPES, TASKS } from './data.js';
import * as flags from './flags.js';

const TASKS_DB = 'https://app.notion.com/p/e1c023b184634af59c41ac0f74be1ab1';
const STALE_DAYS = 30;
const DAY_MS = 86400000;
const PHONE_MAX = 700;
const COLS = {
  wide: { x: [16, 196, 466, 756], w: [156, 240, 260, 470] },
  phone: { x: [12, 150, 352, 568], w: [124, 186, 200, 330] },
};
const cols = () => COLS[innerWidth <= PHONE_MAX ? 'phone' : 'wide'];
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

const dupeCount = {};
for (const t of TASKS) if (t.dupe) dupeCount[t.dupe] = (dupeCount[t.dupe] || 0) + 1;

const renamed = (key, field, original) => flags.get(key)[field] || original;
const pageName = (k) => renamed(`page:${k}`, 'name', PAGES[k]);
const featName = (k) => renamed(`feature:${k}`, 'name', FEATURES[k]);
const dupeName = (d) => renamed(`dupe:${d}`, 'name', DUPES[d]);
const taskTitle = (t) => renamed(`task:${t.n}`, 'title', t.title || '(untitled)');
const nameOf = (kind, k) => (kind === 'page' ? pageName(k) : featName(k));
const NAMES = { page: PAGES, feature: FEATURES };
const groupEdit = (kind, k, after) => ({ key: `${kind}:${k}`, field: 'name', original: NAMES[kind][k], after });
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
  const hay = [taskTitle(t), t.title, `nsc-${t.n}`, String(t.n), pageName(t.page), PAGES[t.page], featName(t.feature), FEATURES[t.feature], t.dupe ? `${dupeName(t.dupe)} ${DUPES[t.dupe]}` : '', t.owners.join(' ')].join(' ').toLowerCase();
  return q.split(/\s+/).every((w) => hay.includes(w));
}
const narrowing = () => state.filter !== 'all' || state.q.trim() !== '';

function tree() {
  const [l1Key, l2Key, L1, L2] = state.view === 'page' ? ['page', 'feature', PAGES, FEATURES] : ['feature', 'page', FEATURES, PAGES];
  const shown = TASKS.filter(matches);
  const root = { id: 'root', depth: 0, label: renamed('map:root', 'name', ROOT_NAME), count: shown.length, children: [], edit: { key: 'map:root', field: 'name', original: ROOT_NAME } };
  Object.keys(L1).forEach((k1, i) => {
    const inL1 = shown.filter((t) => t[l1Key] === k1);
    if (!inL1.length && narrowing()) return;
    const n1 = { id: `${l1Key}:${k1}`, depth: 1, kind: l1Key, key: k1, label: nameOf(l1Key, k1), edit: groupEdit(l1Key, k1), count: inL1.length, colour: BRANCH[i % BRANCH.length], children: [] };
    for (const k2 of Object.keys(L2)) {
      const inL2 = inL1.filter((t) => t[l2Key] === k2);
      if (!inL2.length) continue;
      n1.children.push({
        id: `${n1.id}/${k2}`, depth: 2, kind: l2Key, key: k2, label: nameOf(l2Key, k2), edit: groupEdit(l2Key, k2), count: inL2.length, colour: n1.colour,
        page: l1Key === 'page' ? k1 : k2, feature: l1Key === 'feature' ? k1 : k2,
        children: inL2.map((t) => ({ id: `${n1.id}/${k2}/t${t.n}`, depth: 3, task: t, edit: taskEdit(t), colour: n1.colour, children: [] })),
      });
    }
    root.children.push(n1);
  });
  return root;
}

const isOpen = (n) => n.depth === 0 || state.open.has(n.id) || (narrowing() && n.depth <= 2);

function layout(root) {
  let cursor = PAD;
  const c = cols();
  const place = (n) => {
    n.x = c.x[n.depth];
    n.w = c.w[n.depth];
    n.h = n.depth === 3 ? ROW_H.leaf : hasFeatureFlags(n) ? ROW_H.groupFlagged : ROW_H.group;
    const kids = isOpen(n) ? n.children : [];
    if (kids.length) {
      kids.forEach(place);
      n.y = (kids[0].y + kids[kids.length - 1].y + kids[kids.length - 1].h) / 2 - n.h / 2;
    } else {
      n.y = cursor;
      cursor += n.h + GAP;
    }
    n.visibleKids = kids;
  };
  place(root);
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

function nodeEl(n) {
  const b = el('button', `node d${n.depth}`);
  b.type = 'button';
  b.style.cssText = `left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px;--c:${n.colour || 'var(--ink)'}`;
  if (n.depth === 3) {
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
    b.title = `NSC-${t.n} ${taskTitle(t)}\n${t.status}${t.owners.length ? ' · ' + t.owners.join(', ') : ''}\nDouble-click to rename`;
    onTap(b, n, () => openTask(t));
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
  if (n.depth > 0) {
    row1.append(el('span', 'count', String(n.count)));
    b.classList.add(isOpen(n) ? 'open' : 'shut');
    b.setAttribute('aria-expanded', String(isOpen(n)));
    b.title = 'Double-click to rename';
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
  } else {
    b.append(el('span', 'rootsub', `${n.count} open tasks`));
    b.title = 'Double-click to rename';
    onTap(b, n, () => {});
  }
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
    nodes.append(nodeEl(n));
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
  $('sub').textContent =`Find the feature before you file a design task. ${root.count} of ${TASKS.length} open tasks · from Notion ${new Date(pulledMs).toLocaleDateString('en', { month: 'short', day: 'numeric', timeZone: 'UTC' })}.`;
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

function openTask(t) {
  state.selected = `task:${t.n}`;
  const colour = BRANCH[Object.keys(state.view === 'page' ? PAGES : FEATURES).indexOf(state.view === 'page' ? t.page : t.feature) % BRANCH.length];
  const reopen = () => openTask(t);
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
  p.append(segmented('Priority', PRIORITIES, f.priority, (v) => setFlag(`task:${t.n}`, 'priority', v).then(() => openTask(t))));
  const tg = el('div', 'field');
  tg.append(toggle('Decision needed', f.decision, (v) => setFlag(`task:${t.n}`, 'decision', v).then(() => openTask(t))));
  p.append(tg);
  p.append(noteField(f.note, (v) => setFlag(`task:${t.n}`, 'note', v)));
  p.append(el('p', 'hint', 'Status and who’s on point come from Notion. Change those there.'));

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
  const page = n.page && n.depth === 2 ? n.page : null;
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
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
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
  const root = tree();
  root.children.forEach((a) => { state.open.add(a.id); a.children.forEach((b) => state.open.add(b.id)); });
  render();
});
$('collapse').addEventListener('click', () => { state.open.clear(); state.q = ''; q.value = ''; state.filter = 'all'; sync(); render(); });
editable($('title'), { key: 'map:title', field: 'name', original: MAP_TITLE, after: render });
$('legendBtn').addEventListener('click', () => { $('legend').hidden = !$('legend').hidden; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('panel').hidden) closePanel(); });

let lastPhone = innerWidth <= PHONE_MAX;
addEventListener('resize', () => { const p = innerWidth <= PHONE_MAX; if (p !== lastPhone) { lastPhone = p; render(); } });

render();
flags.init(() => render());
