// Phone mode: on a real phone, an experiment fills the screen at true size and everything that isn't
// the mockup (settings, versions, Move tools, the site's own bar) waits in a drawer on the right edge.
//
// It loads itself: dock.js, kit.js and auto.js (shared/) all call it, and view.html adds it to any page
// that has none of them. What moves where is in pages.js. Computers and tablets are untouched.
// ?phone=1 turns it on anywhere, for testing; ?phone=0 turns it off.
//
// Settings are moved, never copied, so the page's own buttons keep working and the screen changes live.

import { PAGES } from './pages.js';
import { isPhone } from './is-phone.js';

const LATE_TOOLS_MS = 8000;       // panels some pages build after they load
const FIT_AGAIN_MS = [100, 600];  // iOS settles its size a moment after turning
const MAX_SCALE = 1.15;           // the widest phones; a phone on its side gets more room, not giant type
const MAX_BOARD_SCALE = 1.5;
const TAB_KEY = 'sc-phone-tab';
const TAB_EDGE_PX = 56;
const DRAG_PX = 6;
const SWIPE_PX = 60;
const SHORT_NAME = /^\S{1,4}$/;    // "V16" fits the tab, "nav-close" doesn't
const PHONE_GUESS = '#phone, .phone';
const TOOLS_GUESS = 'aside[class*="rail"], aside#rail';
const ICON = '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 6h7M15 6h2M3 14h2M10 14h7"/><circle cx="12.5" cy="6" r="2"/><circle cx="7.5" cy="14" r="2"/></svg>';

const root = document.documentElement;
const query = new URLSearchParams(location.search);

function viewer() {
  if (window.parent === window) return null;
  try { return /\/view\.html$/.test(window.parent.location.pathname) ? window.parent : null; } catch (e) { return null; }
}
const host = viewer();
const nested = window.parent !== window && !host;

function pageConfig() {
  const parts = location.pathname.split('/');
  const file = parts.pop() || 'index.html';
  const folder = parts.pop() || '';
  return { ...(PAGES[`${folder}/${file}`] || PAGES[folder] || {}), ...(window.SC_PHONE || {}) };
}

const visible = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };

const DRAWER_CSS = `
.sc-pm-tab{position:fixed;right:0;top:50%;z-index:2147483100;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:28px;min-height:56px;margin:0;padding:8px 0;border:1px solid rgba(167,139,250,.55);border-right:0;border-radius:12px 0 0 12px;background:rgba(23,12,53,.9);color:#e9e1ff;font:800 11px/1 system-ui,sans-serif;transform:translateY(-50%);touch-action:none;cursor:pointer;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}
.sc-pm-tab::before{content:'';position:absolute;inset:-4px 0 -4px -12px}
.sc-pm-tab b:empty{display:none}
.sc-pm-tab b{max-width:26px;overflow:hidden;font:inherit}
html.sc-pm-open .sc-pm-tab{visibility:hidden}
.sc-pm-out{position:fixed;inset:0;z-index:2147483101;background:transparent}
.sc-pm-out[hidden]{display:none!important}
.sc-pm-drawer{position:fixed;top:0;right:0;bottom:0;z-index:2147483102;box-sizing:border-box;display:flex;flex-direction:column;width:min(300px,80vw);margin:0;padding:0;background:#170c35;color:#fff;border-left:1px solid rgba(167,139,250,.35);border-radius:24px 0 0 24px;box-shadow:-12px 0 32px rgba(0,0,0,.45);font:600 13px/1.35 system-ui,sans-serif;letter-spacing:0;text-align:left;overflow:hidden;transform:translateX(105%);visibility:hidden;transition:transform .22s ease,visibility 0s .22s}
.sc-pm-drawer.is-open{transform:none;visibility:visible;transition:transform .22s ease}
.sc-pm-drawer [hidden]{display:none!important}
.sc-pm-head{flex:none;display:flex;align-items:center;gap:8px;padding:12px 12px 12px 16px;border-bottom:1px solid rgba(167,139,250,.25)}
.sc-pm-head h2{flex:1;min-width:0;margin:0;overflow:hidden;color:#fff;font:700 15px/1.25 system-ui,sans-serif;text-align:left;text-overflow:ellipsis;white-space:nowrap}
.sc-pm-btn{box-sizing:border-box;flex:none;display:inline-flex;align-items:center;justify-content:center;height:34px;margin:0;padding:0 12px;border:1px solid rgba(167,139,250,.45);border-radius:8px;background:none;color:#e9e1ff;font:700 13px/1 system-ui,sans-serif;text-decoration:none;white-space:nowrap;cursor:pointer}
.sc-pm-btn[aria-current="true"]{border-color:#a78bfa;color:#fff;box-shadow:0 0 12px rgba(167,139,250,.55)}
.sc-pm-x{width:34px;padding:0;font-size:20px}
.sc-pm-body{flex:1;min-height:0;overflow:hidden auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:12px 12px 32px;display:flex;flex-direction:column;gap:16px}
.sc-pm-body>*{flex:none}
.sc-pm-row{display:flex;flex-wrap:wrap;gap:8px}
.sc-pm-sec>summary,.sc-pm-cap{margin:0 0 8px;color:rgba(255,255,255,.62);font:800 11px/1.4 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase}
.sc-pm-sec>summary{display:flex;align-items:center;min-height:34px;margin:0;cursor:pointer;list-style:none}
.sc-pm-sec>summary::-webkit-details-marker{display:none}
.sc-pm-sec>summary::after{content:'';width:7px;height:7px;margin-left:auto;margin-right:4px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}
.sc-pm-sec[open]>summary::after{transform:rotate(225deg)}
.sc-pm-sec .scd-hint{display:none}
.sc-pm-tools{display:flex;flex-direction:column;gap:12px}
html.sc-phone .sc-pm-tools>.sc-pm-tool{position:static!important;inset:auto!important;float:none!important;box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:none!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;flex:0 0 auto!important;transform:none!important;zoom:1!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important;overflow:visible!important;flex-wrap:wrap!important;grid-column:auto!important}
.sc-pm-tools .fls-float{max-height:none}
@media (prefers-reduced-motion:reduce){.sc-pm-drawer,.sc-pm-drawer.is-open{transition:none}}
html.sc-phone .scd-tab,html.sc-phone .scd-win,html.sc-phone .fls-float-btn{display:none!important}
html.sc-phone.scd-push{margin-right:0!important}
`;

