const { W, W2 } = await import(`./words.js${window.CACHE_V || ''}`);
const { IMG, FORM_TEXT, CONTINUE_TEXT, LIKED_TINT, MINE_TINT, NEW_TINT, diamond, outline, heart, sparkle, chevron, chev, dotsIcon, pinIcon, camIcon, flipIcon, retakeIcon, xIcon, sendIcon, flagIcon, blockIcon, whoSeg, statusBar, dial, tabBar, elf, likePill, gemCard, mapScreen, fitPhone } = await import(`./parts.js${window.CACHE_V || ''}`);

// ---- screens -------------------------------------------------------------------------------
const SCREENS = [
  {
    id: 'signin', label: 'Signing in', nums: '#1 #32',
    notes: [[1, 'Google sign-in drops you back on the first screen.'], [32, 'Email sign-up and log-in crashed back to the home screen (simulator).']],
    panels: [
      { id: 'after', title: 'After Google closes', nums: '#1', tip: 'What the player sees between the Google sheet closing and landing in the app.',
        options: [['a', 'Start screen', 'Today: you land back on the first screen and have to tap again.'], ['b', 'Signing in', 'A loading screen holds the moment, then the portal.'], ['c', 'Straight in', 'Skip the wait: land on the map with a short welcome.']] },
    ],
    render: s => {
      if (s.after === 'a') return `<img class="shot" src="${IMG.welcome}" alt="Today: back on the first screen">`;
      if (s.after === 'b') return `${statusBar()}<div class="connecting"><div class="spinner"></div><div class="t">${W.signIn.connecting}</div><div class="s">${W.signIn.connectingSub}</div></div>`;
      return `${statusBar()}${mapScreen({})}<div class="toast" style="top:150px">${diamond(20)}${W.signIn.signedIn}</div>`;
    },
  },
  {
    id: 'bar', label: 'Bottom bar', nums: '#2',
    notes: [[2, 'The bar feels small: bigger tabs and text. The create button itself was liked.']],
    panels: [
      { id: 'size', title: 'Bar size', nums: '#2', tip: 'The real 5.2.0 bar, scaled. Icons and titles grow with it.',
        options: [['a', 'Today', 'Today: 318 wide, icons 23, titles 12.'], ['b', 'Bigger', 'About 9% bigger: icons 25, titles 13.'], ['c', 'Biggest', 'About 15% bigger: icons 27, titles 14, nearly edge to edge.']] },
    ],
    render: s => `${statusBar()}${mapScreen({ bar: s.size })}`,
  },
  {
    id: 'asks', label: 'Camera and location asks', nums: '#3 #4 #26 #27',
    notes: [[3, 'Location is asked as soon as you tap the create button.'], [4, "The location prompt's Continue text is tiny."], [26, 'Camera access is asked only after you press the shutter.'], [27, 'The close X on "Turn on location" sits in the status bar and didn\'t respond.']],
    panels: [
      { id: 'order', title: 'What is asked, when', nums: '#3 #26', tip: 'Order of the camera and location asks when you tap the create button.',
        options: [['a', 'Location first', 'Today: the location screen comes first; camera access only after the shutter.'], ['b', 'Camera first', 'Camera access when the camera opens; location only at Save.'], ['c', 'Both up front', 'One sheet asks for both before the camera opens.']] },
      { id: 'cont', title: 'Continue text', nums: '#4', tip: 'Size of the Continue label on the ask.',
        options: [['a', 'Small', 'Today: small Continue text.'], ['b', 'Large', 'Continue at 18, like the app\'s large buttons.']] },
    ],
    render: s => {
      const cont = `style="font-size:${CONTINUE_TEXT[s.cont]}px"`;
      if (s.order === 'a') return `<img class="shot" src="${IMG.loc}" alt="Today: Turn on location">`;
      if (s.order === 'b') return `${statusBar()}${formScreen({ size: 'a', ph: 'a', tip: 'c', spell: 'a', value: true })}<div class="sheet-dim"></div><div class="bsheet"><div class="grab"></div><h3>${W.ask.locTitle}</h3><p>${W.ask.locBody}</p><button class="btn-grad big" ${cont}>${W.ask.cont}</button><div class="later">${W.ask.notNow}</div></div>`;
      return `${statusBar()}${mapScreen({})}<div class="sheet-dim"></div><div class="bsheet"><div class="grab"></div><h3>${W.ask.bothTitle}</h3><p>${W.ask.bothBody}</p><div class="opt"><div class="ic">${camIcon('#57b4ff')}</div><div><b>${W.ask.camRow}</b><small>${W.ask.camRowSub}</small></div></div><div class="opt"><div class="ic">${pinIcon.replace('#fff', '#57b4ff')}</div><div><b>${W.ask.locRow}</b><small>${W.ask.locRowSub}</small></div></div><button class="btn-grad big" ${cont}>${W.ask.cont}</button><div class="later">${W.ask.notNow}</div></div>`;
    },
    pickNote: s => s.order === 'b' ? 'Camera access is asked by iOS as the camera opens; this is the location ask at Save.' : '',
  },
  {
    id: 'camera', label: 'Camera', nums: '#5 #6 #8',
    notes: [[5, 'The purple viewfinder suggests a crop that never happens.'], [6, 'No zoom or other camera controls.'], [8, 'Upload a photo from the phone (urgent).']],
    panels: [
      { id: 'frame', title: 'Viewfinder', nums: '#5', tip: 'What the frame on the camera means.',
        options: [['a', 'Corners', 'Today: purple corners that crop nothing.'], ['b', 'None', 'No frame: what you see is what you get.'], ['c', 'True crop', 'The frame is the 5 : 3 the gem shows; outside is dimmed.']] },
      { id: 'lib', title: 'From your photos', nums: '#8', tip: 'A way to use a photo already on the phone.',
        options: [['a', 'None', 'Today: camera only.'], ['b', 'Thumbnail', 'Your last photo, bottom left, like the iPhone camera.'], ['c', 'Upload', 'A labelled Upload button.']] },
      { id: 'zoom', title: 'Zoom', nums: '#6', tip: 'Basic camera control.',
        options: [['a', 'None', 'Today: no zoom.'], ['b', '.5 · 1 · 2', 'The iPhone zoom stops above the shutter.']] },
    ],
    render: s => {
      const frame = s.frame === 'a' ? '<div class="corners"><i></i><i></i><i></i><i></i></div>' : s.frame === 'c' ? '<div class="cropbox"><span>Your gem photo</span></div>' : '';
      const lib = s.lib === 'b' ? `<div class="lib" style="background-image:url(${IMG.photo2})"></div>` : s.lib === 'c' ? `<div class="upload">${pinIcon.replace(/<path[^>]*>/, '<path d="M10.5 3V14M5.5 8L10.5 3L15.5 8M3 17H18" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>')}${W.camera.upload}</div>` : '';
      const zoom = s.zoom === 'b' ? `<div class="zoom">${W.camera.zoom.map((z, i) => `<span class="${i === 1 ? 'on' : ''}">${z}</span>`).join('')}</div>` : '';
      return `${statusBar()}<div class="cam"><div class="live" style="background-image:url(${IMG.photo})"></div><div class="back">${chevron}</div><div class="prompt">${W.camera.prompt}</div>${frame}${zoom}${lib}<div class="shutter"></div><div class="flip">${flipIcon}</div></div>`;
    },
  },
  {
    id: 'preview', label: 'Photo check', nums: '#7',
    notes: [[7, 'Use photo and Retake are big and unwieldy; the photo is the point.']],
    panels: [
      { id: 'pv', title: 'Use photo / Retake', nums: '#7', tip: 'Size and place of the two buttons after the shutter.',
        options: [['a', 'Today', 'Today: full-width Use photo and a big Retake under it.'], ['b', 'One row', 'Bigger photo; a round Retake and Use photo share one row.'], ['c', 'On the photo', 'Full-screen photo with two small buttons on it.']] },
    ],
    render: s => {
      if (s.pv === 'a') return `${statusBar()}<div class="pv"><div class="back" style="top:62px">${chevron}</div><div class="photo" style="background-image:url(${IMG.photo})"></div><button class="btn-grad big use">${W.preview.use}</button><div class="retake">${W.preview.retake}</div></div>`;
      if (s.pv === 'b') return `${statusBar()}<div class="pv compact"><div class="back" style="top:62px">${chevron}</div><div class="photo" style="background-image:url(${IMG.photo})"></div><div class="row"><div class="round" title="${W.preview.retake}">${retakeIcon}</div><button class="btn-grad big flex" style="flex:1">${W.preview.use}</button></div></div>`;
      return `${statusBar()}<div class="pv onphoto"><div class="photo" style="background-image:url(${IMG.photo})"></div><div class="back" style="top:62px">${chevron}</div><div class="scrimb"></div><div class="row"><div class="ghost">${retakeIcon}&nbsp;${W.preview.retake}</div><button class="btn-grad flex" style="height:44px;border-radius:22px">${W.preview.use}</button></div></div>`;
    },
  },
  {
    id: 'form', label: 'Making the gem', nums: '#11 #12 #13 #21 #31',
    notes: [[11, 'Name and details text is far too small.'], [12, "Spellcheck didn't work."], [13, 'Personal wording in names ("our favourite Christmas house"): open.'], [21, 'The "every single day" placeholder reads as filler: copy review.'], [31, "The guide's tip covers the photo."]],
    panels: [
      { id: 'size', title: 'Text size', nums: '#11', tip: 'Labels and typed text in the form.',
        options: [['a', '16', 'Today: 16.'], ['b', '18', '18, the size of body text in stories.'], ['c', '20', '20: easy to read outside, at arm\'s length.']] },
      { id: 'ph', title: 'Details placeholder', nums: '#21', tip: 'Proposals for the copy review.',
        options: [['a', 'Today', `Today: "${W.form.detailsPh.a}"`], ['b', 'Look for', `"${W.form.detailsPh.b}"`], ['c', 'Worth it', `"${W.form.detailsPh.c}"`]] },
      { id: 'tip', title: 'Guide tip', nums: '#31', tip: 'Where the public-gem tip sits.',
        options: [['a', 'On photo', 'Today: over the photo.'], ['b', 'Under Who', 'A small line under "Who can see this?"'], ['c', 'Off', 'No tip; the line under the toggle says it.']] },
      { id: 'spell', title: 'Spellcheck', nums: '#12', tip: 'The name below has a typo to show it.',
        options: [['a', 'Off', 'Today: no spellcheck.'], ['b', 'On', 'Spellcheck and autocorrect on, like Notes.']] },
    ],
    render: s => `${statusBar()}${formScreen({ ...s, value: true })}`,
  },
  {
    id: 'save', label: 'Saving', nums: '#14 #30',
    notes: [[14, 'A black screen flashes after Save, before the map.'], [30, 'A failed save says only "Please try again", with no reason.']],
    panels: [
      { id: 'show', title: 'Show', tip: 'Saving that works, or one that fails.', options: [['a', 'Saved', ''], ['b', 'Failed', '']] },
      { id: 'after', title: 'Save to map', nums: '#14', tip: 'Between tapping Save and seeing the map.',
        options: [['a', 'Black flash', 'Today: a black screen, then the map.'], ['b', 'Saving…', 'Save shows a spinner, then the map.'], ['c', 'Gem lands', 'The map, with the new gem pulsing and "Gem saved".']] },
      { id: 'err', title: 'If it fails', nums: '#30', tip: 'The error under the form.',
        options: [['a', 'Try again', `Today: "${W.form.errorToday}"`], ['b', 'Says why', `"${W.form.errorWhy}" with a way to fix it.`]] },
    ],
    render: s => {
      if (s.show === 'b') return `${statusBar()}${formScreen({ size: 'a', ph: 'a', tip: 'c', spell: 'a', value: true, error: s.err })}`;
      if (s.after === 'a') return `${statusBar()}<div class="blackout">[black, about a second]</div>`;
      if (s.after === 'b') return `${statusBar()}${formScreen({ size: 'a', ph: 'a', tip: 'c', spell: 'a', value: true, saving: true })}`;
      return `${statusBar()}${mapScreen({ selected: 'tv' })}<div class="toast" style="top:150px">${outline('#fff', 20)}${W.form.saved}</div>`;
    },
  },
  {
    id: 'card', label: 'Gem card', nums: '#15 #16 #40',
    notes: [[15, 'The gem card is tiny, "like a postage stamp".'], [16, "The heart and its count aren't lined up."], [40, "Notes show under the gem maker's handle, not the writer's (5.1.1 test)."]],
    panels: [
      { id: 'card', title: 'Card', nums: '#15', tip: 'How big the gem is when you tap its pin.',
        options: [['a', 'Today', 'Today: 104 × 104 photo beside the text.'], ['b', 'Photo first', 'A wide photo on top, text under it.'], ['c', 'Half sheet', 'A sheet over half the map; swipe the photos.']] },
      { id: 'heart', title: 'Heart and count', nums: '#16', tip: 'Count centred on the heart.',
        options: [['a', 'Today', 'Today: the count sits low.'], ['b', 'Lined up', 'Count centred on the heart.']] },
      { id: 'rot', title: 'Rotating line', nums: '#40', tip: 'Every 7 s the card swaps the gem\'s line for a note someone left.',
        options: [['a', "Gem's line", "Today, first line: the maker's own words under their handle."], ['b', 'Note, today', "Today: someone else's note still shows under the maker's handle."], ['c', 'Note, fixed', 'The note says who wrote it.']] },
    ],
    render: s => {
      const note = s.rot === 'b' ? { desc: W2.note.text, by: W2.note.owner } : s.rot === 'c' ? { desc: W2.note.text, by: W2.note.from } : {};
      return `${statusBar()}${mapScreen({ selected: 'tv', extra: gemCard({ variant: s.card, aligned: s.heart === 'b', ...note }) })}`;
    },
  },
  {
    id: 'arrive', label: 'Arriving', nums: '#17–20 #22 #28 #29 #35',
    notes: [[17, 'At the gem the button still says Navigate.'], [18, 'On arrival the overlay and the card show at once.'], [19, 'Arrival should feel like one: big photo, swipe photos, "I got there".'], [20, 'Adding a photo looks like adding onto someone else\'s.'], [22, 'Notes flip by; tap for a bigger view with next and previous.'], [28, 'You only arrive if you pressed Navigate first.'], [29, 'The overlay hides itself after 4.5 seconds.'], [35, 'Testers again: standing on a gem without Navigate says "1 min away" and you can\'t add a note.']],
    panels: [
      { id: 'show', title: 'Show', tip: 'Arrival, or standing at a gem you never navigated to.', options: [['a', 'Arrival', ''], ['b', 'At a gem', '']] },
      { id: 'arr', title: 'Arrival', nums: '#18 #19 #29', tip: 'What happens when you reach the gem.',
        options: [['a', 'Today', 'Today: a small card for 4.5 s while the gem card stays open.'], ['b', 'Full screen', 'The gem takes the screen until you close it.'], ['c', 'Big drawer', 'A tall drawer over the map; the map stays in sight.']] },
      { id: 'notes', title: 'Notes', nums: '#22', tip: 'Other people\'s notes on the gem.',
        options: [['a', 'Flip', 'Today: notes flip by in the card.'], ['b', 'Next / back', 'One note at a time with next and back.']] },
      { id: 'near', title: 'At a gem, no Navigate', nums: '#17 #28', tip: 'Standing at a gem you didn\'t navigate to.',
        options: [['a', 'Navigate', 'Today: 1 min away, Navigate.'], ['b', 'Opens', 'The gem opens when you walk in.'], ['c', 'Open gem', 'The card says you\'re here, with Open gem.']] },
    ],
    render: s => {
      if (s.show === 'b') {
        if (s.near === 'a') return `${statusBar()}${mapScreen({ selected: 'tv', youX: 285, youY: 572, extra: gemCard({ status: W.status.near }) })}`;
        if (s.near === 'c') return `${statusBar()}${mapScreen({ selected: 'tv', youX: 285, youY: 572, extra: gemCard({ status: W.gem.here, button: `<button class="btn-grad flex">${W.gem.open}</button>` }) })}`;
        return `${statusBar()}${arrivalView('b', s.notes)}<div class="chip-note">Opened when you walked in</div>`;
      }
      if (s.arr === 'a') return `<img class="shot" src="${IMG.arrival}" alt="Today: arrival overlay over the gem card">`;
      return `${statusBar()}${s.arr === 'c' ? mapScreen({ selected: 'tv', youX: 285, youY: 572 }) : ''}${arrivalView(s.arr, s.notes)}`;
    },
    pickNote: s => s.show === 'a' && s.arr === 'a' ? 'A is a real capture: the test gem\'s photo is black on the test server.' : '',
  },
  {
    id: 'after', label: 'After you add', nums: '#20 #23 #24',
    notes: [[20, 'Adding a photo on arrival is unclear.'], [23, 'Navigate shows right after you add to a gem, as you walk away.'], [24, 'Prompt "make your own gem nearby"? Not decided.']],
    panels: [
      { id: 'btn', title: 'Card after you add', nums: '#23 #24', tip: 'The gem card once your note or photo is in.',
        options: [['a', 'Navigate', 'Today: Navigate comes back.'], ['b', 'Added', 'Shows your note is in; Done closes the card.'], ['c', 'Make one', 'Nudges you to make your own gem nearby.']] },
    ],
    render: s => {
      if (s.btn === 'a') return `${statusBar()}${mapScreen({ selected: 'tv', youX: 285, youY: 572, extra: gemCard({ status: W.status.arrived }) })}`;
      if (s.btn === 'b') return `${statusBar()}${mapScreen({ selected: 'tv', youX: 285, youY: 572, extra: gemCard({ status: W.status.arrived, button: `<button class="btn-grad flex" style="background:rgba(255,255,255,.12)">✓ ${W.gem.added}</button><button class="btn-grad" style="background:none;border:.5px solid rgba(255,255,255,.5);border-radius:20px">${W.gem.done}</button>` }) })}`;
      return `${statusBar()}${mapScreen({ selected: 'tv', youX: 285, youY: 572, extra: elf(W.gem.makeTip, 190) + gemCard({ status: W.status.arrived, button: `<button class="btn-grad flex">${camIcon('#fff', 20)}${W.gem.makeHere}</button>` }) })}`;
    },
  },
  {
    id: 'filter', label: 'Map filter: new', nums: '#25 #35',
    notes: [[25, "A New / unvisited filter, to see the gems you haven't been to."], [35, 'Nothing marks a gem as visited (testers, 5.1.1).']],
    panels: [
      { id: 'f', title: 'New to you', nums: '#25', tip: 'Gems you have been to fade; new ones sparkle.',
        options: [['a', 'Today', 'Today: Your gems, All, Liked.'], ['b', 'Dial stop', 'A fourth stop on the dial: New to you.'], ['c', 'Chip', 'A New to you switch under the dial.']] },
    ],
    render: s => {
      if (s.f === 'a') return `${statusBar()}${mapScreen({})}`;
      if (s.f === 'b') return `${statusBar()}${mapScreen({ dial: 'four', newFilter: true })}`;
      return `${statusBar()}${mapScreen({ newFilter: true, extra: `<div style="position:absolute;top:186px;left:0;right:0;display:flex;justify-content:center;z-index:21"><span class="chip-new on">${sparkle(NEW_TINT).replace('class="spark"', 'width="14" height="14"')}${W.dial.newChip}</span></div>` })}`;
    },
  },
  {
    id: 'public', label: 'Public or private', nums: '#33',
    notes: [[33, 'New gems default to Public with no confirm and no home warning; a 9-year-old published the family home in one tap. The app never asks age.']],
    panels: [
      { id: 'def', title: 'Starts as', nums: '#33', tip: 'Which choice is picked when the New gem form opens.',
        options: [['a', 'Public', 'Today: Public is picked.'], ['b', 'Private', 'Private is picked; Public is a deliberate tap.'], ['c', 'Private + circle', 'Private is picked, with a third choice: Our circle (a tester idea).']] },
      { id: 'check', title: 'Saving as Public', nums: '#33', tip: 'What happens when you tap Save with Public picked.',
        options: [['a', 'Saves', 'Today: saves straight away.'], ['b', 'Asks first', 'A sheet says everyone will see it and where.'], ['c', 'Asks + home', 'The same, plus a warning when the spot is near where you usually start.']] },
    ],
    render: s => {
      const base = { size: 'a', ph: 'a', tip: 'c', spell: 'a', value: true, circle: s.def === 'c' };
      if (s.check === 'a') return `${statusBar()}${formScreen({ ...base, who: s.def === 'a' ? 'pub' : 'priv' })}`;
      const home = s.check === 'c';
      return `${statusBar()}${formScreen({ ...base, who: 'pub' })}<div class="sheet-dim"></div><div class="bsheet"><div class="grab"></div>${home ? `<div class="warn">${pinIcon.replace('#fff', '#ffcf5c')}${W2.publicCheck.homeTitle}</div>` : ''}<h3>${W2.publicCheck.title}</h3><p>${home ? W2.publicCheck.homeBody : W2.publicCheck.body}</p><button class="btn-grad big">${W2.publicCheck.keep}</button><div class="later">${W2.publicCheck.share}</div></div>`;
    },
    pickNote: s => s.check !== 'a' ? 'Shown after tapping Save with Public picked. Asking age once is a team question (in TTT).' : '',
  },
  {
    id: 'report', label: 'Report and block', nums: '#34',
    notes: [[34, 'Report only hides the gem for the reporter; nothing reviews reports though the app says "we\'ll take a look at it". No reason asked, no Block.']],
    panels: [
      { id: 'menu', title: 'The ⋯ on someone\'s gem', nums: '#34', tip: 'What the ⋯ button on another player\'s gem offers.',
        options: [['a', 'Report only', 'Today: one Report alert, no reason, no Block.'], ['b', 'Report or Block', 'A sheet with Report and Block @maya.'], ['c', 'Ask why', 'Report asks what\'s wrong, then thanks you.']] },
    ],
    render: s => {
      const under = `${statusBar()}${mapScreen({ selected: 'tv', extra: gemCard({}) })}<div class="sheet-dim"></div>`;
      if (s.menu === 'a') return `${under}<div class="ios-alert"><b>${W2.report.title}</b><p>${W2.report.body}</p><div class="bs"><span>${W2.report.cancel}</span><span style="color:#ff3b30;font-weight:600">${W2.report.report}</span></div></div>`;
      if (s.menu === 'b') return `${under}<div class="bsheet"><div class="grab"></div><div class="opt"><div class="ic red">${flagIcon}</div><div><b>${W2.report.menuReport}</b></div></div><div class="opt"><div class="ic red">${blockIcon}</div><div><b>${W2.report.menuBlock}</b><small>${W2.report.menuBlockSub}</small></div></div><div class="later">${W2.report.cancel}</div></div>`;
      return `${under}<div class="bsheet"><div class="grab"></div><h3>${W2.report.reasonTitle}</h3>${W2.report.reasons.map((r, i) => `<div class="opt radio${i === 0 ? ' on' : ''}"><i></i><b>${r}</b></div>`).join('')}<button class="btn-grad big">${W2.report.report}</button><div class="later">${W2.report.cancel}</div></div>`;
    },
    pickNote: s => s.menu === 'a' ? 'Report text is today\'s (5.1.1 test). Behind any option: a review queue, and hiding a gem for everyone after a few reports (Brett).' : s.menu === 'c' ? `After Report: "${W2.report.thanks}"` : '',
  },
  {
    id: 'large', label: 'Larger Text', nums: '#36',
    notes: [[36, 'With iPhone Larger Text the email sign-in button goes blank, the location Continue is off screen, and the gem card cuts Navigate and Add a note and has no close button.']],
    panels: [
      { id: 'show', title: 'Show', tip: 'Three screens Gord got stuck on.', options: [['a', 'Sign in', ''], ['b', 'Location ask', ''], ['c', 'Gem card', '']] },
      { id: 'fix', title: 'At Larger Text', nums: '#36', tip: 'iOS Larger Text, accessibility extra large.',
        options: [['a', 'Today', 'Today: a real 5.1.1 capture at Larger Text.'], ['b', 'Fixed', 'Text wraps, buttons grow, the button stays on screen, the card can close.']] },
    ],
    render: s => {
      if (s.fix === 'a') return `<img class="shot" src="${s.show === 'a' ? IMG.ltSignin : s.show === 'b' ? IMG.ltLocation : IMG.ltCard}" alt="Today at Larger Text">`;
      if (s.show === 'a') return `${statusBar()}<div class="lt-signin"><h2>${W2.large.signUp}</h2>${[W2.large.google, W2.large.facebook, W2.large.apple, W2.large.email].map(t => `<div class="lt-btn">${t}</div>`).join('')}<div class="lt-btn ghost">${W2.large.guest}</div></div>`;
      if (s.show === 'b') return `${statusBar()}<div class="lt-loc"><h2>${W2.large.locTitle}</h2><div class="pinbig">${pinIcon}</div><p>${W2.large.locBody}</p><div class="foot"><button class="btn-grad big">${W2.large.cont}</button></div></div>`;
      return `${statusBar()}${mapScreen({ selected: 'tv' })}<div class="card lt-card"><div class="x">${xIcon}</div><div class="dist">${diamond(26)}<span>${W.status.away}</span></div><h3>${W.gem.title}</h3><p class="desc">${W.gem.desc}</p><div class="by">${W.gem.byline}</div><button class="btn-grad big">${W.gem.navigate}</button><div class="row2">${likePill(true)}<div class="circ">${dotsIcon}</div></div></div>`;
    },
    pickNote: s => s.fix === 'a' ? 'A is a real capture from the 5.1.1 test round (Gord, Larger Text).' : '',
  },
  {
    id: 'empty', label: 'Empty map', nums: '#37 #38',
    notes: [[37, 'Empty maps say nothing: far from town a blank field, with location off all of North America, in a mall a blank block.'], [38, '"Nearby" is a ±25 km square and panning loads nothing; far gems read "330 min away".']],
    panels: [
      { id: 'show', title: 'Show', tip: 'Where testers saw an empty map.', options: [['a', 'Far from town', ''], ['b', 'In a mall', ''], ['c', 'Panned away', '']] },
      { id: 'fix', title: 'Empty map', nums: '#37 #38', tip: 'What the map says when there\'s nothing to show.',
        options: [['a', 'Today', 'Today: a real 5.1.1 capture, nothing said.'], ['b', 'Says so', 'Far: the nearest gems in km and Make the first one. Mall: gems by store. Panned: Search this area.']] },
    ],
    render: s => {
      if (s.fix === 'a') return `<img class="shot" src="${s.show === 'a' ? IMG.far : s.show === 'b' ? IMG.mall : IMG.panned}" alt="Today: empty map">`;
      if (s.show === 'a') return `${statusBar()}<div class="map blank"><div class="youdot" style="left:195px;top:430px"></div></div>${dial()}<div class="card empty-card"><div class="dist">${outline('#fff', 22)}<span>${W2.empty.farTitle}</span></div><p class="desc">${W2.empty.farBody}</p><div class="actions"><button class="btn-grad flex">${camIcon('#fff', 20)}${W2.empty.makeFirst}</button><button class="btn-ghost">${W2.empty.seeNearest}</button></div></div>${tabBar()}`;
      if (s.show === 'b') return `${statusBar()}<div class="map"><div class="youdot" style="left:195px;top:430px"></div></div>${dial()}<div class="chip-mall">${pinIcon}${W2.empty.mallChip}</div><div class="card list-card"><h3>${W2.empty.mallTitle}</h3>${W2.empty.mallGems.map(([n, w]) => `<div class="li">${diamond(26)}<div><b>${n}</b><small>${w}</small></div></div>`).join('')}</div>${tabBar()}`;
      return `${statusBar()}${mapScreen({ youX: -40, youY: 900, extra: `<div class="search-area">${W2.empty.searchArea}</div>` })}`;
    },
    pickNote: s => s.fix === 'a' ? 'A is a real capture from the 5.1.1 test round. Under the hood: make "nearby" a true circle (Brett).' : '',
  },
  {
    id: 'sample', label: 'Sample gem', nums: '#39',
    notes: [[39, 'The sample chat says "if you close this app, your gem vanishes" (untrue); after signing in nothing says where the sample gem went.']],
    panels: [
      { id: 'show', title: 'Show', tip: 'The first-story sample gem.', options: [['a', 'Sample\'s end', ''], ['b', 'After sign-in', '']] },
      { id: 'fix', title: 'Sample gem', nums: '#39', tip: 'What the player is told about the sample gem.',
        options: [['a', 'Today', 'Today: a real 5.1.1 capture.'], ['b', 'Fixed', 'An honest line in the chat; after sign-in the map opens on Your gems with a toast.']] },
    ],
    render: s => {
      if (s.fix === 'a') return `<img class="shot" src="${s.show === 'a' ? IMG.sampleChat : IMG.afterLogin}" alt="Today">`;
      if (s.show === 'a') return `${statusBar()}<div class="chat"><div class="chat-hd"><span class="av"></span>UNKNOWN NUMBER</div><div class="pill">Chapter unlocked</div><div class="bub">Nice spot. Your ingenuity is exactly why I want you on this team.</div><div class="bub">Let's save this spot as a gem on your map, in case we need it again.</div><div class="bub me">Save it</div><div class="pill">${outline('#fff', 14)}Private gem has been saved to your map</div><div class="bub new">${W2.sample.b}</div><div class="bub">${W2.sample.register}</div><div class="bub me">I'm in!</div><div class="bub me ghost">Not now</div></div>`;
      return `${statusBar()}${mapScreen({ dial: 'mine', selected: 'mine', youX: 150, youY: 470, extra: `<div class="pin selected" style="left:232px;top:520px">${outline(MINE_TINT, 33)}</div>` }).replace(/<div class="pin[^"]*" style="left:\d+px;top:\d+px">(?:<svg class="spark"[\s\S]*?<\/svg>)?<svg viewBox="0 0 334 306"[\s\S]*?<\/svg><\/div>/g, '')}<div class="toast" style="top:150px;flex-direction:column;align-items:flex-start;gap:2px">${W2.sample.toast}<small>${W2.sample.toastSub}</small></div>`;
    },
    pickNote: s => s.fix === 'a' ? 'A is a real capture from the 5.1.1 test round (Sky). The chat lines belong to the story team.' : s.show === 'a' ? 'Only the highlighted line changes.' : '',
  },
];

