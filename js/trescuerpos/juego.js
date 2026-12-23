// Une la física, la escena y el recorrido, y lleva los botones.
import * as F from './fisica.js';
import * as M from './mundos.js';
import { Escena } from './escena.js';
import { PASOS, NOMBRES, dias } from './pasos.js';
import { activo, alternar, ambientar, tocar } from '../sonido.js';

const $ = (id) => document.getElementById(id);
const TRAMO = 0.02; // tiempo de simulación entre dos puntos de la estela
const VEL = 1.7;
const LAB = PASOS.length;
const RETO = 100; // 1.000 días
const leer = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sin memoria */ } };

let escena;
let n = -1; // paso actual; -1 es la portada
let j = null; // lo que ocurre en el paso
let pausa = false, rapido = false, resto = 0;
const datos = PASOS.map((p) => structuredClone(p.datos));
const lab = { mundo: null, modo: 'lanzar', corre: false, record: Number(leer('trescuerpos.record')) || 0 };

let quitaCartel;
function cartel(texto, sonido) {
  $('cartel').textContent = texto; $('cartel').classList.add('ver');
  clearTimeout(quitaCartel);
  quitaCartel = setTimeout(() => $('cartel').classList.remove('ver'), 2600);
  if (sonido) tocar(sonido);
}
const decir = (t) => { const r = $('resultado'); if (r) r.textContent = t; };

function nuevo() {
  escena.limpiar(); escena.agarrar = null; resto = 0;
  $('cartel').classList.remove('ver');
  j = { ciclo: 0, empujones: 0, decir, cartel, repintar: pintarControles, contar, parar(t) { j.tope = j.mundo.t + t; } };
}

function contar() {
  const caja = $('recuento'); if (!caja) return;
  const filas = [...j.cuenta.map((c, i) => [NOMBRES[i].replace('la ', 'Se va la '), c, ['oro', 'roja', 'azul'][i]]), ['Siguen juntas', j.vivos.size, 'gris']];
  caja.innerHTML = filas.map(([t, c, k]) => `<div><span>${t}</span><i class="${k}" style="--v:${c / 60 * 100}%"></i><b>${c}</b></div>`).join('');
}

function pintarControles() {
  $('controles').innerHTML = PASOS[n].controles?.(datos[n]) ?? '';
}

function montar(arranca = true) {
  const p = PASOS[n];
  nuevo(); j.datos = datos[n];
  decir('');
  p.montar(j, datos[n]);
  if (p.esperar && !arranca) j.parado = true;
  (j.futuro ?? []).forEach((f, i) => escena.futuro[i].poner(f));
  if (j.nube) escena.verNube(j.nube);
  ponerPausa(false);
}

function ponerPausa(si) {
  pausa = si;
  $('bPausa').textContent = si ? 'Seguir' : 'Pausa';
}

const TITULOS = { inicio: 'Dos', A: 'A', B: 'B', C: 'C', fin: 'Final', lab: 'Laboratorio' };
function pintarCamino() {
  const cap = n === LAB ? 'lab' : PASOS[n].cap;
  $('camino').innerHTML = Object.entries(TITULOS).map(([c, t]) => {
    const primero = c === 'lab' ? LAB : PASOS.findIndex((p) => p.cap === c);
    const nombre = c.length === 1 ? `Problema ${c}` : c === 'inicio' ? 'Dos cuerpos' : t;
    return `<button data-ir="${primero}" aria-label="${nombre}" ${c === cap ? 'aria-current="step"' : ''}>${t}</button>`;
  }).join('');
}

function ir(k) {
  n = Math.max(0, Math.min(LAB, k));
  document.body.classList.remove('en-portada');
  $('portada').hidden = true; $('panel').hidden = false; $('mandos').hidden = false; $('camino').hidden = false;
  pintarCamino();
  if (n === LAB) abrirLab(); else {
    const p = PASOS[n];
    const siguiente = PASOS[n + 1];
    const va = !siguiente ? 'Al laboratorio' : siguiente.rotulo.includes('Solución') ? `Ver la solución ${siguiente.rotulo.slice(-1)}` : siguiente.cap === 'fin' ? 'Entonces, ¿qué?' : `Problema ${siguiente.cap}`;
    $('panel').innerHTML = `<div class="hoja-c">
      <p class="rotulo">${p.rotulo}</p><h1 tabindex="-1">${p.titulo}</h1>
      <p>${p.texto}</p>
      ${p.prueba ? `<p class="prueba">${p.prueba}</p>` : ''}
      <div id="controles"></div>
      ${p.veredicto ? `<p class="veredicto">${p.veredicto}</p>` : ''}
      ${p.dato ? `<details><summary>Para saber más</summary><p>${p.dato}</p></details>` : ''}
    </div>
    <p id="resultado" role="status"></p>
    <div class="pasos">${n ? '<button class="boton" data-ir="atras">Atrás</button>' : ''}<button class="boton oro" data-ir="sigue">${va}</button></div>`;
    pintarControles();
    montar(false);
  }
  $('panel').querySelector('.hoja-c').scrollTop = 0;
  $('panel').querySelector('h1').focus({ preventScroll: true });
}

