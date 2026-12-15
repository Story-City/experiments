const $ = (id) => document.getElementById(id);
const thread = $('thread');
const headStatus = $('headStatus');
const modal = $('badgeModal');

const TYPING_MS = 600;
const BEAT_DELAY_MS = 350;
const WORDS_PER_MINUTE = 300;
const MS_PER_MINUTE = 60000;
const MAX_READING_MS = 4000;
const ME_MS = 400;
const SERVER_MS = 700;
const AVATAR = 'img/quillbus.jpg';
const STATUS = 'Society for Art Demarcation';

const OPTIONS = {
  B0: {
    name: 'Today',
    desc: 'A mock-up of the app now: the badge pops up as soon as you enter the chapter, over the first message. The thread waits behind it.',
    when: 'On entering the chapter, as the server answers. It names the ending before you have read it.',
  },
  B1: {
    name: 'Hold, then pop-up',
    desc: 'The badge waits until the chapter’s last message is in, then pops up. Replies, or the end of the story, come after OK.',
    when: 'After the last message of the chapter, before the replies.',
  },
  B2: {
    name: 'Hold, then Chapter complete',
    desc: 'The badge waits until the last message, then a glowing Chapter complete message carries it in the thread. A tap opens it big. Replies show at the same time.',
    when: 'After the last message, inside a Chapter complete message. Nothing blocks the reader.',
  },
};
const OPT_IDS = Object.keys(OPTIONS);

const HISTORY = [
  ['them', 'The painting is screaming again.'],
  ['me', 'Paintings don’t scream.'],
  ['them', 'This one does. Every night at nine.'],
  ['them', 'crisp-E wants me to wipe the archive.'],
  ['them', 'Or we follow the signal and see where it goes.'],
];

const SCENES = {
  ending: {
    reply: 'Wipe it.',
    chapter: 'E3d (an ending)',
    badge: { name: 'Chaos Goblin', art: 'img/node-scream.jpg' },
    beats: [
      'You actually did it.',
      'The archive is gone. All of it.',
      'crisp-E is laughing. I have never heard a program laugh.',
      'Congratulations. You are a menace.',
    ],
    ending: true,
  },
  mid: {
    reply: 'Follow the signal.',
    chapter: 'mid-story chapter',
    badge: { name: 'Signal Chaser', art: 'img/node-sunflowers.jpg' },
    beats: [
      'Okay. The signal is coming from the old gallery.',
      'Third floor. The one they closed.',
      'Get there before nine.',
    ],
    replies: ['On my way.', 'Why nine?'],
    ending: false,
  },
};

const S = { chapter: 'previous chapter', thread: 'waiting for your reply', badge: 'not earned', shown: 0 };
let opt = 'B1';
let mid = true;
let run = null;
let gate = null;
let modalClosed = null;
let lastSide = null;
let lastRow = null;

class Cancelled extends Error {}

function makeRun() {
  let kill;
  const dead = new Promise((_, reject) => { kill = () => reject(new Cancelled()); });
  dead.catch(() => {});
  const r = {
    alive: true,
    race: (p) => Promise.race([p, dead]),
    sleep: (ms) => Promise.race([new Promise((res) => setTimeout(res, ms)), dead]),
    kill() { r.alive = false; kill(); },
  };
  return r;
}

function scene() {
  return mid ? SCENES.mid : SCENES.ending;
}

function render() {
  $('stChapter').textContent = S.chapter;
  $('stThread').textContent = S.thread;
  $('stBadge').textContent = S.badge;
  $('stShown').textContent = S.shown === 1 ? 'once' : `${S.shown} times`;
  $('midBtn').setAttribute('aria-pressed', String(!mid));
}

function setState(patch) {
  Object.assign(S, patch);
  render();
}

