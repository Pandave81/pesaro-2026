// Previsione del giorno da Open-Meteo (scelta di Dave, checkpoint 5).
// L'ultima risposta resta in localStorage: offline si mostra quella, con l'ora di aggiornamento.

const KEY = 'meteo:';
const MAX_AGE = 60 * 60 * 1000;

const CODES = [
  [[0], 'Sereno', 'sun'], [[1, 2], 'Poco nuvoloso', 'partly'], [[3], 'Nuvoloso', 'cloud'],
  [[45, 48], 'Nebbia', 'fog'], [[51, 53, 55, 56, 57], 'Pioviggine', 'rain'],
  [[61, 63, 65, 66, 67], 'Pioggia', 'rain'], [[71, 73, 75, 77], 'Neve', 'snow'],
  [[80, 81, 82], 'Rovesci', 'rain'], [[85, 86], 'Rovesci di neve', 'snow'], [[95, 96, 99], 'Temporale', 'storm'],
];
export const describe = code => {
  const c = CODES.find(([list]) => list.includes(code));
  return c ? { label: c[1], kind: c[2] } : { label: '', kind: 'cloud' };
};

// Una previsione per giorno: offline resta quella, anche se intanto cambia la prossima tappa
const cacheKey = date => KEY + date;

export function cached(date) {
  try { return JSON.parse(localStorage.getItem(cacheKey(date))); } catch { return null; }
}

// Restituisce la previsione aggiornata, o null se non disponibile
export async function refresh(date, lat, lng, tz) {
  const old = cached(date);
  if (old && Date.now() - old.fetchedAt < MAX_AGE) return old;
  if (!navigator.onLine) return old;
  const url = 'https://api.open-meteo.com/v1/forecast?' + new URLSearchParams({
    latitude: lat.toFixed(4), longitude: lng.toFixed(4), timezone: tz,
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    start_date: date, end_date: date,
  });
  try {
    const res = await fetch(url);
    if (!res.ok) return old;
    const d = (await res.json()).daily;
    if (!d?.time?.length || d.weather_code[0] == null) return old;
    const f = {
      code: d.weather_code[0], max: Math.round(d.temperature_2m_max[0]), min: Math.round(d.temperature_2m_min[0]),
      rain: d.precipitation_probability_max[0], fetchedAt: Date.now(),
    };
    localStorage.setItem(cacheKey(date), JSON.stringify(f));
    return f;
  } catch {
    return old;
  }
}
