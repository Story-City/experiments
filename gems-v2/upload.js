// Gems V2.2: make a gem from a photo already on the phone. A clickable flow:
// create button, choose, the phone's own picker, place, New gem form, saved.
const { W, W2, W3 } = await import(`./words.js${window.CACHE_V || ''}`);
const { IMG, MINE_TINT, outline, diamond, chevron, pinIcon, camIcon, flipIcon, xIcon, whoSeg, statusBar, mapLayer, dial, tabBar, fitPhone } = await import(`./parts.js${window.CACHE_V || ''}`);

const HOLD_MS = 450;
const SAVE_MS = 900;
const MAP_ZOOM = 1.7;
const PHONE_W = 390;
const PHONE_H = 844;
const AIM = { x: 195, y: 372 };
const YOU = { x: 331, y: 731 };
const PARK = { x: 230, y: 860 };
const NAME_MAX = 40;
const DETAILS_MAX = 120;
const FAR_TILE = 220;
const ZOOMS = ['.5', '1x', '2'];
const MINI_PIN = 24;
const NO_PHOTO = 'no';
const FORM_MAP = { x: 179, y: 107 };

const PHOTOS = {
  known: { img: 'img/photo-tvs.jpg', spot: { x: 445, y: 884 }, place: W3.places.taken },
  none: { img: 'img/photo-screens.jpg' },
  far: { img: 'img/photo-stairs.jpg', spot: { x: 300, y: 600 }, place: W3.places.far, far: true },
  home: { img: 'img/photo-tree.jpg', spot: { x: 240, y: 561 }, place: W3.places.home },
  small: { img: 'img/photo-rocks.jpg', spot: { x: 445, y: 884 }, place: W3.places.taken },
};
const SEARCH = [
  { place: W3.places.here, spot: YOU },
  { place: W3.places.park, spot: PARK },
  { place: W3.places.far, spot: PHOTOS.far.spot, far: true },
];

