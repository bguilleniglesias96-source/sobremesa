// Escenas cortas: cómo te han gafado, la presentación de personajes y los dos finales.
import * as T from '../vendor/three.min.js';
import { CHAPA, CRISTAL, bola, caja, cono, copa, fundir, juntar, lienzo, malla, tubo } from './materia.js';
import { REPOSO, animar, muneco } from './muneco.js';

export const DURA = 3600;
export const TITULOS = {
  pez: 'Te han dado un besugazo', adoquin: 'Adoquinazo en toda la boina', disparo: '¡PUM! Ni lo has visto venir', maceta: 'Maceta del tercero izquierda',
  jamon: 'Te han dado con el jamón, y era de bellota', piano: 'Mudanza sin avisar', paella: 'Paellazo. Y encima llevaba chorizo',
};
const GOLPE = 1.55;
const ARRIBA = ['maceta', 'piano'];
const { sin, cos, PI, max, min, abs } = Math;
const tramo = (t, a, b) => { const u = min(1, max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };

const COSAS = {
  pez() {
    const c = bola(0.34, '#8fa3b5', 0, 0, 0, CHAPA);
    c.scale.set(1.9, 0.85, 0.42);
    const cola = cono(0.3, 0.42, '#6f8496', -0.82, 0, 0);
    cola.rotation.z = -PI / 2;
    cola.scale.z = 0.25;
    const panza = bola(0.33, '#e9eef0', 0.05, -0.05, 0, { roughness: 0.4 });
    panza.scale.set(1.78, 0.76, 0.43);
    return juntar(c, cola, panza, ...[-1, 1].flatMap((s) => [bola(0.07, '#fff', 0.42, 0.08, s * 0.12), bola(0.04, '#111', 0.45, 0.08, s * 0.165)]), cono(0.13, 0.25, '#6f8496', 0, 0.32, 0), ...[0, 1, 2].map((k) => { const m = malla(new T.TorusGeometry(0.2 - k * 0.03, 0.01, 5, 16, 2.2), '#5f7486', 0.2 - k * 0.22, 0.02, 0.125); m.rotation.z = -1.1; return m; }));
  },
  adoquin: () => juntar(caja(0.52, 0.42, 0.42, '#8b8d92'), malla(new T.IcosahedronGeometry(0.32, 1).scale(1.05, 0.8, 0.85), '#7d7f84')),
  disparo: () => juntar(caja(0.5, 0.13, 0.1, '#2b2d33', 0.15, 0.08, 0, CHAPA), caja(0.14, 0.32, 0.09, '#5b3a26', -0.05, -0.12, 0), tubo(0.03, 0.03, 0.06, '#111', 0.42, 0.08, 0)),
  maceta: () => juntar(tubo(0.36, 0.25, 0.46, '#b0603f', 0, 0, 0), tubo(0.41, 0.41, 0.1, '#bf6d4a', 0, 0.22, 0), copa(0.36, '#4f9a4b', 0, 0.52, 0, 3), ...['#ef5f7e', '#ffd75a', '#fff'].map((c, k) => bola(0.09, c, cos(k * 2.1) * 0.25, 0.7, sin(k * 2.1) * 0.25))),
  jamon() {
    const m = bola(0.36, '#8a3b2a', 0, 0, 0, { roughness: 0.45 });
    m.scale.set(1.35, 0.95, 0.75);
    const g = bola(0.31, '#e8c9a0', 0.12, 0.08, 0, { roughness: 0.5 });
    g.scale.set(1.3, 0.85, 0.8);
    const h = tubo(0.07, 0.13, 0.7, '#a5563a', -0.68, 0.06, 0);
    h.rotation.z = PI / 2 - 0.12;
    return juntar(m, g, h, bola(0.1, '#2b2320', -1.05, 0.1, 0));
  },
  piano: () => juntar(caja(2.1, 1.35, 0.75, '#17161a', 0, 0.1, 0, CRISTAL), caja(2, 0.14, 0.42, '#17161a', 0, -0.05, 0.52, CRISTAL), caja(1.8, 0.05, 0.3, '#fbfaf5', 0, 0.04, 0.55), ...Array.from({ length: 11 }, (_, k) => caja(0.07, 0.06, 0.18, '#111', -0.8 + k * 0.16, 0.08, 0.48)), ...[-0.9, 0.9].map((x) => caja(0.12, 0.6, 0.12, '#17161a', x, -0.4, 0.65))),
  paella() {
    const g = juntar(tubo(0.75, 0.66, 0.13, '#2b2d33', 0, 0, 0, CHAPA), tubo(0.68, 0.68, 0.06, '#e9b63a', 0, 0.06, 0), ...[-1, 1].map((s) => malla(new T.TorusGeometry(0.13, 0.03, 6, 12), '#c0392b', s * 0.82, 0.04, 0)));
    for (let k = 0; k < 14; k++) g.add(bola(0.07, ['#d8344f', '#4f9a4b', '#c98f66', '#2b2d33'][k % 4], cos(k * 2.4) * 0.15 * Math.sqrt(k), 0.1, sin(k * 2.4) * 0.15 * Math.sqrt(k)));
    g.rotation.x = 1.1;
    return juntar(g);
  },
};

function encapuchado() {
  const m = muneco({ cuerpo: 0, talla: 0, estilo: 2, ropa: 11, pantalon: 3, piel: 6, pelo: 0, peinado: 8, extra: 0 });
  const tela = '#1d1b24';
  const pico = (g) => { const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k), z = p.getZ(k); if (y > 0.2) p.setXYZ(k, p.getX(k) * (1 - (y - 0.2) * 0.5), y * 1.12, z - (y - 0.2) * 0.35); } g.computeVertexNormals(); return g; };
  const capucha = malla(pico(new T.SphereGeometry(0.56, 30, 20, 0.72, PI * 2 - 1.44, 0, 2.35).rotateY(PI / 2)), tela, 0, 0.02, -0.02, { side: T.DoubleSide });
  const oscuro = bola(0.47, '#08070b', 0, -0.01, 0.012, { roughness: 1 });
  m.userData.cab.add(capucha, oscuro, ...[-1, 1].map((s) => { const o = bola(0.075, '#ffde59', s * 0.165, 0.04, 0.44, { emissive: '#ffb300', emissiveIntensity: 1.6 }); o.scale.set(1.3, 0.55, 0.5); o.rotation.z = s * 0.35; return o; }));
  const capa = new T.CylinderGeometry(0.3, 0.62, 0.9, 40, 8, true, 0.5, PI * 2 - 1);
  const p = capa.attributes.position;
  for (let k = 0; k < p.count; k++) { const y = 0.5 - p.getY(k) / 0.9; const a = Math.atan2(p.getX(k), p.getZ(k)); const q = 1 + 0.09 * y * sin(a * 11); p.setX(k, p.getX(k) * q); p.setZ(k, p.getZ(k) * q); }
  capa.computeVertexNormals();
  m.userData.cuerpo.add(malla(capa, tela, 0, 0.72, -0.02, { side: T.DoubleSide }));
  return m;
}

