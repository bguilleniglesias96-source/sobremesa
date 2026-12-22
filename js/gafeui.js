// Pantalla de «El Gafe»: une el mundo 3D, los mandos, la votación y las misiones.
import { Mundo3D, plano } from './gafe3d.js';
import { ROPA } from './personaje.js';
import { MAPAS, conCorte, mover, solidos } from './mapas.js';
import { ALCANCE, CERCA, VELOCIDAD } from './gafe.js';
import { Mandos } from './mandos.js';
import { abrirMision, cerrarMision, hayMision } from './misiones.js';
import { abrirChat, colocar, hayBocadillos, mostrarBocadillo } from './chat.js';
import { decir } from './frases.js';
import { TITULOS } from './cine.js';
import { ambientar, tocar, vibrar } from './sonido.js';

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const METROS = 3;
const OFICIO = {
  medico: ['Médico de la Seguridad Social', 'Una vez por partida puedes levantar a alguien del suelo. Sin cita previa.'],
  hacienda: ['Inspector de Hacienda', 'Ponte junto a alguien y mira cuántas misiones ha hecho de verdad. El gafe nunca hace ninguna.'],
  metro: ['Técnico de Metro', 'Tienes llave: puedes viajar de una boca de metro a otra.'],
  portera: ['Portera de la finca', 'Te enteras de todo: cuando alguien cae, oyes por dónde ha sido.'],
};

// Lo que el gafe puede montar desde su mapa: [emoji, nombre, qué hace]
const PUTADAS = {
  apagon: ['🔌', 'Apagón', 'Los vecinos se quedan a oscuras 14 s'],
  huelga: ['✊', 'Huelga general', 'Nadie puede hacer misiones en 15 s'],
  campana: ['🗳️', 'Campaña electoral', 'Propaganda por todas partes: 16 s sin mapa ni flechas'],
};
const PROPAGANDA = ['¡VÓTAME!', 'AHORA SÍ QUE SÍ', 'PROMETO PROMETER', 'MÁS ROTONDAS', 'YO NO FUI', 'EL CAMBIO DEL CAMBIO', 'CROQUETAS GRATIS', 'LO HAREMOS (YA VEREMOS)', 'MENOS LUNES'];

export class PantallaGafe {
  constructor(raiz, { enviar, barra }) {
    this.enviar = enviar;
    this.raiz = raiz;
    raiz.innerHTML = `<main class="gafe">
      <div class="g3d" aria-label="Mapa del barrio"></div><div class="g-nombres"></div>
      <div class="barra">${barra}</div>
      <section class="g-tareas" aria-label="Misiones"><button class="g-progreso" data-g="tareas" aria-expanded="false"><span class="g-relleno"></span><b></b></button><ol></ol></section>
      <div class="g-plano"><canvas class="g-mini" role="img" aria-label="Plano del barrio"></canvas><div class="g-cortes"></div><div class="g-sabo"></div></div>
      <div class="g-palanca"><i></i></div>
      <div class="g-acciones"></div>
      <div class="g-noche" hidden></div><div class="g-propaganda" aria-hidden="true" hidden>${Array.from({ length: 22 }, (_, k) => `<span style="left:${(k * 37) % 92}%;--y:${((k * 53) % 100) / 100};animation-delay:${-(k * 0.61) % 4}s;rotate:${((k * 29) % 40) - 20}deg">${PROPAGANDA[k % PROPAGANDA.length]}</span>`).join('')}</div>
      <p class="g-nota" role="status"></p><div class="g-cine" hidden><p></p></div><div class="g-intro" hidden></div>
      <div class="g-panel" hidden></div>
    </main>`;
    this.q = (s) => raiz.querySelector(s);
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
    this.mandos = new Mandos(this.q('.g3d'), this.q('.g-palanca'), {
      parado: hayMision,
      alPulsar: (k, e) => {
        const cuales = { e: ['reanimar', 'denunciar', 'mision'], ' ': ['reanimar', 'denunciar', 'mision'], q: ['gafar', 'inspeccionar'], f: ['metro'], r: ['sabotear', 'urgencia'] }[k];
        const b = cuales?.map((g) => this.q(`.g-acciones [data-g="${g}"]:not(:disabled)`)).find(Boolean);
        if (b) { e.preventDefault(); this.hacer(b.dataset.g, b); }
      },
    });
    this.suelta = this.mandos.suelta;
    this.alMedir = () => this.m3?.medir();
    addEventListener('resize', this.alMedir);
    this.raiz.onclick = (e) => { const b = e.target.closest('[data-g]'); if (b && !b.disabled) this.hacer(b.dataset.g, b); };
    this.q('.g-mini').onclick = () => this.abrirMapa();
  }

