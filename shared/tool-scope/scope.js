// Tool scope: a page's tool panel lists only the tools that change the screen showing now.
// A "Show all (N hidden)" button brings the rest back, dimmed, and hovering one says how to get to
// the screen it changes. The choice is remembered in this browser.
//
//   import { mountToolScope } from '../shared/tool-scope/scope.js';
//   mountToolScope({
//     panel: '#tools',                 // the panel (or panels) holding the tools; the button goes at the top of the first
//     watch: ['#phone'],               // re-check when these change (the panel itself is always watched)
//     rules: [
//       { tool: 'Card shape', when: () => !!document.querySelector('.cards'), how: 'View › Cards' },
//       { tool: '#fogLook',  when: () => state.view === 'map', how: 'Open the map' },
//     ],
//   });
//
// `tool` is a heading's exact text inside the panel, or a CSS selector (starting with # . or [).
// What hides: the selector's element; for a heading, the nearest tool block around it ([data-tool],
// fieldset, details, label, a card holding just this heading), else the heading plus the siblings
// after it up to the next heading. `when` returning true means the tool changes the screen now.
// Tools with no rule always show. A block whose every tool is hidden goes too.

const HEADING = 'h2, h3, h4, h5, h6, legend, summary, .gh-group, .gh-sub, .tool-title, [data-tool-heading]';
const BLOCK = '[data-tool], fieldset, details, label';
const STORE = 'sc-tool-scope:';
const BTN_CSS = `
.sc-scope-off { display: none !important; }
.sc-scope-idle { opacity: .45; }
.sc-scope-all { display: inline-flex; align-items: center; height: 28px; margin: 6px 0; padding: 0 12px; border-radius: 999px;
  border: 1px solid rgba(167, 139, 250, .55); background: transparent; color: #d9cef5; font: inherit; font-size: 12px; font-weight: 700; cursor: pointer; }
.sc-scope-all[hidden] { display: none; }
.sc-scope-all[aria-pressed="true"] { background: rgba(167, 139, 250, .2); color: #fff; }
.sc-scope-all:focus-visible { outline: 2px solid #a78bfa; outline-offset: 2px; }
.sc-scope-tip { position: fixed; z-index: 2147482000; max-width: 260px; padding: 8px 10px; border-radius: 10px; background: #241b46;
  border: 1px solid rgba(167, 139, 250, .55); color: #f2c230; font: 600 12px/1.4 system-ui, sans-serif; pointer-events: none; }
`;

