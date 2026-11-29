// Visualizzatore di tile OpenStreetMap senza librerie: proiezione Web Mercator,
// trascinamento, pulsanti + e -, doppio tocco. Tracciati e tappe sono disegnati sopra
// e restano visibili anche offline, quando i riquadri non in cache non si caricano.

const TILE = 256;
const TILE_URL = (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
const MIN_Z = 4, MAX_Z = 17;

const project = (lat, lng, z) => {
  const s = TILE * 2 ** z;
  const sin = Math.sin(lat * Math.PI / 180);
  return [(lng + 180) / 360 * s, (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * s];
};

export function mountMap(el, layers) {
  el.classList.add('osm');
  el.innerHTML = `
    <div class="osm-pan"><div class="osm-tiles"></div><svg class="osm-lines" aria-hidden="true"></svg><div class="osm-marks"></div></div>
    <div class="osm-zoom"><button type="button" data-z="1" aria-label="Avvicina">+</button><button type="button" data-z="-1" aria-label="Allontana">&minus;</button></div>
    <a class="osm-attr" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">&copy; OpenStreetMap</a>`;
  const pan = el.querySelector('.osm-pan'), tiles = el.querySelector('.osm-tiles');
  const lines = el.querySelector('.osm-lines'), marks = el.querySelector('.osm-marks');
  let z = 10, cx = 0, cy = 0, data = layers;

  function fit(points) {
    if (!points.length) return;
    const w = el.clientWidth - 48, h = el.clientHeight - 56;
    for (z = MAX_Z - 2; z > MIN_Z; z--) {
      const xy = points.map(([la, ln]) => project(la, ln, z));
      const xs = xy.map(p => p[0]), ys = xy.map(p => p[1]);
      if (Math.max(...xs) - Math.min(...xs) <= w && Math.max(...ys) - Math.min(...ys) <= h) break;
    }
    const xy = points.map(([la, ln]) => project(la, ln, z));
    const xs = xy.map(p => p[0]), ys = xy.map(p => p[1]);
    cx = (Math.max(...xs) + Math.min(...xs)) / 2;
    cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  }

  function render() {
    const w = el.clientWidth, h = el.clientHeight, ox = cx - w / 2, oy = cy - h / 2, n = 2 ** z;
    let html = '';
    for (let ty = Math.floor(oy / TILE); ty <= Math.floor((oy + h) / TILE); ty++) {
      if (ty < 0 || ty >= n) continue;
      for (let tx = Math.floor(ox / TILE); tx <= Math.floor((ox + w) / TILE); tx++) {
        html += `<img alt="" draggable="false" src="${TILE_URL(z, ((tx % n) + n) % n, ty)}" style="left:${tx * TILE - ox}px;top:${ty * TILE - oy}px">`;
      }
    }
    tiles.innerHTML = html;
    tiles.querySelectorAll('img').forEach(img => {
      img.onload = () => img.classList.add('ok');
      img.onerror = () => img.remove();
    });
    const pt = ([la, ln]) => { const [x, y] = project(la, ln, z); return [x - ox, y - oy]; };
    lines.setAttribute('viewBox', `0 0 ${w} ${h}`);
    lines.innerHTML = (data.paths || []).map(p =>
      `<polyline class="${p.mode === 'walk' ? 'walk' : 'drive'}" points="${p.points.map(q => pt(q).map(v => v.toFixed(1)).join(',')).join(' ')}"/>`).join('');
    marks.innerHTML = (data.markers || []).map(m => {
      const [x, y] = pt([m.lat, m.lng]);
      return `<${m.href ? `a href="${m.href}"` : 'span'} class="mk mk-${m.kind || 'stop'}" style="transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px)" title="${m.title || ''}"><i>${m.label ?? ''}</i></${m.href ? 'a' : 'span'}>`;
    }).join('');
  }

  function zoomAt(dz, px = el.clientWidth / 2, py = el.clientHeight / 2) {
    const nz = Math.max(MIN_Z, Math.min(MAX_Z, z + dz));
    if (nz === z) return;
    const f = 2 ** (nz - z), w = el.clientWidth, h = el.clientHeight;
    const wx = cx - w / 2 + px, wy = cy - h / 2 + py;
    cx = wx * f - px + w / 2; cy = wy * f - py + h / 2; z = nz;
    render();
  }

  // Trascinamento con pointer events
  let drag = null;
  el.addEventListener('pointerdown', e => {
    if (e.target.closest('button, a')) return;
    drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', e => {
    if (!drag) return;
    drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y;
    pan.style.transform = `translate(${drag.dx}px,${drag.dy}px)`;
  });
  const end = () => {
    if (!drag) return;
    cx -= drag.dx; cy -= drag.dy; drag = null;
    pan.style.transform = '';
    render();
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('dblclick', e => {
    const r = el.getBoundingClientRect();
    zoomAt(1, e.clientX - r.left, e.clientY - r.top);
  });
  el.querySelector('.osm-zoom').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) zoomAt(+b.dataset.z);
  });

  function update(next) {
    data = next;
    fit(next.fit);
    render();
  }
  update(layers);
  return { update };
}
