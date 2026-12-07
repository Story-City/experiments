// Shared page furniture for the organised map's views: the header (lens tabs, search, filters),
// the side panel for a task or a feature, rename-in-place, and the toast with Undo.
//
// For a view:
//   const shell = mountShell('outline')        builds the header; returns { stage, state, onState(cb), setCount(text) }
//   shell.state                                { q, filter } (kept in the address)
//   openTask(n) · openNode(id) · closePanel()  the side panel
//   startEdit(anchorEl, current, save)         rename in place; save(newText) runs on Enter or blur
//   doubleTap(el, run)                         run() on a double-click or double-tap
//   toast(msg, undo)                           undo is the function a change returned, or nothing
//   saved(res, msg)                            toast for a core change: adds "for everyone" / "this browser only" and Undo
//   openFileBox()                              the "File a task" check (the header button opens it)
//   el(tag, cls, text) · chip(cls, text, title) · statePill(node) · taskChips(task) · statusDot(task)

import * as core from './core.js';

const TASKS_DB = 'https://app.notion.com/p/e1c023b184634af59c41ac0f74be1ab1';
const EXPERIMENTS = 'https://story-city.github.io/experiments/view.html?e=';
const LENSES = [
  ['outline', 'Outline', 'Every feature in one list. Best for finding, filing and tidying.'],
  ['board', 'Board', 'What is live, building, designed or only an idea.'],
  ['grid', 'Grid', 'Features down the side, places in the app across the top.'],
  ['tree', 'Tree', 'The same structure as a mind map.'],
  ['city', 'City', 'The product as a town, with fog over what is not built yet.'],
];
const PRIORITIES = [['p1', 'P1 · Now'], ['p2', 'P2 · Next'], ['p3', 'P3 · Later']];
const STATUS_CLASS = { 'In progress': 'st-progress', 'Ready for Review': 'st-review', Blocked: 'st-blocked' };
const DOUBLE_TAP_MS = 320;
const MAX_TEXT = 200;
const TOAST_MS = 2600;
const UNDO_TOAST_MS = 7000;

export const $ = (id) => document.getElementById(id);
export const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
export function chip(cls, text, title) { const c = el('span', `chip ${cls}`, text); if (title) c.title = title; return c; }
export const statusDot = (t) => { const d = el('span', `dot ${STATUS_CLASS[t.status] || 'st-todo'}`); d.title = t.status; return d; };
export function statePill(n) {
  const s = core.stateOf(n.state);
  return s ? chip(`state s-${s.id}`, s.label, s.hint) : null;
}
export function taskChips(t) {
  const box = el('span', 'chips');
  if (t.priority) box.append(chip(`pri-${t.priority}`, t.priority.toUpperCase()));
  if (t.decision) box.append(chip('decide', 'Decision'));
  if (t.stale) box.append(chip('stale', 'Stale', `Last edited ${t.edited}`));
  if (t.dupe) box.append(chip('dupe', `${core.dupeSize(t.dupe) - 1} similar`, `Likely duplicates: ${core.dupeName(t.dupe)}`));
  return box;
}

// ---------- header ----------

