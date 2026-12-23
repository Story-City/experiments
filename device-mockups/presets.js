const DB_NAME = 'device-mockups';
const STORE = 'presets';

let dbPromise = null;

function openDb() {
  dbPromise ||= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function run(mode, action) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = action(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export const listPresets = () => run('readonly', (s) => s.getAll());
export const deletePreset = (id) => run('readwrite', (s) => s.delete(id));

export async function putPreset(preset) {
  await run('readwrite', (s) => s.put(preset));
  // Asks the browser not to clear saved scenes when the disk runs low.
  navigator.storage?.persist?.().catch(() => {});
}
