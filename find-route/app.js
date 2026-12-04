// find-route landmarks mark options v16
const { LOOKS } = await import(`../fog-mode/fog-looks.js${window.CACHE_V || ''}`);

const Z_MIN = 0.42;
const Z_MAX = 2.8;
const INFO_ICON = '<svg viewBox="0 0 512 512" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="36" d="M256 48a208 208 0 1 0 0 416 208 208 0 0 0 0-416z"/><circle cx="256" cy="176" r="22" fill="currentColor"/><path fill="currentColor" d="M232 224h48v168h-48z"/></svg>';
const TIP_COPY = {
  start: '[explain this is where the walk begins]',
  end: '[explain this is where the walk ends]',
  area: '[explain this sketched area is what people will explore]',
};

const COPY = {
  mine: {
    admin: {
      title: 'Well placed',
      desc: 'A well-placed location from Story City.',
      info: 'This walk sits on a well-placed location Story City already chose and certified.',
    },
    close: {
      title: 'Convenient for you',
      desc: 'Start and end stay close.',
      info: 'This walk keeps the start and end close, so the whole thing stays convenient for you.',
    },
    match: {
      title: 'Best landmarks',
      desc: 'Best landmarks for convenience.',
      info: 'This walk picks the best landmarks for convenience, not only how near the start is.',
    },
  },
  writing: {
    admin: {
      title: '[name what this card is for]',
      desc: '[say this is a well-placed Story City location]',
      info: '[explain this is a well-placed location Story City chose]',
    },
    close: {
      title: '[name what this card is for]',
      desc: '[say this is convenient for you]',
      info: '[explain start and end stay close so it stays convenient for you]',
    },
    match: {
      title: '[name what this card is for]',
      desc: '[say best landmarks for convenience]',
      info: '[explain this picks the best landmarks for convenience]',
    },
  },
};

const ROUTES = [
  {
    id: 'admin',
    key: 'admin',
    seed: 11,
    rated: true,
    away: '11 min',
    time: '46 min',
    hot: null,
    you: [30, 84],
    stops: [[34, 72], [48, 58], [40, 42], [58, 24]],
    fork: [74, 32],
  },
  {
    id: 'close',
    key: 'close',
    seed: 29,
    rated: false,
    away: '4 min',
    time: '22 min',
    hot: 'time',
    you: [48, 64],
    stops: [[52, 58], [54, 55], [55, 52]],
    fork: [60, 48],
  },
  {
    id: 'match',
    key: 'match',
    seed: 47,
    rated: false,
    away: '9 min',
    time: '38 min',
    hot: null,
    you: [16, 78],
    stops: [[20, 70], [34, 60], [28, 46], [50, 36], [68, 22]],
    fork: [84, 38],
  },
];

