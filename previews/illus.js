// Illustrazioni SVG in stile acquerello, condivise dalle tre varianti.
// I colori arrivano da classi CSS (w-*) che ogni variante lega alla propria palette.
(function () {
  const defs = `
  <svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <defs>
      <filter id="wc" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/>
        <feGaussianBlur in="d" stdDeviation="0.6" result="b"/>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="grain"/>
        <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.5 1.3" result="g"/>
        <feComposite in="b" in2="g" operator="in"/>
      </filter>
      <filter id="wc-soft" x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="11" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="12" result="d"/>
        <feGaussianBlur in="d" stdDeviation="2.2"/>
      </filter>
      <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation="3"/>
      </filter>
    </defs>
  </svg>`;

  const pine = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><rect class="w-trunk" x="-1.2" y="-4" width="2.4" height="14" rx="1"/><ellipse class="w-leaf" cx="0" cy="-10" rx="11" ry="6" opacity=".9"/><ellipse class="w-leaf2" cx="3" cy="-12" rx="7" ry="4" opacity=".8"/></g>`;

  const ILLUS = {
    // Home: lungomare con la Palla, il colle San Bartolo e il mare d'inverno
    hero: `
    <svg viewBox="0 0 390 300" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Il lungomare di Pesaro con la Sfera Grande e il colle San Bartolo">
      <defs>
        <linearGradient id="h-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="w-sky1s"/><stop offset="1" class="w-sky2s"/></linearGradient>
        <linearGradient id="h-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="w-sea1s"/><stop offset="1" class="w-sea2s"/></linearGradient>
      </defs>
      <rect width="390" height="300" fill="url(#h-sky)"/>
      <g filter="url(#wc-soft)" opacity=".55">
        <ellipse class="w-cloud" cx="90" cy="60" rx="70" ry="14"/>
        <ellipse class="w-cloud" cx="300" cy="40" rx="60" ry="10"/>
        <circle class="w-sun" cx="300" cy="120" r="26"/>
      </g>
      <g filter="url(#wc)">
        <path class="w-hill2" d="M-10 190 C 40 120, 110 100, 170 140 S 260 170, 300 168 L 300 200 L -10 200 Z" opacity=".75"/>
        <path class="w-hill" d="M-10 200 C 30 150, 80 135, 130 160 S 200 188, 240 190 L 240 205 L -10 205 Z" opacity=".85"/>
        ${pine(40, 168, .9)}${pine(62, 160, .7)}${pine(98, 158, .8)}
      </g>
      <g filter="url(#wc)">
        <rect y="196" width="390" height="104" fill="url(#h-sea)"/>
        <path class="w-sea-line" d="M200 214 q 20 -3 40 0 t 40 0 M260 232 q 20 -3 40 0 t 40 0 M20 250 q 20 -3 40 0 t 40 0" fill="none" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>
        <path class="w-sand" d="M-10 262 C 90 250, 220 252, 400 244 L 400 300 L -10 300 Z"/>
      </g>
      <g filter="url(#wc)">
        <ellipse class="w-water" cx="250" cy="270" rx="58" ry="9"/>
        <rect class="w-stone" x="238" y="252" width="24" height="16" rx="2"/>
        <circle class="w-bronze" cx="250" cy="226" r="28"/>
        <path class="w-bronze2" d="M228 214 q 10 8 6 20 q 10 -4 14 6 q 4 -12 16 -8 q -4 -8 6 -16" fill="none" stroke-width="3" stroke-linecap="round"/>
        <path class="w-shine" d="M236 210 a 22 22 0 0 1 18 -10" fill="none" stroke-width="3" stroke-linecap="round" opacity=".6"/>
      </g>
      <g filter="url(#wc)">
        <path class="w-sail" d="M150 222 l 0 -24 l 14 22 Z"/><path class="w-boat" d="M140 224 h 30 l -4 5 h -22 Z"/>
      </g>
      <g class="w-bird" fill="none" stroke-width="1.6" stroke-linecap="round">
        <path d="M196 150 q 5 -5 10 0 q 5 -5 10 0"/><path d="M224 138 q 4 -4 8 0 q 4 -4 8 0"/>
      </g>
      <g opacity=".85">${[30, 70, 110, 150, 330, 370].map(x => `<circle class="w-light" cx="${x}" cy="258" r="2.2"/><circle class="w-light" cx="${x}" cy="258" r="6" filter="url(#glow)" opacity=".7"/>`).join('')}</g>
    </svg>`,

    sfera: `
    <svg viewBox="0 0 160 120" role="img" aria-label="La Sfera Grande">
      <rect class="w-bg" width="160" height="120"/>
      <g filter="url(#wc)">
        <rect class="w-sea" y="70" width="160" height="50" opacity=".8"/>
        <ellipse class="w-water" cx="80" cy="96" rx="52" ry="9"/>
        <circle class="w-bronze" cx="80" cy="56" r="30"/>
        <path class="w-bronze2" d="M58 44 q 12 8 8 22 q 12 -6 16 6 q 4 -14 18 -10 q -6 -8 6 -18" fill="none" stroke-width="3.4" stroke-linecap="round"/>
        <path class="w-shine" d="M64 40 a 24 24 0 0 1 20 -10" fill="none" stroke-width="3" stroke-linecap="round" opacity=".6"/>
      </g>
    </svg>`,

    rocca: `
    <svg viewBox="0 0 160 120" role="img" aria-label="Una fortezza con torri cilindriche">
      <rect class="w-bg" width="160" height="120"/>
      <g filter="url(#wc)">
        <rect class="w-hill" y="92" width="160" height="28" opacity=".7"/>
        <rect class="w-water" x="10" y="90" width="140" height="8" rx="4"/>
        <rect class="w-stone" x="44" y="50" width="72" height="40"/>
        <rect class="w-stone2" x="26" y="40" width="28" height="52" rx="12"/>
        <rect class="w-stone2" x="106" y="40" width="28" height="52" rx="12"/>
        <path class="w-ink" d="M26 46 h28 M106 46 h28 M44 56 h72" stroke-width="2" fill="none" opacity=".35"/>
        <rect class="w-roof" x="72" y="70" width="16" height="20" rx="8"/>
      </g>
    </svg>`,

    borgo: `
    <svg viewBox="0 0 160 120" role="img" aria-label="Un borgo in collina">
      <rect class="w-bg" width="160" height="120"/>
      <g filter="url(#wc)">
        <path class="w-hill2" d="M0 120 L0 90 C 40 70, 120 66, 160 86 L160 120 Z"/>
        <path class="w-hill" d="M0 120 L0 100 C 50 88, 110 90, 160 104 L160 120 Z"/>
        <rect class="w-stone" x="44" y="58" width="22" height="22"/><path class="w-roof" d="M42 60 l13 -10 l13 10 Z"/>
        <rect class="w-stone2" x="68" y="38" width="14" height="42"/><path class="w-roof" d="M66 40 l9 -8 l9 8 Z"/>
        <rect class="w-stone" x="84" y="56" width="28" height="24"/><path class="w-roof" d="M82 58 l16 -11 l16 11 Z"/>
        ${[50, 60, 90, 100, 106].map((x, i) => `<rect class="w-light" x="${x}" y="${66 + (i % 2) * 6}" width="4" height="5" rx="1"/>`).join('')}
      </g>
      <g opacity=".9">${[20, 40, 120, 140].map(x => `<circle class="w-light" cx="${x}" cy="84" r="1.8"/><circle class="w-light" cx="${x}" cy="84" r="5" filter="url(#glow)" opacity=".6"/>`).join('')}</g>
    </svg>`,

    neve: `
    <svg viewBox="0 0 160 120" role="img" aria-label="Un borgo sotto la neve">
      <rect class="w-bg-dusk" width="160" height="120"/>
      <g filter="url(#wc)">
        <path class="w-snow" d="M0 120 L0 92 C 50 80, 110 82, 160 94 L160 120 Z"/>
        <rect class="w-stone" x="40" y="54" width="26" height="30"/><path class="w-snow" d="M37 57 l16 -12 l16 12 Z"/>
        <rect class="w-stone2" x="70" y="36" width="16" height="48"/><path class="w-snow" d="M67 39 l11 -9 l11 9 Z"/>
        <rect class="w-stone" x="90" y="58" width="30" height="26"/><path class="w-snow" d="M87 61 l18 -12 l18 12 Z"/>
        ${[48, 98, 108].map(x => `<rect class="w-light" x="${x}" y="68" width="5" height="6" rx="1"/>`).join('')}
      </g>
      <g class="w-snow">${Array.from({ length: 28 }, (_, i) => `<circle cx="${(i * 37) % 160}" cy="${(i * 23) % 80 + 4}" r="${1 + (i % 3) * .5}" opacity=".9"/>`).join('')}</g>
    </svg>`,

    candele: `
    <svg viewBox="0 0 160 120" role="img" aria-label="Vicoli illuminati da candele">
      <rect class="w-bg-dusk" width="160" height="120"/>
      <g filter="url(#wc)">
        <rect class="w-stone2" x="0" y="30" width="44" height="90"/><rect class="w-stone" x="116" y="24" width="44" height="96"/>
        <path class="w-stone" d="M44 120 L66 58 L94 58 L116 120 Z" opacity=".6"/>
      </g>
      ${[[22, 96], [38, 104], [60, 92], [80, 98], [100, 92], [124, 104], [140, 96], [70, 80], [90, 80]].map(([x, y]) =>
        `<circle class="w-light" cx="${x}" cy="${y - 7}" r="9" filter="url(#glow)" opacity=".75"/><rect class="w-candle" x="${x - 2}" y="${y - 4}" width="4" height="10" rx="1"/><ellipse class="w-flame" cx="${x}" cy="${y - 7}" rx="1.8" ry="3.2"/>`).join('')}
    </svg>`,

    arco: `
    <svg viewBox="0 0 160 120" role="img" aria-label="Un arco romano">
      <rect class="w-bg" width="160" height="120"/>
      <g filter="url(#wc)">
        <rect class="w-hill" y="100" width="160" height="20" opacity=".6"/>
        <path class="w-stone" d="M30 100 V40 H130 V100 H98 V70 a18 18 0 0 0 -36 0 V100 Z"/>
        <path class="w-stone2" d="M26 40 H134 V30 H26 Z"/>
        <path class="w-ink" d="M30 52 H62 M98 52 H130" stroke-width="2" opacity=".3" fill="none"/>
        <rect class="w-stone2" x="38" y="60" width="10" height="16" rx="5"/><rect class="w-stone2" x="112" y="60" width="10" height="16" rx="5"/>
      </g>
    </svg>`,

    ponte: `
    <svg viewBox="0 0 160 120" role="img" aria-label="Un ponte romano ad arcate">
      <rect class="w-bg" width="160" height="120"/>
      <g filter="url(#wc)">
        <rect class="w-sea" y="76" width="160" height="44" opacity=".8"/>
        <path class="w-stone" d="M0 52 H160 V82 H146 a14 14 0 0 0 -28 0 H110 a14 14 0 0 0 -28 0 H78 a14 14 0 0 0 -28 0 H42 a14 14 0 0 0 -28 0 H0 Z"/>
        <rect class="w-stone2" x="0" y="46" width="160" height="7"/>
        <path class="w-sea-line" d="M10 102 q 10 -3 20 0 t 20 0 M90 108 q 10 -3 20 0 t 20 0" stroke-width="1.4" fill="none" opacity=".6"/>
      </g>
    </svg>`,

    palazzo: `
    <svg viewBox="0 0 160 120" role="img" aria-label="La facciata di un palazzo">
      <rect class="w-bg" width="160" height="120"/>
      <g filter="url(#wc)">
        <rect class="w-stone" x="24" y="30" width="112" height="78"/>
        <rect class="w-roof" x="20" y="24" width="120" height="8"/>
        ${[36, 62, 88, 114].map(x => `<rect class="w-stone2" x="${x}" y="42" width="12" height="18" rx="6"/><rect class="w-stone2" x="${x}" y="72" width="12" height="18" rx="6"/>`).join('')}
        <rect class="w-roof" x="70" y="86" width="20" height="22" rx="10"/>
      </g>
    </svg>`,

    albero: `
    <svg viewBox="0 0 160 120" role="img" aria-label="Un albero di Natale illuminato in piazza">
      <rect class="w-bg-dusk" width="160" height="120"/>
      <g filter="url(#wc)">
        <rect class="w-stone" x="0" y="40" width="34" height="80"/><rect class="w-stone2" x="126" y="34" width="34" height="86"/>
        <rect class="w-stone" y="104" width="160" height="16" opacity=".7"/>
        <path class="w-leaf" d="M80 18 L104 60 H92 L110 92 H50 L68 60 H56 Z"/>
        <rect class="w-trunk" x="76" y="92" width="8" height="10"/>
      </g>
      ${[[80, 34], [72, 50], [88, 54], [66, 72], [80, 68], [94, 76], [60, 86], [100, 88], [80, 84]].map(([x, y]) => `<circle class="w-light" cx="${x}" cy="${y}" r="2"/><circle class="w-light" cx="${x}" cy="${y}" r="5" filter="url(#glow)" opacity=".7"/>`).join('')}
      <path class="w-flame" d="M80 12 l2 4 l4 .5 l-3 3 l1 4 l-4 -2 l-4 2 l1 -4 l-3 -3 l4 -.5 Z"/>
    </svg>`,

    pista: `
    <svg viewBox="0 0 160 120" role="img" aria-label="Pista di ghiaccio davanti a un teatro">
      <rect class="w-bg" width="160" height="120"/>
      <g filter="url(#wc)">
        <rect class="w-stone" x="30" y="20" width="100" height="52"/>
        <path class="w-roof" d="M26 22 L80 8 L134 22 Z"/>
        ${[42, 60, 78, 96, 114].map(x => `<rect class="w-stone2" x="${x}" y="32" width="6" height="40"/>`).join('')}
        <ellipse class="w-ice" cx="80" cy="96" rx="68" ry="16"/>
        <path class="w-sea-line" d="M40 96 q 20 -6 40 0 t 40 0" stroke-width="1.6" fill="none" opacity=".6"/>
      </g>
    </svg>`,

    presepe: `
    <svg viewBox="0 0 160 120" role="img" aria-label="Sculture di sabbia sotto una tenda">
      <rect class="w-bg" width="160" height="120"/>
      <g filter="url(#wc)">
        <path class="w-cloud" d="M10 60 L80 20 L150 60 Z" opacity=".9"/>
        <rect class="w-sand" y="94" width="160" height="26"/>
        <path class="w-sand2" d="M30 100 C 30 76, 50 70, 52 100 Z M68 100 C 66 66, 94 66, 92 100 Z M108 100 C 108 78, 128 76, 130 100 Z"/>
      </g>
      <path class="w-flame" d="M80 30 l2 4 l4 .5 l-3 3 l1 4 l-4 -2 l-4 2 l1 -4 l-3 -3 l4 -.5 Z"/>
    </svg>`,

    tavola: `
    <svg viewBox="0 0 160 120" role="img" aria-label="Una tavola apparecchiata">
      <rect class="w-bg" width="160" height="120"/>
      <g filter="url(#wc)">
        <ellipse class="w-sand" cx="80" cy="76" rx="78" ry="34"/>
        <ellipse class="w-candle" cx="80" cy="72" rx="30" ry="14"/>
        <ellipse class="w-stone" cx="80" cy="71" rx="20" ry="8"/>
        <path class="w-roof" d="M70 70 q 10 -8 20 0 q -10 5 -20 0 Z"/>
        <rect class="w-trunk" x="40" y="56" width="3" height="30" rx="1.5" opacity=".6"/>
        <rect class="w-trunk" x="117" y="56" width="3" height="30" rx="1.5" opacity=".6"/>
        <path class="w-sea" d="M126 40 h14 l-3 18 h-8 Z" opacity=".7"/>
      </g>
    </svg>`,

    caffe: `
    <svg viewBox="0 0 160 120" role="img" aria-label="Una tazza di cappuccino">
      <rect class="w-bg" width="160" height="120"/>
      <g filter="url(#wc)">
        <ellipse class="w-sand" cx="80" cy="94" rx="50" ry="10"/>
        <path class="w-candle" d="M52 56 h56 v14 a28 26 0 0 1 -56 0 Z"/>
        <path class="w-shine" d="M108 62 a10 10 0 0 1 0 18" fill="none" stroke-width="5"/>
        <ellipse class="w-bronze" cx="80" cy="57" rx="27" ry="6"/>
        <ellipse class="w-sand" cx="80" cy="57" rx="12" ry="3"/>
        <path class="w-ink" d="M72 44 q -5 -8 0 -16 M84 44 q -5 -8 0 -16" fill="none" stroke-width="2" stroke-linecap="round" opacity=".4"/>
      </g>
    </svg>`,

    giochi: `
    <svg viewBox="0 0 160 120" role="img" aria-label="Un parco giochi">
      <rect class="w-bg" width="160" height="120"/>
      <g filter="url(#wc)">
        <rect class="w-hill" y="92" width="160" height="28" opacity=".7"/>
        ${pine(20, 88, 1.2)}${pine(140, 86, 1)}
        <path class="w-ink" d="M50 94 L64 34 L78 94 M82 94 L96 34 L110 94 M60 36 H100" fill="none" stroke-width="4" stroke-linecap="round" opacity=".7"/>
        <path class="w-ink" d="M74 36 V72 M86 36 V72" fill="none" stroke-width="1.5" opacity=".6"/>
        <rect class="w-roof" x="70" y="72" width="20" height="5" rx="2"/>
      </g>
    </svg>`,

    generico: `
    <svg viewBox="0 0 160 120" role="img" aria-label="Un edificio">
      <rect class="w-bg" width="160" height="120"/>
      <g filter="url(#wc)"><rect class="w-stone" x="46" y="44" width="68" height="60"/><path class="w-roof" d="M40 46 L80 22 L120 46 Z"/></g>
    </svg>`,
  };

  // Placeholder dove servirebbe una foto (usato dalla variante che le prevede)
  ILLUS.foto = (label) => `
    <div class="photo-ph" role="img" aria-label="Spazio per una foto di ${label}">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>
      <span>Foto</span>
    </div>`;

  window.ILLUS = ILLUS;
  window.fillIllus = (root = document) => {
    if (!document.getElementById('wc')) document.body.insertAdjacentHTML('afterbegin', defs);
    root.querySelectorAll('[data-illus]').forEach(el => {
      const k = el.dataset.illus;
      el.innerHTML = k.startsWith('foto:') ? ILLUS.foto(k.slice(5)) : (ILLUS[k] || ILLUS.generico);
      const svg = el.querySelector('svg'); if (svg && k !== 'hero') svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    });
  };
})();
