import { mountToolScope } from '../shared/tool-scope/scope.js';

const shown = (id) => { const el = document.getElementById(id); return !!el && !el.hidden; };
const hub = () => !shown('detail') && !shown('trash') && !shown('navMap');
const unsorted = () => hub() && !!document.querySelector('#sortStack .sort-card');
const look = (v) => document.querySelector(`.tool-rail [data-sort-look="${v}"]`)?.getAttribute('aria-pressed') === 'true';
// The V3 blocks show in V3, V4 and V5 only (CSS), so they must not count as hidden elsewhere.
const v3 = () => document.body.classList.contains('is-v3') || document.body.classList.contains('is-v4');

const BACK = 'Close the gem, trash or map to get back to the hub';

mountToolScope({
  panel: '.tool-rail',
  watch: ['#phone'],
  slug: 'location-gems',
  rules: [
    { tool: 'Page top haze', when: hub, how: BACK },
    { tool: 'Heading', when: hub, how: BACK },
    { tool: 'Place word', when: hub, how: BACK },
    { tool: 'Nearby cards', when: () => hub() && shown('feedDock'), how: 'Publish a gem so the nearby feed shows (Try › Reset)' },
    { tool: 'Unsorted cards', when: unsorted, how: 'Try › Reset brings back unsorted finds' },
    { tool: '.accent-pick:has(#sortFrameColor)', when: () => !look('overlay'), how: 'Unsorted cards › Polaroid, Tinted or Tape' },
    { tool: '.accent-pick:has(#sortTintShadeA)', when: () => look('tinted'), how: 'Unsorted cards › Tinted' },
    { tool: 'Sort layout', when: () => !v3() || unsorted(), how: 'Try › Reset brings back unsorted finds' },
    { tool: 'Card size', when: () => !v3() || unsorted(), how: 'Try › Reset brings back unsorted finds' },
  ],
});
