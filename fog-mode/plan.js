// The full Fog mode plan: key screens drawn on the live Map tab, the whole list, what's decided and
// the team's questions. Words live in plan-copy.js.

const V = window.CACHE_V || '';
const { PLAN: C } = await import(`./plan-copy.js${V}`);
const { LOOKS, setFogView } = await import(`./fog-looks.js${V}`);
const { paintGlow } = await import(`./share-glow.js${V}`);
const U = C.ui;

const W = 390;
const H = 844;
const PX = 2; // canvas pixels per point
const FOG_T = 6; // a still frame of the drifting fog
const CLEAR_R = 32; // about 25 m each side at this map's scale
const FOG_ALPHA = 0.82;
const RIM = 'rgba(236,240,255,.95)';
const RIM_BLUR = 7;
const STREET_NAMES = [[172, 370, 92, 15], [98, 174, 15, 82]]; // where the names sit in img/app-map.jpg
const NAME_CLEAR = 0.8;
const NAME_BLUR = 3;
const DEFAULT_LOOK = 'night';
const PLAN_LOOK = new URLSearchParams(location.search).get('fog');
let look = LOOKS[PLAN_LOOK] ? PLAN_LOOK : DEFAULT_LOOK;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Never one word alone on the last line: the last two words share a no-wrap span.
const nw = (text) => {
  const m = String(text).match(/^([\s\S]*?\S)\s+(\S+\s+\S+)$/);
  return m ? `${esc(m[1])} <span class="nw">${esc(m[2])}</span>` : esc(text);
};

/* ---------- walks along the real streets in img/app-map.jpg ---------- */
const S102 = 104, LANE = 218, S101 = 328; // up and down
const A107 = 53, A106 = 377, MID = 686, A105 = 797; // across
const FIRST = [[LANE, 520], [LANE, A106 + 30]];
const STREET = [[LANE, 620], [LANE, A106], [S102, A106], [S102, 300]];
const WEEKS = [[[S102, 860], [S102, -10]], [[-10, A106], [400, A106]], [[LANE, MID], [LANE, A107]], [[S102, MID], [S101, MID]]];
const BLOCK_WALK = [[S102, MID], [S102, A106], [LANE, A106], [LANE, MID], [S102, MID]];
const BLOCK = [S102, A106, LANE, MID];
const GEM_WALK = [[S102, A106], [S101, A106], [S101, 260]];

// Zoomed-out views, true to scale: CLEAR_R is 25 m, so 200 m is 8 times that.
const HIDE_R = CLEAR_R * 8;
const HOME_VIEW = { k: 0.5, x: 97, y: 70 };
const HOME_SPOT = [150, 290]; // the circle sits off-centre from the home
const HOME_AT = [196, 262];
const SCENES = {
  first: { spots: [[LANE, 470, 58]] },
  ask: {},
  walk: { walks: [FIRST, STREET] },
  oneleft: { walks: [[[LANE, A106], [S102, A106], [S102, MID], [LANE, MID]]] },
  map: { walks: WEEKS, blocks: [BLOCK] },
  block: { walks: [BLOCK_WALK], blocks: [BLOCK] },
  gem: { walks: [GEM_WALK] },
  progress: { walks: WEEKS, blocks: [BLOCK] },
  story: { walks: [[[LANE, 640], [LANE, A106 + 20]]], spots: [[S101, 240, 46]] },
  home: { walks: WEEKS, blocks: [BLOCK], view: HOME_VIEW },
  erase: { walks: WEEKS, blocks: [BLOCK] },
  gps: { walks: [[[S102, 860], [S102, A106], [LANE, A106]]] },
  indoor: { walks: WEEKS.slice(0, 2) },
  rural: { walks: [FIRST, [[LANE, 700], [LANE, 407]]] },
  away: { spots: [[LANE, 470, 58]], walks: [FIRST] },
};

