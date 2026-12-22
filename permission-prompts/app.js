(() => {
  const FLOWS = window.FLOWS;
  const STAGES = window.STAGES;
  const CHARTS = window.CHARTS;
  const STORE_PREFIX = 'pp:';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const read = (key, fallback) => {
    try { return localStorage.getItem(STORE_PREFIX + key) ?? fallback; } catch (e) { return fallback; }
  };
  const write = (key, value) => {
    try { localStorage.setItem(STORE_PREFIX + key, value); } catch (e) { /* storage unavailable */ }
  };

  const byId = Object.fromEntries(FLOWS.map((f) => [f.id, f]));
  const kindOf = (f) => (f.added ? 'add' : f.before ? 'rec' : 'pic');

  const editable = (key, fallback, cls) =>
    `<div class="edit ${cls}" contenteditable="true" spellcheck="true" data-key="${esc(key)}">${esc(read(key, fallback))}</div>`;

  const wireEditable = (root) => {
    root.querySelectorAll('.edit').forEach((el) => {
      el.addEventListener('input', () => write(el.dataset.key, el.textContent));
    });
  };

  const renderSummary = () => {
    const recorded = FLOWS.filter((f) => f.before).length;
    const fromBrett = FLOWS.filter((f) => !f.added).length;
    $('sum').innerHTML =
      `<div><b>${fromBrett}</b>findings from Brett</div>` +
      `<div><b>${FLOWS.length - fromBrett}</b>added</div>` +
      `<div><b>${recorded}</b>recorded flows</div>`;
  };

  const renderNav = () => {
    const pills = FLOWS.map((f) => `<a href="#${f.id.toLowerCase()}" data-id="${f.id}">${f.id}</a>`).join('');
    $('nav').innerHTML = `<a href="#rules">Rules</a><a href="#timeline">Journey</a>${pills}<a href="#capture">To capture</a>`;
    $('nav').addEventListener('click', (e) => {
      const a = e.target.closest('a[data-id]');
      if (!a) return;
      e.preventDefault();
      select(a.dataset.id, true);
    });
  };

  const renderRules = () => {
    $('rulesList').innerHTML = window.RULES.map((r, i) => `<li>${editable('rule' + i, r, 'rule')}</li>`).join('') +
      `<li>${editable('rule-extra', '[Add your own rule]', 'rule')}</li>`;
    $('limits').innerHTML = Object.entries(window.LIMITS).map(([os, items]) =>
      `<div><h3>${esc(os)}</h3><ul>${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`).join('');
    wireEditable($('rulesList'));
  };

  const renderTimeline = () => {
    $('tl').innerHTML = STAGES.map((s, i) => {
      const nodes = FLOWS.filter((f) => f.stage === s.id).map((f) =>
        `<button class="node ${kindOf(f)}${f.before ? '' : ' pic'}" data-id="${f.id}" aria-label="${esc(f.id + ': ' + f.title)}"><i></i><b>${f.id}</b><span>${esc(f.short)}</span></button>`).join('');
      return `<li class="st"><div class="st-h"><em>${i + 1}</em>${esc(s.title)}</div><div class="nodes">${nodes || '<p class="none">nothing recorded yet</p>'}</div></li>`;
    }).join('');
    $('tl').addEventListener('click', (e) => {
      const n = e.target.closest('.node');
      if (n) select(n.dataset.id, true);
    });
  };

  const figure = (caption, inner) => `<figure><figcaption>${caption}</figcaption>${inner}</figure>`;
  const placeholder = (text) => `<div class="ph">${esc(text)}</div>`;
  const video = (src) => `<video controls preload="metadata" playsinline src="${esc(src)}"></video>`;

  const visuals = (f) => {
    if (f.still) {
      const chart = CHARTS[f.charts[0]];
      return figure('Now · ' + esc(f.dev), `<a href="${esc(chart.img)}" target="_blank" rel="noopener"><img class="still" src="${esc(chart.img)}" alt="${esc(chart.caption)}"></a>`) +
        figure('Suggested', placeholder('Nothing suggested yet'));
    }
    const after = f.after ? video(f.after) : placeholder('No change suggested');
    return figure('Now · ' + esc(f.dev), video(f.before)) + figure('Suggested by Brett · ' + esc(f.dev), after);
  };

  const chartsPanel = (f) => f.charts.map((k) => {
    const c = CHARTS[k];
    return `<figure><figcaption>${esc(c.caption)}</figcaption><a href="${esc(c.img)}" target="_blank" rel="noopener"><img loading="lazy" src="${esc(c.img)}" alt="Flowchart: ${esc(c.caption)}"></a></figure>`;
  }).join('');

  const select = (id, scroll) => {
    const f = byId[id] || FLOWS[0];
    const i = FLOWS.indexOf(f);
    const prev = FLOWS[i - 1];
    const next = FLOWS[i + 1];
    const stage = STAGES.find((s) => s.id === f.stage);
    $('viewer').innerHTML = `<article class="f" id="${f.id.toLowerCase()}">
      <div class="head">
        <span class="id ${f.added ? 'added' : ''}">${f.id}</span>
        <div class="ttl"><h2>${esc(f.title)}</h2><p class="sub">${esc(f.finding)} · ${esc(stage.title)} · ${esc(f.os)}</p></div>
        <span class="tag ${f.before ? 't-rec' : 't-none'}">${f.before ? 'Recorded' : (f.still === 'screenshot' ? 'Screenshot' : 'Flowchart only')}</span>
        <button class="info" aria-expanded="false" aria-controls="charts-${f.id}"><span aria-hidden="true">ⓘ</span>Flowcharts</button>
      </div>
      <div class="charts" id="charts-${f.id}" hidden>${chartsPanel(f)}</div>
      <div class="lines">
        <div><span>Now</span>${esc(f.now)}</div>
        <div><span>Brett’s suggestion</span>${esc(f.brett)}</div>
        <div class="mine"><span>Your solution</span>${editable(f.id + ':mine', f.mine, 'field')}</div>
        <div class="why"><span>Why</span>${editable(f.id + ':why', f.why, 'field')}</div>
      </div>
      ${f.open ? `<p class="open"><b>Still open in the PR:</b> ${esc(f.open)}</p>` : ''}
      ${f.note ? `<p class="note">${esc(f.note)}</p>` : ''}
      <div class="vids">${visuals(f)}</div>
      <p><code>${esc(f.code)}</code></p>
      <div class="pager">
        ${prev ? `<button data-go="${prev.id}">← ${prev.id} ${esc(prev.short)}</button>` : '<span></span>'}
        ${next ? `<button data-go="${next.id}">${next.id} ${esc(next.short)} →</button>` : '<span></span>'}
      </div>
    </article>`;
    const info = $('viewer').querySelector('.info');
    info.addEventListener('click', () => {
      const panel = $('charts-' + f.id);
      const open = panel.hidden;
      panel.hidden = !open;
      info.setAttribute('aria-expanded', String(open));
    });
    $('viewer').querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => select(b.dataset.go, true)));
    wireEditable($('viewer'));
    document.querySelectorAll('.node, .nav a[data-id]').forEach((el) => el.classList.toggle('on', el.dataset.id === f.id));
    history.replaceState(null, '', '#' + f.id.toLowerCase());
    if (scroll) $('viewer').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const renderCapture = () => {
    $('capList').innerHTML = window.TO_CAPTURE.map((c) =>
      `<li><p>${esc(c.what)}</p><p class="dim">${esc(c.where)} <code>${esc(c.code)}</code></p></li>`).join('');
  };

  renderSummary();
  renderNav();
  renderRules();
  renderTimeline();
  renderCapture();
  const fromHash = location.hash.replace('#', '').toUpperCase();
  select(byId[fromHash] ? fromHash : FLOWS[0].id, false);
})();
