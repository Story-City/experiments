// Unlocks: what a player must do to get from one chapter to the next. Shared by the Build views
// (timeline, blocks) and the map. Catalog, animated tile icons, the "+" picker, the settings form,
// and the player's screen for each unlock (used in the live phone preview and in Play).

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const CATS = {
  move: { label: 'Move', c: '#16A34A', bg: '#E6F6EC' },
  solve: { label: 'Solve', c: '#0B84E0', bg: '#E2F0FC' },
  camera: { label: 'Camera', c: '#9333EA', bg: '#F3E8FD' },
};

// live: the app can do this today (server requirement types, chapter location, photo puzzle).
export const UNLOCKS = [
  { id: 'walk', name: 'Walk there', cat: 'move', live: true, blurb: 'Opens when they reach the spot' },
  { id: 'steps', name: 'Step goal', cat: 'move', live: true, blurb: 'Opens after enough steps' },
  { id: 'compass', name: 'Compass', cat: 'move', live: false, blurb: 'Opens when they face the right way' },
  { id: 'code', name: 'Code', cat: 'solve', live: true, blurb: 'They type a word, number or date' },
  { id: 'riddle', name: 'Riddle', cat: 'solve', live: false, blurb: 'They answer a riddle' },
  { id: 'decrypt', name: 'Decrypt a photo', cat: 'camera', live: true, blurb: 'Snap things in matching colours' },
  { id: 'remix', name: 'Remix a photo', cat: 'camera', live: false, blurb: 'Snap a photo and remix it' },
];
export const byType = new Map(UNLOCKS.map((u) => [u.id, u]));
export const catOf = (type) => CATS[byType.get(type)?.cat] || CATS.solve;

const SWATCHES = ['#E53935', '#FB8C00', '#FDD835', '#43A047', '#1E88E5', '#8E24AA', '#6D4C41', '#F5F5F5'];
const DIRS = [['N', 'North'], ['E', 'East'], ['S', 'South'], ['W', 'West']];
const DIR_DEG = { N: 0, E: 90, S: 180, W: 270 };
const RADIUS = { min: 10, max: 100, step: 5 };
const STEPS = { min: 100, max: 3000, step: 100 };
const PRETEND_MS = 1300;

export function defaults(type, to) {
  switch (type) {
    case 'walk': return { type, place: (to && to.place) || '', radius: 30, home: true };
    case 'steps': return { type, steps: 300 };
    case 'compass': return { type, dir: 'N', prompt: 'Face the way the old weathervane points.' };
    case 'code': return { type, kind: 'word', answer: '', prompt: 'What’s the code?', hint: '', look: 'keys' };
    case 'riddle': return { type, riddle: '', answer: '', hint: '' };
    case 'decrypt': return { type, colours: ['#E53935', '#FDD835', '#1E88E5'], prompt: 'Find three things in these colours.' };
    case 'remix': return { type, prompt: 'Snap something old and make it new.', effects: 2 };
    default: return null;
  }
}

// What still needs filling in before the unlock works. Empty array = ready.
export function missing(u) {
  if (!u) return [];
  if (u.type === 'walk' && !u.place.trim()) return ['place'];
  if (u.type === 'code' && !u.answer.trim()) return ['answer'];
  if (u.type === 'riddle') return [!u.riddle.trim() && 'riddle', !u.answer.trim() && 'answer'].filter(Boolean);
  return [];
}

export function summary(u) {
  if (!u) return 'Straight on';
  const name = byType.get(u.type)?.name || u.type;
  switch (u.type) {
    case 'walk': return u.place ? `Walk to ${u.place}` : 'Walk there · pick a spot';
    case 'steps': return `${u.steps} steps`;
    case 'compass': return `Face ${DIRS.find((d) => d[0] === u.dir)[1]}`;
    case 'code': return u.answer ? `Code · ${u.answer}` : 'Code · add the answer';
    case 'riddle': return u.answer ? `Riddle · ${u.answer}` : 'Riddle · add it';
    case 'decrypt': return 'Decrypt · 3 colours';
    case 'remix': return `Remix · ${u.effects} effects`;
    default: return name;
  }
}

