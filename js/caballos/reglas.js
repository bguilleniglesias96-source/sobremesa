// Concurso de saltos: recorridos, categorías y quién gana. Cuentas puras.
import { PISTA } from './sierra.js';
const { hypot, sin, cos, atan2, abs, max, min, PI } = Math;
export const CATEGORIAS = [
  { n: 'Iniciación', alto: 0.6, saltos: 7, premio: 40, pide: 1 }, { n: 'Promoción', alto: 0.8, saltos: 8, premio: 70, pide: 2 }, { n: 'Regional', alto: 0.95, saltos: 9, premio: 110, pide: 4 },
  { n: 'Nacional', alto: 1.1, saltos: 10, premio: 170, pide: 7 }, { n: 'Internacional', alto: 1.25, saltos: 11, premio: 260, pide: 11 }, { n: 'Gran Premio', alto: 1.45, saltos: 12, premio: 420, pide: 16 },
];
// x, z respecto al centro de la pista; g: rumbo al que se salta en grados (0 = hacia +z, 90 = hacia +x)
export const RECORRIDOS = [
  { n: 'La Herradura', l: [[-9, -7, 90, 'vertical'], [19.5, -12.5, 115, 'cruz'], [25.5, 5.5, -50, 'vertical'], [3, 13, -95, 'oxer'], [-19.5, 15, -75, 'vertical'], [-21.5, 0, 115, 'muro'], [1, -2.5, 85, 'oxer'], [3, -15, -105, 'vertical'], [-20, -14.5, -75, 'triple'], [-15, 7, 75, 'ria'], [9.5, 1.5, 120, 'vertical'], [26.5, -9, 125, 'oxer']] },
  { n: 'Ocho de Ases', l: [[-12, -7.5, 85, 'vertical'], [-6, 12.5, -40, 'oxer'], [-29.5, 8, -145, 'vertical'], [-26, -12, 135, 'cruz'], [-6, 1.5, -20, 'vertical'], [-22.5, -1, 170, 'oxer'], [5.5, -12.5, 55, 'muro'], [22, -4, 65, 'vertical'], [11.5, 9, -105, 'triple'], [17, -14.5, 115, 'vertical'], [25, 4, -30, 'oxer'], [1.5, 9.5, -115, 'vertical']] },
  { n: 'Viento del Puerto', l: [[-10, -4.5, 110, 'vertical'], [8, -13, 120, 'vertical'], [28, 0, -10, 'oxer'], [3, 3.5, -160, 'vertical'], [-18, -13.5, -110, 'muro'], [-26.5, 3.5, 50, 'vertical'], [-4.5, 15, 75, 'triple'], [16.5, -1, 175, 'vertical'], [0, -15, -65, 'cruz'], [-23, -7, -80, 'oxer'], [-21, 14, 65, 'vertical'], [11.5, 8.5, 140, 'ria']] },
];
export function recorrido(r, cat) {
  const C = CATEGORIAS[cat], l = RECORRIDOS[r].l.slice(0, C.saltos).map(([x, z, g, tipo], k) => { const G = (g * PI) / 180, base = tipo === 'cruz' ? 0.75 : tipo === 'ria' ? 0.35 : 0.88 + (k / 12) * 0.16; return { n: k + 1, x: PISTA.x + x, z: PISTA.z + z, g: G, tipo, alto: +(C.alto * base).toFixed(2), ancho: tipo === 'oxer' ? 0.5 + C.alto * 0.55 : tipo === 'triple' ? 0.6 + C.alto * 0.7 : tipo === 'ria' ? 1.4 + C.alto * 0.9 : tipo === 'muro' ? 0.4 : 0 }; });
  const c = camino(l); let m = 0; for (let k = 1; k < c.length; k++) m += hypot(c[k][0] - c[k - 1][0], c[k][1] - c[k - 1][1]); return { r, cat, l, camino: c, metros: Math.round(m), tiempo: Math.ceil(m / (4.6 + cat * 0.22)) };
}
// Trazado natural: recto antes y después de cada salto, y curvas dentro de la pista
export function camino(l) {
  const W = PISTA.w / 2 - 1.6, H = PISTA.h / 2 - 1.6, dentro = ([x, z]) => [PISTA.x + max(-W, min(W, x - PISTA.x)), PISTA.z + max(-H, min(H, z - PISTA.z))], r = []; let a = [PISTA.x - PISTA.w / 2 + 3, PISTA.z], u = [1, 0];
  for (const s of l) {
    const w = [sin(s.g), cos(s.g)], b = [s.x - w[0] * 6, s.z - w[1] * 6], d = hypot(b[0] - a[0], b[1] - a[1]), giro = abs(atan2(sin(atan2(w[0], w[1]) - atan2(u[0], u[1])), cos(atan2(w[0], w[1]) - atan2(u[0], u[1])))), m = max(6, d * (1 + giro * 0.32)), n = max(3, Math.ceil(m / 1.4));
    for (let i = 0; i < n; i++) { const t = i / n, t2 = t * t, t3 = t2 * t, f = (q) => (2 * t3 - 3 * t2 + 1) * a[q] + (t3 - 2 * t2 + t) * m * u[q] + (3 * t2 - 2 * t3) * b[q] + (t3 - t2) * m * w[q]; r.push(dentro([f(0), f(1)])); }
    for (let k = -6; k < 5; k += 1.5) r.push([s.x + w[0] * k, s.z + w[1] * k]); a = [s.x + w[0] * 5, s.z + w[1] * 5]; u = w;
  }
  const f = l.at(-1); if (f) r.push(dentro([f.x + sin(f.g) * 9, f.z + cos(f.g) * 9])); return r;
}
export const idealDe = (s) => 1.55 + s.alto * 0.75 + s.ancho * 0.12; // a cuántos metros conviene batir
export const margenDe = (s, salto = 6) => max(0.42, 1.25 - s.alto * 0.42 + (salto - 6) * 0.07);
// Dónde está el caballo respecto al salto: cuánto falta, cuánto se desvía y si va de frente
export function frente(s, x, z, g) { const dx = s.x - x, dz = s.z - z, u = [sin(s.g), cos(s.g)]; let a = g - s.g; a = atan2(sin(a), cos(a)); return { d: dx * u[0] + dz * u[1], lado: dx * u[1] - dz * u[0], ang: a }; }
export function juzga(s, { d, v, ang = 0, salto = 6, temple = 6, valiente = false }, azar = Math.random()) {
  const m = margenDe(s, salto), e = abs(d - idealDe(s)) / m, lento = max(0, 3.2 + s.alto * 1.1 - v) * 0.55, tuerto = max(0, abs(ang) - 0.32) * 1.3, dificil = max(0, s.alto - (0.55 + salto * 0.1)) * 1.5, mal = max(0, e - 0.35) * 0.62 + lento + tuerto + dificil;
  const miedo = (max(0, e - 1.5) * 0.5 + max(0, lento - 0.55) + dificil * 0.4) * (valiente ? 0.5 : 1) * (1.25 - temple * 0.05); if (azar < miedo * 0.7) return { r: 'rehuse', nota: 0 };
  const nota = max(0, 1 - e * 0.55 - lento - tuerto * 0.6); return { r: ((azar * 7.13) % 1) < mal * 0.95 - 0.06 ? 'derribo' : 'limpio', nota };
}
export const faltasDeTiempo = (t, maximo) => (t > maximo ? Math.ceil((t - maximo) / 4) : 0);
export const ordena = (l) => [...l].sort((a, b) => !!a.fuera - !!b.fuera || (a.fuera ? (b.saltos ?? 0) - (a.saltos ?? 0) : 0) || a.faltas - b.faltas || a.t - b.t);
export const RIVALES = [['Beltrán Cascabel', 'Relámpago'], ['Marisa del Trote', 'Croqueta'], ['Nuño Herradura', 'Barón'], ['Ofelia Barrera', 'Merengue'], ['Tristán Espuela', 'Vendaval'], ['Casilda Prado', 'Paquita'], ['Gonzalo Riendas', 'Coronel']];
export function rivales(rec, azar = Math.random, n = 5) { const l = [...RIVALES].sort(() => azar() - 0.5).slice(0, n); return l.map(([jinete, caballo], k) => { const h = 0.9 - k * 0.11 + (azar() - 0.5) * 0.16 - rec.cat * 0.02; let faltas = 0, reh = 0; for (const s of rec.l) { const q = azar(); if (q > 0.62 + h * 0.36) faltas += 4; else if (q > 0.6 + h * 0.355 && reh < 2) { faltas += 4; reh++; } void s; } const t = +(rec.tiempo * (1.04 - h * 0.16 + azar() * 0.1) + reh * 9).toFixed(2); return { n: jinete, caballo, faltas: faltas + faltasDeTiempo(t, rec.tiempo), t, saltos: rec.l.length, bot: true }; }); }