let fogStill = null;
function paintStill() {
  fogStill = document.createElement('canvas');
  fogStill.width = W * PX; fogStill.height = H * PX;
  const f = fogStill.getContext('2d');
  f.scale(PX, PX);
  setFogView({ x: 0, y: 0, w: W, h: H });
  LOOKS[look].paint(f, FOG_T, [LANE, 470]);
}
function paintFog(canvas) {
  const scene = SCENES[canvas.dataset.fog];
  canvas.width = W * PX; canvas.height = H * PX;
  const mask = document.createElement('canvas');
  mask.width = canvas.width; mask.height = canvas.height;
  const m = mask.getContext('2d');
  m.scale(PX, PX);
  m.lineCap = m.lineJoin = 'round';
  if (scene.view) { m.translate(scene.view.x, scene.view.y); m.scale(scene.view.k, scene.view.k); }
  m.lineWidth = CLEAR_R * 2;
  for (const p of scene.walks || []) { m.beginPath(); p.forEach(([x, y], i) => (i ? m.lineTo(x, y) : m.moveTo(x, y))); m.stroke(); }
  for (const [x0, y0, x1, y1] of scene.blocks || []) m.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (const [x, y, r] of scene.spots || []) { m.beginPath(); m.arc(x, y, r, 0, Math.PI * 2); m.fill(); }
  const g = canvas.getContext('2d');
  g.globalAlpha = FOG_ALPHA;
  g.drawImage(fogStill, 0, 0);
  g.globalAlpha = 1;
  // Street names stay readable through the fog, and a pale rim marks where it stops.
  if (!scene.view) {
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.scale(PX, PX);
    g.filter = `blur(${NAME_BLUR * PX}px)`;
    g.fillStyle = `rgba(0,0,0,${NAME_CLEAR})`;
    for (const [x, y, w2, h2] of STREET_NAMES) g.fillRect(x, y, w2, h2);
    g.restore();
  }
  g.save();
  g.shadowColor = RIM;
  g.shadowBlur = RIM_BLUR * PX;
  g.drawImage(mask, 0, 0);
  g.restore();
  g.globalCompositeOperation = 'destination-out';
  g.drawImage(mask, 0, 0);
}