export function mountShell(lens) {
  const params = new URLSearchParams(location.search);
  const state = { q: params.get('q') || '', filter: params.get('f') || 'all' };
  const listeners = new Set();
  const root = $('m2');
  root.hidden = false;
  root.dataset.lens = lens;
  if (lens !== 'outline') document.head.append(Object.assign(el('link'), { rel: 'stylesheet', href: `${lens}.css${window.CACHE_V || ''}` }));
  const top = el('header', 'top');
  const title = el('div', 'title');
  title.append(el('h1', null, 'Feature map'), Object.assign(el('p', 'sub'), { id: 'm2sub' }));
  const controls = el('div', 'controls');
  const tabs = el('nav', 'lenses');
  tabs.setAttribute('aria-label', 'Views');
  for (const [id, label, hint] of LENSES) {
    const a = Object.assign(el('a', 'lens', label), { href: `?v=${id}`, title: hint });
    if (id === lens) a.setAttribute('aria-current', 'page');
    else fetch(`${id}.js`, { method: 'HEAD' }).then((r) => { if (!r.ok) a.remove(); }).catch(() => {});
    tabs.append(a);
  }
  const search = el('label', 'search');
  search.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  const input = Object.assign(el('input'), { type: 'search', placeholder: 'Find a feature or task…', autocomplete: 'off', value: state.q });
  search.append(input);
  const file = el('button', 'filebtn', 'File a task'); file.type = 'button';
  file.title = 'Check where a new task belongs, and what is already open, before you file it';
  file.addEventListener('click', openFileBox);
  controls.append(tabs, search, file);
  const filters = el('div', 'filters');
  top.append(title, controls, filters);
  const stage = el('main', 'stage2');
  const foot = el('p', 'foot');
  foot.append('Organised map: a proposal. ', Object.assign(el('a', null, 'Why it is laid out this way'), { href: 'brief.html' }), ' · ', Object.assign(el('a', null, 'Back to the mind map (V1)'), { href: './' }));
  root.append(top, stage, foot);

  const sync = () => {
    const p = new URLSearchParams(location.search);
    state.q ? p.set('q', state.q) : p.delete('q');
    state.filter !== 'all' ? p.set('f', state.filter) : p.delete('f');
    history.replaceState(null, '', `${location.pathname}?${p}`);
    tabs.querySelectorAll('a').forEach((a) => { const u = new URLSearchParams(a.search); state.q ? u.set('q', state.q) : u.delete('q'); a.search = u.toString(); });
    listeners.forEach((cb) => cb());
  };
  const drawFilters = () => {
    filters.replaceChildren();
    const all = core.tasks();
    for (const [id, label, fn] of core.FILTERS) {
      const b = el('button', 'filter', `${label}${id === 'all' ? '' : ' ' + all.filter(fn).length}`);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(state.filter === id));
      b.addEventListener('click', () => { state.filter = id; drawFilters(); sync(); });
      filters.append(b);
    }
  };
  input.addEventListener('input', () => { state.q = input.value; sync(); });
  drawFilters();
  core.onChange(drawFilters);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (document.querySelector('.filebox')) closeFileBox(); else if (!$('panel2').hidden) closePanel(); }
    if (e.key === '/' && !e.target.closest('input, textarea, select')) { e.preventDefault(); input.focus(); }
  });
  return {
    stage, state,
    onState: (cb) => listeners.add(cb),
    setCount: (text) => { $('m2sub').textContent = text; },
  };
}

// ---------- rename, double tap, toast ----------

export function doubleTap(node, run) {
  let last = 0;
  node.addEventListener('click', (e) => {
    const now = Date.now();
    if (now - last < DOUBLE_TAP_MS) { e.preventDefault(); e.stopPropagation(); last = 0; run(e); } else last = now;
  });
}

export function startEdit(anchor, current, save) {
  if (!anchor || document.querySelector('.edit')) return;
  const r = anchor.getBoundingClientRect();
  const left = Math.max(8, r.left - 6);
  const width = Math.min(Math.max(r.width + 12, 240), innerWidth - left - 8);
  const inp = Object.assign(el('input', 'edit'), { value: current, maxLength: MAX_TEXT, type: 'text' });
  inp.style.cssText = `left:${left}px;top:${r.top + r.height / 2}px;width:${width}px`;
  inp.setAttribute('aria-label', 'Rename');
  document.body.append(inp);
  inp.focus();
  inp.select();
  let done = false;
  const finish = (keep) => {
    if (done) return;
    done = true;
    const v = inp.value.trim();
    inp.remove();
    if (keep && v !== current) save(v);
  };
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); finish(true); }
    if (e.key === 'Escape') { e.stopPropagation(); finish(false); }
  });
  inp.addEventListener('blur', () => finish(true));
}

let toastTimer;
export function toast(msg, undo) {
  const t = $('toast2');
  t.replaceChildren(document.createTextNode(msg));
  if (undo) {
    const b = el('button', 'toast-act', 'Undo'); b.type = 'button';
    b.addEventListener('click', async () => { t.hidden = true; await undo(); toast('Undone.'); });
    t.append(b);
  }
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, undo ? UNDO_TOAST_MS : TOAST_MS);
}
export async function saved(promise, msg) {
  const res = await promise;
  if (res) toast(`${msg}${res.shared ? '' : ' (this browser only)'}.`, res.undo);
  return res;
}

// ---------- "File a task": find the home and the lookalikes before filing ----------

