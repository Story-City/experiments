// Every string the Gems V2 mockup shows. Today's app strings come from mobile-rn en.json (5.2.0);
// strings marked NEW are proposals for the copy review.
export const W = {
  status: { away: '4 min away', near: '1 min away', arrived: 'You arrived at this gem' },
  dial: {
    allTitle: 'All gems', allSub: 'Every gem nearby',
    mineTitle: 'Your gems', mineSub: 'Gems you made',
    likedTitle: 'Liked gems', likedSub: 'Gems you liked',
    newTitle: 'New to you', newSub: "Gems you haven't been to", // NEW
    newChip: 'New to you', // NEW
  },
  createTip: 'Spot something worth sharing? Tap the camera to turn it into a gem!',
  signIn: {
    connecting: 'Signing you in', // NEW
    connectingSub: 'Connecting to Google', // NEW
    signedIn: "You're in. Let's find some gems.", // NEW
  },
  ask: {
    locTitle: 'Pin it where you are?', // NEW
    locBody: 'Story City puts your gem on the map at the spot where you made it.', // NEW
    cont: 'Continue', notNow: 'Not now',
    bothTitle: 'Make your first gem', // NEW
    bothBody: 'Two quick things so your gem lands in the right place.', // NEW
    camRow: 'Camera', camRowSub: 'To take the photo', // NEW
    locRow: 'Location', locRowSub: 'To pin it where you are', // NEW
    iosCamTitle: '“Story City” would like to access the Camera.',
    iosCamBody: 'Story City uses your camera to capture photos as part of interactive story adventures that you can save and share.',
    iosAllow: 'Allow', iosDeny: 'Don’t Allow',
  },
  camera: { prompt: 'Point at something worth finding', upload: 'Upload', zoom: ['.5', '1×', '2'] },
  preview: { use: 'Use photo', retake: 'Retake' },
  form: {
    header: 'New gem', place: 'Downtown',
    nameLabel: 'Name it', namePh: 'e.g. The hydrant who cried', nameValue: 'The Chrismas house on 104 Ave',
    detailsLabel: 'What makes this spot special?',
    detailsPh: {
      a: "It looks like it's crying. Every single day.",
      b: 'What should people look for here?', // NEW
      c: 'Tell people what makes it worth the walk.', // NEW
    },
    whoLabel: 'Who can see this?', private: 'Private', public: 'Public',
    publicNote: 'Everyone sees it on the map.',
    save: 'Save', saving: 'Saving…', // NEW
    tip: 'When you save a public gem, everyone can see where you made it.',
    errorToday: "Your gem couldn't be saved. Please try again.",
    errorWhy: 'This photo is too small to save.', // NEW
    retake: 'Take it again', // NEW
    saved: 'Gem saved. Only you can see it.', // NEW
  },
  gem: {
    title: 'The TV wall', byline: '@maya',
    desc: 'A whole wall of old TVs, still glowing. Count how many are on.',
    likes: 3, navigate: 'Navigate', stop: 'Stop', addNote: 'Add a note',
    open: 'Open gem', // NEW
    here: "You're at this gem", // NEW
    added: 'Note added', done: 'Done', // NEW
    makeHere: 'Make a gem here', // NEW
    makeTip: 'Spotted something too? Make your own gem nearby.', // NEW
  },
  arrival: {
    title: 'You arrived at this gem', sub: 'Keep walking inside the circle',
    gotThere: 'Say you got here…', // NEW
    addPhoto: 'Add your own photo', // NEW
    notesTitle: 'Notes from people who came', // NEW
    notes: [
      { who: '@maya', text: 'Three of them are on tonight. The middle one shows snow.' },
      { who: '@sam', text: 'Came at lunch. Two were on, one was playing cartoons.' },
      { who: '@jo', text: 'Bring a friend and count together. We got eleven.' },
    ],
    photos: 3,
  },
};

