import { mountToolScope } from '../shared/tool-scope/scope.js';
import { ROLES } from './tune-data.js';

const PANEL = '#ttPanel .tt-roles';
const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);

// tune.js must load after app.js (it adds its button to the rig app.js builds), so it is only imported once its panel exists
async function start() {
  const { roleOnPhone } = await import('./tune.js');
  mountToolScope({
    panel: PANEL,
    watch: ['#phone'],
    slug: 'everyday-app',
    rules: ROLES.map((r) => ({ tool: `[data-panel="${r.id}"]`, when: () => roleOnPhone(r.id), how: `Open a screen with ${lower(r.use)}.` })),
  });
}

if (document.querySelector(PANEL)) start();
else {
  new MutationObserver((_, mo) => {
    if (!document.querySelector(PANEL)) return;
    mo.disconnect();
    start();
  }).observe(document.body, { childList: true });
}
