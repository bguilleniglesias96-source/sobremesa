// Huevón: la aventura. Une el mapa, los combates, la historia, los menús y los amigos.
import { aspectoAlAzar, aspectoDeBot, limpiarAspecto } from '../personaje.js';
import { FAMOSOS } from '../bots.js';
import { decir } from '../frases.js';
import { EFECTOS, activo as suenaCosa, alternar, ambientar, tocar, vibrar } from '../sonido.js';
import { azar, nota, soplo } from '../musica.js';
import { muneco } from '../muneco.js';
import { Mandos } from '../mandos.js';
import * as T from '../../vendor/three.min.js';
import { fundir, juntar, malla, tubo } from '../materia.js';
import { ATAQUES, ESPECIES, ESTADISTICAS, INICIALES, LISTA_TIPOS, OBJETOS, TIPOS, crear, eficacia, nombreDe, porNombre, stat, xpDe } from './datos.js';
import { activo, cambiar, evoluciona, evolucionar, ganarXp, lado, pensar, quedan, turno, usarObjeto, xpPor } from './combate.js';
import { GIMNASIOS, LIDERES, VIAJABLES, ZONAS, libre, semilla, zona } from './mundo.js';
import { Escena, retrato } from './escena.js';
import { huevon } from './bicho.js';
import { Red, limpiarCodigo } from './red.js';

Object.assign(EFECTOS, {
  paf: (c, s, t) => { soplo(c, s, t, { f: 900, q: 0.6, vol: 0.5, dura: 0.12 }); nota(c, s, t, { f: 180, hasta: 60, vol: 0.5, dura: 0.16 }); },
  pafo: (c, s, t) => { soplo(c, s, t, { f: 1600, q: 0.5, vol: 0.6, dura: 0.22 }); nota(c, s, t, { f: 240, hasta: 45, vol: 0.7, dura: 0.3 }); },
  lanzar: (c, s, t) => soplo(c, s, t, { f: 700, hasta: 2400, q: 1.2, vol: 0.4, dura: 0.4 }),
  traga: (c, s, t) => nota(c, s, t, { f: 300, hasta: 1500, tipo: 'triangle', vol: 0.25, dura: 0.42 }),
  cae: (c, s, t) => { nota(c, s, t, { f: 130, hasta: 60, vol: 0.55, dura: 0.12 }); soplo(c, s, t, { f: 500, vol: 0.35, dura: 0.08 }); },
  menea: (c, s, t) => { for (const k of [0, 0.16]) { nota(c, s, t + k, { f: 170, hasta: 110, tipo: 'triangle', vol: 0.35, dura: 0.08 }); soplo(c, s, t + k, { f: 700, vol: 0.22, dura: 0.06 }); } },
  revienta: (c, s, t) => { soplo(c, s, t, { f: 1200, q: 0.4, vol: 0.7, dura: 0.25 }); nota(c, s, t, { f: 420, hasta: 90, tipo: 'square', vol: 0.12, dura: 0.2 }); },
  captura: (c, s, t) => { soplo(c, s, t, { f: 2600, q: 2, vol: 0.3, dura: 0.3 }); [523, 659, 784, 1047, 784, 1047].forEach((f, k) => nota(c, s, t + 0.3 + k * 0.11, { f, tipo: 'triangle', vol: 0.22, dura: 0.22 })); },
  nivel: (c, s, t) => [523, 659, 784, 1047].forEach((f, k) => nota(c, s, t + k * 0.08, { f, tipo: 'triangle', vol: 0.2, dura: 0.2 })),
  medalla: (c, s, t) => [392, 523, 659, 784, 659, 784, 1047].forEach((f, k) => { nota(c, s, t + k * 0.13, { f, tipo: 'triangle', vol: 0.24, dura: 0.35 }); nota(c, s, t + k * 0.13, { f: f / 2, tipo: 'sawtooth', vol: 0.05, dura: 0.3 }); }),
  susto: (c, s, t) => [880, 1175].forEach((f, k) => nota(c, s, t + k * 0.07, { f, tipo: 'square', vol: 0.09, dura: 0.16 })),
  letra: (c, s, t) => nota(c, s, t, { f: azar(620, 760), tipo: 'triangle', vol: 0.05, dura: 0.03 }),
  bicho: (c, s, t) => { const f = azar(240, 620); nota(c, s, t, { f, hasta: f * 1.7, tipo: 'square', vol: 0.07, dura: 0.13 }); nota(c, s, t + 0.13, { f: f * 1.5, hasta: f * 0.8, tipo: 'sawtooth', vol: 0.07, dura: 0.2 }); },
  curar: (c, s, t) => [659, 784, 988, 1319].forEach((f, k) => nota(c, s, t + k * 0.12, { f, vol: 0.2, dura: 0.4 })),
  brasa: (c, s, t) => soplo(c, s, t, { f: 600, q: 0.4, vol: 0.5, dura: 0.6 }), marea: (c, s, t) => soplo(c, s, t, { f: 1100, hasta: 300, q: 1, vol: 0.5, dura: 0.7 }), huerta: (c, s, t) => { for (let k = 0; k < 6; k++) soplo(c, s, t + k * 0.08, { f: 3000, q: 1.5, vol: 0.2, dura: 0.07 }); }, chispa: (c, s, t) => { for (let k = 0; k < 7; k++) nota(c, s, t + k * 0.07, { f: azar(900, 2600), hasta: 200, tipo: 'sawtooth', vol: 0.09, dura: 0.06 }); }, roca: (c, s, t) => { for (let k = 0; k < 4; k++) nota(c, s, t + 0.2 + k * 0.12, { f: 110, hasta: 45, vol: 0.5, dura: 0.15 }); },
});

const CLAVE = 'huevon.partida', $ = (q) => document.querySelector(q);
const lim = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms * prisa));
const DIR = { N: [0, -1], S: [0, 1], E: [1, 0], O: [-1, 0] }, OPUESTA = { N: 'S', S: 'N', E: 'O', O: 'E' };
let prisa = 1, esc, P, z, red, mandos, ocupado = true, paso = null, corre = false, uiCombate = null, golpeA = 0;
const nueva = (n, a) => ({ v: 1, nombre: n, aspecto: a, equipo: [], almacen: [], bolsa: { carton: 8, croqueta: 4 }, dinero: 600, medallas: [], vistos: [], cogidos: [], zona: 'trescantos', x: 8, y: 25, dir: 'S', visitadas: ['trescantos'], hechos: {}, repele: 0, pasos: 0, bar: ['trescantos', 12, 13] });
export function leerPartida() { try { const p = JSON.parse(localStorage.getItem(CLAVE)); return p?.v === 1 && p.equipo?.length ? p : null; } catch { return null; } }
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(P)); } catch { /* sin memoria */ } };
const dar = (o, q = 1) => { P.bolsa[o] = (P.bolsa[o] ?? 0) + q; if (P.bolsa[o] <= 0) delete P.bolsa[o]; };
const visto = (id, cogido) => { if (!P.vistos.includes(id)) P.vistos.push(id); if (cogido && !P.cogidos.includes(id)) P.cogidos.push(id); };
const hecho = (k) => !!P.hechos[k];

// ————— Textos y menús —————
let sigue = null;
const pulsaA = () => { golpeA = performance.now(); if (sigue) { sigue(); return true; } return false; };
async function di(texto, quien = '', { gesto } = {}) {
  const d = $('#dialogo'); d.hidden = false; d.innerHTML = `${quien ? `<b>${lim(quien)}</b>` : ''}<p class="${gesto ? 'gesto' : ''}"></p><i>▼</i>`;
  const p = d.querySelector('p'); let k = 0, listo = false;
  await new Promise((ok) => { const r = setInterval(() => { k += 2; p.textContent = texto.slice(0, k); if (k % 6 === 0) tocar('letra'); if (k >= texto.length) { clearInterval(r); listo = true; d.classList.add('lista'); } }, 22); sigue = () => { if (!listo) { clearInterval(r); p.textContent = texto; listo = true; d.classList.add('lista'); return; } sigue = null; d.classList.remove('lista'); ok(); }; });
  d.hidden = true;
}
// Lista de opciones; devuelve la posición elegida o -1.
function elige(titulo, ops, { cierra = true, clase = '' } = {}) {
  return new Promise((ok) => {
    const c = $('#ventana'); c.hidden = false; c.className = clase;
    c.innerHTML = `<div class="caja"><header><h2>${titulo}</h2>${cierra ? '<button class="x" data-k="-1" aria-label="Cerrar">✕</button>' : ''}</header><div class="ops">${ops.map((o, k) => (typeof o === 'string' ? `<button data-k="${k}">${o}</button>` : o.html ?? `<button data-k="${k}" ${o.no ? 'disabled' : ''} class="${o.c ?? ''}">${o.t}</button>`)).join('')}</div></div>`;
    c.onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b || b.disabled) { if (e.target === c && cierra) fin(-1); return; } tocar('letra'); fin(Number(b.dataset.k)); };
    const fin = (k) => { c.hidden = true; c.onclick = null; cerrarVentana = null; ok(k); };
    cerrarVentana = cierra ? () => fin(-1) : null;
    (c.querySelector('.ops button:not([disabled])') ?? c.querySelector('button'))?.focus({ preventScroll: true });
  });
}
let cerrarVentana = null;
let avisoT; const avisa = (s) => { const a = $('#toast'); a.textContent = s; a.classList.add('ve'); clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove('ve'), 3200); };
const barra = (v, m) => { const k = Math.max(0, Math.min(1, v / m)); return `<span class="vida"><u style="width:${k * 100}%;background:${k > 0.5 ? '#5cb85c' : k > 0.2 ? '#f0b429' : '#d8344f'}"></u></span>`; };
const chapa = (t) => `<em class="tipo" style="background:${TIPOS[t].c}">${TIPOS[t].i} ${TIPOS[t].n}</em>`;
const EST = { quema: '🔥 Quemado', paraliza: '⚡ Calambre', duerme: '💤 Siesta' };
const ficha = (h) => `<img src="${retrato(h.id, h.bri)}" alt=""><span><b>${lim(nombreDe(h))}${h.bri ? ' ✨' : ''}</b> <small>Nv. ${h.niv}</small><br>${chapa(ESPECIES[h.id].tipo)} ${h.est ? `<small>${EST[h.est.t]}</small>` : ''}<br>${barra(h.ps, stat(h, 0))} <small>${h.ps}/${stat(h, 0)}</small></span>`;
const elegirHuevon = (titulo, lista = P.equipo, vale = () => true, cierra = true) => elige(titulo, lista.map((h) => ({ t: ficha(h), no: !vale(h), c: 'hue' })), { cierra, clase: 'lista' });
async function tapa(seg, hacer, clase = '') { const n = $('#negro'); n.className = `ve ${clase}`; await espera(seg * 1000); await hacer(); await espera(80); n.className = clase; }

