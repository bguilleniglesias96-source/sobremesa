import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPAS, Rejilla, libre, solidos } from '../js/mapas.js';
import { Partida } from '../js/gafe.js';
import { FRASES } from '../js/frases.js';
import { POLITICOS } from '../js/bots.js';

const gente = (n, bot = true) => Array.from({ length: n }, (_, i) => ({ id: `j${i}`, bot }));

test('cada mapa tiene 10 misiones y se llega a todas, al metro y a la salida', () => {
  for (const [k, m] of Object.entries(MAPAS)) {
    assert.equal(m.misiones.length, 10);
    const l = solidos(k);
    const r = new Rejilla(k);
    const campo = r.campo(...m.salida);
    for (const q of [...m.misiones.map((x) => [x.x, x.z, x.t]), ...m.metro.map((x) => [...x, 'metro']), [...m.salida, 'salida']]) {
      assert.ok(libre(k, l, q[0], q[1]), `${k}: ${q[2]} cae dentro de algo`);
      assert.ok(campo[r.casilla(q[0], q[1])] >= 0, `${k}: no se llega a ${q[2]}`);
    }
  }
});

test('las partidas de bots acaban y ganan unos y otros', () => {
  const g = { vecinos: 0, gafes: 0 };
  let tiempo = 0;
  for (let i = 0; i < 90; i++) {
    let t = 0;
    const p = new Partida({ mapa: Object.keys(MAPAS)[i % 3], jugadores: gente(5 + (i % 6)), ahora: 0 });
    while (!p.ganador && t < 3e6) { t += 200; p.tick(t); }
    assert.ok(p.ganador, 'no termina');
    g[p.ganador]++;
    tiempo += t;
  }
  console.log('resultado', g, 'minutos de media', (tiempo / 90 / 60000).toFixed(1));
  assert.ok(g.vecinos > 9 && g.gafes > 9);
});

test('nadie se entera del papel ajeno ni ve lo que está lejos', () => {
  const p = new Partida({ mapa: 'sol', jugadores: gente(6), ahora: 0 });
  const v = p.lista().find((j) => !j.gafe);
  assert.deepEqual(p.vista(v.id, 0).gafes, []);
  const otro = p.lista().find((j) => j !== v);
  Object.assign(otro, { x: 34, z: 21 });
  Object.assign(v, { x: -34, z: 5 });
  assert.ok(!p.mundo(v.id).j.some((x) => x[0] === otro.id));
});

test('gafar respeta espera y distancia; denunciar abre votación y expulsa', () => {
  const p = new Partida({ mapa: 'atocha', jugadores: gente(6, false), ahora: 0 });
  const g = p.lista().find((j) => j.gafe);
  const [a, b, ...resto] = p.lista().filter((j) => !j.gafe);
  Object.assign(g, { x: -5, z: 4 });
  Object.assign(a, { x: -5, z: 5 });
  assert.equal(p.accion(g.id, { tipo: 'gafar', a: a.id }, 100), false);
  assert.equal(p.accion(b.id, { tipo: 'gafar', a: a.id }, 60000), false);
  assert.ok(p.accion(g.id, { tipo: 'gafar', a: a.id }, 60000));
  assert.equal(a.vivo, false);
  Object.assign(b, { x: -5, z: 6 });
  assert.ok(p.accion(b.id, { tipo: 'denunciar' }, 60100));
  assert.equal(p.fase, 'reunion');
  assert.equal(p.accion(a.id, { tipo: 'voto', a: g.id }, 60200), false);
  for (const j of [b, ...resto]) assert.ok(p.accion(j.id, { tipo: 'voto', a: g.id }, 60300));
  p.accion(g.id, { tipo: 'voto', a: null }, 60300);
  p.tick(60400);
  assert.equal(p.resultado.sale, g.id);
  p.tick(70000);
  assert.equal(p.ganador, 'vecinos');
});

test('no se puede atravesar el mapa a saltos', () => {
  const p = new Partida({ mapa: 'sol', jugadores: gente(5, false), ahora: 0 });
  const j = p.j.j0;
  const { x, salto } = j;
  p.accion('j0', { tipo: 'mueve', x: x + 20, z: 0, r: 0, s: salto }, 1000);
  assert.equal(j.x, x);
  assert.equal(j.salto, salto + 1);
});

test('todas las frases son de alguien de la lista de bots y caben en el chat', () => {
  for (const [n, l] of Object.entries(FRASES)) {
    assert.ok(POLITICOS.includes(n), n);
    l.forEach((f) => assert.ok(f.length <= 120));
  }
});
