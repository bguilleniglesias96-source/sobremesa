import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPAS, Rejilla, libre, solidos } from '../js/mapas.js';
import { Partida } from '../js/gafe.js';
import { Espera } from '../js/espera.js';
import { VEHICULOS } from '../js/mapas.js';
import { FRASES } from '../js/frases.js';
import { FAMOSOS } from '../js/bots.js';
import { aspectoDeBot, limpiarAspecto } from '../js/personaje.js';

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
    const p = new Partida({ mapa: Object.keys(MAPAS)[i % 5], jugadores: gente(5 + (i % 6)), ahora: 0 });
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

test('un invitado puede votar aunque la red convierta «undefined» en «null», sea gafe o no', () => {
  const p = new Partida({ mapa: 'sol', jugadores: gente(6, false), ahora: 0 });
  p.reunir({ de: 'j0' }, 0);
  const porRed = (o) => JSON.parse(JSON.stringify(o, (k, v) => (v === undefined ? null : v)));
  for (const j of p.lista()) {
    assert.equal(porRed(p.vista(j.id, 10)).haVotado, false);
    assert.ok(p.accion(j.id, { tipo: 'voto', a: null }, 20));
    assert.equal(porRed(p.vista(j.id, 30)).haVotado, true);
  }
});

test('oficios: médico, Hacienda, técnico de metro y portera', () => {
  const p = new Partida({ mapa: 'sol', jugadores: gente(7, false), ahora: 0 });
  const de = (o) => p.lista().find((j) => j.oficio === o);
  const g = p.lista().find((j) => j.gafe);
  assert.equal(p.lista().filter((j) => j.oficio).length, 4);
  assert.equal(g.oficio, null);
  const v = p.lista().find((j) => !j.gafe && !j.oficio);
  Object.assign(g, { x: 0, z: 3 });
  Object.assign(v, { x: 0, z: 4 });
  assert.ok(p.accion(g.id, { tipo: 'gafar', a: v.id }, 60000));
  assert.equal(de('portera').aviso.t, 'golpe');
  Object.assign(de('hacienda'), { x: 0, z: 5 });
  assert.equal(p.accion(de('hacienda').id, { tipo: 'reanimar' }, 60100), false);
  assert.ok(p.accion(de('hacienda').id, { tipo: 'inspeccionar', a: g.id }, 60100));
  assert.deepEqual(de('hacienda').aviso, { t: 'renta', de: g.id, hechas: 0, total: 5, n: 1 });
  assert.equal(p.accion(de('hacienda').id, { tipo: 'inspeccionar', a: g.id }, 61000), false);
  Object.assign(de('medico'), { x: 0, z: 5 });
  assert.ok(p.accion(de('medico').id, { tipo: 'reanimar' }, 60200));
  assert.equal(v.vivo, true);
  assert.equal(p.cuerpos.length, 0);
  const [mx, mz] = MAPAS.sol.metro[0];
  Object.assign(de('metro'), { x: mx, z: mz });
  Object.assign(de('portera'), { x: mx, z: mz });
  assert.equal(p.accion(de('portera').id, { tipo: 'metro' }, 60300), false);
  assert.ok(p.accion(de('metro').id, { tipo: 'metro' }, 60300));
});

test('sabotajes: solo el gafe, con espera; la manifestación corta el paso y la huelga para las misiones', () => {
  const p = new Partida({ mapa: 'sol', jugadores: gente(6, false), ahora: 0 });
  const g = p.lista().find((j) => j.gafe);
  const v = p.lista().find((j) => !j.gafe);
  assert.equal(p.accion(v.id, { tipo: 'sabotaje', t: 'apagon' }, 60000), false);
  assert.equal(p.accion(g.id, { tipo: 'sabotaje', t: 'mani', k: 99 }, 60000), false);
  assert.ok(p.accion(g.id, { tipo: 'sabotaje', t: 'mani', k: 0 }, 60000));
  assert.equal(p.accion(g.id, { tipo: 'sabotaje', t: 'huelga' }, 60100), false);
  for (const j of [g, v]) Object.assign(j, { x: -11.5, z: -17, movido: 60000 });
  p.accion(v.id, { tipo: 'mueve', x: -11.5, z: -18.2, r: 0, s: v.salto }, 60400);
  assert.equal(v.z, -17);
  p.accion(g.id, { tipo: 'mueve', x: -11.5, z: -18.2, r: 0, s: g.salto }, 60400);
  assert.equal(g.z, -18.2);
  assert.ok(p.accion(g.id, { tipo: 'sabotaje', t: 'huelga' }, 200000));
  const mi = v.mis[0].i;
  Object.assign(v, { x: MAPAS.sol.misiones[mi].x, z: MAPAS.sol.misiones[mi].z });
  assert.equal(p.accion(v.id, { tipo: 'mision', i: mi }, 200100), false);
  assert.ok(p.accion(v.id, { tipo: 'mision', i: mi }, 220000));
});

test('todos los bots tienen un aspecto válido y propio', () => {
  for (const n of FAMOSOS) assert.deepEqual(limpiarAspecto(aspectoDeBot(n)), aspectoDeBot(n), n);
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
    assert.ok(FAMOSOS.includes(n), n);
    l.forEach((f) => assert.ok(f.length <= 120));
  }
});

test('la presentación bloquea el juego hasta que se baja del tren', () => {
  const p = new Partida({ mapa: 'trescantos', jugadores: gente(6), ahora: 0, intro: 8000 });
  assert.equal(p.vista('j0', 0).fase, 'intro');
  assert.equal(p.vista('j0', 0).quedan, 8000);
  assert.equal(p.accion('j0', { tipo: 'urgencia' }, 4000), false);
  assert.equal(p.tick(7900), false);
  assert.equal(p.tick(8000), true);
  assert.equal(p.fase, 'calle');
});

test('en el vagón nadie atraviesa asientos ni se teletransporta, y se mudan al cambiar de vehículo', () => {
  for (const k of Object.keys(VEHICULOS)) {
    const e = new Espera(k);
    e.sincronizar([{ id: 'a', bot: false, presente: true }, { id: 'b', bot: true, presente: true }]);
    for (let t = 0; t < 60000; t += 100) { e.tick(t); assert.ok(libre(k, solidos(k), e.j.b.x, e.j.b.z, 0.4), k); }
    const { x, s } = e.j.a;
    e.mover('a', { x: x + 9, z: 0, s }, 100);
    assert.equal(e.j.a.x, x);
    assert.equal(e.j.a.s, s + 1);
    assert.equal(e.mundo('a').j.length, 1);
    e.sincronizar([{ id: 'a', bot: false, presente: true }]);
    assert.equal(e.mundo('a').j.length, 0);
  }
});
