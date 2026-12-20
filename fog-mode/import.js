// Fog import plan: six key screens drawn on Everyday Story City's look, then the full list and the
// team's questions. All words live in copy.js (IMPORT).

const V = window.CACHE_V || '';
const { IMPORT: C } = await import(`./copy.js${V}`);
const { LOOKS } = await import(`./fog-looks.js${V}`);

const W = 390;
const H = 640;
const FOG_LOOK = 'night';
const FOG_T = 6; // a still frame of the drifting fog
const CLEAR_R = 18; // about a walk's clearing width in the mockup
const HOME = [280, 470];
const HOME_R = 64;
const IMPORTED_WALKS = 7;
const WALK_LEN = 5;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Never one word alone on the last line: the last two words share a no-wrap span.
const nw = (text) => {
  const m = String(text).match(/^([\s\S]*?\S)\s+(\S+\s+\S+)$/);
  return m ? `${esc(m[1])} <span class="nw">${esc(m[2])}</span>` : esc(text);
};
const chev = '<svg class="chev" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const back = '<span class="circ" aria-hidden="true">‹</span>';

/* ---------- the map (same streets as the mockup and the vote) ---------- */
const XS = [0, 40, 120, 195, 280, 360, 390];
const YS = [0, 90, 160, 230, 300, 380, 470, 560, 640];
const OWN_WALK = [[195, 380], [195, 300], [120, 300], [120, 230], [120, 160], [195, 160], [195, 90], [280, 90]];
const DRIVE = [[0, 380], [390, 380]];
function drawStreets(g) {
  g.fillStyle = '#1e2d4c';
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < XS.length - 1; i++) {
    for (let j = 0; j < YS.length - 1; j++) {
      const park = (i === 4 && j === 1) || (i === 1 && j === 5);
      g.fillStyle = park ? '#073f57' : '#22345a';
      g.beginPath();
      g.roundRect(XS[i] + 8, YS[j] + 8, Math.max(0, XS[i + 1] - XS[i] - 16), Math.max(0, YS[j + 1] - YS[j] - 16), 6);
      g.fill();
    }
  }
  for (const x of XS.slice(1, -1)) { g.strokeStyle = '#314c7d'; g.lineWidth = 14; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (const y of YS.slice(1, -1)) { g.strokeStyle = '#314c7d'; g.lineWidth = 14; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
}
// Years of walks from another app: seeded wanders along the streets.
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const IMPORTED = (() => {
  const r = rng(97);
  const xs = XS.slice(1, -1);
  const ys = YS.slice(1, -1);
  return Array.from({ length: IMPORTED_WALKS }, () => {
    let i = Math.floor(r() * xs.length);
    let j = Math.floor(r() * ys.length);
    const pts = [[xs[i], ys[j]]];
    for (let k = 0; k < WALK_LEN; k++) {
      if (r() < 0.5) i = Math.max(0, Math.min(xs.length - 1, i + (r() < 0.5 ? -1 : 1)));
      else j = Math.max(0, Math.min(ys.length - 1, j + (r() < 0.5 ? -1 : 1)));
      pts.push([xs[i], ys[j]]);
    }
    return pts;
  });
})();

function strokePaths(g, paths, width) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.lineWidth = width;
  for (const p of paths) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
}
function clearMask(paths) {
  const m = document.createElement('canvas');
  m.width = W; m.height = H;
  const g = m.getContext('2d');
  g.filter = 'blur(8px)';
  g.strokeStyle = '#fff';
  strokePaths(g, paths, CLEAR_R * 2);
  g.filter = 'none';
  g.globalCompositeOperation = 'destination-out'; // the home bubble stays fogged
  const hb = g.createRadialGradient(HOME[0], HOME[1], HOME_R * 0.6, HOME[0], HOME[1], HOME_R);
  hb.addColorStop(0, 'rgba(0,0,0,1)');
  hb.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = hb;
  g.fillRect(0, 0, W, H);
  return m;
}

