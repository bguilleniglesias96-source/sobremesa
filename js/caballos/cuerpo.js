// Escultor: une elipsoides y huesos redondeados en una sola piel lisa y la reparte entre los huesos.
import * as T from '../../vendor/three.min.js';

// Piezas: capsula(a, b, ra, rb) y elipse(centro, radios). hueso: a quién siguen; k: cuánto se funden; sx: aplastado lateral.
export const capsula = (a, b, ra, rb, hueso, mas = {}) => ({ c: 1, a, b, ra, rb, hueso, k: 0.06, sx: 1, tag: 0, ...mas });
export const elipse = (a, r, hueso, mas = {}) => ({ c: 0, a, r, hueso, k: 0.06, giro: 0, tag: 0, ...mas });

function preparar(l) {
  for (const p of l) {
    if (p.c) {
      p.m = [(p.a[0] + p.b[0]) / 2, (p.a[1] + p.b[1]) / 2, (p.a[2] + p.b[2]) / 2];
      const x = p.b[0] - p.a[0], y = p.b[1] - p.a[1], z = p.b[2] - p.a[2];
      p.d = [x, y, z]; p.l2 = x * x + y * y + z * z || 1e-9;
      p.R = Math.sqrt(p.l2) / 2 + Math.max(p.ra, p.rb);
    } else { p.m = p.a; p.R = Math.max(...p.r); p.cs = Math.cos(p.giro); p.sn = Math.sin(p.giro); }
  }
  return l;
}
function dist(p, x, y, z) {
  if (p.c) {
    const ax = (x - p.a[0]) / p.sx, ay = y - p.a[1], az = z - p.a[2], d = p.d;
    let h = ((ax * d[0]) / 1 + ay * d[1] + az * d[2]) / p.l2; h = h < 0 ? 0 : h > 1 ? 1 : h;
    const bx = ax - d[0] * h, by = ay - d[1] * h, bz = az - d[2] * h;
    return (Math.sqrt(bx * bx + by * by + bz * bz) - (p.ra + (p.rb - p.ra) * h)) * (p.sx < 1 ? 0.5 + p.sx * 0.5 : 1);
  }
  const dx = x - p.a[0], y0 = y - p.a[1], z0 = z - p.a[2], dy = y0 * p.cs + z0 * p.sn, dz = -y0 * p.sn + z0 * p.cs, [a, b, c] = p.r;
  const k0 = Math.sqrt((dx / a) ** 2 + (dy / b) ** 2 + (dz / c) ** 2), k1 = Math.sqrt((dx / (a * a)) ** 2 + (dy / (b * b)) ** 2 + (dz / (c * c)) ** 2);
  return k1 < 1e-9 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1;
}
export function campo(l) {
  preparar(l);
  return (x, y, z) => {
    let d = 9;
    for (const p of l) {
      const m = p.m, q = Math.hypot(x - m[0], y - m[1], z - m[2]) - p.R;
      if (p.resta) { if (q < 0.05) { const e = -dist(p, x, y, z); const h = Math.max(0, p.k - Math.abs(d - e)) / p.k; d = Math.max(d, e) + h * h * p.k * 0.25; } continue; }
      if (q > d + p.k) continue;
      const e = dist(p, x, y, z), h = Math.max(0, p.k - Math.abs(d - e)) / p.k;
      d = Math.min(d, e) - h * h * p.k * 0.25;
    }
    return d;
  };
}
// Red de superficie: un vértice por celda atravesada, y luego se arrima a la piel exacta.
export function esculpir(l, h) {
  const f = campo(l), lo = [9, 9, 9], hi = [-9, -9, -9];
  for (const p of l) if (!p.resta) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p.m[k] - p.R); hi[k] = Math.max(hi[k], p.m[k] + p.R); }
  const n = lo.map((v, k) => { lo[k] = v - h * 2; return Math.ceil((hi[k] + h * 2 - lo[k]) / h) + 1; }), [nx, ny, nz] = n, at = (i, j, k) => i + nx * (j + ny * k), V = new Float32Array(nx * ny * nz).fill(1);
  const B = 6; // se saltan los bloques que quedan lejos de la piel
  for (let k0 = 0; k0 < nz; k0 += B) for (let j0 = 0; j0 < ny; j0 += B) for (let i0 = 0; i0 < nx; i0 += B) {
    const c = f(lo[0] + (i0 + B / 2) * h, lo[1] + (j0 + B / 2) * h, lo[2] + (k0 + B / 2) * h), lejos = Math.abs(c) > h * B * 1.35;
    for (let k = k0; k < Math.min(nz, k0 + B); k++) for (let j = j0; j < Math.min(ny, j0 + B); j++) for (let i = i0; i < Math.min(nx, i0 + B); i++) V[at(i, j, k)] = lejos ? c : f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [];
  const esq = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], ari = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = esq.map(([a, b, c]) => V[at(i + a, j + b, k + c)]); let s = 0; for (const q of v) if (q < 0) s++; if (!s || s === 8) continue;
    let x = 0, y = 0, z = 0, m = 0;
    for (const [a, b] of ari) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]), A = esq[a], C = esq[b]; x += A[0] + (C[0] - A[0]) * t; y += A[1] + (C[1] - A[1]) * t; z += A[2] + (C[2] - A[2]) * t; m++; }
    id[at(i, j, k)] = P.length / 3; P.push(lo[0] + (i + x / m) * h, lo[1] + (j + y / m) * h, lo[2] + (k + z / m) * h);
  }
  const cara = (a, b, c, d, g) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; g ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v = V[at(i, j, k)] < 0;
    if (v !== V[at(i + 1, j, k)] < 0) cara(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], v);
    if (v !== V[at(i, j + 1, k)] < 0) cara(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], v);
    if (v !== V[at(i, j, k + 1)] < 0) cara(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], v);
  }
  const pos = new Float32Array(P), nor = new Float32Array(P.length), e = h * 0.5;
  for (let q = 0; q < pos.length; q += 3) for (let v = 0; v < 2; v++) {
    const x = pos[q], y = pos[q + 1], z = pos[q + 2]; let a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e); const m = Math.hypot(a, b, c) || 1; a /= m; b /= m; c /= m;
    if (!v) { const d = Math.max(-h, Math.min(h, f(x, y, z))); pos[q] -= a * d; pos[q + 1] -= b * d; pos[q + 2] -= c * d; }
    nor[q] = a; nor[q + 1] = b; nor[q + 2] = c;
  }
  return { pos, nor, idx: I };
}
// Reparte cada vértice entre los huesos más cercanos y apunta de qué pieza viene.
export function pesar(l, pos, suave = 0.03) {
  const n = pos.length / 3, hi = new Uint16Array(n * 4), hw = new Float32Array(n * 4), tag = new Uint8Array(n);
  for (let v = 0; v < n; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], m = new Map(); let mejor = 9;
    for (const p of l) { if (p.resta) continue; const q = Math.hypot(x - p.m[0], y - p.m[1], z - p.m[2]) - p.R; if (q > 0.25) continue; const d = dist(p, x, y, z); if (d < mejor) { mejor = d; tag[v] = p.tag; } if (!(m.get(p.hueso) < d)) m.set(p.hueso, d); }
    const w = [...m].map(([b, d]) => [b, Math.exp(-(d - mejor) / suave)]).sort((a, b) => b[1] - a[1]).slice(0, 4), s = w.reduce((a, b) => a + b[1], 0) || 1;
    w.forEach(([b, q], k) => { hi[v * 4 + k] = b; hw[v * 4 + k] = q / s; }); if (!w.length) hw[v * 4] = 1;
  }
  return { hi, hw, tag };
}
export function geometria({ pos, nor, idx }, { hi, hw }) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3));
  g.setAttribute('skinIndex', new T.BufferAttribute(hi, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(hw, 4)); g.setIndex(idx);
  return g;
}
// Huesos sin giro en reposo: [nombre, padre, posición]
export function esqueleto(def) {
  const b = [], por = {};
  for (const [n, p, q] of def) { const h = new T.Bone(); h.name = n; h.userData.rep = q; const P = p ? por[p] : null; const o = P ? P.userData.rep : [0, 0, 0]; h.position.set(q[0] - o[0], q[1] - o[1], q[2] - o[2]); h.userData.pos = h.position.clone(); P?.add(h); por[n] = h; h.userData.i = b.length; b.push(h); }
  return { huesos: b, por };
}
