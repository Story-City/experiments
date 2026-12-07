// Outline: every area, feature and task in one indented list, in the order a player meets them.
import * as core from './core.js';
import { el, chip, statePill, taskChips, statusDot, mountShell, openTask, openNode, startEdit, saved, enableDrag, draggable } from './ui.js';

const OPEN_KEY = 'fm-outline-open';
const EDGE_PART = 0.28;
const DOUBLE_TAP_MS = 300;
const nameTap = { id: null, at: 0, timer: null };
const shell = mountShell('outline');
const view = { open: new Set(), state: 'all' };
try { view.open = new Set(JSON.parse(sessionStorage.getItem(OPEN_KEY) || '[]')); } catch (e) { /* starts collapsed: the areas alone fit one screen */ }
const remember = () => { try { sessionStorage.setItem(OPEN_KEY, JSON.stringify([...view.open])); } catch (e) { /* private window */ } };

const tools = el('div', 'ol-tools');
const list = el('div', 'ol');
list.setAttribute('role', 'tree');
shell.stage.append(tools, list);

const narrowing = () => shell.state.q.trim() !== '' || shell.state.filter !== 'all' || view.state !== 'all';

function visibleSet() {
  // While searching or filtering: a feature shows when its name matches, or a task inside it matches.
  const { q, filter } = shell.state;
  const keepTask = (t) => core.matches(t, q, filter);
  const show = new Map();
  const walk = (n, forced) => {
    const nameHit = core.nodeMatches(n, q) && filter === 'all';
    const stateOk = view.state === 'all' || n.kind === 'area' || n.state === view.state;
    const own = core.tasksIn(n.id, false).filter((t) => (forced || nameHit ? filter === 'all' || keepTask(t) : keepTask(t)));
    let any = false;
    for (const c of core.kids(n.id)) any = walk(c, forced || nameHit) || any;
    const selfShown = stateOk && (own.length > 0 || nameHit || forced || (!q.trim() && filter === 'all'));
    if (selfShown || any) show.set(n.id, stateOk ? own : []);
    return selfShown || any;
  };
  core.kids('').forEach((a) => walk(a, false));
  return show;
}

function stateBar(id) {
  const counts = {};
  const walk = (n) => { if (n.kind === 'feature') counts[n.state] = (counts[n.state] || 0) + 1; core.kids(n.id).forEach(walk); };
  walk(core.node(id));
  const bar = el('span', 'statebar');
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  bar.title = core.STATES.filter((s) => counts[s.id]).map((s) => `${counts[s.id]} ${s.label.toLowerCase()}`).join(' · ');
  for (const s of core.STATES) if (counts[s.id]) bar.append(Object.assign(el('i', `s-${s.id}`), { style: `flex:${counts[s.id] / total}` }));
  return bar;
}

