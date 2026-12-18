# Story City experiments and polls

Throwaway web prototypes and team polls, served at https://story-city.github.io/experiments/.

Each experiment is a folder of static files with relative paths, served at `/experiments/<folder>/`. Add an entry for it to `experiments.json`; `index.html` renders the cards from that file.

Cards are text only (title, one-line description, author and date); there are no preview images.

Entry fields: `slug` (unique, used in `view.html?e=<slug>`), `path` (folder URL including any `?v=`), `title`, `what`, `author` (`brett`, `melissa`), `authorName`, `date` (`YYYY-MM`), `category` (optional: `"poll"` puts the card on the Polls tab; `index.html?tab=polls` opens that tab), `archived`, `notionPageId`, `jira`, and for a new experiment `draft: true` plus `reviewer` (the person who asked for it). Drafts are hidden until the Status filter's **Draft** chip is on (`index.html?status=draft`), tagged "Draft · waiting for <reviewer>"; approving means deleting both fields, which puts the card in the default view. Leave `notionPageId` null for a new experiment; the sync creates its Notion task.

A page that isn't phone-sized (like Approved UI's side panel + cards) can set `"frame": "wide"` to get a wider frame in the viewer.

**Timeline tab** (`index.html?tab=timeline`, code in `timeline.js`): company key dates. `timeline.json` holds dates gathered from Notion (deployments, marketing calendar, decision log, town halls) and PostHog (versions Notion doesn’t list). Dates people add are saved in the hub database under slug `timeline` (only on the live site). It holds key dates only, never KPI numbers: this site and its database are public.

Every entry has an `area`: the part of the app it belongs to. The Experiments tab groups cards by area, in the order a player meets them: `first` (FTUE), `finding` (Finding a story), `reading` (Reading a story), `puzzles` (Puzzles & story tools), `map` (Map & walking), `gems` (Gems & rewards), `together` (Playing together), `outside` (Marketing), `design` (Design system). No area, or an unknown one, lands in Other. Each card shows its area as a small line icon in its top-right corner (`AREA_ICONS` in `index.html`; a new area needs an icon there).

An experiment with more than one page can list them as `tabs`: `[{ "label": "Mockup", "path": "<slug>/" }, { "label": "Vote", "path": "<slug>/vote.html" }]`. The viewer shows them as tabs at the top of the main column (in the top bar on phones), and the tab follows the page when a link inside it opens another page.

**Versions.** Every experiment has the shared version switcher (`shared/versions`): a note per version and "＋ New version from Vx". Pages with their own panel call `mountVersions` (gem-pins, location-gems). Every other page sets `window.SC_VERSIONS = { slug, versions: [{ id, label, note, url }], defaultId? }` and loads `../shared/versions/dock.js`, which shows the switcher in a side window behind a ⇄ tab on the right edge. `url` is the query or hash that shows that version (`''` = the bare page), so old `?v=` links still open their version. Add `now: '<slug>'` to `SC_VERSIONS` for the Now row.

**Copy tab (writing pass).** Every experiment's comments panel has a Copy tab listing its on-screen text: from its words file (`"copy": "<folder>/words.js"` in experiments.json, any ES module whose exports hold the strings; an array for several files) and, for any experiment, "Read this screen". Writers suggest new wording on a line; design accepts or rejects it. Saved in the hub database under slug `copy:<slug>`, live site only. Accepted wording is added to "Copy spec". `node hub/fold-copy.mjs <slug>` lists what was accepted, to fold back into the words file.

**Saved settings (standard for every experiment with a tuning rail).** Add one line before `</body>`: `<script type="module" src="../shared/settings-kit/kit.js?slug=<slug>&v=1"></script>`. It puts a Saved settings panel at the top of the rail (an `<aside>` whose class has `rail`, or any `[data-settings-kit]`): **+ Save as preset** (S1, S2…; your own have ×), **Copy link** (the settings ride in `?sk=`, and inside the viewer the link opens the viewer), **Reset**, and **right-click any option to ★ it** (the badge shows who starred it). It reads aria-pressed buttons, `role="switch"`, checkboxes, sliders, colour pickers and selects, and restores by clicking them, so the page's own handlers run. Mark anything in the rail that isn't a setting with `data-sk-skip` (`#versionPick` is skipped already). `&presets=off` keeps stars, link and reset for pages with their own presets (gem-pins). Presets and stars save for the team in the hub database under slug `kit:<slug>` on the live site only; anywhere else they stay in that browser.

**Move tools (standard for every experiment).** Victoria's Figma-light tools (select, drag, size, centre, lock, undo) load with one line before `</body>`: `<script src="../shared/figma-light-studio/auto.js?slug=<slug>&v=1"></script>`. The Move panel goes at the bottom of the page's tool rail (`aside` with `rail` in its class); pages without one get a floating ✥ Move button. The phone it edits is `#phone` / `.phone` or the largest phone-like element; put `data-fls-root` on an element to choose it. Moves save in that browser only, per page and per `?edition=` / `?v=`. Pages that set up `FigmaLightStudio.mount` themselves (gem-pins) or have Victoria's built-in tools (location-gems) skip the line.

