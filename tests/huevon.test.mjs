import test from 'node:test';
import assert from 'node:assert/strict';
import { ATAQUES, ESPECIES, INICIALES, LISTA_TIPOS, aprende, crear, eficacia, stat, xpDe } from '../js/huevon/datos.js';
import { activo, capturar, evoluciona, evolucionar, ganarXp, lado, pensar, quedan, turno } from '../js/huevon/combate.js';
import { GIMNASIOS, LIDERES, ZONAS, alcanza, libre, zona, semilla } from '../js/huevon/mundo.js';

test('hay más de cien huevones distintos y cinco tipos equilibrados', () => {
  const l = ESPECIES.slice(1);
  assert.ok(l.length >= 100);
  assert.equal(new Set(l.map((e) => e.n)).size, l.length);
  for (const t of LISTA_TIPOS) {
    assert.ok(l.filter((e) => e.tipo === t).length >= 20);
    assert.equal(LISTA_TIPOS.filter((u) => eficacia(t, u) === 2).length, 2);
    assert.equal(LISTA_TIPOS.filter((u) => eficacia(u, t) === 2).length, 2);
  }
  for (const e of l) { for (const [, a] of aprende(e.id)) assert.ok(ATAQUES[a], a); assert.ok(e.txt && e.base.every((b) => b > 5)); }
});
test('los iniciales evolucionan al 16 y al 32', () => {
  for (const id of INICIALES) {
    const h = crear(id, 5);
    ganarXp(h, xpDe(16) - h.xp); assert.equal(h.niv, 16); evolucionar(h, evoluciona(h)); assert.equal(h.id, id + 1); assert.equal(evoluciona(h), null);
    ganarXp(h, xpDe(32) - h.xp); evolucionar(h, evoluciona(h)); assert.equal(h.id, id + 2);
  }
});
test('cansar a un huevón ayuda a meterlo en la caja', () => {
  const az = semilla('caja'); let sano = 0, tocado = 0;
  for (let k = 0; k < 600; k++) { const h = crear(20, 20, az); sano += capturar(h, 1, az) === 4; h.ps = 1; tocado += capturar(h, 1, az) === 4; }
  assert.ok(tocado > sano * 1.6, `${sano} ${tocado}`);
});
test('todos los combates terminan', () => {
  const az = semilla('guerra');
  for (let k = 0; k < 150; k++) {
    const b = { lados: [0, 1].map((i) => lado([0, 1].map(() => crear(1 + Math.floor(az() * 121), 5 + Math.floor(az() * 60), az)), 'x' + i)) };
    let n = 0;
    while (b.lados.every(quedan) && n++ < 200) { turno(b, [pensar(b, 0, 0.7, az), pensar(b, 1, 0.7, az)], az); for (const l of b.lados) { assert.ok(activo(l).ps >= 0 && activo(l).ps <= stat(activo(l), 0)); if (!activo(l).ps && quedan(l)) l.act = l.equipo.findIndex((h) => h.ps > 0); } }
    assert.ok(n < 200);
  }
});
test('se puede recorrer España entera', () => {
  for (const id of [...Object.keys(ZONAS), ...GIMNASIOS.map((g) => 'gim-' + g), 'gim-moncloa']) {
    const z = zona(id), s = Object.values(z.salidas).map((q) => [q.x, q.y]), nada = ['rias', 'albufera', 'estrecho'].includes(id);
    for (const q of s) { assert.ok(libre(z, ...q, nada), `${id} salida ${q}`); assert.ok(alcanza(z, s[0], q, nada), `${id} ${s[0]} → ${q}`); }
    for (const g of z.gente) { assert.ok(!z.sol[g.y][g.x], `${g.id} dentro de algo`); assert.ok([[0, 1], [0, -1], [1, 0], [-1, 0]].some(([i, j]) => alcanza(z, s[0], [g.x + i, g.y + j], nada)), `${id}: no se llega a ${g.id}`); }
    for (const p of Object.keys(z.puertas)) { const [x, y] = p.split(',').map(Number); assert.ok(alcanza(z, s[0], [x, y + 1], nada), `${id} puerta ${z.puertas[p]}`); }
    for (const t of z.tesoros) assert.ok(alcanza(z, s[0], [t.x, t.y], true), `${id} tesoro ${t.id}`);
    if (z.leyenda) assert.ok(alcanza(z, s[0], [z.leyenda.x, z.leyenda.y + 1], true), `${id} leyenda`);
    for (const l in ZONAS[id]?.sal ?? {}) { const [a, b] = ZONAS[id].sal[l]; assert.equal(ZONAS[a].sal[b]?.[0], id, `${id} ${l} vuelve`); }
    for (const [x] of z.salvajes ?? []) assert.ok(x, id);
  }
  for (const l of Object.values(LIDERES)) for (const [n] of l.eq) assert.ok(ESPECIES.some((e) => e?.n === n), n);
});