// ————— Andar por el mundo —————
const estadoMundo = {
  cartel: (q, l) => { const [a, , r] = q.def.sal[l]; return `${ZONAS[a].n}${r && P.medallas.length < r && r < 9 ? ` · ${r} 🏅` : ''}`; },
  cogido: (id) => hecho(id),
  visible: (g) => (g.clase === 'jefe' ? !hecho(g.id) : g.si ? g.si() : true),
  aspecto: (g) => { const az = semilla(g.id); if (g.clase === 'lider') { const [cuerpo, pelo, peinado, extra, estilo, ropa, pantalon, talla = 0] = LIDERES[g.lider].a; return { cuerpo, pelo, peinado, extra, estilo, ropa, pantalon, talla, piel: 1 }; } if (g.clase === 'banda') return { ...aspectoAlAzar(undefined, az), ropa: 10, estilo: 3, pantalon: 3, peinado: 7, pelo: 9 }; if (g.clase === 'jefe') return { cuerpo: 0, talla: 2, estilo: 3, ropa: 10, pantalon: 3, piel: 2, pelo: 6, peinado: 8, extra: 7 }; if (g.a) return g.a; if (g.famoso) return aspectoDeBot(g.n); return aspectoAlAzar(/a$/.test(g.n.split(' ')[0]) ? 1 : 0, az); },
};
const NANDO = { cuerpo: 0, talla: 1, estilo: 2, ropa: 2, pantalon: 1, piel: 1, pelo: 4, peinado: 1, extra: 9 };
const YEMA = { cuerpo: 1, talla: 0, estilo: 3, ropa: 10, pantalon: 0, piel: 1, pelo: 6, peinado: 4, extra: 1 };
const inicialRival = () => { const k = INICIALES.indexOf(P.inicial); return INICIALES[(k + 1) % 3]; };
function prepararZonas() {
  zona('trescantos').gente = zona('trescantos').gente.filter((g) => g.y !== 25 || g.x !== 8);
  const mete = (id, g) => { const q = zona(id); if (!q.gente.some((o) => o.id === g.id)) { q.gente = q.gente.filter((o) => o.x !== g.x || o.y !== g.y); q.sol[g.y][g.x] = false; q.gente.push(g); } };
  mete('trescantos', { id: 'yema', x: 8, y: 26, dir: 'N', clase: 'vecino', n: 'Profesora Yema', a: YEMA, txt: 'Las cajas, siempre con el huevón cansado. Y no te olvides de pasar por los gimnasios: ocho medallas y la Moncloa.' });
  [['alcala', 6, 14, 9], ['valladolid', 18, 24, 22], ['barcelona', 7, 14, 32], ['pontevedra', 18, 7, 45]].forEach(([id, x, y, nv], k) => mete(id, { id: `nando${k}`, x, y, dir: k === 1 ? 'S' : k === 3 ? 'N' : 'O', clase: 'rival', n: 'Nando', a: NANDO, si: () => !hecho(`nando${k}`), premio: nv * 60, txt: ['¡Hombre, tú por aquí! He dormido en el sofá de mi tía y aun así te gano.', 'Yo ya tengo medalla y media. La media es una pegatina.', 'He venido en AVE. Tú, andando, ¿no? Se nota en las zapatillas.', 'Última parada antes de la Moncloa. Si pierdo, me vuelvo a opositar.'][k], fin: ['Vale, vale. Era de calentamiento.', 'Te lo dejo en empate. ¿No? Bueno.', 'La batería social, que la tengo baja.', 'Ve tú. Y cuéntame si dan café.'][k], eq: () => { const i = inicialRival() + (nv >= 32 ? 2 : nv >= 16 ? 1 : 0); return [[porNombre(['Miaulín', 'Tormentín', 'Miaultaje', 'Miaultaje'][k]), nv - 1], ...(k > 0 ? [[porNombre(['', 'Quesín', 'Manchegón', 'Curadón'][k]), nv - 1]] : []), ...(k > 1 ? [[porNombre('Dehesón'), nv]] : []), [i, nv]]; } }));
  mete('valencia', { id: 'espumadera', x: 18, y: 27, dir: 'N', clase: 'rival', n: 'Doña Espumadera', a: { cuerpo: 1, talla: 0, estilo: 1, ropa: 0, pantalon: 3, piel: 1, pelo: 0, peinado: 4, extra: 4 }, si: () => !hecho('espumadera'), premio: 2600, txt: 'Soy la mano derecha de Don Sartén. Nos llevamos todos los huevones de la Albufera, y el flotador también.', fin: '¡Quédate el flotador! De todas formas, me hacía bolsas.', eq: [[porNombre('Quemachón'), 29], [porNombre('Zumazo') - 1, 29], [porNombre('Botijón'), 30], [porNombre('Picantón'), 31]] });
  for (const id of VIAJABLES) { const az = semilla(`fam${id}`); for (const g of zona(id).gente) if (g.famoso && !g.a) g.n = FAMOSOS.filter((n) => !Object.values(LIDERES).some((l) => l.n === n))[Math.floor(az() * (FAMOSOS.length - 9))]; }
}
const musicaZona = () => (z.tipo === 'sala' ? 'votar' : z.def.mus ?? (z.oscuro ? 'apagon' : 'ruta'));
async function entrar(id, x, y, dir, rapido) {
  const pon = () => {
    z = zona(id); Object.assign(P, { zona: id, x, y, dir }); paso = null;
    if (id === 'trescantos' && hecho('fin') && !z.leyenda) z.leyenda = { x: 18, y: 7, id: porNombre('Huevísimo'), niv: 65 };
    esc.cargar(z, { estado: estadoMundo, aspecto: P.aspecto }); esc.jugador(x, y, dir, 0, z.t[y][x] === '~'); esc.modo = 'mundo';
    if (z.tipo === 'ciudad' && !P.visitadas.includes(id)) P.visitadas.push(id);
    const l = $('#lugar'); l.innerHTML = `<b>${lim(z.n)}</b>${z.def.lema ? `<small>${lim(z.def.lema)}</small>` : ''}`; l.classList.remove('ve'); void l.offsetWidth; l.classList.add('ve');
    ambientar(true, musicaZona()); guardar(); red.enviar('pos', yoRed()); panel();
  };
  if (rapido) pon(); else await tapa(0.32, pon);
}
const yoRed = () => ({ n: P?.nombre, a: P?.aspecto, z: P?.zona, x: P?.x, y: P?.y, d: P?.dir, o: ocupado });
const enSuZona = () => [...red.gente.values()].filter((g) => g.z === P.zona);
const alguien = (x, y) => z.gente.find((g) => g.x === x && g.y === y && estadoMundo.visible(g));
const bloqueado = (x, y) => !libre(z, x, y, hecho('flotador')) || alguien(x, y) || (z.leyenda && !hecho(`ley-${z.id}`) && z.leyenda.x === x && z.leyenda.y === y);

