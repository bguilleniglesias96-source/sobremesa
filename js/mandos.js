// Palanca táctil y teclado, compartidos por el vagón de espera y la calle.
const TECLAS = { arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd', arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r' };

export class Mandos {
  // zona: donde se apoya el dedo; pal: el dibujo de la palanca; alPulsar(tecla, evento): el resto de teclas
  constructor(zona, pal, { alPulsar = () => {}, parado = () => false } = {}) {
    this.teclas = new Set();
    this.pal = pal;
    const escribe = (e) => e.target.matches?.('input, textarea') || document.querySelector('dialog[open]');
    this.abajo = (e) => {
      if (escribe(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (TECLAS[k] && !parado()) { this.teclas.add(TECLAS[k]); e.preventDefault(); }
      if (e.repeat || parado() || e.target.closest?.('button')) return;
      alPulsar(k, e);
    };
    this.arriba = (e) => { const t = TECLAS[e.key.toLowerCase()]; if (t) this.teclas.delete(t); };
    this.suelta = () => { this.teclas.clear(); this.palanca = null; pal.classList.remove('activa'); };
    addEventListener('keydown', this.abajo);
    addEventListener('keyup', this.arriba);
    addEventListener('blur', this.suelta);
    // La palanca aparece donde apoyas el dedo.
    zona.onpointerdown = (e) => {
      if (this.palanca) return;
      this.palanca = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
      zona.setPointerCapture(e.pointerId);
      Object.assign(pal.style, { left: `${e.clientX}px`, top: `${e.clientY}px` });
      pal.classList.add('activa');
      if (document.activeElement?.matches('input')) document.activeElement.blur();
    };
    zona.onpointermove = (e) => {
      if (this.palanca?.id !== e.pointerId) return;
      const dx = e.clientX - this.palanca.x;
      const dy = e.clientY - this.palanca.y;
      const l = Math.hypot(dx, dy) || 1;
      const t = Math.min(1, l / 46);
      Object.assign(this.palanca, { dx: (dx / l) * t, dy: (dy / l) * t });
      pal.firstElementChild.style.transform = `translate(${(dx / l) * t * 40}px, ${(dy / l) * t * 40}px)`;
    };
    zona.onpointerup = zona.onpointercancel = (e) => {
      if (this.palanca?.id !== e.pointerId) return;
      this.palanca = null;
      pal.classList.remove('activa');
      pal.firstElementChild.style.transform = '';
    };
  }
  // Dirección pedida, de longitud 0 a 1; null si está quieto.
  rumbo() {
    let x = (this.teclas.has('r') ? 1 : 0) - (this.teclas.has('l') ? 1 : 0);
    let z = (this.teclas.has('d') ? 1 : 0) - (this.teclas.has('u') ? 1 : 0);
    if (this.palanca) { x = this.palanca.dx; z = this.palanca.dy; }
    const l = Math.hypot(x, z);
    if (l <= 0.12) return null;
    const k = Math.min(1, l) / l;
    return { x: x * k, z: z * k };
  }
  cerrar() {
    removeEventListener('keydown', this.abajo);
    removeEventListener('keyup', this.arriba);
    removeEventListener('blur', this.suelta);
  }
}
