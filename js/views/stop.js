import { findStop, allStops, esc, txt } from '../data.js';
import { dayLong } from '../time.js';
import { illus, illusKey } from '../illustrations.js';
import { photoFor } from '../photos.js';
import { ICON } from '../icons.js';
import { mapsSearch, withPhones, bookingChip, legLine } from './itinerary.js';

function bookingBox(s) {
  const b = s.booking;
  if (!b) return '';
  const state = b.required ? bookingChip(s) : '<span class="chip">Prenotazione non necessaria</span>';
  return `
    <div class="box">
      <h3>Prenotazione</h3>
      <div class="chips">${state}</div>
      ${b.notes ? `<p>${withPhones(b.notes)}</p>` : ''}
    </div>`;
}

function planBBox(p) {
  if (!p) return '';
  return `
    <div class="box box-b">
      <h3>${ICON.umbrella}Piano B</h3>
      <p class="serif box-title">${esc(p.name)}</p>
      ${p.summary ? `<p>${txt(p.summary)}</p>` : ''}
      ${p.maps ? `<a class="btn-sm" href="${mapsSearch(p.maps)}" target="_blank" rel="noopener">${ICON.ext}Apri in Maps</a>` : ''}
    </div>`;
}

export function render(trip, r) {
  const s = findStop(trip, r.param);
  if (!s) return `<div class="view msg"><p>Tappa non trovata.</p><p><a class="link" href="#/programma">Torna al programma</a></p></div>`;
  const list = allStops(trip), i = list.indexOf(s);
  const prev = list[i - 1], next = list[i + 1];
  const tags = [
    s.indoor === true ? 'Al chiuso' : s.indoor === false ? "All'aperto" : '',
    s.enRoute ? 'Lungo la strada' : '',
    ...(s.tags || []),
  ].filter(Boolean);
  return `
  <div class="view stop">
    <header class="stop-hero ill">
      ${photoFor(s.id) ? `<img src="${photoFor(s.id)}" alt="">` : illus(illusKey(s))}
      <a class="back" href="#/programma" aria-label="Torna al programma">${ICON.back}</a>
    </header>
    <section class="block stop-head">
      <p class="eyebrow">Giorno ${s.day.n} · ${esc(dayLong(s.date))}</p>
      <h1 class="serif">${esc(s.name)}</h1>
      <p class="meta">${ICON.clock}${esc(s.time.start)}${s.time.end ? `-${esc(s.time.end)}` : ''}${s.town ? `<span class="sep">·</span>${ICON.pin}${esc(s.town)}` : ''}</p>
      ${tags.length ? `<div class="chips">${tags.map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div>` : ''}
    </section>
    <section class="block stop-text">
      ${s.summary ? `<p class="lead">${txt(s.summary)}</p>` : ''}
      ${s.details ? `<p>${txt(s.details)}</p>` : ''}
    </section>
    <section class="block stop-boxes">
      ${bookingBox(s)}
      ${planBBox(s.planB)}
      ${s.legToNext && next ? `
      <div class="box">
        <h3>Verso la tappa dopo</h3>
        <p class="leg">${legLine(s.legToNext)}</p>
        <p>${esc(next.name)}${next.day !== s.day ? '' : ` alle ${esc(next.time.start)}`}</p>
        ${s.legToNext.note ? `<p class="muted">${txt(s.legToNext.note)}</p>` : ''}
        ${s.legToNext.mapsUrl ? `<a class="btn-sm" href="${esc(s.legToNext.mapsUrl)}" target="_blank" rel="noopener">${ICON.ext}Indicazioni</a>` : ''}
      </div>` : ''}
      ${s.maps ? `<a class="btn" href="${mapsSearch(s.maps)}" target="_blank" rel="noopener">${ICON.pin}Apri in Maps</a>` : ''}
    </section>
    <nav class="block stop-nav" aria-label="Altre tappe">
      ${prev ? `<a href="#/tappa/${esc(prev.id)}">${ICON.back}<span><small>Prima</small>${esc(prev.name)}</span></a>` : '<span></span>'}
      ${next ? `<a class="nx" href="#/tappa/${esc(next.id)}"><span><small>Dopo</small>${esc(next.name)}</span>${ICON.chev}</a>` : '<span></span>'}
    </nav>
  </div>`;
}
