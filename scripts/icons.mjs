// Genera icone PWA e manifest a partire dai token di css/tokens.css e da data/trip.json.
// Uso: node scripts/icons.mjs   (nessuna dipendenza: PNG scritti con zlib di Node)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const tokens = readFileSync(root + 'css/tokens.css', 'utf8').split('[data-tone')[0];
const token = name => tokens.match(new RegExp(`${name}:\\s*(#[0-9A-Fa-f]{6})`))[1];
const trip = JSON.parse(readFileSync(root + 'data/trip.json', 'utf8'));

const C = { bg: token('--primary'), sea: token('--i-sea1'), sea2: token('--i-sea2'), sphere: token('--i-bronze'), shine: token('--i-candle'), sand: token('--i-sand') };
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

// Disegno in coordinate 0..1: fondo, mare, sabbia, sfera con riflesso
function shade(x, y, rounded) {
  if (rounded) {
    const r = 0.22, dx = Math.max(r - x, x - (1 - r), 0), dy = Math.max(r - y, y - (1 - r), 0);
    if (dx * dx + dy * dy > r * r) return null;
  }
  const inSphere = (x - 0.5) ** 2 + (y - 0.45) ** 2 < 0.2 ** 2;
  if (inSphere) {
    const hl = (x - 0.43) ** 2 + (y - 0.37) ** 2 < 0.055 ** 2;
    return hl ? C.shine : C.sphere;
  }
  if (y > 0.8) return C.sand;
  if (y > 0.6) return y > 0.7 ? C.sea2 : C.sea;
  return C.bg;
}

function png(size, rounded) {
  const ss = 4, raw = Buffer.alloc((size * 4 + 1) * size);
  for (let py = 0; py < size; py++) {
    raw[py * (size * 4 + 1)] = 0;
    for (let px = 0; px < size; px++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < ss; sy++) for (let sx = 0; sx < ss; sx++) {
        const c = shade((px + (sx + 0.5) / ss) / size, (py + (sy + 0.5) / ss) / size, rounded);
        if (!c) continue;
        const [cr, cg, cb] = rgb(c); r += cr; g += cg; b += cb; a++;
      }
      const o = py * (size * 4 + 1) + 1 + px * 4, n = ss * ss;
      raw[o] = a ? r / a : 0; raw[o + 1] = a ? g / a : 0; raw[o + 2] = a ? b / a : 0; raw[o + 3] = Math.round(255 * a / n);
    }
  }
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = buf => { let c = 0xFFFFFFFF; for (const x of buf) c = crcTable[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

mkdirSync(root + 'icons', { recursive: true });
writeFileSync(root + 'icons/icon-192.png', png(192, true));
writeFileSync(root + 'icons/icon-512.png', png(512, true));
writeFileSync(root + 'icons/icon-maskable-512.png', png(512, false));
writeFileSync(root + 'icons/apple-touch-icon.png', png(180, false));
writeFileSync(root + 'icons/icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<defs><clipPath id="r"><rect width="100" height="100" rx="22"/></clipPath></defs>
<g clip-path="url(#r)"><rect width="100" height="100" fill="${C.bg}"/><rect y="60" width="100" height="10" fill="${C.sea}"/><rect y="70" width="100" height="10" fill="${C.sea2}"/><rect y="80" width="100" height="20" fill="${C.sand}"/>
<circle cx="50" cy="45" r="20" fill="${C.sphere}"/><circle cx="43" cy="37" r="5.5" fill="${C.shine}"/></g></svg>
`);

const manifest = {
  name: trip.title + (trip.subtitle ? ` · ${trip.subtitle}` : ''),
  short_name: trip.title,
  lang: 'it',
  start_url: './',
  scope: './',
  display: 'standalone',
  orientation: 'portrait',
  background_color: token('--bg'),
  theme_color: token('--primary'),
  icons: [
    { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};
writeFileSync(root + 'manifest.webmanifest', JSON.stringify(manifest, null, 2) + '\n');
console.log('Icone e manifest generati da tokens.css e trip.json');
