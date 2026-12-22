// Las minicinemáticas: solo las ve quien cae. Un encapuchado anónimo y siete maneras de gafar.
import * as T from '../vendor/three.min.js';
import { CHAPA, CRISTAL, bola, caja, cono, copa, juntar, malla, tubo } from './materia.js';
import { muneco } from './muneco.js';

export const DURA = 3600;
export const TITULOS = {
  pez: 'Te han dado un besugazo', adoquin: 'Adoquinazo en toda la boina', disparo: '¡PUM! Ni lo has visto venir', maceta: 'Maceta del tercero izquierda',
  jamon: 'Te han dado con el jamón, y era de bellota', piano: 'Mudanza sin avisar', paella: 'Paellazo. Y encima llevaba chorizo',
};
const GOLPE = 1.55;
const ARRIBA = ['maceta', 'piano'];

const COSAS = {
  pez() {
    const c = bola(0.34, '#8fa3b5', 0, 0, 0, CHAPA);
    c.scale.set(1.9, 0.85, 0.42);
    const cola = cono(0.3, 0.42, '#6f8496', -0.82, 0, 0);
    cola.rotation.z = -Math.PI / 2;
    cola.scale.z = 0.25;
    const panza = bola(0.3, '#e9eef0', 0.05, -0.06, 0);
    panza.scale.set(1.8, 0.72, 0.44);
    return juntar(c, cola, panza, bola(0.07, '#fff', 0.42, 0.08, 0.12), bola(0.04, '#111', 0.44, 0.08, 0.17), cono(0.13, 0.25, '#6f8496', 0, 0.32, 0));
  },
  adoquin: () => { const a = malla(new T.IcosahedronGeometry(0.34, 1).scale(1.15, 0.8, 0.85), '#7d7f84'); return juntar(a, caja(0.52, 0.42, 0.42, '#8b8d92')); },
  disparo: () => juntar(caja(0.5, 0.13, 0.1, '#2b2d33', 0.15, 0.08, 0, CHAPA), caja(0.14, 0.32, 0.09, '#5b3a26', -0.05, -0.12, 0), tubo(0.03, 0.03, 0.06, '#111', 0.42, 0.08, 0)),
  maceta: () => juntar(tubo(0.36, 0.25, 0.46, '#b0603f', 0, 0, 0), tubo(0.41, 0.41, 0.1, '#bf6d4a', 0, 0.22, 0), copa(0.36, '#4f9a4b', 0, 0.52, 0, 3), ...['#ef5f7e', '#ffd75a', '#fff'].map((c, k) => bola(0.09, c, Math.cos(k * 2.1) * 0.25, 0.7, Math.sin(k * 2.1) * 0.25))),
  jamon() {
    const m = bola(0.36, '#8a3b2a', 0, 0, 0);
    m.scale.set(1.35, 0.95, 0.75);
    const g = bola(0.3, '#e8c9a0', 0.12, 0.08, 0);
    g.scale.set(1.3, 0.85, 0.8);
    const h = tubo(0.07, 0.13, 0.7, '#a5563a', -0.68, 0.06, 0);
    h.rotation.z = Math.PI / 2 - 0.12;
    return juntar(m, g, h, bola(0.1, '#2b2320', -1.05, 0.1, 0));
  },
  piano: () => juntar(caja(2.1, 1.35, 0.75, '#17161a', 0, 0.1, 0, CRISTAL), caja(2, 0.14, 0.42, '#17161a', 0, -0.05, 0.52, CRISTAL), caja(1.8, 0.05, 0.3, '#fbfaf5', 0, 0.04, 0.55), ...Array.from({ length: 11 }, (_, k) => caja(0.07, 0.06, 0.18, '#111', -0.8 + k * 0.16, 0.08, 0.48)), ...[-0.9, 0.9].map((x) => caja(0.12, 0.6, 0.12, '#17161a', x, -0.4, 0.65))),
  paella() {
    const g = juntar(tubo(0.75, 0.66, 0.13, '#2b2d33', 0, 0, 0, CHAPA), tubo(0.68, 0.68, 0.06, '#e9b63a', 0, 0.06, 0), ...[-1, 1].map((s) => malla(new T.TorusGeometry(0.13, 0.03, 6, 12), '#c0392b', s * 0.82, 0.04, 0)));
    for (let k = 0; k < 14; k++) g.add(bola(0.07, ['#d8344f', '#4f9a4b', '#c98f66', '#2b2d33'][k % 4], Math.cos(k * 2.4) * 0.15 * Math.sqrt(k), 0.1, Math.sin(k * 2.4) * 0.15 * Math.sqrt(k)));
    g.rotation.x = 1.1;
    return juntar(g);
  },
};