function screenCss(cfg, phone) {
  const on = (list) => list.map((s) => s.split(',').map((x) => `html.sc-phone ${x.trim()}`).join(',')).join(',');
  let css = '';
  if (phone) {
    const size = cfg.design
      ? `width:var(--sc-w)!important;height:var(--sc-h)!important;zoom:var(--sc-z)!important`
      : 'width:100%!important;height:100%!important;zoom:1!important';
    css += `
html.sc-phone,html.sc-phone body{height:100%!important;min-height:0!important;overflow:hidden!important;overscroll-behavior:none}
${on([phone])}{position:fixed!important;inset:0!important;${size};min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;outline:0!important;aspect-ratio:auto!important;transform:none!important}
${cfg.design ? `html.sc-phone{--s:var(--sc-z)!important;--phone-w:var(--sc-w)!important;--phone-h:var(--sc-h)!important}` : ''}`;
  }
  if (cfg.board) css += `\nhtml.sc-phone body{overflow-x:hidden}\n${on([PHONE_GUESS])}{zoom:var(--sc-z);width:${cfg.board}px!important;max-width:none!important;margin-left:0!important;margin-right:0!important;position:relative;left:50%;transform:translateX(-50%);align-self:flex-start;justify-self:start}`;
  if (cfg.wrap?.length) css += `\n${on(cfg.wrap)}{flex-wrap:wrap!important;gap:8px!important;overflow:visible!important;width:auto!important;max-width:100%!important;height:auto!important;-webkit-mask:none!important;mask:none!important}`;
  if (cfg.hide?.length) css += `\n${on(cfg.hide)}{display:none!important}`;
  if (cfg.css) css += `\n${cfg.css.replaceAll('&', 'html.sc-phone')}`;
  return css;
}

function addStyle(text) {
  const st = document.createElement('style');
  st.textContent = text;
  document.head.append(st);
}

function button(label, cls, fn) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `sc-pm-btn ${cls || ''}`.trim();
  b.textContent = label;
  if (fn) b.addEventListener('click', fn);
  return b;
}

// Tapping a small field makes iOS zoom in and stay there, which leaves the screen off centre.
function stopFieldZoom(doc) {
  let m = doc.querySelector('meta[name="viewport"]');
  if (!m) { m = doc.createElement('meta'); m.name = 'viewport'; m.content = 'width=device-width, initial-scale=1'; doc.head.append(m); }
  if (!/maximum-scale/.test(m.content)) m.content += ', maximum-scale=1';
}

function section(title, open) {
  const d = document.createElement('details');
  d.className = 'sc-pm-sec';
  d.open = open;
  const s = document.createElement('summary');
  s.textContent = title;
  d.append(s);
  return d;
}

