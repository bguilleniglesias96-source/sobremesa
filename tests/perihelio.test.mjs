import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../js/naves/reglas.js';

const secs = (ids = R.ORDEN, sem = 7) => ids.map((k) => new R.Sector(k, sem));
function corre(S, c, mando, max = 600) { const dt = 1 / 60; let t = 0; const ev = []; while (c.fin == null && t < max) { t += dt; for (const q of S) q.empuja(dt); ev.push(...R.vuela(c, mando(c, t), dt, S, t).map((e) => ({ ...e, sec: c.sec }))); } return { t, ev }; }

test('misma semilla, mismas rocas; otra semilla, otras', () => {
  const p = (s) => JSON.stringify(new R.Sector('jupiter', s).rocas.map((r) => r.p.map((v) => +v.toFixed(3)))); assert.equal(p(5), p(5)); assert.notEqual(p(5), p(6));
});
test('la trazada pasa por las puertas y está despejada', () => {
  for (const S of secs()) {
    assert.ok(S.puertas.length >= 14, S.id); assert.ok(S.rocas.length > 40, S.id); for (const b of S.puertas) { const [x, y] = S.linea(b.s - 1e-6); assert.ok(Math.hypot(x - b.lat, y - b.alt) < 0.1); }
    for (const r of S.rocas) { if (r.amp || r.vel) continue; for (let s = r.s - 60; s < r.s + 60; s += 10) { const p = S.punto(s, ...S.linea(s)), d = r.k === 'pilar' ? Math.hypot(p[0] - r.p[0], p[2] - r.p[2]) : Math.hypot(p[0] - r.p[0], p[1] - r.p[1], p[2] - r.p[2]); assert.ok(d > r.r + 9, `${S.id} ${r.k} ${r.i}: ${d.toFixed(0)} con radio ${r.r.toFixed(0)}`); } }
    if (S.id === 'marte') for (let s = 0; s < S.largo; s += 20) { const [x, y] = S.linea(s); assert.ok(S.punto(s, x, y)[1] - S.piso(s, x) > 14, `suelo en ${s}`); }
  }
});
test('las curvas se pueden tomar', () => { for (const S of secs()) for (let i = 1; i < S.largo / R.PASO; i++) assert.ok(Math.abs(S.rumbo[i] - S.rumbo[i - 1]) / R.PASO * 340 < 0.8, `${S.id} ${i}`); });
test('situar un punto en el recorrido', () => { const S = new R.Sector('saturno', 1); for (const s of [300, 4000, 9000]) { const w = S.cerca(S.punto(s, 40, -30), s - 60); assert.ok(Math.abs(w.s - s) < 8 && Math.abs(w.lat - 40) < 4 && Math.abs(w.alt + 30) < 4, JSON.stringify(w)); } });
test('los rivales terminan la vuelta entera con cada nave', () => {
  for (const nave of Object.keys(R.NAVES)) for (const sem of [1, 2]) { const S = secs(R.ORDEN, sem), c = new R.Corredor({ nave, bot: true, nivel: 2 }); c.goma = 1; c.parrilla(S[0]); const { t, ev } = corre(S, c, (q, u) => R.piloto(q, S, u)); assert.ok(c.fin != null, `${nave} no llega: sector ${c.sec}, ${c.s | 0}`); assert.ok(t > 115 && t < 230, `${nave} ${t}`); assert.ok(c.aciertos > c.fallos * 5, `${nave}: ${c.aciertos} puertas y ${c.fallos} fallos`); console.log(nave, sem, R.reloj(t), 'puertas', c.aciertos, 'fallos', c.fallos, 'golpes', c.golpes, 'roto', ev.filter((e) => e.t === 'rompe').length, ev.filter((e) => ['choque', 'rompe'].includes(e.t)).map((e) => `${S[e.sec].id[0]}${e.r?.k ?? '!'}`).join(' ')); }
});
test('soltar los mandos no gana', () => { const S = secs(['marte'], 3), c = new R.Corredor(); c.parrilla(S[0]); const { t } = corre(S, c, () => ({ x: 0, y: 0 }), 300); console.log('sin manos', t, c.golpes, c.fallos); const S2 = secs(['marte'], 3), b = new R.Corredor({ nivel: 2 }); b.parrilla(S2[0]); const q = corre(S2, b, (k, u) => R.piloto(k, S2, u)); assert.ok(q.t < t); });
test('chocar: rebota, hiere y las rocas pequeñas se rompen', () => {
  const S = secs(['jupiter'], 1), q = S[0], g = q.rocas.find((r) => r.r > 45), c = new R.Corredor(); const pon = (r) => { c.limpia(); c.coloca(q, r.s - r.r - 30, 0, 0, 300); c.p = [0, 1, 2].map((k) => r.p[k] - c.dir()[k] * (r.r + 30)); c.s = r.s - r.r - 30; };
  pon(g); let ev = []; for (let k = 0; k < 40 && !ev.some((e) => e.t === 'choque'); k++) ev = R.vuela(c, {}, 1 / 60, S, 0); assert.ok(ev.some((e) => e.t === 'choque')); assert.ok(c.casco + c.escudo < 90); assert.ok(g.v); const p = q.rocas.find((r) => r.r < 6 && !r.amp); pon(p); ev = []; for (let k = 0; k < 60 && !p.rota; k++) ev = R.vuela(c, {}, 1 / 60, S, 0); assert.ok(p.rota); assert.ok(c.casco > 60);
});
test('romperse y volver a la pista', () => { const S = secs(['tierra']), c = new R.Corredor(); c.coloca(S[0], 3000, 0, 0, 300); R.herir(c, 500, []); assert.ok(c.roto > 0); for (let k = 0; k < 200; k++) R.vuela(c, {}, 1 / 60, S, 0); assert.equal(c.roto, 0); assert.ok(c.casco > 60 && c.s > 2900); });
test('clasificación y reloj', () => { const S = secs(['tierra', 'marte']); const l = [{ n: 'a', sec: 0, s: 900, salto: 0 }, { n: 'b', sec: 1, s: 10, salto: 0 }, { n: 'c', sec: 1, s: 999, salto: 0, fin: 80 }, { n: 'd', sec: 1, s: 999, salto: 0, fin: 70 }]; assert.equal(R.ordena(l, S).map((q) => q.n).join(''), 'dcba'); assert.equal(R.reloj(83.456), '1:23,45'); });