/* ---------- pieces of the live app ---------- */
const OUT = 'M7 1.5H17L22.5 7.5L12 20.5L1.5 7.5Z';
const gem = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M7 1.5H17L22.5 7.5L12 20.5L1.5 7.5Z" fill="#f1e9fb"/><path d="M9 7.5H15L12 20.5Z" fill="#b9c4ea"/><path d="M7 1.5H17L15 7.5H9Z" fill="#fff"/><path d="M1.5 7.5H22.5M9 7.5L12 20.5L15 7.5" fill="none" stroke="#fff" stroke-width=".8"/></svg>';
const gemLine = `<svg viewBox="0 0 24 22" aria-hidden="true"><path d="${OUT}M1.5 7.5H22.5" fill="none" stroke="#cdd6ea" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35L10.55 20.03C5.4 15.36 2 12.27 2 8.5C2 5.41 4.42 3 7.5 3C9.24 3 10.91 3.81 12 4.95C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.41 22 8.5C22 12.27 18.6 15.36 13.45 20.03Z" fill="#e8628f"/></svg>';
const line = (d, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  fog: line('M6 14a4 4 0 0 1 .6-7.9A5.5 5.5 0 0 1 17 7.2 3.5 3.5 0 0 1 17.5 14M4 18h11M9 21.5h10'),
  person: line('M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM7 17.5c1-2 3-2.5 5-2.5s4 .5 5 2.5'),
  back: line('M15 5l-7 7 7 7'),
  go: line('M9 5l7 7-7 7', 18),
  book: line('M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2ZM12 6v14'),
  layers: line('M12 3l9 5-9 5-9-5 9-5ZM3 12.500l9 5 9-5'),
  close: line('M5 5l14 14M19 5L5 19', 28),
  pin: line('M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11ZM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z', 36),
  ring: line('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 26),
  up: line('M6 15l6-6 6 6', 20),
  home: line('M4 11l8-7 8 7v9h-5v-6H9v6H4Z', 30),
};
const status = '<div class="sb"><span>9:41</span><svg width="27" height="13" viewBox="0 0 27 13" aria-hidden="true"><rect x=".5" y=".5" width="23" height="12" rx="3.500" fill="none" stroke="#fff" stroke-opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2" fill="#fff"/></svg></div>';
const at = (x, y, cls, html = '') => `<div class="${cls}" style="left:${x}px;top:${y}px">${html}</div>`;
const ground = (id, over = '') => `<div class="m"></div><canvas data-fog="${id}"></canvas>${over}<div class="tint"></div>`;
const dial = `<div class="avatar">${I.person}</div><div class="dial"><b>${esc(U.dial[0])}</b><small>${esc(U.dial[1])}</small><div class="arc"><svg viewBox="0 0 232 64"><path d="M8 0Q116 80 224 0" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1.500"/></svg><span style="transform:translate(-64px) scale(.72);opacity:.75">${gemLine}</span><span class="on" style="transform:translateY(14px)">${gem}</span><span style="transform:translate(64px) scale(.72);opacity:.75">${heart}</span></div></div>`;
const tabs = '<img class="tabbar" src="img/app-tabbar.png" alt="">';
const fogBtn = `<div class="fogbtn on">${I.fog}</div>`;
const mapTab = (id, over, front) => `${status}${ground(id, over)}${dial}${fogBtn}${front}${tabs}`;
const plainMap = (over, front) => `${status}<div class="m"></div>${over}<div class="tint"></div>${dial}<div class="fogbtn">${I.fog}</div>${front}${tabs}`;
const toast = (t, s) => `<div class="toast"><b>${nw(t)}</b>${s ? `<small>${nw(s)}</small>` : ''}</div>`;
const progress = (n, sub, fine) => `<div class="card"><div class="prog"><b>${esc(n)}</b><span>${esc(sub)}</span></div>${n.endsWith('%') ? `<span class="meter"><i style="width:${esc(n)}"></i></span>` : ''}${fine ? `<p class="fine">${esc(fine)}</p>` : ''}</div>`;
const cta = (t, cls = '') => `<div class="cta ${cls}">${esc(t)}</div>`;
const sw = (on) => `<span class="sw${on ? ' on' : ''}"></span>`;
const ghosts = at(48, 250, 'pin ghost', gem) + at(362, 560, 'pin ghost', gem);
const weeksMap = (id) => ground(id, at(LANE, 520, 'pin', gem) + at(362, 250, 'pin ghost', gem) + at(S102, 440, 'dot'));

// PermissionAccessGuide as the app draws it: close, 72pt icon, title, line, one open checklist row.
const guide = (t, b, row, steps) => `${status}<div class="pg gd"><div class="cl">${I.close}</div><i class="ic">${I.pin}</i><h4>${nw(t)}</h4><p>${nw(b)}</p><div class="ck"><div class="ckh">${I.ring}<div><b>${esc(row)}</b><small>${esc(U.guideStatus)}</small></div>${I.up}</div><ol>${steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>${cta(U.guideGo)}</div></div>`;
const lock = (date, time, t, b, shine = '') => `<div class="lock"><p class="d">${esc(date)}</p><p class="h">${esc(time)}</p></div><div class="note"><i>${I.fog}</i><div><b class="${shine}">${esc(t)}</b>${nw(b)}</div></div>`;

