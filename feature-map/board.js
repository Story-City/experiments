// Board: every feature as a card, in a column for where it stands and a lane for its area.
import * as core from './core.js';
import { el, chip, mountShell, openNode, startEdit, doubleTap, saved, enableDrag, draggable } from './ui.js';

const TAB_KEY = 'fm-board-tab';
const ALL = 'all';
const PHONE = matchMedia('(max-width: 700px)');
const ACROSS = [{ over: 30, cards: 3 }, { over: 12, cards: 2 }];
const INTRO = 'What is live, being built, designed or only an idea.';
const NO_MATCH = 'Nothing matches. Clear the search or pick All.';
const NO_MATCH_TAB = 'Nothing matches on this tab. Try another, or clear the search.';
const NO_FEATURES = 'No features yet';
const INBOX_NOTE = 'Tasks with no feature yet. File them in the Outline.';
const OUTLINE_URL = '?v=outline';

const shell = mountShell('board');
const tabIds = [...core.STATES.map((s) => s.id), ALL];
const view = { tab: tabIds[0] };
try { const kept = sessionStorage.getItem(TAB_KEY); if (tabIds.includes(kept)) view.tab = kept; } catch (e) { /* private window: starts on the first tab */ }

const summary = el('div', 'bd-sum');
const tabs = el('div', 'statepick bd-tabs');
const body = el('div', 'bd-scroll');
shell.stage.append(summary, tabs, body);

const narrowing = () => shell.state.q.trim() !== '' || shell.state.filter !== 'all';
const across = (count) => ACROSS.find((a) => count > a.over)?.cards || 1;
const sum = (counts) => Object.values(counts).reduce((a, b) => a + b, 0);
const part = (shown, total) => (narrowing() && shown !== total ? `${shown} of ${total}` : String(total));
const tasksText = (shown, total) => `${part(shown, total)} open task${total === 1 ? '' : 's'}`;
const tint = (node, state) => { node.style.setProperty('--c', `var(--${state})`); node.style.setProperty('--c-bg', `var(--${state}-bg)`); };
const renames = (name, n) => doubleTap(name, () => startEdit(name, n.name, (v) => saved(core.rename(n.id, v), v ? 'Renamed' : 'Back to the original name')));

function shownTasks(n) {
  const { q, filter } = shell.state;
  const all = core.tasksIn(n.id, true);
  if (!narrowing() || (filter === 'all' && core.nodeMatches(n, q))) return all;
  const hits = all.filter((t) => core.matches(t, q, filter));
  return hits.length ? hits : null;
}

function collect() {
  const lanes = new Map(core.kids('').map((a) => [a.id, { area: a, cells: {}, cards: 0, tasks: new Set() }]));
  const totals = {};
  const shown = {};
  for (const s of core.STATES) { totals[s.id] = 0; shown[s.id] = 0; }
  for (const n of core.nodes()) {
    if (n.kind !== 'feature' || !core.stateOf(n.state)) continue;
    totals[n.state]++;
    const tasks = shownTasks(n);
    if (!tasks) continue;
    shown[n.state]++;
    const lane = lanes.get(core.areaOf(n.id).id);
    (lane.cells[n.state] ??= []).push({ n, tasks: tasks.length });
    lane.cards++;
    tasks.forEach((t) => lane.tasks.add(t.n));
  }
  const inbox = lanes.get(core.INBOX);
  if (inbox) core.tasksIn(core.INBOX).filter((t) => core.matches(t, shell.state.q, shell.state.filter)).forEach((t) => inbox.tasks.add(t.n));
  return { lanes: [...lanes.values()].filter((l) => !narrowing() || l.cards || l.tasks.size), totals, shown };
}

function card({ n, tasks }, area, canDrag) {
  const s = core.stats(n.id);
  const c = el('div', 'bd-card');
  c.dataset.id = n.id;
  tint(c, n.state);
  const name = el('span', 'bd-name', n.name);
  const count = el('span', `count${s.tasks ? '' : ' none'}`, part(tasks, s.tasks));
  count.title = 'Open tasks';
  if (n.parent !== area.id) c.append(el('span', 'bd-kicker', core.node(n.parent).name));
  c.append(name, count);
  const chips = el('span', 'chips bd-chips');
  if (s.dupes) chips.append(chip('dupe', `${s.dupes} similar`, 'Likely duplicates inside'));
  if (n.decision || s.decisions) chips.append(chip('decide', n.decision ? 'Decision' : `${s.decisions} to decide`));
  if (chips.children.length) c.append(chips);
  c.addEventListener('click', () => openNode(n.id));
  renames(name, n);
  if (canDrag) draggable(c, { node: n.id }, n.name);
  return c;
}

function cards(list, area, canDrag) {
  const box = el('div', 'bd-cards');
  list.forEach((c) => box.append(card(c, area, canDrag)));
  return box;
}

function areaHead(lane, cls, note) {
  const { area } = lane;
  const head = el('div', cls);
  head.dataset.area = area.id;
  const name = el('span', 'bd-area-name', area.name);
  head.append(name, el('span', 'bd-area-count', note || tasksText(lane.tasks.size, core.stats(area.id).tasks)));
  head.addEventListener('click', () => openNode(area.id));
  if (area.id !== core.INBOX) renames(name, area);
  return head;
}

const inboxNote = () => Object.assign(el('a', 'bd-note', INBOX_NOTE), { href: OUTLINE_URL });

