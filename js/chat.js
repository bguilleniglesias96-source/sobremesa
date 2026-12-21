// Chat de la sala. Vive fuera de la mesa para que redibujarla no borre lo que escribes.
import { MAX_MENSAJE } from './sala.js';
import { tocar } from './sonido.js';

const capa = document.getElementById('bocadillos');
const panel = document.getElementById('chat');
const REACCIONES = ['😂', '😡', '👏', '😱', '🤔', '🍾'];
const SOLO_EMOJI = /^\p{Extended_Pictographic}(\uFE0F|\u200D|\p{Extended_Pictographic}|\s)*$/u;
panel.innerHTML = `<ol class="charla" aria-label="Mensajes" tabindex="0"></ol>
  <div class="reacciones">${REACCIONES.map((r) => `<button type="button" data-reaccion="${r}" aria-label="Enviar ${r}">${r}</button>`).join('')}</div>
  <form><label class="oculto" for="mensaje">Escribe al grupo</label>
    <input class="campo" id="mensaje" maxlength="${MAX_MENSAJE}" autocomplete="off" enterkeyhint="send" placeholder="Escribe al grupo">
    <button class="boton oro">Enviar</button>
    <button type="button" class="icono" data-cerrar aria-label="Cerrar chat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5 19 19M19 5 5 19"/></svg></button></form>`;
const lista = panel.querySelector('ol');
const campo = panel.querySelector('input');

let yo = null;
let enviar = () => {};
let alLeer = () => {};
let sinLeer = 0;
const bocadillos = new Map(); // jugador -> { el, reloj }

export const porLeer = () => sinLeer;

function apuntar(m) {
  const li = document.createElement('li');
  if (m.id === yo) li.className = 'mio-chat';
  const quien = document.createElement('strong');
  quien.textContent = m.id === yo ? 'Tú' : m.nombre;
  if (m.gesto) li.classList.add('gesto');
  li.append(quien, ` ${m.texto}`);
  lista.append(li);
  while (lista.children.length > 40) lista.firstChild.remove();
  lista.scrollTop = lista.scrollHeight;
}

function quitar(id) {
  const b = bocadillos.get(id);
  if (!b) return;
  clearTimeout(b.reloj);
  b.el.remove();
  bocadillos.delete(id);
}

export const hayBocadillos = () => bocadillos.size > 0;

// Un bocadillo sin pasar por la lista de mensajes. «gesto»: no son palabras suyas.
export function mostrarBocadillo(m) {
  quitar(m.id);
  const el = document.createElement('div');
  el.className = 'bocadillo';
  el.dataset.nombre = m.nombre;
  const texto = document.createElement('span');
  texto.textContent = m.texto;
  if (m.gesto) el.classList.add('gesto');
  if (SOLO_EMOJI.test(m.texto) && m.texto.length < 12) el.classList.add('emoji');
  el.append(texto);
  capa.append(el);
  // Los mensajes largos se quedan más rato.
  bocadillos.set(m.id, { el, reloj: setTimeout(() => quitar(m.id), 4000 + m.texto.length * 55) });
  colocar();
}

export function recibirMensaje(m) {
  apuntar(m);
  mostrarBocadillo(m);
  if (m.id !== yo) {
    tocar('mensaje');
    if (panel.hidden) { sinLeer++; alLeer(); }
  }
}

export function ponerCharla(mensajes) {
  lista.replaceChildren();
  mensajes.forEach(apuntar);
}

// Pega cada bocadillo a su jugador. Se llama cada vez que cambia la pantalla.
export function colocar() {
  const mano = document.querySelector('.mio');
  const vv = globalThis.visualViewport;
  const teclado = vv ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0;
  const alto = mano ? innerHeight - mano.getBoundingClientRect().top : 0;
  const suelo = teclado > 80 ? teclado : Math.max(0, alto); // encima de tus cartas, o del teclado
  panel.style.bottom = `${suelo}px`;
  let pila = (panel.hidden ? suelo : suelo + panel.offsetHeight) + 12;

  for (const [id, { el }] of bocadillos) {
    const ancla = document.querySelector(`[data-habla="${CSS.escape(id)}"]`);
    el.classList.toggle('con-nombre', !ancla && id !== yo);
    el.classList.toggle('suelo', !ancla);
    if (!ancla) {
      // Yo, o alguien que mira: sale desde abajo.
      Object.assign(el.style, { left: '14px', top: `${innerHeight - pila - el.offsetHeight}px` });
      el.style.setProperty('--pico', '26px');
      pila += el.offsetHeight + 12;
      continue;
    }
    const r = ancla.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const w = el.offsetWidth;
    const izq = Math.min(innerWidth - w - 8, Math.max(8, x - w / 2));
    const arriba = r.top - el.offsetHeight - 12;
    const cabe = arriba >= 6;
    el.classList.toggle('debajo', !cabe);
    Object.assign(el.style, { left: `${izq}px`, top: `${cabe ? arriba : r.bottom + 12}px` });
    el.style.setProperty('--pico', `${Math.min(w - 18, Math.max(18, x - izq))}px`);
  }
}

export function abrirChat(si = panel.hidden, enfocar = true) {
  panel.hidden = !si;
  if (si) {
    sinLeer = 0;
    lista.scrollTop = lista.scrollHeight;
    if (enfocar) campo.focus({ preventScroll: true });
  }
  alLeer();
  colocar();
}

export function conectarChat(opciones) { ({ enviar, alLeer } = opciones); }
export const soyYo = (id) => { yo = id; };

export function cerrarChat() {
  panel.hidden = true;
  sinLeer = 0;
  yo = null;
  campo.value = '';
  lista.replaceChildren();
  [...bocadillos.keys()].forEach(quitar);
}

panel.querySelector('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const texto = campo.value.trim();
  if (!texto) return;
  enviar(texto);
  campo.value = '';
  campo.focus({ preventScroll: true });
});
panel.querySelector('.reacciones').addEventListener('click', (e) => { const r = e.target.dataset.reaccion; if (r) enviar(r); });
panel.querySelector('[data-cerrar]').addEventListener('click', () => abrirChat(false));
panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrirChat(false); });
globalThis.visualViewport?.addEventListener('resize', colocar);
globalThis.visualViewport?.addEventListener('scroll', colocar);
addEventListener('resize', colocar);
addEventListener('scroll', colocar, { passive: true });
