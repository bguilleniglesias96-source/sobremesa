// La vida del caballo: lo que necesita, lo que aprende y lo que gana. Cuentas puras, sin pantalla.
import { DOTES, RAZAS, nacer } from './razas.js';
const tope = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
export const NECESIDADES = { hambre: ['Comida', 30], sed: ['Agua', 22], higiene: ['Limpieza', 60], energia: ['Energía', 0], carino: ['Cariño', 48] }; // horas en vaciarse
export const COMIDA = {
  heno: { n: 'Heno', p: 4, hambre: 45, txt: 'Lo de todos los días' }, avena: { n: 'Avena', p: 9, hambre: 30, energia: 25, txt: 'Da energía para competir' }, zanahoria: { n: 'Zanahoria', p: 3, hambre: 8, carino: 9, premio: 1, txt: 'El premio de siempre' }, manzana: { n: 'Manzana', p: 4, hambre: 10, sed: 6, carino: 9, premio: 1, txt: 'Dulce y jugosa' }, azucar: { n: 'Terrón de azúcar', p: 6, carino: 16, premio: 1, txt: 'Solo de vez en cuando' },
};
export const TIENDA = {
  mantilla: { n: 'Mantillas', cosas: [['#1f4a3a', 'Verde de carreras', 0], ['#8a2430', 'Granate', 60], ['#1f3f6b', 'Azul marino', 60], ['#e9e2d0', 'Blanca de concurso', 90], ['#c98a2b', 'Mostaza', 90], ['#4b2f63', 'Morada', 120], ['#1c1c1f', 'Negra de gala', 160]] },
  cuero: { n: 'Monturas', cosas: [['#5a3420', 'Cuero avellana', 0], ['#2a1a12', 'Cuero oscuro', 150], ['#a3683a', 'Cuero miel', 150], ['#17161a', 'Negra charol', 260]] },
  manta: { n: 'Mantas de cuadra', cosas: [['#8a2f2a', 'Cuadros rojos', 80], ['#2b4d74', 'Cuadros azules', 80], ['#3d5a3a', 'Cuadros verdes', 80]] },
  vendas: { n: 'Vendas', cosas: [['#f3efe6', 'Blancas', 50], ['#8a2430', 'Granates', 50], ['#1f3f6b', 'Azules', 50], ['#c98a2b', 'Mostaza', 50]] },
};
export const TRUCOS = {
  saludo: { n: 'Saludar', gesto: 'arriba', nivel: 1, dura: 2.4 }, asiente: { n: 'Decir que sí', gesto: 'subebaja', nivel: 1, dura: 1.9 }, niega: { n: 'Decir que no', gesto: 'lados', nivel: 2, dura: 1.9 }, reverencia: { n: 'Reverencia', gesto: 'abajo', nivel: 3, dura: 2.6 }, espanol: { n: 'Paso español', gesto: 'derecha', nivel: 4, dura: 4.5 }, tumbado: { n: 'Tumbarse', gesto: 'circulo', nivel: 5, dura: 5 }, corveta: { n: 'Levantada', gesto: 'izquierda', nivel: 6, dura: 2.6 },
};
export const GESTOS = { arriba: 'Desliza hacia arriba', abajo: 'Desliza hacia abajo', derecha: 'Desliza a la derecha', izquierda: 'Desliza a la izquierda', lados: 'Izquierda y derecha, dos veces', subebaja: 'Arriba y abajo, dos veces', circulo: 'Dibuja un círculo' };
export const ENCARGOS = { caricias: ['Acaricia a tu caballo hasta que cierre los ojos', 1, 25], cepillar: ['Déjalo limpio como una patena', 1, 30], cascos: ['Límpiale los cuatro cascos', 4, 25], troncos: ['Salta troncos en el monte', 3, 40], herraduras: ['Encuentra herraduras doradas', 2, 40], cabalga: ['Cabalga 1.500 metros', 1500, 35], concurso: ['Termina un recorrido de saltos', 1, 45], truco: ['Consigue que haga un truco', 2, 30], pelota: ['Juega a la pelota', 3, 25] };

