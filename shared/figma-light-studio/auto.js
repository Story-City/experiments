// Victoria's Move tools (select, drag, size, centre, lock, undo) on any experiment with one line:
//
//   <script src="../shared/figma-light-studio/auto.js?slug=<slug>&v=1"></script>
//
// It loads studio.js next to it and mounts the Move panel at the bottom of the page's tool rail
// (an <aside> whose class has "rail"). Pages without a rail get a small floating ✥ Move button that
// opens the same panel. The piece you edit is the phone: #phone, .phone or the largest phone-like
// element, falling back to <main> or the page. Add data-fls-root to an element to choose it instead.
// Moves save in this browser, per page and per ?edition= / ?v= version.
(function () {
  const ARGS = new URL(document.currentScript.src).searchParams;
  const BASE = new URL('.', document.currentScript.src).href;
  const SLUG = ARGS.get('slug') || location.pathname.split('/').filter(Boolean).slice(-1)[0] || 'page';
  const PAGE = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  const RAIL_SEL = 'aside[class*="rail"]';
  const ROOT_SEL = '[data-fls-root], #phone, .phone, #device, .device, .phone-frame, .phone-shell, [class*="phone"], main, #app';
  const START_WAIT_MS = 600;
  const MIN_ROOT_PX = 120;

  const CSS = `
  .fls-float-btn { position: fixed; left: 12px; bottom: 12px; z-index: 2147483000; min-height: 32px; padding: 0 12px; border-radius: 999px; border: 1px solid rgba(185,150,255,.6); background: rgba(23,12,53,.92); color: #fff; font: 700 13px/1 system-ui, sans-serif; cursor: pointer; box-shadow: 0 0 10px rgba(155,108,255,.4); }
  .fls-float-btn[aria-expanded="true"] { background: #4b2f94; }
  .fls-float { position: fixed; left: 12px; bottom: 54px; z-index: 2147483000; width: 248px; max-height: calc(100vh - 80px); overflow-y: auto; padding: 0; color: #fff; font: 13px/1.3 system-ui, sans-serif; }
  .fls-auto { display: flex; flex-direction: column; gap: 8px; padding: 12px; border-radius: 16px; background: rgba(23,12,53,.94); border: 1px solid rgba(255,255,255,.14); color: #fff; font: 13px/1.3 system-ui, sans-serif; text-align: left; }
  .fls-auto .tool-title { margin: 0; font-size: 11px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: rgba(255,255,255,.62); }
  .fls-auto .tool-toggle { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-weight: 700; }
  .fls-auto .switch { position: relative; width: 40px; height: 22px; flex: none; padding: 0; border: 0; border-radius: 999px; background: rgba(255,255,255,.2); cursor: pointer; }
  .fls-auto .switch[aria-checked="true"] { background: #009eff; }
  .fls-auto .switch-knob { position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%; background: #fff; transition: transform .15s; }
  .fls-auto .switch[aria-checked="true"] .switch-knob { transform: translateX(18px); }
  .fls-auto .accent-pick { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 8px; font-size: 12px; }
  .fls-auto .accent-pick input { width: 100%; accent-color: #9b6cff; }
  .fls-auto .tool-value { font-size: 11px; opacity: .7; }`;

  const area = (n) => { const r = n.getBoundingClientRect(); return r.width * r.height; };
  const big = (n) => { const r = n.getBoundingClientRect(); return r.width >= MIN_ROOT_PX && r.height >= MIN_ROOT_PX; };

  function findRoot(rail, host) {
    const outside = (n) => !(rail && (n.contains(rail) || rail.contains(n))) && !(host && host.contains(n));
    const marked = document.querySelector('[data-fls-root]');
    if (marked) return marked;
    const exact = [...document.querySelectorAll('#phone, .phone')].find((n) => outside(n) && big(n));
    if (exact) return exact;
    const cands = [...document.querySelectorAll(ROOT_SEL)].filter((n) => outside(n) && big(n));
    if (cands.length) return cands.sort((a, b) => area(b) - area(a))[0];
    if (rail) {
      const sibs = [...document.body.children].filter((n) => outside(n) && big(n));
      if (sibs.length) return sibs.sort((a, b) => area(b) - area(a))[0];
    }
    return document.body;
  }

  function floatingHost() {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fls-float-btn';
    btn.textContent = '✥ Move';
    btn.setAttribute('aria-expanded', 'false');
    const panel = document.createElement('div');
    panel.className = 'fls-float';
    panel.hidden = true;
    btn.addEventListener('click', () => { panel.hidden = !panel.hidden; btn.setAttribute('aria-expanded', String(!panel.hidden)); });
    // outside <body>, so a page whose phone is the whole body never treats the panel as a piece to move
    document.documentElement.append(btn, panel);
    return panel;
  }

  function start() {
    if (window.FigmaLightStudio?.mounted) return;
    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.append(style);
    const rail = document.querySelector(RAIL_SEL);
    const host = rail || floatingHost();
    const key = () => { const q = new URLSearchParams(location.search); return `${PAGE}:${q.get('edition') || q.get('v') || 'main'}`; };
    let root = null;
    const before = new Set(host.querySelectorAll('.fls-block'));
    window.FigmaLightStudio.mount({
      rail: host,
      storage: `fls:${SLUG}`,
      target: () => {
        if (!root || !root.isConnected) root = findRoot(rail, rail ? null : host);
        return { key: key(), root };
      },
    });
    window.FigmaLightStudio.mounted = true;
    for (const b of host.querySelectorAll('.fls-block')) if (!before.has(b)) b.classList.add('fls-auto');
  }

  // on a real phone: the mockup fills the screen and the settings move to a side drawer (shared/phone-mode)
  if (!document.querySelector('script[data-sc-phone]')) {
    const phoneMode = document.createElement('script');
    phoneMode.type = 'module';
    phoneMode.dataset.scPhone = '';
    phoneMode.src = new URL('../phone-mode/phone.js', BASE).href;
    document.head.append(phoneMode);
  }

  const s = document.createElement('script');
  s.src = `${BASE}studio.js?v=1`;
  s.onload = () => setTimeout(start, START_WAIT_MS);
  document.head.append(s);
})();
