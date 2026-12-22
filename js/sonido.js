// Efectos y música. Todo se genera con Web Audio: no hay archivos ni canciones de nadie.
import { LISTAS, PIEZAS, azar, hz, nota, soplo } from './musica.js';

const CLAVE = 'sobremesa.sonido';
export const activo = { efectos: true, musica: true };
try { Object.assign(activo, JSON.parse(localStorage.getItem(CLAVE))); } catch { /* sin memoria */ }

// --- Efectos ---
const ficha = (c, s, t, v = 0.13) => [2637, 4186].forEach((f) => nota(c, s, t, { f: f * azar(0.97, 1.03), vol: v, dura: 0.07 }));
export const EFECTOS = {
  barajar(c, s, t) { for (let i = 0; i < 34; i++) soplo(c, s, t + (i < 17 ? i * 0.022 : 0.14 + i * 0.022), { f: azar(2200, 3800), vol: 0.38, dura: 0.02 }); },
  repartir(c, s, t) { soplo(c, s, t, { f: azar(2400, 3400), q: 0.8, vol: 0.42, dura: 0.05 }); },
  carta(c, s, t) {
    soplo(c, s, t, { f: 1800, q: 0.7, vol: 0.4, dura: 0.06 });
    nota(c, s, t, { f: 190, hasta: 90, vol: 0.35, dura: 0.09 });
  },
  robar(c, s, t) { soplo(c, s, t, { f: 1300, q: 0.6, vol: 0.5, ataque: 0.05, dura: 0.1 }); },
  turno(c, s, t) {
    nota(c, s, t, { f: hz(79), vol: 0.24, dura: 0.5 });
    nota(c, s, t + 0.13, { f: hz(84), vol: 0.26, dura: 0.8 });
    nota(c, s, t + 0.13, { f: hz(96), vol: 0.06, dura: 0.4 });
  },
  prisa(c, s, t) { nota(c, s, t, { f: 1150, tipo: 'triangle', vol: 0.2, dura: 0.05 }); },
  // el corcho del champán
  salta(c, s, t) {
    nota(c, s, t, { f: 320, hasta: 900, vol: 0.5, ataque: 0.002, dura: 0.07 });
    soplo(c, s, t + 0.06, { f: 5200, q: 0.5, vol: 0.13, ataque: 0.03, dura: 0.6 });
  },
  // la bola de la ruleta
  gira(c, s, t) { let d = 0; for (let i = 0; i < 13; i++) { nota(c, s, t + d, { f: azar(1700, 2100), tipo: 'triangle', vol: 0.17, dura: 0.025 }); d += 0.035 + i * 0.007; } },
  fichas(c, s, t) { [0, 0.07, 0.13, 0.22].forEach((d) => ficha(c, s, t + d)); },
  color(c, s, t) { [84, 88, 91, 96, 100].forEach((m, i) => nota(c, s, t + i * 0.055, { f: hz(m), vol: 0.11, dura: 0.45 })); },
  uno(c, s, t) { [67, 72, 76].forEach((m, i) => { nota(c, s, t + i * 0.09, { f: hz(m), tipo: 'sawtooth', vol: 0.09, ataque: 0.02, dura: i === 2 ? 0.55 : 0.12 }); nota(c, s, t + i * 0.09, { f: hz(m), vol: 0.2, dura: 0.3 }); }); },
  multa(c, s, t) { [58, 57, 56, 55].forEach((m, i) => nota(c, s, t + i * 0.2, { f: hz(m), hasta: hz(m - (i === 3 ? 3 : 0.4)), tipo: 'triangle', vol: 0.32, ataque: 0.02, dura: i === 3 ? 0.7 : 0.17 })); },
  gana(c, s, t) {
    [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => nota(c, s, t + i * 0.1, { f: hz(m), tipo: 'triangle', vol: 0.22, dura: 0.5 }));
    [72, 76, 79, 84].forEach((m) => nota(c, s, t + 0.8, { f: hz(m), vol: 0.14, dura: 1.6 }));
    for (let i = 0; i < 22; i++) ficha(c, s, t + 0.7 + i * azar(0.07, 0.1), 0.06);
  },
  fin(c, s, t) { [72, 69, 65].forEach((m, i) => nota(c, s, t + i * 0.17, { f: hz(m), vol: 0.2, dura: 0.6 })); },
  frenazo(c, s, t) { nota(c, s, t, { f: 620, hasta: 90, tipo: 'sawtooth', vol: 0.05, ataque: 0.2, dura: 1.5 }); soplo(c, s, t, { f: 420, q: 0.5, vol: 0.5, ataque: 0.3, dura: 1.4 }); soplo(c, s, t + 1.55, { f: 3200, q: 0.5, vol: 0.3, dura: 0.5 }); },
  puertas(c, s, t) { [76, 72, 76].forEach((m, i) => nota(c, s, t + i * 0.13, { f: hz(m), tipo: 'triangle', vol: 0.2, dura: 0.16 })); soplo(c, s, t + 0.4, { f: 1400, q: 0.5, vol: 0.4, ataque: 0.05, dura: 0.4 }); },
  telon(c, s, t) { soplo(c, s, t, { f: 900, q: 0.4, vol: 0.3, ataque: 0.5, dura: 0.5 }); [48, 55, 60, 64, 67].forEach((m, i) => nota(c, s, t + 0.75 + i * 0.03, { f: hz(m), tipo: 'triangle', vol: 0.16, ataque: 0.02, dura: 1.9 })); },
  pitos(c, s, t) { for (let i = 0; i < 9; i++) nota(c, s, t + i * 0.16 + azar(0, 0.05), { f: azar(1900, 2500), tipo: 'square', vol: 0.05, ataque: 0.01, dura: 0.1 }); for (let i = 0; i < 6; i++) soplo(c, s, t + i * 0.27, { f: 300, q: 1.5, vol: 0.5, dura: 0.12 }); },
  susto(c, s, t) { [48, 51, 54, 57].forEach((m, i) => nota(c, s, t + i * 0.3, { f: hz(m), tipo: 'sawtooth', vol: 0.09, ataque: 0.03, dura: 0.28 })); },
  silbido(c, s, t) { nota(c, s, t + 0.75, { f: 2100, hasta: 500, vol: 0.2, ataque: 0.05, dura: 0.75 }); [48, 51].forEach((m, i) => nota(c, s, t + i * 0.3, { f: hz(m), tipo: 'sawtooth', vol: 0.09, ataque: 0.03, dura: 0.28 })); },
  porrazo(c, s, t) { nota(c, s, t, { f: 150, hasta: 42, vol: 0.8, ataque: 0.002, dura: 0.3 }); soplo(c, s, t, { f: 900, q: 0.4, vol: 0.8, dura: 0.12 }); [76, 83, 79, 86].forEach((m, i) => nota(c, s, t + 0.5 + i * 0.16, { f: hz(m), vol: 0.1, dura: 0.2 })); },
  pum(c, s, t) { soplo(c, s, t, { f: 1500, q: 0.3, vol: 1, dura: 0.2 }); nota(c, s, t, { f: 210, hasta: 45, tipo: 'triangle', vol: 0.7, ataque: 0.001, dura: 0.22 }); [76, 83, 79].forEach((m, i) => nota(c, s, t + 0.6 + i * 0.16, { f: hz(m), vol: 0.1, dura: 0.2 })); },
  mensaje(c, s, t) { nota(c, s, t, { f: 520, hasta: 980, vol: 0.2, dura: 0.07 }); },
  entra(c, s, t) { [72, 79].forEach((m, i) => nota(c, s, t + i * 0.1, { f: hz(m), vol: 0.16, dura: 0.35 })); },
};