function panel() {
  $('#pie').innerHTML = `<span>🏅 ${P.medallas.length}</span><span>💶 ${P.dinero}</span><span>📦 ${Object.keys(OBJETOS).filter((o) => OBJETOS[o].caja).reduce((a, o) => a + (P.bolsa[o] ?? 0), 0)}</span>${red.conectado ? `<span>👥 ${red.gente.size + 1}</span>` : ''}`;
}
function mover(dt) {
  if (paso) {
    paso.k += dt * (corre ? 8 : 5.2); const k = Math.min(1, paso.k);
    esc.jugador(paso.x0 + (P.x - paso.x0) * k, paso.y0 + (P.y - paso.y0) * k, P.dir, corre ? 1 : 0.75, z.t[P.y][P.x] === '~');
    if (paso.k >= 1) { paso = null; pisar(); if (!paso && !ocupado) andar(); }
    return;
  }
  if (!ocupado) andar(); else esc.jugador(P.x, P.y, P.dir, 0, z.t[P.y]?.[P.x] === '~');
}
let quieto = 0;
function andar() {
  const r = mandos.rumbo();
  if (!r) { esc.jugador(P.x, P.y, P.dir, 0, z.t[P.y][P.x] === '~'); quieto = 0; return; }
  const d = Math.abs(r.x) > Math.abs(r.z) ? (r.x > 0 ? 'E' : 'O') : r.z > 0 ? 'S' : 'N';
  if (d !== P.dir && !quieto) { P.dir = d; quieto = performance.now(); esc.jugador(P.x, P.y, d, 0, z.t[P.y][P.x] === '~'); return; }
  if (quieto && performance.now() - quieto < 70) return;
  quieto = 1; P.dir = d;
  const x = P.x + DIR[d][0], y = P.y + DIR[d][1];
  if (!z.dentro(x, y)) { const l = Object.keys(z.salidas).find((k) => z.salidas[k].dir === d && Math.abs(z.salidas[k].x - P.x) + Math.abs(z.salidas[k].y - P.y) <= 2); if (l) salir(l); return; }
  const puerta = z.puertas[`${x},${y}`]; if (puerta && d === 'N') { abrirPuerta(puerta, x, y); return; }
  if (bloqueado(x, y)) { esc.jugador(P.x, P.y, d, 0, z.t[P.y][P.x] === '~'); return; }
  paso = { x0: P.x, y0: P.y, k: 0 }; P.x = x; P.y = y; red.enviar('pos', yoRed());
}
async function salir(l) {
  ocupado = true;
  if (z.tipo === 'sala') { const c = zona(z.ciudad), k = Object.keys(c.puertas).find((q) => c.puertas[q] === (z.ciudad === 'moncloa' ? 'moncloa' : 'gimnasio')), id = z.ciudad === 'moncloa' ? 'madrid' : z.ciudad, m = zona(id), q = k ?? Object.keys(m.puertas).find((u) => m.puertas[u] === 'moncloa'), [x, y] = q.split(',').map(Number); await entrar(id, x, y + 1, 'S'); ocupado = false; return; }
  const [a, b, r] = z.def.sal[l];
  if (r && P.medallas.length < r) { await di(r === 9 ? 'El ferri a Tenerife solo lleva a quien ha ganado en la Moncloa.' : `La Guardia de Tráfico te da el alto: para seguir hacia ${ZONAS[a].n} hacen falta ${r} medalla${r > 1 ? 's' : ''}. Llevas ${P.medallas.length}.`, 'Control de carretera'); ocupado = false; return; }
  const s = zona(a).salidas[b], [i, j] = DIR[OPUESTA[s.dir]]; await entrar(a, s.x + i, s.y + j, OPUESTA[s.dir]); ocupado = false;
}
function pisar() {
  P.pasos++; if (P.repele) { P.repele--; if (!P.repele) avisa('La colonia se ha evaporado.'); }
  const t = z.tesoros.find((q) => q.x === P.x && q.y === P.y && !hecho(q.id));
  if (t) { P.hechos[t.id] = 1; esc.coger(t.id); dar(t.o, t.q); tocar('nivel'); avisa(`Has encontrado ${t.q} × ${OBJETOS[t.o].n} ${OBJETOS[t.o].i}`); panel(); }
  if (red.conectado && P.pasos % 2 === 0) red.enviar('pos', yoRed());
  for (const g of z.gente) { // quien te ve, te reta
    if (!['rival', 'banda', 'jefe'].includes(g.clase) || hecho(g.id) || !estadoMundo.visible(g)) continue;
    const [i, j] = DIR[g.dir]; for (let k = 1; k <= 4; k++) { const x = g.x + i * k, y = g.y + j * k; if (x === P.x && y === P.y) { retar(g, k - 1); return; } if (!z.dentro(x, y) || z.sol[y][x] || alguien(x, y)) break; }
  }
  const c = z.t[P.y][P.x], agua = c === '~', hay = agua ? z.enAgua : z.salvajes;
  if (!hay || !(agua || c === ',' || (z.oscuro && c !== '.') || (z.bio === 'volcan' && c === 'v')) || P.repele) return;
  if (Math.random() < (agua || z.oscuro ? 0.06 : 0.11)) { let s = Math.random() * hay.reduce((a, q) => a + q[1], 0), id = hay[0][0]; for (const [q, p] of hay) { s -= p; if (s <= 0) { id = q; break; } } const [a, b] = z.def.nv; combateSalvaje(crear(id, a + Math.floor(Math.random() * (b - a + 1)))); }
}
async function accion() {
  if (ocupado || paso) return;
  const x = P.x + DIR[P.dir][0], y = P.y + DIR[P.dir][1];
  const amigo = enSuZona().find((g) => (g.x === x && g.y === y) || (g.x === P.x && g.y === P.y)); if (amigo) { conAmigo(amigo); return; }
  const p = z.puertas[`${x},${y}`]; if (p) { abrirPuerta(p, x, y); return; }
  if (z.leyenda && !hecho(`ley-${z.id}`) && z.leyenda.x === x && z.leyenda.y === y) { legendario(); return; }
  const g = alguien(x, y); if (!g) { if (z.t[y]?.[x] === '~' && !hecho('flotador')) { ocupado = true; await di('El agua está buenísima, pero sin flotador no te metes.'); ocupado = false; } return; }
  esc.mirar(g.id, OPUESTA[P.dir]);
  if (['rival', 'banda', 'jefe'].includes(g.clase) && !hecho(g.id)) { retar(g, 0); return; }
  ocupado = true;
  if (g.clase === 'lider') await hablarLider(g);
  else if (g.famoso) { const f = decir(g.n); await di(f.gesto ? `${g.n} ${f.texto}.` : `«${f.texto}»`, f.gesto ? '' : g.n, { gesto: f.gesto }); } else await di(['rival', 'banda'].includes(g.clase) ? g.fin : g.txt, g.n);
  ocupado = false;
}
async function abrirPuerta(q, x, y) {
  if (ocupado) return; ocupado = true; P.dir = 'N';
  if (q === 'bar') { await di('¡Menú del día! Siéntate, que a los huevones los apaño yo en un momento.', 'Bar Manolo'); await tapa(0.4, async () => { curar(); tocar('curar'); await espera(700); }); P.bar = [P.zona, x, y + 1]; await di('Listo. Tu equipo está como nuevo. A la casa invito yo.', 'Bar Manolo'); const k = await elige('Bar Manolo', ['📦 Cambiar huevones del almacén', 'Salir']); if (k === 0) await almacen(); } else if (q === 'tienda') await tienda();
  else if (q === 'metro') await viajar();
  else if (q === 'laboratorio') { await di(`Llevas ${P.cogidos.length} huevones distintos de ${ESPECIES.length - 1}. ${P.cogidos.length < 20 ? 'Es un comienzo.' : P.cogidos.length < 60 ? '¡Vas embalado!' : '¡Esto ya es una colección de museo!'}`, 'Profesora Yema'); for (const [n, o, q2] of [[10, 'mudanza', 10], [30, 'fuerte', 10], [60, 'navidad', 1], [100, 'navidad', 3]]) if (P.cogidos.length >= n && !hecho(`dex${n}`)) { P.hechos[`dex${n}`] = 1; dar(o, q2); await di(`Por llegar a ${n}, toma: ${q2} × ${OBJETOS[o].n}.`, 'Profesora Yema'); } } else if (q === 'gimnasio') { await entrar(`gim-${P.zona}`, 7, 16, 'N'); } else if (q === 'moncloa') { if (P.medallas.length < 8) await di(`Para entrar en el gimnasio final hacen falta las 8 medallas. Llevas ${P.medallas.length}.`, 'Seguridad de la Moncloa'); else await entrar('gim-moncloa', 7, 16, 'N'); }
  ocupado = false; guardar(); panel();
}
const curar = () => { for (const h of P.equipo) { h.ps = stat(h, 0); h.est = null; for (const a of h.ats) a.pp = ATAQUES[a.a].pp; } };
async function tienda() {
  const n = P.medallas.length, l = ['carton', 'croqueta', 'manzanilla', 'colonia', ...(n >= 1 ? ['mudanza', 'cafe'] : []), ...(n >= 2 ? ['tortilla'] : []), ...(n >= 4 ? ['fuerte'] : []), ...(n >= 5 ? ['cocido'] : [])];
  for (;;) { const k = await elige(`Ultramarinos · 💶 ${P.dinero}`, l.map((o) => ({ t: `<span class="ic">${OBJETOS[o].i}</span><span><b>${OBJETOS[o].n}</b> <small>(tienes ${P.bolsa[o] ?? 0})</small><br><small>${OBJETOS[o].d}</small></span><strong>${OBJETOS[o].p} €</strong>`, no: P.dinero < OBJETOS[o].p, c: 'hue' })), { clase: 'lista' }); if (k < 0) return; const o = l[k], m = Math.min(10, Math.floor(P.dinero / OBJETOS[o].p)), c = m > 1 ? await elige(`¿Cuántas? ${OBJETOS[o].n}`, [1, ...(m >= 5 ? [5] : []), ...(m > 1 && m !== 5 ? [m] : [])].map(String)) : 0; if (c < 0) continue; const q = m > 1 ? [1, ...(m >= 5 ? [5] : []), ...(m !== 5 ? [m] : [])][c] : 1; P.dinero -= q * OBJETOS[o].p; dar(o, q); tocar('nivel'); panel(); }
}
async function viajar() { const l = P.visitadas.filter((q) => q !== P.zona); if (!l.length) { await di('Solo conoces esta parada. Vuelve cuando hayas visto mundo.', 'Metro'); return; } const k = await elige('¿A dónde vamos?', l.map((q) => `🚇 ${ZONAS[q].n}`)); if (k >= 0) { const q = zona(l[k]), m = Object.keys(q.puertas).find((u) => q.puertas[u] === 'metro').split(',').map(Number); await entrar(l[k], m[0], m[1] + 1, 'S'); } }
async function almacen() { for (;;) { const k = await elige(`Almacén · ${P.almacen.length} huevones`, [{ t: '⬇️ Guardar uno del equipo', no: P.equipo.length < 2 }, ...P.almacen.map((h) => ({ t: ficha(h), c: 'hue' }))], { clase: 'lista' }); if (k < 0) return; if (k === 0) { const i = await elegirHuevon('¿Cuál se queda?'); if (i >= 0 && P.equipo.some((h, j) => j !== i && h.ps > 0)) P.almacen.push(...P.equipo.splice(i, 1)); } else if (P.equipo.length < 6) P.equipo.push(...P.almacen.splice(k - 1, 1)); else { const i = await elegirHuevon('Equipo lleno. ¿Por cuál lo cambias?'); if (i >= 0) { const s = P.equipo[i]; P.equipo[i] = P.almacen[k - 1]; P.almacen[k - 1] = s; } } } }

