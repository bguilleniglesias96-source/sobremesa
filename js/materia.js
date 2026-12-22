// Materiales, luz y formas básicas: lo que hace que la maqueta parezca de verdad.
import * as T from '../vendor/three.min.js';

const RUGOSO = 0.82;
export const mat = (() => {
  const c = new Map();
  return (color, mas = {}) => {
    const k = color + JSON.stringify(mas);
    if (!c.has(k)) c.set(k, new T.MeshStandardMaterial({ color, roughness: RUGOSO, ...mas }));
    return c.get(k);
  };
})();
export const CHAPA = { roughness: 0.28, metalness: 0.25 };
export const CRISTAL = { roughness: 0.08, metalness: 0.5 };
export const malla = (geo, color, x = 0, y = 0, z = 0, mas) => {
  const m = new T.Mesh(geo, typeof color === 'string' ? mat(color, mas) : color);
  m.position.set(x, y, z);
  return m;
};
export const caja = (w, h, d, ...r) => malla(new T.BoxGeometry(w, h, d), ...r);
export const bola = (r, ...q) => malla(r > 0.3 ? new T.SphereGeometry(r, 22, 16) : new T.SphereGeometry(r, 12, 9), ...q);
export const tubo = (a, b, h, ...q) => malla(new T.CylinderGeometry(a, b, h, 14), ...q);
export const cono = (r, h, ...q) => malla(new T.ConeGeometry(r, h, 12), ...q);
export const juntar = (...l) => { const g = new T.Group(); if (l.length) g.add(...l); return g; };
export const tono = (hex, k) => `#${new T.Color(hex).multiplyScalar(k).getHexString()}`;

// Funde muchas piezas en pocas mallas: el móvil dibuja 100 cosas en vez de 1.500.
// Con «suelo», oscurece lo que está pegado al suelo, como hace la luz de verdad.
export const LISO = new T.MeshStandardMaterial({ vertexColors: true, roughness: RUGOSO });
export function fundir(grupo, suelo = false) {
  grupo.updateMatrixWorld(true);
  const cubos = new Map();
  const sueltos = [];
  grupo.traverse((o) => {
    if (o.isSprite) { sueltos.push(o); return; }
    if (!o.isMesh) return;
    const m = o.material;
    const liso = m === LISO || (m.isMeshStandardMaterial && m.roughness === RUGOSO && !m.map && !m.transparent && m.side !== T.DoubleSide && !m.emissive.getHex());
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld);
    if (liso) {
      const p = g.attributes.position;
      if (m !== LISO) {
        const c = new Float32Array(p.count * 3);
        for (let k = 0; k < p.count; k++) m.color.toArray(c, k * 3);
        g.setAttribute('color', new T.BufferAttribute(c, 3));
      }
      if (suelo) {
        const c = g.attributes.color;
        for (let k = 0; k < p.count; k++) {
          const q = 0.62 + 0.38 * Math.min(1, Math.max(0, p.getY(k)) / 0.9);
          c.setXYZ(k, c.getX(k) * q, c.getY(k) * q, c.getZ(k) * q);
        }
      }
      if (!g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(p.count * 2), 2));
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

export function lienzo(w, h, pinta, color = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  pinta(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  if (color) t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Grano fino que se multiplica sobre cualquier dibujo: suciedad, poros y manchas.
const granos = new Map();
export function grano(fuerza) {
  if (!granos.has(fuerza)) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const d = g.createImageData(256, 256);
    let s = 7;
    for (let i = 0; i < 65536; i++) {
      s = (s * 16807) % 2147483647;
      const v = 255 - (s / 2147483647) * fuerza;
      d.data.set([v, v, v, 255], i * 4);
    }
    g.putImageData(d, 0, 0);
    granos.set(fuerza, c);
  }
  return granos.get(fuerza);
}
export function ensuciar(g, w, h, fuerza, lado = 256) {
  g.save();
  g.globalCompositeOperation = 'multiply';
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = g.createPattern(grano(fuerza), 'repeat');
  g.fillRect(0, 0, w, h);
  g.imageSmoothingEnabled = true;
  g.globalAlpha = 0.5;
  for (let x = 0; x < w; x += lado * 8) for (let y = 0; y < h; y += lado * 8) g.drawImage(grano(fuerza * 1.6), 0, 0, 40, 40, x, y, lado * 8, lado * 8);
  g.restore();
}

// Superficie a medida: f(u, v) da el punto, con u alrededor y v de arriba abajo.
// «tinte» aclara u oscurece cada punto; «dentro» le da la vuelta para verla por el revés.
export function superficie(nu, nv, f, color, { tinte, dentro, cerrada = true } = {}) {
  const g = new T.BufferGeometry();
  const n = (nu + 1) * (nv + 1);
  const p = new Float32Array(n * 3);
  const c = new Float32Array(n * 3);
  const base = new T.Color(color);
  for (let j = 0, k = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k++) {
    const u = i / nu, v = j / nv;
    p.set(f(u, v), k * 3);
    const q = tinte ? tinte(u, v) : 1;
    c.set([base.r * q, base.g * q, base.b * q], k * 3);
  }
  const l = [];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, d = a + nu + 1, e = d + 1;
    dentro ? l.push(a, b, d, b, e, d) : l.push(a, d, b, b, d, e);
  }
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2));
  g.setIndex(l);
  g.computeVertexNormals();
  if (cerrada) { // que no se note la costura
    const m = g.attributes.normal;
    for (let j = 0; j <= nv; j++) {
      const a = j * (nu + 1), b = a + nu;
      const x = m.getX(a) + m.getX(b), y = m.getY(a) + m.getY(b), z = m.getZ(a) + m.getZ(b), q = Math.hypot(x, y, z) || 1;
      m.setXYZ(a, x / q, y / q, z / q);
      m.setXYZ(b, x / q, y / q, z / q);
    }
  }
  return new T.Mesh(g, LISO);
}

