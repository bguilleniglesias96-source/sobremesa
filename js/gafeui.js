// Pantalla de «El Gafe»: une el mundo 3D, los mandos, la votación y las misiones.
import { Mundo3D, plano } from './gafe3d.js';
import { ROPA } from './personaje.js';
import { MAPAS, mover, solidos } from './mapas.js';
import { ALCANCE, CERCA, VELOCIDAD } from './gafe.js';
import { abrirMision, cerrarMision, hayMision } from './misiones.js';
import { abrirChat, colocar, hayBocadillos, mostrarBocadillo } from './chat.js';
import { decir } from './frases.js';
import { tocar, vibrar } from './sonido.js';

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const METROS = 3;
const OFICIO = {
  medico: ['Médico de la Seguridad Social', 'Una vez por partida puedes levantar a alguien del suelo. Sin cita previa.'],
  hacienda: ['Inspector de Hacienda', 'Ponte junto a alguien y mira cuántas misiones ha hecho de verdad. El gafe nunca hace ninguna.'],
  metro: ['Técnico de Metro', 'Tienes llave: puedes viajar de una boca de metro a otra.'],
  portera: ['Portera de la finca', 'Te enteras de todo: cuando alguien cae, oyes por dónde ha sido.'],
};

export class PantallaGafe {
  constructor(raiz, { enviar, barra }) {
    this.enviar = enviar;
    this.raiz = raiz;
    raiz.innerHTML = `<main class="gafe">
      <div class="g3d" aria-label="Mapa del barrio"></div><div class="g-nombres"></div>
      <div class="barra">${barra}</div>
      <section class="g-tareas" aria-label="Misiones"><button class="g-progreso" data-g="tareas" aria-expanded="false"><span class="g-relleno"></span><b></b></button><ol></ol></section>
      <canvas class="g-mini" role="img" aria-label="Plano del barrio"></canvas>
      <div class="g-palanca"><i></i></div>
      <div class="g-acciones"></div>
      <div class="g-noche" hidden></div><p class="g-nota" role="status"></p>
      <div class="g-panel" hidden></div>
    </main>`;
    this.q = (s) => raiz.querySelector(s);
    this.teclas = new Set();
    this.dir = { x: 0, z: 0 };
    this.pos = null;
    this.salto = -1;
    this.mund = { j: [], e: [] };
    this.etiquetas = new Map();
    this.hablado = new Map();
    this.ultimaFrase = 0;
    this.controles();
    this.antes = performance.now();
    this.cuadro = this.cuadro.bind(this);
    this.raf = requestAnimationFrame(this.cuadro);
    this.latido = setInterval(() => this.mandar(), 100);
  }

  nombre(id) { return this.v.jugadores.find((j) => j.id === id)?.nombre ?? '?'; }
  aspecto = (id) => this.v.jugadores.find((j) => j.id === id)?.aspecto ?? { cuerpo: 0, ropa: 0, pantalon: 0, piel: 0, pelo: 0, peinado: 0, extra: 0 };
  esBot = (id) => !!this.v.jugadores.find((j) => j.id === id)?.bot;
  color = (id) => ROPA[this.aspecto(id).ropa];

