// Grid: features down the side, the places in the app across the top.
// A tint means the feature shows up there; a number is the open tasks filed there.
import * as core from './core.js';
import { el, statePill, taskRow, mountShell, openNode, startEdit, doubleTap, saved } from './ui.js';

const CLOSED_KEY = 'fm-grid-closed';
const ALL = core.FILTERS[0][0];
const UNPLACED = { id: '', name: 'No single place' };
const UNPLACED_VALUE = 'none';
const TOTAL = { name: 'Total' };
const COLS = [...core.PLACES, UNPLACED];
const PLACE_IDS = new Set(core.PLACES.map((p) => p.id));
const HEAT = [[10, 'heat-4'], [6, 'heat-3'], [3, 'heat-2'], [1, 'heat-1']];
const PHONE = matchMedia('(max-width: 700px)');
const POP_GAP = 6;
const KEEP_POP = '.gx-pop, .gx-fill, #panel2, #toast2, .edit';
const HOVER_CELLS = '.gx-body [data-col], .gx-foot [data-col]';
const INTRO = 'Features down the side, places across the top. A tint means it shows up there; a number is open tasks.';
const EMPTY = 'Nothing matches. Clear the search or pick All.';
const UNMARKED_HINT = 'Tasks are filed here, but the feature is not marked as showing up here yet.';
const LEGEND_COUNT = 3;

const shell = mountShell('grid');
const view = { closed: new Set(), pop: null, hot: null };
try { view.closed = new Set(JSON.parse(sessionStorage.getItem(CLOSED_KEY) || '[]')); } catch (e) { /* starts with every area open */ }
const remember = () => { try { sessionStorage.setItem(CLOSED_KEY, JSON.stringify([...view.closed])); } catch (e) { /* private window */ } };

const scroller = el('div', 'gx-scroll');
const grid = el('div', 'gx');
grid.setAttribute('role', 'table');
grid.style.setProperty('--gx-cols', COLS.length);
const band = el('div', 'gx-band');
const pop = el('div', 'gx-pop');
pop.setAttribute('role', 'dialog');
scroller.append(grid);
shell.stage.append(scroller);
let cells = new Map();

const narrowing = () => shell.state.q.trim() !== '' || shell.state.filter !== ALL;
const colOf = (t) => (PLACE_IDS.has(t.place) ? t.place : UNPLACED.id);
const heatOf = (k) => HEAT.find(([min]) => k >= min)?.[1] || '';
const countText = (k) => `${k} open ${k === 1 ? 'task' : 'tasks'}`;
const cellKey = (id, place) => `${id}|${place}`;
const button = (cls, text) => { const b = el('button', cls, text); b.type = 'button'; return b; };

function shownTasks() {
  // While searching or filtering: a feature shows when its name matches, or a task inside it matches.
  const { q, filter } = shell.state;
  const everything = !narrowing();
  const show = new Map();
  const walk = (n, forced) => {
    const nameHit = filter === ALL && core.nodeMatches(n, q);
    const own = core.tasksIn(n.id, false).filter((t) => forced || nameHit || core.matches(t, q, filter));
    let any = false;
    for (const c of core.kids(n.id)) any = walk(c, forced || nameHit) || any;
    const shown = everything || own.length > 0 || nameHit || forced || any;
    if (shown) show.set(n.id, own);
    return shown;
  };
  core.kids('').forEach((a) => walk(a, false));
  return show;
}

function legend() {
  const box = el('p', 'gx-legend');
  const key = (sample, text) => { const k = el('span', 'gx-key'); k.append(sample, text); return k; };
  const on = el('span', 'gx-fill gx-swatch on s-live');
  on.append(el('span', 'gx-dot'));
  const unmarked = el('span', 'gx-fill gx-swatch unmarked');
  unmarked.append(el('span', 'gx-n', String(LEGEND_COUNT)));
  box.append(key(on, 'Shows up here'), key(el('span', `gx-n ${heatOf(LEGEND_COUNT)}`, String(LEGEND_COUNT)), 'Open tasks'), key(unmarked, 'Tasks, not marked'));
  return box;
}

function headRow(locked) {
  const row = el('div', 'gx-row gx-head');
  row.setAttribute('role', 'row');
  const corner = el('div', 'gx-corner');
  corner.setAttribute('role', 'columnheader');
  const tools = el('div', 'gx-tools');
  const tool = (label, run) => {
    const b = button('tool', label);
    b.disabled = locked;
    b.addEventListener('click', () => { run(); remember(); draw(); });
    return b;
  };
  tools.append(
    tool('Collapse all', () => { view.closed = new Set(core.kids('').map((a) => a.id)); }),
    tool('Expand all', () => view.closed.clear()),
  );
  corner.append(tools, legend());
  row.append(corner);
  [...COLS, TOTAL].forEach((col, i) => {
    const h = el('div', 'gx-colhead');
    h.dataset.col = i;
    h.setAttribute('role', 'columnheader');
    h.append(el('span', 'gx-collabel', col.name));
    row.append(h);
  });
  return row;
}