// Same type names the server uses, so the team can map these straight across.
export function serverType(u) {
  if (!u) return null;
  if (u.type === 'code') return { word: 'MATCH_TEXT', number: 'MATCH_NUMBER', date: 'MATCH_DATE' }[u.kind];
  if (u.type === 'steps') return 'REACH_STEPS';
  if (u.type === 'walk') return 'LOCATION';
  if (u.type === 'decrypt') return 'PHOTO_PUZZLE';
  return 'NEW_' + u.type.toUpperCase();
}

// Animated line icons: they move while shown in the picker, on hover, and on the seam you picked.
const GLYPH = {
  none: '<path d="M4 12h13"/><path class="a-slide" d="m13 7 5 5-5 5"/>',
  walk: '<path class="a-dash" d="M3 20c4 0 5-6 9-6s4-6 8-7" stroke-dasharray="1.5 3"/><path d="M20 3.5a2.3 2.3 0 0 0-2.3 2.3c0 1.8 2.3 4 2.3 4s2.3-2.2 2.3-4A2.3 2.3 0 0 0 20 3.5z" fill="currentColor" stroke="none"/>',
  steps: '<g class="a-stepL"><ellipse cx="8.5" cy="15" rx="2.6" ry="4"/><circle cx="8.5" cy="9" r="1"/></g><g class="a-stepR"><ellipse cx="15.5" cy="10" rx="2.6" ry="4"/><circle cx="15.5" cy="4.2" r="1"/></g>',
  compass: '<circle cx="12" cy="12" r="9"/><g class="a-needle"><path d="M12 5.5 14 12h-4z" fill="currentColor" stroke="none"/><path d="M12 18.5 10 12h4z"/></g>',
  code: '<rect x="3" y="6" width="18" height="12" rx="3"/><circle class="a-d1" cx="7.5" cy="12" r="1.3" fill="currentColor"/><circle class="a-d2" cx="10.5" cy="12" r="1.3" fill="currentColor"/><circle class="a-d3" cx="13.5" cy="12" r="1.3" fill="currentColor"/><circle class="a-d4" cx="16.5" cy="12" r="1.3" fill="currentColor"/>',
  riddle: '<g class="a-bob"><path d="M9 8.5a3 3 0 1 1 4.3 2.7c-.8.4-1.3 1.1-1.3 2v.8"/><path d="M12 17.5v.5"/></g><path d="M4 4.5 5 6M20 4.5 19 6M3 12h1.5M19.5 12H21" opacity=".6"/>',
  decrypt: '<rect class="a-p1" x="4" y="4" width="5" height="5" rx="1" fill="currentColor"/><rect class="a-p2" x="10" y="4" width="5" height="5" rx="1"/><rect class="a-p3" x="16" y="4" width="4" height="5" rx="1" fill="currentColor"/><rect class="a-p4" x="4" y="10" width="5" height="5" rx="1"/><rect class="a-p5" x="10" y="10" width="5" height="5" rx="1" fill="currentColor"/><rect class="a-p6" x="16" y="10" width="4" height="5" rx="1"/><rect x="4" y="16" width="16" height="4" rx="1"/>',
  remix: '<rect x="4" y="6" width="13" height="13" rx="2.5"/><path d="m6 16 3.5-3.5L12 15l2-2 3 3"/><g class="a-spark"><path d="M19 2.5v4M17 4.5h4"/></g>',
  chapter: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 12.5h8M8 16h5"/>',
  branch: '<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="9" r="2"/><path d="M6 8v8M6 12c0-3 3-3 6-3h4"/>',
  ending: '<path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/>',
};
export function glyph(type, size = 22) {
  return `<svg class="ug ug--${type}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPH[type] || GLYPH.none}</svg>`;
}

// Which unlock suits this join: the Shortcuts-style "suggested next step".
export function suggest(from, to) {
  if (to && to.place && from && to.place !== from.place) return 'walk';
  const said = ((from && from.lines) || []).map((l) => l.text).join(' ').toLowerCase();
  if (/\b(code|number|count|letters?|digits?)\b/.test(said)) return 'code';
  if (/\b(colou?rs?|red|yellow|blue|photo|snap)\b/.test(said)) return 'decrypt';
  if (/\b(riddle|puzzle)\b/.test(said)) return 'riddle';
  return 'steps';
}

