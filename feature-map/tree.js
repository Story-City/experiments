// Tree: the whole product as one mind map. Areas branch from the root (to both sides on a wide screen, to the
// right on a phone) and features from their area; open tasks show as a count on their feature, never as nodes.
import * as core from './core.js';
import { el, statePill, mountShell, openNode, startEdit, doubleTap, saved, enableDrag, draggable } from './ui.js';

const LENS = 'tree';
const ROOT = '';
const ROOT_NAME = 'Story City app';
const INK_DARK = '#1d2433';
const INK_LIGHT = '#ffffff';
const AREA_COLOURS = [
  ['#7c5cff', INK_LIGHT], ['#ff7a59', INK_DARK], ['#22a7f0', INK_DARK], ['#f5b400', INK_DARK], ['#2fbf71', INK_DARK],
  ['#ff5c8a', INK_DARK], ['#00b8a9', INK_DARK], ['#9b6bff', INK_DARK], ['#ff9f1c', INK_DARK], ['#3d7bfd', INK_LIGHT],
  ['#e05cd6', INK_DARK], ['#5bbf3a', INK_DARK], ['#8a8f98', INK_DARK],
];
const INBOX_COLOURS = ['var(--muted)', 'var(--ink)'];
const PLANNED = ['idea', 'parked'];
const PHONE = matchMedia('(max-width: 700px)');
const SVG_NS = 'http://www.w3.org/2000/svg';
const RIGHT = 1;
const LEFT = -1;
const COL_GAP = 72;
const ROW_GAP = 3;
const AREA_GAP = 12;
const PAD = 16;
const ZOOM_MAX = 1;
const ZOOM_MIN = 0.05;
const ZOOM_STEP = 1.3;
const WHEEL_ZOOM = 0.01;
const STATE_WORD_ZOOM = 0.7;
const KEY_COUNT = '3';
const PRINT_THEME = 'light';

const shell = mountShell(LENS);
const view = { closed: new Set(), z: ZOOM_MAX, fitted: !PHONE.matches, tw: 0, th: 0, ox: 0, oy: 0, lead: 0, rootY: 0, ready: false };
const els = new Map();

const pane = el('div', 'tr-view');
const space = el('div', 'tr-space');
const canvas = el('div', 'tr-canvas');
const links = document.createElementNS(SVG_NS, 'svg');
links.setAttribute('class', 'tr-links');
links.setAttribute('aria-hidden', 'true');
canvas.append(links);
space.append(canvas);
pane.append(space);
const tools = el('div', 'tr-tools');
const legend = el('details', 'tr-legend');
shell.stage.append(pane, tools, legend);

const btn = (label, title, run) => { const b = el('button', 'tool', label); b.type = 'button'; b.title = title; b.setAttribute('aria-label', title); b.addEventListener('click', run); return b; };
const zoomOut = btn('−', 'Zoom out', () => update(view.z / ZOOM_STEP));
const zoomIn = btn('+', 'Zoom in', () => update(view.z * ZOOM_STEP));
const zoomText = el('span', 'tr-zoom');
tools.append(zoomOut, zoomText, zoomIn, btn('Fit', 'Fit the whole map on the screen', () => update(0)));

legend.open = !PHONE.matches;
legend.append(el('summary', null, 'Key'));
const keys = el('ul');
for (const s of core.STATES) {
  const key = el('li', `tr-key${PLANNED.includes(s.id) ? ' planned' : ''}`);
  key.title = s.hint;
  key.append(el('i', `tr-dot s-${s.id}`), s.label);
  keys.append(key);
}
const countKey = el('li', 'tr-key-count');
countKey.append(el('span', 'count', KEY_COUNT), 'open tasks');
keys.append(countKey);
legend.append(keys);

const renamer = (n, name) => () => startEdit(name, n.name, (v) => saved(core.rename(n.id, v), v ? 'Renamed' : 'Back to the original name'));

function countChip(shown, total, narrowing) {
  const c = el('span', `count${total ? '' : ' none'}`, narrowing && shown !== total ? `${shown} of ${total}` : String(total));
  c.title = 'Open tasks';
  return c;
}

