import {
  STORE_TARGETS, MAX_FRAMES, pad2, canvasToBytes, downloadZip, sliceImage, suggestedFrames,
} from './export-utils.js';

const PREVIEW_HEIGHT_PX = 1000;
const FIRST_FRAME_S = 0.1;
const PAST_END_S = 1e7;
const APP_ICON = 'img/logo-on-dark.png';
const TABS = [
  { id: 'appstore', label: 'App Store' },
  { id: 'play', label: 'Google Play' },
  { id: 'cut', label: 'Cut pieces' },
];

function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v);
  }
  el.append(...kids.flat().filter((k) => k != null));
  return el;
}

const targetById = (id) => STORE_TARGETS.find((t) => t.id === id);

function asImg(canvas, cls) {
  const img = new Image();
  img.className = cls;
  img.src = canvas.toDataURL('image/jpeg', 0.86);
  return img;
}

const isVideo = (m) => m instanceof HTMLVideoElement;

function once(el, event) {
  return new Promise((resolve, reject) => {
    el.addEventListener(event, resolve, { once: true });
    el.addEventListener('error', reject, { once: true });
  });
}

function seek(video, seconds) {
  const done = once(video, 'seeked');
  video.currentTime = seconds;
  return done;
}

async function openVideo(url) {
  const video = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', src: url });
  await once(video, 'loadeddata');
  // Browser screen recordings report an endless duration until something seeks past the end.
  if (!Number.isFinite(video.duration)) await seek(video, PAST_END_S);
  await seek(video, Math.min(FIRST_FRAME_S, video.duration / 2));
  return video;
}

async function openImage(url) {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}

