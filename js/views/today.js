import { allStops, bookingsRequired, isBooked, esc, txt } from '../data.js';
import { now, dayLong, dayShort, daysBetween, minutes, until } from '../time.js';
import { illus, illusKey } from '../illustrations.js';
import { photoFor } from '../photos.js';
import { toggle, override, setOverride } from '../store.js';
import { cached, refresh, describe } from '../weather.js';
import { ICON } from '../icons.js';
import { mapsSearch, withPhones, legLine } from './itinerary.js';

const PHONE = /(?:\+\d{2}\s?)?\b\d{2,4}[\s.]?\d{5,8}\b/;
const WICON = {
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
  partly: '<circle cx="9" cy="9" r="3.5"/><path d="M9 2.5v1.5M3.5 9H2M4.6 4.6l1 1M14 4.6l-1 1"/><path d="M8 19h9a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.5 1.5A2.8 2.8 0 0 0 8 19z"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 2A3 3 0 0 0 7 18z"/>',
  fog: '<path d="M4 9h16M3 13h18M5 17h14"/>',
  rain: '<path d="M7 14h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 2A3 3 0 0 0 7 14z"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
  snow: '<path d="M7 14h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 2A3 3 0 0 0 7 14z"/><path d="M8 18h.01M12 19h.01M16 18h.01M10 21h.01M14 21h.01"/>',
  storm: '<path d="M7 14h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 2A3 3 0 0 0 7 14z"/><path d="m12 14-2 4h3l-2 4"/>',
};
const wIcon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${WICON[k] || WICON.cloud}</svg>`;

// Giorno mostrato: oggi durante il viaggio, il primo prima, l'ultimo dopo (proposta P3 approvata)
function pickDay(trip, n) {
  const i = trip.days.findIndex(d => d.date === n.date);
  if (i >= 0) return { day: trip.days[i], phase: 'during' };
  return n.date < trip.dates.start ? { day: trip.days[0], phase: 'before' } : { day: trip.days.at(-1), phase: 'after' };
}

const isPast = (s, n) => s.date < n.date || (s.date === n.date && minutes(s.time.end) <= minutes(n.time));
// Tappa fatta: automatica a fine orario, salvo scelta manuale (decisione checkpoint 5)
const isStopDone = (s, n) => override('fatte', s.id) ?? isPast(s, n);
const isNow = (s, n) => s.date === n.date && minutes(s.time.start) <= minutes(n.time) && minutes(n.time) < minutes(s.time.end);

function weatherCard(f, tz) {
  if (!f) return '';
  const w = describe(f.code);
  const when = new Intl.DateTimeFormat('it-IT', { timeZone: tz, weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(f.fetchedAt));
  return `
    <div class="half wx">
      <p class="half-h">${wIcon(w.kind)}Meteo</p>
      <p class="wx-t serif">${f.max}°<small> / ${f.min}°</small></p>
      <p class="half-sub">${esc(w.label)}${f.rain != null ? ` · pioggia ${f.rain}%` : ''}</p>
      <p class="half-foot">Aggiornato ${esc(when)}</p>
    </div>`;
}

export function render(trip) {
  const n = now(trip.timezone);
  const { day, phase } = pickDay(trip, n);
  const next = phase === 'after' ? null : day.stops.find(s => !isPast(s, n)) || null;
  const prev = next && day.stops[next.index - 1];
  const reach = prev?.legToNext;
  const wx = phase === 'after' ? null : cached(day.date);
  const planB = day.stops.filter(s => s.planB && s.indoor === false);
  const rainy = wx?.rain >= 50;
  const req = bookingsRequired(trip);
  const booked = req.filter(isBooked).length;
  const stops = allStops(trip);
  const done = stops.filter(s => isStopDone(s, n)).length;
  const phone = next?.booking?.notes?.match(PHONE)?.[0];
  const eyebrow = phase === 'during' ? `Oggi · giorno ${day.n} di ${trip.days.length}`
    : phase === 'before' ? `${daysBetween(n.date, trip.dates.start) === 1 ? 'Manca 1 giorno' : `Mancano ${daysBetween(n.date, trip.dates.start)} giorni`} · giorno 1 di ${trip.days.length}`
    : 'Viaggio concluso';

  return `
  <div class="view today">
    <header class="itin-h">
      <div>
        <p class="eyebrow">${esc(eyebrow)}</p>
        <h1 class="serif">${esc(day.title || dayLong(day.date))}</h1>
        <p class="meta">${esc(dayLong(day.date))}</p>
      </div>
    </header>

    <section class="block">
      ${next ? `
      <a class="up" href="#/tappa/${esc(next.id)}">
        <div class="up-t">
          <p class="eyebrow">${phase === 'before' ? 'Prima tappa' : 'Prossima tappa'} · ${esc(until(next, n))}</p>
          <h2 class="serif">${esc(next.name)}</h2>
          <p class="meta">${ICON.clock}${esc(next.time.start)}-${esc(next.time.end)}${next.town ? ` · ${esc(next.town)}` : ''}</p>
          ${next.summary ? `<p class="up-sum">${txt(next.summary)}</p>` : ''}
        </div>
        <div class="up-ill ill">${photoFor(next.id) ? `<img src="${photoFor(next.id)}" alt="">` : illus(illusKey(next))}</div>
      </a>` : `
      <div class="up done">
        <div class="up-t">
          <p class="eyebrow">${phase === 'after' ? 'Viaggio concluso' : 'Giornata finita'}</p>
          <h2 class="serif">${phase === 'after' ? 'Bentornati a casa' : 'Per oggi è tutto'}</h2>
          ${phase !== 'after' && trip.days[day.n] ? `<p class="up-sum">Domani si parte alle ${esc(trip.days[day.n].stops[0].time.start)} con ${esc(trip.days[day.n].stops[0].name)}.</p>` : ''}
        </div>
      </div>`}
    </section>

    ${(reach || wx) ? `
    <section class="block halves">
      ${reach ? `
      <div class="half">
        <p class="half-h">${ICON.pin}Per arrivarci</p>
        <p class="half-main">${legLine(reach)}</p>
        ${reach.note ? `<p class="half-sub">${txt(reach.note)}</p>` : ''}
        ${reach.mapsUrl ? `<a class="btn-sm" href="${esc(reach.mapsUrl)}" target="_blank" rel="noopener">${ICON.ext}Indicazioni</a>` : ''}
      </div>` : ''}
      <div id="wx-slot" class="half-slot">${weatherCard(wx, trip.timezone)}</div>
    </section>` : `<section class="block halves" id="wx-wrap" hidden><div id="wx-slot" class="half-slot"></div></section>`}

    ${planB.length ? `
    <section class="block" id="piano-b">
      <div class="rain${rainy ? ' alert' : ''}">
        <h3>${ICON.umbrella}Se piove</h3>
        ${rainy ? '<p class="rain-msg">Pioggia probabile: valuta il piano B.</p>' : ''}
        <ul>${planB.map(s => `
          <li><small>${esc(s.time.start)} · invece di ${esc(s.name)}</small><b>${esc(s.planB.name)}</b>${s.planB.summary ? `<span>${txt(s.planB.summary)}</span>` : ''}</li>`).join('')}
        </ul>
      </div>
    </section>` : ''}

    <section class="block">
      <div class="sec-h"><h2>Programma del giorno</h2><a class="link" href="#/programma">Tutto il viaggio</a></div>
      <ul class="check-tl">${day.stops.map(s => {
        const on = isStopDone(s, n);
        return `
        <li class="${isNow(s, n) ? 'now' : ''}${on ? ' done' : ''}">
          <span class="ct-time">${esc(s.time.start)}</span>
          <a class="ct-body" href="#/tappa/${esc(s.id)}"><b>${esc(s.name)}</b><small>${s.town ? esc(s.town) : ''}${isNow(s, n) ? ' · in corso' : ''}</small></a>
          <button type="button" class="tick" data-list="fatte" data-id="${esc(s.id)}" aria-pressed="${on}" aria-label="${on ? 'Segna come da fare' : 'Segna come fatta'}: ${esc(s.name)}">${ICON.check}</button>
        </li>`;
      }).join('')}
      </ul>
    </section>

    ${next ? `
    <section class="block">
      <div class="actions">
        ${next.maps ? `<a href="${mapsSearch(next.maps)}" target="_blank" rel="noopener"><span>${ICON.pin}</span>Maps</a>` : ''}
        ${phone ? `<a href="tel:${phone.replace(/[\s.]/g, '')}"><span>${ICON.phone}</span>Chiama</a>` : ''}
        ${planB.length ? `<a href="#/oggi" data-jump="piano-b"><span>${ICON.umbrella}</span>Piano B</a>` : ''}
      </div>
    </section>` : ''}

    ${trip.base?.name ? `
    <section class="block">
      <div class="stay">
        <div class="stay-ic">${ICON.home}</div>
        <div><small>Base del viaggio</small><b class="serif">${esc(trip.base.name)}</b></div>
        ${trip.base.lat != null ? `<a class="btn-sm stay-go" href="${mapsSearch(`${trip.base.lat},${trip.base.lng}`)}" target="_blank" rel="noopener">${ICON.ext}Maps</a>` : ''}
      </div>
    </section>` : ''}

    <section class="block">
      <div class="progress">
        <div><p><span>Tappe fatte</span><b>${done} di ${stops.length}</b></p><i style="--p:${stops.length ? done / stops.length : 0}"></i></div>
        ${req.length ? `<div><p><span>Prenotazioni fatte</span><b>${booked} di ${req.length}</b></p><i style="--p:${booked / req.length}"></i></div>` : ''}
      </div>
    </section>

    ${req.length ? `
    <section class="block">
      <div class="sec-h"><h2>Prenotazioni</h2></div>
      <ul class="bookings">${req.map(s => {
        const conf = !!s.booking.confirmed, on = isBooked(s);
        return `
        <li class="${on ? 'done' : ''}">
          <button type="button" class="tick" data-list="prenotazioni" data-id="${esc(s.id)}" aria-pressed="${on}"${conf ? ' disabled' : ''} aria-label="${conf ? 'Prenotato' : on ? 'Segna come da prenotare' : 'Segna come prenotato'}: ${esc(s.name)}">${ICON.check}</button>
          <div>
            <a href="#/tappa/${esc(s.id)}"><b>${esc(s.name)}</b></a>
            <small>Giorno ${s.day.n} · ${esc(dayShort(s.date))} · ${esc(s.time.start)}${conf ? ' · confermato nel programma' : ''}</small>
            ${s.booking.notes ? `<p>${withPhones(s.booking.notes)}</p>` : ''}
          </div>
        </li>`;
      }).join('')}
      </ul>
    </section>` : ''}
  </div>`;
}

export function mount(root, trip, r) {
  const view = root.querySelector('.view');
  view.addEventListener('click', e => {
    const b = e.target.closest('.tick');
    if (b && !b.disabled) {
      if (b.dataset.list === 'fatte') {
        const s = allStops(trip).find(x => x.id === b.dataset.id);
        setOverride('fatte', s.id, !isStopDone(s, now(trip.timezone)));
      } else toggle(b.dataset.list, b.dataset.id);
      const y = scrollY;
      view.outerHTML = render(trip);
      mount(root, trip, r);
      scrollTo(0, y);
      return;
    }
    const j = e.target.closest('[data-jump]');
    if (j) { e.preventDefault(); document.getElementById(j.dataset.jump)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });

  // Meteo: aggiorna in background e sostituisce la card se arriva una previsione
  const n = now(trip.timezone);
  const { day, phase } = pickDay(trip, n);
  if (phase === 'after') return;
  const where = day.stops.find(s => !isPast(s, n)) || day.stops[0];
  if (where?.lat == null) return;
  refresh(day.date, where.lat, where.lng, trip.timezone).then(f => {
    const slot = root.querySelector('#wx-slot');
    if (!f || !slot) return;
    slot.innerHTML = weatherCard(f, trip.timezone);
    const wrap = root.querySelector('#wx-wrap');
    if (wrap) wrap.hidden = false;
    const rain = root.querySelector('.rain');
    if (rain && f.rain >= 50 && !rain.classList.contains('alert')) {
      rain.classList.add('alert');
      rain.querySelector('h3').insertAdjacentHTML('afterend', '<p class="rain-msg">Pioggia probabile: valuta il piano B.</p>');
    }
  });
}
