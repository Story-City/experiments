// find-route Final from Melissa meeting refs v47
const { LOOKS } = await import(`../fog-mode/fog-looks.js${window.CACHE_V || ''}`);
const { STORIES } = await import(`./stories.js${window.CACHE_V || ''}`);

const MAP_PHOTO_SCALE = 3.4;
const Z_MIN = 1 / MAP_PHOTO_SCALE;
const Z_MAX = 3.35;
const MANY_LOCATIONS_COUNT = 15;
const ENDING_CAP = 5;
const SOFT_EDGE_SVG = 0.06;
const SOFT_EDGE_FOG = 0.06;
const GHOST_FOG_CLEAR = 0.45;
const OVERLAP_SHIFT = 0.45;
const HAPPY_MEDIUM_COLOR = '#d4c2ff';
const CACHE_BUST = '65';

function readEdition() {
  // Bare URL / missing edition = Final (locked starred look). Lab compares: edition=v2 or edition=v1.
  const e = new URLSearchParams(location.search).get('edition');
  if (e === 'v1') return 'v1';
  if (e === 'v2') return 'v2';
  if (e === 'v3') return 'v3';
  return 'final';
}

function isFinal() {
  return readEdition() === 'final';
}

function isV2() {
  // Final and V2 share the Convenient → Best landmarks → Happy medium card set.
  return readEdition() !== 'v1';
}
const INFO_ICON = '<svg viewBox="0 0 512 512" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="36" d="M256 48a208 208 0 1 0 0 416 208 208 0 0 0 0-416z"/><circle cx="256" cy="176" r="22" fill="currentColor"/><path fill="currentColor" d="M232 224h48v168h-48z"/></svg>';
const CUSTOM_CTA = '[fine-tune and generate your own route]';
const LINKED_TAG = '[From your Eventbrite link]';
const LINK_ICON = '<svg class="linked-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/></svg>';

// Opened from Starting a Story V10 to V15, this page keeps the look and words those versions had.
const FROM_OLD_SAS = new URLSearchParams(location.search).get('from') === 'walking-today' && Number(new URLSearchParams(location.search).get('v')) < 16;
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
      desc: 'Verified by Story City, more often than not.',
      info: 'This walk picks the best landmarks, the kind Story City verifies more often than not — not only how near the start is.',
    },
    balance: {
      title: 'Happy medium',
      desc: 'A happy medium between the locations and convenience.',
      info: 'This walk is a happy medium between the best locations and how convenient the start is.',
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
      desc: '[say verified by Story City, more often than not]',
      info: '[explain best landmarks Story City verifies more often than not]',
    },
    balance: {
      title: '[name what this card is for]',
      desc: '[say a happy medium between the locations and convenience]',
      info: '[explain happy medium between best locations and convenience]',
    },
  },
};

COPY.melissa = {
  close: {
    title: FROM_OLD_SAS ? 'Most convenient' : 'Most Convenient',
    // Design review, Dec 18 (option C, with "quite"): the card says what you give up for the convenience.
    desc: `Starts and ends near you${FROM_OLD_SAS ? ', but' : ';'} locations may not match the story quite as well.`,
    info: '[explain this walk starts and ends near you]',
  },
  admin: {
    title: 'Our Pick',
    desc: 'Hand-placed by the Story City team.',
    info: '[explain someone at Story City placed this walk by hand]',
  },
  match: {
    title: FROM_OLD_SAS ? 'Best spots' : 'Best Spots',
    desc: '[say this walk has the best places]',
    info: '[explain this walk picks the best places, even if the start is a little further]',
  },
  balanced: FROM_OLD_SAS ? COPY.mine.balance : {
    ...COPY.mine.balance,
    title: 'Happy Medium',
    info: 'This route has good locations and a start that’s not too far from you.',
  },
};
for (const set of ['mine', 'writing']) {
  COPY[set].balanced = COPY[set].balance;
}
const MELISSA_ORDER = {
  yes: ['close', 'admin', 'balanced'],
  no: ['close', 'match', 'balanced'],
};
const V2_ORDER = ['close', 'match', 'balanced'];

const ROUTES = [
  {
    id: 'admin',
    key: 'admin',
    seed: 11,
    rated: true,
    away: '11 min',
    by: 'drive',
    time: '41 min',
    you: [30, 84],
    stops: [[34, 72], [46, 62], [40, 50], [54, 40]],
    fork: [58, 54],
  },
  {
    id: 'close',
    key: 'close',
    seed: 29,
    rated: false,
    away: '4 min',
    by: 'walk',
    time: '32 min',
    you: [48, 64],
    stops: [[52, 58], [64, 46], [58, 30], [44, 38]],
    fork: [42, 50],
  },
  {
    id: 'match',
    key: 'match',
    seed: 47,
    rated: false,
    // Our Pick and Best spots are a 10–15 min drive away (Melissa, Dec 18).
    away: '13 min',
    by: 'drive',
    time: '38 min',
    you: [16, 78],
    stops: [[20, 70], [32, 62], [26, 50], [34, 46], [40, 42]],
    fork: [46, 56],
  },
  {
    id: 'balanced',
    key: 'balanced',
    seed: 63,
    rated: false,
    away: '7 min',
    by: 'walk',
    time: '35 min',
    you: [40, 80],
    stops: [[44, 70], [54, 60], [48, 48], [60, 40]],
    fork: [64, 54],
  },
];

// Starting a Story V16 (design review, Dec 18): a Passport story played in its own city lists its original route first (?original=Adelaide).
const ORIGINAL_CITY = new URLSearchParams(location.search).get('original') || '';
if (ORIGINAL_CITY) {
  ROUTES.push({ id: 'original', key: 'original', seed: 17, rated: false, away: '12 min', by: 'drive', time: '40 min', you: [30, 84], stops: [[36, 70], [48, 60], [42, 46], [56, 38]], fork: [60, 52] });
}
const ORIGINAL_WORDS = {
  title: FROM_OLD_SAS ? 'Original route' : 'Original Route',
  desc: `[The stops the writer walked in ${ORIGINAL_CITY}.]`,
  info: FROM_OLD_SAS ? `[explain this is the route the story was written for, in ${ORIGINAL_CITY}]` : `This is the route the story was written for, in ${ORIGINAL_CITY}.`,
};
for (const set of ['mine', 'writing', 'melissa']) COPY[set].original = ORIGINAL_WORDS;

const SAMPLE_ROUTES = ROUTES.map((r) => ({ ...r, stops: r.stops.map((p) => [...p]), fork: [...r.fork], you: [...r.you] }));
// The map image is about this wide in real life, so a story's distance can be drawn to scale.
const MAP_KM = 1.5;
const MAX_ROUTE_SPAN = 80;
const FIT_SPAN = 62;
const MIN_LEG = 2;
const EDGE_PAD = 8;
const START_GAP = { close: 3, admin: 9, match: 11, balanced: 7 };
const TURN = Math.PI / 3;

const PLACE_GAP = { close: 5, balanced: 10, admin: 16, match: 16 };

function endingCountFor(story) {
  if (!story || story.onePlace) return 1;
  return Math.min(ENDING_CAP, Math.max(1, story.endings || ENDING_CAP));
}

function makeForks(pts, seed, count) {
  const rand = rng(seed + 90);
  const round = (v) => Math.round(v * 10) / 10;
  const prev = pts[pts.length - 2] || pts[0];
  const last = pts[pts.length - 1] || pts[0];
  const base = Math.atan2(last[1] - prev[1], last[0] - prev[0]);
  const len = Math.max(MIN_LEG, Math.hypot(last[0] - prev[0], last[1] - prev[1]));
  const forks = [];
  for (let i = 0; i < count; i += 1) {
    const side = i % 2 === 0 ? 1 : -1;
    const spread = 0.55 + (i * 0.35) + (rand() - 0.5) * 0.25;
    const turn = base + side * TURN * spread;
    const reach = len * (0.85 + rand() * 0.45);
    forks.push([
      round(Math.max(EDGE_PAD, Math.min(100 - EDGE_PAD, prev[0] + Math.cos(turn) * reach))),
      round(Math.max(EDGE_PAD, Math.min(100 - EDGE_PAD, prev[1] + Math.sin(turn) * reach))),
    ]);
  }
  return forks;
}

function storyRoute(base, story) {
  const rand = rng(base.seed * 7 + story.id.length * 13);
  if (story.onePlace) {
    const a = -Math.PI / 2 + (rand() - 0.5) * TURN * 2;
    const gap = PLACE_GAP[base.key] || PLACE_GAP.admin;
    const place = [Math.round((base.you[0] + Math.cos(a) * gap) * 10) / 10, Math.round((base.you[1] + Math.sin(a) * gap) * 10) / 10];
    return { ...base, stops: [place], fork: place, forks: [place], time: `${story.mins} min`, tooBig: false };
  }
  const legs = Math.max(1, story.stops);
  let leg = Math.max(MIN_LEG, (story.km / MAP_KM) * 100 / legs);
  const angle0 = rand() * Math.PI * 2;
  const gap = START_GAP[base.key] || 6;
  const start = [base.you[0] + Math.cos(angle0) * gap, base.you[1] - Math.abs(Math.sin(angle0)) * gap];
  const walk = (stepLen) => {
    const pts = [start];
    let heading = -Math.PI / 2 + (rand() - 0.5) * TURN;
    for (let i = 0; i < legs; i += 1) {
      const last = pts[pts.length - 1];
      if (base.key === 'close' && i >= legs / 2) {
        heading = Math.atan2(start[1] - last[1], start[0] - last[0]) + (rand() - 0.5) * TURN;
      } else {
        heading += (rand() - 0.5) * TURN * 2;
      }
      pts.push([last[0] + Math.cos(heading) * stepLen, last[1] + Math.sin(heading) * stepLen]);
    }
    return pts;
  };
  let pts = walk(leg);
  const span = (list) => {
    const xs = list.map((p) => p[0]);
    const ys = list.map((p) => p[1]);
    return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  };
  const tooBig = span(pts) > MAX_ROUTE_SPAN;
  if (tooBig) pts = pts.map(([x, y]) => [start[0] + (x - start[0]) * (MAX_ROUTE_SPAN / span(pts)), start[1] + (y - start[1]) * (MAX_ROUTE_SPAN / span(pts))]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const dx = Math.max(0, EDGE_PAD - Math.min(...xs)) - Math.max(0, Math.max(...xs) - (100 - EDGE_PAD));
  const dy = Math.max(0, EDGE_PAD - Math.min(...ys)) - Math.max(0, Math.max(...ys) - (100 - EDGE_PAD));
  const round = (v) => Math.round(v * 10) / 10;
  pts = pts.map(([x, y]) => [round(x + dx), round(y + dy)]);
  const you = [round(base.you[0] + dx), round(base.you[1] + dy)];
  const forks = makeForks(pts, base.seed, endingCountFor(story));
  return { ...base, stops: pts, fork: forks[0], forks, you, time: `${story.mins} min`, tooBig };
}

function routePoints(r) {
  return [...(r.stops || []), ...(r.forks || (r.fork ? [r.fork] : [])), r.you].filter(Boolean);
}

// Keep relative sizes between cards, but fill the phone map so small stories are not a tiny scribble.
function fitRoutesToMap() {
  const pts = ROUTES.flatMap(routePoints);
  if (pts.length < 2) return;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const span = Math.max(maxX - minX, maxY - minY, 1);
  if (span >= FIT_SPAN * 0.92) return;
  const scale = FIT_SPAN / span;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const round = (v) => Math.round(v * 10) / 10;
  const mapPt = ([x, y]) => [
    round(Math.max(EDGE_PAD, Math.min(100 - EDGE_PAD, cx + (x - cx) * scale))),
    round(Math.max(EDGE_PAD, Math.min(100 - EDGE_PAD, cy + (y - cy) * scale))),
  ];
  for (const r of ROUTES) {
    r.stops = r.stops.map(mapPt);
    r.you = mapPt(r.you);
    r.forks = (r.forks || (r.fork ? [r.fork] : [])).map(mapPt);
    r.fork = r.forks[0] || r.fork;
  }
}

function useStory(id) {
  const story = STORIES.find((st) => st.id === id) || null;
  dbg.story = story ? story.id : '';
  ROUTES.forEach((r, i) => {
    const sample = SAMPLE_ROUTES[i];
    if (story) Object.assign(r, storyRoute(sample, story));
    else {
      const forks = makeForks(sample.stops, sample.seed, ENDING_CAP);
      Object.assign(r, { ...sample, forks, fork: forks[0], tooBig: false });
    }
  });
  if (!story?.onePlace) fitRoutesToMap();
  if (!story?.onePlace && dbg.overlap === 'on') overlapFirstTwo();
  document.querySelector('.head h1').textContent = story?.onePlace ? story.onePlace.heading : 'Find a route near you';
  const stats = document.getElementById('storyStats');
  if (stats) {
    stats.textContent = story
      ? `${story.badge} · ${story.onePlace ? 'played at one place' : `${story.stops} ${story.stops === 1 ? 'stop' : 'stops'}`} · ${story.endings} ${story.endings === 1 ? 'ending' : 'endings'} · ${story.time} · ${story.onePlace ? 'no route' : `stops up to ${story.km} km apart in a straight line`}${story.guess ? ' (some numbers estimated)' : ''}`
      : 'Hand-drawn sample routes, all 30–45 min.';
  }
}

function overlapFirstTwo() {
  const [a, b] = visibleRoutes();
  if (!a || !b) return;
  const centre = (pts) => [pts.reduce((t, p) => t + p[0], 0) / pts.length, pts.reduce((t, p) => t + p[1], 0) / pts.length];
  const xs = a.stops.map((p) => p[0]);
  const [ax, ay] = centre(a.stops);
  const [bx, by] = centre(b.stops);
  const dx = ax + (Math.max(...xs) - Math.min(...xs)) * OVERLAP_SHIFT - bx;
  const dy = ay - by;
  const move = (p) => { p[0] += dx; p[1] += dy; };
  b.stops.forEach(move);
  routeForks(b).forEach(move);
}

function onePlace() {
  return STORIES.find((st) => st.id === dbg.story)?.onePlace || null;
}

function visibleRoutes() {
  const list = linkedFirst(baseRoutes());
  const original = ROUTES.find((r) => r.key === 'original');
  return original ? [original, ...list].slice(0, list.length) : list;
}

function linkedFirst(list) {
  if (!LINKED_KEYS.includes(dbg.linked)) return list;
  const linked = ROUTES.find((r) => r.key === dbg.linked);
  if (!linked) return list;
  // Our Pick and Best spots share the middle slot, so a link to the one not showing takes that slot.
  const rest = list.filter((r) => r.key !== linked.key);
  const swap = { admin: 'match', match: 'admin' }[linked.key];
  const trimmed = list.length > rest.length ? rest : rest.filter((r) => r.key !== swap);
  return [linked, ...trimmed];
}

function baseRoutes() {
  if (isV2()) return V2_ORDER.map((key) => (key === 'match' && dbg.ourPick === 'yes' ? 'admin' : key)).map((key) => ROUTES.find((r) => r.key === key)).filter(Boolean);
  if (dbg.copy !== 'melissa') return ROUTES.filter((r) => r.key !== 'balanced');
  const order = MELISSA_ORDER[dbg.ourPick] || MELISSA_ORDER.yes;
  return order.map((key) => ROUTES.find((r) => r.key === key)).filter(Boolean);
}

function syncEditionChrome() {
  const edition = readEdition();
  document.body.classList.toggle('is-final', edition === 'final');
  document.body.classList.toggle('is-v1', edition === 'v1');
  document.body.classList.toggle('is-v2', edition === 'v2');
  document.body.classList.toggle('is-v3', edition === 'v3');
  const pill = $('editionPill');
  if (pill) pill.textContent = edition === 'final' ? 'Final' : edition.toUpperCase();
  const railTab = $('railTab');
  if (railTab) railTab.textContent = edition === 'final' ? 'Notes' : 'Debug';
  for (const b of document.querySelectorAll('[data-edition]')) {
    const on = b.getAttribute('data-edition') === edition;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', String(on));
  }
}

function setEdition(next) {
  const url = new URL(location.href);
  if (next === 'v1' || next === 'v2' || next === 'v3') url.searchParams.set('edition', next);
  else url.searchParams.delete('edition');
  // Opened from Starting a Story (walking-today), v is that experiment's version: keep it so the way back still works.
  if (url.searchParams.get('from') !== 'walking-today') url.searchParams.set('v', CACHE_BUST);
  location.assign(url.pathname + url.search + url.hash);
}

const WALK_WINDOW_MINS = 15;

function walkWindow(m) {
  const start = Math.floor(m / WALK_WINDOW_MINS) * WALK_WINDOW_MINS;
  return start === 0 ? `Under ${WALK_WINDOW_MINS} min` : `${start}–${start + WALK_WINDOW_MINS} min`;
}

function walkLabel(time) {
  if (dbg.walkTime !== 'range') return time;
  const story = STORIES.find((st) => st.id === dbg.story);
  return walkWindow(story ? story.mins : mins(time));
}

function mins(label) {
  const n = Number.parseInt(String(label), 10);
  return Number.isFinite(n) ? n : Infinity;
}

function lowestAwayId() {
  let best = null;
  let bestMins = Infinity;
  for (const r of visibleRoutes()) {
    const m = mins(r.away);
    if (m < bestMins) { bestMins = m; best = r.id; }
  }
  return best;
}

function lowestTimeId() {
  let best = null;
  let bestMins = Infinity;
  for (const r of visibleRoutes()) {
    const m = mins(r.time);
    if (m < bestMins) { bestMins = m; best = r.id; }
  }
  return best;
}

function ico(body) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
}

