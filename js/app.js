import { loadTrip, loadContent, applyTheme } from './data.js';
import { setTrip } from './store.js';
import { setPhotos } from './photos.js';
import { filters } from './illustrations.js';
import { ICON } from './icons.js';
import * as home from './views/home.js';
import * as programma from './views/itinerary.js';
import * as tappa from './views/stop.js';
import * as oggi from './views/today.js';

const app = document.getElementById('app');
const views = { home, programma, tappa, oggi };
let inAppNavs = 0;
let trip;

// #/programma?tab=consigli -> { name: 'programma', param: undefined, query: {tab:'consigli'} }
function parseHash() {
  const [path, qs] = (location.hash.slice(1) || '/').split('?');
  const [, name = '', param] = path.split('/');
  return { name: name || 'home', param, query: Object.fromEntries(new URLSearchParams(qs || '')) };
}

const TABS = [
  { name: 'home', label: 'Home', icon: ICON.home, href: '#/' },
  { name: 'programma', label: 'Programma', icon: ICON.list, href: '#/programma' },
  { name: 'oggi', label: 'Oggi', icon: ICON.today, href: '#/oggi' },
];

function tabbar(active) {
  const current = active === 'tappa' ? 'programma' : active;
  return `<nav class="tabbar" aria-label="Sezioni">${TABS.map(t =>
    `<a href="${t.href}"${t.name === current ? ' aria-current="page"' : ''}>${t.icon}${t.label}</a>`).join('')}</nav>`;
}

function route() {
  const r = parseHash();
  const view = views[r.name];
  const body = view
    ? view.render(trip, r)
    : `<div class="view msg"><p>Questa sezione arriva nei prossimi passi.</p></div>`;
  app.innerHTML = body + tabbar(r.name);
  view?.mount?.(app, trip, r);
  window.scrollTo(0, 0);
}

// Link esterni senza rete: avviso invece di una pagina d'errore. Tasto indietro: storia dell'app.
function onClick(e) {
  const a = e.target.closest('a');
  if (!a) return;
  if (a.classList.contains('back') && inAppNavs > 0) { e.preventDefault(); history.back(); return; }
  if (/^https?:/.test(a.getAttribute('href') || '') && !navigator.onLine) {
    e.preventDefault();
    toast('Serve la connessione per aprire questo link.');
  }
}

function toast(msg) {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = msg;
  document.body.append(el);
  setTimeout(() => document.querySelector('.toast')?.remove(), 2600);
}

async function start() {
  // Colore della barra di sistema dal token, non scritto a mano
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
  document.body.insertAdjacentHTML('afterbegin', filters);
  try {
    const content = await loadContent();
    await applyTheme(content);
    setPhotos(content.photos);
    trip = await loadTrip();
    setTrip(trip.slug);
    document.title = trip.title;
  } catch {
    app.innerHTML = '<div class="msg"><p>Il programma non si è caricato. Riapri l\'app con la connessione attiva.</p></div>';
    return;
  }
  addEventListener('hashchange', () => { inAppNavs++; route(); });
  document.addEventListener('click', onClick);
  route();
}

start();
