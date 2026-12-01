/**
 * Bridge for experiments/navigate-to-pin.
 * Pulls only: Everyday App live Path map, approved tip.png (spotlight classes),
 * existing #gpscard / #imhere. No new buttons or rewritten card chrome.
 */
import { O, $, later, rerender } from './core.js';

export const NAV_PIN = new URLSearchParams(location.search).get('view') === 'navigate-pin';

const NEAR_FRAC = 0.92;

const TIP_COPY = {
  ftue: '[ask walk toward center of pin · keep going · tell us when here]',
  simple: '[ask walk toward pin center · say when here]',
  rich: '[close · walk into pin center · confirm when standing there]',
};

let variant = 'ftue';
let tipOn = false;
let deps = null;

export function isNavPin() {
  return NAV_PIN;
}

export function navPinNearFrac() {
  return NEAR_FRAC;
}

export function bindNavPinDeps(next) {
  deps = next;
}

function ensureEmbedAndTipCss() {
  if (!document.getElementById('navPinEmbedCss')) {
    const style = document.createElement('style');
    style.id = 'navPinEmbedCss';
    style.textContent = `
      body.is-nav-pin .rig { display: none !important; }
      body.is-nav-pin #phone { height: 100dvh; max-height: none; border-radius: 0; border: 0; }
      body.is-nav-pin { --rig-h: 0px; }
      #lwm-map > .gems-spot { z-index: 8; }
    `;
    document.head.appendChild(style);
  }
  if (!document.getElementById('navPinSpotCss')) {
    const link = document.createElement('link');
    link.id = 'navPinSpotCss';
    link.rel = 'stylesheet';
    link.href = '../approved-ui/ports/spotlight.css';
    document.head.appendChild(link);
  }
}

export function hideNavPinTip() {
  const spot = document.getElementById('navPinSpot');
  const tip = document.getElementById('navPinTip');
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

/** Exact spotlight tip.png structure from approved-ui / location-gems. */
export function showNavPinTip() {
  ensureEmbedAndTipCss();
  const map = $('#lwm-map');
  if (!map) return;

  let spot = document.getElementById('navPinSpot');
  if (!spot) {
    spot = document.createElement('div');
    spot.className = 'gems-spot';
    spot.id = 'navPinSpot';
    spot.hidden = true;
    spot.innerHTML = `
      <div class="gems-spot-tip" id="navPinTip">
        <img class="gems-spot-tip-layer" src="../approved-ui/assets/tip.png" alt="" decoding="async">
        <p class="gems-spot-tip-copy" id="navPinTipCopy"></p>
      </div>`;
    map.appendChild(spot);
  }

  const tip = document.getElementById('navPinTip');
  const copy = document.getElementById('navPinTipCopy');
  if (copy) copy.textContent = TIP_COPY[variant] || TIP_COPY.simple;

  const pin = document.getElementById('lwm-pin');
  if (pin) {
    const mr = map.getBoundingClientRect();
    const pr = pin.getBoundingClientRect();
    const x = ((pr.left + pr.width / 2 - mr.left) / mr.width) * 100;
    const y = ((pr.top + pr.height * 0.55 - mr.top) / mr.height) * 100;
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
  tipOn = true;
}

export function holdNavPinNear() {
  if (!NAV_PIN || !deps) return false;
  const { walkState } = deps;
  if (walkState.navPinHeld) return true;
  walkState.f = Math.max(walkState.f, NEAR_FRAC);
  walkState.navPinHeld = true;
  showNavPinTip();
  // Existing Weak GPS card + I’m Here (same control as Mockup → Weak GPS)
  deps.showImHere?.();
  return true;
}

export function onNavPinArrived() {
  if (!NAV_PIN) return;
  hideNavPinTip();
  if (deps) deps.walkState.navPinHeld = false;
}

function statusLine() {
  if (!deps) return 'Waiting for walk map…';
  const { walkState } = deps;
  if (walkState.done) return 'Chapter unlocked (after I’m Here)';
  if (walkState.navPinHeld || tipOn) return 'Near pin · tip.png + existing I’m Here card';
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
      if (copy) copy.textContent = TIP_COPY[variant];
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
      const g = $('#gpscard');
      if (g) g.hidden = true;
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
  };
}

export function applyNavPinSession() {
  if (!NAV_PIN) return false;
  document.documentElement.dataset.navPin = '1';
  document.body.classList.add('is-nav-pin');
  O.walkMapLook = 'live';
  O.mapBase = 'real';
  ensureEmbedAndTipCss();
  installNavPinApi();
  return true;
}