function buildDrawer(cfg) {
  const drawer = document.createElement('div');
  drawer.className = 'sc-pm-drawer';
  drawer.id = 'scPhoneDrawer';
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-label', 'Settings');
  const out = document.createElement('div');
  out.className = 'sc-pm-out';
  out.hidden = true;
  const tab = document.createElement('button');
  tab.type = 'button';
  tab.className = 'sc-pm-tab';
  tab.setAttribute('aria-controls', drawer.id);
  tab.setAttribute('aria-expanded', 'false');
  tab.setAttribute('aria-label', 'Open settings');
  tab.innerHTML = `${ICON}<b></b>`;

  const site = host && host.scViewer;
  const head = document.createElement('div');
  head.className = 'sc-pm-head';
  const title = document.createElement('h2');
  title.textContent = (site && site.title) || document.title.replace(/^Story ?City\s*[·|-]\s*/i, '') || 'Settings';
  head.append(title, button('×', 'sc-pm-x', () => toggle(false)));
  head.lastChild.setAttribute('aria-label', 'Close settings');

  const body = document.createElement('div');
  body.className = 'sc-pm-body';
  const links = document.createElement('div');
  links.className = 'sc-pm-row';
  const all = document.createElement('a');
  all.className = 'sc-pm-btn';
  all.target = '_top';
  all.textContent = '‹ All';
  all.setAttribute('aria-label', 'Back to all experiments');
  all.href = (site && site.back) || new URL('../../', import.meta.url).href;
  links.append(all);
  if (site) links.append(button(site.panelLabel(), '', () => { toggle(false); site.openPanel(); }));
  body.append(links);
  const pageTabs = [];
  if (site && site.tabs.length > 1) {
    const tabs = document.createElement('div');
    tabs.className = 'sc-pm-row';
    for (const t of site.tabs) {
      const b = button(t.label, '', () => { toggle(false); t.open(); });
      pageTabs.push([b, t]);
      tabs.append(b);
    }
    body.append(tabs);
  }
  const tools = document.createElement('div');
  tools.className = 'sc-pm-tools';
  body.append(tools);
  drawer.append(head, body);
  document.body.append(tab, out, drawer);

  // A page with a pop-up tester menu keeps it open in here. After its own taps close it (a jump to a step),
  // the drawer closes too, so you land on that step.
  const menu = () => cfg.menu && { btn: document.querySelector(cfg.menu[0]), pop: drawer.querySelector(cfg.menu[1]) };
  const showMenu = () => setTimeout(() => { const m = menu(); if (m?.btn && m.pop?.hidden) m.btn.click(); }, 0);
  if (cfg.menu) {
    drawer.addEventListener('click', (e) => {
      const inMenu = !!e.target.closest(cfg.menu[1]);
      setTimeout(() => {
        if (!drawer.classList.contains('is-open') || !menu().pop?.hidden) return;
        if (inMenu) toggle(false); else showMenu();
      }, 0);
    });
  }

  function toggle(open) {
    if (open && site) {
      links.lastChild.textContent = site.panelLabel();
      for (const [b, t] of pageTabs) b.setAttribute('aria-current', String(t.isOn()));
    }
    drawer.classList.toggle('is-open', open);
    root.classList.toggle('sc-pm-open', open);
    out.hidden = !open;
    tab.setAttribute('aria-expanded', String(open));
    if (open) { showMenu(); head.lastChild.focus({ preventScroll: true }); }
  }
  out.addEventListener('click', () => toggle(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('is-open')) toggle(false); });

  // the tab drags up and down, so it never has to cover the thing you are looking at
  const place = (y) => {
    const top = Math.max(TAB_EDGE_PX, Math.min(innerHeight - TAB_EDGE_PX, y));
    tab.style.top = `${top}px`;
    return top;
  };
  try { const y = parseFloat(localStorage.getItem(TAB_KEY)); if (y > 0 && y < 1) place(y * innerHeight); } catch (e) { /* private window */ }
  let from = null; let moved = false;
  tab.addEventListener('pointerdown', (e) => { from = e.clientY; moved = false; tab.setPointerCapture(e.pointerId); });
  tab.addEventListener('pointermove', (e) => {
    if (from === null || (!moved && Math.abs(e.clientY - from) < DRAG_PX)) return;
    moved = true;
    place(e.clientY);
  });
  const drop = () => {
    if (moved) try { localStorage.setItem(TAB_KEY, String(parseFloat(tab.style.top) / innerHeight)); } catch (e) { /* private window */ }
    from = null;
  };
  tab.addEventListener('pointerup', drop);
  tab.addEventListener('pointercancel', drop);
  tab.addEventListener('click', () => { if (!moved) toggle(true); moved = false; });

  // swipe right closes it, unless the swipe started on a slider or a sideways list
  let sx = 0; let sy = 0; let swipe = false;
  drawer.addEventListener('touchstart', (e) => {
    swipe = !e.target.closest('input, select, textarea, [draggable="true"]');
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  drawer.addEventListener('touchend', (e) => {
    const t = e.changedTouches[0];
    if (swipe && t.clientX - sx > SWIPE_PX && Math.abs(t.clientY - sy) < SWIPE_PX / 2) toggle(false);
  }, { passive: true });

  if (cfg.tap?.length) {
    tools.addEventListener('click', (e) => { if (cfg.tap.some((s) => e.target.closest(s))) toggle(false); });
  }
  return { tab, body, tools, toggle };
}

function fillDrawer(cfg, ui) {
  const wanted = (cfg.tools || (cfg.phone === false || cfg.board ? [] : [TOOLS_GUESS])).map((t) => (Array.isArray(t) ? t : [t]));
  const slots = wanted.map(([, title]) => {
    const slot = document.createElement('div');
    slot.className = 'sc-pm-tools';
    slot.hidden = true;
    if (title) {
      const h = document.createElement('p');
      h.className = 'sc-pm-cap';
      h.style.margin = '0';
      h.textContent = title;
      slot.append(h);
    }
    ui.tools.append(slot);
    return slot;
  });
  let versions = null; let move = null;

  function gather() {
    wanted.forEach(([sel], i) => {
      for (const e of document.querySelectorAll(sel)) {
        if (e.closest('.sc-pm-drawer') || e.classList.contains('scd-win')) continue;
        e.classList.add('sc-pm-tool');
        slots[i].append(e);
        slots[i].hidden = false;
        // a page can hide its panel on small screens; in the drawer it shows
        if (!e.hidden && e.tagName !== 'BUTTON' && getComputedStyle(e).display === 'none') e.style.setProperty('display', 'block', 'important');
      }
    });
    const list = document.querySelector('.scd-win .scd-body');
    if (list && !versions) {
      versions = section('Versions', !ui.tools.querySelector('.sc-pm-tool'));
      versions.append(list);
      ui.body.insertBefore(versions, move);
      const label = document.querySelector('.scd-tab b');
      const name = () => { ui.tab.querySelector('b').textContent = label && SHORT_NAME.test(label.textContent) ? label.textContent : ''; };
      name();
      if (label) new MutationObserver(name).observe(label.closest('.scd-tab'), { childList: true, subtree: true, characterData: true });
    }
    const fls = document.querySelector('.fls-float');
    if (fls && !move) {
      move = section('Move tools', false);
      fls.hidden = false;
      fls.style.cssText = 'position:static;width:auto';
      move.append(fls);
      ui.body.append(move);
    }
  }
  gather();
  let queued = false;
  const mo = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; gather(); });
  });
  mo.observe(root, { childList: true, subtree: true });
  setTimeout(() => mo.disconnect(), LATE_TOOLS_MS);
}

