// Isi berkas disimpan di IndexedDB (kunci = id berkas); metadata-nya ada di data utama (localapi.js).
const open = () => new Promise((res, rej) => { const r = indexedDB.open('kultus-files', 1); r.onupgradeneeded = () => r.result.createObjectStore('blobs'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const tx = async (mode, fn) => { const d = await open(); return new Promise((res, rej) => { const t = d.transaction('blobs', mode); fn(t.objectStore('blobs')); t.oncomplete = () => res(); t.onerror = t.onabort = () => rej(t.error); }); };
export const putFile = (id, file) => tx('readwrite', (s) => s.put({ blob: file, name: file.name, type: file.type }, id));
export const delFiles = (ids) => (ids.length ? tx('readwrite', (s) => ids.forEach((i) => s.delete(i))) : Promise.resolve());
export const clearFiles = () => tx('readwrite', (s) => s.clear());
