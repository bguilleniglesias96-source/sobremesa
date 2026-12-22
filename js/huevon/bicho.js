// Esculpe cada huevón a partir de su ficha: forma, colores y rasgos. Todos miran hacia +z.
import * as T from '../../vendor/three.min.js';
import { bola, caja, cono, copa, fundir, juntar, lienzo, malla, superficie, tono, tubo } from '../materia.js';
import { ESPECIES } from './datos.js';

const { sin, cos, PI } = Math;
// La piel cambia con el tipo: escamas, piel mojada, fibra vegetal, pelo o piedra.
const relieve = (tipo) => lienzo(256, 256, (g) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256); let q = 5; const az = () => (q = (q * 16807) % 2147483647) / 2147483647;
  if (tipo === 'brasa') for (let j = 0; j <= 17; j++) for (let i = -1; i <= 16; i++) { const x = i * 16 + (j % 2) * 8, y = j * 16, d = g.createRadialGradient(x, y - 3, 1, x, y, 11); d.addColorStop(0, '#d0d0d0'); d.addColorStop(0.75, '#8a8a8a'); d.addColorStop(1, '#3a3a3a'); g.fillStyle = d; g.beginPath(); g.arc(x, y, 9.4, 0, 7); g.fill(); }
  if (tipo === 'marea') for (let k = 0; k < 60; k++) { g.strokeStyle = k % 2 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.14)'; g.lineWidth = 2 + az() * 4; g.beginPath(); g.ellipse(az() * 256, az() * 256, 10 + az() * 34, 3 + az() * 6, 0, 0, 7); g.stroke(); }
  if (tipo === 'huerta') for (let k = 0; k < 46; k++) { const x = k * 5.6; g.strokeStyle = k % 2 ? 'rgba(0,0,0,.3)' : 'rgba(255,255,255,.26)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 5, 80, x - 5, 170, x, 256); g.stroke(); }
  if (tipo === 'chispa') for (let k = 0; k < 5200; k++) { const x = az() * 256, y = az() * 256, l = 7 + az() * 9; g.strokeStyle = k % 2 ? 'rgba(0,0,0,.34)' : 'rgba(255,255,255,.32)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (az() - 0.5) * 6, y + l); g.stroke(); }
  if (tipo === 'roca') for (let k = 0; k < 2600; k++) { g.fillStyle = k % 2 ? 'rgba(0,0,0,.24)' : 'rgba(255,255,255,.2)'; g.beginPath(); g.arc(az() * 256, az() * 256, 0.8 + az() * 3.4, 0, 7); g.fill(); }
}, false);
const pieles = new Map();
function pielTipo(tipo) { if (!pieles.has(tipo)) { const b = relieve(tipo); b.wrapS = b.wrapT = T.RepeatWrapping; b.repeat.set(3, 2); pieles.set(tipo, new T.MeshPhysicalMaterial({ vertexColors: true, bumpMap: b, bumpScale: { brasa: 2.2, marea: 0.8, huerta: 1.4, chispa: 2, roca: 3 }[tipo], roughness: { brasa: 0.5, marea: 0.26, huerta: 0.46, chispa: 0.74, roca: 0.86 }[tipo], clearcoat: { marea: 0.9, huerta: 0.4, brasa: 0.25 }[tipo] ?? 0, clearcoatRoughness: 0.25 })); } return pieles.get(tipo); }
let PIEL = null;
const PIEDRA = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true });
const FUEGO = (c, i = 1.6) => ({ emissive: c, emissiveIntensity: i });
const ALA = { side: T.DoubleSide, roughness: 0.5 };

// Un huevo: más ancho por abajo. pinta(x, y, z) dice qué color lleva cada punto.
function huevo(a, b, c, pinta, m = PIEL, nu = 40) {
  m ??= PIEL;
  const o = superficie(nu, Math.round(nu * 0.7), (u, v) => { const q = v * PI, r = sin(q) * (1 - 0.17 * cos(q)), g = u * PI * 2; return [sin(g) * r * a, cos(q) * b, cos(g) * r * c]; }, '#ffffff');
  const p = o.geometry.attributes.position, k = o.geometry.attributes.color, t = new T.Color();
  const uv = o.geometry.attributes.uv, nv = Math.round(nu * 0.7); for (let j = 0, i = 0; j <= nv; j++) for (let q = 0; q <= nu; q++, i++) uv.setXY(i, q / nu, j / nv);
  for (let i = 0; i < p.count; i++) { t.set(pinta(p.getX(i) / a, p.getY(i) / b, p.getZ(i) / c)); k.setXYZ(i, t.r, t.g, t.b); }
  o.material = m;
  return o;
}
const en = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const esc = (o, x, y, z) => { o.scale.set(x, y, z); return o; };

