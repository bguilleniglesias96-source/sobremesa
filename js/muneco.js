// Personajes. La cara, el pelo y la ropa se esculpen con superficies: nada de bolas y cajas pegadas.
import * as T from '../vendor/three.min.js';
import { PANTALON, PELO, PIEL, ROPA } from './personaje.js';
import { bola, caja, fundir, malla, superficie as tejer, tono, tubo } from './materia.js';

// En las multitudes se usa la mitad de detalle: de lejos no se nota.
let fino = 0.8;
const superficie = (nu, nv, ...r) => tejer(Math.max(6, Math.round(nu * fino)), Math.max(2, Math.round(nv * fino)), ...r);

const { sin, cos, PI, abs, max, min, exp } = Math;
const suave = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const campana = (x, c, w) => exp(-(((x - c) / w) ** 2));
const estira = (m, x, y, z) => { m.scale.set(x, y, z); return m; };
const R = 0.42;
export const ALTO = 2.05;

// Punto de la superficie de la cabeza: a = giro (0 es la cara), e = altura, k = cuánto sobresale.
function P(a, e, k = 1) {
  let x = cos(e) * sin(a), y = sin(e), z = cos(e) * cos(a);
  const t = max(0, -y);
  x *= 0.98 * (1 - 0.2 * t ** 2.2);
  z *= z > 0 ? 1 - 0.1 * t ** 1.6 : (1 - 0.3 * t ** 1.4) * 0.98;
  y *= y < 0 ? 1.05 : 0.98;
  const lado = abs(a);
  const b = 1 + 0.035 * campana(lado, 0.75, 0.32) * campana(e, -0.32, 0.26) - 0.035 * campana(lado, 0.4, 0.2) * campana(e, 0.06, 0.16) + 0.025 * campana(lado, 0.4, 0.4) * campana(e, 0.32, 0.12) + 0.03 * campana(a, 0, 0.3) * campana(e, -0.82, 0.2) + 0.03 * campana(lado, 0.95, 0.35) * campana(e, -0.75, 0.25);
  return [x * R * b * k, y * R * b * k, z * R * b * k];
}
const en = (m, p) => { m.position.set(...p); return m; };
// Una capa pegada a la cabeza: «cubre» dice dónde hay (0 a 1) y «grosor» cuánto abulta.
const capa = (color, cubre, grosor, tinte, nu = 64, nv = 40) => superficie(nu, nv, (u, v) => {
  const a = (u * 2 - 1) * PI, e = PI / 2 - v * PI;
  const c = cubre(a, e);
  return P(a, e, 0.94 + c * (0.06 + grosor(a, e)));
}, color, { tinte: (u, v) => tinte((u * 2 - 1) * PI, PI / 2 - v * PI) });