const photosIcon = (c = '#fff', s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" fill="none" stroke="${c}" stroke-width="1.8"/><circle cx="8.5" cy="9.5" r="1.8" fill="${c}"/><path d="M3.5 17.5L9 13L12.5 16L16.5 11.5L20.5 15.5" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const searchIcon = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="#fff" stroke-width="2"/><path d="M15.5 15.5L20.5 20.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
const hereIcon = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5L21 3L13.5 21L11 13L3 11.5Z" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/></svg>';
const pips = at => `<div class="pips" role="img" aria-label="Step ${at} of 2"><i class="${at === 1 ? 'on' : ''}"></i><i class="${at === 2 ? 'on' : ''}"></i></div>`;

const STEPS = [
  ['map', 'Create button'], ['choose', 'Take or choose'], ['photos', 'Your photos'], ['place', 'Place'], ['gem', 'New gem'], ['saved', 'Saved'],
];
const PANELS = [
  { id: 'photo', title: 'Photo picked', on: ['photos', 'place', 'gem', 'saved'], tip: 'What the phone knows about the photo. You can also pick one in the photo grid.',
    options: [['known', 'Knows where', 'The photo carries the spot it was taken.'], ['none', 'No place', 'No location in it: common on Android, and for screenshots or photos sent by a friend.'], ['far', 'Far away', 'Taken in another city.'], ['home', 'Near home', 'Taken where you usually start your walks.'], ['small', 'Too small', 'Under 300 pixels: the server refuses it.'], ['no', 'No photo', 'A private gem with no photo. The server needs a photo today, so this needs dev work.']] },
  { id: 'entry', title: 'Way in', on: ['map', 'choose'], tip: 'What the create button does.', pick: 'b',
    options: [['a', 'Camera only', 'Today: the phone\'s own camera opens. No way to use an older photo.'], ['b', 'Choice sheet', 'Three choices, side by side. One extra tap for everyone who takes a photo.'], ['c', 'Hold for photos', 'Tap stays the camera; press and hold opens your photos. Fast, but hidden.'], ['d', 'Form first', 'The New gem form opens empty, with the same choices in the photo space.'], ['e', 'In the camera', 'Our own camera, with your photos in the bottom left, like Google Lens. The phone\'s own camera has no such button, so our in-app camera would have to come back.']] },
  { id: 'lib', title: 'Photos button', on: ['choose'], when: () => picks.entry === 'e', tip: 'The button at the bottom left of the camera.', pick: 'b',
    options: [['a', 'Latest photo', 'A small picture of your newest photo. The most familiar, but the phone has to ask for access to your photos first.'], ['b', 'Photos symbol', 'No permission needed: the phone only shares the photo you pick.'], ['c', 'Symbol and word', 'Same, with the word Photos under it. The clearest for first-timers.']] },
  { id: 'where', title: 'Where it goes', on: ['place', 'gem'], when: () => !noPhoto(), tip: 'How the gem gets its place on the map.', pick: 'a',
    options: [['a', 'Set for you', 'Goes where the photo was taken; you only see the map if the photo has no place.'], ['b', 'Always check', 'The map step shows every time, already on the right spot.'], ['c', 'Ask each time', 'Where I took it, where I am now, or pick on the map.']] },
  { id: 'line', title: 'Place on the form', on: ['gem'], when: () => !noPhoto(), tip: 'How the form shows where the gem will be.', pick: 'b',
    options: [['a', 'On the photo', 'Today\'s place label, with Change beside it.'], ['b', 'Map row', 'A small map, the place and how it was set, with Change.']] },
  { id: 'who', title: 'Starts as', on: ['gem'], when: () => !noPhoto(), tip: 'Which choice is picked when the form opens.', pick: 'b',
    options: [['a', 'Public', 'Today: Public is picked.'], ['b', 'Private', 'Photos on a phone are often of home and family, so sharing is a deliberate tap.']] },
  { id: 'homeAsk', title: 'Public near home', on: ['gem'], only: 'home', tip: 'Tap Public, then Save, to see it.', pick: 'b',
    options: [['a', 'Just saves', 'Today: no warning.'], ['b', 'Asks first', 'Says it\'s close to home and offers to keep it private.']] },
  { id: 'farAsk', title: 'Far-away gems', on: ['gem'], only: 'far', tip: 'A gem in a city you are not in.', pick: 'a',
    options: [['a', 'Allowed', 'It goes where the photo was taken, public or private.'], ['b', 'Private only', 'You can keep it, but not share it until you are nearby.']] },
  { id: 'smallAsk', title: 'Too small', on: ['photos', 'gem'], only: 'small', tip: 'When the player finds out.', pick: 'b',
    options: [['a', 'After Save', 'Today: you fill in the form, then "Please try again".'], ['b', 'Right away', 'Says so before the form, with Choose another.']] },
  { id: 'words', title: 'Sample words', on: ['gem'], tip: 'Fill the form in, or start empty and type. Save needs both boxes, as today.',
    options: [['full', 'Filled', ''], ['empty', 'Empty', '']] },
];
const NOTES = {
  map: ['The app opens the phone\'s own camera now, so an Upload button can\'t sit inside it. The choice has to come first.'],
  choose: ['The second line says which one to pick.', 'A gem with no photo stays private, so the map everyone sees is always photos.'],
  photos: ['This screen belongs to the phone; we can\'t design it. It shows the app only the photo you pick.', 'One photo, as decided in the field test.'],
  place: ['Never quietly pins the gem where you\'re standing: you may be on the couch.', 'Search is for photos from another part of town, or another town.'],
  gem: ['Today\'s form, with the place made visible.', 'The photo button lets you take or choose another, and your words stay.'],
  saved: ['The map opens on the new gem, even if you\'re somewhere else.'],
};

const CAMERA_NOTES = [
  'Taking a photo stays one tap away, and the photos button is where Google Lens has it. TikTok and iNaturalist use the right side.',
  'It needs our own camera again. The Dec 20 testers missed zoom, so it\'s here too.',
];

const params = new URLSearchParams(location.search);
const picks = Object.fromEntries(PANELS.map(p => [p.id, p.pick || p.options[0][0]]));
if (params.get('photo') === NO_PHOTO || PHOTOS[params.get('photo')]) picks.photo = params.get('photo');
const state = {
  step: STEPS.some(([k]) => k === params.get('step')) ? params.get('step') : 'map',
  hasPhoto: true, spot: null, place: '', far: false, from: 'taken', placed: false, usedPlaceStep: false,
  changing: false, askMap: false, choosing: false, camera: false, small: false, ask: false, saving: false, error: false, search: false, zoom: '1x',
  who: 'priv', text: {}, draft: ['', ''], keep: null, timer: 0,
};

const phone = document.getElementById('phone');
const rail = document.getElementById('rail');
const notesBox = document.getElementById('notesFor');
const pickNote = document.getElementById('pickNote');

const noPhoto = () => picks.photo === NO_PHOTO;
const photo = () => PHOTOS[picks.photo] || {};
const knows = () => !!photo().spot;
const lockedPrivate = () => noPhoto() || (state.far && picks.farAsk === 'b');
const needsPlaceStep = () => !noPhoto() && (picks.where !== 'a' || !knows());
const text = () => {
  if (!state.text[picks.photo]) state.text[picks.photo] = picks.words === 'full' ? [...W3.samples[picks.photo]] : ['', ''];
  return state.text[picks.photo];
};
const placeFrom = (from, spot, place, far = false) => Object.assign(state, { from, spot: { ...spot }, place, far, placed: true });
const placeForPhoto = () => {
  if (noPhoto()) placeFrom('here', YOU, W3.places.here);
  else if (knows()) placeFrom('taken', photo().spot, photo().place, !!photo().far);
  else Object.assign(state, { from: 'hand', spot: { ...YOU }, place: W3.places.here, far: false, placed: false });
};
const nameOf = ({ x, y }) => {
  if (state.far) return W3.places.far;
  if (Math.abs(y - PARK.y) < 60 && x < 270) return W3.places.park;
  if (Math.abs(y - YOU.y) < 70) return W3.places.here;
  return y < YOU.y ? W3.places.home : W3.places.taken;
};

// ---- screens -------------------------------------------------------------------------------
const option = (act, icon, title, sub) => `<button class="opt" data-act="${act}"><span class="ic">${icon}</span><span><b>${title}</b><small>${sub}</small></span></button>`;
const tile = (act, icon, label, title, sub) => `<button class="tile" data-act="${act}" aria-label="${label}">${icon}<b>${title}</b><small>${sub}</small></button>`;
const photoTiles = () => tile('take', camIcon('#57b4ff', 28), W3.choose.take, W3.choose.takeShort, W3.choose.takeSub) + tile('pick', photosIcon('#57b4ff', 28), W3.choose.pick, W3.choose.pickShort, W3.choose.pickSub);
const allTiles = () => photoTiles() + tile('noPhoto', outline('#57b4ff', 28), W3.choose.none, W3.choose.noneShort, W3.choose.noneSub);
const chooseSheet = (title = W3.choose.title, tiles = allTiles()) => `<div class="sheet-dim" data-act="closeChoose"></div><div class="bsheet up" role="dialog" aria-label="${title}"><div class="grab"></div><h3>${title}</h3><div class="tiles">${tiles}</div><button class="later" data-act="closeChoose">${W3.choose.cancel}</button></div>`;
const createHit = '<button class="createhit" data-act="create" aria-label="Make a gem"></button>';
const homeMap = extra => `${statusBar()}${mapLayer()}${dial()}${tabBar()}${createHit}${extra || ''}`;
const LIB_LOOK = {
  a: `<i class="othumb" style="background-image:url(${PHOTOS.known.img})"></i>`,
  b: `<i class="osym">${photosIcon('#fff', 26)}</i>`,
  c: `<i class="osym">${photosIcon('#fff', 26)}</i><small>${W3.camera.photos}</small>`,
};
const appCamera = () => `${statusBar()}<div class="ourcam"><div class="live" style="background-image:url(img/photo-tree.jpg)"></div><button class="camx" data-act="${state.camera ? 'camCancel' : 'closeChoose'}" aria-label="${W3.choose.cancel}">${xIcon}</button>${state.camera ? '' : `<button class="camnone" data-act="noPhoto">${outline('#fff', 18)}${W3.choose.noneSkip}</button>`}
  <div class="ozoom" role="group" aria-label="${W3.camera.zoom}">${ZOOMS.map(z => `<button data-zoom="${z}" aria-pressed="${state.zoom === z}">${z}</button>`).join('')}</div>
  <div class="ourbar"><button class="olib" data-act="pick" aria-label="${W3.choose.pick}">${LIB_LOOK[picks.lib]}</button><button class="shutter3" data-act="shoot" aria-label="${W3.choose.take}"></button><button class="oflip" aria-label="${W3.camera.flip}">${flipIcon}</button></div></div>`;
const cameraScreen = () => picks.entry === 'e' ? appCamera() : `${statusBar()}<div class="phonecam"><div class="live" style="background-image:url(${IMG.photo})"></div><div class="cambar"><button data-act="camCancel">${W3.choose.cancel}</button><button class="shutter2" data-act="shoot" aria-label="${W3.choose.take}"></button><span></span></div></div>`;

const photosScreen = () => {
  const tiles = Object.entries(PHOTOS).map(([k, p]) => `<button data-photo="${k}" style="background-image:url(${p.img})" aria-label="Photo: ${W3.samples[k][0]}"></button>`).join('');
  return `${homeMap()}<div class="sheet-dim"></div><div class="picker up"><div class="phd"><button class="px" data-act="closePhotos" aria-label="${W3.choose.cancel}">${xIcon}</button><div class="pseg"><span class="on">Photos</span><span>Collections</span></div><span class="px ghosted"></span></div><div class="pgrid">${tiles}${'<i></i>'.repeat(13)}</div></div>`;
};
const smallSheet = () => `<div class="sheet-dim"></div><div class="bsheet up" role="dialog" aria-label="${W3.small.title}"><div class="grab"></div><div class="smallpic" style="background-image:url(${photo().img})"></div><h3>${W3.small.title}</h3><p>${W3.small.body}</p><button class="btn-grad big main" data-act="again">${W3.small.again}</button><button class="later" data-act="closeSmall">${W3.choose.cancel}</button></div>`;

const panFor = spot => ({
  x: state.far ? AIM.x - spot.x : Math.min(0, Math.max(PHONE_W - PHONE_W * MAP_ZOOM, AIM.x - spot.x)),
  y: state.far ? AIM.y - spot.y : Math.min(0, Math.max(PHONE_H - PHONE_H * MAP_ZOOM, AIM.y - spot.y)),
});
const mapStyle = pan => state.far
  ? `background-position:${pan.x}px ${pan.y}px;background-size:${FAR_TILE}px ${FAR_TILE}px`
  : `background-position:${pan.x}px ${pan.y}px;background-size:${PHONE_W * MAP_ZOOM}px auto`;
const miniStyle = () => {
  const zoom = state.far ? 1 : MAP_ZOOM;
  const at = `${MINI_PIN - state.spot.x / zoom}px ${MINI_PIN - state.spot.y / zoom}px`;
  return `background-position:${at};background-size:${state.far ? `${FAR_TILE}px ${FAR_TILE}px` : `${PHONE_W}px auto`}`;
};
const youAt = pan => `left:${YOU.x + pan.x}px;top:${YOU.y + pan.y}px`;

const placeMap = () => {
  const pan = panFor(state.spot);
  const lead = !noPhoto() && !knows() && state.from !== 'taken' && !state.placed ? W3.place.noneLead : '';
  const results = state.search ? `<div class="results">${SEARCH.map((s, i) => `<button data-result="${i}">${pinIcon}${s.place}</button>`).join('')}</div>` : '';
  return `${statusBar()}<div class="pmap${state.far ? ' far' : ''}" id="pmap" style="${mapStyle(pan)}">${state.far ? '' : `<div class="youdot" style="${youAt(pan)}"></div>`}</div><div class="ptop"></div>
    <button class="back" data-act="back" aria-label="Back">${chevron}</button><div class="pttl">${noPhoto() ? W3.place.titleNone : W3.place.title}</div>${state.changing || noPhoto() ? '' : pips(1)}
    <div class="find"><button class="findbox" data-act="search" aria-expanded="${state.search}">${searchIcon}${W3.place.search}</button>${results}</div>
    <div class="aim"><div class="bub${noPhoto() ? ' gem' : ''}"${noPhoto() ? '' : ` style="background-image:url(${photo().img})"`}>${noPhoto() ? outline(MINE_TINT, 44) : ''}</div><div class="tail"></div><div class="dot"></div></div>
    <button class="herebtn" data-act="here">${hereIcon}${W3.place.here}</button>
    <div class="bsheet pl"><p class="lead"${lead ? '' : ' hidden'}>${lead}</p><h3 id="placeName">${state.place}</h3><p>${W3.place.drag}</p><button class="btn-grad big main" data-act="put">${W3.place.put}</button></div>`;
};
const placeAsk = () => `${statusBar()}<div class="askphoto" style="background-image:url(${photo().img})"></div><button class="back" data-act="back" aria-label="Back">${chevron}</button>${pips(1)}<div class="bsheet"><div class="grab"></div><h3>${W3.place.askTitle}</h3>${knows() ? '' : `<p>${W3.place.noneLead}</p>`}<div class="opts24">${knows() ? option('goTaken', photosIcon('#57b4ff', 24), W3.place.askTaken, photo().place) : ''}${option('goHere', hereIcon.replace('#fff', '#57b4ff'), W3.place.askHere, W3.places.here)}${option('goMap', pinIcon.replace('#fff', '#57b4ff'), W3.place.askMap, W3.place.askMapSub)}</div></div>`;
const placeScreen = () => (picks.where === 'c' && !noPhoto() && !state.askMap && !state.changing ? placeAsk() : placeMap());

const fromWord = () => ({ taken: W3.form.fromTaken, here: W3.form.fromHere, hand: W3.form.fromHand })[state.from];
const formScreen = () => {
  const head = `<div class="hd"><button class="hb" data-act="back" aria-label="Back">${chevron}</button>${W.form.header}${state.hasPhoto && state.usedPlaceStep ? pips(2) : ''}</div>`;
  const [name, details] = state.hasPhoto ? text() : state.draft;
  const mapPan = state.spot && { x: FORM_MAP.x - state.spot.x, y: FORM_MAP.y - state.spot.y };
  const frame = state.hasPhoto && noPhoto()
    ? `<div class="ph formmap${state.far ? ' far' : ''}" style="${mapStyle(mapPan)}"><div class="gempin">${outline(MINE_TINT, 33)}</div><button class="addph" data-act="changePhoto">${camIcon('#fff', 18)}${W3.form.addPhoto}</button><div class="onph">${pinIcon}<span>${state.place}</span><button data-act="changePlace">${W3.form.change}</button></div></div>`
    : state.hasPhoto
    ? `<div class="ph" style="background-image:url(${photo().img})"><button class="chph" data-act="changePhoto" aria-label="${W3.form.changePhoto}">${photosIcon('#fff', 22)}</button>${picks.line === 'a' ? `<div class="onph">${pinIcon}<span>${state.place}</span><button data-act="changePlace">${W3.form.change}</button></div>` : ''}</div>`
    : `<div class="ph empty tiles">${allTiles()}</div>`;
  const row = state.hasPhoto && !noPhoto() && picks.line === 'b' ? `<div class="placerow"><div class="mini${state.far ? ' far' : ''}" style="${miniStyle()}">${pinIcon}</div><div class="tx"><b>${state.place}</b><small>${fromWord()}</small></div><button data-act="changePlace">${W3.form.change}</button></div>` : '';
  const who = lockedPrivate() ? 'priv' : state.who;
  const whoBox = lockedPrivate()
    ? `<div class="lab"><span>${W3.form.privateOnly}</span></div><p class="cap">${noPhoto() ? W3.form.noPhotoNote : W3.form.farNote}</p>`
    : `<div class="lab"><span>${W.form.whoLabel}</span></div><div class="who" role="group" aria-label="${W.form.whoLabel}">${whoSeg(who, false).replace('<span class="', '<span role="button" tabindex="0" data-who="priv" class="').replace(/<span class="(on)?">(?=(?:(?!<span).)*Public)/, (_, on) => `<span role="button" tabindex="0" data-who="pub" class="${on || ''}">`)}</div><p class="cap">${who === 'priv' ? W2.who.privateNote : W.form.publicNote}</p>`;
  const err = state.error ? `<p class="err">${W3.small.today}</p>` : '';
  const ready = state.hasPhoto && name.trim() && details.trim();
  return `${statusBar()}<div class="form v22">${head}${frame}${row}
    <div class="lab"><label for="gname">${W.form.nameLabel}</label><small id="nc">${name.length}/${NAME_MAX}</small></div>
    <input class="in" id="gname" maxlength="${NAME_MAX}" placeholder="${W.form.namePh}" value="${name.replace(/"/g, '&quot;')}" autocomplete="off">
    <div class="lab"><label for="gdet">${W.form.detailsLabel}</label><small id="dc">${details.length}/${DETAILS_MAX}</small></div>
    <textarea class="in area" id="gdet" maxlength="${DETAILS_MAX}" placeholder="${W.form.detailsPh.a}">${details}</textarea>
    ${whoBox}${err}<button class="btn-grad big save" data-act="save"${ready && !state.saving ? '' : ' disabled'}>${state.saving ? `<span class="spin-s"></span>${W.form.saving}` : W.form.save}</button></div>${state.choosing ? chooseSheet(noPhoto() ? W3.form.addPhoto : W3.form.changePhoto, photoTiles()) : ''}${state.ask ? homeSheet() : ''}`;
};
const homeSheet = () => `<div class="sheet-dim"></div><div class="bsheet up" role="dialog" aria-label="${W2.publicCheck.homeTitle}"><div class="grab"></div><div class="warn">${pinIcon.replace('#fff', '#ffcf5c')}${W2.publicCheck.homeTitle}</div><h3>${W2.publicCheck.title}</h3><p>${W2.publicCheck.homeBody}</p><button class="btn-grad big main" data-act="keepPrivate">${W2.publicCheck.keep}</button><button class="later" data-act="sharePublic">${W2.publicCheck.share}</button></div>`;

const savedScreen = () => {
  const pan = panFor(state.spot);
  const isPub = !lockedPrivate() && state.who === 'pub';
  const at = `left:${state.spot.x + pan.x}px;top:${state.spot.y + pan.y}px`;
  return `${statusBar()}<div class="pmap still${state.far ? ' far' : ''}" style="${mapStyle(pan)}">${state.far ? '' : `<div class="youdot" style="${youAt(pan)}"></div>`}<div class="pin selected land" style="${at}">${isPub ? diamond(33) : outline(MINE_TINT, 33)}</div></div><div class="ptop"></div>${dial('mine')}${tabBar()}${createHit}<div class="toast" role="status">${isPub ? diamond(20) : outline('#fff', 20)}${isPub ? W3.saved.pub : W3.saved.priv}</div>`;
};

const draw = () => {
  if (state.camera) return cameraScreen();
  if (state.small) return `${photosScreen()}${smallSheet()}`;
  switch (state.step) {
    case 'choose':
      if (picks.entry === 'b') return homeMap(chooseSheet());
      if (picks.entry === 'd') return formScreen();
      if (picks.entry === 'e') return appCamera();
      return homeMap(picks.entry === 'c' ? `<div class="holdtip">${W3.choose.holdHint}</div>` : '');
    case 'photos': return photosScreen();
    case 'place': return placeScreen();
    case 'gem': return formScreen();
    case 'saved': return savedScreen();
    default: return homeMap(picks.entry === 'c' ? `<div class="holdtip">${W3.choose.holdHint}</div>` : '');
  }
};

// ---- moving through the flow ---------------------------------------------------------------
const CLEAR = { choosing: false, camera: false, small: false, ask: false, saving: false, error: false, search: false, changing: false, askMap: false };
function go(step, extra = {}) {
  clearTimeout(state.timer);
  Object.assign(state, CLEAR, { step, hasPhoto: !(step === 'choose' && picks.entry === 'd') }, extra);
  render();
}
const startWho = () => (picks.who === 'a' ? 'pub' : 'priv');
const useDraft = () => {
  const t = text();
  state.draft.forEach((words, i) => { if (words.trim()) t[i] = words; });
  state.draft = ['', ''];
};
const useKeptPlace = () => {
  if (state.keep) Object.assign(state, state.keep, { usedPlaceStep: false, keep: null });
};
function photoPicked() {
  if (picks.photo === 'small' && picks.smallAsk === 'b') return go('photos', { small: true });
  placeForPhoto();
  useDraft();
  state.usedPlaceStep = needsPlaceStep();
  useKeptPlace();
  return go(state.usedPlaceStep ? 'place' : 'gem');
}
function save() {
  if (picks.photo === 'small') {
    Object.assign(state, { saving: true, error: false });
    render();
    state.timer = setTimeout(() => { Object.assign(state, { saving: false, error: true }); render(); }, SAVE_MS);
    return;
  }
  Object.assign(state, { saving: true, ask: false });
  render();
  state.timer = setTimeout(() => go('saved'), SAVE_MS);
}
const toChoices = () => (['b', 'd', 'e'].includes(picks.entry) ? go('choose') : go('map'));
const backTo = () => (picks.entry === 'd' || picks.entry === 'e' ? go('choose') : go('map'));
const ACT = {
  create: () => {
    Object.assign(state, { who: startWho(), draft: ['', ''], keep: null });
    if (['b', 'd', 'e'].includes(picks.entry)) return go('choose');
    return go('map', { camera: true });
  },
  closeChoose: () => (state.step === 'gem' ? go('gem') : go('map')),
  take: () => go(state.step, { camera: true }),
  camCancel: () => go(state.step),
  shoot: () => { picks.photo = 'known'; useDraft(); placeFrom('here', YOU, W3.places.here); state.usedPlaceStep = false; useKeptPlace(); go('gem'); },
  noPhoto: () => { picks.photo = NO_PHOTO; useDraft(); placeForPhoto(); state.usedPlaceStep = false; go('gem'); },
  pick: () => go('photos'),
  closePhotos: backTo,
  again: () => go('photos'),
  closeSmall: backTo,
  search: () => { state.search = !state.search; render(); },
  here: () => { placeFrom('here', YOU, W3.places.here); state.search = false; render(); },
  put: () => { state.placed = true; go('gem'); },
  goTaken: () => { placeForPhoto(); go('gem'); },
  goHere: () => { placeFrom('here', YOU, W3.places.here); go('gem'); },
  goMap: () => go('place', { askMap: true }),
  changePlace: () => go('place', { changing: true }),
  changePhoto: () => {
    const { from, spot, place, far, placed } = state;
    go('gem', { choosing: true, draft: [...text()], keep: from === 'hand' ? { from, spot, place, far, placed } : null });
  },
  save: () => {
    if (state.who === 'pub' && picks.photo === 'home' && picks.homeAsk === 'b' && state.from === 'taken') { state.ask = true; return render(); }
    return save();
  },
  keepPrivate: () => { state.who = 'priv'; save(); },
  sharePublic: save,
  back: () => {
    if (state.step === 'place' && state.changing) return go('gem');
    if (state.step === 'place' && state.askMap) return go('place');
    if (state.step === 'gem' && state.usedPlaceStep) return go('place');
    if (state.step === 'choose') return go('map');
    return noPhoto() ? toChoices() : go('photos');
  },
};

let heldAt = 0;
phone.addEventListener('pointerdown', e => {
  heldAt = 0;
  if (!e.target.closest('.createhit') || picks.entry !== 'c') return;
  const t = setTimeout(() => { heldAt = Date.now(); go('photos'); }, HOLD_MS);
  addEventListener('pointerup', () => { clearTimeout(t); setTimeout(() => { heldAt = 0; }); }, { once: true });
  addEventListener('pointercancel', () => clearTimeout(t), { once: true });
});
phone.addEventListener('click', e => {
  if (heldAt) { heldAt = 0; return; }
  const b = e.target.closest('[data-act],[data-photo],[data-who],[data-result],[data-zoom]');
  if (!b || !phone.contains(b)) return;
  if (b.dataset.zoom) { state.zoom = b.dataset.zoom; render(); } else if (b.dataset.photo) { setPick('photo', b.dataset.photo, false); photoPicked(); } else if (b.dataset.who) { state.who = b.dataset.who; render(); } else if (b.dataset.result) {
    const s = SEARCH[b.dataset.result];
    placeFrom('hand', s.spot, s.place, !!s.far);
    state.search = false;
    render();
  } else ACT[b.dataset.act]();
});
phone.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-who]')) { e.preventDefault(); e.target.click(); }
});
phone.addEventListener('input', e => {
  const i = e.target.id === 'gname' ? 0 : e.target.id === 'gdet' ? 1 : -1;
  if (i < 0) return;
  const t = state.hasPhoto ? text() : state.draft;
  t[i] = e.target.value;
  phone.querySelector(i ? '#dc' : '#nc').textContent = `${t[i].length}/${i ? DETAILS_MAX : NAME_MAX}`;
  phone.querySelector('.save').disabled = !(state.hasPhoto && t[0].trim() && t[1].trim());
});