function areaNode(n, count) {
  const node = el('div', `tr-node area${n.id === core.INBOX ? ' inbox' : ''}`);
  const name = el('span', 'tr-name', n.name);
  const more = el('button', 'tr-more', '⋯'); more.type = 'button';
  more.title = 'Details and open tasks';
  more.addEventListener('click', (e) => { e.stopPropagation(); openNode(n.id); });
  node.append(name, count, more, el('span', 'tr-fold'));
  node.addEventListener('click', () => (core.kids(n.id).length ? toggle(n.id) : openNode(n.id)));
  // The first click of a double-click has already folded the area, so fold it back before renaming.
  if (n.id !== core.INBOX) doubleTap(name, () => { if (core.kids(n.id).length) toggle(n.id); renamer(n, name)(); });
  return node;
}

function featureNode(n, count) {
  const node = el('div', `tr-node feature${PLANNED.includes(n.state) ? ' planned' : ''}`);
  const name = el('span', 'tr-name', n.name);
  const pill = statePill(n);
  node.append(el('i', `tr-dot s-${n.state}`), name);
  if (pill) { pill.classList.add('tr-state'); node.append(pill); }
  node.append(count);
  node.addEventListener('click', () => openNode(n.id));
  doubleTap(name, renamer(n, name));
  draggable(node, { node: n.id }, n.name);
  return node;
}

function draw() {
  if (!view.ready) return;
  const { q, filter } = shell.state;
  const narrowing = q.trim() !== '' || filter !== 'all';
  els.forEach((e) => e.remove());
  els.clear();
  els.set(ROOT, el('div', 'tr-node root', ROOT_NAME));
  let feats = 0;
  let lit = 0;
  const walk = (n, colours) => {
    const all = core.tasksIn(n.id, true);
    const shown = all.filter((t) => core.matches(t, q, filter));
    const inside = core.kids(n.id).map((c) => walk(c, colours)).some(Boolean);
    const on = !narrowing || shown.length > 0 || inside || (filter === 'all' && core.nodeMatches(n, q));
    const count = countChip(shown.length, all.length, narrowing);
    const node = n.kind === 'area' ? areaNode(n, count) : featureNode(n, count);
    node.dataset.id = n.id;
    if (n.blurb) node.title = n.blurb;
    node.style.setProperty('--area', colours[0]);
    node.style.setProperty('--on', colours[1]);
    node.classList.toggle('dim', !on);
    els.set(n.id, node);
    if (n.kind === 'feature') { feats++; if (on) lit++; }
    return on;
  };
  const areas = core.kids(ROOT);
  areas.forEach((a, i) => walk(a, a.id === core.INBOX ? INBOX_COLOURS : AREA_COLOURS[i % AREA_COLOURS.length]));
  canvas.append(...els.values());
  const named = areas.filter((a) => a.id !== core.INBOX).length;
  shell.setCount(`The whole product in one picture: ${feats} features in ${named} areas. ${narrowing ? `${lit} of ${feats} match; the rest are faded.` : 'Solid = designed or further; dashed = an idea or parked.'}`);
  update();
}

