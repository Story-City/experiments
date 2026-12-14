// Hover descriptions for the headings in Victoria's debug and the design tools.
// Each says what the choice changes and where on the phone you see it. A choice that can't change
// anything on the screen showing right now is dimmed, and its description says how to get to where it does.

const grid = () => document.querySelector('#phone .vicky-grid');
const gridIs = (c) => !!grid() && grid().classList.contains(c);
const pressed = (set, v) => document.querySelector(`[data-set="${set}"][data-v="${v}"]`)?.getAttribute('aria-pressed') === 'true';
const monoArt = () => pressed('cardArt', 'mono') || pressed('cardArt', 'both');

// when: is the thing this choice changes on the phone right now?  how: what to do when it isn't.
const SEEN = {
  modes: { when: () => !!grid(), how: 'View › Modes' },
  squares: { when: () => gridIs('is-squares'), how: 'View › Modes › Layout › Squares' },
  size: { when: () => gridIs('is-squares') || (gridIs('is-left') && !monoArt()) || !!document.querySelector('#phone .vicky-bubbles, #phone .vicky-times'), how: 'View › Modes › Layout › Squares, or View › Time' },
  mono: { when: () => !!grid() && monoArt(), how: 'View › Modes › Art › Mono or Both' },
  rowsMono: { when: () => gridIs('is-left') && monoArt(), how: 'View › Modes, Layout › Rows, Art › Mono or Both' },
  sheet: { when: () => !!document.querySelector('#phone #sheet'), how: 'View › Modes' },
  hub: { when: () => !!document.querySelector('#phone #sheet.is-hub'), how: 'View › Modes, Sheet › Look › Training hub' },
  portal: { when: () => pressed('into', 'portal'), how: 'Loading or Portal › Portal' },
  time: { when: () => !!document.querySelector('#phone .vicky-bubbles, #phone .vicky-times'), how: 'View › Modes › any card, View › Time (Time step on)' },
};

