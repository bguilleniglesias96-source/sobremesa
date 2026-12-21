// El barrio en 3D: maqueta de colores planos, cámara inclinada y personajes cabezones.
import * as T from '../vendor/three.min.js';
import { MAPAS } from './mapas.js';
import { PANTALON, PELO, PIEL, ROPA } from './personaje.js';

const mat = (() => {
  const c = new Map();
  return (color, mas = {}) => {
    const k = color + JSON.stringify(mas);
    if (!c.has(k)) c.set(k, new T.MeshLambertMaterial({ color, ...mas }));
    return c.get(k);
  };
})();
const malla = (geo, color, x = 0, y = 0, z = 0, mas) => {
  const m = new T.Mesh(geo, typeof color === 'string' ? mat(color, mas) : color);
  m.position.set(x, y, z);
  return m;
};
const caja = (w, h, d, ...r) => malla(new T.BoxGeometry(w, h, d), ...r);
const bola = (r, ...q) => malla(new T.SphereGeometry(r, 14, 10), ...q);
const tubo = (a, b, h, ...q) => malla(new T.CylinderGeometry(a, b, h, 12), ...q);
const cono = (r, h, ...q) => malla(new T.ConeGeometry(r, h, 10), ...q);
// Funde muchas piezas en pocas mallas: el móvil dibuja 100 cosas en vez de 1.500.
const LISO = new T.MeshLambertMaterial({ vertexColors: true });
function fundir(grupo) {
  grupo.updateMatrixWorld(true);
  const cubos = new Map();
  const sueltos = [];
  grupo.traverse((o) => {
    if (o.isSprite) { sueltos.push(o); return; }
    if (!o.isMesh) return;
    const m = o.material;
    const liso = m.isMeshLambertMaterial && !m.map && !m.transparent && !m.emissive.getHex();
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld);
    const yaPintado = m === LISO;
    if (liso && !yaPintado) {
      const n = g.attributes.position.count;
      const c = new Float32Array(n * 3);
      for (let k = 0; k < n; k++) m.color.toArray(c, k * 3);
      g.setAttribute('color', new T.BufferAttribute(c, 3));
    }
    const mm = liso ? LISO : m;
    if (!cubos.has(mm)) cubos.set(mm, []);
    cubos.get(mm).push(g);
  });
  const sale = new T.Group();
  for (const [m, l] of cubos) {
    const x = new T.Mesh(T.mergeGeometries(l), m);
    x.castShadow = !m.transparent;
    x.receiveShadow = true;
    sale.add(x);
  }
  for (const o of sueltos) { o.position.applyMatrix4(o.parent.matrixWorld); sale.add(o); }
  return sale;
}
const juntar = (...l) => { const g = new T.Group(); g.add(...l); return g; };

function lienzo(w, h, pinta) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  pinta(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const tono = (hex, k) => `#${new T.Color(hex).multiplyScalar(k).getHexString()}`;

// --- Plano del suelo: sirve para el 3D y para el minimapa ---
export function plano(clave, escala) {
  const m = MAPAS[clave];
  const [x0, z0, x1, z1] = m.limites;
  const c = document.createElement('canvas');
  c.width = (x1 - x0) * escala;
  c.height = (z1 - z0) * escala;
  const g = c.getContext('2d');
  g.scale(escala, escala);
  g.translate(-x0, -z0);
  g.fillStyle = m.suelo;
  g.fillRect(x0, z0, x1 - x0, z1 - z0);
  g.strokeStyle = 'rgba(60,40,20,.13)';
  g.lineWidth = 0.05;
  for (let x = x0; x <= x1; x += 1) { g.beginPath(); g.moveTo(x, z0); g.lineTo(x, z1); g.stroke(); }
  for (let z = z0; z <= z1; z += 1) { g.beginPath(); g.moveTo(x0, z); g.lineTo(x1, z); g.stroke(); }
  // baldosas con algo de variación, para que no parezca papel cuadriculado
  for (let x = x0; x < x1; x++) for (let z = z0; z < z1; z++) {
    const a = Math.abs(Math.sin(x * 12.9 + z * 78.2) * 43758.5) % 1;
    g.fillStyle = a > 0.5 ? `rgba(255,255,255,${(a - 0.5) * 0.22})` : `rgba(90,60,30,${(0.5 - a) * 0.13})`;
    g.fillRect(x, z, 1, 1);
  }
  const calzada = (x, z, w, h) => { g.fillStyle = '#6b6f78'; g.fillRect(x, z, w, h); };
  const rayas = (x, z, w, h, n, vertical) => {
    g.fillStyle = '#f4f1e8';
    for (let i = 0; i < n; i++) vertical ? g.fillRect(x + (i * w) / n, z, w / n / 2, h) : g.fillRect(x, z + (i * h) / n, w, h / n / 2);
  };
  if (clave === 'sol') { calzada(26, -4.6, 10, 4); calzada(26, 5, 10, 3.4); }
  if (clave === 'ministerios') {
    calzada(6.5, -36, 8.5, 66);
    calzada(-30, -8.6, 36, 3.6);
    calzada(15, -8.2, 19, 4);
    g.fillStyle = '#f4f1e8';
    for (let z = -35; z < 30; z += 3) g.fillRect(10.6, z, 0.25, 1.6);
    rayas(6.5, -10.5, 8.5, 1.8, 8, true);
    rayas(6.5, 18, 8.5, 1.8, 8, true);
    g.fillStyle = m.suelo;
    g.beginPath(); g.arc(9, 24, 4.6, 0, 7); g.fill();
    g.fillStyle = '#9dbb7a';
    g.fillRect(-19.5, 2.2, 17, 11.2);
    g.fillStyle = '#d9ccae';
    g.fillRect(-19.5, 6.8, 17, 2.4); g.fillRect(-7, 2.2, 1.6, 11.2);
  }
  if (clave === 'atocha') {
    g.fillStyle = '#6b6f78';
    g.beginPath(); g.arc(0, 0, 7.6, 0, 7); g.fill();
    calzada(-36, 2.2, 32, 3); calzada(3, -0.6, 31, 5); calzada(-1.5, -30, 6.5, 26); calzada(-6.5, 6, 4.5, 27); calzada(-22, 6, 3.4, 27);
    g.fillStyle = m.suelo;
    g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill();
    g.fillStyle = '#9dbb7a';
    g.fillRect(8, -30, 26, 7.4);
    g.fillStyle = '#d9ccae';
    g.fillRect(8, -24, 26, 1.4); g.fillRect(20, -30, 5.5, 7.4);
    g.fillStyle = '#c9a98f';
    g.fillRect(3, 11, 25, 21);
    rayas(-1.5, -9.6, 6.5, 1.6, 6, true);
  }
  // acera clara y sombra de contacto alrededor de los edificios
  for (const [a, b, c2, d] of m.edificios) {
    g.fillStyle = 'rgba(255,246,226,.38)';
    g.fillRect(a - 0.95, b - 0.95, c2 - a + 1.9, d - b + 1.9);
  }
  for (const [a, b, c2, d] of m.edificios) for (let k = 5; k > 0; k--) {
    g.fillStyle = 'rgba(50,30,20,.055)';
    g.fillRect(a - k * 0.13, b - k * 0.13, c2 - a + k * 0.26, d - b + k * 0.26);
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const [t, x, z, v] of m.calles) {
    g.save();
    g.translate(x, z);
    if (v) g.rotate(-Math.PI / 2);
    g.font = '800 1.05px Gabarito, sans-serif';
    g.fillStyle = 'rgba(255,250,235,.6)';
    const w = g.measureText(t).width + 0.7;
    g.fillRect(-w / 2, -0.75, w, 1.5);
    g.fillStyle = '#3d2d1f';
    g.fillText(t, 0, 0.05);
    g.restore();
  }
  return c;
}

// --- Fachadas ---
const fachadas = new Map();
function fachada(color, tipo) {
  const k = color + tipo;
  if (!fachadas.has(k)) {
    const t = lienzo(96, 96, (g) => {
      g.fillStyle = color;
      g.fillRect(0, 0, 96, 96);
      if (tipo === 'torre') {
        for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#4f6f88' : '#5f829c'; g.fillRect(i * 24 + 3, 8, 18, 80); }
        g.fillStyle = 'rgba(255,255,255,.28)';
        g.fillRect(6, 12, 6, 40);
      } else if (tipo === 'grande') {
        g.fillStyle = tono(color, 0.86);
        for (let i = 0; i < 6; i++) g.fillRect(i * 16, 0, 5, 96);
        g.fillStyle = '#2f7a4a';
        g.fillRect(0, 84, 96, 12);
      } else if (tipo === 'muro' || tipo === 'museo') {
        g.fillStyle = tono(color, 0.82);
        for (let j = 0; j < 8; j++) for (let i = 0; i < 5; i++) g.fillRect(i * 24 + (j % 2) * 12 - 12, j * 12, 22, 1.5);
        g.fillStyle = '#f2dfc0';
        g.beginPath(); g.arc(48, 46, 17, Math.PI, 0); g.lineTo(65, 84); g.lineTo(31, 84); g.fill();
        g.fillStyle = '#41586b';
        g.beginPath(); g.arc(48, 46, 13, Math.PI, 0); g.lineTo(61, 80); g.lineTo(35, 80); g.fill();
      } else {
        // balcón madrileño: contraventanas, cristal y barandilla
        g.fillStyle = '#fbf3e2';
        g.fillRect(27, 16, 42, 64);
        g.fillStyle = '#40566a';
        g.fillRect(34, 22, 28, 56);
        g.fillStyle = 'rgba(255,255,255,.35)';
        g.fillRect(37, 25, 8, 26);
        g.fillStyle = '#fbf3e2';
        g.fillRect(47, 22, 2, 56);
        g.fillStyle = '#5a7a5c';
        g.fillRect(19, 18, 9, 60); g.fillRect(68, 18, 9, 60);
        g.fillStyle = '#2b2b30';
        g.fillRect(16, 60, 64, 3); g.fillRect(16, 80, 64, 4);
        for (let x = 17; x < 80; x += 6) g.fillRect(x, 60, 2, 22);
        g.fillStyle = tono(color, 0.88);
        g.fillRect(0, 90, 96, 6);
      }
    });
    t.wrapS = T.RepeatWrapping;
    t.wrapT = T.RepeatWrapping;
    fachadas.set(k, t);
  }
  return fachadas.get(k);
}
const TOLDOS = ['#b8323f', '#2d7a55', '#2d5a94', '#d08a2a', '#7a4a8c'];
function bajos(semilla) {
  const k = `bajo${semilla}`;
  if (!fachadas.has(k)) {
    const t = lienzo(128, 64, (g) => {
      g.fillStyle = '#e9dcc5';
      g.fillRect(0, 0, 128, 64);
      g.fillStyle = '#4b6273';
      g.fillRect(8, 22, 66, 42); g.fillRect(88, 16, 28, 48);
      g.fillStyle = 'rgba(255,240,190,.6)';
      g.fillRect(12, 28, 58, 30);
      for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#fff6e4' : TOLDOS[semilla]; g.fillRect(4 + i * 8, 8, 8, 16); }
    });
    t.wrapS = T.RepeatWrapping;
    fachadas.set(k, t);
  }
  return fachadas.get(k);
}
const materiales = new Map();
function cuerpoCasa(textura, w, h, d, ancho = 3, piso = 3) {
  if (!materiales.has(textura)) materiales.set(textura, new T.MeshLambertMaterial({ map: textura }));
  const g = new T.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const ry = Math.max(1, Math.round(h / piso));
  // caras: +x, -x, techo, suelo, +z, -z (4 vértices cada una)
  [d, d, 0, 0, w, w].forEach((largo, c) => {
    const rx = largo ? Math.max(1, Math.round(largo / ancho)) : 0;
    for (let k = c * 4; k < c * 4 + 4; k++) uv.setXY(k, rx ? uv.getX(k) * rx : 0.02, rx ? uv.getY(k) * ry : 0.5);
  });
  return new T.Mesh(g, materiales.get(textura));
}
let teja;
function tejas() {
  teja ??= lienzo(64, 64, (g) => {
    g.fillStyle = '#b5593f';
    g.fillRect(0, 0, 64, 64);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) {
      g.fillStyle = ['#c1674a', '#a94f38', '#b96046'][(i * 2 + j) % 3];
      g.beginPath(); g.arc(i * 16 + (j % 2) * 8, j * 16, 8, 0, Math.PI); g.fill();
    }
  });
  teja.wrapS = teja.wrapT = T.RepeatWrapping;
  return teja;
}
// Tejado a cuatro aguas
function cubierta(w, d, y) {
  const alto = Math.min(1.7, Math.min(w, d) * 0.2);
  const g = new T.CylinderGeometry(0.62, 1, 1, 4, 1).toNonIndexed();
  g.rotateY(Math.PI / 4);
  g.scale((w / 2) * Math.SQRT2, alto, (d / 2) * Math.SQRT2);
  const p = g.attributes.position;
  for (let k = 0; k < p.count; k++) g.attributes.uv.setXY(k, (p.getX(k) + p.getZ(k) * 0.3) / 1.6, (p.getZ(k) + p.getY(k)) / 1.6);
  g.computeVertexNormals();
  if (!materiales.has('teja')) materiales.set('teja', new T.MeshLambertMaterial({ map: tejas(), side: T.DoubleSide }));
  const m = new T.Mesh(g, materiales.get('teja'));
  m.position.y = y + alto / 2;
  return m;
}

