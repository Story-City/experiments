// Location Gems V1 (the MVP): every word and every sample gem. Edit here; one line = one change.

export const PHOTOS = ['img/find-a.jpg', 'img/find-b.jpg', 'img/find-c.jpg', 'img/find-d.jpg'];

// Where you stand, as a share of the map (x across, y down).
export const YOU_AT = [0.513, 0.6];

// Story pins already on the app's map, and one cluster bubble (as share of the map, before the drawer band)
export const STORY_PINS = [[0.4, 0.04], [0.92, 0.66]];
export const STORY_CLUSTER = { at: [0.93, 0.93], count: 4 };

// Today's steps on the steps arch above the tab bar
export const STEPS = { today: 4213, goal: 5000 };

// Other people's shared gems. at = [x, y] as a share of the map.
export const OTHERS = [
  { name: 'Crabapple blossoms', line: 'Pink all of May, right over the bench.', by: 'Priya', at: [0.22, 0.18] },
  { name: 'Alley mural', line: 'A huge heron painted across three garages.', by: 'Sam', at: [0.68, 0.14] },
  { name: 'Tiny door', line: 'Look low, by the drainpipe.', by: 'Jordan', at: [0.83, 0.3] },
  { name: 'Best samosas in town', line: 'Ask for the green chutney.', by: 'Mei', at: [0.36, 0.33] },
  { name: 'Vintage record bin', line: 'Dollar bin by the door, sorted by colour.', by: 'Omar', at: [0.14, 0.42] },
  { name: 'Ghost sign', line: 'An old soap ad fading on the brick.', by: 'Lou', at: [0.62, 0.4] },
  { name: 'Giant old elm', line: 'Older than the street it stands on.', by: 'Kai', at: [0.88, 0.52] },
  { name: 'Chalk hopscotch', line: 'Someone redraws it every Sunday.', by: 'Tess', at: [0.28, 0.55] },
  { name: 'Little free library', line: 'Take a book, leave a book.', by: 'Ravi', at: [0.72, 0.66] },
  { name: 'Bench with a plaque', line: 'For Edna, who fed every pigeon.', by: 'Ana', at: [0.1, 0.7] },
  { name: 'Tiny patio café', line: 'Three tables and the best light at four.', by: 'Priya', at: [0.4, 0.75] },
  { name: 'Painted utility box', line: 'A fox in a scarf, on the corner.', by: 'Sam', at: [0.84, 0.8] },
  { name: 'Hawk on the light post', line: 'Most mornings around eight.', by: 'Jordan', at: [0.2, 0.86] },
  { name: 'Historic fire hall', line: 'The brass pole is still inside.', by: 'Mei', at: [0.6, 0.88] },
  { name: 'Sidewalk fossil', line: 'A leaf pressed into the concrete in 1952.', by: 'Omar', at: [0.47, 0.22] },
  { name: 'Hidden ping-pong table', line: 'Paddles hang on the fence.', by: 'Lou', at: [0.93, 0.12] },
];

// Your own gems, already on the map when the page opens.
export const YOURS = [
  { name: 'My lunch spot', line: 'Quiet steps in the sun.', shared: false, at: [0.32, 0.45] },
  { name: 'Secret pocket garden', line: 'Behind the church, through the gate.', shared: true, at: [0.7, 0.24] },
  { name: 'Lost-mitten fence', line: 'Every lost mitten ends up here.', shared: false, at: [0.56, 0.7] },
];

// Likes on each gem, in the same order as OTHERS and YOURS (barebones version only; private gems get none)
export const OTHER_LIKES = [12, 31, 7, 48, 5, 19, 23, 9, 14, 3, 27, 11, 6, 17, 21, 8];
export const YOUR_LIKES = [0, 4, 0];

// The versions in the switcher. v1 = the V1 plan; v2 = the barebones list from Daniel's thread (Dec 1)
export const VERSIONS = [
  { id: 'v1', label: 'V1', note: 'V1 plan: Home · Stories · Create · Map, Feed and Library in one Stories tab. No likes.' },
  { id: 'v2', label: 'V2', note: 'Barebones (Daniel’s list, Dec 1): Home · Feed · Create · Map · Library, likes on the card.' },
];
export const DEFAULT_VERSION = 'v2';

