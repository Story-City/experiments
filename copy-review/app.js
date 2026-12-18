import { PAGE, FLOWS, APP_NOW } from './words.js';

const STORE = 'copy-review-demo';
const SIZES = { s: 240, m: 296, l: 376 };
const PIN_EDGE = 70;

const $ = (s, r = document) => r.querySelector(s);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const unbracket = (t) => t.replace(/^\[|\]$/g, '');
const letter = (i) => String.fromCharCode(65 + i);
const keepLastTwo =(t) => esc(t).replace(/ (\S+)$/, '&nbsp;$1');

const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } };
const state = Object.assign({ reviewed: {}, pins: {}, before: {}, size: 'm', show: 'all', name: '' }, load());
const save = () => localStorage.setItem(STORE, JSON.stringify(state));

const captured = await (await fetch(`captured.json${window.CACHE_V || ''}`)).json();
const shotsById = Object.fromEntries(captured.shots.map((s) => [s.id, s]));

const order = [];
for (const f of FLOWS) for (const row of f.rows) for (const st of row.steps) order.push(st.shot);
const num = Object.fromEntries(order.map((id, i) => [id, `S${i + 1}`]));

const seenText = new Map();
const screens = {};
for (const id of order) {
  const lines = (shotsById[id]?.lines || [])
    .filter((l) => l.review && l.x < 96 && l.x + l.w > 4 && l.y < 98)
    .map((l) => { const x = Math.max(0, l.x), right = Math.min(100, l.x + l.w); return { ...l, x, w: right - x }; });
  const uniq = [];
  for (const l of lines) if (!uniq.some((u) => u.text === l.text)) uniq.push(l);
  const fresh = [], seen = [];
  for (const l of uniq) {
    if (seenText.has(l.text)) seen.push({ ...l, first: seenText.get(l.text) });
    else { seenText.set(l.text, id); fresh.push(l); }
  }
  screens[id] = { id, fresh, seen, all: (shotsById[id]?.lines || []).length };
}

const appOf = {};
for (const f of FLOWS) for (const row of f.rows) for (const st of row.steps) if (st.app) appOf[st.shot] = APP_NOW[st.app];

function statusOf(id) {
  const s = screens[id];
  if (s.fresh.length) return { kind: 'review', text: PAGE.status.review(s.fresh.length) };
  if (appOf[id] && !s.all) return { kind: 'app', text: PAGE.status.app };
  if (s.seen.length) return { kind: 'seen', text: PAGE.status.seen };
  return { kind: 'none', text: PAGE.status.none };
}
const toReview = order.filter((id) => screens[id].fresh.length);

function header() {
  const done = toReview.filter((id) => state.reviewed[id]).length;
  const when = new Date(captured.captured).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  return `<header class="top">
    <p class="kicker">${esc(PAGE.kicker)}</p>
    <h1>${keepLastTwo(PAGE.title)}</h1>
    <p class="ask">${keepLastTwo(PAGE.ask)}</p>
    <div class="facts">
      ${PAGE.sources.map((s) => `<a class="fact" href="${esc(s.link)}" target="_top">${esc(s.name)} <b>${esc(s.version)}</b></a>`).join('')}
      <span class="fact">${esc(PAGE.due)}</span>
      <span class="fact">${esc(PAGE.captured(when))}</span>
    </div>
    <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${toReview.length}" aria-valuenow="${done}">
      <span style="width:${toReview.length ? (done / toReview.length) * 100 : 0}%"></span>
    </div>
    <p class="progress-text">${esc(PAGE.progress(done, toReview.length))} · <i>${esc(PAGE.mock)}</i></p>
  </header>`;
}

function nav() {
  const flows = FLOWS.map((f) => {
    const ids = f.rows.flatMap((r) => r.steps.map((s) => s.shot)).filter((id) => screens[id].fresh.length);
    const d = ids.filter((id) => state.reviewed[id]).length;
    return `<li><a href="#flow-${f.id}" class="flow-link"><span>${esc(f.title)}</span><b class="${d === ids.length && ids.length ? 'is-done' : ''}">${d}/${ids.length}</b></a></li>`;
  }).join('');
  return `<h2 class="gh-title">${esc(PAGE.flowsTitle)}</h2><ol class="flow-list">${flows}</ol>`;
}

function options() {
  const pick = (key, opts, label) => `<section class="gh-block"><h2 class="gh-title">${esc(label)}</h2><div class="gh-pick${Object.keys(opts).length === 3 ? ' is-3' : ''}" role="group" aria-label="${esc(label)}">${Object.entries(opts).map(([v, t]) => `<button type="button" data-set="${key}" data-v="${v}" aria-pressed="${state[key] === v}">${esc(t)}</button>`).join('')}</div></section>`;
  return pick('size', PAGE.sizes, PAGE.sizeLabel) + pick('show', PAGE.shows, PAGE.showLabel);
}

