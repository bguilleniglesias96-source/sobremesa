import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LISTAS, PIEZAS } from '../js/musica.js';
import { MAPAS } from '../js/mapas.js';

test('cada barrio y cada momento tienen música', () => {
  for (const m of [...Object.keys(MAPAS), 'menu', 'cartas', 'vagon', 'intro', 'votar', 'apagon', 'gana', 'pierde', 'ruta', 'batalla', 'lider']) {
    assert.ok(LISTAS[m]?.length, m);
    for (const p of LISTAS[m]) assert.ok(PIEZAS[p].compas > 0 && PIEZAS[p].nivel > 0, p);
  }
});

test('los compases de las partituras están completos', () => {
  const texto = fs.readFileSync(new URL('../js/musica.js', import.meta.url), 'utf8');
  const obras = [...texto.matchAll(/cifras\('([^']*)'\), m: leer\(['`]([^'`]*)['`]\)/g)];
  assert.ok(obras.length >= 9);
  for (const [, acordes, m] of obras) {
    const compases = m.split('|').map((c) => c.trim().split(/\s+/).reduce((a, x) => a + Number(x.split(':')[1]), 0));
    assert.equal(compases.length, acordes.split(' ').length);
    assert.equal(new Set(compases).size, 1, acordes);
  }
});
