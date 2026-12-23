import test from 'node:test';
import assert from 'node:assert/strict';
import { CAPAS, ELEGIBLES, RAZAS, dado, nacer } from '../js/caballos/razas.js';
import * as V from '../js/caballos/vida.js';
import * as R from '../js/caballos/reglas.js';
import { PISTA, SENDAS, SITIOS, sierra } from '../js/caballos/sierra.js';

test('las razas tienen capas que existen y notas válidas', () => {
  assert.ok(ELEGIBLES.length >= 14);
  for (const k of ELEGIBLES) { const r = RAZAS[k]; for (const c of r.capas) assert.ok(CAPAS[c], `${k} ${c}`); for (const v of Object.values(r.dotes)) assert.ok(v >= 1 && v <= 10); assert.ok(r.precio > 0 && r.txt && r.de); const d = nacer(k, dado(k)); assert.deepEqual(V.fichaLimpia({ ...d, nombre: 'A' }).capa, d.capa); }
});
test('el tiempo da hambre pero nunca hace daño', () => {
  const c = V.adoptar(nacer('pre', dado(1)), 'Trueno', 0); V.pasa(c, 3.6e6 * 5); assert.ok(c.nec.hambre < 70 && c.nec.hambre > 40); V.pasa(c, 3.6e6 * 24 * 60); for (const v of Object.values(c.nec)) assert.ok(v >= 6 && v <= 100); assert.equal(V.humor(c).length > 3, true);
  const h = c.nec.hambre; V.comer(c, 'heno'); assert.ok(c.nec.hambre > h + 40);
});
test('subir de nivel, trucos, regalo y encargos', () => {
  const c = V.adoptar(nacer('arabe', dado(2)), 'Brisa'), p = V.nueva(); assert.equal(V.sabe(c, V.xpDe(1) + 5), 1); assert.equal(c.nivel, 2); assert.equal(c.xp, 5);
  for (let k = 0; k < 30; k++) { V.ensaya(c, 'saludo', 0); V.premia(c, 'saludo'); } assert.equal(c.trucos.saludo, 100);
  assert.ok(V.regalo(p, 'x')); assert.equal(V.regalo(p, 'x'), null); const e = V.encargosDe(p, V.dia()); assert.equal(e.l.length, 3); const k = e.l[0].k, o = p.oro; assert.ok(V.avanza(p, k, 1e5)); assert.ok(p.oro > o); assert.equal(V.avanza(p, k, 1), null);
});
test('los recorridos caben en la pista y se pueden cabalgar', () => {
  R.RECORRIDOS.forEach((_, r) => R.CATEGORIAS.forEach((C, cat) => { const q = R.recorrido(r, cat); assert.equal(q.l.length, C.saltos); assert.ok(q.metros > 120 && q.metros < 520, `${r} ${cat} ${q.metros}`); for (const s of q.l) assert.ok(Math.abs(s.x - PISTA.x) < PISTA.w / 2 - 3 && Math.abs(s.z - PISTA.z) < PISTA.h / 2 - 3);
    for (const p of q.camino) for (const s of q.l) { const dx = p[0] - s.x, dz = p[1] - s.z, largo = Math.abs(dx * Math.sin(s.g) + dz * Math.cos(s.g)), lado = Math.abs(dx * Math.cos(s.g) - dz * Math.sin(s.g)); assert.ok(largo > 2 || lado < 0.8 || lado > 3, `${r}: el trazado choca con el ${s.n}`); }
    for (const a of q.l) for (const b of q.l) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 6, `${r}: ${a.n} y ${b.n} pegados`); }));
});
test('batir bien es limpio, batir mal no', () => {
  const s = R.recorrido(0, 2).l[0], n = (d, v, ang = 0) => { let l = 0; for (let k = 0; k < 400; k++) if (R.juzga(s, { d, v, ang, salto: 7 }, k / 400).r === 'limpio') l++; return l / 400; };
  assert.ok(n(R.idealDe(s), 6.4) > 0.98); assert.ok(n(R.idealDe(s) + 2.6, 6.4) < 0.4); assert.ok(n(R.idealDe(s), 2.7) < 0.7);
  const f = R.frente(s, s.x - Math.sin(s.g) * 3, s.z - Math.cos(s.g) * 3, s.g); assert.ok(Math.abs(f.d - 3) < 1e-9 && Math.abs(f.lado) < 1e-9 && Math.abs(f.ang) < 1e-9);
});
test('la clasificación manda: faltas, luego tiempo, eliminados al final', () => {
  const l = R.ordena([{ n: 'a', faltas: 4, t: 50 }, { n: 'b', faltas: 0, t: 60 }, { n: 'c', faltas: 0, t: 55 }, { n: 'd', faltas: 0, t: 10, fuera: true }]); assert.equal(l.map((q) => q.n).join(''), 'cbad'); assert.equal(R.faltasDeTiempo(61, 60), 1); assert.equal(R.rivales(R.recorrido(1, 3)).length, 5);
});
test('la sierra: sendas transitables, río cuesta abajo y sitios en seco', () => {
  const S = sierra(); for (const l of S.S) for (let k = 1; k < l.length; k++) { const a = l[k - 1], b = l[k], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d > 1 && S.orilla(...b) > 15) assert.ok(Math.abs(S.alt(...a) - S.alt(...b)) / d < 0.95, `${b}`); }
  for (let k = 1; k < S.yR.length; k++) assert.ok(S.yR[k] <= S.yR[k - 1] + 0.03, `río ${k}`); for (const s of SITIOS) assert.ok(S.agua(s.x, s.z) < S.alt(s.x, s.z) + 0.6 || s.id === 'puente' || s.id === 'cascada', s.id); assert.ok(SENDAS.length > 4);
});
