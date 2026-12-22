// La sala vive en el navegador del anfitrión: guarda el estado, valida cada
// acción y manda a cada jugador solo lo que puede ver.
import { nuevaPartida, actuar, multar, decidirBot, jugadorActual, vistaPartida } from './ultima.js';
import { sacarNombre } from './bots.js';
import { Partida } from './gafe.js';
import { MAPAS } from './mapas.js';
import { Espera } from './espera.js';
import { decir } from './frases.js';
import { aspectoDeBot, limpiarAspecto } from './personaje.js';

export const JUEGOS = {
  ultima: { nombre: 'La Última', min: 2, max: 8 },
  gafe: { nombre: 'El Gafe', min: 4, max: 10 },
};
export const MAX_MENSAJE = 120;
export const TIEMPO_TURNO = 25000;
export const TIEMPO_UNO = 5000;
const TIEMPO_AUSENTE = 6000;
const REPARTO = 4000; // lo que tarda en verse el reparto; nadie juega mientras tanto

// El Gafe: lo que tarda el tren en llegar y lo que dura la presentación de personajes.
export const VIAJE = 4200;
export const INTRO = 6500;

export const limpiarNombre = (n) => String(n ?? '').replace(/\s+/g, ' ').trim().slice(0, 16);

export class Sala {
  constructor({ codigo, juego = 'ultima', alCambiar = () => {}, alHablar = () => {}, ritmo = 1 }) {
    Object.assign(this, {
      codigo, juego, alCambiar, alHablar, ritmo,
      jugadores: [], anfitrion: null, acumular: false, partida: null, limite: 0, serie: 1, ronda: 0, listo: 0, uno: {}, charla: [], mapa: 'sol', porCabeza: 5, alMundo: () => {},
    });
    this.relojes = [];
    this.espera = null;
  }

  // Lo que se mueve en tiempo real: el vagón de espera o la calle.
  mundo(id) { return this.partida ? this.partida.mundo(id) : this.espera?.mundo(id); }

  get max() { return JUEGOS[this.juego].max; }

  guardar() {
    const { codigo, juego, jugadores, anfitrion, acumular, serie, ronda, charla, mapa, porCabeza } = this;
    // «El Gafe» va en tiempo real: si el anfitrión recarga, se vuelve a la sala.
    const partida = juego === 'gafe' ? null : this.partida;
    return { mapa, porCabeza, codigo, juego, jugadores, anfitrion, acumular, partida, serie, ronda, charla };
  }

  static recuperar(datos, opciones) {
    const s = Object.assign(new Sala({ ...opciones, codigo: datos.codigo }), datos);
    if (s.partida) s.partida.sinAvisar ??= {};
    s.jugadores.forEach((j) => { j.presente = j.bot || j.id === s.anfitrion; });
    s.programar();
    return s;
  }

  porToken(token) { return this.jugadores.find((j) => j.token && j.token === token); }
  nombre = (id) => this.jugadores.find((j) => j.id === id)?.nombre ?? '?';

  // Devuelve { id } o { error }. El token solo lo conoce su dueño y sirve para volver.
  entrar(token, nombre, aspecto) {
    if (typeof token !== 'string' || token.length < 8) return { error: 'No se ha podido entrar.' };
    const ya = this.porToken(token);
    if (ya) {
      ya.presente = true;
      this.relevar(ya.id, false);
      this.cambio();
      return { id: ya.id };
    }
    // Si la partida ya ha empezado, entra a mirar y juega en la siguiente ronda.
    if (this.jugadores.length >= this.max) return { error: 'La sala está llena.' };
    let limpio = limpiarNombre(nombre) || 'Sin nombre';
    const base = limpio;
    for (let i = 2; this.jugadores.some((j) => j.nombre === limpio); i++) limpio = `${base} ${i}`;
    const j = { id: `j${this.serie++}`, token, nombre: limpio, bot: false, presente: true, victorias: 0, aspecto: limpiarAspecto(aspecto) };
    this.jugadores.push(j);
    this.anfitrion ??= j.id;
    this.cambio();
    return { id: j.id };
  }

  ausentar(id) {
    const j = this.jugadores.find((x) => x.id === id);
    if (!j || !j.presente) return;
    j.presente = false;
    this.relevar(id, true);
    this.cambio();
  }

  juega(id) { return !!this.partida?.orden.includes(id); }

  // Mientras alguien no está, un bot anda por él.
  relevar(id, bot) {
    const j = this.juego === 'gafe' && this.partida?.j[id];
    if (j) Object.assign(j, { bot, plan: null, salto: j.salto + 1 });
  }

  salir(id) {
    if (this.juega(id)) return this.ausentar(id);
    this.jugadores = this.jugadores.filter((j) => j.id !== id);
    this.cambio();
  }

