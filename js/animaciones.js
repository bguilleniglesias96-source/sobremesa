// Animaciones. Todo vuela en una capa aparte, así que redibujar la mesa no las corta.
import { dibujar, DORSO } from './cartas.js';

const capa = document.getElementById('capa');
export const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden;

const SUAVE = 'cubic-bezier(.22,.8,.3,1)';
const azar = (a, b) => a + Math.random() * (b - a);
const cancelables = new Set();

export function limpiar() {
  cancelables.forEach(clearTimeout);
  cancelables.clear();
  capa.replaceChildren();
}
const luego = (ms, f) => {
  const t = setTimeout(() => { cancelables.delete(t); f(); }, ms);
  cancelables.add(t);
};

export const caja = (el) => {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: el.offsetWidth || el.firstElementChild?.offsetWidth || 28, g: parseFloat(el.style.getPropertyValue('--r')) || 0 };
};

const nuevaCarta = (carta, w) => {
  const d = document.createElement('div');
  d.className = 'carta vuela';
  d.innerHTML = carta ? dibujar(carta) : DORSO;
  d.style.width = `${w}px`;
  capa.append(d);
  return d;
};

// Lleva una carta de un sitio a otro. Sin «carta», va boca abajo; con «voltea», se descubre en el aire.
export function volar({ de, a, carta, ms = 420, espera = 0, giro = azar(-200, 200), voltea = false, alLlegar }) {
  if (!de || !a || quieto()) { alLlegar?.(); return; }
  luego(espera, () => {
    const d = nuevaCarta(voltea ? null : carta, a.w);
    const pos = (p, esc, g) => `translate(${p.x - a.w / 2}px, ${p.y - a.w * 0.72}px) scale(${esc}) rotate(${g}deg)`;
    const medio = { x: (de.x + a.x) / 2 + azar(-30, 30), y: (de.y + a.y) / 2 - 36 };
    const crece = (de.w / a.w + 1) / 2 + 0.2;
    d.animate(voltea ? [
      { transform: `${pos(de, de.w / a.w, giro)} rotateY(0deg)` },
      { transform: `${pos(medio, crece, giro / 3)} rotateY(90deg)`, offset: 0.4 },
      { transform: `${pos(medio, crece, giro / 3)} rotateY(-90deg)`, offset: 0.4 },
      { transform: `${pos(a, 1, a.g ?? 0)} rotateY(0deg)` },
    ] : [
      { transform: pos(de, de.w / a.w, giro) },
      { transform: pos(medio, crece, giro / 3) },
      { transform: pos(a, 1, a.g ?? 0) },
    ], { duration: ms, easing: voltea ? 'linear' : SUAVE, fill: 'forwards' });
    if (voltea) luego(ms * 0.4, () => { d.innerHTML = dibujar(carta); });
    luego(ms, () => { d.remove(); alLlegar?.(); });
  });
}

const BARAJAR = 1100;
const REPARTIR = 2500;
const VUELO = 380;

// Baraja, reparte en orden aleatorio y avisa cada vez que alguien recibe carta.
export function repartir({ jugadores, cartas, mazo, destino, alRecibir, alAcabar }) {
  limpiar();
  if (quieto()) return alAcabar();
  const m = mazo();
  for (let i = 0; i < 12; i++) {
    const d = nuevaCarta(null, m.w);
    const lado = i % 2 ? 1 : -1;
    const en = (dx, dy, g) => `translate(${m.x - m.w / 2 + dx}px, ${m.y - m.w * 0.72 + dy}px) rotate(${g}deg)`;
    d.animate([
      { transform: en(0, 0, 0) },
      { transform: en(lado * m.w * azar(0.6, 0.85), azar(-16, 16), lado * azar(8, 20)), offset: 0.28 },
      { transform: en(0, -i, 0), offset: 0.5 },
      { transform: en(-lado * m.w * azar(0.6, 0.85), azar(-16, 16), -lado * azar(8, 20)), offset: 0.76 },
      { transform: en(0, 0, 0) },
    ], { duration: BARAJAR - 100, delay: i * 8, easing: 'ease-in-out', fill: 'both' });
    luego(BARAJAR, () => d.remove());
  }
  // Orden al azar, como quien reparte a puñados
  const turnos = jugadores.flatMap((j) => Array(cartas).fill(j));
  for (let i = turnos.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [turnos[i], turnos[k]] = [turnos[k], turnos[i]];
  }
  const lleva = {};
  turnos.forEach((j, i) => {
    const n = (lleva[j] = (lleva[j] ?? 0) + 1);
    luego(BARAJAR + (i * REPARTIR) / turnos.length, () =>
      volar({ de: mazo(), a: destino(j, n - 1), ms: VUELO, alLlegar: () => alRecibir(j, n) }));
  });
  luego(BARAJAR + REPARTIR + VUELO + 120, alAcabar);
}

// Un «+2» o «+4» que sube desde quien recibe las cartas.
export function flotar(texto, en, espera = 0) {
  if (!en || quieto()) return;
  luego(espera, () => {
    const d = document.createElement('b');
    d.className = 'flota';
    d.textContent = texto;
    d.style.left = `${en.x}px`;
    d.style.top = `${en.y}px`;
    capa.append(d);
    d.animate([
      { transform: 'translate(-50%,-20%) scale(.4)', opacity: 0 },
      { transform: 'translate(-50%,-60%) scale(1.25)', opacity: 1, offset: 0.2 },
      { transform: 'translate(-50%,-75%) scale(1)', opacity: 1, offset: 0.7 },
      { transform: 'translate(-50%,-150%) scale(1)', opacity: 0 },
    ], { duration: 1500, easing: 'ease-out', fill: 'forwards' });
    luego(1500, () => d.remove());
  });
}

export function cartel(texto, clase = '') {
  if (quieto()) return;
  const d = document.createElement('div');
  d.className = `cartel ${clase}`;
  d.textContent = texto;
  capa.append(d);
  d.animate([
    { transform: 'translate(-50%,-50%) scale(1.9) rotate(-9deg)', opacity: 0 },
    { transform: 'translate(-50%,-50%) scale(1) rotate(-5deg)', opacity: 1, offset: 0.16 },
    { transform: 'translate(-50%,-50%) scale(1) rotate(-5deg)', opacity: 1, offset: 0.78 },
    { transform: 'translate(-50%,-60%) scale(.96) rotate(-5deg)', opacity: 0 },
  ], { duration: 1500, easing: 'ease-out', fill: 'forwards' });
  luego(1500, () => d.remove());
}

// Al ganar llueven billetes y monedas.
export function lluvia() {
  if (quieto()) return;
  for (let i = 0; i < 46; i++) {
    const d = document.createElement('i');
    d.className = i % 3 ? 'billete' : 'moneda';
    d.style.left = `${azar(0, 100)}%`;
    capa.append(d);
    const ms = azar(2200, 3800);
    const espera = azar(0, 1500);
    d.animate([
      { transform: `translateY(-60px) rotate(${azar(-90, 90)}deg) rotateX(0)` },
      { transform: `translate(${azar(-90, 90)}px, ${innerHeight + 80}px) rotate(${azar(-300, 300)}deg) rotateX(${azar(360, 1080)}deg)` },
    ], { duration: ms, delay: espera, easing: 'linear', fill: 'both' });
    luego(ms + espera, () => d.remove());
  }
}