const GEM = '<img src="../gem-pins-v5/img/gem.svg" alt="">';
const SPARKLE = '<svg viewBox="0 0 88 88" aria-hidden="true"><path fill="currentColor" d="M23.203 0L50.69 23.725L87 23.203L63.272 50.69L63.793 86.997L36.306 63.272L0 63.793L23.725 36.306L23.203 0Z"/></svg>';
const LOC = '<svg viewBox="0 0 127.335 159.167" aria-hidden="true"><path fill="currentColor" d="M63.6673 0C28.5631 0 0.000648163 28.5625 0.000648163 63.6269C-0.230144 114.918 61.248 157.448 63.6673 159.167C63.6673 159.167 127.565 114.918 127.334 63.6667C127.334 28.5625 98.7715 0 63.6673 0ZM63.6673 95.5C46.0794 95.5 31.834 81.2546 31.834 63.6667C31.834 46.0788 46.0794 31.8333 63.6673 31.8333C81.2552 31.8333 95.5006 46.0788 95.5006 63.6667C95.5006 81.2546 81.2552 95.5 63.6673 95.5Z"/></svg>';
const CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2a9.8 9.8 0 1 0 .01 19.6A9.8 9.8 0 0 0 12 2.2zm1.05 4.5v5.15l3.2 1.9-1.05 1.76-4.25-2.52V6.7h2.1z"/></svg>';
const NEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M5 17c2.2-5.2 4.2-7 7-7s4.8 1.8 7 7"/><circle cx="5" cy="17" r="2.2" fill="currentColor"/><circle cx="19" cy="17" r="2.2" fill="currentColor"/></svg>';
const MATCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M8.2 12.2l2.6 2.6 5-5.2"/></svg>';
const PINS3 = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7.2 3.2a3.4 3.4 0 0 0-3.4 3.4c0 2.4 3.4 5.6 3.4 5.6s3.4-3.2 3.4-5.6a3.4 3.4 0 0 0-3.4-3.4zm0 4.7a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6z"/><path fill="currentColor" d="M16.8 2.4a3.6 3.6 0 0 0-3.6 3.6c0 2.6 3.6 6.2 3.6 6.2s3.6-3.6 3.6-6.2a3.6 3.6 0 0 0-3.6-3.6zm0 5a1.4 1.4 0 1 1 0-2.8 1.4 1.4 0 0 1 0 2.8z"/><path fill="currentColor" opacity="0.72" d="M12 9.2a3.2 3.2 0 0 0-3.2 3.2c0 2.3 3.2 5.4 3.2 5.4s3.2-3.1 3.2-5.4A3.2 3.2 0 0 0 12 9.2zm0 4.4a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4z"/></svg>';
const FLAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 3.5h1.6v17H6z"/><path fill="currentColor" d="M7.6 4.2h9.2l-1.4 3.2 1.4 3.2H7.6z"/></svg>';
const LANDMARK_MARKS = {
  pins: { icon: PINS3, kind: 'pins' },
  pin: { icon: LOC, kind: 'pin' },
  sparkle: { icon: SPARKLE, kind: 'sparkle' },
  flag: { icon: FLAG, kind: 'flag' },
  check: { icon: MATCH, kind: 'match' },
};
const LANDMARK_WORDS = {
  landmarks: { label: 'Best landmarks', desc: 'Best landmarks for convenience.' },
  places: { label: 'Best places', desc: 'Best places for convenience.' },
  stops: { label: 'Best stops', desc: 'Best stops for convenience.' },
  short: { label: 'Landmarks', desc: 'Best for convenience.' },
};
const dbg = {
  stops: 'dots',
  line: 'off',
  lineColor: 'orange',
  area: 'loose',
  fill: 'edge',
  look: 'swirl',
  outline: 'sketch',
  you: 'drawn',
  tips: false,
  fork: false,
  copy: 'mine',
  cert: 'pill',
  cardMark: 'row',
  cardWash: 'soft',
  cardOrder: 'markFirst',
  cardDesc: 'on',
  cardPad: 'roomy',
  landmarkIcon: 'pins',
  landmarkWords: 'landmarks',
  travel: 'on',
  fillOpacity: 34,
  outlineOpacity: 78,
  outlineWidth: 2.4,
  fogOpacity: 18,
};

const view = { x: 0, y: 0, z: 1 };
let active = ROUTES[0];
let drawn = { main: [], fork: null, pins: [] };
const fogLayer = document.createElement('canvas');
const fogMask = document.createElement('canvas');
const t0 = performance.now();

function $(id) { return document.getElementById(id); }

function rng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function street(a, b, rand) {
  const pts = [[a[0], a[1]]];
  let x = a[0];
  let y = a[1];
  let guard = 0;
  while ((Math.abs(b[0] - x) > 1.4 || Math.abs(b[1] - y) > 1.4) && guard < 140) {
    const dx = b[0] - x;
    const dy = b[1] - y;
    const preferX = Math.abs(dx) >= Math.abs(dy);
    const goX = preferX ? rand() < 0.78 : rand() < 0.22;
    const step = 1.3 + rand() * 2.3;
    if (goX && Math.abs(dx) > 0.4) x += Math.sign(dx) * Math.min(step, Math.abs(dx));
    else if (Math.abs(dy) > 0.4) y += Math.sign(dy) * Math.min(step, Math.abs(dy));
    else if (Math.abs(dx) > 0.4) x += Math.sign(dx) * Math.min(step, Math.abs(dx));
    if (rand() < 0.36) {
      const j = (rand() * 2 - 1) * (1.05 + rand() * 2.5);
      if (goX) y += j;
      else x += j;
    }
    x = Math.max(6, Math.min(94, x));
    y = Math.max(6, Math.min(94, y));
    const nx = Math.round(x * 10) / 10;
    const ny = Math.round(y * 10) / 10;
    const last = pts[pts.length - 1];
    if (nx !== last[0] || ny !== last[1]) pts.push([nx, ny]);
    guard += 1;
  }
  pts.push([b[0], b[1]]);
  return pts;
}