function layout() {
  const fold = (id, hidden) => core.kids(id).reduce((sum, c) => { els.get(c.id).hidden = hidden; return sum + 1 + fold(c.id, hidden); }, 0);
  for (const a of core.kids(ROOT)) {
    const closed = view.closed.has(a.id);
    const node = els.get(a.id);
    node.classList.toggle('closed', closed);
    node.setAttribute('aria-expanded', String(!closed));
    node.querySelector('.tr-fold').textContent = fold(a.id, closed);
  }
  const box = new Map();
  els.forEach((e, id) => { if (!e.hidden) box.set(id, { w: e.offsetWidth, h: e.offsetHeight }); });
  const shown = (id) => core.kids(id).filter((c) => box.has(c.id));
  const span = new Map();
  const measure = (id, gap) => {
    const inner = shown(id).reduce((sum, c) => sum + measure(c.id, ROW_GAP), 0);
    span.set(id, Math.max(box.get(id).h, inner) + gap);
    return span.get(id);
  };
  const areas = shown(ROOT);
  const spans = areas.map((a) => measure(a.id, AREA_GAP));
  const total = spans.reduce((sum, h) => sum + h, 0);
  let split = areas.length;
  if (!PHONE.matches) {
    let above = 0;
    let off = Infinity;
    spans.forEach((h, i) => { above += h; if (Math.abs(total - 2 * above) < off) { off = Math.abs(total - 2 * above); split = i + 1; } });
  }
  const root = Object.assign(box.get(ROOT), { x: 0 });
  root.y = -root.h / 2;
  const put = (id, side, far, top, width) => {
    const b = box.get(id);
    const kids = shown(id);
    Object.assign(b, { x: side === RIGHT ? root.w + far : -far - b.w, y: top + (span.get(id) - b.h) / 2, side });
    let at = top + (span.get(id) - kids.reduce((sum, c) => sum + span.get(c.id), 0)) / 2;
    for (const c of kids) { put(c.id, side, far + (width ?? b.w) + COL_GAP, at); at += span.get(c.id); }
  };
  for (const [list, side] of [[areas.slice(0, split), RIGHT], [areas.slice(split), LEFT]]) {
    const column = Math.max(0, ...list.map((a) => box.get(a.id).w));
    let top = -list.reduce((sum, a) => sum + span.get(a.id), 0) / 2;
    for (const a of list) { put(a.id, side, COL_GAP, top, column); top += span.get(a.id); }
    if (side === RIGHT) view.lead = root.w + COL_GAP + column;
  }
  const all = [...box.values()];
  const minX = Math.min(...all.map((b) => b.x));
  const minY = Math.min(...all.map((b) => b.y));
  view.tw = Math.max(...all.map((b) => b.x + b.w)) - minX;
  view.th = Math.max(...all.map((b) => b.y + b.h)) - minY;
  view.rootY = -minY;
  box.forEach((b, id) => {
    b.x -= minX;
    b.y -= minY;
    els.get(id).classList.toggle('left', b.side === LEFT);
    els.get(id).style.left = `${b.x}px`;
    els.get(id).style.top = `${b.y}px`;
  });
  links.replaceChildren();
  links.setAttribute('width', view.tw);
  links.setAttribute('height', view.th);
  for (const n of core.nodes()) {
    const b = box.get(n.id);
    if (!b) continue;
    const p = box.get(n.parent);
    const node = els.get(n.id);
    const x1 = b.side === RIGHT ? p.x + p.w : p.x, x2 = b.side === RIGHT ? b.x : b.x + b.w, y1 = p.y + p.h / 2, y2 = b.y + b.h / 2, mid = (x1 + x2) / 2;
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', `M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`);
    path.setAttribute('class', `${n.kind}${node.classList.contains('dim') ? ' dim' : ''}`);
    path.style.stroke = node.style.getPropertyValue('--area');
    links.append(path);
  }
}

const fitZoom = () => Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, (pane.clientWidth - 2 * PAD) / view.tw, (pane.clientHeight - 2 * PAD) / view.th));

// Lays out and zooms to z (0 = fit), keeping the point of the map under (px, py) of the pane where it was.
function update(z = view.fitted ? 0 : view.z, px = pane.clientWidth / 2, py = pane.clientHeight / 2) {
  const fx = view.tw ? (pane.scrollLeft + px - view.ox) / (view.tw * view.z) : 0;
  const fy = view.th ? (pane.scrollTop + py - view.oy) / (view.th * view.z) : 0;
  const settle = () => { layout(); view.z = Math.min(ZOOM_MAX, Math.max(fitZoom(), z)); };
  const near = canvas.classList.contains('tr-near');
  settle();
  // The state words change every feature's width, so the map is laid out again when they come or go.
  if (canvas.classList.toggle('tr-near', view.z >= STATE_WORD_ZOOM) !== near) settle();
  view.fitted = view.z <= fitZoom();
  const w = view.tw * view.z, h = view.th * view.z;
  const fullW = Math.max(pane.clientWidth, w + 2 * PAD), fullH = Math.max(pane.clientHeight, h + 2 * PAD);
  view.ox = (fullW - w) / 2;
  view.oy = (fullH - h) / 2;
  space.style.width = `${fullW}px`;
  space.style.height = `${fullH}px`;
  canvas.style.transform = `translate(${view.ox}px, ${view.oy}px) scale(${view.z})`;
  canvas.style.setProperty('--tw', view.tw);
  canvas.style.setProperty('--th', view.th);
  pane.scrollLeft = fx * w + view.ox - px;
  pane.scrollTop = fy * h + view.oy - py;
  zoomOut.disabled = view.fitted;
  zoomIn.disabled = view.z >= ZOOM_MAX;
  zoomText.textContent = `${Math.round(view.z * 100)}%`;
}

