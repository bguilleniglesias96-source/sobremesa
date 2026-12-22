// La espera: todos dentro del metro, el tren o el autobús, moviéndose de verdad, hasta que el anfitrión arranca.
import { VEHICULOS, libre, mover, solidos } from './mapas.js';
import { VELOCIDAD } from './gafe.js';

const red = (n) => Math.round(n * 100) / 100;

export class Espera {
  constructor(tipo) { this.j = {}; this.poner(tipo); }
  poner(tipo) {
    if (this.tipo === tipo) return;
    this.tipo = tipo;
    this.solidos = solidos(tipo);
    for (const j of Object.values(this.j)) this.sentar(j);
  }
  hueco() {
    const [x0, z0, x1, z1] = VEHICULOS[this.tipo].limites;
    for (let k = 0; k < 40; k++) {
      const x = x0 + 1 + Math.random() * (x1 - x0 - 2);
      const z = z0 + 0.8 + Math.random() * (z1 - z0 - 1.6);
      if (libre(this.tipo, this.solidos, x, z)) return [x, z];
    }
    return VEHICULOS[this.tipo].salida;
  }
  sentar(j) { [j.x, j.z] = this.hueco(); Object.assign(j, { s: j.s + 1, meta: null, movido: 0 }); }
  sincronizar(jugadores) {
    const hay = new Set(jugadores.map((j) => j.id));
    for (const id of Object.keys(this.j)) if (!hay.has(id)) delete this.j[id];
    for (const { id, bot, presente } of jugadores) {
      if (!this.j[id]) { this.j[id] = { x: 0, z: 0, r: 0, s: 0 }; this.sentar(this.j[id]); }
      this.j[id].bot = bot || !presente;
    }
  }
  mover(id, a, ahora = Date.now()) {
    const j = this.j[id];
    const x = Number(a.x);
    const z = Number(a.z);
    if (!j || a.s !== j.s || !Number.isFinite(x) || !Number.isFinite(z)) return;
    const dt = Math.min(1.5, (ahora - (j.movido || ahora - 200)) / 1000);
    j.movido = ahora;
    if (Math.hypot(x - j.x, z - j.z) > VELOCIDAD * dt * 1.5 + 1.2 || !libre(this.tipo, this.solidos, x, z, 0.3)) { j.s++; return; }
    Object.assign(j, { x, z, r: Number(a.r) || 0 });
  }
  // Los bots se dan un paseo, se paran y vuelven a empezar.
  tick(ahora = Date.now()) {
    const dt = Math.min(0.5, (ahora - (this.antes ?? ahora)) / 1000);
    this.antes = ahora;
    for (const j of Object.values(this.j)) {
      if (!j.bot || ahora < (j.quieto ?? 0)) continue;
      j.meta ??= this.hueco();
      const dx = j.meta[0] - j.x;
      const dz = j.meta[1] - j.z;
      const d = Math.hypot(dx, dz);
      const v = VELOCIDAD * 0.5 * dt;
      const [x, z] = d < 0.3 ? [j.x, j.z] : mover(this.tipo, this.solidos, j.x, j.z, (dx / d) * Math.min(v, d), (dz / d) * Math.min(v, d));
      if (d < 0.3 || Math.hypot(x - j.x, z - j.z) < v * 0.3) { j.meta = null; j.quieto = ahora + 1200 + Math.random() * 5000; j.r = (Math.random() - 0.5) * 1.6; continue; }
      Object.assign(j, { x, z, r: Math.atan2(dx, dz) });
    }
  }
  mundo(id) {
    const j = this.j[id];
    return { s: j?.s ?? 0, x: j ? red(j.x) : null, z: j ? red(j.z) : null, e: [], j: Object.entries(this.j).filter(([o]) => o !== id).map(([o, q]) => [o, red(q.x), red(q.z), red(q.r), 0]) };
  }
}
