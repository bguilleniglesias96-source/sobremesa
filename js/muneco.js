// Personajes cabezones.
import * as T from '../vendor/three.min.js';
import { PANTALON, PELO, PIEL, ROPA } from './personaje.js';
import { bola, caja, cono, fundir, malla, tono, tubo } from './materia.js';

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
    if (mujer) { const p = caja(0.09, 0.028, 0.03, '#1d1a22', s * 0.262, 0.125, 0.385); p.rotation.z = s * 0.35; cab.add(p); }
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
    () => [casco(0.5), estira(bola(0.13, pelo, 0, 0.02, -0.52), 1, 1, 1), estira(bola(0.13, pelo, 0, -0.25, -0.58), 0.9, 2.1, 0.8)],
    () => [casco(0.5), estira(bola(0.28, pelo, -0.12, 0.36, 0.14), 1.45, 0.62, 0.95), estira(bola(0.15, pelo, 0.3, 0.29, 0.2), 1.1, 0.9, 0.9)],
    () => [casco(0.49, 0.5, -0.78), ...lados(0.13, 0.08, 1.3, 0)],
  ];
  PELOS[a.peinado]().forEach((x) => cab.add(x));
  if (a.extra === 1 || a.extra === 5) for (const s of [-1, 1]) cab.add(malla(new T.TorusGeometry(0.125, 0.022, 6, 16), '#23242c', s * 0.17, 0.02, 0.45), caja(0.1, 0.022, 0.02, '#23242c', s * 0.02, 0.03, 0.46));
  if (a.extra === 2 || a.extra === 5) cab.add(estira(malla(new T.SphereGeometry(0.44, 14, 8, 0, Math.PI, Math.PI * 0.56, Math.PI * 0.4), tono(pelo, 0.92), 0, 0.02, 0.05), 1, 1.02, 1.05));
  const bigote = () => [-1, 1].map((s) => { const m = estira(bola(0.075, tono(pelo, 0.85), s * 0.075, -0.115, 0.435), 1.35, 0.55, 0.5); m.rotation.z = s * -0.25; return m; });
  if (a.extra === 7 || a.extra === 6) cab.add(...bigote());
  if (a.extra === 6) cab.add(estira(bola(0.1, tono(pelo, 0.85), 0, -0.3, 0.35), 1, 0.95, 0.7));
  if (a.extra === 4) for (const s of [-1, 1]) cab.add(bola(0.055, '#ffd23e', s * 0.5, -0.16, 0.03));

  if (a.estilo) { // chaqueta, camisa y corbata (o americana)
    const claro = a.ropa === 10 ? '#dfe6ee' : '#fbfaf6';
    cuerpo.add(mujer ? tubo(0.23, 0.35, 0.56, ropa, 0, 0.72, 0) : tubo(0.27, 0.35, 0.56, ropa, 0, 0.72, 0), tubo(0.32, 0.32, 0.14, pantalon, 0, 0.41, 0));
    const pecho = malla(new T.CylinderGeometry(0.02, 0.15, 0.36, 3, 1).rotateX(Math.PI).scale(1, 1, 0.3), claro, 0, 0.83, 0.27);
    pecho.rotation.x = -0.12;
    cuerpo.add(pecho, bola(0.03, tono(ropa, 0.6), 0, 0.58, 0.33));
    if (!mujer) { const t = estira(cono(0.055, 0.32, ['#b3202c', '#24508f', '#5b2d6b', '#2d7a55'][(a.ropa + a.pelo) % 4], 0, 0.82, 0.325), 1, 1, 0.4); t.rotation.x = -0.12; cuerpo.add(t); }
    for (const s of [-1, 1]) { const l = caja(0.07, 0.34, 0.03, tono(ropa, 1.25), s * 0.1, 0.83, 0.285); l.rotation.set(-0.12, 0, s * -0.33); cuerpo.add(l); }
  } else if (mujer) cuerpo.add(tubo(0.21, 0.3, 0.4, ropa, 0, 0.8, 0), tubo(0.29, 0.46, 0.32, ropa, 0, 0.52, 0), tubo(0.3, 0.3, 0.06, '#fff6e4', 0, 0.65, 0));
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

