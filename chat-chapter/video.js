const $ = (id) => document.getElementById(id);
const thread = $('thread');
const fsEl = $('fs');
const pill = $('newPill');
const headStatus = $('headStatus');

const NEAR_BOTTOM_PX = 48;
const VISIBLE_RATIO = 0.59;
const DUCK_GAIN = 0.2;
const DUCK_TIME_CONSTANT = 0.15;
const FAIL_WAIT_MS = 2500;
const LOAD_TIMEOUT_MS = 6000;
const TYPING_MS = 800;
const ME_MS = 500;
const GAP_MS = 450;
const SCROLL_AWAY_MS = 500;
const FS_FADE_MS = 300;
const AVATAR = 'img/quillbus.jpg';
const POSTER = 'media/vault-poster.jpg';
const MISSING_VIDEO = 'media/does-not-exist.mp4';
const VIDEO_SOURCES = [
  ['media/vault.mp4', 'video/mp4; codecs="avc1.42E01E, mp4a.40.2"'],
  ['media/vault.webm', 'video/webm; codecs="vp9, opus"'],
];

const OPTIONS = {
  O0: {
    name: 'Today',
    desc: 'A mock-up of how the app works now, not a capture: a small player lands as a normal message and never plays itself. Play is in the thread; a button goes fullscreen.',
    tap: 'Pauses it. The story keeps going: a tap on the thread, outside the player, brings the next message.',
    audio: 'Pressing play on the video stops the audio message for good.',
  },
  O1: {
    name: 'Stop, glow, tap',
    desc: 'The thread stops at the video, which glows and waits. A tap plays it in the bubble with sound.',
    tap: 'Skips to the end and the thread carries on.',
    audio: 'Paused while the video has sound, then it picks up again.',
  },
  O2: {
    name: 'Autoplay, muted',
    desc: 'Plays by itself in the bubble, muted, once it is on screen. The thread waits for the end.',
    tap: 'The first tap turns sound on. A second tap skips to the end.',
    audio: 'Keeps playing while the video is muted. Turning the video sound on pauses it until the end.',
  },
  O3: {
    name: 'Autoplay, sound',
    desc: 'Plays by itself in the bubble with sound once it is on screen. The thread waits for the end.',
    tap: 'Skips to the end. If the browser blocks sound it plays muted and a tap turns sound on.',
    audio: 'Lowered while the video plays, then back to full.',
  },
  O4: {
    name: 'Fullscreen',
    desc: 'The video fills the phone when it arrives and drops back to the thread when it ends.',
    tap: 'Skips to the end and back to the thread.',
    audio: 'Paused while the video is up, then it picks up again.',
  },
  O5: {
    name: 'Glow, tap, fullscreen',
    desc: 'Brett’s pick: the thread stops at the video, which glows and waits. A tap opens it fullscreen with sound, then it drops back to the thread.',
    tap: 'Skips to the end and back to the thread.',
    audio: 'Paused while the video is up, then it picks up again.',
  },
};
const OPT_IDS = Object.keys(OPTIONS);
const GLOWS = ['O1', 'O5'];

const HISTORY = [
  ['them', 'Quillbus here. Are you at the vault yet?'],
  ['me', 'Outside the door now.'],
  ['them', 'Good. Do not touch the frame.'],
  ['me', 'Wasn’t going to.'],
  ['them', 'The paint is older than the building.'],
  ['me', 'Okay, that is creepy.'],
  ['them', 'It gets worse.'],
  ['them', 'The label on the wall is blank.'],
  ['me', 'Blank how?'],
  ['them', 'Someone peeled it off. Recently.'],
  ['me', 'Great.'],
  ['them', 'Check the corners of the room.'],
  ['me', 'Nothing. Dust.'],
  ['them', 'Look up.'],
  ['me', 'There is a camera.'],
  ['them', 'Of course there is.'],
  ['me', 'Can you get into it?'],
  ['them', 'Give me a minute.'],
];
const BEATS = [
  { text: 'Okay. I am in.' },
  { voice: true },
  { text: 'That was the alarm, three nights ago.' },
  { from: 'me', text: 'And the camera?' },
  { text: 'Watch this.' },
  { video: true },
  { text: 'That is the guard. He is not on the rota.' },
  { from: 'me', text: 'So who is he?' },
  { text: 'Exactly. Now we move.' },
];

