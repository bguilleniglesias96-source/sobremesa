// node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { crearBaraja, nuevaPartida, actuar, multar, decidirBot, jugadorActual, vistaPartida } from '../js/ultima.js';
import { POLITICOS, sacarNombre } from '../js/bots.js';
import { Sala } from '../js/sala.js';

const c = (id, color, valor) => ({ id, color, valor });
function mesa(n, manoA, extra = {}) {
  const ids = ['a', 'b', 'c'].slice(0, n);
  const p = nuevaPartida(ids);
  Object.assign(p, { turno: 0, mesa: [c(900, 'zafiro', '5')], color: 'zafiro', ...extra });
  p.manos.a = manoA;
  return p;
}
const total = (p) => p.mazo.length + p.mesa.length + Object.values(p.manos).flat().length;

test('la baraja tiene 108 cartas con id único', () => {
  const b = crearBaraja();
  assert.equal(b.length, 108);
  assert.equal(new Set(b.map((x) => x.id)).size, 108);
});

test('miles de partidas entre bots terminan y no pierden cartas', () => {
  for (let i = 0; i < 2000; i++) {
    const ids = Array.from({ length: 2 + (i % 7) }, (_, k) => `j${k}`);
    const p = nuevaPartida(ids, { acumular: i % 2 === 0 });
    let pasos = 0;
    while (!p.ganador && pasos++ < 5000) {
      const id = jugadorActual(p);
      assert.ok(actuar(p, id, decidirBot(p, id)));
      assert.equal(total(p), 108);
    }
    assert.ok(p.ganador);
  }
});

test('no se puede jugar fuera de turno ni una carta que no encaja', () => {
  const p = mesa(3, [c(1, 'esmeralda', '3'), c(2, 'zafiro', '1')]);
  assert.equal(actuar(p, 'b', { tipo: 'robar' }), false);
  assert.equal(actuar(p, 'a', { tipo: 'jugar', carta: 1 }), false);
  assert.equal(actuar(p, 'a', { tipo: 'jugar', carta: 2 }), true);
  assert.equal(jugadorActual(p), 'b');
});

test('salta, gira y +2', () => {
  let p = mesa(3, [c(1, 'zafiro', 'salta'), c(2, 'zafiro', '1'), c(3, 'zafiro', '1')]);
  actuar(p, 'a', { tipo: 'jugar', carta: 1 });
  assert.equal(jugadorActual(p), 'c');
  p = mesa(3, [c(1, 'zafiro', 'gira'), c(2, 'zafiro', '1'), c(3, 'zafiro', '1')]);
  actuar(p, 'a', { tipo: 'jugar', carta: 1 });
  assert.equal(jugadorActual(p), 'c');
  p = mesa(2, [c(1, 'zafiro', 'gira'), c(2, 'zafiro', '1'), c(3, 'zafiro', '1')]);
  actuar(p, 'a', { tipo: 'jugar', carta: 1 });
  assert.equal(jugadorActual(p), 'a');
  p = mesa(3, [c(1, 'zafiro', '+2'), c(2, 'zafiro', '1'), c(3, 'zafiro', '1')]);
  actuar(p, 'a', { tipo: 'jugar', carta: 1 });
  assert.equal(p.manos.b.length, 9);
  assert.equal(jugadorActual(p), 'c');
});

test('el comodín exige elegir color', () => {
  const p = mesa(2, [c(1, null, 'color'), c(2, 'zafiro', '1'), c(3, 'zafiro', '1')]);
  assert.equal(actuar(p, 'a', { tipo: 'jugar', carta: 1 }), false);
  assert.equal(actuar(p, 'a', { tipo: 'jugar', carta: 1, color: 'esmeralda' }), true);
  assert.equal(p.color, 'esmeralda');
});

test('acumular suma los +2 y los paga quien no puede responder', () => {
  const p = mesa(3, [c(1, 'zafiro', '+2'), c(2, 'zafiro', '1'), c(3, 'zafiro', '1')], { acumular: true });
  p.manos.b = [c(4, 'esmeralda', '+2'), c(5, 'zafiro', '9'), c(6, 'zafiro', '9')];
  p.manos.c = [c(7, 'esmeralda', '9')];
  actuar(p, 'a', { tipo: 'jugar', carta: 1 });
  assert.equal(actuar(p, 'b', { tipo: 'jugar', carta: 5 }), false);
  actuar(p, 'b', { tipo: 'jugar', carta: 4 });
  assert.equal(actuar(p, 'c', { tipo: 'jugar', carta: 7 }), false);
  actuar(p, 'c', { tipo: 'robar' });
  assert.equal(p.manos.c.length, 5);
  assert.equal(jugadorActual(p), 'a');
});