// ---------- "+" picker (popover) ----------
let pickerEl = null;
export function closePicker() { if (pickerEl) { pickerEl.remove(); pickerEl = null; document.removeEventListener('pointerdown', outside, true); } }
function outside(e) { if (pickerEl && !pickerEl.contains(e.target) && !e.target.closest('[data-seam]')) closePicker(); }

export function openPicker({ anchor, current, from, to, onPick, onChapter, onApplyAll }) {
  closePicker();
  const sug = suggest(from, to);
  const tile = (u) => `<button class="utile ${current && current.type === u.id ? 'on' : ''}" data-pick="${u.id}" style="--uc:${CATS[u.cat].c};--ub:${CATS[u.cat].bg}">
      <span class="utile__ic">${glyph(u.id, 26)}</span><b>${u.name}</b><small>${u.blurb}</small>
      <i class="utile__tag ${u.live ? 'live' : 'idea'}">${u.live ? 'In the app' : 'New idea'}</i>${u.id === sug ? '<i class="utile__sug">Suggested</i>' : ''}</button>`;
  pickerEl = document.createElement('div');
  pickerEl.className = 'upick';
  pickerEl.setAttribute('role', 'dialog');
  pickerEl.setAttribute('aria-label', 'Add an unlock');
  pickerEl.innerHTML = `
    <div class="upick__head"><div><b>How do they get to the next chapter?</b>
      <span>${esc(from ? from.title : '')} ${from && to ? '→' : ''} ${esc(to ? to.title : '')}</span></div>
      <button class="upick__x" data-close aria-label="Close">×</button></div>
    <button class="utile utile--none ${!current ? 'on' : ''}" data-pick="none"><span class="utile__ic">${glyph('none', 22)}</span><b>Straight on</b><small>They just tap to carry on</small></button>
    ${Object.entries(CATS).map(([k, c]) => `<div class="upick__cat" style="--uc:${c.c}">${c.label}</div><div class="upick__grid">${UNLOCKS.filter((u) => u.cat === k).map(tile).join('')}</div>`).join('')}
    <div class="upick__foot">
      ${onChapter ? `<button class="ubtn" data-chapter>${glyph('chapter', 16)} Put a chapter here instead</button>` : ''}
      ${onApplyAll && current ? `<button class="ubtn" data-all>Use “${esc(byType.get(current.type).name)}” on every join</button>` : ''}
    </div>`;
  document.body.appendChild(pickerEl);
  place(pickerEl, anchor);
  pickerEl.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.close != null) { closePicker(); return; }
    if (b.dataset.chapter != null) { closePicker(); onChapter(); return; }
    if (b.dataset.all != null) { closePicker(); onApplyAll(current.type); return; }
    if (b.dataset.pick) { const t = b.dataset.pick; closePicker(); onPick(t === 'none' ? null : t); }
  });
  pickerEl.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closePicker(); anchor.focus?.(); } });
  setTimeout(() => document.addEventListener('pointerdown', outside, true), 0);
  (pickerEl.querySelector('.utile.on') || pickerEl.querySelector('.utile')).focus();
}

function place(el, anchor) {
  const r = anchor.getBoundingClientRect();
  const W = window.innerWidth; const H = window.innerHeight;
  const w = Math.min(el.offsetWidth, W - 16); const h = el.offsetHeight;
  let x = r.left + r.width / 2 - w / 2; x = Math.max(8, Math.min(W - w - 8, x));
  let y = r.bottom + 10; if (y + h > H - 8) y = Math.max(8, r.top - h - 10);
  el.style.left = x + 'px'; el.style.top = y + 'px';
}

