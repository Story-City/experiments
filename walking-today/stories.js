// Real stories, with the numbers the start sheet needs. Sources are in docs/walking-today.md.
// legs      walks in one sitting: the chapters that are walk stops (many chapters aren't)
// storyMin  minutes of reading and listening in that sitting, which no length setting can shrink
// packs     the route lengths the placement engine has for this story today (short ≈1 km, written ≈2 km, long ≈3 km)
// needs     real places its puzzles use: steps alone can't run it
// place     set at one real location: only the real route plays
// camera    most chapters are photo hunts: fine outside, not on a treadmill
// sit       no walking at all
export const KMH = 4.5;          // walking speed the app's on-walk panel uses
export const TREAD_KMH = 4;      // belt speed shown on the treadmill dock
export const STEPS_KM = 1300;    // the app's pedometer constant
export const LEG_M = 300;        // what one Step-mode chapter needs today (DEFAULT_WALK_METERS)

export const PACKS = { short: [0.85, 1.15], written: [1.7, 2.3], long: [2.55, 3.45] };

// Chapters, walks and story minutes are from the live stories (public API, Dec 9): the main path through the
// story or its first episode, with story time estimated from the words at narration speed.
// packsKnown: the route lengths come from the placement engine's own config. For the others they are illustrative.
export const STORIES = [
  { id: 'incident', title: 'Tales from the Incident', by: 'Story City Stories', episodes: true, unit: 'episode', chapters: 10, legs: 5, storyMin: 26, packs: ['short', 'written', 'long'], routeSeen: '1.2 to 3.3 km', best: 'door' },
  { id: 'squeaky', title: 'Have You Seen Squeaky?', by: 'Story City', unit: 'story', chapters: 6, legs: 5, storyMin: 8, packs: ['short', 'long'], packsKnown: true, camera: true, best: 'route' },
  { id: 'spy', title: 'Spy Academy', by: 'Nick Manning, art by Teddy Kaboom', unit: 'story', chapters: 18, legs: 8, storyMin: 16, packs: ['short', 'written'], needs: 'a café and some stairs', best: 'route' },
  { id: 'coronet', title: 'The Coronet Caper', by: 'Celia Taylor', unit: 'story', chapters: 17, legs: 6, storyMin: 16, place: 'the Legislature grounds in Edmonton', fixedKm: 1.1, best: 'there' },
  { id: 'laundromat', title: 'Dictators Laundromat', by: 'Human Rights Foundation', unit: 'story', chapters: 10, legs: 0, storyMin: 10, sit: true },
];
export const byId = Object.fromEntries(STORIES.map((s) => [s.id, s]));