function edificio([x0, z0, x1, z1, h, color, tipo], n, sencillo) {
  const w = x1 - x0;
  const d = z1 - z0;
  const g = new T.Group();
  const base = tipo === 'muro' || tipo === 'torre' ? 0 : 2;
  const normal = !tipo || tipo === 'correos' || tipo === 'ministerio' || tipo === 'reina' || tipo === 'museo';
  if (base) {
    const b = cuerpoCasa(tipo === 'grande' ? fachada('#dfe8df', '') : bajos(n % 5), w, base, d, 4, 2);
    b.position.y = base / 2;
    g.add(b);
  }
  const c = cuerpoCasa(fachada(color, tipo ?? ''), w - (base ? 0.16 : 0), h - base, d - (base ? 0.16 : 0));
  c.position.y = base + (h - base) / 2;
  g.add(c);
  if (tipo !== 'muro') g.add(caja(w + 0.5, 0.26, d + 0.5, tono(color, 1.06), 0, h, 0), caja(w + 0.26, 0.16, d + 0.26, tono(color, 0.86), 0, h - 0.22, 0));
  if (base) g.add(caja(w + 0.14, 0.14, d + 0.14, tono(color, 1.08), 0, base, 0));
  if (normal) {
    g.add(cubierta(w - 0.3, d - 0.3, h + 0.13));
    for (let i = -1; i <= 1; i += 2) g.add(caja(0.6, 1.5, 0.6, '#a5624c', (i * w) / 3.6, h + 1.3, -d / 8), caja(0.74, 0.14, 0.74, '#7d4636', (i * w) / 3.6, h + 2.05, -d / 8));
    if (!sencillo && w > 7) { // buhardillas
      const cuantas = Math.floor(w / 4.5);
      for (let i = 0; i < cuantas; i++) {
        const x = (i - (cuantas - 1) / 2) * 4.2;
        g.add(caja(1.1, 0.95, 1, tono(color, 1.03), x, h + 0.7, d / 2 - 1.05), caja(0.62, 0.55, 0.06, '#40566a', x, h + 0.7, d / 2 - 0.52), caja(1.35, 0.13, 1.2, '#8c4532', x, h + 1.24, d / 2 - 1.02));
      }
    }
  } else if (tipo !== 'muro') {
    g.add(caja(w - 1, 0.35, d - 1, '#8e949c', 0, h + 0.25, 0));
    for (let i = 0; i < 3; i++) g.add(caja(1.1, 0.7, 0.9, '#d5d9dd', -w / 4 + (i * w) / 4, h + 0.7, (i % 2 ? 1 : -1) * d * 0.16));
    if (tipo === 'torre') g.add(tubo(0.07, 0.1, 2.6, '#c0392b', w / 4, h + 1.6, 0));
  }
  // relieve en la cara que se ve: balcones y toldos
  if (!sencillo && (normal || tipo === 'grande') && tipo !== 'ministerio') {
    const vanos = Math.max(1, Math.round(w / 3));
    const pisos = Math.max(1, Math.round((h - base) / 3));
    const alto = (h - base) / pisos;
    for (let i = 0; i < vanos; i++) for (let p = 0; p < pisos; p++) {
      const x = -w / 2 + ((i + 0.5) * w) / vanos;
      const y = base + p * alto + alto * 0.13;
      g.add(caja(1.95, 0.1, 0.5, tono(color, 0.92), x, y, d / 2 + 0.16), caja(1.95, 0.05, 0.05, '#2b2b30', x, y + 0.62, d / 2 + 0.38));
      for (let b = -3; b <= 3; b++) g.add(caja(0.035, 0.58, 0.035, '#2b2b30', x + b * 0.31, y + 0.33, d / 2 + 0.38));
      if ((i * 3 + p + n) % 3 === 0) g.add(caja(0.9, 0.2, 0.22, '#a5583d', x, y + 0.2, d / 2 + 0.5), ...[-0.3, 0, 0.3].map((q, k) => bola(0.13, ['#ef5f7e', '#fff', '#ffd75a'][(k + i) % 3], x + q, y + 0.38, d / 2 + 0.52)));
    }
    const tiendas = Math.max(1, Math.round(w / 4));
    for (let i = 0; i < tiendas; i++) {
      const x = -w / 2 + ((i + 0.33) * w) / tiendas;
      const lona = tipo === 'grande' ? '#2f7a4a' : TOLDOS[(n + (i % 2)) % 5];
      for (let k = 0; k < 6; k++) { const t = caja(0.42, 0.05, 1, k % 2 ? '#fff6e4' : lona, x - 1.05 + k * 0.42, 1.62, d / 2 + 0.42); t.rotation.x = 0.42; g.add(t); }
    }
  }
  if (tipo === 'correos') {
    g.add(caja(3, 2.4, 2.4, '#ecd9b8', 0, h + 1.8, -d / 2 + 1.6), caja(3.3, 0.2, 2.7, '#fbf3e2', 0, h + 3, -d / 2 + 1.6), caja(2, 1.6, 1.8, '#ecd9b8', 0, h + 3.7, -d / 2 + 1.6), cono(1.3, 1.6, '#6d7480', 0, h + 5.3, -d / 2 + 1.6), bola(0.2, '#e6b445', 0, h + 6.2, -d / 2 + 1.6));
    // el reloj mira a la plaza, pero también se pone detrás para que se vea con esta cámara
    for (const q of [-1, 1]) {
      const e = malla(new T.CylinderGeometry(0.75, 0.75, 0.12, 20), '#fffdf4', 0, h + 3.7, -d / 2 + 1.6 + q * 0.95);
      e.rotation.x = Math.PI / 2;
      g.add(e, caja(0.09, 0.5, 0.06, '#222', 0, h + 3.93, -d / 2 + 1.6 + q * 1.04), caja(0.35, 0.09, 0.06, '#222', 0.15, h + 3.7, -d / 2 + 1.6 + q * 1.04));
    }
  }
  if (tipo === 'ministerio' && w > 12) for (let i = -3; i <= 3; i++) g.add(tubo(0.3, 0.34, 3.6, '#fbf3e2', i * 1.9, 1.8, d / 2 + 0.35), caja(0.8, 0.2, 0.8, '#fbf3e2', i * 1.9, 3.7, d / 2 + 0.35));
  if (tipo === 'reina') for (const i of [-1, 1]) g.add(caja(1.6, h + 1, 1.2, '#a9d3e0', i * 4, (h + 1) / 2, d / 2 + 0.4, { transparent: true, opacity: 0.75 }));
  const f = fundir(g);
  f.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
  return f;
}