// Drag the map under the pin; the map moves with the finger and the place name follows.
let drag = null;
phone.addEventListener('pointerdown', e => {
  const m = e.target.closest('#pmap');
  if (!m) return;
  drag = { x: e.clientX, y: e.clientY, spot: { ...state.spot }, scale: phone.getBoundingClientRect().width / PHONE_W };
  m.setPointerCapture(e.pointerId);
  phone.classList.add('dragging');
});
phone.addEventListener('pointermove', e => {
  if (!drag) return;
  const spot = { x: drag.spot.x - (e.clientX - drag.x) / drag.scale, y: drag.spot.y - (e.clientY - drag.y) / drag.scale };
  const pan = panFor(spot);
  state.spot = { x: AIM.x - pan.x, y: AIM.y - pan.y };
  Object.assign(state, { from: 'hand', placed: true, place: nameOf(state.spot) });
  const m = phone.querySelector('#pmap');
  m.style.backgroundPosition = `${pan.x}px ${pan.y}px`;
  const you = m.querySelector('.youdot');
  if (you) you.style.cssText = youAt(pan);
  phone.querySelector('#placeName').textContent = state.place;
  const lead = phone.querySelector('.lead');
  if (lead) lead.hidden = true;
});
const endDrag = () => { drag = null; phone.classList.remove('dragging'); };
addEventListener('pointerup', endDrag);
addEventListener('pointercancel', endDrag);

