// Sala de espera de «El Gafe»: todos dentro del vehículo, y los ajustes en un panel.
import { Mundo3D } from './gafe3d.js';
import { MAPAS, VEHICULOS, mover, solidos } from './mapas.js';
import { VELOCIDAD } from './gafe.js';
import { Mandos } from './mandos.js';
import { colocar, hayBocadillos, mostrarBocadillo } from './chat.js';
import { decir } from './frases.js';
import { tocar, vibrar } from './sonido.js';

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const LLEGADA = 4100;
const MIN = 4;
const MAX = 10;

export class PantallaEspera {
  constructor(raiz, { enviar, barra }) {
    this.enviar = enviar;
    this.raiz = raiz;
    raiz.innerHTML = `<main class="gafe espera">
      <div class="g3d" aria-label="Vagón de espera"></div><div class="g-nombres"></div>
      <div class="barra">${barra}</div>
      <section class="v-info" aria-live="polite"></section>
      <div class="g-palanca"><i></i></div>
      <div class="v-mandos"></div>
      <section class="v-panel" hidden aria-label="Ajustes del viaje"></section>
      <div class="v-telon"></div>
    </main>`;
    this.q = (s) => raiz.querySelector(s);
    this.mund = { j: [] };
    this.salto = -1;
    this.pos = null;
    this.etiquetas = new Map();
    this.hablado = new Map();
    this.ultimaFrase = Date.now();
    this.mandos = new Mandos(this.q('.g3d'), this.q('.g-palanca'));
    this.clic = (e) => { if (e.target.closest('[data-v="panel"]')) this.panel(); };
    raiz.addEventListener('click', this.clic);
    this.alMedir = () => this.m3?.medir();
    addEventListener('resize', this.alMedir);
    this.antes = performance.now();
    this.cuadro = this.cuadro.bind(this);
    this.raf = requestAnimationFrame(this.cuadro);
    this.latido = setInterval(() => this.mandar(), 100);
    import('./gafeui.js').catch(() => {}); // que esté lista al llegar
  }

  jugador = (id) => this.v.jugadores.find((j) => j.id === id);
  aspecto = (id) => this.jugador(id)?.aspecto ?? { cuerpo: 0, talla: 0, estilo: 0, ropa: 0, pantalon: 0, piel: 0, pelo: 0, peinado: 0, extra: 0 };

  panel(si = this.q('.v-panel').hidden) {
    this.q('.v-panel').hidden = !si;
    this.pintar();
  }

  actualizar(v) {
    if (this.sale) return;
    const antes = this.v;
    this.v = v;
    const tipo = MAPAS[v.mapa].espera;
    if (this.tipo !== tipo) { // cambia el destino y, con él, el vehículo
      this.tipo = tipo;
      this.m3?.cerrar();
      this.m3 = new Mundo3D(this.q('.g3d'), tipo, this.aspecto, (id) => !!this.jugador(id)?.bot, MAPAS[v.mapa].nombre);
      this.sol = solidos(tipo);
      this.salto = -1;
      this.pos = null;
    } else if (antes?.mapa !== v.mapa) this.m3.vagon.rotular(MAPAS[v.mapa].nombre);
    for (const j of v.jugadores) {
      const a = antes?.jugadores.find((x) => x.id === j.id);
      if (a && JSON.stringify(a.aspecto) !== JSON.stringify(j.aspecto)) this.m3.rehacer(j.id);
      if (antes && !a) { tocar('entra'); this.nuevo = j.id; }
    }
    this.pintar();
  }