function chain(stops, seed) {
  const rand = rng(seed);
  const pts = [];
  for (let i = 0; i < stops.length - 1; i += 1) {
    const seg = street(stops[i], stops[i + 1], rand);
    if (i > 0) seg.shift();
    pts.push(...seg);
  }
  return pts;
}

function attr(pts) {
  return pts.map(([x, y]) => `${x},${y}`).join(' ');
}

function usesFog() {
  return dbg.area !== 'off' && (dbg.fill === 'fog' || dbg.outline === 'fog');
}

function usesWash() {
  return dbg.fill === 'wash' || dbg.fill === 'both';
}

function usesHatch() {
  return dbg.fill === 'hatch' || dbg.fill === 'both' || dbg.fill === 'edge';
}

function usesEdgeHatch() {
  return dbg.fill === 'edge';
}

function edgeTicks(ring, seed) {
  if (!ring || ring.length < 3) return [];
  const rand = rng(seed + 41);
  const ticks = [];
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const steps = Math.max(2, Math.floor(len / 1.35));
    const nx = -dy / len;
    const ny = dx / len;
    for (let s = 0; s < steps; s += 1) {
      if (rand() < 0.12) continue;
      const t = (s + 0.35 + rand() * 0.3) / steps;
      const x = a[0] + dx * t + (rand() - 0.5) * 0.25;
      const y = a[1] + dy * t + (rand() - 0.5) * 0.25;
      const inward = 1.1 + rand() * 1.6;
      const x2 = x + nx * inward;
      const y2 = y + ny * inward;
      const w = 0.85 + rand() * 0.9;
      const op = 0.28 + rand() * 0.62;
      ticks.push({ x1: x, y1: y, x2, y2, w, op });
    }
  }
  return ticks;
}

function applyLook() {
  const route = $('route');
  route.style.setProperty('--fill-a', String(dbg.fillOpacity / 100));
  route.style.setProperty('--outline-a', String(dbg.outlineOpacity / 100));
  route.style.setProperty('--outline-w', String(dbg.outlineWidth));
  $('fillOpacityValue').textContent = `${dbg.fillOpacity}%`;
  $('outlineOpacityValue').textContent = `${dbg.outlineOpacity}%`;
  $('outlineWidthValue').textContent = String(dbg.outlineWidth);
  $('fogOpacityValue').textContent = `${dbg.fogOpacity}%`;
}

function openMapTip(kind) {
  if (!dbg.tips) return;
  $('mapTipCopy').textContent = TIP_COPY[kind] || TIP_COPY.area;
  $('mapTip').hidden = false;
}

function closeMapTip() {
  $('mapTip').hidden = true;
}