// Ramitas de hojas recortadas que envuelven cada copa: de cerca se ven hojas y no una bola.
let hojas;
function follaje(r, color, semilla) {
  hojas ??= new T.MeshStandardMaterial({ vertexColors: true, alphaTest: 0.28, roughness: 0.75, map: lienzo(128, 128, (g) => {
    for (let k = 0; k < 15; k++) {
      const a = k * 2.4, d = 7 + k * 2.9;
      g.save();
      g.translate(64 + Math.cos(a) * d, 64 + Math.sin(a) * d);
      g.rotate(a + 0.6);
      const v = 150 + ((k * 47) % 100);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.beginPath(); g.moveTo(-17, 0); g.quadraticCurveTo(0, -17, 18, 0); g.quadraticCurveTo(0, 17, -17, 0); g.fill();
      g.strokeStyle = 'rgba(60,60,60,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-13, 0); g.lineTo(13, 0); g.stroke();
      g.restore();
    }
  }) });
  const l = [];
  const n = Math.round(20 + r * 22);
  const base = new T.Color(color);
  const o = new T.Object3D();
  for (let k = 0; k < n; k++) {
    const y = 1 - (k + 0.5) / n * 1.75;
    const a = k * 2.39996 + semilla;
    const q = Math.sqrt(Math.max(0, 1 - y * y));
    const d = [Math.cos(a) * q, y, Math.sin(a) * q];
    const g = new T.PlaneGeometry(r * 0.82 + 0.1, r * 0.82 + 0.1);
    o.position.set(d[0] * r * 0.99, d[1] * r * 0.99, d[2] * r * 0.99);
    o.lookAt(d[0] * 9 + Math.sin(k * 5) * 4, d[1] * 9 + 2, d[2] * 9 + Math.cos(k * 7) * 4);
    o.updateMatrix();
    g.applyMatrix4(o.matrix);
    const c = new Float32Array(12);
    const luz = 0.98 + y * 0.42 + Math.sin(k * 3.7) * 0.16;
    for (let i = 0; i < 4; i++) { c.set([base.r * luz * 1.15, base.g * luz * 1.1, base.b * luz * 0.7], i * 3); g.attributes.normal.setXYZ(i, d[0] * 0.8, d[1] * 0.8 + 0.35, d[2] * 0.8); }
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    l.push(g);
  }
  return new T.Mesh(T.mergeGeometries(l), hojas);
}