// ---------- settings form ----------
const field = (label, body, note) => `<label class="uf"><span class="uf__l">${label}</span>${body}${note ? `<span class="uf__n">${note}</span>` : ''}</label>`;
const chips = (name, val, opts) => `<span class="uchips" role="group">${opts.map(([v, l]) => `<button type="button" class="uchip" data-set="${name}" data-val="${v}" aria-pressed="${String(v) === String(val)}">${l}</button>`).join('')}</span>`;

export function settingsHTML(u) {
  const need = new Set(missing(u));
  const inp = (k, ph, extra = '') => `<input class="ui ${need.has(k) ? 'need' : ''}" data-k="${k}" value="${esc(u[k])}" placeholder="${ph}" ${extra}>`;
  switch (u.type) {
    case 'walk': return field('Where do they walk to?', inp('place', 'e.g. The bandstand'), 'On the real tool you drop a pin on the map.')
      + field(`How close counts? <b data-out="radius">${u.radius} m</b>`, `<input type="range" class="ur" data-k="radius" min="${RADIUS.min}" max="${RADIUS.max}" step="${RADIUS.step}" value="${u.radius}">`)
      + `<label class="ucheck"><input type="checkbox" data-k="home" ${u.home ? 'checked' : ''}> Let them play from home too</label>`;
    case 'steps': return field(`How many steps? <b data-out="steps">${u.steps}</b>`, `<input type="range" class="ur" data-k="steps" min="${STEPS.min}" max="${STEPS.max}" step="${STEPS.step}" value="${u.steps}">`, `About ${Math.round(u.steps * 0.75)} m of walking.`);
    case 'compass': return field('Which way must they face?', chips('dir', u.dir, DIRS.map(([v, l]) => [v, l])))
      + field('What does the story say?', `<textarea class="ui" data-k="prompt" rows="2">${esc(u.prompt)}</textarea>`);
    case 'code': return field('What kind of answer?', chips('kind', u.kind, [['word', 'Word'], ['number', 'Number'], ['date', 'Date']]))
      + field('The answer', u.kind === 'date' ? `<input class="ui ${need.has('answer') ? 'need' : ''}" type="date" data-k="answer" value="${esc(u.answer)}">` : inp('answer', u.kind === 'number' ? 'e.g. 12' : 'e.g. EMBER', u.kind === 'number' ? 'inputmode="numeric"' : ''))
      + field('What they’re asked', inp('prompt', 'What’s the code?'))
      + field('Hint if they’re stuck', inp('hint', 'Optional'))
      + field('Keypad look', chips('look', u.look, [['keys', 'Keys'], ['dials', 'Dials']]));
    case 'riddle': return field('The riddle', `<textarea class="ui ${need.has('riddle') ? 'need' : ''}" data-k="riddle" rows="3" placeholder="I have keys but open no locks…">${esc(u.riddle)}</textarea>`)
      + field('The answer', inp('answer', 'e.g. A piano')) + field('Hint if they’re stuck', inp('hint', 'Optional'));
    case 'decrypt': return field('Colours to find', `<span class="uswatches">${u.colours.map((c, i) => `<span class="uswatch-pick" data-slot="${i}">${SWATCHES.map((s) => `<button type="button" class="usw" data-ci="${i}" data-col="${s}" style="--sw:${s}" aria-pressed="${s === c}" aria-label="Colour ${s}"></button>`).join('')}</span>`).join('')}</span>`, 'One row per colour.')
      + field('What they’re asked', inp('prompt', 'Find three things in these colours.'));
    case 'remix': return field('What they’re asked', inp('prompt', 'Snap something old and make it new.'))
      + field(`Effects before it saves <b data-out="effects">${u.effects}</b>`, `<input type="range" class="ur" data-k="effects" min="1" max="4" step="1" value="${u.effects}">`);
    default: return '';
  }
}