function peinado(tipo, pelo, ropa) {
  if (tipo === 8) return [];
  const mecha = (a, e) => sin(a * 23 + e * 5) * 0.6 + sin(a * 41 - e * 9) * 0.4;
  const luz = (a, e) => 0.86 + 0.16 * mecha(a, e) + 0.22 * campana(e, 0.85, 0.3) - 0.18 * suave(0.3, -0.6, e);
  // línea del pelo: frente, sienes, patillas y nuca
  const linea = (f, s, n) => (a) => { const l = abs(a); return l < 0.95 ? f - 0.1 * campana(l, 0, 0.3) + 0.08 * campana(l, 0.7, 0.2) : l < 1.45 ? f + (s - f) * suave(0.95, 1.3, l) : s + (n - s) * suave(1.5, 2.1, l); };
  const con = (l, g, t = luz) => capa(pelo, (a, e) => suave(l(a) - 0.05, l(a) + 0.09, e), (a, e) => g(a, e) + 0.014 * mecha(a, e), t);
  const corto = (extra = () => 0) => con(linea(0.6, -0.12, -0.55), (a, e) => 0.05 + 0.05 * suave(0.2, 1, e) + extra(a, e));
  // cortina de pelo que cae por detrás y a los lados
  const cae = (largo, abre, onda) => {
    const f = (d) => (u, v) => {
      const a = 1.3 + u * (2 * PI - 2.6);
      const y = 0.16 - v * largo;
      const r = (0.462 - 0.05 * (1 - v) ** 2 * 0 - 0.035 * (abs(u - 0.5) * 2) ** 8 + abre * v * v + onda * sin(v * 9 + a * 2) * v + 0.012 * sin(a * 26)) * d * (1 - 0.1 * v ** 3);
      return [sin(a) * r, y, cos(a) * r * (0.96 - 0.12 * v) - 0.02];
    };
    const t = (u, v) => 0.84 + 0.16 * sin(u * 60 + v * 3) + 0.14 * campana(v, 0.35, 0.2);
    return [superficie(48, 14, f(1), pelo, { tinte: t, cerrada: false }), superficie(48, 14, f(0.9), tono(pelo, 0.6), { dentro: true, cerrada: false })];
  };
  const mechon = (x, y, z, sx, sy, sz, giro = 0) => { const m = superficie(18, 12, (u, v) => { const a = u * PI * 2, e = PI / 2 - v * PI; const r = 1 + 0.05 * sin(a * 9 + v * 4); return [cos(e) * sin(a) * sx * r, sin(e) * sy, cos(e) * cos(a) * sz * r]; }, pelo, { tinte: (u) => 0.85 + 0.15 * sin(u * 56) }); m.position.set(x, y, z); m.rotation.z = giro; return m; };
  const medias = linea(0.6, -0.5, -0.8);
  return [
    () => [corto()],
    () => [corto((a, e) => 0.24 * campana(e, 0.95, 0.32) * campana(a, 0.15, 0.95) + 0.03)],
    () => [con(medias, (a, e) => 0.1 + 0.05 * suave(0, 1, e)), ...cae(0.5, 0.03, 0.01)],
    () => [con(medias, (a, e) => 0.1 + 0.05 * suave(0, 1, e)), ...cae(0.86, 0.06, 0.022)],
    () => [corto(), mechon(0, 0.47, -0.17, 0.19, 0.17, 0.19), en(malla(new T.TorusGeometry(0.12, 0.03, 6, 16).rotateX(PI / 2 - 0.35), ropa), [0, 0.38, -0.14])],
    () => [corto(), ...[-1, 1].flatMap((s) => [mechon(s * 0.55, -0.16, -0.1, 0.13, 0.32, 0.13, s * 0.22), bola(0.07, ropa, s * 0.47, 0.12, -0.08)])],
    () => [con(linea(0.55, -0.1, -0.65), (a, e) => 0.17 + 0.055 * sin(a * 11 + e * 3) * sin(e * 12 + a * 2) + 0.03 * sin(a * 19) * sin(e * 21), (a, e) => 0.9 + 0.3 * sin(a * 11 + e * 3) * sin(e * 12 + a * 2))],
    () => [corto(), capa(ropa, (a, e) => suave(0.33, 0.4, e), () => 0.13, (a, e) => (campana(e, 0.4, 0.035) > 0.4 ? 0.72 : 1) * (abs(sin(a * 3)) < 0.03 ? 0.75 : 1)),
      superficie(20, 4, (u, v) => { const a = (u - 0.5) * 2; const r = 0.45 + v * 0.26 * cos(a * 0.75); return [sin(a) * r * 0.98, 0.17 - v * 0.07 - a * a * 0.05, cos(a) * r]; }, tono(ropa, 0.8), { cerrada: false }),
      superficie(20, 4, (u, v) => { const a = (u - 0.5) * 2; const r = 0.45 + v * 0.26 * cos(a * 0.75); return [sin(a) * r * 0.98, 0.15 - v * 0.07 - a * a * 0.05, cos(a) * r]; }, tono(ropa, 0.5), { cerrada: false, dentro: true }), bola(0.035, ropa, 0, 0.475, 0)],
    () => [],
    () => [corto(), mechon(0, 0.12, -0.5, 0.11, 0.11, 0.12), mechon(0, -0.2, -0.56, 0.1, 0.34, 0.1), en(malla(new T.TorusGeometry(0.08, 0.028, 6, 14), ropa), [0, 0.1, -0.43])],
    () => [con(linea(0.6, -0.12, -0.55), (a, e) => 0.055 + suave(0.25, 0.9, e) * (0.13 * suave(0.42, 0.3, a) * campana(a, -0.35, 1.2) + 0.03) - 0.07 * campana(a, 0.42, 0.05) * suave(0.4, 0.7, e) * suave(1.45, 1.1, e))],
    () => [con((a) => { const l = abs(a); return l < 0.95 ? 1.02 + 0.22 * campana(l, 0.62, 0.25) - 0.1 * campana(l, 0, 0.2) : linea(1.02, -0.12, -0.55)(a); }, (a, e) => 0.03 + 0.03 * suave(1.2, 0, e))],
    () => [con((a) => (abs(a) < 0.92 ? 0.3 + 0.03 * sin(a * 19) : linea(0.3, -0.15, -0.6)(a)), (a, e) => 0.08 + 0.05 * suave(0, 1, e) + 0.03 * campana(a, 0, 0.9) * campana(e, 0.4, 0.2))],
    () => [con(linea(0.62, -0.05, -0.5), () => 0.012, (a, e) => 0.8 + 0.1 * mecha(a, e)), capa(pelo, (a, e) => { const x = abs(cos(e) * sin(a)); return suave(0.26, 0.12, x) * suave(0.42, 0.6, e + (cos(a) < 0 ? 0.9 : 0)); }, (a, e) => 0.34 + 0.06 * sin(e * 30 * (cos(a) < 0 ? -1 : 1)), (a, e) => 0.9 + 0.2 * sin(e * 30))],
  ][tipo]();
}