function grid({ lanes, totals, shown }) {
  const g = el('div', 'bd-grid');
  g.style.gridTemplateColumns = `var(--bd-label) ${core.STATES.map((s) => `minmax(0, ${across(totals[s.id])}fr)`).join(' ')}`;
  g.append(el('div', 'bd-corner'));
  for (const s of core.STATES) {
    const head = el('div', 'bd-col bd-drop');
    head.dataset.state = s.id;
    tint(head, s.id);
    head.append(el('span', 'bd-col-name', s.label), el('span', 'count', part(shown[s.id], totals[s.id])), el('span', 'bd-hint', s.hint));
    g.append(head);
  }
  for (const lane of lanes) {
    if (lane.area.id === core.INBOX) { g.append(areaHead(lane, 'bd-lane'), inboxNote()); continue; }
    g.append(areaHead(lane, 'bd-lane bd-drop'));
    for (const s of core.STATES) {
      const cell = cards(lane.cells[s.id] || [], lane.area, true);
      cell.classList.add('bd-cell', 'bd-drop');
      cell.dataset.area = lane.area.id;
      cell.dataset.state = s.id;
      cell.style.setProperty('--across', across(totals[s.id]));
      g.append(cell);
    }
  }
  return g;
}

function list({ lanes }) {
  const box = el('div', 'bd-list');
  const states = view.tab === ALL ? core.STATES : [core.stateOf(view.tab)];
  for (const lane of lanes) {
    const inbox = lane.area.id === core.INBOX;
    const groups = states.filter((s) => lane.cells[s.id]);
    const gap = !groups.length && !inbox;
    if (gap && narrowing()) continue;
    const sec = el('section', `bd-area${gap ? ' none' : ''}`);
    sec.append(areaHead(lane, 'bd-area-head', gap ? (view.tab === ALL ? NO_FEATURES : `None in ${states[0].label}`) : ''));
    if (inbox) sec.append(inboxNote());
    for (const s of groups) {
      if (view.tab === ALL) sec.append(chip(`state s-${s.id} bd-sub`, s.label, s.hint));
      sec.append(cards(lane.cells[s.id], lane.area, false));
    }
    box.append(sec);
  }
  return box;
}

function drawSummary(totals) {
  const key = el('p', 'bd-key');
  const bar = el('div', 'bd-bar');
  const words = core.STATES.map((s) => `${totals[s.id]} ${s.label.toLowerCase()}`);
  core.STATES.forEach((s, i) => {
    const item = el('span');
    tint(item, s.id);
    item.append(el('b', null, String(totals[s.id])), ` ${s.label.toLowerCase()}`);
    key.append(i ? ' · ' : '', item);
    if (!totals[s.id]) return;
    const seg = el('i');
    tint(seg, s.id);
    seg.style.flex = String(totals[s.id]);
    seg.title = words[i];
    bar.append(seg);
  });
  bar.setAttribute('role', 'img');
  bar.setAttribute('aria-label', words.join(', '));
  summary.replaceChildren(key, bar);
}

function drawTabs({ totals, shown }) {
  tabs.replaceChildren();
  if (!PHONE.matches) return;
  for (const [id, label, n, of] of [...core.STATES.map((s) => [s.id, s.label, shown[s.id], totals[s.id]]), [ALL, 'All', sum(shown), sum(totals)]]) {
    const b = el('button', `statebtn${id === ALL ? '' : ` s-${id}`}`, `${label} ${part(n, of)}`); b.type = 'button';
    b.setAttribute('aria-pressed', String(view.tab === id));
    b.addEventListener('click', () => {
      view.tab = id;
      try { sessionStorage.setItem(TAB_KEY, id); } catch (e) { /* private window */ }
      body.scrollTop = 0;
      draw();
    });
    tabs.append(b);
  }
}

function draw() {
  const data = collect();
  drawSummary(data.totals);
  drawTabs(data);
  const content = PHONE.matches ? list(data) : data.lanes.length ? grid(data) : null;
  body.replaceChildren(content?.children.length ? content : el('p', 'empty', PHONE.matches && data.lanes.length ? NO_MATCH_TAB : NO_MATCH));
  const shownTasksTotal = data.lanes.reduce((n, l) => n + l.tasks.size, 0);
  shell.setCount(`${INTRO} ${part(sum(data.shown), sum(data.totals))} features · ${tasksText(shownTasksTotal, core.tasks().length)}.`);
}

async function together(steps) {
  const done = [];
  for (const step of steps) done.push(await step());
  return { shared: done.every((r) => r.shared), undo: async () => { for (const r of done.reverse()) await r.undo(); } };
}

enableDrag({
  scroller: body,
  hit(payload, under) {
    const target = under.closest('.bd-drop');
    const n = core.node(payload.node);
    if (!target || !n) return null;
    const from = core.areaOf(n.id).id;
    const area = target.dataset.area || from;
    const state = target.dataset.state || n.state;
    if (area === from && state === n.state) return null;
    if (area !== from && !core.canMove(n.id, area)) return null;
    return { el: target, mode: 'in', area, state };
  },
  drop(payload, hit) {
    const n = core.node(payload.node);
    const steps = [];
    const where = [];
    if (hit.area !== core.areaOf(n.id).id) { steps.push(() => core.move(n.id, hit.area, null)); where.push(core.node(hit.area).name); }
    if (hit.state !== n.state) { steps.push(() => core.setState(n.id, hit.state)); where.push(core.stateOf(hit.state).label); }
    saved(together(steps), `Moved ${n.name} to ${where.join(', ')}`);
  },
});

PHONE.addEventListener('change', draw);
shell.onState(draw);
core.onChange(draw);
draw();
core.init();