const sombras = (e, sin1 = () => false) => e.traverse((o) => { if (o.isMesh && !o.material.transparent && !o.material.isMeshBasicMaterial && !sin1(o)) { o.castShadow = true; o.receiveShadow = true; } });
const vaciar = (e) => e.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
function rayos(color, n = 18) {
  const g = new T.Group();
  for (let k = 0; k < n; k++) g.add(new T.Mesh(new T.CircleGeometry(30, 1, (k * 2 * PI) / n, PI / n), new T.MeshBasicMaterial({ color })));
  return g;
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
    const foco = new T.SpotLight('#ffe3b0', 210, 30, 0.62, 0.55);
    foco.position.set(2, 9, 6);
    foco.target.position.set(0.4, 0, 0);
    foco.shadow.mapSize.set(1024, 1024);
    foco.castShadow = true;
    const roja = new T.DirectionalLight('#ff3b52', 2.6);
    roja.position.set(-5, 3, -6);
    e.add(foco, foco.target, roja, new T.HemisphereLight('#8a90c0', '#30101a', 0.8));
    const suelo = malla(new T.CircleGeometry(9, 48), '#5a2430', 0, 0, 0);
    suelo.rotation.x = -PI / 2;
    this.rayos = rayos('#5c0d1e');
    this.rayos.position.set(0, 2, -9);
    this.malo = encapuchado();
    this.malo.position.set(-2.1, 0, 0);
    this.malo.rotation.y = 0.9;
    this.yo = muneco(aspecto);
    this.yo.position.set(1.7, 0, 0);
    this.yo.rotation.y = -0.2;
    this.cosa = COSAS[this.arma]();
    this.golpe = new T.Group();
    for (let k = 0; k < 12; k++) { const r = new T.Mesh(new T.ConeGeometry(0.16, 1 + (k % 2) * 0.6, 4), new T.MeshBasicMaterial({ color: k % 2 ? '#ffd23e' : '#ffffff' })); const a = (k * PI) / 6; r.position.set(cos(a) * 0.7, sin(a) * 0.7, 0); r.rotation.z = a - PI / 2; this.golpe.add(r); }
    this.golpe.position.set(1.5, 1.7, 0.9);
    this.trozos = Array.from({ length: 16 }, (_, k) => { const m = bola(0.05 + (k % 3) * 0.03, { pez: '#cfe0ea', adoquin: '#8b8d92', disparo: '#ffd23e', maceta: '#b0603f', jamon: '#8a3b2a', piano: '#fbfaf5', paella: '#e9b63a' }[this.arma]); m.userData.v = [cos(k * 2.4) * (1 + (k % 4)), 2.4 + (k % 5) * 0.8, sin(k * 2.4) * 2]; return m; });
    this.estrellas = juntar(...[0, 1, 2, 3, 4].map((k) => malla(new T.OctahedronGeometry(0.12), '#ffd23e', cos(k * 1.257) * 0.6, 0, sin(k * 1.257) * 0.6, { emissive: '#a87a10' })));
    e.add(suelo, this.rayos, this.malo, this.yo, this.cosa, this.golpe, ...this.trozos, this.estrellas);
    sombras(e, (o) => o === suelo);
    suelo.receiveShadow = true;
  }

  // Devuelve false cuando se acaba.
  cuadro(dt, r, dibujar) {
    this.t += dt;
    const t = this.t;
    if (t * 1000 > DURA) return false;
    const c = r.domElement;
    this.camara.aspect = c.clientWidth / c.clientHeight;
    const lejos = max(8.4, 7.6 / this.camara.aspect);
    const s = (a, b) => tramo(t, a, b);
    const tras = max(0, t - GOLPE);
    const tiembla = tras > 0 && tras < 0.45 ? (0.45 - tras) * 0.6 : 0;
    const zoom = 1 - s(0, 1.3) * 0.16 - s(GOLPE, GOLPE + 0.25) * 0.08 + s(GOLPE + 0.3, GOLPE + 0.9) * 0.2;
    this.camara.position.set(sin(t * 60) * tiembla, 2 + cos(t * 47) * tiembla, lejos * zoom);
    this.camara.lookAt(0.1 + s(GOLPE, GOLPE + 0.6) * 0.45, 1.4, 0);
    this.camara.updateProjectionMatrix();
    this.rayos.rotation.z = t * 0.25;

    const arriba = ARRIBA.includes(this.arma);
    const tiro = this.arma === 'disparo';
    // el malo: coge impulso y lanza (o señala hacia arriba, o apunta)
    animar(this.malo, dt, t, 0);
    const b = this.malo.userData;
    const carga = s(0.35, 1.05);
    const lanza = s(1.12, 1.32);
    b.brazos[0].rotation.set(tiro ? -carga * 1.55 : arriba ? -carga * 0.4 : -carga * 2.9 + lanza * 2, 0, arriba ? -REPOSO - carga * 2.5 : -0.3);
    b.codos[0].rotation.x = tiro ? -0.25 * (1 - carga) : -0.25 - carga * 0.6 + lanza * 0.8;
    b.cuerpo.rotation.x = tiro ? 0 : -carga * 0.18 + lanza * 0.4;
    if (tras > 0.6) b.cuerpo.position.y = abs(sin(tras * 11)) * 0.1; // se ríe
    if (tiro && tras > 0 && tras < 0.25) b.brazos[0].rotation.x = -1.55 - (0.25 - tras) * 3;

    // la cosa: en la mano, por el aire o cayendo del cielo
    const o = this.cosa;
    if (tiro) {
      o.position.set(-1.62, 0.5 + carga * 0.62 + (tras > 0 && tras < 0.25 ? (0.25 - tras) * 0.6 : 0), 0.62);
      o.rotation.set(0, -0.2, (1 - carga) * -1.1);
    } else if (arriba) {
      const u = min(1, max(0, (t - 1) / (GOLPE - 1)));
      const alto = this.arma === 'piano' ? 2.6 : 2.25;
      o.position.set(1.7 + (this.arma === 'maceta' ? tras * 0.9 : 0), tras ? max(this.arma === 'piano' ? 0.72 : 0.25, alto - tras * 6) : 8 - (8 - alto) * u * u, 0.05);
      o.rotation.z = this.arma === 'maceta' ? tras * 3 : sin(t * 9) * 0.06 * (tras ? 0 : 1) + (tras ? 0.09 : 0);
    } else if (t < 1.22) {
      o.position.set(-1.92 + lanza * 0.4, 0.75 + carga * 1.05 - lanza * 0.2, 0.62);
      o.rotation.z = carga * 0.8;
    } else {
      const u = min(1, (t - 1.22) / (GOLPE - 1.22));
      if (!tras) o.position.set(-1.3 + u * 2.6, 1.85 + sin(u * PI) * 0.55 - u * 0.2, 0.42);
      else o.position.set(1.3 - tras * 1.5, max(0.22, 1.65 + tras * 2.4 - tras * tras * 7), 0.42 + min(1, tras) * 0.9);
      if (!tras || o.position.y > 0.23) o.rotation.z -= dt * 15;
    }

    // la víctima: se huele algo, recibe y al suelo
    animar(this.yo, dt, t, 0);
    const y = this.yo.userData;
    y.cab.rotation.y = sin(t * 3) * 0.35 * (1 - s(1, 1.3)) - s(1, 1.3) * (arriba ? 0 : 0.7);
    y.cab.rotation.x = arriba ? -s(1.05, 1.4) * 0.6 : 0;
    y.brazos[0].rotation.z = -REPOSO - s(1.2, 1.5) * 1.9;
    y.brazos[1].rotation.z = REPOSO + s(1.2, 1.5) * 1.9;
    y.pestaneo.visible = tras > 0.05;
    const cae = s(GOLPE, GOLPE + 0.55);
    if (this.arma === 'piano') y.cuerpo.scale.set(1 + cae * 0.5, 1 - cae * 0.9, 1 + cae * 0.5);
    else {
      y.cuerpo.rotation.z = -cae * 1.5;
      y.cuerpo.position.set(cae * 0.2, sin(cae * PI) * 0.4 + cae * 0.34, 0);
    }
    this.golpe.visible = tras > 0 && tras < 0.32;
    this.golpe.scale.setScalar(0.5 + tras * 5);
    if (tiro) this.golpe.position.set(tras < 0.12 ? -1.05 : 1.5, tras < 0.12 ? 1.2 : 1.5, 0.9);
    this.trozos.forEach((m) => { const [a, q, d] = m.userData.v; m.visible = tras > 0; m.position.set(1.5 + a * tras, max(0.05, 1.5 + q * tras - 6 * tras * tras), 0.3 + d * tras); });
    this.estrellas.visible = tras > 0.6;
    this.estrellas.position.set(this.arma === 'piano' ? 1.7 : 3.3, this.arma === 'piano' ? 2 : 1.1, 0.2);
    this.estrellas.rotation.y = t * 4;
    this.escena.background.set(tras > 0 && tras < 0.08 ? '#ffe2b0' : '#3d0713');
    dibujar(this.escena, this.camara);
    return true;
  }
  soltar() { vaciar(this.escena); }
}

