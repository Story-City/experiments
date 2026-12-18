// Real stories, with the numbers the start sheet needs. Sources are in docs/walking-today.md.
// legs      walks in one sitting: the chapters that are walk stops (many chapters aren't)
// storyMin  minutes of reading and listening in that sitting, which no length setting can shrink
// packs     the route lengths the placement engine has for this story today (short ≈1 km, written ≈2 km, long ≈3 km)
// needs     real places its puzzles use: steps alone can't run it
// place     set at one real location: only the real route plays
// camera    most chapters are photo hunts: fine outside, not on a treadmill
// sit       no walking at all
// setup     its Adventure Set Up questions, word for word from the live story (public API, Dec 18). V16 mocks them as a last sheet step.
// huntStart  the kind of place its Photo Hunt starts at (V16 asks: start there, or right here)
// passport  written for one real place, and flagged in the app to be played from anywhere as a virtual walk
// city, away  the real place's city and an example trip to its start (the app doesn't work this out on the story page today)
export const KMH = 4.5;          // walking speed the app's on-walk panel uses
export const TREAD_KMH = 4;      // belt speed shown on the treadmill dock
export const STEPS_KM = 1300;    // the app's pedometer constant
export const HUNT_MIN = 3;        // a guess at the minutes to find and photograph one thing in Hunt mode; nobody has timed it
export const LEG_M = 300;        // what one Step-mode chapter needs today (DEFAULT_WALK_METERS)

export const PACKS = { short: [0.85, 1.15], written: [1.7, 2.3], long: [2.55, 3.45] };

// Chapters, walks and story minutes are from the live stories (public API, Dec 9): the main path through the
// story or its first episode, with story time estimated from the words at narration speed.
// packsKnown: the route lengths come from the placement engine's own config. For the others they are illustrative.
export const STORIES = [
  { id: 'incident', title: 'Tales from the Incident', by: 'Story City Stories', episodes: true, unit: 'episode', chapters: 10, legs: 5, storyMin: 26, packs: ['short', 'written', 'long'], routeSeen: '1.2 to 3.3 km', best: 'door',
    // Today a chapter choice at the start of each episode, not Adventure Set Up.
    setup: [{ type: 'cards', title: 'How do you want to experience this story?', q: 'You can experience this story two ways:', options: [{ art: 'narrative', name: 'Narrative Mode', line: 'One continuous audio with fewer interruptions.' }, { art: 'interactive', name: 'Interactive Mode', line: 'Interact with the story to earn badges. Expect 2–\u20603\u00a0check-ins per chapter.' }] }] },
  { id: 'squeaky', title: 'Have You Seen Squeaky?', by: 'Story City', unit: 'story', chapters: 6, legs: 5, storyMin: 8, packs: ['short', 'long'], packsKnown: true, camera: true, best: 'route',
    // The app's Adventure Set Up today: a dropdown of pets, then a name. The pet changes the pictures and @pet_name the words; the route is the same.
    setup: [
      { type: 'chips', q: 'What pet will you adventure with?', options: ['Dog', 'Cat', 'Bird', 'Chinchilla', 'Hamster', 'Hedgehog', 'Rabbit', 'Lizard', 'Snake', 'Llama', 'Tarantula', 'Mystery Pet'], pics: ['dog', 'cat', 'bird', 'chinchilla', 'hamster', 'hedgehog', 'rabbit', 'lizard', 'snake', 'llama', 'tarantula', 'mystery'] },
      { type: 'text', q: 'What is your pet’s name?', placeholder: 'Your pet’s name' },
    ] },
  { id: 'spy', title: 'Spy Academy', by: 'Nick Manning, art by Teddy Kaboom', unit: 'story', chapters: 18, legs: 8, storyMin: 16, packs: ['short', 'written'], needs: 'a café and some stairs', huntStart: 'café', best: 'route' },
  { id: 'coronet', title: 'The Coronet Caper', by: 'Celia Taylor', unit: 'story', chapters: 17, legs: 6, storyMin: 16, place: 'the Legislature grounds in Edmonton', city: 'Edmonton', away: 'a 12 min drive', fixedKm: 1.1, best: 'there',
    // Today a chapter choice in the intro that splits the story into Youth and Adult versions.
    setup: [{ type: 'cards', q: 'Are you, and everyone you might be working with, old enough to drive?', note: 'The challenges might be a little different depending on whether you’re over or under fourteen.', options: [{ art: 'under', name: 'I am under 14', line: 'Challenges made for younger players.' }, { art: 'over', name: 'I am over 14', line: 'The full challenges.' }] }] },
  // Passport: 4 chapters on the main path, 3 walks, 15 min of story (public API, Dec 9). The real route's length is a guess from its stops.
  { id: 'adelaide', title: 'The Adelaide Time Travel Caper', by: 'A Passport story', unit: 'story', chapters: 4, legs: 3, storyMin: 15, place: 'Adelaide, Australia', city: 'Adelaide', away: 'a 12 min drive', fixedKm: 2.9, passport: true, best: 'there' },
  { id: 'laundromat', title: 'Dictators Laundromat', by: 'Human Rights Foundation', unit: 'story', chapters: 10, legs: 0, storyMin: 10, sit: true, place: 'Laundromat' },
];
// Arrived from an Eventbrite link (design review, Dec 18): the same story, with the event's route waiting as the first route card.
STORIES.splice(1, 0, { ...STORIES.find((s) => s.id === 'incident'), id: 'event', cover: 'incident', linked: 'admin', best: 'route' });
export const byId = Object.fromEntries(STORIES.map((s) => [s.id, s]));
