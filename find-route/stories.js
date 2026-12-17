// The 22 real stories from Melissa's everyday-app research (reports/everyday-app/stories.json, public story API, 4 Nov 2026).
// stops = places walked to in one playthrough; km = widest straight-line spread of those stops (the walk itself is longer); mins = middle of the time range.
// guess: true marks numbers the research could not pull from the API (estimated from the script or description).
export const STORIES = [
  { id: 'summons', title: 'The Summons', badge: 'Play Anywhere', stops: 2, km: 0.3, time: '5–15 min', mins: 10, endings: 3, guess: true },
  { id: 'knight', title: 'A Knight Needs Your Help', badge: 'Play Anywhere', stops: 3, km: 0.3, time: '5–15 min', mins: 10, endings: 3, guess: true },
  { id: 'alice', title: 'Alice Through The Tear', badge: 'Plays Near You', stops: 6, km: 1.6, time: '45–60 min', mins: 52, endings: 4 },
  { id: 'frightnight', title: 'Frightnight Ghost Tours', badge: 'Play Anywhere', stops: 7, km: 1.2, time: '50–80 min', mins: 65, endings: 2 },
  { id: 'incident', title: 'Tales from the Incident', badge: 'Play Anywhere', stops: 5, km: 2.2, time: '30–45 min an episode', mins: 38, endings: 6 },
  { id: 'squeaky', title: 'Have You Seen Squeaky?', badge: 'Play Anywhere', stops: 5, km: 2.0, time: '30–45 min', mins: 38, endings: 2 },
  { id: 'spy', title: 'Spy Academy', badge: 'Plays Near You', stops: 7, km: 0.85, time: '45–60 min', mins: 52, endings: 2 },
  { id: 'pirate', title: 'Pirate Captain', badge: 'Plays Near You', stops: 5, km: 1.05, time: '45–60 min', mins: 52, endings: 12 },
  { id: 'barista', title: 'Tips From Your Barista', badge: 'Plays Near You', stops: 1, km: 0.3, time: '15–20 min an episode', mins: 18, endings: 23, guess: true },
  {
    id: 'laundromat', title: 'Dictators Laundromat', badge: 'Play Anywhere', stops: 1, km: 0, time: '20–30 min', mins: 25, endings: 4,
    // Played in place at one laundromat, so there is no route: just where to go.
    onePlace: {
      heading: 'Find a laundromat near you',
      desc: {
        close: 'The closest one to you.',
        admin: 'A cool, interesting laundromat.',
        match: 'A cool, interesting laundromat.',
        balanced: 'A good laundromat, not too far.',
      },
    },
  },
  { id: 'omicron', title: 'The Omicron', badge: 'Play Anywhere', stops: 8, km: 3.75, time: '60–105 min', mins: 82, endings: 5, guess: true },
  { id: 'coronet', title: 'The Coronet Caper', badge: 'Local Original', stops: 7, km: 1.1, time: '45–60 min', mins: 52, endings: 4 },
  { id: 'dragons', title: 'Dragons in the Park Scavenger Hunt', badge: 'Local Original', stops: 17, km: 1.7, time: '50 min', mins: 50, endings: 1 },
  { id: 'parable', title: 'The Calgary Parable', badge: 'Local Original', stops: 6, km: 0.95, time: '30–60 min', mins: 45, endings: 6, guess: true },
  { id: 'chase', title: 'Chase', badge: 'Passport', stops: 6, km: 1.3, time: '45–60 min', mins: 52, endings: 9 },
  { id: 'adelaide', title: 'The Adelaide Time Travel Caper', badge: 'Passport', stops: 4, km: 0.95, time: '30–45 min', mins: 38, endings: 8 },
  { id: 'cookout', title: 'The Unexpected Cookout', badge: 'Passport', stops: 5, km: 0.4, time: '30–45 min', mins: 38, endings: 1 },
  { id: 'kindness', title: 'Kindness Walk Edmonton', badge: 'Local Original', stops: 5, km: 0.95, time: '30 min', mins: 30, endings: 1 },
  { id: 'tustin', title: 'The Tustin Tiller Tormentor', badge: 'Local Original', stops: 6, km: 4.8, time: '45–80 min', mins: 62, endings: 1 },
  { id: 'dynasty', title: 'Dynasty Duel (Edmonton)', badge: 'Local Original', stops: 6, km: 1.0, time: '60 min', mins: 60, endings: 7 },
  { id: 'cnoy2k', title: 'CNOY – Social Issues Walk (2k)', badge: 'Local Original', stops: 5, km: 1.7, time: '30 min', mins: 30, endings: 1 },
  { id: 'cnoy5k', title: 'CNOY – Social Issues Walk (5k)', badge: 'Local Original', stops: 8, km: 3.7, time: '60–90 min', mins: 75, endings: 1 },
];