// ————— Combates —————
const rayas = async () => { tocar('susto'); vibrar(60); await tapa(0.55, async () => {}, 'rayas'); };
function prepararCombate({ rival, tipo, nombre, aspectoR, musica }) {
  const b = { lados: [lado(P.equipo, P.nombre), lado(rival, nombre)], tipo };
  esc.montarArena(z, { mio: null, suyo: tipo === 'salvaje' ? rival[0] : null, aspecto: P.aspecto, rivalA: aspectoR });
  $('#combate').hidden = false; $('#hud').hidden = true; esc.panel = innerWidth < 721 ? 280 : 190; $('#registro').textContent = ''; $('#acciones').innerHTML = ''; marcadores(b, true); ambientar(true, musica); visto(activo(b.lados[1]).id); return b;
}
function marcadores(b, vacio) { for (const i of [0, 1]) { const h = activo(b.lados[i]), m = $(`#m${i}`); m.hidden = vacio && !(i === 1 && b.tipo === 'salvaje'); m.innerHTML = `<b>${lim(nombreDe(h))}${h.bri ? ' ✨' : ''}</b> <small>Nv. ${h.niv}</small> ${chapa(ESPECIES[h.id].tipo)}${i === 1 && P.cogidos.includes(h.id) ? ' <small title="Ya lo tienes">📦</small>' : ''}<br>${barra(h.ps, stat(h, 0))} <small class="n">${i ? '' : `${h.ps}/${stat(h, 0)}`}</small> <small class="e">${h.est ? EST[h.est.t] : ''}</small>${i ? (b.tipo !== 'salvaje' ? `<div class="bolas">${b.lados[1].equipo.map((q) => (q.ps > 0 ? '🥚' : '▫️')).join('')}</div>` : '') : `<span class="xp"><u style="width:${h.niv >= 100 ? 100 : Math.max(0, Math.min(100, ((h.xp - xpDe(h.niv)) / (xpDe(h.niv + 1) - xpDe(h.niv))) * 100))}%"></u></span>`}`; } }
function vidaEn(i, ps, max) { const k = Math.max(0, ps / max), u = $(`#m${i} .vida u`); if (!u) return; u.style.width = `${k * 100}%`; u.style.background = k > 0.5 ? '#5cb85c' : k > 0.2 ? '#f0b429' : '#d8344f'; if (!i) $('#m0 .n').textContent = `${ps}/${max}`; }
async function linea(s, ms = 850) { const r = $('#registro'); r.textContent = s; const t0 = performance.now(); while (performance.now() - t0 < ms * prisa) { await new Promise((k) => setTimeout(k, 30)); if (golpeA > t0 + 60) break; } }
async function contar(b, ev) {
  for (const e of ev) {
    if (e.t === 'usa') { const m = ATAQUES[e.at]; esc.camaraA('normal'); $('#registro').textContent = e.s; await espera(330); if (m.tipo !== 'comun') tocar(m.tipo); await esc.ataque(e.i, m.tipo, m.pot > 80, !m.pot); } else if (e.t === 'golpe') { if (e.s) $('#registro').textContent = e.s; tocar(e.ef > 1 || e.critico ? 'pafo' : 'paf'); if (!e.i) vibrar(40); vidaEn(e.i, e.ps, e.max); await esc.golpe(e.i, e.arde ? 'brasa' : ATAQUES[e.at]?.tipo ?? 'comun', e.ef > 1 || e.critico); } else if (e.t === 'cura') { if (e.max) vidaEn(e.i, e.ps, e.max); tocar('curar'); await linea(e.s); } else if (e.t === 'estado') { $(`#m${e.i} .e`).textContent = e.est ? EST[e.est] : ''; if (e.s) await linea(e.s); } else if (e.t === 'cae') { tocar('bicho'); $('#registro').textContent = e.s; await esc.cae(e.i); await espera(350); } else if (e.t === 'sale') { await esc.recoge(e.i); marcadores(b); tocar('bicho'); $('#registro').textContent = e.s; await esc.aparece(e.i, activo(b.lados[e.i])); marcadores(b); } else if (e.t === 'caja') { $('#registro').textContent = e.s; await esc.lanzarCaja(e.o, e.n, tocar); } else if (e.s) await linea(e.s);
  }
}
// El jugador elige qué hacer en su turno.
function pideAccion(b) {
  return new Promise((ok) => {
    const a = $('#acciones'), l = b.lados[0], h = activo(l), y = activo(b.lados[1]);
    const acaba = (x) => { a.innerHTML = ''; a.onclick = null; uiCombate = null; ok(x); };
    const raiz = () => { $('#registro').textContent = `¿Qué hace ${nombreDe(h)}?`; a.className = 'raiz'; a.innerHTML = `<button class="ata" data-q="at">⚔️ Atacar</button><button class="caj" data-q="caja" ${b.tipo !== 'salvaje' ? 'disabled' : ''}>📦 Cajas</button><button class="equ" data-q="eq">🥚 Equipo</button>${b.tipo === 'pvp' ? '<button class="hui" data-q="rinde">🏳️ Rendirse</button>' : `<button class="moc" data-q="obj">🎒 Mochila</button>${b.tipo === 'salvaje' ? '<button class="hui" data-q="huir">🏃 Huir</button>' : ''}`}`; a.querySelector('button').focus({ preventScroll: true }); };
    const ataques = () => { a.className = 'ataques'; a.innerHTML = `${h.ats.map((q) => { const m = ATAQUES[q.a], ef = m.pot ? eficacia(m.tipo, ESPECIES[y.id].tipo) : 1; return `<button data-a="${q.a}" ${q.pp ? '' : 'disabled'} style="--c:${TIPOS[m.tipo].c}"><b>${m.n}</b><small>${TIPOS[m.tipo].i} ${m.pot ? `Fuerza ${m.pot}` : 'Apoyo'} · ${q.pp}/${m.pp}${ef > 1 ? ' · ▲ eficaz' : ef < 1 ? ' · ▽ flojo' : ''}</small></button>`; }).join('')}<button data-q="atras" class="atras">Volver</button>`; a.querySelector('button:not([disabled])').focus({ preventScroll: true }); };
    uiCombate = { atras: raiz };
    a.onclick = async (e) => {
      const q = e.target.closest('button'); if (!q || q.disabled) return; tocar('letra');
      if (q.dataset.a) { acaba({ t: 'at', a: q.dataset.a }); return; }
      const k = q.dataset.q;
      if (k === 'at') { if (h.ats.every((u) => !u.pp)) acaba({ t: 'at', a: 'cabezazo' }); else ataques(); } if (k === 'atras') raiz(); if (k === 'huir') acaba({ t: 'huir' }); if (k === 'rinde') acaba({ t: 'rinde' });
      if (k === 'caja') { const c = Object.keys(P.bolsa).filter((o) => OBJETOS[o].caja); if (!c.length) { avisa('No te quedan cajas.'); return; } const i = await elige('¿Qué caja lanzas?', c.map((o) => ({ t: `<span class="ic">${OBJETOS[o].i}</span><span><b>${OBJETOS[o].n}</b> × ${P.bolsa[o]}<br><small>${OBJETOS[o].d}</small></span>`, c: 'hue' })), { clase: 'lista' }); if (i >= 0) { dar(c[i], -1); acaba({ t: 'caja', o: c[i] }); } }
      if (k === 'eq') { const i = await elegirHuevon('¿A quién sacas?', l.equipo, (u) => u.ps > 0 && u !== h); if (i >= 0) acaba({ t: 'cambio', k: i }); }
      if (k === 'obj') { const c = Object.keys(P.bolsa).filter((o) => OBJETOS[o].cura || OBJETOS[o].revive || OBJETOS[o].estado); if (!c.length) { avisa('No llevas nada que cure.'); return; } const i = await elige('Mochila', c.map((o) => ({ t: `<span class="ic">${OBJETOS[o].i}</span><span><b>${OBJETOS[o].n}</b> × ${P.bolsa[o]}<br><small>${OBJETOS[o].d}</small></span>`, c: 'hue' })), { clase: 'lista' }); if (i < 0) return; const j = await elegirHuevon('¿Para quién?', l.equipo, (u) => (OBJETOS[c[i]].revive ? u.ps <= 0 : u.ps > 0)); if (j >= 0) { dar(c[i], -1); acaba({ t: 'obj', o: c[i], k: j }); } }
    };
    raiz();
  });
}
async function repartirXp(b, caido, entrenador, usados) {
  const n = xpPor(caido, entrenador);
  for (const h of P.equipo) { if (h.ps <= 0) continue; const q = usados.has(h) ? n : Math.floor(n * 0.5), antes = h.niv, r = ganarXp(h, q); if (h === activo(b.lados[0])) { marcadores(b); await linea(`${nombreDe(h)} gana ${q} puntos de experiencia.`, 700); } if (r.subidas) { tocar('nivel'); await linea(`¡${nombreDe(h)} sube al nivel ${h.niv}!`, 900); if (h === activo(b.lados[0])) marcadores(b); void antes; } for (const a of r.nuevos) await aprenderAtaque(h, a); }
}
async function aprenderAtaque(h, a) {
  if (h.ats.length < 4) { h.ats.push({ a, pp: ATAQUES[a].pp }); await linea(`¡${nombreDe(h)} aprende ${ATAQUES[a].n}!`); return; }
  const m = ATAQUES[a], k = await elige(`${lim(nombreDe(h))} quiere aprender ${m.n} <small>(${TIPOS[m.tipo].n}${m.pot ? `, fuerza ${m.pot}` : ''})</small>. ¿Qué olvida?`, [...h.ats.map((q) => `${TIPOS[ATAQUES[q.a].tipo].i} ${ATAQUES[q.a].n} <small>${ATAQUES[q.a].pot ? `fuerza ${ATAQUES[q.a].pot}` : 'apoyo'}</small>`), 'No aprender'], { cierra: false });
  if (k < 4) { h.ats[k] = { a, pp: m.pp }; await linea(`¡Uno, dos y… listo! Aprende ${m.n}.`); }
}
// Devuelve 'gana', 'pierde', 'huye' o 'captura'.
async function pelear(b, { listo = 0.5, ent } = {}) {
  const usados = new Set([activo(b.lados[0])]); let r = null;
  if (b.tipo !== 'salvaje') { marcadores(b, true); $('#registro').textContent = `${b.lados[1].nombre} saca a ${nombreDe(activo(b.lados[1]))}.`; tocar('bicho'); $('#m1').hidden = false; await esc.aparece(1, activo(b.lados[1])); } else { tocar('bicho'); esc.camaraA('suyo'); await linea(`¡Un ${ESPECIES[activo(b.lados[1]).id].n} salvaje${activo(b.lados[1]).bri ? ' de un color rarísimo' : ''}!`, 1300); esc.camaraA('normal'); }
  $('#registro').textContent = `¡Adelante, ${nombreDe(activo(b.lados[0]))}!`; tocar('bicho'); $('#m0').hidden = false; await esc.aparece(0, activo(b.lados[0]));
  while (!r) {
    const ac = await pideAccion(b), ev = turno(b, [ac, pensar(b, 1, listo)]); await contar(b, ev); marcadores(b);
    if (ev.some((e) => e.t === 'huida')) { r = 'huye'; break; } if (ev.some((e) => e.t === 'capturado')) { r = 'captura'; break; }
    const [yo, su] = b.lados;
    if (activo(su).ps <= 0) { await repartirXp(b, activo(su), ent, usados); usados.clear(); if (!quedan(su)) { r = quedan(yo) ? 'gana' : 'pierde'; break; } const e2 = []; cambiar(b, 1, su.equipo.findIndex((h) => h.ps > 0), e2); visto(activo(su).id); e2[0].s = `${su.nombre} saca a ${nombreDe(activo(su))}.`; await contar(b, e2); marcadores(b); }
    if (activo(yo).ps <= 0) { if (!quedan(yo)) { r = 'pierde'; break; } const k = await elegirHuevon('¿Quién sale ahora?', yo.equipo, (h) => h.ps > 0, false), e2 = []; cambiar(b, 0, k, e2); await contar(b, e2); marcadores(b); }
    usados.add(activo(yo));
  }
  return r;
}
async function acabarCombate(r) {
  if (r === 'pierde') { ambientar(true, 'pierde'); const m = Math.min(P.dinero, 100 + P.medallas.length * 120); P.dinero -= m; await linea('Te has quedado sin huevones en pie…', 1500); $('#combate').hidden = true; await tapa(0.6, async () => { curar(); esc.volver(); $('#hud').hidden = false; await entrar(...P.bar, 'S', true); }); await di(`Te han traído al bar. La cuenta: ${m} €. El equipo ya está recuperado.`, 'Bar Manolo'); } else await evoluciones();
  $('#combate').hidden = true; $('#hud').hidden = false; if (esc.arena) await tapa(0.3, () => esc.volver()); ambientar(true, musicaZona()); guardar(); panel(); red.enviar('pos', yoRed());
}
async function evoluciones() { for (const h of P.equipo) { const a = evoluciona(h); if (!a || h.ps <= 0) continue; $('#combate').hidden = true; esc.panel = 0; const n = nombreDe(h), de = { ...h }; $('#cine').hidden = false; $('#cine').innerHTML = `<p>¡Anda! ${lim(n)} está cambiando…</p>`; ambientar(true, 'intro'); await esc.evoluciona(z, de, { ...h, id: a }, () => tocar('captura')); evolucionar(h, a); visto(a, true); $('#cine').innerHTML = `<p>¡${lim(n)} ha evolucionado a <b>${ESPECIES[a].n}</b>!</p>`; await espera(2400); $('#cine').hidden = true; } }
async function combateSalvaje(h, leyenda) {
  ocupado = true; paso = null; red.enviar('pos', yoRed()); await rayas(); const b = prepararCombate({ rival: [h], tipo: 'salvaje', nombre: 'El salvaje', musica: leyenda ? 'lider' : 'batalla' }); $('#negro').className = '';
  const r = await pelear(b, { listo: leyenda ? 0.85 : 0.35 });
  if (r === 'captura') { const nuevo = !P.cogidos.includes(h.id); visto(h.id, true); await linea(`¡Toma ya! ${ESPECIES[h.id].n} está en la caja.`, 1300); if (nuevo) { $('#ventana').className = ''; await elige(`${ESPECIES[h.id].n} · N.º ${h.id}`, [{ html: `<div class="alta"><img src="${retrato(h.id, h.bri)}" alt=""><div>${chapa(ESPECIES[h.id].tipo)}<p>${ESPECIES[h.id].txt}</p></div></div>` }, 'Apuntar en la Huevoteca'], { cierra: false }); } if (P.equipo.length < 6) P.equipo.push(h); else { P.almacen.push(h); avisa(`${ESPECIES[h.id].n} va al almacén del bar.`); } }
  await acabarCombate(r); ocupado = false; return r;
}
async function retar(g, dist) {
  ocupado = true; paso = null; tocar('susto'); await esc.exclama(g.id);
  if (dist > 0) { const [i, j] = DIR[g.dir]; g.x0 ??= g.x; g.y0 ??= g.y; const x = g.x + i * dist, y = g.y + j * dist; await esc.andarGente(g.id, x, y, dist * 0.24); g.x = x; g.y = y; P.dir = OPUESTA[g.dir]; }
  await di(g.txt, g.n); if (g.clase === 'jefe') await splash('Don Sartén', 'Jefe de la Banda de la Sartén', '«¡Con cebolla y sin discusión!»', 'brasa');
  const eq = (typeof g.eq === 'function' ? g.eq() : g.eq).map(([id, n]) => crear(id, n));
  await rayas(); const jefe = g.clase === 'jefe' || g.id === 'espumadera', b = prepararCombate({ rival: eq, tipo: 'rival', nombre: g.n, aspectoR: estadoMundo.aspecto(g), musica: jefe || g.n === 'Nando' ? 'lider' : 'batalla' }); $('#negro').className = '';
  const r = await pelear(b, { listo: jefe ? 0.85 : 0.6, ent: true });
  if (r === 'gana') { P.hechos[g.id] = 1; P.dinero += g.premio; ambientar(true, 'gana'); await linea(`¡Has ganado a ${g.n}! Te llevas ${g.premio} €.`, 1700); }
  await acabarCombate(r);
  if (r === 'gana') { await di(g.fin, g.n); if (g.id === 'espumadera') { P.hechos.flotador = 1; tocar('medalla'); await di('Has conseguido el FLOTADOR DE FLAMENCO. Ya puedes cruzar el agua: la Albufera, el Estrecho y las rías.', '🦩 Objeto clave'); } if (g.clase === 'jefe' || g.si) esc.quitar(g.id); if (g.clase === 'jefe') await di('La Banda de la Sartén suelta el Huevo de Colón y sale por la cocina. Solo queda la última audiencia.'); guardar(); }
  ocupado = false;
}
async function splash(n, cargo, frase, tipo, a) {
  const s = $('#splash'); s.style.setProperty('--c', TIPOS[tipo].c); s.innerHTML = `<div><small>${lim(cargo)}</small><h2>${lim(n)}</h2><p>${lim(frase)}</p></div><b>VS</b>`; s.hidden = false; void s.offsetWidth; s.classList.add('ve'); tocar('medalla'); void a;
  await new Promise((ok) => { const t = setTimeout(ok, 5200 * prisa); setTimeout(() => { sigue = () => { clearTimeout(t); sigue = null; ok(); }; s.onclick = () => sigue?.(); }, 900 * prisa); }); sigue = null; s.classList.remove('ve'); await espera(300); s.hidden = true;
}
async function hablarLider(g) {
  const l = LIDERES[g.lider], fin = g.lider === 'moncloa', ya = P.medallas.includes(g.lider);
  if (fin && !hecho('sarten-jefe')) { await di('Antes tienes que apartar a Don Sartén.'); return; }
  if (ya) { await di(l.fin, '', { gesto: true }); if (!await elige(`¿Repetir el combate con ${l.n}?`, ['Sí, otra vez', 'No']) === false) return; }
  await splash(l.n, l.cargo, l.frase, l.tipo); await rayas();
  const eq = l.eq.map(([n, v]) => crear(porNombre(n), v)), b = prepararCombate({ rival: eq, tipo: 'lider', nombre: l.n, aspectoR: estadoMundo.aspecto(g), musica: 'lider' }); $('#negro').className = '';
  const r = await pelear(b, { listo: 0.9, ent: true });
  if (r === 'gana') { ambientar(true, 'gana'); await linea(`¡Has ganado a ${l.n}!`, 1500); }
  await acabarCombate(r); if (r !== 'gana') return;
  await di(l.fin, '', { gesto: true });
  if (!ya) { P.medallas.push(g.lider); const pr = 800 + P.medallas.length * 500; P.dinero += pr; dar(P.medallas.length < 4 ? 'mudanza' : 'fuerte', 5); dar('bombon', 1); await medalla(l, pr); panel(); guardar(); if (P.medallas.length === 1) await di('Con una medalla ya puedes coger la A-6 hacia Ávila, al oeste de Madrid.', 'Nando, por WhatsApp'); if (P.medallas.length === 4) await di('¡Cuatro! Te abren la A-3 a Valencia y la A-2 a Zaragoza. Dicen que la Banda está liándola en la playa.', 'Nando, por WhatsApp'); if (P.medallas.length === 5) await di('La A-4 a Sevilla está abierta. Lleva agua.', 'Nando, por WhatsApp'); if (P.medallas.length === 6) await di('Sube a León y sigue hasta Galicia. En Ribadeo se acaba la carretera: harás falta flotador.', 'Nando, por WhatsApp'); if (P.medallas.length === 8) await di('¡OCHO! La Moncloa te espera en Madrid. Y ojo: han visto a Don Sartén entrando por la cocina.', 'Nando, por WhatsApp'); if (fin) await finalAventura(); }
}
async function medalla(l, pr) { tocar('medalla'); const s = $('#splash'); s.style.setProperty('--c', '#e6b445'); s.innerHTML = `<div class="med"><i>🏅</i><h2>${l.medalla}</h2><p>+${pr} € · 5 cajas · 1 bombón de nivel</p></div>`; s.hidden = false; void s.offsetWidth; s.classList.add('ve'); await espera(1200); await new Promise((ok) => { sigue = () => { sigue = null; ok(); }; s.onclick = () => sigue?.(); setTimeout(() => sigue?.(), 5000 * prisa); }); s.classList.remove('ve'); await espera(250); s.hidden = true; }
async function legendario() {
  const l = z.leyenda; ocupado = true; ambientar(true, 'intro'); $('#cine').hidden = false; $('#cine').innerHTML = `<p>${ESPECIES[l.id].txt}</p>`; tocar('pafo'); vibrar([80, 60, 160]);
  const m = esc.ley, s = m.scale.x; esc.cineMundo = true; const c0 = esc.camara.position.clone(), p = m.position; await esc.anima(3.2, (k) => { const e = k * k * (3 - 2 * k); esc.camara.position.set(c0.x + (p.x + 2.4 - c0.x) * e, c0.y + (2.2 - c0.y) * e, c0.z + (p.z + 6 - c0.z) * e); esc.camara.lookAt(p.x, 1.4, p.z); m.scale.setScalar(s * (1 + Math.sin(k * 26) * 0.03)); }); await espera(900); $('#cine').hidden = true; esc.cineMundo = false;
  const r = await combateSalvaje(crear(l.id, l.niv), true); if (r === 'captura' || r === 'gana') { if (r === 'captura') { P.hechos[`ley-${z.id}`] = 1; if (esc.ley) { esc.mundo.remove(esc.ley); esc.ley = null; } } else await di('El legendario se ha retirado a descansar. Volverá a estar aquí: puedes intentarlo otra vez.'); guardar(); }
}

