/**
 * Navigate to the pin — Path mode arrive without auto-chapter.
 * Pulls: gem-pins map photo, approved tip.png + spotlight, map-mode-switch Path card,
 * everyday-app / FtueMap Path pin + blue route colours.
 */

const $ = (id) => document.getElementById(id);

const GOAL_STEPS = 240;
/** Near the pin: stop auto-progress; tip asks for center + confirm. Never auto-unlock. */
const NEAR_FRAC = 0.92;
const YOU_START = { x: 28, y: 72 };
const PIN_AT = { x: 62, y: 34 };

const COPY = {
  ftue: {
    tip: '[ask walk toward center of pin · keep going · tell us when here]',
    here: '[tell us when here]',
    hint: '[first time · Path · walk the blue line to the pin]',
    startTip: '[welcome · follow the blue path to the pin on the map]',
  },
  simple: {
    tip: '[ask walk toward pin center · say when here]',
    here: '[tell us when here]',
    hint: 'Switch modes anytime. Your steps always count.',
    startTip: null,
  },
  rich: {
    tip: '[close · walk into pin center · confirm when standing there]',
    here: '[tell us when here]',
    hint: '[Path · steps count · chapter waits until you confirm]',
    startTip: '[finding place done · head along the blue line]',
    nearExtra: '[GPS can be fuzzy · keep walking into the pin]',
  },
};