function cabeza(a, piel, pelo, ropa, mujer) {
  const c = new T.Group();
  const ceja = tono(pelo, a.pelo > 3 ? 0.62 : 0.85);
  const labio = mujer ? '#b8404a' : tono(piel, 0.66);
  c.add(superficie(48, 36, (u, v) => P((u * 2 - 1) * PI, PI / 2 - v * PI), piel, { tinte: (u, v) => {
    const g = (u * 2 - 1) * PI, e = PI / 2 - v * PI;
    return 1 - 0.1 * suave(-0.75, -1.3, e) - 0.07 * campana(abs(g), 0.4, 0.22) * campana(e, 0.1, 0.12);
  } }));
  for (const s of [-1, 1]) {
    const o = new T.Group();
    o.add(estira(bola(0.092, '#fdfcfa', 0, 0, 0), 0.88, 1.06, 0.5), estira(bola(0.062, ['#4a2d1c', '#4a2d1c', '#5b3a22', '#3f6b4a', '#3f78a8', '#3f78a8', '#4c6f8a', '#4a2d1c', '#3f78a8', '#4c6f8a'][a.pelo], -s * 0.008, -0.004, 0.026), 1.06, 1.18, 0.42), estira(bola(0.038, '#120f14', -s * 0.008, -0.004, 0.044), 1, 1.12, 0.4), bola(0.016, '#ffffff', 0.016, 0.03, 0.056), bola(0.008, '#ffffff', -0.022, -0.024, 0.054));
    // párpado de arriba, con su pestaña
    o.add(superficie(18, 5, (u, v) => { const g = (u - 0.5) * 2.5; const e = 1.25 - v * 0.72; return [sin(g) * cos(e) * 0.092 * 1.02, sin(e) * 0.104, cos(g) * cos(e) * 0.056 + 0.004]; }, tono(piel, 0.93), { cerrada: false }));
    const pestana = malla(new T.TorusGeometry(0.083, mujer ? 0.0115 : 0.0075, 5, 18, 2.3), '#1a1418', 0, 0.006, 0.026);
    pestana.rotation.z = PI / 2 - 1.15;
    pestana.scale.y = 1.02;
    o.add(pestana);
    if (mujer) { const p = tubo(0.004, 0.011, 0.055, '#1a1418', s * 0.09, 0.052, 0.02); p.rotation.z = -s * 0.95; o.add(p); }
    en(o, P(s * 0.385, 0.05, 0.965));
    o.rotation.y = s * 0.33;
    c.add(o);
    const cj = superficie(12, 6, (u, v) => {
      const q = u * PI * 2, l = v * 2 - 1;
      const w = (mujer ? 0.012 : 0.021) * (1 - 0.55 * max(0, l)) * (abs(l) === 1 ? 0.3 : 1);
      const [x, y, z] = P(s * (0.4 + l * 0.2), 0.36 + (mujer ? 0.045 : 0.025) - (l - 0.15) ** 2 * (mujer ? 0.08 : 0.06), 1.012);
      return [x + s * cos(q) * 0.002, y + sin(q) * w, z + cos(q) * w * 0.7];
    }, ceja, { tinte: (u, v) => 0.9 + 0.2 * sin(v * 30), dentro: s < 0 });
    c.add(cj);
    const mofl = en(estira(bola(0.075, '#ee7f78', 0, 0, 0, { transparent: true, opacity: mujer ? 0.34 : 0.2 }), 1.15, 0.7, 0.3), P(s * 0.68, -0.3, 0.985));
    mofl.rotation.y = s * 0.68;
    c.add(mofl);
    const oreja = en(estira(bola(0.088, piel, 0, 0, 0), 0.42, 1, 0.75), P(s * 1.58, -0.02, 1.02));
    c.add(oreja, en(estira(bola(0.05, tono(piel, 0.8), 0, 0, 0), 0.4, 1, 0.7), P(s * 1.5, -0.02, 1.07)));
    if (a.extra === 4) c.add(en(bola(0.036, '#ffcf3e', 0, 0, 0, { roughness: 0.2, metalness: 0.8 }), P(s * 1.55, -0.29, 1.09)));
  }
  // nariz: puente, punta y aletas
  c.add(superficie(14, 10, (u, v) => { const g = u * PI * 2; const w = 0.016 + 0.032 * v ** 1.6; const s = sin(v * PI * 0.5); const h = v > 0.9 ? 0.6 : 1; return [sin(g) * w * h, 0.045 - v * 0.125, 0.385 + cos(g) * w * 0.6 * h + s * 0.045]; }, tono(piel, 0.99)), estira(bola(0.042, tono(piel, 1.02), 0, -0.075, 0.432), 1.05, 0.85, 0.85), ...[-1, 1].map((s) => bola(0.024, tono(piel, 0.95), s * 0.038, -0.082, 0.412)));
  // boca
  const labios = (alto, baja, color, sale) => superficie(10, 14, (u, v) => {
    const q = u * PI * 2, l = v * 2 - 1;
    const w = alto * (1 - l * l * 0.85);
    const [x, y, z] = P(l * (mujer ? 0.2 : 0.25), -0.475 + baja + l * l * 0.075, 1.0);
    return [x, y + sin(q) * w, z + cos(q) * w * 0.8 + sale];
  }, color);
  c.add(labios(mujer ? 0.011 : 0.0085, 0.012, tono(labio, 0.8), 0.001));
  c.add(labios(mujer ? 0.017 : 0.012, -0.035, mujer ? tono(labio, 1.12) : tono(piel, 0.8), 0.0));

  peinado(a.peinado, pelo, ropa).forEach((m) => c.add(m));

  // barba, perilla y bigote son la misma idea que el pelo, pero en la mandíbula
  const vello = (cubre, grosor) => capa(tono(pelo, 0.85), cubre, () => grosor, (g, e) => 0.85 + 0.2 * sin(g * 37 + e * 17), 56, 48);
  const barba = (g, e) => { const l = abs(g); return suave(1.62, 1.42, l) * suave(-1.25, -1.0, e) * suave(-0.32 + 0.42 * suave(0.75, 1.3, l) + 0.05, -0.4 + 0.42 * suave(0.75, 1.3, l), e) * (1 - 0.9 * campana(g, 0, 0.27) * campana(e, -0.47, 0.085)); };
  const bigote = (g, e) => suave(0.42, 0.3, abs(g)) * campana(e, -0.32 - abs(g) * 0.24, 0.07) ** 0.6;
  if (a.extra === 2 || a.extra === 5) c.add(vello((g, e) => max(barba(g, e), bigote(g, e) * 0.9), 0.055));
  if (a.extra === 6) c.add(vello((g, e) => max(bigote(g, e), suave(0.36, 0.22, abs(g)) * suave(-0.6, -0.68, e) * suave(-1.2, -1, e)), 0.065));
  if (a.extra === 7) c.add(vello(bigote, 0.09));
  if ([1, 5, 8].includes(a.extra)) {
    const sol = a.extra === 8;
    const pasta = '#1c1b20';
    for (const s of [-1, 1]) {
      const l = new T.Group();
      l.add(estira(malla(new T.TorusGeometry(0.112, 0.013, 8, 26), pasta, 0, 0, 0, { roughness: 0.35 }), 1.08, 0.92, 1));
      if (sol) l.add(estira(bola(0.108, '#14161c', 0, 0, -0.012, { roughness: 0.06, metalness: 0.6 }), 1.08, 0.92, 0.18));
      l.position.set(s * 0.157, 0.02, 0.428);
      l.rotation.y = s * 0.26;
      const patilla = caja(0.014, 0.022, 0.4, pasta, s * 0.352, 0.035, 0.2);
      patilla.rotation.y = -s * 0.42;
      c.add(l, patilla);
    }
    c.add(caja(0.07, 0.016, 0.016, pasta, 0, 0.035, 0.448));
  }
  if (a.extra === 9) {
    const arco = malla(new T.TorusGeometry(0.5, 0.032, 8, 30, PI), '#24262c', 0, 0.02, 0, { roughness: 0.4 });
    c.add(arco, ...[-1, 1].flatMap((s) => { const m = tubo(0.13, 0.13, 0.09, '#24262c', s * 0.47, -0.02, 0, { roughness: 0.4 }); m.rotation.z = PI / 2; const n = tubo(0.09, 0.09, 0.02, '#d8344f', s * 0.522, -0.02, 0); n.rotation.z = PI / 2; return [m, n]; }));
  }
  return c;
}