// ————— Cinemáticas —————
const huevoDeColon = () => { const g = new T.Group(), h = malla(new T.SphereGeometry(0.62, 32, 22), '#f4cf5a', 0, 0.82, 0, { metalness: 0.75, roughness: 0.18, emissive: '#6a4a08' }); h.scale.set(0.86, 1.15, 0.86); g.add(h); return g; };
const texto = async (s, ms = 3300) => { $('#cine').hidden = false; $('#cine').innerHTML = `<p>${lim(s)}</p><button id="salta">Saltar ▸</button>`; $('#salta').onclick = (e) => { e.stopPropagation(); saltar = true; }; const t0 = performance.now(); while (performance.now() - t0 < ms * prisa && !saltar) { await new Promise((k) => setTimeout(k, 40)); if (golpeA > t0 + 250) break; } };
let saltar = false;
async function introduccion() {
  saltar = false; ambientar(true, 'intro'); esc.montarArena(zona('madrid')); esc.camaraA('centro'); esc.cam.p.set(0, 2.4, 9); esc.camV.p.set(0, 7, 20); esc.primera = false;
  const ped = fundir(juntar(tubo(0.9, 1.05, 0.3, '#d9cfbd', 0, 0.15, 0), tubo(0.62, 0.7, 0.9, '#efe6d2', 0, 0.75, 0), tubo(0.8, 0.72, 0.16, '#d9cfbd', 0, 1.28, 0))), huevo = huevoDeColon(); huevo.position.y = 1.2; esc.arena.add(ped, huevo); esc.extras = [];
  const sale = (a, x, zz, r) => { const m = muneco(a); m.position.set(x, 0, zz); m.rotation.y = r; esc.arena.add(m); esc.extras.push(m); return m; };
  const va = (m, x, zz, s) => { const a = m.position.x, b = m.position.z; m.rotation.y = Math.atan2(x - a, zz - b); m.userData.va = 1; return esc.anima(s, (k) => { m.position.x = a + (x - a) * k; m.position.z = b + (zz - b) * k; if (k === 1) m.userData.va = 0; }); };
  await texto('Cuenta la historia que Colón puso un huevo de pie. Lo que no cuenta es que el huevo se quedó de pie él solo.', 4600);
  if (!saltar) { for (const [k, id] of [[0, 1], [1, 4], [2, 7], [3, porNombre('Miaulín')], [4, porNombre('Cantín')]]) { const h = huevon(id), a = -1.1 + k * 0.55; h.position.set(Math.sin(a) * 3.4, 0, Math.cos(a) * 2.2 - 0.4); h.rotation.y = a * 0.4; esc.arena.add(h); esc.extras.push(h); esc.particulas(h.position.x, 0.6, h.position.z, '#ffe04a', 12); tocar('bicho'); await espera(260); } await texto('De él salieron los huevones. Hoy viven por toda España: en las eras, en las rías y debajo de más de una sartén.', 4600); }
  if (!saltar) { ambientar(true, 'apagon'); for (const h of esc.extras.splice(0)) esc.arena.remove(h); const j = sale(estadoMundo.aspecto({ id: 'j', clase: 'jefe' }), 8, -1.5, -1.5), q = sale(estadoMundo.aspecto({ id: 'b1', clase: 'banda' }), 9, 0.6, -1.5); esc.cam.p.set(-2.4, 1.7, 5.6); va(q, 2.2, 1.2, 1.7); await va(j, 1.35, 0.7, 1.7); await texto('Hasta anoche. La Banda de la Sartén ha robado el Huevo de Colón para hacer la tortilla más grande del mundo.', 3600); tocar('traga'); esc.particulas(0, 1.9, 0, '#ffe04a', 24, 3); await esc.anima(0.5, (k) => { huevo.position.set(k * 1.35, 1.2 + Math.sin(k * 3.1) * 0.9 + k * 0.7, k * 0.7); huevo.scale.setScalar(1 - k * 0.35); }); esc.anima(1.6, () => huevo.position.set(j.position.x, 1.9, j.position.z)); va(q, 10, 1.6, 1.6); await va(j, 9, 0.2, 1.6); await texto('Se la van a comer con cebolla. Y ni siquiera han preguntado.', 3000); }
  $('#cine').hidden = true; esc.extras = null; saltar = false;
}
async function finalAventura() {
  ocupado = true; saltar = false; P.hechos.fin = 1; guardar(); ambientar(true, 'gana'); $('#hud').hidden = true; esc.montarArena(zona('madrid')); esc.puesto = [[-2.5, 1.7], [2.5, -1.7]]; esc.cam.p.set(0, 2.6, 10); esc.camV.p.set(0, 9, 22); esc.primera = false; esc.extras = [];
  const yo = muneco(P.aspecto); yo.position.set(0, 0, 0.8); yo.userData.saludo = 5; esc.arena.add(yo); esc.extras.push(yo);
  P.equipo.forEach((h, k) => { const m = huevon(h.id, h.bri), a = (k - (P.equipo.length - 1) / 2) * 0.62; m.position.set(Math.sin(a) * 4, 0, Math.cos(a) * 2.6 - 1.6); m.rotation.y = a * 0.3; esc.arena.add(m); esc.extras.push(m); });
  const gente = [NANDO, YEMA, ...Object.keys(LIDERES).map((l) => estadoMundo.aspecto({ id: l, clase: 'lider', lider: l }))]; gente.forEach((a, k) => { const m = muneco(a, true); m.position.set((k - (gente.length - 1) / 2) * 1.35, 0, -4.4 - Math.abs(k - 5) * 0.12); m.userData.saludo = k % 3; esc.arena.add(m); esc.extras.push(m); });
  const c = setInterval(() => { if (esc.arena) esc.particulas((Math.random() - 0.5) * 9, 3.6, -1, ['#ffe04a', '#d8344f', '#2f9e5b', '#2f86d6'][Math.floor(Math.random() * 4)], 14, 3); }, 480);
  for (const s of ['Con ocho medallas y la de la Moncloa, el Huevo de Colón vuelve a su sitio. De pie, claro.', 'La Banda de la Sartén ha abierto un bar. Ponen dos tortillas: una con cebolla y otra sin. Nadie ha vuelto a discutir.', `Y en toda España se habla de ${P.nombre}, de su equipo y de su puntería con las cajas.`, 'Pero el Huevo de Colón ha empezado a moverse… Dicen que han visto algo dorado en Tres Cantos. Y el ferri a Tenerife ya admite pasajeros.', 'HUEVÓN · Gracias por jugar']) { await texto(s, 4800); if (saltar) break; }
  clearInterval(c); $('#cine').hidden = true; saltar = false; await tapa(0.6, async () => { esc.volver(); $('#hud').hidden = false; curar(); await entrar('madrid', 20, 17, 'S', true); }); ocupado = false;
}

