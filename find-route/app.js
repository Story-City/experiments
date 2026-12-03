const STEP = 3.2;

const COPY = {
  mine: {
    admin: {
      desc: 'Admin placed this walk. Story City rated it.',
      info: 'Keeps a route a person at Story City already set down. The star is that rating.',
    },
    close: {
      desc: 'Closest start. Least time to get there.',
      info: 'Picks the start you can reach soonest. Time to the start is what this card is for.',
    },
    match: {
      desc: 'Best match for the whole walk, not just the start.',
      info: 'Weighs the whole route, not only how near the first stop is.',
    },
  },
  writing: {
    admin: {
      desc: '[say an admin placed this walk]',
      info: '[say this card keeps a route a person already placed] [say the star is a rating]',
    },
    close: {
      desc: '[say this start is the closest]',
      info: '[say this card prioritizes time to the start]',
    },
    match: {
      desc: '[say this route matches the whole walk]',
      info: '[say this card prioritizes the whole route over the nearest start]',
    },
  },
};

const ROUTES = [
  {
    id: 'admin',
    key: 'admin',
    rated: true,
    away: '11 min',
    time: '46 min',
    hot: null,
    you: [28, 78],
    start: [30, 74],
    end: [62, 22],
    fork: [74, 18],
  },
  {
    id: 'close',
    key: 'close',
    rated: false,
    away: '4 min',
    time: '31 min',
    hot: 'away',
    you: [36, 70],
    start: [40, 64],
    end: [58, 16],
    fork: [70, 20],
  },
  {
    id: 'match',
    key: 'match',
    rated: false,
    away: '9 min',
    time: '38 min',
    hot: null,
    you: [22, 76],
    start: [24, 70],
    end: [78, 24],
    fork: [84, 36],
  },
];

const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.2"/></svg>';
const CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v5l3 2"/></svg>';
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.4 5.4L20 9.2l-4 3.8.9 5.8L12 16.8 7.1 18.8 8 13 4 9.2l5.6-.8L12 3z"/></svg>';

const dbg = {
  ends: true,
  dots: false,
  fork: false,
  fog: false,
  copy: 'mine',
};

let view = { x: 0, y: 0, z: 1 };
let active = ROUTES[0];

function $(id) { return document.getElementById(id); }

function street(a, b) {
  const pts = [[a[0], a[1]]];
  let x = a[0];
  let y = a[1];
  let hop = 0;
  while (Math.abs(b[1] - y) > STEP || Math.abs(b[0] - x) > STEP) {
    const up = b[1] < y;
    const side = b[0] > x ? 1 : -1;
    if (hop % 3 === 2) x += side * STEP * 1.4;
    else y += up ? -STEP : STEP;
    if (hop % 5 === 4) x += side * STEP * 0.6;
    x = Math.max(8, Math.min(92, x));
    y = Math.max(8, Math.min(92, y));
    pts.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
    hop += 1;
    if (hop > 80) break;
  }
  pts.push([b[0], b[1]]);
  return pts;
}

function attr(pts) {
  return pts.map(([x, y]) => `${x},${y}`).join(' ');
}

function poly(cls, pts) {
  return `<polyline class="${cls}" points="${attr(pts)}" pathLength="1"></polyline>`;
}

function show(route) {
  active = route;
  const main = street(route.start, route.end);
  const forkAt = main[Math.floor(main.length * 0.62)];
  const fork = dbg.fork ? street(forkAt, route.fork) : null;
  const dots = dbg.dots ? ' is-dotted' : '';
  const len = dbg.dots ? '' : ' pathLength="1"';
  const lineCls = dbg.fog ? '' : `<polyline class="line${dots}" points="${attr(main)}"${len}></polyline>${fork ? `<polyline class="line${dots}" points="${attr(fork)}"${len}></polyline>` : ''}`;
  $('route').innerHTML = `${poly('band' + dots, main)}${fork ? poly('band' + dots, fork) : ''}${lineCls}`;
  const stops = [route.start];
  if (!dbg.ends) {
    stops.push(main[Math.floor(main.length * 0.35)], main[Math.floor(main.length * 0.62)]);
  }
  stops.push(route.end);
  if (dbg.fork) stops.push(route.fork);
  $('pins').innerHTML = stops.map(([x, y], i) => {
    const kind = i === 0 ? 'is-start' : i === stops.length - 1 || (dbg.fork && i === stops.length - 2) ? 'is-end' : 'is-mid';
    return `<span class="pin ${kind}" style="left:${x}%;top:${y}%"></span>`;
  }).join('');
  $('you').style.left = `${route.you[0]}%`;
  $('you').style.top = `${route.you[1]}%`;
  $('fog').hidden = !dbg.fog;
}