// --- Presentación: todos en fila, tú en el centro, y se enciende el foco ---
export class Presentacion {
  constructor(gente, gafe, entorno) {
    this.t = 0;
    this.gafe = gafe;
    const e = (this.escena = new T.Scene());
    e.background = new T.Color(gafe ? '#23030a' : '#06182b');
    e.environment = entorno;
    e.environmentIntensity = 0;
    this.camara = new T.PerspectiveCamera(30, 1, 0.1, 80);
    this.foco = new T.SpotLight(gafe ? '#ffb0a0' : '#fff0d0', 0, 40, 0.5, 0.6);
    this.foco.position.set(1.5, 11, 9);
    this.foco.shadow.mapSize.set(2048, 2048);
    this.foco.castShadow = true;
    this.contra = new T.DirectionalLight(gafe ? '#ff2a45' : '#4aa8ff', 0);
    this.contra.position.set(0, 5, -9);
    this.relleno = new T.HemisphereLight(gafe ? '#ff8090' : '#a8d0ff', '#101018', 0);
    this.rayos = rayos(gafe ? '#4a0714' : '#0c2f52');
    this.rayos.position.set(0, 1.6, -11);
    const suelo = malla(new T.CircleGeometry(16, 60), gafe ? '#33101a' : '#1d3550', 0, 0, 0, { roughness: 0.45, metalness: 0.3 });
    suelo.rotation.x = -PI / 2;
    this.frente = new T.DirectionalLight(gafe ? '#ffd0c4' : '#fff4e4', 0);
    this.frente.position.set(-2, 3, 10);
    e.add(this.frente, this.foco, this.foco.target, this.contra, this.relleno, this.rayos, suelo);
    // yo delante y en medio; los demás, abiertos en uve
    const orden = [...gente].sort((a, b) => b.yo - a.yo);
    this.fila = orden.map((g, k) => {
      const m = muneco(g.aspecto);
      const lado = k % 2 ? 1 : -1;
      const n = Math.ceil(k / 2);
      m.position.set(k ? lado * n * 1.05 : 0, 0, k ? -0.55 - n * 0.62 : 0.5);
      m.rotation.y = k ? -lado * 0.1 * n : 0;
      m.userData.n = n;
      m.userData.lado = lado;
      e.add(m);
      return m;
    });
    this.ancho = Math.ceil((orden.length - 1) / 2) * 1.05 + 0.9;
    if (gafe) { this.gatos = [-1, 1].map((s) => { const g = gato(); g.position.set(s * 1.7, 0, 1.3); g.rotation.y = -s * 0.6; e.add(g); return g; }); }
    sombras(e, (o) => o === suelo);
    suelo.receiveShadow = true;
  }
  cuadro(dt, r, dibujar) {
    this.t += dt;
    const t = this.t;
    const c = r.domElement;
    const as = (this.camara.aspect = c.clientWidth / c.clientHeight);
    const luz = tramo(t, 0.7, 1.7);
    this.foco.intensity = luz * 420;
    this.frente.intensity = luz * 1.5;
    this.contra.intensity = 0.7 + luz * 2.2; // primero, solo las siluetas
    this.relleno.intensity = luz * 0.75;
    this.escena.environmentIntensity = luz * 0.35;
    this.rayos.rotation.z = t * 0.09;
    this.rayos.visible = luz > 0.05;
    const lejos = max(9.5, (this.ancho / 0.27) / as) * (1.16 - tramo(t, 0, 5) * 0.16);
    this.camara.position.set(sin(t * 0.35) * 0.35, 1.7 + lejos * 0.05, lejos);
    this.camara.lookAt(0, as < 1 ? 1.35 : 1.15, -0.5);
    this.camara.updateProjectionMatrix();
    this.fila.forEach((m, k) => {
      const u = m.userData;
      const entra = tramo(t, 0.15 + u.n * 0.13, 0.75 + u.n * 0.13);
      m.scale.setScalar(max(0.001, entra));
      animar(m, dt, t + k, 0);
      if (!k) { // mi personaje: brazos en jarras, o gesto de tramar algo
        const p = tramo(t, 1.6, 2.2);
        if (this.gafe) { u.brazos.forEach((b, i) => { b.rotation.set(-0.85 * p, 0, (i ? -0.45 : 0.45) * p + (i ? 1 : -1) * REPOSO); u.codos[i].rotation.x = -0.25 - p * 1 + sin(t * 9 + i) * 0.1 * p; }); u.cab.rotation.x = 0.22 * p; } else u.brazos.forEach((b, i) => { b.rotation.set(0.35 * p, 0, (i ? 1 : -1) * (REPOSO + 0.75 * p)); u.codos[i].rotation.set(-0.6 * p, 0, (i ? -1 : 1) * 1.5 * p); });
      } else if (t > 2 + (k % 4) * 0.5 && t < 2.1 + (k % 4) * 0.5) u.saludo = 1.1;
    });
    this.gatos?.forEach((g, k) => g.userData.mover(t + k));
    dibujar(this.escena, this.camara);
    return true;
  }
  soltar() { vaciar(this.escena); }
}

