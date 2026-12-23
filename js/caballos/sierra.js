// La sierra: relieve, sendas, río, laguna y sitios. Solo cuentas, sin dibujar nada (así también se puede probar).
export const LADO = 900, CELDA = 3, N = LADO / CELDA + 1, MITAD = LADO / 2;
const { floor, max, min, hypot, abs, sin, cos, PI } = Math;
export const mezcla = (a, b, k) => a + (b - a) * k;
export const suave = (a, b, v) => { let k = (v - a) / (b - a); k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); };
const T = new Uint8Array(512); { let s = 77; const a = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let k = 0; k < 256; k++) T[k] = k; for (let k = 255; k; k--) { const j = floor(a() * (k + 1)); [T[k], T[j]] = [T[j], T[k]]; } for (let k = 0; k < 256; k++) T[k + 256] = T[k]; }
export function ruido(x, y) { const X = floor(x), Y = floor(y), a = x - X, b = y - Y, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), h = (i, j) => T[T[(X + i) & 255] + ((Y + j) & 255)] / 255; return mezcla(mezcla(h(0, 0), h(1, 0), u), mezcla(h(0, 1), h(1, 1), u), v); }
export function fbm(x, y, n = 4) { let s = 0, a = 0.5; for (let k = 0; k < n; k++) { s += a * ruido(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.2; a *= 0.5; } return s; }
export const azarDe = (s) => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };

// Sitios con nombre que se descubren montando
export const CUADRA = { x: 0, z: 300 }, PISTA = { x: 118, z: 296, w: 74, h: 44 }, LAGUNA = { x: -165, z: 70, r: 62 };
export const SITIOS = [
  { id: 'prado', n: 'Prado de las Yeguas', x: 110, z: 130, txt: 'Una manada pasta suelta. Si te acercas al paso, no se asustan.' }, { id: 'laguna', n: 'Laguna del Lucero', x: -118, z: 128, txt: 'Agua helada que baja de la nieve.' }, { id: 'ermita', n: 'Ermita de San Eloy', x: 205, z: 20, txt: 'El patrón de los herradores tiene aquí su casa.' }, { id: 'puente', n: 'Puente de los Arrieros', x: -23, z: 62, txt: 'Por aquí pasaban las recuas camino del puerto.' },
  { id: 'pinar', n: 'Pinar del Silencio', x: -235, z: -95, txt: 'Pinos de tronco naranja y suelo de agujas. No se oye un casco.' }, { id: 'cascada', n: 'Chorro de la Crin', x: -70, z: -150, txt: 'La cascada cae como una cola de caballo.' }, { id: 'refugio', n: 'Refugio del Puerto', x: 120, z: -160, txt: 'Chimenea, sopa y un poste para atar el caballo.' }, { id: 'canchal', n: 'Canchal de los Buitres', x: 285, z: -130, txt: 'Mira arriba: planean sin mover un ala.' }, { id: 'cumbre', n: 'Alto del Relincho', x: 20, z: -335, txt: 'El punto más alto. Desde aquí se ve la cuadra, pequeñísima.' }, { id: 'nieve', n: 'Ventisquero', x: -150, z: -300, txt: 'Aquí la nieve aguanta casi todo el año.' },
];
export const SENDAS = [
  [[0, 262], [0, 225], [22, 190], [62, 160], [110, 130], [150, 90], [205, 20], [190, -40], [150, -100], [120, -160], [90, -215], [78, -268], [48, -305], [20, -335]],
  [[0, 225], [-20, 180], [-28, 130], [-23, 62], [-22, 10], [-45, -60], [-70, -128], [-20, -160], [50, -172], [120, -160]],
  [[-28, 130], [-70, 138], [-118, 128], [-190, 146], [-252, 110], [-262, 40], [-250, -30], [-235, -95], [-175, -130], [-110, -142], [-70, -128]],
  [[120, -160], [180, -150], [240, -150], [285, -130], [280, -60], [240, -10], [205, 20]], [[20, -335], [-40, -330], [-100, -312], [-150, -300], [-190, -250], [-215, -180], [-235, -95]], [[0, 262], [40, 270], [74, 288]],
];
const RIO = [[-70, -172], [-62, -120], [-30, -80], [2, -30], [-8, 20], [-23, 62], [-60, 82], [-108, 84]];
export const TRONCOS = [[-24, 100], [-250, 5], [-245, -62], [40, -168], [165, -78], [262, -25], [105, -188], [-160, -136], [14, 206], [84, 146], [-205, -205], [132, 108]];