const isSelector = (s) => /^[#.[]/.test(s);

function headingParts(h, panel) {
  const block = h.closest(BLOCK);
  if (block && panel.contains(block) && block !== panel) return [block];
  // a card that holds this heading and no other heading of the same kind
  const card = h.parentElement;
  if (card && card !== panel && panel.contains(card)) {
    const heads = [...card.querySelectorAll(HEADING)].filter((e) => e.matches(h.tagName) || e.className === h.className);
    if (heads.length === 1 && card.children.length <= 6) return [card];
  }
  const parts = [h];
  for (let n = h.nextElementSibling; n && !n.matches(HEADING); n = n.nextElementSibling) parts.push(n);
  return parts;
}

export function mountToolScope({ panel, watch = [], rules = [], slug } = {}) {
  const panels = [...document.querySelectorAll([].concat(panel).join(','))];
  if (!panels.length || !rules.length) return null;
  const key = STORE + (slug || location.pathname.split('/').filter(Boolean).slice(-1)[0] || 'page');

  if (!document.getElementById('sc-scope-css')) {
    const st = document.createElement('style');
    st.id = 'sc-scope-css';
    st.textContent = BTN_CSS;
    document.head.append(st);
  }

  let showAll = false;
  try { showAll = localStorage.getItem(key) === '1'; } catch (e) { /* private window */ }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'sc-scope-all';
  btn.setAttribute('data-sk-skip', '');
  btn.title = 'Tools that don’t change the screen showing now are hidden';
  btn.addEventListener('click', () => {
    showAll = !showAll;
    try { localStorage.setItem(key, showAll ? '1' : '0'); } catch (e) { /* private window */ }
    queue();
  });
  panels[0].prepend(btn);

  const tip = document.createElement('div');
  tip.className = 'sc-scope-tip';
  tip.hidden = true;
  document.body.append(tip);

  // rules are resolved lazily: panels often build their tools after load
  const resolve = () => rules.map((r) => {
    let parts = [];
    for (const p of panels) {
      if (isSelector(r.tool)) parts = parts.concat([...p.querySelectorAll(r.tool)]);
      else {
        const h = [...p.querySelectorAll(HEADING)].find((e) => e.textContent.trim() === r.tool)
          || [...p.querySelectorAll(HEADING)].find((e) => e.firstChild?.textContent?.trim() === r.tool);
        if (h) parts = parts.concat(headingParts(h, p));
      }
    }
    return { ...r, parts };
  });

  const bound = new WeakSet();
  let queued = false;
  function refresh() {
    queued = false;
    // panels that rebuild themselves with innerHTML drop the button
    if (!panels[0].contains(btn)) panels[0].prepend(btn);
    let hidden = 0;
    const offSet = new Set();
    for (const r of resolve()) {
      if (!r.parts.length) continue;
      let idle = false;
      try { idle = !r.when(); } catch (e) { idle = false; }
      if (idle) hidden++;
      for (const el of r.parts) {
        el.classList.toggle('sc-scope-off', idle && !showAll);
        el.classList.toggle('sc-scope-idle', idle && showAll);
        if (idle) offSet.add(el);
        if (r.how && !bound.has(el)) {
          bound.add(el);
          el.addEventListener('mouseenter', () => {
            if (!el.classList.contains('sc-scope-idle')) return;
            tip.textContent = `Doesn’t change this screen. ${r.how}`;
            tip.hidden = false;
            const b = el.getBoundingClientRect();
            tip.style.left = `${Math.max(8, Math.min(innerWidth - 270, b.left))}px`;
            tip.style.top = `${Math.max(8, b.top - tip.offsetHeight - 6)}px`;
          });
          el.addEventListener('mouseleave', () => { tip.hidden = true; });
        }
      }
    }
    // a block left with nothing but hidden tools goes too
    for (const p of panels) {
      for (const blk of p.querySelectorAll('[data-tool-group], .gh-set, fieldset, details')) {
        if (offSet.has(blk)) continue;
        const inner = [...offSet].filter((e) => blk.contains(e));
        const controls = [...blk.querySelectorAll('button, input, select, textarea')].filter((c) => c !== btn);
        const empty = inner.length && controls.length && controls.every((c) => inner.some((e) => e.contains(c)));
        blk.classList.toggle('sc-scope-off', !!empty && !showAll);
      }
    }
    btn.hidden = !hidden;
    btn.textContent = showAll ? 'Only this screen' : `Show all (${hidden} hidden)`;
    btn.setAttribute('aria-pressed', String(showAll));
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(refresh); } };

  const mo = new MutationObserver((list) => {
    // ignore our own class changes
    const strip = (s) => String(s || '').replace(/\s*sc-scope-\w+/g, '').trim();
    if (list.every((m) => m.type === 'attributes' && m.attributeName === 'class' && strip(m.oldValue) === strip(m.target.getAttribute('class')))) return;
    queue();
  });
  const opts = { childList: true, subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'hidden', 'aria-pressed', 'aria-checked', 'aria-selected', 'data-view', 'style'] };
  for (const s of [].concat(watch)) document.querySelectorAll(s).forEach((el) => mo.observe(el, opts));
  panels.forEach((p) => mo.observe(p, opts));
  for (const ev of ['click', 'input', 'change', 'hashchange', 'popstate']) addEventListener(ev, queue, true);
  queue();
  return { refresh: queue };
}
