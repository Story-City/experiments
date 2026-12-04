// The shared version switcher (versions.js) in a small side window, for any experiment.
// The page sets window.SC_VERSIONS before loading this module:
//
//   <script>window.SC_VERSIONS = { slug: 'code-entry', versions: [
//     { id: 'v1', label: 'V1', note: 'Glow #', url: '?v=glow' },
//     { id: 'v2', label: 'V2', note: 'QWERTY', url: '?v=qwerty' },
//   ] };</script>
//   <script type="module" src="../shared/versions/dock.js?v=1"></script>
//
// url is the query and/or hash that shows that version ('' = the bare page). Old links such as
// ?v=glow still open their version: the version whose url matches the address is the one shown.
// Picking a version loads its url. A version made with "New version" renders its source's url
// until Claude gives it code of its own. Hidden with ?embed=1 or inside another experiment's frame.
// now: '<folder>' adds the Now row (the screen in the app today) when <folder>/now/now.json exists.

import { mountVersions } from './versions.js?v=4';

const cfg = window.SC_VERSIONS;
const PARAM = 'edition';
const NAV_GUARD_MS = 4000;

function parse(url) {
  const [q, h] = String(url || '').split('#');
  const params = new URLSearchParams(q.replace(/^\?/, ''));
  return { params, hash: h || '', size: [...params.keys()].length + (h ? 1 : 0) };
}

function score(v, here) {
  const { params, hash } = parse(v.url);
  let n = 0;
  for (const [k, val] of params) { if (here.searchParams.get(k) !== val) return -1; n++; }
  if (hash) { if (here.hash.slice(1) !== hash) return -1; n++; }
  return n;
}

// Inside the site's viewer (view.html) the switcher shows; inside another experiment's frame it doesn't.
function framedByAnotherPage() {
  if (window.parent === window) return false;
  try { return !/\/view\.html$/.test(window.parent.location.pathname); } catch (e) { return false; }
}

