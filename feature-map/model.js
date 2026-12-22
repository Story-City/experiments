// The organised map's starting structure (a proposal, Dec 7 2026). Everything here can be renamed, moved,
// re-stated or added to on the map itself; those edits are saved on top of this file, never into it.
//
// NODES    areas (no parent) and the features inside them, in the order a player meets them.
//          state: live (in the app today) · building · designed (mocked up, not built) · idea · parked
//          places: where in the app it shows up (ids from PLACES)
//          src: experiment slugs on the experiments site, comma-separated
// homeOf   which feature an open task starts in: its own line in TASK_HOME, else the rule for the
//          feature tag it has in tags.js. A task with no rule lands in "Needs a home".

export const PLACES = [
  { id: 'ftue', name: 'FTUE' },
  { id: 'today', name: 'Home / Today' },
  { id: 'stories', name: 'Stories' },
  { id: 'overview', name: 'Story overview' },
  { id: 'map', name: 'Map' },
  { id: 'chapter', name: 'Chapter map' },
  { id: 'reader', name: 'Reader View' },
  { id: 'puzzle', name: 'Puzzle screens' },
  { id: 'gems', name: 'Gems' },
  { id: 'end', name: 'End of story' },
  { id: 'you', name: 'You' },
  { id: 'pay', name: 'Sign-up & paywall' },
  { id: 'outside', name: 'Outside the app' },
  { id: 'web', name: 'Creator Tools (web)' },
];

const area = (id, name, blurb) => ({ id, parent: '', name, blurb, state: '', places: [], src: '' });
const f = (id, parent, name, state, places, blurb = '', src = '') => ({ id, parent, name, state, places: places.split(' ').filter(Boolean), blurb, src });