// onChange(patch, {rerender}) — inputs update live; chips and swatches redraw the form.
export function bindSettings(el, u, onChange) {
  el.addEventListener('input', (e) => {
    const t = e.target; const k = t.dataset.k; if (!k) return;
    let v = t.type === 'checkbox' ? t.checked : t.value;
    if (t.type === 'range') { v = Number(v); const o = el.querySelector(`[data-out="${k}"]`); if (o) o.textContent = k === 'radius' ? v + ' m' : v; }
    if (k === 'answer' && u.kind === 'word') v = v.toUpperCase().replace(/[^A-Z]/g, '');
    if (k === 'answer' && u.kind === 'number') v = v.replace(/\D/g, '');
    if ((k === 'answer' && u.kind !== 'date') && t.value !== v) t.value = v;
    t.classList.toggle('need', typeof v === 'string' && !v.trim() && ['place', 'answer', 'riddle'].includes(k));
    onChange({ [k]: v }, { key: k });
  });
  el.addEventListener('click', (e) => {
    const c = e.target.closest('[data-set]');
    if (c) { const patch = { [c.dataset.set]: c.dataset.val }; if (c.dataset.set === 'kind') patch.answer = ''; onChange(patch, { rerender: true }); return; }
    const s = e.target.closest('.usw');
    if (s) { const cols = [...u.colours]; cols[Number(s.dataset.ci)] = s.dataset.col; onChange({ colours: cols }, { rerender: true }); }
  });
}

// ---------- the player's screen for an unlock ----------
const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const KEYS_NUM = '1234567890'.split('');
const SCENE = '<svg class="pscene" viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" fill="#2b2160"/><circle cx="88" cy="30" r="14" fill="#FDD835"/><path d="M0 92 30 64l22 18 24-26 44 36v28H0z" fill="#3c8f6e"/><path d="M0 104 40 84l30 14 50-20v42H0z" fill="#1f5e4a"/><g fill="#FFB74D"><rect x="52" y="44" width="14" height="20" rx="3"/><path d="M54 44h10l-2-6h-6z"/></g><circle cx="59" cy="54" r="4" fill="#FFF3C4"/></svg>';

function answerTarget(u) {
  if (u.kind === 'date' && u.answer) { const [y, m, d] = u.answer.split('-'); return d + m + y; }
  return (u.answer || '').toUpperCase();
}