function start() {
  if (!cfg || !cfg.slug || !Array.isArray(cfg.versions) || !cfg.versions.length) return;
  const here = new URL(location.href);
  if (here.searchParams.get('embed') === '1' || framedByAnotherPage()) return;
  const versions = cfg.versions;
  const defaultId = cfg.defaultId || versions[0].id;
  const ownedKeys = new Set();
  let usesHash = false;
  versions.forEach((v) => { const p = parse(v.url); p.params.forEach((_, k) => ownedKeys.add(k)); if (p.hash) usesHash = true; });

  // The address decides which coded version is showing; ?edition= only wins for a version made with
  // "New version" (not in code yet), which renders its source version.
  let best = null; let bestScore = 0;
  versions.forEach((v) => { const s = score(v, here); if (s > bestScore) { best = v; bestScore = s; } });
  const asked = here.searchParams.get(PARAM);
  if (!asked || versions.some((v) => v.id === asked)) {
    const want = best && best.id !== defaultId ? best.id : null;
    if (want !== asked) {
      if (want) here.searchParams.set(PARAM, want); else here.searchParams.delete(PARAM);
      history.replaceState(history.state, '', here);
    }
  }
  let first = true;

  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = new URL('versions.css?v=1', import.meta.url).href;
  const style = document.createElement('style');
  style.textContent = `
.scd-tab{position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:2147483000;display:flex;flex-direction:column;align-items:center;gap:2px;width:26px;padding:8px 0;border:1px solid rgba(167,139,250,.45);border-right:0;border-radius:10px 0 0 10px;background:rgba(23,12,53,.88);color:#e9e1ff;font:800 11px/1.1 'Darker Grotesque',system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:.8}
.scd-tab:hover,.scd-tab:focus-visible{opacity:1;box-shadow:0 0 12px rgba(167,139,250,.4)}
.scd-tab b{font-size:13px}
.scd-win{position:fixed;top:0;right:0;bottom:0;z-index:2147483001;width:min(300px,86vw);box-sizing:border-box;padding:14px 12px 16px;overflow:auto;background:#170c35;border-left:1px solid rgba(167,139,250,.35);box-shadow:-12px 0 32px rgba(0,0,0,.45);color:#fff;font-family:'Darker Grotesque',system-ui,sans-serif;transform:translateX(105%);visibility:hidden;transition:transform .22s ease,visibility 0s .22s;text-align:left}
.scd-win.is-open{transform:none;visibility:visible;transition:transform .22s ease}
.scd-head{display:flex;align-items:center;justify-content:space-between;margin:0 0 10px}
.scd-head h2{margin:0;font-size:17px;font-weight:800;letter-spacing:.01em;color:#fff}
.scd-x{width:30px;height:30px;border:0;border-radius:9px;background:rgba(255,255,255,.08);color:#fff;font:700 16px/1 system-ui,sans-serif;cursor:pointer}
.scd-hint{margin:10px 2px 0;color:rgba(255,255,255,.5);font-size:12px;font-weight:600;line-height:1.35}
@media (prefers-reduced-motion:reduce){.scd-win,.scd-win.is-open{transition:none}}`;
  const tab = document.createElement('button');
  tab.type = 'button';
  tab.className = 'scd-tab';
  tab.setAttribute('aria-expanded', 'false');
  tab.setAttribute('aria-controls', 'scdWin');
  tab.title = 'Versions';
  const win = document.createElement('aside');
  win.className = 'scd-win';
  win.id = 'scdWin';
  win.setAttribute('aria-label', 'Versions');
  win.innerHTML = '<div class="scd-head"><h2>Versions</h2><button type="button" class="scd-x" aria-label="Close">×</button></div>'
    + '<div class="scd-body"></div><p class="scd-hint">Click a note to edit it. A new version starts as a copy until Claude changes it.</p>';
  ['keydown', 'keyup', 'pointerdown', 'click', 'touchstart'].forEach((t) => win.addEventListener(t, (e) => e.stopPropagation()));
  win.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });
  document.head.append(css, style);
  document.body.append(tab, win);

  function toggle(open) {
    win.classList.toggle('is-open', open);
    tab.setAttribute('aria-expanded', String(open));
    if (open) win.querySelector('.scd-x').focus();
  }
  ['pointerdown', 'touchstart'].forEach((t) => tab.addEventListener(t, (e) => e.stopPropagation()));
  tab.addEventListener('click', (e) => { e.stopPropagation(); toggle(!win.classList.contains('is-open')); });
  win.querySelector('.scd-x').addEventListener('click', () => toggle(false));

  function setTab(id) {
    tab.innerHTML = '<span aria-hidden="true">⇄</span><b></b>';
    tab.querySelector('b').textContent = id.toUpperCase();
    tab.setAttribute('aria-label', 'Versions, showing ' + id.toUpperCase());
  }

  function show(baseId, id) {
    setTab(id);
    const v = versions.find((x) => x.id === baseId);
    const onLoad = first;
    first = false;
    if (!v || versions.length < 2 || (onLoad && id === baseId)) return;
    const p = parse(v.url);
    const now = new URL(location.href);
    const strays = [...ownedKeys].filter((k) => !p.params.has(k) && now.searchParams.has(k));
    const hashOk = p.hash ? now.hash.slice(1) === p.hash : (!usesHash || !now.hash);
    if (score(v, now) === p.size && !strays.length && hashOk) return;
    const target = new URL(location.href);
    ownedKeys.forEach((k) => target.searchParams.delete(k));
    p.params.forEach((val, k) => target.searchParams.set(k, val));
    if (usesHash) target.hash = p.hash;
    if (target.href === now.href) return;
    const guardKey = 'scd-nav:' + cfg.slug;
    let last = null;
    try { last = JSON.parse(sessionStorage.getItem(guardKey) || 'null'); } catch (e) { last = null; }
    if (last && last.href === target.href && Date.now() - last.t < NAV_GUARD_MS) return;
    try { sessionStorage.setItem(guardKey, JSON.stringify({ href: target.href, t: Date.now() })); } catch (e) { /* private window */ }
    const samePage = target.pathname === now.pathname && target.search === now.search;
    location.replace(target.href);
    if (samePage) location.reload();
  }

  mountVersions({ el: win.querySelector('.scd-body'), slug: cfg.slug, versions, defaultId, onPick: show, now: cfg.now || undefined });
}

if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
