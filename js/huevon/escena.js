// Pinta el mundo por casillas y el escenario de los combates.
import * as T from '../../vendor/three.min.js';
import { agua, ambiente, bola, caja, copa, ensuciar, fundir, juntar, lienzo, malla, mat, tono, tubo } from '../materia.js';
import { cartel, edificio, encender } from '../barrio.js';
import { ALTO, animar, muneco } from '../muneco.js';
import { Pulido } from '../pulido.js';
import { ESPECIES, TIPOS } from './datos.js';
import { huevon, mover } from './bicho.js';
import { MONUMENTOS, texto } from './monumentos.js';
import { semilla } from './mundo.js';

export const S = 1.7; // lado de una casilla
const LUZ = {
  dia: { sol: '#fff0d4', q: 3.8, pos: [-9, 20, 9], hemi: ['#d9e8ff', '#94866a', 0.8], env: 0.62, cielo: '#bcd8ea', exp: 1, luces: 0 },
  tarde: { sol: '#ffcf94', q: 3.9, pos: [-16, 13, 8], hemi: ['#cbd6ee', '#8d765c', 0.75], env: 0.55, cielo: '#e4d3bd', exp: 1.03, luces: 0.15 },
  noche: { sol: '#ff9a62', q: 1.8, pos: [-16, 12, 7], hemi: ['#8f9fe0', '#7a5f62', 1.4], env: 0.6, cielo: '#5b628f', exp: 1.22, luces: 1 },
  cueva: { sol: '#ffd9a8', q: 1.5, pos: [-4, 18, 6], hemi: ['#6a7290', '#3a322c', 1.3], env: 0.35, cielo: '#17151c', exp: 1.1, luces: 0 },
  sala: { sol: '#fff3df', q: 2.6, pos: [-5, 18, 9], hemi: ['#f2ecff', '#8a7a68', 0.95], env: 0.6, cielo: '#1b1820', exp: 1, luces: 0 },
  volcan: { sol: '#ff8a5a', q: 3, pos: [-12, 14, 8], hemi: ['#a88a9a', '#5a3a30', 0.95], env: 0.5, cielo: '#6a4a52', exp: 1.08, luces: 0 },
};
const luzDe = (z) => (z.tipo === 'sala' ? 'sala' : z.bio === 'cueva' ? 'cueva' : z.bio === 'volcan' ? 'volcan' : z.id === 'madrid' ? 'noche' : ['sevilla', 'avila', 'a4', 'a3', 'ap2', 'estrecho', 'leon', 'a66'].includes(z.id) ? 'tarde' : 'dia');
const SUELO = { '.': '#7da552', ',': '#5c8a3c', r: '#55585e', p: '#c8c0b2', a: '#e2cd9c', '~': '#4a8fa8', c: '#6f665e', v: '#5a4844', s: '#d9cbb4' };
const TINTE = { mancha: '#b9a660', desierto: '#d3b27c', dehesa: '#a3a052', galicia: '#5f9a4c', sierra: '#7a9a58', bosque: '#5f8a44' };
const ALTURA = { gimnasio: 'museo', moncloa: 'museo' };

function plano(z) {
  const K = z.w * z.h > 1300 ? 30 : 36, az = semilla(`suelo${z.id}`);
  return lienzo(z.w * K, z.h * K, (g, W, H) => {
    const base = TINTE[z.bio] ?? SUELO['.'], color = (c) => (c === '.' ? base : c === ',' ? tono(base, 0.82) : z.oscuro && c === 'p' ? '#8a7f72' : c === 'p' && z.tipo === 'ruta' ? '#c2ab7e' : SUELO[c]);
    const es = (x, y, c) => (z.dentro(x, y) ? z.t[y][x] : c) === c;
    for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) { g.fillStyle = color(z.t[y][x]); g.fillRect(x * K, y * K, K + 1, K + 1); }
    for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) {
      const c = z.t[y][x], X = x * K, Y = y * K;
      if (c === '.' || c === ',') for (let k = 0; k < 7; k++) { g.fillStyle = ['rgba(40,70,20,.16)', 'rgba(215,225,130,.17)', 'rgba(90,120,40,.2)'][k % 3]; g.beginPath(); g.ellipse(X + az() * K, Y + az() * K, 2 + az() * 6, 1 + az() * 3, az() * 3, 0, 7); g.fill(); }
      if (c === '.' && az() < 0.13) for (let k = 0; k < 4; k++) { g.fillStyle = ['#fff', '#ffe27a', '#f4a0b8'][(x + y) % 3]; g.beginPath(); g.arc(X + az() * K, Y + az() * K, 1.7, 0, 7); g.fill(); }
      if (c === 'p' && z.tipo !== 'ruta') { g.strokeStyle = 'rgba(80,70,58,.32)'; g.lineWidth = 1.2; const m = K / 2; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { g.fillStyle = `rgba(${az() < 0.5 ? '255,250,240' : '110,96,80'},${az() * 0.17})`; g.fillRect(X + i * m, Y + j * m, m, m); g.strokeRect(X + i * m + (j ? m / 2 : 0) * 0, Y + j * m, m, m); } }
      if (c === 'a' || c === 'v' || c === 'c' || (c === 'p' && z.tipo === 'ruta')) for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? 'rgba(60,40,20,.13)' : 'rgba(255,245,220,.15)'; g.beginPath(); g.ellipse(X + az() * K, Y + az() * K, 1 + az() * 5, 1 + az() * 2, az(), 0, 7); g.fill(); }
      if (c === 's') { g.fillStyle = (x + y) % 2 ? 'rgba(120,80,50,.17)' : 'rgba(255,255,255,.2)'; g.fillRect(X, Y, K, K); if (x >= 6 && x <= 8) { g.fillStyle = TIPOS[z.def.tipoSala]?.c ?? '#a02c3c'; g.globalAlpha = 0.85; g.fillRect(X, Y, K, K); g.globalAlpha = 1; if (x !== 7) { g.fillStyle = '#e6b445'; g.fillRect(x === 6 ? X + 3 : X + K - 6, Y, 3, K); } } }
      if (c === 'r') {
        g.fillStyle = 'rgba(244,241,232,.85)';
        if (!es(x - 1, y, 'r')) g.fillRect(X + 4, Y, 2.5, K); if (!es(x + 1, y, 'r')) g.fillRect(X + K - 6, Y, 2.5, K); if (!es(x, y - 1, 'r')) g.fillRect(X, Y + 4, K, 2.5); if (!es(x, y + 1, 'r')) g.fillRect(X, Y + K - 6, K, 2.5);
        const h = [-2, -1, 1, 2].every((i) => es(x + i, y, 'r')) && es(x, y - 1, 'r') && es(x, y + 1, 'r') && !es(x, y - 2, 'r'), v = [-2, -1, 1, 2].every((i) => es(x, y + i, 'r')) && es(x - 1, y, 'r') && es(x + 1, y, 'r') && !es(x - 2, y, 'r');
        if (h) g.fillRect(X + K * 0.2, Y + K / 2 - 1.5, K * 0.6, 3); else if (v) g.fillRect(X + K / 2 - 1.5, Y + K * 0.2, 3, K * 0.6);
      }
      // el césped se come los bordes
      const blando = c === '.' || c === ',' || c === 'a';
      if (blando) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!z.dentro(x + i, y + j)) continue; const o = z.t[y + j][x + i]; if (o === c || (c === ',' && o === '.')) continue; g.fillStyle = color(c); for (let k = 0; k < 5; k++) { const u = az() * K; g.beginPath(); g.arc(X + (i ? (i > 0 ? K : 0) : u), Y + (j ? (j > 0 ? K : 0) : u), 1.5 + az() * (o === '~' ? 6 : 4), 0, 7); g.fill(); } }
    }
    ensuciar(g, W, H, 44, 180);
  });
}
function mata() { // un manojo de hierba alta
  const p = [], c = [], n = [], az = semilla('hierba'), A = new T.Color('#3f7a2a'), B = new T.Color('#a5cf5c');
  for (let k = 0; k < 34; k++) { const x = (az() - 0.5) * S * 0.98, z = (az() - 0.5) * S * 0.98, a = az() * 6.3, h = 0.45 + az() * 0.38, w = 0.065, i = (az() - 0.5) * 0.35, j = (az() - 0.5) * 0.35; p.push(x - Math.cos(a) * w, 0, z - Math.sin(a) * w, x + Math.cos(a) * w, 0, z + Math.sin(a) * w, x + i, h, z + j); for (const q of [A, A, B]) c.push(q.r, q.g, q.b); for (let q = 0; q < 3; q++) n.push(0, 1, 0.25); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(c), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n), 3));
  return new T.Mesh(g, HIERBA);
}
const HIERBA = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide });
const lerp = (a, b, k) => a + (b - a) * k;
const GIRO = { S: 0, N: Math.PI, E: Math.PI / 2, O: -Math.PI / 2 };