  hablar(id, texto) {
    const j = this.jugadores.find((x) => x.id === id);
    const limpio = String(texto ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_MENSAJE);
    if (!j || !limpio || Date.now() - (j.hablo ?? 0) < 600) return; // sin ráfagas
    j.hablo = Date.now();
    const m = { id, nombre: j.nombre, texto: limpio };
    this.publicar(m);
    if (this.juego === 'ultima') this.replicar(0.5);
  }

  publicar(m) {
    const oye = this.juego === 'gafe' && this.partida ? this.partida.oyen(m.id) : null;
    if (!oye) this.charla = [...this.charla.slice(-29), m];
    this.alHablar(m, oye);
  }

  // De vez en cuando, un bot suelta en el chat una frase de las suyas.
  replicar(prob, espera = 1500, vale = () => true) {
    if (Date.now() < (this.fraseLibre ?? 0) || Math.random() > prob) return;
    const bots = this.jugadores.filter((j) => j.bot && vale(j));
    if (!bots.length) return;
    this.fraseLibre = Date.now() + 9000 * this.ritmo;
    const j = bots[Math.floor(Math.random() * bots.length)];
    setTimeout(() => {
      if (!this.jugadores.includes(j) || !vale(j) || this.cerrada) return;
      const f = decir(j.nombre);
      this.publicar({ id: j.id, nombre: j.nombre, texto: f.texto, gesto: f.gesto });
    }, (espera + Math.random() * 1200) * this.ritmo);
  }

  recibir(id, a) {
    if (!a || typeof a !== 'object') return;
    if (a.tipo === 'chat') { this.hablar(id, a.texto); return; }
    const manda = id === this.anfitrion;
    switch (a.tipo) {
      case 'bot':
        if (!manda || this.partida || this.jugadores.length >= this.max) return;
        {
          const nombre = sacarNombre(this.jugadores.map((j) => j.nombre));
          this.jugadores.push({ id: `j${this.serie++}`, bot: true, presente: true, victorias: 0, nombre, aspecto: aspectoDeBot(nombre) });
        }
        break;
      case 'aspecto': {
        // Cada uno cambia solo el suyo.
        const j = this.jugadores.find((x) => x.id === id);
        if (!j) return;
        j.aspecto = limpiarAspecto(a.valor);
        break;
      }
      case 'quitar':
        if (!manda || this.partida || a.id === this.anfitrion) return;
        this.jugadores = this.jugadores.filter((j) => j.id !== a.id);
        break;
      case 'acumular':
        if (!manda || this.partida) return;
        this.acumular = !!a.valor;
        break;
      case 'mapa':
        if (!manda || this.partida || !Object.hasOwn(MAPAS, a.valor)) return;
        this.mapa = a.valor;
        break;
      case 'porCabeza':
        if (!manda || this.partida || ![3, 5, 10].includes(a.valor)) return;
        this.porCabeza = a.valor;
        break;
      case 'empezar':
        if (!manda || (this.partida && !this.partida.ganador)) return;
        // Quien se sentó a mirar y se ha ido no entra en la ronda.
        if (this.partida) this.jugadores = this.jugadores.filter((j) => j.presente || this.juega(j.id));
        if (this.jugadores.length < JUEGOS[this.juego].min) return;
        if (this.juego === 'gafe') {
          this.partida = new Partida({ mapa: this.mapa, porCabeza: this.porCabeza, intro: (this.partida ? INTRO : VIAJE + INTRO) * this.ritmo, jugadores: this.jugadores.map((j) => ({ id: j.id, bot: j.bot || !j.presente })) });
          this.ronda++;
          this.listo = 0;
          break;
        }
        this.partida = nuevaPartida(this.jugadores.map((j) => j.id), { acumular: this.acumular });
        this.ronda++;
        this.listo = Date.now() + REPARTO * this.ritmo;
        this.limite = 0;
        this.jugadaVista = null;
        this.uno = {};
        break;
      case 'sala':
        if (!manda || !this.partida) return;
        this.partida = null;
        this.jugadores = this.jugadores.filter((j) => j.presente);
        break;
      default:
        if (this.juego === 'gafe' && !this.partida) { if (a.tipo === 'mueve') this.espera?.mover(id, a); return; }
        if (this.juego === 'gafe') { if (!this.accionGafe(() => this.partida.accion(id, a))) return; break; }
        if (!this.partida || Date.now() < this.listo || !this.aplicar(id, a)) return;
    }
    this.cambio();
  }

  accionGafe(hacer) {
    const p = this.partida;
    const { ganador, fase } = p;
    const cambio = hacer();
    if (!ganador && p.ganador) {
      for (const j of p.lista()) if (j.gafe === (p.ganador === 'gafes')) this.jugadores.find((x) => x.id === j.id).victorias++;
    }
    if (fase !== p.fase && p.fase === 'reunion') {
      const habla = (j) => this.partida === p && p.fase === 'reunion' && p.j[j.id]?.vivo;
      this.fraseLibre = 0;
      this.replicar(1, 2500, habla);
      this.fraseLibre = 0;
      this.replicar(0.7, 9000, habla);
    }
    return cambio;
  }

