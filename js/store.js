// Spunte salvate solo sul dispositivo, separate per viaggio.
let prefix = 'trip';
export const setTrip = slug => { prefix = slug || 'trip'; };

function read(key) {
  try { return JSON.parse(localStorage.getItem(`${prefix}:${key}`)) || {}; } catch { return {}; }
}
function write(key, val) {
  try { localStorage.setItem(`${prefix}:${key}`, JSON.stringify(val)); } catch { /* spazio pieno o modalità privata */ }
}

export const isDone = (list, id) => !!read(list)[id];

// Scelta manuale salvata: true, false o undefined se l'utente non ha toccato la spunta
export const override = (list, id) => read(list)[id];
export function setOverride(list, id, val) {
  const v = read(list);
  v[id] = val;
  write(list, v);
}
export function toggle(list, id) {
  const v = read(list);
  v[id] ? delete v[id] : (v[id] = true);
  write(list, v);
  return !!v[id];
}
