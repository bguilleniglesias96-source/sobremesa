// La sala vive en el navegador del anfitrión: guarda el estado, valida cada
// acción y manda a cada jugador solo lo que puede ver.
import { nuevaPartida, actuar, decidirBot, jugadorActual, vistaPartida } from './ultima.js';
import { sacarNombre } from './bots.js';

export const MAX_JUGADORES = 8;
const TIEMPO_TURNO = 60000;
const TIEMPO_AUSENTE = 6000;
const REPARTO = 4000; // lo que tarda en verse el reparto; nadie juega mientras tanto

export const limpiarNombre = (n) => String(n ?? '').replace(/\s+/g, ' ').trim().slice(0, 16);

export class Sala {
  constructor({ codigo, juego = 'ultima', alCambiar = () => {}, ritmo = 1 }) {
    Object.assign(this, {
      codigo, juego, alCambiar, ritmo,
      jugadores: [], anfitrion: null, acumular: false, partida: null, limite: 0, serie: 1, ronda: 0, listo: 0,
    });
    this.relojes = [];
  }

  guardar() {
    const { codigo, juego, jugadores, anfitrion, acumular, partida, serie, ronda } = this;
    return { codigo, juego, jugadores, anfitrion, acumular, partida, serie, ronda };
  }

  static recuperar(datos, opciones) {
    const s = Object.assign(new Sala({ ...opciones, codigo: datos.codigo }), datos);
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
    if (this.partida) return { error: 'La partida ya ha empezado. Pide que te avisen al terminar.' };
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

  salir(id) {
    if (this.partida) return this.ausentar(id);
    this.jugadores = this.jugadores.filter((j) => j.id !== id);
    this.cambio();
  }

  recibir(id, a) {
    if (!a || typeof a !== 'object') return;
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
        if (this.jugadores.length < 2) return;
        this.partida = nuevaPartida(this.jugadores.map((j) => j.id), { acumular: this.acumular });
        this.ronda++;
        this.listo = Date.now() + REPARTO * this.ritmo;
        this.limite = 0;
        this.jugadaVista = null;
        this.dadoTirado = null;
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

  // Prepara lo siguiente que pasará solo: bots, ausentes y turnos agotados.
  programar() {
    this.parar();
    const p = this.partida;
    if (!p || p.ganador) { this.limite = 0; this.jugadaVista = null; return; }

    const reparto = Math.max(0, this.listo - Date.now());
    const luego = (ms, f) => this.relojes.push(setTimeout(f, reparto + ms * this.ritmo));
    const id = jugadorActual(p);
    const j = this.jugadores.find((x) => x.id === id);
    const clave = `${p.jugada}:${p.robada}`;

    if (j.bot) {
      this.limite = 0;
      // Si alguien se ha despistado, los bots dejan tiempo para pillarlo.
      const espera = (p.pillable ? 3000 : 1100) + Math.random() * 700;
      luego(espera, () => {
        if (p.manos[id].length === 2 && Math.random() < 0.85) this.aplicar(id, { tipo: 'ultima' });
        this.aplicar(id, decidirBot(p, id));
        this.cambio();
      });
    } else {
      // El límite se conserva si solo ha cambiado otra cosa (un aviso, alguien que entra).
      const tope = j.presente ? TIEMPO_TURNO : TIEMPO_AUSENTE;
      if (this.jugadaVista !== clave || !this.limite) this.limite = Date.now() + reparto + tope;
      else this.limite = Math.min(this.limite, Date.now() + reparto + tope);
      const quedan = Math.max(0, this.limite - Date.now() - reparto);
      luego(quedan, () => {
        const a = j.presente
          ? { tipo: p.robada !== null ? 'pasar' : 'robar' }
          : decidirBot(p, id);
        this.aplicar(id, a);
        this.cambio();
      });
    }
    this.jugadaVista = clave;

    const cazador = this.jugadores.find((x) => x.bot && x.id !== p.pillable);
    if (p.pillable && cazador && this.dadoTirado !== p.jugada) {
      this.dadoTirado = p.jugada;
      this.cazara = Math.random() < 0.5;
    }
    if (p.pillable && cazador && this.cazara) {
      luego(2300, () => {
        if (this.aplicar(cazador.id, { tipo: 'pillar' })) this.cambio();
      });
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
      quedan: this.limite ? Math.max(0, this.limite - Date.now()) : 0,
      partida: this.partida && vistaPartida(this.partida, id),
    };
  }
}
