// Pinta el mundo por casillas y el escenario de los combates.
import * as T from '../../vendor/three.min.js';
import { CHAPA, CRISTAL, agua, ambiente, bola, caja, copa, ensuciar, fundir, juntar, lienzo, malla, mat, tono, tubo } from '../materia.js';
import { cartel, coche, edificio, encender } from '../barrio.js';
import { ALTO, animar, muneco } from '../muneco.js';
import { Pulido } from '../pulido.js';
import { ESPECIES, TIPOS } from './datos.js';
import { huevon, mover } from './bicho.js';
import { MONUMENTOS, texto } from './monumentos.js';
import { MUEBLES } from './muebles.js';
import { semilla } from './mundo.js';

export const S = 1.7; // lado de una casilla
const LUZ = {
  dia: { sol: '#fff0d4', q: 3.8, pos: [-9, 20, 9], hemi: ['#d9e8ff', '#94866a', 0.8], env: 0.62, cielo: '#bcd8ea', exp: 1, luces: 0 },
  tarde: { sol: '#ffcf94', q: 3.9, pos: [-16, 13, 8], hemi: ['#cbd6ee', '#8d765c', 0.75], env: 0.55, cielo: '#e4d3bd', exp: 1.03, luces: 0.15 },
  noche: { sol: '#ff9a62', q: 1.8, pos: [-16, 12, 7], hemi: ['#8f9fe0', '#7a5f62', 1.4], env: 0.6, cielo: '#5b628f', exp: 1.22, luces: 1 },
  cueva: { sol: '#ffd9a8', q: 1.5, pos: [-4, 18, 6], hemi: ['#6a7290', '#3a322c', 1.3], env: 0.35, cielo: '#17151c', exp: 1.1, luces: 0 },
  sala: { sol: '#fff3df', q: 2.6, pos: [-5, 18, 9], hemi: ['#f2ecff', '#8a7a68', 0.95], env: 0.6, cielo: '#1b1820', exp: 1, luces: 0 },
  volcan: { sol: '#ff8a5a', q: 3, pos: [-12, 14, 8], hemi: ['#a88a9a', '#5a3a30', 0.95], env: 0.5, cielo: '#6a4a52', exp: 1.08, luces: 0 },
};
const luzDe = (z) => (z.tipo === 'sala' ? 'sala' : z.bio === 'cueva' ? 'cueva' : z.bio === 'volcan' ? 'volcan' : z.id === 'madrid' ? 'noche' : ['sevilla', 'avila', 'a4', 'a3', 'ap2', 'estrecho', 'leon', 'a66'].includes(z.id) ? 'tarde' : 'dia');
const TINTE = { mancha: '#b9a660', desierto: '#d3b27c', dehesa: '#a3a052', galicia: '#5f9a4c', sierra: '#7a9a58', bosque: '#5f8a44' };

// Mancha de bordes suaves a partir de casillas: se dibuja en pequeño, se amplía y se recorta.
const chico = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function mancha(z, si, K) {
  const a = chico(z.w, z.h), g = a.getContext('2d'); g.fillStyle = '#fff';
  for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) if (si(z.t[y][x], x, y)) g.fillRect(x, y, 1, 1);
  const b = chico(z.w * 3, z.h * 3), gb = b.getContext('2d'); gb.imageSmoothingQuality = 'high'; gb.drawImage(a, 0, 0, b.width, b.height);
  const c = chico(z.w * K, z.h * K), gc = c.getContext('2d', { willReadFrequently: true }); gc.imageSmoothingQuality = 'high'; gc.drawImage(b, 0, 0, c.width, c.height);
  const d = gc.getImageData(0, 0, c.width, c.height), p = d.data; for (let k = 3; k < p.length; k += 4) { const v = p[k]; p[k] = v < 108 ? 0 : v > 146 ? 255 : (v - 108) * 6.7; } gc.putImageData(d, 0, 0); return c;
}
const tramas = new Map();
function trama(n) { // texturas que se repiten: briznas, arena, asfalto, losas
  if (!tramas.has(n)) { const c = chico(256, 256), g = c.getContext('2d'), az = semilla(n); const punto = (q, l, r) => { for (let k = 0; k < q; k++) { g.fillStyle = l[k % l.length]; const x = az() * 256, y = az() * 256, s = r * (0.4 + az()); g.fillRect(x, y, s, s); } };
    if (n === 'hierba') for (let k = 0; k < 4200; k++) { const x = az() * 256, y = az() * 256, l = 5 + az() * 9, a = -1.57 + (az() - 0.5) * 1.5; g.strokeStyle = ['rgba(30,58,14,.34)', 'rgba(196,214,110,.26)', 'rgba(74,110,34,.34)', 'rgba(140,130,60,.16)'][k % 4]; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    if (n === 'arena') { punto(5200, ['rgba(110,78,38,.2)', 'rgba(255,246,220,.28)', 'rgba(150,112,66,.18)'], 2); for (let k = 0; k < 24; k++) { g.strokeStyle = 'rgba(120,86,44,.1)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, k * 11); g.bezierCurveTo(80, k * 11 + 9, 170, k * 11 - 9, 256, k * 11); g.stroke(); } }
    if (n === 'asfalto') { punto(7600, ['rgba(255,255,255,.1)', 'rgba(0,0,0,.24)', 'rgba(190,180,165,.12)'], 1.9); g.strokeStyle = 'rgba(20,20,24,.3)'; g.lineWidth = 1.2; for (let k = 0; k < 3; k++) { g.beginPath(); let x = az() * 256, y = az() * 256; g.moveTo(x, y); for (let j = 0; j < 7; j++) { x += (az() - 0.5) * 50; y += az() * 24; g.lineTo(x, y); } g.stroke(); } }
    if (n === 'losa') { for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const x = i * 64 + (j % 2) * 32, v = Math.floor(az() * 34); g.fillStyle = `rgba(${v < 17 ? '255,250,238' : '92,80,66'},${0.05 + (v % 17) / 130})`; for (const o of [0, -256]) { g.fillRect(x + o + 1, j * 32 + 1, 62, 30); } g.strokeStyle = 'rgba(66,58,48,.42)'; g.lineWidth = 1.6; g.strokeRect(x, j * 32, 64, 32); g.strokeRect(x - 256, j * 32, 64, 32); } punto(1500, ['rgba(60,50,40,.13)', 'rgba(255,255,255,.12)'], 1.8); }
    tramas.set(n, c); }
  return tramas.get(n);
}
const COLOR_RUTA = { mancha: '#a3a054', desierto: '#c9a86e', dehesa: '#93994a', galicia: '#4f8a40', sierra: '#6b8e4c', bosque: '#4f7c3a' };
const cesped = (z) => COLOR_RUTA[z.bio] ?? '#6b9444';
function plano(z) {
  const K = z.w * z.h > 3000 ? 22 : 30, W = z.w * K, H = z.h * K;
  const t = lienzo(W, H, (g) => {
    const llena = (color, tr, m) => { const c = m ? chico(W, H) : null, q = c ? c.getContext('2d') : g; q.fillStyle = color; q.fillRect(0, 0, W, H); if (tr) { q.fillStyle = q.createPattern(trama(tr), 'repeat'); q.fillRect(0, 0, W, H); } if (m) { q.globalCompositeOperation = 'destination-in'; q.imageSmoothingQuality = 'high'; q.drawImage(m, 0, 0, W, H); g.drawImage(c, 0, 0); } };
    const hay = (c) => z.t.some((f) => f.includes(c)), KM = 12;
    if (z.tipo === 'sala') { const f = { hospital: ['#e4ecec', '#d3e0e2'], tienda: ['#eeeae0', '#ded8ca'], motor: ['#c9ccce', '#bfc3c6'], puerto: ['#d9d4c8', '#cbc5b6'], aeropuerto: ['#d6d8da', '#c8cbce'], laboratorio: ['#dfe6ea', '#d0dade'] }[z.clase]; for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) { if (z.clase === 'casa') { for (let q = 0; q < 3; q++) { g.fillStyle = tono('#b98a5a', 0.86 + (((x >> 1) * 7 + y * 3 + q * 5) % 9) * 0.035); g.fillRect(x * K, y * K + (q * K) / 3, K, K / 3 - 1); } } else { g.fillStyle = f ? f[(x + y) % 2] : (x + y) % 2 ? '#d9cbb4' : '#c9b89c'; g.fillRect(x * K, y * K, K, K); } if (!z.clase && x >= 6 && x <= 8) { g.fillStyle = TIPOS[z.def.tipoSala]?.c ?? '#a02c3c'; g.fillRect(x * K, y * K, K, K); if (x !== 7) { g.fillStyle = '#e6b445'; g.fillRect(x === 6 ? x * K + 3 : (x + 1) * K - 6, y * K, 3, K); } } } return; }
    const base = { c: ['#6f665e', 'arena'], v: ['#4e3f3c', 'arena'], a: ['#dcc592', 'arena'] }[z.t[1][1]] ?? [cesped(z), 'hierba']; llena(...base);
    const az = semilla(`s${z.id}`); for (let k = 0; k < 90; k++) { const x = az() * W, y = az() * H, r = 30 + az() * 110, d = g.createRadialGradient(x, y, 1, x, y, r), c = k % 2 ? '60,76,24' : '214,206,120'; d.addColorStop(0, `rgba(${c},.17)`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); }
    if (base[1] === 'hierba' && hay('a')) llena('#dcc592', 'arena', mancha(z, (c) => c === 'a' || c === '~', KM));
    else if (hay('~')) llena('#b9a878', 'arena', mancha(z, (c, x, y) => c === '~' || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => z.t[y + j]?.[x + i] === '~'), KM));
    if (hay(',')) llena(tono(base[1] === 'hierba' ? base[0] : '#8a8a4a', 0.72), 'hierba', mancha(z, (c) => c === ',', KM));
    if (hay('p')) llena(z.tipo === 'ciudad' ? '#c3bbad' : z.oscuro ? '#887c6e' : '#b99f72', z.tipo === 'ciudad' ? 'losa' : 'arena', mancha(z, (c) => c === 'p' || (c === 'r' && z.tipo === 'ciudad'), KM));
    if (hay('r')) {
      if (z.tipo === 'ciudad') { const m = mancha(z, (c) => c === 'r', KM); llena('#e6e1d6', null, m); const f = mancha(z, (c) => c === 'r', KM), q = f.getContext('2d'); q.globalCompositeOperation = 'destination-in'; for (const [i, j] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) q.drawImage(m, i, j); llena('#4d5056', 'asfalto', f);
        g.fillStyle = 'rgba(244,241,232,.85)'; for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) { const r = (i, j) => (z.dentro(x + i, y + j) ? z.t[y + j][x + i] === 'r' : true); if (z.t[y][x] !== 'r' || ![[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].every(([i, j]) => r(i, j))) continue; const v = !r(-2, 0) !== !r(3, 0) || (!r(-2, 0) && !r(2, 0)), ho = !r(0, -2) && !r(0, 2), ve = !r(-2, 0) && !r(2, 0); void v; if (ho) g.fillRect((x + 0.2) * K, (y + 0.46) * K, K * 0.6, K * 0.07); else if (ve) g.fillRect((x + 0.46) * K, (y + 0.2) * K, K * 0.07, K * 0.6); }
        for (const [px, py, v] of z.def.cebra ?? []) for (let k = 0; k < 6; k++) v ? g.fillRect((px - 1.4 + k * 0.5) * K, py * K, K * 0.28, K * 1.2) : g.fillRect(px * K, (py - 1.4 + k * 0.5) * K, K * 1.2, K * 0.28);
      } else { const c = z.curva; g.lineCap = g.lineJoin = 'round'; const traza = (w, col, dash = []) => { g.strokeStyle = col; g.lineWidth = w * K; g.setLineDash(dash.map((d) => d * K)); g.beginPath(); c.forEach(([x, y], k) => (k ? g.lineTo((x + 0.5) * K, (y + 0.5) * K) : g.moveTo((x + 0.5) * K, (y + 0.5) * K))); g.stroke(); }; traza(3.75, 'rgba(120,108,84,.75)'); traza(3.4, '#56595f'); traza(3.4, g.createPattern(trama('asfalto'), 'repeat')); traza(2.95, '#ece8dc'); traza(2.8, '#4b4e54'); traza(2.8, g.createPattern(trama('asfalto'), 'repeat')); g.lineCap = 'butt'; traza(0.075, '#f2efe4', [0.75, 0.75]); g.setLineDash([]); }
    }
    ensuciar(g, W, H, 34, 200);
    if (hay('~')) { g.globalCompositeOperation = 'destination-out'; g.imageSmoothingQuality = 'high'; g.drawImage(mancha(z, (c) => c === '~', KM), 0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  });
  return t;
}
// Eje suave de la carretera
export function curvar(z) {
  if (z.curva || !z.cam) return z.curva;
  let p = z.cam.filter((_, k) => k % 3 === 0 || k === z.cam.length - 1).map((q) => [...q]); for (let k = 0; k < 6; k++) p = p.map((q, i) => (i && i < p.length - 1 ? [(p[i - 1][0] + q[0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + q[1] * 2 + p[i + 1][1]) / 4] : q));
  const fuera = ([x, y], [a, b]) => { const l = Math.hypot(x - a, y - b) || 1; return [x + ((x - a) / l) * 1.5, y + ((y - b) / l) * 1.5]; }, borde = ([x, y]) => x < 1 || y < 1 || x > z.w - 2 || y > z.h - 2;
  const l = [...(borde(p[0]) ? [fuera(p[0], z.cam[2])] : []), ...p, ...(borde(p.at(-1)) ? [fuera(p.at(-1), z.cam.at(-3))] : [])], c = new T.CatmullRomCurve3(l.map(([x, y]) => new T.Vector3(x, 0, y))); z.eje = c;
  return (z.curva = c.getSpacedPoints(l.length * 4).map((q) => [q.x, q.z]));
}
// — Hierba: briznas curvas que se mecen y se apartan al pasar —
const viento = { uT: { value: 0 }, uP: { value: new T.Vector3() } };
const briznas = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, side: T.DoubleSide });
briznas.onBeforeCompile = (s) => { Object.assign(s.uniforms, viento); s.vertexShader = `uniform float uT; uniform vec3 uP;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
  vec4 gw = vec4(transformed, 1.);
  #ifdef USE_INSTANCING
  gw = instanceMatrix * gw;
  #endif
  gw = modelMatrix * gw; float alt = max(0., position.y);
  float v = sin(gw.x * .5 + gw.z * .21 + uT * 1.6) + .5 * sin(gw.z * 1.1 + uT * 2.9 + gw.x * .7);
  transformed.x += v * .13 * alt * (.4 + alt); transformed.z += v * .06 * alt;
  vec2 dp = gw.xz - uP.xz; float dl = length(dp); float ap = smoothstep(1.5, .25, dl) * step(.02, alt);
  transformed.xz += dp / max(dl, .05) * ap * alt * .55; transformed.y *= 1. - ap * .5;`); };