function formScreen(o) {
  const fs = FORM_TEXT[o.size || 'a'];
  const ph = W.form.detailsPh[o.ph || 'a'];
  const name = o.value ? (o.spell === 'b' ? W.form.nameValue.replace('Chrismas', '<span class="squig">Chrismas</span>') : W.form.nameValue) : W.form.namePh;
  const tipOnPhoto = o.tip === 'a' ? `<div class="elf" style="top:112px;min-height:112px">${W.form.tip}<img src="${IMG.elf}" alt=""></div>` : '';
  const tipUnder = o.tip === 'b' ? `<p class="smalltip"><img src="${IMG.elf}" alt="">${W.form.tip}</p>` : '';
  const err = o.error === 'a' ? `<p class="err">${W.form.errorToday}</p>` : o.error === 'b' ? `<p class="err">${W.form.errorWhy}<a>${W.form.retake}</a></p>` : '';
  const save = o.saving ? `<button class="btn-grad big save" style="opacity:.85"><span class="spin-s"></span>${W.form.saving}</button>` : `<button class="btn-grad big save">${W.form.save}</button>`;
  return `<div class="form"><div class="hd">${chevron}${W.form.header}</div><div class="ph" style="background-image:url(${IMG.photo})"><div class="loc">${pinIcon}${W.form.place}</div></div>${tipOnPhoto}
    <div class="lab" style="font-size:${fs - 2}px"><span>${W.form.nameLabel}</span><small>${o.value ? W.form.nameValue.length : 0}/40</small></div>
    <div class="in${o.value ? ' val' : ''}" style="height:${fs + 36}px;font-size:${fs}px"><span>${name}</span></div>
    <div class="lab" style="font-size:${fs - 2}px"><span>${W.form.detailsLabel}</span><small>0/120</small></div>
    <div class="in area" style="min-height:${fs * 2 + 40}px;font-size:${fs}px">${ph}</div>
    <div class="lab" style="font-size:${fs - 2}px"><span>${W.form.whoLabel}</span></div>
    <div class="who">${whoSeg(o.who || 'pub', o.circle)}</div>
    <p class="cap">${o.who === 'priv' ? W2.who.privateNote : o.who === 'circle' ? W2.who.circleNote : W.form.publicNote}</p>${tipUnder}${err}${save}</div>`;
}

