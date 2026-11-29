import { allStops, places, stats, isBooked, esc, txt } from '../data.js';
import { now, dayLong, dayShort, dateRange, daysBetween, duration } from '../time.js';
import { illus, illusKey } from '../illustrations.js';
import { mountMap } from '../map.js';
import { ICON } from '../icons.js';

const TABS = [
  ['itinerario', 'Itinerario'], ['spostamenti', 'Spostamenti'], ['dormire', 'Dove dormire'], ['consigli', 'Consigli'],
];
const MODE = {
  drive: { icon: ICON.car, label: 'in auto' },
  walk: { icon: ICON.walk, label: 'a piedi' },
  transit: { icon: ICON.bus, label: 'con i mezzi' },
};

export const mapsSearch = q => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

// Numeri di telefono già scritti nelle note diventano cliccabili; nessun numero aggiunto
const PHONE = /(?:\+\d{2}\s?)?\b\d{2,4}[\s.]?\d{5,8}\b/g;
export const withPhones = t => txt(t).replace(PHONE, m => `<a class="tel" href="tel:${m.replace(/[\s.]/g, '')}">${m}</a>`);

export function bookingChip(s) {
  if (!s.booking?.required) return '';
  return isBooked(s) ? '<span class="chip ok">Prenotato</span>' : '<span class="chip warn">Da prenotare</span>';
}

export function legLine(l) {
  const m = MODE[l.mode] || { icon: ICON.pin, label: '' };
  const bits = [l.minutes != null ? duration(l.minutes) : '', m.label, l.distanceKm ? `${String(l.distanceKm).replace('.', ',')} km` : ''].filter(Boolean);
  return `${m.icon}<span>${esc(bits.join(' '))}</span>`;
}

// Giorno da aprire: oggi durante il viaggio, il primo prima, l'ultimo dopo
function defaultDay(trip) {
  const n = now(trip.timezone);
  const i = trip.days.findIndex(d => d.date === n.date);
  if (i >= 0) return i;
  return n.date < trip.dates.start ? 0 : trip.days.length - 1;
}
let openDay = null;

function dayCard(d, i) {
  const open = i === openDay;
  return `
  <article class="day${open ? ' open' : ''}" data-day="${i}">
    <button class="day-h" type="button" aria-expanded="${open}" aria-controls="day-${i}">
      <span class="day-n"><small>Giorno</small>${d.n}</span>
      <span class="day-t"><b class="serif">${esc(d.title || '')}</b><small>${esc(dayLong(d.date))} · ${d.stops.length} tappe</small></span>
      <span class="chev">${ICON.chev}</span>
    </button>
    <div class="day-b" id="day-${i}"${open ? '' : ' hidden'}>
      <ol class="tl">${d.stops.map(s => `
        <li>
          <a class="tl-stop" href="#/tappa/${esc(s.id)}">
            <span class="tl-time">${esc(s.time.start)}<small>${esc(s.time.end || '')}</small></span>
            <span class="tl-dot"></span>
            <span class="tl-body">
              <b>${esc(s.name)}</b>
              ${s.town ? `<small>${esc(s.town)}</small>` : ''}
              ${s.summary ? `<span class="tl-sum">${txt(s.summary)}</span>` : ''}
              <span class="chips">${bookingChip(s)}</span>
            </span>
          </a>
          ${s.planB ? `<p class="tl-planb">${ICON.umbrella}<span><b>Piano B:</b> ${esc(s.planB.name)}${s.planB.summary ? `. ${txt(s.planB.summary)}` : ''}</span></p>` : ''}
          ${s.legToNext ? (s.legToNext.mapsUrl
            ? `<a class="tl-leg" href="${esc(s.legToNext.mapsUrl)}" target="_blank" rel="noopener">${legLine(s.legToNext)}<em>Indicazioni</em></a>`
            : `<p class="tl-leg">${legLine(s.legToNext)}</p>`) : ''}
        </li>`).join('')}
      </ol>
      ${d.tips?.length ? `<div class="tips"><h4>Consigli del giorno</h4><ul>${d.tips.map(t => `<li>${withPhones(t)}</li>`).join('')}</ul></div>` : ''}
    </div>
  </article>`;
}

