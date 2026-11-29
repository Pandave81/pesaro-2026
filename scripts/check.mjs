// Controlli di progetto. Uso: node scripts/check.mjs  (esce con 1 se qualcosa non va)
// 1. trip.json valido e coerente
// 2. ogni file referenziato dall'app è nella precache del service worker (ed esiste)
// 3. nessun colore o font fuori da css/tokens.css (previews/ esclusa)
// 4. nessun pattern vietato da CLAUDE.md nei testi dell'interfaccia
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, dirname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = f => readFileSync(join(root, f), 'utf8');
const errors = [], warnings = [];
const fail = (area, msg) => errors.push(`[${area}] ${msg}`);
const warn = (area, msg) => warnings.push(`[${area}] ${msg}`);

function walk(dir, out = []) {
  for (const name of readdirSync(join(root, dir))) {
    const p = posix.join(dir, name);
    if (statSync(join(root, p)).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

// ---------- 1. trip.json ----------
let trip;
try {
  trip = JSON.parse(read('data/trip.json'));
} catch (e) {
  fail('trip', `data/trip.json non è JSON valido: ${e.message}`);
}
if (trip) {
  const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const isTime = t => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
  if (!trip.dates?.start || !trip.dates?.end) fail('trip', 'mancano dates.start o dates.end');
  if (!Array.isArray(trip.days) || !trip.days.length) fail('trip', 'nessun giorno in days');
  const ids = new Set();
  (trip.days || []).forEach((d, i) => {
    const where = `giorno ${i + 1}${d.date ? ` (${d.date})` : ''}`;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date || '')) fail('trip', `${where}: data mancante o non valida`);
    else if (trip.dates && (d.date < trip.dates.start || d.date > trip.dates.end)) fail('trip', `${where}: data fuori da ${trip.dates.start}..${trip.dates.end}`);
    if (!Array.isArray(d.stops) || !d.stops.length) { fail('trip', `${where}: nessuna tappa`); return; }
    d.stops.forEach((s, j) => {
      const sw = `${where}, tappa ${j + 1}${s.name ? ` "${s.name}"` : ''}`;
      if (!s.id) fail('trip', `${sw}: manca id`);
      else if (ids.has(s.id)) fail('trip', `${sw}: id duplicato ${s.id}`);
      ids.add(s.id);
      if (!s.name) fail('trip', `${sw}: manca il nome`);
      if (!isTime(s.time?.start)) fail('trip', `${sw}: orario di inizio mancante o non valido`);
      if (s.time?.end != null && !isTime(s.time.end)) fail('trip', `${sw}: orario di fine non valido`);
      if (isTime(s.time?.start) && isTime(s.time?.end) && toMin(s.time.end) <= toMin(s.time.start)) fail('trip', `${sw}: fine non successiva all'inizio`);
      const n = d.stops[j + 1];
      if (n && isTime(s.time?.end) && isTime(n.time?.start) && toMin(n.time.start) < toMin(s.time.end))
        fail('trip', `${sw}: si sovrappone a "${n.name}"`);
    });
  });
  // Date in ordine e senza doppioni
  const dates = (trip.days || []).map(d => d.date);
  if (dates.some((d, i) => i && d <= dates[i - 1])) fail('trip', 'giorni non in ordine o con date ripetute');
}

// ---------- 2. precache del service worker ----------
const sw = read('sw.js');
const precache = new Set([...sw.match(/const PRECACHE = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => posix.normalize(m[1].replace(/^\.\//, '')) || '.'));
const norm = (from, ref) => posix.normalize(posix.join(posix.dirname(from), ref.replace(/[?#].*$/, '')));
const referenced = new Map(); // file -> da dove
const addRef = (from, ref) => {
  if (!ref || /^(https?:|data:|mailto:|tel:|#|\/\/)/.test(ref) || ref.includes('${')) return;
  const f = norm(from, ref);
  if (!referenced.has(f)) referenced.set(f, from);
};

const html = read('index.html');
for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) addRef('index.html', m[1]);
const manifest = JSON.parse(read('manifest.webmanifest'));
(manifest.icons || []).forEach(i => addRef('manifest.webmanifest', i.src));

const appFiles = ['index.html', 'sw.js', 'manifest.webmanifest', ...walk('css'), ...walk('js')];
// Segue gli import ES a partire da js/app.js
const seen = new Set();
(function follow(file) {
  if (seen.has(file) || !existsSync(join(root, file))) return;
  seen.add(file);
  const src = read(file);
  for (const m of src.matchAll(/(?:import|export)\s[^'"]*?from\s*'([^']+)'|import\(\s*'([^']+)'\s*\)|^\s*import\s*'([^']+)'/gm)) {
    const f = norm(file, m[1] || m[2] || m[3]);
    if (!referenced.has(f)) referenced.set(f, file);
    follow(f);
  }
  // Risorse caricate a runtime con percorso letterale: fetch('./...'), import.meta, url(...)
  for (const m of src.matchAll(/fetch\(\s*'(\.\/[^']+)'/g)) addRef('index.html', m[1]);
})('js/app.js');
for (const f of walk('css')) for (const m of read(f).matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) if (!m[1].startsWith('#')) addRef(f, m[1]);

for (const [f, from] of referenced) {
  if (!existsSync(join(root, f))) fail('cache', `${f} (referenziato da ${from}) non esiste`);
  if (!precache.has(f)) fail('cache', `${f} (referenziato da ${from}) non è nella PRECACHE di sw.js`);
}
for (const f of precache) if (f !== '.' && !existsSync(join(root, f))) fail('cache', `${f} è nella PRECACHE ma non esiste`);
if (!precache.has('.') && !precache.has('index.html')) fail('cache', 'la pagina iniziale non è in PRECACHE');
for (const f of walk('js')) if (!seen.has(f)) warn('cache', `${f} non è importato da nessun modulo`);

// File facoltativi: content.json deve rispecchiare il disco (il service worker li mette in cache da lì)
const content = JSON.parse(read('content.json'));
const onDisk = {
  theme: existsSync(join(root, 'data/theme.json')) ? './data/theme.json' : null,
  kb: existsSync(join(root, 'kb')) ? readdirSync(join(root, 'kb')).filter(f => f.endsWith('.md')).sort() : [],
  photos: existsSync(join(root, 'assets/photos')) ? readdirSync(join(root, 'assets/photos')).filter(f => /\.(jpe?g|png|webp)$/i.test(f)).sort() : [],
};
if ((content.theme || null) !== onDisk.theme) fail('cache', `content.json theme=${content.theme} ma su disco: ${onDisk.theme}`);
for (const k of ['kb', 'photos'])
  if (JSON.stringify([...(content[k] || [])].sort()) !== JSON.stringify(onDisk[k])) fail('cache', `content.json ${k}=${JSON.stringify(content[k])} ma su disco: ${JSON.stringify(onDisk[k])}`);

// ---------- 3. colori e font solo in tokens.css ----------
// I commenti non sono testo UI; si svuotano tenendo gli a capo, così i numeri di riga restano giusti
const blank = m => m.replace(/[^\n]/g, '');
const stripComments = (src, kind) => kind === 'html'
  ? src.replace(/<!--[\s\S]*?-->/g, blank)
  : src.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
const NAMED = 'white|black|red|green|blue|yellow|orange|purple|pink|gray|grey|brown|navy|teal|maroon|olive|silver|gold|beige|ivory|tan|coral|salmon|crimson|indigo|violet|cyan|magenta|lime|aqua|fuchsia';
const colorChecks = [
  [/(?<![&\w])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b(?![\w-])/g, 'colore esadecimale'],
  [/\b(?:rgba?|hsla?|hwb|lab|lch|oklch|oklab)\(/g, 'funzione colore'],
  [new RegExp(`(?:color|background|fill|stroke|border|shadow|outline)[\\w-]*\\s*:[^;{}"'\`]*\\b(?:${NAMED})\\b`, 'gi'), 'colore con nome'],
  [/font-family\s*:(?!\s*(?:var\(--font-|inherit))/gi, 'font-family fuori dai token'],
  [/(?<![\w-])font\s*:(?!\s*inherit)(?![^;]*var\(--font-)/gi, 'font shorthand senza token'],
];
const lineOf = (src, idx) => src.slice(0, idx).split('\n').length;
for (const f of appFiles.filter(f => f !== 'css/tokens.css' && f !== 'manifest.webmanifest')) {
  const src = stripComments(read(f), f.endsWith('.html') ? 'html' : 'code');
  for (const [re, what] of colorChecks)
    for (const m of src.matchAll(re)) fail('token', `${f}:${lineOf(src, m.index)} ${what}: ${m[0].trim().slice(0, 40)}`);
}
// Manifest e icone sono generati da scripts/icons.mjs: i colori devono coincidere con i token
const tokens = read('css/tokens.css');
const tokenVals = new Set([...tokens.matchAll(/#[0-9A-Fa-f]{6}\b/g)].map(m => m[0].toUpperCase()));
for (const k of ['theme_color', 'background_color'])
  if (manifest[k] && !tokenVals.has(manifest[k].toUpperCase())) fail('token', `manifest ${k} ${manifest[k]} non è un token: rigenera con node scripts/icons.mjs`);
for (const m of read('icons/icon.svg').matchAll(/#[0-9A-Fa-f]{6}\b/g))
  if (!tokenVals.has(m[0].toUpperCase())) fail('token', `icons/icon.svg usa ${m[0]} che non è un token: rigenera con node scripts/icons.mjs`);

// ---------- 4. testi dell'interfaccia ----------
const DASHES = String.fromCharCode(0x2013) + String.fromCharCode(0x2014);
const BANNED = [
  [new RegExp(`[${DASHES}]`, 'g'), 'trattino lungo o medio'],
  [/esperienz[ae] indimenticabil[ei]/gi, '"esperienza indimenticabile"'],
  [/gemm[ae] nascost[ae]/gi, '"gemma nascosta"'],
  [/\bimmergiti\b/gi, '"immergiti"'],
  [/lasciati conquistare/gi, '"lasciati conquistare"'],
  [/perfett[oaie] per chi/gi, '"perfetto per chi"'],
  [/\bnon (?:è|e'|sono)\b[^.;:!?<>]{1,60}?,?\s+\bma\b/gi, 'costruzione "non è X ma Y"'],
  [/\b[A-ZÀ-Ý][\wà-ÿ]+\.\s+[A-ZÀ-Ý][\wà-ÿ]+\.\s+[A-ZÀ-Ý][\wà-ÿ]+\./g, 'slogan di tre parole'],
];
// Testi UI: stringhe e markup nei moduli di vista, index.html, manifest
const uiFiles = ['index.html', 'manifest.webmanifest', ...walk('js')];
for (const f of uiFiles) {
  const src = stripComments(read(f), f.endsWith('.html') ? 'html' : 'code');
  for (const [re, what] of BANNED)
    for (const m of src.matchAll(re)) fail('testi', `${f}:${lineOf(src, m.index)} ${what}: "${m[0].slice(0, 50)}"`);
}
// Testi del trip.json: in sola lettura. Il render sostituisce i trattini (clean() in js/data.js);
// gli altri pattern sono segnalati come avviso.
if (trip) {
  const clean = t => t.replace(new RegExp(`\\s*${DASHES[1]}\\s*`, 'g'), ', ').replaceAll(DASHES[0], '-');
  const texts = [];
  const collect = (o, path) => {
    if (typeof o === 'string') texts.push([path, o]);
    else if (Array.isArray(o)) o.forEach((x, i) => collect(x, `${path}[${i}]`));
    else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (!['archetypes', 'memories', 'path', 'mapsUrl', 'maps'].includes(k)) collect(v, path ? `${path}.${k}` : k);
  };
  collect(trip, '');
  for (const [p, t] of texts) for (const [re, what] of BANNED) {
    re.lastIndex = 0;
    if (re.test(clean(t))) warn('testi', `trip.json ${p}: ${what} (dato in sola lettura, mostrato com'è)`);
  }
}

// ---------- esito ----------
const ok = errors.length === 0;
console.log(`trip.json: ${trip ? `${trip.days.length} giorni, ${trip.days.reduce((a, d) => a + (d.stops?.length || 0), 0)} tappe` : 'non leggibile'}`);
console.log(`File referenziati controllati: ${referenced.size} · in PRECACHE: ${precache.size}`);
console.log(`File controllati per colori e font: ${appFiles.length - 2} · per i testi: ${uiFiles.length}`);
for (const w of warnings) console.log('AVVISO ' + w);
for (const e of errors) console.log('ERRORE ' + e);
console.log(ok ? 'OK: tutti i controlli superati' : `${errors.length} errori`);
process.exit(ok ? 0 : 1);
