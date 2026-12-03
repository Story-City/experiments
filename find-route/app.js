const ROUTES = [
  {
    id: 'river',
    name: 'River valley',
    away: '8 min away',
    time: '42 min',
    who: 'Maya',
    badge: "Adventure Creator's Route",
    you: [24, 74],
    pts: [[22, 68], [36, 52], [54, 44], [74, 30]],
  },
  {
    id: 'downtown',
    name: 'Downtown loop',
    away: '3 min away',
    time: '28 min',
    who: 'You',
    badge: 'Your Private Route',
    you: [28, 78],
    pts: [[30, 72], [46, 60], [64, 54]],
  },
];

const GENERATED = {
  id: 'generated',
  name: 'Generated Route',
  away: '1 min away',
  time: '35 min',
  who: 'Story City',
  generated: true,
  you: [20, 46],
  pts: [[18, 42], [40, 34], [58, 48], [78, 60]],
};

const cards = $('cards');
const band = $('band');
const line = $('line');
const pins = $('pins');
const you = $('you');
let chosen = null;

function $(id) { return document.getElementById(id); }

function points(route) {
  return route.pts.map(([x, y]) => `${x},${y}`).join(' ');
}

function show(route) {
  band.setAttribute('points', points(route));
  line.setAttribute('points', points(route));
  pins.innerHTML = route.pts.map(([x, y], i) => {
    const kind = i === 0 ? 'is-start' : i === route.pts.length - 1 ? 'is-end' : 'is-mid';
    return `<span class="pin ${kind}" style="left:${x}%;top:${y}%"></span>`;
  }).join('');
  you.style.left = `${route.you[0]}%`;
  you.style.top = `${route.you[1]}%`;
}

function card(route) {
  const badge = route.badge ? `<div class="badges"><span class="chip">${route.badge}</span></div>` : '';
  const extra = route.generated
    ? `<div class="row"><button type="button" class="ghost" data-act="again">Try Again</button><button type="button" class="ghost" data-act="cancel">Cancel</button></div>`
    : '';
  return `<article class="card" data-id="${route.id}">
    ${badge}
    <h2 class="name">${route.name}</h2>
    <p class="travel"><span>${route.away}</span><span>${route.time}</span></p>
    <p class="who"><span class="av">${route.who[0]}</span>${route.who}</p>
    <button type="button" class="use" data-act="use">Use This Route</button>
    ${extra}
  </article>`;
}

function paint() {
  cards.innerHTML = ROUTES.map(card).join('');
}

function settle() {
  const nodes = [...cards.children];
  if (!nodes.length) return;
  const mid = cards.scrollLeft + cards.clientWidth / 2;
  let best = nodes[0];
  let bestDist = Infinity;
  for (const node of nodes) {
    const center = node.offsetLeft + node.offsetWidth / 2;
    const dist = Math.abs(center - mid);
    if (dist < bestDist) { best = node; bestDist = dist; }
  }
  const route = ROUTES.find((r) => r.id === best.dataset.id);
  if (route) show(route);
}

cards.addEventListener('scroll', () => {
  clearTimeout(cards._t);
  cards._t = setTimeout(settle, 80);
});

cards.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const cardEl = btn.closest('.card');
  const id = cardEl?.dataset.id;
  if (btn.dataset.act === 'use') {
    chosen = id;
    cards.querySelectorAll('.use').forEach((b) => b.classList.toggle('is-on', b === btn));
  }
  if (btn.dataset.act === 'cancel') {
    const i = ROUTES.findIndex((r) => r.id === 'generated');
    if (i >= 0) ROUTES.splice(i, 1);
    paint();
    cards.scrollLeft = 0;
    settle();
  }
  if (btn.dataset.act === 'again') {
    const g = ROUTES.find((r) => r.id === 'generated');
    if (!g) return;
    g.pts = g.pts.map(([x, y]) => [Math.min(88, x + 4), Math.max(18, y - 3)]);
    show(g);
  }
});

$('gen').addEventListener('click', () => {
  if (!ROUTES.some((r) => r.id === 'generated')) ROUTES.push({ ...GENERATED, pts: GENERATED.pts.map((p) => [...p]) });
  paint();
  requestAnimationFrame(() => {
    const el = cards.querySelector('[data-id="generated"]');
    el?.scrollIntoView({ behavior: 'smooth', inline: 'center' });
    setTimeout(settle, 360);
  });
});

paint();
settle();
