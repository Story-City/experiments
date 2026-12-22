// Hover descriptions for the headings in Victoria's debug and the design tools.
// Each says what the choice changes and where on the phone you see it. A choice that can't change
// anything on the screen showing right now is hidden ("Show all" brings it back, dimmed, and its description says how to get to where it does).

const grid = () => document.querySelector('#phone .vicky-grid');
const gridIs = (c) => !!grid() && grid().classList.contains(c);
const pressed = (set, v) => document.querySelector(`[data-set="${set}"][data-v="${v}"]`)?.getAttribute('aria-pressed') === 'true';
const monoArt = () => pressed('cardArt', 'mono') || pressed('cardArt', 'both');

// when: is the thing this choice changes on the phone right now?  how: what to do when it isn't.
const inPhone = (sel) => !!document.querySelector(`#phone ${sel}`);
const SQUEAKY = 'Story › Squeaky, then Next to the last step';
const SEEN = {
  flips: { when: () => inPhone('.vicky-sq.m13'), how: 'Jump to › Modes, Face › Flip' },
  flipped: { when: () => inPhone('.vicky-sq.m13.is-on'), how: 'Jump to › Modes, Face › Flip, then tap a card' },
  softPics: { when: () => (gridIs('is-left') && monoArt()) || (monoArt() && !!grid() && !inPhone('.vicky-sq.m13') && !inPhone('.vicky-sq.is-face-b')), how: 'Jump to › Modes, Layout › Rows, Art › Mono or Both' },
  plainCards: { when: () => !!grid() && !inPhone('.vicky-sq.m13'), how: 'Jump to › Modes, Face › Title' },
  picked: { when: () => inPhone('.vicky-grid .is-on'), how: 'Jump to › Modes, then tap a card' },
  best: { when: () => inPhone('.vicky-sq.is-best'), how: 'Jump to › Modes' },
  picks: { when: () => inPhone(':is(.vicky-sq.m13, .m13-time, .m13-tcard, .m16-card, .m16-pet)'), how: 'Jump to › Modes, then tap a card' },
  steps: { when: () => inPhone('.m13-pips'), how: 'Jump to › Modes' },
  twoWay: { when: () => inPhone(':is(.m16-card, .m16-rows, [data-act="setpick"] .m13-turn)'), how: 'Story › Tales from the Incident, then Next to the last step' },
  setup: { when: () => inPhone(':is(.m16-setup, [data-act="setpick"])'), how: 'Pick a way, then Next to the last step' },
  pets: { when: () => inPhone('.m16-pet, #phone .m16-chip'), how: SQUEAKY },
  swipe: { when: () => inPhone('.m16-gal'), how: `${SQUEAKY}, Pet question › any swipe` },
  drum: { when: () => inPhone('.m16-gal.is-drum'), how: `${SQUEAKY}, Pet question › Swipe drum` },
  answer: { when: () => inPhone(':is(.m16-pet, .m16-chip, .m16-card)'), how: SQUEAKY },
  petName: { when: () => inPhone('.m16-text'), how: SQUEAKY },
  modes: { when: () => !!grid(), how: 'Jump to › Modes' },
  squares: { when: () => gridIs('is-squares'), how: 'Jump to › Modes › Layout › Squares' },
  size: { when: () => gridIs('is-squares') || (gridIs('is-left') && !monoArt()) || !!document.querySelector('#phone .vicky-bubbles, #phone .vicky-times'), how: 'Jump to › Modes › Layout › Squares, or Jump to › Time' },
  mono: { when: () => !!grid() && monoArt(), how: 'Jump to › Modes › Art › Mono or Both' },
  rowsMono: { when: () => gridIs('is-left') && monoArt(), how: 'Jump to › Modes, Layout › Rows, Art › Mono or Both' },
  sheet: { when: () => !!document.querySelector('#phone #sheet'), how: 'Jump to › Modes' },
  hub: { when: () => !!document.querySelector('#phone #sheet.is-hub'), how: 'Jump to › Modes, Sheet › Look › Training hub' },
  portal: { when: () => pressed('into', 'portal') && !document.querySelector('#phone #sheet'), how: 'Loading or Portal › Portal, then close the sheet or press Start Adventure' },
  // V16's story cover has no sheet either, but nothing has started yet.
  afterStart: { when: () => !document.querySelector('#phone #sheet') && !document.querySelector('#phone.v16 [data-act="sheet"]'), how: 'Close the sheet, or press Start Adventure' },
  speed: { when: () => !!document.querySelector('#phone .m13-speed'), how: 'Jump to › Modes › Treadmill › Next (V13)' },
  time: { when: () => !!document.querySelector('#phone .vicky-bubbles, #phone .vicky-times, #phone .m13-times, #phone .m13-tcards'), how: 'Jump to › Modes › any card, Jump to › Time (Time step on)' },
};

