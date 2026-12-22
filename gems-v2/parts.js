// Drawing helpers shared by every Gems V2 version: icons, map, dial, bar, gem card.
const { W, W2 } = await import(`./words.js${window.CACHE_V || ''}`);

export const IMG = {
  photo: 'img/photo-tvs.jpg', photo2: 'img/photo-stairs.jpg', elf: 'img/gem-elf.svg',
  tabbar: 'img/tabbar-today.png', welcome: 'img/welcome-today.jpg', loc: 'img/location-today.jpg', arrival: 'img/arrival-today.jpg',
  ltSignin: 'img/t511-lt-signin.jpg', ltLocation: 'img/t511-lt-location.jpg', ltCard: 'img/t511-lt-card.jpg',
  far: 'img/t511-far.jpg', mall: 'img/t511-mall.jpg', panned: 'img/t511-panned.jpg', sampleChat: 'img/t511-sample-chat.jpg', afterLogin: 'img/t511-after-login.jpg',
};
export const TABBAR_W = { a: 318, b: 346, c: 366 };
export const TABBAR_BOTTOM = { a: 32, b: 28, c: 24 };
export const FORM_TEXT = { a: 16, b: 18, c: 20 };
export const CONTINUE_TEXT = { a: 14, b: 18 };
export const DIAMOND_TINT = '#FFBCBC';
export const LIKED_TINT = '#FF7AAB';
export const MINE_TINT = '#CDD6EA';
export const NEW_TINT = '#8BFEF8';