export function unlockScreenHTML(u, st = {}) {
  const meta = byType.get(u.type);
  const cat = catOf(u.type);
  const solved = st.solved;
  const head = `<div class="pu__head" style="--uc:${cat.c}"><span class="pu__ic">${glyph(u.type, 18)}</span>${esc(meta.name)}</div>`;
  if (solved) return `${head}<div class="pu__done"><div class="pu__burst"><svg viewBox="0 0 24 24" width="54" height="54" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m7.5 12 3 3 6-6.5"/></svg></div><b>Unlocked!</b><button class="pbtn pbtn--go" data-continue>Carry on</button></div>`;
  switch (u.type) {
    case 'walk': return `${head}<p class="pu__say">Head to <b>${esc(u.place || 'the next spot')}</b>.</p>
      <div class="pu__map ${st.moving ? 'go' : ''}"><svg viewBox="0 0 200 150" aria-hidden="true"><defs><linearGradient id="trail" x1="0" x2="1"><stop offset="0" stop-color="#FDD835"/><stop offset="1" stop-color="#4ADE80"/></linearGradient></defs>
        <path d="M0 40h200M0 100h200M60 0v150M140 0v150" stroke="#2f2763" stroke-width="10"/>
        <path class="trail" d="M30 125 C 60 120, 70 60, 100 70 S 150 40, 168 30" stroke="url(#trail)" stroke-width="4" stroke-dasharray="1 8" stroke-linecap="round" fill="none"/>
        <circle cx="168" cy="30" r="${8 + u.radius / 6}" fill="#4ADE8022" stroke="#4ADE80" stroke-width="1.5"/>
        <circle class="me" r="7" fill="#009EFF" stroke="#fff" stroke-width="2.5"><animateMotion dur="1.2s" fill="freeze" begin="indefinite" path="M30 125 C 60 120, 70 60, 100 70 S 150 40, 168 30"/></circle></svg>
        <span class="pu__dist">${st.moving ? 'Almost there…' : `About ${u.radius < 40 ? 240 : 180} m · within ${u.radius} m counts`}</span></div>
      <button class="pbtn pbtn--go" data-pretend>Pretend I’m there</button>${u.home ? '<button class="plink" data-pretend>Can’t get there? Play from home</button>' : ''}`;
    case 'steps': {
      const n = st.count || 0; const p = Math.min(1, n / u.steps);
      return `${head}<p class="pu__say">Walk <b>${u.steps}</b> steps to wake the next chapter.</p>
        <div class="pu__ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" stroke="#2f2763" stroke-width="10" fill="none"/><circle cx="60" cy="60" r="50" stroke="#4ADE80" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="${Math.round(p * 314)} 314" transform="rotate(-90 60 60)"/></svg><b>${n}</b><span>of ${u.steps}</span></div>
        <button class="pbtn pbtn--go" data-pretend>Pretend to walk</button>`;
    }
    case 'compass': return `${head}<p class="pu__say">${esc(u.prompt)}</p>
      <div class="pu__compass"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="#241b46" stroke="#3b3172" stroke-width="3"/>${DIRS.map(([d], i) => `<text x="${60 + 40 * Math.sin(i * Math.PI / 2)}" y="${65 - 40 * Math.cos(i * Math.PI / 2)}" text-anchor="middle" fill="${d === u.dir ? '#4ADE80' : '#8f86c0'}" font-size="13" font-weight="700">${d}</text>`).join('')}<g class="needle" style="transform:rotate(${st.turned ? DIR_DEG[u.dir] : DIR_DEG[u.dir] + 140}deg)"><path d="M60 22 66 60H54z" fill="#009EFF"/><path d="M60 98 54 60h12z" fill="#6b62a3"/></g></svg></div>
      <button class="pbtn pbtn--go" data-pretend>Pretend to turn</button>`;
    case 'code': {
      const target = answerTarget(u);
      const len = Math.max(target.length, u.kind === 'date' ? 8 : 4);
      const typed = st.typed || '';
      const isNum = u.kind !== 'word';
      const boxes = `<div class="pu__boxes ${st.wrong ? 'shake' : ''} ${u.kind === 'date' ? 'date' : ''}">${Array.from({ length: len }, (_, i) => `<span class="${i === typed.length ? 'cur' : ''}">${esc(typed[i] || '')}</span>`).join('')}</div>`;
      const pad = u.look === 'dials'
        ? `<div class="pu__dials">${Array.from({ length: len }, (_, i) => `<span class="dial"><button data-dial="${i}" data-dir="1" aria-label="Up">▲</button><b>${esc((st.dials || [])[i] || (isNum ? '0' : 'A'))}</b><button data-dial="${i}" data-dir="-1" aria-label="Down">▼</button></span>`).join('')}</div><button class="pbtn pbtn--go" data-try>Try it</button>`
        : `<div class="pu__keys ${isNum ? 'num' : ''}">${(isNum ? ['12345', '67890'] : KEY_ROWS).map((r) => `<div class="pu__krow">${[...r].map((k) => `<button data-key="${k}">${k}</button>`).join('')}</div>`).join('')}<div class="pu__krow"><button data-key="del" class="wide" aria-label="Delete">⌫</button><button data-key="ok" class="wide go">Try it</button></div></div>`;
      return `${head}<p class="pu__say">${esc(u.prompt || 'What’s the code?')}</p>${u.look === 'dials' ? '' : boxes}${pad}
        ${st.wrong ? `<p class="pu__wrong">Not quite.${u.hint ? ` <button class="plink" data-hint>Need a hint?</button>` : ''}</p>` : ''}${st.hint ? `<p class="pu__hint">${esc(u.hint)}</p>` : ''}
        ${!target ? '<p class="pu__note">No answer set yet, so anything works for now.</p>' : ''}`;
    }
    case 'riddle': return `${head}<div class="pu__card">${esc(u.riddle || 'Your riddle shows here.')}</div>
      <input class="pu__in ${st.wrong ? 'shake' : ''}" data-riddle placeholder="Your answer" value="${esc(st.typed || '')}" aria-label="Your answer"><button class="pbtn pbtn--go" data-try>Check</button>
      ${st.wrong ? `<p class="pu__wrong">Not quite.${u.hint ? ' <button class="plink" data-hint>Need a hint?</button>' : ''}</p>` : ''}${st.hint ? `<p class="pu__hint">${esc(u.hint)}</p>` : ''}`;
    case 'decrypt': {
      const got = st.got || [];
      return `${head}<p class="pu__say">${esc(u.prompt)}</p>
        <div class="pu__photo">${SCENE}<div class="pu__pix">${Array.from({ length: 36 }, (_, i) => `<i class="${got.includes(Math.floor((i % 6) / 2)) ? 'clear' : ''}" style="--d:${(i * 37) % 9}"></i>`).join('')}</div></div>
        <div class="pu__sw">${u.colours.map((c, i) => `<button data-snap="${i}" style="--sw:${c}" class="${got.includes(i) ? 'got' : ''}" aria-label="Snap colour ${i + 1}">${got.includes(i) ? '✓' : ''}</button>`).join('')}</div>
        <p class="pu__note">Tap a colour to pretend you snapped it.</p>`;
    }
    case 'remix': {
      const fx = st.fx || [];
      const filt = fx.map((f) => ({ mix: 'hue-rotate(120deg)', shape: 'contrast(1.6) saturate(1.4)', wreck: 'invert(.85)' }[f])).join(' ');
      return `${head}<p class="pu__say">${esc(u.prompt)}</p>
        <div class="pu__photo ${fx.includes('shape') ? 'round' : ''}" style="filter:${filt}">${SCENE}</div>
        <div class="pu__fx">${[['mix', 'Mix it'], ['shape', 'Shape it'], ['wreck', 'Wreck it']].map(([k, l]) => `<button data-fx="${k}" aria-pressed="${fx.includes(k)}">${l}</button>`).join('')}</div>
        <button class="pbtn pbtn--go" data-save ${fx.length >= Math.min(u.effects, 3) ? '' : 'disabled'}>${fx.length >= Math.min(u.effects, 3) ? 'Save it' : `${Math.min(u.effects, 3) - fx.length} more to go`}</button>`;
    }
    default: return head;
  }
}