// [where to look, heading text, what it changes, where you see it, SEEN key]
const TIPS = [
  ['#vickyTools', 'Info button', 'On: a flipped card shows an info icon for extra information. Tap away to close it. Off: no icon. Starts off in V16, where the design review kept cards to two layers.', 'Jump to › Modes, Face › Flip, then tap a card', 'flipped'],
  ['#vickyTools', 'Loading or Portal', 'What plays after Start Adventure. Pressing either one previews it. Start Adventure uses the same choice, and the preview keeps the sheet open underneath.', 'After Start Adventure: it plays over whatever is showing. Hidden while the sheet is open.', 'afterStart'],
  ['#vickyTools', 'Portal transition', 'How the portal fades into the chapter.', 'Loading or Portal › Portal', 'portal'],
  ['#vickyTools', 'Start navigation', 'How you get to the starting point once a route is chosen. Out of the app puts Before you head out on the map; it doesn’t replace the in-app path.', 'After a route is chosen.', 'afterStart'],
  ['#vickyTools', 'Navigate to the starting point', 'In the app, your dot walks to the start on the map. Outside the app, Before you head out sits on that map, then the dot walks when you come back.', 'After a route is chosen, on the map.', 'afterStart'],
  ['#vickyTools', 'Card flip (V13)', 'How a picture card turns over to show its description, and what a second tap does.', 'Jump to › Modes, with Cards › Face › Flip', 'flips'],
  ['#vickyTools', 'Tap the turned card again (B is Melissa’s pick)', 'What a second tap on the card you picked does.', 'Any question with picture cards: tap the same card twice.', 'flips'],
  ['#vickyTools', 'Steps (V13)', 'How the sheet shows which step you are on.', 'Jump to › Modes or Jump to › Time', 'sheet'],
  ['#vickyTools', 'Treadmill speed (V13)', 'The unit on the treadmill speed page. The app shows km/h or mph from the phone’s own setting.', 'Jump to › Modes › Treadmill › Next', 'speed'],
  ['#vickyTools', 'Go to the start (V13)', 'What the map shows while you still have to get to the start. Start navigation must be In the app.', 'On the route map, after Use This Route', 'afterStart'],
  ['#vickyTools', 'Adventure Set Up (V16)', 'The story’s own setup questions as the sheet’s last step (design review, Dec 18). Squeaky asks for a pet and its name, the app’s Adventure Set Up today. Tales from the Incident asks Narrative or Interactive, and The Coronet Caper under or over 14; today both ask in the first chapter. Spy Academy, Adelaide and the Laundromat ask nothing.', 'Jump to › Modes, pick a way, then Next to the last step', 'setup'],
  ['#vickyTools', 'Setup sheet', 'One standard layout for every story’s setup questions. The sheet grows to fit a note; cards, gaps and the button keep their sizes.', 'Tales from the Incident, The Coronet Caper or Squeaky: pick a way, then Next to the last step', 'twoWay'],
  ['#vickyTools', 'Drum motion', 'How the drum moves to a pet when you let go after a swipe (B2 and B3 only).', 'Have You Seen Squeaky?, last step of the sheet', 'drum'],
  ['#vickyTools', 'Name size', 'How big the pet’s name is as you type: 22, or 26 to match the heading.', 'Have You Seen Squeaky?, last step of the sheet', 'petName'],
  ['#vickyTools', 'Name placeholder', 'The grey words in the empty name field before you type.', 'Have You Seen Squeaky?, last step of the sheet', 'petName'],
  ['#vickyTools', 'Picking', 'Swipe gallery and drums: A picks whichever pet lands in the middle. B lets you swipe freely and picks a pet only when you tap it.', 'Have You Seen Squeaky?, last step of the sheet', 'swipe'],
  ['#vickyTools', 'Picked colour', 'The colour of the pet or answer you’ve picked on the setup page: green, blue to match the button, purple, or the colour of the way you chose.', 'Have You Seen Squeaky?, last step of the sheet', 'answer'],
  ['#vickyTools', 'Name colour', 'The colour of the name you type: white, or the same as the picked pet.', 'Have You Seen Squeaky?, last step of the sheet', 'petName'],
  ['#vickyTools', 'Name field', 'How you type your pet’s name: centred and growing out to both sides as you type, a size below the heading.', 'Have You Seen Squeaky?, last step of the sheet', 'petName'],
  ['#vickyTools', 'Pet question', 'How Squeaky asks for your pet, with the story’s own pet pictures. The app today shows a dropdown of names.', 'Have You Seen Squeaky?, last step of the sheet', 'pets'],
  ['#vickyTools', 'Recommended look (V16)', 'How the Recommended card stands out without looking picked (design review, Dec 18).', 'Jump to › Modes', 'best'],
  ['#vickyTools', 'Picked card (V15)', 'How a picked way card shows it is picked.', 'On every question: tap a card', 'picks'],
  ['#vickyTools', 'Chapter time (V15)', 'The chapter time on the treadmill speed page.', 'Jump to › Modes › Treadmill › Next', 'speed'],
  ['#v2fBlock', 'Show V2 features', 'Ideas for later (design review, Dec 18). In Find a Route: ratings and a Most popular tag, a View all routes card, and the custom route card. The same switch as Find a Route’s, saved in this browser.', 'Find a Route'],
  ['#rail', 'Jump to', 'Jumps the phone straight to a screen, so you don’t have to tap through.', 'Any screen.'],
  ['#vickyTools', 'Cards', 'The mode cards on step 1 of the sheet (Walk, Route, Hunt, Treadmill). Each heading below has its own description.', 'Jump to › Modes', 'modes'],
  ['#vickyTools', 'Layout', 'How the mode cards are arranged.', 'Jump to › Modes', 'modes'],
  ['#vickyTools', 'Shape', 'The shape of each mode card.', 'Layout › Squares', 'squares'],
  ['#vickyTools', 'Size', 'How big the mode cards and the time choices are.', 'Layout › Squares, Rows with Art › Icons, and Jump to › Time', 'plainCards'],
  ['#vickyTools', 'Spacing', 'The gap between the mode cards.', 'Layout › Squares', 'squares'],
  ['#vickyTools', 'Face', 'What a card says.', 'Layout › Squares', 'squares'],
  ['#vickyTools', 'Art', 'What is pictured on each card, and at the top of the info box.', 'Jump to › Modes', 'modes'],
  ['#vickyTools', 'Mono crop', 'How tightly the picture is cropped inside its card.', 'Art › Mono or Both', 'mono'],
  ['#vickyTools', 'Face focus', 'Which part of the picture the crop centres on.', 'Layout › Rows with Art › Mono or Both', 'rowsMono'],
  ['#vickyTools', 'Speech wash', 'How far the dark fade behind the words reaches across the picture, so the words stay readable.', 'Layout › Rows with Art › Mono or Both', 'rowsMono'],
  ['#vickyTools', 'Selected look', 'How the picked card, and the recommended one, is marked.', 'Art › Mono or Both', 'plainCards'],
  ['#vickyTools', 'Mono opacity', 'How solid the pictures look, on the cards and at the top of the info box.', 'Art › Mono or Both', 'softPics'],
  ['#vickyTools', 'Sheet', 'The sheet itself, and which steps and extras it has. Each heading below has its own description.', 'Any step of the sheet', 'sheet'],
  ['#vickyTools', 'Look', 'The style of the sheet.', 'Any step of the sheet', 'sheet'],
  ['#vickyTools', 'Hub height', 'How tall the Training hub sheet sits on the screen.', 'Sheet › Look › Training hub', 'hub'],
  ['#vickyTools', 'Title', 'Where the sheet’s question sits.', 'Any step of the sheet', 'sheet'],
  ['#vickyTools', 'Summary', 'On: after you start, a summary screen lists what you chose. Off: it goes straight on.', 'After Start, not on the sheet.', 'afterStart'],
  ['#vickyTools', 'Time step', 'On: after you pick a mode, a second step asks how much time you have. Off: the sheet is one step.', 'The sheet’s step dots, and what Next does.', 'steps'],
  ['#vickyTools', 'Explanation', 'On: the mode you picked gets a box under the cards with its name and explanation.', 'Jump to › Modes, with a mode picked', 'picked'],
  ['#vickyTools', 'Start banner', 'The “You’re navigating to the starting point” banner on the map.', 'Start navigation › In the app, while heading to the start', 'afterStart'],
  ['#vickyTools', 'Head out', 'On: once a route is chosen, you’re taken to the starting point before the story begins. Off: the story starts right away.', 'After a route is chosen.', 'afterStart'],
  ['#vickyTools', 'Time', 'How the three time choices look on step 2.', 'Jump to › Time', 'time'],
  ['#vickyTools', 'Start point', 'The step that takes you to the story’s starting point. Navigate to the starting point is above.', 'After Start, not on the sheet.', 'afterStart'],
  ['#vickyTools', 'After start', 'Two older choices for what happens after Start, instead of Loading or Portal.', 'After Start.', 'afterStart'],
  ['#designRail', 'Accent', 'The accent colour on buttons, step dots and glows. The slider beside it sets how strong it is. Gradients keep their shape.', 'Everywhere on the phone in V10 to V12.'],
  ['#designRail', 'Radial', 'The second colour that washes across the main button, and how much of it there is.', 'The main button.'],
  ['#designRail', 'Radial impact', 'How strongly that second colour shows through.', 'The main button.'],
  ['#designRail', 'Button radius', 'How round the buttons are, from square corners to a full pill.', 'Buttons and pills on the phone.'],
  ['#designRail', 'Spacing', 'Scales the gaps and padding inside the phone, tighter or looser.', 'Everywhere on the phone in V10 to V12.'],
  ['#designRail', 'Move', 'Pick up pieces of the phone screen and move or resize them, to try a layout without code. Your moves save in this browser, for each version.', 'Any screen in V10 to V12.'],
  ['#designRail', 'Select & drag', 'On: clicking the phone selects a piece instead of pressing it, and you can drag it. Click again to go deeper, Shift adds more. Turn it off to use the phone normally.', 'The phone. While it is on, buttons on the phone don’t press.'],
  ['#designRail', 'Size', 'Makes the selected piece bigger or smaller.', 'Select & drag › On, with a piece selected'],
];

