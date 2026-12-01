/**
 * Bridge for experiments/navigate-to-pin.
 * Does not remake the walk map — only gates auto-arrive and shows approved tip.png.
 */
import { O, $, later, rerender } from './core.js';

export const NAV_PIN = new URLSearchParams(location.search).get('view') === 'navigate-pin';

const NEAR_FRAC = 0.92;

const TIP_COPY = {
  ftue: '[ask walk toward center of pin · keep going · tell us when here]',
  simple: '[ask walk toward pin center · say when here]',
  rich: '[close · walk into pin center · confirm when standing there]',
};

const HERE_COPY = {
  ftue: '[tell us when here]',
  simple: '[tell us when here]',
  rich: '[tell us when here]',
};

let variant = 'ftue';
let tipOn = false;
let deps = null; // { F, walkState, arrive }

export function isNavPin() {
  return NAV_PIN;
}

export function navPinNearFrac() {
  return NEAR_FRAC;
}

export function bindNavPinDeps(next) {
  deps = next;
}

function ensureTipChrome() {
  if (document.getElementById('navPinSpotCss')) return;
  const link = document.createElement('link');
  link.id = 'navPinSpotCss';
  link.rel = 'stylesheet';
  link.href = '../approved-ui/ports/spotlight.css';
  document.head.appendChild(link);

  const style = document.createElement('style');
  style.id = 'navPinTipPlace';
  style.textContent = `
    body.is-nav-pin .rig { display: none !important; }
    body.is-nav-pin #phone { height: 100dvh; max-height: none; border-radius: 0; border: 0; }
    body.is-nav-pin { --rig-h: 0px; }
    #lwm-map > .gems-spot { z-index: 8; }
    #lwm-map > .gems-spot .gems-spot-tip {
      left: 10px; right: 10px; top: auto; bottom: 72px;
    }
    #navPinHereWrap {
      position: absolute; left: 12px; right: 12px; bottom: 12px; z-index: 9;
      display: flex; justify-content: center; pointer-events: none;
    }
    #navPinHereWrap[hidden] { display: none !important; }
    #navPinHereWrap .lwm-continue { pointer-events: auto; width: 100%; }
  `;
  document.head.appendChild(style);
}

function pinSpotEl() {
  return document.getElementById('navPinSpot');
}

export function hideNavPinTip() {
  const spot = pinSpotEl();
  const tip = document.getElementById('navPinTip');
  const wrap = document.getElementById('navPinHereWrap');
  if (wrap) wrap.hidden = true;
  if (!spot || !tip) {
    tipOn = false;
    return;
  }
  tip.classList.remove('is-on');
  tip.classList.add('is-out');
  window.setTimeout(() => {
    spot.hidden = true;
    tip.classList.remove('is-out');
  }, 360);
  tipOn = false;
}

export function showNavPinTip() {
  ensureTipChrome();
  const map = $('#lwm-map');
  if (!map) return;

  let spot = pinSpotEl();
  if (!spot) {
    spot = document.createElement('div');
    spot.className = 'gems-spot';
    spot.id = 'navPinSpot';
    spot.innerHTML = `
      <div class="gems-spot-tip" id="navPinTip">
        <img class="gems-spot-tip-layer" src="../approved-ui/assets/tip.png" alt="" decoding="async">
        <p class="gems-spot-tip-copy" id="navPinTipCopy"></p>
      </div>`;
    map.appendChild(spot);

    let wrap = document.getElementById('navPinHereWrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'navPinHereWrap';
      wrap.hidden = true;
      wrap.innerHTML = `<button type="button" id="navPinHereBtn" class="lwm-continue"></button>`;
      map.appendChild(wrap);
      wrap.querySelector('#navPinHereBtn').addEventListener('click', (e) => {
        e.stopPropagation();
        confirmNavPin();
      });
    }
  }

  const tip = document.getElementById('navPinTip');
  const copy = document.getElementById('navPinTipCopy');
  const wrap = document.getElementById('navPinHereWrap');
  const btn = document.getElementById('navPinHereBtn');
  const pin = document.getElementById('lwm-pin');

  if (copy) copy.textContent = TIP_COPY[variant] || TIP_COPY.simple;
  if (btn) btn.textContent = HERE_COPY[variant] || HERE_COPY.simple;

  if (pin) {
    const mr = map.getBoundingClientRect();
    const pr = pin.getBoundingClientRect();
    const x = ((pr.left + pr.width / 2 - mr.left) / mr.width) * 100;
    const y = ((pr.top + pr.height * 0.7 - mr.top) / mr.height) * 100;
    spot.style.setProperty('--x', `${Number.isFinite(x) ? x : 50}%`);
    spot.style.setProperty('--y', `${Number.isFinite(y) ? y : 40}%`);
  } else {
    spot.style.setProperty('--x', '50%');
    spot.style.setProperty('--y', '40%');
  }
  spot.style.setProperty('--r', '44px');

  tip?.classList.remove('is-out');
  spot.hidden = false;
  tip?.classList.add('is-on');
  if (wrap) wrap.hidden = false;
  tipOn = true;
}

/** Pause at near-pin and show tip. Returns true when held. */
export function holdNavPinNear() {
  if (!NAV_PIN || !deps) return false;
  const { walkState } = deps;
  if (walkState.navPinHeld) return true;
  walkState.f = Math.max(walkState.f, NEAR_FRAC);
  walkState.navPinHeld = true;
  walkState.gps = true;
  showNavPinTip();
  return true;
}

export function confirmNavPin() {
  if (!NAV_PIN || !deps) return;
  const { walkState, arrive } = deps;
  hideNavPinTip();
  walkState.gps = false;
  walkState.navPinHeld = false;
  arrive();
}

function statusLine() {
  if (!deps) return 'Waiting for walk map…';
  const { walkState } = deps;
  if (walkState.done) return 'Chapter unlocked (after confirm)';
  if (walkState.navPinHeld || tipOn) return 'Near pin · tip up · tap confirm';
  if (walkState.f > 0.05) return `Walking · ${(walkState.f * 100).toFixed(0)}%`;
  return 'Path map ready · Simulate near pin or Skip Ahead';
}

export function installNavPinApi() {
  if (!NAV_PIN) return;
  window.NavPin = {
    ready: () => !!document.getElementById('lwm') && !!deps,
    status: statusLine,
    setVariant(v) {
      variant = TIP_COPY[v] ? v : 'simple';
      const copy = document.getElementById('navPinTipCopy');
      const btn = document.getElementById('navPinHereBtn');
      if (copy) copy.textContent = TIP_COPY[variant];
      if (btn) btn.textContent = HERE_COPY[variant];
    },
    near() {
      if (!deps) return;
      const { walkState } = deps;
      walkState.located = true;
      walkState.done = false;
      walkState.f = NEAR_FRAC;
      holdNavPinNear();
    },
    reset() {
      if (!deps) return;
      const { walkState, F } = deps;
      hideNavPinTip();
      walkState.f = 0;
      walkState.done = false;
      walkState.gps = false;
      walkState.located = true;
      walkState.navPinHeld = false;
      walkState.hunt2 = false;
      F.carry = 0;
      rerender();
      later(() => {
        walkState.located = true;
        const l = document.getElementById('locating');
        if (l) l.hidden = true;
      }, 200);
    },
    confirm: confirmNavPin,
  };
}

export function applyNavPinSession() {
  if (!NAV_PIN) return false;
  document.documentElement.dataset.navPin = '1';
  document.body.classList.add('is-nav-pin');
  O.walkMapLook = 'live';
  O.mapBase = 'real';
  ensureTipChrome();
  installNavPinApi();
  return true;
}
