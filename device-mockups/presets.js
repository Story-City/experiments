const DB_NAME = 'device-mockups';
const STORE = 'presets';
const UPLOADS_DB = 'device-mockups-uploads';
const UPLOADS = 'uploads';
const DRAFT_DB = 'device-mockups-draft';
const DRAFT = 'draft';

function makeOpener(name, store, version) {
  let cached = null;
  return () => {
    cached ||= new Promise((resolve, reject) => {
      const req = version ? indexedDB.open(name, version) : indexedDB.open(name);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(store)) db.createObjectStore(store, { keyPath: 'id' });
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => { db.close(); cached = null; };
        resolve(db);
      };
      req.onerror = () => { cached = null; reject(req.error); };
    });
    return cached;
  };
}

// Open presets DB without a fixed version so existing v1 or v2 databases never trigger a cross-tab upgrade block.
const openPresetsDb = makeOpener(DB_NAME, STORE);
const openUploadsDb = makeOpener(UPLOADS_DB, UPLOADS, 1);
const openDraftDb = makeOpener(DRAFT_DB, DRAFT, 1);

async function run(openFn, store, mode, action) {
  const db = await openFn();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const req = action(tx.objectStore(store));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export const listPresets = () => run(openPresetsDb, STORE, 'readonly', (s) => s.getAll());
export const deletePreset = (id) => run(openPresetsDb, STORE, 'readwrite', (s) => s.delete(id));

export async function putPreset(preset) {
  await run(openPresetsDb, STORE, 'readwrite', (s) => s.put(preset));
  navigator.storage?.persist?.().catch(() => {});
}

export const listUploads = () => run(openUploadsDb, UPLOADS, 'readonly', (s) => s.getAll());
export const deleteUpload = (id) => run(openUploadsDb, UPLOADS, 'readwrite', (s) => s.delete(id));

export async function putUpload(file) {
  if (!file || typeof file.size !== 'number') return null;
  const name = file.name || 'Uploaded image';
  const existing = await listUploads();
  const match = existing.find((u) => u.name === name && u.size === file.size);
  if (match) return match;
  const rec = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name, size: file.size, createdAt: Date.now(), file };
  await run(openUploadsDb, UPLOADS, 'readwrite', (s) => s.put(rec));
  navigator.storage?.persist?.().catch(() => {});
  return rec;
}

export const getDraft = () => run(openDraftDb, DRAFT, 'readonly', (s) => s.get('current'));
export const putDraft = (data) => run(openDraftDb, DRAFT, 'readwrite', (s) => s.put({ id: 'current', ...data }));