function toggle(id) {
  const node = els.get(id);
  const was = node.getBoundingClientRect();
  view.closed.has(id) ? view.closed.delete(id) : view.closed.add(id);
  update();
  const now = node.getBoundingClientRect();
  pane.scrollBy(now.left - was.left, now.top - was.top);
}

function begin() {
  view.ready = true;
  draw();
  if (!PHONE.matches) return;
  update((pane.clientWidth - 2 * PAD) / view.lead);
  pane.scrollTo(0, view.oy + view.rootY * view.z - pane.clientHeight / 2);
}

pane.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('.tr-node[data-id]')) return;
  const from = { x: e.clientX + pane.scrollLeft, y: e.clientY + pane.scrollTop };
  const move = (m) => pane.scrollTo(from.x - m.clientX, from.y - m.clientY);
  const stop = () => {
    pane.classList.remove('panning');
    removeEventListener('pointermove', move);
    removeEventListener('pointerup', stop);
    removeEventListener('pointercancel', stop);
  };
  pane.classList.add('panning');
  addEventListener('pointermove', move);
  addEventListener('pointerup', stop);
  addEventListener('pointercancel', stop);
});
pane.addEventListener('wheel', (e) => {
  if (!e.ctrlKey && !e.metaKey) return;
  e.preventDefault();
  const r = pane.getBoundingClientRect();
  update(view.z * Math.exp(-e.deltaY * WHEEL_ZOOM), e.clientX - r.left, e.clientY - r.top);
}, { passive: false });

let pinch = null;
const spread = (e) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
pane.addEventListener('touchstart', (e) => { pinch = e.touches.length === 2 ? { spread: spread(e), z: view.z } : null; }, { passive: true });
pane.addEventListener('touchmove', (e) => {
  if (!pinch || e.touches.length !== 2) return;
  if (e.cancelable) e.preventDefault();
  const r = pane.getBoundingClientRect();
  update(pinch.z * spread(e) / pinch.spread, (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left, (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top);
}, { passive: false });
pane.addEventListener('touchend', () => { pinch = null; });
pane.addEventListener('touchcancel', () => { pinch = null; });
new ResizeObserver(() => { if (view.ready) update(); }).observe(pane);
// Paper is white: map2.css keeps its light colours whenever the page carries this theme.
let screenTheme;
addEventListener('beforeprint', () => { screenTheme = document.documentElement.dataset.theme; document.documentElement.dataset.theme = PRINT_THEME; });
addEventListener('afterprint', () => { if (screenTheme) document.documentElement.dataset.theme = screenTheme; else delete document.documentElement.dataset.theme; });

enableDrag({
  scroller: pane,
  hit(payload, under) {
    const id = under.closest('.tr-node')?.dataset.id;
    const moving = core.node(payload.node);
    if (!id || !moving || moving.parent === id || !core.canMove(moving.id, id)) return null;
    return { el: els.get(id), mode: 'in', id };
  },
  drop(payload, hit) {
    view.closed.delete(hit.id);
    saved(core.move(payload.node, hit.id, null), `Put ${core.node(payload.node).name} inside ${core.node(hit.id).name}`);
  },
});

shell.onState(draw);
core.onChange(draw);
// ui.js adds this lens's stylesheet as the page starts; the map is measured from styled nodes, so it waits for it.
const sheet = document.querySelector(`link[href^="${LENS}.css"]`);
if (sheet.sheet) begin(); else ['load', 'error'].forEach((type) => sheet.addEventListener(type, begin, { once: true }));
core.init();
