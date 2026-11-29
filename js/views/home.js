import { places, nextStop, toBook, bookingsRequired, isBooked, esc, txt } from '../data.js';
import { now, greeting, dateRange, dayShort, dayTiny, until, minutes } from '../time.js';
import { illus, illusKey, hero } from '../illustrations.js';
import { ICON } from '../icons.js';
import { photoFor } from '../photos.js';

const art = s => photoFor(s.id) ? `<img src="${photoFor(s.id)}" alt="" loading="lazy">` : illus(illusKey(s));

function nextCard(trip, n) {
  const s = nextStop(trip, n);
  if (!s) return `
    <a class="next done" href="#/programma">
      <p class="eyebrow">Viaggio concluso</p>
      <h3>Il programma resta qui</h3>
      <p class="sum">Tutte le tappe, con orari e note, sono nel Programma.</p>
    </a>`;
  const booking = s.booking?.required
    ? (isBooked(s) ? '<span class="chip ok">Prenotato</span>' : '<span class="chip warn">Da prenotare</span>')
    : '';
  return `
    <a class="next" href="#/tappa/${esc(s.id)}">
      <div class="txt">
        <p class="eyebrow">Prossima tappa</p>
        <h3>${esc(s.name)}</h3>
        <p class="meta">${ICON.clock}${esc(dayShort(s.date))} · ${esc(s.time.start)}-${esc(s.time.end)}</p>
        ${s.town ? `<p class="meta">${ICON.pin}${esc(s.town)}</p>` : ''}
        ${s.summary ? `<p class="sum">${txt(s.summary)}</p>` : ''}
        <div class="chips"><span class="chip">${esc(until(s, n))}</span>${booking}</div>
      </div>
      <div class="thumb ill">${art(s)}</div>
    </a>`;
}

const isPast = (s, n) => s.date < n.date || (s.date === n.date && minutes(s.time.end) <= minutes(n.time));

export function render(trip) {
  const n = now(trip.timezone);
  const all = places(trip);
  // Luoghi già passati: grigi e in fondo (decisione checkpoint 3)
  const pl = [...all.filter(s => !isPast(s, n)), ...all.filter(s => isPast(s, n))];
  const tone = n.hour >= 7 && n.hour < 17 ? 'giorno' : 'sera';
  const missing = toBook(trip).length;
  const required = bookingsRequired(trip).length;
  return `
  <div class="view">
    <header class="home-hero" data-tone="${tone}">
      <div class="ill">${hero(all[0], `Paesaggio di ${esc(trip.title)}`)}</div>
      <div class="t">
        <p class="hello">${greeting(n.hour)}</p>
        <h1>${esc(trip.title)}</h1>
        ${trip.subtitle ? `<p class="sub">${txt(trip.subtitle)}</p>` : ''}
        <p class="dates">${esc(dateRange(trip.dates.start, trip.dates.end))} · ${trip.days.length} giorni</p>
      </div>
    </header>

    <section class="block">${nextCard(trip, n)}</section>

    ${pl.length ? `
    <section class="block">
      <div class="sec-h"><h2>Luoghi del viaggio</h2><a class="link" href="#/programma">Programma</a></div>
      <div class="carousel">${pl.map(s => `
        <a class="place${isPast(s, n) ? ' past' : ''}" href="#/tappa/${esc(s.id)}">
          <div class="ill">${art(s)}</div>
          <div class="lbl"><b>${esc(s.name)}</b><small>${s.town ? esc(s.town) + ' · ' : ''}${esc(dayTiny(s.date))}</small></div>
        </a>`).join('')}
      </div>
    </section>` : ''}

    <section class="block">
      <div class="sec-h"><h2>Scorciatoie</h2></div>
      <nav class="quick" aria-label="Scorciatoie">
        <a href="#/programma"><span>${ICON.list}</span>Programma</a>
        <a href="#/oggi"><span>${ICON.today}</span>Oggi</a>
        <a href="#/programma?vista=mappa"><span>${ICON.map}</span>Mappa</a>
        <a href="#/programma?tab=consigli"><span>${ICON.info}</span>Info utili</a>
      </nav>
    </section>

    ${required ? `
    <section class="block">
      <a class="book" href="#/oggi">
        <span class="n">${missing}</span>
        <div><strong>${missing ? 'Da prenotare' : 'Prenotazioni fatte'}</strong>
        <p>${missing ? `${missing} su ${required} prenotazioni ancora da fare` : `Tutte le ${required} prenotazioni sono fatte`}</p></div>
        <span class="chev">${ICON.chev}</span>
      </a>
    </section>` : ''}
  </div>`;
}