function arrivalView(kind, notesMode) {
  const n = W.arrival.notes[0];
  const notes = notesMode === 'b'
    ? `<div class="notecard"><div class="nav"><span>${chev('l')}</span><span>${chev('r')}</span></div><div class="who">${n.who}<span class="count">1 of ${W.arrival.notes.length}</span></div><p>${n.text}</p></div>`
    : `<div class="notecard"><div class="who">${n.who}</div><p>${n.text}</p></div>`;
  const body = `<div class="arr-body"><h2>${W.gem.title}</h2><div class="meta"><span class="by">${W.gem.byline}</span><span class="h">${heart(LIKED_TINT, LIKED_TINT)}${W.gem.likes}</span></div>
    <div class="sec">${W.arrival.notesTitle}</div>${notes}
    <div class="gotbox"><div class="in">${W.arrival.gotThere}</div><button class="btn-grad" style="width:48px;height:48px;padding:0;border-radius:16px">${sendIcon}</button></div>
    <div class="addphoto">${camIcon()}${W.arrival.addPhoto}</div></div>`;
  const kick = `<div class="kick">${diamond(24)}${W.arrival.title}</div>`;
  if (kind === 'c') return `<div class="arr-drawer"><div class="grab"></div>${kick}<div class="hero" style="background-image:url(${IMG.photo})"><div class="dots"><i class="on"></i><i></i><i></i></div></div>${body}</div>`;
  return `<div class="arr-full"><div class="hero" style="background-image:url(${IMG.photo})"></div><div class="x">${xIcon}</div><div class="dots"><i class="on"></i><i></i><i></i></div>${kick}${body}</div>`;
}