// --- Laboratorio ---
const copiaLab = () => F.copiar(lab.mundo);
function abrirLab() {
  lab.mundo ??= M.jerarquia(1.9);
  lab.corre = false;
  $('panel').innerHTML = `<div class="hoja-c">
    <p class="rotulo">Laboratorio</p><h1 tabindex="-1">Monta tu propio trío</h1>
    <p>Arrastra una estrella para colocarla o para elegir hacia dónde sale. <b>El reto:</b> que las tres duren 1.000 días sin chocar ni escaparse.</p>
    <div id="controles"></div>
  </div>
  <p id="resultado" role="status"></p>
  <div class="pasos"><button class="boton" data-ir="atras">Atrás</button><button class="boton oro" data-lab="soltar" id="bSoltar"></button></div>`;
  pintarLab(); prepararLab();
}
function pintarLab() {
  $('controles').innerHTML = `<div class="opciones" role="group" aria-label="Qué hace arrastrar"><button class="boton" data-modo="lanzar" aria-pressed="${lab.modo === 'lanzar'}">Lanzar</button><button class="boton" data-modo="mover" aria-pressed="${lab.modo === 'mover'}">Colocar</button></div>
    ${lab.mundo.c.map((b, i) => `<label class="barra-d peso"><span><i class="p ${['oro', 'roja', 'azul'][i]}"></i>Peso de ${NOMBRES[i]}</span><input type="range" data-peso="${i}" min="0.05" max="3" step="0.05" value="${b.m}"></label>`).join('')}
    <div class="opciones"><button class="boton" data-lab="azar">Al azar</button><button class="boton" data-lab="ocho">El ocho</button><button class="boton" data-lab="triangulo">Triángulo</button></div>`;
}
function prepararLab() {
  nuevo(); lab.corre = false; ponerPausa(false);
  j.mundo = copiaLab(); j.parado = true; j.minimo = 2.6; j.maximo = 5;
  $('bSoltar').textContent = 'Soltar';
  decir(lab.record ? `Tu récord: ${dias(lab.record)} días.` : 'Las flechas marcan hacia dónde sale cada una.');
  const flechas = () => { j.mundo = copiaLab(); escena.verFlechas(j.mundo, 1); };
  flechas(); j.flechas = flechas;
  let cual = -1;
  escena.agarrar = (_, p) => {
    if (lab.corre || !p) return false;
    const d = lab.mundo.c.map((b) => Math.min(Math.hypot(b.x - p.x, b.y - p.y), lab.modo === 'lanzar' ? Math.hypot(b.x + b.vx - p.x, b.y + b.vy - p.y) : 9));
    cual = d.indexOf(Math.min(...d));
    return d[cual] < 0.22 * escena.radio;
  };
  escena.mover = (p) => {
    if (!p) return;
    const b = lab.mundo.c[cual], tope = (v, m) => Math.max(-m, Math.min(m, v));
    if (lab.modo === 'mover') { b.x = tope(p.x, 4); b.y = tope(p.y, 4); } else { b.vx = tope(p.x - b.x, 2.5); b.vy = tope(p.y - b.y, 2.5); }
    flechas();
  };
}
function soltarLab() {
  if (lab.corre) { prepararLab(); return; }
  escena.verFlechas(null);
  j.mundo = F.centrar(copiaLab()); j.parado = false; lab.corre = true;
  $('bSoltar').textContent = 'Volver a colocar';
  decir('Contando días…'); tocar('repartir');
}
function finLab(texto, sonido) {
  const t = j.mundo.t, mejor = t > lab.record;
  if (mejor) { lab.record = t; guardar('trescuerpos.record', t); }
  j.hecho = true; j.parar(3); cartel(texto, sonido);
  decir(`Han durado ${dias(t)} días.${mejor ? ' ¡Récord!' : ` Tu récord: ${dias(lab.record)}.`}`);
}
function cadaLab() {
  if (j.hecho) return;
  const s = j.mundo, e = F.expulsado(s, 5);
  if (F.distanciaMinima(s) < 0.06) { finLab('¡Choque!', 'porrazo'); j.parado = true; } else if (e >= 0) finLab(`¡Adiós, ${NOMBRES[e].replace('la ', '')}!`, 'fin');
  else if (s.t >= RETO) finLab('¡1.000 días! Lo has conseguido', 'gana');
}
function azar() {
  const r = (a, b) => a + Math.random() * (b - a);
  return F.centrar(F.crear([0, 1, 2].map((i) => { const a = i * 2.09 + r(0, 1.2), d = r(0.9, 2), v = r(0.3, 0.9); return { m: Math.round(r(0.3, 1.8) * 20) / 20, x: d * Math.cos(a), y: d * Math.sin(a), vx: -v * Math.sin(a), vy: v * Math.cos(a) }; })));
}