export function initStorePreview({ renderSceneFrames, sceneFrameCount }) {
  const $ = (id) => document.getElementById(id);
  const st = {
    source: 'scene', image: null, imageName: '', loadFailed: false, frames: 3,
    tab: 'appstore', appleDevice: 'iphone', slices: {}, busy: false,
  };

  const frameCount = () => (st.source === 'scene' ? sceneFrameCount() : st.frames);

  function slicesFor(target, w, hgt) {
    if (st.source === 'image' && st.image) return sliceImage(st.image, st.frames, w, hgt);
    if (st.source === 'scene') return renderSceneFrames(w, hgt);
    return [];
  }

  function buildPreviewSlices() {
    st.slices = {};
    for (const t of STORE_TARGETS) {
      const pw = Math.round((t.w * PREVIEW_HEIGHT_PX) / t.h);
      st.slices[t.id] = slicesFor(t, pw, PREVIEW_HEIGHT_PX).map((c) => asImg(c, 'shot'));
    }
  }

  async function download(targets) {
    if (st.busy) return;
    st.busy = true;
    renderControls();
    const files = {};
    for (const t of targets) {
      const frames = slicesFor(t, t.w, t.h);
      for (const [i, c] of frames.entries()) files[`${t.folder}/${pad2(i + 1)}-${t.w}x${t.h}.png`] = await canvasToBytes(c);
    }
    const name = targets.length === 1 ? `storycity-${targets[0].folder}.zip` : 'storycity-store-screenshots.zip';
    downloadZip(files, name);
    st.busy = false;
    renderControls();
  }

  async function loadMedia(file) {
    const url = URL.createObjectURL(file);
    st.source = 'image';
    try {
      const media = await (file.type.startsWith('video/') ? openVideo(url) : openImage(url));
      if (isVideo(media)) media.addEventListener('seeked', () => { if (st.image === media) { buildPreviewSlices(); renderView(); } });
      Object.assign(st, { image: media, imageName: file.name, loadFailed: false, frames: suggestedFrames(media, targetById('iphone')) });
    } catch {
      st.loadFailed = true;
    }
    refresh();
  }

  function videoScrubber(video) {
    const time = () => `${video.currentTime.toFixed(1)}s of ${video.duration.toFixed(1)}s`;
    const out = h('span', {}, time());
    const input = h('input', { type: 'range', id: 'videoTime', min: 0, max: video.duration, step: 0.05, value: video.currentTime });
    input.addEventListener('input', () => { video.currentTime = Number(input.value); out.textContent = time(); });
    return h('div', { class: 'field' }, h('label', {}, 'Moment in the video', out), input);
  }

  function renderControls() {
    const n = frameCount();
    const hasSource = st.source === 'scene' || st.image;
    const kids = [
      h('h3', {}, 'What to preview'),
      h('div', { class: 'field' }, h('div', { class: 'chips' },
        h('button', { class: st.source === 'scene' ? 'on' : '', onclick: () => { st.source = 'scene'; refresh(); } }, '3D studio scene'),
        h('button', { class: st.source === 'image' ? 'on' : '', onclick: () => { st.source = 'image'; refresh(); } }, 'One long image'))),
    ];
    if (st.source === 'scene') {
      kids.push(h('p', { class: 'note' }, `Uses the scene from the 3D studio tab, cut into ${n} frame${n > 1 ? 's' : ''}. Change the number of frames there.`));
    } else {
      kids.push(
        h('div', { class: 'field' },
          h('label', {}, 'Long image or video', h('span', {}, st.imageName || 'none yet')),
          h('button', { class: 'wide', onclick: () => $('longFile').click() }, st.image ? 'Choose another file…' : 'Choose an image or video…')),
        h('p', { class: 'note' }, 'You can also drop the file onto the preview. It is scaled to the store height and cut from left to right.'),
      );
      if (st.loadFailed) kids.push(h('p', { class: 'note warn' }, 'This browser could not open that file. Try a PNG, JPG or MP4.'));
      if (isVideo(st.image)) kids.push(videoScrubber(st.image));
      if (st.image) {
        const sel = h('select', {}, Array.from({ length: MAX_FRAMES }, (_, i) => h('option', { value: i + 1 }, String(i + 1))));
        sel.value = String(st.frames);
        sel.addEventListener('change', () => { st.frames = Number(sel.value); refresh(); });
        kids.push(h('div', { class: 'field' }, h('label', {}, 'Number of pieces', h('span', {}, `suggested: ${suggestedFrames(st.image, targetById('iphone'))}`)), sel));
      }
    }
    kids.push(h('h3', { style: 'margin-top:14px' }, 'Download'));
    kids.push(h('button', {
      class: 'primary wide', disabled: !hasSource || st.busy ? '' : null, onclick: () => download(STORE_TARGETS),
    }, st.busy ? 'Preparing…' : 'Download all store sizes'));
    for (const t of STORE_TARGETS) {
      kids.push(h('button', {
        class: 'wide', disabled: !hasSource || st.busy ? '' : null, onclick: () => download([t]),
      }, `${t.label} only · ${t.w}×${t.h}`));
    }
    kids.push(h('p', { class: 'note' }, `Every file is exactly the store size. ${n} piece${n > 1 ? 's' : ''} per size, zipped with one folder per store size.`));
    const over = STORE_TARGETS.filter((t) => n > t.maxShots);
    if (over.length) kids.push(h('p', { class: 'note warn' }, over.map((t) => `${t.label} accepts at most ${t.maxShots} screenshots.`).join(' ')));
    $('storeControls').replaceChildren(...kids);
  }

  const shots = (id) => (st.slices[id] || []).map((img) => img.cloneNode());

  function appHeader(store) {
    return h('div', { class: `listing-head ${store}` },
      h('img', { class: 'app-icon', src: APP_ICON, alt: '' }),
      h('div', { class: 'app-meta' },
        h('strong', {}, 'StoryCity'),
        h('span', {}, store === 'play' ? 'StoryCity' : '[App Store subtitle]')),
      h('span', { class: `get ${store}` }, store === 'play' ? 'Install' : 'Get'));
  }

  function appStoreView() {
    const device = st.appleDevice;
    const deviceChips = h('div', { class: 'chips center' }, STORE_TARGETS.filter((t) => t.store === 'appstore').map((t) => h('button', {
      class: t.id === device ? 'on' : '', onclick: () => { st.appleDevice = t.id; renderView(); },
    }, t.label)));
    const firstThree = shots(device).slice(0, 3);
    return [
      deviceChips,
      h('div', { class: 'store-phone ios' },
        h('p', { class: 'section-label' }, 'In search results (first three)'),
        h('div', { class: 'search-card' }, appHeader('appstore'),
          h('div', { class: `search-shots ${device}` }, firstThree)),
        h('p', { class: 'section-label' }, 'On the product page'),
        appHeader('appstore'),
        h('div', { class: `shot-row ios ${device}` }, shots(device))),
    ];
  }

  function playView() {
    return [
      h('div', { class: 'store-phone play' },
        appHeader('play'),
        h('p', { class: 'section-label' }, 'Screenshots on the listing'),
        h('div', { class: 'shot-row play' }, shots('play'))),
    ];
  }

  function cutView() {
    return STORE_TARGETS.map((t) => h('div', { class: 'cut-block' },
      h('p', { class: 'section-label' }, `${t.label} · ${frameCount()} × ${t.w}×${t.h}`),
      h('div', { class: 'cut-strip' }, (st.slices[t.id] || []).map((img, i) => h('figure', {},
        img.cloneNode(), h('figcaption', {}, String(i + 1)))))));
  }

  function renderView() {
    const view = $('storeView');
    const tabs = h('nav', { class: 'store-tabs' }, TABS.map((t) => h('button', {
      class: t.id === st.tab ? 'on' : '', onclick: () => { st.tab = t.id; renderView(); },
    }, t.label)));
    if (st.source === 'image' && !st.image) {
      view.replaceChildren(tabs, h('div', { class: 'empty' },
        h('p', {}, 'Choose or drop one long image or video to see it cut into store screenshots.'),
        h('button', { class: 'primary', onclick: () => $('longFile').click() }, 'Choose an image or video…')));
      return;
    }
    const body = st.tab === 'appstore' ? appStoreView() : st.tab === 'play' ? playView() : cutView();
    view.replaceChildren(tabs, h('div', { class: `store-body ${st.tab}` }, body));
  }

  function refresh() {
    buildPreviewSlices();
    renderControls();
    renderView();
  }

  $('longFile').addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (f) loadMedia(f);
    e.target.value = '';
  });
  const view = $('storeView');
  view.addEventListener('dragover', (e) => { e.preventDefault(); view.classList.add('drop'); });
  view.addEventListener('dragleave', () => view.classList.remove('drop'));
  view.addEventListener('drop', (e) => {
    e.preventDefault();
    view.classList.remove('drop');
    const f = [...e.dataTransfer.files].find((x) => /^(image|video)\//.test(x.type));
    if (f) loadMedia(f);
  });

  return { refresh };
}
