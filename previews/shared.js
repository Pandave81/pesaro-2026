// Dati della Home calcolati dal trip.json vero, condivisi dalle tre varianti.
const TZ_FALLBACK = 'Europe/Rome';
const NO_PLACE = ['restaurant', 'cafe', 'playground'];
const ILL = {
  'sfera-grande': 'sfera', 'rocca-costanza': 'rocca', mombaroccio: 'borgo', candelara: 'candele',
  'palazzo-mosca': 'palazzo', 'museo-rossini': 'palazzo', 'pista-ghiaccio-rossini': 'pista',
  'piazza-popolo-albero': 'albero', 'arco-augusto-fano': 'arco', 'fano-sotterranea': 'arco',
  'ponte-tiberio': 'ponte', 'presepe-sabbia': 'presepe', restaurant: 'tavola', cafe: 'caffe', playground: 'giochi',
};
const illFor = s => (/nevicata/i.test(s.name) ? 'neve' : ILL[s.archetype] || 'generico');

function nowParts(tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}`, hour: +p.hour };
}
const dayLabel = (iso, opts = { weekday: 'short', day: 'numeric', month: 'long' }) =>
  new Intl.DateTimeFormat('it-IT', { ...opts, timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'));
const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 864e5);
const clean = t => (t || '').replace(/[–—]/g, '-');

window.loadHome = async function () {
  const trip = await (await fetch('../data/trip.json')).json();
  const tz = trip.timezone || TZ_FALLBACK;
  const now = nowParts(tz);
  const all = trip.days.flatMap((d, i) => d.stops.map(s => ({ ...s, day: d, dayN: i + 1 })));
  const next = all.find(s => s.day.date > now.date || (s.day.date === now.date && s.time.end > now.time));
  let until = '';
  if (next) {
    const dd = daysBetween(now.date, next.day.date);
    until = dd > 1 ? `tra ${dd} giorni` : dd === 1 ? 'domani' : next.time.start <= now.time ? 'in corso' : `alle ${next.time.start}`;
  }
  const [s0, s1] = [trip.dates.start, trip.dates.end];
  const m0 = dayLabel(s0, { month: 'long' }), m1 = dayLabel(s1, { month: 'long' });
  const range = m0 === m1 ? `${+s0.slice(8)}-${+s1.slice(8)} ${m1}` : `${+s0.slice(8)} ${m0} - ${+s1.slice(8)} ${m1}`;
  const nDays = trip.days.length;
  const req = all.filter(s => s.booking?.required);
  return {
    trip,
    greeting: now.hour < 13 ? 'Buongiorno' : now.hour < 18 ? 'Buon pomeriggio' : 'Buonasera',
    range, nDays, nNights: daysBetween(s0, s1),
    next: next && { ...next, when: `${dayLabel(next.day.date)} · ${next.time.start}-${next.time.end}`, until, ill: illFor(next), summary: clean(next.summary) },
    places: all.filter(s => !NO_PLACE.includes(s.archetype)).map(s => ({ ...s, ill: illFor(s), dayTxt: dayLabel(s.day.date, { weekday: 'short', day: 'numeric' }) })),
    toBook: req.filter(s => !s.booking.confirmed),
    reqCount: req.length,
  };
};

window.ICON = {
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>',
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
};