// ————— Menú —————
async function menu() {
  if (ocupado || paso) return; ocupado = true; red.enviar('pos', yoRed());
  for (;;) {
    const k = await elige(lim(P.nombre), ['🥚 Equipo', '🎒 Mochila', `📖 Huevoteca <small>${P.cogidos.length}/${ESPECIES.length - 1}</small>`, '🗺️ Mapa', `🏅 Medallas <small>${P.medallas.length}/9</small>`, `👥 Jugar con amigos${red.conectado ? ` <small>${red.codigo}</small>` : ''}`, '❓ Cómo se juega', `${suenaCosa.musica ? '🔊' : '🔇'} Música`, `${suenaCosa.efectos ? '🔔' : '🔕'} Efectos`, '💾 Guardar', '🏠 Salir a Sobremesa']);
    if (k < 0) break; if (k === 0) await verEquipo(); if (k === 1) await mochila(); if (k === 2) await huevoteca(); if (k === 3) await mapa(); if (k === 4) await medallas(); if (k === 5) await amigos(); if (k === 6) await ayuda(); if (k === 7) alternar('musica'); if (k === 8) alternar('efectos'); if (k === 9) { guardar(); avisa('Partida guardada en este navegador.'); break; } if (k === 10) { guardar(); location.href = './'; return; }
  }
  ocupado = false; panel();
}
const detalle = (h) => { const e = ESPECIES[h.id]; return `<div class="alta"><img src="${retrato(h.id, h.bri)}" alt=""><div>${chapa(e.tipo)} <small>N.º ${e.id} · Nv. ${h.niv}</small><p>${e.txt}</p><table>${ESTADISTICAS.map((n, k) => `<tr><td>${n}</td><td>${k ? stat(h, k) : `${h.ps}/${stat(h, 0)}`}</td><td><span class="vida"><u style="width:${Math.min(100, e.base[k] / 1.8)}%;background:${TIPOS[e.tipo].c}"></u></span></td></tr>`).join('')}</table><small>${h.ats.map((a) => `${TIPOS[ATAQUES[a.a].tipo].i} ${ATAQUES[a.a].n} ${a.pp}/${ATAQUES[a.a].pp}`).join(' · ')}</small><br><small>${e.evo ? `Evoluciona al nivel ${e.evo.niv}` : 'No evoluciona más'} · Faltan ${Math.max(0, xpDe(h.niv + 1) - h.xp)} de experiencia</small></div></div>`; };
async function verEquipo() { for (;;) { const i = await elegirHuevon('Tu equipo'); if (i < 0) return; const h = P.equipo[i], k = await elige(lim(nombreDe(h)), [{ html: detalle(h) }, { t: '⬆️ Poner el primero', no: !i }, '✏️ Cambiar el nombre']); if (k === 1) { P.equipo.splice(i, 1); P.equipo.unshift(h); } if (k === 2) { const n = await pregunta('Nuevo nombre', nombreDe(h), 12); if (n !== null) h.mote = n || undefined; } } }
function pregunta(titulo, valor = '', max = 12) { return new Promise((ok) => { const c = $('#ventana'); c.hidden = false; c.className = ''; c.innerHTML = `<form class="caja"><header><h2>${titulo}</h2></header><input maxlength="${max}" value="${lim(valor)}" aria-label="${titulo}"><div class="ops"><button>Aceptar</button><button type="button" data-no>Cancelar</button></div></form>`; const f = c.querySelector('form'), fin = (v) => { c.hidden = true; ok(v); }; f.onsubmit = (e) => { e.preventDefault(); fin(f.querySelector('input').value.trim()); }; f.querySelector('[data-no]').onclick = () => fin(null); f.querySelector('input').focus(); }); }
async function mochila() { for (;;) { const l = Object.keys(P.bolsa); if (!l.length) { await di('La mochila está vacía.'); return; } const k = await elige('Mochila', [...l.map((o) => ({ t: `<span class="ic">${OBJETOS[o].i}</span><span><b>${OBJETOS[o].n}</b> × ${P.bolsa[o]}<br><small>${OBJETOS[o].d}</small></span>`, c: 'hue', no: !!OBJETOS[o].caja })), ...(hecho('flotador') ? [{ t: '<span class="ic">🦩</span><span><b>Flotador de flamenco</b><br><small>Para cruzar el agua.</small></span>', c: 'hue', no: true }] : [])], { clase: 'lista' }); if (k < 0) return; const o = l[k], x = OBJETOS[o]; if (x.repele) { P.repele = x.repele; dar(o, -1); avisa('Hueles fuerte. Nadie se acercará en un rato.'); continue; } const i = await elegirHuevon('¿Para quién?', P.equipo, (h) => (x.revive ? h.ps <= 0 : x.nivel ? h.niv < 100 : h.ps > 0)); if (i < 0) continue; const h = P.equipo[i]; if (x.nivel) { const r = ganarXp(h, xpDe(h.niv + 1) - h.xp); dar(o, -1); tocar('nivel'); avisa(`${nombreDe(h)} sube al nivel ${h.niv}.`); for (const a of r.nuevos) await aprenderAtaque(h, a); if (evoluciona(h) && h.ps > 0) { $('#hud').hidden = true; await evoluciones(); await tapa(0.3, () => esc.volver()); $('#hud').hidden = false; ambientar(true, musicaZona()); } } else if (usarObjeto(h, o)) { dar(o, -1); tocar('curar'); avisa(`${nombreDe(h)} se encuentra mejor.`); } else avisa('No le hace falta.'); } }
async function huevoteca() { let t = 'todos'; for (;;) { const l = ESPECIES.slice(1).filter((e) => t === 'todos' || e.tipo === t), k = await elige(`Huevoteca <small>${P.cogidos.length} capturados · ${P.vistos.length} vistos</small>`, [{ html: `<nav>${['todos', ...LISTA_TIPOS].map((q, i) => `<button data-k="${1000 + i}" class="${q === t ? 'si' : ''}">${q === 'todos' ? 'Todos' : `${TIPOS[q].i} ${TIPOS[q].n}`}</button>`).join('')}</nav>` }, ...l.map((e) => { const v = P.vistos.includes(e.id), c = P.cogidos.includes(e.id); return { html: `<button class="cromo ${c ? '' : v ? 'visto' : 'nada'}" data-k="${e.id}" ${v ? '' : 'disabled'}>${v ? `<img src="${retrato(e.id)}" alt="">` : '<i>?</i>'}<small>${e.id}. ${v ? e.n : '???'}</small></button>` }; })], { clase: 'dex' }); if (k < 0) return; if (k >= 1000) { t = ['todos', ...LISTA_TIPOS][k - 1000]; continue; } const e = ESPECIES[k], donde = Object.keys(ZONAS).filter((q) => zona(q).salvajes?.some(([i]) => i === k) || zona(q).enAgua?.some(([i]) => i === k)).map((q) => ZONAS[q].n); await elige(`${e.n} <small>N.º ${e.id}</small>`, [{ html: `<div class="alta"><img src="${retrato(k)}" alt=""><div>${chapa(e.tipo)}<p>${P.cogidos.includes(k) ? e.txt : 'Lo has visto, pero aún no lo has metido en una caja.'}</p><small>${e.leyenda ? 'Legendario. Solo hay uno.' : donde.length ? `Vive en: ${donde.join(', ')}` : 'No se deja ver en libertad: hay que hacerlo evolucionar.'}</small></div></div>` }, 'Volver']); } }
async function mapa() { const l = Object.entries(ZONAS), lin = l.flatMap(([a, q]) => Object.values(q.sal).filter(([b]) => a < b).map(([b, , r]) => `<line x1="${q.x}" y1="${q.y}" x2="${ZONAS[b].x}" y2="${ZONAS[b].y}" class="${r && r > P.medallas.length ? 'no' : ''}"/>`)); const c = ZONAS[P.zona] ?? ZONAS[z.ciudad === 'moncloa' ? 'madrid' : z.ciudad], am = red.conectado ? [...red.gente.values()].map((g) => { const q = ZONAS[g.z] ?? ZONAS[g.z.slice(4)] ?? ZONAS.madrid; return `<text x="${q.x}" y="${q.y - 2.4}" class="am">${lim(g.n)}</text>`; }).join('') : ''; await elige('España', [{ html: `<svg viewBox="3 1 94 92" role="img" aria-label="Mapa"><path d="M7 14 13 7 24 6 38 9 55 10 61 12 74 19 92 21 93 26 85 32 78 40 75 47 79 54 74 62 68 71 52 77 40 79 34 84 28 79 23 74 25 62 22 52 26 44 24 34 26 24 10 23Z"/><rect x="5" y="80" width="15" height="11" rx="2" class="isla"/>${lin.join('')}${l.map(([k, q]) => `<g class="${q.tipo} ${P.visitadas.includes(k) ? 'ya' : ''}"><circle cx="${q.x}" cy="${q.y}" r="${q.tipo === 'ciudad' ? 1.5 : 0.7}"/>${q.tipo === 'ciudad' || ['teide', 'atapuerca', 'donana', 'albufera'].includes(k) ? `<text x="${q.x + 2}" y="${q.y + (k === 'trescantos' ? -0.6 : 0.8)}">${q.n}${P.medallas.includes(k) ? ' 🏅' : ''}</text>` : ''}</g>`).join('')}<circle cx="${c.x}" cy="${c.y}" r="2.4" class="yo"/>${am}</svg><p class="nota">Las líneas a trazos piden más medallas. ${objetivo()}</p>` }], { clase: 'mapa' }); }
function objetivo() { const n = P.medallas.length; if (hecho('fin')) return 'Te quedan los legendarios y completar la Huevoteca.'; if (n >= 8) return 'Siguiente parada: la Moncloa, en Madrid.'; const s = GIMNASIOS.find((g) => !P.medallas.includes(g)); return `Siguiente parada: el gimnasio de ${ZONAS[s].n}${n === 6 && !hecho('flotador') ? ' (y consigue el flotador en Valencia)' : ''}.`; }
const medallas = () => elige('Medallas', [...GIMNASIOS, 'moncloa'].map((g) => ({ html: `<div class="mda ${P.medallas.includes(g) ? 'si' : ''}"><i>${P.medallas.includes(g) ? '🏅' : '⚪'}</i><span><b>${LIDERES[g].medalla}</b><br><small>${P.medallas.includes(g) || P.visitadas.includes(g) || g === 'moncloa' ? LIDERES[g].n : '???'} · ${ZONAS[g]?.n ?? 'Gimnasio final, Madrid'}</small></span></div>` })), { clase: 'lista' });
const ayuda = () => elige('Cómo se juega', [{ html: '<div class="ayuda"><p><b>Moverte:</b> flechas o WASD, o arrastra el dedo por la pantalla. <b>Mayús</b> o el botón 🏃 para correr.</p><p><b>Hablar y aceptar:</b> Espacio, Intro o el botón A. <b>Menú:</b> M, Escape o ☰.</p><p><b>Capturar:</b> entra en la hierba alta, cansa al huevón y lánzale una caja. Si está quemado, con calambres o de siesta, mejor.</p><p><b>Tipos:</b> Brasa gana a Huerta y Chispa. Marea, a Brasa y Roca. Huerta, a Marea y Roca. Chispa, a Marea y Huerta. Roca, a Brasa y Chispa.</p><p><b>Bar:</b> cura al equipo gratis y guarda los huevones que no te caben. <b>Metro:</b> te lleva a las ciudades que ya has pisado.</p><p><b>Con amigos:</b> menú → Jugar con amigos. Acércate a alguien y pulsa A para combatir o intercambiar.</p></div>' }]);

