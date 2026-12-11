// Foto degli esercizi personali (posizione iniziale e finale), salvate in IndexedDB perché troppo pesanti
// per localStorage. Database "ferro", archivio "photos": chiave "<id esercizio>:<0|1>", valore Blob JPEG.
// Le foto sono incluse nel backup JSON (campo "photos", come data URL).
const urls = {};
let dbp;
const open = () => dbp || (dbp = new Promise((res, rej) => {
  const r = indexedDB.open('ferro', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('photos');
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
}));
const store = async mode => (await open()).transaction('photos', mode).objectStore('photos');
const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const key = (id, i) => `${id}:${i}`;
function setUrl(k, blob){ if (urls[k]) URL.revokeObjectURL(urls[k]); if (blob) urls[k] = URL.createObjectURL(blob); else delete urls[k]; }

/** URL della foto i (0 = inizio, 1 = fine) dell'esercizio, se esiste. */
export const photoUrl = (id, i) => urls[key(id, i)];

/** Da chiamare all'avvio: carica in memoria tutte le foto. */
export async function loadPhotos(){
  try { const s = await store('readonly'); const [keys, vals] = await Promise.all([req(s.getAllKeys()), req(s.getAll())]); keys.forEach((k, j) => setUrl(k, vals[j])); return keys.length; }
  catch (e) { return 0; }
}
/** Riduce l'immagine scelta (lato lungo 900 px, JPEG) e la salva. */
export async function savePhoto(id, i, file){
  const bmp = await createImageBitmap(file), k = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); bmp.close && bmp.close();
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.82));
  await req((await store('readwrite')).put(blob, key(id, i))); setUrl(key(id, i), blob);
}
export async function delPhoto(id, i){ await req((await store('readwrite')).delete(key(id, i))); setUrl(key(id, i), null); }
export async function delPhotosOf(id){ await delPhoto(id, 0); await delPhoto(id, 1); }

const toDataURL = blob => new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(f.result); f.onerror = () => rej(f.error); f.readAsDataURL(blob); });
/** Tutte le foto come {chiave: data URL}, per il backup. */
export async function exportPhotos(){
  const s = await store('readonly'); const [keys, vals] = await Promise.all([req(s.getAllKeys()), req(s.getAll())]);
  const out = {}; for (let j = 0; j < keys.length; j++) out[keys[j]] = await toDataURL(vals[j]); return out;
}
/** Sostituisce tutte le foto con quelle di un backup ({chiave: data URL}). */
export async function importPhotos(obj){
  const blobs = {}; for (const [k, v] of Object.entries(obj || {})) { try { blobs[k] = await (await fetch(v)).blob(); } catch (e) { /* foto non valida: ignorata */ } }
  const s = await store('readwrite'); await req(s.clear());
  Object.keys(urls).forEach(k => setUrl(k, null));
  for (const [k, b] of Object.entries(blobs)) { await req((await store('readwrite')).put(b, k)); setUrl(k, b); }
}
export async function clearPhotos(){ await req((await store('readwrite')).clear()); Object.keys(urls).forEach(k => setUrl(k, null)); }
