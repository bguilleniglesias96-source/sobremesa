// Las cuentas del combate, sin pantalla: recibe lo que hace cada lado y devuelve qué ha pasado.
import { ATAQUES, ESPECIES, OBJETOS, TIPOS, eficacia, nombreDe, stat, xpDe, aprende } from './datos.js';

export const lado = (equipo, nombre) => ({ equipo, nombre, act: Math.max(0, equipo.findIndex((h) => h.ps > 0)), mod: { atq: 0, def: 0, vel: 0 } });
const k15 = (m) => (m >= 0 ? 1 + m * 0.4 : 1 / (1 - m * 0.4));
export const activo = (l) => l.equipo[l.act];
export const quedan = (l) => l.equipo.some((h) => h.ps > 0);
const vel = (l) => stat(activo(l), 3) * k15(l.mod.vel) * (activo(l).est?.t === 'paraliza' ? 0.5 : 1);

export function dano(de, a, at, azar) {
  const x = activo(de), y = activo(a), m = ATAQUES[at], E = ESPECIES[x.id];
  const fis = m.tipo === 'comun' || m.tipo === 'roca';
  const A = Math.max(stat(x, fis ? 1 : 4), stat(x, fis ? 4 : 1) * 0.8) * k15(de.mod.atq) * (x.est?.t === 'quema' ? 0.8 : 1);
  const ef = eficacia(m.tipo, ESPECIES[y.id].tipo), critico = azar() < 0.07;
  const d = (((2 * x.niv) / 5 + 2) * m.pot * (A / (stat(y, 2) * k15(a.mod.def)))) / 50 + 2;
  return { d: Math.max(1, Math.floor(d * (E.tipo === m.tipo ? 1.4 : 1) * ef * (critico ? 1.6 : 1) * (OBJETOS[x.obj]?.lleva === m.tipo ? 1.2 : 1) * (y.obj === 'll_casco' ? 0.85 : 1) * (0.86 + azar() * 0.14))), ef, critico };
}
const DICE = { quema: 'se ha quemado', paraliza: 'tiene calambres', duerme: 'se ha echado la siesta' };