// [where to look, heading text, what it changes, where you see it, SEEN key]
const TIPS = [
  ['#vickyTools', 'Loading or Portal', 'What plays after Start Adventure. Loading is a full-screen loading card with the story cover. Portal is the blue portal wipe into the chapter. Pressing either one previews it.', 'Any screen: it plays over whatever is showing.'],
  ['#vickyTools', 'Portal transition', 'How the portal fades into the chapter. Soft veil is closest to the app’s timing. Long dissolve is slower and lighter. Early peek shows the chapter a moment sooner.', 'Loading or Portal › Portal', 'portal'],
  ['#vickyTools', 'Start navigation', 'How you get to the starting point once a route is chosen. In the app keeps you on the Find a Route map. Out of the app shows the Before you head out card, which sends you to a maps app.', 'After a route is chosen.'],
  ['#vickyTools', 'View', 'Jumps the phone straight to a screen, so you don’t have to tap through. Modes is step 1 of the sheet. Time is step 2, and needs a mode picked first. Start is the starting-point step. Chapter is the first chapter. Snack is the chapter with the route note. Route map isn’t built yet.', 'Any screen.'],
  ['#vickyTools', 'Cards', 'The mode cards on step 1 of the sheet (Walk, Route, Hunt, Treadmill). Each heading below has its own description.', 'View › Modes', 'modes'],
  ['#vickyTools', 'Layout', 'How the mode cards are arranged. Squares is a 2 × 2 grid. Rows is one full-width row per mode, with its explanation beside the picture.', 'View › Modes', 'modes'],
  ['#vickyTools', 'Shape', 'Square makes each card a true 1:1. Rectangle is the taller tile that fills the sheet.', 'Layout › Squares', 'squares'],
  ['#vickyTools', 'Size', 'Makes the mode cards and the time choices smaller or larger than Current.', 'Layout › Squares, Rows with Art › Icons, and View › Time', 'size'],
  ['#vickyTools', 'Spacing', 'The gap between the mode cards: Tight, Normal or Loose.', 'Layout › Squares', 'squares'],
  ['#vickyTools', 'Face', 'What a card says. Current shows the mode’s name (and its one-line explanation on icon cards). Title shows the name only, and the explanation appears on the card you pick. Flip turns the picked card over to show the explanation. Rows always show it.', 'Layout › Squares', 'squares'],
  ['#vickyTools', 'Art', 'What is pictured on each card. Mono is the one-colour character picture. Icons is the small mode icon. Both shows the picture with the icon on top. It also sets the picture at the top of the info box.', 'View › Modes', 'modes'],
  ['#vickyTools', 'Mono crop', 'How tightly the picture is cropped inside its card: Filled, Zoomed in or Zoomed out.', 'Art › Mono or Both', 'mono'],
  ['#vickyTools', 'Face focus', 'Which part of the picture the crop centres on. Faces keeps the face in frame. Upper shows head and shoulders. Scene shows more of the background.', 'Layout › Rows with Art › Mono or Both', 'rowsMono'],
  ['#vickyTools', 'Speech wash', 'How far the dark fade behind the words reaches across the picture, so the words stay readable: Soft, Mid or Deep.', 'Layout › Rows with Art › Mono or Both', 'rowsMono'],
  ['#vickyTools', 'Selected look', 'How the picked card, and the recommended one, is marked. Glow is a coloured glow. Line is a crisp outline. Tint is a light wash of the mode’s colour.', 'Art › Mono or Both', 'mono'],
  ['#vickyTools', 'Mono opacity', 'How solid the pictures look, on the cards and at the top of the info box.', 'Art › Mono or Both', 'mono'],
  ['#vickyTools', 'Sheet', 'The sheet itself, and which steps and extras it has. Each heading below has its own description.', 'Any step of the sheet', 'sheet'],
  ['#vickyTools', 'Look', 'Current is the plain sheet. Training hub restyles it like the app’s training hub slide-out: taller, a glowing top edge and a centred title.', 'Any step of the sheet', 'sheet'],
  ['#vickyTools', 'Hub height', 'How tall the Training hub sheet sits on the screen.', 'Sheet › Look › Training hub', 'hub'],
  ['#vickyTools', 'Title', 'Where the sheet’s question sits: Current, Left or Center.', 'Any step of the sheet', 'sheet'],
  ['#vickyTools', 'Summary', 'On: after you start, a summary screen lists what you chose. Off: it goes straight on.', 'After Start, not on the sheet.'],
  ['#vickyTools', 'Time step', 'On: after you pick a mode, a second step asks how much time you have. Off: the sheet is one step.', 'The sheet’s step dots, and what Next does.'],
  ['#vickyTools', 'Explanation', 'On: the mode you picked gets a box under the cards with its name and explanation.', 'View › Modes, with a mode picked', 'modes'],
  ['#vickyTools', 'Start banner', 'The “You’re navigating to the starting point” banner on the map.', 'Start navigation › In the app, while heading to the start'],
  ['#vickyTools', 'Head out', 'On: once a route is chosen, you’re taken to the starting point before the story begins. Off: the story starts right away.', 'After a route is chosen.'],
  ['#vickyTools', 'Time', 'How the three time choices look on step 2. Rows is one full-width row each. The other two are tiles that lead with the name, or with the time.', 'View › Time', 'time'],
  ['#vickyTools', 'Start point', 'Go to start jumps to the starting-point step, as if a route had just been chosen.', 'Any screen.'],
  ['#vickyTools', 'After start', 'Two older choices for what happens after Start, instead of Loading or Portal. Check shows a short spinner. Snack goes to the chapter with a small note about your route.', 'After Start.'],
  ['#designRail', 'Accent', 'The accent colour on buttons, step dots and glows. The slider beside it sets how strong it is. Gradients keep their shape.', 'Everywhere on the phone in V10 to V12.'],
  ['#designRail', 'Radial', 'The second colour that washes across the main button, and how much of it there is.', 'The main button.'],
  ['#designRail', 'Radial impact', 'How strongly that second colour shows through.', 'The main button.'],
  ['#designRail', 'Button radius', 'How round the buttons are, from square corners to a full pill.', 'Buttons and pills on the phone.'],
  ['#designRail', 'Spacing', 'Scales the gaps and padding inside the phone, tighter or looser.', 'Everywhere on the phone in V10 to V12.'],
  ['#designRail', 'Move', 'Pick up pieces of the phone screen and move or resize them, to try a layout without code. Your moves save in this browser, for each version.', 'Any screen in V10 to V12.'],
  ['#designRail', 'Select & drag', 'On: clicking the phone selects a piece instead of pressing it, and you can drag it. Click again to go deeper, Shift adds more. Turn it off to use the phone normally.', 'The phone. While it is on, buttons on the phone don’t press.'],
  ['#designRail', 'Size', 'Makes the selected piece bigger or smaller.', 'Select & drag › On, with a piece selected'],
];

const HEADINGS = '.gh-group, .gh-sub, .tool-title, .tool-toggle > span, .accent-pick > span:first-child';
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

const title = document.querySelector('#vickyTools > .gh-title');
if (title && marked.length) {
  const hint = document.createElement('p');
  hint.className = 'gh-sub wt-tip-hint';
  hint.textContent = 'Hover a heading to see what it changes. Dimmed choices don’t change the screen showing now.';
  title.after(hint);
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
  add('wt-tip-where', 'Where:', m.where);
  if (idle) add('wt-tip-idle', 'Nothing changes right now.', m.seen.how, true);
  tipBox.hidden = false;
  place(m.el);
}
function hide() { showing = null; tipBox.hidden = true; }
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

// Dim what can't change anything on the screen showing now; refresh whenever the phone or the panel changes.
let queued = false;
function refresh() {
  queued = false;
  for (const m of marked) {
    const idle = !!m.seen && !m.seen.when();
    (m.ctl && m.ctl.contains(m.el) ? m.ctl : m.el).classList.toggle('is-idle', idle);
    if (m.ctl && !m.ctl.contains(m.el)) m.ctl.classList.toggle('is-idle', idle);
  }
  if (showing) show(showing);
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(refresh); } };
const phone = document.getElementById('phone');
if (phone) new MutationObserver(queue).observe(phone, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
for (const id of ['vickyTools', 'designRail']) {
  const el = document.getElementById(id);
  if (el) new MutationObserver(queue).observe(el, { subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-checked', 'hidden'] });
}
queue();