  pintar() {
    const v = this.v;
    const mando = v.yo === v.anfitrion;
    const n = v.jugadores.length;
    const abierto = !this.q('.v-panel').hidden;
    const jefe = esc(this.jugador(v.anfitrion)?.nombre ?? '');
    const poner = (sel, html) => { const e = this.q(sel); if (e.dataset.html !== html) { const f = document.activeElement?.closest?.(sel) ? { ...document.activeElement.dataset } : null; const y = e.scrollTop; e.dataset.html = html; e.innerHTML = html; e.scrollTop = y; if (f?.hacer) e.querySelector(`[data-hacer="${f.hacer}"]${f.id ? `[data-id="${f.id}"]` : ''}`)?.focus({ preventScroll: true }); } };
    poner('.v-info', `<b>Próxima parada: ${MAPAS[v.mapa].nombre}</b><span>${n} de ${MAX} viajeros${n < MIN ? `. Faltan ${MIN - n} para salir` : mando ? '. Cuando quieras, bajamos' : `. ${jefe} decide cuándo bajar`}</span>`);
    poner('.v-mandos', `<button class="boton" data-hacer="compartir">Invitar a amigos</button>
      <button class="boton" data-hacer="personaje">Mi personaje</button>
      <button class="boton" data-v="panel" aria-expanded="${abierto}">${mando ? 'Mapa y viajeros' : 'Ver viajeros'}</button>
      ${mando ? `<button class="boton oro" data-hacer="empezar" ${n < MIN ? 'disabled' : ''}>¡Bajamos!</button>` : ''}`);
    if (!abierto) return;
    const nota = (j) => [j.id === v.yo && 'tú', j.id === v.anfitrion && 'anfitrión', j.bot && 'bot', !j.presente && 'sin conexión', j.victorias && `${j.victorias} ${j.victorias === 1 ? 'victoria' : 'victorias'}`].filter(Boolean).join(', ');
    poner('.v-panel', `<div class="v-cab"><h2>El viaje</h2><button class="icono" data-v="panel" aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5 19 19M19 5 5 19"/></svg></button></div>
      <h3>Viajeros</h3><ul class="lista">${v.jugadores.map((j) => `<li><span class="quien">${esc(j.nombre)} <span class="nota">${nota(j)}</span></span>${mando && j.id !== v.yo ? `<button class="quitar" data-hacer="quitar" data-id="${j.id}" aria-label="Quitar a ${esc(j.nombre)}">Quitar</button>` : ''}</li>`).join('')}</ul>
      ${mando ? `<button class="boton" data-hacer="bot" ${n >= MAX ? 'disabled' : ''}>Añadir un bot</button>` : ''}
      <h3>Destino</h3><div class="mapas">${Object.entries(MAPAS).map(([k, m]) => `<button data-hacer="mapa" data-id="${k}" aria-pressed="${v.mapa === k}" ${mando ? '' : 'disabled'}><strong>${m.nombre}</strong><span>${m.lema}. En ${VEHICULOS[m.espera].nombre.toLowerCase()}</span></button>`).join('')}</div>
      <h3>Misiones por persona</h3><div class="mapas tres">${[3, 5, 10].map((k) => `<button data-hacer="porCabeza" data-id="${k}" aria-pressed="${v.porCabeza === k}" ${mando ? '' : 'disabled'}><strong>${k}</strong></button>`).join('')}</div>`);
  }

  mundo(m) {
    if (!m) return;
    this.mund = m;
    if (m.x != null && m.s !== this.salto) { this.salto = m.s; this.pos = { x: m.x, z: m.z, r: this.pos?.r ?? 0 }; }
  }
  mandar() {
    if (!this.pos || this.sale) return;
    const { x, z, r } = this.pos;
    const k = `${x.toFixed(2)},${z.toFixed(2)},${this.salto}`;
    if (k === this.mandado) return;
    this.mandado = k;
    this.enviar({ tipo: 'mueve', x, z, r, s: this.salto });
  }