const S = { thread: 'advancing', video: 'not started', pending: null };
const flags = { scroll: false, fail: false };
const audio = { el: new Audio('media/voice.mp3'), on: true, claim: null, why: '', ctx: null, gain: null };
audio.el.loop = true;

let opt = 'O5';
let run = null;
let unseen = 0;
let lastSide = null;
let lastRow = null;
let gate = null;
let fsTarget = null;

class Cancelled extends Error {}

function makeRun() {
  let kill;
  const dead = new Promise((_, reject) => { kill = () => reject(new Cancelled()); });
  dead.catch(() => {});
  const r = {
    alive: true,
    cleanup: [],
    race: (p) => Promise.race([p, dead]),
    sleep: (ms) => Promise.race([new Promise((res) => setTimeout(res, ms)), dead]),
    kill() { r.alive = false; r.cleanup.forEach((f) => f()); kill(); },
  };
  return r;
}

function atBottom() {
  return thread.scrollHeight - thread.scrollTop - thread.clientHeight < NEAR_BOTTOM_PX;
}

function audioText() {
  if (!audio.on) return audio.why ? `off (${audio.why})` : 'off';
  if (audio.claim === 'pause') return 'paused by the video';
  if (audio.claim === 'duck') return 'lowered';
  return audio.started ? 'playing' : 'playing (starts at your first tap)';
}

function render() {
  $('stThread').textContent = S.thread;
  $('stVideo').textContent = S.video;
  $('stAudio').textContent = audioText();
  $('stReader').textContent = atBottom() ? 'at bottom' : 'scrolled up';
  $('audioBtn').setAttribute('aria-pressed', String(audio.on));
  $('scrollBtn').setAttribute('aria-pressed', String(flags.scroll));
  $('failBtn').setAttribute('aria-pressed', String(flags.fail));
  const playing = audio.on && audio.claim !== 'pause';
  document.querySelectorAll('.voice').forEach((v) => v.classList.toggle('on', playing));
  updatePill();
}

function updatePill() {
  const m = S.pending;
  const videoOffscreen = m && !m.inView;
  const show = !atBottom() && (videoOffscreen || unseen > 0);
  pill.hidden = !show;
  if (videoOffscreen) pill.textContent = 'New video ↓';
  else pill.textContent = `${unseen} new message${unseen === 1 ? '' : 's'} ↓`;
}

function setState(patch) {
  Object.assign(S, patch);
  render();
}

function setGain(value) {
  if (audio.gain) audio.gain.gain.setTargetAtTime(value, audio.ctx.currentTime, DUCK_TIME_CONSTANT);
  else audio.el.volume = value;
}

function applyAudio() {
  const shouldPlay = audio.on && audio.claim !== 'pause' && audio.started;
  setGain(audio.claim === 'duck' ? DUCK_GAIN : 1);
  if (shouldPlay && audio.el.paused) audio.el.play().catch(() => {});
  if (!shouldPlay && !audio.el.paused) audio.el.pause();
  render();
}

function unlockAudio() {
  if (audio.started) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (Ctx) {
    audio.ctx = new Ctx();
    audio.gain = audio.ctx.createGain();
    audio.ctx.createMediaElementSource(audio.el).connect(audio.gain).connect(audio.ctx.destination);
    audio.ctx.resume();
  }
  audio.started = true;
  applyAudio();
}
['click', 'touchend', 'keydown'].forEach((ev) => addEventListener(ev, unlockAudio, { capture: true }));

function toggleAudio() {
  audio.on = !audio.on;
  audio.why = '';
  applyAudio();
}