export const diamond = (size = 33) => `<svg viewBox="0 0 334 306" width="${size}" height="${size}" aria-hidden="true"><defs><linearGradient id="dt${size}" x1="167" y1="20.9" x2="167" y2="104.3" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#55B6DD"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><path d="M97.4167 20.8633H236.583L313.125 104.318L167 285.136L20.875 104.318L97.4167 20.8633Z" fill="#E4E0F4"/><path d="M97.4219 20.8633H236.589L208.755 104.318H125.255L97.4219 20.8633Z" fill="url(#dt${size})" fill-opacity=".28"/><path d="M97.4219 20.8633V23.5L124.5 99.5H29L97.4219 20.8633Z" fill="${DIAMOND_TINT}" fill-opacity=".28"/><path d="M237.5 23.5L305 99.5H208L237.5 23.5Z" fill="${DIAMOND_TINT}" fill-opacity=".28"/><path d="M125.25 104.316H208.75L167 285.134L125.25 104.316Z" fill="#8BFEF8" fill-opacity=".14"/><path d="M125.25 104.316L167 285.134L208.75 104.316M20.875 104.316H313.125" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="10" stroke-linejoin="round"/><path d="M97.4167 20.8633H236.583L313.125 104.318L167 285.136L20.875 104.318L97.4167 20.8633Z" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="7" stroke-linejoin="round"/></svg>`;
export const outline = (color = MINE_TINT, size = 33) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><path d="M6.5 3.5H17.5L22 9L12 21L2 9L6.5 3.5Z" fill="none" stroke="${color}" stroke-width="1.75" stroke-linejoin="round"/></svg>`;
export const HEART_D = 'M12 21.35L10.55 20.03C5.4 15.36 2 12.27 2 8.5C2 5.41 4.42 3 7.5 3C9.24 3 10.91 3.81 12 4.95C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.41 22 8.5C22 12.27 18.6 15.36 13.45 20.03L12 21.35Z';
export const heart = (fill = 'none', stroke = '#fff') => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_D}" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/></svg>`;
export const sparkle = (color = '#fff') => `<svg class="spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C12.6 7 17 11.4 24 12C17 12.6 12.6 17 12 24C11.4 17 7 12.6 0 12C7 11.4 11.4 7 12 0Z" fill="${color}"/></svg>`;
export const chevron = '<svg width="14" height="22" viewBox="0 0 14 22" aria-hidden="true"><path d="M11 2L3 11L11 20" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const chev = dir => `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="${dir === 'l' ? 'M8 1L3 6L8 11' : 'M4 1L9 6L4 11'}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const dotsIcon = '<svg width="20" height="6" viewBox="0 0 20 6" aria-hidden="true"><circle cx="3" cy="3" r="2.4" fill="#fff"/><circle cx="10" cy="3" r="2.4" fill="#fff"/><circle cx="17" cy="3" r="2.4" fill="#fff"/></svg>';
export const pinIcon = '<svg width="16" height="18" viewBox="0 0 21 21" aria-hidden="true"><path d="M10.5 1.3C6.2 1.3 2.6 4.8 2.6 9.1C2.6 13.7 7.6 17.4 10.5 19.7C13.4 17.4 18.4 13.7 18.4 9.1C18.4 4.8 14.8 1.3 10.5 1.3ZM10.5 12C8.9 12 7.6 10.7 7.6 9.1C7.6 7.5 8.9 6.2 10.5 6.2C12.1 6.2 13.4 7.5 13.4 9.1C13.4 10.7 12.1 12 10.5 12Z" fill="#fff"/></svg>';
export const camIcon = (c = '#fff', s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5H7L8.6 5H15.4L17 7.5H20C21.1 7.5 22 8.4 22 9.5V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V9.5C2 8.4 2.9 7.5 4 7.5Z" fill="none" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="13.5" r="3.6" fill="none" stroke="${c}" stroke-width="1.8"/></svg>`;
export const flipIcon = '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9A7.5 7.5 0 0 1 18.5 7M19 15A7.5 7.5 0 0 1 5.5 17" fill="none" stroke="#1e9bff" stroke-width="2.2" stroke-linecap="round"/><path d="M18.8 3.5V7.4H14.9M5.2 20.5V16.6H9.1" fill="none" stroke="#1e9bff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const retakeIcon = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12A8 8 0 1 0 7 5.8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M7.5 2V6.3H3.2" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const xIcon = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3L13 13M13 3L3 13" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>';
export const avatarIcon = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="#dcd6f5" stroke-width="1.8"/><circle cx="12" cy="10" r="3.2" fill="none" stroke="#dcd6f5" stroke-width="1.8"/><path d="M6.5 18.5C7.6 16.2 9.6 15 12 15C14.4 15 16.4 16.2 17.5 18.5" fill="none" stroke="#dcd6f5" stroke-width="1.8"/></svg>';
export const sendIcon = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5L21 3L13.5 21L11 13L3 11.5Z" fill="#fff"/></svg>';

export const flagIcon = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4M5 4H17L15 8L17 12H5" fill="none" stroke="#ff6b6b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const blockIcon = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="#ff6b6b" stroke-width="2"/><path d="M6 6L18 18" stroke="#ff6b6b" stroke-width="2"/></svg>';
export const circleIcon = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="9" r="3" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16" cy="9" r="3" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M2.5 19C3.3 16.2 5.4 14.5 8 14.5C10.6 14.5 12.7 16.2 13.5 19M12.5 15.2C13.5 14.7 14.7 14.5 16 14.5C18.6 14.5 20.7 16.2 21.5 19" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>';
export const whoSeg = (who, circle) => {
  const segs = [['priv', outline('#fff', 22), W.form.private], ...(circle ? [['circle', circleIcon, W2.who.circle]] : []), ['pub', diamond(22), W.form.public]];
  return segs.map(([k, ic, t]) => `<span class="${k === who ? 'on' : ''}">${ic}${t}</span>`).join('');
};
export const statusBar = () => `<div class="sb dark"><span>9:41</span><span class="island"></span><span class="icons"><svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1" fill="#fff"/><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="#fff"/><rect x="10" y="3" width="3" height="9" rx="1" fill="#fff"/><rect x="15" y="0" width="3" height="12" rx="1" fill="#fff"/></svg><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><path d="M8 11.5L5.6 9A3.4 3.4 0 0 1 10.4 9ZM3.2 6.6A6.8 6.8 0 0 1 12.8 6.6L11.4 8A4.8 4.8 0 0 0 4.6 8ZM.8 4.2A10.2 10.2 0 0 1 15.2 4.2L13.8 5.6A8.2 8.2 0 0 0 2.2 5.6Z" fill="#fff"/></svg><svg width="27" height="13" viewBox="0 0 27 13" aria-hidden="true"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="#fff" stroke-opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2" fill="#4cd964"/><rect x="24.5" y="4.5" width="1.6" height="4" rx=".8" fill="#fff" fill-opacity=".4"/></svg></span></div>`;

export const PINS = [
  { x: 300, y: 560, id: 'tv' },
  { x: 92, y: 300, id: 'b', visited: true },
  { x: 318, y: 250, id: 'c' },
  { x: 120, y: 640, id: 'd', visited: true },
];
export const mapLayer = (opts = {}) => {
  const pins = PINS.map(p => {
    const cls = ['pin'];
    if (opts.newFilter && p.visited) cls.push('visited');
    if (opts.selected === p.id) cls.push('selected');
    const spark = opts.newFilter && !p.visited ? sparkle(NEW_TINT) : '';
    return `<div class="${cls.join(' ')}" style="left:${p.x}px;top:${p.y}px">${spark}${diamond(33)}</div>`;
  }).join('');
  return `<div class="map">${pins}<div class="youdot" style="left:${opts.youX ?? 195}px;top:${opts.youY ?? 430}px"></div></div>`;
};

// GemScopeDial: centre item glows and sits 14 lower; neighbours at ±64, scale .72, opacity .75
export const dial = (mode = 'three') => {
  const items = mode === 'four'
    ? [{ html: heart(LIKED_TINT, LIKED_TINT), x: -64 }, { html: diamond(33), x: 0, on: true, spark: true }, { html: outline(MINE_TINT), x: 64 }]
    : [{ html: outline(MINE_TINT), x: -64 }, { html: diamond(33), x: 0, on: true }, { html: heart(LIKED_TINT, LIKED_TINT), x: 64 }];
  if (mode === 'mine') items.splice(0, 3, { html: heart(LIKED_TINT, LIKED_TINT), x: -64 }, { html: outline(MINE_TINT), x: 0, on: true }, { html: diamond(33), x: 64 });
  const [title, sub] = mode === 'four' ? [W.dial.newTitle, W.dial.newSub] : mode === 'mine' ? [W.dial.mineTitle, W.dial.mineSub] : [W.dial.allTitle, W.dial.allSub];
  const its = items.map(i => {
    const y = i.x === 0 ? 14 : 0;
    const s = i.x === 0 ? 1 : 0.72;
    const op = i.x === 0 ? 1 : 0.75;
    return `<div class="it${i.on ? ' on' : ''}" style="transform:translate(${i.x}px,${y}px) scale(${s});opacity:${op}">${i.html}${i.spark ? `<span style="position:absolute;top:2px;right:2px;width:12px;height:12px">${sparkle(NEW_TINT).replace('class="spark"', 'width="12" height="12"')}</span>` : ''}</div>`;
  }).join('');
  return `<div class="avatar">${avatarIcon}</div><div class="dial"><div class="t">${title}</div><div class="s">${sub}</div><div class="arc"><svg class="line" viewBox="0 0 232 64" aria-hidden="true"><path d="M8 0 Q116 80 224 0" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="12"/><path d="M8 0 Q116 80 224 0" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1.5"/></svg>${its}</div></div>`;
};

export const tabBar = (size = 'a') => `<div class="scrim"></div><div class="tabbar" style="width:${TABBAR_W[size]}px;bottom:${TABBAR_BOTTOM[size]}px"><img src="${IMG.tabbar}" alt="Home, Feed, the create button, Map, Library"></div>`;
export const elf = (text, top) => `<div class="elf" style="top:${top}px"><span>${text}</span><img src="${IMG.elf}" alt=""></div>`;

export const likePill = (aligned, n = W.gem.likes) => `<div class="like${aligned ? '' : ' today'}">${heart()}<span>${n}</span></div>`;
export const gemCard = (o = {}) => {
  const variant = o.variant || 'a';
  const cls = variant === 'b' ? ' photo-first' : variant === 'c' ? ' sheet' : '';
  const status = o.status || W.status.away;
  const button = o.button || `<button class="btn-grad flex">${W.gem.navigate}</button>`;
  const img = variant === 'c'
    ? `<div class="img" style="background-image:url(${IMG.photo})"><div class="dots"><i class="on"></i><i></i><i></i></div></div>`
    : `<div class="img" style="background-image:url(${IMG.photo})"></div>`;
  const body = `<div class="body"><div class="dist">${diamond(22)}<span>${status}</span></div><h3>${W.gem.title}</h3><p class="desc">${o.desc || W.gem.desc}</p><div class="by">${o.by || W.gem.byline}</div></div>`;
  const row = variant === 'a' ? `<div class="row">${body}${img}</div>` : `<div class="row">${img}${body}</div>`;
  return `<div class="card${cls}">${variant === 'c' ? '<div class="grab"></div>' : ''}${row}<div class="actions">${button}${likePill(o.aligned !== false && o.aligned !== 'a')}<div class="circ">${dotsIcon}</div></div></div>`;
};

export const mapScreen = (o = {}) => `${mapLayer(o)}${dial(o.dial)}${o.extra || ''}${tabBar(o.bar)}`;

const PHONE_W = 390;
const FIT_GUTTER = 16;
export const fitPhone = () => {
  const fit = () => document.documentElement.style.setProperty('--fit', String(Math.min(1, (innerWidth - FIT_GUTTER) / PHONE_W)));
  addEventListener('resize', fit);
  fit();
};