const SCREENS = {
  guide: () => guide(U.guideT, U.guideB, U.guideRow, U.guideSteps),
  back5: () => lock(U.backDate, U.backTime, U.backT, U.backB, 'shine'),
  rural: () => mapTab('rural', at(LANE, A106 + 30, 'dot'), progress(U.ruralBig, U.ruralSub, U.ruralFine)),
  declined: () => plainMap(at(LANE, 520, 'pin', gem) + at(362, 250, 'pin', gem), toast(U.noT, U.noS)),
  oneleft: () => mapTab('oneleft', `<div class="side" style="left:${LANE - 3}px;top:${A106 + CLEAR_R + 6}px;height:${MID - A106 - CLEAR_R * 2 - 12}px"></div>${at(362, 250, 'pin ghost', gem)}${at(150, A106, 'dot')}`, toast(U.sideT, U.sideS) + progress('2.8%', U.hood)),
  first: () => mapTab('first', ghosts + at(LANE, 470, 'dot'), `<div class="elf"><span>${esc(U.firstTip)}</span><img src="img/gem-elf.svg" alt=""></div>`),
  ask: () => mapTab('ask', '', `<div class="card"><h4>${nw(U.askT)}</h4><p>${nw(U.askB)}</p>${cta(U.askGo)}${cta(U.askNo, 'quiet')}</div>`),
  walk: () => mapTab('walk', at(362, 250, 'pin ghost', gem) + at(S102, 300, 'dot'), toast(U.walkToast, U.walkSub) + progress('1.1%', U.hood)),
  map: () => mapTab('map', at(LANE, 520, 'pin', gem) + at(362, 250, 'pin ghost', gem) + at(S102, 440, 'dot'), progress('18%', U.hood, U.todayLine)),
  block: () => mapTab('block', at(362, 250, 'pin ghost', gem) + at(S102, MID - 60, 'dot'), toast(U.blockToast, U.blockSub) + progress('3.7%', U.hood)),
  gem: () => mapTab('gem', at(S101, 260, 'pin new', gem) + at(S101, 330, 'dot'), `<div class="card"><div class="grow"><div><p style="margin:0;font-weight:700;color:#fff">${esc(U.gemT)}</p><h4>${esc(U.gemName)}</h4><p>${nw(U.gemD)}</p><p class="by">${esc(U.gemBy)}</p></div><img src="img/gem-photo.jpg" alt=""></div>${cta(U.gemGo)}</div>`),
  progress: () => `${status}${weeksMap('progress')}<div class="shade"></div><div class="psheet"><i class="g"></i><h4>${esc(U.progT)}</h4><div class="seg4">${U.ranges.map((r, i) => `<span class="${i === 3 ? 'on' : ''}">${esc(r)}</span>`).join('')}</div><p class="huge">${esc(U.progBig)}</p><p>${esc(U.progSub)}</p><div class="stats">${U.stats.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div><div class="pair">${cta(U.progReplay, 'quiet')}${cta(U.progShare)}</div></div>`,
  story: () => `${status}${ground('story', `${at(S101, 240, 'pin', '<svg viewBox="0 0 24 24"><path d="M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12Z" fill="#fff"/><circle cx="12" cy="10" r="3" fill="#2f8bff"/></svg>')}${at(LANE, A106 + 20, 'dot')}`)}<div class="stop"><span>${I.back}${I.book}</span>${esc(U.storyTitle)}<span>${I.fog}${I.layers}</span></div><div class="scard"><h4>${nw(U.objective)}</h4><div class="seg4">${U.modes.map((r, i) => `<span class="${i === 0 ? 'on' : ''}">${esc(r)}</span>`).join('')}</div><div class="n"><b>${esc(U.steps[0])}</b> <span>${esc(U.steps[1])}</span><span class="meter"><i style="width:40%"></i></span></div><small>${esc(U.storyHint)}</small></div>`,
  recap: () => lock(U.recapDate, U.recapTime, U.recapT, U.recapB),
  share: () => `${status}<div class="pg"><div class="bk">${I.back}</div><h4>${esc(U.progShare)}</h4><div class="showrow"><span id="shareShow">${esc(U.shareShow)}</span><div class="pick" id="sharePick" role="group" aria-labelledby="shareShow"><button type="button" data-view="new" aria-pressed="true">${esc(U.shareNew)}</button><button type="button" data-view="all" aria-pressed="false">${esc(U.shareAll)}</button><button type="button" data-view="heat" aria-pressed="false">${esc(U.shareHeat)}</button></div></div><div class="sharecard"><canvas id="shareGlow"></canvas><div class="cap2"><span>${esc(U.shareK)}</span><b id="shareBig">${esc(U.shareBig)}</b><span id="shareSub">${nw(U.shareSub)}</span></div></div><p id="shareNote" style="margin-top:16px">${nw(U.shareNote)}</p><div class="end">${cta(U.shareGo)}</div></div>`,
  settings: () => `${status}<div class="pg"><div class="hd">${I.back}<b>${esc(U.settings)}</b></div>${U.rows.map(([t, v, isNew]) => `<div class="r${isNew ? ' new' : ''}"><div><b>${esc(t)}</b></div>${v === 'on' || v === 'off' ? sw(v === 'on') : `<span class="v">${esc(v)}</span>${I.go}`}</div>`).join('')}</div>`,
  fogset: () => `${status}<div class="pg"><div class="hd">${I.back}<b>${esc(U.fogT)}</b></div>${U.fogRows.map(([t, s, v]) => `<div class="r"><div><b>${nw(t)}</b>${s ? `<small>${nw(s)}</small>` : ''}</div>${v === 'on' || v === 'off' ? sw(v === 'on') : `${v === 'go' ? '' : `<span class="v">${esc(v)}</span>`}${I.go}`}</div>`).join('')}<div class="end">${cta(U.fogErase, 'red')}</div></div>`,
  always: () => guide(U.alwaysT, U.alwaysB, U.alwaysRow, U.alwaysSteps),
  home: () => `${status}<div class="far">${ground('home')}</div><div class="hc" style="left:${HOME_SPOT[0] - HIDE_R / 2 + 40}px;top:${HOME_SPOT[1] - HIDE_R / 2}px;width:${HIDE_R}px;height:${HIDE_R}px"></div>${at(HOME_AT[0], HOME_AT[1], 'hm', I.home)}<div class="psheet"><i class="g"></i><h4>${esc(U.homeT)}</h4><p>${nw(U.homeB)}</p><div class="seg4">${U.sizes.map((r, i) => `<span class="${i === 0 ? 'on' : ''}">${esc(r)}</span>`).join('')}</div>${cta(U.homeGo)}</div>`,
  erase: () => `${status}${weeksMap('erase')}<div class="shade"></div><div class="box"><h4>${nw(U.eraseT)}</h4><p>${nw(U.eraseB)}</p><div class="pair">${cta(U.eraseGo, 'red')}${cta(U.eraseNo)}</div></div>`,
  gps: () => mapTab('gps', at(LANE, A106, 'dot'), toast(U.gpsT, U.gpsS) + progress('11%', U.hood)),
  indoor: () => mapTab('indoor', at(LANE - 40, 520, 'dot'), toast(U.indoorT, U.indoorS) + progress('11%', U.hood)),
  away: () => mapTab('away', at(LANE, A106 + 30, 'dot'), toast(U.awayT, U.awayS) + progress(U.awayBig, U.awaySub)),
};

