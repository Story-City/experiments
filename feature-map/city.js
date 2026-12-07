// City: the product as a town. Each area is a district, each feature a building, and fog covers
// whatever is not in the app yet. The fog control clears it one stage at a time.
import * as core from './core.js';
import { el, mountShell, openNode, startEdit, doubleTap, saved, enableDrag, draggable } from './ui.js';

const FOG_KEY = 'fm-city-fog';
const FOG_STEPS = [
  { id: 'today', label: 'Today', hint: 'Only what is in the app now', clear: ['live'] },
  { id: 'building', label: '+ Building', hint: 'Add what is being built', clear: ['live', 'building'] },
  { id: 'designed', label: '+ Designed', hint: 'Add what has a mockup', clear: ['live', 'building', 'designed'] },
  { id: 'all', label: 'Everything', hint: 'Every idea, fog fully cleared', clear: ['live', 'building', 'designed', 'idea', 'parked'] },
];
const SIZE_STEPS = [[8, 'xl'], [4, 'l'], [1, 'm'], [0, 's']];
const sizeOf = (tasks) => SIZE_STEPS.find(([min]) => tasks >= min)[1];

const shell = mountShell('city');
const view = { fog: 'today' };
try { view.fog = FOG_STEPS.some((s) => s.id === sessionStorage.getItem(FOG_KEY)) ? sessionStorage.getItem(FOG_KEY) : 'today'; } catch (e) { /* starts on Today */ }

const bar = el('div', 'city-bar');
const town = el('div', 'town');
shell.stage.append(bar, town);

function drawBar(feats) {
  bar.replaceChildren();
  const pick = el('div', 'fogpick');
  pick.setAttribute('role', 'group');
  pick.setAttribute('aria-label', 'Clear the fog');
  pick.append(el('span', 'fog-label', 'Clear the fog'));
  for (const step of FOG_STEPS) {
    const n = feats.filter((f) => step.clear.includes(f.state)).length;
    const b = el('button', 'fogbtn', `${step.label} ${n}`); b.type = 'button';
    b.title = step.hint;
    b.setAttribute('aria-pressed', String(view.fog === step.id));
    b.addEventListener('click', () => { view.fog = step.id; try { sessionStorage.setItem(FOG_KEY, step.id); } catch (e) { /* private window */ } draw(); });
    pick.append(b);
  }
  const key = el('div', 'city-key');
  for (const s of core.STATES) { const k = el('span', `bld s-${s.id} key`, s.label); k.title = s.hint; key.append(k); }
  key.append(el('span', 'key-note', 'Bigger building = more open tasks'));
  bar.append(pick, key);
}

function building(n, clear, hit) {
  const s = core.stats(n.id);
  const b = el('button', `bld s-${n.state} size-${sizeOf(s.tasks)}${clear.includes(n.state) ? '' : ' fogged'}${hit === false ? ' dim' : ''}`);
  b.type = 'button';
  b.dataset.id = n.id;
  const parent = core.node(n.parent);
  if (parent && parent.kind === 'feature') b.append(el('span', 'bld-kicker', parent.name));
  const name = el('span', 'bld-name', n.name);
  b.append(name);
  if (s.tasks) b.append(el('span', 'bld-count', String(s.tasks)));
  b.title = `${core.stateOf(n.state)?.label || ''}: ${n.blurb || n.name}`;
  b.addEventListener('click', () => openNode(n.id));
  doubleTap(name, () => startEdit(name, n.name, (v) => saved(core.rename(n.id, v), v ? 'Renamed' : 'Back to the original name')));
  draggable(b, { node: n.id }, n.name);
  return b;
}

function draw() {
  const feats = core.nodes().filter((n) => n.kind === 'feature');
  const clear = FOG_STEPS.find((s) => s.id === view.fog).clear;
  const { q, filter } = shell.state;
  const narrowing = q.trim() !== '' || filter !== 'all';
  const hits = (n) => !narrowing || (filter === 'all' && core.nodeMatches(n, q)) || core.tasksIn(n.id, true).some((t) => core.matches(t, q, filter));
  drawBar(feats);
  town.replaceChildren();
  core.kids('').forEach((area, i) => {
    const inside = core.nodes().filter((n) => n.kind === 'feature' && core.areaOf(n.id)?.id === area.id);
    const d = el('section', 'district');
    d.dataset.id = area.id;
    const head = el('header', 'district-head');
    const name = el('h2', 'district-name', area.name);
    const clearCount = inside.filter((n) => clear.includes(n.state)).length;
    head.append(el('span', 'stop', String(i + 1)), name, el('span', 'district-count', area.id === core.INBOX ? `${core.stats(area.id).tasks} tasks` : `${clearCount} of ${inside.length} clear`));
    head.addEventListener('click', () => openNode(area.id));
    d.append(head);
    const lot = el('div', 'lot');
    inside.forEach((n) => lot.append(building(n, clear, hits(n))));
    if (!inside.length) lot.append(el('p', 'lot-empty', area.id === core.INBOX ? 'Tasks waiting for a feature. Open to sort them.' : 'Nothing here yet.'));
    d.append(lot);
    town.append(d);
  });
  const clearAll = feats.filter((f) => clear.includes(f.state)).length;
  shell.setCount(`The product as a town: districts are areas, buildings are features. ${clearAll} of ${feats.length} features are out of the fog.`);
}

enableDrag({
  scroller: shell.stage,
  hit(payload, under) {
    const d = under.closest('.district');
    if (!d || d.dataset.id === core.INBOX || core.areaOf(payload.node)?.id === d.dataset.id || !core.canMove(payload.node, d.dataset.id)) return null;
    return { el: d, mode: 'in', id: d.dataset.id };
  },
  drop: (payload, hit) => saved(core.move(payload.node, hit.id, null), `Moved ${core.node(payload.node).name} to ${core.node(hit.id).name}`),
});

shell.onState(draw);
core.onChange(draw);
draw();
core.init();