  abrirMapa(si = !this.q('.g-plano').classList.contains('grande')) {
    this.q('.g-plano').classList.toggle('grande', si);
    this.pintarSabotajes();
  }
  // Con el mapa abierto, el gafe elige qué montar y en qué calle.
  pintarSabotajes() {
    const p = this.v.partida;
    const puede = p.papel === 'gafe' && p.vivo && p.fase === 'calle' && this.q('.g-plano').classList.contains('grande');
    const s = Math.ceil((this.saboListo - Date.now()) / 1000);
    const no = s > 0 ? 'disabled' : '';
    const [x0, z0, x1, z1] = MAPAS[p.mapa].limites;
    const cortes = puede ? MAPAS[p.mapa].cortes.map(([n, a, b, c, d], k) => `<button data-g="sabotaje" data-t="mani" data-k="${k}" ${no} title="Manifestación en ${esc(n)}" aria-label="Manifestación en ${esc(n)}" style="left:${(((a + c) / 2 - x0) / (x1 - x0)) * 100}%;top:${(((b + d) / 2 - z0) / (z1 - z0)) * 100}%">📢</button>`).join('') : '';
    const lista = puede ? `<p>${s > 0 ? `Puedes volver a liarla en ${s} s.` : 'Toca un 📢 del mapa para cortar esa calle con una manifestación contra el Gobierno, o elige:'}</p>
      <div>${Object.entries(PUTADAS).map(([t, [e, n, q]]) => `<button data-g="sabotaje" data-t="${t}" ${no}><b>${e} ${n}</b><span>${q}</span></button>`).join('')}</div>` : '';
    if (cortes + lista === this.htmlSabo) return;
    this.htmlSabo = cortes + lista;
    this.q('.g-cortes').innerHTML = cortes;
    this.q('.g-sabo').innerHTML = lista;
  }

