const DB_NAME = 'device-mockups';
const STORE = 'presets';
const UPLOADS_DB = 'device-mockups-uploads';
const UPLOADS = 'uploads';

let dbPromise = null;
let uploadsDbPromise = null;

function openPresetsDb() {
  dbPromise ||= new Promise((resolve, reject) => {
    // Open without a fixed version so existing v1 or v2 databases never trigger a cross-tab upgrade block.
    const req = indexedDB.open(DB_NAME);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => { db.close(); dbPromise = null; };
      resolve(db);
    };
    req.onerror = () => { dbPromise = null; reject(req.error); };
  });
  return dbPromise;
}

function openUploadsDb() {
  uploadsDbPromise ||= new Promise((resolve, reject) => {
    const req = indexedDB.open(UPLOADS_DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(UPLOADS)) db.createObjectStore(UPLOADS, { keyPath: 'id' });
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => { db.close(); uploadsDbPromise = null; };
      resolve(db);
    };
    req.onerror = () => { uploadsDbPromise = null; reject(req.error); };
  });
  return uploadsDbPromise;
}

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
  // Asks the browser not to clear saved scenes when the disk runs low.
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