const CAR = ico('<path fill="currentColor" d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>');
const WALK = ico('<path fill="currentColor" d="M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.8 8.9 7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3C14.8 12 16.8 13 19 13v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.36-.58-1-1-1.7-1-.3 0-.5.1-.8.1L6 8.3V13h2V9.6l1.8-.7z"/>');
const I_GEAR = ico('<path fill="currentColor" d="M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5a3.5 3.5 0 0 1-3.5 3.5m7.43-2.53c.04-.32.07-.64.07-.97c0-.33-.03-.66-.07-1l2.11-1.63c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.31-.61-.22l-2.49 1c-.52-.39-1.06-.73-1.69-.98l-.37-2.65A.506.506 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.37 2.65c-.63.25-1.17.59-1.69.98l-2.49-1c-.22-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64L4.57 11c-.04.34-.07.67-.07 1c0 .33.03.65.07.97l-2.11 1.66c-.19.15-.25.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1.01c.52.4 1.06.74 1.69.99l.37 2.65c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l.37-2.65c.63-.26 1.17-.59 1.69-.99l2.49 1.01c.22.08.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64z"/>');

/* Iconify / Lucide / MDI bodies — ceremonial + map marks */
const I_BADGE_CHECK = ico('<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M3.85 8.62a4 4 0 0 1 4.78-4.77a4 4 0 0 1 6.74 0a4 4 0 0 1 4.78 4.78a4 4 0 0 1 0 6.74a4 4 0 0 1-4.77 4.78a4 4 0 0 1-6.75 0a4 4 0 0 1-4.78-4.77a4 4 0 0 1 0-6.76"/><path d="m16 9l-5.5 5.5L8 12"/></g>');
const I_AWARD = ico('<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="m15.477 12.89l1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/></g>');
const I_SEAL = ico('<path fill="currentColor" d="M17.71 6.15c-.25-.77-.92-.94-1.26-1.38c-.31-.46-.27-1.15-.92-1.62s-1.3-.23-1.83-.38S12.81 2 12 2s-1.18.58-1.7.77s-1.17-.1-1.83.38s-.61 1.16-.92 1.62c-.34.44-1 .61-1.26 1.38S6.5 7.45 6.5 8S6 9.08 6.29 9.85s.92.94 1.26 1.38c.31.46.27 1.15.92 1.62s1.3.23 1.83.38s.89.77 1.7.77s1.18-.58 1.7-.77s1.17.1 1.83-.38s.61-1.16.92-1.62c.34-.44 1-.61 1.26-1.38S17.5 8.55 17.5 8s.5-1.08.21-1.85M12 12a4 4 0 1 1 4-4a4 4 0 0 1-4 4m2-4a2 2 0 1 1-2-2a2 2 0 0 1 2 2m-.29 7.56l-.63 3.6l-.73 4.13l-2.61-2.49l-3.3 1.45l1.33-7.5a4 4 0 0 0 1.89.42a4.2 4.2 0 0 0 1.34.68a3.3 3.3 0 0 0 1 .15a3.5 3.5 0 0 0 1.71-.44m4.21 3.22l-2.58-.92l.51-2.94a3.2 3.2 0 0 0 .85-.45l.12-.1Z"/>');
const I_CERTIFICATE = ico('<path fill="currentColor" d="M4 3c-1.11 0-2 .89-2 2v10a2 2 0 0 0 2 2h8v5l3-3l3 3v-5h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm8 2l3 2l3-2v3.5l3 1.5l-3 1.5V15l-3-2l-3 2v-3.5L9 10l3-1.5zM4 5h5v2H4zm0 4h3v2H4zm0 4h5v2H4z"/>');
const I_SHIELD = ico('<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12l2 2l4-4"/></g>');
const I_DISTANCE = ico('<path fill="currentColor" d="M6.5 8.11c-.89 0-1.61-.72-1.61-1.61A1.61 1.61 0 0 1 6.5 4.89c.89 0 1.61.72 1.61 1.61A1.61 1.61 0 0 1 6.5 8.11M6.5 2C4 2 2 4 2 6.5c0 3.37 4.5 8.36 4.5 8.36S11 9.87 11 6.5C11 4 9 2 6.5 2m11 6.11a1.61 1.61 0 0 1-1.61-1.61a1.609 1.609 0 1 1 3.22 0a1.61 1.61 0 0 1-1.61 1.61m0-6.11C15 2 13 4 13 6.5c0 3.37 4.5 8.36 4.5 8.36S22 9.87 22 6.5C22 4 20 2 17.5 2m0 14c-1.27 0-2.4.8-2.82 2H9.32a3 3 0 0 0-3.82-1.83A3.003 3.003 0 0 0 3.66 20a3.017 3.017 0 0 0 3.84 1.83c.85-.3 1.5-.98 1.82-1.83h5.37c.55 1.56 2.27 2.38 3.81 1.83A3 3 0 0 0 20.35 18c-.43-1.2-1.57-2-2.85-2m0 4.5A1.5 1.5 0 0 1 16 19a1.5 1.5 0 0 1 1.5-1.5A1.5 1.5 0 0 1 19 19a1.5 1.5 0 0 1-1.5 1.5"/>');
const I_ROUTE = ico('<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M9 5h8.5a1 1 0 0 1 0 7h-11a1 1 0 0 0 0 7H15"/><circle cx="18" cy="19" r="3"/><circle cx="6" cy="5" r="3"/></g>');
const I_NEAR_ME = ico('<path fill="currentColor" d="M21 3L3 10.53v.97l6.84 2.66L12.5 21h.96z"/>');
const I_NEAR_ARC = ico('<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M5 17c2.2-5.2 4.2-7 7-7s4.8 1.8 7 7"/><circle cx="5" cy="17" r="2.2" fill="currentColor"/><circle cx="19" cy="17" r="2.2" fill="currentColor"/>');
const START_PIN = '<svg viewBox="0 0 24 30" aria-hidden="true"><path fill="#61c247" stroke="#170c35" stroke-opacity=".35" stroke-width="1" d="M12 1.2C6.3 1.2 1.9 5.6 1.9 11.2C1.9 18.4 12 28.8 12 28.8S22.1 18.4 22.1 11.2C22.1 5.6 17.7 1.2 12 1.2z"/><circle cx="12" cy="11" r="3.6" fill="#fff"/></svg>';
const PLACE_PIN = '<svg viewBox="0 0 24 30" aria-hidden="true"><path fill="#1e9eeb" stroke="#170c35" stroke-opacity=".35" stroke-width="1" d="M12 1.2C6.3 1.2 1.9 5.6 1.9 11.2C1.9 18.4 12 28.8 12 28.8S22.1 18.4 22.1 11.2C22.1 5.6 17.7 1.2 12 1.2z"/><rect x="7.2" y="6.2" width="9.6" height="10.4" rx="1.6" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="12" cy="12.2" r="2.8" fill="none" stroke="#fff" stroke-width="1.4"/><path d="M8.9 8.1h1.4" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/></svg>';
const CAFE_PIN = '<svg viewBox="0 0 24 30" aria-hidden="true"><path fill="#1e9eeb" stroke="#170c35" stroke-opacity=".35" stroke-width="1" d="M12 1.2C6.3 1.2 1.9 5.6 1.9 11.2C1.9 18.4 12 28.8 12 28.8S22.1 18.4 22.1 11.2C22.1 5.6 17.7 1.2 12 1.2z"/><g fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7.4 9.4h7.4v3.6a2.6 2.6 0 0 1-2.6 2.6h-2.2a2.6 2.6 0 0 1-2.6-2.6z"/><path d="M14.8 10.4h.8a1.5 1.5 0 0 1 0 3h-.8"/><path d="M9.6 7.2V6.2M12.6 7.2V6.2"/></g></svg>';
const END_PIN = '<svg viewBox="0 0 24 30" aria-hidden="true"><path fill="#1e9eeb" stroke="#170c35" stroke-opacity=".35" stroke-width="1" d="M12 1.2C6.3 1.2 1.9 5.6 1.9 11.2C1.9 18.4 12 28.8 12 28.8S22.1 18.4 22.1 11.2C22.1 5.6 17.7 1.2 12 1.2z"/><g transform="translate(12.8 12) rotate(-18) scale(.44) translate(-12 -14.5)"><path fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6" d="M4 27V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/></g></svg>';
const END_PIN_FILLED = '<svg viewBox="0 0 24 30" aria-hidden="true"><path fill="#1e9eeb" stroke="#170c35" stroke-opacity=".35" stroke-width="1" d="M12 1.2C6.3 1.2 1.9 5.6 1.9 11.2C1.9 18.4 12 28.8 12 28.8S22.1 18.4 22.1 11.2C22.1 5.6 17.7 1.2 12 1.2z"/><g transform="translate(12.8 12) rotate(-18) scale(.44) translate(-12 -14.5)"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width="1.4" d="M4 4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528z"/><path fill="none" stroke="#fff" stroke-linecap="round" stroke-width="2.6" d="M4 27V4"/></g></svg>';
const SOLID_FLAG = '<svg viewBox="-12 1 32 22.4" aria-hidden="true"><path fill="#1e9eeb" stroke="#170c35" stroke-opacity=".45" stroke-width="1" stroke-linejoin="round" d="M4 4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528z"/><path fill="none" stroke="#170c35" stroke-opacity=".45" stroke-linecap="round" stroke-width="3.6" d="M4 22V4"/><path fill="none" stroke="#1e9eeb" stroke-linecap="round" stroke-width="2.4" d="M4 22V4"/></svg>';
const I_PIN_RIPPLE = ico('<path fill="currentColor" fill-rule="evenodd" d="M12 2.5a5.8 5.8 0 0 0-5.8 5.8c0 3.8 5.8 10 5.8 10s5.8-6.2 5.8-10A5.8 5.8 0 0 0 12 2.5m0 3.7a2.1 2.1 0 1 0 0 4.2a2.1 2.1 0 0 0 0-4.2"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" d="M7.6 15.4c-2 .7-3.3 1.8-3.3 3c0 2 3.5 3.4 7.7 3.4s7.7-1.4 7.7-3.4c0-1.2-1.3-2.3-3.3-3"/>');
const I_SCALE = ico('<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="m16 16l3-8l3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16l3-8l3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10M12 3v18M3 7h2c2 0 5-1 7-2c2 1 5 2 7 2h2"/></g>');
const I_LANDMARK = ico('<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 18v-7m1.119-8.795a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949zM14 18v-7m4 7v-7M3 22h18M6 18v-7"/>');
const I_PINS = ico('<path fill="currentColor" d="M14 11.5A2.5 2.5 0 0 0 16.5 9A2.5 2.5 0 0 0 14 6.5A2.5 2.5 0 0 0 11.5 9a2.5 2.5 0 0 0 2.5 2.5M14 2c3.86 0 7 3.13 7 7c0 5.25-7 13-7 13S7 14.25 7 9a7 7 0 0 1 7-7M5 9c0 4.5 5.08 10.66 6 11.81L10 22S3 14.25 3 9c0-3.17 2.11-5.85 5-6.71C6.16 3.94 5 6.33 5 9"/>');
const I_PIN = ico('<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></g>');
const I_PINNED = ico('<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M18 8c0 3.613-3.869 7.429-5.393 8.795a1 1 0 0 1-1.214 0C9.87 15.429 6 11.613 6 8a6 6 0 0 1 12 0"/><path d="M4.474 15h-.197a1 1 0 0 0-.969.753l-1.097 4.35a1.5 1.5 0 0 0 1.444 1.898L20.344 22a1.5 1.5 0 0 0 1.446-1.897l-1.098-4.35a1 1 0 0 0-.969-.753h-.197"/><circle cx="12" cy="8" r="2"/></g>');
const I_FLAG = ico('<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/>');

const CERT_MARKS = {
  badge: { icon: I_BADGE_CHECK, kind: 'stroke' },
  award: { icon: I_AWARD, kind: 'stroke' },
  seal: { icon: I_SEAL, kind: 'fill' },
  certificate: { icon: I_CERTIFICATE, kind: 'fill' },
  shield: { icon: I_SHIELD, kind: 'stroke' },
};
const NEAR_MARKS = {
  distance: { icon: I_DISTANCE, kind: 'fill' },
  route: { icon: I_ROUTE, kind: 'stroke' },
  near: { icon: I_NEAR_ARC, kind: 'stroke' },
  nearme: { icon: I_NEAR_ME, kind: 'fill' },
  ripple: { icon: I_PIN_RIPPLE, kind: 'fill' },
};
const LANDMARK_MARKS = {
  landmark: { icon: I_LANDMARK, kind: 'stroke' },
  pins: { icon: I_PINS, kind: 'fill' },
  pin: { icon: I_PIN, kind: 'stroke' },
  pinned: { icon: I_PINNED, kind: 'stroke' },
  flag: { icon: I_FLAG, kind: 'stroke' },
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
  areaCorners: 'softer',
  outlineDetail: 'more',
  sketchWobble: 'sketchy',
  mapZoom: 'same',
  markTone: 'starlight',
  chipAlign: 'text',
  story: '',
  fill: 'fog',
  look: 'stars',
  outline: 'sketch',
  outlineColor: '#000000',
  fillColor: '#ffffff',
  fogTint: 'none',
  you: 'drawn',
  awayLink: true,
  tips: true,
  // Design review, Dec 18: tapping the start, area or end drops a bar down from the top. The character picture has other words baked into its bubble.
  tipChrome: 'snack',
  fork: true,
  endPin: 'flagFilled',
  copy: 'melissa',
  ourPick: 'no',
  linked: 'none',
  infoMode: 'sheet',
  customCard: true,
  certIcon: 'badge',
  nearIcon: 'ripple',
  cardMark: 'row',
  cardWash: 'soft',
  cardOrder: 'markFirst',
  cardDesc: 'on',
  descAlign: 'name',
  cardPad: 'roomy',
  cardGaps: 'grid4',
  landmarkIcon: 'pins',
  landmarkWords: 'stops',
  travel: 'on',
  walkTime: 'range',
  timeChips: 'chips',
  chipCaps: 'normal',
  manyLocations: false,
  fillOpacity: 61,
  edgeHatch: 0,
  edgeSoft: 0,
  otherRoutes: 'off',
  areaTint: 'fill',
  overlap: 'off',
  outlineOpacity: 76,
  outlineWidth: 1.8,
};

Object.assign(dbg, window.FR_EDITION_LOOK?.[readEdition()] || {});
// Design review, Dec 18: someone who arrives from an Eventbrite or marketing link (?linked=admin) sees that link's route first.
const LINKED_KEYS = ['admin', 'match', 'balanced', 'close'];
if (LINKED_KEYS.includes(new URLSearchParams(location.search).get('linked'))) dbg.linked = new URLSearchParams(location.search).get('linked');

const view = { x: 0, y: 0, z: 1 };
// The zoom the walker chose with + / − or the wheel. Kept when they move to another route; Whole route clears it.
let userZ = null;
let active = ROUTES[0];
let drawn = { main: [], fork: null, pins: [] };
const fogLayer = document.createElement('canvas');
const fogMask = document.createElement('canvas');
const fogTinted = document.createElement('canvas');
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
  return dbg.area !== 'off' && (dbg.fill === 'fog' || dbg.fill === 'window' || dbg.outline === 'fog');
}

function usesWash() {
  return dbg.fill === 'wash' || dbg.fill === 'both' || dbg.fill === 'window';
}

function usesHatch() {
  return dbg.fill === 'hatch' || dbg.fill === 'both' || dbg.fill === 'edge';
}

function usesEdgeHatch() {
  return dbg.fill === 'edge';
}

const EDGE_HATCH_TODAY = 50;
const EDGE_HATCH_MIN_DENSITY = 0.15;
const EDGE_TICK_GAP = 1.35;