// One line per option, shown when you hover the option itself. Keys: set=value, view:name, or the button's id.
const OPTS = {
  'into=load': 'A full-screen loading card with the story cover.',
  'into=portal': 'The blue portal wipe into the chapter.',
  'portalFx=soft': 'The last screen stays under a soft indigo veil. Closest to the app’s timing.',
  'portalFx=long': 'A slower, lighter fade.',
  'portalFx=early': 'Shows the chapter a moment sooner.',
  'portalFx=after': 'None of the story shows until the portal has cleared. The old screen fades to dark first.',
  'startNav=in': 'In the app. Your dot walks to the start on the map, then Start Adventure appears.',
  'flip=a': 'The card turns over like a real card. The back is the way’s colour with its name and description.',
  'flip=b': 'The card turns over and the picture stays, faint, behind the name and description.',
  'flip=c': 'No turn. The picture dims and the name and description rise over it.',
  'flipBack=a': 'Tapping the turned card again does nothing. It stays chosen.',
  'flipBack=b': 'Tapping the turned card again turns it back to the picture. In V16 it stays chosen, with a coloured frame; before V16 nothing is chosen.',
  'flipOpen=a': 'The sheet opens on four pictures. Nothing is chosen yet.',
  'flipOpen=b': 'The sheet opens with the recommended way already turned over and chosen.',
  'pips=a': 'Victoria’s two dots joined by a line, beside the title.',
  'pips=b': 'Small pips in the sheet’s top right corner. Treadmill adds a third.',
  'pips=c': 'Small pips centred under the cards, above the button.',
  'treadUnit=kmh': 'Speed in km/h, as a phone set to metric shows it.',
  'treadUnit=mph': 'Speed in mph, from 2.0 to 4.0.',
  'timeLook=d': 'Three rows, each with a small picture, the time and the name. The sheet shrinks to fit.',
  'timeLook=e': 'Three cards side by side: picture on top, then the time and the name.',
  'goStart=a': 'Your dot walks to the start by itself, then Start Adventure appears.',
  'goStart=b': 'A line at the top asks you to go to the start, with an I’m at the Start button under it.',
  'goStart=c': 'A card at the bottom asks you to go to the start. It replaces the route cards.',
  'startNav=out': 'Outside the app. Before you head out sits on the map. Coming back, the dot walks to the start.',
  'view:modes': 'Step 1 of the sheet: the mode cards.',
  'view:time': 'Step 2: how much time you have. Needs a mode picked first.',
  'view:start': 'The starting-point step.',
  'view:chapter': 'The first chapter.',
  'view:snack': 'The chapter, with the route note.',
  'view:routemap': 'Not built yet.',
  'cards=a': 'A 2 × 2 grid.',
  'cards=d': 'One full-width row per mode, with its explanation beside the picture.',
  'shape=sq': 'A true square.',
  'shape=rect': 'A taller tile that fills the sheet.',
  'size=a': 'The standard size.',
  'size=b': 'A step smaller.',
  'size=c': 'A step larger.',
  'gap=tight': 'Cards close together.',
  'gap=norm': 'The standard gap.',
  'gap=loose': 'More room between cards.',
  'face=a': 'The mode’s name. Icon cards also show its one-line explanation.',
  'face=b': 'The name only. The explanation appears on the card you pick.',
  'face=c': 'The picked card turns over to show the explanation.',
  'cardArt=mono': 'The one-colour character picture.',
  'cardArt=icons': 'The small mode icon.',
  'cardArt=both': 'The picture, with the icon on top.',
  'monoFit=fill': 'The picture fills the card.',
  'monoFit=in': 'Closer in on the character.',
  'monoFit=out': 'Further out, with more of the scene.',
  'monoFocus=face': 'Keeps the face in frame.',
  'monoFocus=upper': 'Head and shoulders.',
  'monoFocus=scene': 'More of the background.',
  'monoWash=soft': 'The shortest fade.',
  'monoWash=mid': 'A medium fade.',
  'monoWash=deep': 'The longest fade.',
  'cardOn=glow': 'A coloured glow.',
  'cardOn=line': 'A crisp outline.',
  'cardOn=tint': 'A light wash of the mode’s colour.',
  'sheetLook=current': 'The plain sheet.',
  'sheetLook=hub': 'Styled like the app’s training hub slide-out: taller, a glowing top edge and a centred title.',
  'titleAlign=current': 'Follows the sheet’s look.',
  'titleAlign=left': 'Left-aligned.',
  'titleAlign=center': 'Centred.',
  'timeLook=b': 'One full-width row each.',
  'timeLook=a': 'Tiles that lead with the name.',
  'timeLook=c': 'Tiles that lead with the time.',
  'into=check': 'A short spinner.',
  'into=snack': 'Goes to the chapter, with a small note about your route.',
  'setupLook=cards': 'The question is the title, with its note under it. Two picture cards that flip, like Start Here and Find a Laundromat.',
  'setupLook=textside': 'The question is the title, with its note under it. Two plain cards next to each other, words centred, no picture.',
  'setupLook=textrows': 'The question is the title, with its note under it. Two plain cards, one above the other, words centred, no picture.',
  'pickColor=green': 'The picked pet or answer is green.',
  'pickColor=blue': 'The picked pet or answer is the same blue as the Start Adventure button.',
  'pickColor=way': 'The picked pet or answer takes the colour of the way you chose (Photo Hunt purple, Step Counting green, and so on).',
  'pickColor=purple': 'The picked pet or answer is the purple from the button’s glow.',
  'nameColor=white': 'The name you type is white.',
  'nameColor=pick': 'The name you type is the same colour as the picked pet (set by Picked colour).',
  'nameLook=box': 'The name stays centred and grows out to both sides as you type, a size below the heading, in a box.',
  'nameLook=bare': 'The same centred, larger name with no box: just the words and the cursor.',
  'petLook=steep': 'The drum with the pets beyond the neighbours turned further round, same sizes.',
  'drumMove=free': 'As now: the row coasts after a swipe, then a moment later slides the nearest pet to the middle.',
  'drumMove=glide': 'One smooth movement: the row slows to a stop right on a pet, with no pause or second slide.',
  'drumMove=one': 'Each swipe turns the drum by exactly one pet, like a dial clicking round.',
  'drumMove=spin': 'A hard flick spins the drum like a prize wheel; it slows and stops right on a pet, with no slide back. With Picking A, whichever pet it lands on is yours.',
  'drumMove=heavy': 'Like Glide but slower and weightier, as if the drum has some mass.',
  'nameSize=22': 'The name is 22px.',
  'nameSize=26': 'The name is 26px, the same size as the heading above the pets.',
  'petLook=grid': 'All 12 pets with their pictures, four across.',
  'petLook=gallery': 'One big pet at a time. Swipe either way, it loops.',
  'petLook=drum': 'The gallery on a drum: the pet in the middle is biggest and faces you, the others turn away and shrink as they leave.',
  'petLook=names': 'Name chips only, like the app’s dropdown.',
  'recLook=band': 'A band across the top of the card, in the way’s colour.',
  'recLook=caps': 'The same band, RECOMMENDED in capitals, no tick.',
  'recLook=glow': 'A slow glow around the card, in the way’s colour.',
  'recLook=sat': 'Its picture 10% more saturated, the others 10% less.',
  'recLook=ring': 'A second outline inside the card’s own: 4px in at the sides and bottom, 24px at the top, where Recommended sits.',
  'recLook=inset': 'A second outline 2px inside the card’s own on all four sides. Recommended sits inside it, across the top.',
  'recLook=tag': 'V15’s small tag only.',
  'pickLook=now': 'The card turns over with a tint.',
  'pickLook=strong': 'Also a 2px border and a glow in the card’s own colour.',
  'pickLook=ring': 'A 3px ring in a brighter version of the card’s colour, with a wide glow, on every question’s cards.',
  'pickLook=spot': 'The same ring and glow, and the cards you didn’t pick fade back.',
  'treadEst=below': 'A line under the box: “Roughly 19 minutes per chapter at 4.8 km/h”.',
  'treadEst=under': 'Inside the box, under the speed: “≈ 19 min/chapter”.',
  startJump: 'Jumps to the starting-point step, as if a route had just been chosen.',
};