function addRow(side, bubble, { typing = false } = {}) {
  const prevSide = lastSide;
  const prevRow = lastRow;
  const row = document.createElement('div');
  row.className = `row ${side} last`;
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
  thread.scrollTop = thread.scrollHeight;
  if (typing) {
    row.restore = () => {
      row.remove();
      lastSide = prevSide;
      lastRow = prevRow;
      prevRow?.classList.add('last');
    };
  }
  return row;
}

function appendBlock(el) {
  thread.append(el);
  lastSide = null;
  lastRow = null;
  thread.scrollTop = thread.scrollHeight;
}

function textBubble(text) {
  const b = document.createElement('div');
  b.className = 'glass bubble';
  b.textContent = text;
  return b;
}

function showModal() {
  const { badge } = scene();
  $('badgeArt').src = badge.art;
  $('badgeName').textContent = badge.name;
  modal.hidden = false;
  setState({ badge: 'showing', shown: S.shown + 1 });
  return new Promise((res) => { modalClosed = res; });
}

function closeModal() {
  if (modal.hidden) return;
  modal.hidden = true;
  setState({ badge: 'seen' });
  modalClosed?.();
  modalClosed = null;
}

async function clear(r, label) {
  if (modal.hidden) return;
  const before = S.thread;
  setState({ thread: `held by the badge (${label})` });
  await r.race(new Promise((res) => {
    const prev = modalClosed;
    modalClosed = () => { prev?.(); res(); };
  }));
  setState({ thread: before });
}

function readingMs(text) {
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.min((words / WORDS_PER_MINUTE) * MS_PER_MINUTE, MAX_READING_MS);
}

function skippable(r, ms) {
  return r.race(new Promise((res) => {
    const t = setTimeout(() => { gate = null; res(); }, ms);
    gate = () => { clearTimeout(t); gate = null; res(); };
  }));
}

async function typing(r) {
  const b = document.createElement('div');
  b.className = 'glass bubble typing-bubble';
  b.innerHTML = '<i></i><i></i><i></i>';
  const row = addRow('them', b, { typing: true });
  headStatus.textContent = 'typing…';
  headStatus.classList.add('typing');
  await skippable(r, TYPING_MS);
  await clear(r, 'typing paused');
  row.restore();
  headStatus.textContent = STATUS;
  headStatus.classList.remove('typing');
}

async function readingPause(r, text) {
  setState({ thread: 'reading pause (a tap skips it)' });
  await skippable(r, Math.max(readingMs(text), BEAT_DELAY_MS));
  await clear(r, 'reading pause');
  setState({ thread: 'playing' });
}

function chips(r, labels) {
  const wrap = document.createElement('div');
  wrap.className = 'choices';
  appendBlock(wrap);
  setState({ thread: 'waiting for your reply' });
  return r.race(new Promise((res) => {
    labels.forEach((label, i) => {
      const b = document.createElement('button');
      b.className = `glass choice${i === 0 ? ' action' : ''}`;
      b.textContent = label;
      b.addEventListener('click', () => { wrap.remove(); res(label); });
      wrap.append(b);
    });
    thread.scrollTop = thread.scrollHeight;
  }));
}

function badgeMessage() {
  const { badge } = scene();
  const el = document.createElement('button');
  el.className = 'glass badge-msg';
  el.innerHTML = `<img src="${badge.art}" alt=""><span>Chapter complete<b>${badge.name}</b><i>Badge earned</i></span>`;
  el.addEventListener('click', () => {
    el.classList.add('opened');
    showModal();
  });
  appendBlock(el);
  setState({ badge: 'in the thread, not opened' });
}