function start() {
  if (root.classList.contains('sc-phone') || !isPhone(query.has('phone') || !host ? location.search : host.location.search)) return;
  const cfg = pageConfig();
  if (nested) addStyle('.fls-float-btn,.scd-tab{display:none!important}');
  if (nested && !cfg.nested) return;
  if (query.get('embed') === '1' && !cfg.nested) return;

  let phone = cfg.board ? false : cfg.phone;
  if (phone === undefined) {
    const found = [...document.querySelectorAll(PHONE_GUESS)].filter(visible);
    phone = found.length === 1 ? PHONE_GUESS : false;
  }
  addStyle(DRAWER_CSS + screenCss(cfg, phone));
  root.classList.add('sc-phone');
  const fit = () => {
    const drawn = cfg.design || cfg.board;
    if (!drawn) return;
    const sideways = innerWidth > innerHeight;
    const z = cfg.board && sideways ? 1 : Math.min(innerWidth / drawn, cfg.design ? MAX_SCALE : MAX_BOARD_SCALE);
    root.style.setProperty('--sc-w', `${(innerWidth / z).toFixed(2)}px`);
    root.style.setProperty('--sc-z', z.toFixed(4));
    root.style.setProperty('--sc-h', `${(innerHeight / z).toFixed(2)}px`);
  };
  fit();
  addEventListener('resize', fit);
  addEventListener('orientationchange', () => FIT_AGAIN_MS.forEach((ms) => setTimeout(fit, ms)));
  // pages that measure themselves get to do it again at the new size, once their pictures are in
  const remeasure = () => requestAnimationFrame(() => dispatchEvent(new Event('resize')));
  if (document.readyState === 'complete') remeasure(); else addEventListener('load', remeasure, { once: true });

  if (nested) return;
  stopFieldZoom(host ? host.document : document);
  const ui = buildDrawer(cfg);
  fillDrawer(cfg, ui);
  if (host && host.scViewer) host.scViewer.ready();
}

if (!window.scPhoneMode) {
  window.scPhoneMode = true;
  if (document.readyState === 'complete') start();
  else if (document.readyState === 'interactive') setTimeout(start, 0);
  else document.addEventListener('DOMContentLoaded', () => setTimeout(start, 0));
}