const HEADINGS = '#jumpTo .gh-title, .gh-group, .gh-sub, .tool-title, .tool-toggle > span, .accent-pick > span:first-child';
const tipBox = document.createElement('div');
tipBox.className = 'wt-tip';
tipBox.id = 'wtTip';
tipBox.setAttribute('role', 'tooltip');
tipBox.hidden = true;
document.body.append(tipBox);

const marked = [];
for (const [scope, text, what, where, seen] of TIPS) {
  const root = document.querySelector(scope);
  const el = root && [...root.querySelectorAll(HEADINGS)].find((e) => e.textContent.trim() === text);
  if (!el) continue;
  el.classList.add('has-tip');
  el.tabIndex = 0;
  el.setAttribute('aria-describedby', 'wtTip');
  // the heading's own control: the choices right after it, or the row it labels
  const holder = el.closest('.accent-pick, .tool-toggle');
  const ctl = holder || (el.classList.contains('gh-sub') && el.nextElementSibling?.matches('.gh-pick') ? el.nextElementSibling : null);
  holder?.removeAttribute('title');
  marked.push({ el, ctl, what, where, seen: seen ? SEEN[seen] : null });
}

// options: each takes its heading's "can it change anything right now" check
const options = [];
for (const btn of document.querySelectorAll('#vickyTools .gh-pick button')) {
  const key = btn.dataset.set ? `${btn.dataset.set}=${btn.dataset.v}` : btn.dataset.view ? `view:${btn.dataset.view}` : btn.id;
  if (!OPTS[key]) continue;
  let h = btn.closest('.gh-pick').previousElementSibling;
  while (h && !h.classList.contains('has-tip')) h = h.previousElementSibling;
  const of = marked.find((m) => m.el === h);
  // a group heading with its choices straight under it dims them too
  if (of && !of.ctl) of.ctl = btn.closest('.gh-pick');
  btn.setAttribute('aria-describedby', 'wtTip');
  options.push({ el: btn, what: OPTS[key], seen: of ? of.seen : null });
}

