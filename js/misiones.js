// Minijuegos de las misiones. Cada uno dura unos segundos y llama a «bien» al terminar.
const barajar = (l) => l.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const cifra = () => Math.floor(Math.random() * 10);

const JUEGOS = {
  // Marcar un número en el teclado
  numero(caja, d, bien, mal) {
    const n = Array.from({ length: d.n }, cifra).join('');
    let va = '';
    caja.innerHTML = `<p class="mj-dato">${n}</p><p class="mj-va" aria-live="polite">${'·'.repeat(d.n)}</p>
      <div class="mj-teclas">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((k) => `<button data-k="${k}">${k}</button>`).join('')}</div>`;
    const ver = caja.querySelector('.mj-va');
    const pulsar = (k) => {
      if (va.length >= d.n) return;
      va += k;
      if (!n.startsWith(va)) { va = ''; mal('Ese no era. Empieza otra vez.'); }
      ver.textContent = va.padEnd(d.n, '·');
      if (va === n) bien();
    };
    caja.onclick = (e) => { const k = e.target.dataset?.k; if (k) pulsar(k); };
    return { tecla: (k) => { if (/^\d$/.test(k)) pulsar(k); } };
  },
  // Elegir solo lo de la lista
  compra(caja, d, bien, mal) {
    const faltan = new Set(d.si);
    caja.innerHTML = `<ul class="mj-lista">${d.si.map((x) => `<li data-l="${x}">${x.replace(/^\S+ /, '')}</li>`).join('')}</ul>
      <div class="mj-cosas">${barajar([...d.si, ...d.no]).map((x) => { const [i, ...r] = x.split(' '); return `<button data-c="${x}"><b>${i}</b>${r.join(' ')}</button>`; }).join('')}</div>`;
    caja.onclick = (e) => {
      const b = e.target.closest('[data-c]');
      if (!b || b.disabled) return;
      if (!faltan.delete(b.dataset.c)) return mal('Eso no está en la lista.');
      b.disabled = true;
      caja.querySelector(`[data-l="${b.dataset.c}"]`).className = 'hecho';
      if (!faltan.size) bien();
    };
  },
  // Parar en el centro
  foto(caja, d, bien, mal) {
    caja.innerHTML = `<div class="mj-visor"><i class="mj-diana"></i><span class="mj-movil">${d.cosa}</span></div><button class="boton oro mj-ancho">¡Ahora!</button>`;
    const m = caja.querySelector('.mj-movil');
    let t = Math.random() * 6;
    let x = 0;
    const cuadro = (dt) => { t += dt * 2.3; x = Math.sin(t); m.style.left = `${50 + x * 42}%`; };
    const tirar = () => (Math.abs(x) < 0.24 ? bien() : mal('Casi. Espera a que esté en el centro.'));
    caja.onclick = (e) => { if (e.target.closest('button')) tirar(); };
    return { cuadro };
  },
  // Mantener y soltar a tiempo
  aguanta(caja, d, bien, mal) {
    caja.innerHTML = `<div class="mj-cosa">${d.cosa}</div><div class="mj-barra"><i class="mj-zona"></i><b></b></div><button class="boton oro mj-ancho mj-aguanta">${d.boton}</button>`;
    const b = caja.querySelector('button');
    const barra = caja.querySelector('.mj-barra b');
    let v = 0;
    let pulsado = false;
    const fuera = () => {
      if (!pulsado) return;
      pulsado = false;
      if (v > 0.68 && v < 0.92) return bien();
      mal(v <= 0.68 ? 'Le falta un poco.' : 'Te has pasado.');
      v = 0;
    };
    b.onpointerdown = (e) => { pulsado = true; try { b.setPointerCapture(e.pointerId); } catch { /* nada */ } };
    b.onpointerup = fuera;
    b.onpointercancel = fuera;
    b.oncontextmenu = (e) => e.preventDefault();
    b.onkeydown = (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); pulsado = true; } };
    b.onkeyup = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); fuera(); } };
    return { cuadro(dt) { v = pulsado ? Math.min(1, v + dt / 2.2) : Math.max(0, v - dt); barra.style.width = `${v * 100}%`; } };
  },
  // Repetir una secuencia
  memoria(caja, d, bien, mal) {
    const orden = Array.from({ length: 4 }, () => Math.floor(Math.random() * d.cosas.length));
    let va = 0;
    let mirando = true;
    let vivo = true;
    caja.innerHTML = `<p class="mj-va" aria-live="polite">Mira el orden</p><div class="mj-memo">${d.cosas.map((c, i) => `<button data-i="${i}" aria-label="Opción ${i + 1}">${c}</button>`).join('')}</div>`;
    const bs = [...caja.querySelectorAll('button')];
    const rotulo = caja.querySelector('.mj-va');
    const brilla = (i) => { bs[i].classList.add('brilla'); setTimeout(() => bs[i].classList.remove('brilla'), 330); };
    const enseñar = () => {
      mirando = true;
      va = 0;
      rotulo.textContent = 'Mira el orden';
      orden.forEach((i, k) => setTimeout(() => vivo && brilla(i), 500 + k * 560));
      setTimeout(() => { mirando = false; rotulo.textContent = 'Ahora tú'; }, 600 + orden.length * 560);
    };
    enseñar();
    caja.onclick = (e) => {
      const i = Number(e.target.closest('[data-i]')?.dataset.i ?? -1);
      if (mirando || i < 0) return;
      brilla(i);
      if (i !== orden[va]) { mal('Ese no tocaba. Míralo otra vez.'); mirando = true; setTimeout(() => vivo && enseñar(), 700); return; }
      va++;
      rotulo.textContent = `${va} de ${orden.length}`;
      if (va === orden.length) bien();
    };
    return { cerrar() { vivo = false; } };
  },
  // Tocar cosas que van apareciendo
  toques(caja, d, bien) {
    let faltan = d.n;
    caja.innerHTML = '<p class="mj-va" aria-live="polite"></p><div class="mj-campo"></div>';
    const campo = caja.querySelector('.mj-campo');
    const rotulo = caja.querySelector('.mj-va');
    const poner = () => {
      rotulo.textContent = faltan === 1 ? 'Queda 1' : `Quedan ${faltan}`;
      while (campo.children.length < Math.min(3, faltan)) {
        const b = document.createElement('button');
        b.textContent = d.cosa;
        b.setAttribute('aria-label', 'Tocar');
        b.style.left = `${8 + Math.random() * 74}%`;
        b.style.top = `${6 + Math.random() * 66}%`;
        campo.append(b);
      }
    };
    poner();
    caja.onclick = (e) => {
      if (!e.target.closest('.mj-campo button')) return;
      e.target.remove();
      faltan--;
      if (faltan) poner(); else bien();
    };
  },
  // Contar
  cuenta(caja, d, bien, mal) {
    const n = 4 + Math.floor(Math.random() * 6);
    const cosas = barajar([...Array(n).fill(d.cosa), ...Array(5).fill(d.otra)]);
    const ops = new Set([n]);
    while (ops.size < 4) ops.add(Math.max(2, n + Math.floor(Math.random() * 7) - 3));
    caja.innerHTML = `<div class="mj-monton">${cosas.map((c) => `<span style="rotate:${Math.round(Math.random() * 40 - 20)}deg">${c}</span>`).join('')}</div>
      <div class="mj-ops">${[...ops].sort((a, b) => a - b).map((k) => `<button data-n="${k}">${k}</button>`).join('')}</div>`;
    caja.onclick = (e) => {
      const b = e.target.closest('[data-n]');
      if (!b) return;
      if (Number(b.dataset.n) === n) bien(); else mal('Cuenta otra vez.');
    };
  },
};