function endCard({ celebrate }) {
  const { badge } = scene();
  const next = OPT_IDS[(OPT_IDS.indexOf(opt) + 1) % OPT_IDS.length];
  const card = document.createElement('div');
  card.className = `glass endcard${celebrate ? ' celebration' : ''}`;
  card.innerHTML = `
    <b>${celebrate ? 'Story complete' : 'End of this option'}</b>
    ${celebrate ? `<div class="earned"><img src="${badge.art}" alt="">${badge.name}</div><span>The end celebration, as the app shows it</span>` : ''}
    <span>${opt} ${OPTIONS[opt].name}</span>
    <div class="endbtns">
      <button class="pill-btn" data-act="restart">Restart ${opt}</button>
      <button class="pill-btn next" data-act="next">Next option: ${next} ${OPTIONS[next].name}</button>
    </div>`;
  card.querySelector('[data-act="restart"]').addEventListener('click', restart);
  card.querySelector('[data-act="next"]').addEventListener('click', () => setOpt(next));
  appendBlock(card);
  if (celebrate) setState({ shown: S.shown + 1 });
}

async function runScript(r) {
  const sc = scene();
  const reply = await chips(r, [sc.reply]);
  await r.sleep(ME_MS);
  addRow('me', textBubble(reply));
  setState({ chapter: sc.chapter, thread: 'playing' });

  r.sleep(SERVER_MS).then(() => {
    if (!r.alive) return;
    setState({ badge: opt === 'B0' ? 'earned' : 'earned, waiting' });
    if (opt === 'B0') showModal();
  }).catch(() => {});

  for (let i = 0; i < sc.beats.length; i++) {
    if (i > 0) await readingPause(r, sc.beats[i - 1]);
    await typing(r);
    addRow('them', textBubble(sc.beats[i]));
  }
  await readingPause(r, sc.beats[sc.beats.length - 1]);

  if (opt === 'B1') {
    setState({ thread: 'held by the badge (chapter finished)' });
    await r.race(showModal());
  } else if (opt === 'B2') {
    badgeMessage();
  }

  if (sc.ending) {
    setState({ thread: 'finished' });
    endCard({ celebrate: true });
    return;
  }
  const picked = await chips(r, sc.replies);
  await r.sleep(ME_MS);
  addRow('me', textBubble(picked));
  setState({ thread: 'finished' });
  endCard({ celebrate: false });
}

thread.addEventListener('click', (e) => {
  if (e.target.closest('.choice, .badge-msg, .endcard')) return;
  gate?.();
});
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
$('badgeOk').addEventListener('click', closeModal);

function seedHistory() {
  HISTORY.forEach(([side, text]) => addRow(side, textBubble(text)));
}

function restart() {
  run?.kill();
  modal.hidden = true;
  modalClosed = null;
  gate = null;
  thread.innerHTML = '';
  lastRow = null;
  lastSide = null;
  headStatus.textContent = STATUS;
  headStatus.classList.remove('typing');
  Object.assign(S, { chapter: 'previous chapter', thread: 'waiting for your reply', badge: 'not earned', shown: 0 });
  seedHistory();
  render();
  const r = makeRun();
  run = r;
  runScript(r).catch((e) => { if (!(e instanceof Cancelled)) console.error(e); });
}

function setOpt(id) {
  opt = id;
  const url = new URL(location.href);
  url.searchParams.set('opt', id);
  if (mid) url.searchParams.delete('scene');
  else url.searchParams.set('scene', 'ending');
  history.replaceState(null, '', url);
  const o = OPTIONS[id];
  $('optDesc').textContent = `${id} ${o.name}: ${o.desc}`;
  $('whenNote').textContent = o.when;
  restart();
}

$('restartBtn').addEventListener('click', restart);
$('midBtn').addEventListener('click', () => {
  mid = !mid;
  setOpt(opt);
});

const barObserver = new ResizeObserver(() => {
  document.body.style.setProperty('--bar-h', `${$('picker').offsetHeight + 16}px`);
});
barObserver.observe($('picker'));

const params = new URLSearchParams(location.search);
mid = params.get('scene') !== 'ending';
const wanted = (params.get('opt') || '').toUpperCase();
setOpt(OPT_IDS.includes(wanted) ? wanted : 'B2');

window.sampler = { S };
