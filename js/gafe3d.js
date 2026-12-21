// El barrio en 3D: maqueta de colores planos, cámara inclinada y personajes cabezones.
import * as T from '../vendor/three.min.js';
import { MAPAS } from './mapas.js';

export const ROPA = ['#d8344f', '#2f6fd6', '#2f9e5b', '#f0b429', '#8b4fc4', '#ef7f2e', '#2bb3b8', '#e66aa6', '#7a5a44', '#59657a'];
const PIEL = ['#f3c9a5', '#e8b48c', '#c98f66', '#f7d7bd', '#a9714b'];
const PELO = ['#3a2a20', '#1f1b1c', '#7b4a26', '#b9b4ac', '#d9a441', '#5b3420'];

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
  g.fillStyle = 'rgba(50,30,20,.55)';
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
function carasDe(textura, w, d, alto, ancho = 3, altoPiso = 3) {
  const uno = (largo) => {
    const t = textura.clone();
    t.repeat.set(Math.max(1, Math.round(largo / ancho)), Math.max(1, Math.round(alto / altoPiso)));
    t.needsUpdate = true;
    return new T.MeshLambertMaterial({ map: t });
  };
  const x = uno(d);
  const z = uno(w);
  return [x, x, mat('#b9ab95'), mat('#b9ab95'), z, z];
}

