// Copy tab: every bit of on-screen text in an experiment, for the writing team. Writers suggest a
// change on any line; design accepts or rejects it; accepted words go into the spec dev gets.
//
// Text comes from the experiment's words file(s) ("copy": "<folder>/words.js" in experiments.json,
// any ES module whose exports hold the strings) and, for any experiment, from "Read this screen",
// which lists the text showing in the frame right now.
//
// Suggestions and decisions save in the hub database under slug copy:<slug> on the live site only;
// anywhere else they stay in this browser, so local tests never write to the hub.

const NOT_COPY = /^(https?:|data:|#[0-9a-f]{3,8}$|\.{0,2}\/)|\.(png|jpe?g|svg|webp|gif|mp4|webm|mp3|json|js|css)$/i;
const MAX_TEXT = 2000;
const SCREEN = 'screen';

const flatten = (value, key, out) => {
  if (typeof value === 'string') {
    const t = value.trim();
    if (/[a-z]/i.test(t) && t.length > 1 && !NOT_COPY.test(t)) out.push({ key, text: t });
  } else if (Array.isArray(value)) value.forEach((v, i) => flatten(v, `${key}[${i}]`, out));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) flatten(v, `${key}.${k}`, out);
  return out;
};

function screenText(doc) {
  const seen = new Set();
  const out = [];
  if (!doc?.body) return out;
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const p = n.parentElement;
    if (!p || p.closest('script,style,noscript,[hidden],[aria-hidden="true"]')) continue;
    const t = n.textContent.replace(/\s+/g, ' ').trim();
    if (!/[a-z]/i.test(t) || seen.has(t)) continue;
    const box = p.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    seen.add(t);
    out.push({ key: `${SCREEN}:${t.slice(0, 80)}`, text: t });
  }
  return out;
}

