// Cabalgar con amigos: uno abre la cuadra y los demás entran con el código.
import { limpiarCodigo, nuevoCodigo } from '../red.js';
import { fichaLimpia } from './vida.js';
const PREFIJO = 'sobremesa-galope-';
export { limpiarCodigo, nuevoCodigo };
const n = (v, m = 1e4) => (Number.isFinite(+v) ? Math.max(-m, Math.min(m, +v)) : 0), hex = (v, o) => (/^#[0-9a-f]{6}$/i.test(v ?? '') ? v : o);
export class Red {
  // yo(): { n, c: ficha, j: jinete }; alMensaje(m); alEstado(txt)
  constructor({ yo, alMensaje, alEstado }) { Object.assign(this, { yo, alMensaje, alEstado, gente: new Map(), cons: new Map(), codigo: null, id: `g${Math.random().toString(36).slice(2, 9)}` }); this.reloj = setInterval(() => { if (!this.codigo) return; this.enviar('hola', this.yo()); for (const [id, g] of this.gente) if (Date.now() - g.visto > 13000) this.baja(id); }, 3500); }
  get conectado() { return !!this.codigo && (this.jefe || !!this.con?.open); }
  abrir() {
    this.salir(); this.jefe = true; this.codigo = nuevoCodigo(); const p = (this.peer = new globalThis.Peer(PREFIJO + this.codigo));
    p.on('open', () => this.alEstado('lista')); p.on('disconnected', () => setTimeout(() => { if (p === this.peer && !p.destroyed) p.reconnect(); }, 1500)); p.on('error', (e) => { if (e.type !== 'peer-unavailable') this.alEstado('error'); });
    p.on('connection', (c) => { c.on('data', (m) => { if (!m || typeof m !== 'object' || typeof m.de !== 'string') return; if (this.cons.size >= 7 && !this.cons.has(m.de)) { c.close(); return; } this.cons.set(m.de, c); this.reparte(m, c); }); c.on('close', () => { for (const [id, q] of this.cons) if (q === c) { this.cons.delete(id); this.baja(id); this.reparte({ t: 'adios', de: id }); } }); }); return this.codigo;
  }
  unirse(codigo) {
    this.salir(); this.jefe = false; this.codigo = limpiarCodigo(codigo); this.alEstado('buscando'); const p = (this.peer = new globalThis.Peer());
    p.on('open', () => { const c = (this.con = p.connect(PREFIJO + this.codigo, { reliable: true })); c.on('open', () => { this.alEstado('lista'); this.enviar('hola', this.yo()); }); c.on('data', (m) => this.recibe(m)); c.on('close', () => { if (this.con === c) { this.salir(); this.alEstado('cerrada'); } }); });
    p.on('error', () => { if (this.peer === p) { this.salir(); this.alEstado('error'); } });
  }
  reparte(m, menos) { for (const [, c] of this.cons) if (c !== menos && c.open) c.send(m); this.recibe(m); }
  enviar(t, d = {}) { if (!this.codigo) return; const m = { t, d, de: this.id }; if (this.jefe) { for (const [, c] of this.cons) if (c.open) c.send(m); } else if (this.con?.open) this.con.send(m); }
  recibe(m) {
    if (!m || typeof m !== 'object' || m.de === this.id || typeof m.de !== 'string') return; const d = m.d ?? {};
    if (m.t === 'adios') { this.baja(m.de); return; }
    if (m.t === 'hola') { const c = fichaLimpia(d.c); if (!c) return; const j = d.j ?? {}, g = this.gente.get(m.de) ?? { id: m.de, p: null }, clave = JSON.stringify([c, d.j]), nueva = !this.gente.has(m.de), cambia = g.clave !== clave; Object.assign(g, { n: String(d.n ?? '¿?').slice(0, 14), c, j: { chaqueta: hex(j.chaqueta, '#1f3f6b'), piel: hex(j.piel, '#c98f6e'), pelo: hex(j.pelo, '#2a1a12'), casco: hex(j.casco, '#1b1b1f') }, clave, visto: Date.now() }); this.gente.set(m.de, g); if (nueva) this.enviar('hola', this.yo()); if (nueva || cambia) this.alMensaje({ t: nueva ? 'entra' : 'cambia', de: m.de, g }); return; }
    const g = this.gente.get(m.de); if (!g) return; g.visto = Date.now();
    if (m.t === 'pos') { g.p = { x: n(d.x), y: n(d.y), z: n(d.z), g: n(d.g, 100), v: n(d.v, 20), s: d.s == null || d.s < 0 ? null : n(d.s, 1), m: d.m ? 1 : 0, t: performance.now() }; return; }
    this.alMensaje({ t: String(m.t), de: m.de, d, g });
  }
  baja(id) { const g = this.gente.get(id); if (this.gente.delete(id)) this.alMensaje({ t: 'sale', de: id, g }); }
  salir() { if (this.codigo) this.enviar('adios'); const p = this.peer; this.peer = this.con = null; this.codigo = null; this.jefe = false; for (const id of [...this.gente.keys()]) this.baja(id); this.cons.clear(); if (p) setTimeout(() => p.destroy(), 300); }
}