function manojo(n, alto, ancho, espiga) {
  const p = [], c = [], q = [], az = semilla(`m${n}${alto}`);
  for (let k = 0; k < n; k++) { const x = (az() - 0.5) * S * 1.1, z = (az() - 0.5) * S * 1.1, a = az() * 6.3, h = alto * (0.55 + az() * 0.75), w = ancho * (0.7 + az() * 0.6), ix = (az() - 0.5) * h * 0.9, iz = (az() - 0.5) * h * 0.9, cx = Math.cos(a) * w, cz = Math.sin(a) * w, tn = 0.8 + az() * 0.4;
    const P0 = [x - cx, 0, z - cz], P1 = [x + cx, 0, z + cz], P2 = [x - cx * 0.7 + ix * 0.3, h * 0.55, z - cz * 0.7 + iz * 0.3], P3 = [x + cx * 0.7 + ix * 0.3, h * 0.55, z + cz * 0.7 + iz * 0.3], P4 = [x + ix, h, z + iz], col = [0.42, 0.42, 0.95, 0.95, 1.5].map((v) => v * tn), seca = espiga && k % 4 === 0;
    [[P0, 0], [P1, 1], [P2, 2], [P1, 1], [P3, 3], [P2, 2], [P2, 2], [P3, 3], [P4, 4]].forEach(([v, i]) => { p.push(...v); c.push(col[i] * (seca ? 1.5 : 1), col[i] * (seca ? 1.12 : 1), col[i] * (seca ? 0.95 : 0.8)); q.push(ix * 0.3, 1, iz * 0.3 + 0.2); }); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(c), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(q), 3)); return g;
}
const MATA = manojo(46, 0.86, 0.045, true), CORTA = manojo(34, 0.24, 0.028);
// Cielo pintado, con nubes y sierra al fondo
const cielos = new Map();
function cielo(clave) {
  if (!cielos.has(clave)) { const l = { dia: ['#2f74c4', '#8fc2ea', '#e4eef2', '#8fa9a4'], tarde: ['#4a6fae', '#d9b79a', '#ffdca4', '#9a8a86'], noche: ['#1d2b62', '#6a5f9a', '#f0a078', '#4a4666'], volcan: ['#4a3a52', '#a0605a', '#f09a60', '#4a3038'] }[clave] ?? ['#17151c', '#17151c', '#17151c', '#17151c'], az = semilla(`c${clave}`); cielos.set(clave, lienzo(2048, 1024, (g) => { const d = g.createLinearGradient(0, 0, 0, 540); d.addColorStop(0, l[0]); d.addColorStop(0.6, l[1]); d.addColorStop(0.98, l[2]); g.fillStyle = d; g.fillRect(0, 0, 2048, 1024); if (clave === 'cueva' || clave === 'sala') return; const sol = g.createRadialGradient(560, 300, 4, 560, 300, 210); sol.addColorStop(0, 'rgba(255,250,225,1)'); sol.addColorStop(0.1, 'rgba(255,240,195,.75)'); sol.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = sol; g.fillRect(300, 60, 520, 480); for (let k = 0; k < 26; k++) { const x = az() * 2048, y = 170 + az() * 270, e = 0.5 + (y / 440) * 0.5; for (let j = 0; j < 22; j++) { const r = (16 + az() * 40) * e, a = x + (az() - 0.5) * 230 * e, b = y + (az() - 0.7) * 34 * e, q = g.createRadialGradient(a, b - r * 0.3, 1, a, b, r); q.addColorStop(0, clave === 'noche' ? 'rgba(240,180,170,.26)' : 'rgba(255,255,255,.36)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; for (const o of [0, 2048, -2048]) g.fillRect(a - r + o, b - r, r * 2, r * 2); } } for (const [c, h, y0] of [[l[3], 40, 516], [tono(l[3], 0.82), 24, 522]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 540); for (let x = 0; x <= 2048; x += 8) { const u = (x / 2048) * Math.PI * 2; g.lineTo(x, y0 - Math.abs(Math.sin(u * 5 + h) * 0.6 + Math.sin(u * 11) * 0.3 + Math.sin(u * 23) * 0.12) * h); } g.lineTo(2048, 540); g.fill(); } g.fillStyle = tono(l[3], 0.8); g.fillRect(0, 524, 2048, 500); })); }
  return cielos.get(clave);
}
const base0 = (z) => ({ a: '#a8a25c', c: '#6f665e', v: '#5a4a40' }[z.t[1][1]] ?? cesped(z));
const BASE_SECA = ['a', 'c', 'v', '~'];
const protos = new Map();
const lerp = (a, b, k) => a + (b - a) * k;
export const GIRO = { S: 0, N: Math.PI, E: Math.PI / 2, O: -Math.PI / 2 };
const cortos = new Map(); // edificios repetidos: se construyen una vez y se comparten
function bloquePisos(c, k, sencillo) { const w = c.w * S - 0.15, d = c.h * S - 0.5, id = `${w}|${d}|${c.alto}|${c.col}|${c.tip}|${sencillo ? 1 : k % 3}`; if (!cortos.has(id)) { const e = edificio([-w / 2, -d / 2, w / 2, d / 2, c.alto, c.col, c.tip], (k % 3) + 3, sencillo); e.traverse((o) => { o.userData.fijo = true; }); cortos.set(id, e); } return cortos.get(id).clone(); }

export class Escena {
  constructor(dom) {
    this.dom = dom;
    const r = (this.r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }));
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping;
    dom.prepend(r.domElement);
    this.env = ambiente(r);
    this.camara = new T.PerspectiveCamera(36, 1, 0.3, 230);
    if (matchMedia('(pointer: fine)').matches) this.pulido = new Pulido(r);
    this.movil = matchMedia('(pointer: coarse)').matches; this.calidad = 2; this.media = 0.016; this.n = 0; this.t = 0; this.anims = new Set(); this.otros = new Map(); this.mira = new T.Vector3();
    this.modo = 'mundo';
    addEventListener('resize', () => this.medir());
    this.medir();
  }
  medir() {
    const w = this.dom.clientWidth || innerWidth, h = this.dom.clientHeight || innerHeight;
    this.r.setPixelRatio(Math.min(devicePixelRatio, this.calidad === 0 ? 0.8 : this.movil ? 1.35 : w * h > 900000 ? 1.25 : 1.6));
    this.r.setSize(w, h); this.camara.aspect = w / h; this.alto = w < h; this.off = -1; this.camara.clearViewOffset();
    this.camara.fov = this.alto ? 56 : 44; this.camara.updateProjectionMatrix();
  }
  // Animación: f recibe de 0 a 1; la promesa se cumple al acabar.
  anima(seg, f = () => {}) { return new Promise((ok) => { this.anims.add({ t: 0, d: seg, f, ok }); }); }
  luz(esc, clave) {
    const H = LUZ[clave], sol = new T.DirectionalLight(H.sol, H.q);
    esc.background = new T.Color(H.cielo); esc.environment = this.env; esc.environmentIntensity = H.env;
    esc.add(new T.HemisphereLight(...H.hemi), sol, sol.target);
    sol.castShadow = this.calidad > 0; sol.shadow.mapSize.set(...(this.movil ? [1024, 1024] : [2048, 2048])); sol.shadow.normalBias = 0.05; sol.shadow.bias = -0.0004;
    Object.assign(sol.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 70 });
    esc.userData = { sol, H }; encender(H.luces);
    return sol;
  }
  limpiar(esc) { esc?.traverse((o) => { if (o.geometry && !o.userData.fijo) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material?.map && o.userData.suyo) { o.material.map.dispose(); o.material.dispose(); } }); }

  // — Mundo abierto: un único escenario al que se añaden y se quitan zonas según te mueves —
  preparar(aspecto, estado) {
    this.estado = estado; const e = (this.mundo = new T.Scene()); this.zonas = new Map(); this.gente = new Map(); this.casas = []; this.tesoros = new Map(); this.trafico = [];
    this.solMundo = this.luz(e, 'dia'); Object.assign(this.solMundo.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, far: 110 }); this.solMundo.shadow.camera.updateProjectionMatrix();
    this.hemi = e.children.find((o) => o.isHemisphereLight); e.fog = new T.Fog('#bcd8ea', 40, 120); e.background = null;
    this.boveda = new T.Mesh(new T.SphereGeometry(190, 40, 24), new T.MeshBasicMaterial({ map: cielo('dia'), side: T.DoubleSide, fog: false, depthWrite: false, toneMapped: false })); this.boveda.renderOrder = -5; e.add(this.boveda);
    this.llano = new T.Mesh(new T.PlaneGeometry(420, 420).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#6b9444', roughness: 1 })); this.llano.position.y = -0.55; e.add(this.llano);
    this.cesp = new T.InstancedMesh(CORTA, briznas, 1500); this.cesp.frustumCulled = false; this.cesp.receiveShadow = true; this.cesp.userData.fijo = true; e.add(this.cesp);
    this.interior = new T.Group(); e.add(this.interior); this.giro = 0; this.alza = 0.42; this.dist = 11.5;
    this.vestir(aspecto);
    this.flotador = fundir(juntar(malla(new T.TorusGeometry(0.85, 0.3, 12, 28).rotateX(Math.PI / 2), '#f58ab0', 0, 0.2, 0, { roughness: 0.3 }), tubo(0.13, 0.17, 0.9, '#f58ab0', 0, 0.75, 0.75), bola(0.23, '#f58ab0', 0, 1.25, 0.8), bola(0.1, '#1c1d21', 0, 1.2, 1.03)));
    const b = MONUMENTOS.bici(0); b.rotation.y = -Math.PI / 2; b.scale.setScalar(1.18); this.bici = fundir(juntar(b)); this.coche = fundir(coche('#c8402f')); this.coche.scale.setScalar(1.12);
    for (const o of [this.flotador, this.bici, this.coche]) { o.visible = false; e.add(o); }
  }
  vestir(a) { if (this.yo) this.mundo.remove(this.yo); this.yo = muneco(a); this.yo.scale.setScalar(0.94); this.mundo.add(this.yo); }
  acompana(h) { const k = h ? `${h.id}${h.bri}` : ''; if (this.masK === k) return; this.masK = k; if (this.mas) this.mundo.remove(this.mas); this.mas = h ? huevon(h.id, h.bri) : null; if (this.mas) { this.mas.scale.multiplyScalar(0.62); this.mas.position.copy(this.yo.position); this.mas.userData.s = this.mas.scale.x; this.mundo.add(this.mas); } }
  async traer(z, off, urgente) {
    if (this.zonas.has(z.id)) return this.zonas.get(z.id).listo;
    const g = new T.Group(), Z = { z, off, g, ids: [], casas: [], coches: [] }; g.position.set(off.x * S, 0, off.y * S); this.zonas.set(z.id, Z);
    let ok; Z.listo = new Promise((r) => { ok = r; }); let t0 = performance.now();
    const respira = async () => { if (!urgente && performance.now() - t0 > 9) { await new Promise((r) => setTimeout(r, 12)); t0 = performance.now(); } return this.zonas.get(z.id) === Z; };
    (z.tipo === 'sala' ? this.interior : this.mundo).add(g); curvar(z);
    const W = z.w * S, H = z.h * S, tx = plano(z), agujero = z.t.some((f) => f.includes('~')); if (!await respira()) return ok();
    const suelo = new T.Mesh(new T.PlaneGeometry(W, H).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: tx, bumpMap: tx, bumpScale: 1.6, roughness: 0.93, alphaTest: agujero ? 0.5 : 0 })); suelo.position.set(W / 2 - S / 2, 0, H / 2 - S / 2); suelo.receiveShadow = true; suelo.userData.suyo = true; g.add(suelo);
    if (agujero) { const mar = z.bio === 'mar' || z.def.mar, ex = mar ? 50 : 0; Z.agua = agua(mar ? '#1f86a8' : '#2f8a96', [W / 9, H / 9], { roughness: 0.06, metalness: 0.25, bumpScale: 4 }); const m = new T.Mesh(new T.PlaneGeometry(W + (z.def.mar === 'E' ? ex * 2 : 0) + (z.bio === 'mar' ? ex : 0), H + (z.def.mar && z.def.mar !== 'E' ? ex * 2 : 0)).rotateX(-Math.PI / 2), Z.agua); m.position.set(W / 2 - S / 2 - (z.bio === 'mar' ? ex / 2 : 0), -0.24, H / 2 - S / 2); m.receiveShadow = true; g.add(m); }
    // objetos repetidos
    const grupos = new Map();
    for (const o of z.objs) {
      if (o.mueble) { const m = fundir(MUEBLES[o.tipo](o.tipo === 'mostrador' ? o.c : o.c ?? 0, o.tipo === 'mostrador' ? { tienda: 4, motor: 3 }[z.clase] ?? 5 : 0), true); m.position.set(o.x * S, 0, o.y * S); g.add(m); continue; }
      if (o.mon) { const m = fundir(MONUMENTOS[o.tipo](1), true), e = { cantos: 0.72, agora: 0.9, ojo: 0.62, alcachofa: 0.95 }[o.tipo] ?? 1; m.scale.setScalar(e); m.position.set(o.x * S, 0, o.y * S); g.add(m); Z.casas.push({ x0: o.x - 1.6, x1: o.x + 1.6, y0: o.y - 1.6, y1: o.y + 1.6, alto: o.alta ? 30 : 5, mon: !o.alta }); if (!await respira()) return ok(); continue; }
      const k = `${o.tipo}${(o.x * 7 + o.y * 3) % 3}`; if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(o);
    }
    const q = new T.Object3D(), repetir = (proto, l, pon) => { for (const m of proto.children) { const i = new T.InstancedMesh(m.geometry, m.material, l.length); l.forEach((o, k) => { pon(o, k); q.updateMatrix(); i.setMatrixAt(k, q.matrix); }); i.castShadow = m.castShadow; i.receiveShadow = true; i.userData.fijo = true; i.computeBoundingSphere(); g.add(i); } };
    // arboleda de fuera, para que no se vea el fin del mundo
    if (z.tipo !== 'sala' && !z.oscuro) { const az = semilla(`f${z.id}`), tp = z.objs.find((o) => ['arbol', 'pino', 'olivo', 'penasco', 'palmera'].includes(o.tipo))?.tipo ?? 'arbol', lej = []; for (let k = 0; k < 150; k++) { const l = Math.floor(az() * 4), u = az(), v = 1.5 + az() * 13, x = l < 2 ? u * z.w : l === 2 ? -v : z.w + v, y = l < 2 ? (l ? -v : z.h + v) : u * z.h; if (!this.estado.zonaEn(off.x + x, off.y + y) && !(z.def.mar && (z.def.mar === 'E' ? x > z.w : z.def.mar === 'S' ? y > z.h : y < 0)) && z.bio !== 'mar') lej.push({ tipo: tp, x, y, lejos: true }); } const k = `${tp}0`; if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(...lej); }
    const TAL = { arbol: 1.02, pino: 0.95, cipres: 0.92, olivo: 1, palmera: 0.95, naranjo: 1, farola: 1.05, banco: 0.85, penasco: 1.05, maceta: 0.95 };
    for (const [k, l] of grupos) { const tipo = k.slice(0, -1), n = Number(k.at(-1)), id = `${tipo}${n}`; if (!protos.has(id)) protos.set(id, fundir((MONUMENTOS[tipo] ?? MONUMENTOS.arbol)(n * 3 + 1), true)); repetir(protos.get(id), l, (o) => { const v = ((Math.floor(o.x) * 31 + Math.floor(o.y) * 17) % 10) / 10, fijo = ['farola', 'banco', 'valla', 'columna', 'metro', 'muro', 'sombrilla'].includes(tipo); q.position.set(o.x * S + (fijo ? 0 : (v - 0.5) * 0.4), o.lejos ? -0.5 : 0, o.y * S + (fijo ? 0 : (0.5 - v) * 0.3)); q.rotation.y = fijo ? (tipo === 'muro' && (o.x <= 1 || o.x >= z.w - 2) ? Math.PI / 2 : 0) : v * 6.3; q.scale.setScalar((TAL[tipo] ?? 1) * (fijo ? 1 : (o.lejos ? 1.1 : 0.88) + Math.abs(v) * 0.35)); }); if (!await respira()) return ok(); }
    const alta = []; for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) if (z.t[y][x] === ',' && !z.sol[y][x]) { alta.push([x, y]); if (!this.movil) alta.push([x + 0.37, y + 0.31]); }
    if (alta.length) { const i = new T.InstancedMesh(MATA, briznas, alta.length), c0 = new T.Color(base0(z)), c = new T.Color(); alta.forEach(([x, y], k) => { const v = ((x * 13 + y * 29) % 10) / 10; q.position.set(x * S, 0, y * S); q.rotation.y = v * 6.3; q.scale.set(1, 0.82 + v * 0.45, 1); q.updateMatrix(); i.setMatrixAt(k, q.matrix); i.setColorAt(k, c.copy(c0).multiplyScalar(1.05 + v * 0.5)); }); i.receiveShadow = true; i.userData.fijo = true; i.computeBoundingSphere(); g.add(i); }
    // edificios
    for (const [k, c] of z.casas.entries()) {
      const w = c.w * S - 0.15, d = c.h * S - 0.5, b = new T.Group(), cl = c.clase;
      const col = { hospital: '#e9ecea', tienda: '#e4dccb', gimnasio: '#e6dac0', moncloa: '#f4f1ea', laboratorio: '#dfe6ea', motor: '#d4d8da', puerto: '#e4ebee', aeropuerto: '#e4e8ea' }[cl] ?? tono(c.color, 0.94 + (k % 3) * 0.06), tip = { gimnasio: 'museo', moncloa: 'museo', hospital: 'lamas', aeropuerto: 'europa', puerto: 'europa', motor: 'grande' }[cl] ?? (cl === 'casa' ? c.tipo2 ? 'bronce' : c.tipo : '');
      b.add(bloquePisos({ ...c, col, tip }, k)); const px = (c.puerta - (c.w - 1) / 2) * S, z1 = d / 2;
      if (cl === 'casa') b.add(fundir(juntar(caja(1.35, 2.3, 0.14, '#5a3a26', px, 1.15, z1 + 0.16), caja(1.6, 0.14, 0.7, '#cfc6b6', px, 0.07, z1 + 0.45), bola(0.06, '#e6b445', px + 0.45, 1.15, z1 + 0.26), caja(1.7, 0.12, 0.6, '#8a8f94', px, 2.5, z1 + 0.35)))); else {
        const [f, t] = { hospital: ['#ffffff', '#1f6fa8'], tienda: c.rot === 'Mercadoña' ? ['#2f8f5a', '#fff6d8'] : ['#c8402f', '#fff6d8'], gimnasio: ['#1d2230', '#ffd36b'], moncloa: ['#5a1f2a', '#ffe9c0'], laboratorio: ['#2f5f8a', '#ffffff'], motor: ['#22303c', '#ffd36b'], puerto: ['#1f5fae', '#ffffff'], aeropuerto: ['#22262c', '#ffc94a'] }[cl], nom = { gimnasio: 'GIMNASIO', moncloa: 'LA MONCLOA', laboratorio: 'LABORATORIO YEMA', motor: 'BICIS Y COCHES', puerto: 'FERRIS', aeropuerto: 'AEROPUERTO' }[cl] ?? c.rot.toUpperCase(), an = Math.min(w * 0.94, 9.5), r = texto(nom, an, 1.25, f, t); r.position.set(0, 3.45, z1 + 0.62); r.userData.suyo = true; b.add(r, caja(an + 0.1, 1.35, 0.12, tono(f, 0.7), 0, 3.45, z1 + 0.53));
        b.add(fundir(juntar(caja(2.5, 2.5, 0.16, tono(t, 0.7), px, 1.25, z1 + 0.1), caja(2.1, 2.15, 0.1, '#bfe4ee', px, 1.12, z1 + 0.18, { emissive: '#6a9aa8', emissiveIntensity: 0.6, ...CRISTAL }), caja(0.06, 2.15, 0.14, '#6b7278', px, 1.12, z1 + 0.2), caja(3, 0.06, 1, cl === 'gimnasio' || cl === 'moncloa' ? '#a02c3c' : '#6b7278', px, 0.04, z1 + 0.6))));
        if (cl === 'hospital') b.add(fundir(juntar(caja(0.5, 2.2, 0.16, '#d8342a', -w / 2 + 1.5, c.alto - 1.8, z1 + 0.4, { emissive: '#8a1410' }), caja(2.2, 0.5, 0.16, '#d8342a', -w / 2 + 1.5, c.alto - 1.8, z1 + 0.4, { emissive: '#8a1410' }), caja(5, 0.25, 2.2, '#f4f4f0', px, 2.75, z1 + 1.1), tubo(2, 2, 0.12, '#7d8288', 0, c.alto + 0.5, 0), caja(0.3, 0.05, 2, '#ffffff', -0.6, c.alto + 0.6, 0), caja(0.3, 0.05, 2, '#ffffff', 0.6, c.alto + 0.6, 0), caja(1.2, 0.05, 0.3, '#ffffff', 0, c.alto + 0.6, 0))));
        if (cl === 'gimnasio' || cl === 'moncloa') b.add(fundir(juntar(...[-1, 1].flatMap((s) => [tubo(0.24, 0.28, 2.7, '#f6f0e2', px + s * 1.8, 1.35, z1 + 0.6), tubo(0.04, 0.04, 3, '#d9dde0', s * w * 0.4, c.alto + 1.3, 0), caja(1.2, 0.7, 0.04, s > 0 ? '#e6b445' : '#b3173c', s * w * 0.4 + 0.6, c.alto + 2.4, 0)])))); if (cl === 'aeropuerto') b.add(fundir(juntar(tubo(0.8, 1, 7, '#dfe3e6', w / 2 - 1.6, c.alto + 2.5, -1), tubo(1.5, 1.1, 1.3, '#2f4a5a', w / 2 - 1.6, c.alto + 6.6, -1, CRISTAL))));
      }
      b.position.set((c.x + (c.w - 1) / 2) * S, 0, (c.y + (c.h - 1) / 2) * S); g.add(b); Z.casas.push({ g: b, x0: c.x - 0.5, x1: c.x + c.w - 0.5, y0: c.y - 0.5, y1: c.y + c.h - 0.5, alto: c.alto }); if (!await respira()) return ok();
    }
    // barrio de fondo
    if (z.tipo === 'ciudad' && !z.def.pueblo) { let n = 0; for (let k = 0; k < 90 && n < 16; k++) { const l = k % 4, u = ((k * 37) % 100) / 100, v = 5 + (k % 3) * 5, x = l < 2 ? u * z.w : l === 2 ? -v - 4 : z.w + v - 1, y = l < 2 ? (l ? -v - 3 : z.h + v) : u * z.h; if ([[0, 0], [6, 0], [0, 5], [6, 5]].some(([i, j]) => this.estado.zonaEn(off.x + x + i, off.y + y + j)) || (z.def.mar && (z.def.mar === 'E' ? x > z.w - 8 : z.def.mar === 'S' ? y > z.h - 9 : y < 0)) || Z.casas.some((c) => c.lejos && Math.abs(c.x0 - x) < 7 && Math.abs(c.y0 - y) < 6)) continue; n++; const b = bloquePisos({ w: 6, h: 5, alto: 9 + (k % 3) * 3, col: tono(z.def.casas[1], 0.95), tip: z.def.casas[0] === 'museo' ? '' : z.def.casas[0] }, k, true); b.position.set((x + 2.5) * S, -0.5, (y + 2) * S); g.add(b); Z.casas.push({ x0: x, x1: x + 6, y0: y, y1: y + 5, alto: 9, lejos: true }); if (!await respira()) return ok(); } }
    if (z.tipo === 'sala') { const c = { hospital: '#dcebee', tienda: '#efe9da', casa: ['#e9d9bd', '#cfe0d8', '#e6cfc6'][z.w % 3], motor: '#cfd4d8', puerto: '#d3e2ea', aeropuerto: '#dfe3e6', laboratorio: '#d6e4ea' }[z.clase] ?? '#e9dfca', p = juntar(caja(z.w * S, 4.6, 0.5, c, ((z.w - 1) * S) / 2, 2.3, 0.6), caja(z.w * S, 0.4, 0.6, tono(c, 0.7), ((z.w - 1) * S) / 2, 0.2, 0.62), ...[0, z.w - 1].map((x) => caja(0.5, 4.6, z.h * S, tono(c, 0.93), x * S, 2.3, ((z.h - 1) * S) / 2)), caja(2.6, 0.05, 1.3, '#7a4a30', z.salidas.S.x * S, 0.03, (z.h - 1) * S)); if (z.clase) for (const x of z.clase === 'casa' ? [3, z.w - 4] : [3, z.w - 4]) p.add(caja(2.4, 1.6, 0.12, '#ffffff', x * S, 3, 0.86), caja(2.1, 1.35, 0.14, '#9fd0ea', x * S, 3, 0.87, { emissive: '#7ab4d8', emissiveIntensity: 0.7 })); g.add(fundir(p, true)); if (!z.clase) g.add(fundir(caja(4.6, 0.3, 2.6, '#8a5a3a', 7 * S, 0.02, 3 * S))); if (z.clase !== 'casa') { const t = texto(z.n.toUpperCase(), Math.min(11, z.w), 0.8, '#1d2230', '#ffd36b'); t.position.set(((z.w - 1) * S) / 2, 4.1, 0.92); g.add(t); } }
    if (z.mascota) { const m = huevon(z.mascota.id); m.scale.multiplyScalar(0.8); m.position.set(z.mascota.x * S, 0, z.mascota.y * S); g.add(m); Z.mascota = m; }
    for (const l in z.salidas) { const s = z.salidas[l]; if (!z.def.sal?.[l]) continue; const azul = z.tipo === 'ciudad', w = 5.4, t = texto(this.estado.cartel(z, l), w, 1.15, azul ? '#1f5fae' : '#f4f1e6', azul ? '#ffffff' : '#22262c'), p = new T.Group(), v = 'NS'.includes(s.dir), des = 2.7 * S; t.position.set(0, 4.3, 0.1); const dorso = texto(z.n, w, 1.15, azul ? '#f4f1e6' : '#1f5fae', azul ? '#22262c' : '#ffffff'); dorso.position.set(0, 4.3, -0.1); dorso.rotation.y = Math.PI; dorso.userData.suyo = t.userData.suyo = true; p.add(t, dorso, fundir(juntar(caja(w + 0.1, 1.25, 0.1, '#8b9197', 0, 4.3, 0), ...[-2.3, 2.3].map((x) => tubo(0.07, 0.08, 4.8, '#8b9197', x, 2.4, -0.05, CHAPA))))); const [i, j] = { N: [0, 1], S: [0, -1], E: [-1, 0], O: [1, 0] }[s.dir]; p.position.set((s.x + i * 4) * S + (v ? des + 2 : 0), 0, (s.y + j * 4) * S - (v ? 0 : des + 1)); p.rotation.y = { N: 0, S: Math.PI, E: -Math.PI / 2, O: Math.PI / 2 }[s.dir]; g.add(p); }
    for (const t of z.tesoros) if (!this.estado.cogido(t.id)) { const b = fundir(MONUMENTOS.bulto()); b.position.set(t.x * S, 0, t.y * S); g.add(b); this.tesoros.set(t.id, b); }
    for (const p of z.gente) { if (this.estado.visible(p)) { this.sacar(p, this.estado.aspecto(p), g); Z.ids.push(p.id); if (!await respira()) return ok(); } }
    if (z.leyenda && !this.estado.cogido(`ley-${z.id}`)) { Z.ley = huevon(z.leyenda.id); Z.ley.position.set(z.leyenda.x * S, 0, z.leyenda.y * S); g.add(Z.ley); }
    if (z.eje && z.firme === 'r') for (let k = 0; k < 3; k++) { const m = fundir(coche(['#f4f1ea', '#2f6fb8', '#7d8890', '#1f2a3c'][(k + z.w) % 4])); g.add(m); Z.coches.push({ m, u: k / 3, s: k % 2 ? 1 : -1, v: 0 }); }
    ok(); return Z;
  }
  soltar(id) { const Z = this.zonas.get(id); if (!Z) return; this.zonas.delete(id); for (const p of Z.ids) this.gente.delete(p); for (const t of Z.z.tesoros) this.tesoros.delete(t.id); Z.g.parent?.remove(Z.g); this.limpiar(Z.g); }
  sacar(g, a, padre) { if (this.gente.has(g.id)) return this.gente.get(g.id); const m = muneco(a, true); m.scale.setScalar(0.94); m.position.set(g.x * S, 0, g.y * S); m.rotation.y = GIRO[g.dir]; m.userData.meta = GIRO[g.dir]; m.userData.casa = [g.x, g.y]; m.userData.ref = g; const s = cartel(g.n, { alto: 0.36, ...(g.clase === 'vecino' ? {} : g.clase === 'lider' ? { fondo: '#ffd36b' } : { fondo: '#3a1c22', tinta: '#ffe2d0' }) }); s.position.y = ALTO + 0.35; m.userData.letrero = s; m.add(s); (padre ?? this.zonas.get(this.actual)?.g ?? this.mundo).add(m); this.gente.set(g.id, m); return m; }
  quitar(id) { const m = this.gente.get(id); if (m) { m.parent?.remove(m); this.gente.delete(id); } }
  mirar(id, ang) { const m = this.gente.get(id); if (m) m.userData.meta = ang; }
  andarGente(id, x, y, seg) { const m = this.gente.get(id), a = m.position.x, b = m.position.z; m.userData.meta = Math.atan2(x * S - a, y * S - b); m.userData.ocupado = true; return this.anima(seg, (k) => { m.position.set(lerp(a, x * S, k), 0, lerp(b, y * S, k)); m.userData.va = k < 1 ? 0.8 : 0; if (k === 1) m.userData.ocupado = false; }); }
  exclama(id) { const m = id ? this.gente.get(id) : this.yo; if (!m) return this.anima(0.1); const s = cartel('!', { fondo: '#ffd36b', tinta: '#b3173c', alto: 0.9 }); s.position.set(0, ALTO + 1.1, 0); m.add(s); return this.anima(0.6, (k) => { s.position.y = ALTO + 0.7 + Math.sin(Math.min(1, k * 2.4) * Math.PI) * 0.5; if (k === 1) m.remove(s); }); }
  coger(id) { const b = this.tesoros.get(id); if (!b) return; this.tesoros.delete(id); this.anima(0.5, (k) => { b.position.y = k * 1.4; b.scale.setScalar(1 - k * 0.9); if (k === 1) b.parent?.remove(b); }); }
  companeros(l) {
    for (const [id, m] of this.otros) if (!l.some((o) => o.id === id)) { this.mundo.remove(m); this.otros.delete(id); }
    for (const o of l) { let m = this.otros.get(o.id); if (!m) { m = muneco(o.a); m.scale.setScalar(0.94); const s = cartel(o.n, { fondo: '#e6b445', tinta: '#21180a', alto: 0.45 }); s.position.y = ALTO + 0.4; m.add(s); m.position.set(o.x * S, 0, o.y * S); this.mundo.add(m); this.otros.set(o.id, m); } m.userData.obj = o; }
  }
  // Entra en una zona: cambia la luz y deja solo lo que haga falta a la vista.
  situar(z) {
    this.actual = z.id; this.z = z; const dentro = z.tipo === 'sala', clave = luzDe(z), H = LUZ[clave]; this.meta = H; this.dentro = dentro || z.oscuro;
    for (const Z of this.zonas.values()) Z.g.visible = dentro ? Z.z.id === z.id : Z.z.tipo !== 'sala';
    if (this.clave !== clave) { this.clave = clave; this.boveda.material.map = cielo(clave); this.boveda.material.needsUpdate = true; encender(H.luces); if (dentro || z.oscuro || this.saltoLuz) this.lucir(1); }
    this.boveda.visible = !dentro; this.llano.visible = !dentro; this.cesp.visible = !dentro && !z.oscuro; this.colorHierba = new T.Color(base0(z)).multiplyScalar(1.35); this.llano.material.color.set(z.def.mar || z.bio === 'mar' ? (z.def.mar ? '#5f8a4a' : '#1f7a96') : { a: '#cdb583', c: '#2a2622', v: '#43332f' }[z.t[1][1]] ?? base0(z)); this.cespK = null; this.saltoLuz = false;
  }
  lucir(v) { const H = this.meta, e = this.mundo, s = this.solMundo; s.color.lerp(new T.Color(H.sol), v); s.intensity += (H.q - s.intensity) * v; this.hemi.color.lerp(new T.Color(H.hemi[0]), v); this.hemi.groundColor.lerp(new T.Color(H.hemi[1]), v); this.hemi.intensity += (H.hemi[2] - this.hemi.intensity) * v; e.environmentIntensity += (H.env - e.environmentIntensity) * v; e.fog.color.lerp(new T.Color(H.cielo), v); const osc = this.z?.oscuro; e.fog.near += ((osc ? 12 : 42) - e.fog.near) * v; e.fog.far += ((osc ? 40 : 125) - e.fog.far) * v; this.r.toneMappingExposure += (H.exp - this.r.toneMappingExposure) * v; this.boveda.material.color.lerp(new T.Color('#ffffff'), v); }
  // gx, gy: casillas del mundo entero; ang: hacia dónde mira; anda: 0 a 1
  jugador(gx, gy, ang, anda, { nada, veh } = {}) {
    const p = this.yo.position; p.set(gx * S, nada ? -0.12 : veh === 'bici' ? 0.42 : 0, gy * S); Object.assign(this.yo.userData, { meta: ang, va: nada ? 0 : veh === 'bici' ? anda * 0.7 : anda }); this.yo.visible = veh !== 'coche'; this.veh = veh; this.nada = nada; this.anda = anda;
    this.flotador.visible = !!nada; this.bici.visible = veh === 'bici'; this.coche.visible = veh === 'coche';
    for (const o of [this.flotador, this.bici, this.coche]) if (o.visible) { o.position.set(p.x, o === this.flotador ? -0.22 + Math.sin(this.t * 2.4) * 0.04 : 0, p.z); o.rotation.y = this.yo.rotation.y; }
  }

  cuadro(dt) {
    dt = Math.min(dt, 0.1); this.t += dt; const { t } = this;
    for (const a of [...this.anims]) { a.t += dt; const k = Math.min(1, a.t / a.d); a.f(k); if (k === 1) { this.anims.delete(a); a.ok(); } }
    if (this.modo === 'mundo' && this.mundo && this.z) this.cuadroMundo(dt, t); else if (this.arena) this.cuadroArena(dt, t);
    const esc = this.modo === 'mundo' ? this.mundo : this.arena; if (!esc || (this.modo === 'mundo' && !this.z)) return;
    if (this.modo === 'arena') { const H = esc.userData.H; if (H) this.r.toneMappingExposure = H.exp; }
    if (this.pulido) this.pulido.render(esc, this.camara, this.modo === 'mundo' ? 52 : 14); else this.r.render(esc, this.camara);
    this.media = this.media * 0.97 + dt * 0.03;
    if (++this.n > 100 && this.media > 0.036 && (this.calidad || this.pulido)) { this.n = 0; if (this.pulido) { this.pulido.soltar(); this.pulido = null; } else { this.calidad--; if (this.calidad === 1) { if (this.solMundo) this.solMundo.castShadow = false; } else this.medir(); } }
  }
  cuadroMundo(dt, t) {
    const gira = (m, v = 11) => { let d = (m.userData.meta ?? 0) - m.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); const p = d * Math.min(1, dt * v); m.rotation.y += p; return p; };
    const g = gira(this.yo, this.veh === 'coche' ? 9 : 11), { yo } = this, p = yo.position; animar(yo, dt, t, yo.userData.va ?? 0);
    yo.rotation.z += (Math.max(-0.16, Math.min(0.16, (-g / Math.max(dt, 0.001)) * 0.028 * (this.anda ?? 0))) - yo.rotation.z) * Math.min(1, dt * 8); this.bici.rotation.z = yo.rotation.z * 1.6; if (this.veh === 'bici') for (const b of yo.userData.brazos ?? []) b.rotation.x = -1.15;
    this.lucir(Math.min(1, dt * 1.6)); viento.uT.value = t; viento.uP.value.copy(p);
    // quien te acompaña
    if (this.mas) { const m = this.mas, ry = yo.rotation.y, dx = p.x - Math.sin(ry) * 0.6 + Math.cos(ry) * 1.9 - m.position.x, dz = p.z - Math.cos(ry) * 0.6 - Math.sin(ry) * 1.9 - m.position.z, d = Math.hypot(dx, dz), ver = !this.nada && !this.veh; m.visible = ver; if (d > 14 || !ver) m.position.set(p.x + Math.cos(ry) * 1.9, 0, p.z - Math.sin(ry) * 1.9); else if (d > 0.5) { const v = Math.min(d - 0.4, dt * (2 + d * 3.2)); m.position.x += (dx / d) * v; m.position.z += (dz / d) * v; m.userData.salto = (m.userData.salto ?? 0) + dt * 11; } m.userData.meta = d > 0.5 ? Math.atan2(dx, dz) : ry; gira(m, 8); mover(m, t); if (d > 0.6) m.position.y = Math.abs(Math.sin(m.userData.salto ?? 0)) * 0.2; else m.position.y *= 0.8; }
    for (const m of this.gente.values()) {
      if (!m.parent?.visible) continue; const wx = m.parent.position.x + m.position.x, wz = m.parent.position.z + m.position.z, d = Math.hypot(wx - p.x, wz - p.z), u = m.userData; m.visible = d < 62; if (d > 45) continue; u.letrero.visible = d < 13;
      if (u.ref.pasea && !u.ocupado) { // los vecinos pasean
        u.pausa = (u.pausa ?? 1 + Math.random() * 4) - dt; if (d < 3) { u.va = 0; u.rumbo = null; u.meta = Math.atan2(p.x - wx, p.z - wz); } else if (u.rumbo) { const dx = u.rumbo[0] * S - m.position.x, dz = u.rumbo[1] * S - m.position.z, l = Math.hypot(dx, dz); if (l < 0.1) { u.rumbo = null; u.va = 0; u.pausa = 1 + Math.random() * 5; } else { const v = Math.min(l, dt * 2.1); m.position.x += (dx / l) * v; m.position.z += (dz / l) * v; u.meta = Math.atan2(dx, dz); u.va = 0.42; u.ref.x = m.position.x / S; u.ref.y = m.position.z / S; } } else if (u.pausa < 0) { const [i, j] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(Math.random() * 4)], x = Math.round(m.position.x / S) + i, y = Math.round(m.position.z / S) + j; u.pausa = 0.6; if (Math.hypot(x - u.casa[0], y - u.casa[1]) < 5 && this.estado.pisable(this.zonas.get(this.actual)?.z.gente.includes(u.ref) ? this.z : null, x, y)) u.rumbo = [x, y]; }
      }
      gira(m, 7); animar(m, dt, t, u.va ?? 0);
    }
    for (const m of this.otros.values()) { const o = m.userData.obj, dx = o.x * S - m.position.x, dz = o.y * S - m.position.z, d = Math.hypot(dx, dz); if (d > 14) m.position.set(o.x * S, 0, o.y * S); else { const v = Math.min(1, dt * 6); m.position.x += dx * v; m.position.z += dz * v; } m.userData.meta = o.d; gira(m); animar(m, dt, t, d > 0.12 ? 0.85 : 0); }
    for (const Z of this.zonas.values()) {
      if (!Z.g.visible) continue; if (Z.agua) Z.agua.bumpMap.offset.set(t * 0.012, t * 0.02); if (Z.mascota) mover(Z.mascota, t);
      if (Z.ley) { mover(Z.ley, t); Z.ley.rotation.y = Math.atan2(p.x - Z.g.position.x - Z.ley.position.x, p.z - Z.g.position.z - Z.ley.position.z); }
      for (const c of Z.coches) { const l = Z.z.eje.getLength(), wx = Z.g.position.x + c.m.position.x, wz = Z.g.position.z + c.m.position.z, ax = p.x - wx, az = p.z - wz, frena = Math.hypot(ax, az) < 7 && ax * Math.sin(c.m.rotation.y) + az * Math.cos(c.m.rotation.y) > 0; c.v += ((frena ? 0 : 6.2) - c.v) * Math.min(1, dt * (frena ? 5 : 1)); c.u = (c.u + (c.s * c.v * dt) / l + 1) % 1; const q = Z.z.eje.getPointAt(c.u), k = Z.z.eje.getTangentAt(c.u); c.m.position.set(q.x * S - k.z * c.s * 1.15, 0, q.z * S + k.x * c.s * 1.15); c.m.rotation.y = Math.atan2(k.x * c.s, k.z * c.s); }
    }
    for (const b of this.tesoros.values()) b.rotation.y = Math.sin(t * 1.4 + b.position.x) * 0.25;
    this.boveda.position.set(p.x, 0, p.z); this.llano.position.x = p.x; this.llano.position.z = p.z;
    this.segar(p);
    // cámara
    const v = this.primera ? 1 : Math.min(1, dt * 8); this.mira.x += (p.x - this.mira.x) * v; this.mira.z += (p.z - this.mira.z) * v; const m = this.mira;
    if (this.dentro && this.z.tipo === 'sala') { const q = this.alto ? 1.3 : 1; if (!this.cineMundo) { this.camara.position.set(m.x, 9.6 * q, m.z + 8.6 * q); this.camara.lookAt(m.x, 0.9, m.z - 0.8); } } else if (!this.cineMundo) {
      const D = (this.dist + (this.veh === 'coche' ? 4 : this.veh ? 1.5 : 0)) * (this.alto ? 1.12 : 1), ca = Math.cos(this.alza), sx = Math.sin(this.giro) * ca, sz = Math.cos(this.giro) * ca, sy = Math.sin(this.alza); let l = D;
      for (let k = 1.2; k < D; k += 0.45) { const x = (m.x + sx * k) / S, y = (m.z + sz * k) / S; if (this.pared(x, y, 1.5 + sy * k)) { l = Math.max(2.6, k - 0.8); break; } }
      this.lejos = this.primera ? l : (this.lejos ?? l) + (l - (this.lejos ?? l)) * Math.min(1, dt * (l < (this.lejos ?? l) ? 14 : 3)); const q = this.lejos; this.camara.position.set(m.x + sx * q, 1.5 + sy * q + (D - q) * 0.22, m.z + sz * q); this.camara.lookAt(m.x - Math.sin(this.giro) * 1.2, 1.75, m.z - Math.cos(this.giro) * 1.2);
    }
    this.primera = false; const [a, b, c] = this.meta.pos, fx = m.x - Math.sin(this.giro) * (this.dentro ? 0 : 9), fz = m.z - Math.cos(this.giro) * (this.dentro ? 0 : 9); this.solMundo.position.set(fx + a * 1.6, b * 1.6, fz + c * 1.6); this.solMundo.target.position.set(fx, 0, fz);
  }
  pared(gx, gy, alto) { for (const Z of this.zonas.values()) { if (Z.z.tipo === 'sala') continue; const x = gx - Z.off.x, y = gy - Z.off.y; if (x < -20 || y < -20 || x > Z.z.w + 20 || y > Z.z.h + 20) continue; for (const c of Z.casas) if (x > c.x0 - 0.3 && x < c.x1 + 0.3 && y > c.y0 - 0.3 && y < c.y1 + 0.3 && alto < c.alto) return true; } return false; }
  // césped corto, solo alrededor del jugador
  segar(p) {
    if (!this.cesp.visible) return; const R = this.calidad > 1 && !this.movil ? 15 : 9, cx = Math.round((p.x - Math.sin(this.giro) * 9) / S), cy = Math.round((p.z - Math.cos(this.giro) * 9) / S), k = `${cx >> 1},${cy >> 1},${R},${this.zonas.size}`; if (this.cespK === k) return; this.cespK = k;
    const q = new T.Object3D(), c = new T.Color(); let n = 0; for (let y = cy - R; y <= cy + R && n < 1500; y++) for (let x = cx - R; x <= cx + R && n < 1500; x++) { const Z = this.estado.casilla(x, y); if (!Z || Z[1] !== '.') continue; const v = (((x * 73856093) ^ (y * 19349663)) >>> 0) % 100 / 100; for (let j = 0; j < (this.calidad > 1 && !this.movil ? 2 : 1) && n < 1500; j++) { q.position.set((x + (v - 0.5) * 0.4 + j * 0.42) * S, 0, (y + (0.5 - v) * 0.4 + j * 0.36) * S); q.rotation.y = v * 6.3 + j; q.scale.set(1, 0.7 + v * 0.75, 1); q.updateMatrix(); this.cesp.setMatrixAt(n, q.matrix); this.cesp.setColorAt(n, c.set(base0(Z[0])).multiplyScalar(1.02 + v * 0.45)); n++; } }
    this.cesp.count = n; this.cesp.instanceMatrix.needsUpdate = true; if (this.cesp.instanceColor) this.cesp.instanceColor.needsUpdate = true;
  }

  // — El escenario del combate —
  montarArena(z, { mio, suyo, aspecto, rivalA } = {}) {
    this.limpiar(this.arena);
    const e = (this.arena = new T.Scene()), clave = luzDe(z), sol = this.luz(e, clave === 'noche' ? 'tarde' : clave), az = semilla(`arena${z.id}`);
    sol.position.set(...e.userData.H.pos); sol.shadow.camera.left = sol.shadow.camera.bottom = -12; sol.shadow.camera.right = sol.shadow.camera.top = 12;
    e.fog = new T.Fog(e.userData.H.cielo, 20, 58);
    const base = z.tipo === 'sala' ? '#cdbb9c' : z.tipo === 'ciudad' ? '#c8c0b2' : TINTE[z.bio] ?? { a: '#e2cd9c', c: '#6f665e', v: '#5a4844' }[z.t[1][1]] ?? '#7da552';
    const tx = lienzo(1024, 1024, (g) => { g.fillStyle = base; g.fillRect(0, 0, 1024, 1024); for (let k = 0; k < 3200; k++) { g.fillStyle = ['rgba(30,50,15,.14)', 'rgba(255,245,190,.13)', 'rgba(60,40,20,.09)'][k % 3]; g.beginPath(); g.ellipse(az() * 1024, az() * 1024, 2 + az() * 9, 1 + az() * 4, az() * 3, 0, 7); g.fill(); } for (const [x, y] of [[452, 548], [566, 466]]) { g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 3; g.fillStyle = 'rgba(255,240,205,.24)'; g.beginPath(); g.ellipse(x, y, 40, 40, 0, 0, 7); g.fill(); g.stroke(); } ensuciar(g, 1024, 1024, 40, 200); });
    const s = new T.Mesh(new T.CircleGeometry(30, 60).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: tx, roughness: 0.95 })); s.receiveShadow = true; s.userData.suyo = true; e.add(s);
    const deco = new T.Group(), nom = { sala: ['columna'], ciudad: ['arbol', 'cipres', 'farola'], cueva: ['penasco'], volcan: ['penasco'], desierto: ['penasco', 'mata'], mancha: ['olivo', 'vid'], costa: ['palmera', 'mata'], mar: ['penasco'], dehesa: ['olivo'], sierra: ['pino', 'penasco'], galicia: ['arbol', 'pino'], bosque: ['pino', 'arbol'], lago: ['arbol', 'mata'] }[z.tipo === 'ruta' ? z.bio : z.tipo] ?? ['arbol', 'pino'];
    for (let k = 0; k < 20; k++) { const a = -2.75 + (k / 19) * 3.1, d = 9 + az() * 7, o = MONUMENTOS[nom[k % nom.length]](k % 5); o.position.set(Math.cos(a) * d + 1, 0, Math.sin(a) * d - 1); o.scale.setScalar(z.tipo === 'sala' ? 1.3 : 1 + az() * 0.4); deco.add(o); }
    for (let k = 0; k < 9; k++) { const a = -2.9 + k * 0.36, o = bola(7 + az() * 5, tono(base, 0.62 + az() * 0.2), Math.cos(a) * 36, -2.6, Math.sin(a) * 36); o.scale.y = 0.62; if (z.tipo !== 'sala') deco.add(o); }
    if (z.tipo === 'sala') deco.add(caja(60, 12, 1, '#5a3a34', 0, 6, -15), caja(60, 1, 1.4, '#c9a45a', 0, 0.5, -14.6));
    e.add(fundir(deco, true));
    if (z.tipo !== 'sala' && !z.oscuro) { const b = new T.Mesh(new T.SphereGeometry(110, 36, 20), new T.MeshBasicMaterial({ map: cielo(clave), side: T.DoubleSide, fog: false, depthWrite: false, toneMapped: false })); b.rotation.y = 2.2; b.renderOrder = -5; b.userData.fijo = false; e.add(b); }
    if (z.tipo === 'ruta' && !BASE_SECA.includes(z.t[1][1])) { // el combate, en mitad del campo
      const n = this.movil ? 420 : 900, q = new T.Object3D(), c0 = new T.Color(base0(z)), c = new T.Color(); for (const [geo, m, r0, r1] of [[CORTA, n, 0, 13], [MATA, this.movil ? 60 : 130, 6.2, 15]]) { const i = new T.InstancedMesh(geo, briznas, m); for (let k = 0; k < m; k++) { const a = az() * 6.3, d = r0 + Math.sqrt(az()) * (r1 - r0), x = Math.cos(a) * d, y = Math.sin(a) * d, cam = x < -1.5 && y > 3.4; q.position.set(x, cam && geo === MATA ? -5 : 0, y); q.rotation.y = a * 5; q.scale.set(1, 0.6 + az() * 0.7, 1); q.updateMatrix(); i.setMatrixAt(k, q.matrix); i.setColorAt(k, c.copy(c0).multiplyScalar(1.1 + az() * 0.5)); } i.receiveShadow = true; i.frustumCulled = false; i.userData.fijo = true; e.add(i); }
      viento.uP.value.set(-50, 0, -50);
    }
    this.lados = [null, null]; this.puesto = [[-2.5, 1.7], [2.5, -1.7]]; this.temblor = 0; this.cam = { p: new T.Vector3(-5.6, 3.7, 8.4), m: new T.Vector3(0.3, 1.05, -0.3) }; this.camV = { p: this.cam.p.clone(), m: this.cam.m.clone() }; this.libreCam = false;
    this.gestor = [aspecto, rivalA].map((a, i) => { if (!a) return null; const m = muneco(a); m.position.set(...(i ? [5.6, 0, -4.1] : [-5, 0, 3.9])); m.rotation.y = i ? -0.85 : 2.2; e.add(m); return m; });
    if (mio) this.poner(0, mio); if (suyo) this.poner(1, suyo);
    this.modo = 'arena'; this.primera = true;
  }
  poner(i, h) { if (this.lados[i]) this.arena.remove(this.lados[i]); const m = huevon(h.id, h.bri); const [x, z] = this.puesto[i]; m.position.set(x, 0, z); m.rotation.y = i ? -0.95 : 2.18; m.userData.giro = m.rotation.y; this.arena.add(m); this.lados[i] = m; return m; }
  tam(i) { return this.lados[i].userData.tam; }
  camaraA(q) { const c = { normal: [[-5.6, 3.7, 8.4], [0.3, 1.05, -0.3]], mio: [[0.6, 1.9, 5.6], [-2.4, 1, 1.4]], suyo: [[-0.9, 1.7, 2.1], [2.6, 1.05, -1.8]], ancho: [[-1, 5.4, 11.5], [0, 0.8, 0]], centro: [[0, 1.9, 6.2], [0, 1.15, 0]] }[q]; this.cam.p.set(...c[0]); this.cam.m.set(...c[1]); }
  aparece(i, h) { const m = this.poner(i, h), s = m.userData.tam; this.particulas(m.position.x, 0.8, m.position.z, '#fff6d0', 16); return this.anima(0.45, (k) => { const q = Math.min(1, k * 1.25); m.scale.setScalar(s * (q + Math.sin(k * Math.PI) * 0.16)); }); }
  particulas(x, y, z, color, n = 14, v = 2.4, forma) {
    const g = new T.Group(), geo = forma ?? new T.OctahedronGeometry(0.09), l = [];
    for (let k = 0; k < n; k++) { const m = new T.Mesh(geo, mat(color, { emissive: color, emissiveIntensity: 0.9, roughness: 0.5 })), a = k * 2.4, e = Math.sin(k * 7.1); m.position.set(x, y, z); g.add(m); l.push([m, Math.cos(a) * v * (0.5 + Math.abs(e) * 0.6), v * (0.6 + e * 0.6), Math.sin(a) * v * (0.5 + Math.abs(e) * 0.6)]); }
    this.arena.add(g);
    this.anima(0.75, (k) => { for (const [m, a, b, c] of l) { m.position.set(x + a * k, y + b * k - 3 * k * k, z + c * k); m.rotation.set(k * 9, k * 7, 0); m.scale.setScalar(1 - k * 0.95); } if (k === 1) { this.arena?.remove(g); geo.dispose(); } });
  }
  async ataque(i, tipo, fuerte, especial) {
    const a = this.lados[i], b = this.lados[1 - i]; if (!a || !b) return;
    const [x, z] = this.puesto[i], [x2, z2] = this.puesto[1 - i], h = 0.8 * a.userData.tam;
    if (especial) { this.particulas(x, h, z, TIPOS[tipo].c, 14, 1.6); await this.anima(0.5, (k) => { a.position.y = Math.abs(Math.sin(k * Math.PI * 2)) * 0.28; }); return; }
    if (tipo === 'comun') { await this.anima(0.2, (k) => a.position.set(x - (x2 - x) * 0.08 * k, 0, z - (z2 - z) * 0.08 * k)); await this.anima(0.16, (k) => { const q = -0.08 + k * 0.78; a.position.set(x + (x2 - x) * q, Math.sin(k * Math.PI) * 0.5, z + (z2 - z) * q); }); this.anima(0.32, (k) => a.position.set(lerp(x + (x2 - x) * 0.7, x, k), 0, lerp(z + (z2 - z) * 0.7, z, k))); return; }
    const c = { brasa: '#ff6a1c', marea: '#4ab0f0', huerta: '#6ab83c', chispa: '#ffe04a', roca: '#9a8468' }[tipo], geo = { brasa: () => new T.IcosahedronGeometry(0.17, 1), marea: () => new T.SphereGeometry(0.15, 8, 6), huerta: () => new T.ConeGeometry(0.09, 0.36, 4), chispa: () => new T.OctahedronGeometry(0.16), roca: () => new T.IcosahedronGeometry(0.24, 0) }[tipo](), n = fuerte ? 30 : 15, g = new T.Group();
    const luz = new T.PointLight(c, 0, 9, 1.5); this.arena.add(g, luz);
    for (let k = 0; k < n; k++) { const m = new T.Mesh(geo, mat(k % 3 === 0 && tipo === 'brasa' ? '#ffd84a' : c, tipo === 'roca' ? {} : { emissive: c, emissiveIntensity: tipo === 'huerta' ? 0.3 : 1.3 })); m.castShadow = tipo === 'roca'; m.visible = false; g.add(m); }
    this.anima(0.25, (k) => { a.rotation.x = -Math.sin(k * Math.PI) * 0.25; });
    await this.anima(fuerte ? 0.95 : 0.62, (k) => {
      g.children.forEach((m, j) => { const q = (k * 1.5 - (j / n) * 0.5) / 1; m.visible = q > 0 && q < 1; if (!m.visible) return; const o = Math.sin(j * 5.3) * 0.5, u = Math.cos(j * 3.7) * 0.5, caen = tipo === 'roca' || (tipo === 'chispa' && fuerte); if (caen) m.position.set(x2 + o * 2, (1 - q) * 6 + 0.4, z2 + u * 2); else m.position.set(lerp(x, x2, q) + o * Math.sin(q * 3.1), h + Math.sin(q * Math.PI) * (0.9 + u) + o * 0.3, lerp(z, z2, q) + u * Math.sin(q * 3.1)); m.rotation.set(q * 9 + j, q * 7, 0); m.scale.setScalar((fuerte ? 1.5 : 1) * (0.7 + q * 0.7)); });
      luz.intensity = Math.sin(k * Math.PI) * 26; luz.position.set(lerp(x, x2, k), 1.6, lerp(z, z2, k));
    });
    this.arena.remove(g, luz); geo.dispose();
  }
  golpe(i, tipo, fuerte) { const m = this.lados[i], [x, z] = this.puesto[i]; this.temblor = fuerte ? 0.3 : 0.14; this.particulas(x, 0.8 * m.userData.tam, z, TIPOS[tipo]?.c ?? '#fff', fuerte ? 26 : 12, fuerte ? 3.4 : 2.2); return this.anima(0.42, (k) => { m.position.x = x + Math.sin(k * 34) * 0.16 * (1 - k); m.position.z = z; m.visible = k > 0.85 || Math.floor(k * 12) % 2 === 0; if (k === 1) { m.visible = true; m.position.x = x; } }); }
  cae(i) { const m = this.lados[i], s = m.userData.tam; this.particulas(m.position.x, 0.5, m.position.z, '#fff3dc', 22, 2.2); return this.anima(0.6, (k) => { m.rotation.z = k * 1.4 * (i ? -1 : 1); m.position.y = -k * 0.6; m.scale.setScalar(s * (1 - k * 0.95)); if (k === 1) m.visible = false; }); }
  recoge(i) { const m = this.lados[i]; if (!m) return this.anima(0.05); const s = m.scale.x; return this.anima(0.28, (k) => { m.scale.setScalar(s * (1 - k * 0.97)); if (k === 1) m.visible = false; }); }
  // La caja: se lanza abierta, se traga al huevón, cae, se menea y se precinta (o revienta).
  crearCaja(o) {
    const [c, p] = { carton: ['#c39a62', '#e9d9b0'], mudanza: ['#a87a48', '#d8342a'], fuerte: ['#6f7a86', '#e6b445'], navidad: ['#b3173c', '#ffd84a'] }[o] ?? ['#c39a62', '#e9d9b0'];
    const g = new T.Group(), w = 0.92, h = 0.72, e = 0.05, d = c, i = tono(c, 0.62), metal = o === 'fuerte' ? { metalness: 0.6, roughness: 0.35 } : undefined;
    g.add(fundir(juntar(caja(w, e, w, i, 0, e / 2, 0), ...[-1, 1].flatMap((s) => [caja(w, h, e, d, 0, h / 2, (s * w) / 2, metal), caja(e, h, w, d, (s * w) / 2, h / 2, 0, metal), caja(0.16, h + 0.01, e + 0.02, p, 0, h / 2, (s * w) / 2)]))));
    const tapas = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, z]) => { const q = new T.Group(); q.position.set((x * w) / 2, h, (z * w) / 2); q.add(malla(new T.BoxGeometry(x ? w / 2 : w * 0.98, 0.035, z ? w / 2 : w * 0.98), d, (-x * w) / 4, 0, (-z * w) / 4, metal)); q.userData = { x, z }; g.add(q); return q; });
    const cinta = caja(0.2, 0.02, w * 1.02, p, 0, h + 0.04, 0, o === 'fuerte' ? { emissive: '#7a5a10' } : undefined); cinta.visible = false; g.add(cinta);
    g.userData = { cinta, abre: (k) => { for (const t of tapas) { t.rotation.z = -t.userData.x * k * 2.3; t.rotation.x = t.userData.z * k * 2.3; } } };
    g.userData.abre(1); g.traverse((q) => { if (q.isMesh) q.castShadow = true; });
    return g;
  }
  async lanzarCaja(o, n, son) {
    const g = this.crearCaja(o), m = this.lados[1], s = m.userData.tam, [x, z] = this.puesto[1], [a, c] = [-4.6, 3.6]; this.arena.add(g); this.camaraA('normal');
    const yo = this.gestor[0]; if (yo) { const b = yo.userData.brazos?.[1]; this.anima(0.5, (k) => { if (b) b.rotation.x = -Math.sin(k * Math.PI) * 2.6; }); }
    son('lanzar');
    await this.anima(0.75, (k) => { g.position.set(lerp(a, x, k), 1.5 + Math.sin(k * Math.PI) * 3.2 + k * 1.1, lerp(c, z, k)); g.rotation.set(k * Math.PI * 4 + Math.PI * k, k * 5, 0); });
    this.camaraA('suyo'); son('traga');
    const y0 = g.position.y; g.rotation.set(Math.PI, 0, 0); this.particulas(x, 1, z, '#fff6d0', 20);
    await this.anima(0.5, (k) => { m.scale.setScalar(s * (1 - k * 0.97)); m.position.y = k * (y0 - 0.5); m.rotation.y += 0.5; g.position.y = y0; if (k === 1) m.visible = false; });
    await this.anima(0.3, (k) => { g.rotation.x = Math.PI * (1 - k); g.userData.abre(1 - k); });
    await this.anima(0.34, (k) => { g.position.y = (y0 - 0) * (1 - k * k); }); son('cae'); this.temblor = 0.1;
    await this.anima(0.2, (k) => { g.position.y = Math.sin(k * Math.PI) * 0.22; });
    for (let k = 0; k < Math.min(3, n); k++) { await this.anima(0.42); son('menea'); await this.anima(0.42, (q) => { g.rotation.z = Math.sin(q * Math.PI * 2) * 0.3; g.position.x = x + Math.sin(q * Math.PI * 2) * 0.1; }); }
    await this.anima(0.4);
    if (n >= 4) { g.userData.cinta.visible = true; son('captura'); this.particulas(x, 0.9, z, '#ffe04a', 30, 3); await this.anima(0.7, (k) => { g.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.22); }); this.caja = g; } else {
      son('revienta'); this.particulas(x, 0.5, z, '#c39a62', 26, 3.4, new T.BoxGeometry(0.2, 0.16, 0.03)); this.arena.remove(g); m.visible = true; m.position.y = 0; m.rotation.y = m.userData.giro;
      await this.anima(0.35, (k) => m.scale.setScalar(s * Math.min(1, k * 1.2))); this.camaraA('normal');
    }
  }
  async evoluciona(z, de, a, alCambio) {
    this.montarArena(z); this.camaraA('centro'); this.puesto = [[0, 0], [2.5, -1.7]]; this.poner(0, de).rotation.y = 0; let m = this.lados[0]; const s1 = m.userData.tam, luz = new T.PointLight('#fff2b0', 0, 14, 1.4); luz.position.set(0, 2, 1.6); this.arena.add(luz); this.camV.p.copy(this.cam.p); this.camV.m.copy(this.cam.m);
    await this.anima(1); const l = setInterval(() => this.particulas(0, 0.9, 0, '#fff3b0', 10, 2.2), 260);
    await this.anima(2.2, (k) => { m.rotation.y = k * k * 28; m.scale.setScalar(s1 * (1 + Math.sin(k * 40 * k) * 0.16)); luz.intensity = k * 60; });
    clearInterval(l); this.poner(0, a); m = this.lados[0]; const s2 = m.userData.tam; alCambio(); this.particulas(0, 1, 0, '#ffe04a', 40, 4.4); this.temblor = 0.25;
    await this.anima(1.1, (k) => { m.rotation.y = (1 - k) * (1 - k) * 14; m.scale.setScalar(s2 * Math.min(1, 0.5 + k * 0.7)); luz.intensity = 60 * (1 - k); }); m.rotation.y = 0;
  }
  cuadroArena(dt, t) {
    viento.uT.value = t;
    for (const m of this.lados ?? []) if (m) mover(m, t);
    for (const m of this.gestor ?? []) if (m) animar(m, dt, t, m.userData.va ?? 0);
    for (const m of this.extras ?? []) if (m.userData.brazos) animar(m, dt, t, m.userData.va ?? 0); else if (m.userData.cuerpo) mover(m, t);
    const v = this.primera ? 1 : Math.min(1, dt * 4.5), q = this.alto ? 1.45 : 1; this.primera = false; this.camV.p.lerp(this.cam.p, v); this.camV.m.lerp(this.cam.m, v);
    const { p, m } = this.camV; this.temblor *= Math.max(0, 1 - dt * 6);
    this.camara.position.set(m.x + (p.x - m.x) * q + Math.sin(t * 0.4) * 0.22 + Math.sin(t * 70) * this.temblor, p.y * (q > 1 ? 1.15 : 1) + Math.cos(t * 63) * this.temblor, m.z + (p.z - m.z) * q); this.camara.lookAt(m.x, m.y, m.z);
    const w = this.dom.clientWidth, h = this.dom.clientHeight, o = this.panel ? Math.round(this.panel * 0.5) : 0; // el panel de abajo no tapa a nadie
    if (o !== this.off) { this.off = o; if (o) this.camara.setViewOffset(w, h, 0, o, w, h); else this.camara.clearViewOffset(); }
  }
  volver() { this.modo = 'mundo'; if (this.meta) { encender(this.meta.luces); this.lucir(1); } this.off = this.panel = 0; this.camara.clearViewOffset(); this.primera = true; this.extras = null; this.limpiar(this.arena); this.arena = null; }
}
// Retratos de la Huevoteca
let fotos;
const hechas = new Map();
export function retrato(id, bri = false, lado = 176) {
  const k = `${id}${bri}`;
  if (hechas.has(k)) return hechas.get(k);
  if (!fotos) { const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(lado, lado); r.toneMapping = T.ACESFilmicToneMapping; const e = new T.Scene(), s = new T.DirectionalLight('#fff0d8', 3.4); s.position.set(-3, 5, 5); e.add(new T.HemisphereLight('#e4eeff', '#8a7a66', 1.6), s); e.environment = ambiente(r); e.environmentIntensity = 0.5; fotos = { r, e, c: new T.PerspectiveCamera(26, 1, 0.1, 30) }; }
  const m = huevon(id, bri); m.scale.setScalar(1); m.rotation.y = 0.5; mover(m, 0); fotos.e.add(m); const E = ESPECIES[id], alto = E.forma === 'torre' && E.fase ? 1.02 : 0.86; fotos.c.position.set(0, 1.35, 5); fotos.c.lookAt(0, alto - 0.06, 0); fotos.r.render(fotos.e, fotos.c); const u = fotos.r.domElement.toDataURL('image/webp', 0.85); fotos.e.remove(m); m.traverse((o) => o.geometry?.dispose()); hechas.set(k, u);
  return u;
}