// ---- page ----------------------------------------------------------------------------------
const params = new URLSearchParams(location.search);
const state = { screen: SCREENS.some(s => s.id === params.get('screen')) ? params.get('screen') : SCREENS[0].id, picks: {} };
for (const sc of SCREENS) {
  state.picks[sc.id] = {};
  for (const p of sc.panels) state.picks[sc.id][p.id] = p.options[0][0];
}

const phone = document.getElementById('phone');
const rail = document.getElementById('rail');
const notesBox = document.getElementById('notesFor');
const pickNote = document.getElementById('pickNote');

function buildRail() {
  const screens = document.createElement('section');
  screens.className = 'gh-block';
  screens.dataset.skSkip = '';
  screens.title = 'Each screen holds the notes it answers. A is always the app today.';
  screens.innerHTML = `<h2 class="gh-title">Screen</h2><div class="gh-pick screens">${SCREENS.map(s => `<button type="button" data-screen="${s.id}" aria-pressed="${s.id === state.screen}"><span>${s.label}</span><small>${s.nums}</small></button>`).join('')}</div>`;
  rail.append(screens);
  for (const sc of SCREENS) {
    for (const p of sc.panels) {
      const b = document.createElement('section');
      b.className = 'gh-block';
      b.dataset.for = sc.id;
      b.title = p.tip;
      const cls = 'gh-pick opts';
      b.innerHTML = `<h2 class="gh-title">${p.title}${p.nums ? `<span class="nums">${p.nums}</span>` : ''}</h2><div class="${cls}" role="group" aria-label="${p.title}">${p.options.map(([k, label, note]) => `<button type="button" data-panel="${sc.id}.${p.id}" data-k="${k}" title="${(note || '').replace(/"/g, '&quot;')}" aria-pressed="${state.picks[sc.id][p.id] === k}"><span class="k">${k.toUpperCase()}</span>${label}</button>`).join('')}</div>`;
      rail.append(b);
    }
  }
  rail.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.screen) {
      state.screen = btn.dataset.screen;
      const u = new URL(location.href);
      u.searchParams.set('screen', state.screen);
      history.replaceState(null, '', u);
    } else if (btn.dataset.panel) {
      const [sid, pid] = btn.dataset.panel.split('.');
      state.picks[sid][pid] = btn.dataset.k;
    }
    render();
  });
}

