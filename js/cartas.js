// Dibujo de las cartas en SVG. Cada palo es una joya con su propia talla,
// para distinguirlos también por la forma.
export const COLOR = { rubi: 'Rubí', oro: 'Oro', esmeralda: 'Esmeralda', zafiro: 'Zafiro' };

const TONOS = {
  //          fondo claro, fondo oscuro, faceta clara, media, oscura, filo, tinta
  rubi: ['#b3173c', '#5e0720', '#f0718a', '#cf2a50', '#8b0f30', '#f1cf7a', '#fff6e4'],
  oro: ['#efbd46', '#b87a14', '#fff0b4', '#f7d272', '#d79a2b', '#5a3506', '#3a2104'],
  esmeralda: ['#0f8a5f', '#04402c', '#6fdcae', '#1ea474', '#0a6446', '#f1cf7a', '#fff6e4'],
  zafiro: ['#2a55d0', '#0f2064', '#8fb0ff', '#3d6cec', '#1b3da6', '#f1cf7a', '#fff6e4'],
  onice: ['#34303a', '#0d0b10', '#fff', '#888', '#333', '#f1cf7a', '#fff6e4'],
};

// Tallas en una caja de 100 x 100: [silueta, facetas claras, facetas oscuras, aristas]
const TALLAS = {
  rubi: ['M32 6H68L94 32V68L68 94H32L6 68V32Z', 'M32 6H68L62 26H38ZM6 32 32 6 38 26 26 38Z', 'M94 68 68 94 62 74 74 62ZM32 94H68L62 74H38Z',
    'M38 26H62L74 38V62L62 74H38L26 62V38ZM32 6 38 26M68 6 62 26M94 32 74 38M94 68 74 62M68 94 62 74M32 94 38 74M6 68 26 62M6 32 26 38'],
  oro: ['M20 24H80L97 80H3Z', 'M20 24H80L76 36H24Z', 'M3 80 24 36 20 24ZM97 80 76 36 80 24Z', 'M24 36H76L88 72H12ZM3 80 12 72M97 80 88 72'],
  esmeralda: ['M28 4H72L86 18V82L72 96H28L14 82V18Z', 'M28 4H72L66 18H34ZM14 18 28 4 34 18 26 26Z', 'M72 96H28L34 82H66ZM86 82 72 96 66 82 74 74Z',
    'M34 18H66L74 26V74L66 82H34L26 74V26ZM28 4 34 18M72 4 66 18M86 18 74 26M86 82 74 74M72 96 66 82M28 96 34 82M14 82 26 74M14 18 26 26'],
  zafiro: ['M24 10H76L97 36 50 96 3 36Z', 'M24 10H76L66 36H34ZM3 36 24 10 34 36Z', 'M97 36 50 96 66 36Z', 'M3 36H97M34 36 50 96 66 36M24 10 34 36 50 10 66 36 76 10'],
};

function gema(c) {
  const [, , clara, media, oscura, filo] = TONOS[c];
  const [silueta, luz, sombra, aristas] = TALLAS[c];
  return `<path d="${silueta}" fill="${media}"/><path d="${luz}" fill="${clara}" opacity=".75"/><path d="${sombra}" fill="${oscura}"/>
    <path d="${aristas}" fill="none" stroke="${clara}" stroke-opacity=".55" stroke-width="1.5"/><path d="${silueta}" fill="none" stroke="${filo}" stroke-width="3" stroke-linejoin="round"/>`;
}

const rayos = Array.from({ length: 36 }, (_, i) => {
  const a = (i * Math.PI) / 18;
  const p = (r, d) => `${(50 + r * Math.cos(a + d)).toFixed(1)} ${(72 + r * Math.sin(a + d)).toFixed(1)}`;
  return `M50 72 ${p(95, -0.043)} ${p(95, 0.043)}Z`;
}).join('');
const esquina = 'M9 24V17H14V12H19V7H81V12H86V17H91V127H86V132H81V137H19V132H14V127H9Z';

