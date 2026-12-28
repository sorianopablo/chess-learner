// Partidas y ajustes en IndexedDB. Si cambia el formato, sube VERSION y migra en onupgradeneeded.
const VERSION = 1;
let abierta;
const abre = () => abierta ??= new Promise((si, no) => {
  const r = indexedDB.open('chess-learner', VERSION);
  r.onupgradeneeded = ev => { if (ev.oldVersion < 1) { r.result.createObjectStore('partidas', { keyPath: 'id' }); r.result.createObjectStore('ajustes'); } };
  r.onsuccess = () => si(r.result); r.onerror = () => no(r.error);
});
async function op(almacen, modo, f) {
  const db = await abre();
  return new Promise((si, no) => { const t = db.transaction(almacen, modo), r = f(t.objectStore(almacen)); t.oncomplete = () => si(r.result); t.onerror = t.onabort = () => no(t.error); });
}
export const guarda = p => op('partidas', 'readwrite', s => s.put(p));
export const guardaVarias = ps => op('partidas', 'readwrite', s => { let r = {}; for (const p of ps) r = s.put(p); return r; }); // todas o ninguna
export const borra = id => op('partidas', 'readwrite', s => s.delete(id));
export const lee = id => op('partidas', 'readonly', s => s.get(id));
export const todas = async () => (await op('partidas', 'readonly', s => s.getAll())).sort((a, b) => b.id - a.id);
export const ajuste = (k, v) => v === undefined ? op('ajustes', 'readonly', s => s.get(k)) : op('ajustes', 'readwrite', s => s.put(v, k));
navigator.storage?.persist?.().catch(() => {});
