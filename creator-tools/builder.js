// Build tab: make a story out of blocks, with an unlock on every join between chapters (like a
// transition between clips in a video editor) and a live phone preview. Two layouts:
//   timeline: chapters as clips left to right, a "+" on every join, a shelf of unlocks to drag in.
//   blocks:   chapters stacked top to bottom like building blocks, unlocks snap into the gaps.
const V = window.CACHE_V || '';
const U = await import(`./unlocks.js${V}`);

const SAVE_KEY = 'ct-build-v1';
const UNDO_MAX = 80;
const COALESCE_MS = 1500;
const CW = 176; const CH = 128; const GAP = 128; const RGAP = 56; const PAD = 40;
const CONFETTI = 16;
const LINE_STAGGER_MS = 220;

const EXAMPLE = {
  title: 'The Lost Lantern',
  chapters: [
    { id: 'c1', title: 'A note on the bench', place: 'Park gate', start: true, end: false,
      lines: [{ who: '', text: 'A folded note is tucked under the bench.' }, { who: 'Pip', text: 'Lamplighter here! My lantern rolled off somewhere in this park.' }, { who: 'Pip', text: 'Help me find it before the sun goes down?' }],
      links: [{ label: 'Let’s go', to: 'c2', unlock: null }] },
    { id: 'c2', title: 'The old oak', place: 'Big oak tree', start: false, end: false,
      lines: [{ who: '', text: 'Someone has carved letters into the bark.' }, { who: 'Pip', text: 'Ribbons on the left path, footprints on the right. Which way?' }],
      links: [{ label: 'Follow the ribbons', to: 'c3', unlock: null }, { label: 'Follow the footprints', to: 'c4', unlock: null }] },
    { id: 'c3', title: 'Ribbon trail', place: 'Flower beds', start: false, end: false,
      lines: [{ who: 'Pip', text: 'Red, yellow, blue… these ribbons are a colour code!' }],
      links: [{ label: '', to: 'c5', unlock: null }] },
    { id: 'c4', title: 'Muddy footprints', place: 'Pond bridge', start: false, end: false,
      lines: [{ who: '', text: 'The footprints stop at the bridge.' }, { who: 'Pip', text: 'Count the planks. That number opens the gate.' }],
      links: [{ label: '', to: 'c5', unlock: null }] },
    { id: 'c5', title: 'The lantern', place: 'Bandstand', start: false, end: true,
      lines: [{ who: 'Pip', text: 'You found it! Look how it glows.' }, { who: '', text: 'The park lights flicker on, one by one.' }],
      links: [] },
  ],
};
const BLANK = { title: 'Untitled story', chapters: [{ id: 'c1', title: 'Chapter 1', place: '', start: true, end: false, lines: [], links: [] }] };

const STEPS = [
  { id: 'name', label: 'Name it', tip: 'Give your story a name at the top.' },
  { id: 'write', label: 'Write 3 chapters', tip: 'Write a few lines in at least three chapters.' },
  { id: 'unlock', label: 'Add an unlock', tip: 'Tap a + between two chapters and pick what the player must do.' },
  { id: 'end', label: 'Add an ending', tip: 'Mark a chapter as an ending so the story can finish.' },
  { id: 'play', label: 'Play it', tip: 'Play it on the phone, all the way to an ending.' },
];