export const NODES = [
  area('ftue', 'FTUE', 'A new player’s first minutes: welcome, the sample story, the first asks.'),
  f('ftue-welcome', 'ftue', 'Welcome and portal', 'live', 'ftue', 'The first screen and the portal that opens the sample story.'),
  f('ftue-summons', 'ftue', 'The Summons', 'live', 'ftue reader chapter puzzle', 'The sample story: Wren texts you, you walk, decrypt the letter, enter the code.', 'first-steps'),
  f('ftue-knight', 'ftue', 'The Knight’s Quest', 'building', 'ftue', 'The second sample story, with Sir Wendell.', 'first-steps'),
  f('ftue-alice', 'ftue', 'Alice, 5-minute sample', 'building', 'ftue', 'A third sample story, rewritten from Alice.'),
  f('ftue-flow', 'ftue', 'First story flow', 'designed', 'ftue pay', 'The order of everything between first open and the first real story.', 'first-story-flow'),
  f('ftue-explore', 'ftue', 'How do you like to explore?', 'designed', 'ftue', 'One skippable screen of picks after sign-up.', 'explore-picker'),
  f('ftue-tips', 'ftue', 'Tips and hand hints', 'live', 'ftue chapter', 'The tapping hand and the first-time tips.', 'ftue-choice-hints'),
  f('ftue-perm', 'ftue', 'Permission asks', 'live', 'ftue outside', 'Location, steps and notifications, asked with a reason.'),
  f('ftue-skip', 'ftue', 'Skipping the sample', 'live', 'ftue', 'Skip It on each walk, Skip the Sample, and the dev-only Jump to list.'),
  f('ftue-armchair', 'ftue', 'Armchair preview', 'designed', 'ftue', 'A two-minute indoor taste of The Summons before the first walk.', 'armchair-preview'),

  area('lib', 'Story library', 'Finding a story, sizing it up and starting it.'),
  f('lib-shelf', 'lib', 'Stories tab', 'live', 'today stories', 'Today this is the Home browse page plus the Library tab. The plan is one Stories tab.', 'everyday-app'),
  f('lib-feed', 'lib', 'Feed', 'live', 'today stories', 'The scrolling feed of stories and posts.'),
  f('lib-today', 'lib', 'Today tab', 'designed', 'today', 'A first tab with the weather, your day and three doors in.', 'everyday-app'),
  f('lib-cats', 'lib', 'Story categories', 'live', 'stories overview', 'Play Anywhere, Plays Near You, Passport, Local Original.', 'choosing-a-walk'),
  f('lib-search', 'lib', 'Search and filters', 'live', 'today stories', 'Search by name; filter by genre, age, length and Play Anywhere.'),
  f('lib-events', 'lib', 'Events', 'live', 'today overview', 'Ticketed event stories: redeem a code, pick your city, count down to the day.'),
  f('lib-choose', 'lib', 'Help me choose', 'designed', 'today stories', 'A playful matcher that hands you one story.', 'story-chooser, pick-a-story'),
  f('lib-covers', 'lib', 'Story covers', 'live', 'stories overview', 'Cover art for each story.'),
  f('lib-overview', 'lib', 'Story overview', 'live', 'overview', 'A story’s own page before you start.', 'story-overview, audio-preview'),
  f('lib-start', 'lib', 'Starting a story', 'designed', 'overview', 'What Start Story asks: route, walking, treadmill or at home.', 'starting-a-story'),
  f('lib-route', 'lib', 'Routes', 'live', 'overview chapter', 'Picking or placing a route today; Find a route (routes near you, made on the spot) is being built.', 'find-route'),
  f('lib-queue', 'lib', 'Story queue and Wish List', 'live', 'stories today end', 'Stories lined up to walk next. One "next up" slot is live; the longer queue is designed.', 'story-queue'),
  f('lib-end', 'lib', 'End of story and recommendations', 'live', 'end', 'The end screen: stats, rating, and what to walk next.'),

  area('map', 'Map', 'Walking: the home map, the chapter map and the three modes.'),
  f('map-home', 'map', 'Home map', 'building', 'map', 'The neighbourhood map. In 5.0.0 the Map tab shows only in debug mode. In the next version it shows when gems are switched on, and it holds gem pins.'),
  f('map-chapter', 'map', 'Chapter map', 'live', 'chapter', 'The in-story map where you walk to unlock the next chapter.'),
  f('map-modes', 'map', 'Map modes', 'live', 'chapter overview', 'One map, three ways to unlock a chapter.', 'map-modes'),
  f('mode-steps', 'map-modes', 'Steps mode', 'live', 'chapter', 'Walk any direction; the circle shrinks.'),
  f('mode-path', 'map-modes', 'Path mode', 'live', 'chapter', 'Follow the map to a pin.', 'navigate-to-pin'),
  f('mode-hunt', 'map-modes', 'Hunt mode', 'live', 'chapter', 'Find a place that matches and snap a photo.'),
  f('map-arrive', 'map', 'Arriving', 'live', 'chapter outside', 'The app notices you reached the spot, celebrates, and unlocks the chapter.'),
  f('map-treadmill', 'map', 'Treadmill mode', 'building', 'chapter', 'Walk a story on a treadmill or walking pad.'),
  f('map-place', 'map', 'Auto-placement', 'building', 'chapter overview web', 'Stops placed near the player from place types, with fallbacks.'),
  f('map-skip', 'map', 'Skip the Walk', 'live', 'chapter', 'A free skip on every walk card.'),
  f('map-gps', 'map', 'GPS and safety states', 'designed', 'chapter', 'Lost GPS, a closed stop, moving or reporting a stop.'),
  f('map-home-play', 'map', 'Play at home', 'parked', 'chapter', 'Reading or walking a story indoors. Parked: Story City is always a walk (to take to the team).'),

  area('fog', 'Fog mode', 'The map starts in fog and clears as you walk.'),
  f('fog-map', 'fog', 'Fog on the Map', 'designed', 'map gems', 'Fog over your neighbourhood, gems glowing through, and how clearing is measured.', 'fog-mode'),
  f('fog-story', 'fog', 'Fog in stories', 'idea', 'chapter', 'Whether fog also shows on the chapter map (to take to the team).', 'fog-mode'),

  area('reader', 'Reader View', 'Where you read or hear a chapter.'),
  f('read-story', 'reader', 'Story reader', 'live', 'reader', 'Chapter text with audio, video and pictures: how real stories read today.'),
  f('read-chat', 'reader', 'Chat reader', 'building', 'reader ftue', 'Chat bubbles. Live in the sample story only; real stories get it in 5.1.', 'chat-chapter'),
  f('read-choices', 'reader', 'Choices', 'live', 'reader', 'Choice tickets and reply options.'),
  f('read-narr', 'reader', 'Narration and audio', 'designed', 'reader', 'Narrator text in step with the voiceover; the audio player.', 'balanced-stories, narrated-reader'),
  f('read-visual', 'reader', 'Pictures in the reader', 'live', 'reader', 'Feature images and the visual-novel style reader.', 'vn-reader-proto'),
  f('read-progress', 'reader', 'Story progress', 'designed', 'reader', 'Showing how far you are when a choice can shorten the story.', 'story-progress'),
  f('read-flip', 'reader', 'Flip to the map', 'idea', 'reader chapter', 'A button to jump from the reader to the map.'),
  f('read-headsup', 'reader', 'Heads Up mode', 'designed', 'reader outside', 'One big line at a time so you can keep your eyes up.', 'glance'),

  area('puz', 'Puzzles & tools', 'Things a story hands you to solve or play with.'),
  f('puz-decrypt', 'puz', 'Decrypt the letter', 'live', 'puzzle ftue', 'The Summons puzzle: clear the pixelated letter.', 'decryptor'),
  f('puz-code', 'puz', 'Code entry', 'live', 'puzzle ftue', 'Entering the code at the end of The Summons.', 'code-entry'),
  f('puz-answer', 'puz', 'Answer puzzles', 'live', 'puzzle', 'Type a word, number or date to carry on.'),
  f('puz-photo', 'puz', 'Photo with overlay', 'live', 'puzzle', 'Take a picture with story art over the camera. Marked beta.'),
  f('puz-remix', 'puz', 'The Remixer', 'building', 'puzzle', 'Image remix puzzle: Mix it, Shape it, Wreck it.', 'remixer'),
  f('puz-dragon', 'puz', 'Dragon’s name', 'designed', 'puzzle', 'Word jumble or text entry in The Knight’s Quest.', 'dragon-name'),
  f('puz-loops', 'puz', 'Puzzle loops', 'idea', 'puzzle', 'Repeatable puzzle patterns across stories.'),
  f('puz-tools', 'puz', 'Story Tools', 'designed', 'puzzle chapter', 'Gadgets a story or a whimsy walk hands you, such as Riddle Lock and Pass the Pen.', 'story-tools'),

  area('gems', 'Gems', 'Spots players save on the map, with a photo.'),
  f('gem-make', 'gems', 'Location Gems', 'building', 'gems map', 'Make a gem, see gems on the map, open, edit and delete one. Built in the next version behind a switch that is off: photo, name and note, Save, then navigate, notes on arrival, likes and report.', 'location-gems, gem-pins'),
  f('gem-create', 'gems', 'The create button', 'building', 'today stories map gems', 'The centre button: one tap to the camera. Built in the next version, shown when gems are switched on.', 'everyday-app'),
  f('gem-pins', 'gems', 'Gem map pins', 'designed', 'map gems', 'How a pin shows owner, category, private or shared. The next version draws every gem as one white diamond, hollow when private.', 'gem-pins'),
  f('gem-hub', 'gems', 'Gem Hub', 'designed', 'gems', 'Sorting your snapshots: publish, keep hidden or delete.', 'location-gems, stash'),
  f('gem-cats', 'gems', 'Gem categories', 'designed', 'gems map', 'Nature, Art, Landmarks, Eat & Shop, Curiosities.'),
  f('gem-story', 'gems', 'Gems in a story', 'idea', 'chapter ftue', 'Nearby gems shown while you walk a story; the first gem in the FTUE.'),
  f('gem-social', 'gems', 'Sharing gems', 'idea', 'gems today', 'Who can see a gem, I Found It, and the community loop.'),

  area('whimsy', 'Whimsy walks', 'Short playful walks and missions outside the stories.'),
  f('whim-walks', 'whimsy', 'Whimsy Walks', 'designed', 'today stories', 'One-mechanic walks such as Route Roulette and Block Bingo.', 'whimsy-walk'),
  f('whim-missions', 'whimsy', 'Mini Missions and challenges', 'designed', 'today you', 'One-minute missions and daily or weekly challenge slots.', 'daily-side-quests'),

  area('you', 'You', 'Everything that is the player’s own: steps, rewards, history, settings.'),
  f('you-tab', 'you', 'You tab', 'live', 'you', 'The profile drawer today; the You tab and Stash in the redesign.', 'stash, profile-hub'),
  f('you-steps', 'you', 'Step goal and tracker', 'live', 'you today ftue chapter', 'The daily step goal and the step pill. Steps count all day. Nobody is asked to pick a goal: everyone starts at about 3,000 steps and can change it.'),
  f('you-streak', 'you', 'Streaks', 'live', 'you today', 'A day streak for hitting your goal; the Day reached overlay is being built.', 'day-reached-overlay'),
  f('you-leader', 'you', 'Leaderboard', 'live', 'you', 'Top Adventurers this month, by steps.'),
  f('you-badges', 'you', 'Badges and rewards', 'live', 'you end', 'Badges at the end of a story, the badge wall, step rewards.'),
  f('you-post', 'you', 'After the walk', 'live', 'end you', 'Walk stats and "schedule your next walk" are live; the shareable postcard is designed.', 'walk-postcard, after-walk'),
  f('you-settings', 'you', 'Settings and reminders', 'live', 'you outside', 'Account, settings and when the app may nudge you.'),

  area('pay', 'Sign-up and paying', 'Accounts, the paywall, the trial and coupons.'),
  f('pay-signup', 'pay', 'Sign-up and accounts', 'live', 'pay ftue', 'When and how a player makes an account, and guest accounts.'),
  f('pay-wall', 'pay', 'Paywall and trial', 'live', 'pay end', 'The paywall, the 7-day trial and how the first story hands off to it.', 'trial-moment'),
  f('pay-coupon', 'pay', 'Coupons and discount codes', 'live', 'pay overview', 'A coupon wallet and "days free" codes exist; spending a coupon on a story is not designed.'),
  f('pay-visible', 'pay', 'Subscribe from anywhere', 'idea', 'you overview', 'Making the subscription easy to find outside the paywall.'),

  area('out', 'Together and outside the app', 'Playing with others, and what reaches you when the app is closed.'),
  f('out-together', 'out', 'Play Together', 'designed', 'reader chapter', 'One story as a group: pass the phone, or everyone on their own.', 'play-together-summons'),
  f('out-friends', 'out', 'Friends', 'idea', 'you today', 'Friend codes, cheers and walking together.'),
  f('out-notify', 'out', 'Notifications', 'live', 'outside', 'Reminders the phone sets itself, at most one nudge a day. Server push is switched off.'),
  f('out-share', 'out', 'Sharing', 'live', 'overview end outside', 'Share a story link, a badge or a puzzle picture.'),
  f('out-glance', 'out', 'Lock screen, widgets and watch', 'designed', 'outside', 'Your walk on the lock screen, a widget and a watch glance.', 'lock-screen'),
  f('out-links', 'out', 'Deep links', 'live', 'outside ftue', 'Arriving from a link straight onto a story.'),

  area('create', 'Creator tools', 'The web tools writers use to build stories.'),
  f('cr-map', 'create', 'Story Hub', 'live', 'web', 'Building a story: chapters, the story map, routes and publishing. A script-first redesign is drafted.', 'creator-tools'),
  f('cr-audio', 'create', 'Audio tools', 'live', 'web', 'Recording, matching and previewing a story’s audio.'),
  f('cr-pay', 'create', 'Creator payouts', 'idea', 'web', 'Telling creators how they get paid.'),

  area('base', 'Foundations', 'What every screen shares: the brand, the art, pop-ups.'),
  f('base-brand', 'base', 'Brand and type', 'building', '', 'Brand guidelines, fonts and the visual direction of the app.', 'approved-ui'),
  f('base-art', 'base', 'Characters and art', 'live', '', 'Illustrations and character art used across the app.'),
  f('base-popups', 'base', 'Pop-ups and dialogs', 'live', '', 'Where the app shows a pop-up, and how each one reads.'),
  f('base-standard', 'base', 'Three Modes story standard', 'designed', 'web', 'Rules so every story works in Steps, Path and Hunt.', 'map-modes'),
  f('base-tools', 'base', 'Team tools', 'live', '', 'The experiments site and other tools the team works in.'),
];

