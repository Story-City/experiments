import { mountToolScope } from '../shared/tool-scope/scope.js';

// Final and Closer nav hide the lab tools with CSS, so no rule may count them as hidden there.
const lab = () => /\bis-v[123]\b/.test(document.body.className);
const v1 = () => document.body.classList.contains('is-v1');
const on = (attr, v) => document.querySelector(`#rail [${attr}="${v}"]`)?.getAttribute('aria-pressed') === 'true';
const any = (attr, ...vs) => vs.some((v) => on(attr, v));
const checked = (id) => document.getElementById(id)?.getAttribute('aria-checked') === 'true';
const card = (colour) => !!document.querySelector(`#cards .card[style*="${colour}"]`);

const STORY_CITY = '#009eff';
const CONVENIENT = '#8af0c8';
const LANDMARKS = '#ffd27a';

const times = () => on('data-travel', 'on');
const chips = () => times() && on('data-time-chips', 'chips');
const oneLiner = () => on('data-card-desc', 'on');
const area = () => !on('data-area', 'off');
const outlineDrawn = () => area() && !any('data-outline', 'off', 'fog');
const fog = () => area() && (any('data-fill', 'fog', 'window') || on('data-outline', 'fog'));
const softEdge = () => area() && (any('data-fill', 'wash', 'both', 'window', 'fog') || on('data-outline', 'fog'));

const group = (label) => `[aria-label="${label}"], [aria-label="${label}"] + .gh-note`;
const slider = (id) => `.accent-pick:has(#${id})`;
const toggle = (id) => `.gh-toggle:has(#${id}), .gh-toggle:has(#${id}) + .gh-note`;

const RULES = [
  [group('Walk time'), times, 'Times › Show times'],
  [group('Times look'), times, 'Times › Show times'],
  [group('Chip letters'), chips, 'Times › Show times, then Time chips'],
  [group('Chips line up by'), chips, 'Times › Show times, then Time chips'],
  [group('Card order'), () => oneLiner() && times(), 'One-liner on, and Times › Show times'],
  [group('One-liner lines up with'), oneLiner, 'One-liner › One-liner on'],

  ['.gh-block:has([data-cert-icon])', () => card(STORY_CITY) || card(CONVENIENT) || card(LANDMARKS), 'A card with one of these symbols on the phone'],
  ['Story City', () => card(STORY_CITY), 'Cards & copy › Our Pick nearby, or V1'],
  ['Convenient for you', () => card(CONVENIENT), 'A Convenient for you card on the phone'],
  ['Best landmarks', () => card(LANDMARKS), 'A Best landmarks card on the phone (V1 or V2)'],

  [group('Tip chrome'), () => checked('dbgTips'), 'Onboarding tips › Tap start, end, or shaded area on'],

  ['Other routes', area, 'Area shape › anything but Area off'],
  ['Area colour', area, 'Area shape › anything but Area off'],
  [group('End pin'), () => !on('data-stops', 'off'), 'Stops › anything but Off'],
  [toggle('dbgAwayLink'), () => !on('data-you', 'off'), 'You › You as drawn or You at start'],

  [group('Area corners'), area, 'Area shape › anything but Area off'],
  [group('Outline detail'), area, 'Area shape › anything but Area off'],
  ['Outline', area, 'Area shape › anything but Area off'],
  [group('Sketch wobble'), () => area() && on('data-outline', 'sketch'), 'Outline › Sketch'],
  [slider('outlineColor'), outlineDrawn, 'Outline › Sketch, Solid or Dotted'],
  [group('Outline colour shortcuts'), outlineDrawn, 'Outline › Sketch, Solid or Dotted'],
  [slider('outlineOpacity'), outlineDrawn, 'Outline › Sketch, Solid or Dotted'],
  [slider('outlineWidth'), outlineDrawn, 'Outline › Sketch, Solid or Dotted'],

  ['.gh-block:has(#fillOpacity)', area, 'Area shape › anything but Area off'],
  [slider('edgeSoft'), softEdge, 'Fill › Solid fill, Hatch and wash, Fog or Window'],
  ['Fog', fog, 'Fill › Fog or Window, or Outline › Fog on the edge'],
].map(([tool, when, how]) => ({ tool, how, when: () => !lab() || when() }));

RULES.push({ tool: group('Line color'), when: () => !v1() || !on('data-line', 'off'), how: 'Line › Street or Dotted' });

mountToolScope({ panel: '#rail', watch: ['#phone'], rules: RULES, slug: 'find-route' });
