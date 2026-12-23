// Los sistemas de cada escena.
import { avanzar, centrar, crear } from './fisica.js';

const mundo = (c) => centrar(crear(c));

// Trío que acaba echando a la Azul; con la Dorada una milésima más allá, sale ella.
export const trio = () => mundo([
  { m: 1, x: 0.33, y: 0.84, vx: -0.72, vy: -0.25 },
  { m: 0.9, x: -1.46, y: 0.65, vx: -0.11, vy: -0.8 },
  { m: 0.75, x: -0.11, y: -1.04, vx: 0.36, vy: 0.09 },
]);
// Trío que aguanta más tiempo junto: sirve para medir cuánto dura una predicción.
export const trioLargo = () => mundo([
  { m: 1, x: 1.54, y: 0.4, vx: -0.28, vy: 0.5 },
  { m: 0.9, x: -1.31, y: 0.01, vx: 0.27, vy: -0.37 },
  { m: 0.75, x: -0.31, y: -0.97, vx: 0.37, vy: 0.04 },
]);
// Estrella grande quieta y otra diminuta lanzada de lado. k = 1 da un círculo.
export const pareja = (k) => crear([{ m: 1.6, x: 0, y: 0, vx: 0, vy: 0 }, { m: 1e-6, x: 1.6, y: 0, vx: 0, vy: k }]);
// La órbita de `pareja` sacada de la fórmula, sin simular nada.
export function orbitaPareja(k) {
  const p = 1.6 * k * k, e = k * k - 1, puntos = [];
  for (let i = 0; i <= 250; i++) {
    const a = -Math.PI + (i / 250) * 2 * Math.PI, d = 1 + e * Math.cos(a);
    if (d > 0.02 && p / d < 14) puntos.push([p / d * Math.cos(a), p / d * Math.sin(a)]);
  }
  return puntos;
}
// Dos iguales en círculo y una tercera por fuera, a la que se le puede quitar el peso.
export function conPluma(m) {
  const v = Math.sqrt(2 / 1.4) / 2, R = 2.9, V = Math.sqrt((2 + m) / R);
  return mundo([{ m: 1, x: 0.7, y: 0, vx: 0, vy: v }, { m: 1, x: -0.7, y: 0, vx: 0, vy: -v }, { m: Math.max(m, 1e-6), x: 0, y: R, vx: -V, vy: 0 }]);
}
export const circulo = (r) => Array.from({ length: 121 }, (_, i) => [r * Math.cos(i * Math.PI / 60), r * Math.sin(i * Math.PI / 60)]);
// Lagrange, 1772: triángulo de lados iguales.
export function triangulo() {
  const r = 1.2, w = Math.sqrt(3 / (Math.sqrt(3) * r) ** 3);
  return mundo([0, 1, 2].map((i) => { const a = i * 2 * Math.PI / 3 + 0.5; return { m: 1, x: r * Math.cos(a), y: r * Math.sin(a), vx: -w * r * Math.sin(a), vy: w * r * Math.cos(a) }; }));
}
export const ocho = () => crear([
  { m: 1, x: -0.97000436, y: 0.24308753, vx: 0.466203685, vy: 0.43236573 },
  { m: 1, x: 0.97000436, y: -0.24308753, vx: 0.466203685, vy: 0.43236573 },
  { m: 1, x: 0, y: 0, vx: -0.93240737, vy: -0.86473146 },
]);
// Lo que se ha salido del ocho la estrella que más se ha salido.
let curva;
export function fueraDelOcho(s) {
  if (!curva) { const o = ocho(); curva = Array.from({ length: 160 }, () => { avanzar(o, 6.3259 / 160); return [o.c[0].x, o.c[0].y]; }); }
  return Math.max(...s.c.map((b) => Math.min(...curva.map(([x, y]) => Math.hypot(b.x - x, b.y - y)))));
}
// El mismo triángulo, pero con una estrella que pesa 50 veces más que la segunda.
export function troyano() {
  const R = 2, m = [2, 0.04, 2e-4], w = Math.sqrt((m[0] + m[1] + m[2]) / R ** 3);
  return mundo([[0, 0], [R, 0], [R / 2, R * Math.sqrt(3) / 2]].map(([x, y], i) => ({ m: m[i], x, y, vx: -w * y, vy: w * x })));
}
export function jerarquia(R) {
  const v = Math.SQRT2 / 2, V = 0.9 * Math.sqrt(2.2 / R);
  return mundo([{ m: 1, x: 0.5, y: 0, vx: 0, vy: v }, { m: 1, x: -0.5, y: 0, vx: 0, vy: -v }, { m: 0.2, x: 0, y: R, vx: -V, vy: 0 }]);
}