// A map screen: streets, imported streets tinted, the fog with cleared streets cut out, then extras.
function paintMap(canvas, { imported = true, preview = false } = {}) {
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d');
  drawStreets(g);
  if (imported) { g.strokeStyle = 'rgba(95,211,196,0.22)'; strokePaths(g, IMPORTED, 14); }
  const fog = document.createElement('canvas');
  fog.width = W; fog.height = H;
  const f = fog.getContext('2d');
  LOOKS[FOG_LOOK].paint(f, FOG_T, OWN_WALK[OWN_WALK.length - 1]);
  f.globalCompositeOperation = 'destination-out';
  f.drawImage(clearMask(imported ? [OWN_WALK, ...IMPORTED] : [OWN_WALK]), 0, 0);
  g.drawImage(fog, 0, 0);
  if (preview) {
    g.strokeStyle = '#5fd3c4'; g.globalAlpha = 0.8; strokePaths(g, IMPORTED, 2.5); g.globalAlpha = 1;
    g.setLineDash([6, 6]); g.strokeStyle = 'rgba(164,147,214,0.7)'; strokePaths(g, [DRIVE], 2.5); g.setLineDash([]);
  }
  g.setLineDash([4, 6]); g.strokeStyle = 'rgba(251,247,255,0.55)'; g.lineWidth = 1.5;
  g.beginPath(); g.arc(HOME[0], HOME[1], HOME_R - 8, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  const [x, y] = OWN_WALK[OWN_WALK.length - 1];
  g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 11, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#007aff'; g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill();
}

/* ---------- the six screens ---------- */
const U = C.ui;
const row = (b, { small = '', val = '', tg = null, hl = false, isNew = false, arrow = false } = {}) => `<div class="row${hl ? ' hl' : ''}"><span class="t"><b>${nw(b)}${isNew ? `<span class="newtag">${esc(U.newTag)}</span>` : ''}</b>${small ? `<small>${nw(small)}</small>` : ''}</span>${val ? `<span class="val">${esc(val)}</span>` : ''}${tg === null ? '' : `<span class="tg${tg ? ' on' : ''}"></span>`}${arrow ? chev : ''}</div>`;
const fileIcon = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18c3-6 6 2 9-4s5-6 7-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

const SCREENS = {
  settings: () => `<div class="in"><div class="bar">${back}${esc(U.settings)}</div><p class="disp">${esc(U.settings)}</p>
    <p class="k">${esc(U.mapFog)}</p><div class="box">${row(U.fogHome, { tg: true })}${row(U.fogStory, { tg: false })}${row(U.fogLook, { val: U.fogLookVal, arrow: true })}${row(U.importRow, { small: U.importSub, hl: true, isNew: true, arrow: true })}</div>
    <p class="k">${esc(U.privacy)}</p><div class="box">${row(U.hideHome, { tg: true })}</div></div>`,
  source: () => `<div class="in" aria-hidden="true"><p class="disp">${esc(U.settings)}</p></div><div class="dim"></div>
    <div class="sheet"><div class="grab"></div><p class="k">${esc(U.sourceK)}</p><p class="h">${nw(U.sourceH)}</p>
    <ul class="srcs">${U.sources.map((s) => `<li><span class="ico">${fileIcon}</span><span class="t" style="flex:1"><b>${esc(s.t)}</b><small>${esc(s.s)}</small></span>${chev}</li>`).join('')}</ul>
    <p class="hint">${nw(U.sourceNote)}</p></div>`,
  guide: () => `<div class="in"><div class="bar">${back}</div><p class="k">${esc(U.guideK)}</p><p class="disp">${nw(U.guideH)}</p>
    <ol class="steps">${U.guideSteps.map((s) => `<li><span>${nw(s)}</span></li>`).join('')}</ol>
    <button class="btn ghost" tabindex="-1">${esc(U.guideOpen)}</button><button class="btn primary" tabindex="-1">${esc(U.guideHave)}</button></div>`,
  preview: () => `<canvas class="map" data-map="preview"></canvas><div class="top">${back}</div>
    <div class="drawer"><div class="grab"></div><p class="k" style="margin-top:0">${esc(U.previewK)}</p><p class="big">${nw(U.previewH)}</p>
    <p class="hint"><span class="stat">${esc(U.previewStat)}</span> · ${nw(U.previewHome)}</p>
    <div class="mchips">${U.chips.map((c, i) => `<span class="mchip${i < 2 ? ' on' : ''}">${esc(c)}</span>`).join('')}</div>
    <button class="btn primary" tabindex="-1">${esc(U.previewGo)}</button><button class="btn ghost" tabindex="-1">${esc(U.previewNot)}</button></div>`,
  reveal: () => `<canvas class="map" data-map="reveal"></canvas>
    <div class="drawer"><div class="grab"></div><p class="big">${nw(U.revealUncovered)}</p>
    <div class="pbar"><i class="w" style="width:33%"></i><i class="im" style="width:31%"></i></div>
    <div class="legend"><span class="lw">${esc('Walked')}</span><span class="li">${esc('Brought in')}</span></div>
    <p class="hint">${nw(U.revealHint)}</p></div>`,
  manage: () => `<div class="in"><div class="bar">${back}${esc(U.settings)}</div><p class="disp">${nw(U.manageH)}</p>
    <div class="box">${U.manageRows.map((m) => `<div class="row"><span class="t"><b>${esc(m.t)}</b><small>${esc(m.s)}</small></span><span class="val" style="color:var(--glow);font-weight:700">${esc(U.remove)}</span></div>`).join('')}</div>
    <p class="k">${esc(U.mapFog)}</p><div class="box">${row(U.manageShow, { tg: true })}${row(U.manageLook, { val: U.manageLookVal, arrow: true })}</div>
    <button class="btn ghost" tabindex="-1">${esc(U.manageAdd)}</button></div>`,
};

/* ---------- page ---------- */
for (const k of ['kicker', 'title', 'lead', 'quote', 'screensTitle', 'screensLead', 'listTitle', 'listLead', 'questionsTitle']) $(k).innerHTML = nw(C[k]);

$('phones').innerHTML = C.phones.map((p) => `<figure class="shot" style="margin:0">
  <div class="phone" role="img" aria-label="${esc(p.cap)}"><div class="scr">${SCREENS[p.id]()}</div></div>
  <figcaption><p class="cap">${nw(p.cap)}</p><p class="on"><b>${esc(C.onLabel)}:</b> ${esc(p.on)}</p></figcaption></figure>`).join('');
document.querySelectorAll('canvas[data-map]').forEach((c) => paintMap(c, { preview: c.dataset.map === 'preview' }));

$('groups').innerHTML = C.groups.map((g, gi) => `<details${gi === 0 ? ' open' : ''}><summary>${esc(g.t)} <span class="n">${g.items.length}</span><span class="chv" aria-hidden="true">›</span></summary>
  <ul class="items">${g.items.map((it) => `<li><span class="nm">${nw(it.n)}</span><span class="when ${it.when}">${esc(it.when === 'first' ? C.first : C.later)}</span>
    <p class="d">${nw(it.d)}</p><p class="src${it.on ? '' : ' new'}"><b>${esc(it.on ? C.onLabel : C.newLabel)}</b>${it.on ? `: ${esc(it.on)}` : ''}</p></li>`).join('')}</ul></details>`).join('');

$('questions').innerHTML = C.questions.map((q) => `<li>${nw(q.q)}<ol>${q.o.map((o) => `<li>${nw(o)}</li>`).join('')}</ol></li>`).join('');
