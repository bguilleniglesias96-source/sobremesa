// «El Gafe»: uno (o dos) traen mala suerte. A quien tocan se va al suelo.
// Sin pantalla ni red. El tiempo entra como argumento para poder probarlo.
import { MAPAS, Rejilla, conCorte, libre, mover, solidos } from './mapas.js';

export const VELOCIDAD = 5.2;
export const ALCANCE = 2.2;
export const CERCA = 3;
export const VISTA = 17;
export const OIDO = 9;
const ENFRIAR = 30000;
const INSPECCION = 25000;
const BILLETE = 12000;
const SABO_ESPERA = 40000;
// Putadas que el gafe lanza desde su mapa, con su duración.
export const SABOTAJES = { apagon: 14000, mani: 22000, huelga: 15000, campana: 16000 };
export const ARMAS = ['pez', 'adoquin', 'disparo', 'maceta', 'jamon', 'piano', 'paella'];
export const VISTA_A_OSCURAS = 6;
// Oficios de los vecinos, uno de cada como mucho.
export const OFICIOS = ['medico', 'hacienda', 'metro', 'portera'];
const REUNION = 60000;
const RESULTADO = 7000;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const red = (n) => Math.round(n * 100) / 100;

export class Partida {
  constructor({ mapa, jugadores, porCabeza = 5, ahora = Date.now(), azar = Math.random, intro = 0 }) {
    const m = MAPAS[mapa];
    const puesta = ahora;
    ahora += intro; // las esperas cuentan desde que se baja del tren
    Object.assign(this, {
      tipo: 'gafe', mapa, azar, orden: jugadores.map((j) => j.id), j: {}, cuerpos: [], fase: intro ? 'intro' : 'calle', hasta: intro ? ahora : 0,
      votos: {}, votoBot: {}, motivo: null, resultado: null, ganador: null, sabidos: [], sabo: null, saboListo: ahora + SABO_ESPERA * 0.5, antes: puesta, empezo: ahora,
      intro, rejilla: new Rejilla(mapa), solidos: solidos(mapa), m,
    });
    const barajar = (l) => l.map((v) => [azar(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const gafes = new Set(barajar(this.orden).slice(0, this.orden.length >= 8 ? 2 : 1));
    for (const { id, bot } of jugadores) {
      const mis = barajar(m.misiones.map((_, i) => i)).slice(0, porCabeza).map((i) => ({ i, ok: false }));
      this.j[id] = { id, bot, gafe: gafes.has(id), vivo: true, fuera: false, mis, listo: ahora + ENFRIAR * 0.7, urgencia: true, salto: 0, oficio: null, usado: false, oficioListo: ahora + 8000, aviso: null, x: 0, z: 0, r: 0, plan: null, visto: {} };
    }
    const vecinos = barajar(this.lista().filter((j) => !j.gafe));
    barajar(OFICIOS).slice(0, Math.max(1, vecinos.length - 1)).forEach((o, k) => { vecinos[k].oficio = o; });
    this.colocarTodos();
  }

  hay(tipo, ahora) { return this.sabo?.t === tipo && ahora < this.sabo.hasta; }
  corte(ahora) { return this.hay('mani', ahora) ? this.m.cortes[this.sabo.k].slice(1) : null; }

  // Nota privada para un jugador.
  avisar(j, aviso) { j.aviso = { ...aviso, n: (j.aviso?.n ?? 0) + 1 }; }

  lista() { return this.orden.map((i) => this.j[i]); }
  vivos() { return this.lista().filter((j) => j.vivo); }
  colocarTodos() {
    const [x, z] = this.m.salida;
    this.lista().forEach((j, k) => {
      const a = (k / this.orden.length) * Math.PI * 2;
      for (const r of [2.6, 1.8, 3.4, 1, 0]) {
        const nx = x + Math.cos(a) * r;
        const nz = z + Math.sin(a) * r;
        if (libre(this.mapa, this.solidos, nx, nz)) { j.x = nx; j.z = nz; break; }
      }
      j.salto++;
      j.plan = null;
      j.movido = 0;
    });
  }
  progreso() {
    const l = this.lista().filter((j) => !j.gafe).flatMap((j) => j.mis);
    return l.length ? l.filter((x) => x.ok).length / l.length : 0;
  }

  // Devuelve true si hay que avisar a todos (moverse no cuenta: eso viaja aparte).
  accion(id, a, ahora = Date.now()) {
    const j = this.j[id];
    if (!j || this.ganador) return false;
    if (this.fase === 'reunion') {
      if (a.tipo !== 'voto' || !j.vivo || id in this.votos) return false;
      if (a.a !== null && !this.j[a.a]?.vivo) return false;
      this.votos[id] = a.a;
      return true;
    }
    if (this.fase !== 'calle') return false;
    if (a.tipo === 'mueve') {
      const x = Number(a.x);
      const z = Number(a.z);
      if (a.s !== j.salto || !Number.isFinite(x) || !Number.isFinite(z)) return false;
      const dt = Math.min(1.5, (ahora - (j.movido || ahora - 200)) / 1000);
      j.movido = ahora;
      if (Math.hypot(x - j.x, z - j.z) > VELOCIDAD * dt * 1.5 + 1.2 || !libre(this.mapa, this.solidos, x, z, 0.3)) { j.salto++; return false; }
      const corte = this.corte(ahora);
      if (corte && !j.gafe && j.vivo && !libre(this.mapa, conCorte([], corte, j.x, j.z), x, z, 0.3)) { j.salto++; return false; }
      j.x = x;
      j.z = z;
      j.r = Number(a.r) || 0;
      return false;
    }
    if (a.tipo === 'mision') {
      const mi = j.mis.find((k) => k.i === a.i);
      if (this.hay('huelga', ahora) || !mi || mi.ok || j.gafe || dist(j, this.m.misiones[a.i]) > CERCA + 1) return false;
      mi.ok = true;
      this.comprobar();
      return true;
    }
    if (!j.vivo) return false;
    if (a.tipo === 'gafar') return this.gafar(j, this.j[a.a], ahora);
    if (a.tipo === 'metro') {
      const k = this.m.metro.findIndex(([x, z]) => Math.hypot(x - j.x, z - j.z) < CERCA);
      if (k < 0 || !(j.gafe || (j.oficio === 'metro' && ahora >= j.oficioListo))) return false;
      if (!j.gafe) j.oficioListo = ahora + BILLETE;
      const [x, z] = this.m.metro[(k + 1) % this.m.metro.length];
      Object.assign(j, { x, z, salto: j.salto + 1, plan: null });
      return true;
    }
    // El médico levanta a alguien del suelo, una vez por partida.
    if (a.tipo === 'reanimar') {
      const e = this.cuerpos.find((s) => dist(s, j) < CERCA + 1);
      if (j.oficio !== 'medico' || j.usado || !e) return false;
      j.usado = true;
      this.cuerpos = this.cuerpos.filter((s) => s !== e);
      const v = this.j[e.id];
      Object.assign(v, { vivo: true, x: e.x, z: e.z, plan: null, salto: v.salto + 1 });
      this.avisar(v, { t: 'reanimado', de: id });
      this.avisar(j, { t: 'reanimaste', de: v.id });
      return true;
    }
    // Hacienda no pregunta quién eres: mira cuántas misiones has declarado de verdad.
    if (a.tipo === 'inspeccionar') {
      const v = this.j[a.a];
      if (j.oficio !== 'hacienda' || ahora < j.oficioListo || !v?.vivo || v === j || dist(v, j) > CERCA + 0.6) return false;
      j.oficioListo = ahora + INSPECCION;
      this.avisar(j, { t: 'renta', de: v.id, hechas: v.mis.filter((k) => k.ok).length, total: v.mis.length });
      return true;
    }
    if (a.tipo === 'sabotaje') {
      if (!j.gafe || ahora < this.saboListo || !Object.hasOwn(SABOTAJES, a.t)) return false;
      if (a.t === 'mani' && !this.m.cortes[a.k]) return false;
      this.sabo = { t: a.t, k: a.t === 'mani' ? a.k : 0, hasta: ahora + SABOTAJES[a.t] };
      this.saboListo = this.sabo.hasta + SABO_ESPERA;
      this.corteBots = null;
      return true;
    }
    if (a.tipo === 'denunciar') {
      const e = this.cuerpos.find((s) => dist(s, j) < CERCA + 1);
      if (!e) return false;
      this.reunir({ de: id, cuerpo: e.id }, ahora);
      return true;
    }
    if (a.tipo === 'urgencia') {
      const [x, z] = this.m.salida;
      if (!j.urgencia || Math.hypot(x - j.x, z - j.z) > CERCA + 1.5 || ahora - this.empezo < 12000) return false;
      j.urgencia = false;
      this.reunir({ de: id }, ahora);
      return true;
    }
    return false;
  }

  gafar(j, v, ahora) {
    if (!j.gafe || !v || v.gafe || !v.vivo || ahora < j.listo || dist(j, v) > ALCANCE + 0.6) return false;
    v.vivo = false;
    v.plan = null;
    const armas = ARMAS.filter((x) => x !== this.arma);
    this.arma = armas[Math.floor(this.azar() * armas.length)];
    v.muerte = { n: (v.muerte?.n ?? 0) + 1, arma: this.arma };
    j.listo = ahora + ENFRIAR;
    this.cuerpos.push({ id: v.id, x: v.x, z: v.z, r: v.r });
    for (const w of this.vivos()) if (w !== j && dist(w, v) < 7) w.visto[j.id] = (w.visto[j.id] || 0) + 1;
    // La portera se entera de todo: oye por dónde ha sido.
    const sitio = [...this.m.rotulos].sort((p, q) => Math.hypot(p[1] - v.x, p[2] - v.z) - Math.hypot(q[1] - v.x, q[2] - v.z))[0][0];
    for (const w of this.vivos()) if (w.oficio === 'portera') this.avisar(w, { t: 'golpe', sitio });
    this.comprobar();
    return true;
  }

  reunir(motivo, ahora) {
    Object.assign(this, { fase: 'reunion', motivo, votos: {}, hasta: ahora + REUNION, cuerpos: [], votoBot: {}, sabo: null, corteBots: null });
    this.sabidos = this.lista().filter((j) => !j.vivo).map((j) => j.id);
    for (const j of this.vivos()) if (j.bot) {
      this.votoBot[j.id] = ahora + 9000 + this.azar() * 22000;
      // Los bots no razonan en el chat, así que a veces atan cabos por su cuenta.
      const g = this.vivos().filter((o) => o.gafe);
      if (!j.gafe && g.length && this.azar() < 0.34) j.visto[g[0].id] = 1;
    }
  }

  votarBot(j) {
    const otros = this.vivos().filter((o) => o !== j);
    if (j.gafe) {
      const n = otros.filter((o) => !o.gafe);
      return this.azar() < 0.3 ? null : n[Math.floor(this.azar() * n.length)].id;
    }
    const visto = otros.filter((o) => j.visto[o.id]);
    if (visto.length && this.azar() < 0.85) return visto[0].id;
    // Si alguien ya va en cabeza, algunos se suman.
    const c = this.contar();
    if (c[0]?.[1] >= 2 && c[0][0] !== j.id && this.azar() < 0.35) return c[0][0];
    return this.azar() < 0.62 ? null : otros[Math.floor(this.azar() * otros.length)].id;
  }
  contar() {
    const c = {};
    for (const v of Object.values(this.votos)) if (v !== null) c[v] = (c[v] || 0) + 1;
    return Object.entries(c).sort((a, b) => b[1] - a[1]);
  }

  resolver(ahora) {
    const c = this.contar();
    const nulos = Object.values(this.votos).filter((v) => v === null).length;
    const sale = c.length && c[0][1] > nulos && c[0][1] > (c[1]?.[1] ?? 0) ? c[0][0] : null;
    if (sale) Object.assign(this.j[sale], { vivo: false, fuera: true });
    this.resultado = { sale, eraGafe: sale ? this.j[sale].gafe : false, votos: { ...this.votos } };
    this.sabidos = this.lista().filter((j) => !j.vivo).map((j) => j.id);
    this.fase = 'resultado';
    this.hasta = ahora + RESULTADO;
  }

  comprobar() {
    if (this.ganador || this.fase === 'resultado') return;
    const v = this.vivos();
    const g = v.filter((j) => j.gafe).length;
    if (!g || this.progreso() >= 1) this.ganador = 'vecinos';
    else if (g >= v.length - g) this.ganador = 'gafes';
    if (this.ganador) this.fase = 'fin';
  }

  // Avanza el mundo. Devuelve true si ha pasado algo que cambia la pantalla de todos.
  tick(ahora = Date.now()) {
    const dt = Math.min(1, (ahora - this.antes) / 1000);
    this.antes = ahora;
    if (this.fase === 'reunion') {
      let cambio = false;
      for (const [id, t] of Object.entries(this.votoBot)) {
        if (ahora >= t && !(id in this.votos)) { this.votos[id] = this.votarBot(this.j[id]); cambio = true; }
      }
      if (ahora >= this.hasta || Object.keys(this.votos).length >= this.vivos().length) { this.resolver(ahora); return true; }
      return cambio;
    }
    if (this.fase === 'resultado' && ahora >= this.hasta) {
      this.fase = 'calle';
      this.resultado = null;
      this.motivo = null;
      this.empezo = ahora;
      this.colocarTodos();
      this.saboListo = ahora + SABO_ESPERA * 0.5;
      for (const j of this.lista()) { j.listo = ahora + ENFRIAR; j.visto = {}; }
      this.comprobar();
      return true;
    }
    if (this.fase === 'intro' && ahora >= this.hasta) { this.fase = 'calle'; this.hasta = 0; return true; }
    if (this.fase !== 'calle') return false;
    let cambio = false;
    for (const j of this.lista()) {
      if (j.bot && this.fase === 'calle' && this.moverBot(j, dt, ahora)) cambio = true;
    }
    return cambio;
  }

  andar(j, x, z, dt, ahora) {
    const corte = j.vivo && !j.gafe ? this.corte(ahora) : null;
    if (corte && this.corteBots?.k !== this.sabo.k) this.corteBots = { k: this.sabo.k, r: new Rejilla(this.mapa, corte) };
    const dentro = corte && conCorte([], corte, j.x, j.z).length === 0;
    const rejilla = corte && !dentro ? this.corteBots.r : this.rejilla;
    const lista = corte ? conCorte(this.solidos, corte, j.x, j.z) : this.solidos;
    const campo = rejilla.campo(x, z);
    if (campo[rejilla.casilla(j.x, j.z)] < 0) return false; // calle cortada: toca esperar
    const falta = Math.hypot(x - j.x, z - j.z);
    if (falta < 0.9) return true;
    const [px, pz] = falta < 1.6 ? [x, z] : rejilla.siguiente(j.x, j.z, campo);
    const d = Math.hypot(px - j.x, pz - j.z) || 1;
    const v = Math.min(VELOCIDAD * 0.86 * dt, d);
    const [nx, nz] = mover(this.mapa, lista, j.x, j.z, ((px - j.x) / d) * v, ((pz - j.z) / d) * v);
    if (Math.hypot(nx - j.x, nz - j.z) < v * 0.1) { // atascado: al centro de su casilla
      const k = this.rejilla.casilla(j.x, j.z);
      j.x = this.rejilla.x0 + (k % this.rejilla.w) + 0.5;
      j.z = this.rejilla.z0 + Math.floor(k / this.rejilla.w) + 0.5;
    } else {
      j.r = Math.atan2(nx - j.x, nz - j.z);
      j.x = nx;
      j.z = nz;
    }
    return false;
  }

  moverBot(j, dt, ahora) {
    if (j.fuera && j.gafe) return false;
    // ¿Hay alguien en el suelo a la vista?
    if (j.vivo && !j.gafe) {
      const e = this.cuerpos.find((s) => dist(s, j) < CERCA + 1);
      if (e) {
        j.ve ??= ahora + 700 + this.azar() * 2500;
        if (ahora > j.ve) {
          j.ve = null;
          if (j.oficio === 'medico' && !j.usado && this.azar() < 0.6) return this.accion(j.id, { tipo: 'reanimar' }, ahora);
          return this.accion(j.id, { tipo: 'denunciar' }, ahora);
        }
      } else j.ve = null;
    }
    if (j.vivo && j.oficio === 'hacienda' && ahora >= j.oficioListo) {
      const v = this.vivos().find((o) => o !== j && dist(o, j) < CERCA);
      // A mitad de partida, no haber hecho ninguna misión huele raro.
      if (v && this.accion(j.id, { tipo: 'inspeccionar', a: v.id }, ahora) && this.progreso() > 0.4 && !j.aviso.hechas) j.visto[v.id] = 1;
    }
    if (j.vivo && j.gafe && ahora >= this.saboListo && this.azar() < 0.004) {
      const t = Object.keys(SABOTAJES)[Math.floor(this.azar() * 4)];
      return this.accion(j.id, { tipo: 'sabotaje', t, k: Math.floor(this.azar() * this.m.cortes.length) }, ahora);
    }
    if (j.vivo && j.gafe && ahora >= j.listo) {
      const presas = this.vivos().filter((o) => !o.gafe && dist(o, j) < 10).sort((a, b) => dist(a, j) - dist(b, j));
      const p = presas[0];
      if (p && !this.vivos().some((o) => o !== p && o !== j && !o.gafe && dist(o, p) < 7)) {
        if (dist(p, j) < ALCANCE) { j.plan = null; return this.gafar(j, p, ahora); }
        this.andar(j, p.x, p.z, dt, ahora);
        return false;
      }
    }
    if (!j.plan) {
      const pend = j.mis.filter((k) => !k.ok);
      const pasea = j.gafe || !pend.length || this.azar() < 0.25;
      const i = pasea ? Math.floor(this.azar() * this.m.misiones.length) : pend[Math.floor(this.azar() * pend.length)].i;
      j.plan = { i, hace: !pasea, tarda: pasea ? 2000 + this.azar() * 6000 : 6000 + this.azar() * 6000, desde: 0 };
    }
    const mi = this.m.misiones[j.plan.i];
    if (!j.plan.desde) {
      if (this.andar(j, mi.x + ((this.orden.indexOf(j.id) % 3) - 1) * 0.7, mi.z, dt, ahora)) j.plan.desde = ahora;
      return false;
    }
    if (ahora - j.plan.desde < j.plan.tarda || (j.plan.hace && this.hay('huelga', ahora))) return false;
    const { i, hace } = j.plan;
    j.plan = null;
    return hace ? this.accion(j.id, { tipo: 'mision', i }, ahora) : false;
  }

  // Quién oye a quién: en la calle, los que están cerca. Los que ya no juegan solo se oyen entre ellos.
  oyen(id) {
    const j = this.j[id];
    if (this.fase === 'fin' || this.fase === 'intro') return null;
    const mira = (o) => !this.j[o] || !this.j[o].vivo;
    if (!j || !j.vivo) return (o) => mira(o);
    if (this.fase !== 'calle') return null;
    return (o) => mira(o) || dist(this.j[o], j) < OIDO;
  }

  vista(id, ahora = Date.now()) {
    const j = this.j[id];
    const fin = this.fase === 'fin';
    return {
      tipo: 'gafe', recien: this.intro > 0 && this.fase !== 'fin' && ahora < this.empezo + 9000 && !this.sabidos.length, cuantosGafes: this.lista().filter((o) => o.gafe).length, mapa: this.mapa, orden: this.orden, fase: this.fase, motivo: this.motivo, ganador: this.ganador,
      quedan: this.hasta ? Math.max(0, this.hasta - ahora) : 0,
      papel: j ? (j.gafe ? 'gafe' : 'vecino') : null,
      gafes: fin || j?.gafe ? this.lista().filter((o) => o.gafe).map((o) => o.id) : [],
      vivo: !!j?.vivo, misiones: j ? j.mis : [], progreso: this.progreso(),
      enfriar: j ? Math.max(0, j.listo - ahora) : 0, urgencia: !!j?.urgencia,
      caidos: fin ? this.lista().filter((o) => !o.vivo).map((o) => o.id) : this.sabidos,
      votado: this.fase === 'reunion' ? Object.keys(this.votos) : [], mio: this.votos[id] ?? null, haVotado: id in this.votos,
      oficio: j?.oficio ?? null, usado: !!j?.usado, oficioEspera: j ? Math.max(0, j.oficioListo - ahora) : 0, aviso: j?.aviso ?? null,
      sabo: this.sabo && ahora < this.sabo.hasta ? { t: this.sabo.t, k: this.sabo.k, quedan: this.sabo.hasta - ahora } : null,
      saboEspera: j?.gafe ? Math.max(0, this.saboListo - ahora) : 0, muerte: j?.muerte ?? null,
      resultado: this.resultado,
    };
  }

  // Posiciones que puede ver cada uno: [id, x, z, giro, espectro]
  mundo(id, ahora = Date.now()) {
    const j = this.j[id];
    const todo = !j || !j.vivo;
    const lejos = this.hay('apagon', ahora) && !j?.gafe ? VISTA_A_OSCURAS : VISTA;
    const ve = (o) => (todo || dist(o, j) < lejos);
    return {
      s: j?.salto ?? 0, x: j ? red(j.x) : null, z: j ? red(j.z) : null,
      j: this.lista().filter((o) => o !== j && (o.vivo || todo) && ve(o)).map((o) => [o.id, red(o.x), red(o.z), red(o.r), o.vivo ? 0 : 1]),
      e: this.cuerpos.filter(ve).map((s) => [s.id, red(s.x), red(s.z), red(s.r)]),
    };
  }
}