function nameCell(n) {
  const cell = el('div', 'gx-name');
  cell.setAttribute('role', 'rowheader');
  cell.style.setProperty('--d', n.depth);
  const open = button('gx-open', n.name);
  if (n.id !== core.INBOX) doubleTap(open, () => startEdit(open, n.name, (v) => saved(core.rename(n.id, v), v ? 'Renamed' : 'Back to the original name')));
  open.addEventListener('click', (e) => { e.stopPropagation(); if (!e.defaultPrevented) openNode(n.id); });
  if (n.kind === 'area') cell.append(el('span', 'caret'));
  else cell.addEventListener('click', () => openNode(n.id));
  cell.append(open);
  const pill = n.kind === 'feature' && statePill(n);
  if (pill) cell.append(pill);
  return cell;
}

function placeCell(n, col, i, list) {
  const box = el('div', 'gx-cell');
  box.setAttribute('role', 'cell');
  box.dataset.col = i;
  const markable = n.kind === 'feature' && col !== UNPLACED;
  if (!markable && !list.length) return box;
  const shows = markable && n.places.includes(col.id);
  const unmarked = markable && !shows && list.length > 0;
  const b = button(`gx-fill${shows ? ` on s-${n.state}` : ''}${unmarked ? ' unmarked' : ''}`);
  const what = [shows && 'shows up here', list.length && countText(list.length), unmarked && 'not marked as showing up here'].filter(Boolean).join(', ');
  b.title = `${n.name} · ${col.name}${what ? `: ${what}` : ''}`;
  b.setAttribute('aria-label', b.title);
  if (list.length) b.append(el('span', `gx-n ${heatOf(list.length)}`, String(list.length)));
  else if (shows) b.append(el('span', 'gx-dot'));
  const key = cellKey(n.id, col.id);
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    if (view.pop === key) { closePop(); return; }
    view.pop = key;
    drawPop();
  });
  cells.set(key, { b, n, col, list, markable, shows });
  box.append(b);
  return box;
}

function bodyRow(n, list, total, closed) {
  const isArea = n.kind === 'area';
  const row = el('div', `gx-row gx-body ${n.kind}${closed ? ' closed' : ''}`);
  row.dataset.id = n.id;
  row.setAttribute('role', 'row');
  row.append(nameCell(n));
  COLS.forEach((col, i) => row.append(placeCell(n, col, i, list.filter((t) => colOf(t) === col.id))));
  const sum = el('div', 'gx-total');
  sum.setAttribute('role', 'cell');
  sum.dataset.col = COLS.length;
  if (total) sum.append(el('span', isArea ? 'count' : null, String(total)));
  row.append(sum);
  if (isArea) {
    row.setAttribute('aria-expanded', String(!closed));
    row.addEventListener('click', () => {
      if (narrowing()) return;
      view.closed.has(n.id) ? view.closed.delete(n.id) : view.closed.add(n.id);
      remember();
      draw();
    });
  }
  return row;
}

function footRow(all) {
  const row = el('div', 'gx-row gx-foot');
  row.setAttribute('role', 'row');
  const name = el('div', 'gx-name', 'Open tasks in each place');
  name.setAttribute('role', 'rowheader');
  row.append(name);
  [...COLS.map((col) => all.filter((t) => colOf(t) === col.id).length), all.length].forEach((k, i) => {
    const c = el('div', i === COLS.length ? 'gx-total' : 'gx-cell', k ? String(k) : '');
    c.setAttribute('role', 'cell');
    c.dataset.col = i;
    row.append(c);
  });
  return row;
}

function taskLine(t) {
  const line = el('div', 'gx-task');
  const open = taskRow(t);
  open.addEventListener('click', () => { if (PHONE.matches) closePop(); });
  const move = el('select', 'home-pick gx-move');
  move.setAttribute('aria-label', `Move NSC-${t.n} to another place`);
  move.append(Object.assign(el('option', null, 'Move to place…'), { value: '', selected: true, disabled: true }));
  for (const col of [UNPLACED, ...core.PLACES]) {
    if (col.id !== colOf(t)) move.append(Object.assign(el('option', null, col.name), { value: col.id || UNPLACED_VALUE }));
  }
  move.addEventListener('change', () => {
    const to = move.selectedOptions[0].textContent;
    saved(core.setTaskPlace(t.n, move.value === UNPLACED_VALUE ? UNPLACED.id : move.value), `Moved NSC-${t.n} to ${to}`);
  });
  line.append(open, move);
  return line;
}

function closePop() {
  view.pop = null;
  pop.remove();
  grid.querySelector('.is-open')?.classList.remove('is-open');
}