function nodeRow(n, shownTasks, isOpen) {
  const row = el('div', `ol-row ${n.kind}${isOpen ? ' open' : ''}`);
  row.dataset.id = n.id;
  row.style.setProperty('--d', n.depth);
  row.setAttribute('role', 'treeitem');
  row.setAttribute('aria-expanded', String(isOpen));
  const name = el('span', 'ol-name', n.name);
  row.append(el('span', 'caret'), name);
  if (n.kind === 'area') {
    if (n.blurb) row.append(el('span', 'ol-blurb', n.blurb));
    row.append(el('span', 'grow'));
    if (n.id !== core.INBOX) row.append(stateBar(n.id));
  } else {
    const pill = statePill(n);
    if (pill) row.append(pill);
    if (n.places.length) row.append(el('span', 'ol-places', n.places.map(core.placeName).join(' · ')));
    row.append(el('span', 'grow'));
    const s = core.stats(n.id);
    if (n.decision || s.decisions) row.append(chip('decide', n.decision ? 'Decision' : `${s.decisions} to decide`));
    if (s.dupes) row.append(chip('dupe', `${s.dupes} similar`, 'Likely duplicates inside'));
    if (n.priority) row.append(chip(`pri-${n.priority}`, n.priority.toUpperCase()));
    if (n.owner) row.append(chip('owner', n.owner));
  }
  const total = core.stats(n.id).tasks;
  const count = el('span', `count${total ? '' : ' none'}`, narrowing() && shownTasks !== total ? `${shownTasks} of ${total}` : String(total));
  count.title = 'Open tasks';
  const more = el('button', 'more', '⋯'); more.type = 'button';
  more.title = 'Details, flags and new task';
  more.addEventListener('click', (e) => { e.stopPropagation(); openNode(n.id); });
  row.append(count, more);
  const act = () => {
    if (narrowing()) { openNode(n.id); return; }
    view.open.has(n.id) ? view.open.delete(n.id) : view.open.add(n.id);
    remember();
    draw();
  };
  // A click on the name waits a moment before acting: acting redraws the list, and the second
  // click of a double-click would then land on a new row and never rename anything.
  row.addEventListener('click', (e) => {
    clearTimeout(nameTap.timer);
    if (!e.target.closest('.ol-name') || n.id === core.INBOX) { act(); return; }
    if (nameTap.id === n.id && Date.now() - nameTap.at < DOUBLE_TAP_MS) {
      nameTap.id = null;
      startEdit(name, n.name, (v) => saved(core.rename(n.id, v), v ? 'Renamed' : 'Back to the original name'));
      return;
    }
    Object.assign(nameTap, { id: n.id, at: Date.now(), timer: setTimeout(act, DOUBLE_TAP_MS) });
  });
  if (n.id !== core.INBOX) draggable(row, { node: n.id }, n.name);
  return row;
}

function taskRow(t, depth) {
  const row = el('div', 'ol-row task');
  row.dataset.n = t.n;
  row.style.setProperty('--d', depth);
  row.setAttribute('role', 'treeitem');
  row.append(statusDot(t), el('span', 'nsc', String(t.n)), el('span', 'ol-name', t.name), el('span', 'grow'), taskChips(t));
  row.addEventListener('click', () => openTask(t.n));
  draggable(row, { task: t.n }, `NSC-${t.n} ${t.name}`);
  return row;
}

function addRow(parent, depth) {
  const b = el('button', 'ol-add', parent.kind === 'area' ? '+ Add a feature' : '+ Add a part'); b.type = 'button';
  b.style.setProperty('--d', depth);
  b.addEventListener('click', async () => {
    const res = await saved(core.addNode(parent.id), 'Added. Name it, then drag tasks into it');
    const name = list.querySelector(`.ol-row[data-id="${res.id}"] .ol-name`);
    name?.scrollIntoView({ block: 'center' });
    startEdit(name, core.node(res.id).name, (v) => v && core.rename(res.id, v));
  });
  return b;
}

function drawTools() {
  tools.replaceChildren();
  const btn = (label, run) => { const b = el('button', 'tool', label); b.type = 'button'; b.addEventListener('click', run); return b; };
  tools.append(
    btn('Expand all', () => { core.nodes().forEach((n) => view.open.add(n.id)); remember(); draw(); }),
    btn('Show features', () => { view.open = new Set(core.nodes().filter((n) => n.kind === 'area' || core.kids(n.id).length).map((n) => n.id)); remember(); draw(); }),
    btn('Collapse', () => { view.open.clear(); remember(); draw(); }),
  );
  const pick = el('div', 'statepick');
  pick.setAttribute('role', 'group');
  pick.setAttribute('aria-label', 'Show features that are');
  const feats = core.nodes().filter((n) => n.kind === 'feature');
  for (const [id, label] of [['all', 'All'], ...core.STATES.map((s) => [s.id, s.label])]) {
    const n = id === 'all' ? feats.length : feats.filter((f) => f.state === id).length;
    const b = el('button', `statebtn${id === 'all' ? '' : ' s-' + id}`, `${label} ${n}`); b.type = 'button';
    b.setAttribute('aria-pressed', String(view.state === id));
    b.addEventListener('click', () => { view.state = id; draw(); });
    pick.append(b);
  }
  tools.append(pick);
}