function encapuchado() {
  const m = muneco({ cuerpo: 0, estilo: 0, ropa: 11, pantalon: 3, piel: 6, pelo: 0, peinado: 8, extra: 0 });
  const tela = '#1d1b24';
  const capucha = malla(new T.SphereGeometry(0.6, 22, 14, 0.75, Math.PI * 2 - 1.5, 0, 2.3).rotateY(Math.PI / 2), tela, 0, 0.02, -0.04, { side: T.DoubleSide });
  const sombra = bola(0.485, '#08070b', 0, 0, 0.015);
  m.userData.cab.add(capucha, sombra, ...[-1, 1].map((s) => { const o = bola(0.075, '#ffde59', s * 0.17, 0.03, 0.45, { emissive: '#ffb300' }); o.scale.set(1.3, 0.6, 0.5); o.rotation.z = s * 0.35; return o; }));
  m.userData.cuerpo.add(malla(new T.CylinderGeometry(0.34, 0.6, 0.86, 18, 1, true), tela, 0, 0.62, 0, { side: T.DoubleSide }));
  return m;
}

export class Cine {
  constructor(arma, aspecto, entorno) {
    this.arma = COSAS[arma] ? arma : 'pez';
    this.t = 0;
    const e = (this.escena = new T.Scene());
    e.background = new T.Color('#3d0713');
    e.environment = entorno;
    e.environmentIntensity = 0.35;
    this.camara = new T.PerspectiveCamera(34, 1, 0.1, 60);
    const foco = new T.SpotLight('#ffe3b0', 190, 30, 0.62, 0.55);
    foco.position.set(2, 9, 6);
    foco.target.position.set(0.4, 0, 0);
    foco.castShadow = true;
    foco.shadow.mapSize.set(1024, 1024);
    const roja = new T.DirectionalLight('#ff3b52', 2.2);
    roja.position.set(-5, 3, -6);
    e.add(foco, foco.target, roja, new T.HemisphereLight('#8a90c0', '#30101a', 0.7));
    const suelo = malla(new T.CircleGeometry(9, 48), '#5a2430', 0, 0, 0);
    suelo.rotation.x = -Math.PI / 2;
    suelo.receiveShadow = true;
    // rayos de fondo, como en un tebeo
    this.rayos = new T.Group();
    for (let k = 0; k < 18; k++) { const r = new T.Mesh(new T.CircleGeometry(24, 1, (k * Math.PI) / 9, Math.PI / 18), new T.MeshBasicMaterial({ color: '#5c0d1e' })); this.rayos.add(r); }
    this.rayos.position.set(0, 2, -9);
    this.malo = encapuchado();
    this.malo.position.set(-2.1, 0, 0);
    this.malo.rotation.y = 0.9;
    this.yo = muneco(aspecto);
    this.yo.position.set(1.7, 0, 0);
    this.yo.rotation.y = -0.2;
    this.cosa = COSAS[this.arma]();
    this.golpe = new T.Group();
    for (let k = 0; k < 12; k++) { const r = new T.Mesh(new T.ConeGeometry(0.16, 1 + (k % 2) * 0.6, 4), new T.MeshBasicMaterial({ color: k % 2 ? '#ffd23e' : '#ffffff' })); const a = (k * Math.PI) / 6; r.position.set(Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0); r.rotation.z = a - Math.PI / 2; this.golpe.add(r); }
    this.golpe.position.set(1.5, 1.6, 0.9);
    this.trozos = Array.from({ length: 16 }, (_, k) => { const m = bola(0.05 + (k % 3) * 0.03, { pez: '#cfe0ea', adoquin: '#8b8d92', disparo: '#ffd23e', maceta: '#b0603f', jamon: '#8a3b2a', piano: '#fbfaf5', paella: '#e9b63a' }[this.arma]); m.userData.v = [Math.cos(k * 2.4) * (1 + (k % 4)), 2.4 + (k % 5) * 0.8, Math.sin(k * 2.4) * 2]; return m; });
    this.estrellas = juntar(...[0, 1, 2, 3, 4].map((k) => malla(new T.OctahedronGeometry(0.12), '#ffd23e', Math.cos(k * 1.257) * 0.6, 0, Math.sin(k * 1.257) * 0.6, { emissive: '#a87a10' })));
    e.add(suelo, this.rayos, this.malo, this.yo, this.cosa, this.golpe, ...this.trozos, this.estrellas);
    e.traverse((o) => { if (o.isMesh && !o.material.transparent && o !== suelo && o.parent !== this.rayos && o.parent !== this.golpe) o.castShadow = true; });
  }

  // Devuelve false cuando se acaba.
  cuadro(dt, r) {
    this.t += dt;
    const t = this.t;
    if (t * 1000 > DURA) { this.escena.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); return false; }
    const c = r.domElement;
    this.camara.aspect = c.clientWidth / c.clientHeight;
    const lejos = Math.max(8.2, 7.4 / this.camara.aspect);
    const suave = (a, b) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
    const tras = Math.max(0, t - GOLPE);
    const tiembla = tras > 0 && tras < 0.45 ? (0.45 - tras) * 0.6 : 0;
    const zoom = 1 - suave(0, 1.3) * 0.16 - suave(GOLPE, GOLPE + 0.25) * 0.08 + suave(GOLPE + 0.3, GOLPE + 0.9) * 0.2;
    this.camara.position.set(Math.sin(t * 60) * tiembla, 1.9 + Math.cos(t * 47) * tiembla, lejos * zoom);
    this.camara.lookAt(0.1 + suave(GOLPE, GOLPE + 0.6) * 0.45, 1.35, 0);
    this.camara.updateProjectionMatrix();
    this.rayos.rotation.z = t * 0.25;