const state = {
  variant: 'ftue',
  progress: 0,
  phase: 'idle', // idle | walking | near | confirmed | done
  walking: false,
  tipShown: false,
  startTipShown: false,
  timer: 0,
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function youPos(t) {
  const clamped = Math.min(1, Math.max(0, t));
  return {
    x: lerp(YOU_START.x, PIN_AT.x, clamped),
    y: lerp(YOU_START.y, PIN_AT.y, clamped),
  };
}

function paintRoute() {
  const you = youPos(state.progress);
  const d = `M ${you.x} ${you.y} L ${PIN_AT.x} ${PIN_AT.y}`;
  const line = $('routeLine');
  if (line) line.setAttribute('d', d);
}

function paintYou() {
  const you = youPos(state.progress);
  const dot = $('youDot');
  if (!dot) return;
  dot.style.left = `${you.x}%`;
  dot.style.top = `${you.y}%`;
}

function paintSteps() {
  const n = Math.round(GOAL_STEPS * Math.min(state.progress, NEAR_FRAC));
  const fill = $('stepsFill');
  const label = $('stepsN');
  if (label) label.textContent = String(n);
  if (fill) fill.style.width = `${(n / GOAL_STEPS) * 100}%`;
}

function copyFor() {
  return COPY[state.variant] || COPY.simple;
}

function setDebugNote(msg) {
  const el = $('debugState');
  if (el) el.textContent = msg;
}

function hideTip() {
  const spot = $('arriveSpot');
  const tip = $('arriveTip');
  if (!spot || !tip) return;
  tip.classList.remove('is-on');
  tip.classList.add('is-out');
  window.setTimeout(() => {
    spot.hidden = true;
    tip.classList.remove('is-out');
    tip.style.transform = '';
  }, 360);
}

function showTip(text, { holeAtPin = true } = {}) {
  const spot = $('arriveSpot');
  const tip = $('arriveTip');
  const copy = $('arriveTipCopy');
  if (!spot || !tip || !copy) return;
  copy.textContent = text;
  if (holeAtPin) {
    spot.style.setProperty('--x', `${PIN_AT.x}%`);
    spot.style.setProperty('--y', `${PIN_AT.y}%`);
    spot.style.setProperty('--r', '42px');
  } else {
    spot.style.setProperty('--x', '50%');
    spot.style.setProperty('--y', '48%');
    spot.style.setProperty('--r', '36px');
  }
  tip.classList.remove('is-out');
  tip.style.transform = '';
  spot.hidden = false;
  tip.classList.add('is-on');
  state.tipShown = true;
}

function setPhase(phase) {
  state.phase = phase;
  const walk = $('statusWalk');
  const here = $('statusHere');
  const done = $('statusDone');
  const banner = $('unlockedBanner');
  const hint = $('cardHint');
  const c = copyFor();

  if (walk) walk.hidden = phase === 'confirmed' || phase === 'done';
  if (here) here.hidden = phase !== 'near';
  if (done) done.hidden = phase !== 'confirmed' && phase !== 'done';
  if (banner) banner.hidden = phase !== 'done';
  if (hint) {
    if (phase === 'near') hint.textContent = c.tip;
    else if (phase === 'confirmed' || phase === 'done') hint.textContent = '';
    else hint.textContent = c.hint;
  }

  const hereBtn = $('hereBtn');
  if (hereBtn) hereBtn.textContent = c.here;

  setDebugNote(`${phase} · ${state.variant}`);
}

function enterNear() {
  if (state.phase === 'near' || state.phase === 'confirmed' || state.phase === 'done') return;
  state.walking = false;
  window.clearInterval(state.timer);
  state.timer = 0;
  state.progress = Math.max(state.progress, NEAR_FRAC);
  paintYou();
  paintRoute();
  paintSteps();
  setPhase('near');

  const c = copyFor();
  const line = state.variant === 'rich' && c.nearExtra
    ? `${c.tip} ${c.nearExtra}`
    : c.tip;
  showTip(line, { holeAtPin: true });
}

function confirmHere() {
  if (state.phase !== 'near') return;
  hideTip();
  setPhase('confirmed');
  setDebugNote('confirmed · waiting Continue');
}

function openChapter() {
  if (state.phase !== 'confirmed' && state.phase !== 'done') return;
  setPhase('done');
  setDebugNote('done · chapter unlocked (manual)');
}

function tickWalk() {
  if (!state.walking || state.phase === 'near' || state.phase === 'confirmed' || state.phase === 'done') {
    return;
  }
  state.progress = Math.min(NEAR_FRAC, state.progress + 0.018);
  paintYou();
  paintRoute();
  paintSteps();
  if (state.progress >= NEAR_FRAC - 0.0001) {
    enterNear();
  }
}

function startWalking() {
  if (state.phase === 'near' || state.phase === 'confirmed' || state.phase === 'done') return;
  if (state.walking) return;
  state.walking = true;
  if (state.phase === 'idle') setPhase('walking');
  window.clearInterval(state.timer);
  state.timer = window.setInterval(tickWalk, 140);
  setDebugNote(`walking · ${state.variant}`);
}

function jumpNear() {
  state.progress = NEAR_FRAC;
  paintYou();
  paintRoute();
  paintSteps();
  enterNear();
}

function maybeStartTip() {
  const c = copyFor();
  if (!c.startTip || state.startTipShown) return;
  state.startTipShown = true;
  showTip(c.startTip, { holeAtPin: false });
  window.setTimeout(() => {
    if (state.phase === 'idle' || state.phase === 'walking') hideTip();
  }, state.variant === 'ftue' ? 4200 : 2800);
}

function reset() {
  window.clearInterval(state.timer);
  state.timer = 0;
  state.progress = 0;
  state.walking = false;
  state.tipShown = false;
  state.startTipShown = false;
  hideTip();
  paintYou();
  paintRoute();
  paintSteps();
  setPhase('idle');
  maybeStartTip();
}

function applyVariant(v) {
  state.variant = COPY[v] ? v : 'simple';
  const sel = $('debugVariant');
  if (sel) sel.value = state.variant;
  reset();
}

function bind() {
  $('debugWalk')?.addEventListener('click', startWalking);
  $('debugNear')?.addEventListener('click', jumpNear);
  $('debugReset')?.addEventListener('click', reset);
  $('debugVariant')?.addEventListener('change', (e) => applyVariant(e.target.value));
  $('hereBtn')?.addEventListener('click', confirmHere);
  $('continueBtn')?.addEventListener('click', openChapter);
  $('arriveSpot')?.addEventListener('click', () => {
    if (state.phase === 'near') return;
    hideTip();
  });
  $('backBtn')?.addEventListener('click', () => setDebugNote('back · prototype only'));

  document.querySelectorAll('.map-mode-segment[data-mode="step"], .map-mode-segment[data-mode="hunt"]').forEach((btn) => {
    btn.classList.add('is-locked');
  });
}

bind();
paintYou();
paintRoute();
paintSteps();
setPhase('idle');
applyVariant('ftue');