export function mountCopy({ box, entry, slug, root, store, frame, isLive, el, askName }) {
  const docSlug = `copy:${slug}`;
  const localKey = `sc-copy:${slug}`;
  const files = [].concat(entry.copy || []);
  let fileItems = [];
  let screenItems = [];
  let docs = [];
  let open = null;
  let query = '';

  const readLocal = () => { try { return JSON.parse(localStorage.getItem(localKey) || '[]'); } catch (e) { return []; } };
  const writeLocal = (list) => { try { localStorage.setItem(localKey, JSON.stringify(list)); } catch (e) { /* private window */ } };

  function parsed() {
    const out = [];
    for (const d of docs) { try { out.push({ id: d.id, ...JSON.parse(d.text) }); } catch (e) { /* not a copy doc */ } }
    return out;
  }
  function suggestionsFor(key) {
    const all = parsed();
    const decided = {};
    all.filter((d) => d.kind === 'decide').forEach((d) => { decided[d.ref] = d; });
    return all.filter((d) => d.kind === 'suggest' && d.key === key).map((s) => ({ ...s, decision: decided[s.id]?.decision || null, decidedBy: decided[s.id]?.by || null }));
  }
  function accepted() {
    const out = [];
    for (const item of [...fileItems, ...screenItems]) {
      const win = suggestionsFor(item.key).filter((s) => s.decision === 'accepted').pop();
      if (win) out.push({ key: item.key, from: item.text, to: win.to });
    }
    return out;
  }

  async function save(data) {
    const name = askName();
    if (!name) return false;
    const payload = { ...data, by: name, ts: Date.now() };
    if (!isLive()) {
      const list = readLocal();
      list.push({ id: `local-${Date.now()}-${list.length}`, text: JSON.stringify(payload) });
      writeLocal(list);
      docs = list;
      render();
      return true;
    }
    await store.init();
    const u = store.user();
    await store.addComment({
      slug: docSlug, text: JSON.stringify(payload), url: null, x: null, y: null, sha: null, screenshot: null,
      author: { uid: u.uid, name, guest: !u.email },
    });
    return true;
  }

  function row(item) {
    const sugg = suggestionsFor(item.key);
    const win = sugg.filter((s) => s.decision === 'accepted').pop();
    const pending = sugg.filter((s) => !s.decision).length;
    const li = el('li', 'copy-row' + (open === item.key ? ' is-open' : ''));
    const head = el('button', 'copy-line');
    head.type = 'button';
    head.setAttribute('aria-expanded', String(open === item.key));
    const text = el('span', 'copy-text' + (win ? ' is-old' : ''), item.text);
    head.append(text);
    if (win) head.append(el('span', 'copy-final', win.to));
    if (pending) head.append(el('span', 'copy-badge', `${pending} to review`));
    head.addEventListener('click', () => { open = open === item.key ? null : item.key; render(); });
    li.append(head);
    if (open !== item.key) return li;

    li.append(el('p', 'copy-key', item.key.startsWith(SCREEN) ? 'On screen' : item.key));
    const list = el('ol', 'copy-suggs');
    for (const s of sugg) {
      const it = el('li', 'copy-sugg' + (s.decision ? ` is-${s.decision}` : ''));
      it.append(el('p', 'copy-to', s.to));
      const meta = [s.by, s.note].filter(Boolean).join(' · ');
      if (meta) it.append(el('p', 'copy-meta', meta));
      if (s.decision) it.append(el('p', 'copy-meta', `${s.decision === 'accepted' ? 'Accepted' : 'Rejected'}${s.decidedBy ? ` by ${s.decidedBy}` : ''}`));
      else {
        const acts = el('div', 'copy-acts');
        for (const [decision, label] of [['accepted', 'Accept'], ['rejected', 'Reject']]) {
          const b = el('button', `copy-act is-${decision}`, label);
          b.type = 'button';
          b.addEventListener('click', () => save({ kind: 'decide', ref: s.id, decision }));
          acts.append(b);
        }
        it.append(acts);
      }
      list.append(it);
    }
    if (sugg.length) li.append(list);

    const form = el('form', 'copy-form');
    const ta = el('textarea');
    ta.rows = 2;
    ta.maxLength = MAX_TEXT;
    ta.value = win ? win.to : item.text;
    ta.setAttribute('aria-label', 'Suggested wording');
    const note = el('input');
    note.placeholder = 'Why (optional)';
    note.maxLength = 200;
    note.setAttribute('aria-label', 'Why');
    const send = el('button', 'copy-send', 'Suggest');
    send.type = 'submit';
    form.append(ta, note, send);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const to = ta.value.trim();
      if (!to || to === item.text) return;
      send.disabled = true;
      try { if (await save({ kind: 'suggest', key: item.key, from: item.text, to, note: note.value.trim() })) ta.value = to; }
      catch (err) { send.textContent = 'Could not save'; }
      send.disabled = false;
    });
    li.append(form);
    return li;
  }

  function section(title, items, extra) {
    const sec = el('section', 'copy-sec');
    const h = el('h3', null, title);
    if (extra) h.append(extra);
    sec.append(h);
    const q = query.toLowerCase();
    const shown = items.filter((i) => !q || i.text.toLowerCase().includes(q) || i.key.toLowerCase().includes(q));
    if (!items.length) sec.append(el('p', 'copy-empty', title === 'On this screen' ? 'Tap “Read this screen” to list the words showing now.' : 'No words found.'));
    else if (!shown.length) sec.append(el('p', 'copy-empty', 'No matches.'));
    else { const ol = el('ol', 'copy-rows'); shown.forEach((i) => ol.append(row(i))); sec.append(ol); }
    return sec;
  }

  function render() {
    const focusSearch = document.activeElement?.classList?.contains('copy-search');
    box.replaceChildren();
    const top = el('div', 'copy-top');
    const search = el('input', 'copy-search');
    search.type = 'search';
    search.placeholder = 'Find a line';
    search.value = query;
    search.setAttribute('aria-label', 'Find a line');
    search.addEventListener('input', () => { query = search.value; render(); });
    const md = el('button', 'spec-copy', 'Copy accepted');
    md.type = 'button';
    md.title = 'Copies the accepted wording as Markdown';
    md.addEventListener('click', async () => {
      const text = copyMarkdown();
      try { await navigator.clipboard.writeText(text || 'No accepted wording yet.'); md.textContent = 'Copied'; } catch (e) { md.textContent = 'Could not copy'; }
      setTimeout(() => { md.textContent = 'Copy accepted'; }, 1600);
    });
    top.append(search, md);
    box.append(top);
    const n = accepted().length;
    box.append(el('p', 'copy-intro', `Writers: tap a line to suggest new wording. Design accepts or rejects. ${n ? `${n} accepted so far; they go into the spec.` : 'Accepted wording goes into the spec.'}`));
    if (!isLive()) box.append(el('p', 'copy-intro', 'Not the live site: suggestions stay in this browser.'));

    const read = el('button', 'spec-show', 'Read this screen');
    read.type = 'button';
    read.addEventListener('click', () => {
      try { screenItems = screenText(frame.contentDocument); } catch (e) { screenItems = []; }
      render();
    });
    box.append(section('On this screen', screenItems, read));
    if (files.length) box.append(section('Words file', fileItems));
    if (focusSearch) { const s = box.querySelector('.copy-search'); s.focus(); s.setSelectionRange(s.value.length, s.value.length); }
  }

  function copyMarkdown() {
    const list = accepted();
    if (!list.length) return '';
    return ['## Copy (accepted by design)', '', ...list.map((a) => `- \`${a.key}\`: “${a.from}” → **“${a.to}”**`)].join('\n');
  }

  (async () => {
    for (const f of files) {
      try {
        const mod = await import(new URL(f, root).href);
        for (const [name, value] of Object.entries(mod)) flatten(value, `${f.split('/').pop()}:${name}`, fileItems);
      } catch (e) { fileItems.push({ key: `${f}:error`, text: `Could not read ${f}` }); }
    }
    render();
  })();

  if (isLive()) {
    store.init().then((ctx) => { if (ctx.enabled) store.watchComments(docSlug, (list) => { docs = list; if (!box.contains(document.activeElement) || document.activeElement.tagName === 'BUTTON') render(); }); });
  } else {
    docs = readLocal();
  }
  render();
  return { copyMarkdown, refreshScreen: () => { try { screenItems = screenText(frame.contentDocument); } catch (e) { screenItems = []; } render(); } };
}