export function muneco(a, gentio = false) {
  fino = gentio ? 0.45 : 0.8;
  const ropa = ROPA[a.ropa];
  const piel = PIEL[a.piel];
  const pelo = PELO[a.pelo];
  const pantalon = PANTALON[a.pantalon];
  const mujer = a.cuerpo === 1;
  const estilo = a.estilo ?? 0;
  const W = [1, 0.9, 1.17][a.talla ?? 0];
  const g = new T.Group();
  const cuerpo = new T.Group();
  const cab = cabeza(a, piel, pelo, ropa, mujer);
  cab.position.y = 1.56;

  // radio del tronco a cada altura
  const H = mujer ? [[0.52, 0.232], [0.64, 0.25], [0.8, 0.186], [0.98, 0.238], [1.07, 0.23], [1.14, 0.155], [1.2, 0.085]] : [[0.52, 0.225], [0.66, 0.236], [0.82, 0.236], [1, 0.276], [1.07, 0.272], [1.14, 0.19], [1.2, 0.098]];
  const rad = (y) => { let k = 0; while (k < H.length - 2 && y > H[k + 1][0]) k++; const [y0, r0] = H[k], [y1, r1] = H[k + 1]; const t = min(1, max(0, (y - y0) / (y1 - y0))); return (r0 + (r1 - r0) * (t * t * (3 - 2 * t))) * (y < 1.1 ? W : 1 + (W - 1) * (1.2 - y) * 10); };
  // prenda entre dos alturas; «abre» separa los bordes por delante (chaquetas)
  const prenda = (y1, y0, color, { suma = 0, abre, tinte, nu = 36, nv = 16, dentro } = {}) => superficie(nu, nv, (u, v) => {
    const y = y1 + (y0 - y1) * v;
    const h = abre ? abre(y) : 0;
    const an = h + u * (2 * PI - 2 * h) + (abre ? 0 : PI);
    const r = rad(y) + suma;
    return [sin(an) * r, y, cos(an) * (rad(y) * 0.74 + suma)];
  }, color, { tinte: tinte ?? ((u, v) => 0.97 + 0.04 * sin(u * 50 + v * 6)), cerrada: !abre, dentro });
  const cuello = tubo(0.088, 0.1, 0.2, tono(piel, 0.88), 0, 1.2, 0);
  cuerpo.add(cuello);
  const cinturon = () => [prenda(0.665, 0.625, '#2b2320', { suma: 0.012, nv: 2 }), caja(0.055, 0.045, 0.02, '#d9b04a', 0, 0.645, rad(0.645) * 0.74 + 0.018, { roughness: 0.3, metalness: 0.7 })];
  const bajo = () => prenda(0.68, 0.48, pantalon, { suma: 0.004, nv: 6 });
  const falda = mujer && estilo === 0;
  let manga = ropa;
  let antebrazo = ropa;
  if (estilo === 1) { // traje: camisa, corbata, chaqueta abierta y solapas
    const claro = a.ropa === 10 ? '#dfe6ee' : '#fbfaf6';
    const V = (y) => (y > 0.8 ? 0.05 + 0.62 * suave(0.78, 1.16, y) : 0.05 + 0.3 * suave(0.72, 0.5, y));
    cuerpo.add(bajo(), prenda(1.17, 0.6, claro), ...cinturon());
    cuerpo.add(prenda(1.165, 0.5, ropa, { suma: 0.026, abre: V }), prenda(1.165, 0.5, tono(ropa, 0.55), { suma: 0.014, abre: V, dentro: true }));
    for (const s of [-1, 1]) {
      const an = (y) => V(y);
      cuerpo.add(superficie(4, 12, (u, v) => { const y = 1.17 - v * 0.36; const w = 0.3 * sin(min(1, v * 1.25) * PI * 0.8 + 0.35) * (1 - v * 0.75); const q = s * (an(y) + (s > 0 ? u : 1 - u) * w); const r = rad(y) + 0.04 + 0.012 * u; return [sin(q) * r, y, cos(q) * (rad(y) * 0.74 + 0.042)]; }, tono(ropa, a.ropa === 11 ? 2.2 : 1.22), { cerrada: false }));
      const c = caja(0.1, 0.055, 0.018, claro, s * 0.055, 1.175, 0.098);
      c.rotation.set(-0.5, s * 0.35, -s * 0.5);
      cuerpo.add(c);
    }
    cuerpo.add(bola(0.014, tono(ropa, 0.4), 0.03, 0.72, rad(0.72) * 0.74 + 0.032), caja(0.075, 0.02, 0.01, claro, 0.16, 0.98, rad(0.98) * 0.64 + 0.028));
    if (mujer) cuerpo.add(malla(new T.TorusGeometry(0.085, 0.008, 5, 18, PI), '#ffcf3e', 0, 1.14, 0.1, { roughness: 0.2, metalness: 0.8 }).rotateX(0.7).rotateZ(PI));
    else {
      const color = ['#b3202c', '#24508f', '#5b2d6b', '#2d7a55'][(a.ropa + a.pelo) % 4];
      cuerpo.add(superficie(6, 14, (u, v) => { const y = 1.145 - v * 0.42; const w = v < 0.1 ? 0.032 : 0.02 + 0.03 * v * (v > 0.9 ? (1 - v) * 10 : 1); return [(u - 0.5) * 2 * w, y, rad(y) * 0.74 + 0.014 + (1 - (u * 2 - 1) ** 2) * 0.008]; }, color, { cerrada: false, tinte: (u, v) => (sin(v * 40 + u * 5) > 0.7 ? 1.4 : 1) }));
    }
  } else if (estilo === 2) { // sudadera: capucha a la espalda, bolsillo y cordones
    cuerpo.add(bajo(), prenda(1.175, 0.54, ropa, { suma: 0.035 }), prenda(0.58, 0.525, tono(ropa, 0.8), { suma: 0.028, nv: 3, tinte: (u) => 0.9 + 0.15 * sin(u * 220) }));
    const cap = malla(new T.TorusGeometry(0.15, 0.062, 10, 24), tono(ropa, 0.92), 0, 1.17, -0.03);
    cap.rotation.x = PI / 2 + 0.3;
    cuerpo.add(cap, estira(bola(0.16, tono(ropa, 0.92), 0, 1.1, -0.2), 1, 0.85, 0.6));
    cuerpo.add(superficie(10, 4, (u, v) => { const y = 0.76 - v * 0.15; const q = (u - 0.5) * (0.9 + v * 0.5); return [sin(q) * (rad(y) + 0.055), y, cos(q) * (rad(y) * 0.74 + 0.052)]; }, tono(ropa, 0.86), { cerrada: false }));
    for (const s of [-1, 1]) cuerpo.add(tubo(0.008, 0.008, 0.16, '#f6f3ec', s * 0.05, 1.04, rad(1.04) * 0.74 + 0.045));
  } else if (estilo === 3) { // camisa abierta sobre camiseta blanca
    const V = (y) => 0.3 + 0.12 * suave(0.7, 1.1, y);
    cuerpo.add(bajo(), prenda(1.17, 0.58, '#f6f4ee'), ...cinturon());
    const cuadros = (u, v) => (sin(u * 75) > 0.55 ? 0.72 : 1) * (sin(v * 34) > 0.55 ? 0.78 : 1);
    cuerpo.add(prenda(1.165, 0.5, ropa, { suma: 0.028, abre: V, tinte: cuadros, nu: 72, nv: 34 }), prenda(1.165, 0.5, tono(ropa, 0.6), { suma: 0.014, abre: V, dentro: true }));
    const c = malla(new T.TorusGeometry(0.115, 0.03, 6, 20, 5), ropa, 0, 1.17, -0.005);
    c.rotation.set(PI / 2 + 0.2, 0, PI / 2 + 0.64);
    cuerpo.add(c);
    antebrazo = piel;
  } else if (mujer) { // vestido con vuelo
    cuerpo.add(prenda(1.13, 0.74, ropa, { suma: 0.008 }), prenda(1.2, 1.12, piel, { suma: 0.001, nv: 4 }));
    const vuelo = (d) => (u, v) => { const q = u * PI * 2 + PI; const r = (rad(0.8) + 0.01 + (0.25 * W) * v ** 0.75) * (1 + 0.05 * v * sin(q * 11)) * d; return [sin(q) * r, 0.8 - v * 0.4, cos(q) * r * 0.86]; };
    cuerpo.add(superficie(66, 8, vuelo(1), ropa, { tinte: (u, v) => 0.94 + 0.1 * sin((u * PI * 2 + PI) * 11) * v + (v > 0.93 ? 0.2 : 0) }), superficie(44, 4, vuelo(0.96), tono(ropa, 0.5), { dentro: true }));
    cuerpo.add(prenda(0.825, 0.775, tono(ropa, 0.62), { suma: 0.016, nv: 2 }), prenda(0.66, 0.5, tono(ropa, 0.4), { nv: 3 }));
    antebrazo = piel;
  } else { // camiseta con raya y vaqueros
    const franja = a.ropa === 10 ? 0.55 : 1.55;
    cuerpo.add(bajo(), prenda(1.165, 0.56, ropa, { suma: 0.012, nv: 28, tinte: (u, v) => (v > 0.3 && v < 0.42 ? franja : 1) * (0.97 + 0.04 * sin(u * 50)) }));
    const c = malla(new T.TorusGeometry(0.112, 0.016, 6, 22), tono(ropa, 0.75), 0, 1.165, 0);
    c.rotation.x = PI / 2 + 0.12;
    cuerpo.add(c);
    antebrazo = piel;
  }
  if (a.extra === 3) { // bufanda
    const color = ROPA[(a.ropa + 3) % ROPA.length];
    const raya = (u) => (sin(u * 60) > 0.3 ? 1 : 0.7);
    cuerpo.add(superficie(40, 10, (u, v) => { const q = u * PI * 2, p = v * PI * 2; const r = 0.155 + 0.058 * cos(p); return [sin(q) * r, 1.18 - 0.055 * sin(p) + 0.012 * sin(q * 5), cos(q) * r]; }, color, { tinte: raya }));
    const cola = caja(0.1, 0.36, 0.04, color, 0.07, 0.98, rad(1) * 0.74 + 0.05);
    cola.rotation.z = 0.1;
    cuerpo.add(cola);
  }

  // extremidades con codo y rodilla
  const tramo = (r0, r1, l, color, tinte) => superficie(14, 8, (u, v) => { const q = u * PI * 2 + PI; const r = (r0 + (r1 - r0) * v) ; return [sin(q) * r, -l * v, cos(q) * r]; }, color, { tinte });
  const brazo = (s) => {
    const alto = new T.Group();
    const medio = new T.Group();
    const gordo = estilo === 2 ? 1.18 : estilo === 1 ? 1.1 : 1;
    alto.add(estira(bola(0.081 * gordo, manga, 0, 0, 0), 0.95, 0.85, 1), tramo(0.081 * gordo, 0.073 * gordo, 0.25, manga));
    if (antebrazo === piel) alto.add(tramo(0.062, 0.058, 0.27, piel), tubo(0.081 * gordo, 0.083 * gordo, 0.03, tono(manga, 0.82), 0, -0.235, 0));
    medio.add(bola(antebrazo === piel ? 0.058 : 0.07 * gordo, antebrazo, 0, 0, 0), tramo(antebrazo === piel ? 0.058 : 0.072 * gordo, 0.05 * (antebrazo === piel ? 0.95 : 1.15 * gordo), 0.22, antebrazo));
    if (antebrazo !== piel) medio.add(tubo(0.06 * gordo, 0.062 * gordo, 0.03, estilo === 1 ? '#fbfaf6' : tono(ropa, 0.8), 0, -0.222, 0));
    // mano: palma, cuatro dedos juntos y pulgar
    medio.add(estira(bola(0.056, piel, 0, -0.27, 0), 0.72, 1, 1), estira(bola(0.045, piel, 0, -0.32, 0.008), 0.66, 1.05, 1.05));
    const pulgar = estira(bola(0.024, piel, -s * 0.012, -0.268, 0.056), 1, 1.7, 1);
    pulgar.rotation.x = -0.5;
    medio.add(pulgar);
    if (a.pelo % 2 && s < 0) medio.add(tubo(0.056, 0.056, 0.022, '#2b2b30', 0, -0.225, 0), tubo(0.02, 0.02, 0.012, '#e9e6dc', -0.056, -0.225, 0).rotateZ(PI / 2));
    return { alto, medio, x: s * (mujer ? 0.24 : 0.283) * (1 + (W - 1) * 0.8), y: 1.052, baja: -0.25 };
  };
  const zapato = mujer ? tono(ropa, 0.45) : estilo === 1 ? '#231a16' : ['#f4f1ea', '#2c2a33', '#b8323f', '#2d4f86'][(a.pantalon + a.ropa) % 4];
  const pierna = (s) => {
    const alto = new T.Group();
    const medio = new T.Group();
    const tela = falda ? piel : pantalon;
    const f = falda ? 0.78 : 1;
    alto.add(bola(0.108 * f * W, tela, 0, 0, 0), tramo(0.112 * f * W, 0.09 * f, 0.26, tela));
    medio.add(bola(0.089 * f, tela, 0, 0, 0), tramo(0.09 * f, 0.074 * f, 0.22, tela));
    if (!falda) medio.add(tubo(0.082, 0.085, 0.035, tono(pantalon, 0.82), 0, -0.205, 0));
    medio.add(superficie(18, 10, (u, v) => { const q = u * PI * 2, e = PI / 2 - v * PI; const z = cos(e) * cos(q); return [cos(e) * sin(q) * 0.082, max(-0.045, sin(e) * (z > 0.2 ? 0.07 : 0.085)) - 0.232, z * 0.135 + 0.045]; }, zapato), estira(tubo(0.09, 0.09, 0.028, mujer || estilo === 1 ? '#17130f' : '#fbfaf6', 0, -0.283, 0.045), 0.96, 1, 1.52));
    if (!mujer && estilo !== 1) for (const k of [0, 1, 2]) medio.add(caja(0.07, 0.01, 0.014, '#ffffff', 0, -0.172 - k * 0.012, 0.075 + k * 0.028));
    return { alto, medio, x: s * 0.112 * W, y: 0.56, baja: -0.26 };
  };
  const armar = ({ alto, medio, x, y, baja }) => {
    const p = new T.Group();
    const q = new T.Group();
    p.position.set(x, y, 0);
    q.position.y = baja;
    q.add(...fundir(medio).children);
    p.add(...fundir(alto).children, q);
    p.userData.dobla = q;
    return p;
  };
  const brazos = [brazo(-1), brazo(1)].map(armar);
  const piernas = [pierna(-1), pierna(1)].map(armar);
  brazos[0].rotation.z = -REPOSO;
  brazos[1].rotation.z = REPOSO;
  for (const b of brazos) b.userData.dobla.rotation.x = -0.25;
  const cara = new T.Group();
  cara.position.copy(cab.position);
  cab.position.set(0, 0, 0);
  cara.add(...fundir(cab).children);
  // párpados cerrados: solo se enseñan al pestañear
  const parpados = new T.Group();
  for (const s of [-1, 1]) { const m = en(estira(bola(0.099, tono(piel, 0.94), 0, 0, 0), 0.92, 1.07, 0.66), P(s * 0.385, 0.05, 0.965)); m.rotation.y = s * 0.33; const l = malla(new T.TorusGeometry(0.075, 0.009, 5, 14, 2), '#1a1418', m.position.x + s * 0.02, m.position.y + 0.05, m.position.z + 0.055); l.rotation.set(0, s * 0.33, -PI / 2 - 1); parpados.add(m, l); }
  const pestaneo = fundir(parpados);
  pestaneo.visible = false;
  cara.add(pestaneo);
  const todo = new T.Group();
  todo.add(...fundir(cuerpo).children, cara, ...brazos, ...piernas);
  g.add(todo);
  const s = new T.Mesh(new T.CircleGeometry(0.42, 20), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.24, depthWrite: false }));
  s.rotation.x = -PI / 2;
  s.position.y = 0.045;
  g.add(s);
  g.userData = { cuerpo: todo, cab: cara, brazos, piernas, codos: brazos.map((b) => b.userData.dobla), rodillas: piernas.map((b) => b.userData.dobla), pestaneo, paso: Math.random() * 9, saludo: 0, sombra: s, parpadeo: Math.random() * 4 };
  return g;
}
export const REPOSO = 0.13;

