export const PAGE = {
  kicker: 'Copy review',
  title: 'Starting a Story and Find a Route',
  ask: 'Review the words in [square brackets]. Tap a picture where you want to leave a comment. Tap a bracketed line to suggest new wording.',
  sources: [
    { name: 'Starting a Story', version: 'V15', link: '../view.html?e=walking-today' },
    { name: 'Find a Route', version: 'Final', link: '../view.html?e=find-route' },
  ],
  due: 'Due date not set',
  captured: (d) => `Pictures taken ${d}`,
  progress: (done, all) => `${done} of ${all} screens reviewed`,
  mock: 'Mockup: comments and ticks save in this browser only.',
  flowsTitle: 'Flows',
  viewTitle: 'View',
  sizeLabel: 'Size',
  sizes: { s: 'S', m: 'M', l: 'L' },
  showLabel: 'Show',
  shows: { all: 'All screens', review: 'To review' },
  status: {
    review: (n) => `${n} new ${n === 1 ? 'line' : 'lines'} to review`,
    seen: 'No new words',
    app: 'Already in app',
    none: 'No words',
  },
  seenOn: (s) => `Same as ${s}`,
  markDone: 'Mark Reviewed',
  done: 'Reviewed',
  before: 'In App Today',
  after: 'New',
  branchFrom: (s, what) => `From ${s}: ${what}`,
  continues: (s) => `Continues in ${s}`,
  composer: {
    comment: 'Comment',
    wording: 'New Wording',
    line: 'Line',
    placeholder: 'What should change here?',
    save: 'Save',
    cancel: 'Cancel',
    name: 'Your name',
    remove: 'Delete',
  },
  copyTab: 'Opens this line in the Copy tab once wired up',
};

export const FLOWS = [
  {
    id: 'start',
    title: 'Start a story',
    line: 'A player opens a story and says how they’re walking today.',
    rows: [
      { steps: [
        { shot: 'start-1-story', action: 'Opens Tales from the Incident', app: 'story-page' },
        { shot: 'start-2-ways', action: 'Taps Start Adventure', app: 'chapter-end-choice' },
        { shot: 'start-3-door', action: 'Picks Freeform' },
        { shot: 'start-4-door-length', action: 'Taps Next' },
      ] },
      { from: 'start-2-ways', what: 'picks Treadmill', steps: [
        { shot: 'start-5-tread', action: 'Picks Treadmill, taps Next' },
      ] },
      { from: 'start-2-ways', what: 'picks Photo Hunt', steps: [
        { shot: 'start-6-hunt', action: 'Picks Photo Hunt' },
      ] },
      { from: 'start-2-ways', what: 'picks Pick a Route', next: 'route-1-cards', steps: [
        { shot: 'start-7-route-length', action: 'Picks Pick a Route, taps Next' },
      ] },
    ],
  },
  {
    id: 'route',
    title: 'Find a route',
    line: 'Pick a Route opens three route cards. The player picks one and walks to the start.',
    rows: [
      { steps: [
        { shot: 'route-1-cards', action: 'Taps Next on the length' },
        { shot: 'route-2-second-card', action: 'Swipes to the next card' },
        { shot: 'route-3-head-out', action: 'Taps Use This Route' },
        { shot: 'route-4-arrival', action: 'Reaches the start' },
      ] },
    ],
  },
  {
    id: 'fit',
    title: 'When a way doesn’t fit',
    line: 'Stories with nothing to find nearby, set in one kind of place, or set in another city.',
    rows: [
      { label: 'Nothing to find nearby', steps: [
        { shot: 'fit-1-nothing-to-find', action: 'Opens a story with no stops near you' },
      ] },
      { label: 'Set in one kind of place: Dictators Laundromat', steps: [
        { shot: 'fit-2-one-place', action: 'Opens Dictators Laundromat' },
        { shot: 'fit-3-find-laundromat', action: 'Picks Find a Laundromat' },
        { shot: 'fit-4-laundromat-routes', action: 'Taps Next' },
      ] },
      { label: 'Set in another city: The Adelaide Time Travel Caper', steps: [
        { shot: 'fit-5-far-away', action: 'Opens a Passport story' },
      ] },
    ],
  },
];

export const APP_NOW = {
  'story-page': { src: 'now/story-page.jpg', caption: 'Today: one Start Adventure button, no questions' },
  'chapter-end-choice': { src: 'now/chapter-end-choice.jpg', caption: 'Today: asked at the end of chapter 1, step count or city route' },
};