test('si no dices «¡Uno!» robas cuatro; si lo dices, no', () => {
  let p = mesa(2, [c(1, 'zafiro', '1'), c(2, 'zafiro', '2')]);
  assert.equal(actuar(p, 'a', { tipo: 'uno' }), false);
  actuar(p, 'a', { tipo: 'jugar', carta: 1 });
  assert.equal(actuar(p, 'b', { tipo: 'uno' }), false);
  actuar(p, 'b', { tipo: 'robar' }); // que siga el juego no te libra
  assert.ok(multar(p, 'a'));
  assert.equal(p.manos.a.length, 5);
  assert.equal(multar(p, 'a'), false);
  p = mesa(2, [c(1, 'zafiro', '1'), c(2, 'zafiro', '2')]);
  actuar(p, 'a', { tipo: 'jugar', carta: 1 });
  assert.ok(actuar(p, 'a', { tipo: 'uno' }));
  assert.equal(multar(p, 'a'), false);
  assert.equal(p.manos.a.length, 1);
});

test('la sala multa sola al agotarse los 5 segundos y respeta los 25 del turno', async () => {
  const s = new Sala({ codigo: 'BBBBB', ritmo: 0.02 }); // 5 s -> 100 ms, 25 s -> 500 ms
  const a = s.entrar('token-aaaa', 'Ana').id;
  const b = s.entrar('token-bbbb', 'Bea').id;
  s.recibir(a, { tipo: 'empezar' });
  s.listo = 0;
  const p = s.partida;
  Object.assign(p, { turno: 0, mesa: [c(900, 'zafiro', '5')], color: 'zafiro' });
  p.manos[a] = [c(901, 'zafiro', '1'), c(902, 'zafiro', '2')];
  s.recibir(a, { tipo: 'multa' });
  s.recibir(a, { tipo: 'jugar', carta: 901 });
  assert.ok(s.vista(b).uno[a] > 0);
  assert.ok(s.vista(b).quedan > 400);
  await new Promise((r) => setTimeout(r, 200));
  assert.equal(p.manos[a].length, 5);
  assert.equal(jugadorActual(p), b);
  await new Promise((r) => setTimeout(r, 380));
  assert.ok(p.manos[b].length === 8);
  s.parar();
});

test('el chat llega limpio, con límite de largo y sin ráfagas', () => {
  const dichos = [];
  const s = new Sala({ codigo: 'CCCCC', alHablar: (m) => dichos.push(m) });
  const a = s.entrar('token-aaaa', 'Ana').id;
  s.recibir(a, { tipo: 'chat', texto: '  qué   bien\nhas jugado ' });
  s.recibir(a, { tipo: 'chat', texto: 'ráfaga' });
  s.recibir('nadie', { tipo: 'chat', texto: 'hola' });
  assert.deepEqual(dichos, [{ id: a, nombre: 'Ana', texto: 'qué bien has jugado' }]);
  s.jugadores[0].hablo = 0;
  s.recibir(a, { tipo: 'chat', texto: 'x'.repeat(500) });
  assert.equal(dichos[1].texto.length, 120);
  s.jugadores[0].hablo = 0;
  s.recibir(a, { tipo: 'chat', texto: '   ' });
  assert.equal(dichos.length, 2);
  assert.equal(s.guardar().charla.length, 2);
});

test('la vista no enseña las cartas de los demás', () => {
  const p = nuevaPartida(['a', 'b']);
  const v = vistaPartida(p, 'a');
  assert.equal(v.manos, undefined);
  assert.equal(v.cuantas.b, 7);
  assert.equal(typeof v.mazo, 'number');
});

test('los nombres de bots no se repiten hasta agotar la lista', () => {
  const m = {};
  const almacen = { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } };
  const salidos = POLITICOS.map(() => sacarNombre([], almacen));
  assert.equal(new Set(salidos).size, POLITICOS.length);
  assert.ok(POLITICOS.includes(sacarNombre([], almacen)));
});

test('la sala: permisos del anfitrión, token secreto y partida completa con un ausente', async () => {
  const s = new Sala({ codigo: 'AAAAA', ritmo: 0.0001 });
  const a = s.entrar('token-aaaa', 'Ana').id;
  const b = s.entrar('token-bbbb', 'Ana').id;
  assert.equal(s.jugadores[1].nombre, 'Ana 2');
  s.recibir(b, { tipo: 'bot' });
  assert.equal(s.jugadores.length, 2);
  s.recibir(a, { tipo: 'bot' });
  assert.equal(s.jugadores.length, 3);
  assert.ok(!JSON.stringify(s.vista(b)).includes('token-'));
  s.recibir(a, { tipo: 'empezar' });
  const t = s.entrar('token-cccc', 'Tarde').id;
  const vt = s.vista(t).partida;
  assert.deepEqual(vt.mano, []); // mira, pero no ve cartas ni juega
  assert.ok(!vt.orden.includes(t));
  s.listo = 0;
  assert.equal(s.aplicar(t, { tipo: 'robar' }), false);
  s.ausentar(a);
  s.ausentar(b);
  for (let i = 0; i < 400 && !s.partida.ganador; i++) await new Promise((r) => setTimeout(r, 20));
  assert.ok(s.partida.ganador);
  assert.equal(s.jugadores.reduce((n, j) => n + j.victorias, 0), 1);
  assert.equal(s.entrar('token-aaaa', 'Ana').id, a);
  s.entrar('token-dddd', 'Se va');
  s.ausentar(s.porToken('token-dddd').id);
  s.recibir(a, { tipo: 'empezar' });
  assert.equal(s.partida.orden.length, 4);
  assert.ok(s.partida.orden.includes(t));
  s.parar();
});