  hacer(que, b) {
    const p = this.v.partida;
    if (que === 'sabotear') this.abrirMapa();
    else if (que === 'sabotaje') { this.enviar({ tipo: 'sabotaje', t: b.dataset.t, k: Number(b.dataset.k) || 0 }); this.abrirMapa(false); }
    else if (que === 'tareas') {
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
    else if (['denunciar', 'metro', 'urgencia', 'reanimar'].includes(que)) this.enviar({ tipo: que });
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
      clearTimeout(this.relojFinal);
      clearTimeout(this.finalEspera);
      this.q('.g-intro').hidden = true;
      this.raiz.firstElementChild.classList.remove('rodando');
      cerrarMision();
      this.m3 = new Mundo3D(this.q('.g3d'), p.mapa, this.aspecto, this.esBot);
      this.sol = solidos(p.mapa);
      this.pos = null;
      this.salto = -1;
      this.finalVisto = false;
      this.presentado = false;
      this.avisoVisto = 0;
      this.muerteVista = 0;
      this.finCine();
      this.saboVisto = '';
      this.abrirMapa(false);
      this.fondoMini = null;
      this.dibujarMini();
      this.hablado.clear();
      document.fonts?.ready.then(() => { this.fondoMini = null; });
    }
    const M0 = MAPAS[p.mapa];
    this.hasta = p.quedan ? Date.now() + p.quedan : 0;
    this.listo = Date.now() + p.enfriar;
    this.oficioListo = Date.now() + p.oficioEspera;
    this.saboListo = Date.now() + p.saboEspera;
    this.sabo = p.sabo ? { ...p.sabo, hasta: Date.now() + p.sabo.quedan } : null;
    const cual = p.sabo ? `${p.sabo.t}${p.sabo.k}` : '';
    if (cual !== this.saboVisto) {
      this.saboVisto = cual;
      const calle = p.sabo?.t === 'mani' ? M0.cortes[p.sabo.k] : null;
      this.m3.manifestar(calle);
      if (cual) {
        this.nota({
          apagon: '¡Apagón! Se ha ido la luz en el barrio. La compañía dice que está «en ello».',
          mani: `Manifestación contra el Gobierno: cortan ${calle?.[0]}. Da un rodeo.`,
          huelga: 'Huelga general: hasta que acabe, nadie hace misiones.',
          campana: 'Empieza la campaña electoral. Buena suerte encontrando el mapa.',
        }[p.sabo.t]);
        tocar({ apagon: 'multa', mani: 'pitos', huelga: 'pitos', campana: 'uno' }[p.sabo.t]);
      }
    }
    if (p.muerte && p.muerte.n > this.muerteVista) { this.muerteVista = p.muerte.n; this.empezarCine(p.muerte.arma); }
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
    }
    // En un móvil lento el barrio tarda en montarse: aun así, la presentación se ve al menos unos segundos.
    if (!this.presentado && (p.fase === 'intro' || (p.fase === 'calle' && p.recien))) { this.presentar(p); this.introHasta = Date.now() + 9000; }
    if (this.presentado === true && !['intro', 'calle'].includes(p.fase)) this.finIntro();
    if (p.fase === 'fin' && !this.finalVisto) this.empezarFinal(p);
    this.pintarPanel();
    this.musica();
  }
  musica() {
    const p = this.v.partida;
    const cual = this.presentado === true || p.fase === 'intro' ? 'intro'
      : p.fase === 'fin' ? (p.ganador === 'gafes' ? 'pierde' : 'gana')
      : p.fase !== 'calle' ? 'votar'
      : this.sabo?.t === 'apagon' && this.sabo.hasta > Date.now() ? 'apagon' : p.mapa;
    ambientar(true, cual);
  }

  // Todos en fila y tú en el centro, con lo que te ha tocado ser.
  presentar(p) {
    this.presentado = true;
    const gafe = p.papel === 'gafe';
    this.m3.presentar(gafe ? p.gafes : p.orden, this.v.yo, gafe);
    const c = this.q('.g-intro');
    const o = p.oficio && OFICIO[p.oficio];
    const otros = p.gafes.filter((i) => i !== this.v.yo).map((i) => esc(this.nombre(i)));
    const n = p.cuantosGafes;
    c.className = `g-intro ${gafe ? 'malo' : ''}`;
    c.innerHTML = `<div class="i-alto"><h2>${gafe ? 'Eres el gafe' : p.papel ? (o ? o[0] : 'Eres vecino') : 'Estás mirando'}</h2>
        <p>${gafe ? (otros.length ? `Tu cómplice es ${otros.join(' y ')}.` : 'Nadie más lo sabe.') : `Hay <b>${n === 1 ? 'un gafe' : `${n} gafes`}</b> entre vosotros.`}</p></div>
      <p class="i-bajo">${gafe ? 'Tumba a quien pilles solo, disimula y líala con «Sabotear».' : p.papel ? `${o ? `${o[1]} ` : ''}Haz las misiones marcadas en amarillo y, si ves a alguien en el suelo, da la voz.` : 'Juegas en la próxima partida.'}</p>`;
    c.hidden = false;
    this.raiz.firstElementChild.classList.add('rodando');
    tocar(gafe ? 'susto' : 'telon');
  }
  finIntro() {
    this.presentado = 'ya';
    this.m3.cortar();
    this.q('.g-intro').hidden = true;
    this.raiz.firstElementChild.classList.remove('rodando');
    if (this.v.partida?.fase === 'calle') tocar('turno');
    this.pintarPanel();
  }
  // La escena de quien gana se queda detrás; el resultado sale cuando ya se ha visto.
  empezarFinal(p) {
    this.finalVisto = true;
    this.finalListo = false;
    if (this.relojesCine) { this.finalEspera = setTimeout(() => { if (this.v.partida?.fase === 'fin') { this.finCine(); this.finalVisto = false; this.actualizar(this.v); } }, 3700); return; }
    this.q('.g-intro').hidden = true;
    const gano = p.papel && (p.ganador === 'gafes') === (p.papel === 'gafe');
    this.m3.terminar(p.ganador, p.orden.map((id) => ({ id, yo: id === this.v.yo, gafe: p.gafes.includes(id) })));
    tocar(!p.papel || gano ? 'gana' : 'fin');
    const c = this.q('.g-intro');
    c.className = `g-intro final ${p.ganador === 'gafes' ? 'malo' : ''}`;
    c.innerHTML = `<div class="i-alto"><h2>${!p.papel ? (p.ganador === 'gafes' ? 'Ganan los gafes' : 'Ganan los vecinos') : gano ? '¡Victoria!' : 'Derrota'}</h2>
      <p>${p.ganador === 'gafes' ? 'La mala suerte se queda en el barrio.' : p.progreso >= 1 ? 'Todas las misiones hechas. ¡Fiesta en la plaza!' : 'Gafe descubierto. ¡Fiesta en la plaza!'}</p></div>`;
    c.hidden = false;
    this.raiz.firstElementChild.classList.add('rodando');
    this.relojFinal = setTimeout(() => { if (this.v.partida?.fase !== 'fin') return; this.finalListo = true; c.hidden = true; this.raiz.firstElementChild.classList.remove('rodando'); this.pintarPanel(); }, 5200);
  }

  empezarCine(arma) {
    cerrarMision();
    this.suelta();
    this.abrirMapa(false);
    const dura = this.m3.rodar(arma, this.v.yo);
    const c = this.q('.g-cine');
    c.hidden = false;
    c.classList.remove('dado');
    this.raiz.firstElementChild.classList.add('rodando');
    tocar(['maceta', 'piano'].includes(arma) ? 'silbido' : 'susto');
    this.relojesCine = [
      setTimeout(() => { c.classList.add('dado'); c.firstElementChild.textContent = TITULOS[arma] ?? 'Te han gafado'; tocar(arma === 'disparo' ? 'pum' : 'porrazo'); vibrar([220, 60, 120]); }, 1550),
      setTimeout(() => this.finCine(), dura),
    ];
  }
  finCine() {
    if (this.relojesCine) this.m3?.cortar();
    this.relojesCine?.forEach(clearTimeout);
    this.relojesCine = null;
    const c = this.q('.g-cine');
    c.hidden = true;
    c.firstElementChild.textContent = '';
    this.raiz.firstElementChild.classList.remove('rodando');
    if (this.v) this.pintarPanel();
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
    if (this.presentado === true && p.fase === 'calle' && ((this.m3.cine?.t ?? 9) > 4.3 || Date.now() > this.introHasta)) this.finIntro();
    if (this.pos && p.fase === 'calle' && !hayMision() && this.presentado !== true) {
      const u = this.mandos.rumbo();
      if (u) {
        const libre = this.sabo?.t === 'mani' && this.sabo.hasta > Date.now() && p.vivo && p.papel !== 'gafe' ? conCorte(this.sol, MAPAS[p.mapa].cortes[this.sabo.k].slice(1), this.pos.x, this.pos.z) : this.sol;
        [this.pos.x, this.pos.z] = mover(p.mapa, libre, this.pos.x, this.pos.z, u.x * VELOCIDAD * dt, u.z * VELOCIDAD * dt);
        this.pos.r = Math.atan2(u.x, u.z);
      }
    }
    const lista = [...this.mund.j];
    if (this.pos) lista.push([yo, this.pos.x, this.pos.z, this.pos.r, p.vivo ? 0 : 1]);
    this.m3.poner(lista, this.mund.e);
    const primero = this.mund.j[0];
    const foco = this.pos ?? (primero ? { x: primero[1], z: primero[2] } : { x: 0, z: 0 });
    this.m3.cuadro(dt, foco, yo);
    this.ponerNombres(lista);
    const hay = (t) => this.sabo?.t === t && this.sabo.hasta > Date.now() && p.fase === 'calle';
    const noche = hay('apagon');
    const campana = hay('campana') && p.vivo && p.papel === 'vecino';
    if (this.q('.g-propaganda').hidden === campana) { this.q('.g-propaganda').hidden = !campana; this.raiz.firstElementChild.classList.toggle('en-campana', campana); }
    if (this.saboVisto && this.sabo && this.sabo.hasta < Date.now()) { this.m3.manifestar(null); this.sabo = null; }
    this.q('.g-noche').hidden = !noche || !p.vivo || p.papel === 'gafe';
    this.m3.oscurecer(noche);
    if (hayBocadillos()) colocar();
    this.cada = (this.cada ?? 0) + dt;
    if (this.cada > 0.12) { this.cada = 0; this.lento(foco); this.musica(); }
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
    const huelga = this.sabo?.t === 'huelga' ? Math.ceil((this.sabo.hasta - Date.now()) / 1000) : 0;
    if (calle && this.cercaMision !== null) bs.push(['mision', huelga > 0 ? `En huelga (${huelga})` : 'Hacer misión', 'oro', huelga > 0]);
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
        const n = t(this.saboListo);
        bs.push(['sabotear', n > 0 ? `Sabotear (${n})` : 'Sabotear', '']);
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
    this.pintarSabotajes();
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
      this.q('.g-cortes').style.setProperty('--forma', `${x1 - x0} / ${z1 - z0}`);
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
    if (this.sabo?.t === 'mani') {
      const [, a, b, q, d] = m.cortes[this.sabo.k];
      g.fillStyle = '#d3213a';
      g.fillRect((a - x0) * E, (b - z0) * E, (q - a) * E, (d - b) * E);
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect((a - x0) * E, (b - z0) * E, (q - a) * E, (d - b) * E);
    }
    for (const i of this.pendientes ?? []) punto(m.misiones[i].x, m.misiones[i].z, 9, '#ffd23e');
    if (this.pos) punto(this.pos.x, this.pos.z, 11, '#ffffff');
  }

  pintarPanel() {
    const p = this.v.partida;
    if (this.raiz.firstElementChild.classList.contains('rodando') || (p.fase === 'fin' && !this.finalListo)) { this.q('.g-panel').hidden = true; return; }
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
    this.mandos.cerrar();
    clearTimeout(this.relojFinal);
    removeEventListener('resize', this.alMedir);
    cerrarMision();
    clearTimeout(this.relojNota);
    this.relojesCine?.forEach(clearTimeout);
    clearTimeout(this.finalEspera);
    this.m3?.cerrar();
    this.raiz.onclick = null;
  }
}
