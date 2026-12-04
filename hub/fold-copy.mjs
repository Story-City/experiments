// node hub/fold-copy.mjs <slug>: lists the wording design accepted in that experiment's Copy tab
// (hub database, read-only), newest decision per line, so the words file can be updated by hand.
import config from './firebase-config.js';

const slug = process.argv[2];
if (!slug) {
  console.error('Usage: node hub/fold-copy.mjs <slug>');
  process.exit(1);
}
const url = `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/(default)/documents:runQuery?key=${config.apiKey}`;
const res = await fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ structuredQuery: {
    from: [{ collectionId: 'comments' }],
    where: { fieldFilter: { field: { fieldPath: 'slug' }, op: 'EQUAL', value: { stringValue: `copy:${slug}` } } },
  } }),
});
if (!res.ok) {
  console.error(`✗ could not read the hub database: ${res.status}`);
  process.exit(1);
}
const docs = (await res.json()).filter(r => r.document).map(r => {
  try { return { id: r.document.name.split('/').pop(), ...JSON.parse(r.document.fields.text.stringValue) }; } catch { return null; }
}).filter(Boolean).sort((a, b) => (a.ts || 0) - (b.ts || 0));

const decision = {};
docs.filter(d => d.kind === 'decide').forEach(d => { decision[d.ref] = d; });
const latest = {};
docs.filter(d => d.kind === 'suggest' && decision[d.id]?.decision === 'accepted').forEach(s => { latest[s.key] = { ...s, acceptedBy: decision[s.id].by }; });
const list = Object.values(latest);
const waiting = docs.filter(d => d.kind === 'suggest' && !decision[d.id]).length;

if (!list.length) console.log('✓ no accepted wording yet');
for (const a of list) console.log(`${a.key}\n  “${a.from}”\n→ “${a.to}”  (by ${a.by}, accepted by ${a.acceptedBy})`);
if (waiting) console.log(`\n${waiting} suggestion${waiting === 1 ? '' : 's'} still waiting for design`);
