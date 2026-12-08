// Gem map pins V5, the MVP: every word and every sample gem. Edit here; one line = one change.

export const PHOTOS = ['../gem-pins/img/find-a.jpg', '../gem-pins/img/find-b.jpg', '../gem-pins/img/find-c.jpg', '../gem-pins/img/find-d.jpg'];

// Where you stand, as a share of the map (x across, y down).
export const YOU_AT = [0.5, 0.58];

// Other people's shared gems. at = [x, y] as a share of the map; likes = how many people liked it.
export const OTHERS = [
  { name: 'Crabapple blossoms', line: 'Pink all of May, right over the bench.', by: 'Priya', likes: 12, at: [0.2, 0.17] },
  { name: 'Alley mural', line: 'A huge heron painted across three garages.', by: 'Sam', likes: 31, at: [0.66, 0.15] },
  { name: 'Tiny door', line: 'Look low, by the drainpipe.', by: 'Jordan', likes: 7, at: [0.84, 0.27] },
  { name: 'Best samosas in town', line: 'Ask for the green chutney.', by: 'Mei', likes: 48, at: [0.36, 0.3] },
  { name: 'Vintage record bin', line: 'Dollar bin by the door, sorted by colour.', by: 'Omar', likes: 5, at: [0.13, 0.4] },
  { name: 'Ghost sign', line: 'An old soap ad fading on the brick.', by: 'Lou', likes: 19, at: [0.64, 0.4] },
  { name: 'Giant old elm', line: 'Older than the street it stands on.', by: 'Kai', likes: 23, at: [0.88, 0.5] },
  { name: 'Chalk hopscotch', line: 'Someone redraws it every Sunday.', by: 'Tess', likes: 9, at: [0.27, 0.55] },
  { name: 'Little free library', line: 'Take a book, leave a book.', by: 'Ravi', likes: 14, at: [0.74, 0.66] },
  { name: 'Bench with a plaque', line: 'For Edna, who fed every pigeon.', by: 'Ana', likes: 3, at: [0.1, 0.7] },
  { name: 'Tiny patio café', line: 'Three tables and the best light at four.', by: 'Priya', likes: 27, at: [0.4, 0.76] },
  { name: 'Painted utility box', line: 'A fox in a scarf, on the corner.', by: 'Sam', likes: 11, at: [0.85, 0.82] },
  { name: 'Hawk on the light post', line: 'Most mornings around eight.', by: 'Jordan', likes: 6, at: [0.2, 0.88] },
  { name: 'Historic fire hall', line: 'The brass pole is still inside.', by: 'Mei', likes: 17, at: [0.6, 0.9] },
  { name: 'Sidewalk fossil', line: 'A leaf pressed into the concrete in 1952.', by: 'Omar', likes: 21, at: [0.47, 0.2] },
  { name: 'Hidden ping-pong table', line: 'Paddles hang on the fence.', by: 'Lou', likes: 8, at: [0.92, 0.1] },
];

// Your own gems, already on the map when the page opens.
export const YOURS = [
  { name: 'My lunch spot', line: 'Quiet steps in the sun.', shared: false, likes: 0, at: [0.32, 0.46] },
  { name: 'Secret pocket garden', line: 'Behind the church, through the gate.', shared: true, likes: 4, at: [0.72, 0.25] },
  { name: 'Lost-mitten fence', line: 'Every lost mitten ends up here.', shared: false, likes: 0, at: [0.57, 0.7] },
];

export const COPY = {
  minAway: (n) => `${n} min away`,
  rightHere: 'Right here',
  by: (who) => `@${who.toLowerCase()}`,
  yours: (shared) => `Yours · ${shared ? 'Shared' : 'Private'}`,
  navigate: 'Navigate',
  cancelNav: 'Cancel',
  like: 'Like',
  liked: 'Liked',
  edit: 'Edit',
  report: 'Report',
  close: 'Close',
  emptyTitle: 'No gems here&nbsp;yet',
  emptyBody: 'Spot something worth finding? Tap Create to pin it right where you&nbsp;stand.',
  cameraHint: 'Point at something worth&nbsp;sharing',
  shutter: 'Take photo',
  newGem: 'New gem',
  editGem: 'Edit gem',
  editNote: 'Edit note',
  nameLabel: 'Title',
  namePlaceholder: 'What did you find?',
  lineLabel: 'Description (optional)',
  linePlaceholder: 'What makes it worth the walk?',
  whoLabel: 'Who can see it',
  private: 'Private',
  shared: 'Shared',
  privateNote: 'Only you see it on your&nbsp;map.',
  sharedNote: 'Everyone sees it on their&nbsp;map.',
  pinNote: 'It goes where you&nbsp;stand.',
  photoNote: 'To change the photo, delete the gem and make it&nbsp;again.',
  retake: 'Retake',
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
  arriveKicker: '[you arrived at this gem]',
  arriveWalk: '[keep walking inside the circle]',
  arriveCollect: '[say something new and collect this gem]',
  addEntry: '[add your own entry]',
  updateEntry: '[update your entry]',
  addPicture: '[add a picture]',
  addImage: '[add image]',
  pictureOptional: '[picture optional]',
  shareNote: '[share your note]',
  entrySee: '[people at this gem will see your note and the images]',
  usePicture: '[use this picture]',
  entryUpdated: '[this entry was updated]',
  cameraUse: 'Create gem now',
  deletedToast: 'Gem deleted',
  reportedToast: 'Reported. Thanks for telling&nbsp;us.',
  nameNeeded: 'Give it a title&nbsp;first',
  tabs: { home: 'Home', feed: 'Feed', create: 'Create', map: 'Map', library: 'Library', you: 'You' },
  otherTab: 'This mockup shows the Map&nbsp;tab',
  profile: 'Profile',
  discAll: '[all gems]',
  discLiked: '[liked gems]',
  discHolo: '[holo gems]',
  discAllNote: '[explain every gem nearby]',
  discLikedNote: '[explain gems you hearted]',
  discHoloNote: '[explain your hollow gems]',
};

/** Victoria create debug — her wording; Melissa’s COPY stays default when the switch is off. */
export const VICTORIA_CREATE = {
  nameLabel: 'Name it',
  namePlaceholder: 'e.g. The hydrant who cried',
  lineLabel: 'What makes this spot special?',
  linePlaceholder: 'It looks like it’s crying. Every single day.',
  save: 'Save',
  private: 'Private',
  public: 'Public',
  whoLabel: 'Who can see this?',
  /** Spoof place for the address pin look (location-gems sample). */
  addressSpoof: 'Kennedale Ravine',
  /** Writing placeholder — tip under description. */
  descTip: '[warn address will be shared on publish]',
  /** Writing placeholder — elf tip on map for Create / Hunt. */
  createTip: '[explain you can create gems]',
};
