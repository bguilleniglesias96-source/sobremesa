// Jugar con amigos: uno abre la aventura y el resto entra con el código. Cada cual lleva su propia partida.
import { limpiarCodigo, nuevoCodigo } from '../red.js';
const PREFIJO = 'sobremesa-huevon-';
export { limpiarCodigo, nuevoCodigo };

export class Red {
  constructor({ yo, alMensaje, alEstado }) {
    Object.assign(this, { yo, alMensaje, alEstado, gente: new Map(), cons: new Map(), codigo: null, id: `h${Math.random().toString(36).slice(2, 9)}` });
    this.reloj = setInterval(() => { if (!this.codigo) return; this.enviar('pos', this.yo()); for (const [id, g] of this.gente) if (Date.now() - g.visto > 13000) this.baja(id); }, 2500);
  }
  get conectado() { return !!this.codigo && (this.jefe || !!this.con?.open); }
  abrir() { this.salir(); this.jefe = true; this.codigo = nuevoCodigo(); this.peer = new globalThis.Peer(PREFIJO + this.codigo); this.peer.on('open', () => this.alEstado('lista')); this.peer.on('disconnected', () => { const p = this.peer; setTimeout(() => { if (p === this.peer && !p.destroyed) p.reconnect(); }, 1500); }); this.peer.on('error', (e) => { if (e.type !== 'peer-unavailable') this.alEstado('error'); }); this.peer.on('connection', (c) => { c.on('data', (m) => { if (!m || typeof m !== 'object' || typeof m.de !== 'string') return; if (this.cons.size >= 8 && !this.cons.has(m.de)) { c.close(); return; } this.cons.set(m.de, c); this.reparte(m, c); }); c.on('close', () => { for (const [id, q] of this.cons) if (q === c) { this.cons.delete(id); this.baja(id); this.reparte({ t: 'adios', de: id }); } }); }); return this.codigo; }
  unirse(codigo) {
    this.salir(); this.jefe = false; this.codigo = limpiarCodigo(codigo); this.alEstado('buscando');
    const p = (this.peer = new globalThis.Peer());
    p.on('open', () => { const c = (this.con = p.connect(PREFIJO + this.codigo, { reliable: true })); c.on('open', () => { this.alEstado('lista'); this.enviar('pos', this.yo()); }); c.on('data', (m) => this.recibe(m)); c.on('close', () => { if (this.con === c) { this.salir(); this.alEstado('cerrada'); } }); });
    p.on('error', () => { if (this.peer === p) { this.salir(); this.alEstado('error'); } });
  }
  reparte(m, menos) { if (!m.para || m.para !== this.id) for (const [id, c] of this.cons) if (c !== menos && c.open && (!m.para || m.para === id)) c.send(m); if (!m.para || m.para === this.id) this.recibe(m); }
  enviar(t, d = {}, para = null) { if (!this.codigo) return; const m = { t, d, de: this.id, para }; if (this.jefe) { for (const [id, c] of this.cons) if (c.open && (!para || para === id)) c.send(m); } else if (this.con?.open) this.con.send(m); }
  recibe(m) {
    if (!m || m.de === this.id) return;
    if (m.t === 'adios') { this.baja(m.de); return; }
    if (m.t === 'pos' && m.d) { const d = m.d, nueva = !this.gente.has(m.de); this.gente.set(m.de, { id: m.de, n: String(d.n ?? '¿?').slice(0, 14), a: d.a, z: String(d.z), x: Number(d.x) || 0, y: Number(d.y) || 0, d: 'NSEO'.includes(d.d) ? d.d : 'S', o: !!d.o, visto: Date.now() }); if (nueva) { this.enviar('pos', this.yo()); this.alMensaje({ t: 'entra', de: m.de, d }); } return; }
    if (this.gente.has(m.de)) { this.gente.get(m.de).visto = Date.now(); this.alMensaje(m); }
  }
  baja(id) { const g = this.gente.get(id); if (this.gente.delete(id)) this.alMensaje({ t: 'sale', de: id, d: g }); }
  salir() { if (this.codigo) this.enviar('adios'); const p = this.peer; this.peer = this.con = null; this.codigo = null; this.jefe = false; this.gente.clear(); this.cons.clear(); if (p) setTimeout(() => p.destroy(), 300); }
}