function atacar(b, i, at, ev, azar) {
  const de = b.lados[i], a = b.lados[1 - i], x = activo(de), y = activo(a), nx = nombreDe(x), ny = nombreDe(y);
  if (x.ps <= 0 || y.ps <= 0) return;
  if (x.est?.t === 'duerme') { if (--x.est.q > 0) { ev.push({ t: 'texto', s: `${nx} sigue de siesta.` }); return; } x.est = null; ev.push({ t: 'estado', i, est: null }, { t: 'texto', s: `¡${nx} se ha despertado!` }); }
  if (x.est?.t === 'paraliza' && azar() < 0.25) { ev.push({ t: 'texto', s: `A ${nx} le ha dado un calambre. No se mueve.` }); return; }
  const m = ATAQUES[at], u = x.ats.find((q) => q.a === at);
  if (u) u.pp = Math.max(0, u.pp - 1);
  ev.push({ t: 'usa', i, at, s: `¡${nx} usa ${m.n}!` });
  if (azar() * 100 > m.prec) { ev.push({ t: 'falla', i, s: '¡Pero ha fallado!' }); return; }
  let hecho = 0;
  if (m.pot) {
    const r = dano(de, a, at, azar);
    hecho = Math.min(y.ps, r.d);
    y.ps -= hecho;
    ev.push({ t: 'golpe', i: 1 - i, at, ps: y.ps, max: stat(y, 0), ef: r.ef, critico: r.critico });
    if (r.critico) ev.push({ t: 'texto', s: '¡Golpe de los buenos!' });
    if (r.ef > 1) ev.push({ t: 'texto', s: '¡Es muy eficaz!' });
    if (r.ef < 1) ev.push({ t: 'texto', s: 'No es muy eficaz…' });
  }
  if (m.ef && azar() < m.ef[1]) {
    const q = m.ef[0];
    if (q === 'cura' || q === 'drena') {
      const g = Math.min(stat(x, 0) - x.ps, Math.ceil(q === 'cura' ? stat(x, 0) * 0.45 : hecho * 0.5));
      if (g > 0) { x.ps += g; ev.push({ t: 'cura', i, ps: x.ps, max: stat(x, 0), s: `${nx} recupera fuerzas.` }); } else if (q === 'cura') ev.push({ t: 'texto', s: `${nx} ya está lleno.` });
    } else if (DICE[q]) {
      if (y.ps > 0 && !y.est) { y.est = { t: q, q: 2 + Math.floor(azar() * 2) }; ev.push({ t: 'estado', i: 1 - i, est: q, s: `¡${ny} ${DICE[q]}!` }); } else if (!m.pot && y.ps > 0) ev.push({ t: 'texto', s: 'No tiene efecto.' });
    } else if (y.ps > 0 || q.startsWith('sube')) {
      const sube = q.startsWith('sube'), l = sube ? de : a, c = q.slice(4).toLowerCase(), v = Math.max(-3, Math.min(3, l.mod[c] + (sube ? 1 : -1)));
      const s = { atq: 'El ataque', def: 'La defensa', vel: 'La velocidad' }[c];
      ev.push(v === l.mod[c] ? { t: 'texto', s: 'Ya no puede cambiar más.' } : { t: 'mod', i: sube ? i : 1 - i, sube, s: `${s} de ${sube ? nx : ny} ${sube ? 'sube' : 'baja'}.` });
      l.mod[c] = v;
    }
  }
  if (y.ps <= 0) { y.est = null; ev.push({ t: 'cae', i: 1 - i, s: `¡${ny} se ha cascado!` }); }
}
export function cambiar(b, i, k, ev) { const l = b.lados[i]; l.act = k; l.mod = { atq: 0, def: 0, vel: 0 }; ev.push({ t: 'sale', i, act: k, s: `¡Adelante, ${nombreDe(activo(l))}!` }); }
export function usarObjeto(h, o) {
  const x = OBJETOS[o], max = stat(h, 0);
  if (x.revive) { if (h.ps > 0) return false; h.ps = Math.ceil(max * x.revive); h.est = null; return true; }
  if (h.ps <= 0) return false;
  if (x.cura) { if (h.ps >= max) return false; h.ps = Math.min(max, h.ps + x.cura); return true; }
  if (x.estado) { if (!h.est) return false; h.est = null; return true; }
  return false;
}
// Devuelve cuántas veces se mueve la caja: 4 es que se queda dentro.
export function capturar(h, caja, azar) {
  if (caja >= 999) return 4;
  const max = stat(h, 0), p = Math.min(1, (((3 * max - 2 * h.ps) / (3 * max)) * ESPECIES[h.id].cap * caja * (h.est ? 1.5 : 1)) / 235) ** 0.25;
  let n = 0;
  while (n < 4 && azar() < p) n++;
  return n;
}
// acciones: {t:'at',a} {t:'cambio',k} {t:'obj',o,k} {t:'caja',o} {t:'huir'} {t:'nada'}
export function turno(b, acciones, azar = Math.random) {
  const ev = [];
  const orden = [0, 1].sort((p, q) => vel(b.lados[q]) - vel(b.lados[p]) || azar() - 0.5);
  for (const i of [0, 1]) {
    const a = acciones[i], l = b.lados[i];
    if (a.t === 'cambio') cambiar(b, i, a.k, ev);
    if (a.t === 'obj') { const h = l.equipo[a.k], ok = usarObjeto(h, a.o); ev.push({ t: a.k === l.act ? 'cura' : 'texto', i, ps: h.ps, max: stat(h, 0), est: h.est?.t ?? null, s: ok ? `${l.nombre} usa ${OBJETOS[a.o].n} con ${nombreDe(h)}.` : 'No ha servido de nada.' }); }
    if (a.t === 'huir') { const ok = azar() < Math.min(0.95, 0.5 + (vel(l) / vel(b.lados[1 - i])) * 0.3); ev.push({ t: ok ? 'huida' : 'texto', s: ok ? 'Has salido por patas.' : '¡No hay manera de escapar!' }); if (ok) return ev; }
    if (a.t === 'caja') {
      const y = activo(b.lados[1 - i]), n = capturar(y, OBJETOS[a.o].caja, azar);
      ev.push({ t: 'caja', o: a.o, n, s: `¡${l.nombre} lanza una ${OBJETOS[a.o].n}!` });
      if (n === 4) { ev.push({ t: 'capturado', s: `¡Toma ya! ${ESPECIES[y.id].n} está en la caja.` }); return ev; }
      ev.push({ t: 'texto', s: ['Ni la ha olido.', '¡Casi! Ha reventado el cartón.', '¡Uy! Le faltaba un pelo.', '¡Maldita sea, estaba dentro!'][n] });
    }
  }
  for (const i of orden) if (acciones[i].t === 'at') atacar(b, i, acciones[i].a, ev, azar);
  for (const i of [0, 1]) {
    const x = activo(b.lados[i]);
    if (x.ps > 0 && x.est?.t === 'quema') { x.ps = Math.max(0, x.ps - Math.ceil(stat(x, 0) / 14)); ev.push({ t: 'golpe', i, ps: x.ps, max: stat(x, 0), ef: 1, arde: true, s: `La quemadura escuece a ${nombreDe(x)}.` }); if (!x.ps) { x.est = null; ev.push({ t: 'cae', i, s: `¡${nombreDe(x)} se ha cascado!` }); } }
  }
  for (const i of [0, 1]) { const x = activo(b.lados[i]), max = stat(x, 0); if (x.ps > 0 && x.ps < max && x.obj === 'll_paella') { x.ps = Math.min(max, x.ps + Math.ceil(max / 16)); ev.push({ t: 'cura', i, ps: x.ps, max, s: `${nombreDe(x)} pica algo del táper.` }); } }
  return ev;
}
// Lo que elegiría un rival con dos dedos de frente.
export function pensar(b, i, listo = 0.6, azar = Math.random) {
  const l = b.lados[i], x = activo(l), y = activo(b.lados[1 - i]);
  const l2 = x.ats.filter((q) => q.pp > 0);
  if (!l2.length) return { t: 'at', a: 'cabezazo' };
  const nota = ({ a }) => { const m = ATAQUES[a]; if (!m.pot) return (m.ef[0] === 'cura' ? (x.ps < stat(x, 0) * 0.4 ? 90 : 0) : ['quema', 'paraliza', 'duerme'].includes(m.ef[0]) ? (y.est ? 0 : 50) : 28) * (0.5 + azar()); return m.pot * (m.prec / 100) * eficacia(m.tipo, ESPECIES[y.id].tipo) * (ESPECIES[x.id].tipo === m.tipo ? 1.4 : 1) * (0.8 + azar() * 0.4); };
  if (azar() > listo) return { t: 'at', a: l2[Math.floor(azar() * l2.length)].a };
  return { t: 'at', a: l2.map((q) => [nota(q), q.a]).sort((p, q) => q[0] - p[0])[0][1] };
}
export const xpPor = (h, entrenador) => Math.floor((ESPECIES[h.id].base.reduce((a, b) => a + b, 0) * 0.42 * h.niv ** 1.08) / 5 * (entrenador ? 1.5 : 1) + 8);
// Suma experiencia; devuelve los niveles subidos y los ataques nuevos.
export function ganarXp(h, n) {
  const r = { subidas: 0, nuevos: [] };
  if (h.niv >= 100) return r;
  h.xp += n;
  while (h.niv < 100 && h.xp >= xpDe(h.niv + 1)) {
    const antes = stat(h, 0);
    h.niv++;
    if (h.ps > 0) h.ps += stat(h, 0) - antes;
    r.subidas++;
    for (const [v, a] of aprende(h.id)) if (v === h.niv && !h.ats.some((q) => q.a === a)) r.nuevos.push(a);
  }
  return r;
}
export const evoluciona = (h) => { const e = ESPECIES[h.id].evo; return e && h.niv >= e.niv ? e.a : null; };
export function evolucionar(h, a) { const antes = stat(h, 0); h.id = a; if (h.ps > 0) h.ps += stat(h, 0) - antes; }
export const colorTipo = (t) => TIPOS[t].c;