function draw() {
  drawTools();
  const show = visibleSet();
  const forceOpen = narrowing();
  list.replaceChildren();
  let shownTasks = 0;
  const walk = (n) => {
    if (!show.has(n.id)) return;
    const own = show.get(n.id);
    const deepShown = (id) => (show.get(id) || []).length + core.kids(id).reduce((s, c) => s + deepShown(c.id), 0);
    const isOpen = forceOpen || view.open.has(n.id);
    list.append(nodeRow(n, deepShown(n.id), isOpen));
    if (!isOpen) return;
    own.forEach((t) => { list.append(taskRow(t, n.depth + 1)); shownTasks++; });
    core.kids(n.id).forEach(walk);
    if (!forceOpen && n.id !== core.INBOX) list.append(addRow(n, n.depth + 1));
  };
  core.kids('').forEach(walk);
  if (!list.children.length) list.append(el('p', 'empty', 'Nothing matches. Clear the search or pick All.'));
  const feats = core.nodes().filter((n) => n.kind === 'feature');
  const total = core.tasks().length;
  const date = new Date(core.pulledMs).toLocaleDateString('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  shell.setCount(`Find the feature before you file a task. ${feats.length} features · ${narrowing() ? `${[...show.values()].reduce((s, a) => s + a.length, 0)} of ${total}` : total} open tasks · from Notion ${date}.`);
}

enableDrag({
  hit(payload, under, x, y) {
    const row = under.closest('.ol-row');
    if (!row) return null;
    if (payload.task) {
      const id = row.dataset.id || core.tasks().find((t) => String(t.n) === row.dataset.n)?.home;
      const target = core.node(id);
      if (!target || target.kind !== 'feature' || core.tasks().find((t) => t.n === payload.task).home === id) return null;
      return { el: list.querySelector(`.ol-row[data-id="${id}"]`) || row, mode: 'in', id };
    }
    const target = core.node(row.dataset.id);
    const moving = core.node(payload.node);
    if (!target || target.id === moving.id || target.id === core.INBOX) return null;
    const r = row.getBoundingClientRect();
    const part = (y - r.top) / r.height;
    const edge = part < EDGE_PART ? 'before' : part > 1 - EDGE_PART ? 'after' : 'in';
    if (moving.kind === 'area') return target.kind === 'area' ? { el: row, mode: edge === 'in' ? 'before' : edge, id: target.id } : null;
    if (target.kind === 'area' || edge === 'in') return core.canMove(moving.id, target.id) ? { el: row, mode: 'in', id: target.id } : null;
    return core.canMove(moving.id, target.parent) ? { el: row, mode: edge, id: target.id } : null;
  },
  drop(payload, hit) {
    if (payload.task) {
      view.open.add(hit.id); remember();
      saved(core.moveTask(payload.task, hit.id), `Moved NSC-${payload.task} to ${core.node(hit.id).name}`);
      return;
    }
    const target = core.node(hit.id);
    const name = core.node(payload.node).name;
    if (hit.mode === 'in') {
      view.open.add(hit.id); remember();
      saved(core.move(payload.node, hit.id, null), `Put ${name} inside ${target.name}`);
      return;
    }
    const sibs = core.kids(target.parent).filter((s) => s.id !== payload.node);
    const before = hit.mode === 'before' ? target.id : sibs[sibs.findIndex((s) => s.id === target.id) + 1]?.id || null;
    saved(core.move(payload.node, target.parent, before), `Moved ${name}`);
  },
});

shell.onState(draw);
core.onChange(draw);
draw();
core.init();