const FILE_MIN_CHARS = 3;
export function closeFileBox() { document.querySelector('.filescrim')?.remove(); }
export function openFileBox() {
  closeFileBox();
  const scrim = el('div', 'filescrim');
  const box = el('div', 'filebox');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'File a task');
  const input = Object.assign(el('input', 'file-input'), { type: 'text', placeholder: 'What is the task about? For example: let players change their step goal', maxLength: MAX_TEXT });
  const out = el('div', 'file-out');
  const x = el('button', 'p-close', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close');
  x.addEventListener('click', closeFileBox);
  const head = el('div', 'p-head');
  head.append(el('p', 'p-kicker', 'Before you file a task'), x);
  box.append(head, input, out);
  scrim.append(box);
  scrim.addEventListener('pointerdown', (e) => { if (e.target === scrim) closeFileBox(); });
  document.body.append(scrim);
  const startInNotion = async (n) => {
    const text = `Feature: ${core.trail(n.id).join(' › ')}\nChecked the feature map: no open task covers this.\n${input.value.trim()}`;
    try { await navigator.clipboard.writeText(text); toast('Copied the feature line and your words. Paste them into the new task.'); } catch (e) { toast('Opening Notion…'); }
    window.open(TASKS_DB, '_blank', 'noopener');
  };
  const draw = () => {
    out.replaceChildren();
    if (input.value.trim().length < FILE_MIN_CHARS) { out.append(el('p', 'hint', 'Type a few words. You will see where it belongs and what is already open.')); return; }
    const { homes, similar } = core.suggest(input.value);
    out.append(el('h3', 'p-sec', similar.length ? `Already open and similar (${similar.length})` : 'Nothing similar is open'));
    for (const t of similar) {
      const r = taskRow(t);
      r.append(el('span', 'file-where', core.node(t.home).name));
      r.addEventListener('click', closeFileBox);
      out.append(r);
    }
    out.append(el('h3', 'p-sec', homes.length ? 'Where it probably belongs' : 'No feature matches those words'));
    for (const n of homes) {
      const row = el('div', 'file-home');
      const open = el('button', 'file-name'); open.type = 'button';
      const pill = statePill(n);
      open.append(el('strong', null, n.name), el('span', 'file-trail', core.trail(n.parent).join(' › ')), ...(pill ? [pill] : []));
      open.addEventListener('click', () => { closeFileBox(); openNode(n.id); });
      const go = el('button', 'file-go', 'File it here'); go.type = 'button';
      go.title = 'Copies the feature line and opens the Notion tasks';
      go.addEventListener('click', () => startInNotion(n));
      row.append(open, go);
      out.append(row);
    }
    if (!homes.length) out.append(el('p', 'hint', 'Try the feature’s name, or close this and browse the list.'));
  };
  input.addEventListener('input', draw);
  draw();
  input.focus();
}

// ---------- side panel ----------

let panelOf = null;
export function closePanel() { $('panel2').hidden = true; panelOf = null; document.querySelectorAll('.is-selected').forEach((x) => x.classList.remove('is-selected')); }
core.onChange(() => { if (panelOf) (panelOf.task ? openTask(panelOf.task) : core.node(panelOf.node) ? openNode(panelOf.node) : closePanel()); });