// Agent Testing Journeys notes (#33–40). Strings quoted from 5.1.1 are marked TODAY; the rest are NEW proposals.
export const W2 = {
  who: { circle: 'Our circle', circleNote: 'Only the people you invite see it.', privateNote: 'Only you see it on your map.' }, // circle NEW; privateNote TODAY
  publicCheck: {
    title: 'Share with everyone?', // NEW
    body: 'Anyone on Story City can see this gem, who made it and exactly where it is.', // NEW
    homeTitle: 'This looks close to home', // NEW
    homeBody: 'You often start walks near here. People could walk right to this spot.', // NEW
    keep: 'Keep it private', // NEW
    share: 'Share with everyone', // NEW
  },
  report: {
    title: 'Report this gem?', // TODAY
    body: "It disappears from your map, and we'll take a look at it.", // TODAY
    cancel: 'Cancel', // TODAY
    report: 'Report', // TODAY
    menuReport: 'Report this gem', // NEW
    menuBlock: 'Block @maya', // NEW
    menuBlockSub: "You won't see their gems or notes", // NEW
    reasonTitle: "What's wrong with it?", // NEW
    reasons: ["It shows someone's home", "It's unkind or unsafe", "It isn't a real place", 'Something else'], // NEW
    thanks: 'Thanks. Someone at Story City will look at it.', // NEW
  },
  note: { text: 'Three of them are on tonight. The middle one shows snow.', from: 'Note from @sam', owner: '@maya' }, // NEW sample
  empty: {
    farTitle: 'No gems near you yet', // NEW
    farBody: 'The nearest are 27 km away, in Edmonton.', // NEW
    makeFirst: 'Make the first one here', // NEW
    seeNearest: 'See them', // NEW
    mallChip: 'Inside Kingsway Mall', // NEW
    mallTitle: 'Gems in this mall', // NEW
    mallGems: [['Fountain by the food court', 'Near A&W · 2 min'], ['The giant chair', 'Near Hudson’s Bay · 4 min'], ['Lost mitten wall', 'Near the north doors · 6 min']], // NEW sample
    searchArea: 'Search this area', // NEW
  },
  sample: {
    caution: 'A word of caution: if you close this app, your gem vanishes.', // TODAY (story chat)
    register: 'If you register with my organization, everything you find will be saved for future missions.', // TODAY
    b: "It's saved on this phone. Make an account and it's yours for good.", // NEW
    toast: 'Your sample gem is on your map', // NEW
    toastSub: 'It’s private. Only you can see it.', // NEW
  },
  large: {
    locTitle: 'Location', // NEW (today "Location Info")
    locBody: 'Story City uses your location to find adventures and gems near you.', // NEW
    cont: 'Continue', // TODAY
    google: 'Continue with Google', facebook: 'Continue with Facebook', apple: 'Continue with Apple', email: 'Continue with email', guest: 'Continue as Guest', // TODAY
    signUp: 'Sign up', // TODAY
    addNote: 'Add a note', // TODAY
  },
};

// V2.2, making a gem from a photo already on the phone. Everything is NEW unless marked TODAY.
export const W3 = {
  choose: {
    title: 'Make a gem',
    take: 'Take a photo', // TODAY (gems.entry.takePhoto)
    takeShort: 'Take photo',
    takeSub: "You're<br>standing at it",
    pick: 'Upload a photo',
    pickShort: 'Upload photo',
    pickSub: 'You found<br>it earlier',
    none: 'Private gem, no photo',
    noneShort: 'Private gem',
    noneSub: 'No photo,<br>just for you',
    noneSkip: 'No photo',
    cancel: 'Cancel', // TODAY
    holdHint: 'Tap for the camera. Hold for your photos.',
  },
  camera: { photos: 'Photos', zoom: 'Zoom', flip: 'Switch camera' },
  small: {
    title: 'That photo is too small',
    body: "It would look blurry as a gem. Screenshots and saved previews often are.",
    again: 'Upload another',
    today: "Your gem couldn't be saved. Please try again.", // TODAY
  },
  place: {
    title: 'Where was this?',
    titleNone: 'Where is this?',
    noneLead: "This photo doesn't say where it was taken.",
    drag: 'Drag the map to move your gem.',
    here: 'Where I am',
    search: 'Search for a place',
    put: 'Put it here',
    askTitle: 'Where does this gem go?',
    askTaken: 'Where I took it',
    askHere: 'Where I am now',
    askMap: 'Pick on the map',
    askMapSub: 'Drag to the exact spot',
  },
  form: {
    change: 'Change',
    changePhoto: 'Change photo',
    addPhoto: 'Add a photo',
    noPhotoNote: 'Add a photo if you want to share it.',
    fromTaken: 'Where you took it',
    fromHere: 'Where you are now',
    fromHand: 'Where you put it',
    privateOnly: 'Only you can see this', // TODAY
    farNote: 'Gems far from you stay private.',
  },
  saved: {
    priv: 'Gem saved. Only you can see it.',
    pub: 'Gem saved. Everyone can see it.',
  },
  places: { // sample places
    taken: 'Downtown', here: '106 Ave NW', home: '107 Ave NW', far: 'SoHo, New York', park: 'The park on 106 Ave',
  },
  samples: { // sample gems
    known: ['The TV wall', 'A whole wall of old TVs, still glowing.'],
    none: ['The corner screens', 'Two old screens on a bare wall. Always on.'],
    far: ['The green steps', 'The best people-watching seats on the block.'],
    home: ['The giant on the corner', 'It turns gold before every other tree.'],
    no: ['My thinking bench', 'Where I sit when I need ten quiet minutes.'],
    small: ['The red rocks', 'They glow for ten minutes at sunset.'],
  },
};