const base = (c) => {
  const [claro, oscuro, , , , filo] = TONOS[c];
  return `<radialGradient id="g-${c}" cx=".5" cy=".42" r=".75"><stop stop-color="${claro}"/><stop offset="1" stop-color="${oscuro}"/></radialGradient>
  <symbol id="base-${c}" viewBox="0 0 100 144"><rect width="100" height="144" fill="url(#g-${c})"/>
    <path d="${rayos}" fill="${filo}" opacity=".13"/><path d="${esquina}" fill="none" stroke="${filo}" stroke-width="1.3"/></symbol>`;
};

const abanico = (x, y) => [16, 12, 8, 4].map((r) => `<path d="M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}"/>`).join('');
const dorso = () => {
  let s = '';
  for (let f = 0; f < 10; f++) for (let k = -1; k < 4; k++) s += abanico(k * 32 + (f % 2 ? 34 : 18), 22 + f * 14);
  return `<symbol id="dorso" viewBox="0 0 100 144"><rect width="100" height="144" fill="#14251f"/>
    <g fill="#14251f" stroke="#c99a3f" stroke-width="1.1">${s}</g><path d="${esquina}" fill="none" stroke="#f1cf7a" stroke-width="2"/>
    <path d="M50 46 70 72 50 98 30 72Z" fill="#14251f" stroke="#f1cf7a" stroke-width="2.5"/>
    <text x="50" y="84" text-anchor="middle" font-size="34" fill="#f1cf7a">S</text></symbol>`;
};

// Ilustraciones de las cartas especiales. «filo» y «tinta» salen del palo.
const arte = {
  // El corcho del champán, que salta
  salta: (f, t) => `<g transform="rotate(24 50 76)"><path d="M43 50H57V64C57 72 66 74 66 86V116H34V86C34 74 43 72 43 64Z" fill="#17402c" stroke="${f}" stroke-width="2"/>
      <path d="M43 50H57V66H43Z" fill="${f}"/><path d="M34 90H66V108H34Z" fill="#fff6e4"/><path d="M50 92 57 99 50 106 43 99Z" fill="#b3173c"/>
      <path d="M44 24H56L58 34H42Z" fill="#d9a873" stroke="${t}" stroke-width="1.5"/></g>
    <g stroke="${t}" stroke-width="2.5" stroke-linecap="round"><path d="M54 46 47 37M66 49 66 38M73 55 82 49"/></g>
    <g fill="${t}"><circle cx="40" cy="45" r="2.5"/><circle cx="80" cy="61" r="2.5"/><circle cx="75" cy="38" r="2"/></g>`,
  // La ruleta, que gira
  gira: (f, t) => {
    const s = Array.from({ length: 12 }, (_, i) => {
      const p = (r, k) => `${(50 + r * Math.cos((k * Math.PI) / 6)).toFixed(1)} ${(72 + r * Math.sin((k * Math.PI) / 6)).toFixed(1)}`;
      return `<path d="M${p(24, i)}A24 24 0 0 1 ${p(24, i + 1)}L${p(12, i + 1)}A12 12 0 0 0 ${p(12, i)}Z" fill="${i % 2 ? '#17131a' : '#b3173c'}"/>`;
    }).join('');
    return `<circle cx="50" cy="72" r="26" fill="${f}"/>${s}<circle cx="50" cy="72" r="12" fill="#5a3216" stroke="#f1cf7a" stroke-width="1.5"/>
      <path d="M50 62V82M40 72H60" stroke="#f1cf7a" stroke-width="3" stroke-linecap="round"/><circle cx="66" cy="60" r="3" fill="#fff"/>
      <g fill="none" stroke="${t}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M17 62A35 35 0 0 1 77 50M77 38V51H64"/><path d="M83 82A35 35 0 0 1 23 94M23 106V93H36"/></g>`;
  },
  // Dos fichas de casino
  '+2': (f, t) => [[36, 95, '#b3173c'], [64, 95, '#1b3da6']].map(([x, y, c]) =>
    `<circle cx="${x}" cy="${y}" r="17" fill="${c}" stroke="#f1cf7a" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="14" fill="none" stroke="#fff6e4" stroke-width="5" stroke-dasharray="7 7.66"/><circle cx="${x}" cy="${y}" r="8.5" fill="#fff6e4"/>`).join('')
    + `<text x="48" y="73" text-anchor="middle" font-size="46" fill="${t}" stroke="${t}" stroke-width="1.6">+2</text>`,
  // Una corona con las cuatro joyas
  '+4': (f, t) => `<g transform="translate(6 13) scale(.88)"><path d="M22 60 17 30 34 44 50 22 66 44 83 30 78 60Z" fill="#e6b445" stroke="#fff0b4" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M22 60H78V68H22Z" fill="#b87a14"/><circle cx="50" cy="21" r="4" fill="#fff0b4"/><circle cx="17" cy="29" r="3.5" fill="#fff0b4"/><circle cx="83" cy="29" r="3.5" fill="#fff0b4"/>
    ${['rubi', 'oro', 'esmeralda', 'zafiro'].map((c, i) => `<use href="#gema-${c}" x="${24 + i * 13.5}" y="47" width="11.5" height="11.5"/>`).join('')}</g>
    <text x="48" y="117" text-anchor="middle" font-size="50" fill="${t}" stroke="${t}" stroke-width="1.6">+4</text>`,
  // Un diamante con una faceta de cada color
  color: () => `<g transform="translate(12 34) scale(.76)"><path d="M24 10H50V36H3Z" fill="#cf2a50"/><path d="M50 10H76L97 36H50Z" fill="#f2bd46"/><path d="M3 36H50V96Z" fill="#1ea474"/><path d="M97 36H50V96Z" fill="#3d6cec"/>
    <path d="M24 10 34 36 50 10 66 36 76 10M34 36 50 96 66 36M3 36H97" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/><path d="${TALLAS.zafiro[0]}" fill="none" stroke="#f1cf7a" stroke-width="3" stroke-linejoin="round"/></g>
    <path d="M80 28 82 34 88 36 82 38 80 44 78 38 72 36 78 34ZM20 104 21.5 108.5 26 110 21.5 111.5 20 116 18.5 111.5 14 110 18.5 108.5Z" fill="#fff6e4"/>`,
};