// ---- rail ----------------------------------------------------------------------------------
function setPick(id, k, redraw = true) {
  const was = picks[id];
  picks[id] = k;
  if (id === 'photo' && was !== k) {
    Object.assign(state, { small: false, error: false, saving: false });
    if (redraw) state.who = startWho();
    placeForPhoto();
    if (state.step === 'photos' && redraw && k === 'small' && picks.smallAsk === 'b') state.small = true;
    state.usedPlaceStep = needsPlaceStep();
  }
  if (id === 'where') { state.askMap = false; state.usedPlaceStep = needsPlaceStep(); }
  if (id === 'who') state.who = startWho();
  if (id === 'words') state.text = {};
  if (id === 'smallAsk') Object.assign(state, { error: false, small: k === 'b' && state.step === 'photos' });
  if (id === 'entry') { state.camera = false; state.hasPhoto = !(state.step === 'choose' && k === 'd'); }
  if (redraw) render();
}

function buildRail() {
  const steps = document.createElement('section');
  steps.className = 'gh-block';
  steps.dataset.skSkip = '';
  steps.title = 'Jump to any step, or tap through on the phone.';
  steps.innerHTML = `<h2 class="gh-title">Step</h2><div class="gh-pick screens">${STEPS.map(([k, label], i) => `<button type="button" data-step="${k}"><span>${label}</span><small>${i + 1}</small></button>`).join('')}</div>`;
  rail.append(steps);
  for (const p of PANELS) {
    const b = document.createElement('section');
    b.className = 'gh-block';
    b.dataset.panelbox = p.id;
    b.title = p.tip;
    if (p.id === 'photo') b.dataset.skSkip = '';
    b.innerHTML = `<h2 class="gh-title">${p.title}</h2><div class="gh-pick opts" role="group" aria-label="${p.title}">${p.options.map(([k, label, note], i) => `<button type="button" data-panel="${p.id}" data-k="${k}" title="${note.replace(/"/g, '&quot;')}"><span class="k">${String.fromCharCode(65 + i)}</span><span class="nm">${label}</span>${p.pick === k ? '<em>Suggested</em>' : ''}</button>`).join('')}</div>`;
    rail.append(b);
  }
  rail.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.step) {
      if (['place', 'gem', 'saved'].includes(b.dataset.step) && !state.spot) placeForPhoto();
      go(b.dataset.step);
    } else if (b.dataset.panel) setPick(b.dataset.panel, b.dataset.k);
  });
}