// ————— Amigos —————
const enlace = () => `${location.origin}${location.pathname}#${red.codigo}`;
async function amigos() {
  if (!red.conectado) { const k = await elige('Jugar con amigos', [{ html: '<p class="nota">Cada uno sigue su propia aventura, pero os veis por el mapa, habláis, combatís y cambiáis huevones.</p>' }, '🏕️ Abrir mi mundo y sacar un código', '🔑 Entrar con un código']); if (k === 1) { red.abrir(); await espera(1200); } else if (k === 2) { const c = await pregunta('Código de cinco letras', '', 5); if (c && limpiarCodigo(c).length === 5) red.unirse(c); return; } else return; }
  const l = [...red.gente.values()], k = await elige(`Código: ${red.codigo}`, [{ html: `<p class="nota">Pasa este enlace a tus amigos:<br><b>${lim(enlace())}</b></p>` }, '📋 Copiar enlace', '💬 Escribir en el chat', '🚪 Salir del grupo', { html: `<p class="nota">${l.length ? l.map((g) => `${lim(g.n)} · ${lim(ZONAS[g.z]?.n ?? 'En un gimnasio')}`).join('<br>') : 'Todavía no hay nadie más.'}</p>` }, ...l.filter((g) => ZONAS[g.z] && P.visitadas.includes(g.z)).map((g) => ({ html: `<button data-k="${100 + l.indexOf(g)}">🚇 Ir con ${lim(g.n)}</button>` }))]);
  if (k === 1) { try { await navigator.clipboard.writeText(enlace()); avisa('Enlace copiado.'); } catch { avisa(enlace()); } } if (k === 2) await escribir(); if (k === 3) { red.salir(); esc.companeros([]); avisa('Has salido del grupo.'); } if (k >= 100) { const g = l[k - 100], q = zona(g.z), m = Object.keys(q.puertas).find((u) => q.puertas[u] === 'metro'); cerrarVentana?.(); if (m) { const [x, y] = m.split(',').map(Number); await entrar(g.z, x, y + 1, 'S'); } else avisa('Está en ruta: ve a la ciudad más cercana.'); }
}
async function escribir() { const s = await pregunta('Mensaje para el grupo', '', 90); if (s) { red.enviar('chat', { s }); charla(P.nombre, s); } }
function charla(n, s) { const c = $('#charla'), p = document.createElement('p'); p.innerHTML = `<b>${lim(n)}</b> ${lim(String(s).slice(0, 90))}`; c.append(p); while (c.children.length > 5) c.firstChild.remove(); setTimeout(() => p.remove(), 11000); tocar('letra'); }
// Comprueba lo que llega de fuera antes de usarlo.
function sano(h) { if (!h || !ESPECIES[h.id] || !Number.isInteger(h.id) || h.id < 1) return null; const n = Math.max(1, Math.min(100, Math.floor(Number(h.niv)) || 1)), r = { id: h.id, niv: n, xp: Math.max(xpDe(n), Math.min(xpDe(n + 1) - 1, Number(h.xp) || 0)), iv: [0, 1, 2, 3, 4].map((k) => Math.max(0, Math.min(31, Math.floor(Number(h.iv?.[k])) || 0))), ats: (Array.isArray(h.ats) ? h.ats : []).filter((a) => ATAQUES[a?.a]).slice(0, 4).map((a) => ({ a: a.a, pp: ATAQUES[a.a].pp })), est: null, bri: !!h.bri }; if (h.mote) r.mote = String(h.mote).slice(0, 12); if (!r.ats.length) r.ats = [{ a: 'cabezazo', pp: 35 }]; r.ps = stat(r, 0); return r; }
const limpio = (l) => (Array.isArray(l) ? l : []).slice(0, 6).map(sano).filter(Boolean);
let trato = null, duelo = null;
async function conAmigo(g) { ocupado = true; const k = await elige(lim(g.n), ['⚔️ Retar a un combate', '🔄 Intercambiar huevones', '💬 Escribir']); if (k === 0) { red.enviar('reto', { eq: P.equipo }, g.id); avisa(`Has retado a ${g.n}.`); trato = { t: 'reto', con: g.id }; } if (k === 1) { const i = await elegirHuevon('¿Cuál ofreces?', P.equipo, () => P.equipo.length > 1); if (i >= 0) { trato = { t: 'trato', con: g.id, i, h: P.equipo[i] }; red.enviar('trato', { h: P.equipo[i] }, g.id); avisa('Oferta enviada.'); } } if (k === 2) await escribir(); ocupado = false; }
async function alMensaje(m) {
  const g = red.gente.get(m.de), n = g?.n ?? m.d?.n ?? '¿?';
  if (m.t === 'entra') { avisa(`${n} se une a la aventura.`); panel(); return; } if (m.t === 'sale') { avisa(`${n} se ha ido.`); if (duelo?.con === m.de) duelo.corta(); panel(); return; }
  if (m.t === 'chat') { charla(n, m.d?.s ?? ''); return; }
  if (m.t === 'accion' || m.t === 'eventos' || m.t === 'finduelo') { if (duelo?.con === m.de) duelo.llega(m); return; }
  if (m.t === 'no') { if (trato?.con === m.de) { trato = null; avisa(`${n} dice que ahora no.`); } return; }
  if (m.t === 'reto' || m.t === 'trato') { if (ocupado) { red.enviar('no', {}, m.de); return; } ocupado = true; tocar('susto');
    if (m.t === 'reto') { const eq = limpio(m.d?.eq), k = eq.length ? await elige(`${lim(n)} te reta a un combate`, ['⚔️ Acepto', 'Ahora no']) : -1; if (k === 0) { red.enviar('acepta', { eq: P.equipo }, m.de); await combatirAmigo(m.de, n, g, eq, false); } else red.enviar('no', {}, m.de); } else { const h = sano(m.d?.h); if (!h) { ocupado = false; return; } const k = await elige(`${lim(n)} te ofrece`, [{ html: detalle(h) }, '🔄 Elegir qué le doy', 'No, gracias']); const i = k === 1 ? await elegirHuevon('¿Cuál das a cambio?', P.equipo, () => P.equipo.length > 1) : -1; if (i >= 0) { trato = { t: 'doy', con: m.de, h: P.equipo[i], pide: h }; red.enviar('tratoR', { h: P.equipo[i] }, m.de); avisa('Esperando a que confirme…'); } else red.enviar('no', {}, m.de); }
    ocupado = false; return; }
  if (m.t === 'acepta' && trato?.t === 'reto' && trato.con === m.de) { trato = null; const eq = limpio(m.d?.eq); if (!eq.length) return; while (paso) await espera(50); ocupado = true; cerrarVentana?.(); await combatirAmigo(m.de, n, g, eq, true); ocupado = false; return; }
  const cambio = async (mio, suyo) => { const i = P.equipo.indexOf(mio); if (i < 0) return; P.equipo[i] = suyo; visto(suyo.id, true); trato = null; tocar('captura'); guardar(); await elige(`¡${lim(nombreDe(suyo))} es tuyo!`, [{ html: detalle(suyo) }, 'Bienvenido al equipo']); };
  if (m.t === 'tratoR' && trato?.t === 'trato' && trato.con === m.de) { const h = sano(m.d?.h); if (!h) return; ocupado = true; const k = await elige(`${lim(n)} te da a cambio de ${lim(nombreDe(trato.h))}`, [{ html: detalle(h) }, '✅ Trato hecho', 'No me convence']); if (k === 1) { red.enviar('tratoOk', {}, m.de); await cambio(trato.h, h); } else { red.enviar('no', {}, m.de); trato = null; } ocupado = false; return; }
  if (m.t === 'tratoOk' && trato?.t === 'doy' && trato.con === m.de) { const o = ocupado; ocupado = true; await cambio(trato.h, trato.pide); ocupado = o; }
}
// Combate entre amigos: quien reta hace las cuentas y el otro las ve del revés.
async function combatirAmigo(con, nombre, g, eq, juez) {
  const mio = limpio(P.equipo), reales = P.equipo; let buzon = [], avisaB = null, cortado = false;
  duelo = { con, llega: (m) => { buzon.push(m); avisaB?.(); }, corta: () => { cortado = true; avisaB?.(); } };
  const recibe = async (t) => { for (;;) { const i = buzon.findIndex((m) => m.t === t || m.t === 'finduelo'); if (i >= 0) return buzon.splice(i, 1)[0]; if (cortado) return null; await new Promise((ok) => { avisaB = ok; }); } };
  await rayas(); P.equipo = mio; const b = prepararCombate({ rival: eq, tipo: 'pvp', nombre, aspectoR: limpiarAspecto(g?.a), musica: 'lider' }); $('#negro').className = ''; P.equipo = reales;
  $('#m1').hidden = false; await esc.aparece(1, activo(b.lados[1])); $('#m0').hidden = false; await esc.aparece(0, activo(b.lados[0])); marcadores(b); let gana = null;
  const foto = () => b.lados.map((l) => ({ act: l.act, mod: l.mod, eq: l.equipo.map((h) => ({ ps: h.ps, est: h.est, pp: h.ats.map((a) => a.pp) })) }));
  const aplica = (f) => [f[1], f[0]].forEach((l, i) => { const m = b.lados[i]; m.act = l.act; m.mod = l.mod; l.eq.forEach((h, k) => { m.equipo[k].ps = h.ps; m.equipo[k].est = h.est ?? null; h.pp.forEach((p, j) => { m.equipo[k].ats[j].pp = p; }); }); });
  while (gana === null) {
    const ac = await pideAccion(b); if (cortado) break;
    if (ac.t === 'rinde') { red.enviar('finduelo', {}, con); gana = false; break; }
    $('#registro').textContent = `Esperando a ${nombre}…`;
    let ev, f;
    if (juez) { const m = await recibe('accion'); if (!m) break; if (m.t === 'finduelo') { gana = true; break; } const s = activo(b.lados[1]), q = m.d ?? {}, su = q.t === 'cambio' && b.lados[1].equipo[q.k]?.ps > 0 ? { t: 'cambio', k: q.k } : { t: 'at', a: s.ats.some((u) => u.a === q.a && u.pp > 0) ? q.a : 'cabezazo' }; const antes = b.lados.map((l) => l.act); ev = turno(b, [ac, su]); for (const i of [0, 1]) if (activo(b.lados[i]).ps <= 0 && quedan(b.lados[i])) cambiar(b, i, b.lados[i].equipo.findIndex((h) => h.ps > 0), ev); f = foto(); void antes; red.enviar('eventos', { ev: ev.map((e) => ({ ...e, i: e.i == null ? null : 1 - e.i })), f }, con); } else { red.enviar('accion', ac, con); const m = await recibe('eventos'); if (!m) break; if (m.t === 'finduelo') { gana = true; break; } ev = m.d.ev; aplica(m.d.f); }
    // al contarlo, cada salida enseña al que toca
    const fin = b.lados.map((l) => l.act); for (const i of [0, 1]) { const s = ev.filter((e) => e.t === 'sale' && e.i === i); if (s.length) b.lados[i].act = b.lados[i].act; }
    for (const e of ev) { if (e.t === 'sale') b.lados[e.i].act = e.act; await contar(b, [e]); } b.lados.forEach((l, i) => { l.act = fin[i]; }); marcadores(b);
    if (!quedan(b.lados[0])) gana = false; else if (!quedan(b.lados[1])) gana = true;
  }
  duelo = null; ambientar(true, gana ? 'gana' : 'pierde'); await linea(gana === null ? `${nombre} se ha desconectado.` : gana ? `¡Has ganado a ${nombre}!` : `${nombre} gana el combate. Tu equipo está bien: era amistoso.`, 2400);
  $('#combate').hidden = true; $('#hud').hidden = false; await tapa(0.3, () => esc.volver()); ambientar(true, musicaZona());
}