export function sprite() {
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.keys(TONOS).map(base).join('')}
    ${Object.keys(TALLAS).map((c) => `<symbol id="gema-${c}" viewBox="0 0 100 100">${gema(c)}</symbol>`).join('')}${dorso()}</defs></svg>`;
}

export const joya = (c, t = 24) => `<svg width="${t}" height="${t}" viewBox="0 0 100 100" aria-hidden="true"><use href="#gema-${c}"/></svg>`;
export const DORSO = '<svg class="dibujo" viewBox="0 0 100 144" aria-hidden="true"><use href="#dorso"/></svg>';

export function dibujar(c) {
  const palo = c.color ?? 'onice';
  const [, , , , , filo, tinta] = TONOS[palo];
  const esNumero = /^\d$/.test(c.valor);
  const rincon = esNumero ? `<text x="21" y="29" text-anchor="middle" font-size="19" fill="${tinta}">${c.valor}</text>` : '';
  const trazo = `fill="none" stroke="${tinta}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;
  const marca = {
    salta: `<circle cx="23" cy="24" r="7" ${trazo}/><path d="M18 29 28 19" ${trazo}/>`,
    gira: `<path d="M16 21H30L26 17M30 27H16L20 31" ${trazo}/>`,
    color: '<path d="M16 17H22V23H16Z" fill="#cf2a50"/><path d="M24 17H30V23H24Z" fill="#f2bd46"/><path d="M16 25H22V31H16Z" fill="#1ea474"/><path d="M24 25H30V31H24Z" fill="#3d6cec"/>',
  }[c.valor] ?? (esNumero ? '' : `<text x="25" y="30" text-anchor="middle" font-size="16" fill="${tinta}" stroke="${tinta}" stroke-width=".7">${c.valor}</text>`);
  const centro = esNumero
    ? `<use href="#gema-${palo}" x="13" y="35" width="74" height="74"/><text class="cifra" x="50" y="93" text-anchor="middle" font-size="60" fill="${tinta}" stroke="${TONOS[palo][palo === 'oro' ? 2 : 1]}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${c.valor}</text>`
    : arte[c.valor](filo, tinta);
  return `<svg class="dibujo" viewBox="0 0 100 144" aria-hidden="true"><use href="#base-${palo}"/>${centro}${marca}<g>${rincon}</g><g transform="rotate(180 50 72)">${rincon}</g></svg>`;
}
