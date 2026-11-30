// Genera icone PWA e manifest da assets/icon-src/icon.png (PNG a sfondo trasparente), css/tokens.css e data/trip.json.
// Uso: node scripts/icons.mjs   (nessuna dipendenza: PNG letti e scritti con zlib di Node)
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { deflateSync, inflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const tokens = readFileSync(root + 'css/tokens.css', 'utf8').split('[data-tone')[0];
const token = name => tokens.match(new RegExp(`${name}:\\s*(#[0-9A-Fa-f]{6})`))[1];
const trip = JSON.parse(readFileSync(root + 'data/trip.json', 'utf8'));
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

// Legge un PNG RGBA 8 bit non interlacciato
function readPng(file) {
  const b = readFileSync(file), idat = [];
  let o = 8, w, h;
  while (o < b.length) {
    const len = b.readUInt32BE(o), type = b.toString('ascii', o + 4, o + 8), d = b.subarray(o + 8, o + 8 + len);
    if (type === 'IHDR') {
      w = d.readUInt32BE(0); h = d.readUInt32BE(4);
      if (d[8] !== 8 || d[9] !== 6 || d[12]) throw new Error(file + ': serve un PNG RGBA 8 bit non interlacciato');
    }
    if (type === 'IDAT') idat.push(d);
    o += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat)), stride = w * 4, px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x], a = x >= 4 ? px[y * stride + x - 4] : 0;
      const u = y ? px[(y - 1) * stride + x] : 0, c = x >= 4 && y ? px[(y - 1) * stride + x - 4] : 0;
      let p = v;
      if (f === 1) p = v + a;
      else if (f === 2) p = v + u;
      else if (f === 3) p = v + ((a + u) >> 1);
      else if (f === 4) { const q = a + u - c, pa = Math.abs(q - a), pb = Math.abs(q - u), pc = Math.abs(q - c); p = v + (pa <= pb && pa <= pc ? a : pb <= pc ? u : c); }
      px[y * stride + x] = p & 255;
    }
  }
  return { w, h, px };
}

const src = readPng(root + 'assets/icon-src/icon.png');
// Riquadro del disegno: pixel con alfa sopra la metà (scarta aloni e rumore del fondo)
let x0 = src.w, y0 = src.h, x1 = 0, y1 = 0;
for (let i = 0; i < src.w * src.h; i++) if (src.px[i * 4 + 3] > 128) {
  const x = i % src.w, y = (i / src.w) | 0;
  x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
}
const box = { cx: (x0 + x1 + 1) / 2, cy: (y0 + y1 + 1) / 2, side: Math.max(x1 - x0, y1 - y0) + 1 };

// Icona quadrata: il lato lungo del disegno occupa `fill` del lato; sotto, un fondo pieno o trasparente.
// Riduzione per media d'area con alfa premoltiplicato; alfa quasi pieno portato a pieno.
function render(size, fill, bg) {
  const scale = box.side / (size * fill), out = Buffer.alloc(size * size * 4), back = bg && rgb(bg);
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const sx0 = box.cx + (px - size / 2) * scale, sy0 = box.cy + (py - size / 2) * scale;
    let r = 0, g = 0, b = 0, a = 0, n = 0;
    for (let y = Math.floor(sy0); y < Math.ceil(sy0 + scale); y++) for (let x = Math.floor(sx0); x < Math.ceil(sx0 + scale); x++) {
      n++;
      if (x < 0 || y < 0 || x >= src.w || y >= src.h) continue;
      const i = (y * src.w + x) * 4, al = src.px[i + 3] >= 250 ? 1 : src.px[i + 3] / 255;
      r += src.px[i] * al; g += src.px[i + 1] * al; b += src.px[i + 2] * al; a += al;
    }
    const o = (py * size + px) * 4, cov = n ? a / n : 0;
    if (back) {
      // composizione sul fondo pieno
      for (let k = 0; k < 3; k++) out[o + k] = Math.round((a ? [r, g, b][k] / a : 0) * cov + back[k] * (1 - cov));
      out[o + 3] = 255;
    } else {
      if (a) { out[o] = Math.round(r / a); out[o + 1] = Math.round(g / a); out[o + 2] = Math.round(b / a); }
      out[o + 3] = Math.round(255 * cov);
    }
  }
  return png(size, out);
}

function png(size, rgba) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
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
rmSync(root + 'icons/icon.svg', { force: true });
const cream = token('--bg');
// Favicon e icone "any": trasparenti. Maskable (Android) e Apple: fondo crema, disegno dentro la zona sicura.
writeFileSync(root + 'icons/favicon-32.png', render(32, 0.96));
writeFileSync(root + 'icons/icon-192.png', render(192, 0.86));
writeFileSync(root + 'icons/icon-512.png', render(512, 0.86));
writeFileSync(root + 'icons/icon-maskable-512.png', render(512, 0.6, cream));
writeFileSync(root + 'icons/apple-touch-icon.png', render(180, 0.72, cream));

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
console.log('Icone generate da assets/icon-src/icon.png, manifest da tokens.css e trip.json');
