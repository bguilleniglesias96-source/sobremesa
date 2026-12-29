// Perihelio: los recorridos, el vuelo, los choques y los rivales. Cuentas puras, sin nada de pantalla.
const { sin, cos, PI, hypot, max, min, abs, exp, floor, round, atan2, asin, sqrt } = Math;
export const tope = (v, a, b) => max(a, min(b, v));
export const mezcla = (a, b, k) => a + (b - a) * k;
export const suave = (a, b, v) => { const t = tope((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const vuelta = (a) => atan2(sin(a), cos(a));

// Azar repetible: con la misma semilla, todos los jugadores ven las mismas rocas.
export function dado(semilla) {
  let h = 2166136261; for (const c of String(semilla)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const trozo = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function ruido(x, y) { const a = floor(x), b = floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return mezcla(mezcla(trozo(a, b), trozo(a + 1, b), s), mezcla(trozo(a, b + 1), trozo(a + 1, b + 1), s), t); }

// — Las naves —
// vel: metros por segundo; empuje: segundos hasta casi la máxima (menos es mejor); giro: radianes por segundo; agarre: cuánto corrige la deriva
export const NAVES = {
  vencejo: { n: 'Vencejo', txt: 'Ligera y nerviosa. La que mejor gira y la que peor encaja un golpe.', vel: 338, empuje: 1.15, giro: 1.3, agarre: 4.4, casco: 0.72, masa: 0.7 },
  azor: { n: 'Azor', txt: 'Equilibrada. Si es tu primera carrera, empieza por esta.', vel: 344, empuje: 1.4, giro: 1.12, agarre: 3.7, casco: 1, masa: 1 },
  gavilan: { n: 'Gavilán', txt: 'La más rápida en recta. En las curvas se va de lado.', vel: 362, empuje: 1.6, giro: 1.04, agarre: 3.4, casco: 0.9, masa: 1.05 },
  quebrantahuesos: { n: 'Quebrantahuesos', txt: 'Un carguero blindado con motores de más. Aparta rocas y rivales.', vel: 345, empuje: 1.8, giro: 1.02, agarre: 3.5, casco: 1.6, masa: 2 },
};
export const PINTURAS = [['#e9ebe6', '#d9481c'], ['#1d3f8f', '#f1c21b'], ['#b3202a', '#f3efe6'], ['#e2a11b', '#23262b'], ['#2b2f35', '#4fc3c7'], ['#2f6b4f', '#efe6cf'], ['#6d7680', '#ff7a2f'], ['#d8c7a0', '#6b2136']];
export const naveDe = (k) => (Object.hasOwn(NAVES, k) ? k : 'azor');
export const pinturaDe = (k) => tope(floor(+k) || 0, 0, PINTURAS.length - 1);

// — Los sectores —
export const PASO = 20, SECTORES = {
  tierra: { n: 'Tierra', lugar: 'Órbita baja', txt: 'Chatarra espacial: satélites muertos y etapas de cohete', largo: 14500, radio: 38, dist: 640, desvio: 62, curva: [[0.62, 5200, 0.4], [0.3, 2300, 2]], cuesta: [[0.26, 4100, 1], [0.1, 1700, 0]], limite: 330 },
  marte: { n: 'Marte', lugar: 'Valles Marineris', txt: 'Un cañón más hondo que ninguno de la Tierra, con columnas y meteoros', largo: 13500, radio: 33, dist: 600, desvio: 34, curva: [[0.72, 5600, 0.5], [0.34, 2500, 1]], cuesta: [[0.05, 3900, 0]], limite: 420 },
  jupiter: { n: 'Júpiter', lugar: 'Los troyanos', txt: 'El campo de asteroides más cerrado de la carrera', largo: 16000, radio: 38, dist: 620, desvio: 76, curva: [[0.7, 5900, 0], [0.32, 2400, 3]], cuesta: [[0.36, 4700, 2], [0.16, 2100, 1]], limite: 340 },
  saturno: { n: 'Saturno', lugar: 'A través de los anillos', txt: 'Cruzas el hielo de los anillos una y otra vez hasta la meta', largo: 16000, radio: 36, dist: 610, desvio: 62, curva: [[0.58, 6100, 1], [0.3, 2600, 0]], cuesta: [[0.4, 3600, 1.57]], limite: 340 },
};
export const ORDEN = ['tierra', 'marte', 'jupiter', 'saturno'];

// Alto del suelo del cañón según lo avanzado y lo apartado del centro
export function suelo(s, lat, y0) {
  const m = lat + 34 * sin(s / 410) + 16 * sin(s / 173 + 1), a = abs(m), lado = m > 0 ? 7 : 91, w = 128 + 26 * sin(s / 730 + 1) + 34 * (ruido(s / 130, lado) - 0.5) + 14 * (ruido(s / 38, lado + 5) - 0.5), t = tope((a - w) / (150 + 70 * ruido(s / 240, lado + 2)), 0, 1.6), H = 300 + 130 * ruido(s / 460, lado + 9);
  const k = min(1, t), esc = k + 0.05 * sin(k * PI * 8), r = ruido(s / 60, lat / 60) * 0.6 + ruido(s / 23, lat / 23) * 0.3 + ruido(s / 9, lat / 9) * 0.1;
  return y0 - 92 + esc * H + (r - 0.5) * (12 + 60 * k * (1.2 - k)) + max(0, t - 1) * 30;
}

export class Sector {
  constructor(id, semilla = 1) {
    const D = SECTORES[id]; Object.assign(this, { id, D, largo: D.largo }); const n = this.n = floor((D.largo + 2600) / PASO) + 1;
    const P = this.P = new Float64Array(n * 3), T = this.T = new Float64Array(n * 3), R = this.R = new Float64Array(n * 3), U = this.U = new Float64Array(n * 3), p = [0, 0, 0];
    this.rumbo = new Float64Array(n); this.pend = new Float64Array(n);
    const onda = (l, s) => l.reduce((a, [f, w, d]) => a + f * (sin((2 * PI * s) / w + d) - sin(d)), 0);
    for (let i = 0; i < n; i++) {
      const s = i * PASO, e = suave(-200, 1500, s), g = onda(D.curva, s) * e, c = onda(D.cuesta, s) * e, t = [sin(g) * cos(c), sin(c), cos(g) * cos(c)], r = [-cos(g), 0, sin(g)], u = [r[1] * t[2] - r[2] * t[1], r[2] * t[0] - r[0] * t[2], r[0] * t[1] - r[1] * t[0]];
      this.rumbo[i] = g; this.pend[i] = c; for (let k = 0; k < 3; k++) { P[i * 3 + k] = p[k]; T[i * 3 + k] = t[k]; R[i * 3 + k] = r[k]; U[i * 3 + k] = u[k]; p[k] += t[k] * PASO; }
    }
    if (id === 'saturno') { let m = 0; for (let i = 0; i < n; i++) m += P[i * 3 + 1]; this.plano = m / n; }
    const a = dado(`puertas ${id}`); this.puertas = [];
    for (let s = 700; s < D.largo - 300; s += D.dist * (0.9 + a() * 0.2)) { const g = a() * PI * 2, d = D.desvio * (0.35 + 0.65 * a()), alto = id === 'marte' ? 0.55 : 0.8; this.puertas.push({ s, lat: cos(g) * d, alt: sin(g) * d * alto, r: D.radio }); }
    this.siembra(dado(`${semilla} ${id}`));
  }
  trama(s) { const x = tope(s / PASO, 0, this.n - 1.001), i = floor(x); return [i, x - i]; }
  eje(A, s, k) { const [i, f] = this.trama(s); return mezcla(A[i * 3 + k], A[i * 3 + 3 + k], f); }
  punto(s, lat = 0, alt = 0) { const [i, f] = this.trama(s), q = i * 3, v = (A, k) => mezcla(A[q + k], A[q + 3 + k], f), extra = s < 0 ? s : 0; return [0, 1, 2].map((k) => v(this.P, k) + v(this.T, k) * extra + v(this.R, k) * lat + v(this.U, k) * alt); }
  // Dónde cae un punto del espacio respecto al recorrido
  cerca(p, s0) { const { P, T, R, U } = this; let s = s0, q = 0, x = 0, y = 0, z = 0; for (let k = 0; k < 5; k++) { const i = tope(round(s / PASO), 0, this.n - 1); q = i * 3; x = p[0] - P[q]; y = p[1] - P[q + 1]; z = p[2] - P[q + 2]; const n = i * PASO + x * T[q] + y * T[q + 1] + z * T[q + 2]; if (abs(n - s) < 1) { s = n; break; } s = n; } return { s, lat: x * R[q] + y * R[q + 1] + z * R[q + 2], alt: x * U[q] + y * U[q + 1] + z * U[q + 2] }; }
  // La trazada buena: pasa por el centro de todas las puertas
  linea(s) { let a = { s: 0, lat: 0, alt: 0 }; for (const b of this.puertas) { if (s < b.s) { const k = suave(a.s, b.s, s); return [mezcla(a.lat, b.lat, k), mezcla(a.alt, b.alt, k)]; } a = b; } const k = suave(a.s, this.largo, s); return [a.lat * (1 - k), a.alt * (1 - k)]; }
  piso(s, lat) { return suelo(s, lat, this.eje(this.P, tope(s, 0, this.largo + 2500), 1)); }
  siembra(a) {
    const l = [], L = this.largo, id = this.id, libre = (s, lat, alt, r) => { for (const d of [-r, 0, r]) { const [x, y] = this.linea(s + d); if (hypot(lat - x, alt - y) < r + 30) return false; } return true; };
    const pon = (s, lat, alt, r, k, mas = {}) => { const p = this.punto(s, lat, alt); l.push({ i: l.length, s, p, r, k, f: floor(a() * 5), eje: [a() - 0.5, a() - 0.5, a() - 0.5], giro: (a() - 0.5) * (r > 25 ? 0.18 : 0.9), fase: a() * 6.28, vida: Math.ceil(r / 5), ...mas }); };
    const reparte = (n, rad, talla, tipo, zona) => { for (let k = 0, q = 0; k < n && q < n * 6; q++) { const s = 420 + a() * (L + 300), g = a() * PI * 2, d = sqrt(a()) * rad, r = talla(), lat = cos(g) * d, alt = sin(g) * d; if (zona && !zona(s, lat, alt)) continue; if (!libre(s, lat, alt, r)) continue; pon(s, lat, alt, r, tipo()); k++; } };
    // rocas que cruzan la trazada de lado a lado
    const cruzan = (n, talla, tipo, amp) => { for (let k = 0; k < n; k++) { const s = 1500 + ((k + a() * 0.8) / n) * (L - 2100), [x, y] = this.linea(s), g = a() * PI * 2; if (this.puertas.some((b) => abs(b.s - s) < 90)) continue; const c = [cos(g), sin(g)], [i] = this.trama(s), dir = [0, 1, 2].map((q) => this.R[i * 3 + q] * c[0] + this.U[i * 3 + q] * c[1]); pon(s, x, y, talla(), tipo(), { dir, amp: amp * (0.8 + a() * 0.5), w: 0.35 + a() * 0.3 }); } };
    if (id === 'tierra') { const T = ['satelite', 'etapa', 'panel', 'cofia', 'roca', 'etapa', 'satelite']; reparte(230, 300, () => 6 + a() ** 2 * 13, () => T[floor(a() * T.length)]); cruzan(10, () => 9 + a() * 5, () => T[floor(a() * 4)], 70); }
    if (id === 'jupiter') { reparte(44, 330, () => 45 + a() * 45, () => 'roca'); reparte(720, 420, () => 4 + a() ** 3 * 36, () => 'roca'); cruzan(20, () => 11 + a() * 12, () => 'roca', 95); }
    if (id === 'saturno') { const en = (s, lat, alt) => abs(this.punto(s, lat, alt)[1] - this.plano) < 70; reparte(1050, 380, () => 2.5 + a() ** 3 * 24, () => 'hielo', en); reparte(150, 330, () => 4 + a() ** 2 * 20, () => 'hielo'); cruzan(14, () => 9 + a() * 10, () => 'hielo', 80); }
    if (id === 'marte') {
      for (let k = 0, q = 0; k < 82 && q < 900; q++) { const s = 900 + a() * (L - 900), lat = (a() - 0.5) * 270, r = 9 + a() * 15, [x] = this.linea(s), [x2] = this.linea(s + 90), [x1] = this.linea(s - 90); if (abs(lat - x) < r + 34 || abs(lat - x1) < r + 24 || abs(lat - x2) < r + 24) continue; const y = this.piso(s, lat), h = 90 + a() * 130, base = this.punto(s, lat, 0); l.push({ i: l.length, s, p: [base[0], y + h / 2 - 8, base[2]], base: y, h, r, k: 'pilar', f: floor(a() * 5), giro: 0, fase: a() * 6.28, eje: [0, 1, 0], vida: 99 }); k++; }
      for (let k = 0; k < 20; k++) { const s = 1300 + ((k + a()) / 20) * (L - 1700), [x, y] = this.linea(s); if (this.puertas.some((b) => abs(b.s - s) < 80)) continue; const g = a() * PI * 2, d = [cos(g) * 0.62, -0.72, sin(g) * 0.62], m = hypot(...d); pon(s, x + (a() - 0.5) * 60, y, 6 + a() * 4, 'meteoro', { dir: d.map((q) => q / m), vel: 210 + a() * 60, tramo: 1500 + a() * 700, giro: 3 }); }
    }
    this.rocas = l; this.cubos = Array.from({ length: Math.ceil((L + 2600) / 100) }, () => []); for (const r of l) this.cubos[tope(floor(r.s / 100), 0, this.cubos.length - 1)].push(r);
  }
  // Posición de una roca en el instante t (segundos desde la salida)
  roca(r, t) { const o = r.o ?? [0, 0, 0]; let k = 0; if (r.vel) k = ((t * r.vel + r.fase * 400) % r.tramo) - r.tramo * 0.62; else if (r.amp) k = r.amp * sin(r.w * t + r.fase); const d = r.dir; return d ? [r.p[0] + d[0] * k + o[0], r.p[1] + d[1] * k + o[1], r.p[2] + d[2] * k + o[2]] : [r.p[0] + o[0], r.p[1] + o[1], r.p[2] + o[2]]; }
  *cercanas(s, d = 170) { for (let i = max(0, floor((s - d) / 100)), f = min(this.cubos.length - 1, floor((s + d) / 100)); i <= f; i++) for (const r of this.cubos[i]) if (!r.rota) yield r; }
  empuja(dt) { for (const r of this.rocas) if (r.v && !r.rota) { r.o ??= [0, 0, 0]; for (let k = 0; k < 3; k++) { r.o[k] += r.v[k] * dt; r.v[k] *= exp(-dt * 0.25); } if (hypot(...r.v) < 0.5) r.v = null; } }
}

// — Quien corre —
export const SALTO = 3.4, ROTO = 2.6;
export class Corredor {
  constructor({ id = 'yo', n = 'Piloto', nave = 'azor', pintura = 0, bot = false, nivel = 1, sitio = 0 } = {}) { Object.assign(this, { id, n, nave: naveDe(nave), pintura: pinturaDe(pintura), bot, nivel, sitio, goma: 1, sec: 0, fin: null }); this.p = [0, 0, 0]; this.v = [0, 0, 0]; this.limpia(); }
  limpia() { Object.assign(this, { g: 0, c: 0, wy: 0, wx: 0, s: 0, lat: 0, alt: 0, puerta: 0, ener: 0.5, casco: 100, escudo: 40, sinEscudo: 0, inv: 0, roto: 0, salto: 0, pena: 0, turbo: 0, gas: 0, golpes: 0, aciertos: 0, fallos: 0, calor: 0 }); }
  coloca(S, s, lat = 0, alt = 0, v = 0) { this.p = S.punto(s, lat, alt); const [i] = S.trama(s); this.g = S.rumbo[i]; this.c = S.pend[i]; const d = this.dir(); this.v = d.map((q) => q * v); this.wy = this.wx = 0; Object.assign(this, { s, lat, alt }); this.puerta = S.puertas.findIndex((q) => q.s > s); if (this.puerta < 0) this.puerta = S.puertas.length; }
  parrilla(S) { const f = floor(this.sitio / 2), l = this.sitio % 2 ? 1 : -1; this.coloca(S, 150 - f * 34, l * 19, 0, 0); }
  dir() { return [sin(this.g) * cos(this.c), sin(this.c), cos(this.g) * cos(this.c)]; }
  get vel() { return hypot(...this.v); }
}
export const camino = (c, S) => { let d = 0; for (let k = 0; k < c.sec; k++) d += S[k].largo; return c.salto > 0 ? d + S[c.sec].largo : d + min(c.s, S[c.sec].largo); };
export const ordena = (l, S) => [...l].sort((a, b) => (a.fin ?? 1e9) - (b.fin ?? 1e9) || !!a.fuera - !!b.fuera || (b.d ?? camino(b, S)) - (a.d ?? camino(a, S)));

export const dano = (vn, dureza) => tope((vn * vn) / 700, 2, 85) / dureza;
export function herir(c, d, ev) { if (c.inv > 0 || c.roto > 0 || c.fin != null) return; c.sinEscudo = 3.5; const e = min(c.escudo, d); c.escudo -= e; c.casco -= d - e; if (c.casco <= 0) { c.casco = 0; c.roto = ROTO; c.v = [0, 0, 0]; ev?.push({ t: 'rompe', p: [...c.p] }); } }

const punt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// Un instante de vuelo. m: { x, y, turbo, freno }. Devuelve lo que ha pasado.
export function vuela(c, m, dt, S, t) {
  const ev = [], N = NAVES[c.nave]; c.inv = max(0, c.inv - dt); c.pena = max(0, c.pena - dt); c.calor = max(0, c.calor - dt);
  if (c.salto > 0) { c.salto -= dt; if (c.salto <= 0) { c.salto = 0; c.sec++; const v = max(260, c.vsal ?? 300); c.casco = min(100, c.casco + 35); c.coloca(S[c.sec], 60, tope(c.lat, -50, 50), tope(c.alt, -25, 25), v); c.inv = 1.2; ev.push({ t: 'llega' }); } return ev; }
  if (c.roto > 0) { c.roto -= dt; if (c.roto <= 0) { c.roto = 0; const q = S[c.sec], s = max(100, c.s - 60), [x, y] = q.linea(s); c.coloca(q, s, x, y, 170); c.casco = 100; c.escudo = 40; c.inv = 2.2; ev.push({ t: 'vuelve' }); } return ev; }
  const Q = S[c.sec], turbo = m.turbo && c.ener > 0.02 && !m.freno; c.turbo += ((turbo ? 1 : 0) - c.turbo) * min(1, dt * 7); if (turbo) c.ener = max(0, c.ener - dt * 0.24);
  const giro = N.giro * (m.freno ? 1.45 : 1) * (1 - 0.18 * c.turbo); c.wy += (-tope(m.x || 0, -1, 1) * giro - c.wy) * min(1, dt * 6.5); c.wx += (tope(m.y || 0, -1, 1) * giro * 0.82 - c.wx) * min(1, dt * 6.5); c.g += c.wy * dt; c.c = c.c + c.wx * dt;
  // el ordenador de a bordo no deja darse la vuelta
  const [i0] = Q.trama(c.s), dg = vuelta(c.g - Q.rumbo[i0]), dc = c.c - Q.pend[i0], G = 0.85, C = 0.7, sg = 1 - min(1, abs(m.x || 0) * 2), sc = 1 - min(1, abs(m.y || 0) * 2); c.g -= dg * 0.45 * sg * dt; c.c -= dc * 0.6 * sc * dt; if (abs(dg) > G) { c.g -= (dg - Math.sign(dg) * G) * min(1, dt * 8); } if (abs(dc) > C) c.c -= (dc - Math.sign(dc) * C) * min(1, dt * 8);
  const f = c.dir(); let vf = punt(c.v, f); const la = [0, 1, 2].map((k) => c.v[k] - f[k] * vf), k = exp(-(m.freno ? 6 : N.agarre) * dt), l0 = hypot(...la);
  const vmax = N.vel * c.goma * (1 + 0.36 * c.turbo) * (1 + 0.07 * (c.rebufo || 0)) * (m.freno ? 0.52 : 1) * (c.pena > 0 ? 0.72 : 1) * (c.fin != null ? 0.55 : 1);
  vf += (vmax - vf) * (1 - exp(-dt / (vf > vmax ? (m.freno ? 0.7 : 1.3) : N.empuje * (1 - 0.35 * c.turbo)))); vf += l0 * (1 - k) * 0.5; c.gas = tope((vmax - vf) / 120, 0, 1) * 0.4 + 0.6 * (m.freno ? 0.3 : 1);
  for (let q = 0; q < 3; q++) { c.v[q] = f[q] * vf + la[q] * k; c.p[q] += c.v[q] * dt; }
  const antes = { s: c.s, lat: c.lat, alt: c.alt }, w = Q.cerca(c.p, c.s); c.s = w.s; c.lat = w.lat; c.alt = w.alt;
  // el límite de la pista: un campo de contención que empuja hacia dentro
  const lejos = hypot(c.lat, c.alt) - Q.D.limite, techo = Q.id === 'marte' ? c.alt - 215 : -999; c.borde = max(lejos, techo) > -20; if (lejos > 0) { const [i] = Q.trama(c.s), n = hypot(c.lat, c.alt); for (let q = 0; q < 3; q++) c.v[q] -= ((Q.R[i * 3 + q] * c.lat + Q.U[i * 3 + q] * c.alt) / n) * lejos * 11 * dt; } if (techo > 0) c.v[1] -= techo * 9 * dt;
  // puertas
  while (c.fin == null && c.puerta < Q.puertas.length && c.s >= Q.puertas[c.puerta].s) { const b = Q.puertas[c.puerta], z = c.s - antes.s || 1, k2 = tope((b.s - antes.s) / z, 0, 1), d = hypot(mezcla(antes.lat, c.lat, k2) - b.lat, mezcla(antes.alt, c.alt, k2) - b.alt); if (d < b.r + 3) { c.ener = min(1, c.ener + 0.12); c.aciertos++; ev.push({ t: 'puerta', i: c.puerta, limpia: d < b.r * 0.4 }); if (d < b.r * 0.4) c.ener = min(1, c.ener + 0.04); } else { c.pena = 1.5; c.fallos++; ev.push({ t: 'falla', i: c.puerta }); } c.puerta++; }
  if (c.fin == null && c.s >= Q.largo) { if (c.sec === S.length - 1) { c.fin = t; ev.push({ t: 'meta' }); } else { c.salto = SALTO; c.vsal = vf; ev.push({ t: 'salto' }); return ev; } }
  // rocas, chatarra, hielo y columnas
  for (const r of Q.cercanas(c.s)) {
    const q = Q.roca(r, t); let n; if (r.k === 'pilar') { const dx = c.p[0] - q[0], dz = c.p[2] - q[2], d = hypot(dx, dz), y = (c.p[1] - r.base) / r.h, rr = r.r * (1.18 - 0.42 * tope(y, 0, 1)); if (y > 1.02 || d > rr + 4) continue; n = [dx / (d || 1), 0, dz / (d || 1), rr + 4 - d]; } else { const dx = c.p[0] - q[0], dy = c.p[1] - q[1], dz = c.p[2] - q[2], d = hypot(dx, dy, dz), rr = r.r * 0.93 + 3.6; if (d > rr) continue; n = [dx / (d || 1), dy / (d || 1), dz / (d || 1), rr - d]; }
    const chico = r.r < 6.5 && r.k !== 'pilar', vr = r.v ?? [0, 0, 0], vn = (c.v[0] - vr[0]) * n[0] + (c.v[1] - vr[1]) * n[1] + (c.v[2] - vr[2]) * n[2]; if (vn >= 0) continue; const en = [c.p[0] - n[0] * 4, c.p[1] - n[1] * 4, c.p[2] - n[2] * 4]; if (c.fin == null) c.golpes++;
    if (chico) { r.rota = true; for (let z = 0; z < 3; z++) c.v[z] *= 0.86; herir(c, 7 / N.casco, ev); ev.push({ t: 'rompeRoca', r, p: en, f: abs(vn) }); continue; }
    const mr = r.k === 'pilar' ? 1e6 : r.r ** 3 / 900, mn = N.masa, J = (1.38 * vn * mr) / (mr + mn), tan = 0.9; for (let z = 0; z < 3; z++) { c.p[z] += n[z] * (n[3] + 0.3); c.v[z] = (c.v[z] - J * n[z]) * tan; }
    if (r.k !== 'pilar' && !r.vel) r.v = [0, 1, 2].map((z) => vr[z] + (J * n[z] * mn) / mr); c.wy += (n[0] * -cos(c.g) + n[2] * sin(c.g)) * -0.9; const v = c.v, m2 = hypot(...v); if (m2 > 20) { c.g += vuelta(atan2(v[0], v[2]) - c.g) * 0.35; c.c += (asin(tope(v[1] / m2, -1, 1)) - c.c) * 0.35; }
    herir(c, dano(vn, N.casco), ev); ev.push({ t: 'choque', r, p: en, f: abs(vn) }); if (c.roto > 0) return ev;
  }
  if (Q.id === 'marte') { const y = Q.piso(c.s, c.lat) + 4.5; if (c.p[1] < y) { const e = 5, dl = (Q.piso(c.s, c.lat + e) - Q.piso(c.s, c.lat - e)) / (2 * e), ds = (Q.piso(c.s + e, c.lat) - Q.piso(c.s - e, c.lat)) / (2 * e), [i] = Q.trama(c.s), n = [0, 1, 2].map((z) => (z === 1 ? 1 : 0) - Q.R[i * 3 + z] * dl - Q.T[i * 3 + z] * ds), m1 = hypot(...n); for (let z = 0; z < 3; z++) n[z] /= m1; const h = (y - c.p[1]) * max(0.15, n[1]), vn = punt(c.v, n); for (let z = 0; z < 3; z++) c.p[z] += n[z] * (h + 0.2); if (vn < 0) { for (let z = 0; z < 3; z++) c.v[z] = (c.v[z] - 1.32 * vn * n[z]) * 0.985; if (vn < -14) { if (c.fin == null) c.golpes++; herir(c, dano(vn, N.casco), ev); const m2 = hypot(...c.v); if (m2 > 20) { c.g += vuelta(atan2(c.v[0], c.v[2]) - c.g) * 0.4; c.c += (asin(tope(c.v[1] / m2, -1, 1)) - c.c) * 0.4; } } ev.push({ t: 'roza', p: [c.p[0] - n[0] * 4, c.p[1] - n[1] * 4, c.p[2] - n[2] * 4], f: abs(vn) }); if (c.roto > 0) return ev; } } }
  if (c.sinEscudo > 0) c.sinEscudo -= dt; else c.escudo = min(40, c.escudo + dt * 11);
  return ev;
}
// Dos naves que se tocan. Solo mueve a las que decides aquí; la otra la mueve su dueño.
export function topetazo(a, b, mueveB = true) {
  if (a.sec !== b.sec || a.salto > 0 || b.salto > 0 || a.roto > 0 || b.roto > 0 || a.inv > 0 || b.inv > 0) return null; const n = [0, 1, 2].map((k) => a.p[k] - b.p[k]), d = hypot(...n); if (d > 10 || d < 1e-6) return null; for (let k = 0; k < 3; k++) n[k] /= d;
  const ma = NAVES[a.nave].masa, mb = NAVES[b.nave].masa, vn = punt([0, 1, 2].map((k) => a.v[k] - b.v[k]), n), x = mb / (ma + mb); for (let k = 0; k < 3; k++) { a.p[k] += n[k] * (10 - d) * x; if (mueveB) b.p[k] -= n[k] * (10 - d) * (1 - x); }
  if (vn >= 0) return null; const J = 1.5 * vn; for (let k = 0; k < 3; k++) { a.v[k] -= J * n[k] * x; if (mueveB) b.v[k] += J * n[k] * (1 - x); } return { f: abs(vn), p: [0, 1, 2].map((k) => (a.p[k] + b.p[k]) / 2) };
}
// Rebufo: ir justo detrás de otra nave da un poco más de velocidad y recarga el turbo
export function rebufa(c, otros, dt) { let k = 0; const f = c.dir(); for (const o of otros) { if (o === c || o.sec !== c.sec || o.roto > 0 || o.salto > 0) continue; const d = [0, 1, 2].map((q) => o.p[q] - c.p[q]), a = punt(d, f); if (a < 12 || a > 190) continue; if (sqrt(max(0, punt(d, d) - a * a)) < 14 + a * 0.05) k = 1; } c.rebufo = (c.rebufo || 0) + (k - (c.rebufo || 0)) * min(1, dt * 3); if (k) c.ener = min(1, c.ener + dt * 0.035); return k; }

// — Rivales —
export const NIVELES = [{ n: 'Tranquilo', k: 0.9, ojo: 0.75 }, { n: 'Reñido', k: 0.965, ojo: 0.9 }, { n: 'Feroz', k: 1.01, ojo: 1 }];
export function piloto(c, S, t) {
  if (c.salto > 0 || c.roto > 0) return { x: 0, y: 0 }; const Q = S[c.sec], a = 130 + c.vel * 0.22, [x, y] = Q.linea(c.s + a), osc = (1 - NIVELES[c.nivel].ojo) * 34, q = Q.punto(c.s + a, x + sin(t * 0.7 + c.sitio * 2) * osc + ((c.sitio % 3) - 1) * 7, y + cos(t * 0.6 + c.sitio) * osc * 0.6), f = c.dir(); const d = [0, 1, 2].map((k) => q[k] - c.p[k]); let ex = 0, ey = 0, peligro = 0;
  const r = [-cos(c.g), 0, sin(c.g)]; for (const o of Q.cercanas(c.s + 130, 170)) { const ta = 0.1, p = Q.roca(o, t + ta), e = [0, 1, 2].map((k) => p[k] - c.p[k]), del = punt(e, f); if (del < 5 || del > (o.dir ? 260 : 100)) continue; const p2 = Q.roca(o, t + del / max(80, c.vel)), e2 = [0, 1, 2].map((k) => p2[k] - c.p[k]), la = punt(e2, r), al = o.k === 'pilar' ? 0 : e2[1] - f[1] * punt(e2, f), h = hypot(la, al), min_ = o.r + 13; if (h < min_) { const k = (1 - h / min_) * (1 - del / 280) * 2.6 * NIVELES[c.nivel].ojo; ex -= (la / (h || 1)) * k; ey -= (al / (h || 1)) * k; peligro = max(peligro, k); } }
  const vv = hypot(...c.v), tg = atan2(d[0], d[2]), tc = asin(tope(d[1] / hypot(...d), -1, 1)), kd = vv > 60 ? 0.8 : 0, dg = vuelta(tg - c.g) + vuelta(tg - atan2(c.v[0], c.v[2])) * kd, dc = tc - c.c + (tc - asin(tope(c.v[1] / (vv || 1), -1, 1))) * kd; return { x: tope(-dg * 3.6 + ex, -1, 1), y: tope(dc * 3.6 + ey, -1, 1), turbo: peligro < 0.2 && abs(dg) < 0.18 && (c.ener > 0.75 || (c.turbo > 0.5 && c.ener > 0.12)), freno: abs(dg) > 0.75 || peligro > 1.6 };
}
export const goma = (c, ref) => NIVELES[c.nivel].k * (1 + tope((ref - c.d) / 9000, -0.07, 0.07)); // los rivales no se escapan ni se descuelgan del todo
export const reloj = (t) => { const c = max(0, floor(t * 100 + 1e-6)), m = floor(c / 6000); return `${m}:${String(floor(c / 100) % 60).padStart(2, '0')},${String(c % 100).padStart(2, '0')}`; };