function gato() {
  const n = '#17151b';
  const cu = bola(0.2, n, 0, 0.27, -0.04);
  cu.scale.set(0.85, 1.25, 1);
  const cab = new T.Group();
  cab.position.set(0, 0.6, 0.08);
  cab.add(bola(0.165, n, 0, 0, 0), ...[-1, 1].flatMap((s) => [cono(0.06, 0.13, n, s * 0.09, 0.16, 0), bola(0.036, '#e8e04a', s * 0.06, 0.02, 0.145, { emissive: '#c8b820' }), bola(0.014, '#111', s * 0.06, 0.02, 0.178)]), bola(0.018, '#e08a90', 0, -0.03, 0.165));
  const cola = new T.Group();
  cola.position.set(0, 0.1, -0.2);
  cola.add(malla(new T.TorusGeometry(0.2, 0.035, 8, 18, 3.4).rotateY(PI / 2), n, 0, 0.2, 0));
  const g = juntar(cu, cab, cola, ...[-1, 1].flatMap((s) => [tubo(0.04, 0.045, 0.26, n, s * 0.08, 0.13, 0.12), bola(0.055, n, s * 0.08, 0.03, 0.15)]));
  g.userData.mover = (t) => { cola.rotation.z = sin(t * 2.2) * 0.35; cab.rotation.set(0, sin(t * 0.9) * 0.5, sin(t * 1.4) * 0.08); };
  return g;
}
const nube = () => { const g = juntar(...[[0, 0, 0.42], [-0.42, -0.06, 0.3], [0.42, -0.05, 0.32], [0.16, 0.16, 0.32], [-0.18, 0.14, 0.28]].map(([x, y, r]) => { const b = bola(r, '#6d7484', x, y, 0); b.scale.z = 0.8; return b; })); return fundir(g); };