// Movimiento común: andar, respirar, pestañear y saludar. «anda» va de 0 (quieto) a 1 (corriendo).
export function animar(m, dt, t, anda = 0) {
  const u = m.userData;
  u.anda = (u.anda ?? 0) + (anda - (u.anda ?? 0)) * min(1, dt * 12);
  u.paso += dt * 12.5;
  const s = sin(u.paso) * u.anda;
  const c = cos(u.paso) * u.anda;
  u.piernas[0].rotation.x = s * 0.85;
  u.piernas[1].rotation.x = -s * 0.85;
  u.rodillas[0].rotation.x = max(0, -c) * 1.15 + u.anda * 0.12;
  u.rodillas[1].rotation.x = max(0, c) * 1.15 + u.anda * 0.12;
  u.brazos[0].rotation.x = -s * 0.75;
  u.brazos[1].rotation.x = s * 0.75;
  u.codos[0].rotation.x = u.codos[1].rotation.x = -0.25 - u.anda * 0.75;
  const respira = sin(t * 2.1 + u.paso * 0.004);
  u.cuerpo.position.y = abs(c) * 0.07 + respira * 0.006;
  u.cuerpo.rotation.x = u.anda * 0.09;
  u.cuerpo.rotation.z = s * 0.03;
  u.cab.rotation.set(-u.anda * 0.05, sin(t * 0.7 + u.parpadeo) * 0.16 * (1 - u.anda), sin(t * 1.1 + u.parpadeo * 2) * 0.035 - s * 0.03);
  u.brazos[0].rotation.z = -REPOSO - respira * 0.015;
  if (u.saludo > 0) {
    u.saludo -= dt;
    u.brazos[1].rotation.set(0, 0, 2.35);
    u.codos[1].rotation.set(0, 0, 0.35 + sin(t * 13) * 0.45);
    u.cuerpo.position.y += abs(sin(t * 8)) * 0.06;
  } else { u.brazos[1].rotation.z = REPOSO + respira * 0.015; u.codos[1].rotation.z = 0; }
  u.parpadeo -= dt;
  if (u.parpadeo < 0) u.parpadeo = 2 + Math.random() * 3.5;
  u.pestaneo.visible = u.parpadeo < 0.13;
}
