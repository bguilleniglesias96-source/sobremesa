// Correr con amigos: uno abre la sala, reparte la parrilla y mueve a los rivales; cada cual mueve su nave.
import { limpiarCodigo, nuevoCodigo } from '../red.js';
import { naveDe, pinturaDe } from './reglas.js';
const PREFIJO = 'sobremesa-perihelio-';
export { limpiarCodigo };
export const num = (v, m = 1e5) => (Number.isFinite(+v) ? Math.max(-m, Math.min(m, +v)) : 0);
export const texto = (v, n = 24) => String(v ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, n);
const PROPIOS = new Set(['carrera', 'ya', 'ajustes', 'sala', 'bots']); // solo los manda quien abre la sala
export class Red {
  constructor({ yo, alMensaje, alEstado }) {
    Object.assign(this, { yo, alMensaje, alEstado, gente: new Map(), cons: new Map(), codigo: null, id: `n${Math.random().toString(36).slice(2, 9)}` });
    this.reloj = setInterval(() => { if (!this.codigo) return; this.enviar('hola', this.yo()); if (this.jefe) { for (const [id, g] of this.gente) if (Date.now() - g.visto > 15000) { this.cons.get(id)?.close(); this.cons.delete(id); this.baja(id); this.reparte({ t: 'adios', de: id }); } } else if (this.dentro && Date.now() - this.oido > 15000) { this.salir(); this.alEstado('cerrada'); } }, 3000);
  }
  abrir() {
    this.salir(); this.jefe = true; this.dentro = false; this.codigo = nuevoCodigo(); const p = (this.peer = new globalThis.Peer(PREFIJO + this.codigo)); p.on('open', () => { this.dentro = true; this.alEstado('lista'); }); p.on('disconnected', () => setTimeout(() => { if (p === this.peer && !p.destroyed) p.reconnect(); }, 1500)); p.on('error', (e) => { if (p === this.peer && e.type !== 'peer-unavailable') this.alEstado('error'); });
    p.on('connection', (c) => { let id = null; c.on('data', (m) => { if (!m || typeof m !== 'object' || typeof m.de !== 'string' || m.de.length > 12 || m.de === this.id) return; if (!id) { if (this.cons.size >= 7) { c.send({ t: 'llena', de: this.id }); setTimeout(() => c.close(), 300); return; } if (this.cons.has(m.de)) this.cons.get(m.de).close(); id = m.de; this.cons.set(id, c); } if (m.de !== id || PROPIOS.has(m.t)) return; this.reparte(m, c); }); c.on('close', () => { if (id && this.cons.get(id) === c) { this.cons.delete(id); this.baja(id); this.reparte({ t: 'adios', de: id }); } }); }); return this.codigo;
  }
  unirse(codigo) {
    this.salir(); this.jefe = false; this.dentro = false; this.codigo = limpiarCodigo(codigo); this.oido = Date.now(); this.alEstado('buscando'); const p = (this.peer = new globalThis.Peer()), mal = (q) => { if (this.peer !== p) return; this.salir(); this.alEstado(q); };
    p.on('open', () => { const c = (this.con = p.connect(PREFIJO + this.codigo, { reliable: true })); c.on('open', () => { this.dentro = true; this.oido = Date.now(); this.enviar('hola', this.yo()); this.alEstado('lista'); }); c.on('data', (m) => { this.oido = Date.now(); if (m?.t === 'llena') { mal('llena'); return; } this.recibe(m); }); c.on('close', () => mal('cerrada')); }); p.on('error', (e) => mal(e.type === 'peer-unavailable' ? 'noesta' : 'error')); setTimeout(() => { if (this.peer === p && !this.dentro) mal('noesta'); }, 14000);
  }
  reparte(m, menos) { for (const [, c] of this.cons) if (c !== menos && c.open) c.send(m); this.recibe(m); }
  enviar(t, d = {}) { if (!this.codigo) return; const m = { t, d, de: this.id }; if (this.jefe) { for (const [, c] of this.cons) if (c.open) c.send(m); } else if (this.con?.open) this.con.send(m); }
  recibe(m) {
    if (!m || typeof m !== 'object' || typeof m.de !== 'string' || m.de === this.id) return; const d = m.d && typeof m.d === 'object' ? m.d : {}; if (m.t === 'adios') { this.baja(m.de); return; }
    if (m.t === 'hola') { const nueva = !this.gente.has(m.de), g = this.gente.get(m.de) ?? { id: m.de }, k = JSON.stringify(d), cambia = g.k !== k; Object.assign(g, { n: texto(d.n, 14) || 'Piloto', nave: naveDe(d.nave), pintura: pinturaDe(d.pintura), k, visto: Date.now() }); this.gente.set(m.de, g); if (nueva) this.enviar('hola', this.yo()); if (nueva || cambia) this.alMensaje({ t: nueva ? 'entra' : 'cambia', de: m.de, d, g }); return; }
    const g = this.gente.get(m.de); if (g) g.visto = Date.now(); this.alMensaje({ t: String(m.t), de: m.de, d, g });
  }
  baja(id) { const g = this.gente.get(id); if (this.gente.delete(id)) this.alMensaje({ t: 'sale', de: id, d: {}, g }); }
  salir() { if (this.codigo) this.enviar('adios'); const p = this.peer; this.peer = this.con = null; this.codigo = null; this.jefe = this.dentro = false; for (const id of [...this.gente.keys()]) this.baja(id); this.cons.clear(); if (p) setTimeout(() => p.destroy(), 300); }
}
