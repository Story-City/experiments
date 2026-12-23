const DB_NAME = 'device-mockups';
const STORE = 'presets';
const UPLOADS = 'uploads';

let dbPromise = null;

function openDb() {
  dbPromise ||= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 2);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(UPLOADS)) db.createObjectStore(UPLOADS, { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function run(store, mode, action) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const req = action(tx.objectStore(store));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export const listPresets = () => run(STORE, 'readonly', (s) => s.getAll());
export const deletePreset = (id) => run(STORE, 'readwrite', (s) => s.delete(id));

export async function putPreset(preset) {
  await run(STORE, 'readwrite', (s) => s.put(preset));
  // Asks the browser not to clear saved scenes when the disk runs low.
  navigator.storage?.persist?.().catch(() => {});
}

export const listUploads = () => run(UPLOADS, 'readonly', (s) => s.getAll());
export const deleteUpload = (id) => run(UPLOADS, 'readwrite', (s) => s.delete(id));

export async function putUpload(file) {
  if (!file || typeof file.size !== 'number') return null;
  const name = file.name || 'Uploaded image';
  const existing = await listUploads();
  const match = existing.find((u) => u.name === name && u.size === file.size);
  if (match) return match;
  const rec = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name, size: file.size, createdAt: Date.now(), file };
  await run(UPLOADS, 'readwrite', (s) => s.put(rec));
  navigator.storage?.persist?.().catch(() => {});
  return rec;
}