/* ---------- page ---------- */
for (const k of ['kicker', 'title', 'lead', 'firstTitle', 'firstLead', 'screensTitle', 'screensLead', 'listTitle', 'listLead', 'decidedTitle', 'questionsTitle', 'questionsLead']) $(k).innerHTML = nw(C[k]);
$('nav').innerHTML = C.nav.map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join('');
$('firstItems').innerHTML = C.firstItems.map(([t, d]) => `<li><b style="display:inline">${esc(t)}</b><span>${nw(d)}</span></li>`).join('');

const badges = (it) => `<span class="badges"><span class="when ${it.when}">${esc(it.when === 'first' ? C.first : C.later)}</span>${it.q ? `<a class="badge-q" href="#q${it.q}">${esc(C.waits(it.q))}</a>` : ''}</span>`;
$('journeys').innerHTML = C.journeys.map((j) => `<h3>${esc(j.t)}</h3><div class="phones">${j.screens.map((s) => `<figure class="shot"><div class="ph${s.id === 'story' ? ' story' : ''}" data-screen="${s.id}" role="img" aria-label="${esc(s.cap)}">${SCREENS[s.id]()}</div><figcaption><p class="cap">${nw(s.cap)}</p><p class="on"><b>${esc(C.onLabel)}:</b> ${esc(s.on)}</p>${badges(s)}</figcaption></figure>`).join('')}</div>`).join('');
$('play').innerHTML = C.play.map(([t, u]) => `<a href="${esc(u)}">${esc(t)}</a>`).join('');

