import test from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../js/trescuerpos/fisica.js';
import * as M from '../js/trescuerpos/mundos.js';

const quienSale = (s, tope) => { while (s.t < tope) { F.avanzar(s, 0.02); const e = F.expulsado(s); if (e >= 0) return e; } return -1; };
const aguanta = (a, b, paso) => { while (a.t < 60 && F.separacion(a, b) < 0.5) paso(a, b); return a.t; };

test('la energía se conserva', () => {
  const s = M.trio(), e = F.energia(s);
  F.avanzar(s, 20);
  assert.ok(Math.abs((F.energia(s) - e) / e) < 1e-4);
});
test('la fórmula de dos cuerpos coincide con la simulación', () => {
  for (const k of [0.55, 0.8, 1, 1.15, 1.35]) {
    const s = M.pareja(k), p = 1.6 * k * k, e = k * k - 1;
    for (let i = 0; i < 300; i++) {
      F.avanzar(s, 0.05);
      const x = s.c[1].x - s.c[0].x, y = s.c[1].y - s.c[0].y, r = Math.hypot(x, y);
      assert.ok(Math.abs(r - p / (1 + e * x / r)) < 0.01 * p, `k=${k}`);
    }
  }
});
test('una milésima cambia a quién expulsan', () => {
  const doble = M.trio(); doble.c[0].x += 1e-3;
  assert.equal(quienSale(M.trio(), 40), 2);
  assert.equal(quienSale(doble, 40), 0);
});
test('medir 100 veces mejor no dobla lo que dura la predicción', () => {
  const [a, b, c] = [1e-2, 1e-3, 1e-4].map((p) => { const d = M.trioLargo(); d.c[0].x += p; return aguanta(M.trioLargo(), d, (x, y) => { F.avanzar(x, 0.02); F.avanzar(y, 0.02); }); });
  assert.ok(a < b && b < c && c < 2 * a);
});
test('con pasos más pequeños el cálculo aguanta más', () => {
  const [a, b, c] = [0.2, 0.04, 0.005].map((h) => aguanta(M.trio(), M.trio(), (x, y) => { F.pasoSimple(y, h); F.avanzar(x, y.t - x.t); }));
  assert.ok(a < b && b < c);
});
test('el triángulo de iguales se rompe con un soplido; el troyano no', () => {
  const s = F.centrar(F.empujar(M.triangulo(), 0, 0.01));
  while (s.t < 30 && F.distanciaMinima(s) > 1.3) F.avanzar(s, 0.02);
  assert.ok(s.t < 30);
  const t = F.empujar(M.troyano(), 2, 0.02);
  for (let i = 0; i < 1500; i++) { F.avanzar(t, 0.1); const d = Math.hypot(t.c[2].x - t.c[1].x, t.c[2].y - t.c[1].y); assert.ok(d > 1 && d < 3.4); }
});
test('el ocho aguanta un soplido y no un empujón', () => {
  for (const espera of [0, 1.1, 2.3, 4]) {
    const con = (k) => { const s = M.ocho(); F.avanzar(s, espera); F.centrar(F.empujar(s, 0, k)); let peor = 0; for (let i = 0; i < 1200; i++) { F.avanzar(s, 0.05); peor = Math.max(peor, M.fueraDelOcho(s)); } return peor; };
    assert.ok(con(0.005) < 0.4, `soplido en ${espera}`);
    assert.ok(con(0.35) > 0.5, `empujón en ${espera}`);
  }
});
test('la tercera, cerca se pierde y lejos aguanta', () => {
  for (const r of [1.4, 1.6, 1.8]) assert.ok(quienSale(M.jerarquia(r), 80) >= 0, `r=${r}`);
  for (const r of [3.2, 3.4, 3.7, 4, 4.5]) assert.equal(quienSale(M.jerarquia(r), 300), -1, `r=${r}`);
});