function shell(kicker, title, onRename) {
  const p = $('panel2');
  const scroll = p.scrollTop;
  p.replaceChildren();
  const head = el('div', 'p-head');
  const x = el('button', 'p-close', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close');
  x.addEventListener('click', closePanel);
  head.append(el('p', 'p-kicker', kicker), x);
  const h = el('h2', 'p-title editable', title);
  h.title = 'Double-click to rename';
  doubleTap(h, () => startEdit(h, title, onRename));
  p.append(head, h);
  p.hidden = false;
  requestAnimationFrame(() => { p.scrollTop = scroll; });
  return p;
}
function seg(label, options, value, onPick, none = 'None') {
  const wrap = el('div', 'field');
  wrap.append(el('span', 'f-label', label));
  const row = el('div', 'seg');
  for (const [v, text, hint] of [...(none ? [['', none]] : []), ...options]) {
    const b = el('button', 'seg-b', text); b.type = 'button';
    if (hint) b.title = hint;
    b.setAttribute('aria-pressed', String(value === v));
    b.addEventListener('click', () => onPick(v));
    row.append(b);
  }
  wrap.append(row);
  return wrap;
}
function noteField(value, onSave) {
  const wrap = el('label', 'field');
  wrap.append(el('span', 'f-label', 'Note'));
  const t = Object.assign(el('textarea'), { rows: 2, maxLength: 300, value, placeholder: 'One line for the team (optional)' });
  t.addEventListener('change', () => onSave(t.value.trim()));
  wrap.append(t);
  return wrap;
}
export function taskRow(t) {
  const r = el('button', 'p-task'); r.type = 'button';
  r.append(statusDot(t), el('span', 'nsc', String(t.n)), el('span', 'label', t.name));
  r.addEventListener('click', () => openTask(t.n));
  return r;
}
function homePicker(current, onPick) {
  const s = el('select', 'home-pick');
  s.setAttribute('aria-label', 'Move to another feature');
  let group = null;
  for (const n of core.nodes()) {
    if (n.id === core.INBOX) continue;
    if (n.kind === 'area') { group = el('optgroup'); group.label = n.name; s.append(group); continue; }
    const o = Object.assign(el('option', null, `${'  '.repeat(Math.max(0, n.depth - 1))}${n.name}`), { value: n.id });
    o.selected = n.id === current;
    group?.append(o);
  }
  if (current === core.INBOX) s.prepend(Object.assign(el('option', null, 'Pick a feature…'), { value: '', selected: true }));
  s.addEventListener('change', () => s.value && onPick(s.value));
  return s;
}

export function openTask(n) {
  const t = core.tasks().find((x) => x.n === n);
  if (!t) return closePanel();
  panelOf = { task: n };
  const p = shell(`NSC-${t.n}`, t.name, (v) => saved(core.setTask(t.n, 'title', !v || v === t.title ? '' : v), v ? 'Renamed. Notion is unchanged' : 'Back to the Notion title'));
  const meta = el('dl', 'meta');
  const row = (k, v) => { meta.append(el('dt', null, k)); const d = el('dd'); d.append(v); meta.append(d); };
  row('Feature', homePicker(t.home, (id) => saved(core.moveTask(t.n, id), `Moved NSC-${t.n} to ${core.node(id).name}`)));
  const ps = el('select', 'home-pick');
  ps.setAttribute('aria-label', 'Where it shows up');
  for (const [v, text] of [['', 'No single place'], ...core.PLACES.map((x) => [x.id, x.name])]) ps.append(Object.assign(el('option', null, text), { value: v, selected: v === t.place }));
  ps.addEventListener('change', () => saved(core.setTaskPlace(t.n, ps.value), 'Saved'));
  row('Shows up on', ps);
  const st = el('span'); st.append(statusDot(t), ` ${t.status}`);
  row('Notion status', st);
  row('On point', t.owners.join(', ') || 'Nobody yet');
  row('Last edited', `${t.edited}${t.stale ? ' (stale)' : ''}`);
  if (t.name !== (t.title || '(untitled)')) row('Notion title', t.title);
  p.append(meta, Object.assign(el('a', 'p-link', 'Open in Notion ↗'), { href: t.url, target: '_blank', rel: 'noopener' }));
  p.append(el('h3', 'p-sec', 'Flags'));
  p.append(seg('Priority', PRIORITIES, t.priority, (v) => saved(core.setTask(t.n, 'priority', v), 'Saved')));
  const tg = el('button', 'tog', 'Decision needed'); tg.type = 'button';
  tg.setAttribute('aria-pressed', String(t.decision));
  tg.addEventListener('click', () => saved(core.setTask(t.n, 'decision', !t.decision), 'Saved'));
  p.append(tg, noteField(t.note, (v) => saved(core.setTask(t.n, 'note', v), 'Saved')));
  p.append(el('p', 'hint', 'Status and who’s on point come from Notion. Change those there.'));
  if (t.dupe) {
    p.append(el('h3', 'p-sec', `Likely duplicates · ${core.dupeName(t.dupe)}`));
    core.tasks().filter((x) => x.dupe === t.dupe && x.n !== t.n).forEach((o) => p.append(taskRow(o)));
  }
  const same = core.tasksIn(t.home, false).filter((x) => x.n !== t.n && !(t.dupe && x.dupe === t.dupe));
  if (same.length) {
    p.append(el('h3', 'p-sec', `Also in ${core.node(t.home).name} (${same.length})`));
    same.forEach((o) => p.append(taskRow(o)));
  }
}

export function openNode(id) {
  const n = core.node(id);
  if (!n) return closePanel();
  panelOf = { node: id };
  const isArea = n.kind === 'area';
  const p = shell(isArea ? 'Area' : core.trail(n.parent).join(' › '), n.name, (v) => saved(core.rename(id, v), v ? 'Renamed' : 'Back to the original name'));
  if (n.blurb) p.append(el('p', 'p-blurb', n.blurb));
  if (!isArea) {
    p.append(seg('Where it stands', core.STATES.map((s) => [s.id, s.label, s.hint]), n.state, (v) => saved(core.setState(id, v), 'Saved'), null));
    const pl = el('div', 'field');
    pl.append(el('span', 'f-label', 'Shows up on'));
    const row = el('div', 'seg');
    for (const place of core.PLACES) {
      const b = el('button', 'seg-b', place.name); b.type = 'button';
      b.setAttribute('aria-pressed', String(n.places.includes(place.id)));
      b.addEventListener('click', () => saved(core.togglePlace(id, place.id), 'Saved'));
      row.append(b);
    }
    pl.append(row);
    p.append(pl);
    p.append(seg('Priority', PRIORITIES, n.priority, (v) => saved(core.setField(id, 'priority', v), 'Saved')));
    const ow = el('label', 'field');
    ow.append(el('span', 'f-label', 'Owner'));
    const oi = Object.assign(el('input'), { value: n.owner, maxLength: 40, placeholder: 'Who leads this feature' });
    oi.addEventListener('change', () => saved(core.setField(id, 'owner', oi.value.trim()), 'Saved'));
    ow.append(oi);
    const tg = el('button', 'tog', 'Decision needed'); tg.type = 'button';
    tg.setAttribute('aria-pressed', String(n.decision));
    tg.addEventListener('click', () => saved(core.setField(id, 'decision', !n.decision), 'Saved'));
    p.append(ow, tg, noteField(n.note, (v) => saved(core.setField(id, 'note', v), 'Saved')));
    if (n.src) {
      const links = el('p', 'p-src', 'See: ');
      n.src.split(',').map((s) => s.trim()).filter(Boolean).forEach((s, i) => {
        if (i) links.append(' · ');
        links.append(Object.assign(el('a', null, s), { href: /^https?:/.test(s) ? s : EXPERIMENTS + s, target: '_blank', rel: 'noopener' }));
      });
      p.append(links);
    }
  }
  const sub = core.kids(id);
  if (sub.length) {
    p.append(el('h3', 'p-sec', isArea ? `Features (${sub.length})` : `Parts (${sub.length})`));
    for (const c of sub) {
      const r = el('button', 'p-task'); r.type = 'button';
      const pill = statePill(c);
      r.append(el('span', 'label', c.name), ...(pill ? [pill] : []), el('span', 'count', String(core.stats(c.id).tasks)));
      r.addEventListener('click', () => openNode(c.id));
      p.append(r);
    }
  }
  if (id !== core.INBOX) {
    const open = core.tasksIn(id, true).sort((a, b) => (b.dupe ? 1 : 0) - (a.dupe ? 1 : 0) || a.n - b.n);
    p.append(el('h3', 'p-sec', 'Before you add a task'));
    p.append(el('p', 'hint', open.length ? `Check these ${open.length} open tasks first. Likely duplicates are at the top.` : 'No open tasks here yet.'));
    open.forEach((t) => p.append(taskRow(t)));
    const add = el('button', 'p-add', 'Nothing fits: start a task in Notion'); add.type = 'button';
    add.addEventListener('click', async () => {
      const text = `Feature: ${core.trail(id).join(' › ')}\nChecked the feature map: no open task covers this.`;
      try { await navigator.clipboard.writeText(text); toast('Copied the feature line. Paste it into the new task.'); } catch (e) { toast('Opening Notion…'); }
      window.open(TASKS_DB, '_blank', 'noopener');
    });
    p.append(add);
  }
  if (n.custom) {
    const rm = el('button', 'p-remove', 'Remove this feature'); rm.type = 'button';
    rm.addEventListener('click', () => { closePanel(); saved(core.removeNode(id), `Removed ${n.name}. Anything inside went back where it was`); });
    p.append(rm);
  }
}

// ---------- drag and drop (mouse: drag; touch: press and hold, then drag) ----------
//
//   enableDrag({ scroller, hit, drop })
//     hit(payload, elementUnderPointer, x, y)  → null, or { el, mode: 'in' | 'before' | 'after', ...yourData }
//     drop(payload, hitResult)                 runs once on release over a valid target
//   draggable(el, payload, label)              makes el a drag source; label is the text on the moving chip

const DRAG_START_PX = 6;
const LONG_PRESS_MS = 380;
const TOUCH_SLOP_PX = 10;
const EDGE_PX = 56;
const EDGE_SPEED = 14;
const SWALLOW_CLICK_MS = 150;
const DROP_CLASSES = ['drop-in', 'drop-before', 'drop-after'];
let dragCfg = null;
let press = null;
let drag = null;
let swallowUntil = 0;

export function enableDrag(cfg) { dragCfg = cfg; }
export function draggable(node, payload, label) {
  node.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !dragCfg || document.querySelector('.edit') || e.target.closest('input, select, textarea, a')) return;
    press = { x: e.clientX, y: e.clientY, node, payload, label, touch: e.pointerType !== 'mouse', timer: null };
    if (press.touch) press.timer = setTimeout(() => { if (press) begin(press.x, press.y); }, LONG_PRESS_MS);
    addEventListener('pointermove', onMove);
    addEventListener('pointerup', onUp);
    addEventListener('pointercancel', onCancel);
  });
}
function onMove(e) {
  if (drag) { moveTo(e.clientX, e.clientY); return; }
  if (!press) return;
  const dist = Math.hypot(e.clientX - press.x, e.clientY - press.y);
  if (press.touch) { if (dist > TOUCH_SLOP_PX) onCancel(); return; }
  if (dist > DRAG_START_PX) { begin(press.x, press.y); moveTo(e.clientX, e.clientY); }
}
function begin(x, y) {
  clearTimeout(press.timer);
  const ghost = el('div', 'drag-ghost', press.label);
  document.body.append(ghost);
  press.node.classList.add('dragging');
  document.body.classList.add('is-dragging');
  drag = { payload: press.payload, source: press.node, ghost, x, y, hit: null, timer: setInterval(edgeScroll, 16) };
  moveTo(x, y);
}
function moveTo(x, y) {
  drag.x = x; drag.y = y;
  drag.ghost.style.transform = `translate(${x + 12}px, ${y + 10}px)`;
  const under = document.elementFromPoint(x, y);
  const hit = under ? dragCfg.hit(drag.payload, under, x, y) : null;
  if (drag.hit && (!hit || hit.el !== drag.hit.el || hit.mode !== drag.hit.mode)) drag.hit.el.classList.remove(...DROP_CLASSES);
  if (hit) hit.el.classList.add(`drop-${hit.mode}`);
  drag.hit = hit;
}
function edgeScroll() {
  if (!drag) return;
  const sc = dragCfg.scroller || document.scrollingElement;
  const r = sc === document.scrollingElement ? { top: 0, bottom: innerHeight, left: 0, right: innerWidth } : sc.getBoundingClientRect();
  const dy = drag.y < r.top + EDGE_PX ? -EDGE_SPEED : drag.y > r.bottom - EDGE_PX ? EDGE_SPEED : 0;
  const dx = drag.x < r.left + EDGE_PX / 3 ? -EDGE_SPEED : drag.x > r.right - EDGE_PX / 3 ? EDGE_SPEED : 0;
  if (dx || dy) { sc.scrollBy(dx, dy); moveTo(drag.x, drag.y); }
}
function stop() {
  removeEventListener('pointermove', onMove);
  removeEventListener('pointerup', onUp);
  removeEventListener('pointercancel', onCancel);
  if (press) clearTimeout(press.timer);
  press = null;
  if (!drag) return null;
  const d = drag;
  drag = null;
  clearInterval(d.timer);
  d.ghost.remove();
  d.hit?.el.classList.remove(...DROP_CLASSES);
  document.querySelectorAll('.dragging').forEach((x) => x.classList.remove('dragging'));
  document.body.classList.remove('is-dragging');
  swallowUntil = Date.now() + SWALLOW_CLICK_MS;
  return d;
}
function onUp() { const d = stop(); if (d?.hit) dragCfg.drop(d.payload, d.hit); }
function onCancel() { stop(); }
document.addEventListener('click', (e) => { if (Date.now() < swallowUntil && e.target.closest?.('.stage2')) { e.stopPropagation(); e.preventDefault(); swallowUntil = 0; } }, true);
document.addEventListener('touchmove', (e) => { if (drag) e.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', (e) => { if (drag || press?.touch) e.preventDefault(); });