function piel(E, bri) {
  let [c1, c2, c3] = E.col;
  if (bri) { const g = new T.Color(c1), h = {}; g.getHSL(h); g.setHSL((h.h + 0.42) % 1, Math.min(1, h.s + 0.25), Math.min(0.72, h.l + 0.08)); c1 = `#${g.getHexString()}`; }
  const mota = E.familia % 4, claro = tono(c1, 1.12), osc = tono(c1, 0.74);
  const cuerpo = (x, y, z) => {
    if (z > 0.42 && y < 0.34 && Math.hypot(x * 1.15, (y + 0.28) * 0.95) < 0.62) return c3;
    if (mota === 0 && sin(x * 11 + E.familia) * sin(y * 9) * sin(z * 10 + 2) > 0.34) return osc;
    if (mota === 1 && z < 0.3 && sin(y * 13) > 0.62) return osc;
    if (mota === 2 && y > 0.52) return c2;
    if (mota === 3 && sin(x * 17) * sin(y * 15 + 1) * sin(z * 16) > 0.42) return claro;
    return c1;
  };
  const cabeza = (x, y, z) => (mota === 2 && y > 0.6 ? c2 : z > 0.55 && y < -0.1 && Math.abs(x) < 0.55 ? c3 : mota === 0 && sin(x * 9) * sin(y * 8 + 1) * sin(z * 9) > 0.36 ? osc : c1);
  return { c1, c2, c3, osc, claro, cuerpo, cabeza };
}

function cara(g, x, y, z, r, E, boca = true) {
  const furia = E.fase === 2 || E.leyenda, tipo = E.familia % 3, s = r * (E.fase ? 0.27 : 0.33), iris = E.leyenda ? '#c8202f' : ['#3a2416', '#1f3f66', '#2b5a34'][tipo];
  for (const l of [-1, 1]) {
    const a = 0.46, px = x + sin(a) * r * l * 0.94, pz = z + cos(a) * r * 0.9;
    g.add(en(esc(bola(s, '#fffdf8', 0, 0, 0, { roughness: 0.12 }), 0.86, 1.14, 0.5), px, y + r * 0.14, pz, 0, a * l, 0));
    g.add(en(esc(bola(s * 0.68, iris, 0, 0, 0, { roughness: 0.08 }), 0.86, 1.12, 0.5), px - l * s * 0.05 + sin(a) * l * s * 0.24, y + r * 0.12, pz + s * 0.26, 0, a * l, 0));
    g.add(en(esc(bola(s * 0.4, '#0a0809', 0, 0, 0, { roughness: 0.05 }), 0.9, 1.15, 0.5), px - l * s * 0.05 + sin(a) * l * s * 0.36, y + r * 0.12, pz + s * 0.42, 0, a * l, 0));
    g.add(bola(s * 0.17, '#ffffff', px + s * 0.12, y + r * 0.14 + s * 0.42, pz + s * 0.58, FUEGO('#ffffff', 0.7)));
    if (furia || tipo === 1) g.add(en(caja(s * 1.7, s * 0.32, s * 0.5, tono(E.col[0], 0.5)), px, y + r * 0.14 + s * (furia ? 0.98 : 1.2), pz + s * 0.18, 0, a * l, l * (furia ? 0.42 : 0.12)));
    if (!E.fase) g.add(en(esc(bola(s * 0.42, '#ff8f8a'), 1, 0.6, 0.3), x + sin(0.8) * r * l, y - r * 0.18, z + cos(0.8) * r * 0.93, 0, 0.8 * l, 0));
  }
  if (boca) g.add(en(malla(new T.TorusGeometry(r * 0.15, r * 0.032, 6, 14, PI), '#4a1f1c'), x, y - r * 0.2, z + r * 1.0, -0.15, 0, furia ? 0 : PI));
  for (const l of [-1, 1]) { // párpados y cejas de verdad
    const a = 0.46, px = x + sin(a) * r * l * 0.94, pz = z + cos(a) * r * 0.9, p = malla(new T.SphereGeometry(s * 1.07, 18, 8, 0, PI * 2, 0, furia ? 1.18 : E.fase ? 0.98 : 0.72), tono(E.col[0], 0.86)); p.scale.set(0.88, 1.15, 0.56); g.add(en(p, px, y + r * 0.14, pz, furia ? 0.1 : -0.1, a * l, l * (furia ? 0.3 : -0.05)));
    if (boca) g.add(bola(r * 0.028, tono(E.col[0], 0.4), x + l * r * 0.07, y - r * 0.06, z + r * 1.0));
  }
  if (furia && boca) for (const l of [-1, 1]) g.add(en(cono(r * 0.045, r * 0.13, '#fffdf4'), x + l * r * 0.1, y - r * 0.12, z + r * 1.01, PI, 0, 0));
}

