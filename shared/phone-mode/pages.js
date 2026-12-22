// What phone mode does on each page. Key: the folder, or "folder/file.html" for one page of it.
//
//   phone   the mockup's screen: it fills the real screen. Left out: #phone, .phone when there is just one.
//           false = the page is a page (a vote, a brief, a board), so it keeps scrolling as it is.
//   board   a page that compares several drawn phones: it keeps scrolling, and phones this wide grow to the real width.
//   design  the width the screen is drawn at, for mockups with fixed sizes: it is scaled to the real width.
//   tools   settings that move into the drawer, in this order. [selector, "Title"] adds a heading.
//   menu    [button, pop-up]: a tester menu that opens from a button on the screen; it stays open in the drawer.
//   wrap    rows inside the tools that scroll sideways; in the drawer they wrap instead.
//   tap     tools whose taps play something on the screen: the drawer closes so you can watch.
//   hide    page headings, notes and pretend status bars that a real phone doesn't need.
//   css     anything else, already limited to phone mode ("&" = html.sc-phone).
//   nested  true = also fill the screen when another experiment shows this page in a frame.
//
// A new experiment that follows the usual layout (#phone + an <aside> with "rail" in its class) needs no entry.
// It can also set window.SC_PHONE = { … } with the same fields.
export const PAGES = {
  'approved-ui': { phone: false },
  'app-screen-catalog': { phone: false, css: '& .card{margin-inline:-20px;border-inline:0;border-radius:0}' },
  'audio-paragraph-viewer/index.html': { phone: false },
  'armchair-preview': { tools: ['#testerPop'], menu: ['#testerBtn', '#testerPop'], hide: ['#testerBtn'] },
  'audio-preview': { phone: '.screen', tools: ['.dbg'] },
  'balanced-stories': { tools: ['.demo-wrap'], wrap: ['.demo', '.demo .seg'] },
  'chat-chapter/badge.html': { tools: ['#picker', '.stage > .info'], tap: ['.tools button'], hide: ['#picker .switch'] },
  'chat-chapter/video.html': { tools: ['#picker', '.stage > .info'], tap: ['.tools button'], hide: ['#picker .switch'] },
  'chat-chapter/glitches.html': { tools: ['nav.lab'], tap: ['button'] },
  'code-entry': { hide: ['.vpick'] },
  'copy-review': { phone: false, tools: ['#rail'] },
  'creator-tools': { phone: false, tools: ['#devbar'] },
  'daily-side-quests': { tools: ['#picker', '.toolbar'], tap: ['.toolbar button'], hide: ['body > header', '.meta'] },
  'day-reached-overlay': { tools: [['.chips', 'Underlay'], ['.accent-row', 'Accent'], '.toolbar'], tap: ['.toolbar button', '#accentApply'], hide: ['body > header', '.chips-label', '.meta'] },
  'decryptor': { tools: ['.notes'] },
  'everyday-app': { tools: ['#rig'], tap: ['#rig button'], wrap: ['#rig'], hide: ['.rig-name'] },
  'explore-picker': { tools: ['#bar'], wrap: ['.bar-row', '.switcher'] },
  'feature-map': { phone: false },
  'find-route': { tools: ['#rail'], hide: ['#railTab', '#editionPill'] },
  'first-steps': { hide: ['.mock-switch'] },
  'first-story-flow': { tools: ['#tpanel'], menu: ['#tbtn', '#tpanel'], hide: ['#tbtn', '.status'] },
  'fog-mode/index.html': { tools: ['.demo', '.fog-rail'], tap: ['#demoWalk button'], css: '& .demo{justify-content:flex-start!important}' },
  'fog-mode/home.html': { tools: ['.demo', '.fog-rail'], tap: ['#demoWalk button'], css: '& .demo{justify-content:flex-start!important}' },
  'gem-pins': { tools: ['#optionsBtn', '.debug-rail'], tap: ['#optionsBtn'], hide: ['#settingsEye'] },
  'gem-pins-v2': { nested: true },
  'gem-pins-v3': { nested: true },
  'gem-pins-v5': { nested: true },
  'gems-v2': { tools: ['#rail', '#pickNote', '#notesFor'], hide: ['.page-head'] },
  'golden-path-nov13': { board: 300 },
  'location-gems': { tools: ['.tool-rail', '.edition-rail'], hide: ['body > header', '#hubMeta'] },
  'lock-screen': { design: 390, tools: ['aside.side'], css: '& #phone .screen{width:100%!important;height:100%!important;border-radius:0!important}' },
  'map-modes': { tools: ['.demo'] },
  'narrated-reader': { hide: ['.ab'] },
  'navigate-to-pin': { phone: '.phone-frame', tools: ['aside.debug'], hide: ['.page-head', '.meta'] },
  'onboarding-invite': { tools: ['.dbg'] },
  'play-together-summons': { tools: ['#demo'] },
  'social-posts': { phone: false },
  'stash': { tools: ['header.rig', '#versionNote'], wrap: ['.rig-picks'] },
  'story-chooser': { phone: false },
  'story-progress': { board: 312, tools: ['#chips'], css: '& #stage{grid-template-columns:minmax(0,1fr)!important} & .ph{width:100%;min-width:0}' },
  'vn-reader-proto': { tools: ['#topBar'] },
  'walk-postcard': { tools: ['#tester'], menu: ['#testerBtn', '#tester'], hide: ['#testerBtn', '.status'] },
  'walking-today/index.html': { design: 390, tools: ['#rail', '#designRail'] },
  'website-concept': { phone: false },
};
