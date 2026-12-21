// La sala vive en el navegador del anfitrión: guarda el estado, valida cada
// acción y manda a cada jugador solo lo que puede ver.
import { nuevaPartida, actuar, multar, decidirBot, jugadorActual, vistaPartida } from './ultima.js';
import { sacarNombre } from './bots.js';

export const MAX_JUGADORES = 8;
export const MAX_MENSAJE = 120;
export const TIEMPO_TURNO = 25000;
export const TIEMPO_UNO = 5000;
const TIEMPO_AUSENTE = 6000;
const REPARTO = 4000; // lo que tarda en verse el reparto; nadie juega mientras tanto

export const limpiarNombre = (n) => String(n ?? '').replace(/\s+/g, ' ').trim().slice(0, 16);

export class Sala {
  constructor({ codigo, juego = 'ultima', alCambiar = () => {}, alHablar = () => {}, ritmo = 1 }) {
    Object.assign(this, {
      codigo, juego, alCambiar, alHablar, ritmo,
      jugadores: [], anfitrion: null, acumular: false, partida: null, limite: 0, serie: 1, ronda: 0, listo: 0, uno: {}, charla: [],
    });
    this.relojes = [];
  }

  guardar() {
    const { codigo, juego, jugadores, anfitrion, acumular, partida, serie, ronda, charla } = this;
    return { codigo, juego, jugadores, anfitrion, acumular, partida, serie, ronda, charla };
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
  entrar(token, nombre) {
    if (typeof token !== 'string' || token.length < 8) return { error: 'No se ha podido entrar.' };
    const ya = this.porToken(token);
    if (ya) {
      ya.presente = true;
      this.cambio();
      return { id: ya.id };
    }
    // Si la partida ya ha empezado, entra a mirar y juega en la siguiente ronda.
    if (this.jugadores.length >= MAX_JUGADORES) return { error: 'La sala está llena.' };
    let limpio = limpiarNombre(nombre) || 'Sin nombre';
    const base = limpio;
    for (let i = 2; this.jugadores.some((j) => j.nombre === limpio); i++) limpio = `${base} ${i}`;
    const j = { id: `j${this.serie++}`, token, nombre: limpio, bot: false, presente: true, victorias: 0 };
    this.jugadores.push(j);
    this.anfitrion ??= j.id;
    this.cambio();
    return { id: j.id };
  }

  ausentar(id) {
    const j = this.jugadores.find((x) => x.id === id);
    if (!j || !j.presente) return;
    j.presente = false;
    this.cambio();
  }

  juega(id) { return !!this.partida?.orden.includes(id); }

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
    this.charla = [...this.charla.slice(-29), m];
    this.alHablar(m);
  }

  recibir(id, a) {
    if (!a || typeof a !== 'object') return;
    if (a.tipo === 'chat') { this.hablar(id, a.texto); return; }
    const manda = id === this.anfitrion;
    switch (a.tipo) {
      case 'bot':
        if (!manda || this.partida || this.jugadores.length >= MAX_JUGADORES) return;
        this.jugadores.push({
          id: `j${this.serie++}`, bot: true, presente: true, victorias: 0,
          nombre: sacarNombre(this.jugadores.map((j) => j.nombre)),
        });
        break;
      case 'quitar':
        if (!manda || this.partida || a.id === this.anfitrion) return;
        this.jugadores = this.jugadores.filter((j) => j.id !== a.id);
        break;
      case 'acumular':
        if (!manda || this.partida) return;
        this.acumular = !!a.valor;
        break;
      case 'empezar':
        if (!manda || (this.partida && !this.partida.ganador)) return;
        // Quien se sentó a mirar y se ha ido no entra en la ronda.
        if (this.partida) this.jugadores = this.jugadores.filter((j) => j.presente || this.juega(j.id));
        if (this.jugadores.length < 2) return;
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
        if (!this.partida || Date.now() < this.listo || !this.aplicar(id, a)) return;
    }
    this.cambio();
  }

  aplicar(id, a) {
    const p = this.partida;
    const acabada = !!p.ganador;
    const vale = actuar(p, id, a, this.nombre);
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
    if (!p || p.ganador) { this.limite = 0; this.jugadaVista = null; this.uno = {}; return; }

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
      jugadores: this.jugadores.map(({ id: i, nombre, bot, presente, victorias }) =>
        ({ id: i, nombre, bot, presente, victorias })),
      ronda: this.ronda,
      reparto: Math.max(0, this.listo - Date.now()),
      uno: Object.fromEntries(Object.entries(this.uno).map(([i, u]) => [i, Math.max(0, u.hasta - Date.now())])),
      quedan: this.limite ? Math.max(0, this.limite - Date.now()) : 0,
      partida: this.partida && vistaPartida(this.partida, id),
    };
  }
}