// --- Objetos ---
const hojas = ['#4f9a4b', '#5fae55', '#428a48'];
const OBJETOS = {
  oso() {
    const p = '#6b4a34';
    const oso = juntar(tubo(0.45, 0.55, 1.2, p, 0, 0.75, 0), bola(0.42, p, 0.1, 1.65, 0), bola(0.14, p, -0.12, 2, 0.2), bola(0.14, p, -0.12, 2, -0.2), bola(0.17, '#8a644a', 0.45, 1.6, 0), caja(0.75, 0.2, 0.2, p, 0.5, 1.25, 0.25), caja(0.75, 0.2, 0.2, p, 0.5, 1.25, -0.25));
    oso.position.set(-0.75, 0.7, 0);
    const copa = [[0.75, 3.1, 0], [0.3, 2.9, 0.35], [1.1, 2.8, -0.3], [0.8, 2.7, 0.5]].map(([x, y, z]) => bola(0.65, '#4c8a4a', x, y, z));
    const fruta = [[0.4, 3.2, 0.7], [1, 2.8, 0.95], [1.4, 3.1, 0.2], [0.2, 2.6, 0.9]].map(([x, y, z]) => bola(0.12, '#d3372f', x, y, z));
    return juntar(caja(2.6, 0.7, 1.7, '#cfc7b8', 0, 0.35, 0), oso, tubo(0.13, 0.18, 2, '#6d4c33', 0.8, 1.6, 0), ...copa, ...fruta);
  },
  caballo() {
    const b = '#5c7a6b';
    const patas = [[-0.6, 0.2], [-0.6, -0.2], [0.5, 0.2], [0.5, -0.2]].map(([x, z]) => caja(0.16, 0.9, 0.16, b, x, 2.45, z));
    return juntar(caja(2.6, 1.9, 1.6, '#d9cfbd', 0, 0.95, 0), caja(1.7, 0.7, 0.6, b, 0, 3.15, 0), caja(0.4, 0.9, 0.35, b, 0.95, 3.6, 0), caja(0.65, 0.32, 0.32, b, 1.2, 4, 0), ...patas, caja(0.4, 0.8, 0.45, b, -0.05, 3.85, 0), bola(0.24, b, -0.05, 4.45, 0));
  },
  mariblanca: () => juntar(tubo(0.35, 0.45, 2.2, '#d9cfbd', 0, 1.1, 0), tubo(0.18, 0.32, 1.1, '#fbfaf5', 0, 2.75, 0), bola(0.2, '#fbfaf5', 0, 3.45, 0)),
  km0() {
    const t = lienzo(256, 256, (g) => {
      g.fillStyle = '#8b8378'; g.fillRect(0, 0, 256, 256);
      g.fillStyle = '#e9e2d2'; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill();
      g.strokeStyle = '#b3473a'; g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 98, 0, 7); g.stroke();
      g.fillStyle = '#3b2c22'; g.textAlign = 'center'; g.font = '900 60px Gabarito'; g.fillText('KM. 0', 128, 148);
      g.font = '700 22px Gabarito'; g.fillText('ORIGEN DE LAS CARRETERAS', 128, 186, 170);
    });
    const p = new T.Mesh(new T.PlaneGeometry(1.7, 1.7), new T.MeshLambertMaterial({ map: t }));
    p.rotation.x = -Math.PI / 2;
    p.position.y = 0.03;
    return p;
  },
  cercanias() {
    const v = malla(new T.SphereGeometry(1.9, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#9fdcec', 0, 0, 0, { transparent: true, opacity: 0.6 });
    v.scale.set(1.1, 0.9, 0.65);
    return juntar(v, caja(1.5, 1.4, 0.2, '#27313c', 0, 0.7, 1.05), bola(0.36, '#d8344f', 0, 1.95, 0.75));
  },
  navidad() {
    const g = juntar(cono(1.7, 2.6, '#2c7a4b', 0, 1.7, 0), cono(1.3, 2.3, '#328553', 0, 3.1, 0), cono(0.85, 1.9, '#3a915d', 0, 4.4, 0), malla(new T.OctahedronGeometry(0.42), '#ffd75a', 0, 5.7, 0, { emissive: '#b8860b' }));
    for (let i = 0; i < 26; i++) {
      const k = i / 26;
      const r = 1.62 * (1 - k * 0.82);
      g.add(bola(0.12, ['#ffd75a', '#ff5a6e', '#7fd0ff', '#fff'][i % 4], Math.cos(i * 2.4) * r, 0.75 + k * 4.2, Math.sin(i * 2.4) * r, { emissive: '#665522' }));
    }
    return g;
  },
  fuente: () => juntar(tubo(2.2, 2.3, 0.6, '#cfc7b8', 0, 0.3, 0), tubo(1.95, 1.95, 0.1, '#74c3e0', 0, 0.6, 0), tubo(0.3, 0.4, 1.5, '#d9cfbd', 0, 1.1, 0), tubo(1, 0.5, 0.3, '#d9cfbd', 0, 1.85, 0), bola(0.42, '#bfe8f5', 0, 2.3, 0)),
  farola: () => juntar(tubo(0.07, 0.12, 3, '#2d3a35', 0, 1.5, 0), bola(0.26, '#fff1b8', 0, 3.15, 0, { emissive: '#8a7430' }), cono(0.26, 0.25, '#2d3a35', 0, 3.45, 0)),
  banco: () => juntar(caja(1.8, 0.14, 0.6, '#9c6a40', 0, 0.5, 0), caja(1.8, 0.5, 0.1, '#9c6a40', 0, 0.85, -0.28), caja(0.12, 0.5, 0.5, '#33363c', -0.7, 0.25, 0), caja(0.12, 0.5, 0.5, '#33363c', 0.7, 0.25, 0)),
  quiosco: () => juntar(caja(1.8, 2, 1.6, '#2f6b57', 0, 1, 0), caja(1.5, 0.9, 0.1, '#f7e8c4', 0, 1.2, 0.82), cono(1.5, 0.8, '#244f41', 0, 2.4, 0)),
  arbol(n) { return juntar(tubo(0.62, 0.62, 0.05, '#7a5f45', 0, 0.04, 0), bola(0.6, hojas[(n + 1) % 3], 0.05, 2.95, 0.1), tubo(0.16, 0.24, 1.6, '#7a573a', 0, 0.8, 0), bola(0.95, hojas[n % 3], 0, 2.3, 0), bola(0.7, hojas[(n + 1) % 3], 0.5, 1.95, 0.35), bola(0.65, hojas[(n + 2) % 3], -0.5, 2, -0.1)); },
  taxi() {
    const r = [[-0.75, 1], [0.75, 1], [-0.75, -1], [0.75, -1]].map(([x, z]) => { const m = tubo(0.32, 0.32, 0.2, '#22252b', x, 0.32, z); m.rotation.z = Math.PI / 2; return m; });
    return juntar(caja(1.6, 0.6, 3.3, '#fbfbf8', 0, 0.65, 0), caja(1.4, 0.55, 1.7, '#30404d', 0, 1.2, -0.1), caja(1.35, 0.08, 1.6, '#fbfbf8', 0, 1.5, -0.1), caja(1.64, 0.28, 0.55, '#d3372f', 0, 0.7, 0.55), caja(0.5, 0.2, 0.25, '#4fbf6b', 0, 1.64, 0, { emissive: '#1d6a34' }), ...r);
  },
  arco: () => juntar(caja(0.9, 3.4, 0.9, '#e6d8ba', 0, 1.7, 0), caja(1, 0.7, 3, '#d8c7a6', 0, 3.75, 0.05), caja(1.15, 0.2, 3, '#f3e9d2', 0, 4.15, 0.05)),
  estanque: () => juntar(caja(8, 0.4, 5, '#cfc7b8', 0, 0.2, 0), caja(7.4, 0.1, 4.4, '#74c3e0', 0, 0.42, 0)),
  esqueleto() {
    const h = '#f5efdf';
    return juntar(caja(1.6, 0.4, 2, '#7a6a58', 0, 0.2, 0), ...Array.from({ length: 5 }, (_, i) => { const c = malla(new T.TorusGeometry(0.36, 0.06, 6, 12), h, 0, 1.3, -0.7 + i * 0.3); return c; }), caja(0.1, 0.1, 2, h, 0, 1.68, 0), caja(0.4, 0.4, 0.6, h, 0, 2.1, 1), caja(0.1, 1, 0.1, h, 0.2, 0.8, -0.4), caja(0.1, 1, 0.1, h, -0.2, 0.8, 0.3));
  },
  jardin() {
    const g = juntar(caja(7, 0.5, 12, '#8d5c44', 0, 0.25, 0), caja(6.6, 0.12, 11.6, '#5a7a3a', 0, 0.52, 0));
    for (let i = 0; i < 9; i++) {
      const x = ((i % 3) - 1) * 2;
      const z = (Math.floor(i / 3) - 1) * 3.6 + (i % 2);
      g.add(tubo(0.12, 0.2, 2.6 + (i % 3) * 0.5, '#8a6a45', x, 1.8, z));
      const y = 3.2 + (i % 3) * 0.3;
      for (let k = 0; k < 6; k++) {
        const h = caja(1.5, 0.07, 0.34, hojas[k % 3], x + Math.cos(k * 1.05) * 0.65, y, z + Math.sin(k * 1.05) * 0.65);
        h.rotation.set(0, -k * 1.05, -0.35);
        g.add(h);
      }
    }
    return g;
  },
  caseta: () => juntar(caja(2.4, 1.7, 1.3, '#8a6242', 0, 0.85, 0), caja(2.7, 0.16, 1.8, '#5d6f63', 0, 1.8, 0.1), ...['#c0392b', '#2d5a94', '#2d7a55', '#d08a2a', '#7a4a8c', '#efe5cf', '#b8323f'].map((c, i) => caja(0.24, 0.42, 0.14, c, -0.9 + i * 0.3, 1.1, 0.7))),
  flores() {
    const g = juntar(caja(3.6, 0.35, 2, '#7a573a', 0, 0.17, 0), caja(3.4, 0.1, 1.8, '#5fae55', 0, 0.38, 0));
    for (let i = 0; i < 18; i++) g.add(bola(0.17, ['#ef5f7e', '#ffd75a', '#fff', '#b56ae0'][i % 4], -1.5 + (i % 6) * 0.6, 0.6, -0.6 + Math.floor(i / 6) * 0.6));
    return g;
  },
  terraza(n) {
    const lona = TOLDOS[n % 5];
    const gajos = Array.from({ length: 8 }, (_, k) => malla(new T.ConeGeometry(1.35, 0.55, 3, 1, true, (k * Math.PI) / 4, Math.PI / 4), k % 2 ? '#fff6e4' : lona, 0, 2.35, 0, { side: T.DoubleSide }));
    const sillas = [0, 1, 2, 3].map((k) => { const q = juntar(caja(0.4, 0.07, 0.4, '#d9a45a', 0, 0.42, 0), caja(0.4, 0.45, 0.06, '#d9a45a', 0, 0.68, 0.2), caja(0.3, 0.4, 0.3, '#5a5f68', 0, 0.2, 0)); q.position.set(Math.sin(k * 1.571) * 0.85, 0, Math.cos(k * 1.571) * 0.85); q.rotation.y = k * 1.571; return q; });
    return juntar(tubo(0.05, 0.05, 2.3, '#e9e2d2', 0, 1.15, 0), ...gajos, tubo(0.5, 0.5, 0.07, '#f4f1ea', 0, 0.75, 0), tubo(0.07, 0.07, 0.18, '#e6b445', 0.2, 0.87, 0.1), tubo(0.08, 0.06, 0.1, '#fff', -0.2, 0.83, -0.1), ...sillas);
  },
  maceta: () => juntar(tubo(0.45, 0.34, 0.55, '#a5583d', 0, 0.28, 0), bola(0.45, '#4f9a4b', 0, 0.85, 0), bola(0.12, '#ef5f7e', 0.25, 1.05, 0.25), bola(0.12, '#ffd75a', -0.2, 1.1, 0.25), bola(0.12, '#fff', 0.05, 0.95, 0.42)),
  buzon: () => juntar(tubo(0.32, 0.32, 1.2, '#f0b429', 0, 0.6, 0), malla(new T.SphereGeometry(0.32, 12, 8, 0, 7, 0, 1.571), '#f0b429', 0, 1.2, 0), caja(0.36, 0.06, 0.05, '#23242c', 0, 0.98, 0.31)),
  tren() {
    const g = juntar(caja(16, 1.5, 1.7, '#f7f7f4', 0, 1.1, 0), ...Array.from({ length: 9 }, (_, i) => caja(1.2, 0.5, 1.74, '#33404d', -6.4 + i * 1.6, 1.35, 0)), caja(15.4, 0.2, 1.3, '#dfe3e6', 0, 1.95, 0), caja(16.04, 0.16, 1.74, '#8b4fc4', 0, 0.75, 0), caja(16, 0.3, 1.4, '#3a3d44', 0, 0.2, 0));
    return g;
  },
};

function cartel(texto, { fondo = '#fff6e4', tinta = '#2b1d12', alto = 0.85 } = {}) {
  const t = lienzo(512, 96, (g) => {
    g.font = '800 54px Gabarito, sans-serif';
    const w = Math.min(500, g.measureText(texto).width + 44);
    g.fillStyle = tinta;
    g.beginPath(); g.roundRect(256 - w / 2, 6, w, 84, 14); g.fill();
    g.fillStyle = fondo;
    g.beginPath(); g.roundRect(256 - w / 2 + 5, 11, w - 10, 74, 10); g.fill();
    g.fillStyle = tinta;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(texto, 256, 50, w - 30);
  });
  const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: true }));
  s.scale.set((alto * 512) / 96, alto, 1);
  return s;
}

