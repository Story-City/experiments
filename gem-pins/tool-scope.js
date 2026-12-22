import { mountToolScope } from '../shared/tool-scope/scope.js';

const frame = () => document.getElementById('editionFrame');
const edition = () => (document.body.classList.contains('is-v2') ? frame()?.dataset.edition : 'v1') || 'v1';
const screenDoc = () => (edition() === 'v1' ? document : frame()?.contentDocument) || null;
const shows = (el) => !!el && el.getClientRects().length > 0 && el.ownerDocument.defaultView.getComputedStyle(el).visibility !== 'hidden';
// onboarding spotlights and toasts lie over the tab bar but leave it in view
const TIP_LAYER = '[class*="spot"], [class*="tip"], .toast';
const uncovered = (el) => {
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const view = el.ownerDocument.defaultView;
  if (x < 0 || y < 0 || x > view.innerWidth || y > view.innerHeight) return true;
  const hit = el.ownerDocument.elementsFromPoint(x, y).find((h) => !h.closest(TIP_LAYER));
  return !hit || el.contains(hit) || hit.contains(el);
};
const onPhone = (sel, onTop = false) => {
  const doc = screenDoc();
  const phone = doc && doc.getElementById('phone');
  return !!phone && [...phone.querySelectorAll(sel)].some((el) => shows(el) && (!onTop || uncovered(el)));
};
const isV2 = () => document.body.classList.contains('is-v2');
const isV5 = () => edition() === 'v5';

const v5Map = () => !isV5() || !onPhone('#sheet');
const near = (ctl) => `.tool-toggle:has(${ctl}), .tool-toggle:has(${ctl}) + .tool-note`;
const sheetsAround = (group) => `.edition-label:has(+ ${group}), ${group}, ${group} + .edition-note`;

const MAP = 'Close the create screen to get back to the map';
const BAR = 'Close the open gem or camera so the tab bar shows (in V1, turn on Gems / Map pages)';

const handle = mountToolScope({
  panel: ['.debug-rail', '#panel'],
  watch: ['#phone'],
  slug: 'gem-pins',
  // a `when` that is true outside its version: the page's own CSS already hides that tool there, so it isn't counted
  rules: [
    { tool: '#panel > :is(.panel-actions, .presets-wrap, .panel-mode, .opts, .dnd)', when: () => edition() === 'v1' || isV5(), how: 'These options are V1’s. Versions › V1' },
    { tool: '.edition-extra > :is(.edition-label:has(+ [aria-label="Slide-out"]), [aria-label="Slide-out"])', when: () => !isV2() || isV5() || onPhone('#slide'), how: 'Tap a gem on the map' },
    { tool: `.v5-extra > :is(${sheetsAround('[aria-label="MVP map"]')})`, when: v5Map, how: MAP },
    { tool: `.v5-extra > :is(${near('#debugDisc')})`, when: v5Map, how: MAP },
    { tool: '.v5-extra > :is(.tool-note:has(+ #publishedColourPick), #publishedColourPick)', when: v5Map, how: MAP },
    { tool: `.v5-extra > :is(${near('#debugOnboardTips')})`, when: v5Map, how: MAP },
    { tool: `.v5-extra > :is(${near('#debugVictoriaCreate')})`, when: () => !isV5() || onPhone('#sheet'), how: 'Tap the create button' },
    { tool: '.create-look > .not-v5', when: () => isV5() || onPhone('.gtb', true), how: BAR },
    { tool: `.create-look > :is(${sheetsAround('[aria-label="You"]')})`, when: () => onPhone('.gtb, .gtb-you', true), how: BAR },
    { tool: `.create-look > :is(${sheetsAround('#createLookPick')}, ${sheetsAround('[aria-label="Tab titles"]')}, ${sheetsAround('[aria-label="Bar width"]')})`, when: () => onPhone('.gtb', true), how: BAR },
    { tool: '.tool-block:has(#accentColor)', when: () => !isV5(), how: 'V5 doesn’t take these colours. Versions › V1 to V4' },
  ],
});

let watched = null;
const mo = new MutationObserver(() => handle?.refresh());
function watchFrame() {
  const doc = frame()?.contentDocument;
  if (!handle || !doc?.documentElement || doc === watched) return;
  watched = doc;
  mo.disconnect();
  mo.observe(doc.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  for (const ev of ['click', 'animationend', 'transitionend']) doc.addEventListener(ev, () => handle.refresh(), true);
  handle.refresh();
}
frame()?.addEventListener('load', watchFrame);
watchFrame();
new MutationObserver(() => handle?.refresh()).observe(document.body, { attributes: true, attributeFilter: ['class'] });
for (const ev of ['animationend', 'transitionend']) addEventListener(ev, () => handle?.refresh(), true);