function claimAudio(policy) {
  if (policy === 'stop') {
    audio.on = false;
    audio.why = 'stopped by the video';
  } else {
    audio.claim = policy;
  }
  applyAudio();
}

function releaseAudio() {
  audio.claim = null;
  applyAudio();
}

audio.el.addEventListener('timeupdate', () => {
  const pct = (audio.el.currentTime / (audio.el.duration || 1)) * 100;
  document.querySelectorAll('.voice .vwave i').forEach((i) => { i.style.width = `${pct}%`; });
});

function addRow(side, bubble, { typing = false, seed = false } = {}) {
  const wasAtBottom = atBottom();
  const prevSide = lastSide;
  const prevRow = lastRow;
  const row = document.createElement('div');
  row.className = `row ${side} last${seed ? ' seed-row' : ''}`;
  if (prevRow && prevSide === side) prevRow.classList.remove('last');
  else if (prevRow) row.classList.add('gap');
  if (side === 'them') {
    const mini = document.createElement('img');
    mini.className = 'mini';
    mini.src = AVATAR;
    mini.alt = '';
    row.append(mini);
  }
  row.append(bubble);
  thread.append(row);
  lastSide = side;
  lastRow = row;
  if (wasAtBottom) thread.scrollTop = thread.scrollHeight;
  else if (!typing && !seed) unseen++;
  if (typing) {
    row.restore = () => {
      row.remove();
      lastSide = prevSide;
      lastRow = prevRow;
      prevRow?.classList.add('last');
    };
  }
  render();
  return row;
}

function textBubble(text) {
  const b = document.createElement('div');
  b.className = 'glass bubble';
  b.textContent = text;
  return b;
}

async function typing(r, ms) {
  const b = document.createElement('div');
  b.className = 'glass bubble typing-bubble';
  b.innerHTML = '<i></i><i></i><i></i>';
  const row = addRow('them', b, { typing: true });
  headStatus.textContent = 'typing…';
  headStatus.classList.add('typing');
  await r.sleep(ms);
  row.restore();
  headStatus.textContent = 'Society for Art Demarcation';
  headStatus.classList.remove('typing');
}

function addVoice() {
  const b = document.createElement('div');
  b.className = 'glass bubble voice';
  b.innerHTML = `
    <button class="vpb" aria-label="Play or pause the audio message">
      <svg class="i-play" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>
      <svg class="i-pause" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>
    </button>
    <div class="vwave"><i></i></div>
    <span class="vlen">0:24</span>`;
  b.querySelector('.vpb').addEventListener('click', toggleAudio);
  addRow('them', b);
}

function buildVideo(fail) {
  const v = document.createElement('video');
  v.setAttribute('playsinline', '');
  v.playsInline = true;
  v.preload = 'auto';
  v.poster = POSTER;
  if (fail) {
    v.src = MISSING_VIDEO;
  } else {
    VIDEO_SOURCES.forEach(([src, type]) => {
      const s = document.createElement('source');
      s.src = src;
      s.type = type;
      v.append(s);
    });
  }
  return v;
}

function whenLoaded(v) {
  return new Promise((res) => {
    const last = v.querySelector('source:last-of-type');
    if (v.readyState >= 1) res('ok');
    v.addEventListener('loadedmetadata', () => res('ok'), { once: true });
    v.addEventListener('error', (e) => { if (e.target === v || e.target === last) res('fail'); }, true);
    setTimeout(() => res('fail'), LOAD_TIMEOUT_MS);
  });
}

