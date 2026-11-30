// Service worker: l'app funziona offline dopo il primo accesso.
// - App e asset: subito dalla cache, aggiornati in background (alla prossima apertura c'è la versione nuova).
// - data/ e content.json: prima la rete, poi la cache. Un cambio in data/ arriva appena c'è connessione.
// - Riquadri OSM: cache dei soli riquadri già visti, senza scaricare zone in anticipo.
// - Meteo: solo rete; l'ultima previsione la conserva l'app in localStorage.

const VERSION = 'v2';
const APP = `app-${VERSION}`;
const TILES = 'tiles';
const MAX_TILES = 600;

const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './content.json',
  './data/trip.json',
  './css/tokens.css',
  './css/app.css',
  './js/app.js',
  './js/data.js',
  './js/time.js',
  './js/store.js',
  './js/photos.js',
  './js/icons.js',
  './js/illustrations.js',
  './js/map.js',
  './js/weather.js',
  './js/views/home.js',
  './js/views/itinerary.js',
  './js/views/stop.js',
  './js/views/today.js',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
];

const EMPTY_TILE = '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"/>';

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(APP);
    await cache.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' })));
    // File facoltativi elencati in content.json (tema, KB, foto)
    try {
      const content = await (await fetch('./content.json', { cache: 'reload' })).json();
      const extra = [content.theme, ...(content.kb || []).map(f => `./kb/${f}`), ...(content.photos || []).map(f => `./assets/photos/${f}`)].filter(Boolean);
      await cache.addAll(extra);
    } catch { /* niente extra */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== APP && k !== TILES) await caches.delete(k);
    await self.clients.claim();
  })());
});

async function networkFirst(req) {
  const cache = await caches.open(APP);
  try {
    const res = await fetch(req, { cache: 'no-cache' });
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch {
    return (await cache.match(req, { ignoreSearch: true })) || Response.error();
  }
}

async function staleWhileRevalidate(req, event) {
  const cache = await caches.open(APP);
  const hit = await cache.match(req, { ignoreSearch: true });
  const update = fetch(req).then(res => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
  if (hit) { event.waitUntil(update); return hit; }
  return (await update) || (req.mode === 'navigate' ? cache.match('./index.html') : Response.error());
}

async function tile(req) {
  const cache = await caches.open(TILES);
  const hit = await cache.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req.url, { mode: 'cors', credentials: 'omit' });
    if (res.ok) {
      await cache.put(req, res.clone());
      const keys = await cache.keys();
      for (const k of keys.slice(0, Math.max(0, keys.length - MAX_TILES))) await cache.delete(k);
    }
    return res;
  } catch {
    return new Response(EMPTY_TILE, { headers: { 'Content-Type': 'image/svg+xml' } });
  }
}

async function weather(req) {
  try { return await fetch(req); } catch {
    return new Response('{}', { headers: { 'Content-Type': 'application/json' } });
  }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'tile.openstreetmap.org') return e.respondWith(tile(req));
  if (url.hostname === 'api.open-meteo.com') return e.respondWith(weather(req));
  if (url.origin !== location.origin) return;
  const path = url.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (path.startsWith('data/') || path === 'content.json') return e.respondWith(networkFirst(req));
  if (req.mode === 'navigate') return e.respondWith(staleWhileRevalidate(new Request('./index.html'), e));
  e.respondWith(staleWhileRevalidate(req, e));
});
