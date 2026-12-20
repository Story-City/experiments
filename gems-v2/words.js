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