// Words that change in a version; anything not listed comes from COPY
export const VERSION_COPY = {
  v2: {
    lede: 'Barebones: make a gem, see it on the map, go&nbsp;to&nbsp;it, like&nbsp;it.',
    nameLabel: 'Title',
    namePlaceholder: 'What did you find?',
    lineLabel: 'Description (optional)',
    linePlaceholder: 'What makes it worth the walk?',
    scope: 'Daniel’s barebones list (Dec 1): Create in the bar next to Home, Feed, Map and Library. Make a gem (title, description, photo, where you stand), see gems on the map, Navigate in the app, Like. Kept from the V1 plan: Private / Shared, Edit and Delete your own, Report someone else’s.',
  },
};

export const COPY = {
  scope: 'The app’s Map tab as it is today (map, profile, map buttons, stories drawer, steps arch, floating bar), with V1’s bar: Home, Stories (Feed and Library in one, with a bookshelf / feed switch), Create and Map. Gems: Victoria’s gem, her hollow gem when private. Tap for the card, Navigate in the app, Create, Edit or Delete your own, Report someone else’s.',
  like: 'Like',
  liked: 'Liked',
  title: 'Location Gems V1',
  lede: 'The MVP: find gems on the map, go&nbsp;to&nbsp;them, and make your&nbsp;own.',
  minAway: (n) => `${n} min away`,
  rightHere: 'Right here',
  by: (who) => `by ${who}`,
  yours: (shared) => `Yours · ${shared ? 'Shared' : 'Private'}`,
  navigate: 'Navigate',
  cancelNav: 'Cancel',
  edit: 'Edit',
  report: 'Report',
  close: 'Close',
  create: 'Create',
  createGem: 'Create gem',
  emptyTitle: 'No gems here&nbsp;yet',
  emptyBody: 'Spot something worth finding? Tap Create in the bar to pin it right where you&nbsp;stand.',
  cameraHint: 'Point at something worth&nbsp;finding',
  shutter: 'Take photo',
  newGem: 'New gem',
  editGem: 'Edit gem',
  nameLabel: 'Name',
  namePlaceholder: 'What did you find?',
  lineLabel: 'One line (optional)',
  linePlaceholder: 'A hint, a story, a reason to go',
  whoLabel: 'Who can see it',
  private: 'Private',
  shared: 'Shared',
  privateNote: 'Only you see it on your&nbsp;map.',
  sharedNote: 'Everyone sees it on their&nbsp;map.',
  pinNote: 'It goes where you&nbsp;stand.',
  photoNote: 'To change the photo, delete the gem and make it&nbsp;again.',
  save: 'Save',
  cancel: 'Cancel',
  deleteGem: 'Delete gem',
  deleteTitle: 'Delete this&nbsp;gem?',
  deleteBody: 'It comes off the map for everyone. You can’t undo&nbsp;this.',
  deleteBodyPrivate: 'It comes off your map. You can’t undo&nbsp;this.',
  delete: 'Delete',
  keep: 'Keep it',
  reportTitle: 'Report this&nbsp;gem?',
  reportBody: 'It disappears from your map, and we’ll take a look at&nbsp;it.',
  savedToast: (shared) => `Gem saved · ${shared ? 'Shared' : 'Private'}`,
  updatedToast: 'Gem updated',
  deletedToast: 'Gem deleted',
  reportedToast: 'Reported. Thanks for telling&nbsp;us.',
  nameNeeded: 'Give it a name&nbsp;first',
  tabs: { home: 'Home', feed: 'Feed', stories: 'Stories', create: 'Create', map: 'Map', library: 'Library' },
  otherTab: 'This mockup shows the Map&nbsp;tab',
  drawerTitle: 'Adventures Closest to Me',
  storyTitle: '[nearby story]',
  storyGenre: '[genre]',
  storyAge: '[age]',
  storyMore: 'More info',
  stepsOf: (goal) => `out of ${goal} steps today`,
};