const llama = (s) => juntar(en(esc(bola(0.2 * s, '#ff5a1f', 0, 0, 0, FUEGO('#ff4a10')), 0.85, 1.5, 0.85), 0, 0.2 * s, 0), en(cono(0.15 * s, 0.42 * s, '#ff7a24', 0, 0, 0, FUEGO('#ff6a18')), 0, 0.52 * s, 0), en(esc(bola(0.12 * s, '#ffd84a', 0, 0, 0, FUEGO('#ffc83a', 2)), 0.9, 1.6, 0.9), 0, 0.17 * s, 0.09 * s));
const lamina = (pts, color, e = 0.03) => { const f = new T.Shape(); f.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length === 4 ? f.quadraticCurveTo(...p) : f.lineTo(...p); return malla(new T.ExtrudeGeometry(f, { depth: e, bevelEnabled: false }), color, 0, 0, 0, ALA); };
const hoja = (s, c) => lamina([[0, 0], [0.22 * s, 0.24 * s, 0, 0.62 * s], [-0.22 * s, 0.24 * s, 0, 0]], c);
const cuerno = (g, x, y, z, s, l, c) => { for (let k = 0; k < 5; k++) { const a = k * 0.34; g.add(en(tubo(s * (0.075 - k * 0.014), s * (0.092 - k * 0.014), s * 0.17, c, 0, 0, 0, { roughness: 0.35 }), x + l * s * (0.06 + sin(a) * 0.32), y + s * (0.05 + k * 0.105), z, 0, 0, -l * (1.05 - a * 0.75))); } };