// Where a task shows up, from the page tag it has in tags.js ('' = no single place).
const PLACE_BY_PAGE = { FR: 'ftue', HM: 'map', EX: 'stories', SO: 'overview', CM: 'chapter', RD: 'reader', PZ: 'puzzle', PR: 'you', SP: 'pay', AX: '', BS: '' };
export const placeOf = (task) => PLACE_BY_PAGE[task.page] || '';

// Other words people use for a feature, so search and the "File a task" box find it.
export const AKA = {
  ftue: 'onboarding tutorial first run first-time new player', 'ftue-summons': 'sample story wren tutorial story', 'ftue-perm': 'permissions location health connect notification prompt',
  'ftue-skip': 'skip tutorial jump to', 'ftue-explore': 'explore style walking style personalisation', 'ftue-welcome': 'intro splash carousel swipe cards',
  'lib-shelf': 'library explore home browse shelf catalogue', 'lib-search': 'find filter genre', 'lib-overview': 'story page story details requirements', 'lib-start': 'start sheet fitness mode location mode loading',
  'lib-route': 'route selection generate route cook up a route', 'lib-queue': 'up next playlist my list saved', 'lib-end': 'victory celebration finish recommended next', 'lib-cats': 'universal adventures play anywhere passport local original',
  'map-home': 'map tab neighbourhood map unified map', 'map-chapter': 'walk map story map in-story map geofence', 'map-modes': 'walk mode pin mode scavenger', 'mode-steps': 'walk mode walk to unlock', 'mode-path': 'pin mode navigation directions route line', 'mode-hunt': 'scavenger hunt photo camera',
  'map-place': 'autoplacement auto-placement auto generation locations spots drop spot fallback', 'map-arrive': 'arrival geofence i am here burst', 'map-gps': 'lost gps weak signal',
  'read-story': 'reader convo reader chapter text', 'read-chat': 'chat bubbles text thread messages', 'read-choices': 'choice buttons tickets options dialog', 'read-narr': 'audio narrator voiceover player', 'read-progress': 'progress acclimation chapters left',
  'puz-decrypt': 'decryptor pixelated letter colour hunt unlock puzzle', 'puz-code': 'keypad passcode', 'puz-remix': 'image remix remixer marble glass shuffle',
  'gem-make': 'location gems gem flow save a spot', 'gem-pins': 'pin design private gems', 'gem-hub': 'gems tab stash sort', 'gem-create': 'camera button plus button',
  'whim-missions': 'challenges daily weekly side quests quests', 'whim-walks': 'whimsy suggestion box',
  'you-tab': 'profile dashboard drawer', 'you-steps': 'step tracking step goal fitness goal daily goal pedometer goal selection', 'you-streak': 'streak day reached', 'you-badges': 'achievements stamps rewards', 'you-post': 'postcard share walk summary next walk',
  'pay-wall': 'subscription revenuecat premium free trial price', 'pay-signup': 'account login sign in guest register', 'pay-coupon': 'promo code offer code discount', 'pay-visible': 'subscribe upgrade',
  'out-notify': 'push reminders nudge', 'out-links': 'deep linking universal links', 'out-glance': 'live activity widget apple watch',
  'cr-map': 'creator portal creator tools editor script', 'base-brand': 'fonts typography colours guidelines', 'base-popups': 'modals dialogs popups', 'base-art': 'illustration elf',
};