function curva(l, paso = 3) { const r = []; for (let k = 0; k < l.length - 1; k++) { const p = [l[max(0, k - 1)], l[k], l[k + 1], l[min(l.length - 1, k + 2)]], n = Math.ceil(hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]) / paso); for (let i = 0; i < n; i++) { const t = i / n, c = (a, b, d, e) => 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3); r.push([c(p[0][0], p[1][0], p[2][0], p[3][0]), c(p[0][1], p[1][1], p[2][1], p[3][1])]); } } r.push(l.at(-1)); return r; }
function bruto(x, z) {
  const n = suave(230, -400, z), lado = suave(230, 440, abs(x)), sur = suave(345, 440, z), cr = 1 - abs(ruido(x * 0.0072 + 5, z * 0.0072 + 3) * 2 - 1), cr2 = 1 - abs(ruido(x * 0.019 + 1, z * 0.019) * 2 - 1);
  let h = 6 + n ** 1.7 * (62 + cr * 78 + cr2 * 22) + (fbm(x * 0.012, z * 0.012) - 0.45) * (7 + n * 34) + lado ** 1.6 * (26 + cr * 48) * (0.5 + n) + sur * 22;
  const c = hypot(x - 20, z + 335); h += 42 * Math.exp(-(c * c) / 5200); return h;
}
let M = null;
export function sierra() {
  if (M) return M; const H = new Float32Array(N * N), sen = new Float32Array(N * N).fill(99), rio = new Float32Array(N * N).fill(99), at = (i, j) => i + j * N;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[at(i, j)] = bruto(i * CELDA - MITAD, j * CELDA - MITAD);
  const plano = (x, z, w, h, y, f) => { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = i * CELDA - MITAD, b = j * CELDA - MITAD, d = hypot(max(0, abs(a - x) - w / 2), max(0, abs(b - z) - h / 2)), k = 1 - suave(0, f, d); if (k > 0) H[at(i, j)] = mezcla(H[at(i, j)], y, k); } };
  const yC = 8; plano(CUADRA.x, CUADRA.z, 96, 84, yC, 40); plano(PISTA.x, PISTA.z, PISTA.w + 26, PISTA.h + 26, yC, 34);
  const crudo = (x, z) => { const i = max(0, min(N - 2, (x + MITAD) / CELDA)), j = max(0, min(N - 2, (z + MITAD) / CELDA)), a = floor(i), b = floor(j), u = i - a, v = j - b; return mezcla(mezcla(H[at(a, b)], H[at(a + 1, b)], u), mezcla(H[at(a, b + 1)], H[at(a + 1, b + 1)], u), v); };
  // la laguna
  const yL = crudo(LAGUNA.x + 50, LAGUNA.z + 30) - 1.5; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i * CELDA - MITAD, z = j * CELDA - MITAD, g = Math.atan2(z - LAGUNA.z, x - LAGUNA.x), d = hypot(x - LAGUNA.x, z - LAGUNA.z) / (LAGUNA.r * (1 + 0.13 * sin(g * 3 + 1) + 0.07 * sin(g * 5))), k = suave(1.9, 0.98, d); if (k > 0) H[at(i, j)] = mezcla(H[at(i, j)], d < 1 ? yL - 3.4 * (1 - d * d) - 0.25 : yL + 0.35 + (d - 1) * 9, k); }
  const pasa = (l, ancho, f) => l.forEach(([x, z], k) => { const i0 = floor((x - ancho + MITAD) / CELDA), i1 = Math.ceil((x + ancho + MITAD) / CELDA), j0 = floor((z - ancho + MITAD) / CELDA), j1 = Math.ceil((z + ancho + MITAD) / CELDA); for (let j = max(0, j0); j <= min(N - 1, j1); j++) for (let i = max(0, i0); i <= min(N - 1, i1); i++) { const d = hypot(i * CELDA - MITAD - x, j * CELDA - MITAD - z); if (d < ancho) f(at(i, j), d, k); } });
  const alisa = (l, v) => { let a = l.map(([x, z]) => crudo(x, z)); for (let n = 0; n < v; n++) a = a.map((q, k) => (k && k < a.length - 1 ? (a[k - 1] + q * 2 + a[k + 1]) / 4 : q)); return a; };
  // sendas: se allana el suelo a su paso
  const S = SENDAS.map((l) => curva(l)), mejor = new Float32Array(N * N).fill(99), obj = new Float32Array(N * N);
  for (const l of S) { const a = alisa(l, 240); pasa(l, 17, (q, d, k) => { if (d < mejor[q]) { mejor[q] = d; obj[q] = a[k]; } if (d < sen[q]) sen[q] = d; }); }
  for (let q = 0; q < H.length; q++) if (mejor[q] < 17) H[q] = mezcla(H[q], obj[q], 1 - suave(3.5, 17, mejor[q]));
  for (let v = 0; v < 28; v++) { const G = H.slice(); for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const q = at(i, j); if (sen[q] < 13) H[q] = mezcla(G[q], (G[q - 1] + G[q + 1] + G[q - N] + G[q + N]) / 4, 0.85 * (1 - suave(6, 13, sen[q]))); } }
  // río: siempre cuesta abajo, con un salto de agua al principio
  const R = curva(RIO, 2.5), a = alisa(R, 30); let y = 1e9; const yR = a.map((q, k) => (y = min(y - 0.02, q - 1.1, y === 1e9 ? 1e9 : y), k > R.length - 12 ? max(yL, y) : y)); { const f = yR.at(-1); if (f > yL) for (let k = 0; k < yR.length; k++) yR[k] = mezcla(yR[k], yR[k] - (f - yL), suave(0.6, 1, k / yR.length)); }
  mejor.fill(99); pasa(R, 15, (q, d, k) => { if (d < mejor[q]) { mejor[q] = d; obj[q] = yR[k]; } if (d < rio[q]) rio[q] = d; }); for (let q = 0; q < H.length; q++) if (mejor[q] < 15) { const d = mejor[q], c = obj[q] - 0.75 * (1 - suave(2, 5.2, d)) + suave(4.4, 6, d) * 0.6; H[q] = mezcla(min(H[q], 1e9), c, 1 - suave(5.5, 15, d)); }
  plano(CUADRA.x, CUADRA.z, 84, 74, yC, 14); plano(PISTA.x, PISTA.z, PISTA.w + 14, PISTA.h + 14, yC, 10);
  // altura exacta del triángulo que se dibuja
  const alt = (x, z) => { const i = max(0, min(N - 1.001, (x + MITAD) / CELDA)), j = max(0, min(N - 1.001, (z + MITAD) / CELDA)), p = floor(i), q = floor(j), u = i - p, v = j - q, h00 = H[at(p, q)], h10 = H[at(p + 1, q)], h01 = H[at(p, q + 1)], h11 = H[at(p + 1, q + 1)]; return u + v <= 1 ? h00 + (h10 - h00) * u + (h01 - h00) * v : h11 + (h01 - h11) * (1 - u) + (h10 - h11) * (1 - v); };
  const cerca = (m, x, z) => { const i = Math.round((x + MITAD) / CELDA), j = Math.round((z + MITAD) / CELDA); return i < 0 || j < 0 || i >= N || j >= N ? 99 : m[at(i, j)]; };
  const cuesta = (x, z) => hypot(alt(x + 2, z) - alt(x - 2, z), alt(x, z + 2) - alt(x, z - 2)) / 4;
  const agua = (x, z) => { let y = -99; if (hypot(x - LAGUNA.x, z - LAGUNA.z) < LAGUNA.r * 1.25) y = yL; if (cerca(rio, x, z) < 6) { let m = 1e9; R.forEach(([a, b], k) => { const d = hypot(a - x, b - z); if (d < m) { m = d; y = max(y, -99); if (d < 5) y = yR[k]; } }); } return y; };
  const enPista = (x, z, m = 0) => abs(x - PISTA.x) < PISTA.w / 2 + m && abs(z - PISTA.z) < PISTA.h / 2 + m, enCuadra = (x, z, m = 0) => abs(x) < 21 + m && abs(z - 292) < 17 + m;
  return (M = { H, sen, rio, R, yR, yL, S, alt, cuesta, agua, enPista, enCuadra, senda: (x, z) => cerca(sen, x, z), orilla: (x, z) => cerca(rio, x, z), yC });
}
void cos; void PI;