function render() {
  const sc = SCREENS.find(s => s.id === state.screen);
  const picks = state.picks[sc.id];
  phone.innerHTML = sc.render(picks);
  rail.querySelectorAll('[data-screen]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.screen === sc.id)));
  rail.querySelectorAll('[data-for]').forEach(b => { b.hidden = b.dataset.for !== sc.id; });
  rail.querySelectorAll('[data-panel]').forEach(b => {
    const [sid, pid] = b.dataset.panel.split('.');
    b.setAttribute('aria-pressed', String(state.picks[sid][pid] === b.dataset.k));
  });
  notesBox.innerHTML = `<h2>Notes this screen answers</h2><ol>${sc.notes.map(([n, t]) => `<li value="${n}">${t}</li>`).join('')}</ol>`;
  const picked = sc.panels.filter(p => p.options.some(o => o[2])).map(p => {
    const o = p.options.find(x => x[0] === picks[p.id]);
    return o && o[2] ? `<b>${p.title}, ${o[0].toUpperCase()}:</b> ${o[2]}` : '';
  }).filter(Boolean);
  const extra = sc.pickNote ? sc.pickNote(picks) : '';
  pickNote.innerHTML = [...picked, extra].filter(Boolean).join('<br>');
}

fitPhone();
buildRail();
render();