function boxes(id) {
  const s = screens[id];
  const fresh = s.fresh.map((l, i) => `<button type="button" class="line is-new" data-line="${esc(l.text)}" style="left:${l.x}%;top:${l.y}%;width:${l.w}%;height:${l.h}%" aria-label="${esc(PAGE.composer.line)} ${letter(i)}: ${esc(unbracket(l.text))}"><span>${letter(i)}</span></button>`).join('');
  const seen = s.seen.map((l) => `<button type="button" class="line is-seen" data-line="${esc(l.text)}" style="left:${l.x}%;top:${l.y}%;width:${l.w}%;height:${l.h}%" title="${esc(PAGE.seenOn(num[l.first]))}" aria-label="${esc(PAGE.seenOn(num[l.first]))}"></button>`).join('');
  return seen + fresh;
}

function pins(id) {
  return (state.pins[id] || []).map((p, i) => `<button type="button" class="pin${p.line ? ' is-wording' : ''}" data-pin="${i}" style="left:${p.x}%;top:${p.y}%" aria-label="${esc(num[id])}·${i + 1}: ${esc(p.text)}">${i + 1}</button>`).join('');
}

function card(st) {
  const id = st.shot, st8 = statusOf(id), app = appOf[id], showBefore = app && state.before[id];
  const hidden = state.show === 'review' && st8.kind !== 'review';
  const img = showBefore
    ? `<img src="${esc(app.src)}" alt="${esc(app.caption)}"><p class="before-cap">${esc(app.caption)}</p>`
    : `<img src="img/${esc(id)}.jpg${window.CACHE_V || ''}" alt="${esc(num[id])}: ${esc(st.action)}">${boxes(id)}${pins(id)}`;
  const toggle = app ? `<div class="seg minis small" role="group"><button type="button" data-before="${id}" data-v="1" aria-pressed="${!!showBefore}">${esc(PAGE.before)}</button><button type="button" data-before="${id}" data-v="0" aria-pressed="${!showBefore}">${esc(PAGE.after)}</button></div>` : '';
  const doneBtn = st8.kind === 'review' ? `<button type="button" class="chip done-btn${state.reviewed[id] ? ' is-on' : ''}" data-done="${id}" aria-pressed="${!!state.reviewed[id]}">${esc(state.reviewed[id] ? PAGE.done : PAGE.markDone)}</button>` : '';
  return `<figure class="scr is-${st8.kind}${state.reviewed[id] ? ' is-reviewed' : ''}${hidden ? ' is-hidden' : ''}" id="${id}" data-shot="${id}">
    <figcaption><b class="num">${esc(num[id])}</b><span class="status">${esc(st8.text)}</span></figcaption>
    <div class="shot${showBefore ? ' is-before' : ''}" data-shot-area="${id}">${img}</div>
    <div class="scr-foot">${toggle}${doneBtn}</div>
  </figure>`;
}

function step(st, first) {
  const arrow = `<div class="arrow"><span>${keepLastTwo(st.action)}</span><i aria-hidden="true">›</i></div>`;
  return `${first ? `<div class="arrow is-first"><span>${keepLastTwo(st.action)}</span></div>` : arrow}${card(st)}`;
}

function flows() {
  return FLOWS.map((f) => `<section class="flow" id="flow-${f.id}">
    <h2>${keepLastTwo(f.title)}</h2>
    <p class="flow-line">${keepLastTwo(f.line)}</p>
    ${f.rows.map((r) => {
      const label = r.from ? PAGE.branchFrom(num[r.from], r.what) : r.label;
      const tail = r.next ? `<a class="continues" href="#${r.next}">${esc(PAGE.continues(num[r.next]))} ›</a>` : '';
      return `<div class="row-wrap${r.from ? ' is-branch' : ''}">${label ? `<p class="row-label">${esc(label)}</p>` : ''}<div class="row">${r.steps.map((s, i) => step(s, i === 0)).join('')}${tail}</div></div>`;
    }).join('')}
  </section>`).join('');
}

function render() {
  document.documentElement.style.setProperty('--card-w', `${SIZES[state.size] || SIZES.m}px`);
  $('#top').innerHTML = header();
  $('#nav').innerHTML = nav();
  $('#options').innerHTML = options();
  $('#flows').innerHTML = flows();
}

function closePop() { for (const p of document.querySelectorAll('.pop')) p.remove(); }