// --- Personajes cabezones ---
export function muneco(a) {
  const ropa = ROPA[a.ropa];
  const piel = PIEL[a.piel];
  const pelo = PELO[a.pelo];
  const pantalon = PANTALON[a.pantalon];
  const mujer = a.cuerpo === 1;
  const g = new T.Group();
  const cuerpo = new T.Group();
  const cab = new T.Group();
  cab.position.y = 1.32;
  const cara = bola(0.46, piel);
  cara.scale.set(1.02, 0.94, 0.96);
  cab.add(cara, bola(0.07, tono(piel, 0.95), 0, -0.06, 0.45), bola(0.1, piel, 0.45, -0.03, 0), bola(0.1, piel, -0.45, -0.03, 0));
  for (const s of [-1, 1]) {
    const ojo = bola(0.075, '#1d1a22', s * 0.17, 0.02, 0.4);
    ojo.scale.set(0.8, 1.35, 0.5);
    const mofl = bola(0.07, '#f08c86', s * 0.3, -0.13, 0.35, { transparent: true, opacity: 0.55 });
    mofl.scale.set(1.1, 0.6, 0.4);
    cab.add(ojo, bola(0.024, '#ffffff', s * 0.17 + 0.02, 0.07, 0.445), mofl);
    if (mujer) { const p = caja(0.09, 0.028, 0.03, '#1d1a22', s * 0.255, 0.1, 0.4); p.rotation.z = s * 0.55; cab.add(p); }
    else cab.add(caja(0.14, 0.035, 0.03, tono(pelo, 0.8), s * 0.18, 0.17, 0.42));
  }
  const boca = malla(new T.TorusGeometry(0.075, 0.016, 5, 10, Math.PI), mujer ? '#b8323f' : '#7a3b30', 0, -0.17, 0.42);
  boca.rotation.z = Math.PI;
  cab.add(boca);

  const casco = (r = 0.5, hasta = 0.52, giro = -0.32) => { const c = malla(new T.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, Math.PI * hasta), pelo, 0, 0.03, -0.04); c.rotation.x = giro; return c; };
  const lados = (r, y, alto, z = -0.08) => [-1, 1].map((s) => { const m = bola(r, pelo, s * 0.4, y, z); m.scale.y = alto; return m; });
  const estira = (m, x, y, z) => { m.scale.set(x, y, z); return m; };
  const PELOS = [
    () => [casco()],
    () => [casco(), estira(bola(0.26, pelo, 0.1, 0.38, 0.22), 1.35, 0.75, 0.85)],
    () => [casco(0.52), ...lados(0.2, -0.14, 1.5), estira(bola(0.42, pelo, 0, -0.1, -0.2), 1.05, 0.95, 0.7)],
    () => [casco(0.52), ...lados(0.19, -0.3, 2.3), estira(bola(0.42, pelo, 0, -0.36, -0.24), 1.05, 1.35, 0.6)],
    () => [casco(), bola(0.23, pelo, 0, 0.52, -0.12), tubo(0.13, 0.13, 0.07, ropa, 0, 0.42, -0.1)],
    () => [casco(), ...[-1, 1].flatMap((s) => [estira(bola(0.18, pelo, s * 0.58, -0.12, -0.1), 0.9, 1.7, 0.9), bola(0.09, ropa, s * 0.5, 0.14, -0.1)])],
    () => [casco(0.5), ...Array.from({ length: 15 }, (_, i) => bola(0.17, pelo, Math.cos(i * 2.4) * 0.42 * (1 - i / 34), 0.12 + i * 0.03, Math.sin(i * 2.4) * 0.36 - 0.12))],
    () => [casco(0.48), malla(new T.SphereGeometry(0.53, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.42), ropa, 0, 0.09, -0.02), estira(tubo(0.36, 0.36, 0.05, tono(ropa, 0.8), 0, 0.2, 0.36), 1, 1, 0.8)],
    () => [],
  ];
  PELOS[a.peinado]().forEach((x) => cab.add(x));
  if (a.extra === 1) for (const s of [-1, 1]) cab.add(malla(new T.TorusGeometry(0.125, 0.022, 6, 16), '#23242c', s * 0.17, 0.02, 0.45), caja(0.1, 0.022, 0.02, '#23242c', s * 0.02, 0.03, 0.46));
  if (a.extra === 2) cab.add(estira(malla(new T.SphereGeometry(0.44, 14, 8, 0, Math.PI, Math.PI * 0.56, Math.PI * 0.4), tono(pelo, 0.92), 0, 0.02, 0.05), 1, 1.02, 1.05));
  if (a.extra === 4) for (const s of [-1, 1]) cab.add(bola(0.055, '#ffd23e', s * 0.5, -0.16, 0.03));

  if (mujer) cuerpo.add(tubo(0.21, 0.3, 0.4, ropa, 0, 0.8, 0), tubo(0.29, 0.46, 0.32, ropa, 0, 0.52, 0), tubo(0.3, 0.3, 0.06, '#fff6e4', 0, 0.65, 0));
  else cuerpo.add(tubo(0.26, 0.34, 0.5, ropa, 0, 0.74, 0), tubo(0.33, 0.33, 0.16, pantalon, 0, 0.44, 0), caja(0.09, 0.3, 0.04, '#fff6e4', 0, 0.76, 0.285));
  if (a.extra === 3) { const b = malla(new T.TorusGeometry(0.25, 0.09, 8, 16), ROPA[(a.ropa + 3) % ROPA.length], 0, 0.95, 0); b.rotation.x = Math.PI / 2; cuerpo.add(b, caja(0.15, 0.36, 0.08, ROPA[(a.ropa + 3) % ROPA.length], 0.14, 0.74, 0.32)); }
  const miembro = (x, y, color, punta, l, r, pie) => {
    const p = new T.Group();
    p.position.set(x, y, 0);
    p.add(tubo(r, r, l, color, 0, -l / 2, 0), estira(bola(r * 1.25, punta, 0, -l, pie ? 0.05 : 0), 1, 0.9, pie ? 1.35 : 1));
    return p;
  };
  const brazos = [miembro(-0.35, 0.94, ropa, piel, 0.36, 0.09), miembro(0.35, 0.94, ropa, piel, 0.36, 0.09)];
  const piernas = [miembro(-0.15, 0.4, mujer ? piel : pantalon, mujer ? pantalon : '#2c2a33', 0.3, 0.105, true), miembro(0.15, 0.4, mujer ? piel : pantalon, mujer ? pantalon : '#2c2a33', 0.3, 0.105, true)];
  brazos[0].rotation.z = -0.25;
  brazos[1].rotation.z = 0.25;
  // cada pieza que se mueve, en una sola malla
  const partes = [cab, ...brazos, ...piernas].map((p) => {
    const { x, y, z } = p.position;
    const giro = p.rotation.z;
    p.position.set(0, 0, 0);
    p.rotation.z = 0;
    const f = fundir(p);
    f.position.set(x, y, z);
    f.rotation.z = giro;
    return f;
  });
  const tronco = fundir(cuerpo);
  const todo = new T.Group();
  todo.add(tronco, ...partes);
  g.add(todo);
  const s = new T.Mesh(new T.CircleGeometry(0.46, 18), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.2, depthWrite: false }));
  s.rotation.x = -Math.PI / 2;
  s.position.y = 0.045;
  g.add(s);
  g.userData = { cuerpo: todo, cab: partes[0], brazos: partes.slice(1, 3), piernas: partes.slice(3), paso: Math.random() * 9, saludo: 0, sombra: s };
  return g;
}