function makeInline(r, fail) {
  const bubble = document.createElement('div');
  bubble.className = 'glass bubble media vbub';
  bubble.dataset.opt = opt;
  bubble.dataset.phase = 'idle';
  if (GLOWS.includes(opt) && !fail) bubble.classList.add('glow');
  const video = buildVideo(fail);
  const wrap = document.createElement('div');
  wrap.className = 'vwrap';
  wrap.append(video);
  wrap.insertAdjacentHTML('beforeend', `
    <div class="vover">
      <div class="vplay"><svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z"/></svg></div>
      <div class="vfail">Can’t load this video</div>
    </div>
    <span class="vchip"></span>
    <div class="vbar"><i></i></div>
    <button class="vfsbtn" aria-label="Fullscreen"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>`);
  bubble.append(wrap);
  const chip = wrap.querySelector('.vchip');
  const bar = wrap.querySelector('.vbar i');
  const m = {
    bubble, video, wrap, phase: 'idle', inView: false,
    set(phase, text = '') { m.phase = phase; bubble.dataset.phase = phase; chip.textContent = text; },
    progress(p) { bar.style.width = `${p * 100}%`; },
    onTap: null,
  };
  m.set('idle', GLOWS.includes(opt) ? 'Tap to play' : '');
  m.visible = new Promise((res) => { m.resolveVisible = res; });
  wrap.addEventListener('click', (e) => m.onTap?.(e));
  const io = new IntersectionObserver(([entry]) => {
    m.inView = entry.intersectionRatio >= VISIBLE_RATIO;
    if (m.inView) {
      unseen = 0;
      m.resolveVisible();
    }
    render();
  }, { root: thread, threshold: [0, VISIBLE_RATIO, 1] });
  io.observe(bubble);
  r.cleanup.push(() => io.disconnect());
  m.loaded = whenLoaded(video);
  return m;
}

function makeFsTarget(fail = false) {
  fsEl.innerHTML = '<span class="vchip"></span><div class="vbar"><i></i></div>';
  const video = buildVideo(fail);
  fsEl.prepend(video);
  const chip = fsEl.querySelector('.vchip');
  const bar = fsEl.querySelector('.vbar i');
  const t = {
    video, phase: 'idle', onTap: null,
    set(phase, text = '') { t.phase = phase; chip.textContent = text; },
    progress(p) { bar.style.width = `${p * 100}%`; },
  };
  fsTarget = t;
  fsEl.hidden = false;
  requestAnimationFrame(() => fsEl.classList.add('show'));
  return t;
}

async function hideFs() {
  fsEl.classList.remove('show');
  await new Promise((res) => setTimeout(res, FS_FADE_MS));
  fsEl.hidden = true;
  fsEl.innerHTML = '';
  fsTarget = null;
}
fsEl.addEventListener('click', () => fsTarget?.onTap?.());

async function playOne(r, t, { sound, policy }) {
  const v = t.video;
  v.currentTime = 0;
  v.muted = !sound;
  let finish;
  const end = new Promise((res) => { finish = res; });
  t.skip = () => finish('skipped');
  v.onended = () => finish('ended');
  v.onerror = () => finish('failed');
  v.ontimeupdate = () => t.progress(v.currentTime / (v.duration || 1));
  try {
    await v.play();
  } catch (e) {
    if (e.name === 'NotAllowedError' && !v.muted) {
      v.muted = true;
      try { await v.play(); } catch { finish('failed'); }
    } else {
      finish('failed');
    }
  }
  r.sleep(LOAD_TIMEOUT_MS).then(() => { if (v.currentTime === 0) finish('failed'); }, () => {});
  const announce = () => {
    t.set('playing', v.muted ? 'Tap for sound' : 'Tap to skip');
    setState({ video: v.muted ? 'playing, muted' : 'playing, with sound' });
    if (!v.muted) claimAudio(policy);
  };
  announce();
  t.onTap = () => {
    if (v.muted) {
      v.muted = false;
      announce();
    } else {
      t.skip();
    }
  };
  const result = await r.race(end);
  t.onTap = null;
  v.onended = v.onerror = v.ontimeupdate = null;
  v.pause();
  releaseAudio();
  return result;
}

function finishedState(result) {
  if (result === 'failed') return 'failed';
  return result === 'skipped' ? 'ended (skipped)' : 'ended';
}