export function createBuilder(root, ctx) {
  const { icon, esc, toast } = ctx;
  let layout = 'timeline';
  let story = load();
  let sel = null; // { kind: 'chapter', id } | { kind: 'seam', from, li }
  let undo = []; let redo = []; let lastKey = null; let lastT = 0;
  let played = !!story._played;
  let doneBefore = null;
  const forkTab = new Map();

  root.innerHTML = `
    <div class="bd">
      <div class="bd__main">
        <div class="bd__top">
          <input class="bd__title" id="bTitle" aria-label="Story name" maxlength="60">
          <select class="bd__start" id="bStart" aria-label="Start from"><option value="">Start from…</option><option value="example">Example: The Lost Lantern</option><option value="blank">A blank story</option></select>
          <span class="bd__sp"></span>
          <button class="iconbtn" id="bUndo" aria-label="Undo" title="Undo (⌘Z)">${icon('undo')}</button>
          <button class="iconbtn" id="bRedo" aria-label="Redo" title="Redo (⇧⌘Z)">${icon('redo')}</button>
          <button class="btn" id="bMap" title="See this story on the map">${icon('map', 15)} Map</button>
          <button class="btn btn--fill" id="bPlay">${icon('play', 14)} Play</button>
        </div>
        <div class="guide" id="bGuide" role="list" aria-label="Steps"></div>
        <div class="bd__body" id="bBody"></div>
      </div>
      <aside class="bd__phone" id="bPhone" aria-label="Live preview">
        <div class="pv__head"><b>Live preview</b><span id="pvWhat"></span><button class="iconbtn sm" id="pvRestart" aria-label="Play from the start" title="Play from the start">${icon('restart', 15)}</button><button class="iconbtn sm pv__close" id="pvClose" aria-label="Close preview">${icon('close', 15)}</button></div>
        <div class="phone"><div class="phone__bar"><span>9:41</span><span class="phone__isl"></span><span>●●●</span></div><div class="phone__screen" id="pvScreen"></div></div>
        <p class="pv__note" id="pvNote"></p>
      </aside>
      <button class="pv__fab" id="pvFab">${icon('eye', 16)} Preview</button>
    </div>`;
  const $ = (s) => root.querySelector(s);
  const body = $('#bBody'); const screen = $('#pvScreen');

  // ---------- story data ----------
  function load() {
    try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && s.chapters && s.chapters.length) return s; } catch (e) { /* storage unavailable */ }
    return structuredClone(EXAMPLE);
  }
  function save() { story._played = played; try { localStorage.setItem(SAVE_KEY, JSON.stringify(story)); } catch (e) { /* storage unavailable */ } }
  const byId = (id) => story.chapters.find((c) => c.id === id);
  const startCh = () => story.chapters.find((c) => c.start) || story.chapters[0];
  const newId = () => { let n = story.chapters.length + 1; while (byId('c' + n)) n++; return 'c' + n; };
  const linkOf = (s) => byId(s.from)?.links[s.li];
  const chTitle = (c) => c ? (c.title || 'Untitled chapter') : '';

  function commit(label, fn, key) {
    const now = Date.now();
    if (!(key && key === lastKey && now - lastT < COALESCE_MS)) {
      undo.push({ label, s: JSON.stringify(story) }); if (undo.length > UNDO_MAX) undo.shift(); redo = [];
    }
    lastKey = key || null; lastT = now;
    fn(); save();
  }
  function restore(json) { story = JSON.parse(json); if (sel && sel.kind === 'chapter' && !byId(sel.id)) sel = null; if (sel && sel.kind === 'seam' && !linkOf(sel)) sel = null; renderAll(); }
  function doUndo() { const u = undo.pop(); if (!u) return toast('Nothing to undo.'); redo.push({ label: u.label, s: JSON.stringify(story) }); restore(u.s); save(); toast('Undone: ' + u.label); }
  function doRedo() { const r = redo.pop(); if (!r) return toast('Nothing to redo.'); undo.push({ label: r.label, s: JSON.stringify(story) }); restore(r.s); save(); toast('Redone: ' + r.label); }

  function makeChapter(extra = {}) {
    const id = newId();
    const c = { id, title: 'Chapter ' + id.slice(1), place: '', start: false, end: false, lines: [], links: [], ...extra };
    story.chapters.push(c); return c;
  }
  function setUnlock(s, type) {
    const k = linkOf(s); const from = byId(s.from); const to = byId(k.to);
    const name = type ? U.byType.get(type).name : 'Straight on';
    commit(`${name} between ${chTitle(from)} and ${chTitle(to)}`, () => {
      k.unlock = type ? (k.unlock && k.unlock.type === type ? k.unlock : U.defaults(type, to)) : null;
    });
    sel = { kind: 'seam', from: s.from, li: s.li };
    renderAll(); pop(s);
    if (type) { const m = U.missing(k.unlock); if (m.length) setTimeout(() => root.querySelector(`.insp [data-k="${m[0]}"], .blk.on [data-k="${m[0]}"]`)?.focus(), 30); }
  }
  function applyAll(type) {
    let n = 0;
    commit(`${U.byType.get(type).name} on every join`, () => {
      for (const c of story.chapters) for (const k of c.links) if (k.to && !k.unlock) { k.unlock = U.defaults(type, byId(k.to)); n++; }
    });
    renderAll(); toast(n ? `Added to ${n} more ${n === 1 ? 'join' : 'joins'}.` : 'Every join already has an unlock.', n ? { action: 'Undo', fn: doUndo } : {});
  }
  function insertChapter(s) {
    const k = linkOf(s); const from = byId(s.from); let made;
    commit(`New chapter after ${chTitle(from)}`, () => {
      made = makeChapter({ place: '' });
      made.links.push({ label: '', to: k.to, unlock: null });
      k.to = made.id;
    });
    sel = { kind: 'chapter', id: made.id }; renderAll(); focusTitle();
  }
  function appendChapter(fromId, asEnding) {
    const from = byId(fromId); let made;
    commit(`New chapter after ${chTitle(from)}`, () => {
      made = makeChapter(asEnding ? { end: true, title: 'The end' } : {});
      from.links.push({ label: from.links.length ? 'New choice' : '', to: made.id, unlock: null });
      if (from.end) from.end = false;
    });
    sel = { kind: 'chapter', id: made.id }; renderAll(); focusTitle();
  }
  function addBranch(fromId) {
    const from = byId(fromId); let made;
    commit(`New choice in ${chTitle(from)}`, () => {
      if (from.links.length === 1 && !from.links[0].label) from.links[0].label = 'Choice 1';
      made = makeChapter();
      from.links.push({ label: 'Choice ' + (from.links.length + 1), to: made.id, unlock: null });
      from.end = false;
    });
    forkTab.set(fromId, from.links.length - 1);
    sel = { kind: 'chapter', id: made.id }; renderAll(); focusTitle();
    toast('New choice added. Name it in the chapter it comes from.');
  }
  function deleteChapter(id) {
    const c = byId(id); if (!c) return;
    if (story.chapters.length === 1) return toast('A story needs at least one chapter.');
    commit(`Deleted ${chTitle(c)}`, () => {
      const onward = c.links.length === 1 ? c.links[0].to : null;
      for (const o of story.chapters) for (const k of o.links) if (k.to === id) k.to = onward;
      for (const o of story.chapters) o.links = o.links.filter((k) => k.to);
      story.chapters = story.chapters.filter((x) => x.id !== id);
      if (c.start) story.chapters[0].start = true;
    });
    sel = null; renderAll(); toast(`Deleted “${chTitle(c)}”.`, { action: 'Undo', fn: doUndo });
  }
  function markEnding(id) {
    const c = byId(id); if (!c) return;
    commit(`${chTitle(c)} is an ending`, () => { c.end = true; });
    sel = { kind: 'chapter', id }; renderAll();
  }

  // ---------- guide ----------
  function stepDone() {
    return {
      name: !!story.title.trim() && story.title !== BLANK.title,
      write: story.chapters.filter((c) => c.lines.some((l) => l.text.trim())).length >= 3,
      unlock: story.chapters.some((c) => c.links.some((k) => k.unlock)),
      end: story.chapters.some((c) => c.end),
      play: played,
    };
  }
  function renderGuide() {
    const d = stepDone();
    const cur = STEPS.find((s) => !d[s.id]);
    const n = STEPS.filter((s) => d[s.id]).length;
    $('#bGuide').innerHTML = `<span class="guide__bar" style="--p:${n / STEPS.length}"><i></i></span>
      ${STEPS.map((s, i) => `<span class="gstep ${d[s.id] ? 'done' : ''} ${cur && cur.id === s.id ? 'cur' : ''}" role="listitem" data-step="${s.id}"><b>${d[s.id] ? '✓' : i + 1}</b>${s.label}</span>`).join('')}
      <span class="guide__tip">${cur ? `${esc(cur.tip)} <button class="link" data-show="${cur.id}">Show me</button>` : '<b>Ready to try with friends.</b> Every step done.'}</span>`;
    if (doneBefore) {
      for (const s of STEPS) if (d[s.id] && !doneBefore[s.id]) {
        const el = $(`.gstep[data-step="${s.id}"]`); el.classList.add('pop'); confetti(el);
        toast(s.id === 'unlock' ? 'Nice! Your first unlock is in.' : `Done: ${s.label}.`);
      }
    }
    doneBefore = d;
  }
  function confetti(el) {
    const r = el.getBoundingClientRect();
    const cols = ['#009EFF', '#4ADE80', '#FDD835', '#C084FC', '#FB7185'];
    for (let i = 0; i < CONFETTI; i++) {
      const p = document.createElement('i'); p.className = 'confetti';
      const a = (i / CONFETTI) * Math.PI * 2; const dist = 30 + (i % 3) * 14;
      p.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;--dx:${Math.cos(a) * dist}px;--dy:${Math.sin(a) * dist}px;background:${cols[i % cols.length]}`;
      document.body.appendChild(p); setTimeout(() => p.remove(), 900);
    }
  }
  function showMe(id) {
    if (id === 'name') { $('#bTitle').focus(); $('#bTitle').select(); return; }
    if (id === 'write') { const c = story.chapters.find((x) => !x.lines.some((l) => l.text.trim())) || story.chapters[story.chapters.length - 1]; select({ kind: 'chapter', id: c.id }); return; }
    if (id === 'unlock') {
      const b = body.querySelector('[data-seam].is-empty');
      if (!b) return toast('Add a second chapter first: there’s nothing to join yet.');
      b.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' });
      b.classList.add('pulse'); setTimeout(() => { b.classList.remove('pulse'); b.click(); }, 700);
      return;
    }
    if (id === 'end') { const c = story.chapters.find((x) => !x.links.length) || story.chapters[story.chapters.length - 1]; select({ kind: 'chapter', id: c.id }); setTimeout(() => root.querySelector('[data-tog="end"]')?.classList.add('pulse'), 60); return; }
    if (id === 'play') playFrom(startCh().id);
  }

  // ---------- timeline layout ----------
  function graph() {
    const s = startCh(); const back = new Set(); const row = new Map(); const col = new Map(); let maxRow = 0;
    const onStack = new Set();
    const visit = (id, c, r) => {
      if (row.has(id)) return;
      row.set(id, r); col.set(id, c); onStack.add(id);
      byId(id).links.forEach((k, i) => {
        if (!k.to || !byId(k.to)) return;
        if (onStack.has(k.to)) { back.add(id + '>' + i); return; }
        if (row.has(k.to)) return;
        visit(k.to, c + 1, i === 0 ? r : ++maxRow);
      });
      onStack.delete(id);
    };
    if (s) visit(s.id, 0, 0);
    for (let n = 0; n < story.chapters.length; n++) {
      let moved = false;
      for (const c of story.chapters) {
        if (!col.has(c.id)) continue;
        c.links.forEach((k, i) => { if (k.to && col.has(k.to) && !back.has(c.id + '>' + i) && col.get(k.to) < col.get(c.id) + 1) { col.set(k.to, col.get(c.id) + 1); moved = true; } });
      }
      if (!moved) break;
    }
    const lost = story.chapters.filter((c) => !row.has(c.id));
    if (lost.length) { maxRow++; lost.forEach((c, i) => { row.set(c.id, maxRow); col.set(c.id, i); }); }
    return { row, col, back, lost: new Set(lost.map((c) => c.id)), lostRow: lost.length ? maxRow : -1, rows: maxRow + 1 };
  }

  const bez = (p0, p1, p2, p3, t) => { const u = 1 - t; return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3; };

  function seamHTML(c, i, k, x, y) {
    const u = k.unlock; const cat = u ? U.catOf(u.type) : null; const on = sel && sel.kind === 'seam' && sel.from === c.id && sel.li === i;
    const need = U.missing(u).length;
    const tip = u ? U.summary(u) : `Add an unlock: ${chTitle(c)} → ${chTitle(byId(k.to))}`;
    return `<button class="seam ${u ? 'full' : 'is-empty'} ${on ? 'on' : ''}" data-seam="${c.id}:${i}" style="left:${x}px;top:${y}px;${cat ? `--uc:${cat.c};--ub:${cat.bg}` : ''}" aria-label="${esc(tip)}" title="${esc(tip)}">
      ${u ? `${U.glyph(u.type, 16)}<span>${esc(U.summary(u))}</span>${need ? '<i class="need" aria-label="Needs filling in"></i>' : ''}` : icon('plus', 15)}</button>`;
  }

  function clipHTML(c, x, y, g) {
    const on = sel && sel.kind === 'chapter' && sel.id === c.id;
    const first = c.lines.find((l) => l.text.trim());
    const kinds = c.lines.length ? `<span class="clip__n">${c.lines.length} ${c.lines.length === 1 ? 'line' : 'lines'}</span>` : '<span class="clip__n is-empty">Empty</span>';
    return `<div class="clip ${on ? 'on' : ''} ${g.lost.has(c.id) ? 'lost' : ''}" data-ch="${c.id}" tabindex="0" role="button" aria-label="Chapter: ${esc(chTitle(c))}" style="left:${x}px;top:${y}px">
      <div class="clip__band">${c.start ? `<span class="tag">${icon('play', 10)} Start</span>` : ''}${c.end ? `<span class="tag end">${icon('flag', 10)} Ending</span>` : ''}<span class="clip__place">${c.place ? icon('pin', 11) + ' ' + esc(c.place) : ''}</span></div>
      <b class="clip__t">${esc(chTitle(c))}</b>
      <p class="clip__l">${first ? (first.who ? `<em>${esc(first.who)}:</em> ` : '') + esc(first.text) : '<span class="muted">Tap to write this chapter</span>'}</p>
      <div class="clip__f">${kinds}${!c.end ? `<button class="clip__fork" data-fork="${c.id}" title="Add a choice that goes somewhere else" aria-label="Add a choice">${U.glyph('branch', 14)}</button>` : ''}</div>
    </div>`;
  }

  function renderTimeline() {
    const g = graph();
    const pos = new Map();
    for (const c of story.chapters) pos.set(c.id, { x: PAD + g.col.get(c.id) * (CW + GAP), y: PAD + 18 + g.row.get(c.id) * (CH + RGAP) });
    let W = 0; let H = 0;
    for (const p of pos.values()) { W = Math.max(W, p.x + CW + GAP + PAD); H = Math.max(H, p.y + CH + PAD); }
    const paths = []; const seams = []; const labels = []; const ghosts = [];
    for (const c of story.chapters) {
      const a = pos.get(c.id);
      c.links.forEach((k, i) => {
        if (!k.to || !pos.has(k.to)) return;
        const b = pos.get(k.to);
        const x1 = a.x + CW; const y1 = a.y + CH / 2; const x2 = b.x; const y2 = b.y + CH / 2;
        const isBack = g.back.has(c.id + '>' + i) || x2 <= x1;
        let d; let mx; let my; let lx; let ly;
        if (isBack) {
          const top = Math.min(a.y, b.y) - 26;
          const sx = a.x + CW / 2; const ex = b.x + CW / 2;
          d = `M${sx},${a.y} C${sx},${top} ${ex},${top} ${ex},${b.y}`;
          mx = (sx + ex) / 2; my = bez(a.y, top, top, b.y, 0.5); lx = mx; ly = my - 16;
        } else {
          const dx = Math.max(40, (x2 - x1) / 2);
          d = `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`;
          const t = y1 === y2 ? 0.5 : 0.62;
          mx = bez(x1, x1 + dx, x2 - dx, x2, t); my = bez(y1, y1, y2, y2, t);
          lx = x2 - 8; ly = y2 - 10;
        }
        const u = k.unlock;
        paths.push(`<path class="tl-link ${isBack ? 'back' : ''} ${u ? 'full' : ''}" d="${d}" ${u ? `stroke="${U.catOf(u.type).c}"` : ''}/>`);
        seams.push(seamHTML(c, i, k, mx, my));
        if (c.links.length > 1 && k.label) labels.push(`<span class="tl-label ${isBack ? 'mid' : ''}" style="left:${lx}px;top:${ly}px">${esc(k.label.length > 22 ? k.label.slice(0, 21) + '…' : k.label)}</span>`);
      });
      if (!c.links.length && !c.end) {
        const gx = a.x + CW + GAP; ghosts.push(`<button class="clip ghost" data-append="${c.id}" style="left:${gx}px;top:${a.y}px">${icon('plus', 18)}<b>Next chapter</b><span>or drop a chapter here</span></button>`);
        paths.push(`<path class="tl-link ghostline" d="M${a.x + CW},${a.y + CH / 2} H${gx}"/>`);
        W = Math.max(W, gx + CW + PAD);
      }
    }
    const lostLbl = g.lostRow >= 0 ? `<span class="tl-lost" style="left:${PAD}px;top:${PAD + g.lostRow * (CH + RGAP)}px">Not linked yet: pick these in another chapter’s choices</span>` : '';
    body.innerHTML = `
      <div class="tl" id="tl"><div class="tl__world" style="width:${W}px;height:${H}px">
        <svg class="tl__svg" width="${W}" height="${H}">${paths.join('')}</svg>
        ${story.chapters.map((c) => clipHTML(c, pos.get(c.id).x, pos.get(c.id).y, g)).join('')}${ghosts.join('')}${labels.join('')}${seams.join('')}${lostLbl}
      </div></div>
      <div class="bd__lower">
        <div class="shelf" id="shelf"><div class="shelf__h"><b>Unlocks</b><span>Drag onto a + or tap one</span></div>
          <div class="shelf__grid">${U.UNLOCKS.map((u) => `<button class="stile" data-drag="${u.id}" style="--uc:${U.CATS[u.cat].c};--ub:${U.CATS[u.cat].bg}" title="${esc(u.blurb)}">${U.glyph(u.id, 20)}<span>${u.name}</span>${u.live ? '' : '<i>idea</i>'}</button>`).join('')}
            <button class="stile stile--ch" data-drag="chapter" title="Drop on a + to put a new chapter there">${U.glyph('chapter', 20)}<span>Chapter</span></button></div></div>
        <div class="insp" id="insp">${inspectorHTML()}</div>
      </div>`;
    bindInspector();
    const tl = $('#tl');
    tl.scrollLeft = scrollMem.x; tl.scrollTop = scrollMem.y;
    tl.addEventListener('scroll', () => { scrollMem.x = tl.scrollLeft; scrollMem.y = tl.scrollTop; });
  }
  const scrollMem = { x: 0, y: 0 };

  // ---------- inspector (timeline) ----------
  function chapterForm(c) {
    const targets = (k) => `<option value="">Nowhere yet</option>${story.chapters.filter((o) => o.id !== c.id).map((o) => `<option value="${o.id}" ${k.to === o.id ? 'selected' : ''}>${esc(chTitle(o))}</option>`).join('')}`;
    const comesFrom = story.chapters.filter((o) => o.links.some((k) => k.to === c.id));
    return `
      <div class="insp__h"><span class="insp__kind">${U.glyph('chapter', 15)} Chapter</span>
        <span class="uchips"><button class="uchip" data-tog="start" aria-pressed="${!!c.start}">Start</button><button class="uchip" data-tog="end" aria-pressed="${!!c.end}">Ending</button></span>
        <button class="iconbtn sm" data-del-ch="${c.id}" aria-label="Delete chapter" title="Delete chapter">${icon('trash', 15)}</button></div>
      <label class="uf"><span class="uf__l">Chapter name</span><input class="ui" data-ch-k="title" value="${esc(c.title)}" maxlength="60"></label>
      <label class="uf"><span class="uf__l">Where it happens</span><input class="ui" data-ch-k="place" value="${esc(c.place)}" placeholder="e.g. Park gate"></label>
      <div class="uf"><span class="uf__l">What happens <small>one bubble per line</small></span>
        <div class="lines">${c.lines.map((l, i) => `<div class="line"><input class="ui who" data-line="${i}" data-lk="who" value="${esc(l.who)}" placeholder="Narrator" aria-label="Who says it"><textarea class="ui" rows="1" data-line="${i}" data-lk="text" placeholder="Write a line" aria-label="Line">${esc(l.text)}</textarea><button class="iconbtn sm" data-del-line="${i}" aria-label="Delete line">${icon('close', 13)}</button></div>`).join('')}</div>
        <span class="addrow"><button class="ubtn" data-add-line="">+ Narrator line</button><button class="ubtn" data-add-line="${esc(lastWho(c))}">+ ${esc(lastWho(c))} says</button></span></div>
      ${c.end ? '' : `<div class="uf"><span class="uf__l">Choices <small>${c.links.length > 1 ? 'the buttons they tap' : 'one way on: they just tap to carry on'}</small></span>
        ${c.links.map((k, i) => `<div class="crow2">${c.links.length > 1 ? `<input class="ui" data-link="${i}" value="${esc(k.label)}" placeholder="What they tap" aria-label="Choice wording">` : '<span class="muted small">Carry on</span>'}${icon('arrow', 14)}<select class="ui" data-link-to="${i}" aria-label="Where it goes">${targets(k)}</select>
          <button class="seamchip ${k.unlock ? 'full' : ''}" data-seam="${c.id}:${i}" ${k.unlock ? `style="--uc:${U.catOf(k.unlock.type).c};--ub:${U.catOf(k.unlock.type).bg}"` : ''}>${k.unlock ? U.glyph(k.unlock.type, 14) + esc(U.summary(k.unlock)) : '+ Unlock'}</button></div>`).join('')}
        <button class="ubtn" data-fork="${c.id}">${U.glyph('branch', 14)} Add a choice</button></div>`}
      ${comesFrom.length || c.start ? '' : '<p class="small warn">Nothing leads here yet. Pick this chapter in another chapter’s choices.</p>'}`;
  }
  const lastWho = (c) => [...c.lines].reverse().find((l) => l.who)?.who || story.chapters.flatMap((x) => x.lines).find((l) => l.who)?.who || 'Guide';

  function seamForm(s) {
    const k = linkOf(s); const from = byId(s.from); const to = byId(k.to); const u = k.unlock;
    const meta = u && U.byType.get(u.type);
    return `
      <div class="insp__h"><span class="insp__kind">${U.glyph(u ? u.type : 'none', 15)} ${u ? esc(meta.name) : 'Straight on'}</span>
        <span class="insp__path">${esc(chTitle(from))} → ${esc(chTitle(to))}</span>
        <button class="ubtn" data-change="${s.from}:${s.li}">Change</button></div>
      ${u ? `<div class="insp__form" id="uform">${U.settingsHTML(u)}</div>
        <div class="insp__foot"><button class="ubtn" data-all="${u.type}">Use on every empty join</button><button class="ubtn" data-remove>Remove unlock</button>
        <span class="insp__dev" title="What this is called in the app's data">${meta.live ? 'In the app' : 'New idea'} · ${U.serverType(u)}</span></div>`
    : `<p class="small muted">The player just taps to carry on. Pick an unlock to make them do something first.</p><div class="insp__quick">${U.UNLOCKS.map((x) => `<button class="stile" data-quick="${x.id}" style="--uc:${U.CATS[x.cat].c};--ub:${U.CATS[x.cat].bg}">${U.glyph(x.id, 18)}<span>${x.name}</span></button>`).join('')}</div>`}`;
  }

  function inspectorHTML() {
    if (sel && sel.kind === 'chapter' && byId(sel.id)) return chapterForm(byId(sel.id));
    if (sel && sel.kind === 'seam' && linkOf(sel)) return seamForm(sel);
    return `<div class="insp__empty">${U.glyph('chapter', 28)}<b>Tap a chapter to write it, or a + to add an unlock.</b><span>Everything you change shows on the phone straight away.</span></div>`;
  }

  function bindInspector() {
    const ins = $('#insp'); if (!ins) return;
    if (sel && sel.kind === 'seam') {
      const k = linkOf(sel); const f = ins.querySelector('#uform');
      if (k && k.unlock && f) U.bindSettings(f, k.unlock, (patch, o) => updateUnlock(sel, patch, o));
    }
  }

  function updateUnlock(s, patch, o = {}) {
    const k = linkOf(s);
    commit(`Changed ${U.byType.get(k.unlock.type).name}`, () => Object.assign(k.unlock, patch), 'u:' + s.from + s.li + (o.key || ''));
    if (o.rerender) { renderAll(); return; }
    root.querySelectorAll(`[data-seam="${s.from}:${s.li}"]`).forEach((b) => {
      const sp = b.querySelector('span'); if (sp) sp.textContent = U.summary(k.unlock);
      const needEl = b.querySelector('.need'); const need = U.missing(k.unlock).length;
      if (need && !needEl && b.classList.contains('seam')) b.insertAdjacentHTML('beforeend', '<i class="need"></i>'); if (!need && needEl) needEl.remove();
    });
    renderGuide(); showUnlock(s, true);
  }

  function updateChapter(c, fn, key) {
    commit(`Edited ${chTitle(c)}`, fn, key);
    if (layout === 'timeline') {
      const el = body.querySelector(`.clip[data-ch="${c.id}"]`);
      if (el) { el.querySelector('.clip__t').textContent = chTitle(c); }
      const first = c.lines.find((l) => l.text.trim()); const p = el && el.querySelector('.clip__l');
      if (p) p.innerHTML = first ? (first.who ? `<em>${esc(first.who)}:</em> ` : '') + esc(first.text) : '<span class="muted">Tap to write this chapter</span>';
      const pl = el && el.querySelector('.clip__place'); if (pl) pl.innerHTML = c.place ? icon('pin', 11) + ' ' + esc(c.place) : '';
    } else {
      const sum = body.querySelector(`.blk[data-ch="${c.id}"] .blk__sum`); if (sum) sum.textContent = chTitle(c);
    }
    renderGuide(); showChapter(c.id, { live: true });
  }

  // ---------- blocks layout ----------
  function renderBlocks() {
    const seen = new Set(); const out = [];
    const walk = (id, depth) => {
      const c = byId(id); if (!c) return;
      if (seen.has(id)) { out.push(`<div class="blk blk--jump">${icon('undo', 14)} Goes back to <button class="link" data-goto="${id}">${esc(chTitle(c))}</button></div>`); return; }
      seen.add(id);
      out.push(blockHTML(c));
      if (c.end) { out.push('<div class="blk blk--cap">The end</div>'); return; }
      if (!c.links.length) { out.push(`<button class="bslot bslot--after" data-append="${c.id}">${icon('plus', 15)} Next chapter <span>or drop a chapter or ending here</span></button>`); return; }
      let i = 0;
      if (c.links.length > 1) {
        i = Math.min(forkTab.get(c.id) || 0, c.links.length - 1);
        out.push(`<div class="fork" role="tablist" aria-label="Choices in ${esc(chTitle(c))}"><span class="fork__l">${U.glyph('branch', 14)} They choose</span>${c.links.map((k, j) => `<button role="tab" class="fork__t" aria-selected="${j === i}" data-fork-tab="${c.id}:${j}">${esc(k.label || 'Choice ' + (j + 1))}</button>`).join('')}<button class="fork__add" data-fork="${c.id}" aria-label="Add a choice">+</button></div>`);
      }
      const k = c.links[i];
      out.push(slotHTML(c, i, k));
      if (k.to) walk(k.to, depth + 1); else out.push('<div class="blk blk--jump">This choice doesn’t go anywhere yet.</div>');
    };
    walk(startCh().id, 0);
    const reach = new Set([startCh().id]); const q = [startCh().id];
    while (q.length) for (const k of byId(q.shift()).links) if (k.to && byId(k.to) && !reach.has(k.to)) { reach.add(k.to); q.push(k.to); }
    const lost = story.chapters.filter((c) => !reach.has(c.id));
    body.innerHTML = `
      <div class="bk">
        <div class="pal" id="pal">
          <div class="pal__h">Story blocks</div>
          <button class="pblk" data-drag="chapter">${U.glyph('chapter', 18)} Chapter</button>
          <button class="pblk" data-drag="branch">${U.glyph('branch', 18)} Choice</button>
          <button class="pblk" data-drag="ending">${U.glyph('ending', 18)} Ending</button>
          ${Object.entries(U.CATS).map(([key, cat]) => `<div class="pal__h" style="color:${cat.c}">${cat.label}</div>${U.UNLOCKS.filter((u) => u.cat === key).map((u) => `<button class="pblk pblk--u" data-drag="${u.id}" style="--uc:${cat.c};--ub:${cat.bg}" title="${esc(u.blurb)}">${U.glyph(u.id, 18)} ${u.name}${u.live ? '' : '<i>idea</i>'}</button>`).join('')}`).join('')}
          <p class="pal__note">Drag a block into the story, or tap a gap and pick.</p>
        </div>
        <div class="stack" id="stack">${out.join('')}
          ${lost.length ? `<div class="stack__lost"><b>Not linked yet</b>${lost.map((c) => blockHTML(c)).join('')}</div>` : ''}</div>
      </div>`;
    const st = $('#stack'); st.scrollTop = scrollMem.y; st.addEventListener('scroll', () => { scrollMem.y = st.scrollTop; });
    const f = body.querySelector('.bslot.on .uform');
    if (f && sel && sel.kind === 'seam') { const k = linkOf(sel); if (k && k.unlock) U.bindSettings(f, k.unlock, (patch, o) => updateUnlock(sel, patch, o)); }
  }

  function blockHTML(c) {
    const on = sel && sel.kind === 'chapter' && sel.id === c.id;
    return `<div class="blk ${on ? 'on' : ''} ${c.start ? 'is-start' : ''}" data-ch="${c.id}" tabindex="0">
      <div class="blk__head">${U.glyph(c.end ? 'ending' : 'chapter', 16)}<b class="blk__sum">${esc(chTitle(c))}</b>${c.place ? `<span class="blk__place">${icon('pin', 11)} ${esc(c.place)}</span>` : ''}
        ${c.start ? '<span class="tag">Start</span>' : ''}${c.end ? '<span class="tag end">Ending</span>' : ''}</div>
      ${on ? `<div class="blk__edit">${chapterForm(c)}</div>` : `<div class="blk__lines">${c.lines.slice(0, 2).map((l) => `<span>${l.who ? `<em>${esc(l.who)}:</em> ` : ''}${esc(l.text)}</span>`).join('') || '<span class="muted">Tap to write this chapter</span>'}${c.lines.length > 2 ? `<span class="muted">+ ${c.lines.length - 2} more</span>` : ''}</div>`}
    </div>`;
  }

  function slotHTML(c, i, k) {
    const u = k.unlock; const on = sel && sel.kind === 'seam' && sel.from === c.id && sel.li === i;
    const to = byId(k.to);
    if (!u) return `<button class="bslot is-empty ${on ? 'on' : ''}" data-seam="${c.id}:${i}" aria-label="Add an unlock between ${esc(chTitle(c))} and ${esc(chTitle(to))}">${icon('plus', 15)} <span>Add an unlock</span><small>or drop one here</small></button>`;
    const cat = U.catOf(u.type); const need = U.missing(u).length;
    return `<div class="bslot full ${on ? 'on' : ''}" style="--uc:${cat.c};--ub:${cat.bg}">
      <button class="bslot__row" data-seam="${c.id}:${i}" data-open="1">${U.glyph(u.type, 18)}<b>${esc(U.byType.get(u.type).name)}</b><span>${esc(U.summary(u))}</span>${need ? '<i class="need" aria-label="Needs filling in"></i>' : ''}</button>
      ${on ? `<div class="uform">${U.settingsHTML(u)}</div><div class="bslot__foot"><button class="ubtn" data-change="${c.id}:${i}">Change</button><button class="ubtn" data-all="${u.type}">Use on every empty join</button><button class="ubtn" data-remove>Remove</button></div>` : ''}
    </div>`;
  }

  // ---------- live phone ----------
  let phone = { mode: 'chapter', id: null, seam: null, st: {}, playing: false };
  // live: redraw after an edit (no line animation, keeps play state). play: the player moved here.
  function showChapter(id, opts = {}) {
    phone = { mode: 'chapter', id, seam: null, st: {}, playing: opts.play || (opts.live && phone.playing) };
    drawPhone(!opts.live);
  }
  function showUnlock(s, live) {
    phone = { mode: 'unlock', id: null, seam: { ...s }, st: {}, playing: phone.playing && live };
    drawPhone(false);
  }
  function playFrom(id) { phone = { mode: 'chapter', id, seam: null, st: {}, playing: true }; drawPhone(true); openSheet(); }

  function drawPhone(animate) {
    const what = $('#pvWhat'); const note = $('#pvNote');
    if (phone.mode === 'unlock') {
      const k = linkOf(phone.seam);
      if (!k || !k.unlock) { showChapter(k ? k.to : startCh().id); return; }
      what.textContent = U.byType.get(k.unlock.type).name;
      screen.innerHTML = `<div class="pu">${U.unlockScreenHTML(k.unlock, phone.st)}</div>`;
      U.bindUnlockScreen(screen.querySelector('.pu'), k.unlock, phone.st, () => drawPhone(false), () => { showChapter(k.to, { play: true }); hilite(k.to); });
      note.textContent = 'Try it here. Nothing is saved.';
      return;
    }
    const c = byId(phone.id) || startCh();
    what.textContent = chTitle(c);
    note.textContent = phone.playing ? 'Playing. Tap the buttons like a player would.' : 'Tap a button to keep playing from here.';
    const avatar = (who) => `<i class="pav" style="--h:${[...who].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 360}">${esc(who[0] || '?')}</i>`;
    const lines = c.lines.filter((l) => l.text.trim()).map((l, i) => l.who
      ? `<div class="pc ${animate ? 'in' : ''}" style="--i:${i}">${avatar(l.who)}<div><small>${esc(l.who)}</small><p>${esc(l.text)}</p></div></div>`
      : `<p class="pn ${animate ? 'in' : ''}" style="--i:${i}">${esc(l.text)}</p>`).join('') || '<p class="pn muted">No lines yet. Write some on the left.</p>';
    const btns = c.end
      ? `<div class="pend"><b>The end</b><span>${story.chapters.filter((x) => x.end).length > 1 ? `Ending ${story.chapters.filter((x) => x.end).indexOf(c) + 1} of ${story.chapters.filter((x) => x.end).length}` : 'You finished the story'}</span><button class="pbtn pbtn--go" data-again>Play again</button></div>`
      : c.links.map((k, i) => `<button class="pbtn ${c.links.length === 1 ? 'pbtn--go' : ''}" data-li="${i}">${k.unlock ? `<span class="pbtn__u">${U.glyph(k.unlock.type, 14)}</span>` : ''}${esc(c.links.length === 1 ? (k.label || 'Carry on') : (k.label || 'Choice ' + (i + 1)))}</button>`).join('') || '<p class="pn muted">No way on yet.</p>';
    screen.innerHTML = `<div class="pch"><div class="pch__top">${c.place ? `<span class="pplace">${icon('pin', 12)} ${esc(c.place)}</span>` : ''}<h3>${esc(chTitle(c))}</h3></div>
      <div class="pch__lines">${lines}</div><div class="pch__btns" style="--n:${c.lines.length}">${btns}</div></div>`;
    if (c.end && phone.playing && !played) { played = true; save(); renderGuide(); }
    screen.querySelector('.pch').onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.again != null) { playFrom(startCh().id); hilite(startCh().id); return; }
      const k = c.links[Number(b.dataset.li)]; if (!k) return;
      phone.playing = true;
      if (!k.to) { screen.innerHTML = '<div class="pch"><p class="pn">This choice doesn’t go anywhere yet.</p></div>'; return; }
      if (k.unlock) { phone = { mode: 'unlock', seam: { from: c.id, li: Number(b.dataset.li) }, st: {}, playing: true }; drawPhone(false); hilite(null, phone.seam); }
      else { showChapter(k.to, { play: true }); hilite(k.to); }
    };
  }
  function hilite(id, s) {
    body.querySelectorAll('.playing').forEach((e) => e.classList.remove('playing'));
    const el = id ? body.querySelector(`[data-ch="${id}"]`) : body.querySelector(`[data-seam="${s.from}:${s.li}"]`);
    if (el) { el.classList.add('playing'); el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); }
  }
  function openSheet() { if (matchMedia('(max-width: 860px)').matches) root.querySelector('.bd').classList.add('pv-open'); }

  // ---------- selection + events ----------
  function select(s) {
    sel = s; U.closePicker();
    renderAll();
    if (s && s.kind === 'chapter') showChapter(s.id);
    else if (s && s.kind === 'seam') { const k = linkOf(s); if (k && k.unlock) showUnlock(s); else showChapter(s.from); }
  }
  function focusTitle() { setTimeout(() => { const i = root.querySelector('[data-ch-k="title"]'); if (i) { i.focus(); i.select(); } }, 30); }
  function pop(s) { const el = body.querySelector(`.seam[data-seam="${s.from}:${s.li}"], .bslot[data-seam="${s.from}:${s.li}"], .bslot.full.on`); if (el) { el.classList.add('snap'); setTimeout(() => el.classList.remove('snap'), 500); } }

  function openSeamPicker(s, anchor) {
    const k = linkOf(s); if (!k) return;
    sel = { kind: 'seam', from: s.from, li: s.li };
    markSel();
    U.openPicker({
      anchor, current: k.unlock, from: byId(s.from), to: byId(k.to),
      onPick: (type) => { setUnlock(s, type); if (type) showUnlock(s); else showChapter(s.from); },
      onChapter: () => insertChapter(s),
      onApplyAll: (type) => applyAll(type),
    });
  }
  function markSel() {
    body.querySelectorAll('.on').forEach((e) => { if (e.matches('.seam, .clip, .bslot')) e.classList.remove('on'); });
    if (sel && sel.kind === 'seam') body.querySelectorAll(`[data-seam="${sel.from}:${sel.li}"]`).forEach((e) => (e.closest('.bslot') || e).classList.add('on'));
  }

  root.addEventListener('click', (e) => {
    if (drag && drag.moved) return;
    const t = e.target;
    const b = t.closest('button, [data-ch]'); if (!b || !root.contains(b)) return;
    const seamKey = (v) => { const [from, li] = v.split(':'); return { kind: 'seam', from, li: Number(li) }; };
    if (b.id === 'bUndo') return doUndo();
    if (b.id === 'bRedo') return doRedo();
    if (b.id === 'bPlay') { playFrom(startCh().id); hilite(startCh().id); return; }
    if (b.id === 'pvRestart') { playFrom(startCh().id); hilite(startCh().id); return; }
    if (b.id === 'pvFab') { root.querySelector('.bd').classList.add('pv-open'); drawPhone(false); return; }
    if (b.id === 'pvClose') { root.querySelector('.bd').classList.remove('pv-open'); return; }
    if (b.id === 'bMap') { ctx.buildToMap(toMapStory()); return; }
    if (b.dataset.show) return showMe(b.dataset.show);
    if (b.dataset.fork) return addBranch(b.dataset.fork);
    if (b.dataset.append) return appendChapter(b.dataset.append);
    if (b.dataset.goto) return select({ kind: 'chapter', id: b.dataset.goto });
    if (b.dataset.forkTab) { const s = seamKey(b.dataset.forkTab); forkTab.set(s.from, s.li); renderAll(); return; }
    if (b.dataset.change) { openSeamPicker(seamKey(b.dataset.change), b); return; }
    if (b.dataset.all) return applyAll(b.dataset.all);
    if (b.dataset.remove != null && sel && sel.kind === 'seam') { setUnlock(sel, null); showChapter(sel.from); return; }
    if (b.dataset.quick && sel && sel.kind === 'seam') { setUnlock(sel, b.dataset.quick); showUnlock(sel); return; }
    if (b.dataset.drag && !b.closest('.uform')) {
      if (sel && sel.kind === 'seam' && U.byType.has(b.dataset.drag)) { setUnlock(sel, b.dataset.drag); showUnlock(sel); return; }
      if (sel && sel.kind === 'seam' && b.dataset.drag === 'chapter') { insertChapter(sel); return; }
      toast(U.byType.has(b.dataset.drag) ? 'Drag it onto a + between two chapters, or tap a + first.' : 'Drag it into the story.');
      return;
    }
    if (b.dataset.seam) {
      const s = seamKey(b.dataset.seam); const k = linkOf(s);
      if (b.classList.contains('seamchip')) { select(s); return; }
      if (k.unlock && !(sel && sel.kind === 'seam' && sel.from === s.from && sel.li === s.li)) { select(s); return; }
      openSeamPicker(s, b); return;
    }
    if (b.dataset.tog && sel && sel.kind === 'chapter') {
      const c = byId(sel.id); const key = b.dataset.tog;
      commit(`${chTitle(c)}: ${key} ${c[key] ? 'off' : 'on'}`, () => {
        if (key === 'start') { story.chapters.forEach((x) => { x.start = false; }); c.start = true; }
        else c.end = !c.end;
      });
      renderAll(); showChapter(c.id); return;
    }
    if (b.dataset.delCh) return deleteChapter(b.dataset.delCh);
    if (b.dataset.addLine != null && sel && sel.kind === 'chapter') {
      const c = byId(sel.id);
      commit(`New line in ${chTitle(c)}`, () => c.lines.push({ who: b.dataset.addLine, text: '' }));
      renderAll(); showChapter(c.id);
      setTimeout(() => { const all = root.querySelectorAll('[data-lk="text"]'); all[all.length - 1]?.focus(); }, 20);
      return;
    }
    if (b.dataset.delLine != null && sel && sel.kind === 'chapter') {
      const c = byId(sel.id); commit(`Deleted a line in ${chTitle(c)}`, () => c.lines.splice(Number(b.dataset.delLine), 1));
      renderAll(); showChapter(c.id); return;
    }
    if (b.dataset.ch && !t.closest('input, textarea, select, button')) {
      if (sel && sel.kind === 'chapter' && sel.id === b.dataset.ch) { if (layout === 'blocks') return; showChapter(b.dataset.ch); return; }
      select({ kind: 'chapter', id: b.dataset.ch });
    }
  });
  root.addEventListener('keydown', (e) => {
    const t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t.matches('.clip[data-ch], .blk[data-ch]')) { e.preventDefault(); select({ kind: 'chapter', id: t.dataset.ch }); }
  });
  root.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'bTitle') { commit('Renamed the story', () => { story.title = t.value; }, 'title'); renderGuide(); return; }
    if (!sel || sel.kind !== 'chapter') return;
    const c = byId(sel.id); if (!c) return;
    if (t.dataset.chK) updateChapter(c, () => { c[t.dataset.chK] = t.value; }, 'ch:' + c.id + t.dataset.chK);
    else if (t.dataset.line != null) {
      updateChapter(c, () => { c.lines[Number(t.dataset.line)][t.dataset.lk] = t.value; }, 'ln:' + c.id + t.dataset.line + t.dataset.lk);
      if (t.tagName === 'TEXTAREA') grow(t);
    } else if (t.dataset.link != null) updateChapter(c, () => { c.links[Number(t.dataset.link)].label = t.value; }, 'lk:' + c.id + t.dataset.link);
  });
  root.addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'bStart') {
      const pickd = t.value; t.value = ''; if (!pickd) return;
      commit(pickd === 'blank' ? 'Started a blank story' : 'Opened the example', () => { story = structuredClone(pickd === 'blank' ? BLANK : EXAMPLE); played = false; });
      sel = null; doneBefore = null; renderAll(); showChapter(startCh().id);
      toast(pickd === 'blank' ? 'Blank story. Follow the steps at the top.' : 'Example opened.', { action: 'Undo', fn: doUndo });
      return;
    }
    if (t.dataset.linkTo != null && sel && sel.kind === 'chapter') {
      const c = byId(sel.id); const k = c.links[Number(t.dataset.linkTo)];
      commit(t.value ? `Choice in ${chTitle(c)} now goes to ${chTitle(byId(t.value))}` : `Removed a choice from ${chTitle(c)}`, () => {
        if (t.value) k.to = t.value; else c.links.splice(Number(t.dataset.linkTo), 1);
      });
      renderAll(); showChapter(c.id);
    }
  });
  const grow = (t) => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
  document.addEventListener('keydown', (e) => {
    if (root.closest('[hidden]') || root.hidden) return;
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === 'z' && !e.target.closest('input, textarea')) { e.preventDefault(); if (e.shiftKey) doRedo(); else doUndo(); }
    if (e.key === 'Escape' && !e.target.closest('input, textarea')) { if (document.querySelector('.upick')) U.closePicker(); else if (sel) { sel = null; renderAll(); } }
  });

  // ---------- drag from the shelf / palette ----------
  let drag = null;
  const DRAG_START_PX = 6;
  root.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-drag]'); if (!b || e.button !== 0) return;
    drag = { type: b.dataset.drag, x: e.clientX, y: e.clientY, moved: false, src: b, ghost: null, over: null };
    b.setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < DRAG_START_PX) return;
    if (!drag.moved) {
      drag.moved = true; root.classList.add('dragging', 'drag-' + (U.byType.has(drag.type) ? 'unlock' : drag.type));
      drag.ghost = drag.src.cloneNode(true); drag.ghost.classList.add('dragghost'); document.body.appendChild(drag.ghost);
    }
    drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
    drag.ghost.hidden = true; const under = document.elementFromPoint(e.clientX, e.clientY); drag.ghost.hidden = false;
    const target = dropTarget(under);
    if (drag.over !== target) { drag.over?.classList.remove('dropover'); target?.classList.add('dropover'); drag.over = target; }
  });
  const endDrag = (e) => {
    if (!drag) return;
    const d = drag;
    root.classList.remove('dragging', 'drag-unlock', 'drag-chapter', 'drag-branch', 'drag-ending');
    d.ghost?.remove(); d.over?.classList.remove('dropover');
    if (d.moved && e.type === 'pointerup' && d.over) drop(d.type, d.over);
    setTimeout(() => { drag = null; }, 0);
  };
  root.addEventListener('pointerup', endDrag);
  root.addEventListener('pointercancel', endDrag);

  function dropTarget(el) {
    if (!el || !drag) return null;
    const isUnlock = U.byType.has(drag.type);
    if (isUnlock) return el.closest('[data-seam]:not(.seamchip)');
    if (drag.type === 'chapter') return el.closest('[data-seam]:not(.seamchip), [data-append]');
    if (drag.type === 'ending') return el.closest('[data-append], .clip[data-ch], .blk[data-ch]');
    if (drag.type === 'branch') return el.closest('.clip[data-ch], .blk[data-ch]');
    return null;
  }
  function drop(type, el) {
    const sk = el.dataset.seam; const seam = sk ? { kind: 'seam', from: sk.split(':')[0], li: Number(sk.split(':')[1]) } : null;
    if (U.byType.has(type) && seam) { setUnlock(seam, type); showUnlock(seam); return; }
    if (type === 'chapter' && seam) return insertChapter(seam);
    if (type === 'chapter' && el.dataset.append) return appendChapter(el.dataset.append);
    if (type === 'ending' && el.dataset.append) return appendChapter(el.dataset.append, true);
    if (type === 'ending' && el.dataset.ch) { const c = byId(el.dataset.ch); if (c.links.length) return toast('That chapter still has choices. Drop the ending after its last chapter.'); return markEnding(c.id); }
    if (type === 'branch' && el.dataset.ch) { if (byId(el.dataset.ch).end) return toast('Endings can’t have choices.'); return addBranch(el.dataset.ch); }
  }

  // ---------- map hand-off ----------
  function toMapStory() {
    return {
      id: 'script', title: story.title, lang: ['en'], note: 'Made in the Build tab.',
      chapters: story.chapters.map((c) => ({
        id: c.id, name: c.title, start: !!c.start, end: !!c.end, loc: !!c.place, place: c.place, audio: 0, video: 0, image: 0, chat: c.lines.filter((l) => l.who).length,
        text: c.lines.map((l) => (l.who ? l.who + ': ' : '') + l.text).join(' '),
        blocks: c.lines.map((l) => (l.who ? { kind: 'chat', who: l.who, text: l.text } : { kind: 'text', text: l.text })),
        choices: c.links.map((k) => ({ label: k.label || 'Carry on', to: k.to, needs: U.serverType(k.unlock), unlock: k.unlock })),
      })),
    };
  }

  function renderAll() {
    $('#bTitle').value = story.title;
    root.querySelector('.bd').className = `bd bd--${layout}`;
    if (layout === 'timeline') renderTimeline(); else renderBlocks();
    renderGuide(); markSel();
    root.querySelectorAll('textarea[data-lk]').forEach(grow);
    $('#bUndo').disabled = !undo.length; $('#bRedo').disabled = !redo.length;
  }

  return {
    setLayout(l) { layout = l; sel = null; renderAll(); showChapter((sel && sel.id) || startCh().id); },
    show() { renderAll(); if (!phone.id && phone.mode === 'chapter') showChapter(startCh().id); },
    reset() { story = structuredClone(EXAMPLE); played = false; undo = []; redo = []; sel = null; doneBefore = null; save(); renderAll(); showChapter(startCh().id); },
  };
}