// A task's starting feature, from the feature tag it has in tags.js.
const BY_TAG = {
  FTUE: 'ftue-summons', MODES: 'map-modes', MAP: 'map-chapter', STEPS: 'you-steps', GEMS: 'gem-make', FIND: 'lib-shelf',
  START: 'lib-start', READ: 'read-chat', PUZ: 'puz-decrypt', PAY: 'pay-wall', PERM: 'ftue-perm', PLACE: 'map-place',
  CREATE: 'cr-map', ART: 'base-art',
};
// Tasks whose home differs from their tag's rule.
const TASK_HOME = {
  // FTUE
  758: 'ftue-alice', 1327: 'ftue-flow', 1358: 'ftue-flow', 1776: 'ftue-knight', 1832: 'ftue-knight', 1990: 'ftue-knight',
  1843: 'ftue-skip', 1911: 'ftue-skip', 2095: 'ftue-skip', 1906: 'ftue-welcome', 1908: 'ftue-welcome', 1969: 'ftue-welcome',
  1997: 'ftue-welcome', 1966: 'ftue-tips', 1919: 'out-links',
  // Map
  1190: 'map-arrive', 2002: 'map-arrive', 2026: 'map-arrive', 1330: 'mode-hunt', 1834: 'mode-hunt', 2005: 'mode-hunt', 2043: 'mode-hunt', 1829: 'mode-steps', 2011: 'mode-path',
  2025: 'mode-path', 2046: 'mode-path', 1378: 'map-gps', 2001: 'ftue-tips', 2004: 'ftue-tips',
  1370: 'map-home', 1405: 'map-home', 1801: 'map-home', 1184: 'lib-overview', 2045: 'lib-route',
  // Steps
  1324: 'read-narr', 1374: 'gem-story', 1379: 'lib-start', 1398: 'lib-start', 1406: 'you-badges', 2097: 'you-post',
  2124: 'ftue-explore', 2184: 'you-streak',
  // Gems
  1066: 'gem-social', 1338: 'whim-missions', 2126: 'whim-missions', 2119: 'gem-pins', 2123: 'gem-pins', 2120: 'fog-map',
  2122: 'gem-cats', 2143: 'gem-story', 2006: 'gem-story',
  // Finding and starting
  1135: 'lib-events', 1255: 'lib-end', 1967: 'lib-end', 2014: 'lib-end', 1331: 'lib-search', 2044: 'lib-queue', 2114: 'whim-walks',
  2116: 'lib-feed', 2137: 'lib-today', 1291: 'lib-overview', 1802: 'lib-overview',
  // Reader
  1373: 'read-story', 1904: 'read-story', 1182: 'read-choices', 1344: 'read-choices', 2113: 'read-choices', 1294: 'lib-feed', 1809: 'read-narr',
  1376: 'read-progress', 2067: 'read-flip',
  // Puzzles
  640: 'puz-loops', 2012: 'puz-code', 2283: 'puz-code', 1372: 'puz-remix', 2071: 'puz-remix', 2072: 'puz-remix', 2073: 'puz-remix',
  2074: 'puz-remix', 2075: 'puz-remix', 2076: 'puz-remix', 2077: 'puz-remix', 2078: 'puz-remix', 2079: 'puz-remix',
  // Paying
  1008: 'pay-coupon', 1343: 'pay-coupon', 1404: 'pay-visible', 1299: 'pay-signup', 1788: 'pay-signup', 1998: 'pay-signup',
  2016: 'pay-signup', 2053: 'pay-signup',
  // Permissions and pop-ups
  1840: 'base-popups', 1841: 'base-popups',
  // Placement
  912: 'lib-overview', 948: 'lib-cats', 1791: 'lib-cats', 1793: 'lib-route',
  // Creator tools and art
  1245: 'cr-pay', 1989: 'cr-audio', 2187: 'base-tools', 472: 'read-visual', 980: 'lib-covers', 981: 'lib-covers',
  989: 'lib-covers', 1367: 'base-brand', 1910: 'base-brand',
  // Moved Dec 9 after reading each task's description, plus tasks new since Dec 7.
  2013: 'ftue-summons', 2015: 'ftue-summons', 2204: 'ftue-flow', 2208: 'ftue-tips', 1835: 'ftue-knight',
  2198: 'you-tab', 2199: 'lib-choose', 2205: 'lib-covers', 2161: 'lib-covers', 2210: 'lib-route', 2211: 'lib-route', 2232: 'lib-route', 2233: 'lib-route', 2235: 'fog-map',
  2191: 'gem-create', 2202: 'read-narr', 2153: 'whim-walks', 2214: 'puz-answer', 2289: 'out-links', 2291: 'base-brand',
};

export const homeOf = (task) => TASK_HOME[task.n] || BY_TAG[task.feature] || '';