function repaint() { paintShare('new'); paintStill(); document.querySelectorAll('canvas[data-fog]').forEach(paintFog); }
$('looks').innerHTML = Object.entries(LOOKS).map(([k, l], i) => `<button type="button" data-look="${k}" aria-pressed="${k === look}">${'ABCDEF'[i]} ${esc(l.name)}</button>`).join('');
function paintShare(view) {
  const all = view !== 'new';
  const note = { new: U.shareNote, all: U.shareAllNote, heat: U.shareHeatNote };
  paintGlow($('shareGlow'), { view });
  $('shareBig').textContent = all ? U.shareAllBig : U.shareBig;
  $('shareSub').innerHTML = nw(all ? U.shareAllSub : U.shareSub);
  $('shareNote').innerHTML = nw(note[view]);
  $('sharePick').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === view));
}
document.addEventListener('click', (e) => { const b = e.target.closest('#sharePick button'); if (b) paintShare(b.dataset.view); });
$('looks').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  look = b.dataset.look;
  $('looks').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  repaint();
});
repaint();

$('groups').innerHTML = C.groups.map((g, gi) => `<details${gi === 0 ? ' open' : ''}><summary>${esc(g.t)} <span class="n">${g.items.length}</span><span class="chv" aria-hidden="true">›</span></summary>
  <ul class="items">${g.items.map((it) => `<li data-when="${it.when}"><span class="nm">${nw(it.n)}</span>${badges(it)}
    <p class="d">${nw(it.d)}</p><p class="src${it.on ? '' : ' new'}"><b>${esc(it.on ? C.onLabel : C.newLabel)}</b>${it.on ? `: ${esc(it.on)}` : ''}</p></li>`).join('')}</ul></details>`).join('');
const total = (w) => C.groups.reduce((n, g) => n + g.items.filter((it) => !w || it.when === w).length, 0);
$('filter').innerHTML = [['', C.allLabel], ['first', C.firstOnly], ['later', C.laterOnly]].map(([w, t], i) => `<button type="button" data-w="${w}" aria-pressed="${i === 0}">${esc(t)} ${total(w)}</button>`).join('');
$('filter').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  $('filter').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  $('groups').querySelectorAll('details').forEach((d) => {
    let n = 0;
    d.querySelectorAll('li').forEach((li) => { li.hidden = Boolean(b.dataset.w) && li.dataset.when !== b.dataset.w; n += li.hidden ? 0 : 1; });
    d.hidden = n === 0;
    d.querySelector('.n').textContent = n;
  });
});

$('decidedList').innerHTML = C.decided.map(([t, d, w]) => `<li><b>${esc(t)}</b>${nw(d)}<small>${esc(w)}</small></li>`).join('');
$('questionList').innerHTML = C.questions.map((q, i) => `<li id="q${i + 1}">${nw(q.q)}${q.o.length ? `<ol>${q.o.map((o, k) => `<li>${nw(o)}${q.lean === k ? `<span class="lean">${esc(C.leanLabel)}</span>` : ''}</li>`).join('')}</ol>` : ''}${q.link ? `<span class="links from">${[q.link, q.link2].map(([t, u]) => `<a href="${esc(u)}">${esc(t)}</a>`).join('')}</span>` : ''}<span class="from">${esc(q.src)}</span></li>`).join('');