// amount is the Edge hatch slider: 50 matches the original edge hatch, 100 doubles the ticks and their reach.
function edgeTicks(ring, seed, amount = EDGE_HATCH_TODAY) {
  if (!ring || ring.length < 3 || amount <= 0) return [];
  const density = Math.max(EDGE_HATCH_MIN_DENSITY, amount / EDGE_HATCH_TODAY);
  const reach = 0.5 + 0.5 * density;
  const gap = EDGE_TICK_GAP / Math.max(1, density);
  const rand = rng(seed + 41);
  const segs = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length];
    return { a, dx: b[0] - a[0], dy: b[1] - a[1], len: Math.hypot(b[0] - a[0], b[1] - a[1]) };
  }).filter((g) => g.len > 0);
  const total = segs.reduce((sum, g) => sum + g.len, 0);
  const ticks = [];
  // Spaced by distance along the whole outline, so the many short segments of a rounded corner don't each get a tick.
  let seg = 0;
  let segStart = 0;
  for (let d = gap * rand(); d < total; d += gap * (0.7 + rand() * 0.6)) {
    while (seg < segs.length - 1 && segStart + segs[seg].len < d) { segStart += segs[seg].len; seg += 1; }
    if (rand() < 0.12 || rand() > density) continue;
    const g = segs[seg];
    const t = (d - segStart) / g.len;
    const nx = -g.dy / g.len;
    const ny = g.dx / g.len;
    const x = g.a[0] + g.dx * t + (rand() - 0.5) * 0.25;
    const y = g.a[1] + g.dy * t + (rand() - 0.5) * 0.25;
    const inward = (1.1 + rand() * 1.6) * reach;
    ticks.push({ x1: x, y1: y, x2: x + nx * inward, y2: y + ny * inward, w: 0.85 + rand() * 0.9, op: 0.28 + rand() * 0.62 });
  }
  return ticks;
}

const MARK_TONES = { white: '#ffffff', starlight: '#fbf7ff' };

function applyLook() {
  const route = $('route');
  route.style.setProperty('--fill-a', String(dbg.fillOpacity / 100));
  route.style.setProperty('--outline-a', String(dbg.outlineOpacity / 100));
  route.style.setProperty('--outline-w', String(dbg.outlineWidth));
  const fillC = dbg.areaTint === 'card' && active ? markFor(active).color : (dbg.fillColor || '#ffffff');
  route.style.setProperty('--outline-c', dbg.outlineColor === 'match' ? fillC : (dbg.outlineColor || '#ffffff'));
  route.style.setProperty('--fill-c', fillC);
  for (const b of document.querySelectorAll('[data-fill-hex]')) b.setAttribute('aria-pressed', String(b.getAttribute('data-fill-hex') === dbg.fillColor));
  for (const b of document.querySelectorAll('[data-fog-tint]')) b.setAttribute('aria-pressed', String(b.getAttribute('data-fog-tint') === dbg.fogTint));
  if ($('fillColor').value !== dbg.fillColor) $('fillColor').value = dbg.fillColor;
  $('fillColorValue').textContent = dbg.fillColor;
  if (dbg.fogTint !== 'none' && $('fogTint').value !== dbg.fogTint) $('fogTint').value = dbg.fogTint;
  $('fogTintValue').textContent = dbg.fogTint === 'none' ? 'No tint' : dbg.fogTint;
  $('map').style.setProperty('--dot-c', MARK_TONES[dbg.markTone] || MARK_TONES.white);
  $('fillOpacityValue').textContent = `${dbg.fillOpacity}%`;
  $('edgeHatchValue').textContent = dbg.edgeHatch > 0 ? String(dbg.edgeHatch) : 'Off';
  $('edgeSoftValue').textContent = dbg.edgeSoft > 0 ? String(dbg.edgeSoft) : 'Sharp';
  $('softBlurDev')?.setAttribute('stdDeviation', String(dbg.edgeSoft * SOFT_EDGE_SVG));
  $('outlineOpacityValue').textContent = `${dbg.outlineOpacity}%`;
  $('outlineWidthValue').textContent = String(dbg.outlineWidth);
  for (const b of document.querySelectorAll('[data-outline-hex]')) {
    b.setAttribute('aria-pressed', String(b.getAttribute('data-outline-hex') === (dbg.outlineColor || '#ffffff')));
  }
  const outlineColor = $('outlineColor');
  const outlineColorValue = $('outlineColorValue');
  if (outlineColor && dbg.outlineColor !== 'match' && outlineColor.value !== dbg.outlineColor) outlineColor.value = dbg.outlineColor;
  if (outlineColorValue) outlineColorValue.textContent = dbg.outlineColor === 'match' ? 'Matches fill' : dbg.outlineColor;
}

let tipJustOpened = false;

function tipIsOpen() {
  return !$('mapTip').hidden || !$('mapSnack').hidden;
}

// Map notes whose wording is approved; the rest show in [brackets] as placeholders.
const SETTLED_TIPS = ['stop'];

function mapTipCopy(kind) {
  const ends = (drawn.markers || []).filter((m) => m.role === 'end').length;
  const away = dbg.you !== 'off' && active?.away ? ` It’s ${active.away} from you.` : '';
  if (kind === 'start') return `Your story starts here, at the green pin.${away}`;
  if (kind === 'stop') return 'A place the story could send you along the way.';
  if (kind === 'end') {
    return ends > 1
      ? 'You could finish here. Your choices decide which flag you end up at.'
      : 'Your story finishes here.';
  }
  const stops = { dots: FROM_OLD_SAS ? ' Each dot is a place the story sends you.' : ' Each dot is a place the story could send you.', pins: ' Each pin is a place the story sends you.' }[dbg.stops] || '';
  const finish = ends > 1
    ? ', and your choices decide which flag you finish at.'
    : ends === 1 ? ' and finishes at the flag.' : '.';
  const line = !isV2() && dbg.line !== 'off' ? ' The line shows one way to walk it.' : '';
  const you = dbg.you !== 'off' ? ' The blue dot is you.' : '';
  return `The highlighted area is where this story plays out.${stops} It starts at the green pin${finish}${line}${you}`;
}

function mapTipTitle(kind) {
  const ends = (drawn.markers || []).filter((m) => m.role === 'end').length;
  if (kind === 'start') return '[Starting point]';
  if (kind === 'end') return ends > 1 ? '[Possible endings]' : '[Ending]';
  if (kind === 'stop') return 'Story Location';
  return '[Story area]';
}

// The dots are 8px, so a tap within DOT_REACH of one counts as tapping it. A pin wins where its picture is, and a dot under a pin's picture doesn't count.
const DOT_REACH = 22;
function onPinArt(x, y) {
  return [...document.querySelectorAll('#pins .pin svg')].some((el) => {
    const b = el.getBoundingClientRect();
    return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom;
  });
}
function dotAt(x, y) {
  if (FROM_OLD_SAS || onPinArt(x, y)) return false;
  return [...document.querySelectorAll('#pins .dot')].some((el) => {
    const b = el.getBoundingClientRect();
    const cx = b.left + b.width / 2;
    const cy = b.top + b.height / 2;
    return Math.hypot(cx - x, cy - y) <= DOT_REACH && !onPinArt(cx, cy);
  });
}

function openMapTip(kind) {
  if (!dbg.tips) return;
  const copy = mapTipCopy(kind);
  const useSnack = dbg.tipChrome === 'snack';
  $('mapTip').hidden = true;
  $('mapSnack').hidden = true;
  if (useSnack) {
    $('mapSnackTitle').textContent = mapTipTitle(kind);
    $('mapSnackCopy').textContent = SETTLED_TIPS.includes(kind) ? copy : `[${copy}]`;
    $('mapSnack').hidden = false;
    $('mapSnack').classList.remove('is-drop');
    void $('mapSnack').offsetWidth;
    $('mapSnack').classList.add('is-drop');
  } else {
    $('mapTipCopy').textContent = copy;
    $('mapTip').hidden = false;
  }
  tipJustOpened = true;
  queueMicrotask(() => { tipJustOpened = false; });
}

function closeMapTip() {
  $('mapTip').hidden = true;
  $('mapSnack').hidden = true;
}

$('mapSnack').addEventListener('click', () => { if (stayV16) closeMapTip(); });