  // El tren llega: frena, abre y todos salen. Luego avisa para montar el barrio.
  partir(queda, alAcabar) {
    if (this.sale) return;
    this.sale = performance.now();
    this.panel(false);
    this.mandos.suelta();
    this.q('.gafe').classList.add('saliendo');
    this.m3.llegar();
    tocar('frenazo');
    vibrar([60, 80, 200]);
    const total = Math.max(1200, Math.min(LLEGADA, queda));
    this.fin = setTimeout(() => this.q('.v-telon').classList.add('baja'), total - 700);
    this.fin2 = setTimeout(alAcabar, total);
    this.pi = setTimeout(() => tocar('puertas'), 1800);
  }

  cuadro(ms) {
    this.raf = requestAnimationFrame(this.cuadro);
    const dt = Math.min(0.1, (ms - this.antes) / 1000);
    this.antes = ms;
    if (!this.m3) return;
    const { yo } = this.v;
    const rumbo = !this.sale && this.mandos.rumbo();
    if (this.pos && rumbo) {
      [this.pos.x, this.pos.z] = mover(this.tipo, this.sol, this.pos.x, this.pos.z, rumbo.x * VELOCIDAD * dt, rumbo.z * VELOCIDAD * dt);
      this.pos.r = Math.atan2(rumbo.x, rumbo.z);
    }
    let lista = [...this.mund.j];
    if (this.pos) lista.push([yo, this.pos.x, this.pos.z, this.pos.r, 0]);
    if (this.sale) { // cada uno sale por la puerta que le pilla más cerca
      const t = (ms - this.sale) / 1000 - 2.4;
      if (t > 0) lista = lista.map(([id, x, z], k) => {
        const p = this.m3.vagon.P.puertas.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
        const u = Math.min(1, Math.max(0, t * 1.15 - (k % 4) * 0.13));
        const nx = x + (p - x) * Math.min(1, u * 2.2);
        const nz = z + (-5.2 - z) * u;
        return [id, nx, nz, Math.atan2(p - x, -5.2 - z), 0];
      });
    }
    this.m3.poner(lista, []);
    const foco = this.pos ?? { x: 0, z: 0 };
    this.m3.cuadro(dt, foco, yo);
    this.nombres(lista);
    if (hayBocadillos()) colocar();
    this.charlar(foco);
  }

  nombres(lista) {
    const hay = new Set();
    for (const [id] of lista) {
      hay.add(id);
      let e = this.etiquetas.get(id);
      const nombre = this.jugador(id)?.nombre;
      if (!nombre) continue;
      if (!e) { e = document.createElement('span'); e.dataset.habla = id; this.q('.g-nombres').append(e); this.etiquetas.set(id, e); }
      if (e.textContent !== nombre) e.textContent = nombre;
      e.className = id === this.v.yo ? 'yo' : '';
      const p = this.m3.enPantalla(id);
      if (p) e.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -100%)`;
    }
    for (const [id, e] of this.etiquetas) if (!hay.has(id)) { e.remove(); this.etiquetas.delete(id); }
  }

  charlar(foco) {
    const ahora = Date.now();
    if (this.sale || ahora - this.ultimaFrase < 4200) return;
    const cerca = this.mund.j.filter(([id, x, z]) => this.jugador(id)?.bot && Math.hypot(x - foco.x, z - foco.z) < 4 && ahora - (this.hablado.get(id) ?? 0) > 22000);
    if (!cerca.length) return;
    this.ultimaFrase = ahora;
    const [id] = cerca[Math.floor(Math.random() * cerca.length)];
    this.hablado.set(id, ahora);
    const nombre = this.jugador(id).nombre;
    const f = decir(nombre);
    mostrarBocadillo({ id, nombre, texto: f.texto, gesto: f.gesto });
    this.m3.saludar(id);
    tocar('mensaje');
  }

  cerrar() {
    cancelAnimationFrame(this.raf);
    clearInterval(this.latido);
    [this.fin, this.fin2, this.pi].forEach(clearTimeout);
    this.mandos.cerrar();
    this.raiz.removeEventListener('click', this.clic);
    removeEventListener('resize', this.alMedir);
    this.m3?.cerrar();
  }
}