// Alguien en el suelo. Las personas dejan un pequeño rastro de sangre de dibujo animado;
// los bots llevan nombres de gente real, así que solo quedan fuera de combate, viendo estrellas.
function tumbado(a, bot) {
  const g = muneco(a);
  const u = g.userData;
  u.brazos[0].rotation.z = -1.5;
  u.brazos[1].rotation.z = 1.9;
  u.piernas[0].rotation.x = 0.25;
  u.piernas[1].rotation.x = -0.35;
  u.sombra.scale.set(1.2, 2, 1);
  u.sombra.position.z = -0.7;
  u.caida = 0;
  if (bot) {
    u.estrellas = juntar(...[0, 1, 2, 3].map((k) => malla(new T.OctahedronGeometry(0.13), '#ffd23e', Math.cos(k * 1.571) * 0.5, 0, Math.sin(k * 1.571) * 0.5, { emissive: '#8a6a10' })));
    u.estrellas.position.set(0, 0.95, -1.3);
    g.add(u.estrellas);
  } else {
    const rojo = new T.MeshBasicMaterial({ color: '#a3141f' });
    const gotas = [[0, -0.75, 0.5], [0.42, -0.5, 0.24], [-0.38, -1, 0.27], [0.12, 0.35, 0.17], [-0.08, 0.8, 0.13], [0.1, 1.2, 0.1], [0, 1.6, 0.07]];
    u.sangre = new T.Group();
    gotas.forEach(([x, z, t], k) => { const m = new T.Mesh(new T.CircleGeometry(t, 14), rojo); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.05 + k * 0.002, z); m.scale.y = 1.2; u.sangre.add(m); });
    u.sangre.scale.setScalar(0.01);
    g.add(u.sangre);
  }
  return g;
}
function espectro(m) {
  m.traverse((o) => {
    if (!o.isMesh) return;
    o.material = o.material.clone();
    o.material.transparent = true;
    o.material.opacity *= 0.38;
  });
  m.userData.espectro = true;
}