function legsPanel(trip) {
  return trip.days.map(d => {
    const legs = d.stops.filter(s => s.legToNext).map(s => ({ from: s, to: d.stops[s.index + 1], leg: s.legToNext }));
    if (!legs.length) return '';
    return `<h3 class="grp serif">Giorno ${d.n} · ${esc(dayShort(d.date))}</h3>
      <ul class="legs">${legs.map(({ from, to, leg }) => `
        <li>
          <p class="legs-mode">${legLine(leg)}</p>
          <p class="legs-route">${esc(from.name)} <span aria-hidden="true">→</span><span class="sr-only">verso</span> ${esc(to?.name || '')}</p>
          ${leg.note ? `<p class="legs-note">${txt(leg.note)}</p>` : ''}
          ${leg.mapsUrl ? `<a class="btn-sm" href="${esc(leg.mapsUrl)}" target="_blank" rel="noopener">${ICON.ext}Indicazioni</a>` : ''}
        </li>`).join('')}
      </ul>`;
  }).join('');
}

function stayPanel(trip) {
  const b = trip.base;
  if (!b?.name) return '<p class="empty">Nessun alloggio indicato nel programma.</p>';
  return `
    <div class="stay">
      <div class="stay-ic">${ICON.home}</div>
      <div><small>Base del viaggio</small><b class="serif">${esc(b.name)}</b></div>
    </div>
    ${b.lat != null ? `<div class="map map-sm" id="stay-map"></div>
    <a class="btn-sm" href="${mapsSearch(`${b.lat},${b.lng}`)}" target="_blank" rel="noopener">${ICON.ext}Apri in Maps</a>` : ''}`;
}

function tipsPanel(trip) {
  const contacts = new Map();
  allStops(trip).forEach(s => (s.booking?.notes || '').match(PHONE)?.forEach(p => {
    if (!contacts.has(p)) contacts.set(p, s);
  }));
  return trip.days.filter(d => d.tips?.length).map(d => `
    <h3 class="grp serif">Giorno ${d.n} · ${esc(dayShort(d.date))}</h3>
    <ul class="tip-list">${d.tips.map(t => `<li>${withPhones(t)}</li>`).join('')}</ul>`).join('') +
    (contacts.size ? `<h3 class="grp serif">Contatti dalle note</h3>
    <ul class="contacts">${[...contacts].map(([p, s]) => `
      <li><a href="tel:${p.replace(/[\s.]/g, '')}">${ICON.phone}<span><b>${esc(s.name)}</b><small>${esc(p)}</small></span></a></li>`).join('')}
    </ul>` : '');
}

// Livelli della mappa: tutti i giorni o uno solo
function mapLayers(trip, dayIdx) {
  const days = dayIdx == null ? trip.days : [trip.days[dayIdx]];
  const markers = days.flatMap(d => d.stops.filter(s => s.lat != null).map((s, j) => ({
    lat: s.lat, lng: s.lng, label: dayIdx == null ? d.n : j + 1, title: esc(s.name), href: `#/tappa/${esc(s.id)}`,
  })));
  if (trip.base?.lat != null) markers.unshift({ lat: trip.base.lat, lng: trip.base.lng, kind: 'base', label: '', title: esc(trip.base.name) });
  const paths = days.flatMap(d => d.stops.filter(s => s.legToNext?.path?.length).map(s => ({ mode: s.legToNext.mode, points: s.legToNext.path })));
  let fit;
  if (dayIdx == null && trip.map) fit = [...(trip.map.coast || []), ...(trip.map.labels || []).map(l => [l.lat, l.lng])];
  else fit = [...markers.filter(m => m.kind !== 'base').map(m => [m.lat, m.lng]), ...paths.flatMap(p => p.points)];
  return { markers, paths, fit };
}