// Copa de árbol: bola irregular, más clara arriba y más oscura por dentro, cubierta de hojas.
export function copa(r, color, x, y, z, semilla = 1) {
  const g = new T.IcosahedronGeometry(r * 0.94, 2);
  const p = g.attributes.position;
  const c = new Float32Array(p.count * 3);
  const base = new T.Color(color);
  const v = new T.Vector3();
  for (let k = 0; k < p.count; k++) {
    v.fromBufferAttribute(p, k);
    const a = v.x / r, b = v.y / r, d = v.z / r;
    const n = Math.sin(a * 9 + semilla) * Math.sin(b * 8 + semilla * 2) * Math.sin(d * 9 + semilla * 3) + 0.6 * Math.sin(a * 23 + d * 17 + semilla) * Math.sin(b * 21 - d * 13);
    v.multiplyScalar(1 + n * 0.16);
    p.setXYZ(k, v.x, v.y, v.z);
    const luz = 0.68 + b * 0.26 + n * 0.3;
    c.set([base.r * luz * 1.05, base.g * luz, base.b * luz * 0.8], k * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  const m = juntar(new T.Mesh(g, LISO), follaje(r, color, semilla));
  m.position.set(x, y, z);
  return m;
}

// Un cielo pintado que ilumina la escena y se refleja en cristales, coches y agua.
export function ambiente(r, cielo = [[0, '#3f7fd0'], [0.3, '#8fc3f0'], [0.47, '#f6ead2'], [0.5, '#d9c3a4'], [0.56, '#94806c'], [1, '#6f655c']]) {
  const t = lienzo(512, 256, (g) => {
    const d = g.createLinearGradient(0, 0, 0, 256);
    cielo.forEach(([k, c]) => d.addColorStop(k, c));
    g.fillStyle = d;
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse((i * 97) % 512, 50 + ((i * 37) % 58), 34 + (i % 4) * 12, 5 + (i % 3) * 3, 0, 0, 7); g.fill(); }
    const s = g.createRadialGradient(150, 70, 2, 150, 70, 46);
    s.addColorStop(0, '#fff'); s.addColorStop(0.25, '#fff3cf'); s.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = s;
    g.fillRect(0, 0, 512, 256);
  });
  t.mapping = T.EquirectangularReflectionMapping;
  const p = new T.PMREMGenerator(r);
  const e = p.fromEquirectangular(t).texture;
  t.dispose();
  p.dispose();
  return e;
}

// Agua con olas que se mueven.
export function agua(color, repite, mas = {}) {
  const b = lienzo(256, 256, (g) => {
    g.fillStyle = '#808080';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 150; i++) {
      const x = (i * 71) % 256, y = (i * 113) % 256, l = 16 + (i % 7) * 7;
      g.strokeStyle = i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.2)';
      g.lineWidth = 3 + (i % 4);
      for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) { g.beginPath(); g.ellipse(x + dx, y + dy, l, 5 + (i % 5), 0.2, 0, Math.PI); g.stroke(); }
    }
  }, false);
  b.wrapS = b.wrapT = T.RepeatWrapping;
  b.repeat.set(...repite);
  return new T.MeshStandardMaterial({ color, roughness: 0.12, metalness: 0.1, bumpMap: b, bumpScale: 3, ...mas });
}