function edificio([x0, z0, x1, z1, h, color, tipo], n) {
  const w = x1 - x0;
  const d = z1 - z0;
  const g = new T.Group();
  g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const base = tipo === 'muro' || tipo === 'torre' ? 0 : 2;
  if (base) {
    const b = new T.Mesh(new T.BoxGeometry(w, base, d), carasDe(tipo === 'grande' ? fachada('#dfe8df', '') : bajos(n % 5), w, d, base, 4, 2));
    b.position.y = base / 2;
    g.add(b);
  }
  const c = new T.Mesh(new T.BoxGeometry(w - (base ? 0.16 : 0), h - base, d - (base ? 0.16 : 0)), carasDe(fachada(color, tipo ?? ''), w, d, h - base));
  c.position.y = base + (h - base) / 2;
  g.add(c);
  if (tipo !== 'muro') g.add(caja(w + 0.4, 0.3, d + 0.4, tono(color, 1.06), 0, h, 0));
  if (tipo !== 'torre' && tipo !== 'grande' && tipo !== 'muro') {
    g.add(caja(w - 0.8, 0.9, d - 0.8, '#7b4c3f', 0, h + 0.55, 0));
    for (let i = -1; i <= 1; i += 2) g.add(caja(0.7, 1.1, 0.7, '#a5624c', (i * w) / 3.4, h + 1.4, 0));
  } else if (tipo !== 'muro') g.add(caja(w - 1, 0.35, d - 1, '#8e949c', 0, h + 0.25, 0));
  if (tipo === 'correos') {
    g.add(caja(3, 2.4, 2.4, '#ecd9b8', 0, h + 1.8, -d / 2 + 1.6), caja(2, 1.6, 1.8, '#ecd9b8', 0, h + 3.7, -d / 2 + 1.6), cono(1.3, 1.6, '#6d7480', 0, h + 5.3, -d / 2 + 1.6));
    // el reloj mira a la plaza, pero también se pone detrás para que se vea con esta cámara
    for (const s of [-1, 1]) {
      const r = malla(new T.CylinderGeometry(0.75, 0.75, 0.12, 20), '#fffdf4', 0, h + 3.7, -d / 2 + 1.6 + s * 0.95);
      r.rotation.x = Math.PI / 2;
      g.add(r, caja(0.09, 0.5, 0.06, '#222', 0, h + 3.93, -d / 2 + 1.6 + s * 1.04), caja(0.35, 0.09, 0.06, '#222', 0.15, h + 3.7, -d / 2 + 1.6 + s * 1.04));
    }
  }
  if (tipo === 'ministerio' && w > 12) for (let i = -3; i <= 3; i++) g.add(tubo(0.3, 0.34, 3.6, '#fbf3e2', i * 1.9, 1.8, d / 2 + 0.35));
  if (tipo === 'reina') for (const i of [-1, 1]) g.add(caja(1.6, h + 1, 1.2, '#a9d3e0', i * 4, (h + 1) / 2, d / 2 + 0.4, { transparent: true, opacity: 0.75 }));
  return g;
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
  arbol(n) { return juntar(tubo(0.16, 0.24, 1.6, '#7a573a', 0, 0.8, 0), bola(0.95, hojas[n % 3], 0, 2.3, 0), bola(0.7, hojas[(n + 1) % 3], 0.5, 1.95, 0.35), bola(0.65, hojas[(n + 2) % 3], -0.5, 2, -0.1)); },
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
  tren() {
    const g = juntar(caja(16, 1.5, 1.7, '#f7f7f4', 0, 1.1, 0), caja(16.02, 0.5, 1.72, '#33404d', 0, 1.35, 0), caja(16.04, 0.16, 1.74, '#8b4fc4', 0, 0.75, 0), caja(16, 0.3, 1.4, '#3a3d44', 0, 0.2, 0));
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
export function muneco(n, { estatua = false } = {}) {
  const c = (color) => (estatua ? '#b9b2a2' : color);
  const ropa = c(ROPA[n % ROPA.length]);
  const piel = c(PIEL[(n * 3 + 1) % PIEL.length]);
  const pelo = c(PELO[(n * 5 + 2) % PELO.length]);
  const g = new T.Group();
  const cuerpo = new T.Group();
  const tronco = tubo(0.24, 0.36, 0.62, ropa, 0, 0.66, 0);
  const cab = new T.Group();
  cab.position.y = 1.32;
  const cara = bola(0.46, piel, 0, 0, 0);
  cara.scale.set(1.02, 0.94, 0.96);
  const casco = malla(new T.SphereGeometry(0.5, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), pelo, 0, 0.03, -0.04);
  casco.rotation.x = -0.32;
  cab.add(cara, casco, bola(0.07, piel, 0, -0.06, 0.45));
  for (const s of [-1, 1]) {
    const ojo = bola(0.075, c('#1d1a22'), s * 0.17, 0.02, 0.4);
    ojo.scale.set(0.8, 1.35, 0.5);
    cab.add(ojo);
    if (!estatua) cab.add(bola(0.024, '#ffffff', s * 0.17 + 0.02, 0.07, 0.445));
  }
  const estilo = n % 5;
  if (estilo === 1) for (const s of [-1, 1]) { const m = bola(0.23, pelo, s * 0.4, -0.12, -0.1); m.scale.y = 1.7; cab.add(m); }
  if (estilo === 2) cab.add(bola(0.22, pelo, 0, 0.5, -0.1));
  if (estilo === 3) cab.add(tubo(0.5, 0.52, 0.14, ropa, 0, 0.24, 0), tubo(0.34, 0.46, 0.26, ropa, 0, 0.4, 0));
  if (estilo === 4) { const f = bola(0.24, pelo, 0.12, 0.32, 0.26); f.scale.set(1.4, 0.7, 0.8); cab.add(f); }
  const miembro = (x, y, color, l, r) => {
    const p = new T.Group();
    p.position.set(x, y, 0);
    p.add(tubo(r, r, l, color, 0, -l / 2, 0), bola(r * 1.25, color === ropa ? piel : c('#2c2a33'), 0, -l, color === ropa ? 0 : 0.05));
    return p;
  };
  const brazos = [miembro(-0.36, 0.92, ropa, 0.36, 0.09), miembro(0.36, 0.92, ropa, 0.36, 0.09)];
  const piernas = [miembro(-0.15, 0.4, c('#3a4152'), 0.3, 0.11), miembro(0.15, 0.4, c('#3a4152'), 0.3, 0.11)];
  brazos[0].rotation.z = -0.25;
  brazos[1].rotation.z = 0.25;
  cuerpo.add(tronco, cab, ...brazos, ...piernas);
  if (!estatua) cuerpo.add(caja(0.09, 0.34, 0.04, '#fff6e4', 0, 0.72, 0.29));
  g.add(cuerpo);
  if (estatua) {
    brazos[1].rotation.z = 2.5;
    brazos[0].rotation.x = -1.2;
    piernas[0].rotation.x = -0.5;
    g.add(tubo(0.6, 0.7, 0.35, '#8d8778', 0, 0.17, 0));
    cuerpo.position.y = 0.33;
  } else {
    const s = new T.Mesh(new T.CircleGeometry(0.46, 18), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.26, depthWrite: false }));
    s.rotation.x = -Math.PI / 2;
    s.position.y = 0.045;
    g.add(s);
  }
  g.userData = { cuerpo, cab, brazos, piernas, paso: n, saludo: 0 };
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
  constructor(donde, clave, indice) {
    this.indice = indice; // jugador -> número de aspecto
    this.gente = new Map();
    this.estatuas = new Map();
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
    this.escena.add(new T.HemisphereLight('#fffaf0', '#a89078', 2.1));
    const sol = new T.DirectionalLight('#fff1d0', 1.9);
    sol.position.set(-8, 16, 10);
    this.escena.add(sol);

    const [x0, z0, x1, z1] = m.limites;
    const tx = new T.CanvasTexture(plano(clave, 20));
    tx.colorSpace = T.SRGBColorSpace;
    tx.anisotropy = 8;
    const suelo = new T.Mesh(new T.PlaneGeometry(x1 - x0, z1 - z0), new T.MeshLambertMaterial({ map: tx }));
    suelo.rotation.x = -Math.PI / 2;
    suelo.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
    this.escena.add(suelo);
    const fuera = caja(240, 0.2, 240, m.acera, 0, -0.16, 0);
    this.escena.add(fuera);
    // casas de relleno para que el barrio no acabe en el vacío
    const T2 = ['#e2c39b', '#d9a98b', '#ead9bb', '#cfa98d'];
    for (let x = x0 - 3, k = 0; x < x1 + 8; x += 9, k++) this.escena.add(edificio([x, z0 - 9, x + 8.4, z0 - 1.5, 7 + (k % 3), T2[k % 4]], k));
    for (let z = z0, k = 0; z < z1; z += 9, k++) for (const x of [x0 - 9, x1 + 1.5]) this.escena.add(edificio([x, z, x + 7.5, z + 8.4, 7 + (k % 2), T2[(k + 1) % 4]], k));

    this.casas = m.edificios.map((e, i) => { const g = edificio(e, i); this.escena.add(g); return { g, e, k: 1 }; });
    m.objetos.forEach(([t, x, z, giro], i) => {
      const o = OBJETOS[t](i);
      o.position.x += x;
      o.position.z += z;
      if (giro) o.rotation.y = Math.PI / 2;
      this.escena.add(o);
    });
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

  medir() {
    const p = this.r.domElement.parentElement;
    const w = p.clientWidth || innerWidth;
    const h = p.clientHeight || innerHeight;
    this.r.setPixelRatio(Math.min(devicePixelRatio, w * h > 900000 ? 1.25 : 1.75));
    this.r.setSize(w, h);
    this.camara.aspect = w / h;
    this.lejos = w < h ? 31 : 26;
    this.camara.updateProjectionMatrix();
  }

  figura(id) {
    let f = this.gente.get(id);
    if (!f) {
      f = { m: muneco(this.indice(id)), x: 0, z: 0, r: 0, nuevo: true };
      this.escena.add(f.m);
      this.gente.set(id, f);
    }
    return f;
  }
  // lista: [id, x, z, giro, espectro]
  poner(lista, estatuas) {
    const hay = new Set();
    for (const [id, x, z, r, esp] of lista) {
      hay.add(id);
      const f = this.figura(id);
      if (esp && !f.m.userData.espectro) espectro(f.m);
      Object.assign(f, { x, z, r });
      if (f.nuevo || Math.hypot(f.m.position.x - x, f.m.position.z - z) > 5) { f.m.position.set(x, 0, z); f.m.rotation.y = r; f.nuevo = false; }
    }
    for (const [id, f] of this.gente) if (!hay.has(id)) { this.escena.remove(f.m); this.gente.delete(id); }
    const de = new Set(estatuas.map((e) => e[0]));
    for (const [id, x, z, r] of estatuas) {
      if (this.estatuas.has(id)) continue;
      const o = muneco(this.indice(id), { estatua: true });
      o.position.set(x, 0, z);
      o.rotation.y = r;
      this.escena.add(o);
      this.estatuas.set(id, o);
    }
    for (const [id, o] of this.estatuas) if (!de.has(id)) { this.escena.remove(o); this.estatuas.delete(id); }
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
      const [x0, z0, x1, , h] = c.e;
      const tapa = z0 > foco.z - 0.5 && z0 < foco.z + 1.5 + h * 1.1 && foco.x > x0 - 4.5 && foco.x < x1 + 4.5;
      c.k += ((tapa ? Math.min(1, 0.9 / h) : 1) - c.k) * Math.min(1, dt * 8);
      c.g.scale.y = c.k;
    }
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
