// The brief page: numbers and the structure table come from the same list the views use, so they stay true.
import * as core from './core.js';
import { INNOVATIVE, GIMMICKS } from './brief-ideas.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const $ = (id) => document.getElementById(id);

const VIEWS = [['outline', 'Outline'], ['board', 'Board'], ['grid', 'Grid'], ['tree', 'Tree'], ['city', 'City']];
const ADDED = ['ftue', 'you', 'pay', 'out', 'base'];
const CALLS = [
  ['Home map is marked Building.', 'In the 5.0.0 code the Map tab only shows in debug mode, and the new gem map is on dev behind a switch. If players can already see it, mark it Live.'],
  ['Step goal and tracker lives in You.', 'It shows up on the FTUE, Home and the chapter map. All seven goal-picking duplicates now sit together there.'],
  ['Fog mode is its own area because you listed it.', 'It holds two features and one task. It would also sit comfortably inside Map.'],
  ['Starting a story and Routes sit in Story library, not Map.', 'They happen before the walk begins.'],
  ['Auto-placement sits in Map.', 'It has 14 tasks, most of them behind the scenes. It also shows up on Creator Tools.'],
  ['Chat reader is Building; Story reader is Live.', 'Chat bubbles are only in the sample story until 5.1.'],
  ['Mini Missions and challenges moved out of Gems, into Whimsy walks.', 'The two challenge tasks were tagged Profile / Gems.'],
  ['Story covers sit in Story library; other art sits in Foundations.', 'Art is filed where a player sees it.'],
  ['The Copy tab task (NSC-2187) is under Foundations › Team tools.', 'It is about the experiments site, not the app.'],
  ['States come from the 5.0.0 code and your notes.', 'A few are judgment calls, such as Streaks and Coupons as Live. Change any of them on the map.'],
];
const DECISIONS = [
  ['The top level', ['13 areas as proposed: your eight plus five for what they left out (recommended)', 'Your eight only, plus one "Everything else"', 'Seven journey stages: First time, Find, Walk, Read and play, Collect, You and paying, Behind the scenes']],
  ['Fog mode', ['Its own area, as you listed it', 'Inside Map (recommended: it has two features and one task)']],
  ['The view that opens first', ['Outline (recommended)', 'Tree', 'City']],
  ['The first version of the map (V1)', ['Keep both while you review (recommended)', 'Make the new one the default once you are happy', 'Retire V1 now']],
  ['The five state words', ['Live, Building, Designed, Idea, Parked (recommended)', 'Other words: tell me which']],
  ['Notion', ['Ask Brett for a "Feature" field on tasks, one per task, so the map builds itself from Notion (recommended)', 'Keep it on the map only for now']],
];
const LETTERS = 'ABCDEFG';

const feats = core.nodes().filter((n) => n.kind === 'feature');
const numbers = {
  features: feats.length,
  live: feats.filter((n) => n.state === 'live').length,
  planned: feats.filter((n) => n.state && n.state !== 'live').length,
  areas: core.kids('').filter((a) => a.id !== core.INBOX).length,
  pulled: new Date(core.pulledMs).toLocaleDateString('en', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
};
document.querySelectorAll('[data-n]').forEach((n) => { n.textContent = numbers[n.dataset.n]; });

for (const [id, label] of VIEWS) {
  const a = Object.assign(el('a', 'viewlink', label), { href: `./?v=${id}` });
  $('views').append(a);
  fetch(`${id}.js`, { method: 'HEAD' }).then((r) => { if (r.ok) return; a.remove(); document.querySelector(`#lensTable a[href="./?v=${id}"]`)?.closest('tr').remove(); }).catch(() => {});
}

function structure() {
  const wrap = $('structure');
  for (const area of core.kids('')) {
    if (area.id === core.INBOX) continue;
    const d = el('details', 'area');
    const s = el('summary');
    const inside = core.nodes().filter((n) => n.kind === 'feature' && core.areaOf(n.id)?.id === area.id);
    const bar = el('span', 'statebar');
    for (const st of core.STATES) { const c = inside.filter((n) => n.state === st.id).length; if (c) bar.append(Object.assign(el('i', `s-${st.id}`), { style: `flex:${c}` })); }
    s.append(el('strong', null, area.name));
    if (ADDED.includes(area.id)) s.append(el('span', 'chip added', 'added'));
    s.append(el('span', 'blurb', area.blurb), bar, el('span', 'count', `${inside.length} features · ${core.stats(area.id).tasks} tasks`));
    d.append(s);
    const list = el('ul', 'feat');
    for (const n of inside) {
      const li = el('li');
      li.style.setProperty('--d', n.depth - 1);
      li.append(el('span', 'fname', n.name), el('span', `chip state s-${n.state}`, core.stateOf(n.state).label));
      if (n.blurb) li.append(el('span', 'fblurb', n.blurb));
      const c = core.stats(n.id).tasks;
      li.append(el('span', `count${c ? '' : ' none'}`, String(c)));
      list.append(li);
    }
    d.append(list);
    wrap.append(d);
  }
  const all = el('button', 'tool', 'Open all'); all.type = 'button';
  all.addEventListener('click', () => { const open = all.textContent === 'Open all'; wrap.querySelectorAll('details').forEach((d) => { d.open = open; }); all.textContent = open ? 'Close all' : 'Open all'; });
  wrap.prepend(all);
}
structure();

function ideas() {
  const box = $('innovative');
  box.append(el('p', null, 'A second pass looked past the standard answers. These are the ones worth trying here, most useful first.'));
  const list = el('ol', 'ideas');
  for (const [name, what, here, link, linkText] of INNOVATIVE) {
    const li = el('li');
    li.append(el('strong', null, name), ` ${what} `);
    if (here) li.append(el('span', 'here', here), ' ');
    if (link) li.append(Object.assign(el('a', null, linkText || 'Example'), { href: link, target: '_blank', rel: 'noopener' }));
    list.append(li);
  }
  box.append(list);
  if (GIMMICKS.length) {
    box.append(el('h3', null, 'Impressive, but worse than a list for daily use'));
    const g = el('ul', 'plain');
    for (const [name, why] of GIMMICKS) { const li = el('li'); li.append(el('strong', null, name), ` ${why}`); g.append(li); }
    box.append(g);
  }
}
ideas();

for (const [call, why] of CALLS) { const li = el('li'); li.append(el('strong', null, call), ` ${why}`); $('calls').append(li); }
DECISIONS.forEach(([title, options], i) => {
  const li = el('li');
  li.append(el('strong', null, title));
  const ul = el('ul');
  options.forEach((o, j) => ul.append(el('li', null, `${i + 1}${LETTERS[j]}. ${o}`)));
  li.append(ul);
  $('decisions').append(li);
});