  aplicar(id, a) {
    const p = this.partida;
    const acabada = !!p.ganador;
    const vale = actuar(p, id, a, this.nombre);
    if (vale && this.juego === 'ultima' && (a.tipo === 'uno' || (a.tipo === 'jugar' && /^(\+4|gira)$/.test(p.mesa.at(-1).valor)))) this.replicar(0.35);
    if (vale && !acabada && p.ganador) {
      this.jugadores.find((j) => j.id === p.ganador).victorias++;
    }
    return vale;
  }

  cambio() {
    this.programar();
    this.alCambiar();
  }

  parar() {
    this.relojes.forEach(clearTimeout);
    this.relojes = [];
  }

  // Prepara lo siguiente que pasará solo: bots, ausentes, turnos agotados y avisos olvidados.
  programar() {
    this.parar();
    const p = this.partida;
    if (!p && this.juego === 'gafe') {
      const tipo = MAPAS[this.mapa].espera;
      this.espera ??= new Espera(tipo);
      this.espera.poner(tipo);
      this.espera.sincronizar(this.jugadores);
      this.relojes.push(setInterval(() => { this.espera.tick(); this.alMundo(); }, 100));
      return;
    }
    if (!p || p.ganador) { this.limite = 0; this.jugadaVista = null; this.uno = {}; return; }

    if (this.juego === 'gafe') {
      this.relojes.push(setInterval(() => {
        const cambio = this.accionGafe(() => p.tick());
        this.alMundo();
        if (cambio || p.ganador) this.cambio();
      }, 100));
      return;
    }
    const ahora = Date.now();
    const reparto = Math.max(0, this.listo - ahora);
    const cuando = (t, f) => this.relojes.push(setTimeout(f, Math.max(0, t - ahora)));
    this.programarUno(p, ahora, cuando);

    const id = jugadorActual(p);
    const j = this.jugadores.find((x) => x.id === id);
    if (j.bot) {
      this.limite = 0;
      cuando(ahora + reparto + (1300 + Math.random() * 900) * this.ritmo, () => {
        this.aplicar(id, decidirBot(p, id));
        this.cambio();
      });
    } else {
      // El límite se conserva si solo ha cambiado otra cosa (un aviso, alguien que entra).
      const tope = ahora + reparto + (j.presente ? TIEMPO_TURNO : TIEMPO_AUSENTE) * this.ritmo;
      if (this.jugadaVista !== p.jugada || !this.limite) this.limite = tope;
      else if (!j.presente) this.limite = Math.min(this.limite, tope);
      // Quien roba al final del tiempo tiene un momento para decidir.
      if (p.robada !== null && this.robadaVista !== p.robada) this.limite = Math.max(this.limite, ahora + 8000 * this.ritmo);
      cuando(this.limite, () => {
        const a = j.presente
          ? { tipo: p.robada !== null ? 'pasar' : 'robar' }
          : decidirBot(p, id);
        this.aplicar(id, a);
        this.cambio();
      });
    }
    this.jugadaVista = p.jugada;
    this.robadaVista = p.robada;
  }

  // Cinco segundos para decir «¡Uno!». Los bots suelen acordarse, pero no siempre.
  programarUno(p, ahora, cuando) {
    for (const id of Object.keys(this.uno)) if (!p.sinAvisar[id]) delete this.uno[id];
    for (const id of Object.keys(p.sinAvisar)) {
      const j = this.jugadores.find((x) => x.id === id);
      this.uno[id] ??= {
        hasta: ahora + TIEMPO_UNO * this.ritmo,
        solo: (j.bot || !j.presente) && Math.random() < 0.85 ? ahora + (700 + Math.random() * 2300) * this.ritmo : 0,
      };
      const { hasta, solo } = this.uno[id];
      if (solo) cuando(solo, () => { if (this.aplicar(id, { tipo: 'uno' })) this.cambio(); });
      cuando(hasta, () => { if (multar(p, id, this.nombre)) this.cambio(); });
    }
  }

  vista(id) {
    return {
      codigo: this.codigo,
      juego: this.juego,
      yo: id,
      anfitrion: this.anfitrion,
      acumular: this.acumular,
      mapa: this.mapa,
      porCabeza: this.porCabeza,
      jugadores: this.jugadores.map(({ id: i, nombre, bot, presente, victorias, aspecto }) =>
        ({ id: i, nombre, bot, presente, victorias, aspecto })),
      ronda: this.ronda,
      reparto: Math.max(0, this.listo - Date.now()),
      uno: Object.fromEntries(Object.entries(this.uno).map(([i, u]) => [i, Math.max(0, u.hasta - Date.now())])),
      quedan: this.limite ? Math.max(0, this.limite - Date.now()) : 0,
      partida: this.partida && (this.juego === 'gafe' ? this.partida.vista(id) : vistaPartida(this.partida, id)),
    };
  }
}