export function render(trip, r) {
  if (openDay == null) openDay = defaultDay(trip);
  const tab = TABS.some(t => t[0] === r.query.tab) ? r.query.tab : 'itinerario';
  const st = stats(trip);
  const big = r.query.vista === 'mappa';
  const nights = daysBetween(trip.dates.start, trip.dates.end);
  const first = places(trip)[0];
  return `
  <div class="view itin">
    <header class="itin-h">
      <div>
        <p class="eyebrow">Programma</p>
        <h1 class="serif">${esc(trip.title)}</h1>
        <p class="meta">${trip.days.length} giorni · ${nights} notti · ${esc(dateRange(trip.dates.start, trip.dates.end))}</p>
      </div>
      ${first ? `<div class="itin-thumb ill">${illus(illusKey(first))}</div>` : ''}
    </header>

    <section class="block">
      <div class="map${big ? ' map-big' : ''}" id="route-map" aria-label="Mappa del percorso"></div>
      <div class="map-days" role="group" aria-label="Giorno sulla mappa">
        <button type="button" class="on" data-map-day="">Tutti</button>
        ${trip.days.map((d, i) => `<button type="button" data-map-day="${i}">G${d.n}</button>`).join('')}
      </div>
    </section>

    <section class="block">
      <div class="route-card">
        ${st.towns.length ? `<p class="route-towns">${ICON.pin}<span>${st.towns.map(esc).join(' · ')}</span></p>` : ''}
        <dl class="stats">
          <div><dt>Giorni</dt><dd>${st.days}</dd></div>
          <div><dt>Tappe</dt><dd>${st.stops}</dd></div>
          ${st.driveKm ? `<div><dt>In auto</dt><dd>${st.driveKm} km</dd></div>` : ''}
          ${st.driveMin ? `<div><dt>Di guida</dt><dd>${duration(st.driveMin)}</dd></div>` : ''}
        </dl>
        ${st.driveKm ? '<p class="route-note">Km e guida sommano le tratte tra le tappe presenti nel programma.</p>' : ''}
      </div>
    </section>

    <section class="block">
      <div class="tabs" role="tablist">${TABS.map(([k, l]) =>
        `<button type="button" role="tab" id="tab-${k}" aria-controls="panel-${k}" aria-selected="${k === tab}" data-tab="${k}">${l}</button>`).join('')}
      </div>
      <div class="panel" id="panel-itinerario" role="tabpanel" aria-labelledby="tab-itinerario"${tab === 'itinerario' ? '' : ' hidden'}>${trip.days.map(dayCard).join('')}</div>
      <div class="panel" id="panel-spostamenti" role="tabpanel" aria-labelledby="tab-spostamenti"${tab === 'spostamenti' ? '' : ' hidden'}>${legsPanel(trip)}</div>
      <div class="panel" id="panel-dormire" role="tabpanel" aria-labelledby="tab-dormire"${tab === 'dormire' ? '' : ' hidden'}>${stayPanel(trip)}</div>
      <div class="panel" id="panel-consigli" role="tabpanel" aria-labelledby="tab-consigli"${tab === 'consigli' ? '' : ' hidden'}>${tipsPanel(trip)}</div>
    </section>
  </div>`;
}

export function mount(root, trip, r) {
  const map = mountMap(root.querySelector('#route-map'), mapLayers(trip, null));
  if (r.query.vista === 'mappa') root.querySelector('#route-map').scrollIntoView({ block: 'start' });

  root.querySelector('.map-days').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    root.querySelectorAll('.map-days button').forEach(x => x.classList.toggle('on', x === b));
    map.update(mapLayers(trip, b.dataset.mapDay === '' ? null : +b.dataset.mapDay));
  });

  let stayMap = null;
  const showStayMap = () => {
    const el = root.querySelector('#stay-map');
    if (el && !stayMap && !el.closest('[hidden]')) {
      const b = trip.base;
      stayMap = mountMap(el, { markers: [{ lat: b.lat, lng: b.lng, kind: 'base', label: '', title: esc(b.name) }], paths: [], fit: [[b.lat - .006, b.lng - .01], [b.lat + .006, b.lng + .01]] });
    }
  };
  showStayMap();

  root.querySelector('.tabs').addEventListener('click', e => {
    const b = e.target.closest('[data-tab]');
    if (!b) return;
    root.querySelectorAll('.tabs [data-tab]').forEach(x => x.setAttribute('aria-selected', x === b));
    root.querySelectorAll('.panel').forEach(p => { p.hidden = p.id !== `panel-${b.dataset.tab}`; });
    history.replaceState(null, '', `#/programma${b.dataset.tab === 'itinerario' ? '' : `?tab=${b.dataset.tab}`}`);
    showStayMap();
  });

  root.querySelector('#panel-itinerario').addEventListener('click', e => {
    const h = e.target.closest('.day-h');
    if (!h) return;
    const i = +h.closest('.day').dataset.day;
    openDay = openDay === i ? -1 : i;
    root.querySelectorAll('.day').forEach(d => {
      const on = +d.dataset.day === openDay;
      d.classList.toggle('open', on);
      d.querySelector('.day-h').setAttribute('aria-expanded', on);
      d.querySelector('.day-b').hidden = !on;
    });
    if (openDay === i) h.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
}