  controles() {
    const suelta = () => { this.teclas.clear(); this.palanca = null; };
    const MAPA_TECLAS = { arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd', arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r' };
    const escribe = (e) => e.target.matches?.('input, textarea');
    this.abajo = (e) => {
      if (escribe(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (MAPA_TECLAS[k] && !hayMision()) { this.teclas.add(MAPA_TECLAS[k]); e.preventDefault(); }
      if (e.repeat || hayMision() || e.target.closest?.('button')) return;
      const cuales = { e: ['reanimar', 'denunciar', 'mision'], ' ': ['reanimar', 'denunciar', 'mision'], q: ['gafar', 'inspeccionar'], f: ['metro'], r: ['apagon', 'urgencia'] }[k];
      const b = cuales?.map((g) => this.q(`.g-acciones [data-g="${g}"]:not(:disabled)`)).find(Boolean);
      if (b) { e.preventDefault(); this.hacer(b.dataset.g, b); }
    };
    this.arriba = (e) => { const t = MAPA_TECLAS[e.key.toLowerCase()]; if (t) this.teclas.delete(t); };
    addEventListener('keydown', this.abajo);
    addEventListener('keyup', this.arriba);
    addEventListener('blur', suelta);
    this.alMedir = () => this.m3?.medir();
    addEventListener('resize', this.alMedir);
    this.suelta = suelta;

    // La palanca aparece donde apoyas el dedo.
    const zona = this.q('.g3d');
    const pal = this.q('.g-palanca');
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
    this.raiz.onclick = (e) => { const b = e.target.closest('[data-g]'); if (b && !b.disabled) this.hacer(b.dataset.g, b); };
    this.q('.g-mini').onclick = () => this.q('.g-mini').classList.toggle('grande');
  }

  hacer(que, b) {
    const p = this.v.partida;
    if (que === 'tareas') {
      const s = this.q('.g-tareas').classList.toggle('abierta');
      this.q('.g-progreso').setAttribute('aria-expanded', s);
    } else if (que === 'mision') {
      const i = this.cercaMision;
      if (i == null) return;
      this.suelta();
      abrirMision(MAPAS[p.mapa].misiones[i], () => { this.enviar({ tipo: 'mision', i }); tocar('color'); });
    } else if (que === 'gafar') { this.enviar({ tipo: 'gafar', a: this.presa }); vibrar(60); }
    else if (que === 'inspeccionar') this.enviar({ tipo: que, a: this.vecino });
    else if (que === 'voto') { this.enviar({ tipo: 'voto', a: b.dataset.id || null }); }
    else if (['denunciar', 'metro', 'urgencia', 'reanimar', 'apagon'].includes(que)) this.enviar({ tipo: que });
    else if (['empezar', 'sala'].includes(que)) this.enviar({ tipo: que });
  }

  // --- Llega estado nuevo de la sala ---
  actualizar(v) {
    const antes = this.v?.partida;
    this.v = v;
    const p = v.partida;
    if (this.ronda !== v.ronda) {
      this.ronda = v.ronda;
      this.m3?.cerrar();
      cerrarMision();
      this.m3 = new Mundo3D(this.q('.g3d'), p.mapa, this.aspecto, this.esBot);
      this.sol = solidos(p.mapa);
      this.pos = null;
      this.salto = -1;
      this.cartaHasta = Date.now() + 7500;
      this.avisoVisto = 0;
      this.fondoMini = null;
      this.dibujarMini();
      this.hablado.clear();
      document.fonts?.ready.then(() => { this.fondoMini = null; });
    }
    this.hasta = p.quedan ? Date.now() + p.quedan : 0;
    this.listo = Date.now() + p.enfriar;
    this.oficioListo = Date.now() + p.oficioEspera;
    this.apagonListo = Date.now() + p.apagonEspera;
    const eraDeNoche = this.nocheHasta > Date.now();
    this.nocheHasta = p.apagon ? Date.now() + p.apagon : 0;
    if (p.apagon && !eraDeNoche) { this.nota('¡Apagón! Se ha ido la luz en el barrio.'); tocar('multa'); }
    if (p.aviso && p.aviso.n > this.avisoVisto) {
      this.avisoVisto = p.aviso.n;
      const x = p.aviso;
      const de = x.de && this.nombre(x.de);
      this.nota({
        renta: `${de} ha declarado ${x.hechas} de ${x.total} misiones.`,
        golpe: `Has oído un golpe cerca de ${x.sitio}.`,
        reanimado: `${de} te ha levantado. ¡Sigues en juego!`,
        reanimaste: `Has levantado a ${de}. Pregúntale qué ha visto.`,
      }[x.t]);
      tocar('entra');
      vibrar(80);
    }
    const pend = p.papel === 'vecino' ? p.misiones.filter((m) => !m.ok).map((m) => m.i) : [];
    this.pendientes = pend;
    this.m3.marcar(pend);
    const pct = Math.round(p.progreso * 100);
    this.q('.g-relleno').style.width = `${pct}%`;
    this.q('.g-progreso b').textContent = `Misiones ${pct} %`;
    const M = MAPAS[p.mapa].misiones;
    this.q('.g-tareas ol').innerHTML = p.papel === null ? '' : (p.papel === 'gafe' ? '<li class="g-ojo">Disimula: estas son tus misiones falsas.</li>' : '')
      + p.misiones.map((m) => `<li class="${m.ok ? 'hecho' : ''}" data-m="${m.i}"><i>➤</i><span>${esc(M[m.i].t)}</span><b></b></li>`).join('');
    if (antes && p.fase !== antes.fase) {
      cerrarMision();
      this.suelta();
      if (p.fase === 'reunion') { tocar('turno'); vibrar([90, 60, 90]); abrirChat(true, false); }
      if (p.fase === 'calle') abrirChat(false);
      if (p.fase === 'fin') { const gano = (p.ganador === 'gafes') === (p.papel === 'gafe'); tocar(p.papel && gano ? 'gana' : 'fin'); }
    }
    if (antes?.vivo && !p.vivo && p.fase !== 'reunion') { tocar('multa'); vibrar(300); cerrarMision(); }
    this.pintarPanel();
  }

  nota(t) {
    const e = this.q('.g-nota');
    e.textContent = t;
    e.classList.add('ver');
    clearTimeout(this.relojNota);
    this.relojNota = setTimeout(() => e.classList.remove('ver'), 6500);
  }

  mundo(m) {
    this.mund = m;
    if (m.x != null && m.s !== this.salto) {
      this.salto = m.s;
      this.pos = { x: m.x, z: m.z, r: this.pos?.r ?? 0 };
    }
  }
  mandar() {
    if (!this.pos || this.v?.partida.fase !== 'calle') return;
    const { x, z, r } = this.pos;
    const k = `${x.toFixed(2)},${z.toFixed(2)},${this.salto}`;
    if (k === this.mandado) return;
    this.mandado = k;
    this.enviar({ tipo: 'mueve', x, z, r, s: this.salto });
  }

  // --- Cada fotograma ---
  cuadro(ms) {
    this.raf = requestAnimationFrame(this.cuadro);
    const dt = Math.min(0.1, (ms - this.antes) / 1000);
    this.antes = ms;
    if (!this.m3) return;
    const p = this.v.partida;
    const yo = this.v.yo;
    if (this.pos && p.fase === 'calle' && !hayMision()) {
      let dx = (this.teclas.has('r') ? 1 : 0) - (this.teclas.has('l') ? 1 : 0);
      let dz = (this.teclas.has('d') ? 1 : 0) - (this.teclas.has('u') ? 1 : 0);
      if (this.palanca) { dx = this.palanca.dx; dz = this.palanca.dy; }
      const l = Math.hypot(dx, dz);
      if (l > 0.12) {
        const v = (VELOCIDAD * Math.min(1, l) * dt) / l;
        [this.pos.x, this.pos.z] = mover(p.mapa, this.sol, this.pos.x, this.pos.z, dx * v, dz * v);
        this.pos.r = Math.atan2(dx, dz);
      }
    }
    const lista = [...this.mund.j];
    if (this.pos) lista.push([yo, this.pos.x, this.pos.z, this.pos.r, p.vivo ? 0 : 1]);
    this.m3.poner(lista, this.mund.e);
    const primero = this.mund.j[0];
    const foco = this.pos ?? (primero ? { x: primero[1], z: primero[2] } : { x: 0, z: 0 });
    this.m3.cuadro(dt, foco, yo);
    this.ponerNombres(lista);
    const noche = this.nocheHasta > Date.now() && p.fase === 'calle';
    this.q('.g-noche').hidden = !noche || !p.vivo || p.papel === 'gafe';
    this.m3.oscurecer(noche);
    if (hayBocadillos()) colocar();
    this.cada = (this.cada ?? 0) + dt;
    if (this.cada > 0.12) { this.cada = 0; this.lento(foco); }
  }

  ponerNombres(lista) {
    const caja = this.q('.g-nombres');
    const p = this.v.partida;
    const calle = p.fase === 'calle';
    const hay = new Set();
    for (const [id] of lista) {
      hay.add(id);
      let e = this.etiquetas.get(id);
      if (!e) {
        e = document.createElement('span');
        e.textContent = this.nombre(id);
        caja.append(e);
        this.etiquetas.set(id, e);
      }
      if (calle) e.dataset.habla = id; else delete e.dataset.habla;
      e.className = id === this.v.yo ? 'yo' : p.gafes.includes(id) ? 'socio' : '';
      const q = this.m3.enPantalla(id);
      if (q) e.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px) translate(-50%, -100%)`;
    }
    for (const [id, e] of this.etiquetas) if (!hay.has(id)) { e.remove(); this.etiquetas.delete(id); }
  }

  // Lo que no hace falta mirar en cada fotograma.
  lento(foco) {
    const p = this.v.partida;
    const M = MAPAS[p.mapa];
    const cerca = (x, z, d) => this.pos && Math.hypot(x - this.pos.x, z - this.pos.z) < d;
    let mejor = null;
    for (const li of this.raiz.querySelectorAll('.g-tareas li[data-m]')) {
      const m = M.misiones[li.dataset.m];
      const d = Math.hypot(m.x - foco.x, m.z - foco.z);
      li.lastElementChild.textContent = li.classList.contains('hecho') ? '✓' : `${Math.round(d * METROS)} m`;
      li.firstElementChild.style.rotate = `${Math.atan2(m.z - foco.z, m.x - foco.x)}rad`;
      if (!li.classList.contains('hecho') && (!mejor || d < mejor.d)) mejor = { d, li };
    }
    for (const li of this.raiz.querySelectorAll('.g-tareas li[data-m]')) li.classList.toggle('cerca', li === mejor?.li);

    this.cercaMision = this.pendientes.find((i) => cerca(M.misiones[i].x, M.misiones[i].z, CERCA)) ?? null;
    const bs = [];
    const calle = p.fase === 'calle';
    if (calle && this.cercaMision !== null) bs.push(['mision', 'Hacer misión', 'oro']);
    if (calle && p.vivo) {
      const t = (hasta) => Math.ceil((hasta - Date.now()) / 1000);
      if (this.mund.e.some((e) => cerca(e[1], e[2], CERCA))) {
        bs.push(['denunciar', '¡Dar la voz!', 'pillar']);
        if (p.oficio === 'medico' && !p.usado) bs.push(['reanimar', 'Levantarle', 'verde']);
      }
      if (p.oficio === 'hacienda') {
        const v = this.mund.j.filter((o) => !o[4] && cerca(o[1], o[2], CERCA)).sort((a, b) => Math.hypot(a[1] - foco.x, a[2] - foco.z) - Math.hypot(b[1] - foco.x, b[2] - foco.z))[0];
        this.vecino = v?.[0];
        const s = t(this.oficioListo);
        bs.push(['inspeccionar', s > 0 ? `Inspeccionar (${s})` : 'Inspeccionar', 'verde', s > 0 || !v]);
      }
      if (p.oficio === 'metro' && M.metro.some(([x, z]) => cerca(x, z, CERCA))) { const s = t(this.oficioListo); bs.push(['metro', s > 0 ? `Metro (${s})` : 'Ir en metro', 'verde', s > 0]); }
      if (p.papel === 'gafe') {
        const s = Math.ceil((this.listo - Date.now()) / 1000);
        const presa = this.mund.j.filter((o) => !o[4] && !p.gafes.includes(o[0]) && cerca(o[1], o[2], ALCANCE))
          .sort((a, b) => Math.hypot(a[1] - foco.x, a[2] - foco.z) - Math.hypot(b[1] - foco.x, b[2] - foco.z))[0];
        this.presa = presa?.[0];
        bs.push(['gafar', s > 0 ? `Gafar (${s})` : 'Gafar', 'pillar', s > 0 || !presa]);
        if (M.metro.some(([x, z]) => cerca(x, z, CERCA))) bs.push(['metro', 'Ir en metro', '']);
        const n = t(this.apagonListo);
        bs.push(['apagon', n > 0 ? `Apagón (${n})` : 'Apagón', '', n > 0]);
      }
      if (p.urgencia && cerca(...M.salida, CERCA + 1)) bs.push(['urgencia', 'Convocar reunión', '']);
    }
    const html = bs.map(([g, t, c, no]) => `<button class="boton ${c}" data-g="${g}" ${no ? 'disabled' : ''}>${t}</button>`).join('');
    if (html !== this.htmlAcc) { this.htmlAcc = html; this.q('.g-acciones').innerHTML = html; }

    // Los bots saludan o sueltan su frase cuando pasas cerca.
    const ahora = Date.now();
    if (calle && p.vivo && this.pos && ahora - this.ultimaFrase > 3500) {
      for (const [id, x, z, , esp] of this.mund.j) {
        const j = this.v.jugadores.find((o) => o.id === id);
        if (!j?.bot || esp || !cerca(x, z, 3.4) || ahora - (this.hablado.get(id) ?? 0) < 24000) continue;
        this.hablado.set(id, ahora);
        this.ultimaFrase = ahora;
        const f = decir(j.nombre);
        mostrarBocadillo({ id, nombre: j.nombre, texto: f.texto, gesto: f.gesto });
        this.m3.saludar(id);
        tocar('mensaje');
        break;
      }
    }
    if (p.fase !== 'calle' && this.hasta) {
      const r = this.q('.g-reloj');
      if (r) r.textContent = `${Math.max(0, Math.ceil((this.hasta - ahora) / 1000))} s`;
    }
    if (this.cartaHasta && ahora > this.cartaHasta) { this.cartaHasta = 0; this.pintarPanel(); }
    this.dibujarMini();
  }

  dibujarMini() {
    const c = this.q('.g-mini');
    const m = MAPAS[this.v.partida.mapa];
    const [x0, z0, x1, z1] = m.limites;
    const E = 5;
    if (!this.fondoMini) {
      const f = plano(this.v.partida.mapa, E);
      const g = f.getContext('2d');
      g.fillStyle = '#8a5a44';
      for (const e of m.edificios) g.fillRect(e[0], e[1], e[2] - e[0], e[3] - e[1]);
      g.fillStyle = '#2f6fd6';
      for (const [x, z] of m.metro) g.fillRect(x - 0.9, z - 0.9, 1.8, 1.8);
      this.fondoMini = f;
      c.width = f.width;
      c.height = f.height;
      c.style.aspectRatio = `${x1 - x0} / ${z1 - z0}`;
    }
    const g = c.getContext('2d');
    g.drawImage(this.fondoMini, 0, 0);
    const punto = (x, z, r, color) => {
      g.beginPath();
      g.arc((x - x0) * E, (z - z0) * E, r, 0, 7);
      g.fillStyle = color;
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = '#1b1411';
      g.stroke();
    };
    for (const i of this.pendientes ?? []) punto(m.misiones[i].x, m.misiones[i].z, 9, '#ffd23e');
    if (this.pos) punto(this.pos.x, this.pos.z, 11, '#ffffff');
  }

  pintarPanel() {
    const p = this.v.partida;
    const panel = this.q('.g-panel');
    const cara = (id) => `<i class="g-cara" style="--c:${this.color(id)}"></i>`;
    let html = '';
    let clase = '';
    if (p.fase === 'reunion') {
      const puedo = p.vivo && !p.haVotado;
      const de = this.nombre(p.motivo.de);
      html = `<h2>¿Quién es el gafe? <span class="g-reloj"></span></h2>
        <p>${p.motivo.cuerpo ? `${esc(de)} ha encontrado a ${esc(this.nombre(p.motivo.cuerpo))} en el suelo.` : `${esc(de)} ha convocado una reunión.`}</p>
        <ul class="g-voto">${p.orden.map((id) => {
          const caido = p.caidos.includes(id);
          return `<li class="${caido ? 'caido' : ''}" data-habla="${id}"><button data-g="voto" data-id="${id}" ${puedo && !caido ? '' : 'disabled'} ${p.haVotado && p.mio === id ? 'aria-pressed="true"' : ''}>
            ${cara(id)}<span>${esc(this.nombre(id))}${id === this.v.yo ? ' (tú)' : ''}</span><b>Ha votado</b></button></li>`;
        }).join('')}</ul>
        ${puedo ? '<button class="boton" data-g="voto">No votar a nadie</button>' : `<p>${p.vivo ? 'Voto enviado. Esperando al resto.' : 'Ya no votas, pero puedes hablar con los demás que han caído.'}</p>`}`;
    } else if (p.fase === 'resultado') {
      const r = p.resultado;
      const votos = Object.entries(r.votos).reduce((a, [, v]) => { a[v ?? ''] = (a[v ?? ''] || 0) + 1; return a; }, {});
      html = `<h2>${r.sale ? `${esc(this.nombre(r.sale))} se va a casa en metro` : 'No se va nadie'}</h2>
        <p>${r.sale ? (r.eraGafe ? 'Era gafe.' : 'No era gafe.') : 'No ha habido acuerdo.'}</p>
        <ul class="g-votos">${Object.entries(votos).sort((a, b) => b[1] - a[1]).map(([id, n]) => `<li>${id ? cara(id) + esc(this.nombre(id)) : 'A nadie'} <b>${n}</b></li>`).join('')}</ul>`;
    } else if (p.fase === 'fin') {
      const manda = this.v.yo === this.v.anfitrion;
      html = `<h2>${p.ganador === 'gafes' ? 'Ganan los gafes' : 'Ganan los vecinos'}</h2>
        <p>${p.ganador === 'gafes' ? 'La mala suerte se queda en el barrio.' : p.progreso >= 1 ? 'Todas las misiones hechas.' : 'El barrio respira tranquilo.'}</p>
        <ul class="g-votos">${p.gafes.map((id) => `<li>${cara(id)}${esc(this.nombre(id))} <b>gafe</b></li>`).join('')}</ul>
        ${manda ? '<div class="fila"><button class="boton" data-g="sala">Volver a la sala</button><button class="boton oro" data-g="empezar">Otra partida</button></div>' : '<p>El anfitrión puede empezar otra partida.</p>'}`;
    } else if (this.cartaHasta) {
      clase = p.papel === 'gafe' ? 'carta-gafe' : 'carta-rol';
      const otros = p.gafes.filter((i) => i !== this.v.yo).map((i) => esc(this.nombre(i)));
      html = p.papel === 'gafe' ? `<h2>Eres el gafe</h2><p>Acércate a alguien que esté solo y gáfalo: se irá al suelo. Puedes moverte en metro y provocar un apagón.${otros.length ? ` Tu cómplice es ${otros.join(' y ')}.` : ''}</p>`
        : p.papel === 'vecino' ? `<h2>${p.oficio ? OFICIO[p.oficio][0] : 'Eres vecino'}</h2><p>${p.oficio ? OFICIO[p.oficio][1] : 'Sin oficio, pero con buen ojo.'} Haz tus misiones, marcadas en amarillo, y si ves a alguien en el suelo, da la voz.</p>`
          : '<h2>Estás mirando</h2><p>Juegas en la próxima partida.</p>';
    }
    panel.className = `g-panel ${clase} ${p.fase}`;
    panel.hidden = !html;
    if (html !== this.htmlPanel) { this.htmlPanel = html; panel.innerHTML = html; }
    // Los «Ha votado» se marcan aparte: así la lista no se rehace justo cuando alguien la está tocando.
    for (const li of panel.querySelectorAll('.g-voto li')) li.classList.toggle('voto', p.votado.includes(li.dataset.habla));
    this.raiz.firstElementChild.classList.toggle('parado', p.fase !== 'calle');
    colocar();
  }

  cerrar() {
    cancelAnimationFrame(this.raf);
    clearInterval(this.latido);
    removeEventListener('keydown', this.abajo);
    removeEventListener('keyup', this.arriba);
    removeEventListener('blur', this.suelta);
    removeEventListener('resize', this.alMedir);
    cerrarMision();
    clearTimeout(this.relojNota);
    this.m3?.cerrar();
    this.raiz.onclick = null;
  }
}