// --- Botones ---
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.ir) { tocar('carta'); ir(d.ir === 'sigue' ? n + 1 : d.ir === 'atras' ? n - 1 : Number(d.ir)); }
  else if (d.apuesta || d.h || d.p) {
    const cual = d.apuesta ? 'apuesta' : d.h ? 'h' : 'p';
    datos[n][cual] = d[cual]; pintarControles(); montar(); tocar('fichas');
    $('controles').querySelector(`[data-${cual}="${d[cual]}"]`)?.focus({ preventScroll: true });
  } else if ('otra' in d) { b.textContent = n === 4 ? 'Repetir' : b.textContent; montar(); tocar('repartir'); }
  else if (d.empujar) {
    const k = Number(d.empujar), p = PASOS[n];
    F.empujar(j.mundo, Number(d.quien ?? 0), k); if (!d.quien) F.centrar(j.mundo);
    j.empujones++; ponerPausa(false); tocar('robar');
    if (j.fuera === undefined) decir(typeof p.empujado === 'function' ? p.empujado(k) : p.empujado);
  } else if (d.lab === 'soltar') soltarLab();
  else if (d.lab) { lab.mundo = { azar, ocho: M.ocho, triangulo: M.triangulo }[d.lab](); pintarLab(); prepararLab(); }
  else if (d.modo) { lab.modo = d.modo; pintarLab(); if (lab.corre) prepararLab(); }
  else if (b.id === 'bPausa') ponerPausa(!pausa);
  else if (b.id === 'bRapido') { rapido = !rapido; b.setAttribute('aria-pressed', rapido); }
  else if (b.id === 'bRepite') { if (n === LAB) { if (lab.corre) { prepararLab(); soltarLab(); } } else montar(); }
  else if (b.id === 'bSonido') {
    const si = !(activo.musica || activo.efectos);
    for (const c of ['musica', 'efectos']) if (activo[c] !== si) alternar(c);
    pintarSonido();
  }
});
document.addEventListener('input', (e) => {
  const i = e.target;
  if (i.dataset.peso) { lab.mundo.c[i.dataset.peso].m = Number(i.value); if (lab.corre) prepararLab(); else j.flechas(); } else if (n >= 0 && n < LAB && i.type === 'range') { datos[n][i.id] = Number(i.value); montar(); }
});
const pintarSonido = () => { const si = activo.musica || activo.efectos; $('bSonido').textContent = si ? 'Sonido: sí' : 'Sonido: no'; };

// --- Reloj ---
function avanza(dt) {
  if (!j || j.parado || pausa) return;
  resto = Math.min(resto + dt * VEL * (rapido ? 4 : 1), 0.4);
  while (resto >= TRAMO && !j.parado) {
    resto -= TRAMO;
    if (j.nube) { j.mundo.t += TRAMO; for (const s of j.nube) if (Math.hypot(s.c[0].x, s.c[0].y) < 40) F.avanzar(s, TRAMO); } else {
      F.avanzar(j.mundo, TRAMO); escena.apuntar(j.mundo);
      if (j.doble) { const t = j.doble.t; j.moverDoble(j.mundo.t); if (j.doble.t !== t) escena.apuntar(j.doble, true); }
    }
    j.ciclo++;
    if (j.tope !== undefined && j.mundo.t >= j.tope) { j.parado = true; break; }
    if (n === LAB) cadaLab(); else if (n >= 0) PASOS[n].cada?.(j, datos[n]);
  }
  if (j.nube) escena.verNube(j.nube);
}
let antes = 0;
function cuadro(ms) {
  const dt = Math.min((ms - antes) / 1000, 0.1); antes = ms;
  avanza(dt);
  escena.subir(n < 0 && innerWidth < 820 ? 0.24 : 0); escena.pintar(j, dt, ms / 1000);
  $('dia').textContent = n < 0 ? '' : `Día ${dias(j.mundo.t)}`;
  requestAnimationFrame(cuadro);
}

try {
  escena = new Escena($('lienzo'));
  nuevo(); j.mundo = M.ocho(); j.minimo = 1.5;
  pintarSonido(); ambientar(true);
  requestAnimationFrame(cuadro);
} catch (e) {
  console.error(e);
  $('portada').innerHTML = '<h1>Tres Cuerpos</h1><p>Este navegador no puede con el 3D. Prueba con otro o actualízalo.</p><a class="boton" href="./">Volver a Sobremesa</a>';
}