const SHOW_ALL_KEY = 'wt-show-all-tools';
let showAll = false;
try { showAll = localStorage.getItem(SHOW_ALL_KEY) === '1'; } catch (e) { /* private window */ }
const allBtn = document.createElement('button');
allBtn.type = 'button';
allBtn.className = 'wt-all';
allBtn.addEventListener('click', () => {
  showAll = !showAll;
  try { localStorage.setItem(SHOW_ALL_KEY, showAll ? '1' : '0'); } catch (e) { /* private window */ }
  queue();
});
const title = document.querySelector('#vickyTools > .gh-title');
if (title && marked.length) {
  const hint = document.createElement('p');
  hint.className = 'gh-sub wt-tip-hint';
  hint.textContent = 'Only the choices that change the screen showing now are listed. Hover one to see what it does.';
  title.after(hint, allBtn);
}

let showing = null;
function place(el) {
  const r = el.getBoundingClientRect();
  const w = tipBox.offsetWidth, h = tipBox.offsetHeight;
  const left = Math.max(8, Math.min(innerWidth - w - 8, r.left));
  const below = r.bottom + 6 + h <= innerHeight - 8;
  tipBox.style.left = `${Math.round(left)}px`;
  tipBox.style.top = `${Math.round(below ? r.bottom + 6 : Math.max(8, r.top - h - 6))}px`;
}
function show(m) {
  showing = m;
  const idle = m.seen && !m.seen.when();
  tipBox.innerHTML = '';
  const NB = '\u00a0';
  const whole = (t) => t.replace(/ › /g, `${NB}›${NB}`).replace(/Mono or Both/g, `Mono${NB}or${NB}Both`).replace(/Training hub/g, `Training${NB}hub`);
  const add = (cls, label, text, steps) => {
    const p = document.createElement('p'); if (cls) p.className = cls;
    if (label) { const b = document.createElement('b'); b.textContent = label; p.append(b, steps ? '' : ' '); }
    // each step of a path gets its own line, and a step never breaks in the middle
    if (steps) text.split(', ').forEach((step) => { const d = document.createElement('span'); d.className = 'wt-tip-step'; d.textContent = whole(step); p.append(d); });
    else p.append(whole(text));
    tipBox.append(p);
  };
  add('', '', m.what);
  if (m.where) add('wt-tip-where', 'Where:', m.where);
  if (idle) add('wt-tip-idle', 'Nothing changes right now.', m.seen.how, true);
  tipBox.hidden = false;
  place(m.el);
}
function hide() { showing = null; tipBox.hidden = true; }
for (const m of options) {
  m.el.addEventListener('mouseenter', () => show(m));
  m.el.addEventListener('mouseleave', hide);
  m.el.addEventListener('focus', () => show(m));
  m.el.addEventListener('blur', hide);
}
for (const m of marked) {
  m.el.addEventListener('mouseenter', () => show(m));
  m.el.addEventListener('mouseleave', hide);
  m.el.addEventListener('focus', () => show(m));
  m.el.addEventListener('blur', hide);
  // a tap on a touch screen shows it; a tap anywhere else hides it
  m.el.addEventListener('click', (e) => { if (!e.target.closest('button, input')) show(m); });
}
addEventListener('pointerdown', (e) => { if (showing && !showing.el.contains(e.target)) hide(); }, true);
// a scroll keeps the description beside its heading (tabbing to a heading scrolls the panel); it goes once the heading leaves the window
addEventListener('scroll', () => {
  if (!showing) return;
  const r = showing.el.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) hide(); else place(showing.el);
}, true);
addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });

// Hide what can't change anything on the screen showing now (dimmed instead with "Show all");
// refresh whenever the phone or the panel changes.
let queued = false;
function refresh() {
  queued = false;
  let hidden = 0;
  for (const m of marked) {
    const idle = !!m.seen && !m.seen.when();
    if (idle) hidden++;
    const parts = m.ctl && !m.ctl.contains(m.el) ? [m.el, m.ctl] : [m.ctl && m.ctl.contains(m.el) ? m.ctl : m.el];
    for (const p of parts) {
      p.classList.toggle('is-idle', idle && showAll);
      p.classList.toggle('is-off', idle && !showAll);
    }
  }
  // a card whose every heading is hidden goes too, so no empty box is left behind
  for (const set of document.querySelectorAll('#vickyTools .gh-set')) {
    const inSet = marked.filter((m) => set.contains(m.el));
    set.classList.toggle('is-off', !showAll && inSet.length > 0 && inSet.every((m) => m.seen && !m.seen.when()));
  }
  allBtn.hidden = !hidden;
  allBtn.textContent = showAll ? 'Only this screen' : `Show all (${hidden} hidden)`;
  allBtn.setAttribute('aria-pressed', String(showAll));
  if (showing && showing.el.closest('.is-off')) hide();
  else if (showing) show(showing);
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(refresh); } };
const phone = document.getElementById('phone');
if (phone) new MutationObserver(queue).observe(phone, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
for (const id of ['vickyTools', 'designRail']) {
  const el = document.getElementById(id);
  if (el) new MutationObserver(queue).observe(el, { subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-checked', 'hidden'] });
}
queue();
