// Tester panel: hide the choices that can't change the step showing now.
import { mountToolScope } from '../shared/tool-scope/scope.js';

const { FLOWS } = await import(`./copy.js${window.CACHE_V || ''}`);

const pressed = (attr) => document.querySelector(`#tpanel [data-${attr}][aria-pressed="true"]`);
const stepKey = () => {
  const flow = FLOWS[pressed('flow')?.dataset.flow];
  const n = +document.querySelector('#tpanel .tstep[aria-current="true"]')?.dataset.s;
  return flow && n ? { flow, key: flow[n - 1] } : null;
};
const onStep = (key) => () => stepKey()?.key === key;
const after = (key, orAt) => () => {
  const s = stepKey();
  if (!s) return true;
  const i = s.flow.indexOf(s.key), j = s.flow.indexOf(key);
  return orAt ? i >= j : i > j;
};
// a label paragraph and the chip row after it
const tool = (attr) => `.tl:has(+ .tchips [data-${attr}]), .tchips:has([data-${attr}])`;

const ui = mountToolScope({
  panel: '#tpanel',
  watch: ['#screen'],
  slug: 'first-story-flow',
  rules: [
    { tool: tool('story'), when: after('ch1', true), how: 'Jump to Chapter 1 or a later step' },
    { tool: tool('tiles'), when: onStep('walk'), how: 'Jump to step 2, How do you walk?' },
    { tool: tool('today'), when: onStep('unlock1'), how: 'Jump to First unlock' },
    { tool: tool('free'), when: onStep('trial2'), how: 'Jump to Second trial offer' },
    { tool: tool('trial'), when: after('trial1'), how: 'Jump to a step after the first trial offer' },
  ],
});

// the panel treats any other button click as "replay this step"
if (ui) document.querySelector('#tpanel .sc-scope-all')?.addEventListener('click', (e) => e.stopPropagation());