// ————— Arranque —————
async function empezar(p) {
  P = p; $('#titulo').hidden = true; prepararZonas();
  if (!P.equipo.length) {
    ocupado = true; $('#hud').hidden = true; await introduccion();
    await tapa(0.4, async () => { esc.volver(); $('#hud').hidden = false; await entrar('trescantos', 8, 25, 'S', true); });
    await di(`¡${P.nombre}! Menos mal. Soy la profesora Yema. Llevo treinta años estudiando huevones y nunca había visto un robo así.`, 'Profesora Yema'); await di('Para recuperar el Huevo de Colón hay que entrar en la Moncloa, y para eso hacen falta las ocho medallas de España.', 'Profesora Yema'); await di('No vas a ir con las manos vacías. Elige a tu primer huevón.', 'Profesora Yema');
    for (;;) { const k = await elige('Elige a tu primer huevón', INICIALES.map((i) => ({ t: `<img src="${retrato(i)}" alt=""><b>${ESPECIES[i].n}</b>${chapa(ESPECIES[i].tipo)}<small>${ESPECIES[i].txt}</small>`, c: 'ini' })), { cierra: false, clase: 'iniciales' }); if (await elige(`¿Te llevas a ${ESPECIES[INICIALES[k]].n}?`, ['¡Sí!', 'Déjame pensar']) === 0) { P.inicial = INICIALES[k]; const h = crear(P.inicial, 5); P.equipo.push(h); visto(h.id, true); tocar('captura'); break; } }
    guardar(); panel(); await di(`${ESPECIES[P.inicial].n} se va contigo. Toma también ocho cajas de cartón: se lanzan a los huevones salvajes. ¡Apunta bien!`, 'Profesora Yema'); await di('Sal por el sur, coge la M-607 y llega a Madrid. El primer gimnasio está en Alcalá de Henares, por la A-2.', 'Profesora Yema');
  } else await entrar(P.zona, P.x, P.y, P.dir, true);
  $('#hud').hidden = false; ocupado = false; panel(); const c = limpiarCodigo(location.hash.slice(1)); if (c.length === 5) red.unirse(c);
}
function titulo() {
  const p = leerPartida(); let a = p?.aspecto ?? aspectoAlAzar(0); const n = p?.nombre ?? (() => { try { return localStorage.getItem('sobremesa.nombre') ?? ''; } catch { return ''; } })();
  const t = $('#titulo'); t.hidden = false; esc.montarArena(zona('valencia')); esc.cam.p.set(0, 1.9, 7.6); esc.cam.m.set(0, 1.35, 0); esc.primera = true; esc.extras = [];
  const reparto = () => { for (const m of esc.extras) esc.arena.remove(m); esc.extras = []; [[1, -2.5, 0.4, 0.35], [4, 2.45, 0.4, -0.35], [7, -1.35, 1.3, 0.2], [porNombre('Encinarca'), -4.4, -1.6, 0.4], [porNombre('Levantrón'), 4.4, -1.6, -0.4]].forEach(([id, x, y, r]) => { const m = huevon(id); m.position.set(x, 0, y); m.rotation.y = r; esc.arena.add(m); esc.extras.push(m); }); const m = muneco(a); m.position.set(0.35, 0, 0.6); m.userData.saludo = 2; esc.arena.add(m); esc.extras.push(m); }; reparto();
  t.innerHTML = `<h1>Huevón</h1><p>Una aventura por España con ${ESPECIES.length - 1} huevones, ocho medallas y muchas cajas</p>${p ? `<button class="oro" data-q="sigue">Continuar · ${lim(p.nombre)}, ${p.medallas.length} 🏅</button>` : ''}<form><input id="n" maxlength="14" placeholder="Tu nombre" value="${lim(n)}" aria-label="Tu nombre"><button type="button" data-q="look">🎲 Otro aspecto</button><button class="${p ? '' : 'oro'}">Nueva partida</button></form><a href="./">← Volver a Sobremesa</a>`;
  t.onclick = (e) => { const q = e.target.closest('[data-q]')?.dataset.q; if (q === 'look') { a = aspectoAlAzar(); reparto(); } if (q === 'sigue') empezar(p); };
  t.querySelector('form').onsubmit = async (e) => { e.preventDefault(); const v = $('#n').value.trim().slice(0, 14); if (!v) { avisa('Ponte un nombre.'); $('#n').focus(); return; } if (p && await elige('Se borrará la partida guardada', ['Empezar de cero', 'Cancelar']) !== 0) return; empezar(nueva(v, a)); };
  ambientar(true, 'ruta');
}
function arrancar() {
  esc = new Escena($('#lienzo')); red = new Red({ yo: yoRed, alMensaje, alEstado: (e) => { avisa({ lista: red.jefe ? `Mundo abierto. Código: ${red.codigo}` : 'Conectado con el grupo.', buscando: 'Buscando el mundo…', error: 'No he podido conectar. Revisa el código o la red.', cerrada: 'El mundo se ha cerrado. Sigues en tu partida.' }[e]); if (P) panel(); } });
  mandos = new Mandos($('#toque'), $('#palanca'), { parado: () => false, alPulsar: (k) => { if (!P) return; if (k === 'm') { if (!$('#ventana').hidden) cerrarVentana?.(); else menu(); } if (k === 'escape') { if (!$('#ventana').hidden) cerrarVentana?.(); else if (uiCombate) uiCombate.atras(); else menu(); } if (k === ' ' || k === 'enter' || k === 'e') { if (!pulsaA() && $('#ventana').hidden) accion(); } if (k === 't' && red.conectado && !ocupado) { ocupado = true; escribir().then(() => { ocupado = false; }); } } });
  addEventListener('keydown', (e) => { if (e.key === 'Shift') corre = true; }); addEventListener('keyup', (e) => { if (e.key === 'Shift') corre = false; });
  $('#bA').onclick = () => { if (!pulsaA()) accion(); }; $('#bM').onclick = menu; $('#bR').onclick = () => { corre = !corre; $('#bR').classList.toggle('si', corre); };
  $('#dialogo').onclick = pulsaA; $('#registro').onclick = pulsaA; $('#cine').onclick = pulsaA; $('#toque').addEventListener('pointerdown', () => { if (sigue) pulsaA(); });
  let t = performance.now(); const cuadro = (q) => { const dt = Math.min(0.1, (q - t) / 1000); t = q; try { if (P && z && esc.modo === 'mundo') { mover(dt); if (red.conectado || esc.otros.size) esc.companeros(enSuZona().map((g) => ({ ...g, a: limpiarAspecto(g.a) }))); } esc.cuadro(dt); } catch (e) { console.error(e); } requestAnimationFrame(cuadro); }; requestAnimationFrame(cuadro);
  document.fonts?.load('800 40px Gabarito').finally(titulo) ?? titulo();
  addEventListener('pagehide', () => { if (P?.equipo.length && z?.tipo !== 'sala') guardar(); red.salir(); });
  globalThis.huevonPrueba = { get P() { return P; }, get esc() { return esc; }, get z() { return z; }, get red() { return red; }, get ocupado() { return ocupado; }, rapido: (k) => { prisa = k; }, entrar, retar, hablarLider, combateSalvaje, finalAventura, accion, curar, conAmigo, crear, legendario, evoluciones };
}
arrancar();