function card(route) {
  const words = COPY[dbg.copy][route.key];
  const rated = route.rated ? `<span class="rated">${STAR} Story City</span>` : '';
  const awayCls = route.hot === 'away' ? 'pair is-hot' : 'pair';
  return `<article class="card" data-id="${route.id}">
    <div class="card-top">
      <h2 class="desc">${words.desc}</h2>
      <button type="button" class="info" data-act="info" aria-label="Why this route">i</button>
    </div>
    ${rated}
    <p class="note" data-note hidden>${words.info}</p>
    <p class="travel">
      <span class="${awayCls}">${PIN}${route.away} to start</span>
      <span class="pair">${CLOCK}${route.time}</span>
    </p>
    <button type="button" class="use" data-act="use">Use This Route</button>
  </article>`;
}

function paint() {
  $('cards').innerHTML = ROUTES.map(card).join('');
}

function settle() {
  const cards = $('cards');
  const nodes = [...cards.children];
  if (!nodes.length) return;
  const mid = cards.scrollLeft + cards.clientWidth / 2;
  let best = nodes[0];
  let bestDist = Infinity;
  for (const node of nodes) {
    const dist = Math.abs(node.offsetLeft + node.offsetWidth / 2 - mid);
    if (dist < bestDist) { best = node; bestDist = dist; }
  }
  const route = ROUTES.find((r) => r.id === best.dataset.id);
  if (route && route !== active) show(route);
}

function applyView() {
  $('world').style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.z})`;
}

function bindSwitch(id, key) {
  const btn = $(id);
  btn.addEventListener('click', () => {
    dbg[key] = !dbg[key];
    btn.setAttribute('aria-checked', String(dbg[key]));
    show(active);
  });
}

bindSwitch('dbgEnds', 'ends');
bindSwitch('dbgDots', 'dots');
bindSwitch('dbgFork', 'fork');
bindSwitch('dbgFog', 'fog');

for (const b of document.querySelectorAll('[data-copy]')) {
  b.addEventListener('click', () => {
    dbg.copy = b.dataset.copy;
    for (const n of document.querySelectorAll('[data-copy]')) {
      n.setAttribute('aria-pressed', String(n === b));
    }
    const id = active.id;
    paint();
    active = null;
    show(ROUTES.find((r) => r.id === id));
  });
}

$('railTab').addEventListener('click', () => {
  const open = $('rail').hidden;
  $('rail').hidden = !open;
  $('railTab').setAttribute('aria-pressed', String(open));
});

$('cards').addEventListener('scroll', () => {
  clearTimeout($('cards')._t);
  $('cards')._t = setTimeout(settle, 90);
});

$('cards').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const cardEl = btn.closest('.card');
  if (btn.dataset.act === 'info') {
    const note = cardEl.querySelector('[data-note]');
    note.hidden = !note.hidden;
  }
  if (btn.dataset.act === 'use') {
    $('cards').querySelectorAll('.use').forEach((b) => b.classList.toggle('is-on', b === btn));
  }
});

const map = $('map');
let drag = null;
map.addEventListener('pointerdown', (e) => {
  if (e.target.closest('.dock')) return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: view.x, oy: view.y };
  map.classList.add('is-drag');
  map.setPointerCapture(e.pointerId);
});
map.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  view.x = drag.ox + (e.clientX - drag.x);
  view.y = drag.oy + (e.clientY - drag.y);
  applyView();
});
map.addEventListener('pointerup', () => { drag = null; map.classList.remove('is-drag'); });
map.addEventListener('wheel', (e) => {
  e.preventDefault();
  const next = Math.min(2.6, Math.max(1, view.z * (e.deltaY < 0 ? 1.08 : 0.92)));
  view.z = next;
  applyView();
}, { passive: false });

paint();
show(ROUTES[0]);
applyView();