export function huevon(id, bri = false) {
  PIEL = pielTipo(ESPECIES[id].tipo);
  const E = ESPECIES[id], P = piel(E, bri), { c1, c2, c3, osc } = P, g = new T.Group(), alas = [], f = E.fase, si = (r) => E.rasgos.includes(r);
  // cab: donde va la cara; top: lo alto; lomo: la espalda
  let cab = { x: 0, y: 0.72, z: 0, r: 0.46 }, top = 1.24, lomo = { y: 0.6, z: -0.42 }, dedos = true;
  const pata = (x, z, h, r) => g.add(en(tubo(r, r * 0.85, h, osc), x, h / 2 + 0.03, z), en(esc(bola(r * 1.25, osc), 1, 0.6, 1.3), x, 0.06, z + r * 0.35));
  switch (E.forma) {
    case 'pie': {
      g.add(en(huevo(0.47, 0.58, 0.45, P.cuerpo), 0, 0.72, 0));
      for (const l of [-1, 1]) { g.add(en(esc(bola(0.17, osc), 0.95, 0.62, 1.4), l * 0.22, 0.11, 0.1)); g.add(en(esc(bola(0.12, c1), 0.75, 1.9, 0.8), l * 0.5, 0.66, 0.1, -0.5, 0, l * 0.65), bola(0.095, osc, l * 0.6, 0.5, 0.24)); if (f) for (const q of [-1, 0, 1]) g.add(en(cono(0.026, 0.09, c3), l * (0.6 + q * 0.04), 0.46, 0.34, 1.6, 0, 0)); }
      cab = { x: 0, y: 0.86, z: 0, r: 0.42 }; top = 1.27; break;
    }
    case 'cuatro': {
      g.add(en(huevo(0.4, 0.62, 0.4, (x, y, z) => P.cuerpo(x, y, -z)), 0, 0.62, -0.14, -PI / 2 + 0.08, 0, 0), en(huevo(0.36, 0.37, 0.35, P.cabeza), 0, 0.94, 0.46));
      for (const l of [-1, 1]) { pata(l * 0.24, 0.24, 0.4, 0.1); pata(l * 0.26, -0.5, 0.4, 0.115); }
      cab = { x: 0, y: 0.95, z: 0.46, r: 0.34 }; top = 1.27; lomo = { y: 0.78, z: -0.68 }; break;
    }
    case 'pajaro': {
      g.add(en(huevo(0.42, 0.54, 0.44, P.cuerpo), 0, 0.82, 0, 0.12, 0, 0));
      for (const l of [-1, 1]) {
        g.add(en(tubo(0.035, 0.035, 0.32, '#e08a2a'), l * 0.15, 0.2, 0.02)); for (const q of [-0.5, 0, 0.5]) g.add(en(tubo(0.022, 0.03, 0.2, '#e08a2a'), l * 0.15 + sin(q) * 0.09, 0.045, 0.02 + cos(q) * 0.09, PI / 2, 0, -q));
        const a = new T.Group(), n = 5; for (let k = 0; k < n; k++) a.add(en(esc(bola(0.2, k % 2 ? c1 : c2), 0.34, 1.55 - k * 0.12, 0.13), l * (0.1 + k * 0.1), -0.16 + k * 0.05, -k * 0.045, 0, 0, l * (0.35 + k * 0.24)));
        a.position.set(l * 0.38, 0.96, -0.02); a.userData.l = l; alas.push(a);
      }
      cab = { x: 0, y: 1.0, z: 0.06, r: 0.38 }; top = 1.34; lomo = { y: 0.66, z: -0.4 };
      g.add(en(cono(0.095, 0.26, '#f0a02a'), 0, 0.93, 0.56, PI / 2, 0, 0), en(cono(0.07, 0.16, '#c87a18'), 0, 0.87, 0.5, PI / 2 + 0.2, 0, 0)); dedos = false; break;
    }
    case 'serpiente': {
      const n = 6 + f * 2; for (let k = 0; k < n; k++) { const q = k / n, a = q * 4.4; g.add(en(huevo(0.3 - q * 0.2, 0.3 - q * 0.17, 0.32 - q * 0.2, (x, y, z) => (y < -0.25 ? c3 : k % 2 ? c1 : tono(c1, 0.88)), PIEL, 24), sin(a) * 0.4 * (0.4 + q), 0.34 - q * 0.16, -0.05 - k * 0.2 + 0.15 * cos(a))); }
      g.add(en(huevo(0.27, 0.36, 0.27, P.cuerpo, PIEL, 26), 0, 0.58, 0.06), en(huevo(0.37, 0.4, 0.37, P.cabeza), 0, 0.98, 0.14));
      cab = { x: 0, y: 0.99, z: 0.14, r: 0.35 }; top = 1.34; lomo = { y: 0.3, z: -0.9 - f * 0.4 }; break;
    }
    case 'pez': {
      g.add(en(huevo(0.36, 0.64, 0.46, (x, y, z) => (z > 0.25 ? c3 : sin(y * 16) * sin(x * 12) > 0.45 ? osc : c1)), 0, 0.82, 0, PI / 2 + PI, 0, 0));
      const cola = juntar(en(lamina([[0, 0], [0.12, 0.3, 0.42, 0.42], [0.22, 0, 0.42, -0.42], [0.12, -0.3, 0, 0]], c2), 0, 0, 0, 0, PI / 2, 0)); cola.position.set(0.015, 0.82, -0.58); g.add(cola);
      for (const l of [-1, 1]) { const a = juntar(en(lamina([[0, 0], [0.4, 0.05, 0.46, -0.24], [0.2, -0.2, 0, -0.16]], c2), 0, 0, 0, 0, l > 0 ? 0.5 : PI - 0.5, 0)); a.position.set(l * 0.32, 0.72, 0.08); a.userData.l = l; alas.push(a); }
      g.add(en(lamina([[0, 0], [0.1, 0.36, 0.42, 0.3], [0.4, 0.1, 0.56, 0]], c2), 0, 1.12, 0.28, 0, PI / 2, 0)); cab = { x: 0, y: 0.84, z: 0.24, r: 0.36 }; top = 1.18; lomo = { y: 0.9, z: -0.5 }; break;
    }
    case 'pulpo': {
      g.add(en(huevo(0.48, 0.56, 0.46, P.cabeza), 0, 0.92, 0));
      for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2 + 0.39; for (let j = 0; j < 7; j++) { const q = j / 6, d = 0.24 + q * 0.42, r = 0.13 - q * 0.075; g.add(bola(r, j % 2 ? c1 : tono(c1, 0.92), sin(a + q * 0.5) * d, 0.46 - sin(q * 2.2) * 0.38 + (q > 0.8 ? 0.1 : 0) + 0.02, cos(a + q * 0.5) * d)); if (si('ventosas') && j > 1) g.add(bola(r * 0.42, c3, sin(a + q * 0.5) * (d + r * 0.7), 0.44 - sin(q * 2.2) * 0.38 + 0.08, cos(a + q * 0.5) * (d + r * 0.7))); } }
      cab = { x: 0, y: 0.92, z: 0, r: 0.44 }; top = 1.44; lomo = { y: 0.9, z: -0.42 }; break;
    }
    case 'torre': {
      const n = 2 + (f > 0 ? 1 : 0); for (let k = 0; k < n; k++) { const r = 0.44 - k * 0.055; g.add(en(huevo(r, 0.3, r, k === n - 1 ? P.cabeza : (x, y, z) => (Math.abs(y) < 0.16 ? c2 : k % 2 ? osc : c1)), 0, 0.33 + k * 0.42, 0)); }
      for (const l of [-1, 1]) g.add(en(esc(bola(0.15, osc), 1, 0.55, 1.3), l * 0.2, 0.08, 0.14), en(esc(bola(0.1, c2), 0.8, 1.8, 0.8), l * 0.5, 0.45, 0.06, 0, 0, l * 0.7));
      const y = 0.33 + (n - 1) * 0.42; cab = { x: 0, y: y + 0.02, z: 0, r: 0.4 - (n - 2) * 0.03 }; top = y + 0.28; break;
    }
    case 'roca': {
      const b = malla(new T.IcosahedronGeometry(0.54, 2), '#fff', 0, 0.66, 0), p = b.geometry.attributes.position, col = new Float32Array(p.count * 3), t = new T.Color();
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.13 * sin(x * 9 + E.familia) * sin(y * 8) + 0.07 * sin(z * 13 + x * 5); p.setXYZ(i, x * n, y * n * 1.04, z * n * 0.92); t.set(sin(x * 7 + y * 9 + z * 5) > 0.55 ? osc : y < -0.2 ? tono(c1, 0.86) : c1); t.toArray(col, i * 3); }
      b.geometry.setAttribute('color', new T.BufferAttribute(col, 3)); b.geometry.computeVertexNormals(); b.material = PIEDRA; g.add(b);
      for (const l of [-1, 1]) { g.add(en(esc(malla(new T.IcosahedronGeometry(0.17 + f * 0.04, 0), osc), 1, 1.1, 1), l * (0.7 + f * 0.03), 0.52, 0.12, 0.4, l, 0), en(esc(malla(new T.IcosahedronGeometry(0.19, 0), osc), 1, 0.6, 1.2), l * 0.26, 0.11, 0.08)); }
      cab = { x: 0, y: 0.74, z: 0.02, r: 0.5 }; top = 1.2; break;
    }
    case 'concha': {
      g.add(en(huevo(0.36, 0.46, 0.34, P.cuerpo), 0, 0.6, 0.26, 0.15, 0, 0));
      for (let k = 0; k < 6; k++) g.add(en(esc(malla(new T.TorusGeometry(0.5 - k * 0.085, 0.13 - k * 0.012, 10, 26), k % 2 ? c2 : tono(c2, 1.25), 0, 0, 0, { roughness: 0.35 }), 1, 1, 1), 0, 0.66, -0.12 - k * 0.075)); g.add(bola(0.42, tono(c2, 0.9), 0, 0.66, -0.2));
      for (const l of [-1, 1]) g.add(en(esc(bola(0.15, osc), 1, 0.55, 1.4), l * 0.2, 0.08, 0.28));
      cab = { x: 0, y: 0.72, z: 0.26, r: 0.33 }; top = 1.06; lomo = { y: 0.7, z: -0.55 }; break;
    }
    default: { // bicho
      g.add(en(huevo(0.34, 0.42, 0.33, P.cabeza), 0, 1.0, 0.12), en(huevo(0.3, 0.48, 0.3, (x, y) => (sin(y * 11) > 0.2 ? c2 : c1)), 0, 0.66, -0.26, 0.9, 0, 0));
      for (const l of [-1, 1]) for (const z of [-0.25, 0, 0.22]) g.add(en(tubo(0.022, 0.03, 0.44, osc), l * 0.34, 0.5, z, 0, 0, l * 0.75));
      cab = { x: 0, y: 1.02, z: 0.12, r: 0.33 }; top = 1.38; lomo = { y: 0.9, z: -0.1 };
    }
  }
  cara(g, cab.x, cab.y, cab.z, cab.r, E, dedos);
  const { y, z, r } = cab, e = 1 + f * 0.22;
  if (si('orejas')) for (const l of [-1, 1]) g.add(en(esc(cono(0.14 * e, 0.4 * e, c1), 1, 1, 0.5), l * r * 0.62, top - 0.02, z - 0.03, 0, 0, -l * 0.38), en(esc(cono(0.08 * e, 0.26 * e, c3), 1, 1, 0.5), l * r * 0.61, top - 0.04, z + 0.03, 0, 0, -l * 0.38));
  if (si('mecha')) g.add(en(tubo(0.022, 0.03, 0.26, '#5a4632'), 0.02, top + 0.08, z, 0, 0, -0.25), bola(0.06, '#ffd84a', 0.06, top + 0.24, z, FUEGO('#ffb020', 2)));
  if (si('hoja') || si('rabito')) g.add(en(tubo(0.022, 0.035, 0.18, '#5f7a34'), 0, top + 0.05, z), en(hoja(0.75, '#4f9a3a'), 0.02, top + 0.1, z, 0, 0.4, -1.1));
  if (si('hojas')) for (let k = 0; k < 7; k++) { const a = (k / 7) * PI * 2; g.add(en(juntar(en(hoja(0.95 * e, k % 2 ? '#4f9a3a' : '#3c7d30'), 0, 0, 0, 0.95, 0, 0)), 0, top - 0.04, z, 0, a, 0)); }
  if (si('petalos')) for (let k = 0; k < 13; k++) { const a = (k / 13) * PI * 2; g.add(en(esc(bola(0.16, k % 2 ? c2 : tono(c2, 0.86)), 0.55, 1.25, 0.25), sin(a) * (r + 0.13), y + cos(a) * (r + 0.13), z - 0.02, 0, 0, -a)); }
  if (si('cresta')) for (let k = 0; k < 5; k++) g.add(en(esc(cono(0.1 * e, (0.42 - Math.abs(k - 1.5) * 0.06) * e, c2), 0.45, 1, 1), 0, top + 0.06 - k * k * 0.035, z + 0.16 - k * 0.15, -0.15 - k * 0.34, 0, 0));
  if (si('llama')) { const q = llama(E.leyenda ? 1.5 : 1.05 + f * 0.15); si('cresta') || si('hojas') ? q.position.set(0, lomo.y + 0.1, lomo.z - 0.12) : q.position.set(0, top - 0.06, z - 0.04); g.add(q); }
  if (si('cuernos') || si('cuernos2')) for (const l of [-1, 1]) cuerno(g, l * r * 0.6, top - 0.18, z, si('cuernos2') ? 1.5 : 0.95, l, E.rasgos.includes('cuernos2') ? '#f1e6cc' : c2 === c1 ? '#efe3cc' : tono(c2, 1.1));
  if (si('antenas')) for (const l of [-1, 1]) g.add(en(tubo(0.018, 0.026, 0.42 * e, osc), l * 0.17, top + 0.13, z + 0.05, 0.25, 0, -l * 0.35), bola(0.06 * e, c2, l * (0.17 + 0.1 * e), top + 0.32 * e, z + 0.1, E.tipo === 'chispa' ? FUEGO(c2, 0.9) : undefined));
  if (si('puas')) for (let k = 0; k < 9; k++) { const a = (k / 8 - 0.5) * 2.4, j = k % 2; g.add(en(cono(0.075 * e, 0.34 * e, c2), sin(a) * r * 1.02, y - 0.1 + cos(a) * r * 0.95, z - r * (0.62 + j * 0.18), -1.0, 0, -a * 0.8)); }
  if (si('corona')) { for (let k = 0; k < 7; k++) { const a = (k / 7) * PI * 2; g.add(en(cono(0.055, 0.2, '#f4c94a', 0, 0, 0, { metalness: 0.7, roughness: 0.25 }), sin(a) * 0.2, top + 0.13, z + cos(a) * 0.2)); } g.add(tubo(0.23, 0.22, 0.09, '#f4c94a', 0, top + 0.02, z, { metalness: 0.7, roughness: 0.25 })); }
  if (si('gorro')) g.add(en(esc(bola(0.33, '#24304a'), 1, 0.35, 1), 0, top - 0.05, z), tubo(0.03, 0.03, 0.09, '#24304a', 0, top + 0.1, z));
  if (si('casco')) g.add(en(malla(new T.SphereGeometry(0.42, 20, 10, 0, PI * 2, 0, PI / 2), '#f0b429', 0, 0, 0, { roughness: 0.3 }), 0, top - 0.3, z), en(tubo(0.5, 0.5, 0.04, '#f0b429'), 0, top - 0.28, z + 0.05), caja(0.07, 0.05, 0.6, '#d89a1a', 0, top + 0.1, z));
  if (si('musgo')) for (let k = 0; k < 5; k++) g.add(copa(0.13 + (k % 3) * 0.04, '#6a9a3c', sin(k * 2.2) * 0.26, top - 0.1 + cos(k) * 0.04, z - 0.1 + cos(k * 2.2) * 0.2, k + 1));
  if (si('asa')) g.add(en(malla(new T.TorusGeometry(0.2, 0.05, 8, 20), c2), r + 0.16, y - 0.2, 0));
  if (si('hocico')) g.add(en(tubo(0.13, 0.16, 0.14, c3), 0, y - 0.09, z + r * 1.02, PI / 2, 0, 0), ...[-1, 1].map((l) => bola(0.028, '#5a2f2a', l * 0.05, y - 0.09, z + r * 1.02 + 0.075)), ...[-1, 1].map((l) => en(cono(0.035, 0.16, '#fffdf0'), l * 0.13, y - 0.12, z + r * 0.96, -0.3, 0, -l * 0.3)));
  if (si('pico')) g.add(en(esc(bola(0.16, '#f0a02a'), 1.2, 0.3, 1.2), 0, y - 0.09, z + r * 1.12));
  if (si('puerta')) g.add(en(malla(new T.CylinderGeometry(0.13, 0.13, 0.06, 18), '#4a3322'), 0, 0.42, 0.43, PI / 2, 0, 0), caja(0.26, 0.24, 0.06, '#4a3322', 0, 0.3, 0.43));
  if (si('aletas')) for (const l of [-1, 1]) g.add(en(lamina([[0, 0], [0.26, 0.1, 0.36, 0.4], [0.05, 0.3, 0, 0.26]], c2), l * r * 0.85, y + 0.05, z - 0.06, 0, l > 0 ? 0.4 : PI - 0.4, 0));
  if (si('ojos')) for (const l of [-1, 1]) g.add(bola(0.13, c1, l * r * 0.52, top - 0.04, z + 0.05));
  // detalles que crecen con la edad
  if (f && ['pie', 'torre', 'pulpo'].includes(E.forma)) for (const l of [-1, 1]) g.add(en(esc(bola(0.15 * e, c2), 1.05, 0.62, 1), l * 0.4, E.forma === 'pie' ? 0.95 : 0.75, 0, 0, 0, l * -0.5), en(esc(bola(0.1 * e, tono(c2, 0.8)), 1.05, 0.6, 1), l * 0.45, E.forma === 'pie' ? 0.86 : 0.66, 0.02, 0, 0, l * -0.6));
  if (E.forma === 'pie') for (const l of [-1, 1]) for (const q of [-1, 0, 1]) g.add(bola(0.05, c3, l * 0.22 + q * 0.075, 0.075, 0.31 - Math.abs(q) * 0.025));
  if (E.forma === 'cuatro') { for (const l of [-1, 1]) for (const zz of [0.24, -0.5]) for (const q of [-1, 0, 1]) g.add(bola(0.042, c3, l * 0.25 + q * 0.06, 0.05, zz + 0.17)); if (E.tipo !== 'roca') for (let k = 0; k < 9; k++) g.add(en(esc(cono(0.075, 0.24 + f * 0.06, k % 2 ? c3 : tono(c3, 0.9)), 1, 1, 0.6), (k % 3 - 1) * 0.13, 0.7 - Math.floor(k / 3) * 0.09, 0.4 - Math.floor(k / 3) * 0.05, 2.7, 0, (k % 3 - 1) * 0.3)); }
  if (E.forma === 'pajaro') for (let k = 0; k < 14; k++) g.add(en(esc(bola(0.085, k % 2 ? c3 : tono(c3, 0.92)), 1, 1.4, 0.4), Math.sin((k % 5 - 2) * 0.32) * 0.36, 0.86 - Math.floor(k / 5) * 0.13, 0.4 - Math.abs(k % 5 - 2) * 0.035, 0.25, (k % 5 - 2) * 0.32, 0));
  if (E.leyenda) for (let k = 0; k < 10; k++) { const a = (k / 10) * PI * 2; g.add(en(malla(new T.OctahedronGeometry(0.055), c2, 0, 0, 0, FUEGO(c2, 1.6)), sin(a) * 0.86, 0.85 + sin(a * 3) * 0.24, cos(a) * 0.86)); }
  const cola = new T.Group();
  if (si('cola')) { const n = 6 + f; for (let k = 0; k < n; k++) cola.add(bola(0.11 * (1 - k * 0.08) * e, k > n - 3 ? c2 : c1, sin(k * 0.5) * 0.07, k * k * 0.017, -k * 0.13 * e)); if (E.tipo === 'brasa' && f) cola.add(en(llama(0.8), sin((n - 1) * 0.5) * 0.07, (n - 1) ** 2 * 0.017 + 0.02, -(n - 1) * 0.13 * e)); }
  if (si('aspas')) { const a = new T.Group(); for (let k = 0; k < 4; k++) { const q = juntar(caja(0.045, 0.72, 0.03, '#6a4a30', 0, 0.36, 0), caja(0.2, 0.5, 0.012, '#fffaf0', 0.1, 0.45, 0)); q.rotation.z = (k * PI) / 2; a.add(q); } a.position.set(0, top - 0.02, z + r + 0.14); a.userData.gira = true; alas.push(a); }
  if (si('alas')) for (const l of [-1, 1]) { const a = juntar(en(lamina([[0, 0], [0.2, 0.62, 0.8, 0.72], [0.9, 0.3, 0.6, 0.02], [0.3, -0.12, 0, 0]], E.leyenda ? '#fff6d8' : '#e4f2f4', 0.015), 0, 0, 0, 0, l > 0 ? 0.45 : PI - 0.45, 0), en(lamina([[0, 0], [0.3, 0.1, 0.55, -0.24], [0.2, -0.34, 0, -0.08]], E.leyenda ? '#ffe9a8' : '#cfe4ea', 0.015), 0, -0.03, 0, 0, l > 0 ? 0.45 : PI - 0.45, 0)); a.position.set(l * 0.18, lomo.y + 0.08, lomo.z + (E.forma === 'pie' ? 0.06 : 0)); a.userData.l = l; alas.push(a); }
  const sale = new T.Group(), cuerpo = new T.Group();
  cuerpo.add(fundir(g));
  if (cola.children.length) { const c = new T.Group(); c.add(fundir(cola)); c.position.set(0, lomo.y - 0.12, lomo.z + 0.05); cuerpo.add(c); sale.userData.cola = c; }
  for (const a of alas) { const p = a.position.clone(), u = a.userData; a.position.set(0, 0, 0); const q = new T.Group(); q.add(fundir(a)); q.position.copy(p); q.userData = u; cuerpo.add(q); }
  sale.add(cuerpo);
  Object.assign(sale.userData, { cuerpo, alas: cuerpo.children.filter((c) => c.userData.l || c.userData.gira), forma: E.forma, fase0: (id * 1.7) % 6, tam: E.leyenda ? 1.75 : [0.95, 1.3, 1.7][E.fases === 2 && f ? 1 : f] });
  sale.scale.setScalar(sale.userData.tam);
  return sale;
}
export function mover(h, t) {
  const u = h.userData, q = t + u.fase0, vuela = ['pajaro', 'pez', 'bicho'].includes(u.forma), k = sin(q * 2.6) * 0.022;
  u.cuerpo.scale.set(1 - k * 0.7, 1 + k, 1 - k * 0.7);
  u.cuerpo.position.y = vuela && u.forma !== 'pajaro' ? 0.12 + sin(q * 2) * 0.09 : 0;
  u.cuerpo.rotation.z = sin(q * 1.3) * 0.025;
  for (const a of u.alas) if (a.userData.gira) a.rotation.z = q * 1.4; else a.rotation.z = a.userData.l * sin(q * (u.forma === 'bicho' ? 26 : 5)) * 0.3;
  if (u.cola) u.cola.rotation.y = sin(q * 3) * 0.35;
}