// --- Finales: fiesta en la plaza, o noche cerrada de mala suerte ---
export class Final {
  constructor(ganan, gente, entorno) {
    this.t = 0;
    this.ganan = ganan;
    const fiesta = ganan === 'vecinos';
    const e = (this.escena = new T.Scene());
    e.environment = entorno;
    e.environmentIntensity = fiesta ? 0.62 : 0.16;
    e.background = lienzo(4, 256, (g) => { const d = g.createLinearGradient(0, 0, 0, 256); (fiesta ? [[0, '#2f7fd0'], [0.55, '#8fd0f0'], [0.75, '#ffe6b0']] : [[0, '#070a1c'], [0.6, '#1c1a3c'], [0.8, '#4a2348']]).forEach(([k, c]) => d.addColorStop(k, c)); g.fillStyle = d; g.fillRect(0, 0, 4, 256); });
    this.camara = new T.PerspectiveCamera(32, 1, 0.1, 120);
    const sol = new T.DirectionalLight(fiesta ? '#ffe2ac' : '#9fb4ff', fiesta ? 3.6 : 1.5);
    sol.position.set(-6, 11, 9);
    sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048);
    Object.assign(sol.shadow.camera, { left: -10, right: 10, top: 10, bottom: -6, near: 1, far: 40 });
    sol.shadow.bias = -0.0008;
    sol.shadow.normalBias = 0.03;
    e.add(sol, new T.HemisphereLight(fiesta ? '#e2efff' : '#5a62a8', fiesta ? '#a08a6a' : '#1a1022', fiesta ? 0.8 : 0.9));
    const losas = lienzo(1024, 1024, (g) => { g.fillStyle = fiesta ? '#dccdb2' : '#5d5a70'; g.fillRect(0, 0, 1024, 1024); for (let k = 11; k > 0; k--) { g.strokeStyle = k % 2 ? 'rgba(120,80,50,.4)' : 'rgba(255,255,255,.25)'; g.lineWidth = 5; g.beginPath(); g.arc(512, 512, k * 46, 0, 7); g.stroke(); } for (let k = 0; k < 40; k++) { const a = (k / 40) * PI * 2; g.strokeStyle = 'rgba(90,60,40,.28)'; g.lineWidth = 3; g.beginPath(); g.moveTo(512 + cos(a) * 46, 512 + sin(a) * 46); g.lineTo(512 + cos(a) * 512, 512 + sin(a) * 512); g.stroke(); } });
    const suelo = new T.Mesh(new T.CircleGeometry(15, 60), new T.MeshStandardMaterial({ map: losas, roughness: fiesta ? 0.8 : 0.35 }));
    suelo.rotation.x = -PI / 2;
    e.add(suelo);
    // casas del fondo, en corro
    const casas = new T.Group();
    for (let k = -5; k <= 5; k++) {
      const a = k * 0.23;
      const h = 4 + ((k * 7 + 40) % 5) * 0.8;
      const c = juntar(caja(3.1, h, 2, ['#e2a98a', '#f0d6b0', '#d98f73', '#e8c9a0'][(k + 8) % 4], 0, h / 2, 0), caja(3.3, 0.2, 2.2, '#fbf3e2', 0, h, 0), cono(2.3, 1, '#a5523a', 0, h + 0.5, 0));
      for (let i = 0; i < 2; i++) for (let j = 0; j < Math.floor(h / 1.7); j++) c.add(caja(0.7, 1, 0.06, fiesta ? '#3f566a' : (i + j + k) % 3 ? '#26304a' : '#ffd98a', -0.7 + i * 1.4, 1 + j * 1.6, 1.02, !fiesta && (i + j + k) % 3 === 0 ? { emissive: '#ffb84a' } : {}), caja(1, 0.06, 0.3, '#fbf3e2', -0.7 + i * 1.4, 0.48 + j * 1.6, 1.12));
      c.position.set(sin(a) * 13, 0, -cos(a) * 13 + 2);
      c.rotation.y = -a;
      casas.add(c);
    }
    e.add(fundir(casas, true));
    const orden = (l) => [...l].sort((a, b) => b.yo - a.yo);
    const buenos = orden(gente.filter((g) => !g.gafe));
    const malos = orden(gente.filter((g) => g.gafe));
    const nuevo = (g) => { const m = muneco(g.aspecto); e.add(m); return m; };
    if (fiesta) {
      this.ganadores = buenos.map((g, k) => { const m = nuevo(g); const l = k % 2 ? 1 : -1, n = Math.ceil(k / 2); m.position.set(l * n * 1.15, 0, k ? -n * 0.5 : 0.6); m.rotation.y = -l * n * 0.09; m.userData.base = m.rotation.y; return m; });
      // el gafe se va arrastrando la maleta, con su nube encima
      this.perdedores = malos.map((g, k) => { const m = nuevo(g); const mal = fundir(juntar(caja(0.42, 0.55, 0.22, '#7a4a2a', 0, 0.36, 0), caja(0.44, 0.05, 0.24, '#d9b04a', 0, 0.48, 0), caja(0.24, 0.04, 0.04, '#33211a', 0, 0.82, 0), ...[-1, 1].map((s) => caja(0.03, 0.2, 0.03, '#33211a', s * 0.11, 0.72, 0)))); const nb = nube(); e.add(mal, nb); return { m, mal, nb, k }; });
      const col = ['#ff5a6e', '#ffd23e', '#3aa0d8', '#5fc46a', '#b56ae0', '#ffffff'];
      this.papel = new T.InstancedMesh(new T.PlaneGeometry(0.13, 0.08), new T.MeshBasicMaterial({ side: T.DoubleSide }), 260);
      const c = new T.Color();
      this.vuelo = Array.from({ length: 260 }, (_, k) => { this.papel.setColorAt(k, c.set(col[k % 6])); return [(Math.random() - 0.5) * 15, Math.random() * 9, (Math.random() - 0.6) * 8, 0.7 + Math.random() * 0.9, Math.random() * 9]; });
      const guirnalda = new T.Group();
      for (const z of [-2.5, -5]) for (let k = 0; k <= 30; k++) { const u = k / 30; const b = malla(new T.ConeGeometry(0.17, 0.32, 3), col[k % 5], -8 + u * 16, 4.9 - sin(u * PI * 3) ** 2 * 0.7, z); b.rotation.x = PI; b.scale.z = 0.2; guirnalda.add(b); }
      e.add(this.papel, fundir(guirnalda));
    } else {
      const luna = new T.Mesh(new T.CircleGeometry(2.6, 48), new T.MeshBasicMaterial({ color: '#fdf3cf', fog: false }));
      luna.position.set(3.6, 9.4, -20);
      this.ganadores = malos.map((g, k) => { const m = nuevo(g); m.position.set((k - (malos.length - 1) / 2) * 1.5, 0, 1); m.userData.base = 0; const p = paraguas(); m.userData.cuerpo.add(p); return m; });
      this.tristes = buenos.map((g, k) => { const m = nuevo(g); const l = k % 2 ? 1 : -1, n = Math.floor(k / 2) + 1; m.position.set(l * (0.9 + n * 1.02), 0, -1.1 - n * 0.35); m.rotation.y = -l * 0.25; const nb = nube(); nb.position.set(m.position.x, 2.75, m.position.z); e.add(nb); return { m, nb }; });
      this.gatos = [[-2.1, 1.9, 0.6], [2.2, 1.8, -0.7], [3.1, 0.9, -0.4]].map(([x, z, r]) => { const g = gato(); g.position.set(x, 0, z); g.rotation.y = r; e.add(g); return g; });
      const escalera = juntar(...[-0.35, 0.35].map((x) => caja(0.08, 3.6, 0.08, '#a9774a', x, 1.8, 0)), ...Array.from({ length: 8 }, (_, k) => caja(0.7, 0.06, 0.07, '#a9774a', 0, 0.4 + k * 0.42, 0)));
      escalera.position.set(-4.4, 0, -1.6);
      escalera.rotation.set(-0.25, 0.4, 0);
      e.add(luna, escalera);
      this.gotas = new T.InstancedMesh(new T.BoxGeometry(0.014, 0.17, 0.014), new T.MeshBasicMaterial({ color: '#9fc4e8', transparent: true, opacity: 0.7 }), max(1, buenos.length * 10));
      const farol = new T.PointLight('#ff8a6a', 16, 12);
      farol.position.set(0, 2.4, 5);
      e.add(this.gotas, farol);
    }
    sombras(e, (o) => o === suelo);
    suelo.receiveShadow = true;
    this.ancho = fiesta ? Math.ceil((buenos.length - 1) / 2) * 1.15 + 1 : Math.ceil(buenos.length / 2) * 1.02 + 1.4;
    this.o = new T.Object3D();
  }
  cuadro(dt, r, dibujar) {
    this.t += dt;
    const t = this.t;
    const c = r.domElement;
    const as = (this.camara.aspect = c.clientWidth / c.clientHeight);
    const lejos = max(9.5, (this.ancho / 0.285) / as) * (1.5 - tramo(t, 0, 2.6) * 0.5);
    const alto = 1.6 + lejos * 0.12 * (1 + (1 - tramo(t, 0, 2.6)) * 1.5);
    this.camara.position.set(sin(t * 0.22) * 1.3, alto, lejos);
    this.camara.lookAt(0, as < 1 ? 2 : 1.35, -0.4);
    this.camara.updateProjectionMatrix();
    const { o } = this;
    if (this.ganan === 'vecinos') {
      this.ganadores.forEach((m, k) => {
        animar(m, dt, t + k, 0);
        const u = m.userData;
        const f = t * 7.4 + k * 0.9;
        const salto = max(0, sin(f));
        u.cuerpo.position.y = salto * 0.42;
        u.cuerpo.scale.y = 1 - max(0, -sin(f)) * 0.06;
        m.rotation.y = u.base + (k % 3 === 1 ? sin(t * 2.2) * 0.5 : 0);
        u.brazos.forEach((b, i) => { b.rotation.set(0, 0, (i ? 1 : -1) * (2.5 + sin(f + i) * 0.25)); u.codos[i].rotation.set(0, 0, (i ? 1 : -1) * 0.3); });
        u.piernas.forEach((p, i) => { p.rotation.x = salto * (i ? 0.35 : -0.35); u.rodillas[i].rotation.x = salto * 0.8; });
        u.cab.rotation.x = -0.15 * salto;
      });
      this.perdedores.forEach(({ m, mal, nb, k }) => {
        const x = 1.2 + k * 1.3 + ((t * 0.55) % 9);
        m.position.set(x, 0, -4.6 - k * 0.6);
        m.rotation.y = PI / 2;
        animar(m, dt, t, 0.42);
        m.userData.cuerpo.rotation.x = 0.2;
        m.userData.cab.rotation.x = 0.4;
        mal.position.set(x - 0.75, 0, m.position.z + 0.15);
        mal.rotation.z = -0.3 + sin(t * 9) * 0.03;
        nb.position.set(x, 2.75 + sin(t * 2) * 0.06, m.position.z);
      });
      this.vuelo.forEach((p, k) => { const y = ((p[1] - t * p[3]) % 9 + 9) % 9; o.position.set(p[0] + sin(t * 1.4 + p[4]) * 0.4, y, p[2]); o.rotation.set(t * 3 + p[4], t * 2 + p[4], 0); o.updateMatrix(); this.papel.setMatrixAt(k, o.matrix); });
      this.papel.instanceMatrix.needsUpdate = true;
    } else {
      this.ganadores.forEach((m, k) => {
        animar(m, dt, t + k, 0);
        const u = m.userData;
        const ja = abs(sin(t * 8.5 + k));
        u.cuerpo.position.y = ja * 0.05;
        u.cuerpo.rotation.x = -0.12;
        u.cab.rotation.set(-0.28 + ja * 0.1, sin(t * 0.8 + k) * 0.25, 0);
        u.brazos[1].rotation.set(-0.95, 0, 0.12);
        u.codos[1].rotation.set(-1.35, 0, 0);
        u.brazos[0].rotation.set(0.3, 0, -0.9);
        u.codos[0].rotation.set(-0.5, 0, 1.45);
        u.pestaneo.visible = sin(t * 1.1) > 0;
      });
      this.tristes.forEach(({ m, nb }, k) => { animar(m, dt, t + k, 0); const u = m.userData; u.cab.rotation.set(0.42, sin(t * 0.8 + k) * 0.12, 0); u.cuerpo.rotation.x = 0.1; u.brazos.forEach((b) => { b.rotation.x = -0.12; }); u.codos.forEach((q) => { q.rotation.x = -0.1; }); nb.position.y = 2.8 + sin(t * 1.6 + k) * 0.06; });
      for (let k = 0; k < this.gotas.count; k++) { const d = this.tristes[Math.floor(k / 10)]; if (!d) break; const y = 2.6 - ((t * 3.2 + (k % 10) * 0.27) % 2.6); o.position.set(d.nb.position.x + sin(k * 7) * 0.5, y, d.nb.position.z + cos(k * 5) * 0.3); o.rotation.set(0, 0, 0); o.updateMatrix(); this.gotas.setMatrixAt(k, o.matrix); }
      this.gotas.instanceMatrix.needsUpdate = true;
      this.gatos.forEach((g, k) => g.userData.mover(t + k * 1.7));
    }
    dibujar(this.escena, this.camara);
    return true;
  }
  soltar() { vaciar(this.escena); }
}
function paraguas() {
  const tela = Array.from({ length: 8 }, (_, k) => malla(new T.ConeGeometry(1.02, 0.48, 3, 1, true, (k * PI) / 4, PI / 4), k % 2 ? '#1c1a22' : '#2b2834', 0, 2.55, 0, { side: T.DoubleSide }));
  const g = juntar(...tela, tubo(0.018, 0.018, 1.75, '#8b9098', 0, 1.78, 0, CHAPA), cono(0.03, 0.14, '#8b9098', 0, 2.86, 0));
  g.position.set(0.2, 0, 0.36);
  return fundir(juntar(g));
}