function openComposer(area, x, y, line) {
  closePop();
  const id = area.dataset.shotArea;
  const pop = document.createElement('div');
  pop.className = 'pop';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-label', PAGE.composer.comment);
  const mode = line ? 'wording' : 'comment';
  pop.innerHTML = `<div class="seg minis small" role="group">
      <button type="button" data-mode="comment" aria-pressed="${mode === 'comment'}">${esc(PAGE.composer.comment)}</button>
      <button type="button" data-mode="wording" aria-pressed="${mode === 'wording'}" ${line ? '' : 'disabled'}>${esc(PAGE.composer.wording)}</button>
    </div>
    ${line ? `<p class="pop-line"><span>${esc(PAGE.composer.line)}</span>${esc(unbracket(line))}</p><p class="pop-hint">${esc(PAGE.copyTab)}</p>` : ''}
    <input class="pop-name" type="text" placeholder="${esc(PAGE.composer.name)}" value="${esc(state.name)}" aria-label="${esc(PAGE.composer.name)}">
    <textarea rows="3" placeholder="${esc(PAGE.composer.placeholder)}" aria-label="${esc(PAGE.composer.placeholder)}">${mode === 'wording' ? esc(unbracket(line)) : ''}</textarea>
    <div class="pop-acts"><button type="button" class="chip" data-pop="cancel">${esc(PAGE.composer.cancel)}</button><button type="button" class="chip is-main" data-pop="save">${esc(PAGE.composer.save)}</button></div>`;
  place(pop, area, x, y);
  pop.dataset.mode = mode;
  pop.addEventListener('click', (e) => {
    const m = e.target.closest('button[data-mode]');
    if (m && !m.disabled) {
      pop.dataset.mode = m.dataset.mode;
      for (const b of pop.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', String(b === m));
      const ta = pop.querySelector('textarea');
      if (m.dataset.mode === 'wording' && !ta.value) ta.value = unbracket(line);
      return;
    }
    const a = e.target.closest('[data-pop]');
    if (!a) return;
    if (a.dataset.pop === 'cancel') return closePop();
    const text = pop.querySelector('textarea').value.trim();
    if (!text) return pop.querySelector('textarea').focus();
    state.name = pop.querySelector('.pop-name').value.trim();
    (state.pins[id] ||= []).push({ x, y, text, line: pop.dataset.mode === 'wording' ? line : null, name: state.name || null, at: Date.now() });
    save(); closePop(); render();
  });
  pop.querySelector('textarea').focus();
}

function openPin(area, i) {
  closePop();
  const id = area.dataset.shotArea, p = state.pins[id][i];
  const pop = document.createElement('div');
  pop.className = 'pop';
  pop.setAttribute('role', 'dialog');
  pop.innerHTML = `<p class="pop-who"><b>${esc(num[id])}·${i + 1}</b> ${esc(p.name || '')}</p>
    ${p.line ? `<p class="pop-line"><span>${esc(PAGE.composer.line)}</span>${esc(unbracket(p.line))}</p><p class="pop-line is-new"><span>${esc(PAGE.composer.wording)}</span>${esc(p.text)}</p>` : `<p class="pop-text">${esc(p.text)}</p>`}
    <div class="pop-acts"><button type="button" class="chip" data-pop="delete">${esc(PAGE.composer.remove)}</button><button type="button" class="chip is-main" data-pop="cancel">OK</button></div>`;
  place(pop, area, p.x, p.y);
  pop.addEventListener('click', (e) => {
    const a = e.target.closest('[data-pop]');
    if (!a) return;
    if (a.dataset.pop === 'delete') { state.pins[id].splice(i, 1); save(); render(); }
    closePop();
  });
}

function place(pop, area, x, y) {
  area.appendChild(pop);
  pop.style.left = x > PIN_EDGE ? 'auto' : `${x}%`;
  pop.style.right = x > PIN_EDGE ? `${100 - x}%` : 'auto';
  if (y > 60) { pop.style.bottom = `${100 - y}%`; pop.style.top = 'auto'; } else { pop.style.top = `${y}%`; pop.style.bottom = 'auto'; }
}

document.addEventListener('click', (e) => {
  if (e.target.closest('.pop')) return;
  const set = e.target.closest('[data-set]');
  if (set) { state[set.dataset.set] = set.dataset.v; save(); render(); return; }
  const bf = e.target.closest('[data-before]');
  if (bf) { closePop(); state.before[bf.dataset.before] = bf.dataset.v === '1'; save(); render(); return; }
  const dn = e.target.closest('[data-done]');
  if (dn) { state.reviewed[dn.dataset.done] = !state.reviewed[dn.dataset.done]; save(); render(); return; }
  const pin = e.target.closest('.pin');
  const area = e.target.closest('[data-shot-area]');
  if (area && pin) { openPin(area, Number(pin.dataset.pin)); return; }
  if (area && !area.classList.contains('is-before')) {
    const r = area.getBoundingClientRect();
    const x = +(((e.clientX - r.left) / r.width) * 100).toFixed(1), y = +(((e.clientY - r.top) / r.height) * 100).toFixed(1);
    const line = e.target.closest('.line');
    openComposer(area, x, y, line ? line.dataset.line : null);
    return;
  }
  closePop();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePop(); });

render();
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'center', inline: 'center' });
