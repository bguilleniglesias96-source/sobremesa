// El caballo: anatomía, pelaje, crines, aparejos y todos sus movimientos. Mira hacia +z y mide lo que mide su raza.
import * as T from '../../vendor/three.min.js';
import { capsula, elipse, esculpir, esqueleto, geometria, pesar } from './cuerpo.js';
import { CAPAS, RAZAS, dado } from './razas.js';

const { sin, cos, PI, max, min, abs, atan2, acos, hypot } = Math;
export const mezcla = (a, b, k) => a + (b - a) * k;
export const tope = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const suave = (a, b, v) => { const k = tope((v - a) / (b - a)); return k * k * (3 - 2 * k); };

// — Anatomía —
function planos(f, astas) {
  const L = f.largo, dy = (L - 1) * 0.92, g = f.cuerpo, p = f.pata, c = f.cuello, q = f.cabeza, A = f.arco;
  const y = (v) => (v < 0.92 ? v * L : v + dy); // alarga las patas y sube el tronco con ellas
  const H = [
    ['raiz', null, [0, y(1.28), -0.12]], ['lomo', 'raiz', [0, y(1.36), -0.12]], ['pelvis', 'lomo', [0, y(1.36), -0.42]], ['pecho', 'lomo', [0, y(1.34), 0.18]],
    ['cuello1', 'pecho', [0, y(1.36), 0.46]], ['cuello2', 'cuello1', [0, y(1.68), 0.76]], ['cabeza', 'cuello2', [0, y(1.99) + A * 0.03, 1.02 - A * 0.02]], ['quijada', 'cabeza', [0, y(1.86), 1.08]],
    ['orejaI', 'cabeza', [0.05, y(2.05), 1.03]], ['orejaD', 'cabeza', [-0.05, y(2.05), 1.03]],
  ];
  for (const [n, s] of [['I', 1], ['D', -1]]) {
    H.push([`brazo${n}`, 'pecho', [s * 0.15, y(1.27), 0.5]], [`ante${n}`, `brazo${n}`, [s * 0.165, y(0.935), 0.42]], [`cana${n}`, `ante${n}`, [s * 0.15, y(0.51), 0.45]], [`casco${n}`, `cana${n}`, [s * 0.148, y(0.185), 0.44]]);
    H.push([`muslo${n}`, 'pelvis', [s * 0.14, y(1.24), -0.52]], [`pierna${n}`, `muslo${n}`, [s * 0.175, y(0.96), -0.36]], [`canaT${n}`, `pierna${n}`, [s * 0.145, y(0.585), -0.71]], [`cascoT${n}`, `canaT${n}`, [s * 0.142, y(0.195), -0.68]]);
  }
  const E = Object.fromEntries(H.map(([n, , r]) => [n, r]));
  // crin: seis tramos a lo largo del cuello; cola: una cadena
  const cr = [[1.6, 0.4], [1.74, 0.55], [1.87, 0.68], [1.97, 0.8], [2.06, 0.92], [2.1, 1.01]].map(([a, b], k) => [0, y(a) + A * 0.045 * sin((k / 5) * PI), b - A * 0.02]);
  cr.forEach((r, k) => H.push([`crin${k}`, k < 2 ? 'cuello1' : k < 5 ? 'cuello2' : 'cabeza', r]));
  const co = [[1.46, -0.8], [1.4, -0.9], [1.17, -0.985], [0.9, -1.0], [0.62, -0.99]]; co.forEach(([a, b], k) => H.push([`cola${k}`, k ? `cola${k - 1}` : 'pelvis', [0, y(a), b]]));
  const N = Object.fromEntries(H.map(([n], k) => [n, k])), P = [], pon = (...l) => P.push(...l);
  // tronco
  pon(elipse([0, y(1.2), 0.24], [0.232 * g, 0.355 * mezcla(1, g, 0.5), 0.36], N.pecho, { k: 0.1 }), elipse([0, y(1.17) - (g - 1) * 0.06, -0.12], [0.268 * g, 0.325 * mezcla(1, g, 0.6), 0.46], N.lomo, { k: 0.14 }), elipse([0, y(1.29), -0.5], [0.236 * g, 0.275 * mezcla(1, g, 0.4), 0.33], N.pelvis, { k: 0.14 }),
    capsula([0, y(1.545), 0.34], [0, y(1.44), 0.02], 0.055, 0.075, N.pecho, { k: 0.12 }), capsula([0, y(1.43), 0], [0, y(1.47), -0.45], 0.075, 0.1, N.lomo, { k: 0.12 }), elipse([0, y(1.14), 0.55], [0.165 * g, 0.2, 0.13], N.pecho, { k: 0.1 }), elipse([0, y(1.44), -0.68], [0.13 * g, 0.12, 0.15], N.pelvis, { k: 0.1 }));
  for (const [n, s] of [['I', 1], ['D', -1]]) {
    // espalda, brazo y mano
    pon(elipse([s * 0.125 * g, y(1.24), 0.42], [0.1, 0.3, 0.16], N.pecho, { giro: -0.45, k: 0.08 }), elipse([s * 0.14 * g, y(1.08), 0.5], [0.09, 0.16, 0.13], N[`brazo${n}`], { giro: 0.5, k: 0.09 }),
      capsula([s * 0.155, y(1.0), 0.44], [s * 0.152, y(0.56), 0.45], 0.092 * p, 0.047 * p, N[`ante${n}`], { k: 0.07 }), elipse([s * 0.16, y(0.85), 0.47], [0.06 * p, 0.13, 0.068 * p], N[`ante${n}`], { k: 0.05 }), elipse([s * 0.15, y(0.51), 0.458], [0.05 * p, 0.064, 0.054 * p], N[`cana${n}`], { k: 0.035 }),
      capsula([s * 0.15, y(0.47), 0.448], [s * 0.148, y(0.21), 0.438], 0.036 * p, 0.035 * p, N[`cana${n}`], { k: 0.03 }), capsula([s * 0.15, y(0.46), 0.422], [s * 0.148, y(0.22), 0.412], 0.02 * p, 0.021 * p, N[`cana${n}`], { k: 0.025 }), elipse([s * 0.148, y(0.185), 0.43], [0.045 * p, 0.045, 0.05 * p], N[`casco${n}`], { k: 0.03 }), capsula([s * 0.148, y(0.17), 0.445], [s * 0.148, 0.08, 0.495], 0.037 * p, 0.042 * p, N[`casco${n}`], { k: 0.03 }));
    // grupa, muslo y pie
    pon(elipse([s * 0.125 * g, y(1.15), -0.55], [0.125, 0.32, 0.215], N[`muslo${n}`], { giro: -0.12, k: 0.11 }), elipse([s * 0.1 * g, y(1.17), -0.72], [0.088, 0.2, 0.11], N[`muslo${n}`], { k: 0.09 }), elipse([s * 0.168, y(0.99), -0.4], [0.078, 0.1, 0.09], N[`pierna${n}`], { k: 0.08 }),
      capsula([s * 0.165, y(0.94), -0.47], [s * 0.147, y(0.64), -0.68], 0.108 * p, 0.05 * p, N[`pierna${n}`], { k: 0.08 }), capsula([s * 0.15, y(0.83), -0.595], [s * 0.145, y(0.64), -0.752], 0.034, 0.027 * p, N[`pierna${n}`], { k: 0.05 }), elipse([s * 0.145, y(0.59), -0.712], [0.05 * p, 0.068, 0.062 * p], N[`canaT${n}`], { k: 0.035 }), elipse([s * 0.145, y(0.645), -0.765], [0.026 * p, 0.04, 0.03 * p], N[`canaT${n}`], { k: 0.03 }),
      capsula([s * 0.145, y(0.55), -0.71], [s * 0.142, y(0.22), -0.69], 0.04 * p, 0.037 * p, N[`canaT${n}`], { k: 0.03 }), capsula([s * 0.145, y(0.53), -0.742], [s * 0.142, y(0.23), -0.715], 0.021 * p, 0.022 * p, N[`canaT${n}`], { k: 0.025 }), elipse([s * 0.142, y(0.195), -0.692], [0.046 * p, 0.046, 0.052 * p], N[`cascoT${n}`], { k: 0.03 }), capsula([s * 0.142, y(0.18), -0.675], [s * 0.142, 0.08, -0.625], 0.038 * p, 0.042 * p, N[`cascoT${n}`], { k: 0.03 }));
  }
  // cuello con su cresta
  const m = [0, y(1.66) + A * 0.03, 0.74]; pon(capsula([0, y(1.33), 0.44], m, 0.255 * c, 0.168 * c, N.cuello1, { sx: 0.6, k: 0.12 }), capsula(m, [0, y(1.95) + A * 0.03, 0.97], 0.168 * c, 0.112, N.cuello2, { sx: 0.6, k: 0.1 }), capsula(cr[0], cr[3], 0.05 * c, 0.04, N.cuello1, { sx: 0.8, k: 0.09 }), capsula(cr[2], cr[5], 0.042 * c, 0.036, N.cuello2, { sx: 0.8, k: 0.08 }));
  // cabeza
  const o = [0, y(1.97) + A * 0.03, 1.04 - A * 0.02], h = (a, b, d) => [a * q, o[1] + (b - 1.97) * q, o[2] + (d - 1.04) * q], pf = f.perfil;
  pon(elipse(h(0, 1.965, 1.075), [0.082 * q, 0.095 * q, 0.105 * q], N.cabeza, { k: 0.06 }), capsula(h(0, 1.94, 1.12), h(0, 1.8 + pf * 0.018, 1.275 + pf * 0.018), 0.1 * q, 0.078 * q, N.cabeza, { sx: 0.76, k: 0.05 }), capsula(h(0, 1.8 + pf * 0.018, 1.275 + pf * 0.018), h(0, 1.655, 1.405), 0.078 * q, 0.062 * q, N.cabeza, { sx: 0.78, k: 0.05 }), elipse(h(0, 1.625, 1.42), [0.056 * q, 0.062 * q, 0.066 * q], N.cabeza, { k: 0.05 }), elipse(h(0, 1.598, 1.452), [0.04 * q, 0.035 * q, 0.035 * q], N.cabeza, { k: 0.04 }));
  for (const s of [1, -1]) pon(elipse(h(s * 0.036, 1.845, 1.09), [0.042 * q, 0.118 * q, 0.105 * q], N.cabeza, { k: 0.045, giro: -0.4 }), elipse(h(s * 0.062, 1.917, 1.165), [0.026 * q, 0.028 * q, 0.034 * q], N.cabeza, { k: 0.03 }), elipse(h(s * 0.036, 1.636, 1.468), [0.021 * q, 0.026 * q, 0.02 * q], N.cabeza, { k: 0.02 }), elipse(h(s * 0.045, 1.637, 1.488), [0.0115 * q, 0.017 * q, 0.014 * q], N.cabeza, { resta: 1, k: 0.012 }));
  pon(capsula(h(0, 1.77, 1.13), h(0, 1.6, 1.36), 0.05 * q, 0.031 * q, N.quijada, { k: 0.03 }), elipse(h(0, 1.572, 1.39), [0.034 * q, 0.026 * q, 0.036 * q], N.quijada, { k: 0.025 }), capsula([0, y(1.46), -0.78], [0, y(1.36), -0.92], 0.05, 0.03, N.cola0, { k: 0.06 }));
  void astas;
  return { H, N, P, E, y, cr, co: co.map(([a, b]) => [0, y(a), b]), h, q };
}

