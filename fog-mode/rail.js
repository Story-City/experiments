// The Options panel beside the phone, in the shared Gem Hub rail style (../shared/gem-hub-rail/rail.css), so the
// shared Saved settings kit and Move tools find it (they look for an <aside> whose class has "rail").
// Every heading and choice has a hover description; nothing in the panel is a visible paragraph.

export const WIDTHS = { street: 20, wide: 30 };

const COPY = {
  panel: 'Options',
  open: 'Options',
  screen: ['Screen', 'Which map you\u2019re looking at. Your fog, look and shape choices carry across.'],
  history: ['Walked so far', 'How much walking is already on the main map when it opens, so you can see each fog shape over lots of cleared streets and blocks.'],
  look: ['Fog look', 'How the fog itself looks. Vote on Looks compares them side by side.'],
  shape: ['Fog shape', 'What walking clears: a smooth band along your path, or whole tiles of the map, like WanderHue\u2019s squares. Everything you\u2019ve walked redraws.'],
  edge: ['Fog edge', 'How soft the line is between fog and the map you\u2019ve uncovered (Path shape only). The cleared band stays the same width; only its edge changes. Everything you\u2019ve walked redraws.'],
  strength: ['Fog strength', 'How solid the fog is: how much of the map you haven\u2019t walked shows through it.'],
  width: ['Path width', 'How wide a band walking clears. Applies to new steps; Reset to see it from the start.'],
};
const SCREEN_OPTS = [
  ['story', 'A Story map', 'The map inside a story: walk to the clock tower to start a chapter.'],
  ['main', 'B Main map', 'The home map you open the app to, where your fog builds up over weeks of walks.'],
];
const SCREEN_PAGES = { story: 'index.html', main: 'home.html' };
const HISTORY_OPTS = [
  ['new', 'A Brand new', 'Your first look: fog everywhere except right where you are.'],
  ['week', 'B This week', 'Three walks near home.'],
  ['month', 'C A month', 'Eleven walks: the streets near home and a few blocks walked all the way round.'],
  ['months', 'D Six months', 'Thirty-three walks, reaching well past the first screen, with many whole blocks cleared. Zoom out to see them all.'],
];
const SHAPE_OPTS = [
  ['path', 'A Path', 'A smooth band that follows exactly where you walked.'],
  ['squares', 'B Squares', 'Squares about 30 m across that merge into blocks with no gaps, with rounded corners inside and out, like WanderHue. A square clears once your path passes near its middle.'],
  ['hex', 'C Hexagons', 'Hexagons about 30 m across (at least as big as the squares), fitting edge to edge like a honeycomb. A tile clears once your path passes near its middle.'],
  ['diamonds', 'D Diamonds', 'The squares turned 45\u00b0, the same size, merging with rounded corners inside and out. Note: a white diamond already means \u201call gems\u201d in Story City.'],
  ['circles', 'E Circles', 'Round dots about 30 m across that overlap and melt together into blobs, like lily pads.'],
];
const EDGE_OPTS = [
  ['soft', 'A Soft', 'A wide, gentle fade. What the mockup has had so far.'],
  ['clean', 'B Clean', 'A short fade. The band reads as a clear road through the fog.'],
  ['crisp', 'C Crisp', 'Almost a hard line, like a cut-out. Easiest to see exactly where you\u2019ve been.'],
  ['sharp', 'D Sharp', 'A hard line with no fade: the fog stops exactly at the edge of your path.'],
];
const STRENGTHS = { full: 1, strong: 0.85, medium: 0.65, light: 0.45 };
const STRENGTH_OPTS = [
  ['full', 'A Full', 'Solid fog. Nothing shows through until you walk there. What the mockup has had so far.'],
  ['strong', 'B Strong', 'Mostly solid. Streets and parks show faintly underneath.'],
  ['medium', 'C Medium', 'You can make out the streets and parks under the fog, but not the details.'],
  ['light', 'D Light', 'A thin veil. You can read most of the map; walking just brightens it.'],
];
const WIDTH_OPTS = [
  ['street', 'A Street', 'About 25 m each side of your path (20 px here): the street plus the house fronts, and the next street stays fogged. Decided Dec 22.'],
  ['wide', 'B Wide', 'About 37 m each side (30 px), the mockup\u2019s first width. Clears most of each block. Kept to compare.'],
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const pick = (set, opts, on) => `<div class="gh-pick" role="group">${opts.map(([v, label, tip]) => `<button type="button" data-set="${set}" data-v="${v}" aria-pressed="${v === on}" data-tip="${esc(tip)}">${label}</button>`).join('')}</div>`;
const block = ([title, tip], body) => `<section class="gh-block"><h2 class="gh-title" data-tip="${esc(tip)}">${title}</h2>${body}</section>`;

export function mountRail({ screen, history: walked, onHistory, looks, look, onLook, shape, onShape, edge, onEdge, width, onWidth }) {
  const rail = document.createElement('aside');
  rail.className = 'gh-rail fog-rail';
  rail.setAttribute('aria-label', COPY.panel);
  const lookOpts = Object.entries(looks).map(([k, l]) => [k, l.name, l.what || l.name]);
  const q = new URLSearchParams(location.search);
  const strength = STRENGTHS[q.get('strength')] ? q.get('strength') : 'full';
  rail.innerHTML = block(COPY.screen, pick('screen', SCREEN_OPTS, screen)) + (walked ? block(COPY.history, pick('history', HISTORY_OPTS, walked)) : '') + block(COPY.look, pick('look', lookOpts, look)) + block(COPY.shape, pick('shape', SHAPE_OPTS, shape)) + block(COPY.edge, pick('edge', EDGE_OPTS, edge)) + block(COPY.strength, pick('strength', STRENGTH_OPTS, strength)) + block(COPY.width, pick('width', WIDTH_OPTS, width));
  document.body.appendChild(rail);
  const setStrength = (v) => {
    document.documentElement.style.setProperty('--fog-strength', STRENGTHS[v]);
    const u = new URL(location.href);
    u.searchParams.set('strength', v);
    history.replaceState(null, '', u);
  };
  document.documentElement.style.setProperty('--fog-strength', STRENGTHS[strength]);
  document.body.classList.add('has-rail');

  const goScreen = (v) => {
    if (v === screen) return;
    const u = new URL(SCREEN_PAGES[v], location.href);
    u.search = location.search;
    location.href = u.href;
  };
  const handlers = { screen: goScreen, history: onHistory, look: onLook, shape: onShape, edge: onEdge, strength: setStrength, width: onWidth };
  rail.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-set]');
    if (!b) return;
    rail.querySelectorAll(`[data-set="${b.dataset.set}"]`).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    handlers[b.dataset.set](b.dataset.v);
  });

  const demo = document.querySelector('.demo');
  if (demo) {
    const t = document.createElement('button');
    t.type = 'button';
    t.className = 'opt-toggle';
    t.textContent = COPY.open;
    t.addEventListener('click', () => document.body.classList.toggle('rail-open'));
    demo.appendChild(t);
  }

  const tip = document.createElement('div');
  tip.className = 'fog-tip';
  tip.hidden = true;
  document.body.appendChild(tip);
  rail.addEventListener('pointerover', (e) => {
    const el = e.target.closest('[data-tip]');
    if (!el) { tip.hidden = true; return; }
    tip.textContent = el.dataset.tip;
    tip.hidden = false;
    const r = el.getBoundingClientRect();
    const w = tip.offsetWidth;
    tip.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.right - w))}px`;
    tip.style.top = `${r.bottom + 8}px`;
  });
  rail.addEventListener('pointerleave', () => { tip.hidden = true; });
}
