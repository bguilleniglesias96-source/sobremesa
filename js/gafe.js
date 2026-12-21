// «El Gafe»: uno (o dos) traen mala suerte. A quien tocan se queda de estatua viviente.
// Sin pantalla ni red. El tiempo entra como argumento para poder probarlo.
import { MAPAS, Rejilla, libre, mover, solidos } from './mapas.js';

export const VELOCIDAD = 5.2;
export const ALCANCE = 2.2;
export const CERCA = 3;
export const VISTA = 17;
export const OIDO = 9;
const ENFRIAR = 30000;
const REUNION = 60000;
const RESULTADO = 7000;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const red = (n) => Math.round(n * 100) / 100;

export class Partida {
  constructor({ mapa, jugadores, porCabeza = 5, ahora = Date.now(), azar = Math.random }) {
    const m = MAPAS[mapa];
    Object.assign(this, {
      tipo: 'gafe', mapa, azar, orden: jugadores.map((j) => j.id), j: {}, estatuas: [], fase: 'calle', hasta: 0,
      votos: {}, votoBot: {}, motivo: null, resultado: null, ganador: null, sabidos: [], antes: ahora, empezo: ahora,
      rejilla: new Rejilla(mapa), solidos: solidos(mapa), m,
    });
    const barajar = (l) => l.map((v) => [azar(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const gafes = new Set(barajar(this.orden).slice(0, this.orden.length >= 8 ? 2 : 1));
    for (const { id, bot } of jugadores) {
      const mis = barajar(m.misiones.map((_, i) => i)).slice(0, porCabeza).map((i) => ({ i, ok: false }));
      this.j[id] = { id, bot, gafe: gafes.has(id), vivo: true, fuera: false, mis, listo: ahora + ENFRIAR * 0.7, urgencia: true, salto: 0, x: 0, z: 0, r: 0, plan: null, visto: {} };
    }
    this.colocarTodos();
  }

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
      j.x = x;
      j.z = z;
      j.r = Number(a.r) || 0;
      return false;
    }
    if (a.tipo === 'mision') {
      const mi = j.mis.find((k) => k.i === a.i);
      if (!mi || mi.ok || j.gafe || dist(j, this.m.misiones[a.i]) > CERCA + 1) return false;
      mi.ok = true;
      this.comprobar();
      return true;
    }
    if (!j.vivo) return false;
    if (a.tipo === 'gafar') return this.gafar(j, this.j[a.a], ahora);
    if (a.tipo === 'metro') {
      const k = this.m.metro.findIndex(([x, z]) => Math.hypot(x - j.x, z - j.z) < CERCA);
      if (!j.gafe || k < 0) return false;
      const [x, z] = this.m.metro[(k + 1) % this.m.metro.length];
      Object.assign(j, { x, z, salto: j.salto + 1, plan: null });
      return true;
    }
    if (a.tipo === 'denunciar') {
      const e = this.estatuas.find((s) => dist(s, j) < CERCA + 1);
      if (!e) return false;
      this.reunir({ de: id, estatua: e.id }, ahora);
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
    j.listo = ahora + ENFRIAR;
    this.estatuas.push({ id: v.id, x: v.x, z: v.z, r: v.r });
    for (const w of this.vivos()) if (w !== j && dist(w, v) < 7) w.visto[j.id] = (w.visto[j.id] || 0) + 1;
    this.comprobar();
    return true;
  }

  reunir(motivo, ahora) {
    Object.assign(this, { fase: 'reunion', motivo, votos: {}, hasta: ahora + REUNION, estatuas: [], votoBot: {} });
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
      for (const j of this.lista()) { j.listo = ahora + ENFRIAR; j.visto = {}; }
      this.comprobar();
      return true;
    }
    if (this.fase !== 'calle') return false;
    let cambio = false;
    for (const j of this.lista()) {
      if (j.bot && this.fase === 'calle' && this.moverBot(j, dt, ahora)) cambio = true;
    }
    return cambio;
  }

  andar(j, x, z, dt) {
    const campo = this.rejilla.campo(x, z);
    const falta = Math.hypot(x - j.x, z - j.z);
    if (falta < 0.9) return true;
    const [px, pz] = falta < 1.6 ? [x, z] : this.rejilla.siguiente(j.x, j.z, campo);
    const d = Math.hypot(px - j.x, pz - j.z) || 1;
    const v = Math.min(VELOCIDAD * 0.86 * dt, d);
    const [nx, nz] = mover(this.mapa, this.solidos, j.x, j.z, ((px - j.x) / d) * v, ((pz - j.z) / d) * v);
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
    // ¿Hay una estatua a la vista?
    if (j.vivo && !j.gafe) {
      const e = this.estatuas.find((s) => dist(s, j) < CERCA + 1);
      if (e) {
        j.ve ??= ahora + 700 + this.azar() * 2500;
        if (ahora > j.ve) { j.ve = null; return this.accion(j.id, { tipo: 'denunciar' }, ahora); }
      } else j.ve = null;
    }
    if (j.vivo && j.gafe && ahora >= j.listo) {
      const presas = this.vivos().filter((o) => !o.gafe && dist(o, j) < 10).sort((a, b) => dist(a, j) - dist(b, j));
      const p = presas[0];
      if (p && !this.vivos().some((o) => o !== p && o !== j && !o.gafe && dist(o, p) < 7)) {
        if (dist(p, j) < ALCANCE) { j.plan = null; return this.gafar(j, p, ahora); }
        this.andar(j, p.x, p.z, dt);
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
      if (this.andar(j, mi.x + ((this.orden.indexOf(j.id) % 3) - 1) * 0.7, mi.z, dt)) j.plan.desde = ahora;
      return false;
    }
    if (ahora - j.plan.desde < j.plan.tarda) return false;
    const { i, hace } = j.plan;
    j.plan = null;
    return hace ? this.accion(j.id, { tipo: 'mision', i }, ahora) : false;
  }

  // Quién oye a quién: en la calle, los que están cerca. Los que ya no juegan solo se oyen entre ellos.
  oyen(id) {
    const j = this.j[id];
    if (this.fase === 'fin') return null;
    const mira = (o) => !this.j[o] || !this.j[o].vivo;
    if (!j || !j.vivo) return (o) => mira(o);
    if (this.fase !== 'calle') return null;
    return (o) => mira(o) || dist(this.j[o], j) < OIDO;
  }

  vista(id, ahora = Date.now()) {
    const j = this.j[id];
    const fin = this.fase === 'fin';
    return {
      tipo: 'gafe', mapa: this.mapa, orden: this.orden, fase: this.fase, motivo: this.motivo, ganador: this.ganador,
      quedan: this.hasta ? Math.max(0, this.hasta - ahora) : 0,
      papel: j ? (j.gafe ? 'gafe' : 'vecino') : null,
      gafes: fin || j?.gafe ? this.lista().filter((o) => o.gafe).map((o) => o.id) : [],
      vivo: !!j?.vivo, misiones: j ? j.mis : [], progreso: this.progreso(),
      enfriar: j ? Math.max(0, j.listo - ahora) : 0, urgencia: !!j?.urgencia,
      caidos: fin ? this.lista().filter((o) => !o.vivo).map((o) => o.id) : this.sabidos,
      votado: this.fase === 'reunion' ? Object.keys(this.votos) : [], mio: this.votos[id],
      resultado: this.resultado,
    };
  }

  // Posiciones que puede ver cada uno: [id, x, z, giro, espectro]
  mundo(id) {
    const j = this.j[id];
    const todo = !j || !j.vivo;
    const ve = (o) => (todo || dist(o, j) < VISTA);
    return {
      s: j?.salto ?? 0, x: j && red(j.x), z: j && red(j.z),
      j: this.lista().filter((o) => o !== j && (o.vivo || todo) && ve(o)).map((o) => [o.id, red(o.x), red(o.z), red(o.r), o.vivo ? 0 : 1]),
      e: this.estatuas.filter(ve).map((s) => [s.id, red(s.x), red(s.z), red(s.r)]),
    };
  }
}