**In the app now.** Every experiment can show what its screen looks like in the app today, before any change. Put the pictures in `<slug>/now/` with a `now.json`: `{ "title": "…", "app": "<app version>", "captured": "YYYY-MM-DD", "note": "…", "screens": [{ "src": "1.png", "caption": "…" }], "copy": "index.html" }` (`copy` is optional: a coded copy of today's screen that new versions can start from). Then add `"now": true` to the entry: the viewer gets a Mockup | In app now tab pair. Experiments using the shared version switcher (`shared/versions`) also pass `now: '<slug>'` to `mountVersions`, which adds a **Now** row above V1. Real app captures only.

Once a feature ships, add `live`: `{ "since": "YYYY-MM", "shots": ["<slug>/live/1.png", "<slug>/live/2.mp4"], "note": "Shipped: …" }`. The card then shows up to two little phone-shaped snippets of the real app (screenshots, or short muted looping clips as .mp4/.webm, portrait, under ~1 MB each) with a green "Live in the app" badge and the note. Put the files in the experiment's own `live/` folder. Use real app captures only, not the mockup.

The author colour comes from `--author-<key>` in `theme.css`; add a token and a matching CSS rule in `index.html` for a new author. Filter chips build themselves from the entries. Set `archived: true` once something newer replaces it.

Cards open `view.html`, which wraps the experiment in an iframe with comments (pins, screenshots, replies), the Notion status and the Notion task's comments. Direct experiment URLs still work. See `hub/PLAN.md` for the design and `hub/firebase-config.js` for the Firebase connection.

`image-remix/` and `chat-chapter/` were imported with `git subtree`, so their history is in this repo's log. Their old repos redirect here.

## Design-to-dev handoff

Experiments are the design handoff: no separate UX doc or Figma. The Notion task links to its experiment.

- **`stage`** in an entry: `review` (In review), `ready` (Ready for Dev), `built` (Built). It shows as a badge on the card and in the viewer. The Experiments tab has three filter rows, **Status**, **Made by** and **Area**: each chip turns on or off, "All" clears its row, and each chip's count follows the other rows. The default Status is everything except Draft and Archived. A **Sort by** menu beside search groups the cards under headings by Area (default), Status or Creator, or shows one grid by Newest or Name A–Z (`?sort=status|creator|newest|name`); newest first inside each group. A **Grid | Board** switch (`?view=board`) turns the groups into side-by-side columns like Trello lists, with compact cards; Board needs a grouping, so Newest and A–Z switch to Status, and a Status board shows Archived as a column. On a Status board, dragging a card to another column changes its status for everyone (the same save as "Change status or archive"; live site only; Ready for Dev asks for the Notion task link if it has none). Columns follow the Status filter, so turn on All to drop into Draft or Archived. Every card sits under its part of the app whatever its status. Filters live in the link as comma lists: `?status=draft,ready`, `?status=all`, `?by=victoria`, `?area=gems,map`. A search ignores every filter and looks through all experiments and polls (the filters dim while it runs; tapping one ends the search). When Made by or Area matches cards the Status row is hiding, a line offers "Show them". Older `?stage=`, `?tab=drafts|ready` and `#area-drafts|ready` links turn on the matching status. An experiment is Ready for Dev only once its design is final **and** it has `notionPageId`; without one the badge reads "Needs Notion task" (in red) instead.
- **`spec`**: path to the experiment's spec file, e.g. `"explore-picker/spec.json"`. The viewer then shows a **Spec** tab beside **Questions for design** (the comments). `view.html?e=<slug>&panel=questions` opens the questions instead. Spec fields:
  - `final`: which version is final; `summary`: one short paragraph
  - `flows`: `[{ "title", "show": "<page to open with Show me>", "rows": [{ "when", "then", "event" }] }]`
  - `back`: `[{ "from", "then" }]`: what Back does on each screen
  - `events`: `[{ "name" (snake_case), "status": "new" | "existing", "when", "props" }]`
  - `edgeCases`, `notes`: lists of strings
  - `assets`: `[{ "label", "file", "note" }]`: real files devs download (never screenshots)
- **Copy spec** in the Spec tab copies it as Markdown for a ticket.
- Run `node hub/check-handoff.mjs` before pushing: it fails on an unknown stage, Ready for Dev without a Notion task or spec, a missing spec, page or asset file, or a non-snake_case event.

## Changing status from the site

**Edit statuses** at the bottom of the Experiments tab (or `index.html?edit=1`) turns on edit mode in that browser: every card gets a status picker (Draft, Experiment, In review, Ready for Dev, Built, Archived) and **Done** turns it off. Picking one saves for everyone, on the live site only. Ready for Dev asks for the Notion task link when the entry has none.

Changes are saved in the hub database (comments collection, slug `status`), each with the `experiments.json` state it started from, so a change stops applying once `experiments.json` moves on. The viewer badge follows them too. `node hub/fold-status.mjs` (read-only) lists the site changes not yet in `experiments.json`; `--write` folds them in, then run `node hub/check-handoff.mjs` and commit.