export class Mundo3D {
  constructor(donde, clave, aspecto, esBot) {
    Object.assign(this, { aspecto, esBot, clave });
    this.gente = new Map();
    this.cuerpos = new Map();
    this.marcas = new Map();
    this.reloj = 0;
    const m = (this.m = MAPAS[clave]);
    const r = (this.r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }));
    donde.append(r.domElement);
    this.escena = new T.Scene();
    this.escena.background = new T.Color('#a9dcf2');
    this.escena.fog = new T.Fog('#a9dcf2', 38, 72);
    this.camara = new T.PerspectiveCamera(34, 1, 1, 110);
    this.mira = new T.Vector3(m.salida[0], 0, m.salida[1]);
    this.escena.add(new T.HemisphereLight('#fff8ea', '#9a86a0', 1.75));
    const sol = (this.sol = new T.DirectionalLight('#ffe9c0', 2.5));
    sol.castShadow = true;
    sol.shadow.mapSize.set(1536, 1536);
    Object.assign(sol.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 70 });
    sol.shadow.bias = -0.0008;
    sol.shadow.normalBias = 0.04;
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFShadowMap;
    this.escena.add(sol, sol.target);

    const [x0, z0, x1, z1] = m.limites;
    const tx = new T.CanvasTexture(plano(clave, 20));
    tx.colorSpace = T.SRGBColorSpace;
    tx.anisotropy = 8;
    const suelo = new T.Mesh(new T.PlaneGeometry(x1 - x0, z1 - z0), new T.MeshLambertMaterial({ map: tx }));
    suelo.rotation.x = -Math.PI / 2;
    suelo.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
    suelo.receiveShadow = true;
    this.escena.add(suelo);
    const fuera = caja(240, 0.2, 240, m.acera, 0, -0.16, 0);
    this.escena.add(fuera);
    // casas de relleno para que el barrio no acabe en el vacío
    const T2 = ['#e2c39b', '#d9a98b', '#ead9bb', '#cfa98d'];
    const relleno = new T.Group();
    for (let x = x0 - 3, k = 0; x < x1 + 8; x += 9, k++) relleno.add(edificio([x, z0 - 9, x + 8.4, z0 - 1.5, 7 + (k % 3), T2[k % 4]], k));
    for (let z = z0, k = 0; z < z1; z += 9, k++) for (const x of [x0 - 9, x1 + 1.5]) relleno.add(edificio([x, z, x + 7.5, z + 8.4, 7 + (k % 2), T2[(k + 1) % 4]], k, true));
    this.escena.add(fundir(relleno));

    this.casas = m.edificios.map((e, i) => { const g = edificio(e, i); this.escena.add(g); return { g, e, k: 1 }; });
    const cosas = new T.Group();
    m.objetos.forEach(([t, x, z, giro], i) => {
      const o = OBJETOS[t](i);
      o.position.x += x;
      o.position.z += z;
      if (giro) o.rotation.y = Math.PI / 2;
      cosas.add(o);
    });
    this.escena.add(fundir(cosas));
    this.vida(m);
    for (const [x, z] of m.metro) {
      const o = juntar(caja(1.7, 0.06, 1.7, '#2a2d33', 0, 0.04, 0), caja(0.1, 0.8, 1.7, '#c0392b', -0.85, 0.4, 0), caja(0.1, 0.8, 1.7, '#c0392b', 0.85, 0.4, 0), tubo(0.06, 0.06, 2.4, '#444', 0.85, 1.2, -0.8));
      const l = cartel('METRO', { fondo: '#2f6fd6', tinta: '#ffffff', alto: 0.6 });
      l.position.set(0.85, 2.7, -0.8);
      o.add(l);
      o.position.set(x, 0, z);
      this.escena.add(o);
    }
    for (const [t, x, z] of m.rotulos) {
      const s = cartel(t);
      s.position.set(x, 3.1, z + 0.9);
      s.renderOrder = 2;
      this.escena.add(s);
    }
    this.medir();
  }

  // Lo que se mueve solo: palomas, tráfico, agua, nubes y luces de Navidad.
  vida(m) {
    this.palomas = [];
    const [sx, sz] = m.salida;
    const fuentes = m.objetos.filter(([t]) => t === 'fuente');
    const corros = [[sx + 5, sz - 1], [sx - 6, sz + 1], ...fuentes.map(([, x, z]) => [x + 3.4, z + 0.5])];
    corros.forEach(([x, z], c) => {
      for (let k = 0; k < 6; k++) {
        const gris = ['#9aa0ab', '#83899a', '#c9c6c0'][k % 3];
        const p = fundir(juntar(...(() => { const b = bola(0.14, gris, 0, 0.17, 0); b.scale.z = 1.5; return [b]; })(), bola(0.085, '#5d6a80', 0, 0.32, 0.17), cono(0.03, 0.08, '#e8a13c', 0, 0.31, 0.27), caja(0.12, 0.03, 0.2, gris, 0, 0.18, -0.24)));
        const q = { m: p, x: x + Math.cos(k * 1.9) * (0.5 + k * 0.22), z: z + Math.sin(k * 1.9) * (0.5 + k * 0.18), t: k * 1.3 + c, vuela: 0 };
        p.position.set(q.x, 0, q.z);
        p.rotation.y = k * 2.1;
        this.escena.add(p);
        this.palomas.push(q);
      }
    });
    // coches: [x o z fijo, sentido, eje]
    const [x0, z0, x1, z1] = m.limites;
    const RUTAS = { sol: [], ministerios: [[8.6, 1, 'z', z0, z1], [13.2, -1, 'z', z0, z1]], atocha: [[3.2, 1, 'x', 9, x1]] }[this.clave];
    this.coches = RUTAS.flatMap(([f, s, eje, a, b], r) => ['#d8344f', '#2f6fd6', '#f4f1ea', '#f0b429'].slice(0, eje === 'z' ? 4 : 2).map((c, k) => {
      const ruedas = [[-0.72, 0.95], [0.72, 0.95], [-0.72, -0.95], [0.72, -0.95]].map(([x, z]) => { const w = tubo(0.3, 0.3, 0.18, '#22252b', x, 0.3, z); w.rotation.z = Math.PI / 2; return w; });
      const o = fundir(juntar(caja(1.5, 0.55, 3, c, 0, 0.62, 0), caja(1.3, 0.5, 1.6, '#30404d', 0, 1.12, -0.1), caja(1.25, 0.07, 1.5, c, 0, 1.4, -0.1), caja(0.3, 0.14, 0.05, '#fff1b8', -0.5, 0.65, 1.5), caja(0.3, 0.14, 0.05, '#fff1b8', 0.5, 0.65, 1.5), ...ruedas));
      o.rotation.y = eje === 'z' ? (s > 0 ? 0 : Math.PI) : s * Math.PI / 2;
      this.escena.add(o);
      return { o, f, s, eje, a, b, p: a + ((b - a) * (k + r * 0.4)) / 4, v: 0 };
    }));
    this.gotas = fuentes.flatMap(([, x, z]) => Array.from({ length: 14 }, (_, k) => {
      const g = bola(0.075, '#dff5ff', x, 2, z);
      this.escena.add(g);
      return { g, x, z, a: k * 0.45, t: k / 14 };
    }));
    const nube = lienzo(64, 64, (g) => { const d = g.createRadialGradient(32, 32, 4, 32, 32, 32); d.addColorStop(0, 'rgba(40,40,80,.5)'); d.addColorStop(1, 'rgba(40,40,80,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); });
    this.nubes = [0, 1, 2].map((k) => {
      const n = new T.Mesh(new T.PlaneGeometry(26, 17), new T.MeshBasicMaterial({ map: nube, transparent: true, opacity: 0.42, depthWrite: false }));
      n.rotation.x = -Math.PI / 2;
      n.position.set(x0 + k * 28, 0.09 + k * 0.004, z0 + 12 + k * 17);
      this.escena.add(n);
      return n;
    });
    // guirnaldas de calle a calle
    this.luces = ['#ffd75a', '#ff6b7d', '#8fd8ff'].map((c) => new T.MeshBasicMaterial({ color: c }));
    const TIRAS = { sol: [[-14, -9, -13], [-14, -9, -25], [-1, 4, -13], [-1, 4, -20], [-1, 4, -27], [14, 19, -13], [14, 19, -22]], ministerios: [[-17, -13, -13]], atocha: [[-15, -10, -13], [-23, -18, 14], [-23, -18, 24]] }[this.clave];
    const g = new T.Group();
    for (const [a, b, z] of TIRAS) for (let k = 0; k <= 14; k++) {
      const u = k / 14;
      g.add(malla(new T.SphereGeometry(k === 7 ? 0.3 : 0.12, 8, 6), this.luces[k % 3], a + (b - a) * u, 5.4 - Math.sin(u * Math.PI) * 1.1, z));
    }
    const f = fundir(g);
    f.children.forEach((x) => { x.castShadow = false; });
    this.escena.add(f);
  }
  animarVida(dt) {
    const t = this.reloj;
    const gente = [...this.gente.values()].map((f) => f.m.position);
    for (const p of this.palomas) {
      const cerca = gente.some((q) => Math.abs(q.x - p.x) < 2 && Math.abs(q.z - p.z) < 2);
      if (cerca && !p.vuela) { p.vuela = 0.001; p.dir = Math.random() * 6.28; }
      if (p.vuela) {
        p.vuela += dt;
        const u = p.vuela;
        if (u < 2.2) { p.m.position.set(p.x + Math.sin(p.dir) * u * 6, u * 5, p.z + Math.cos(p.dir) * u * 6); p.m.rotation.set(0, p.dir, Math.sin(u * 40) * 0.5); }
        else if (u > 9 && !cerca) { p.vuela = 0; p.m.rotation.z = 0; p.m.position.set(p.x, 0, p.z); }
        p.m.visible = u < 2.2 || !p.vuela;
      } else p.m.rotation.x = Math.max(0, Math.sin(t * 3 + p.t * 5)) * 0.5;
    }
    for (const c of this.coches) {
      // Frena si hay alguien delante, o el coche de delante.
      const x = c.eje === 'z' ? c.f : c.p;
      const z = c.eje === 'z' ? c.p : c.f;
      const delante = (q, ancho, largo) => { const l = (c.eje === 'z' ? q.z - z : q.x - x) * c.s; return Math.abs(c.eje === 'z' ? q.x - x : q.z - z) < ancho && l > -1 && l < largo; };
      const para = gente.some((q) => delante(q, 1.5, 4.8)) || this.coches.some((o) => o !== c && delante(o.o.position, 1, 4.6) && (o.p - c.p) * c.s > 0);
      c.v += ((para ? 0 : 6) - c.v) * Math.min(1, dt * (para ? 7 : 1.5));
      c.p += c.v * c.s * dt;
      if (c.p > c.b + 5) c.p = c.a - 5;
      if (c.p < c.a - 5) c.p = c.b + 5;
      c.o.position.set(c.eje === 'z' ? c.f : c.p, 0, c.eje === 'z' ? c.p : c.f);
    }
    for (const g of this.gotas) {
      g.t = (g.t + dt * 0.75) % 1;
      const r = 0.25 + g.t * 1.35;
      g.g.position.set(g.x + Math.cos(g.a) * r, 2.3 + g.t * 1.7 - g.t * g.t * 3.4, g.z + Math.sin(g.a) * r);
    }
    for (const n of this.nubes) { n.position.x += dt * 0.7; if (n.position.x > 55) n.position.x = -55; }
    this.luces.forEach((m, k) => m.color.set(['#ffd75a', '#ff6b7d', '#8fd8ff'][(k + Math.floor(t * 1.4)) % 3]));
    for (const o of this.cuerpos.values()) {
      const u = o.userData;
      u.caida = Math.min(1, u.caida + dt * 2.8);
      const e = 1 - (1 - u.caida) ** 2;
      u.cuerpo.rotation.x = -e * 1.5;
      u.cuerpo.position.y = e * 0.34;
      if (u.estrellas) { u.estrellas.rotation.y += dt * 3; u.estrellas.visible = u.caida === 1; }
      if (u.sangre) u.sangre.scale.setScalar(Math.max(0.01, Math.min(1, (u.sangre.scale.x + dt * 0.6) * (u.caida === 1 ? 1 : 0.5))));
    }
  }
  // Si el aparato va justo, se quitan sombras y luego resolución.
  vigilar(dt) {
    this.media = (this.media ?? 0.016) * 0.97 + dt * 0.03;
    this.conteo = (this.conteo ?? 0) + 1;
    if (this.conteo < 150 || this.media < 0.036 || (this.calidad ?? 2) === 0) return;
    this.conteo = 0;
    this.calidad = (this.calidad ?? 2) - 1;
    if (this.calidad === 1) { this.sol.castShadow = false; this.sol.intensity = 1.9; } else this.medir();
  }

  medir() {
    const p = this.r.domElement.parentElement;
    const w = p.clientWidth || innerWidth;
    const h = p.clientHeight || innerHeight;
    this.r.setPixelRatio(Math.min(devicePixelRatio, (this.calidad ?? 2) === 0 ? 0.85 : w * h > 900000 ? 1.25 : 1.75));
    this.r.setSize(w, h);
    this.camara.aspect = w / h;
    this.lejos = w < h ? 31 : 26;
    this.camara.updateProjectionMatrix();
  }

  figura(id) {
    let f = this.gente.get(id);
    if (!f) {
      f = { m: muneco(this.aspecto(id)), x: 0, z: 0, r: 0, nuevo: true };
      this.escena.add(f.m);
      this.gente.set(id, f);
    }
    return f;
  }
  // lista: [id, x, z, giro, espectro]
  poner(lista, cuerpos) {
    const hay = new Set();
    for (const [id, x, z, r, esp] of lista) {
      hay.add(id);
      const f = this.figura(id);
      if (esp && !f.m.userData.espectro) espectro(f.m);
      Object.assign(f, { x, z, r });
      if (f.nuevo || Math.hypot(f.m.position.x - x, f.m.position.z - z) > 5) { f.m.position.set(x, 0, z); f.m.rotation.y = r; f.nuevo = false; }
    }
    for (const [id, f] of this.gente) if (!hay.has(id)) { this.escena.remove(f.m); this.gente.delete(id); }
    const de = new Set(cuerpos.map((e) => e[0]));
    for (const [id, x, z, r] of cuerpos) {
      if (this.cuerpos.has(id)) continue;
      const o = tumbado(this.aspecto(id), this.esBot(id));
      o.position.set(x, 0, z);
      o.rotation.y = r;
      this.escena.add(o);
      this.cuerpos.set(id, o);
    }
    for (const [id, o] of this.cuerpos) if (!de.has(id)) { this.escena.remove(o); this.cuerpos.delete(id); }
  }
  // Durante un apagón solo se ve lo que hay alrededor.
  oscurecer(si) {
    if (this.oscuro === si) return;
    this.oscuro = si;
    this.escena.fog.color.set(si ? '#0b1026' : '#a9dcf2');
    this.escena.background.set(si ? '#0b1026' : '#a9dcf2');
    this.escena.children.filter((o) => o.isHemisphereLight).forEach((o) => { o.intensity = si ? 0.35 : 1.75; });
    this.sol.intensity = si ? 0.25 : 2.5;
  }
  saludar(id) { const f = this.gente.get(id); if (f) f.m.userData.saludo = 1.8; }

  marcar(pendientes) {
    const hay = new Set(pendientes);
    for (const [i, o] of this.marcas) if (!hay.has(i)) { this.escena.remove(o); this.marcas.delete(i); }
    for (const i of pendientes) {
      if (this.marcas.has(i)) continue;
      const { x, z } = this.m.misiones[i];
      const aro = malla(new T.TorusGeometry(0.75, 0.09, 8, 24), new T.MeshBasicMaterial({ color: '#ffd23e' }), 0, 0.08, 0);
      aro.rotation.x = Math.PI / 2;
      const o = juntar(aro, malla(new T.ConeGeometry(0.34, 0.7, 4), new T.MeshBasicMaterial({ color: '#ffd23e' }), 0, 2.7, 0));
      o.children[1].rotation.x = Math.PI;
      o.position.set(x, 0, z);
      this.escena.add(o);
      this.marcas.set(i, o);
    }
  }

  cuadro(dt, foco, yo) {
    this.reloj += dt;
    for (const [id, f] of this.gente) {
      const o = f.m;
      const k = id === yo ? 1 : 1 - Math.exp(-dt * 11);
      const ax = o.position.x;
      const az = o.position.z;
      o.position.x += (f.x - ax) * k;
      o.position.z += (f.z - az) * k;
      let g = f.r - o.rotation.y;
      g = Math.atan2(Math.sin(g), Math.cos(g));
      o.rotation.y += g * Math.min(1, dt * 13);
      const v = Math.hypot(o.position.x - ax, o.position.z - az) / Math.max(dt, 0.001);
      const u = o.userData;
      const anda = Math.min(1, v / 3);
      u.anda = (u.anda ?? 0) + (anda - (u.anda ?? 0)) * Math.min(1, dt * 12);
      u.paso += dt * 13;
      const s = Math.sin(u.paso) * u.anda;
      u.piernas[0].rotation.x = s * 0.9;
      u.piernas[1].rotation.x = -s * 0.9;
      u.brazos[0].rotation.x = -s * 0.8;
      u.brazos[1].rotation.x = s * 0.8;
      u.cuerpo.position.y = Math.abs(Math.cos(u.paso)) * 0.09 * u.anda + (u.espectro ? 0.35 + Math.sin(this.reloj * 2.4) * 0.1 : 0);
      u.cab.rotation.z = s * 0.07 + Math.sin(this.reloj * 1.7 + u.paso * 0.01) * 0.03;
      if (u.saludo > 0) {
        u.saludo -= dt;
        u.brazos[1].rotation.z = 2.5 + Math.sin(this.reloj * 15) * 0.35;
        u.cuerpo.position.y += Math.abs(Math.sin(this.reloj * 9)) * 0.14;
      } else u.brazos[1].rotation.z = 0.25;
    }
    for (const o of this.marcas.values()) { o.children[1].position.y = 2.7 + Math.sin(this.reloj * 4) * 0.18; o.children[1].rotation.y += dt * 2.5; }
    const q = 1 - Math.exp(-dt * 7);
    this.mira.x += (foco.x - this.mira.x) * q;
    this.mira.z += (foco.z - this.mira.z) * q;
    this.camara.position.set(this.mira.x, this.lejos * 0.66, this.mira.z + this.lejos * 0.75);
    this.camara.lookAt(this.mira.x, 0.6, this.mira.z - 1);
    // Los edificios que taparían al jugador se agachan.
    for (const c of this.casas) {
      const [x0, z0, x1, , alto, , tipo] = c.e;
      const h = tipo === 'correos' ? alto + 6 : alto; // cuenta la torre del reloj
      const tapa = z0 > foco.z - 0.5 && z0 < foco.z + 1.5 + h * 1.1 && foco.x > x0 - 4.5 && foco.x < x1 + 4.5;
      c.k += ((tapa ? Math.min(1, 0.9 / alto) : 1) - c.k) * Math.min(1, dt * 8);
      c.g.scale.y = c.k;
    }
    this.sol.position.set(this.mira.x - 13, 24, this.mira.z + 9);
    this.sol.target.position.set(this.mira.x, 0, this.mira.z - 3);
    this.animarVida(dt);
    this.vigilar(dt);
    this.r.render(this.escena, this.camara);
  }

  // Punto de la pantalla (en píxeles) sobre la cabeza de alguien.
  enPantalla(id, alto = 2.15) {
    const f = this.gente.get(id);
    if (!f) return null;
    const v = new T.Vector3(f.m.position.x, alto, f.m.position.z).project(this.camara);
    const c = this.r.domElement;
    return { x: ((v.x + 1) / 2) * c.clientWidth, y: ((1 - v.y) / 2) * c.clientHeight };
  }

  cerrar() {
    this.escena.traverse((o) => { o.geometry?.dispose?.(); });
    this.r.dispose();
    this.r.forceContextLoss();
    this.r.domElement.remove();
  }
}

// Escaparate para el editor de personaje.
export class Escaparate {
  constructor(donde) {
    this.r = new T.WebGLRenderer({ antialias: true, alpha: true });
    donde.append(this.r.domElement);
    this.escena = new T.Scene();
    this.camara = new T.PerspectiveCamera(28, 1, 0.5, 20);
    this.camara.position.set(0, 1.7, 5.1);
    this.camara.lookAt(0, 0.95, 0);
    const sol = new T.DirectionalLight('#ffe9c0', 2.4);
    sol.position.set(-3, 5, 4);
    this.escena.add(new T.HemisphereLight('#fff8ea', '#9a86a0', 1.9), sol, tubo(0.95, 1.05, 0.16, '#c2912f', 0, -0.09, 0), tubo(0.85, 0.85, 0.03, '#0b4f3a', 0, 0.005, 0));
    this.reloj = 0;
    this.giro = 0.35;
    const c = this.r.domElement;
    c.style.touchAction = 'none';
    c.onpointerdown = (e) => { this.x = e.clientX; c.setPointerCapture(e.pointerId); };
    c.onpointermove = (e) => { if (this.x === undefined) return; this.giro += (e.clientX - this.x) * 0.012; this.x = e.clientX; };
    c.onpointerup = c.onpointercancel = () => { this.x = undefined; };
    let antes = performance.now();
    const cuadro = (ms) => {
      this.raf = requestAnimationFrame(cuadro);
      const dt = Math.min(0.05, (ms - antes) / 1000);
      antes = ms;
      this.reloj += dt;
      if (!this.m) return;
      const w = donde.clientWidth;
      const h = donde.clientHeight;
      if (w !== this.w || h !== this.h) { this.w = w; this.h = h; this.r.setPixelRatio(Math.min(2, devicePixelRatio)); this.r.setSize(w, h); this.camara.aspect = w / h; this.camara.position.z = 5.1 / Math.min(1, (w / h) * 1.15); this.camara.updateProjectionMatrix(); }
      this.m.rotation.y = this.giro;
      const u = this.m.userData;
      u.cuerpo.position.y = Math.abs(Math.sin(this.reloj * 2.2)) * 0.05;
      u.cab.rotation.z = Math.sin(this.reloj * 1.5) * 0.05;
      u.saludo = Math.max(0, u.saludo - dt);
      u.brazos[1].rotation.z = u.saludo ? 2.5 + Math.sin(this.reloj * 14) * 0.35 : 0.25;
      this.r.render(this.escena, this.camara);
    };
    this.raf = requestAnimationFrame(cuadro);
  }
  poner(a) {
    if (this.m) this.escena.remove(this.m);
    this.m = muneco(a);
    this.m.userData.saludo = 1.1;
    this.escena.add(this.m);
  }
  cerrar() { cancelAnimationFrame(this.raf); this.r.dispose(); this.r.forceContextLoss(); this.r.domElement.remove(); }
}