function keepInLink() {
  const u = new URL(location.href);
  if (u.searchParams.get('step') === state.step && u.searchParams.get('photo') === picks.photo) return;
  u.searchParams.set('step', state.step);
  u.searchParams.set('photo', picks.photo);
  history.replaceState(null, '', u);
}

function render() {
  keepInLink();
  const scroll = phone.querySelector('.form')?.scrollTop || 0;
  phone.innerHTML = draw();
  const form = phone.querySelector('.form');
  if (form) form.scrollTop = scroll;
  rail.querySelectorAll('[data-step]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.step === state.step)));
  const shown = PANELS.filter(p => p.on.includes(state.step) && (!p.only || p.only === picks.photo) && (!p.when || p.when()));
  rail.querySelectorAll('[data-panelbox]').forEach(b => { b.hidden = !shown.some(p => p.id === b.dataset.panelbox); });
  rail.querySelectorAll('[data-panel]').forEach(b => b.setAttribute('aria-pressed', String(picks[b.dataset.panel] === b.dataset.k)));
  pickNote.innerHTML = shown.map(p => {
    const i = p.options.findIndex(o => o[0] === picks[p.id]);
    return p.options[i][2] ? `<b>${p.title}, ${String.fromCharCode(65 + i)}:</b> ${p.options[i][2]}` : '';
  }).filter(Boolean).join('<br>');
  notesBox.innerHTML = `<h2>Why it works this way</h2><ul>${(state.step === 'choose' && picks.entry === 'e' ? CAMERA_NOTES : NOTES[state.step]).map(n => `<li>${n}</li>`).join('')}</ul>`;
}

document.querySelector('.page-head p').textContent = 'V2.2: make a gem from a photo already on your phone. Tap through it, or jump to a step.';
fitPhone();
placeForPhoto();
state.usedPlaceStep = needsPlaceStep();
if (state.step === 'choose' && picks.entry === 'd') state.hasPhoto = false;
buildRail();
render();