function hull(points) {
  const pts = points.map((p) => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (pts.length < 3) return pts;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const build = (list) => {
    const out = [];
    for (const p of list) {
      while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop();
      out.push(p);
    }
    return out;
  };
  const lower = build(pts);
  const upper = build(pts.slice().reverse());
  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

function looseRing(stops, seed) {
  const base = hull(stops);
  const src = base.length >= 3 ? base : stops;
  let x = 0;
  let y = 0;
  for (const p of src) { x += p[0]; y += p[1]; }
  const c = [x / src.length, y / src.length];
  const rand = rng(seed + 3);
  const ring = [];
  for (let i = 0; i < src.length; i += 1) {
    const p = src[i];
    const n = src[(i + 1) % src.length];
    const samples = [p, [(p[0] * 2 + n[0]) / 3, (p[1] * 2 + n[1]) / 3], [(p[0] + n[0] * 2) / 3, (p[1] + n[1] * 2) / 3]];
    for (const s of samples) {
      const dx = s[0] - c[0];
      const dy = s[1] - c[1];
      const len = Math.hypot(dx, dy) || 1;
      const grow = 8 + rand() * 6;
      ring.push([
        Math.round((s[0] + (dx / len) * grow + (rand() - 0.5) * 3.2) * 10) / 10,
        Math.round((s[1] + (dy / len) * grow + (rand() - 0.5) * 3.2) * 10) / 10,
      ]);
    }
  }
  return ring;
}

function jitterRing(ring, seed) {
  const rand = rng(seed + 17);
  return ring.map(([x, y]) => [
    Math.round((x + (rand() - 0.5) * 1.8) * 10) / 10,
    Math.round((y + (rand() - 0.5) * 1.8) * 10) / 10,
  ]);
}

function markFor(route) {
  const writing = dbg.copy === 'writing';
  if (route.key === 'admin') {
    const useGem = dbg.cert === 'gem' || dbg.cert === 'both';
    return {
      color: '#b98cff',
      icon: useGem ? GEM : '',
      kind: useGem ? 'gem' : 'none',
      cert: dbg.cert === 'pill' || dbg.cert === 'both',
      certLabel: writing ? '[say certified]' : 'Certified',
      label: writing ? '[say Story City]' : 'Story City',
    };
  }
  if (route.key === 'close') {
    return { color: '#8af0c8', icon: NEAR, kind: 'near', cert: false, label: writing ? '[say convenient for you]' : 'Convenient for you' };
  }
  const mark = LANDMARK_MARKS[dbg.landmarkIcon] || LANDMARK_MARKS.pins;
  const words = LANDMARK_WORDS[dbg.landmarkWords] || LANDMARK_WORDS.landmarks;
  return {
    color: '#d4c2ff',
    icon: mark.icon,
    kind: mark.kind,
    cert: false,
    label: writing ? '[say best landmarks]' : words.label,
    desc: writing ? '[say best landmarks for convenience]' : words.desc,
  };
}

function show(route, fit = true) {
  active = route;
  const main = chain(route.stops, route.seed);
  const forkAt = main[Math.floor(main.length * 0.62)] || route.stops[0];
  const fork = dbg.fork ? street(forkAt, route.fork, rng(route.seed + 90)) : null;
  const lineOn = dbg.line !== 'off';
  const tone = ` tone-${dbg.lineColor}`;
  const dotted = dbg.line === 'dots' ? ' is-dotted' : '';
  const markers = [];
  if (dbg.stops !== 'off') {
    route.stops.forEach((p, i) => {
      const role = i === 0 ? 'start' : i === route.stops.length - 1 ? 'end' : 'mid';
      if (dbg.stops === 'ends' && role === 'mid') return;
      markers.push({ x: p[0], y: p[1], role });
    });
    if (dbg.fork) markers.push({ x: route.fork[0], y: route.fork[1], role: 'end' });
  }
  const areaPts = route.stops.slice();
  if (dbg.fork) areaPts.push(route.fork);
  const ring = dbg.area === 'loose' ? looseRing(areaPts, route.seed) : null;
  const defs = $('route').querySelector('defs');
  const parts = [];
  if (dbg.area === 'tight' && usesWash()) {
    parts.push(`<polyline class="band" points="${attr(main)}"></polyline>`);
    if (fork) parts.push(`<polyline class="band" points="${attr(fork)}"></polyline>`);
  }
  if (ring && usesWash()) {
    parts.push(`<polygon class="area-fill" points="${attr(ring)}"></polygon>`);
  }
  if (ring && usesHatch()) {
    const edge = usesEdgeHatch() ? ' is-edge' : '';
    if (usesEdgeHatch()) {
      parts.push(`<mask id="edgeMask"><polygon points="${attr(ring)}" fill="url(#edgeFade)"></polygon></mask>`);
    }
    parts.push(`<polygon class="area-hatch${edge}" points="${attr(ring)}"></polygon>`);
    parts.push(`<polygon class="area-hatch is-cross${edge}" points="${attr(ring)}"></polygon>`);
    if (usesEdgeHatch()) {
      for (const t of edgeTicks(ring, route.seed)) {
        parts.push(`<line class="area-tick" x1="${t.x1}" y1="${t.y1}" x2="${t.x2}" y2="${t.y2}" stroke-width="${t.w}" stroke-opacity="${t.op.toFixed(2)}"></line>`);
      }
    }
  }
  if (ring && dbg.outline !== 'off' && dbg.outline !== 'fog') {
    const cls = dbg.outline === 'dotted' ? ' is-dotted' : dbg.outline === 'sketch' ? ' is-sketch' : '';
    const closed = `${attr(ring)} ${ring[0][0]},${ring[0][1]}`;
    parts.push(`<polyline class="area-line${cls}" points="${closed}"></polyline>`);
    if (dbg.outline === 'sketch') {
      const rough = jitterRing(ring, route.seed);
      parts.push(`<polyline class="area-line is-sketch" points="${attr(rough)} ${rough[0][0]},${rough[0][1]}"></polyline>`);
    }
  }
  if (ring && dbg.tips) {
    parts.push(`<polygon class="area-hit" data-tip="area" points="${attr(ring)}"></polygon>`);
  }
  if (lineOn) {
    parts.push(`<polyline class="line${tone}${dotted}" points="${attr(main)}"></polyline>`);
    if (fork) parts.push(`<polyline class="line${tone}${dotted}" points="${attr(fork)}"></polyline>`);
  }
  $('route').innerHTML = (defs ? defs.outerHTML : '') + parts.join('');
  drawn = { main, fork, pins: markers.map((m) => [m.x, m.y]), markers, ring, area: dbg.area };
  applyLook();
  $('pins').classList.toggle('is-tips', dbg.tips);
  $('route').classList.toggle('is-tips', dbg.tips);
  $('map').classList.toggle('is-tips', dbg.tips);
  $('pins').innerHTML = markers.map((m) => {
    const usePin = dbg.stops === 'pins' || m.role === 'start' || m.role === 'end';
    if (!usePin) return `<span class="dot" style="left:${m.x}%;top:${m.y}%"></span>`;
    const kind = m.role === 'start' ? 'is-start' : m.role === 'end' ? 'is-end' : 'is-mid';
    const tip = (m.role === 'start' || m.role === 'end') ? ` data-tip="${m.role}"` : '';
    return `<span class="pin ${kind}" style="left:${m.x}%;top:${m.y}%"${tip}></span>`;
  }).join('');
  const youPt = dbg.you === 'atStart' ? route.stops[0] : route.you;
  $('you').hidden = dbg.you === 'off';
  if (dbg.you !== 'off') {
    $('you').style.left = `${youPt[0]}%`;
    $('you').style.top = `${youPt[1]}%`;
  }
  $('fog').hidden = !usesFog();
  if (fit) frameRoute(route);
  paintFog(performance.now());
}

function card(route) {
  const words = COPY[dbg.copy][route.key];
  const mark = markFor(route);
  const place = dbg.cardMark === 'chip' ? ' is-chip' : dbg.cardMark === 'corner' ? ' is-corner' : '';
  const wash = dbg.cardWash === 'soft' ? ' is-wash-soft' : dbg.cardWash === 'strong' ? ' is-wash-strong' : '';
  const corner = dbg.cardMark === 'corner' ? ' is-mark-corner' : '';
  const pad = dbg.cardPad === 'tight' ? ' is-pad-tight' : ' is-pad-roomy';
  const gem = mark.kind === 'gem' ? `<span class="mark-icon">${mark.icon}</span>` : '';
  const cert = mark.cert ? `<span class="cert-pill">${mark.certLabel}</span>` : '';
  const markIcon = mark.icon
    ? `<span class="mark-icon is-${mark.kind}">${mark.icon}</span>`
    : gem;
  const markRow = `<p class="mark-row${place}">${markIcon}${cert}<span class="mark">${mark.label}</span></p>`;
  const awayCls = route.hot === 'away' ? 'pair is-shine' : 'pair';
  const timeCls = route.hot === 'time' ? 'pair is-shine' : 'pair';
  const travel = dbg.travel === 'on'
    ? `<p class="travel"><span class="${awayCls}">${LOC}${route.away} to start</span><span class="${timeCls}">${CLOCK}${route.time}</span></p>`
    : '';
  const oneLiner = route.key === 'match' && mark.desc ? mark.desc : words.desc;
  const desc = dbg.cardDesc === 'on' ? `<h2 class="desc">${oneLiner}</h2>` : '';
  const markBlock = dbg.cardMark === 'corner' ? '' : markRow;
  const timesFirst = dbg.cardOrder === 'timesFirst';
  return `<article class="card${wash}${corner}${pad}" style="--mark:${mark.color}" data-id="${route.id}">
    ${dbg.cardMark === 'corner' ? markRow : ''}
    <div class="card-top">
      <div class="copy">
        ${timesFirst ? travel : ''}
        ${markBlock}
        ${desc}
      </div>
      <button type="button" class="info" data-act="info" aria-label="Why this route">${INFO_ICON}</button>
    </div>
    ${timesFirst ? '' : travel}
    <button type="button" class="use" data-act="use">Use This Route</button>
  </article>`;
}

function paint() {
  $('cards').innerHTML = ROUTES.map(card).join('');
}

function openInfo(route) {
  const words = COPY[dbg.copy][route.key];
  $('sheetTitle').textContent = words.title;
  $('sheetBody').textContent = words.info;
  $('sheet').hidden = false;
}

function closeInfo() {
  $('sheet').hidden = true;
}

function cardNodes() {
  return [...$('cards').children];
}

function centeredIndex() {
  const cards = $('cards');
  const nodes = cardNodes();
  const mid = cards.scrollLeft + cards.clientWidth / 2;
  let best = 0;
  let bestDist = Infinity;
  nodes.forEach((node, i) => {
    const dist = Math.abs(node.offsetLeft + node.offsetWidth / 2 - mid);
    if (dist < bestDist) { best = i; bestDist = dist; }
  });
  return best;
}

function scrollToIndex(i) {
  const nodes = cardNodes();
  const node = nodes[Math.max(0, Math.min(nodes.length - 1, i))];
  if (!node) return;
  const cards = $('cards');
  const left = node.offsetLeft - (cards.clientWidth - node.offsetWidth) / 2;
  cards.scrollTo({ left, behavior: 'smooth' });
}

function paintCardNav() {
  const i = centeredIndex();
  const last = cardNodes().length - 1;
  $('cardPrev').disabled = i <= 0;
  $('cardNext').disabled = i >= last;
}

function settle() {
  const nodes = cardNodes();
  if (!nodes.length) return;
  const route = ROUTES.find((r) => r.id === nodes[centeredIndex()].dataset.id);
  paintCardNav();
  if (route && route !== active) show(route, true);
}

function applyView() {
  $('world').style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.z})`;
  $('world').style.setProperty('--unscale', String(1 / view.z));
}

function zoomAt(clientX, clientY, nextZ) {
  const rect = $('map').getBoundingClientRect();
  const px = clientX - rect.left;
  const py = clientY - rect.top;
  const wx = (px - view.x) / view.z;
  const wy = (py - view.y) / view.z;
  view.z = Math.min(Z_MAX, Math.max(Z_MIN, nextZ));
  view.x = px - wx * view.z;
  view.y = py - wy * view.z;
  applyView();
}

function frameRoute(route) {
  const map = $('map');
  const w = map.clientWidth;
  const h = map.clientHeight;
  if (!w || !h) return;
  const dock = document.querySelector('.dock').offsetHeight;
  const padX = 28;
  const padY = 36;
  const top = padY;
  const bottom = h - dock - padY;
  const pts = [...(drawn.ring || []), ...(drawn.main || []), ...(drawn.fork || []), ...route.stops, route.you];
  const xs = pts.map((p) => (p[0] / 100) * w);
  const ys = pts.map((p) => (p[1] / 100) * h);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(48, maxX - minX);
  const spanY = Math.max(48, maxY - minY);
  const availH = Math.max(80, bottom - top);
  const z = Math.min(Z_MAX, Math.max(Z_MIN, Math.min((w - padX * 2) / spanX, availH / spanY)));
  view.z = z;
  view.x = w / 2 - ((minX + maxX) / 2) * z;
  view.y = (top + bottom) / 2 - ((minY + maxY) / 2) * z;
  applyView();
}

function stamp(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.62, 'rgba(255,255,255,0.72)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function paintFog(now) {
  const canvas = $('fog');
  if (!usesFog()) {
    canvas.hidden = true;
    return;
  }
  canvas.hidden = false;
  const world = $('world');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(1, world.clientWidth);
  const h = Math.max(1, world.clientHeight);
  const pw = Math.round(w * dpr);
  const ph = Math.round(h * dpr);
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  const look = LOOKS[dbg.look] || LOOKS.swirl;
  if (fogLayer.width !== 390 || fogLayer.height !== 640) {
    fogLayer.width = 390;
    fogLayer.height = 640;
  }
  const lp = fogLayer.getContext('2d');
  lp.setTransform(1, 0, 0, 1, 0, 0);
  lp.clearRect(0, 0, 390, 640);
  look.paint(lp, (now - t0) / 1000, [390 * 0.5, 640 * 0.55]);

  if (fogMask.width !== pw) {
    fogMask.width = pw;
    fogMask.height = ph;
  }
  const mp = fogMask.getContext('2d');
  mp.setTransform(dpr, 0, 0, dpr, 0, 0);
  mp.clearRect(0, 0, w, h);
  const edgeOnly = dbg.outline === 'fog' && dbg.fill !== 'fog';
  if (drawn.area === 'tight' || !drawn.ring) {
    const radius = Math.min(w, h) * (edgeOnly ? 0.045 : 0.1);
    const walk = (pts) => {
      for (let i = 0; i < pts.length; i += 1) stamp(mp, (pts[i][0] / 100) * w, (pts[i][1] / 100) * h, radius);
    };
    walk(drawn.main);
    if (drawn.fork) walk(drawn.fork);
  } else {
    const px = drawn.ring.map(([x, y]) => [(x / 100) * w, (y / 100) * h]);
    mp.beginPath();
    px.forEach((p, i) => (i ? mp.lineTo(p[0], p[1]) : mp.moveTo(p[0], p[1])));
    mp.closePath();
    if (edgeOnly) {
      mp.lineWidth = Math.min(w, h) * 0.07;
      mp.lineJoin = 'round';
      mp.lineCap = 'round';
      mp.strokeStyle = '#fff';
      mp.stroke();
    } else {
      mp.fillStyle = '#fff';
      mp.fill();
    }
  }

  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, pw, ph);
  ctx.globalAlpha = dbg.fogOpacity / 100;
  ctx.drawImage(fogLayer, 0, 0, pw, ph);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(fogMask, 0, 0);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalCompositeOperation = 'destination-out';
  for (const m of drawn.markers || []) {
    const pin = dbg.stops === 'pins' || m.role === 'start' || m.role === 'end';
    const r = (pin ? 18 : 9) / Math.max(view.z, Z_MIN);
    ctx.beginPath();
    ctx.arc((m.x / 100) * w, (m.y / 100) * h, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
}

function fogLoop(now) {
  const look = LOOKS[dbg.look];
  if (usesFog() && look && look.animated) paintFog(now);
  requestAnimationFrame(fogLoop);
}

function pick(attrName, key) {
  for (const b of document.querySelectorAll(`[${attrName}]`)) {
    b.addEventListener('click', () => {
      dbg[key] = b.getAttribute(attrName);
      for (const n of document.querySelectorAll(`[${attrName}]`)) {
        n.setAttribute('aria-pressed', String(n === b));
      }
      const id = active.id;
      const cardKeys = key === 'copy' || key === 'cert' || key === 'cardMark' || key === 'cardWash' || key === 'cardOrder' || key === 'cardDesc' || key === 'cardPad' || key === 'landmarkIcon' || key === 'landmarkWords' || key === 'travel';
      if (cardKeys) {
        paint();
        paintCardNav();
        return;
      }
      const refit = key === 'stops' || key === 'area' || key === 'fork' || key === 'you';
      show(ROUTES.find((r) => r.id === id), refit);
    });
  }
}

pick('data-stops', 'stops');
pick('data-line', 'line');
pick('data-line-color', 'lineColor');
pick('data-area', 'area');
pick('data-fill', 'fill');
pick('data-look', 'look');
pick('data-outline', 'outline');
pick('data-you', 'you');
pick('data-cert', 'cert');
pick('data-card-mark', 'cardMark');
pick('data-card-wash', 'cardWash');
pick('data-card-order', 'cardOrder');
pick('data-card-desc', 'cardDesc');
pick('data-card-pad', 'cardPad');
pick('data-landmark-icon', 'landmarkIcon');
pick('data-landmark-words', 'landmarkWords');
pick('data-travel', 'travel');
pick('data-copy', 'copy');

function bindSlider(id, key, paintFogOnly = false) {
  const el = $(id);
  el.addEventListener('input', () => {
    dbg[key] = Number(el.value);
    applyLook();
    if (paintFogOnly || key === 'fogOpacity') paintFog(performance.now());
    else if (key === 'fillOpacity' || key === 'outlineOpacity' || key === 'outlineWidth') {
      /* look vars already applied */
    }
  });
}
bindSlider('fillOpacity', 'fillOpacity');
bindSlider('outlineOpacity', 'outlineOpacity');
bindSlider('outlineWidth', 'outlineWidth');
bindSlider('fogOpacity', 'fogOpacity', true);

$('dbgFork').addEventListener('click', () => {
  dbg.fork = !dbg.fork;
  $('dbgFork').setAttribute('aria-checked', String(dbg.fork));
  show(active, true);
});

$('dbgTips').addEventListener('click', () => {
  dbg.tips = !dbg.tips;
  $('dbgTips').setAttribute('aria-checked', String(dbg.tips));
  if (!dbg.tips) closeMapTip();
  show(active, false);
});

function tipFromEvent(e) {
  if (!dbg.tips) return null;
  return e.target.closest('[data-tip]');
}

function onTipActivate(e) {
  const tip = tipFromEvent(e);
  if (!tip) return;
  e.preventDefault();
  e.stopPropagation();
  openMapTip(tip.dataset.tip);
}

$('pins').addEventListener('pointerup', onTipActivate);
$('route').addEventListener('pointerup', onTipActivate);
$('mapTip').addEventListener('click', closeMapTip);

$('railTab').addEventListener('click', () => {
  const open = $('rail').hidden;
  $('rail').hidden = !open;
  $('railTab').setAttribute('aria-pressed', String(open));
});

$('cards').addEventListener('scroll', () => {
  clearTimeout($('cards')._t);
  $('cards')._t = setTimeout(settle, 90);
});

$('cards').addEventListener('wheel', (e) => {
  const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  if (!delta) return;
  e.preventDefault();
  $('cards').scrollLeft += delta;
}, { passive: false });

let cardDrag = null;
let cardDragged = false;
$('cards').addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  if (e.target.closest('button')) return;
  cardDrag = { id: e.pointerId, x: e.clientX, left: $('cards').scrollLeft, moved: false };
  $('cards').setPointerCapture(e.pointerId);
});
$('cards').addEventListener('pointermove', (e) => {
  if (!cardDrag || e.pointerId !== cardDrag.id) return;
  const dx = e.clientX - cardDrag.x;
  if (Math.abs(dx) > 4) {
    cardDrag.moved = true;
    $('cards').classList.add('is-drag');
  }
  if (!cardDrag.moved) return;
  $('cards').scrollLeft = cardDrag.left - dx;
});
function endCardDrag(e) {
  if (!cardDrag || e.pointerId !== cardDrag.id) return;
  const moved = cardDrag.moved;
  cardDrag = null;
  $('cards').classList.remove('is-drag');
  if (moved) {
    cardDragged = true;
    scrollToIndex(centeredIndex());
  }
}
$('cards').addEventListener('pointerup', endCardDrag);
$('cards').addEventListener('pointercancel', endCardDrag);

$('cardPrev').addEventListener('click', () => scrollToIndex(centeredIndex() - 1));
$('cardNext').addEventListener('click', () => scrollToIndex(centeredIndex() + 1));

$('cards').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  const cardEl = e.target.closest('.card');
  if (btn?.dataset.act === 'info' && cardEl) {
    cardDragged = false;
    const route = ROUTES.find((r) => r.id === cardEl.dataset.id);
    if (route) openInfo(route);
    return;
  }
  if (btn?.dataset.act === 'use') {
    cardDragged = false;
    $('cards').querySelectorAll('.use').forEach((b) => b.classList.toggle('is-on', b === btn));
    return;
  }
  if (cardDragged) { cardDragged = false; return; }
  if (!btn && cardEl) scrollToIndex(cardNodes().indexOf(cardEl));
});

$('sheet').addEventListener('click', (e) => {
  if (e.target.closest('[data-act="close-info"]')) closeInfo();
});

for (const b of document.querySelectorAll('[data-zoom]')) {
  b.addEventListener('click', () => {
    const map = $('map');
    const rect = map.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    if (b.dataset.zoom === 'in') zoomAt(cx, cy, view.z * 1.25);
    if (b.dataset.zoom === 'out') zoomAt(cx, cy, view.z / 1.25);
    if (b.dataset.zoom === 'fit') frameRoute(active);
  });
}

const map = $('map');
let drag = null;
let mapDragged = false;
map.addEventListener('pointerdown', (e) => {
  if (e.target.closest('[data-tip], #mapTip, .zoom, .dock, .card-nav')) return;
  mapDragged = false;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: view.x, oy: view.y };
  map.classList.add('is-drag');
  map.setPointerCapture(e.pointerId);
});
map.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  if (Math.abs(e.clientX - drag.x) > 4 || Math.abs(e.clientY - drag.y) > 4) mapDragged = true;
  view.x = drag.ox + (e.clientX - drag.x);
  view.y = drag.oy + (e.clientY - drag.y);
  applyView();
});
map.addEventListener('pointerup', (e) => {
  drag = null;
  map.classList.remove('is-drag');
  if (!mapDragged) onTipActivate(e);
  mapDragged = false;
});
map.addEventListener('pointercancel', () => { drag = null; mapDragged = false; map.classList.remove('is-drag'); });
map.addEventListener('wheel', (e) => {
  e.preventDefault();
  const factor = e.deltaY < 0 ? 1.08 : 0.92;
  zoomAt(e.clientX, e.clientY, view.z * factor);
}, { passive: false });

paint();
paintCardNav();
show(ROUTES[0], true);
requestAnimationFrame(fogLoop);
window.addEventListener('resize', () => frameRoute(active));
const fitWatch = new ResizeObserver(() => frameRoute(active));
fitWatch.observe($('map'));
