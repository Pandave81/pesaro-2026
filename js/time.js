// "Adesso" nel fuso del viaggio e formattazione di date in italiano.
// Per provare l'app in un altro momento: ?now=2026-12-06T11:00 nell'URL.

export function now(tz) {
  const forced = new URLSearchParams(location.search).get('now');
  if (forced && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(forced)) {
    const [date, time] = forced.split('T');
    return { date, time, hour: +time.slice(0, 2) };
  }
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}`, hour: +p.hour };
}

const fmt = (iso, opts) => new Intl.DateTimeFormat('it-IT', { ...opts, timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'));

export const dayShort = iso => fmt(iso, { weekday: 'short', day: 'numeric', month: 'long' });
export const dayLong = iso => fmt(iso, { weekday: 'long', day: 'numeric', month: 'long' });
export const dayTiny = iso => fmt(iso, { weekday: 'short', day: 'numeric' });
export const monthName = iso => fmt(iso, { month: 'long' });

export const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 864e5);
export const minutes = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

export function dateRange(start, end) {
  const m0 = monthName(start), m1 = monthName(end);
  return m0 === m1 ? `${+start.slice(8)}-${+end.slice(8)} ${m1}` : `${+start.slice(8)} ${m0} - ${+end.slice(8)} ${m1}`;
}

export function greeting(hour) {
  return hour < 13 ? 'Buongiorno' : hour < 18 ? 'Buon pomeriggio' : 'Buonasera';
}

// Quanto manca a una tappa, in parole
export function until(stop, n) {
  const dd = daysBetween(n.date, stop.date);
  if (dd > 1) return `tra ${dd} giorni`;
  if (dd === 1) return 'domani';
  if (stop.time.start <= n.time) return 'in corso';
  const diff = minutes(stop.time.start) - minutes(n.time);
  return diff < 60 ? `tra ${diff} min` : `alle ${stop.time.start}`;
}

export function duration(min) {
  const h = Math.floor(min / 60), m = min % 60;
  return h ? `${h} h${m ? ' ' + String(m).padStart(2, '0') : ''}` : `${m} min`;
}