let abierta = null;
export const hayMision = () => !!abierta;
export function cerrarMision() { abierta?.fin(); }

export function abrirMision(m, alAcabar) {
  cerrarMision();
  const antes = document.activeElement;
  const d = document.createElement('div');
  d.className = 'mj';
  d.setAttribute('role', 'dialog');
  d.setAttribute('aria-label', m.t);
  d.innerHTML = `<div class="mj-caja"><header><h2></h2><button class="icono" data-x aria-label="Dejarlo para luego"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5 19 19M19 5 5 19"/></svg></button></header>
    <p class="mj-pide"></p><div class="mj-juego"></div><p class="mj-aviso" role="status"></p></div>`;
  d.querySelector('h2').textContent = m.t;
  d.querySelector('.mj-pide').textContent = m.d.pide;
  document.body.append(d);
  const aviso = d.querySelector('.mj-aviso');
  let hecho = false;
  const bien = () => {
    if (hecho) return;
    hecho = true;
    aviso.className = 'mj-aviso bien';
    aviso.textContent = '¡Hecho!';
    setTimeout(() => { fin(); alAcabar(); }, 550);
  };
  const mal = (t) => { if (!hecho) aviso.textContent = t; };
  const juego = JUEGOS[m.j](d.querySelector('.mj-juego'), m.d, bien, mal) ?? {};
  let antesMs = performance.now();
  let raf = 0;
  const cuadro = (ms) => { if (!hecho) juego.cuadro?.(Math.min(0.05, (ms - antesMs) / 1000)); antesMs = ms; raf = requestAnimationFrame(cuadro); };
  raf = requestAnimationFrame(cuadro);
  const teclas = (e) => {
    if (e.key === 'Escape') fin();
    else juego.tecla?.(e.key);
  };
  addEventListener('keydown', teclas);
  function fin() {
    if (abierta !== yo) return;
    abierta = null;
    cancelAnimationFrame(raf);
    removeEventListener('keydown', teclas);
    juego.cerrar?.();
    d.remove();
    antes?.focus?.({ preventScroll: true });
  }
  const yo = { fin };
  abierta = yo;
  d.querySelector('[data-x]').onclick = fin;
  (d.querySelector('.mj-juego button') ?? d.querySelector('[data-x]')).focus({ preventScroll: true });
}
