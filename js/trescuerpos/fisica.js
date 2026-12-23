// La física: gravedad de Newton en un plano, con G = 1. Sin pantalla, para poder probarla.

// Cada cuerpo: { m, x, y, vx, vy }
export function crear(cuerpos) {
  return { t: 0, c: cuerpos.map((b) => ({ ...b })) };
}
export const copiar = (s) => ({ t: s.t, c: s.c.map((b) => ({ ...b })) });

// Quita el movimiento del conjunto: el centro de masas se queda quieto en el origen.
export function centrar(s) {
  let M = 0, x = 0, y = 0, vx = 0, vy = 0;
  for (const b of s.c) { M += b.m; x += b.m * b.x; y += b.m * b.y; vx += b.m * b.vx; vy += b.m * b.vy; }
  for (const b of s.c) { b.x -= x / M; b.y -= y / M; b.vx -= vx / M; b.vy -= vy / M; }
  return s;
}

const empuje = (c, h) => {
  for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) {
    const a = c[i], b = c[j];
    const dx = b.x - a.x, dy = b.y - a.y;
    const r2 = dx * dx + dy * dy + 1e-9;
    const k = h / (r2 * Math.sqrt(r2));
    a.vx += k * b.m * dx; a.vy += k * b.m * dy;
    b.vx -= k * a.m * dx; b.vy -= k * a.m * dy;
  }
};
const deriva = (c, h) => { for (const b of c) { b.x += h * b.vx; b.y += h * b.vy; } };

// Un paso simple (salto de rana), el de la solución «a pasitos».
export function pasoSimple(s, h) {
  empuje(s.c, h / 2); deriva(s.c, h); empuje(s.c, h / 2);
  s.t += h;
}

// Un paso fino: tres saltos combinados (Yoshida, orden 4).
const W1 = 1 / (2 - Math.cbrt(2));
const W0 = 1 - 2 * W1;
function pasoFino(s, h) {
  const { c } = s;
  deriva(c, W1 * h / 2); empuje(c, W1 * h);
  deriva(c, (W0 + W1) * h / 2); empuje(c, W0 * h);
  deriva(c, (W0 + W1) * h / 2); empuje(c, W1 * h);
  deriva(c, W1 * h / 2);
  s.t += h;
}

// Cuanto más cerca están dos cuerpos, más corto es el paso.
function pasoSeguro(c) {
  let h = 0.02;
  for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) {
    const d2 = (c[i].x - c[j].x) ** 2 + (c[i].y - c[j].y) ** 2;
    h = Math.min(h, 0.03 * Math.sqrt(d2 * Math.sqrt(d2) / (c[i].m + c[j].m + 1e-9)));
  }
  return Math.max(h, 1e-5);
}

export function avanzar(s, dt) {
  const fin = s.t + dt;
  while (fin - s.t > 1e-10) pasoFino(s, Math.min(pasoSeguro(s.c), fin - s.t));
  s.t = fin;
}

export function energia(s) {
  let e = 0;
  s.c.forEach((a, i) => {
    e += a.m * (a.vx ** 2 + a.vy ** 2) / 2;
    for (let j = i + 1; j < s.c.length; j++) e -= a.m * s.c[j].m / Math.hypot(a.x - s.c[j].x, a.y - s.c[j].y);
  });
  return e;
}

// Cuerpo que se marcha para siempre: lejos, alejándose y más rápido que la velocidad de escape. -1 si nadie.
// Solo puede marcharse la que queda fuera de la pareja más junta.
export function expulsado(s, lejos = 4) {
  let i = -1, menor = Infinity;
  for (let k = 0; k < 3; k++) {
    const a = s.c[(k + 1) % 3], b = s.c[(k + 2) % 3], d = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
    if (d < menor) { menor = d; i = k; }
  }
  const b = s.c[i];
  let M = 0, x = 0, y = 0, vx = 0, vy = 0;
  s.c.forEach((o, k) => { if (k !== i) { M += o.m; x += o.m * o.x; y += o.m * o.y; vx += o.m * o.vx; vy += o.m * o.vy; } });
  const dx = b.x - x / M, dy = b.y - y / M, ux = b.vx - vx / M, uy = b.vy - vy / M;
  const r = Math.hypot(dx, dy);
  return r > lejos && dx * ux + dy * uy > 0 && (ux * ux + uy * uy) / 2 > (M + b.m) / r ? i : -1;
}

export function distanciaMinima(s) {
  let d = Infinity;
  s.c.forEach((a, i) => { for (let j = i + 1; j < s.c.length; j++) d = Math.min(d, Math.hypot(a.x - s.c[j].x, a.y - s.c[j].y)); });
  return d;
}

// Lo lejos que está un mundo de otro: la mayor separación entre un cuerpo y su doble.
export const separacion = (a, b) => Math.max(...a.c.map((p, i) => Math.hypot(p.x - b.c[i].x, p.y - b.c[i].y)));

// Cambia la velocidad de un cuerpo en una fracción de la que lleva, de lado y hacia delante.
export function empujar(s, i, cuanto) {
  const b = s.c[i];
  const v = Math.hypot(b.vx, b.vy) || 1;
  const [ux, uy] = [b.vx / v, b.vy / v];
  b.vx += cuanto * v * (ux * 0.6 - uy * 0.8);
  b.vy += cuanto * v * (uy * 0.6 + ux * 0.8);
  return s;
}