function dismissTipOutside(e) {
  if (tipJustOpened || !tipIsOpen()) return;
  if (e.target.closest('#mapTip, #mapSnack, [data-tip]')) return;
  closeMapTip();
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

const OUTLINE_SAMPLES = { simple: 1, more: 3, most: 6 };

// A short story's outline shouldn't be mostly padding, so the padding shrinks with the route.
const RING_PAD_FULL_SPAN = 45;
const RING_PAD_MIN_SCALE = 0.3;

function looseRing(stops, seed) {
  const perEdge = OUTLINE_SAMPLES[dbg.outlineDetail] || OUTLINE_SAMPLES.more;
  const base = hull(stops);
  const src = base.length >= 3 ? base : stops;
  let x = 0;
  let y = 0;
  for (const p of src) { x += p[0]; y += p[1]; }
  const c = [x / src.length, y / src.length];
  const xs = stops.map((p) => p[0]);
  const ys = stops.map((p) => p[1]);
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const padScale = Math.min(1, Math.max(RING_PAD_MIN_SCALE, span / RING_PAD_FULL_SPAN));
  const rand = rng(seed + 3);
  const ring = [];
  for (let i = 0; i < src.length; i += 1) {
    const p = src[i];
    const n = src[(i + 1) % src.length];
    const samples = Array.from({ length: perEdge }, (_, k) => [p[0] + ((n[0] - p[0]) * k) / perEdge, p[1] + ((n[1] - p[1]) * k) / perEdge]);
    for (const s of samples) {
      const dx = s[0] - c[0];
      const dy = s[1] - c[1];
      const len = Math.hypot(dx, dy) || 1;
      const grow = (8 + rand() * 6) * padScale;
      ring.push([
        Math.round((s[0] + (dx / len) * grow + (rand() - 0.5) * 3.2) * 10) / 10,
        Math.round((s[1] + (dy / len) * grow + (rand() - 0.5) * 3.2) * 10) / 10,
      ]);
    }
  }
  return ring;
}

const SKETCH_WOBBLE = { neat: 0.7, sketchy: 1.8, rough: 3.4, wild: 5.5 };

const WOBBLE_SMOOTH_PASSES = 2;
const WOBBLE_SMOOTH_GAIN = 1.6;
// A small route is zoomed in further, so the same wobble would look wilder; it shrinks with the outline's size.
const WOBBLE_FULL_SIZE = 80;
const WOBBLE_MIN_SCALE = 0.3;

// Neighbouring offsets are averaged so a big wobble drifts the line instead of zigzagging it into loops.
function jitterRing(ring, seed) {
  const rand = rng(seed + 17);
  const xs = ring.map((p) => p[0]);
  const ys = ring.map((p) => p[1]);
  const size = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const sizeScale = Math.min(1, Math.max(WOBBLE_MIN_SCALE, size / WOBBLE_FULL_SIZE));
  const wobble = (SKETCH_WOBBLE[dbg.sketchWobble] || SKETCH_WOBBLE.sketchy) * sizeScale;
  let offs = ring.map(() => [(rand() - 0.5) * wobble, (rand() - 0.5) * wobble]);
  const n = offs.length;
  for (let pass = 0; pass < WOBBLE_SMOOTH_PASSES && n > 2; pass += 1) {
    offs = offs.map((o, i) => {
      const a = offs[(i - 1 + n) % n];
      const b = offs[(i + 1) % n];
      return [(a[0] + o[0] * 2 + b[0]) / 4 * WOBBLE_SMOOTH_GAIN, (a[1] + o[1] * 2 + b[1]) / 4 * WOBBLE_SMOOTH_GAIN];
    });
  }
  return ring.map(([x, y], i) => [
    Math.round((x + offs[i][0]) * 10) / 10,
    Math.round((y + offs[i][1]) * 10) / 10,
  ]);
}

// Rounds each corner where two edges meet, with a fixed radius, and keeps the shape otherwise.
// The curve is sampled finely so it draws as one smooth bend rather than a few new corners.
const CORNER_RADIUS = { soft: 0.6, softer: 3 };
const CORNER_STEPS = 12;
const CORNER_MAX_SHARE = 0.45;

function softenAreaCorners(ring, mode) {
  const radius = CORNER_RADIUS[mode];
  if (!ring || ring.length < 3 || !radius) return ring;
  const out = [];
  for (let i = 0; i < ring.length; i += 1) {
    const prev = ring[(i - 1 + ring.length) % ring.length];
    const curr = ring[i];
    const next = ring[(i + 1) % ring.length];
    const inLen = Math.hypot(prev[0] - curr[0], prev[1] - curr[1]) || 1;
    const outLen = Math.hypot(next[0] - curr[0], next[1] - curr[1]) || 1;
    const r = Math.min(radius, inLen * CORNER_MAX_SHARE, outLen * CORNER_MAX_SHARE);
    const p1 = [curr[0] + ((prev[0] - curr[0]) / inLen) * r, curr[1] + ((prev[1] - curr[1]) / inLen) * r];
    const p2 = [curr[0] + ((next[0] - curr[0]) / outLen) * r, curr[1] + ((next[1] - curr[1]) / outLen) * r];
    for (let s = 0; s <= CORNER_STEPS; s += 1) {
      const t = s / CORNER_STEPS;
      const u = 1 - t;
      out.push([
        Math.round((u * u * p1[0] + 2 * u * t * curr[0] + t * t * p2[0]) * 100) / 100,
        Math.round((u * u * p1[1] + 2 * u * t * curr[1] + t * t * p2[1]) * 100) / 100,
      ]);
    }
  }
  return out;
}

function markFor(route) {
  if (route.key === 'original') return { color: '#3ddc84', icon: I_CERTIFICATE, kind: 'fill', label: ORIGINAL_WORDS.title, desc: ORIGINAL_WORDS.desc };
  const place = onePlace();
  // One-place stories (Melissa, Dec 17): the same cards, names, icons and rules as every other story; only the line under the name is about the place.
  if (place && !route.placeBase) {
    const base = markFor({ ...route, placeBase: true });
    const desc = place.desc?.[route.key];
    return desc ? { ...base, desc } : base;
  }
  const writing = dbg.copy === 'writing';
  if (dbg.copy === 'melissa' && !route.melissaBase) {
    const words = COPY.melissa[route.key];
    const base = route.key === 'balanced'
      ? { color: HAPPY_MEDIUM_COLOR, icon: I_SCALE, kind: 'stroke' }
      : markFor({ ...route, melissaBase: true });
    return { ...base, label: words.title, desc: words.desc };
  }
  if (route.key === 'admin') {
    const mark = CERT_MARKS[dbg.certIcon] || CERT_MARKS.badge;
    return {
      color: '#009eff',
      icon: mark.icon,
      kind: mark.kind,
      label: writing ? '[say Story City]' : 'Story City',
    };
  }
  if (route.key === 'close') {
    const mark = NEAR_MARKS[dbg.nearIcon] || NEAR_MARKS.distance;
    return {
      color: '#8af0c8',
      icon: mark.icon,
      kind: mark.kind,
      label: writing ? '[say convenient for you]' : 'Convenient for you',
      desc: writing ? '[say start and end stay close]' : COPY[dbg.copy]?.close?.desc || COPY.mine.close.desc,
    };
  }
  if (route.key === 'balanced' || route.key === 'balance') {
    const words = COPY[dbg.copy]?.balanced || COPY.mine.balanced;
    return {
      color: HAPPY_MEDIUM_COLOR,
      icon: I_SCALE,
      kind: 'stroke',
      label: writing ? '[say happy medium]' : 'Happy medium',
      desc: words.desc,
    };
  }
  if (route.key === 'match') {
    const mark = LANDMARK_MARKS[dbg.landmarkIcon] || LANDMARK_MARKS.landmark;
    const words = COPY[dbg.copy]?.match || COPY.mine.match;
    return {
      color: '#ffd27a',
      icon: mark.icon,
      kind: mark.kind,
      label: writing ? '[say best landmarks]' : 'Best landmarks',
      desc: words.desc,
    };
  }
  const mark = LANDMARK_MARKS[dbg.landmarkIcon] || LANDMARK_MARKS.landmark;
  const words = LANDMARK_WORDS[dbg.landmarkWords] || LANDMARK_WORDS.landmarks;
  return {
    color: '#ffd27a',
    icon: mark.icon,
    kind: mark.kind,
    label: writing ? '[say best landmarks]' : words.label,
    desc: writing ? '[say best landmarks for convenience]' : words.desc,
  };
}

function showPlace(route, fit) {
  const place = route.stops[0];
  const youPt = route.you;
  const defs = $('route').querySelector('defs');
  $('route').innerHTML = defs ? defs.outerHTML : '';
  const markers = [{ x: place[0], y: place[1], role: 'place' }];
  drawn = { main: [], fork: null, pins: [place], markers, ring: null, area: 'off', away: dbg.awayLink && dbg.you !== 'off' ? { you: youPt, start: place, label: route.away } : null };
  applyLook();
  $('pins').classList.toggle('is-tips', false);
  $('pins').innerHTML = visibleRoutes().map((r) => `<span class="pin is-start is-place${r === route ? '' : ' is-other'}" style="left:${r.stops[0][0]}%;top:${r.stops[0][1]}%">${stayQ.get('huntStart') ? CAFE_PIN : PLACE_PIN}</span>`).join('');
  $('you').hidden = dbg.you === 'off';
  $('you').style.left = `${youPt[0]}%`;
  $('you').style.top = `${youPt[1]}%`;
  paintAwayOverlay();
  $('fog').hidden = true;
  if (fit) frameRoute(route);
}

function routeForks(route) {
  return route.forks || (route.fork ? [route.fork] : []);
}

function extraStops(route) {
  if (!dbg.manyLocations) return [];
  const rand = rng(route.seed + 401);
  const out = [];
  const base = route.stops.slice();
  if (dbg.fork) base.push(...routeForks(route));
  // Best landmarks (second card) gets the full 15-location preview; others stay a bit lighter.
  const count = route.key === 'match' ? MANY_LOCATIONS_COUNT : Math.max(8, Math.round(MANY_LOCATIONS_COUNT * 0.7));
  for (let i = 0; i < count; i += 1) {
    const a = base[Math.floor(rand() * base.length)] || route.stops[0];
    const b = base[Math.floor(rand() * base.length)] || route.stops[route.stops.length - 1];
    out.push([
      Math.max(8, Math.min(92, a[0] + (b[0] - a[0]) * rand() + (rand() - 0.5) * 10)),
      Math.max(8, Math.min(92, a[1] + (b[1] - a[1]) * rand() + (rand() - 0.5) * 10)),
    ]);
  }
  return out;
}

function show(route, fit = true) {
  active = route;
  if (onePlace()) { showPlace(route, fit); return; }
  const main = chain(route.stops, route.seed);
  const forkAt = main[Math.floor(main.length * 0.62)] || route.stops[0];
  const ends = dbg.fork ? routeForks(route) : [];
  const forks = ends.map((end, i) => street(forkAt, end, rng(route.seed + 90 + i * 17)));
  const lineOn = !isV2() && dbg.line !== 'off';
  const tone = ` tone-${dbg.lineColor}`;
  const dotted = dbg.line === 'dots' ? ' is-dotted' : '';
  const markers = [];
  if (dbg.stops !== 'off') {
    route.stops.forEach((p, i) => {
      const role = i === 0 ? 'start' : i === route.stops.length - 1 ? 'end' : 'mid';
      if (dbg.stops === 'ends' && role === 'mid') return;
      markers.push({ x: p[0], y: p[1], role });
    });
    for (const end of ends) markers.push({ x: end[0], y: end[1], role: 'end' });
    if (dbg.manyLocations && dbg.stops !== 'ends') {
      for (const p of extraStops(route)) markers.push({ x: p[0], y: p[1], role: 'mid' });
    }
  }
  const areaPts = route.stops.slice();
  if (dbg.fork) areaPts.push(...ends);
  const rawRing = dbg.area === 'loose' ? looseRing(areaPts, route.seed) : null;
  const ring = rawRing ? softenAreaCorners(rawRing, dbg.areaCorners) : null;
  const defs = $('route').querySelector('defs');
  const parts = [];
  const soft = dbg.edgeSoft > 0 ? ' filter="url(#softBlur)"' : '';
  if (dbg.area === 'tight' && usesWash()) {
    parts.push(`<polyline class="band" points="${attr(main)}"${soft}></polyline>`);
    for (const fork of forks) parts.push(`<polyline class="band" points="${attr(fork)}"${soft}></polyline>`);
  }
  if (ring && usesWash()) {
    const windowCls = dbg.fill === 'window' ? ' is-window' : '';
    parts.push(`<polygon class="area-fill${windowCls}" points="${attr(ring)}"${soft}></polygon>`);
  }
  if (ring && usesHatch()) {
    const edge = usesEdgeHatch() ? ' is-edge' : '';
    if (usesEdgeHatch()) {
      parts.push(`<mask id="edgeMask"><polygon points="${attr(ring)}" fill="url(#edgeFade)"></polygon></mask>`);
    }
    parts.push(`<polygon class="area-hatch${edge}" points="${attr(ring)}"></polygon>`);
    parts.push(`<polygon class="area-hatch is-cross${edge}" points="${attr(ring)}"></polygon>`);
  }
  if (ring) parts.push(...edgeParts(rawRing, ring, route.seed));
  const ghosts = otherRouteShapes(route);
  parts.unshift(...ghosts.map((g) => {
    const pts = attr(g.ring);
    const fill = usesWash() ? `<polygon class="area-fill" points="${pts}"${soft}></polygon>` : `<polygon class="ghost-hit" points="${pts}"></polygon>`;
    return `<g class="area-ghost" data-ghost="${g.id}" style="--outline-c:${g.color};--fill-c:${g.color}">${fill}${edgeParts(g.rawRing, g.ring, g.seed).join('')}</g>`;
  }));
  const areaTipRing = ring || (dbg.area !== 'off' ? softenAreaCorners(hull(areaPts), dbg.areaCorners) : null);
  if (areaTipRing && areaTipRing.length >= 3 && dbg.tips) {
    parts.push(`<polygon class="area-hit" data-tip="area" points="${attr(areaTipRing)}"></polygon>`);
  }
  if (lineOn) {
    parts.push(`<polyline class="line${tone}${dotted}" points="${attr(main)}"></polyline>`);
    for (const fork of forks) parts.push(`<polyline class="line${tone}${dotted}" points="${attr(fork)}"></polyline>`);
  }
  const youPt = dbg.you === 'atStart' ? route.stops[0] : route.you;
  const startPt = route.stops[0];
  const showAwayLink = dbg.awayLink && dbg.you !== 'off' && startPt
    && (Math.abs(youPt[0] - startPt[0]) > 0.4 || Math.abs(youPt[1] - startPt[1]) > 0.4);
  $('route').innerHTML = (defs ? defs.outerHTML : '') + parts.join('');
  drawn = {
    main,
    fork: forks[0] || null,
    forks,
    pins: markers.map((m) => [m.x, m.y]),
    markers,
    ring,
    ghosts,
    color: markFor(route).color,
    area: dbg.area,
    away: showAwayLink ? { you: youPt, start: startPt, label: route.away } : null,
  };
  applyLook();
  $('pins').classList.toggle('is-tips', dbg.tips);
  $('route').classList.toggle('is-tips', dbg.tips);
  $('map').classList.toggle('is-tips', dbg.tips);
  $('pins').innerHTML = ghosts.map((g) => `<span class="ghost-start" style="left:${g.start[0]}%;top:${g.start[1]}%;--ghost-c:${g.color}"></span>`).join('') + markers.map((m) => {
    const usePin = dbg.stops === 'pins' || m.role === 'start' || m.role === 'end';
    if (!usePin) return `<span class="dot" style="left:${m.x}%;top:${m.y}%"></span>`;
    const kind = m.role === 'start' ? 'is-start' : m.role === 'end' ? 'is-end' : 'is-mid';
    const tip = (m.role === 'start' || m.role === 'end') ? ` data-tip="${m.role}"` : '';
    const flagEnd = m.role === 'end' && (dbg.endPin === 'flag' || dbg.endPin === 'flagFilled');
    const solidEnd = m.role === 'end' && dbg.endPin === 'solid';
    const art = m.role === 'start' ? START_PIN : flagEnd ? (dbg.endPin === 'flagFilled' ? END_PIN_FILLED : END_PIN) : solidEnd ? SOLID_FLAG : '';
    const endCls = flagEnd ? ' is-flag' : solidEnd ? ' is-solid-flag' : '';
    return `<span class="pin ${kind}${endCls}" style="left:${m.x}%;top:${m.y}%"${tip}>${art}</span>`;
  }).join('');
  $('you').hidden = dbg.you === 'off';
  if (dbg.you !== 'off') {
    $('you').style.left = `${youPt[0]}%`;
    $('you').style.top = `${youPt[1]}%`;
  }
  paintAwayOverlay();
  $('fog').hidden = !usesFog();
  if (fit) frameRoute(route);
  paintFog(performance.now());
}

function edgeParts(rawRing, ring, seed) {
  const out = [];
  const tickAmount = dbg.edgeHatch > 0 ? dbg.edgeHatch : usesEdgeHatch() ? EDGE_HATCH_TODAY : 0;
  if (tickAmount > 0) {
    for (const t of edgeTicks(ring, seed, tickAmount)) {
      out.push(`<line class="area-tick" x1="${t.x1}" y1="${t.y1}" x2="${t.x2}" y2="${t.y2}" style="--tick-w:${t.w.toFixed(2)};--tick-op:${t.op.toFixed(2)}"></line>`);
    }
  }
  if (dbg.outline !== 'off' && dbg.outline !== 'fog') {
    const cls = dbg.outline === 'dotted' ? ' is-dotted' : dbg.outline === 'sketch' ? ' is-sketch' : '';
    out.push(`<polyline class="area-line${cls}" points="${attr(ring)} ${ring[0][0]},${ring[0][1]}"></polyline>`);
    if (dbg.outline === 'sketch') {
      const rough = softenAreaCorners(jitterRing(rawRing, seed), dbg.areaCorners);
      out.push(`<polyline class="area-line is-sketch" points="${attr(rough)} ${rough[0][0]},${rough[0][1]}"></polyline>`);
    }
  }
  return out;
}

function otherRouteShapes(route) {
  if (dbg.otherRoutes === 'off' || dbg.area === 'off') return [];
  return visibleRoutes().filter((r) => r !== route).map((r) => {
    const pts = r.stops.slice();
    if (dbg.fork) pts.push(...routeForks(r));
    const rawRing = looseRing(pts, r.seed);
    return {
      id: r.id,
      seed: r.seed,
      rawRing,
      ring: softenAreaCorners(rawRing, dbg.areaCorners),
      start: r.stops[0],
      color: dbg.otherRoutes === 'colour' ? markFor(r).color : (dbg.fillColor || '#ffffff'),
    };
  }).map((g) => ({ ...g, size: ringSize(g.ring) })).sort((a, b) => b.size - a.size);
}

function ringSize(ring) {
  let twice = 0;
  ring.forEach(([x1, y1], i) => {
    const [x2, y2] = ring[(i + 1) % ring.length];
    twice += x1 * y2 - x2 * y1;
  });
  return Math.abs(twice) / 2;
}

function inRing([px, py], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function ghostAt(x, y) {
  if (!drawn.ghosts?.length) return null;
  if (document.elementsFromPoint(x, y).some((el) => el.closest('.pin, .card, .dock, .zoom, .card-nav, #mapTip, #mapSnack'))) return null;
  const box = $('world').getBoundingClientRect();
  const pt = [((x - box.left) / box.width) * 100, ((y - box.top) / box.height) * 100];
  const under = drawn.ghosts.filter((g) => inRing(pt, g.ring));
  if (drawn.ring && inRing(pt, drawn.ring)) under.push({ id: null, size: ringSize(drawn.ring) });
  if (!under.length) return null;
  return under.reduce((a, b) => (b.size < a.size ? b : a)).id;
}

function selectGhost(id) {
  if (tipIsOpen()) closeMapTip();
  scrollToIndex(cardNodes().findIndex((n) => n.dataset.id === id));
}

function paintAwayOverlay() {
  const el = $('awayLink');
  const a = drawn.away;
  if (!a) {
    el.innerHTML = '';
    return;
  }
  const world = $('world');
  const w = world.clientWidth || 1;
  const h = world.clientHeight || 1;
  const x1 = (a.you[0] / 100) * w;
  const y1 = (a.you[1] / 100) * h;
  const x2 = (a.start[0] / 100) * w;
  const y2 = (a.start[1] / 100) * h;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const ox = (-dy / len) * 18;
  const oy = (dx / len) * 18;
  const short = String(a.label).replace(/\s*min(?:utes)?\b/i, ' min');
  el.innerHTML = `
    <span class="away-line" style="width:${len}px;left:${x1}px;top:${y1}px;transform:rotate(${ang}deg)"></span>
    <span class="away-label" style="left:${mx + ox}px;top:${my + oy}px">${short}</span>
  `;
}

function card(route) {
  const words = COPY[dbg.copy][route.key];
  const mark = markFor(route);
  const place = dbg.cardMark === 'chip' ? ' is-chip' : dbg.cardMark === 'corner' ? ' is-corner' : '';
  const wash = dbg.cardWash === 'soft' ? ' is-wash-soft' : dbg.cardWash === 'strong' ? ' is-wash-strong' : '';
  const corner = dbg.cardMark === 'corner' ? ' is-mark-corner' : '';
  const pad = (dbg.cardPad === 'tight' ? ' is-pad-tight' : ' is-pad-roomy') + (dbg.cardGaps === 'grid4' ? ' is-gaps-grid4' : '');
  const align = dbg.descAlign === 'name' ? ' is-desc-name' : '';
  const markIcon = mark.icon ? `<span class="mark-icon is-${mark.kind}">${mark.icon}</span>` : '';
  const markRow = `<p class="mark-row${place}">${markIcon}<span class="mark">${mark.label}</span></p>`;
  const awayCls = route.id === lowestAwayId() ? 'pair is-shine' : 'pair';
  const timeCls = route.id === lowestTimeId() ? 'pair is-shine' : 'pair';
  const awayText = `${route.away} ${dbg.copy === 'melissa' ? 'away' : 'to start'}`;
  const chipsOn = dbg.timeChips === 'chips';
  const chip = (html) => (chipsOn ? `<span class="time-chip">${html}</span>` : html);
  const getThere = route.by === 'drive' ? CAR : WALK;
  const travel = dbg.travel === 'on'
    ? `<p class="travel${chipsOn ? ' is-chips' : ''}${chipsOn && dbg.chipCaps === 'caps' ? ' is-caps' : ''}${chipsOn && dbg.chipAlign === 'text' ? ' is-text-lined' : ''}">${chip(`<span class="${awayCls}">${getThere}${awayText}</span>`)}${chip(`<span class="${timeCls}">${walkLabel(route.time)}</span>`)}</p>`
    : '';
  const oneLiner = (route.key === 'match' || route.key === 'balanced' || route.key === 'balance' || dbg.copy === 'melissa' || onePlace()) && mark.desc ? mark.desc : words.desc;
  const desc = dbg.cardDesc === 'on' ? `<p class="desc">${oneLiner}</p>` : '';
  const popTag = v2fOn() && route.id === popularId() ? `<p class="linked-tag is-popular">${STAR}<span>[Most popular]</span></p>` : '';
  const linkTag = popTag + (route.key === dbg.linked ? `<p class="linked-tag">${LINK_ICON}<span>${LINKED_TAG}</span></p>` : '');
  const markBlock = (dbg.cardMark === 'corner' ? '' : markRow);
  const timesFirst = dbg.cardOrder === 'timesFirst';
  const rating = v2fOn() ? rateLine(route.key) : '';
  const underMark = timesFirst ? `${travel}${desc}${rating}` : `${desc}${rating}${travel}`;
  return `<article class="card${wash}${corner}${pad}${align}" style="--mark:${mark.color}" data-id="${route.id}">
    ${dbg.cardMark === 'corner' ? markRow : ''}
    <div class="card-top">
      <div class="copy">
        ${linkTag}${markBlock}
        ${underMark}
      </div>
      <button type="button" class="info" data-act="info" aria-label="Why this route">${INFO_ICON}</button>
    </div>
    <button type="button" class="use" data-act="use">${onePlace() ? 'Go Here' : 'Use This Route'}</button>
  </article>`;
}

function customCard() {
  return `<article class="card is-custom is-pad-roomy${dbg.cardGaps === 'grid4' ? ' is-gaps-grid4' : ''}" data-id="custom">
    <div class="custom-gears" aria-hidden="true">
      <span class="custom-gear is-a">${I_GEAR}</span>
      <span class="custom-gear is-b">${I_GEAR}</span>
    </div>
    <button type="button" class="custom-cta" data-act="custom">
      <span class="custom-cta-icon" aria-hidden="true">${I_GEAR}</span>
      <span class="custom-cta-label">${CUSTOM_CTA}</span>
    </button>
  </article>`;
}

// "Show V2 features" (design review, Dec 18): ideas for later, behind one switch shared with Starting a Story (same browser, or ?v2f=1).
const V2F_KEY = 'sc:v2features';
function v2fOn() {
  const q = new URLSearchParams(location.search).get('v2f');
  if (q === '1' || q === '0') return q === '1';
  try { return localStorage.getItem(V2F_KEY) === '1'; } catch { return false; }
}
// Made-up numbers for the ratings idea: no route has ratings yet.
const RATINGS = { close: { stars: 4.6, walks: 128 }, admin: { stars: 4.9, walks: 342 }, match: { stars: 4.8, walks: 211 }, balanced: { stars: 4.4, walks: 87 }, original: { stars: 4.7, walks: 96 } };
const ALL_ROUTES = [
  { name: 'River valley loop', away: '9 min', by: 'walk', time: '40 min', stars: 4.7, walks: 64 },
  { name: 'Old Strathcona', away: '14 min', by: 'drive', time: '35 min', stars: 4.5, walks: 51 },
  { name: 'Library and the square', away: '6 min', by: 'walk', time: '30 min', stars: 4.3, walks: 40 },
  { name: 'Park and the high level bridge', away: '12 min', by: 'drive', time: '45 min', stars: 4.6, walks: 33 },
  { name: 'Back lanes and murals', away: '5 min', by: 'walk', time: '32 min', stars: 4.2, walks: 19 },
];
const STAR = '<svg class="rate-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>';
function popularId() {
  const shown = visibleRoutes().filter((r) => RATINGS[r.key]);
  return shown.sort((a, b) => RATINGS[b.key].walks - RATINGS[a.key].walks)[0]?.id || '';
}
function rateLine(key) {
  const r = RATINGS[key];
  return r ? `<p class="rate-line">${STAR}<b>${r.stars.toFixed(1)}</b><span>[${r.walks} walks]</span></p>` : '';
}
function allRoutesCard() {
  return `<article class="card is-all is-pad-roomy${dbg.cardGaps === 'grid4' ? ' is-gaps-grid4' : ''}" data-id="all">
    <button type="button" class="all-cta" data-act="allRoutes">
      <span class="all-cta-label">[View all routes]</span>
      <span class="all-cta-sub">[${ALL_ROUTES.length} more near you, sorted by rating]</span>
    </button>
  </article>`;
}
function openAllRoutes() {
  if ($('allRoutes')) return;
  const rows = [...ALL_ROUTES].sort((a, b) => b.stars - a.stars).map((r) => `<li><div><b>${r.name}</b><span>${r.by === 'drive' ? CAR : WALK}${r.away} away · ${r.time}</span></div><span class="all-rate">${STAR}${r.stars.toFixed(1)}</span></li>`).join('');
  $('phone').insertAdjacentHTML('beforeend', `<div class="all-routes" id="allRoutes" role="dialog" aria-label="All routes"><button type="button" class="all-scrim" data-act="allClose" aria-label="Close"></button><div class="all-panel"><div class="all-head"><b>[All routes near you]</b><button type="button" class="all-close" data-act="allClose" aria-label="Close">×</button></div><p class="all-note">[V2 idea: every route placed near you, best rated first. Ratings are made up.]</p><ul>${rows}</ul></div></div>`);
}

function paint() {
  const cards = visibleRoutes().map(card);
  if (v2fOn()) cards.push(allRoutesCard());
  if (dbg.customCard && v2fOn()) cards.push(customCard());
  $('cards').innerHTML = cards.join('');
}

function fillInfoIcon(el, mark) {
  el.innerHTML = mark.icon || '';
  el.className = `sheet-icon is-${mark.kind || 'fill'}`;
  el.style.setProperty('--mark', mark.color);
  el.style.background = mark.color;
  el.style.color = '#170c35';
}

function openInfo(route) {
  const words = COPY[dbg.copy][route.key];
  const mark = markFor(route);
  closeInfo();
  if (dbg.infoMode === 'snack') {
    fillInfoIcon($('snackIcon'), mark);
    $('snackTitle').textContent = words.title;
    $('snackBody').textContent = words.info;
    $('infoSnack').hidden = false;
    return;
  }
  fillInfoIcon($('sheetIcon'), mark);
  $('sheetTitle').textContent = words.title;
  $('sheetBody').textContent = words.info;
  $('sheet').hidden = false;
}

function closeInfo() {
  $('sheet').hidden = true;
  $('infoSnack').hidden = true;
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

// An arrow with nowhere to go disappears (Melissa, Dec 22). Opened from Starting a Story V10 to V15 it still greys out, as those versions had it.
const NAV_HIDES = !FROM_OLD_SAS;
function paintCardNav() {
  const i = centeredIndex();
  const last = cardNodes().length - 1;
  $('cardPrev').disabled = i <= 0;
  $('cardNext').disabled = i >= last;
  for (const id of ['cardPrev', 'cardNext']) $(id).classList.toggle('is-gone', NAV_HIDES && $(id).disabled);
}

function settle() {
  const nodes = cardNodes();
  if (!nodes.length) return;
  paintCardNav();
  const id = nodes[centeredIndex()].dataset.id;
  if (id === 'custom') return;
  const route = ROUTES.find((r) => r.id === id);
  if (route && route !== active) show(route, true);
}

const PHOTO_EXTRA = (MAP_PHOTO_SCALE - 1) / 2;
function clampView() {
  const map = $('map');
  const w = map.clientWidth;
  const h = map.clientHeight;
  if (!w || !h) return;
  view.z = Math.min(Z_MAX, Math.max(Z_MIN, view.z));
  // Pan only as far as the oversized .map-photo still covers the phone, at any zoom.
  const clampAxis = (pos, size) => {
    const min = size - (1 + PHOTO_EXTRA) * size * view.z;
    const max = PHOTO_EXTRA * size * view.z;
    return min > max ? (min + max) / 2 : Math.min(max, Math.max(min, pos));
  };
  view.x = clampAxis(view.x, w);
  view.y = clampAxis(view.y, h);
}

function applyView() {
  clampView();
  $('world').style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.z})`;
  $('world').style.setProperty('--unscale', String(1 / view.z));
  paintAwayOverlay();
  syncLocate();
}

// Center on me (Starting a Story V16; Melissa, Dec 22): shows once you have zoomed well out from where the map opened, or your dot is out of sight.
// Two taps on the minus is "well out".
const LOCATE_OUT = 0.65;
const LOCATE_MS = 700;
let homeZ = 0;
let movingView = 0;
function mapSpace() {
  const map = $('map');
  const box = map.getBoundingClientRect();
  const cover = $('driveNav') || document.querySelector('.dock');
  const top = cover ? cover.getBoundingClientRect().top - box.top : map.clientHeight;
  return { w: map.clientWidth, h: map.clientHeight, bottom: top > 0 ? Math.min(map.clientHeight, top) : map.clientHeight };
}
function youOnMap({ w, h }) {
  return [(parseFloat($('you').style.left) / 100) * w, (parseFloat($('you').style.top) / 100) * h];
}
function syncLocate() {
  if (movingView && movingView === viewAnim) return;
  const space = mapSpace();
  const [ux, uy] = youOnMap(space);
  const x = view.x + ux * view.z;
  const y = view.y + uy * view.z;
  const away = x < 0 || x > space.w || y < 0 || y > space.bottom;
  const far = view.z < Math.max(homeZ * LOCATE_OUT, Z_MIN * 1.1) && view.z < homeZ * 0.98;
  $('locate').hidden = !stayV16 || $('you').hidden || !(away || far);
}
function centerOnMe() {
  const space = mapSpace();
  const [ux, uy] = youOnMap(space);
  const z = Math.max(view.z, homeZ);
  if (z === homeZ) userZ = null;
  const opened = homeZ;
  animateViewTo({ z, x: space.w / 2 - ux * z, y: space.bottom / 2 - uy * z }, LOCATE_MS);
  homeZ = opened;
}
$('locate').addEventListener('click', centerOnMe);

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
  userZ = view.z;
}

function routeBounds(route, w, h, useDrawn) {
  let pts;
  if (useDrawn) {
    pts = [...(drawn.ring || []), ...(drawn.main || []), ...(drawn.forks || []).flat(), ...(drawn.fork || []), ...route.stops, route.you];
  } else {
    const areaPts = route.stops.slice();
    if (dbg.fork) areaPts.push(...routeForks(route));
    const ring = dbg.area === 'loose' ? looseRing(areaPts, route.seed) : [];
    pts = [...ring, ...chain(route.stops, route.seed), ...areaPts, route.you];
  }
  const xs = pts.map((p) => (p[0] / 100) * w);
  const ys = pts.map((p) => (p[1] / 100) * h);
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
}

function frameRoute(route) {
  const map = $('map');
  const w = map.clientWidth;
  const h = map.clientHeight;
  if (!w || !h) return;
  const dock = document.querySelector('.dock').offsetHeight;
  const padX = 36;
  const padY = 40;
  const top = padY;
  const bottom = h - dock - padY;
  const availH = Math.max(80, bottom - top);
  const fitZ = (b) => Math.min(
    (w - padX * 2) / Math.max(48, b.maxX - b.minX),
    availH / Math.max(48, b.maxY - b.minY),
  );
  const whole = (r) => routeBounds(r, w, h, false);
  const own = whole(route);
  const z = dbg.mapZoom === 'each'
    ? fitZ(own)
    : Math.min(...[...visibleRoutes(), ...(onePlace() ? SAMPLE_ROUTES : [])].map((r) => fitZ(whole(r))));
  homeZ = Math.min(Z_MAX, Math.max(Z_MIN, z));
  view.z = Math.min(Z_MAX, Math.max(Z_MIN, userZ ?? z));
  view.x = w / 2 - ((own.minX + own.maxX) / 2) * view.z;
  view.y = (top + bottom) / 2 - ((own.minY + own.maxY) / 2) * view.z;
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

function tintFog(target, color) {
  target.width = 390;
  target.height = 640;
  const tp = target.getContext('2d');
  tp.drawImage(fogLayer, 0, 0);
  tp.globalCompositeOperation = 'multiply';
  tp.fillStyle = color;
  tp.fillRect(0, 0, 390, 640);
  tp.globalCompositeOperation = 'destination-in';
  tp.drawImage(fogLayer, 0, 0);
  tp.globalCompositeOperation = 'source-over';
  return target;
}

const cardFogs = new Map();
function paintCardFog(canvas, w, h, dpr) {
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const shapes = [
    ...(drawn.ghosts || []).map((g) => ({ ring: g.ring, color: g.color, alpha: GHOST_FOG_CLEAR })),
    { ring: drawn.ring, color: drawn.color, alpha: 1 },
  ];
  for (const shape of shapes) {
    if (!cardFogs.has(shape.color)) cardFogs.set(shape.color, document.createElement('canvas'));
    const tinted = tintFog(cardFogs.get(shape.color), shape.color);
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.beginPath();
    shape.ring.forEach(([x, y], i) => (i ? ctx.lineTo((x / 100) * w, (y / 100) * h) : ctx.moveTo((x / 100) * w, (y / 100) * h)));
    ctx.closePath();
    ctx.clip();
    ctx.globalAlpha = (dbg.fillOpacity / 100) * shape.alpha;
    ctx.drawImage(tinted, 0, 0, w, h);
    ctx.restore();
  }
}

function paintFog(now) {
  const canvas = $('fog');
  if (!usesFog()) {
    canvas.hidden = true;
    return;
  }
  canvas.hidden = false;
  const world = $('world');
  const outside = dbg.fill === 'window';
  const dpr = outside ? 1 : Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(1, world.clientWidth);
  const h = Math.max(1, world.clientHeight);
  const span = outside ? MAP_PHOTO_SCALE : 1;
  const ox = outside ? PHOTO_EXTRA * w * dpr : 0;
  const oy = outside ? PHOTO_EXTRA * h * dpr : 0;
  canvas.style.inset = outside ? `-${PHOTO_EXTRA * 100}%` : '';
  canvas.style.width = canvas.style.height = outside ? `${span * 100}%` : '';
  const pw = Math.round(w * dpr * span);
  const ph = Math.round(h * dpr * span);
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
  const fogSource = dbg.fogTint !== 'none' ? tintFog(fogTinted, dbg.fogTint) : fogLayer;
  if (dbg.areaTint === 'card' && dbg.fill === 'fog' && drawn.ring && drawn.area !== 'tight') {
    paintCardFog(canvas, w, h, dpr);
    return;
  }

  if (fogMask.width !== pw || fogMask.height !== ph) {
    fogMask.width = pw;
    fogMask.height = ph;
  }
  const mp = fogMask.getContext('2d');
  mp.setTransform(1, 0, 0, 1, 0, 0);
  mp.clearRect(0, 0, pw, ph);
  mp.setTransform(dpr, 0, 0, dpr, ox, oy);
  const edgeOnly = dbg.outline === 'fog' && dbg.fill !== 'fog';
  mp.filter = dbg.edgeSoft > 0 ? `blur(${(dbg.edgeSoft / 100) * Math.min(w, h) * SOFT_EDGE_FOG}px)` : 'none';
  if (drawn.area === 'tight' || !drawn.ring) {
    const radius = Math.min(w, h) * (edgeOnly ? 0.045 : 0.1);
    const walk = (pts) => {
      for (let i = 0; i < pts.length; i += 1) stamp(mp, (pts[i][0] / 100) * w, (pts[i][1] / 100) * h, radius);
    };
    walk(drawn.main);
    for (const fork of (drawn.forks || (drawn.fork ? [drawn.fork] : []))) walk(fork);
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
  if (drawn.ghosts?.length) {
    mp.globalAlpha = GHOST_FOG_CLEAR;
    mp.fillStyle = '#fff';
    for (const g of drawn.ghosts) {
      mp.beginPath();
      g.ring.forEach(([x, y], i) => (i ? mp.lineTo((x / 100) * w, (y / 100) * h) : mp.moveTo((x / 100) * w, (y / 100) * h)));
      mp.closePath();
      mp.fill();
    }
    mp.globalAlpha = 1;
  }
  mp.filter = 'none';

  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, pw, ph);
  ctx.globalAlpha = dbg.fillOpacity / 100;
  const tw = w * dpr;
  const th = h * dpr;
  const reach = Math.ceil(PHOTO_EXTRA * (span > 1 ? 1 : 0));
  for (let i = -reach; i <= reach; i += 1) {
    for (let j = -reach; j <= reach; j += 1) ctx.drawImage(fogSource, ox + i * tw, oy + j * th, tw, th);
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = dbg.fill === 'window' ? 'destination-out' : 'destination-in';
  ctx.drawImage(fogMask, 0, 0);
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
      if (key === 'copy' || key === 'ourPick' || key === 'linked') {
        closeInfo();
        paint();
        $('cards').scrollLeft = 0;
        paintCardNav();
        show(visibleRoutes()[0], true);
        return;
      }
      if (key === 'overlap') {
        useStory(dbg.story);
        show(ROUTES.find((r) => r.id === id) || visibleRoutes()[0], true);
        return;
      }
      const cardKeys = key === 'copy' || key === 'infoMode' || key === 'tipChrome' || key === 'certIcon' || key === 'nearIcon' || key === 'cardMark' || key === 'cardWash' || key === 'cardOrder' || key === 'cardDesc' || key === 'descAlign' || key === 'cardPad' || key === 'cardGaps' || key === 'landmarkIcon' || key === 'landmarkWords' || key === 'travel' || key === 'walkTime' || key === 'timeChips' || key === 'chipCaps' || key === 'chipAlign';
      if (cardKeys) {
        if (key === 'infoMode') closeInfo();
        if (key === 'tipChrome') closeMapTip();
        paint();
        paintCardNav();
        return;
      }
      if (key === 'mapZoom') userZ = null;
      const refit = key === 'mapZoom' || key === 'stops' || key === 'area' || key === 'areaCorners' || key === 'outlineDetail' || key === 'fork' || key === 'you';
      show(ROUTES.find((r) => r.id === id) || active, refit);
    });
  }
}

pick('data-stops', 'stops');
pick('data-line', 'line');
pick('data-line-color', 'lineColor');
pick('data-area', 'area');
pick('data-area-corners', 'areaCorners');
pick('data-outline-detail', 'outlineDetail');
pick('data-sketch-wobble', 'sketchWobble');
pick('data-map-zoom', 'mapZoom');
pick('data-other-routes', 'otherRoutes');
pick('data-area-tint', 'areaTint');
pick('data-overlap', 'overlap');

const FOLD_KEY = 'find-route:folded';
function readFolded() {
  try { return new Set(JSON.parse(localStorage.getItem(FOLD_KEY) || '[]')); } catch { return new Set(); }
}
function setFold(btn, folded) {
  btn.setAttribute('aria-expanded', String(!folded));
  btn.closest('.gh-block').classList.toggle('is-folded', folded);
}
const folded = readFolded();
for (const btn of document.querySelectorAll('.rail-fold')) {
  setFold(btn, folded.has(btn.textContent));
  btn.addEventListener('click', () => {
    const nowFolded = btn.getAttribute('aria-expanded') === 'true';
    setFold(btn, nowFolded);
    if (nowFolded) folded.add(btn.textContent); else folded.delete(btn.textContent);
    try { localStorage.setItem(FOLD_KEY, JSON.stringify([...folded])); } catch { /* private mode: folds just don't persist */ }
  });
}
pick('data-fill', 'fill');
pick('data-look', 'look');
pick('data-outline', 'outline');
pick('data-you', 'you');
pick('data-info-mode', 'infoMode');
pick('data-tip-chrome', 'tipChrome');
pick('data-cert-icon', 'certIcon');
pick('data-near-icon', 'nearIcon');
pick('data-card-mark', 'cardMark');
pick('data-card-wash', 'cardWash');
pick('data-card-order', 'cardOrder');
pick('data-card-desc', 'cardDesc');
pick('data-desc-align', 'descAlign');
pick('data-card-pad', 'cardPad');
pick('data-card-gaps', 'cardGaps');
pick('data-landmark-icon', 'landmarkIcon');
pick('data-landmark-words', 'landmarkWords');
pick('data-travel', 'travel');
pick('data-walk-time', 'walkTime');
pick('data-time-chips', 'timeChips');
pick('data-chip-caps', 'chipCaps');
pick('data-chip-align', 'chipAlign');
pick('data-copy', 'copy');
pick('data-our-pick', 'ourPick');
pick('data-linked', 'linked');
for (const b of document.querySelectorAll('[data-linked]')) b.setAttribute('aria-pressed', String(b.getAttribute('data-linked') === dbg.linked));
pick('data-end-pin', 'endPin');

function bindSlider(id, key) {
  const el = $(id);
  el.addEventListener('input', () => {
    dbg[key] = Number(el.value);
    applyLook();
    if (key === 'fillOpacity') paintFog(performance.now());
    if (key === 'edgeHatch' || key === 'edgeSoft') { show(active, false); paintFog(performance.now()); }
  });
}
bindSlider('fillOpacity', 'fillOpacity');
bindSlider('edgeHatch', 'edgeHatch');
bindSlider('edgeSoft', 'edgeSoft');
bindSlider('outlineOpacity', 'outlineOpacity');
bindSlider('outlineWidth', 'outlineWidth');

function setOutlineColor(hex) {
  const next = String(hex || '#ffffff').toLowerCase();
  dbg.outlineColor = next;
  applyLook();
  show(active, false);
}

function setFillColor(hex) {
  dbg.fillColor = String(hex || '#ffffff').toLowerCase();
  applyLook();
}
$('fillColor').addEventListener('input', () => setFillColor($('fillColor').value));
for (const b of document.querySelectorAll('[data-fill-hex]')) b.addEventListener('click', () => setFillColor(b.getAttribute('data-fill-hex')));

function setFogTint(hex) {
  dbg.fogTint = hex === 'none' ? 'none' : String(hex).toLowerCase();
  applyLook();
  paintFog(performance.now());
}
$('fogTint').addEventListener('input', () => setFogTint($('fogTint').value));
for (const b of document.querySelectorAll('[data-fog-tint]')) b.addEventListener('click', () => setFogTint(b.getAttribute('data-fog-tint')));

$('outlineColor').addEventListener('input', () => {
  setOutlineColor($('outlineColor').value);
});

pick('data-mark-tone', 'markTone');
for (const b of document.querySelectorAll('[data-mark-tone]')) {
  b.addEventListener('click', () => {
    if (dbg.outlineColor === 'match') { applyLook(); show(active, false); return; }
    setOutlineColor(MARK_TONES[b.getAttribute('data-mark-tone')]);
  });
}

for (const b of document.querySelectorAll('[data-outline-hex]')) {
  b.addEventListener('click', () => setOutlineColor(b.getAttribute('data-outline-hex')));
}

$('dbgFork').addEventListener('click', () => {
  dbg.fork = !dbg.fork;
  $('dbgFork').setAttribute('aria-checked', String(dbg.fork));
  show(active, true);
});

$('dbgAwayLink').addEventListener('click', () => {
  dbg.awayLink = !dbg.awayLink;
  $('dbgAwayLink').setAttribute('aria-checked', String(dbg.awayLink));
  show(active, false);
});

$('dbgTips').addEventListener('click', () => {
  dbg.tips = !dbg.tips;
  $('dbgTips').setAttribute('aria-checked', String(dbg.tips));
  if (!dbg.tips) closeMapTip();
  show(active, false);
});

$('dbgCustom').addEventListener('click', () => {
  dbg.customCard = !dbg.customCard;
  $('dbgCustom').setAttribute('aria-checked', String(dbg.customCard));
  paint();
  paintCardNav();
});

$('dbgManyLoc').addEventListener('click', () => {
  dbg.manyLocations = !dbg.manyLocations;
  $('dbgManyLoc').setAttribute('aria-checked', String(dbg.manyLocations));
  show(active, true);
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
  const ghost = tip.dataset.tip === 'area' ? ghostAt(e.clientX, e.clientY) : null;
  if (ghost) { selectGhost(ghost); return; }
  openMapTip(dotAt(e.clientX, e.clientY) ? 'stop' : tip.dataset.tip);
}

$('pins').addEventListener('pointerup', onTipActivate);
$('route').addEventListener('pointerup', onTipActivate);
$('phone').addEventListener('pointerup', dismissTipOutside);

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

const stayQ = new URLSearchParams(location.search);
const stayNavV = stayQ.get('v') || '';
// Starting a Story V16 behaves as V15 here, plus its own changes.
const stayV15 = stayNavV === '15' || stayNavV === '16';
// Victoria’s walking-today sheets (V10+) keep nav on this map for both In the app and Out of the app.
const stayOnMap = stayQ.get('from') === 'walking-today' && Number(stayNavV) >= 10;
const stayOutApp = stayOnMap && stayQ.get('startNav') === 'out';
// V13 of Starting a Story: ask the walker to get to the start and say when they are there ('b' banner, 'c' card). V15 walks the dot instead.
const stayGoStart = stayOnMap && !stayOutApp && stayNavV === '13' && ['b', 'c'].includes(stayQ.get('goStart')) ? stayQ.get('goStart') : '';
// Design review, Dec 18 (Starting a Story V16): a route you drive to always hands off to a maps app, then a notice brings you back.
const stayV16 = stayNavV === '16';
document.body.classList.toggle('is-sas16', stayV16);
if (stayV16) { const fit = document.querySelector('.zoom [data-zoom="fit"]'); fit.parentElement.prepend(fit); }
const stayOutFor = (route) => stayOutApp || (stayOnMap && stayV16 && route?.by === 'drive');
// Design sync, Dec 21 (Starting a Story V16): a route you drive to gets one Navigate to the story start card instead of the route card and Before you head out.
const stayDriveCard = (route) => stayOnMap && stayV16 && route?.by === 'drive';
// How far from the start pin you come back after the drive, in map percent, so the last bit is a walk.
const PARKED_GAP = 6;
// Navigate card tips (Melissa, Dec 21): picture beside, above or below its line. The rail switches it in place.
// Text only (Dec 22): numbered steps, or a flow with arrows, down or across.
const DRIVE_TIPS = ['small', 'above', 'below', 'cols', 'none', 'steps', 'flow', 'across', 'cards'];
let driveTips = DRIVE_TIPS.includes(stayQ.get('navTips')) ? stayQ.get('navTips') : 'above';
// Choosing the maps app (Melissa, Dec 22): on the card (plain list, rows with icons), or a button that opens a drawer (like the Google app's, the iPhone's own menu), or straight to the app you used last. No icon tiles in V16: she dropped them.
const DRIVE_PICKS = ['list', 'rows', 'google', 'menu', 'last'];
let drivePick = DRIVE_PICKS.includes(stayQ.get('navPick')) ? stayQ.get('navPick') : 'list';
const DRAWER_OUT_MS = 200;
let lastMaps = 'google';
// &navOpen=1 opens the drawer with the card, for the side-by-side page.
let driveOpenOnce = stayQ.get('navOpen') === '1';
const DRIVE_FRAME_PAD = 32;
const DRIVE_SHORT_STRIP = 200;
const DRIVE_PIN_H = 40;
const DRIVE_FRAME_MS = 1200;
let stayNav = null;
let stayWalk = 0;
let staySpoofing = false;
let viewAnim = 0;

function stayGuide() {
  let el = $('stayGuide');
  if (el) return el;
  $('world').insertAdjacentHTML('beforeend', '<svg class="stay-guide" id="stayGuide" aria-hidden="true"><path class="stay-guide-line" id="stayGuideLine" fill="none"></path></svg>');
  return $('stayGuide');
}

// Drawn in the map's own pixels: a 0–100 box stretched to a wide map turned the dots into ovals.
function setStayGuidePath(from, to) {
  const world = $('world');
  const w = world.clientWidth || 100;
  const h = world.clientHeight || 100;
  $('stayGuide').setAttribute('viewBox', `0 0 ${w} ${h}`);
  $('stayGuideLine').setAttribute('d', `M${(from[0] / 100) * w} ${(from[1] / 100) * h} L${(to[0] / 100) * w} ${(to[1] / 100) * h}`);
}

function navLegBounds(route, w, h) {
  const you = route?.you || [48, 64];
  const start = route?.stops?.[0] || you;
  const xs = [you[0], start[0]].map((p) => (p / 100) * w);
  const ys = [you[1], start[1]].map((p) => (p / 100) * h);
  const midX = (Math.min(...xs) + Math.max(...xs)) / 2;
  const midY = (Math.min(...ys) + Math.max(...ys)) / 2;
  // Tight min span so nav zooms in on the you→start leg (not the whole neighbourhood).
  const spanX = Math.max(Math.max(...xs) - Math.min(...xs), w * 0.16);
  const spanY = Math.max(Math.max(...ys) - Math.min(...ys), h * 0.14);
  return {
    minX: midX - spanX / 2,
    maxX: midX + spanX / 2,
    minY: midY - spanY / 2,
    maxY: midY + spanY / 2,
  };
}

function viewForBounds(b, extraTop = 0) {
  const map = $('map');
  const w = map.clientWidth;
  const h = map.clientHeight;
  if (!w || !h) return { ...view };
  const dock = document.querySelector('.dock')?.offsetHeight || 0;
  const padX = 40;
  const padY = 44;
  const top = padY + extraTop;
  const bottom = h - dock - padY;
  const availH = Math.max(80, bottom - top);
  const z = Math.min(
    Z_MAX,
    Math.max(
      Z_MIN,
      Math.min((w - padX * 2) / Math.max(48, b.maxX - b.minX), availH / Math.max(48, b.maxY - b.minY)),
    ),
  );
  return {
    z,
    x: w / 2 - ((b.minX + b.maxX) / 2) * z,
    y: (top + bottom) / 2 - ((b.minY + b.maxY) / 2) * z,
  };
}

function animateViewTo(target, ms = 900) {
  const token = ++viewAnim;
  const from = { x: view.x, y: view.y, z: view.z };
  movingView = token;
  $('locate').hidden = true;
  homeZ = target.z;
  const t0 = performance.now();
  const tick = (now) => {
    if (token !== viewAnim) return;
    const u = Math.min(1, (now - t0) / ms);
    // Softer ease — less abrupt settle than a hard cubic.
    const e = u * u * (3 - 2 * u);
    view.x = from.x + (target.x - from.x) * e;
    view.y = from.y + (target.y - from.y) * e;
    view.z = from.z + (target.z - from.z) * e;
    if (u === 1) movingView = 0;
    applyView();
    if (u < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function zoomOntoNav(route) {
  const map = $('map');
  const w = map.clientWidth;
  const h = map.clientHeight;
  if (!w || !h || !route) return;
  // Slow, close zoom onto the you→start leg for in-app navigation.
  const target = viewForBounds(navLegBounds(route, w, h), 36);
  target.z = Math.min(Math.max(target.z * 1.62, view.z * 1.7, 2.55), Z_MAX);
  animateViewTo(target, 1900);
}

function zoomOntoStart(route) {
  const map = $('map');
  const w = map.clientWidth;
  const h = map.clientHeight;
  const start = route?.stops?.[0];
  if (!w || !h || !start) return;
  const cx = (start[0] / 100) * w;
  const cy = (start[1] / 100) * h;
  const target = viewForBounds({
    minX: cx - w * 0.055,
    maxX: cx + w * 0.055,
    minY: cy - h * 0.05,
    maxY: cy + h * 0.05,
  }, 48);
  target.z = Math.min(Math.max(target.z, 2.95), Z_MAX);
  animateViewTo(target, 1700);
}

function clearStayWalk() {
  stayWalk += 1;
  viewAnim += 1;
  const guide = $('stayGuide');
  if (guide) guide.classList.remove('is-on', 'is-draw');
  const route = ROUTES.find((r) => r.id === stayNav?.id) || active;
  if (route?.you && $('you')) {
    $('you').style.left = `${route.you[0]}%`;
    $('you').style.top = `${route.you[1]}%`;
  }
}

// spoof-walk-v15: the dot travels from you to the start pin, then the arrival screen.
function walkStayToStart(fromPt) {
  const token = ++stayWalk;
  const route = ROUTES.find((r) => r.id === stayNav?.id) || active;
  const from = [...(fromPt || route?.you || [48, 64])];
  const to = [...(route?.stops?.[0] || from)];
  const guide = stayGuide();
  guide.classList.add('is-on');
  guide.classList.remove('is-draw');
  void guide.offsetWidth;
  guide.classList.add('is-draw');
  setStayGuidePath(from, to);
  const t0 = performance.now();
  const ms = 2400;
  const tick = (now) => {
    if (token !== stayWalk || !stayNav) return;
    const u = Math.min(1, (now - t0) / ms);
    const e = 1 - (1 - u) ** 3;
    const x = from[0] + (to[0] - from[0]) * e;
    const y = from[1] + (to[1] - from[1]) * e;
    $('you').style.left = `${x}%`;
    $('you').style.top = `${y}%`;
    setStayGuidePath([x, y], to);
    if (u < 1) requestAnimationFrame(tick);
    else showStayArrival();
  };
  requestAnimationFrame(tick);
}

function beginSpoofWalk() {
  if (!stayNav || staySpoofing || $('phone').querySelector('.stay-arrive')) return;
  staySpoofing = true;
  hideStayHeadOut(true);
  restoreStayCardApps();
  syncOutBackDebug(false);
  showNavBanner();
  walkStayToStart();
}

function stayUseLabel() {
  return onePlace() ? 'Go Here' : 'Use This Route';
}

// Starting a Story's sheet again, with the way and time still picked.
function backToSheet() {
  const hunt = !!stayQ.get('huntStart');
  const back = new URLSearchParams({
    v: stayNavV,
    story: stayQ.get('story') || 'incident',
    way: hunt ? 'hunt' : 'route',
    len: stayQ.get('len') || 'written',
    sheet: hunt ? 'hunt' : 'time',
  });
  for (const k of ['startNav', 'navBanner', 'into', 'goStart']) if (stayQ.get(k)) back.set(k, stayQ.get(k));
  location.href = `../walking-today/?${back}`;
}

// V15: a way back to Starting a Story's sheet from the walk to the start and the arrival screen.
function showStayBack() {
  if (!stayV15 || $('stayBack')) return;
  $('phone').insertAdjacentHTML('beforeend', '<button type="button" class="stay-back" id="stayBack" aria-label="Back to How are you walking today?"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>');
  $('stayBack').addEventListener('click', backToSheet);
}

const DOUBLE_TAP_MS = 500;
let stayNavAt = -DOUBLE_TAP_MS;
function beginStayNav(cardEl, picked, btn) {
  stayNavAt = performance.now();
  // One route at a time: starting another hands its button back from Cancel first.
  if (stayNav) stopStayNav();
  // V16: Use This Route on the half-visible next card brings that card and its pin and dot forward first.
  if (stayV16 && cardEl && picked && picked !== active) {
    scrollToIndex(cardNodes().indexOf(cardEl));
    show(picked, true);
  }
  stayNav = {
    id: picked?.id || '',
    name: cardEl?.querySelector('.mark')?.textContent || picked?.id || '',
    away: picked?.away || '',
    time: picked ? walkLabel(picked.time) : '',
    btn,
    card: cardEl || null,
    mode: stayOutFor(picked) ? 'out' : 'in',
  };
  btn.textContent = 'Cancel';
  btn.classList.add('is-cancel', 'is-on');
  btn.dataset.act = 'stopNav';
  showStayBack();
  const route = ROUTES.find((r) => r.id === stayNav.id) || picked || active;
  zoomOntoNav(route);
  if (stayDriveCard(route)) {
    showDriveNav();
    frameDriveLeg(route);
    syncOutBackDebug(true);
    return;
  }
  // Out of the app: expand the same route card; Before you head out first — banner only after dismiss.
  if (stayOutFor(route)) {
    expandStayCardApps(cardEl);
    showStayHeadOut();
    syncOutBackDebug(true);
    return;
  }
  if (stayGoStart) { showGoStart(route); return; }
  showNavBanner();
  walkStayToStart();
}

function showGoStart(route) {
  hideGoStart();
  // V15: the blue guide is the one line to the start, so the grey "min away" line and label don't sit on top of it.
  if (stayV15) $('awayLink').style.display = 'none';
  const from = route?.you || [48, 64];
  const to = route?.stops?.[0] || from;
  const guide = stayGuide();
  guide.classList.add('is-on');
  guide.classList.remove('is-draw');
  void guide.offsetWidth;
  guide.classList.add('is-draw');
  setStayGuidePath(from, to);
  const away = stayNav?.away ? `${stayNav.away} away. ` : '';
  const copy = `<p class="go-start-title">[Go to the start of your route.]</p><p class="go-start-sub">[${away}Keep going until you are right at the pin.]</p>`;
  const here = '<button type="button" class="go-start-here" data-act="goStartHere">I’m at the Start</button>';
  const html = stayGoStart === 'c'
    ? `<div class="go-start is-card" role="status"><div class="go-start-card">${copy}${here}<button type="button" class="go-start-cancel" data-act="goStartCancel">Cancel</button></div></div>`
    : `<div class="go-start is-banner" role="status"><div class="likes-haze is-strong" aria-hidden="true"></div><div class="go-start-copy">${copy}</div>${here}</div>`;
  $('phone').insertAdjacentHTML('beforeend', html);
  document.querySelector('.dock')?.classList.toggle('is-go-start', stayGoStart === 'c');
}

function hideGoStart() {
  $('phone').querySelector('.go-start')?.remove();
  document.querySelector('.dock')?.classList.remove('is-go-start');
}

function goStartHere() {
  const route = ROUTES.find((r) => r.id === stayNav?.id) || active;
  const start = route?.stops?.[0];
  if (start && $('you')) {
    $('you').style.left = `${start[0]}%`;
    $('you').style.top = `${start[1]}%`;
  }
  $('stayGuide')?.classList.remove('is-on', 'is-draw');
  showStayArrival();
}

const STAY_APP_HTML = `<div class="card-apps" role="group" aria-label="Choose your navigation app">
  <button type="button" class="card-app is-rec is-on" data-act="outMaps" data-v="google" aria-pressed="true">
    <img src="../walking-today/assets/headout/google_maps.png" alt=""><span>Google Maps</span>
    <span class="stay-rec-tag" aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12"><path fill="none" stroke="#3ddc84" stroke-width="2.4" d="M5 13l4 4L19 7"/></svg><span class="stay-rec-shine">Recommended</span></span>
  </button>
  <button type="button" class="card-app" data-act="outMaps" data-v="apple" aria-pressed="false">
    <img src="../walking-today/assets/headout/apple_maps.png" alt=""><span>Apple Maps</span>
  </button>
</div>`;

const DRIVE_APPS = [['google', 'Google Maps'], ['apple', 'Apple Maps']];
const driveRows = (inner) => DRIVE_APPS.map(([id, name]) => `<button type="button" data-act="outMaps" data-v="${id}">${inner(id, name)}</button>`).join('');
const plainRows = () => driveRows((id, name) => name);
const iconRows = () => driveRows((id, name) => `<img src="../walking-today/assets/headout/${id}_maps.png" alt=""><b>${name}</b><span class="drive-open">Open</span>`);
const DRIVE_GO = 'Take Me There';

const plainListHtml = () => `<div class="drive-list" role="group" aria-label="Choose your navigation app">${plainRows()}</div>`;

function drivePickHtml() {
  if (drivePick === 'list') return plainListHtml();
  if (drivePick === 'rows') return `<div class="drive-list is-icons" role="group" aria-label="Choose your navigation app">${iconRows()}</div>`;
  if (drivePick === 'last') {
    const name = DRIVE_APPS.find(([id]) => id === lastMaps)[1];
    return `<button type="button" class="use drive-go" data-act="outMaps" data-v="${lastMaps}">${DRIVE_GO}</button>
      <p class="drive-last">[Opens ${name}.] <button type="button" data-act="driveGo" aria-haspopup="dialog">Change</button></p>`;
  }
  return `<button type="button" class="use drive-go" data-act="driveGo" aria-haspopup="dialog">${DRIVE_GO}</button>`;
}

function openDriveDrawer() {
  if ($('driveDrawer') || !$('driveNav')) return;
  const kind = drivePick === 'last' ? 'google' : drivePick;
  const body = kind === 'menu'
    ? `<div class="drive-menu-group">${plainRows()}</div><button type="button" class="drive-menu-cancel" data-act="driveDrawerClose">Cancel</button>`
    : `<div class="drive-grab" aria-hidden="true"></div><h3>[Open directions with]</h3><div class="drive-rows">${iconRows()}</div>`;
  $('phone').insertAdjacentHTML('beforeend', `<div class="drive-drawer ${kind === 'menu' ? 'is-menu' : 'is-sheet'}" id="driveDrawer">
    <div class="drive-drawer-scrim" data-act="driveDrawerClose"></div>
    <div class="drive-drawer-panel" role="dialog" aria-modal="true" aria-label="Choose your navigation app" tabindex="-1">${body}</div>
  </div>`);
  $('driveDrawer').querySelector('.drive-drawer-panel').focus({ preventScroll: true });
}

function closeDriveDrawer(now = false) {
  const drawer = $('driveDrawer');
  if (!drawer) return;
  drawer.id = '';
  if (now) { drawer.remove(); return; }
  drawer.classList.add('is-leaving');
  setTimeout(() => drawer.remove(), DRAWER_OUT_MS);
  $('driveNav')?.querySelector('[data-act="driveGo"]')?.focus({ preventScroll: true });
}

function expandStayCardApps(cardEl) {
  const card = cardEl || stayNav?.card || $('cards')?.querySelector('.card');
  if (!card || card.classList.contains('is-out-apps')) return;
  stayNav.card = card;
  card.classList.add('is-out-apps');
  card.querySelectorAll('.desc, .travel, .info, .use').forEach((el) => { el.hidden = true; });
  if (!card.querySelector('.card-apps, .drive-pick')) card.insertAdjacentHTML('beforeend', stayV16 ? `<div class="drive-pick">${plainListHtml()}</div>` : STAY_APP_HTML);
  document.querySelector('.dock')?.classList.add('is-out-apps');
  $('cards')?.classList.add('is-out-apps');
  $('cards')?.querySelectorAll('.card').forEach((c) => {
    if (c !== card) c.classList.add('is-out-sib');
  });
  // Nudge layout after class so the width expand can animate from the old size.
  requestAnimationFrame(() => card.classList.add('is-out-wide'));
}

function restoreStayCardApps() {
  const card = stayNav?.card || $('cards')?.querySelector('.card.is-out-apps');
  document.querySelector('.dock')?.classList.remove('is-out-apps');
  $('cards')?.classList.remove('is-out-apps');
  $('cards')?.querySelectorAll('.card.is-out-sib').forEach((c) => c.classList.remove('is-out-sib'));
  if (!card) return;
  card.classList.remove('is-out-apps', 'is-out-wide');
  card.querySelector('.card-apps, .drive-pick')?.remove();
  card.querySelectorAll('.desc, .travel, .info, .use').forEach((el) => { el.hidden = false; });
}

function showDriveNav() {
  if ($('driveNav')) return;
  document.querySelector('.dock')?.classList.add('is-drive-nav');
  $('awayLink').classList.add('is-drive-nav');
  $('phone').insertAdjacentHTML('beforeend', `<section class="drive-nav is-tips-${driveTips}" id="driveNav" aria-labelledby="driveNavTitle">
    <h2 id="driveNavTitle">Navigate to the story start</h2>
    <ol class="drive-nav-tips">
      <li><img src="../walking-today/assets/headout/before_you_head_out.png" alt=""><p>Grab some headphones and stay hydrated!</p><p class="is-short">[Grab headphones and water.]</p></li>
      <li class="is-pick-step"><p>[Pick an app to navigate with.]</p><p class="is-short">[Pick a maps app.]</p></li>
      <li><img src="../walking-today/assets/headout/navigation_app.png" alt=""><p>[<b>Come back</b> to Story City when you reach the start.]</p><p class="is-short">[<b>Come back</b> at the start.]</p></li>
    </ol>
    <div class="drive-pick">${drivePickHtml()}</div>
  </section>`);
  if (driveOpenOnce && $('driveNav').querySelector('[data-act="driveGo"]')) openDriveDrawer();
  driveOpenOnce = false;
}

// The rail's choice goes in the link too, so a reload or a shared link opens the same card.
function keepDriveChoice(key, value) {
  const url = new URL(location.href);
  url.searchParams.set(key, value);
  history.replaceState(null, '', url);
}

function markDriveChoices() {
  document.querySelectorAll('[data-drive-tips]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.driveTips === driveTips)));
  document.querySelectorAll('[data-drive-pick]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.drivePick === drivePick)));
}

function setDrivePick(look) {
  if (!DRIVE_PICKS.includes(look)) return;
  drivePick = look;
  keepDriveChoice('navPick', look);
  markDriveChoices();
  closeDriveDrawer(true);
  const slot = $('driveNav')?.querySelector('.drive-pick');
  if (!slot) return;
  slot.innerHTML = drivePickHtml();
  frameDriveLeg(ROUTES.find((r) => r.id === stayNav?.id) || active);
}

function setDriveTips(look) {
  if (!DRIVE_TIPS.includes(look)) return;
  driveTips = look;
  keepDriveChoice('navTips', look);
  markDriveChoices();
  const card = $('driveNav');
  if (!card) return;
  DRIVE_TIPS.forEach((t) => card.classList.toggle(`is-tips-${t}`, t === look));
  frameDriveLeg(ROUTES.find((r) => r.id === stayNav?.id) || active);
}

// The you → start leg sits in the map left above the card, whatever the card's height.
function frameDriveLeg(route) {
  const map = $('map');
  const card = $('driveNav');
  const w = map.clientWidth;
  const h = map.clientHeight;
  if (!w || !h || !route || !card) return;
  const b = navLegBounds(route, w, h);
  const mapTop = map.getBoundingClientRect().top - $('phone').getBoundingClientRect().top;
  // On a short phone the strip above the card is thin, so the margin shrinks with it; the start pin stands above its point.
  const strip = Math.max(1, card.offsetTop - mapTop);
  const pad = Math.min(DRIVE_FRAME_PAD, strip * 0.16);
  const top = pad + (strip < DRIVE_SHORT_STRIP ? DRIVE_PIN_H : 0);
  const bottom = Math.max(top + 1, strip - pad);
  const z = Math.min(Z_MAX, Math.max(Z_MIN, Math.min((w - DRIVE_FRAME_PAD * 2) / (b.maxX - b.minX), (bottom - top) / (b.maxY - b.minY))));
  animateViewTo({ z, x: w / 2 - ((b.minX + b.maxX) / 2) * z, y: (top + bottom) / 2 - ((b.minY + b.maxY) / 2) * z }, DRIVE_FRAME_MS);
}
document.querySelectorAll('[data-drive-tips]').forEach((b) => b.addEventListener('click', () => setDriveTips(b.dataset.driveTips)));
document.querySelectorAll('[data-drive-pick]').forEach((b) => b.addEventListener('click', () => setDrivePick(b.dataset.drivePick)));
markDriveChoices();
for (const id of ['driveTipsDebug', 'drivePickDebug']) if ($(id)) $(id).hidden = !(stayOnMap && stayV16);

function hideDriveNav() {
  closeDriveDrawer(true);
  $('driveNav')?.remove();
  document.querySelector('.dock')?.classList.remove('is-drive-nav');
  $('awayLink').classList.remove('is-drive-nav');
}

// Back from the drive with the route still picked: you are parked a short way off, and the dot walks the rest to the start.
function walkFromParking() {
  if (!stayNav || !$('driveNav')) return;
  hideDriveNav();
  staySpoofing = true;
  syncOutBackDebug(false);
  const route = ROUTES.find((r) => r.id === stayNav.id) || active;
  const start = route?.stops?.[0];
  if (!start) { showStayArrival(); return; }
  const you = route.you || start;
  const dist = Math.hypot(you[0] - start[0], you[1] - start[1]) || 1;
  const gap = Math.min(PARKED_GAP, dist);
  const parked = [start[0] + ((you[0] - start[0]) / dist) * gap, start[1] + ((you[1] - start[1]) / dist) * gap];
  $('awayLink').style.display = 'none';
  showNavBanner();
  walkStayToStart(parked);
}

function showStayHeadOut() {
  if ($('phone').querySelector('.stay-headout')) return;
  // Same Before you head out content as walking-today — larger card, dismissible; elf kept clear of the close control.
  $('phone').insertAdjacentHTML('beforeend', `<div class="stay-headout" id="stayHeadOut" role="dialog" aria-label="Before you head out">
    <button type="button" class="stay-headout-scrim" data-act="headDismiss" aria-label="Dismiss"></button>
    <div class="stay-headout-panel">
      <div class="stay-headout-card">
        <button type="button" class="stay-headout-close" data-act="headDismiss" aria-label="Dismiss">×</button>
        <div class="stay-headout-head"><b>Before you head out</b></div>
        <img class="stay-headout-art" src="../walking-today/assets/headout/before_you_head_out.png" alt="">
        <p><b>Step 1.</b> Grab some headphones and stay hydrated!</p>
        <img class="stay-headout-art" src="../walking-today/assets/headout/navigation_app.png" alt="">
        <p><b>Step 2.</b> Once you reach your starting location <b>come back</b> to <b>Story City App!</b></p>
      </div>
    </div>
  </div>`);
  requestAnimationFrame(() => $('stayHeadOut')?.classList.add('is-in'));
}

function hideStayHeadOut(immediate, opts = {}) {
  const el = $('phone').querySelector('.stay-headout');
  const after = () => {
    el?.remove();
    // Navigating banner only after the tip card is gone — not stacked on top of it.
    if (opts.showBanner && stayNav && !$('phone').querySelector('.stay-arrive')) showNavBanner();
  };
  if (!el) {
    if (opts.showBanner && stayNav) showNavBanner();
    return;
  }
  if (immediate) { after(); return; }
  el.classList.remove('is-in');
  el.classList.add('is-out');
  window.setTimeout(after, 460);
}

function syncOutBackDebug(on) {
  const block = $('outBackDebug');
  if (!block) return;
  block.hidden = !on;
}

function showNavBanner() {
  if (stayQ.get('navBanner') === 'off') return;
  if ($('phone').querySelector('.nav-going')) return;
  $('phone').insertAdjacentHTML('beforeend', '<div class="nav-going" role="status"><div class="likes-haze is-strong" aria-hidden="true"></div><p>[You\'re navigating to the starting point.]</p></div>');
}

function hideNavBanner() {
  $('phone').querySelector('.nav-going')?.remove();
}

function placeStartRing() {
  const route = ROUTES.find((r) => r.id === stayNav?.id) || active;
  const start = route?.stops?.[0];
  $('world').querySelector('.arrive-ring.is-start')?.remove();
  if (!start) return;
  $('world').insertAdjacentHTML('beforeend', `<div class="arrive-ring is-start" style="left:${start[0]}%;top:${start[1]}%" aria-hidden="true"></div>`);
}

function stopStayNav() {
  if (!stayNav) return;
  staySpoofing = false;
  hideGoStart();
  hideDriveNav();
  restoreStayCardApps();
  hideStayHeadOut(true);
  syncOutBackDebug(false);
  hideNavBanner();
  $('world').querySelector('.arrive-ring.is-start')?.remove();
  clearStayWalk();
  const btn = stayNav.btn;
  stayNav = null;
  $('stayBack')?.remove();
  if (active) animateViewTo((() => {
    const before = { x: view.x, y: view.y, z: view.z };
    frameRoute(active);
    const after = { x: view.x, y: view.y, z: view.z };
    view.x = before.x;
    view.y = before.y;
    view.z = before.z;
    applyView();
    return after;
  })(), 720);
  if (!btn) return;
  btn.textContent = stayUseLabel();
  btn.classList.remove('is-cancel');
  btn.dataset.act = 'use';
  btn.hidden = false;
  $('phone').querySelector('.stay-arrive')?.remove();
}

function showStayArrival() {
  stayWalk += 1;
  hideGoStart();
  hideDriveNav();
  restoreStayCardApps();
  hideStayHeadOut(true);
  syncOutBackDebug(false);
  hideNavBanner();
  placeStartRing();
  const route = ROUTES.find((r) => r.id === stayNav?.id) || active;
  zoomOntoStart(route);
  if ($('phone').querySelector('.stay-arrive')) return;
  // No story cover card on arrive — copy + pulsing Start Adventure only over the map.
  $('phone').insertAdjacentHTML('beforeend', `<div class="stay-arrive" role="status"><div class="likes-haze is-strong" aria-hidden="true"></div><div class="likes-shine is-on" aria-hidden="true"></div><div class="likes-copy"><p class="likes-headline"><span class="likes-rich">[You are right at the start of the story.]</span></p><p class="likes-subtitle">${stayV15 ? '[keep walking until you reach the pin]' : '[keep walking inside the circle]'}</p></div><button type="button" class="start-adventure is-pulse" data-act="beginStay">Start Adventure</button>${stayV15 ? '' : '<p class="arrive-walk">[keep walking inside the circle]</p>'}</div>`);
  // V15: on arrival the "min away" line to the start is over, so it goes.
  if (stayV15) $('awayLink').style.display = 'none';
}

function finishStayNav() {
  const into = ['load', 'portal', 'check', 'snack'].includes(stayQ.get('into')) ? stayQ.get('into') : 'portal';
  const startNav = stayQ.get('startNav') === 'out' ? 'out' : 'in';
  const back = new URLSearchParams({
    v: Number(stayNavV) >= 10 ? stayNavV : '10',
    story: stayQ.get('story') || 'incident',
    started: '1',
    way: 'route',
    len: stayQ.get('len') || 'written',
    route: stayNav?.name || stayQ.get('route') || '',
    away: stayNav?.away || stayQ.get('away') || '',
    rtime: stayNav?.time || stayQ.get('rtime') || '',
    begun: '1',
    startNav,
    into,
  });
  location.href = `../walking-today/?${back}`;
}

// V16: a stand-in for the maps app. Its top-left "Story City" link and, on arrival, a notice both bring you back to the arrival screen.
const MAPS_NAMES = { google: 'Google Maps', apple: 'Apple Maps' };
const MAPS_NOTICE_MS = 2400;
let mapsNoticeTimer = 0;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function handOffToMaps(which) {
  if ($('mapsHandoff')) return;
  hideStayHeadOut(true);
  const route = ROUTES.find((r) => r.id === stayNav?.id) || active;
  const how = route?.by === 'drive' ? 'drive' : 'walk';
  const story = STORIES.find((st) => st.id === dbg.story)?.title || 'your story';
  $('phone').insertAdjacentHTML('beforeend', `<div class="maps-handoff is-${which}" id="mapsHandoff" role="dialog" aria-label="${MAPS_NAMES[which]} (stand-in)">
    <button type="button" class="maps-back" data-act="mapsBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Story City</button>
    <div class="maps-street" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M18 86 L18 60 L52 60 L52 30 L80 30 L80 16"/></svg><span class="maps-you"></span><span class="maps-pin"></span></div>
    <div class="maps-sheet"><p class="maps-app">${MAPS_NAMES[which]} · stand-in</p><p class="maps-eta"><b>${esc(route?.away || '')}</b> ${how === 'drive' ? 'drive' : 'walk'} to the start</p><p class="maps-to">${esc(story)}: start of route</p></div>
  </div>`);
  clearTimeout(mapsNoticeTimer);
  mapsNoticeTimer = setTimeout(() => {
    const notice = stayDriveCard(route)
      ? '<b>You’re near the story start</b><span>Tap to come back and walk the rest.</span>'
      : `<b>${stayV16 ? '[You’re at the story start]' : `[You’re at the start of ${esc(story)}]`}</b><span>[Tap to come back and start your adventure.]</span>`;
    $('mapsHandoff')?.insertAdjacentHTML('beforeend', `<button type="button" class="maps-notice" data-act="mapsBack"><span class="maps-notice-app">Story City · now</span>${notice}</button>`);
  }, MAPS_NOTICE_MS);
}
function comeBackFromMaps(arrived = true) {
  clearTimeout(mapsNoticeTimer);
  $('mapsHandoff')?.remove();
  // V16 drive: back before you get there, the Navigate card is still up as you left it.
  if (stayNav && $('driveNav')) {
    if (arrived) walkFromParking();
    return;
  }
  const route = ROUTES.find((r) => r.id === stayNav?.id) || active;
  const start = route?.stops?.[0];
  if (start && $('you')) { $('you').style.left = `${start[0]}%`; $('you').style.top = `${start[1]}%`; }
  showStayArrival();
}

function pickStayMaps(which) {
  const root = $('driveNav') || stayNav?.card || $('cards')?.querySelector('.card.is-out-apps');
  if (!root) return;
  root.querySelectorAll('.card-app').forEach((b) => {
    const on = b.dataset.v === which;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', String(on));
  });
}

$('phone').addEventListener('click', (e) => {
  if (e.target.closest('[data-act="beginStay"]')) { finishStayNav(); return; }
  if (e.target.closest('[data-act="goStartHere"]')) { goStartHere(); return; }
  if (e.target.closest('[data-act="goStartCancel"]')) { stopStayNav(); return; }
  if (e.target.closest('[data-act="driveGo"]')) { openDriveDrawer(); return; }
  if (e.target.closest('[data-act="driveDrawerClose"]')) { closeDriveDrawer(); return; }
  const maps = e.target.closest('[data-act="outMaps"]');
  if (maps && $('driveNav')) {
    closeDriveDrawer(true);
    lastMaps = maps.dataset.v;
    if (drivePick === 'last') $('driveNav').querySelector('.drive-pick').innerHTML = drivePickHtml();
  }
  if (maps) { pickStayMaps(maps.dataset.v || 'google'); if (stayV16) handOffToMaps(maps.dataset.v || 'google'); return; }
  if (e.target.closest('[data-act="mapsBack"]')) { comeBackFromMaps(!!$('mapsHandoff')?.querySelector('.maps-notice')); return; }
  if (e.target.closest('[data-act="headDismiss"]')) {
    // V16: closing the card leaves the Maps choice; the hand-off and its notice bring you back.
    if (stayV16) { hideStayHeadOut(false, { showBanner: true }); return; }
    beginSpoofWalk();
    return;
  }
  if (e.target.closest('[data-act="outBack"]')) {
    if ($('driveNav')) { comeBackFromMaps(true); return; }
    beginSpoofWalk();
  }
  const mode = e.target.closest('[data-act="stayNavMode"]');
  if (mode) setStayNavMode(mode.dataset.v);
});

// The Navigate card has no close button (Melissa, Dec 22): a tap outside it, or Escape, goes back to the route cards.
// Dragging the map or using its buttons leaves it up, and so does the tap that opened it.
const DRIVE_TAP_PX = 8;
let driveTap = null;
let driveWasUp = false;
$('phone').addEventListener('pointerdown', (e) => { driveTap = [e.clientX, e.clientY]; }, true);
$('phone').addEventListener('click', (e) => {
  // Judged before anything redraws: a tapped button can be gone by the time the click bubbles up.
  driveWasUp = !!$('driveNav') && !$('mapsHandoff') && !e.target.closest('#driveNav, .drive-drawer, .zoom, .head, .rail');
  if (driveWasUp && e.detail && driveTap && Math.hypot(e.clientX - driveTap[0], e.clientY - driveTap[1]) > DRIVE_TAP_PX) driveWasUp = false;
}, true);
$('phone').addEventListener('click', (e) => {
  if (driveWasUp && $('driveNav')) stopStayNav();
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !$('driveNav') || $('mapsHandoff')) return;
  if ($('driveDrawer')) closeDriveDrawer(); else stopStayNav();
});

function setStayNavMode(mode) {
  if (mode !== 'in' && mode !== 'out') return;
  const u = new URL(location.href);
  u.searchParams.set('startNav', mode);
  u.searchParams.set('nav', '1');
  u.searchParams.set('from', 'walking-today');
  if (mode === 'in') u.searchParams.delete('goStart');
  location.assign(u.href);
}

function showStayNavDebug() {
  const block = $('stayNavDebug');
  if (!block) return;
  const on = stayOnMap && stayV15;
  block.hidden = !on;
  if (!on) return;
  block.querySelectorAll('[data-act="stayNavMode"]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.v === (stayOutApp ? 'out' : 'in')));
  });
}

$('phone').addEventListener('click', (e) => {
  if (e.target.closest('[data-act="allClose"]')) $('allRoutes')?.remove();
});

$('v2fSwitch')?.addEventListener('click', () => {
  const on = !v2fOn();
  try { localStorage.setItem(V2F_KEY, on ? '1' : '0'); } catch {}
  const url = new URL(location.href);
  if (url.searchParams.has('v2f')) { url.searchParams.set('v2f', on ? '1' : '0'); history.replaceState(null, '', url); }
  syncV2f();
  paint();
  paintCardNav();
  show(visibleRoutes()[0], true);
});
function syncV2f() {
  const sw = $('v2fSwitch');
  if (sw) sw.setAttribute('aria-checked', String(v2fOn()));
}
syncV2f();

$('rail')?.addEventListener('click', (e) => {
  if (e.target.closest('[data-act="outBack"]')) beginSpoofWalk();
  const mode = e.target.closest('[data-act="stayNavMode"]');
  if (mode) setStayNavMode(mode.dataset.v);
});

document.addEventListener('click', (e) => {
  if (!stayOnMap || !stayNav || $('phone').querySelector('.stay-arrive')) return;
  if (!e.target.closest('[data-tip="start"]')) return;
  e.preventDefault();
  e.stopPropagation();
  showStayArrival();
}, true);

$('cards').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  const cardEl = e.target.closest('.card');
  if (btn?.dataset.act === 'info' && cardEl) {
    cardDragged = false;
    const route = ROUTES.find((r) => r.id === cardEl.dataset.id);
    if (route) openInfo(route);
    return;
  }
  if (btn?.dataset.act === 'allRoutes') { cardDragged = false; openAllRoutes(); return; }
  if (btn?.dataset.act === 'custom') {
    cardDragged = false;
    btn.classList.add('is-on');
    return;
  }
  if (btn?.dataset.act === 'stopNav') {
    cardDragged = false;
    // Use This Route turns into Cancel under the finger, so the second tap of a double tap would undo it.
    if (stayV16 && performance.now() - stayNavAt < DOUBLE_TAP_MS) return;
    stopStayNav();
    return;
  }
  if (btn?.dataset.act === 'use') {
    cardDragged = false;
    $('cards').querySelectorAll('.use').forEach((b) => b.classList.toggle('is-on', b === btn));
    const picked = ROUTES.find((r) => r.id === cardEl?.dataset.id) || active;
    const routeName = cardEl?.querySelector('.mark')?.textContent || picked?.id || '';
    if (picked) tellParent('use', { route: { id: picked.id, name: routeName, away: picked.away, time: walkLabel(picked.time) } });
    const fromWalk = new URLSearchParams(location.search);
    if (stayOnMap) {
      beginStayNav(cardEl || $('cards')?.querySelector('.card'), picked, btn);
      return;
    }
    if (fromWalk.get('from') === 'walking-today') {
      const back = new URLSearchParams({
        v: fromWalk.get('v') || '12',
        story: fromWalk.get('story') || 'incident',
        started: '1',
        way: 'route',
        len: fromWalk.get('len') || 'written',
        route: routeName,
        away: picked?.away || '',
        rtime: picked ? walkLabel(picked.time) : '',
        startNav: fromWalk.get('startNav') || 'in',
      });
      if (fromWalk.get('start') === '1') back.set('start', '1');
      location.href = `../walking-today/?${back}`;
    }
    return;
  }
  if (cardDragged) { cardDragged = false; return; }
  if (!btn && cardEl) scrollToIndex(cardNodes().indexOf(cardEl));
});

const EMBED = new URLSearchParams(location.search).has('embed');
function tellParent(type, extra = {}) {
  if (EMBED && window.parent !== window) window.parent.postMessage({ source: 'find-route', type, ...extra }, '*');
}
document.querySelector('.head .back').addEventListener('click', () => {
  const q = new URLSearchParams(location.search);
  if (q.get('from') === 'walking-today') {
    if (stayV16) { backToSheet(); return; }
    location.href = `../walking-today/?v=${encodeURIComponent(q.get('v') || '13')}&story=${encodeURIComponent(q.get('story') || 'incident')}`;
    return;
  }
  tellParent('back');
});
document.addEventListener('click', (e) => { if (e.target.closest('#phone button, #phone .card')) tellParent('tap'); }, true);

$('sheet').addEventListener('click', (e) => {
  if (e.target.closest('[data-act="close-info"]')) closeInfo();
});
$('infoSnack').addEventListener('click', (e) => {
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
    if (b.dataset.zoom === 'fit') { userZ = null; frameRoute(active); }
  });
}

const map = $('map');
let drag = null;
let mapDragged = false;
map.addEventListener('pointerdown', (e) => {
  if (e.target.closest('[data-tip], #mapTip, #mapSnack, .zoom, .dock, .card-nav')) return;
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
  if (!mapDragged) {
    const tip = tipFromEvent(e);
    const ghost = tip ? null : ghostAt(e.clientX, e.clientY);
    if (dbg.tips && dotAt(e.clientX, e.clientY)) openMapTip('stop');
    else if (ghost) selectGhost(ghost);
    else if (tip) openMapTip(tip.dataset.tip);
    else if (tipIsOpen() && !tipJustOpened) closeMapTip();
  }
  mapDragged = false;
});
map.addEventListener('pointercancel', () => { drag = null; mapDragged = false; map.classList.remove('is-drag'); });
map.addEventListener('wheel', (e) => {
  e.preventDefault();
  const factor = e.deltaY < 0 ? 1.08 : 0.92;
  zoomAt(e.clientX, e.clientY, view.z * factor);
}, { passive: false });

const storyPick = document.getElementById('storyPick');
storyPick.insertAdjacentHTML('beforeend', STORIES.map((st) => `<option value="${st.id}">${st.title}</option>`).join(''));
const storyFromLink = new URLSearchParams(location.search).get('story') || '';
storyPick.value = STORIES.some((st) => st.id === storyFromLink) ? storyFromLink : '';
// Starting a Story V16: a Photo Hunt that starts at a kind of place (?huntStart=café) finds one, the way a one-place story does.
const huntStartPlace = new URLSearchParams(location.search).get('huntStart') || '';
const huntStory = STORIES.find((st) => st.id === storyFromLink);
if (huntStartPlace && huntStory && !huntStory.onePlace) {
  huntStory.onePlace = {
    heading: `Find a ${huntStartPlace} near you`,
    desc: { close: 'The closest one to you.', admin: `[A ${huntStartPlace} the team picked for this hunt.]`, match: `[A ${huntStartPlace} that suits the story.]`, balanced: `[A good ${huntStartPlace}, not too far.]` },
  };
}
useStory(storyPick.value);
storyPick.addEventListener('change', () => {
  userZ = null;
  useStory(storyPick.value);
  const url = new URL(location.href);
  if (dbg.story) url.searchParams.set('story', dbg.story); else url.searchParams.delete('story');
  history.replaceState(null, '', url);
  closeInfo();
  paint();
  $('cards').scrollLeft = 0;
  paintCardNav();
  show(visibleRoutes()[0], true);
});

for (const b of document.querySelectorAll('[data-edition]')) {
  b.addEventListener('click', () => setEdition(b.getAttribute('data-edition')));
}
syncEditionChrome();

function syncModeSelectionButtonLook() {
  const q = new URLSearchParams(location.search);
  const readJson = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
  const flsLook = readJson('walking-today-design:look') || {};
  const skLast = readJson('sk:last:walking-today')?.v || {};
  const wtLook = readJson('wt-btn-look') || {};
  const skStars = {};
  const rawDocs = readJson('sk:walking-today');
  if (Array.isArray(rawDocs)) {
    for (const d of rawDocs) {
      try {
        const s = JSON.parse(d.text);
        if (s?.kind === 'star' && s.on && s.value !== undefined) skStars[s.key] = s.value;
      } catch {}
    }
  }
  const pick = (qp, hashKey, propKey, fallback) => {
    if (q.get(qp) !== null) return q.get(qp);
    if (skStars[hashKey] !== undefined) return skStars[hashKey];
    if (wtLook[propKey] !== undefined) return wtLook[propKey];
    const a = skLast[hashKey];
    const b = flsLook[propKey];
    if (a !== undefined && String(a).toLowerCase() !== String(fallback).toLowerCase()) return a;
    if (b !== undefined && String(b).toLowerCase() !== String(fallback).toLowerCase()) return b;
    return a ?? b ?? fallback;
  };
  const parseHex = (hex) => {
    const h = String(hex || '').replace('#', '');
    const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    return { r: parseInt(n.slice(0, 2), 16), g: parseInt(n.slice(2, 4), 16), b: parseInt(n.slice(4, 6), 16) };
  };
  const num = (v, fb) => { const n = Number(v); return v !== '' && v !== null && v !== undefined && Number.isFinite(n) ? n : fb; };
  const hex = String(pick('ac', '#accentColor', 'accentColor', '#00c2ff')).toLowerCase();
  const alpha = num(pick('aa', '#accentAlpha', 'accentAlpha', 100), 100) / 100;
  const { r, g, b } = parseHex(hex);
  const deep = hex === '#00c2ff' ? '#0087b3' : hex === '#009eff' ? '#0259a1' : `rgb(${Math.max(0, r - 40)}, ${Math.max(0, g - 50)}, ${Math.max(0, b - 20)})`;
  const accent = `rgba(${r}, ${g}, ${b}, ${alpha})`;
  const rad = parseHex(pick('rc', '#radialColor', 'radialColor', '#b36bff'));
  const amount = num(pick('ra', '#radialAmount', 'radialAmount', 55), 55) / 100;
  const impact = num(pick('ri', '#radialImpact', 'radialImpact', 60), 60) / 100;
  const radAlpha = 0.35 * amount + 0.65 * amount * impact;
  const spreadX = 140 + Math.round(120 * impact);
  const spreadY = 55 + Math.round(35 * impact);
  const fade = 58 + Math.round(22 * (1 - impact));
  const root = document.documentElement.style;
  root.setProperty('--accent', accent);
  root.setProperty('--accent-deep', deep);
  root.setProperty('--btn-radial-wash', `radial-gradient(ellipse ${spreadX}% ${spreadY}% at 50% 45%, rgba(${rad.r}, ${rad.g}, ${rad.b}, ${radAlpha}), transparent ${fade}%)`);
}
syncModeSelectionButtonLook();
window.addEventListener('storage', syncModeSelectionButtonLook);

paint();
paintCardNav();
show(visibleRoutes()[0], true);
showStayNavDebug();
if (stayOnMap && stayQ.get('nav') === '1') {
  const want = (stayQ.get('route') || '').toLowerCase();
  const cards = [...$('cards').querySelectorAll('.card')];
  const cardEl = cards.find((c) => c.querySelector('.mark')?.textContent.toLowerCase() === want) || cards[0];
  const btn = cardEl?.querySelector('.use');
  const picked = ROUTES.find((r) => r.id === cardEl?.dataset.id);
  if (btn && picked) beginStayNav(cardEl, picked, btn);
}
requestAnimationFrame(fogLoop);
window.addEventListener('resize', () => frameRoute(active));
const fitWatch = new ResizeObserver(() => { if (!stayNav) frameRoute(active); });
fitWatch.observe($('map'));