// — Pelaje —
const ruidoT = (() => { const p = new Uint8Array(512), a = dado('pelo'); for (let k = 0; k < 256; k++) p[k] = k; for (let k = 255; k; k--) { const j = Math.floor(a() * (k + 1)); [p[k], p[j]] = [p[j], p[k]]; } for (let k = 0; k < 256; k++) p[k + 256] = p[k]; return p; })();
export function ruido3(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), a = x - X, b = y - Y, c = z - Z, f = (t) => t * t * (3 - 2 * t), u = f(a), v = f(b), w = f(c), h = (i, j, k) => ruidoT[ruidoT[ruidoT[(X + i) & 255] + ((Y + j) & 255)] + ((Z + k) & 255)] / 255, m = mezcla; return m(m(m(h(0, 0, 0), h(1, 0, 0), u), m(h(0, 1, 0), h(1, 1, 0), u), v), m(m(h(0, 0, 1), h(1, 0, 1), u), m(h(0, 1, 1), h(1, 1, 1), u), v), w); }
const _c = new T.Color();
const rgb = (h) => { _c.set(h); return [_c.r, _c.g, _c.b]; }, mx = (a, b, k) => [mezcla(a[0], b[0], k), mezcla(a[1], b[1], k), mezcla(a[2], b[2], k)];
function pintar(g, d, A) {
  const C = CAPAS[d.capa], S = d.semilla % 97, p = g.attributes.position, n = g.attributes.normal, col = new Float32Array(p.count * 3), pelo = rgb(C.pelo), patas = rgb(C.patas), hoc = rgb(C.hocico), blanco = rgb('#f4f0e8'), cel = (x, y, z, e) => { // motas redondas repartidas
    const X = Math.floor(x / e), Y = Math.floor(y / e), Z = Math.floor(z / e); let m = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const a = ruidoT[(X + i + S) & 255], b = ruidoT[(a + Y + j) & 255], c = ruidoT[(b + Z + k) & 255], u = ruidoT[c]; m = min(m, hypot(x / e - X - i - (a * 7 % 100) / 100, y / e - Y - j - (b * 3 % 100) / 100, z / e - Z - k - c / 255) + u / 700); } return m; };
  for (let v = 0; v < p.count; v++) {
    const x = p.getX(v), y = p.getY(v), z = p.getZ(v), ny = n.getY(v), pata = y < A.y(0.9) && z < 0.7, yr = y / A.y(1); let c = pelo.slice(), k = ruido3(x * 5 + S, y * 5, z * 5);
    c = mx(c, c.map((q) => q * 0.72), suave(0.3, -0.7, ny) * 0.55); c = mx(c, c.map((q) => min(1, q * 1.18)), suave(0.2, 0.9, ny) * 0.5); c = c.map((q) => q * (0.93 + k * 0.14));
    if (C.vientre) c = mx(c, rgb('#e6c79a'), suave(1.05, 0.85, yr) * suave(0, -0.6, ny) * 0.8 + (pata ? 0.35 : 0));
    if (C.rodado) { const m = cel(x, y, z, 0.085); c = mx(c, rgb('#d8d8da').map((q) => q * mezcla(0.7, 1, C.rodado)), (1 - suave(0.28, 0.5, m)) * 0.6 * C.rodado * suave(0.72, 0.95, yr) * suave(1.2, 0.9, z)); }
    if (C.moteado) { const m = cel(x, y, z, 0.028); if (m < 0.22 && k > 0.45) c = mx(c, rgb('#7a5a48'), 0.4 * C.moteado * 2); }
    const bajo = pata ? suave(0.78, 0.5, yr) : 0; c = mx(c, patas, bajo * (C.puntas ? 1 : 0.85));
    if (C.raya && abs(x) < 0.03 && ny > 0.6 && z < 0.4) c = mx(c, patas, 0.8);
    if (C.manta) { const m = suave(-0.12, -0.3, z + (k - 0.5) * 0.3) * suave(0.8, 1.02, yr); c = mx(c, rgb(C.manta), m); if (m > 0.3) { const q = cel(x, y, z, 0.075); c = mx(c, rgb(C.motas), 1 - suave(0.24, 0.32, q)); } } else if (C.motas) { const q = cel(x, y, z, 0.082); c = mx(c, rgb(C.motas), (1 - suave(0.26, 0.33, q)) * (pata ? 0.6 : 1)); }
    if (C.pio) { const q = ruido3(x * 1.9 + S, y * 1.9 + S * 2, z * 1.9) * 0.72 + ruido3(x * 5 + S, y * 5, z * 5) * 0.28; c = mx(c, rgb(C.pio), suave(0.5, 0.53, q + (pata ? 0.2 : 0) - (z > 0.95 ? 0.3 : 0))); }
    // cabeza: hocico oscuro, ojeras y marcas blancas
    const hz = (z - A.h(0, 0, 1.04)[2]) / A.q, hy = (y - A.h(0, 1.97, 0)[1]) / A.q;
    if (hz > -0.05 && hy < 0.1 && y > A.y(1.2)) {
      const L = hz * 0.66 - hy * 0.75, frente = n.getZ(v) * 0.68 + ny * 0.73; c = mx(c, hoc, suave(0.4, 0.5, L) * 0.92); c = mx(c, hoc, (1 - suave(0.028, 0.055, hypot(abs(x) / A.q - 0.074, hy + 0.055, hz - 0.13))) * 0.75);
      const nar = hypot(abs(x) / A.q - 0.045, hy + 0.333, hz - 0.448); c = mx(c, [0.02, 0.012, 0.012], 1 - suave(0.013, 0.03, nar)); if (abs(hy + 0.386 - (hz - 0.4) * 0.35) < 0.007 && hz > 0.3) c = c.map((q) => q * 0.45);
      if (frente > 0.1 && hz * 0.86 + hy > -0.07 && nar > 0.03 && d.cara !== 'nada') { const ax = abs(x) / A.q + (k - 0.5) * 0.012, an = { lucero: hypot(ax * 1.1, (L - 0.115) * 0.7) < 0.026 ? 1 : 0, cordon: (1 - suave(0.01, 0.024, ax)) * suave(0.05, 0.08, L), careto: (1 - suave(0.03, 0.047, ax)) * suave(0.03, 0.06, L) }[d.cara]; if (an) c = mx(c, blanco, an); }
    }
    if (pata) { const i = (z > -0.1 ? 0 : 2) + (x > 0 ? 0 : 1), alto = d.calcetines[i] * 0.5 * (z > -0.1 ? 0.98 : 1.1); if (alto) c = mx(c, blanco, 1 - suave(alto - 0.012, alto + 0.012, yr + (k - 0.5) * 0.05)); }
    col.set(c, v * 3);
  }
  return col;
}
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = (c, color) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (color) t.colorSpace = T.SRGBColorSpace; return t; };
let tPelo, tMecha;
const peloT = () => (tPelo ??= tex(lienzo(256, 256, (g) => { g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256); const a = dado('t'); for (let k = 0; k < 9000; k++) { const x = a() * 256, y = a() * 256, l = 8 + a() * 14, v = a() < 0.5; g.strokeStyle = v ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.22)'; g.lineWidth = 0.9; for (const o of [0, 256]) { g.beginPath(); g.moveTo(x, y - o); g.lineTo(x + (a() - 0.5) * 3, y + l - o); g.stroke(); } } })));
let tCorte;
const hebras = (g, corte) => { const a = dado('m'); g.fillStyle = corte ? '#000' : '#b8b8b8'; g.fillRect(0, 0, 256, 512); for (let k = 0; k < 170; k++) { const x = 18 + a() * 220, l = 300 + a() * 212, b = 165 + Math.floor(a() * 90), w = 1.8 + a() * 2.8; g.strokeStyle = corte ? '#fff' : `rgb(${b},${b},${b})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, -4); g.bezierCurveTo(x + (a() - 0.5) * 34, l * 0.35, x + (a() - 0.5) * 60, l * 0.7, mezcla(x, 128, 0.45) + (a() - 0.5) * 70, l); g.stroke(); } };
const borde = (t) => { t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return t; };
export const mechaT = () => (tMecha ??= borde(tex(lienzo(256, 512, (g) => hebras(g, false)), true)));
export const corteT = () => (tCorte ??= borde(tex(lienzo(256, 512, (g) => hebras(g, true)))));

// Cintas de pelo: cada una es una tira con sus huesos
class Mechas {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; this.w = []; this.x = []; }
  tira(pts, ancho, lado, color, pesos) { // pts: puntos de raíz a punta; pesos(k): [[hueso, peso], ...]
    const b = this.p.length / 3, m = pts.length - 1;
    pts.forEach((q, k) => { const t = k / m, w = ancho * (k === 0 ? 0.8 : 1) * (1 - t * t * 0.45) * 0.5, ps = pesos(t), nx = lado[1] * 0, no = [lado[2], 0.35 + nx, -lado[0]]; for (const s of [-1, 1]) { this.p.push(q[0] + lado[0] * w * s, q[1] + lado[1] * w * s, q[2] + lado[2] * w * s); this.n.push(...no); this.u.push(s < 0 ? 0 : 1, 1 - t); const o = 0.55 + 0.45 * suave(0, 0.35, t); this.c.push(color[0] * o, color[1] * o, color[2] * o); for (let j = 0; j < 4; j++) { this.x.push(ps[j]?.[0] ?? 0); this.w.push(ps[j]?.[1] ?? 0); } } if (k) { const a = b + (k - 1) * 2; this.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
  }
  geo() { const g = new T.BufferGeometry(), A = (n, l, s) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(l), s)); A('position', this.p, 3); A('normal', this.n, 3); A('uv', this.u, 2); A('color', this.c, 3); A('skinWeight', this.w, 4); g.setAttribute('skinIndex', new T.BufferAttribute(new Uint16Array(this.x), 4)); g.setIndex(this.i); return g; }
}
function pelambre(A, f, C, sem) {
  const M = new Mechas(), N = A.N, a = dado(`crin${sem}`), col = rgb(C.cabos), v = () => { const k = 0.82 + a() * 0.36; return col.map((q) => min(1, q * k)); }, c = A.cr, lado = 1;
  const enCresta = (t) => { const q = t * 5, k = min(4, Math.floor(q)), e = q - k; return [[0, mezcla(c[k][1], c[k + 1][1], e), mezcla(c[k][2], c[k + 1][2], e)], k, e]; };
  const n = 58; for (let i = 0; i < n; i++) { // crin al lado derecho, unas pocas al otro
    const t = (i + a() * 0.8) / n, [q, k, e] = enCresta(t), s = a() < 0.16 && t < 0.5 ? -lado : lado, l = f.crin * (0.72 + a() * 0.4) * (0.75 + 0.35 * sin(t * PI)) * (s === lado ? 1 : 0.28), b = N[`crin${e > 0.5 ? k + 1 : k}`], r = N[k < 2 ? 'cuello1' : k < 5 ? 'cuello2' : 'cabeza'], g = 0.052 * f.cuello * (1.35 - t * 0.6), pts = [];
    for (let j = 0; j <= 6; j++) { const u = j / 6, y = q[1] + 0.028 * sin(min(1, u * 5) * PI) + 0.012 - l * u * u * 0.55 - l * u * 0.45, sep = s * (g * sin(min(1, u * 2.6) * PI * 0.5) * 1.25 + u * 0.05 * (1 + a() * 0.4) + 0.012 + l * u * 0.1); pts.push([sep, y, q[2] - 0.03 * u + (a() - 0.5) * 0.02 + l * u * 0.1]); }
    M.tira(pts, 0.085, [0, 0.35, 0.93], v(), (u) => { const w = suave(0.12, 0.6, u); return [[r, 1 - w], [b, w]]; });
  }
  for (let i = 0; i < 11; i++) { const x = (a() - 0.5) * 0.05, l = min(0.34, f.crin * 0.62) * (0.7 + a() * 0.5), o = A.h(x * 0.6, 2.055, 1.06), pts = []; for (let j = 0; j <= 5; j++) { const u = j / 5; pts.push([x * (1 + u), o[1] + 0.02 * sin(u * PI) - l * u * 0.8, o[2] + 0.03 + l * u * 0.62 + 0.035 * sin(u * PI)]); } M.tira(pts, 0.055, [1, 0, 0], v(), (u) => [[N.cabeza, 1 - u * 0.6], [N.crin5, u * 0.6]]); } // tupé
  const q = A.co, largo = f.cola; for (let i = 0; i < 40; i++) { // cola
    const g = a() * PI * 2, r = 0.03 + a() * 0.055, ini = a() * 0.3, pts = [], fin = 0.75 + a() * 0.25; for (let j = 0; j <= 9; j++) { const u = ini + (fin - ini) * (j / 9), s = u * 4.999, k = min(3, Math.floor(s)), e = s - k, vol = 0.35 + sin(min(1, u * 1.25) * PI) * 0.95; const y = mezcla(q[k][1], q[k + 1][1], e), z = mezcla(q[k][2], q[k + 1][2], e); pts.push([cos(g) * r * vol, k === 0 ? y : q[1][1] - (q[1][1] - y) * largo, z + sin(g) * r * vol]); } M.tira(pts.map(([x, y, z]) => [x, max(0.06, y), z]), 0.1, [cos(g + 1.57), 0, sin(g + 1.57)], v(), (t) => { const u = ini + (fin - ini) * t, s = min(3.999, u * 4.2), k = Math.floor(s), e = s - k; return [[N[`cola${k}`], 1 - e], [N[`cola${min(4, k + 1)}`], e]]; });
  }
  if (f.cern) for (const n of ['cascoI', 'cascoD', 'cascoTI', 'cascoTD']) { const o = A.E[n], cc = C.calzado || C.pio ? rgb('#efeae0') : C.crinblanca ? col : col; for (let i = 0; i < 26; i++) { const g = (i / 26) * PI * 2, at = sin(g) < 0.2 ? 1.25 : 0.75, l = 0.13 * f.cern * at + 0.05, r = 0.045 * f.pata, pts = []; for (let j = 0; j <= 4; j++) { const u = j / 4; pts.push([o[0] + cos(g) * (r + u * 0.055 * f.cern), o[1] + 0.05 - l * u * 1.3, o[2] + sin(g) * (r + u * 0.06 * f.cern) + u * 0.04]); } M.tira(pts.map(([x, y, z]) => [x, max(0.02, y), z]), 0.05, [cos(g + 1.57), 0, sin(g + 1.57)], cc.map((q) => q * (0.85 + a() * 0.25)), () => [[N[n], 1]]); } }
  return M.geo();
}

// — Moldes compartidos por raza y detalle —
const moldes = new Map();
function molde(raza, h) {
  const id = `${raza}|${h}`; if (moldes.has(id)) return moldes.get(id);
  const f = RAZAS[raza]?.forma ?? raza, A = planos(f), m = esculpir(A.P, h), w = pesar(A.P, m.pos, 0.032), g = geometria(m, w), n = m.pos.length / 3, uv = new Float32Array(n * 2);
  for (let v = 0; v < n; v++) { const x = m.pos[v * 3], y = m.pos[v * 3 + 1], z = m.pos[v * 3 + 2]; uv[v * 2] = z * 3.1 + x * 1.2; uv[v * 2 + 1] = y * 2.4 + z * 0.9; }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2)); const r = { A, g, f }; moldes.set(id, r); return r;
}
export const anatomia = (raza) => molde(raza, 0.03).A;

// Ponerle cosas sin que se despeguen: la misma piel, un dedo por fuera, recortada con precisión en la tarjeta gráfica.
const PRENDAS = `
varying vec3 vB; uniform vec4 uP; uniform vec4 uC[6]; uniform float uV[6]; uniform float uY;
float cinta(vec3 p, vec3 o, vec3 n, float g){ return g - abs(dot(p - o, n)); }
`;
function telas(A) {
  const mat = new T.MeshStandardMaterial({ roughness: 0.78, side: T.DoubleSide }), u = { uC: { value: Array.from({ length: 6 }, () => new T.Vector4(1, 1, 1, 1)) }, uV: { value: [0, 0, 0, 0, 0, 0] }, uY: { value: A.y(1) - 1 }, uO: { value: new T.Vector3(...A.h(0, 1.97, 1.04)) }, uQ: { value: A.q } };
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u); s.vertexShader = `varying vec3 vB;\n${s.vertexShader}`.replace('#include <begin_vertex>', 'vB = position; vec3 transformed = position + normal * .011;');
    s.fragmentShader = `varying vec3 vB; uniform vec4 uC[6]; uniform float uV[6]; uniform float uY; uniform vec3 uO; uniform float uQ;\n${s.fragmentShader}`.replace('#include <color_fragment>', `
      vec3 p = vB; p.y -= uY; float ax = abs(p.x); vec3 c = vec3(0.); float hay = 0.;
      // manta de cuadra
      if (uV[2] > .5) { float b = min(min(p.y - (1.0 + .05 * sin(p.z * 3.)), .52 - p.z), p.z + .84); if (b > 0. ) { hay = 1.; c = uC[2].rgb; float q = step(.5, fract(p.z * 5.)) * .5 + step(.5, fract(p.y * 5.)) * .5; c *= .82 + q * .28; if (b < .035) c = uC[3].rgb; } }
      // cincha
      if (uV[0] > .5 && cinta(p, vec3(0., 0., .2), vec3(0., 0., 1.), .045) > 0. && p.y < 1.4) { hay = 1.; c = uC[1].rgb * (.8 + .2 * step(.012, abs(p.z - .2))); }
      // mantilla
      if (uV[0] > .5) { vec2 q = abs(vec2(p.z + .02, p.y - 1.42)) - vec2(.3, .42) + .09; float b = .09 - length(max(q, 0.)) - min(max(q.x, q.y), 0.); if (b > 0. && p.y > 1.0) { hay = 1.; c = uC[0].rgb; vec2 g = fract(vec2(p.z + p.y, p.z - p.y) * 9.); c *= .9 + .1 * smoothstep(.0, .12, min(g.x, g.y)); if (b < .03) c = uC[3].rgb; else if (b < .042) c = uC[1].rgb; } }
      // cabezada
      if (uV[1] > .5) { vec3 h = (vB - uO) / uQ; float L = h.z * .66 - h.y * .75, D = h.z * .75 + h.y * .66; float g = .0085; bool t = false;
        if (h.z > -.09 && vB.y - uY > 1.45) { if (abs(L - .345) < g * 1.25 && h.z > 0.05) t = true; if (abs(L - .07 + D * .12) < g && D > .0) t = true; if (abs(D + .028 - (.345 - L) * .02) < g && L > -.03 && L < .43 && abs(h.x) > .03) t = true; if (abs(L + .035 + h.x * 0.) < g * 1.2 && D > -.13) t = true; }
        if (t) { hay = 1.; c = uC[4].rgb; } }
      // vendas
      if (uV[3] > .5 && p.y < .47 && p.y > .2 && p.z < .7) { hay = 1.; c = uC[5].rgb * (.86 + .14 * step(.25, fract(p.y * 24. + p.z * 3.))); }
      if (hay < .5) discard; diffuseColor.rgb = c;`).replace('uniform vec4 uC[6]; uniform float uV[6];', 'uniform vec4 uC[6]; uniform float uV[6]; float cinta(vec3 p, vec3 o, vec3 n, float g){ return g - abs(dot(p - o, n)); }');
  };
  return { mat, u };
}
void PRENDAS;

const sillas = new Map();
function silla(color) { // montura inglesa, esculpida aparte
  if (!sillas.has('g')) { const P = [elipse([0, 0.02, -0.03], [0.13, 0.05, 0.21], 0, { k: 0.05 }), capsula([-0.09, 0.075, -0.2], [0.09, 0.075, -0.2], 0.036, 0.036, 0, { k: 0.06 }), capsula([-0.035, 0.085, 0.17], [0.035, 0.085, 0.17], 0.028, 0.028, 0, { k: 0.06 })]; for (const s of [1, -1]) P.push(elipse([s * 0.215, -0.17, 0.04], [0.02, 0.22, 0.15], 0, { k: 0.05, giro: -0.2 }), elipse([s * 0.245, -0.2, 0.13], [0.022, 0.13, 0.035], 0, { k: 0.03, giro: -0.25 }), elipse([s * 0.15, -0.02, 0], [0.09, 0.05, 0.17], 0, { k: 0.05 })); const m = esculpir(P, 0.017), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(m.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(m.nor, 3)); g.setIndex(m.idx); sillas.set('g', g); }
  const g = new T.Group(), c = new T.MeshStandardMaterial({ color, roughness: 0.38 }), me = new T.MeshStandardMaterial({ color: '#d5d9dc', roughness: 0.22, metalness: 0.85 }), o = new T.Mesh(sillas.get('g'), c); o.castShadow = true; g.add(o);
  for (const s of [1, -1]) { const t = new T.Mesh(new T.BoxGeometry(0.012, 0.46, 0.028), c); t.position.set(s * 0.255, -0.28, 0.06); const e = new T.Mesh(new T.TorusGeometry(0.058, 0.009, 8, 20), me); e.position.set(s * 0.262, -0.56, 0.07); e.rotation.y = 0.2; const b = new T.Mesh(new T.BoxGeometry(0.035, 0.012, 0.11), me); b.position.set(s * 0.262, -0.615, 0.07); g.add(t, e, b); }
  return g;
}

// Aires: velocidad → periodo de la zancada, tiempo de apoyo, desfase [mano izq., mano der., pie izq., pie der.], elevación, balanceo
const AIRES = [
  { v: 0.0, T: 1.25, b: 0.7, f: [0.25, 0.75, 0, 0.5], h: 0.05, bob: 0, pit: 0 }, { v: 1.6, T: 1.06, b: 0.62, f: [0.25, 0.75, 0, 0.5], h: 0.075, bob: 0.012, pit: 0.008 }, { v: 3.7, T: 0.7, b: 0.42, f: [0.5, 1, 0, 0.5], h: 0.15, bob: 0.042, pit: 0 },
  { v: 6.4, T: 0.58, b: 0.31, f: [0.33, 0.62, 0, 0.33], h: 0.2, bob: 0.07, pit: 0.075 }, { v: 13, T: 0.44, b: 0.2, f: [0.46, 0.58, 0, 0.12], h: 0.3, bob: 0.075, pit: 0.06 }];
export const aire = (v) => (v < 0.15 ? 'Parado' : v < 2.5 ? 'Paso' : v < 5 ? 'Trote' : v < 9 ? 'Galope' : 'Galope tendido');
const alfa = (y, z) => atan2(z, -y);

export class Caballo {
  // d: ficha del caballo; nivel 0 = de cerca, 1 = de lejos
  constructor(d, { nivel = 0, sombra = true } = {}) {
    this.d = d; const R = RAZAS[d.raza], M = molde(d.raza, nivel ? 0.031 : 0.0185), { A, f } = M; this.A = A; this.f = f; this.alto = f.alto; this.k = f.alto / A.y(1.6);
    this.g = new T.Group(); this.dentro = new T.Group(); this.g.add(this.dentro);
    const { huesos, por } = esqueleto(A.H); this.h = por; this.dentro.add(por.raiz); this.dentro.updateMatrixWorld(true); const sk = new T.Skeleton(huesos), C = CAPAS[d.capa]; this.sk = sk;
    const g = M.g.clone(); g.setAttribute('color', new T.BufferAttribute(pintar(g, d, A), 3)); this.sucio = new T.BufferAttribute(new Float32Array(g.attributes.position.count), 1); g.setAttribute('sucio', this.sucio); this.geo = g;
    this.u = { uM: { value: 0 } }; const piel = new T.MeshPhysicalMaterial({ vertexColors: true, bumpMap: peloT(), bumpScale: 0.45, roughness: C.metal ? 0.42 : 0.6, metalness: C.metal ? 0.32 : 0, sheen: 0.5, sheenRoughness: 0.45, sheenColor: new T.Color(C.pelo).lerp(new T.Color('#ffffff'), 0.35) });
    piel.onBeforeCompile = (s) => { Object.assign(s.uniforms, this.u); s.vertexShader = `attribute float sucio; varying float vS; varying vec3 vB;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vS = sucio; vB = position;'); s.fragmentShader = `uniform float uM; varying float vS; varying vec3 vB; float hB(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); } float nB(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(hB(i), hB(i + vec3(1., 0., 0.)), f.x), mix(hB(i + vec3(0., 1., 0.)), hB(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(hB(i + vec3(0., 0., 1.)), hB(i + vec3(1., 0., 1.)), f.x), mix(hB(i + vec3(0., 1., 1.)), hB(i + 1.), f.x), f.y), f.z); }\n${s.fragmentShader}`.replace('#include <color_fragment>', `#include <color_fragment>
      float q = vS > .01 ? nB(vB * 19.) * .6 + nB(vB * 52.) * .4 : 0.; float mu = smoothstep(.16, .62, vS * (.35 + q * 1.15)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24, .165, .098) * (.7 + q * .5), mu * .88); diffuseColor.rgb *= 1. - uM * .42;`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, .95, mu); roughnessFactor = mix(roughnessFactor, .22, uM * .85);'); };
    const cuelga = (geo, mat, sm = sombra) => { const o = new T.SkinnedMesh(geo, mat); o.bind(sk, new T.Matrix4()); o.castShadow = sm; o.receiveShadow = true; o.frustumCulled = false; this.dentro.add(o); return o; };
    this.cuerpo = cuelga(g, piel); this.pelo = cuelga(pelambre(A, f, C, d.semilla), new T.MeshStandardMaterial({ map: mechaT(), alphaMap: corteT(), vertexColors: true, alphaTest: 0.36, side: T.DoubleSide, roughness: 0.5, metalness: 0.04 }));
    this.tela = telas(A); this.telas = cuelga(M.g, this.tela.mat, false); this.telas.visible = false;
    this.extras(C); this.vestir(d.puesto ?? {});
    Object.assign(this, { fase: dado(d.semilla)(), v: 0, t: dado(d.semilla + 1)() * 50, pose: {}, mira: { x: 0, y: 0 }, miraA: { x: 0, y: 0 }, bajo: 0, bajoA: 0, muelle: [0, 0, 0, 0], colaV: [0, 0], parpadeo: 0, boca: 0, bocaA: 0, oreja: 0, orejaA: 0, incl: 0, vueltas: 0, ult: null, gestos: [] });
    void R;
  }
  extras(C) {
    const A = this.A, mt = (c, m = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.5, ...m }), pega = (o, h, p) => { const r = this.h[h].userData.rep; o.position.set(p[0] - r[0], p[1] - r[1], p[2] - r[2]); o.castShadow = true; this.h[h].add(o); return o; }, q = A.q;
    this.ojos = []; for (const s of [1, -1]) {
      const o = new T.Mesh(new T.SphereGeometry(0.0285 * q, 20, 16), new T.MeshPhysicalMaterial({ color: C.claros ? '#5f8fb0' : '#1d0f08', roughness: 0.06, clearcoat: 1 })); pega(o, 'cabeza', A.h(s * 0.074, 1.914, 1.174)); const l = new T.Mesh(new T.SphereGeometry(0.0312 * q, 20, 8, 0, PI * 2, 0, PI * 0.4), mt(new T.Color(C.hocico).multiplyScalar(0.8))); l.rotation.z = -s * 0.35; pega(l, 'cabeza', A.h(s * 0.074, 1.914, 1.174)); this.ojos.push(l);
      // oreja: hoja enrollada
      const L = 0.155 * q * (this.d.raza === 'arabe' ? 0.85 : 1), pts = [], idx = [], nu = 8, nv = 9; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = j / nv, u = (i / nu - 0.5) * 2, w = 0.034 * q * sin((0.18 + v * 0.82) * PI) ** 0.75, a = u * 1.75; pts.push(sin(a) * w, v * L, -cos(a) * w * 0.8 + 0.012 * v); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; idx.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pts), 3)); g.setIndex(idx); g.computeVertexNormals(); const e = new T.Mesh(g, mt(C.pio && !C.puntas ? C.pelo : C.puntas ? new T.Color(C.pelo).lerp(new T.Color(C.cabos), 0.35) : C.pelo, { side: T.DoubleSide, roughness: 0.75 })); e.castShadow = true; const b = this.h[s > 0 ? 'orejaI' : 'orejaD']; e.position.set(0, -0.025, 0); e.rotation.set(-0.12, s * 0.5, -s * 0.2); b.add(e);
    }
    for (const [n, i] of [['cascoI', 0], ['cascoD', 1], ['cascoTI', 2], ['cascoTD', 3]]) { const r = this.h[n].userData.rep, p = this.f.pata, g = new T.CylinderGeometry(0.05 * p, 0.068 * p, 0.082, 20, 1).translate(0, 0.041, 0), a = g.attributes.position; for (let k = 0; k < a.count; k++) { if (a.getY(k) > 0.05) a.setZ(k, a.getZ(k) - 0.022); if (a.getZ(k) < -0.03) a.setZ(k, a.getZ(k) * 0.72); } g.computeVertexNormals(); const o = new T.Mesh(g, mt(this.d.calcetines[i] ? '#c9b28e' : '#35302c', { roughness: 0.45 })); pega(o, n, [r[0], 0, r[2] + (i < 2 ? 0.072 : 0.07)]); }
    this.montura = null;
    if (this.d.raza === 'ciervo' && this.d.sexo === 'caballo') { const cu = mt('#b39a74', { roughness: 0.8 }); for (const s of [1, -1]) { const pu = [[0.03, 2.05, 1.03], [0.13, 2.28, 0.96], [0.24, 2.5, 0.98], [0.2, 2.78, 1.08]].map(([x, y, z]) => new T.Vector3(...A.h(s * x * 1.5, 1.97 + (y - 1.97) * 1.5, 1.04 + (z - 1.04) * 1.5))), c = new T.CatmullRomCurve3(pu), ra = [new T.TubeGeometry(c, 14, 0.019, 7)]; for (const t of [0.12, 0.42, 0.7]) { const p = c.getPoint(t); ra.push(new T.ConeGeometry(0.017, 0.26, 7).translate(0, 0.13, 0).rotateX(0.9).translate(p.x, p.y, p.z)); } const r = this.h.cabeza.userData.rep; ra.forEach((g) => pega(new T.Mesh(g.translate(-r[0], -r[1], -r[2]), cu), 'cabeza', r)); } }
  }
  vestir(p) {
    this.puesto = p; const { uV, uC } = this.tela.u, c = (k, h) => { const q = new T.Color(h); uC.value[k].set(q.r, q.g, q.b, 1); }; uV.value = [p.silla ? 1 : 0, p.silla || p.cabezada ? 1 : 0, p.manta ? 1 : 0, p.vendas ? 1 : 0, 0, 0]; c(0, p.mantilla ?? '#1f4a3a'); c(1, p.cuero ?? '#5a3420'); c(2, p.manta || '#8a2f2a'); c(3, p.ribete ?? '#e9d9b4'); c(4, p.cuero ?? '#5a3420'); c(5, p.vendas || '#ffffff'); this.telas.visible = !!(p.silla || p.cabezada || p.manta || p.vendas);
    if (this.montura) { this.montura.parent.remove(this.montura); this.montura = null; } const r = this.h.lomo.userData.rep; this.asiento ??= [0, this.A.y(1.545) - r[1] + (this.f.cuerpo - 1) * 0.02, 0.02 - r[2]]; if (p.silla) { this.montura = silla(p.cuero ?? '#5a3420'); this.montura.position.set(...this.asiento); this.montura.scale.setScalar(mezcla(1, 1 / this.k, 0.5)); this.montura.rotation.x = 0.03; this.h.lomo.add(this.montura); }
  }
  // — Suciedad por zonas: 0 limpio, 1 barro —
  ensuciar(total, sem = 1) { const p = this.geo.attributes.position, s = this.sucio; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), a = ruido3(x * 3.4 + sem, y * 3.4, z * 3.4) * 0.65 + ruido3(x * 9 + sem, y * 9, z * 9) * 0.35, bajo = suave(1.5, 0.2, y) * 0.32; s.array[k] = tope((a + bajo - (1 - total) * 0.95) * 3.4) * tope(total * 1.6); } s.needsUpdate = true; }
  frotar(punto, radio, fuerza) { // punto: coordenadas del mundo
    const b = this.huesoCerca(punto), m = new T.Matrix4().multiplyMatrices(b.matrixWorld, this.sk.boneInverses[b.userData.i]).invert(), q = punto.clone().applyMatrix4(m), p = this.geo.attributes.position, s = this.sucio.array; let quito = 0; radio /= this.k;
    for (let k = 0; k < p.count; k++) { if (s[k] <= 0) continue; const d = hypot(p.getX(k) - q.x, p.getY(k) - q.y, p.getZ(k) - q.z); if (d < radio) { const e = min(s[k], fuerza * (1 - (d / radio) ** 2)); s[k] -= e; quito += e; } } if (quito) this.sucio.needsUpdate = true; return quito / p.count;
  }
  limpieza() { let t = 0; const s = this.sucio.array; for (let k = 0; k < s.length; k++) t += min(1, s[k] * 1.4); return 1 - t / s.length; }
  huesoCerca(p) { let m = 1e9, q = this.h.lomo; const v = new T.Vector3(); for (const b of this.sk.bones) { if (/crin|cola[1-4]|oreja|quijada/.test(b.name)) continue; const d = v.setFromMatrixPosition(b.matrixWorld).distanceToSquared(p); if (d < m) { m = d; q = b; } } return q; }
  // Dónde toca un rayo: zonas redondas alrededor de los huesos
  tocado(rayo) {
    const Z = this.zonas ??= [['cara', 'cabeza', [0, -0.13, 0.15], 0.13], ['cara', 'cabeza', [0, -0.3, 0.33], 0.1], ['frente', 'cabeza', [0, 0, 0.06], 0.13], ['cuello', 'cuello2', [0, 0.1, 0.06], 0.17], ['cuello', 'cuello1', [0, 0.12, 0.12], 0.24], ['cruz', 'pecho', [0, 0.1, 0.12], 0.26], ['pecho', 'pecho', [0, -0.15, 0.25], 0.3], ['barriga', 'lomo', [0, -0.17, 0.03], 0.36], ['lomo', 'lomo', [0, -0.02, -0.12], 0.27], ['grupa', 'pelvis', [0, -0.08, -0.12], 0.33], ...['I', 'D'].flatMap((s) => [['mano', `ante${s}`, [0, -0.2, 0], 0.13], ['mano', `cana${s}`, [0, -0.15, 0], 0.1], ['casco', `casco${s}`, [0, -0.1, 0.05], 0.11], ['pata', `pierna${s}`, [0, -0.15, -0.15], 0.17], ['pata', `canaT${s}`, [0, -0.17, 0], 0.1], ['casco', `cascoT${s}`, [0, -0.1, 0.05], 0.11]]), ['cola', 'cola2', [0, -0.05, 0], 0.16], ['cola', 'cola3', [0, -0.1, 0], 0.15], ['crin', 'crin2', [0.09, -0.12, 0], 0.12]];
    let mejor = null; const c = new T.Vector3(), o = rayo.origin, d = rayo.direction; for (const [zona, h, p, r0] of Z) { const r = r0 * this.k, w = this.h[h]; c.set(...p).applyMatrix4(w.matrixWorld); const e = c.clone().sub(o), t = e.dot(d); if (t < 0) continue; const m2 = e.lengthSq() - t * t; if (m2 > r * r) continue; const q = t - Math.sqrt(r * r - m2); if (!mejor || q < mejor.t) mejor = { t: q, zona, hueso: h, p: o.clone().addScaledVector(d, q) }; } return mejor;
  }
  // — Movimiento —
  // o: { v, giro, suelo(x, z), salto: 0..1 | null, dir }
  mover(dt, o = {}) {
    dt = min(dt, 0.1); this.t += dt; const { h, A } = this, E = A.E, t = this.t, v = o.v ?? 0; this.v += (v - this.v) * min(1, dt * 8); const V = max(0, this.v) / this.k ** 0.5; let k = 0; while (k < AIRES.length - 2 && V > AIRES[k + 1].v) k++;
    const a = AIRES[k], b = AIRES[k + 1], e = tope((V - a.v) / (b.v - a.v)), m = (q) => mezcla(a[q], b[q], k === 0 ? 1 : suave(0.25, 0.75, e)), per = mezcla(a.T, b.T, k === 0 ? e : e), ap = m('b'), des = a.f.map((q, i) => mezcla(q, b.f[i], k === 0 ? 1 : suave(0.3, 0.7, e))), activo = suave(0.08, 0.7, V), antes = this.fase; if (V > 0.05) this.fase += dt / per; const fa = this.fase, P = this.pose, w = (n) => P[n]?.k ?? 0;
    // poses: suben y bajan solas
    for (const n in P) { const q = P[n]; q.t += dt; const sube = q.t < q.dura; q.k = tope(q.k + (sube ? dt : -dt) / q.paso); if (!sube && q.k <= 0) { delete P[n]; q.ok?.(); } }
    const cor = suave(0, 1, w('corveta')), rev = suave(0, 1, w('reverencia')), tum = suave(0, 1, w('tumbado')), sal = suave(0, 1, w('saludo')), esp = suave(0, 1, w('espanol')), bebe = suave(0, 1, w('beber')), piafe = suave(0, 1, w('piafe')), rel = suave(0, 1, w('relincho')), sac = w('sacudida'), pie = suave(0, 1, w('pie'));
    const S = o.salto ?? null, vuelo = S === null ? 0 : 1, bat = S === null ? 0 : 1 - suave(0, 0.12, S), rec = S === null ? 0 : suave(0.88, 1, S), dobla = S === null ? 0 : suave(0, 0.16, S) * (1 - suave(0.62, 0.9, S)), doblaT = S === null ? 0 : suave(0.2, 0.42, S) * (1 - suave(0.86, 1, S)); void bat; void rec;
    // tronco
    const tr = k >= 1 ? tope((V - 2.6) / 1.2) * (1 - tope((V - 4.4) / 1.4)) : 0, ga = suave(4.6, 6, V), bob = (m('bob') * activo) * (ga ? sin((fa - 0.05) * 2 * PI) * ga : 0) + tr * 0.038 * -cos(fa * 4 * PI) + activo * (1 - tr) * (1 - ga) * 0.012 * sin(fa * 4 * PI), res = sin(t * 1.5) * 0.004;
    const pit = -m('pit') * sin((fa - 0.3) * 2 * PI) * ga * activo; const mece = activo * (1 - ga) * 0.022 * sin(fa * 2 * PI);
    const X = { raizY: E.raiz[1] + bob + res - tum * (E.raiz[1] - 0.44) - rev * 0.16, raizZ: E.raiz[2], raizP: pit - cor * 0.72 + rev * 0.3, lomo: 0, pelvis: -pit * 0.8 + cor * 0.1 + doblaT * 0.12, pecho: pit * 0.3 - dobla * 0.1 };
    if (cor) { X.raizY += cor * 0.2; X.raizZ -= cor * 0.24; } if (rev) X.raizZ -= rev * 0.12;
    if (piafe) X.raizY += piafe * 0.03 * abs(sin(t * 7));
    h.raiz.position.set(E.raiz[0], X.raizY, X.raizZ); h.raiz.rotation.set(X.raizP, 0, mece * 0.6 + (this.incl += (tope((o.giro ?? 0) * V * 0.03, -0.24, 0.24) - this.incl) * min(1, dt * 5)) * -1 + tum * 0.1); h.lomo.rotation.set(X.lomo, 0, sac * sin(t * 34) * 0.07); h.pelvis.rotation.set(X.pelvis, -(o.giro ?? 0) * 0.05, mece * 0.8 + pie * 0.05); h.pecho.rotation.set(X.pecho, (o.giro ?? 0) * 0.05, -mece * 0.5);
    // posición de una articulación del tronco, en el plano del costado
    const fk = (cad, q) => { let y = X.raizY, z = X.raizZ, g = 0, ant = E.raiz; for (const [n, r] of cad) { g += r; const p = E[n] ?? q, dy = p[1] - ant[1], dz = p[2] - ant[2]; if (n === 'raiz') { ant = p; continue; } const g0 = g - r; y += dy * cos(g0) - dz * sin(g0); z += dy * sin(g0) + dz * cos(g0); ant = p; } return [y, z, g]; };
    const zanc = min(1.12, V * ap * per), alza = m('h') * activo;
    ['I', 'D'].forEach((s, i) => {
      for (const del of [1, 0]) {
        const id = del ? i : i + 2, n = del ? [`brazo${s}`, `ante${s}`, `cana${s}`, `casco${s}`] : [`muslo${s}`, `pierna${s}`, `canaT${s}`, `cascoT${s}`], R = n.map((q) => E[q]), [oy, oz, og] = fk(del ? [['raiz', X.raizP], ['lomo', X.lomo], ['pecho', X.pecho], [n[0], 0]] : [['raiz', X.raizP], ['lomo', X.lomo], ['pelvis', X.pelvis], [n[0], 0]]);
        const u = ((fa - des[id]) % 1 + 1) % 1, ta = u < ap; let fz, fy, flex; if (ta) { const q = u / ap; fz = zanc * (0.5 - q); fy = -0.02 * sin(q * PI) * activo; flex = -0.18 * sin(q * PI) * activo; } else { const q = (u - ap) / (1 - ap), l = q * q * (3 - 2 * q); fz = zanc * (l - 0.5); fy = alza * sin(PI * q ** (del ? 0.8 : 0.9)) * (del ? 1 : 0.85); flex = (del ? 1.15 : 0.95) * sin(PI * min(1, q * 1.15)) * activo; }
        if (ta && antes !== fa && ((antes - des[id]) % 1 + 1) % 1 > ap && this.alPisar && !vuelo) this.alPisar(id, V);
        let ty = R[3][1] + fy, tz = R[3][2] + fz * activo + (del ? 0.02 : 0) * activo, ab = 0;
        if (o.suelo && !vuelo) ty += tope(o.suelo(R[3][0], tz), -0.3, 0.3);
        // gestos con una sola pata
        if (del && i === 0 && sal) { ty = mezcla(ty, R[3][1] + 0.55 + sin(t * 7) * 0.09, sal); tz = mezcla(tz, 0.86, sal); flex = mezcla(flex, 0.5, sal); }
        if (del && esp) { const q = max(0, sin((fa - des[id]) * 2 * PI + 0.6)); ty += esp * q * 0.62; tz += esp * q * 0.32; }
        if (del && cor) { ty = mezcla(ty, oy - 0.42 + sin(t * 8 + i * 2) * 0.07, cor); tz = mezcla(tz, oz + 0.3, cor); flex = mezcla(flex, 1.2, cor); }
        if (rev && del) { if (i) { ty = mezcla(ty, 0.3, rev); tz = mezcla(tz, 0.2, rev); flex = mezcla(flex, 1.4, rev); } else tz += rev * 0.38; }
        if (del && piafe) { ty += piafe * max(0, sin(t * 7 + i * PI)) * 0.2; } if (!del && piafe) ty += piafe * max(0, sin(t * 7 + (1 - i) * PI)) * 0.12;
        if (P.pata && P.pata.cual === id) { const q = suave(0, 1, P.pata.k); ty = mezcla(ty, del ? 0.5 : 0.46, q); tz = mezcla(tz, del ? 0.12 : -0.98, q); flex = mezcla(flex, del ? 1.3 : 1, q); }
        if (!del && pie && i === 0) { ty += pie * 0.05; tz += pie * 0.06; flex = mezcla(flex, 0.55, pie); }
        if (vuelo) { if (del) { ty = mezcla(oy - 0.92, oy - 0.36, dobla); tz = mezcla(oz + 0.28 * (S > 0.5 ? 1 : -0.1), oz + 0.2, dobla); flex = mezcla(0.2, 1.75, dobla); ab = dobla * 0.55; } else { ty = mezcla(oy - 0.95, oy - 0.6, doblaT); tz = mezcla(oz - 0.5 * (S < 0.4 ? 1 : 0.2), oz - 0.42, doblaT); flex = mezcla(0.3, 1.1, doblaT); } }
        if (tum) { const q = tum; if (del) { ty = mezcla(ty, 0.12, q); tz = mezcla(tz, i ? 0.12 : 0.62, q); flex = mezcla(flex, i ? 1.7 : 0.7, q); ab += q * 0.35; } else { ty = mezcla(ty, 0.13, q); tz = mezcla(tz, -0.28 - i * 0.14, q); flex = mezcla(flex, 0.9, q); } }
        // hueso de arriba y luego dos huesos que llegan al menudillo
        const l0 = hypot(R[1][1] - R[0][1], R[1][2] - R[0][2]), l1 = hypot(R[2][1] - R[1][1], R[2][2] - R[1][2]), l2 = hypot(R[3][1] - R[2][1], R[3][2] - R[2][2]), a0r = alfa(R[1][1] - R[0][1], R[1][2] - R[0][2]), avan = tope((tz - R[3][2]) / 0.6, -1, 1);
        let a0 = a0r - og * 0.6 + (del ? 0.34 * avan + ab : 0.42 * avan + (vuelo ? 0.1 : 0)); if (!del && tum) a0 = mezcla(a0, 1.5, tum); const ey = oy - cos(a0) * l0, ez = oz + sin(a0) * l0; let dy = ty - ey, dz = tz - ez, D = hypot(dy, dz); const mx2 = l1 + l2 - 0.0015, mn = abs(l1 - l2) + 0.05; const Dc = tope(D, mn, mx2); dy *= Dc / D; dz *= Dc / D; const c0 = alfa(dy, dz), off = acos(tope((l1 * l1 + Dc * Dc - l2 * l2) / (2 * l1 * Dc), -1, 1)), a1 = c0 + (del ? off : -off), ky = ey - cos(a1) * l1, kz = ez + sin(a1) * l1, a2 = alfa(ey + dy - ky, ez + dz - kz);
        const r1 = alfa(R[2][1] - R[1][1], R[2][2] - R[1][2]), r2 = alfa(R[3][1] - R[2][1], R[3][2] - R[2][2]), g0 = a0r - a0, g1 = r1 - a1, g2 = r2 - a2; h[n[0]].rotation.x = g0 - og; h[n[1]].rotation.x = g1 - g0; h[n[2]].rotation.x = g2 - g1; h[n[3]].rotation.x = (vuelo || tum > 0.5 ? 0 : -g2 * 0) + flex + (fy < 0.015 && !vuelo && !tum && !cor ? -g2 : 0) * 1;
      }
    });
    // cuello y cabeza
    this.bajo += (this.bajoA - this.bajo) * min(1, dt * 2.6); this.mira.x += (this.miraA.x - this.mira.x) * min(1, dt * 4); this.mira.y += (this.miraA.y - this.mira.y) * min(1, dt * 4); const B = max(suave(0, 1, this.bajo), bebe), nod = activo * ((1 - ga) * (1 - tr) * 0.055 * sin(fa * 4 * PI + 0.9) + ga * 0.075 * sin(fa * 2 * PI + 2.6)), larga = suave(6, 12, V), my = this.mira.y * (1 - B), corr = -(X.raizP + X.pecho);
    h.cuello1.rotation.set(B * 1.16 + nod + larga * 0.3 + dobla * 0.32 + rev * 0.75 + my * 0.35 - rel * 0.2 + corr * 0.7 - tum * 0.12 - activo * 0.03 + sin(t * 0.8) * 0.012, this.mira.x * 0.38 + (o.giro ?? 0) * 0.13, sac * sin(t * 34 + 1) * 0.1); h.cuello2.rotation.set(B * 0.62 + nod * 0.5 + larga * 0.12 + dobla * 0.12 + rev * 0.4 + my * 0.3 - rel * 0.12, this.mira.x * 0.36 + (o.giro ?? 0) * 0.12, sac * sin(t * 34 + 2) * 0.16); h.cabeza.rotation.set(-B * 0.62 - nod * 0.9 - larga * 0.42 - dobla * 0.4 + my * 0.35 - rel * 0.42 + rev * 0.1 + corr * 0.25 + (P.asiente ? sin(t * 9) * 0.22 * P.asiente.k : 0), this.mira.x * 0.42 + (P.niega ? sin(t * 11) * 0.35 * P.niega.k : 0), this.mira.x * 0.14 + sac * sin(t * 34 + 3) * 0.2);
    this.boca += (this.bocaA - this.boca) * min(1, dt * 14); const mast = P.masca ? (0.5 + 0.5 * sin(t * 9)) * 0.16 * P.masca.k : 0; h.quijada.rotation.set(max(mast, this.boca * 0.3, rel * (0.2 + 0.1 * sin(t * 30))), 0, P.masca ? sin(t * 4.5) * 0.06 : 0);
    // orejas y ojos
    this.oreja += (this.orejaA - this.oreja) * min(1, dt * 6); const or = (s) => (sin(t * 0.7 + s * 2.1) > 0.93 ? 0.6 : 0); h.orejaI.rotation.set(-this.oreja * 1.0 - larga * 0.5, or(1) + this.oreja * 0.5, 0); h.orejaD.rotation.set(-this.oreja * 1.0 - larga * 0.5, -or(2) - this.oreja * 0.5, 0); this.parpadeo -= dt; if (this.parpadeo < -0.16) this.parpadeo = 2 + Math.random() * 4; const cie = max(this.parpadeo < 0 ? 1 : 0, w('dormir'), w('gusto') * 0.62); this.ojos.forEach((q) => { q.rotation.x += ((cie ? cie * 1.5 : 0.15) - q.rotation.x) * min(1, dt * 24); });
    // crin y cola con inercia
    const vy = (bob - (this.ult?.b ?? bob)) / max(dt, 0.004), vg = o.giro ?? 0; this.ult = { b: bob }; const M = this.muelle; M[1] += (-(M[0] * 60) - M[1] * 7 + vy * 9 + V * 1.1 + sac * sin(t * 30) * 60) * dt; M[0] = tope(M[0] + M[1] * dt, -0.7, 0.9); M[3] += (-(M[2] * 40) - M[3] * 5 - vg * 6 + sin(t * 1.3) * 0.5) * dt; M[2] = tope(M[2] + M[3] * dt, -0.6, 0.6);
    for (let q = 0; q < 6; q++) h[`crin${q}`].rotation.set(M[0] * 0.45 + sin(t * 1.7 + q) * 0.025, 0, M[0] * 0.42 + M[2] * 0.3 + sin(t * 2.1 + q * 0.8) * 0.03);
    const mosca = sin(t * 0.43) > 0.86 && V < 1 ? sin(t * 5.2) * 0.42 : 0, porte = (this.d.raza === 'arabe' ? 0.5 : 0) * activo + tr * 0.12; for (let q = 0; q < 5; q++) h[`cola${q}`].rotation.set((q ? 0.0 : 0.06 + porte * 0.9) + tope(V * 0.035, 0, 0.36) * (q < 3 ? 1 : 0.4) + M[0] * 0.16 - tum * (q === 0 ? -0.35 : 0) + (q ? sin(t * 2.4 - q) * 0.03 * (1 + V * 0.2) : 0), 0, mosca * (0.3 + q * 0.14) + M[2] * 0.3 + mece * 2);
  }
  gesto(n, dura = 1.4, paso = 0.35, mas = {}) { return new Promise((ok) => { this.pose[n]?.ok?.(); this.pose[n] = { t: 0, dura, paso, k: this.pose[n]?.k ?? 0, ok, ...mas }; }); }
  suelta(n) { if (this.pose[n]) this.pose[n].dura = 0; }
  fuera() { this.g.parent?.remove(this.g); this.geo.dispose(); this.pelo.geometry.dispose(); this.cuerpo.material.dispose(); this.pelo.material.dispose(); this.tela.mat.dispose(); this.sk.dispose(); }
}