export const xpDe = (n) => 60 + (n - 1) * 45; // para pasar del nivel n
export const dia = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
let serie = 0;
export function adoptar(ficha, nombre, ahora = Date.now()) { return { ...ficha, id: `c${ahora.toString(36)}${(serie++).toString(36)}`, nombre: String(nombre || 'Lucero').slice(0, 14), nivel: 1, xp: 0, nec: { hambre: 70, sed: 70, higiene: 45, energia: 100, carino: 40 }, cascos: [1, 1, 1, 1], trucos: {}, puesto: { silla: 0, mantilla: '#1f4a3a', cuero: '#5a3420', manta: '', vendas: '' }, visto: ahora, desde: ahora, metros: 0, copas: 0 }; }
export function nueva() { return { v: 1, oro: 250, caballos: [], act: null, cosas: { heno: 4, zanahoria: 6, manzana: 3, avena: 1, azucar: 0 }, ropa: ['#1f4a3a', '#5a3420'], sitios: [], herraduras: [], copas: {}, marcas: {}, regalo: '', encargos: null, jinete: { chaqueta: '#1f3f6b', piel: '#c98f6e', pelo: '#2a1a12', casco: '#1b1b1f' }, ajustes: { ayuda: true } }; }
// El tiempo pasa aunque no juegues, pero nunca le ocurre nada malo: como mucho te espera hambriento y cubierto de barro.
export function pasa(c, ahora = Date.now()) { const h = Math.max(0, (ahora - c.visto) / 3.6e6); c.visto = ahora; if (h <= 0) return c; for (const k in NECESIDADES) { const t = NECESIDADES[k][1]; if (t) c.nec[k] = tope(c.nec[k] - (h * 100) / t, 6); } c.nec.energia = tope(c.nec.energia + h * 22 * (c.nec.hambre > 20 ? 1 : 0.4)); if (h > 14) c.cascos = c.cascos.map((q) => Math.min(1, q + h / 40)); return c; }
export const animo = (c) => { const n = c.nec; return Math.round(n.hambre * 0.25 + n.sed * 0.22 + n.higiene * 0.18 + n.energia * 0.15 + n.carino * 0.2); };
export const humor = (c) => { const f = (t) => (c.sexo === 'yegua' ? t.replace(/o$/, 'a') : t), n = c.nec, p = Object.entries(n).sort((a, b) => a[1] - b[1])[0]; if (p[1] < 28) return { hambre: 'Tiene hambre', sed: 'Tiene sed', higiene: 'Necesita un cepillado', energia: f('Está cansado'), carino: 'Te echa de menos' }[p[0]]; const a = animo(c); return a > 82 ? 'Está feliz' : a > 60 ? f('Está contento') : f('Está tranquilo'); };
export function sabe(c, xp) { c.xp += xp; let sube = 0; while (c.nivel < 30 && c.xp >= xpDe(c.nivel)) { c.xp -= xpDe(c.nivel); c.nivel++; sube++; } return sube; }
// Dote real: raza y cría, más lo entrenado, más cómo se encuentra hoy
export const dote = (c, k) => { const b = c.dotes[k] + Math.min(4, (c.nivel - 1) * 0.16), a = animo(c); return Math.max(1, b * (0.82 + (a / 100) * 0.24)); };
export function comer(c, que) { const q = COMIDA[que]; for (const k of ['hambre', 'sed', 'energia', 'carino']) if (q[k]) c.nec[k] = tope(c.nec[k] + q[k] * (k === 'carino' && c.caracter === 'goloso' ? 1.6 : 1)); return q; }
export function carino(c, n) { c.nec.carino = tope(c.nec.carino + n * (c.caracter === 'mimoso' ? 2 : 1)); }
export function montar(c, metros, galope) { c.metros += metros; const f = (c.caracter === 'tranquilo' ? 0.7 : 1) / (0.55 + dote(c, 'fondo') * 0.07); c.nec.energia = tope(c.nec.energia - (metros / 100) * (galope ? 1.0 : 0.45) * f, 4); c.nec.higiene = tope(c.nec.higiene - metros / 95, 5); c.nec.sed = tope(c.nec.sed - metros / 190, 5); c.nec.hambre = tope(c.nec.hambre - metros / 320, 5); }
// Aprender: cada intento suma, y premiarlo justo después suma más
export function ensaya(c, t, azar = Math.random()) { const s = c.trucos[t] ?? 0, sale = azar < 0.34 + s * 0.0066 + (c.nec.carino - 40) * 0.002; c.trucos[t] = tope(s + (sale ? 7 : 3) * (c.caracter === 'juguetón' ? 1.5 : 1)); return sale; }
export function premia(c, t) { c.trucos[t] = tope((c.trucos[t] ?? 0) + 9 * (c.caracter === 'juguetón' ? 1.5 : 1)); return c.trucos[t]; }
export function encargosDe(p, hoy = dia(), azar = Math.random) { if (p.encargos?.dia === hoy) return p.encargos; const l = Object.keys(ENCARGOS), s = []; while (s.length < 3) { const k = l[Math.floor(azar() * l.length)]; if (!s.includes(k)) s.push(k); } return (p.encargos = { dia: hoy, l: s.map((k) => ({ k, van: 0, ok: false })) }); }
export function avanza(p, k, n = 1) { const e = encargosDe(p).l.find((q) => q.k === k); if (!e || e.ok) return null; e.van += n; if (e.van >= ENCARGOS[k][1]) { e.ok = true; p.oro += ENCARGOS[k][2]; return ENCARGOS[k]; } return null; }
export function regalo(p, hoy = dia()) { if (p.regalo === hoy) return null; p.regalo = hoy; const q = { oro: 40, zanahoria: 2, heno: 2 }; p.oro += 40; p.cosas.zanahoria += 2; p.cosas.heno += 2; return q; }
export function oferta(p, azar = Math.random) { const l = Object.keys(RAZAS).filter((k) => !RAZAS[k].oculta); return l.map((r) => ({ ...nacer(r, azar), precio: p.caballos.length ? RAZAS[r].precio : 0 })); }
// Lo que venga de otro sitio (partida guardada, amigos) se revisa antes de usarlo
export function fichaLimpia(d) { if (!d || !RAZAS[d.raza]) return null; const R = RAZAS[d.raza], hex = (v, o = '') => (/^#[0-9a-f]{6}$/i.test(v ?? '') ? v : o), n = (v, o = 0) => (Number.isFinite(+v) ? +v : o), p = d.puesto ?? {}; return { raza: d.raza, capa: R.capas.includes(d.capa) ? d.capa : R.capas[0], sexo: d.sexo === 'yegua' ? 'yegua' : 'caballo', cara: ['nada', 'lucero', 'cordon', 'careto'].includes(d.cara) ? d.cara : 'nada', calcetines: [0, 1, 2, 3].map((k) => tope(n(d.calcetines?.[k]), 0, 1)), semilla: Math.floor(tope(n(d.semilla), 0, 1e6)), caracter: String(d.caracter ?? 'curioso').slice(0, 12), dotes: Object.fromEntries(Object.keys(DOTES).map((k) => [k, tope(n(d.dotes?.[k], 5), 1, 10)])), nombre: String(d.nombre ?? 'Lucero').slice(0, 14), puesto: { silla: p.silla ? 1 : 0, mantilla: hex(p.mantilla, '#1f4a3a'), cuero: hex(p.cuero, '#5a3420'), manta: hex(p.manta), vendas: hex(p.vendas) } }; }