async function videoBeat(r) {
  if (flags.scroll) {
    thread.scrollTop = 0;
    await r.sleep(SCROLL_AWAY_MS);
  }
  await typing(r, TYPING_MS);
  const m = makeInline(r, flags.fail);
  addRow('them', m.bubble);
  setState({ video: 'not started' });

  if (opt === 'O0') {
    todayPlayer(r, m);
    return;
  }

  setState({ thread: 'waiting on video', pending: m });
  const loaded = await r.race(m.loaded);
  if (loaded !== 'ok') return failVideo(r, m);

  let target = m;
  let sound = true;
  let policy = 'pause';
  if (GLOWS.includes(opt)) {
    await r.race(new Promise((res) => { m.onTap = res; }));
    m.onTap = null;
    m.bubble.classList.remove('glow');
    if (opt === 'O5') {
      m.set('idle', 'Playing fullscreen');
      target = makeFsTarget();
    }
  } else {
    await r.race(m.visible);
    if (opt === 'O2') sound = false;
    if (opt === 'O3') policy = 'duck';
    if (opt === 'O4') {
      m.set('idle', 'Playing fullscreen');
      target = makeFsTarget();
    }
  }
  setState({ pending: null });
  const result = await playOne(r, target, { sound, policy });
  if (opt === 'O4' || opt === 'O5') await hideFs();
  m.set(result === 'failed' ? 'failed' : 'ended', result === 'failed' ? '' : 'Watched');
  setState({ video: finishedState(result) });
  if (result === 'failed') await r.sleep(FAIL_WAIT_MS);
  setState({ thread: 'advancing' });
}

async function failVideo(r, m) {
  m.bubble.classList.remove('glow');
  m.set('failed');
  setState({ video: 'failed', pending: null });
  await r.sleep(FAIL_WAIT_MS);
  setState({ thread: 'advancing' });
}

function todayPlayer(r, m) {
  const v = m.video;
  m.loaded.then((res) => {
    if (!r.alive || res === 'ok') return;
    m.set('failed');
    setState({ video: 'failed' });
  });
  v.onplaying = () => {
    m.set('playing', '');
    setState({ video: 'playing, with sound' });
    claimAudio('stop');
  };
  v.onpause = () => {
    if (v.ended) return;
    m.set('paused');
    setState({ video: 'paused' });
  };
  v.onended = () => {
    m.set('ended', 'Watched');
    setState({ video: 'ended' });
  };
  v.ontimeupdate = () => m.progress(v.currentTime / (v.duration || 1));
  m.onTap = (e) => {
    if (m.phase === 'failed') return;
    if (e.target.closest('.vfsbtn')) return todayFullscreen(m);
    if (m.phase === 'playing') {
      v.pause();
    } else {
      v.muted = false;
      v.play().catch(() => {});
    }
  };
}

async function todayFullscreen(m) {
  const t = makeFsTarget();
  const at = m.video.currentTime;
  m.video.pause();
  t.video.currentTime = at;
  t.video.muted = false;
  t.set('playing', 'Tap to close');
  const close = async (done) => {
    t.video.onended = null;
    m.video.currentTime = t.video.currentTime;
    t.video.pause();
    await hideFs();
    if (done) {
      m.set('ended', 'Watched');
      setState({ video: 'ended' });
    }
  };
  t.onTap = () => close(false);
  t.video.onended = () => close(true);
  t.video.ontimeupdate = () => t.progress(t.video.currentTime / (t.video.duration || 1));
  t.video.play().then(() => {
    setState({ video: 'playing, fullscreen' });
    claimAudio('stop');
  }, () => close(false));
}

async function runScript(r) {
  let afterVideo = false;
  for (const beat of BEATS) {
    if (opt === 'O0' && afterVideo) await tapNext(r);
    if (beat.video) {
      await videoBeat(r);
      afterVideo = true;
    } else if (beat.voice) {
      await typing(r, TYPING_MS);
      addVoice();
      await r.sleep(GAP_MS);
    } else if (beat.from === 'me') {
      await r.sleep(ME_MS);
      addRow('me', textBubble(beat.text));
    } else {
      await typing(r, TYPING_MS);
      addRow('them', textBubble(beat.text));
      await r.sleep(GAP_MS);
    }
  }
  setState({ thread: 'finished' });
  showEnd();
}