function placePop(anchor, sheet) {
  pop.classList.toggle('sheet', sheet);
  pop.style.left = '';
  pop.style.top = '';
  if (sheet) {
    anchor.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const hidden = anchor.getBoundingClientRect().bottom - pop.getBoundingClientRect().top;
    if (hidden > 0) scroller.scrollBy(0, hidden + POP_GAP);
    return;
  }
  const g = grid.getBoundingClientRect();
  const s = scroller.getBoundingClientRect();
  const a = anchor.getBoundingClientRect();
  const minLeft = Math.max(g.left, s.left) - g.left + POP_GAP;
  const maxLeft = Math.min(g.right, s.right) - g.left - pop.offsetWidth - POP_GAP;
  const roomBelow = s.bottom - a.bottom;
  const below = roomBelow >= pop.offsetHeight + POP_GAP || roomBelow >= a.top - s.top;
  pop.style.left = `${Math.max(minLeft, Math.min(a.left - g.left, maxLeft))}px`;
  pop.style.top = `${below ? a.bottom - g.top + POP_GAP : a.top - g.top - POP_GAP - pop.offsetHeight}px`;
}

function drawPop() {
  const c = cells.get(view.pop);
  if (!c) { closePop(); return; }
  const refocus = pop.contains(document.activeElement);
  const sheet = PHONE.matches;
  const title = `${c.n.name} · ${c.col.name}`;
  pop.replaceChildren();
  pop.setAttribute('aria-label', title);
  const head = el('div', 'gx-pop-head');
  const x = button('p-close', '×');
  x.setAttribute('aria-label', 'Close');
  x.addEventListener('click', closePop);
  head.append(el('h3', 'gx-pop-title', title), x);
  pop.append(head);
  if (c.markable) {
    const tog = button('tog', 'Shows up here');
    tog.setAttribute('aria-pressed', String(c.shows));
    tog.addEventListener('click', () => saved(core.togglePlace(c.n.id, c.col.id), `${c.n.name} ${c.shows ? 'no longer shows' : 'now shows'} up on ${c.col.name}`));
    pop.append(tog);
    if (c.list.length && !c.shows) pop.append(el('p', 'hint', UNMARKED_HINT));
  }
  if (!c.list.length) pop.append(el('p', 'hint', 'No open tasks here.'));
  c.list.forEach((t) => pop.append(taskLine(t)));
  (sheet ? document.body : grid).append(pop);
  grid.querySelector('.is-open')?.classList.remove('is-open');
  c.b.classList.add('is-open');
  placePop(c.b, sheet);
  if (refocus) (pop.querySelector('.tog') || x).focus();
}

function setHot(col) {
  if (col === view.hot) return;
  grid.querySelector('.gx-colhead.hot')?.classList.remove('hot');
  view.hot = col;
  const head = col == null ? null : grid.querySelector(`.gx-colhead[data-col="${col}"]`);
  band.hidden = !head;
  if (!head) return;
  head.classList.add('hot');
  band.style.left = `${head.offsetLeft}px`;
  band.style.width = `${head.offsetWidth}px`;
}

function draw() {
  const show = shownTasks();
  const forceOpen = narrowing();
  const deep = (id) => (show.get(id) || []).concat(...core.kids(id).map((c) => deep(c.id)));
  cells = new Map();
  view.hot = null;
  band.hidden = true;
  const rows = [];
  const walk = (n) => {
    if (!show.has(n.id)) return;
    const own = show.get(n.id);
    const inside = n.kind === 'area' ? deep(n.id) : own;
    const closed = n.kind === 'area' && !forceOpen && view.closed.has(n.id);
    rows.push(bodyRow(n, closed ? inside : own, inside.length, closed));
    if (!closed) core.kids(n.id).forEach(walk);
  };
  core.kids('').forEach(walk);
  const all = [...show.values()].flat();
  grid.replaceChildren(...(rows.length ? [headRow(forceOpen), ...rows, footRow(all), band] : [el('p', 'empty', EMPTY)]));
  const total = core.tasks().length;
  const feats = core.nodes().filter((n) => n.kind === 'feature').length;
  shell.setCount(`${INTRO} ${forceOpen ? `${all.length} of ${total} open tasks match.` : `${feats} features · ${total} open tasks.`}`);
  drawPop();
}

grid.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') setHot(e.target.closest?.(HOVER_CELLS)?.dataset.col ?? null); });
grid.addEventListener('pointerleave', () => setHot(null));
// Capture phase: a change made inside the popover redraws it before a bubbling click would get here.
document.addEventListener('click', (e) => { if (view.pop && !e.target.closest?.(KEEP_POP)) closePop(); }, true);
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !view.pop || document.querySelector('.edit')) return;
  e.stopPropagation();
  closePop();
}, true);

PHONE.addEventListener('change', draw);
shell.onState(draw);
core.onChange(draw);
draw();
core.init();
