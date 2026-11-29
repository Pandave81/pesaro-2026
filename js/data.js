// Caricamento e lettura del trip.json. Nessun dato viene ricostruito:
// quello che manca resta assente e la UI non lo mostra.
import { minutes } from './time.js';
import { isDone } from './store.js';

// Categorie che non sono "luoghi" da mostrare nel carosello
const NOT_PLACES = ['restaurant', 'cafe', 'playground'];

export async function loadTrip() {
  const res = await fetch('./data/trip.json');
  if (!res.ok) throw new Error('trip.json non disponibile');
  const trip = await res.json();
  trip.days.forEach((d, i) => {
    d.n = i + 1;
    d.stops.forEach((s, j) => Object.assign(s, { day: d, date: d.date, index: j }));
  });
  return trip;
}

// content.json elenca i file facoltativi presenti (theme.json, kb/*.md, foto),
// così l'app non chiede file inesistenti. scripts/check.mjs verifica che sia allineato al disco.
export async function loadContent() {
  try { return await (await fetch('./content.json')).json(); } catch { return {}; }
}

// theme.json facoltativo: { "tokens": { "--primary": "#..." } } sovrascrive i token
export async function applyTheme(content) {
  if (!content.theme) return;
  try {
    const theme = await (await fetch(content.theme)).json();
    for (const [k, v] of Object.entries(theme.tokens || {}))
      if (k.startsWith('--')) document.documentElement.style.setProperty(k, v);
  } catch { /* tema non leggibile: restano i token */ }
}

export const allStops = trip => trip.days.flatMap(d => d.stops);
export const findStop = (trip, id) => allStops(trip).find(s => s.id === id);
export const places = trip => allStops(trip).filter(s => !NOT_PLACES.includes(s.archetype));

// Prima tappa non ancora finita rispetto ad adesso
export function nextStop(trip, n) {
  return allStops(trip).find(s => s.date > n.date || (s.date === n.date && minutes(s.time.end) > minutes(n.time)));
}

export const bookingsRequired = trip => allStops(trip).filter(s => s.booking?.required);
export const isBooked = s => !!s.booking?.confirmed || isDone('prenotazioni', s.id);
export const toBook = trip => bookingsRequired(trip).filter(s => !isBooked(s));

export function stats(trip) {
  const legs = allStops(trip).map(s => s.legToNext).filter(Boolean);
  const drive = legs.filter(l => l.mode === 'drive');
  return {
    days: trip.days.length,
    stops: allStops(trip).length,
    driveKm: Math.round(drive.reduce((a, l) => a + (l.distanceKm || 0), 0)),
    driveMin: drive.reduce((a, l) => a + (l.minutes || 0), 0),
    towns: [...new Set(allStops(trip).map(s => s.town).filter(Boolean))],
  };
}

// I testi dei dati restano com'erano; solo il trattino medio/lungo diventa trattino semplice
const EN_DASH = String.fromCharCode(0x2013), EM_DASH = String.fromCharCode(0x2014);
export const clean = t => (t || '').replace(new RegExp(`\\s*${EM_DASH}\\s*`, 'g'), ', ').replaceAll(EN_DASH, '-');

export const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const txt = t => esc(clean(t));