export class Escena {
  constructor(dom) {
    this.dom = dom;
    const r = (this.r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }));
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping;
    dom.prepend(r.domElement);
    this.env = ambiente(r);
    this.camara = new T.PerspectiveCamera(36, 1, 0.3, 120);
    if (matchMedia('(pointer: fine)').matches) this.pulido = new Pulido(r);
    this.calidad = 2; this.media = 0.016; this.n = 0; this.t = 0; this.anims = new Set(); this.otros = new Map(); this.mira = new T.Vector3();
    this.modo = 'mundo';
    addEventListener('resize', () => this.medir());
    this.medir();
  }
  medir() {
    const w = this.dom.clientWidth || innerWidth, h = this.dom.clientHeight || innerHeight;
    this.r.setPixelRatio(Math.min(devicePixelRatio, this.calidad === 0 ? 0.8 : w * h > 900000 ? 1.25 : 1.6));
    this.r.setSize(w, h); this.camara.aspect = w / h; this.alto = w < h; this.off = -1; this.camara.clearViewOffset();
    this.camara.fov = this.alto ? 46 : 34; this.camara.updateProjectionMatrix();
  }
  // Animación: f recibe de 0 a 1; la promesa se cumple al acabar.
  anima(seg, f = () => {}) { return new Promise((ok) => { this.anims.add({ t: 0, d: seg, f, ok }); }); }
  luz(esc, clave) {
    const H = LUZ[clave], sol = new T.DirectionalLight(H.sol, H.q);
    esc.background = new T.Color(H.cielo); esc.environment = this.env; esc.environmentIntensity = H.env;
    esc.add(new T.HemisphereLight(...H.hemi), sol, sol.target);
    sol.castShadow = this.calidad > 0; sol.shadow.mapSize.set(2048, 2048); sol.shadow.normalBias = 0.05; sol.shadow.bias = -0.0004;
    Object.assign(sol.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 70 });
    esc.userData = { sol, H }; encender(H.luces);
    return sol;
  }
  limpiar(esc) { esc?.traverse((o) => { if (o.geometry && !o.userData.fijo) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material?.map && o.userData.suyo) { o.material.map.dispose(); o.material.dispose(); } }); }

  cargar(z, { estado, aspecto }) {
    this.limpiar(this.mundo);
    const e = (this.mundo = new T.Scene()); this.z = z; this.otros.clear(); this.gente = new Map(); this.casas = []; this.tesoros = new Map();
    const sol = this.luz(e, luzDe(z)); this.solMundo = sol;
    e.fog = new T.Fog(e.userData.H.cielo, z.oscuro ? 14 : 34, z.oscuro ? 34 : 70);
    const W = z.w * S, H = z.h * S, tx = plano(z), suelo = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: tx, bumpMap: tx, bumpScale: 1.2, roughness: 0.95 }));
    suelo.rotation.x = -Math.PI / 2; suelo.position.set(W / 2 - S / 2, 0, H / 2 - S / 2); suelo.receiveShadow = true; suelo.userData.suyo = true;
    const fuera = new T.Mesh(new T.PlaneGeometry(W + 120, H + 120), new T.MeshStandardMaterial({ color: z.bio === 'mar' || z.def.mar ? '#4a93ad' : z.tipo === 'sala' ? '#1b1820' : TINTE[z.bio] ?? { a: '#dcc592', c: '#2a2622', v: '#4a3a36' }[z.t[1][1]] ?? '#6f9648', roughness: 0.95 }));
    fuera.rotation.x = -Math.PI / 2; fuera.position.set(W / 2, -0.06, H / 2); fuera.receiveShadow = true;
    e.add(suelo, fuera);
    // agua
    const celdas = []; for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) if (z.t[y][x] === '~') { const g = new T.PlaneGeometry(S, S).rotateX(-Math.PI / 2); g.translate(x * S, 0.03, y * S); const u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setXY(k, (u.getX(k) + x) / 6, (u.getY(k) - y) / 6); celdas.push(g); }
    if (celdas.length) { this.agua = agua(z.bio === 'mar' || z.def.mar ? '#2f8fb0' : '#3f94a8', [1, 1], { transparent: true, opacity: 0.86 }); const m = new T.Mesh(T.mergeGeometries(celdas), this.agua); m.receiveShadow = true; e.add(m); } else this.agua = null;
    // objetos repetidos
    const grupos = new Map();
    for (const o of z.objs) { if (o.mon) { const m = fundir(MONUMENTOS[o.tipo](1), true), esc = { cantos: 0.72, agora: 0.8, ojo: 0.62, alcachofa: 0.85, oso: 0.95, pilar: 0.95 }[o.tipo] ?? 0.9; m.scale.setScalar(o.tipo === 'acueducto' ? 1 : esc); m.position.set(o.x * S, 0, o.y * S); if (o.tipo === 'acueducto') m.rotation.y = 0; e.add(m); this.casas.push({ g: m, x0: o.x - 2.4, x1: o.x + 2.4, y1: o.y + 1.2, alto: 6, k: 1, solo: o.tipo === 'acueducto' ? 0 : 1 }); continue; } const k = `${o.tipo}${(o.x * 7 + o.y * 3) % 3}`; if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(o); }
    const q = new T.Object3D();
    const repetir = (proto, l, pon) => { for (const m of proto.children) { const i = new T.InstancedMesh(m.geometry, m.material, l.length); l.forEach((o, k) => { pon(o, k); q.updateMatrix(); i.setMatrixAt(k, q.matrix); }); i.castShadow = m.castShadow; i.receiveShadow = true; i.frustumCulled = false; e.add(i); } };
    const TAL = { arbol: 0.95, pino: 0.78, cipres: 0.78, olivo: 0.95, palmera: 0.8, naranjo: 0.95, farola: 0.95, banco: 0.8, penasco: 1.05, maceta: 0.95 };
    for (const [k, l] of grupos) { const tipo = k.slice(0, -1), n = Number(k.at(-1)); repetir(fundir((MONUMENTOS[tipo] ?? MONUMENTOS.arbol)(n * 3 + 1), true), l, (o) => { const v = ((o.x * 31 + o.y * 17) % 10) / 10, fijo = ['farola', 'banco', 'valla', 'columna', 'metro', 'muro'].includes(tipo); q.position.set(o.x * S + (fijo ? 0 : (v - 0.5) * 0.4), 0, o.y * S + (fijo ? 0 : (0.5 - v) * 0.3)); q.rotation.y = fijo ? (tipo === 'muro' && (o.x <= 1 || o.x >= z.w - 2) ? Math.PI / 2 : 0) : v * 6.3; q.scale.setScalar((TAL[tipo] ?? 1) * (fijo ? 1 : 0.86 + v * 0.3)); }); }
    const alta = []; for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) if (z.t[y][x] === ',' && !z.sol[y][x]) alta.push({ x, y });
    if (alta.length) repetir({ children: [Object.assign(mata(), { castShadow: false })] }, alta, (o, k) => { q.position.set(o.x * S, 0, o.y * S); q.rotation.y = (k % 4) * 1.57; q.scale.setScalar(1); });
    // edificios
    z.casas.forEach((c, k) => {
      const w = c.w * S - 0.15, d = c.h * S - 0.5, g = new T.Group(), esp = c.clase !== 'casa';
      const col = { bar: '#c9583f', tienda: '#4f8a6a', gimnasio: '#e6dac0', moncloa: '#f4f1ea', laboratorio: '#dfe6ea' }[c.clase] ?? tono(c.color, 0.92 + (k % 4) * 0.05);
      g.add(edificio([-w / 2, -d / 2, w / 2, d / 2, c.alto, col, ALTURA[c.clase] ?? (esp ? '' : c.tipo)], k + 3));
      if (esp) {
        const nom = { bar: 'BAR · MENÚ DEL DÍA', tienda: 'ULTRAMARINOS', gimnasio: 'GIMNASIO', moncloa: 'LA MONCLOA', laboratorio: 'LABORATORIO YEMA' }[c.clase], [f, t] = { bar: ['#a02c22', '#fff2d8'], tienda: ['#1f5a40', '#ffe9a8'], gimnasio: ['#1d2230', '#ffd36b'], moncloa: ['#5a1f2a', '#ffe9c0'], laboratorio: ['#2f5f8a', '#ffffff'] }[c.clase];
        const r = texto(nom, Math.min(w * 0.82, 5.4), 0.85, f, t); r.position.set(0, 2.95, d / 2 + 0.42); g.add(r);
        const px = (2 - (c.w - 1) / 2) * S; g.add(fundir(juntar(caja(1.5, 2.3, 0.18, tono(f, 0.8), px, 1.15, d / 2 + 0.1), caja(1.05, 1.95, 0.1, '#ffe2a0', px, 1, d / 2 + 0.2, { emissive: '#ffc860', emissiveIntensity: 0.8 }), caja(1.7, 0.08, 0.8, '#8a2c2c', px, 0.05, d / 2 + 0.6))));
        if (c.clase === 'gimnasio' || c.clase === 'moncloa') g.add(fundir(juntar(...[-1, 1].flatMap((s) => [tubo(0.24, 0.28, 3.6, '#f6f0e2', px + s * 1.45, 1.8, d / 2 + 0.55), tubo(0.04, 0.04, 3, '#d9dde0', s * w * 0.4, c.alto + 1.3, 0), caja(1.2, 0.7, 0.04, s > 0 ? '#e6b445' : '#b3173c', s * w * 0.4 + 0.6, c.alto + 2.4, 0)]), caja(4, 0.4, 1, '#efe6d2', px, 3.7, d / 2 + 0.5))));
      }
      g.position.set((c.x + (c.w - 1) / 2) * S, 0, (c.y + (c.h - 1) / 2) * S); e.add(g);
      this.casas.push({ g, x0: c.x - 1, x1: c.x + c.w, y1: c.y + c.h - 1, alto: c.alto, k: 1 });
    });
    if (z.tipo === 'sala') { const p = juntar(caja(z.w * S, 5, 0.5, '#e9dfca', (z.w - 1) * S / 2, 2.5, 0.6), caja(z.w * S, 0.5, 0.6, '#b89a5a', (z.w - 1) * S / 2, 0.25, 0.7), ...[0, z.w - 1].map((x) => caja(0.5, 5, z.h * S, '#ddd0b6', x * S, 2.5, ((z.h - 1) * S) / 2)), caja(4.6, 0.3, 2.6, '#8a5a3a', 7 * S, 0.02, 3 * S)); e.add(fundir(p, true)); const t = texto(z.n.toUpperCase(), 9, 0.9, '#1d2230', '#ffd36b'); t.position.set(7 * S, 3.9, 0.92); e.add(t); }
    // carteles de salida
    for (const l in z.salidas) { const s = z.salidas[l]; if (z.def.sal?.[l]) { const c = cartel(estado.cartel(z, l), { fondo: z.tipo === 'ruta' ? '#fff6e4' : '#1f5fae', tinta: z.tipo === 'ruta' ? '#2b1d12' : '#ffffff', alto: 0.62 }); c.position.set(s.x * S + (s.dir === 'E' ? -2.4 : s.dir === 'O' ? 2.4 : 0), 2.9, s.y * S + (s.dir === 'S' ? -1.4 : s.dir === 'N' ? 2 : -1.4)); e.add(c); } }
    for (const t of z.tesoros) if (!estado.cogido(t.id)) { const b = fundir(MONUMENTOS.bulto()); b.position.set(t.x * S, 0, t.y * S); e.add(b); this.tesoros.set(t.id, b); }
    for (const g of z.gente) if (estado.visible(g)) this.sacar(g, estado.aspecto(g));
    if (z.leyenda && !estado.cogido(`ley-${z.id}`)) { this.ley = huevon(z.leyenda.id); this.ley.position.set(z.leyenda.x * S, 0, z.leyenda.y * S); e.add(this.ley); } else this.ley = null;
    this.yo = muneco(aspecto); this.yo.scale.setScalar(0.94); e.add(this.yo);
    this.flotador = fundir(juntar(malla(new T.TorusGeometry(0.85, 0.3, 12, 28).rotateX(Math.PI / 2), '#f58ab0', 0, 0.2, 0, { roughness: 0.3 }), tubo(0.13, 0.17, 0.9, '#f58ab0', 0, 0.75, 0.75), bola(0.23, '#f58ab0', 0, 1.25, 0.8), bola(0.1, '#1c1d21', 0, 1.2, 1.03))); this.flotador.visible = false; e.add(this.flotador);
    this.sombra = null; this.primera = true;
  }
  sacar(g, a) { const m = muneco(a, true); m.scale.setScalar(0.94); m.position.set(g.x * S, 0, g.y * S); m.rotation.y = GIRO[g.dir]; m.userData.meta = GIRO[g.dir]; const s = cartel(g.n, { alto: 0.4, ...(g.clase === 'vecino' ? {} : g.clase === 'lider' ? { fondo: '#ffd36b' } : { fondo: '#3a1c22', tinta: '#ffe2d0' }) }); s.position.y = ALTO + 0.35; m.add(s); this.mundo.add(m); this.gente.set(g.id, m); return m; }
  quitar(id) { const m = this.gente.get(id); if (m) { this.mundo.remove(m); this.gente.delete(id); } }
  mirar(id, dir) { const m = this.gente.get(id); if (m) m.userData.meta = GIRO[dir]; }
  andarGente(id, x, y, seg) { const m = this.gente.get(id), a = m.position.x, b = m.position.z; m.userData.anda = 0.7; return this.anima(seg, (k) => { m.position.set(lerp(a, x * S, k), 0, lerp(b, y * S, k)); m.userData.va = k < 1 ? 0.7 : 0; }); }
  exclama(id) { const m = id ? this.gente.get(id) : this.yo; if (!m) return this.anima(0.1); const s = cartel('!', { fondo: '#ffd36b', tinta: '#b3173c', alto: 0.9 }); s.position.set(0, ALTO + 1.1, 0); m.add(s); return this.anima(0.6, (k) => { s.position.y = ALTO + 0.7 + Math.sin(Math.min(1, k * 2.4) * Math.PI) * 0.5; if (k === 1) m.remove(s); }); }
  coger(id) { const b = this.tesoros.get(id); if (!b) return; this.tesoros.delete(id); this.anima(0.5, (k) => { b.position.y = k * 1.4; b.scale.setScalar(1 - k * 0.9); if (k === 1) this.mundo.remove(b); }); }
  // Compañeros de la misma zona
  companeros(l) {
    for (const [id, m] of this.otros) if (!l.some((o) => o.id === id)) { this.mundo.remove(m); this.otros.delete(id); }
    for (const o of l) {
      let m = this.otros.get(o.id);
      if (!m) { m = muneco(o.a); m.scale.setScalar(0.94); const s = cartel(o.n, { fondo: '#e6b445', tinta: '#21180a', alto: 0.45 }); s.position.y = ALTO + 0.4; m.add(s); m.position.set(o.x * S, 0, o.y * S); this.mundo.add(m); this.otros.set(o.id, m); }
      m.userData.obj = o;
    }
  }
  jugador(x, y, dir, anda, nada) { const p = this.yo.position; p.set(x * S, nada ? 0.12 : 0, y * S); this.yo.userData.meta = GIRO[dir]; this.yo.userData.va = nada ? 0 : anda; this.flotador.visible = !!nada; if (nada) { this.flotador.position.set(p.x, 0.02 + Math.sin(this.t * 2.4) * 0.04, p.z); this.flotador.rotation.y = this.yo.rotation.y; } }

  cuadro(dt) {
    dt = Math.min(dt, 0.1); this.t += dt; const { t } = this;
    for (const a of [...this.anims]) { a.t += dt; const k = Math.min(1, a.t / a.d); a.f(k); if (k === 1) { this.anims.delete(a); a.ok(); } }
    if (this.modo === 'mundo' && this.mundo) this.cuadroMundo(dt, t); else if (this.arena) this.cuadroArena(dt, t);
    const esc = this.modo === 'mundo' ? this.mundo : this.arena;
    if (!esc) return;
    if (this.pulido) this.pulido.render(esc, this.camara, this.modo === 'mundo' ? 21 : 12); else this.r.render(esc, this.camara);
    this.media = this.media * 0.97 + dt * 0.03;
    if (++this.n > 100 && this.media > 0.036 && (this.calidad || this.pulido)) { this.n = 0; if (this.pulido) { this.pulido.soltar(); this.pulido = null; } else { this.calidad--; if (this.calidad === 1) { if (this.solMundo) this.solMundo.castShadow = false; } else this.medir(); } }
  }
  cuadroMundo(dt, t) {
    const gira = (m) => { let d = (m.userData.meta ?? 0) - m.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); m.rotation.y += d * Math.min(1, dt * 14); };
    gira(this.yo); animar(this.yo, dt, t, this.yo.userData.va ?? 0);
    const p = this.yo.position;
    for (const m of this.gente.values()) { if (Math.abs(m.position.x - p.x) > 24) continue; gira(m); animar(m, dt, t, m.userData.va ?? 0); }
    for (const m of this.otros.values()) { const o = m.userData.obj, dx = o.x * S - m.position.x, dz = o.y * S - m.position.z, d = Math.hypot(dx, dz); if (d > 9) m.position.set(o.x * S, 0, o.y * S); else { const v = Math.min(1, dt * 7); m.position.x += dx * v; m.position.z += dz * v; } m.userData.meta = GIRO[o.d]; gira(m); animar(m, dt, t, d > 0.12 ? 0.8 : 0); }
    if (this.ley) { mover(this.ley, t); this.ley.rotation.y = Math.atan2(p.x - this.ley.position.x, p.z - this.ley.position.z); }
    for (const b of this.tesoros.values()) b.rotation.y = Math.sin(t * 1.4 + b.position.x) * 0.25;
    if (this.agua) { this.agua.bumpMap.offset.set(t * 0.012, t * 0.02); }
    for (const c of this.casas) { // lo que tapa al jugador se agacha
      const py = p.z / S, px = p.x / S, tapa = px > c.x0 - 0.2 && px < c.x1 + 0.2 && py < c.y1 && py > c.y1 - 3.4 - c.alto * 0.42; const m = tapa ? (c.solo === 0 ? 1 : 0.1) : 1;
      if (Math.abs(c.k - m) > 0.005) { c.k += (m - c.k) * Math.min(1, dt * 9); c.base ??= c.g.scale.y; c.g.scale.y = c.base * c.k; }
    }
    const v = this.primera ? 1 : Math.min(1, dt * 7); this.primera = false;
    this.mira.x += (p.x - this.mira.x) * v; this.mira.z += (p.z - this.mira.z) * v; const m = this.mira, q = this.alto ? 1.12 : 1;
    if (!this.cineMundo) { this.camara.position.set(m.x, 14.2 * q, m.z + 14.6 * q); this.camara.lookAt(m.x, 0.9, m.z - 1.4); }
    const [a, b, c] = this.mundo.userData.H.pos; this.solMundo.position.set(m.x + a, b, m.z + c); this.solMundo.target.position.copy(m);
  }

  // — El escenario del combate —
  montarArena(z, { mio, suyo, aspecto, rivalA } = {}) {
    this.limpiar(this.arena);
    const e = (this.arena = new T.Scene()), clave = luzDe(z), sol = this.luz(e, clave === 'noche' ? 'tarde' : clave), az = semilla(`arena${z.id}`);
    sol.position.set(...e.userData.H.pos); sol.shadow.camera.left = sol.shadow.camera.bottom = -12; sol.shadow.camera.right = sol.shadow.camera.top = 12;
    e.fog = new T.Fog(e.userData.H.cielo, 20, 58);
    const base = z.tipo === 'sala' ? '#cdbb9c' : z.tipo === 'ciudad' ? '#c8c0b2' : TINTE[z.bio] ?? { a: '#e2cd9c', c: '#6f665e', v: '#5a4844' }[z.t[1][1]] ?? '#7da552';
    const tx = lienzo(1024, 1024, (g) => { g.fillStyle = base; g.fillRect(0, 0, 1024, 1024); for (let k = 0; k < 3200; k++) { g.fillStyle = ['rgba(30,50,15,.14)', 'rgba(255,245,190,.13)', 'rgba(60,40,20,.09)'][k % 3]; g.beginPath(); g.ellipse(az() * 1024, az() * 1024, 2 + az() * 9, 1 + az() * 4, az() * 3, 0, 7); g.fill(); } for (const [x, y] of [[452, 548], [566, 466]]) { g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 3; g.fillStyle = 'rgba(255,240,205,.24)'; g.beginPath(); g.ellipse(x, y, 40, 40, 0, 0, 7); g.fill(); g.stroke(); } ensuciar(g, 1024, 1024, 40, 200); });
    const s = new T.Mesh(new T.CircleGeometry(30, 60).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: tx, roughness: 0.95 })); s.receiveShadow = true; s.userData.suyo = true; e.add(s);
    const deco = new T.Group(), nom = { sala: ['columna'], ciudad: ['arbol', 'cipres', 'farola'], cueva: ['penasco'], volcan: ['penasco'], desierto: ['penasco', 'mata'], mancha: ['olivo', 'vid'], costa: ['palmera', 'mata'], mar: ['penasco'], dehesa: ['olivo'], sierra: ['pino', 'penasco'], galicia: ['arbol', 'pino'], bosque: ['pino', 'arbol'], lago: ['arbol', 'mata'] }[z.tipo === 'ruta' ? z.bio : z.tipo] ?? ['arbol', 'pino'];
    for (let k = 0; k < 20; k++) { const a = -2.75 + (k / 19) * 3.1, d = 9 + az() * 7, o = MONUMENTOS[nom[k % nom.length]](k % 5); o.position.set(Math.cos(a) * d + 1, 0, Math.sin(a) * d - 1); o.scale.setScalar(z.tipo === 'sala' ? 1.3 : 1 + az() * 0.4); deco.add(o); }
    for (let k = 0; k < 9; k++) { const a = -2.9 + k * 0.36, o = bola(7 + az() * 5, tono(base, 0.62 + az() * 0.2), Math.cos(a) * 36, -2.6, Math.sin(a) * 36); o.scale.y = 0.62; if (z.tipo !== 'sala') deco.add(o); }
    if (z.tipo === 'sala') deco.add(caja(60, 12, 1, '#5a3a34', 0, 6, -15), caja(60, 1, 1.4, '#c9a45a', 0, 0.5, -14.6));
    e.add(fundir(deco, true));
    this.lados = [null, null]; this.puesto = [[-2.5, 1.7], [2.5, -1.7]]; this.temblor = 0; this.cam = { p: new T.Vector3(-5.6, 3.7, 8.4), m: new T.Vector3(0.3, 1.05, -0.3) }; this.camV = { p: this.cam.p.clone(), m: this.cam.m.clone() }; this.libreCam = false;
    this.gestor = [aspecto, rivalA].map((a, i) => { if (!a) return null; const m = muneco(a); m.position.set(...(i ? [5.6, 0, -4.1] : [-5, 0, 3.9])); m.rotation.y = i ? -0.85 : 2.2; e.add(m); return m; });
    if (mio) this.poner(0, mio); if (suyo) this.poner(1, suyo);
    this.modo = 'arena'; this.primera = true;
  }
  poner(i, h) { if (this.lados[i]) this.arena.remove(this.lados[i]); const m = huevon(h.id, h.bri); const [x, z] = this.puesto[i]; m.position.set(x, 0, z); m.rotation.y = i ? -0.95 : 2.18; m.userData.giro = m.rotation.y; this.arena.add(m); this.lados[i] = m; return m; }
  tam(i) { return this.lados[i].userData.tam; }
  camaraA(q) { const c = { normal: [[-5.6, 3.7, 8.4], [0.3, 1.05, -0.3]], mio: [[0.6, 1.9, 5.6], [-2.4, 1, 1.4]], suyo: [[-0.9, 1.7, 2.1], [2.6, 1.05, -1.8]], ancho: [[-1, 5.4, 11.5], [0, 0.8, 0]], centro: [[0, 1.9, 6.2], [0, 1.15, 0]] }[q]; this.cam.p.set(...c[0]); this.cam.m.set(...c[1]); }
  aparece(i, h) { const m = this.poner(i, h), s = m.userData.tam; this.particulas(m.position.x, 0.8, m.position.z, '#fff6d0', 16); return this.anima(0.45, (k) => { const q = Math.min(1, k * 1.25); m.scale.setScalar(s * (q + Math.sin(k * Math.PI) * 0.16)); }); }
  particulas(x, y, z, color, n = 14, v = 2.4, forma) {
    const g = new T.Group(), geo = forma ?? new T.OctahedronGeometry(0.09), l = [];
    for (let k = 0; k < n; k++) { const m = new T.Mesh(geo, mat(color, { emissive: color, emissiveIntensity: 0.9, roughness: 0.5 })), a = k * 2.4, e = Math.sin(k * 7.1); m.position.set(x, y, z); g.add(m); l.push([m, Math.cos(a) * v * (0.5 + Math.abs(e) * 0.6), v * (0.6 + e * 0.6), Math.sin(a) * v * (0.5 + Math.abs(e) * 0.6)]); }
    this.arena.add(g);
    this.anima(0.75, (k) => { for (const [m, a, b, c] of l) { m.position.set(x + a * k, y + b * k - 3 * k * k, z + c * k); m.rotation.set(k * 9, k * 7, 0); m.scale.setScalar(1 - k * 0.95); } if (k === 1) { this.arena?.remove(g); geo.dispose(); } });
  }
  async ataque(i, tipo, fuerte, especial) {
    const a = this.lados[i], b = this.lados[1 - i]; if (!a || !b) return;
    const [x, z] = this.puesto[i], [x2, z2] = this.puesto[1 - i], h = 0.8 * a.userData.tam;
    if (especial) { this.particulas(x, h, z, TIPOS[tipo].c, 14, 1.6); await this.anima(0.5, (k) => { a.position.y = Math.abs(Math.sin(k * Math.PI * 2)) * 0.28; }); return; }
    if (tipo === 'comun') { await this.anima(0.2, (k) => a.position.set(x - (x2 - x) * 0.08 * k, 0, z - (z2 - z) * 0.08 * k)); await this.anima(0.16, (k) => { const q = -0.08 + k * 0.78; a.position.set(x + (x2 - x) * q, Math.sin(k * Math.PI) * 0.5, z + (z2 - z) * q); }); this.anima(0.32, (k) => a.position.set(lerp(x + (x2 - x) * 0.7, x, k), 0, lerp(z + (z2 - z) * 0.7, z, k))); return; }
    const c = { brasa: '#ff6a1c', marea: '#4ab0f0', huerta: '#6ab83c', chispa: '#ffe04a', roca: '#9a8468' }[tipo], geo = { brasa: () => new T.IcosahedronGeometry(0.17, 1), marea: () => new T.SphereGeometry(0.15, 8, 6), huerta: () => new T.ConeGeometry(0.09, 0.36, 4), chispa: () => new T.OctahedronGeometry(0.16), roca: () => new T.IcosahedronGeometry(0.24, 0) }[tipo](), n = fuerte ? 30 : 15, g = new T.Group();
    const luz = new T.PointLight(c, 0, 9, 1.5); this.arena.add(g, luz);
    for (let k = 0; k < n; k++) { const m = new T.Mesh(geo, mat(k % 3 === 0 && tipo === 'brasa' ? '#ffd84a' : c, tipo === 'roca' ? {} : { emissive: c, emissiveIntensity: tipo === 'huerta' ? 0.3 : 1.3 })); m.castShadow = tipo === 'roca'; m.visible = false; g.add(m); }
    this.anima(0.25, (k) => { a.rotation.x = -Math.sin(k * Math.PI) * 0.25; });
    await this.anima(fuerte ? 0.95 : 0.62, (k) => {
      g.children.forEach((m, j) => { const q = (k * 1.5 - (j / n) * 0.5) / 1; m.visible = q > 0 && q < 1; if (!m.visible) return; const o = Math.sin(j * 5.3) * 0.5, u = Math.cos(j * 3.7) * 0.5, caen = tipo === 'roca' || (tipo === 'chispa' && fuerte); if (caen) m.position.set(x2 + o * 2, (1 - q) * 6 + 0.4, z2 + u * 2); else m.position.set(lerp(x, x2, q) + o * Math.sin(q * 3.1), h + Math.sin(q * Math.PI) * (0.9 + u) + o * 0.3, lerp(z, z2, q) + u * Math.sin(q * 3.1)); m.rotation.set(q * 9 + j, q * 7, 0); m.scale.setScalar((fuerte ? 1.5 : 1) * (0.7 + q * 0.7)); });
      luz.intensity = Math.sin(k * Math.PI) * 26; luz.position.set(lerp(x, x2, k), 1.6, lerp(z, z2, k));
    });
    this.arena.remove(g, luz); geo.dispose();
  }
  golpe(i, tipo, fuerte) { const m = this.lados[i], [x, z] = this.puesto[i]; this.temblor = fuerte ? 0.3 : 0.14; this.particulas(x, 0.8 * m.userData.tam, z, TIPOS[tipo]?.c ?? '#fff', fuerte ? 26 : 12, fuerte ? 3.4 : 2.2); return this.anima(0.42, (k) => { m.position.x = x + Math.sin(k * 34) * 0.16 * (1 - k); m.position.z = z; m.visible = k > 0.85 || Math.floor(k * 12) % 2 === 0; if (k === 1) { m.visible = true; m.position.x = x; } }); }
  cae(i) { const m = this.lados[i], s = m.userData.tam; this.particulas(m.position.x, 0.5, m.position.z, '#fff3dc', 22, 2.2); return this.anima(0.6, (k) => { m.rotation.z = k * 1.4 * (i ? -1 : 1); m.position.y = -k * 0.6; m.scale.setScalar(s * (1 - k * 0.95)); if (k === 1) m.visible = false; }); }
  recoge(i) { const m = this.lados[i]; if (!m) return this.anima(0.05); const s = m.scale.x; return this.anima(0.28, (k) => { m.scale.setScalar(s * (1 - k * 0.97)); if (k === 1) m.visible = false; }); }
  // La caja: se lanza abierta, se traga al huevón, cae, se menea y se precinta (o revienta).
  crearCaja(o) {
    const [c, p] = { carton: ['#c39a62', '#e9d9b0'], mudanza: ['#a87a48', '#d8342a'], fuerte: ['#6f7a86', '#e6b445'], navidad: ['#b3173c', '#ffd84a'] }[o] ?? ['#c39a62', '#e9d9b0'];
    const g = new T.Group(), w = 0.92, h = 0.72, e = 0.05, d = c, i = tono(c, 0.62), metal = o === 'fuerte' ? { metalness: 0.6, roughness: 0.35 } : undefined;
    g.add(fundir(juntar(caja(w, e, w, i, 0, e / 2, 0), ...[-1, 1].flatMap((s) => [caja(w, h, e, d, 0, h / 2, (s * w) / 2, metal), caja(e, h, w, d, (s * w) / 2, h / 2, 0, metal), caja(0.16, h + 0.01, e + 0.02, p, 0, h / 2, (s * w) / 2)]))));
    const tapas = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, z]) => { const q = new T.Group(); q.position.set((x * w) / 2, h, (z * w) / 2); q.add(malla(new T.BoxGeometry(x ? w / 2 : w * 0.98, 0.035, z ? w / 2 : w * 0.98), d, (-x * w) / 4, 0, (-z * w) / 4, metal)); q.userData = { x, z }; g.add(q); return q; });
    const cinta = caja(0.2, 0.02, w * 1.02, p, 0, h + 0.04, 0, o === 'fuerte' ? { emissive: '#7a5a10' } : undefined); cinta.visible = false; g.add(cinta);
    g.userData = { cinta, abre: (k) => { for (const t of tapas) { t.rotation.z = -t.userData.x * k * 2.3; t.rotation.x = t.userData.z * k * 2.3; } } };
    g.userData.abre(1); g.traverse((q) => { if (q.isMesh) q.castShadow = true; });
    return g;
  }
  async lanzarCaja(o, n, son) {
    const g = this.crearCaja(o), m = this.lados[1], s = m.userData.tam, [x, z] = this.puesto[1], [a, c] = [-4.6, 3.6]; this.arena.add(g); this.camaraA('normal');
    const yo = this.gestor[0]; if (yo) { const b = yo.userData.brazos?.[1]; this.anima(0.5, (k) => { if (b) b.rotation.x = -Math.sin(k * Math.PI) * 2.6; }); }
    son('lanzar');
    await this.anima(0.75, (k) => { g.position.set(lerp(a, x, k), 1.5 + Math.sin(k * Math.PI) * 3.2 + k * 1.1, lerp(c, z, k)); g.rotation.set(k * Math.PI * 4 + Math.PI * k, k * 5, 0); });
    this.camaraA('suyo'); son('traga');
    const y0 = g.position.y; g.rotation.set(Math.PI, 0, 0); this.particulas(x, 1, z, '#fff6d0', 20);
    await this.anima(0.5, (k) => { m.scale.setScalar(s * (1 - k * 0.97)); m.position.y = k * (y0 - 0.5); m.rotation.y += 0.5; g.position.y = y0; if (k === 1) m.visible = false; });
    await this.anima(0.3, (k) => { g.rotation.x = Math.PI * (1 - k); g.userData.abre(1 - k); });
    await this.anima(0.34, (k) => { g.position.y = (y0 - 0) * (1 - k * k); }); son('cae'); this.temblor = 0.1;
    await this.anima(0.2, (k) => { g.position.y = Math.sin(k * Math.PI) * 0.22; });
    for (let k = 0; k < Math.min(3, n); k++) { await this.anima(0.42); son('menea'); await this.anima(0.42, (q) => { g.rotation.z = Math.sin(q * Math.PI * 2) * 0.3; g.position.x = x + Math.sin(q * Math.PI * 2) * 0.1; }); }
    await this.anima(0.4);
    if (n >= 4) { g.userData.cinta.visible = true; son('captura'); this.particulas(x, 0.9, z, '#ffe04a', 30, 3); await this.anima(0.7, (k) => { g.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.22); }); this.caja = g; } else {
      son('revienta'); this.particulas(x, 0.5, z, '#c39a62', 26, 3.4, new T.BoxGeometry(0.2, 0.16, 0.03)); this.arena.remove(g); m.visible = true; m.position.y = 0; m.rotation.y = m.userData.giro;
      await this.anima(0.35, (k) => m.scale.setScalar(s * Math.min(1, k * 1.2))); this.camaraA('normal');
    }
  }
  async evoluciona(z, de, a, alCambio) {
    this.montarArena(z); this.camaraA('centro'); this.puesto = [[0, 0], [2.5, -1.7]]; this.poner(0, de).rotation.y = 0; let m = this.lados[0]; const s1 = m.userData.tam, luz = new T.PointLight('#fff2b0', 0, 14, 1.4); luz.position.set(0, 2, 1.6); this.arena.add(luz); this.camV.p.copy(this.cam.p); this.camV.m.copy(this.cam.m);
    await this.anima(1); const l = setInterval(() => this.particulas(0, 0.9, 0, '#fff3b0', 10, 2.2), 260);
    await this.anima(2.2, (k) => { m.rotation.y = k * k * 28; m.scale.setScalar(s1 * (1 + Math.sin(k * 40 * k) * 0.16)); luz.intensity = k * 60; });
    clearInterval(l); this.poner(0, a); m = this.lados[0]; const s2 = m.userData.tam; alCambio(); this.particulas(0, 1, 0, '#ffe04a', 40, 4.4); this.temblor = 0.25;
    await this.anima(1.1, (k) => { m.rotation.y = (1 - k) * (1 - k) * 14; m.scale.setScalar(s2 * Math.min(1, 0.5 + k * 0.7)); luz.intensity = 60 * (1 - k); }); m.rotation.y = 0;
  }
  cuadroArena(dt, t) {
    for (const m of this.lados ?? []) if (m) mover(m, t);
    for (const m of this.gestor ?? []) if (m) animar(m, dt, t, m.userData.va ?? 0);
    for (const m of this.extras ?? []) if (m.userData.brazos) animar(m, dt, t, m.userData.va ?? 0); else if (m.userData.cuerpo) mover(m, t);
    const v = this.primera ? 1 : Math.min(1, dt * 4.5), q = this.alto ? 1.45 : 1; this.primera = false; this.camV.p.lerp(this.cam.p, v); this.camV.m.lerp(this.cam.m, v);
    const { p, m } = this.camV; this.temblor *= Math.max(0, 1 - dt * 6);
    this.camara.position.set(m.x + (p.x - m.x) * q + Math.sin(t * 0.4) * 0.22 + Math.sin(t * 70) * this.temblor, p.y * (q > 1 ? 1.15 : 1) + Math.cos(t * 63) * this.temblor, m.z + (p.z - m.z) * q); this.camara.lookAt(m.x, m.y, m.z);
    const w = this.dom.clientWidth, h = this.dom.clientHeight, o = this.panel ? Math.round(this.panel * 0.5) : 0; // el panel de abajo no tapa a nadie
    if (o !== this.off) { this.off = o; if (o) this.camara.setViewOffset(w, h, 0, o, w, h); else this.camara.clearViewOffset(); }
  }
  volver() { this.modo = 'mundo'; this.off = this.panel = 0; this.camara.clearViewOffset(); this.primera = true; this.extras = null; this.limpiar(this.arena); this.arena = null; }
}
// Retratos de la Huevoteca
let fotos;
const hechas = new Map();
export function retrato(id, bri = false, lado = 176) {
  const k = `${id}${bri}`;
  if (hechas.has(k)) return hechas.get(k);
  if (!fotos) { const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(lado, lado); r.toneMapping = T.ACESFilmicToneMapping; const e = new T.Scene(), s = new T.DirectionalLight('#fff0d8', 3.4); s.position.set(-3, 5, 5); e.add(new T.HemisphereLight('#e4eeff', '#8a7a66', 1.6), s); e.environment = ambiente(r); e.environmentIntensity = 0.5; fotos = { r, e, c: new T.PerspectiveCamera(26, 1, 0.1, 30) }; }
  const m = huevon(id, bri); m.scale.setScalar(1); m.rotation.y = 0.5; mover(m, 0); fotos.e.add(m); const E = ESPECIES[id], alto = E.forma === 'torre' && E.fase ? 1.02 : 0.86; fotos.c.position.set(0, 1.35, 5); fotos.c.lookAt(0, alto - 0.06, 0); fotos.r.render(fotos.e, fotos.c); const u = fotos.r.domElement.toDataURL('image/webp', 0.85); fotos.e.remove(m); m.traverse((o) => o.geometry?.dispose()); hechas.set(k, u);
  return u;
}