async function tapNext(r) {
  const hint = document.createElement('div');
  hint.className = 'glass system hint';
  hint.textContent = 'Tap the thread for the next message';
  appendBlock(hint);
  setState({ thread: 'waiting for a tap on the thread' });
  await r.race(new Promise((res) => { gate = res; }));
  gate = null;
  hint.remove();
  setState({ thread: 'advancing' });
}

function appendBlock(el) {
  const wasAtBottom = atBottom();
  thread.append(el);
  lastSide = null;
  lastRow = null;
  if (wasAtBottom) thread.scrollTop = thread.scrollHeight;
  render();
}

function showEnd() {
  const next = OPT_IDS[(OPT_IDS.indexOf(opt) + 1) % OPT_IDS.length];
  const card = document.createElement('div');
  card.className = 'glass endcard';
  card.innerHTML = `
    <b>End of this option</b>
    <span>${opt} ${OPTIONS[opt].name}</span>
    <div class="endbtns">
      <button class="pill-btn" data-act="restart">Restart ${opt}</button>
      <button class="pill-btn next" data-act="next">Next option: ${next} ${OPTIONS[next].name}</button>
    </div>`;
  card.querySelector('[data-act="restart"]').addEventListener('click', restart);
  card.querySelector('[data-act="next"]').addEventListener('click', () => {
    const url = new URL(location.href);
    url.searchParams.set('opt', next);
    location.assign(url);
  });
  appendBlock(card);
}
thread.addEventListener('click', (e) => {
  if (e.target.closest('.vwrap, .voice')) return;
  gate?.();
});

function seedHistory() {
  HISTORY.forEach(([side, text]) => addRow(side, textBubble(text), { seed: true }));
  thread.scrollTop = thread.scrollHeight;
}

function restart() {
  run?.kill();
  fsEl.hidden = true;
  fsEl.classList.remove('show');
  fsEl.innerHTML = '';
  fsTarget = null;
  gate = null;
  thread.innerHTML = '';
  lastRow = null;
  lastSide = null;
  unseen = 0;
  audio.claim = null;
  if (audio.why) {
    audio.on = true;
    audio.why = '';
  }
  S.thread = 'advancing';
  S.video = 'not started';
  S.pending = null;
  seedHistory();
  applyAudio();
  const r = makeRun();
  run = r;
  runScript(r).catch((e) => { if (!(e instanceof Cancelled)) console.error(e); });
}

function setOpt(id) {
  opt = id;
  const url = new URL(location.href);
  url.searchParams.set('opt', id);
  history.replaceState(null, '', url);
  const o = OPTIONS[id];
  $('optDesc').textContent = `${id} ${o.name}: ${o.desc}`;
  $('tapNote').textContent = o.tap;
  $('audioNote').textContent = o.audio;
  restart();
}

thread.addEventListener('scroll', () => {
  if (atBottom()) unseen = 0;
  render();
});
pill.addEventListener('click', () => thread.scrollTo({ top: thread.scrollHeight, behavior: 'smooth' }));
$('restartBtn').addEventListener('click', restart);
$('audioBtn').addEventListener('click', toggleAudio);
$('scrollBtn').addEventListener('click', () => { flags.scroll = !flags.scroll; render(); });
$('failBtn').addEventListener('click', () => { flags.fail = !flags.fail; render(); });

const barObserver = new ResizeObserver(() => {
  document.body.style.setProperty('--bar-h', `${$('picker').offsetHeight + 16}px`);
});
barObserver.observe($('picker'));

const wanted = (new URLSearchParams(location.search).get('opt') || '').toUpperCase();
setOpt(OPT_IDS.includes(wanted) ? wanted : 'O5');

window.sampler = { S, audio, flags };