// --- Mezcla ---
let ctx = null;
let salidaEfectos;
let salidaMusica;
let dentro = false; // la música solo suena una vez dentro de la web
let lugar = 'menu';
let suenan = null; // { lista, turno, compas, proximo, bus }: lo que está sonando

export function montarMezcla(c) {
  const limite = c.createDynamicsCompressor();
  limite.threshold.value = -12;
  limite.connect(c.destination);
  const efectos = c.createGain();
  efectos.gain.value = 0.8;
  efectos.connect(limite);
  const musica = c.createGain();
  musica.gain.value = 0.55;
  musica.connect(limite);
  // un poco de sala
  const eco = c.createConvolver();
  const b = c.createBuffer(2, c.sampleRate * 1.4, c.sampleRate);
  for (let k = 0; k < 2; k++) {
    const d = b.getChannelData(k);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 4;
  }
  eco.buffer = b;
  const envio = c.createGain();
  envio.gain.value = 0.2;
  musica.connect(envio).connect(eco).connect(limite);
  return { efectos, musica };
}

// Los navegadores solo dejan sonar después de que la persona toque algo.
function despertar() {
  const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Audio) return;
  if (!ctx) {
    ctx = new Audio();
    ({ efectos: salidaEfectos, musica: salidaMusica } = montarMezcla(ctx));
    setInterval(seguirMusica, 150);
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
for (const e of ['pointerup', 'click', 'keydown']) addEventListener(e, despertar, { capture: true, passive: true });

const suena = () => activo.musica && dentro && !document.hidden;
function seguirMusica() {
  if (ctx.state !== 'running') return;
  if (!suena()) { if (suenan) suenan.proximo = 0; return; }
  if (suenan?.lista !== LISTAS[lugar]) { // una se va apagando mientras entra la otra
    const viejo = suenan?.bus;
    if (viejo) { viejo.gain.setTargetAtTime(0, ctx.currentTime, 0.35); setTimeout(() => viejo.disconnect(), 4000); }
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, ctx.currentTime);
    bus.gain.setTargetAtTime(PIEZAS[LISTAS[lugar][0]].nivel, ctx.currentTime, viejo ? 0.3 : 0.08);
    bus.connect(salidaMusica);
    suenan = { lista: LISTAS[lugar], turno: 0, compas: 0, proximo: 0, bus };
  }
  const e = suenan;
  if (e.proximo < ctx.currentTime) e.proximo = ctx.currentTime + 0.1;
  while (e.proximo < ctx.currentTime + 0.6) {
    const p = PIEZAS[e.lista[e.turno % e.lista.length]];
    p.toca(ctx, e.bus, e.proximo, e.compas++);
    e.proximo += p.compas;
    if (e.lista.length > 1 && e.compas >= 48) { e.compas = 0; e.turno++; e.proximo += p.compas / 2; e.bus.gain.setTargetAtTime(PIEZAS[e.lista[e.turno % e.lista.length]].nivel, e.proximo, 0.05); }
  }
}
function volumenMusica() {
  if (!ctx) return;
  salidaMusica.gain.cancelScheduledValues(ctx.currentTime);
  salidaMusica.gain.setTargetAtTime(suena() ? 0.55 : 0, ctx.currentTime, 0.12);
}
document.addEventListener('visibilitychange', volumenMusica);

// Lo que suena ahora mismo (para las pruebas)
export const sonando = () => (suenan && suena() ? suenan.lista[suenan.turno % suenan.lista.length] : null);
export function ambientar(si, cual = 'menu') {
  lugar = cual;
  if (dentro === si) return;
  dentro = si;
  volumenMusica();
}

export function tocar(nombre, espera = 0) {
  if (!activo.efectos || !ctx || ctx.state !== 'running') return;
  EFECTOS[nombre](ctx, salidaEfectos, ctx.currentTime + 0.01 + espera / 1000);
}

export function vibrar(patron) {
  if (activo.efectos) try { navigator.vibrate?.(patron); } catch { /* no disponible */ }
}

export function alternar(cual) {
  activo[cual] = !activo[cual];
  try { localStorage.setItem(CLAVE, JSON.stringify(activo)); } catch { /* sin memoria */ }
  despertar();
  if (cual === 'musica') volumenMusica();
  else if (activo.efectos) tocar('entra');
}