// Makes an unlock screen work. render() redraws with the new state; onDone() = "Carry on".
export function bindUnlockScreen(el, u, st, render, onDone) {
  el.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const isNum = u.kind !== 'word';
    const target = u.type === 'code' ? answerTarget(u) : '';
    const len = Math.max(target.length, u.kind === 'date' ? 8 : 4);
    const check = (val) => {
      const ok = u.type === 'code' ? (!target || val.toUpperCase() === target) : (!u.answer || val.trim().toLowerCase() === u.answer.trim().toLowerCase());
      if (ok) { st.solved = true; st.wrong = false; } else { st.wrong = true; }
      render();
    };
    if (b.dataset.continue != null) { onDone(); return; }
    if (b.dataset.hint != null) { st.hint = true; render(); return; }
    if (b.dataset.pretend != null) {
      if (u.type === 'walk') { st.moving = true; render(); el.querySelector('animateMotion')?.beginElement(); setTimeout(() => { st.solved = true; render(); }, PRETEND_MS); }
      if (u.type === 'steps') {
        const t0 = performance.now();
        const tick = (t) => { const p = Math.min(1, (t - t0) / PRETEND_MS); st.count = Math.round(p * u.steps); if (p >= 1) st.solved = true; render(); if (p < 1 && el.isConnected) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      }
      if (u.type === 'compass') { st.turned = true; render(); setTimeout(() => { st.solved = true; render(); }, PRETEND_MS * 0.8); }
      return;
    }
    if (b.dataset.key) {
      const k = b.dataset.key; st.wrong = false;
      if (k === 'del') st.typed = (st.typed || '').slice(0, -1);
      else if (k === 'ok') { check(st.typed || ''); return; } else if ((st.typed || '').length < len) st.typed = (st.typed || '') + k;
      render(); return;
    }
    if (b.dataset.dial) {
      const set = isNum ? KEYS_NUM.slice(-1).concat(KEYS_NUM.slice(0, -1)) : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
      st.dials = st.dials || Array.from({ length: len }, () => set[0]);
      const i = Number(b.dataset.dial); const at = set.indexOf(st.dials[i]);
      st.dials[i] = set[(at + Number(b.dataset.dir) + set.length) % set.length]; st.wrong = false; render(); return;
    }
    if (b.dataset.try != null) {
      if (u.type === 'riddle') { st.typed = el.querySelector('[data-riddle]').value; check(st.typed); }
      else check((st.dials || []).join(''));
      return;
    }
    if (b.dataset.snap) { st.got = [...new Set([...(st.got || []), Number(b.dataset.snap)])]; if (st.got.length >= u.colours.length) setTimeout(() => { st.solved = true; render(); }, 700); render(); return; }
    if (b.dataset.fx) { const f = b.dataset.fx; st.fx = (st.fx || []).includes(f) ? st.fx.filter((x) => x !== f) : [...(st.fx || []), f]; render(); return; }
    if (b.dataset.save != null) { st.solved = true; render(); }
  };
  el.onkeydown = (e) => { if (e.key === 'Enter' && e.target.matches('[data-riddle]')) { e.preventDefault(); el.querySelector('[data-try]').click(); } };
}