    const arriba = ARRIBA.includes(this.arma);
    const tiro = this.arma === 'disparo';
    // el malo: coge impulso y lanza (o señala hacia arriba, o apunta)
    const b = this.malo.userData;
    const carga = suave(0.35, 1.05);
    const lanza = suave(1.12, 1.32);
    b.brazos[0].rotation.set(tiro ? -carga * 1.55 : arriba ? -carga * 0.4 : -carga * 2.9 + lanza * 2, 0, arriba ? -0.25 - carga * 2.5 : -0.4);
    b.cuerpo.rotation.x = tiro ? 0 : -carga * 0.18 + lanza * 0.4;
    b.cuerpo.position.y = tras > 0.6 ? Math.abs(Math.sin(tras * 11)) * 0.1 : 0; // se ríe
    if (tiro && tras > 0 && tras < 0.25) b.brazos[0].rotation.x = -1.55 - (0.25 - tras) * 3;

    // la cosa: en la mano, por el aire o cayendo del cielo
    const o = this.cosa;
    const mano = [-1.92 + lanza * 0.4, 0.95 + carga * 0.65 - lanza * 0.2, 0.58];
    if (tiro) {
      o.position.set(-1.78, 0.35 + carga * 0.68 + (tras > 0 && tras < 0.25 ? (0.25 - tras) * 0.6 : 0), 0.6);
      o.rotation.set(0, 0, (1 - carga) * -1.1);
    } else if (arriba) {
      const u = Math.min(1, Math.max(0, (t - 1) / (GOLPE - 1)));
      const alto = this.arma === 'piano' ? 2.4 : 2;
      o.position.set(1.7 + (this.arma === 'maceta' ? tras * 0.9 : 0), tras ? Math.max(this.arma === 'piano' ? 0.72 : 0.25, alto - tras * 6) : 8 - (8 - alto) * u * u, 0.05);
      o.rotation.z = this.arma === 'maceta' ? tras * 3 : Math.sin(t * 9) * 0.06 * (tras ? 0 : 1) + (tras ? 0.09 : 0);
    } else if (t < 1.22) {
      o.position.set(...mano);
      o.rotation.z = carga * 0.8;
    } else {
      const u = Math.min(1, (t - 1.22) / (GOLPE - 1.22));
      if (!tras) o.position.set(-1.3 + u * 2.6, 1.75 + Math.sin(u * Math.PI) * 0.55 - u * 0.2, 0.42);
      else o.position.set(1.3 - tras * 1.5, Math.max(0.22, 1.55 + tras * 2.4 - tras * tras * 7), 0.42 + Math.min(1, tras) * 0.9);
      if (!tras || o.position.y > 0.23) o.rotation.z -= dt * 15;
    }

    // la víctima: se huele algo, recibe y al suelo
    const y = this.yo.userData;
    y.cab.rotation.y = Math.sin(t * 3) * 0.35 * (1 - suave(1, 1.3)) - suave(1, 1.3) * (arriba ? 0 : 0.7);
    y.cab.rotation.x = arriba ? -suave(1.05, 1.4) * 0.6 : 0;
    y.brazos[0].rotation.z = -0.25 - suave(1.2, 1.5) * 1.9;
    y.brazos[1].rotation.z = 0.25 + suave(1.2, 1.5) * 1.9;
    const cae = suave(GOLPE, GOLPE + 0.55);
    if (this.arma === 'piano') { y.cuerpo.scale.set(1 + cae * 0.5, 1 - cae * 0.9, 1 + cae * 0.5); } else {
      y.cuerpo.rotation.z = -cae * 1.5;
      y.cuerpo.position.set(cae * 0.3, Math.sin(cae * Math.PI) * 0.4 + cae * 0.36, 0);
    }
    this.golpe.visible = tras > 0 && tras < 0.32;
    this.golpe.scale.setScalar(0.5 + tras * 5);
    if (tiro) this.golpe.position.set(tras < 0.12 ? -1.05 : 1.5, tras < 0.12 ? 1.1 : 1.4, 0.9);
    this.trozos.forEach((m) => { const [a, q, d] = m.userData.v; m.visible = tras > 0; m.position.set(1.5 + a * tras, Math.max(0.05, 1.5 + q * tras - 6 * tras * tras), 0.3 + d * tras); });
    this.estrellas.visible = tras > 0.6;
    this.estrellas.position.set(this.arma === 'piano' ? 1.7 : 3.25, this.arma === 'piano' ? 2 : 1.05, 0.2);
    this.estrellas.rotation.y = t * 4;
    this.escena.background.set(tras > 0 && tras < 0.08 ? '#ffe2b0' : '#3d0713');
    r.render(this.escena, this.camara);
    return true;
  }
}