// ---------- pop-up editor (used on the map) ----------
let edEl = null;
export function closeEditor() { if (edEl) { edEl.remove(); edEl = null; document.removeEventListener('pointerdown', edOutside, true); } }
function edOutside(e) { if (edEl && !edEl.contains(e.target) && !e.target.closest('.upick, .mseam')) closeEditor(); }

// onChange(patch, opts) must apply the patch to `unlock` (so the host can keep undo).
export function openEditor({ anchor, unlock, from, to, onChange, onChangeType, onRemove }) {
  closeEditor(); closePicker();
  const st = {};
  edEl = document.createElement('div');
  edEl.className = 'ued'; edEl.setAttribute('role', 'dialog'); edEl.setAttribute('aria-label', 'Edit unlock');
  const drawPhone = () => {
    const pu = edEl.querySelector('.pu');
    pu.innerHTML = unlockScreenHTML(unlock, st);
    bindUnlockScreen(pu, unlock, st, drawPhone, () => { Object.keys(st).forEach((k) => delete st[k]); drawPhone(); });
  };
  const draw = () => {
    const meta = byType.get(unlock.type); const cat = catOf(unlock.type);
    edEl.innerHTML = `<div class="ued__h" style="--uc:${cat.c};--ub:${cat.bg}"><span class="ued__ic">${glyph(unlock.type, 18)}</span><div><b>${meta.name}</b><span>${esc(from ? from.title : '')} → ${esc(to ? to.title : '')}</span></div><button class="upick__x" data-x aria-label="Close">×</button></div>
      <div class="ued__b"><div class="ued__form">${settingsHTML(unlock)}</div><div class="ued__ph"><div class="phone phone--sm"><div class="phone__screen"><div class="pu"></div></div></div><span class="ued__cap">What the player sees. Try it.</span></div></div>
      <div class="ued__f"><button class="ubtn" data-type>Change</button><button class="ubtn" data-rm>Remove</button><span class="ued__sp"></span><span class="ued__dev">${meta.live ? 'In the app' : 'New idea'} · ${serverType(unlock)}</span><button class="ubtn ubtn--go" data-x>Done</button></div>`;
    bindSettings(edEl.querySelector('.ued__form'), unlock, (patch, o) => {
      onChange(patch, o); Object.keys(st).forEach((k) => delete st[k]);
      if (o.rerender) draw(); else drawPhone();
    });
    drawPhone();
  };
  draw();
  document.body.appendChild(edEl);
  place(edEl, anchor);
  edEl.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.x != null) closeEditor();
    else if (b.dataset.type != null) onChangeType(b);
    else if (b.dataset.rm != null) { closeEditor(); onRemove(); }
  });
  edEl.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeEditor(); } });
  setTimeout(() => document.addEventListener('pointerdown', edOutside, true), 0);
  const first = edEl.querySelector('.ui.need') || edEl.querySelector('.ui, .uchip, .ur');
  first?.focus();
}
