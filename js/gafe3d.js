// El barrio en 3D: maqueta realista, cámara inclinada y personajes cabezones.
import * as T from '../vendor/three.min.js';
import { LUGARES } from './mapas.js';
import { OBJETOS, cartel, coche, edificio, encender, plano } from './barrio.js';
import { CHAPA, copa, tubo, agua, ambiente, bola, caja, cono, fundir, juntar, lienzo, malla } from './materia.js';
import { ALTO, animar, muneco } from './muneco.js';
import { Pulido } from './pulido.js';
import { Vagon } from './vagon.js';
import { aspectoAlAzar } from './personaje.js';
import { Cine, DURA, Final, Presentacion } from './cine.js';

export { muneco, plano };

// La luz de cada sitio: hora del día, color del cielo y cuántas luces hay encendidas.
const HORAS = {
  mediodia: { sol: '#fff2da', fuerza: 4, pos: [-11, 25, 9], hemi: ['#dcecff', '#b39f7c', 0.75], env: 0.66, cielo: '#c6dfec', exp: 1, luces: 0 },
  manana: { sol: '#ffe7c4', fuerza: 3.7, pos: [15, 19, 10], hemi: ['#d3e2f7', '#8d8578', 0.7], env: 0.6, cielo: '#cbd9e2', exp: 1.02, luces: 0 },
  tarde: { sol: '#ffcc8c', fuerza: 4, pos: [-20, 15, 9], hemi: ['#c9d6f2', '#8d725a', 0.68], env: 0.52, cielo: '#e2d2c0', exp: 1.04, luces: 0.12, pinta: [[0, '#4f7fc0'], [0.3, '#a9bfd8'], [0.46, '#ffdca8'], [0.5, '#e0b98a'], [0.56, '#94806c'], [1, '#6f655c']] },
  anochecer: { sol: '#ff9a62', fuerza: 1.7, pos: [-23, 12, 7], hemi: ['#8f9fe0', '#7a5f62', 1.35], env: 0.62, cielo: '#5b628f', exp: 1.24, luces: 1, pinta: [[0, '#1d2b66'], [0.28, '#5a62a8'], [0.44, '#e08a78'], [0.495, '#ffb46a'], [0.53, '#6a5560'], [1, '#3a3440']] },
};

const LEMAS = ['¡DIMISIÓN!', 'MENOS MÍTINES, MÁS CROQUETAS', '¿Y LO MÍO QUÉ?', 'LA CULPA ES DEL OTRO', 'QUE BAJE EL ALQUILER', 'PROMETER NO ES CURRAR', 'SIESTA YA', 'YO SOLO PASABA', 'NI UNOS NI OTROS'];
function pancarta(texto, fondo, w = 1.7, h = 0.95) {
  const t = lienzo(512, Math.round((512 * h) / w), (g, a, b) => {
    g.fillStyle = fondo; g.fillRect(0, 0, a, b);
    g.fillStyle = '#a5141f'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const filas = w > 3 ? [texto] : texto.split(' ').reduce((f, p) => { if (f.length && `${f.at(-1)} ${p}`.length < 12) f[f.length - 1] += ` ${p}`; else f.push(p); return f; }, []);
    const alto = Math.min(b / (filas.length + 0.3), 118);
    g.font = `900 ${alto * 0.86}px Gabarito, sans-serif`;
    filas.forEach((f, k) => g.fillText(f, a / 2, b / 2 + (k - (filas.length - 1) / 2) * alto, a - 40));
  });
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, side: T.DoubleSide, roughness: 0.9 }));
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
  constructor(donde, clave, aspecto, esBot, destino) {
    Object.assign(this, { aspecto, esBot, clave });
    this.gente = new Map();
    this.cuerpos = new Map();
    this.marcas = new Map();
    this.reloj = 0;
    const m = (this.m = LUGARES[clave]);
    const r = (this.r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }));
    donde.append(r.domElement);
    r.toneMapping = T.ACESFilmicToneMapping;
    const H = (this.hora = HORAS[m.hora] ?? HORAS.manana);
    r.toneMappingExposure = H.exp;
    encender(H.luces);
    this.escena = new T.Scene();
    this.escena.background = new T.Color(H.cielo);
    this.escena.fog = new T.Fog(H.cielo, 34, 82);
    this.escena.environment = ambiente(r, H.pinta);
    this.escena.environmentIntensity = H.env;
    this.camara = new T.PerspectiveCamera(34, 1, 1, 110);
    this.mira = new T.Vector3(m.salida[0], 0, m.salida[1]);
    this.escena.add(new T.HemisphereLight(...H.hemi));
    const sol = (this.sol = new T.DirectionalLight(H.sol, H.fuerza));
    sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048);
    Object.assign(sol.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 70 });
    sol.shadow.bias = -0.0008;
    sol.shadow.normalBias = 0.04;
    sol.shadow.radius = 2.6;
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFShadowMap;
    // El acabado fino, solo con ratón y tarjeta que aguante; «vigilar» lo quita si va justo.
    if (matchMedia('(pointer: fine)').matches) this.pulido = new Pulido(r);
    this.escena.add(sol, sol.target);

    this.casas = [];
    Object.assign(this, { palomas: [], coches: [], gotas: [], nubes: [], luces: [], patos: [] });
    if (m.interior) {
      this.vagon = new Vagon(m.interior, destino);
      this.escena.add(this.vagon.grupo);
      this.escena.background.set('#0d1016');
      this.escena.fog = null;
      sol.color.set('#fff3df');
      sol.intensity = 2.4;
      this.escena.environmentIntensity = 0.75;
    } else this.montarBarrio(m, clave);
    this.medir();
  }

  // Piedra más pulida donde más se pisa; de noche, con algo de humedad.
  desgaste(humedo) {
    const t = lienzo(512, 512, (g) => {
      g.fillStyle = humedo ? '#00a000' : '#00dc00';
      g.fillRect(0, 0, 512, 512);
      for (let k = 0; k < 150; k++) { const x = (k * 137) % 512, y = (k * 211) % 512, r = 16 + (k % 9) * 9; const d = g.createRadialGradient(x, y, 2, x, y, r); const v = humedo ? [40, 190][k % 2] : [150, 245][k % 2]; d.addColorStop(0, `rgba(0,${v},0,.5)`); d.addColorStop(1, `rgba(0,${v},0,0)`); g.fillStyle = d; for (const a of [-512, 0, 512]) for (const b of [-512, 0, 512]) { g.save(); g.translate(a, b); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); } }
    }, false);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(3, 3);
    return t;
  }
  // De noche, tres luces de verdad acompañan al jugador en las farolas más cercanas.
  alumbrar() {
    if (!this.focos) return;
    const { x, z } = this.mira;
    const cerca = [...this.farolas].sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z));
    this.focos.forEach((l, k) => { const f = cerca[k]; if (f) l.position.set(f[0], 3.3, f[1] + 0.3); });
  }

  montarBarrio(m, clave) {
    const [x0, z0, x1, z1] = m.limites;
    const tx = new T.CanvasTexture(plano(clave, 32));
    tx.colorSpace = T.SRGBColorSpace;
    tx.anisotropy = 8;
    const suelo = new T.Mesh(new T.PlaneGeometry(x1 - x0, z1 - z0), new T.MeshStandardMaterial({ map: tx, bumpMap: tx, bumpScale: 1.5, roughness: 1, roughnessMap: this.desgaste(m.hora === 'anochecer') }));
    suelo.rotation.x = -Math.PI / 2;
    suelo.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
    suelo.receiveShadow = true;
    this.escena.add(suelo);
    const fuera = caja(240, 0.2, 240, m.acera, 0, -0.16, 0);
    this.escena.add(fuera);
    if (m.mar) this.costa(m);
    // casas de relleno para que el barrio no acabe en el vacío
    // más allá del seto sigue la ciudad: calle, coches aparcados y acera
    const fin = m.mar ? m.arena - 7.5 : x1 + 14;
    const via = lienzo(256, 128, (g) => { g.fillStyle = '#4a4c51'; g.fillRect(0, 0, 256, 128); g.fillStyle = 'rgba(240,238,230,.8)'; g.fillRect(20, 61, 110, 5); g.fillRect(0, 6, 256, 3); g.fillRect(0, 118, 256, 3); for (let k = 0; k < 1500; k++) { g.fillStyle = k % 2 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.07)'; g.fillRect((k * 71.3) % 256, (k * 43.7) % 128, 1.5, 1.5); } });
    via.wrapS = T.RepeatWrapping;
    via.repeat.set(16, 1);
    const calle = new T.Mesh(new T.PlaneGeometry(fin - x0 + 14, 7), new T.MeshStandardMaterial({ map: via, roughness: 0.9 }));
    calle.rotation.x = -Math.PI / 2;
    calle.position.set((x0 - 14 + fin) / 2, 0.0, z1 + 6.2);
    calle.receiveShadow = true;
    this.escena.add(calle);
    const fila = new T.Group();
    ['#f4f1ea', '#7d8890', '#1f2a3c', '#a9322c', '#dfe2e4', '#3d5a80'].forEach((c, k) => { const o = coche(c); o.rotation.y = Math.PI / 2; o.position.set(x0 + 5 + k * 9 + (k % 2) * 2.5, 0, z1 + 3.9); if (o.position.x < fin - 3) fila.add(o); });
    for (let x = x0; x < fin - 2; x += 6.5) fila.add(copa(1.2, '#47803c', x, 1.9, z1 + 11, x + 90), tubo(0.12, 0.16, 1.4, '#6f5842', x, 0.6, z1 + 11));
    this.escena.add(fundir(fila, true));
    const T2 = ['#e6d3b0', '#d8b898', '#ece0c8', '#d3b99c'];
    const relleno = new T.Group();
    for (let x = x0 - 3, k = 0; x < (m.mar ? 4 : x1 + 8); x += 9, k++) if (!m.fondo || x < -22 || x > -1) relleno.add(edificio([x, z0 - 9, x + 8.4, z0 - 1.5, (m.hora === 'mediodia' ? 7 : 10) + (k % 3), T2[k % 4]], k));
    for (let z = z0, k = 0; z < z1; z += 9, k++) for (const x of m.mar ? [x0 - 9] : [x0 - 9, x1 + 1.5]) relleno.add(edificio([x, z, x + 7.5, z + 8.4, 7 + (k % 2), T2[(k + 1) % 4]], k, true));
    for (let x = x0 - 4; x < (m.mar ? m.arena - 7.5 : x1 + 4); x += 1.5) { const s = copa(0.95, x % 2 ? '#3f7a3a' : '#4a8841', x, 0.35, z1 + 1, x + 60); s.scale.y = 0.95; relleno.add(s); }
    this.escena.add(fundir(relleno, true));

    this.casas = m.edificios.map((e, i) => { const g = edificio(e, i); this.escena.add(g); return { g, e, k: 1 }; });
    for (const [t, x, z, w, d, alto] of m.altos ?? []) { const g = fundir(OBJETOS[t]()); g.position.set(x, 0, z); this.escena.add(g); this.casas.push({ g, e: [x - w, z - d, x + w, z + d, alto], k: 1, fina: true }); }
    if (m.fondo) { // el viejo cauce del Turia, hecho jardín
      const cesped = lienzo(256, 256, (g) => { g.fillStyle = '#6f9a4a'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 2600; k++) { g.fillStyle = ['rgba(60,100,35,.35)', 'rgba(160,190,95,.3)'][k % 2]; g.fillRect((k * 97) % 256, (k * 61.7) % 256, 2, 4); } });
      cesped.wrapS = cesped.wrapT = T.RepeatWrapping;
      cesped.repeat.set(5, 6);
      const p = new T.Mesh(new T.PlaneGeometry(36, 24), new T.MeshStandardMaterial({ map: cesped, roughness: 0.95 }));
      p.rotation.x = -Math.PI / 2;
      p.position.set(-4, 0.01, z0 - 13);
      p.receiveShadow = true;
      const verde = new T.Group();
      for (let k = 0; k < 16; k++) { const o = OBJETOS[['pino', 'cipres', 'arbol', 'mimosa'][k % 4]](k); o.position.set(-21 + ((k * 7.3) % 20), 0, z0 - 2.2 - (k % 5) * 1.7); verde.add(o); }
      verde.add(caja(34, 0.04, 1.3, '#d8c8a4', -5, 0.03, z0 - 1), copa(1.2, '#47803c', 7, 1.4, z0 - 3.5, 3), copa(1.4, '#3f7a3a', 9.6, 1.5, z0 - 5, 7), copa(1, '#4f8a44', 3, 1, z0 - 4.6, 5), caja(1.3, 0.04, 22, '#d8c8a4', -9, 0.035, z0 - 12));
      this.escena.add(p, fundir(verde, true));
    }
    for (const [t, x, z] of m.fondo ?? []) { const g = fundir(OBJETOS[t]()); g.position.set(x, 0, z); this.escena.add(g); }
    this.farolas = m.objetos.filter(([t]) => t === 'farola').map(([, x, z]) => [x, z]);
    if (this.hora.luces > 0.5) {
      this.focos = [0, 1, 2].map(() => { const l = new T.PointLight('#ffbe72', 34, 11, 1.6); this.escena.add(l); return l; });
      const halo = lienzo(128, 128, (g) => { const d = g.createRadialGradient(64, 64, 2, 64, 64, 64); d.addColorStop(0, 'rgba(255,205,130,.62)'); d.addColorStop(0.4, 'rgba(255,180,95,.22)'); d.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); });
      const mh = new T.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });
      this.charcos = new T.Group();
      for (const [x, z] of [...this.farolas, ...m.objetos.filter(([t]) => t === 'navidad' || t === 'carlos').map(([, x, z]) => [x, z])]) { const p = new T.Mesh(new T.PlaneGeometry(9, 9), mh); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.07, z); this.charcos.add(p); }
      this.escena.add(this.charcos);
    }
    const cosas = new T.Group();
    m.objetos.forEach(([t, x, z, giro], i) => {
      const o = OBJETOS[t](i);
      o.position.x += x;
      o.position.z += z;
      if (giro) o.rotation.y = Math.PI / 2;
      cosas.add(o);
    });
    const puesto = fundir(cosas, true);
    this.escena.add(puesto);
    this.bombillas = [];
    puesto.traverse((o) => { const q = o.material; if (q?.emissive?.getHex()) { q.userData.brilla ??= q.emissiveIntensity; q.emissiveIntensity = q.userData.brilla; this.bombillas.push(q); } });
    this.vida(m);
    for (const [x, z] of m.metro) {
      const o = fundir(juntar(caja(1.7, 0.03, 1.9, '#0d0f12', 0, 0.02, 0), ...Array.from({ length: 6 }, (_, k) => caja(1.56, 0.05, 0.27, `#${['b8b3a9', '9a968d', '7b7871', '5d5b56', '413f3c', '2a2928'][k]}`, 0, 0.05 - k * 0.001, 0.78 - k * 0.29)), ...[-1, 1].flatMap((q) => [caja(0.16, 0.72, 2.1, '#c9c4ba', q * 0.9, 0.36, 0), caja(0.2, 0.08, 2.16, '#dcd7cc', q * 0.9, 0.75, 0), caja(0.05, 0.05, 2.1, '#8b9197', q * 0.9, 0.98, 0, CHAPA), ...[-0.9, 0, 0.9].map((e) => caja(0.05, 0.24, 0.05, '#8b9197', q * 0.9, 0.88, e, CHAPA))]), caja(1.96, 0.72, 0.16, '#c9c4ba', 0, 0.36, -1), caja(2, 0.08, 0.2, '#dcd7cc', 0, 0.75, -1), tubo(0.05, 0.06, 2.7, '#3a4046', 0.9, 1.35, -1)));
      const l = cartel(m.parada ?? 'METRO', { fondo: '#2f6fd6', tinta: '#ffffff', alto: 0.6 });
      l.position.set(0.85, 2.7, -0.8);
      o.add(l);
      o.position.set(x, 0, z);
      this.escena.add(o);
    }
    for (const [t, x, z] of m.rotulos) {
      const s = cartel(t, { alto: 0.62 });
      s.material.opacity = 0.93;
      s.position.set(x, 3, z + 0.9);
      s.renderOrder = 2;
      this.escena.add(s);
    }
  }

  // Mar, orilla y arena hasta el horizonte; peces, delfines y gente en la playa.
  costa(m) {
    const arena = caja(m.mar - m.arena + 1, 0.05, 240, '#dcc28d', (m.mar + m.arena) / 2 - 0.5, -0.05, 0);
    this.mar = agua('#2f8fae', [16, 40]);
    const mar = new T.Mesh(new T.PlaneGeometry(150, 240), this.mar);
    mar.rotation.x = -Math.PI / 2;
    mar.position.set(m.mar + 75 - 1.2, 0.03, 0);
    mar.receiveShadow = true;
    const espuma = lienzo(64, 512, (g) => {
      for (let y = 0; y < 512; y += 2) { const b = 30 + Math.sin(y * 0.0491) * 9 + Math.sin(y * 0.1227) * 5; const d = g.createLinearGradient(b - 14, 0, b + 26, 0); d.addColorStop(0, 'rgba(255,255,255,0)'); d.addColorStop(0.35, 'rgba(255,255,255,.95)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, y, 64, 2); }
    });
    espuma.wrapT = T.RepeatWrapping;
    espuma.repeat.set(1, 6);
    this.olas = [0, 1, 2].map((k) => {
      const o = new T.Mesh(new T.PlaneGeometry(3.4, 160), new T.MeshBasicMaterial({ map: espuma, transparent: true, depthWrite: false }));
      o.rotation.x = -Math.PI / 2;
      o.position.y = 0.05 + k * 0.004;
      this.escena.add(o);
      return o;
    });
    const vela = OBJETOS.barca(1);
    vela.scale.setScalar(1.5);
    vela.position.y = -0.5;
    this.vela = fundir(vela);
    this.escena.add(arena, mar, this.vela);
    // peces en los tanques
    const pez = (color, r, tiburon) => {
      const c = bola(r, color, 0, 0, 0);
      c.scale.set(0.55, 0.62, tiburon ? 2.2 : 1.5);
      const cola = cono(r * 0.7, r * 1.1, color, 0, 0, -r * (tiburon ? 2.5 : 1.8));
      cola.scale.x = 0.2;
      cola.rotation.x = Math.PI / 2;
      const aleta = cono(r * 0.45, r * 0.9, color, 0, r * 0.75, 0);
      aleta.scale.x = 0.2;
      return fundir(juntar(c, cola, aleta));
    };
    this.peces = m.edificios.filter((e) => e[6] === 'tanque').flatMap(([a, b, c, d]) => Array.from({ length: 9 }, (_, k) => {
      const o = pez(k < 2 ? '#7d8c99' : ['#f2992e', '#f2d13a', '#4a7fd8', '#e8607a'][k % 4], k < 2 ? 0.36 : 0.15, k < 2);
      this.escena.add(o);
      return { o, x: (a + c) / 2, z: (b + d) / 2, rx: (c - a) / 2 - 1.1 - (k % 3) * 0.45, rz: (d - b) / 2 - 1.2 - (k % 4) * 0.5, y: 1.2 + (k % 4) * 0.5, v: (k % 2 ? 1 : -1) * (0.35 + (k % 3) * 0.15), f: k * 1.3 };
    }));
    const pila = m.objetos.find(([t]) => t === 'delfines');
    this.delfines = [0, 1, 2].map((k) => { const o = pez('#6f8698', 0.42, true); this.escena.add(o); return { o, x: pila[1], z: pila[2] - 1.2 + k * 1.2, f: k * 2.1 }; });
  }
  animarCosta(t) {
    this.mar.bumpMap.offset.set(t * 0.02, t * 0.012);
    this.olas.forEach((o, k) => { const u = (t * 0.13 + k / 3) % 1; o.position.x = this.m.mar + 5 - u * 6.6; o.material.opacity = Math.min(1, u * 3) * (1 - u ** 4); });
    this.vela.position.set(44 + Math.sin(t * 0.05) * 5, -0.5 + Math.sin(t) * 0.1, -10 + Math.sin(t * 0.03) * 22);
    this.vela.rotation.z = Math.sin(t * 0.9) * 0.08;
    for (const p of this.peces) { const a = p.f + t * p.v; p.o.position.set(p.x + Math.cos(a) * p.rx, p.y + Math.sin(a * 2 + p.f) * 0.2, p.z + Math.sin(a) * p.rz); p.o.rotation.y = Math.atan2(-Math.sin(a) * p.rx * p.v, Math.cos(a) * p.rz * p.v) + Math.sin(t * 7 + p.f) * 0.12; }
    for (const d of this.delfines) { const a = t * 1.25 + d.f; const s = Math.cos(a) > 0 ? 1 : -1; const u = Math.sin(a); d.o.position.set(d.x + u * 3, 0.15 + Math.max(-0.4, (1 - u * u) * 2.5 - 0.45), d.z); d.o.rotation.set(0, (s * Math.PI) / 2, 0); d.o.rotateX(u * s * 0.95); }
  }

  // Lo que se mueve solo: palomas, tráfico, agua, nubes y luces de Navidad.
  vida(m) {
    this.palomas = [];
    const [sx, sz] = m.salida;
    const fuentes = m.objetos.filter(([t]) => t === 'fuente' || t === 'alcachofa');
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
    const RUTAS = { sol: [], trescantos: [[5.1, 1, 'z', z0, z1], [7.2, -1, 'z', z0, z1]], valencia: [[2.7, 1, 'z', z0, z1]], ministerios: [[8.6, 1, 'z', z0, z1], [13.2, -1, 'z', z0, z1]], atocha: [[3.2, 1, 'x', 9, x1]] }[this.clave];
    this.coches = RUTAS.flatMap(([f, s, eje, a, b], r) => ['#d8344f', '#2f6fd6', '#f4f1ea', '#f0b429'].slice(0, eje === 'z' ? 4 : 2).map((c, k) => {
      const o = fundir(coche(c));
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
    this.patos = m.objetos.filter(([t]) => t === 'patos').flatMap(([, x, z], c) => [0, 1, 2, 3].map((k) => {
      const blanco = (k + c) % 3 === 0;
      const cu = bola(0.2, blanco ? '#f6f4ee' : '#8a7460', 0, 0.12, 0);
      cu.scale.set(0.8, 0.7, 1.35);
      const p = fundir(juntar(cu, bola(0.11, blanco ? '#f6f4ee' : '#1f6b4a', 0, 0.36, 0.2), tubo(0.05, 0.08, 0.2, blanco ? '#f6f4ee' : '#1f6b4a', 0, 0.26, 0.16), caja(0.08, 0.03, 0.12, '#f0a030', 0, 0.34, 0.33), cono(0.08, 0.16, blanco ? '#e6e2d8' : '#6b5848', 0, 0.2, -0.27)));
      this.escena.add(p);
      return { p, x, z, f: k * 1.7 + c, rx: 5.2 - k * 0.8, rz: 2.7 - k * 0.45, v: (k % 2 ? -1 : 1) * (0.16 + k * 0.03) };
    }));
    // guirnaldas de calle a calle
    this.luces = ['#ffd75a', '#ff6b7d', '#8fd8ff'].map((c) => new T.MeshBasicMaterial({ color: c }));
    const TIRAS = { trescantos: [[-25, -6, -12], [-18, -13, 9.5], [-18, -13, 12.5]], valencia: [[12.6, 17.2, -23], [12.6, 17.2, -15], [12.6, 17.2, -7], [12.6, 17.2, 9], [12.6, 17.2, 17]], sol: [[-14, -9, -13], [-14, -9, -25], [-1, 4, -13], [-1, 4, -20], [-1, 4, -27], [14, 19, -13], [14, 19, -22]], ministerios: [[-17, -13, -13]], atocha: [[-15, -10, -13], [-23, -18, 14], [-23, -18, 24]] }[this.clave];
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
    for (const d of this.patos) { const a = d.f + t * d.v; d.p.position.set(d.x + Math.cos(a) * d.rx, 0.2 + Math.sin(t * 2 + d.f) * 0.02, d.z + Math.sin(a) * d.rz); d.p.rotation.y = Math.atan2(-Math.sin(a) * d.rx * d.v, Math.cos(a) * d.rz * d.v); }
    if (this.mar) this.animarCosta(t);
    this.protesta?.children.forEach((g, k) => { g.position.y = Math.abs(Math.sin(t * 4.2 + k * 1.1)) * 0.16; });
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
    if (this.conteo < 90 || this.media < 0.036 || ((this.calidad ?? 2) === 0 && !this.pulido)) return;
    this.conteo = 0;
    if (this.pulido) { this.pulido.soltar(); this.pulido = null; return; }
    this.calidad = (this.calidad ?? 2) - 1;
    if (this.calidad === 1) { this.sol.castShadow = false; this.sol.intensity = 3; } else this.medir();
  }

  medir() {
    const p = this.r.domElement.parentElement;
    const w = p.clientWidth || innerWidth;
    const h = p.clientHeight || innerHeight;
    this.r.setPixelRatio(Math.min(devicePixelRatio, (this.calidad ?? 2) === 0 ? 0.85 : w * h > 900000 ? 1.25 : 1.75));
    this.r.setSize(w, h);
    this.camara.aspect = w / h;
    this.lejos = this.vagon ? (w < h ? 21 : 15.5) : w < h ? 31 : 26;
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
  // Alguien ha cambiado de personaje.
  rehacer(id) { const f = this.gente.get(id); if (f) { this.escena.remove(f.m); this.gente.delete(id); } }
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
    this.escena.fog.color.set(si ? '#0b1026' : this.hora.cielo);
    this.escena.background.set(si ? '#0b1026' : this.hora.cielo);
    this.escena.children.filter((o) => o.isHemisphereLight).forEach((o) => { o.intensity = si ? 0.3 : this.hora.hemi[2]; });
    this.sol.intensity = si ? 0.3 : this.hora.fuerza;
    this.escena.environmentIntensity = si ? 0.12 : this.hora.env;
    encender(si ? 0 : this.hora.luces);
    for (const l of this.focos ?? []) l.visible = !si;
    for (const q of this.bombillas) q.emissiveIntensity = si ? 0 : q.userData.brilla;
    if (this.charcos) this.charcos.visible = !si;
  }
  // La manifestación que corta una calle. Gente anónima y pancartas contra el Gobierno, sea el que sea.
  manifestar(corte) {
    if (this.protesta) { this.escena.remove(this.protesta); this.protesta.traverse((o) => o.geometry?.dispose()); this.protesta = null; }
    if (!corte) return;
    const [, x0, z0, x1, z1] = corte;
    const ancho = x1 - x0 > z1 - z0;
    const grupos = Array.from({ length: 5 }, () => new T.Group());
    const cuantos = 18;
    for (let k = 0; k < cuantos; k++) {
      const p = muneco(aspectoAlAzar(), true);
      const u = ((k % 6) + 0.5) / 6 + (Math.floor(k / 6) % 2) * 0.05;
      const v = (Math.floor(k / 6) + 0.5) / 3;
      p.position.set(ancho ? x0 + u * (x1 - x0) : x0 + v * (x1 - x0), 0, ancho ? z0 + v * (z1 - z0) : z0 + u * (z1 - z0));
      p.rotation.y = (Math.random() - 0.5) * 0.7;
      const alza = p.userData.brazos;
      alza[k % 2].rotation.z = k % 2 ? 2.7 : -2.7;
      p.userData.pestaneo.removeFromParent();
      grupos[k % 5].add(p);
      if (k % 2) continue;
      const lema = LEMAS[(k / 2) % LEMAS.length];
      const c = pancarta(lema, ['#fffaf0', '#ffe27a', '#ffd0d6'][k % 3]);
      c.position.set(p.position.x + 0.45, 2.7 + (k % 3) * 0.28, p.position.z + 0.1);
      grupos[k % 5].add(c, tubo(0.035, 0.035, 1.5, '#a9774a', p.position.x + 0.45, 1.9, p.position.z + 0.05));
    }
    const lona = pancarta('¡GOBIERNO, DIMISIÓN!', '#fffaf0', Math.min(7.5, Math.max(3.6, x1 - x0)), 1);
    lona.position.set((x0 + x1) / 2, 1, z1 - 0.2);
    grupos[0].add(lona);
    this.protesta = juntar(...grupos.map((g) => fundir(g)));
    this.escena.add(this.protesta);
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
    if (this.cine) {
      if (this.cine.cuadro(dt, this.r, (e, c) => this.dibujar(e, c))) return;
      this.cine.soltar();
      this.cine = null;
    }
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
      animar(o, dt, this.reloj, Math.min(1, v / 3));
      if (o.userData.espectro) o.userData.cuerpo.position.y += 0.35 + Math.sin(this.reloj * 2.4) * 0.1;
      if (this.llega > 0 && this.llega < 0.6) o.userData.cuerpo.rotation.z += Math.sin(this.llega * 5.2) * 0.22;
    }
    for (const o of this.marcas.values()) { o.children[1].position.y = 2.7 + Math.sin(this.reloj * 4) * 0.18; o.children[1].rotation.y += dt * 2.5; }
    const q = 1 - Math.exp(-dt * 7);
    this.mira.x += (foco.x - this.mira.x) * q;
    this.mira.z += (foco.z - this.mira.z) * q;
    if (this.vagon) {
      const [a, , b] = this.m.limites;
      const medio = Math.min((b - a) / 2, Math.max(0, (b - a) / 2 + 1.2 - this.lejos * 0.3 * this.camara.aspect));
      const x = Math.max(-medio, Math.min(medio, this.mira.x));
      const zum = this.llega > 0 ? 1 - Math.min(1, this.llega / 4) * 0.18 : 1;
      this.camara.position.set(x, this.lejos * 0.46 * zum, 0.6 + this.lejos * 0.88 * zum);
      this.camara.lookAt(x, 1.15, -0.6);
      if (this.llega !== undefined) this.llega += dt;
      this.vagon.animar(dt, this.reloj, this.llega);
    } else {
      this.camara.position.set(this.mira.x, this.lejos * 0.66, this.mira.z + this.lejos * 0.75);
      this.camara.lookAt(this.mira.x, 0.6, this.mira.z - 1);
    }
    // Los edificios que taparían al jugador se agachan.
    for (const c of this.casas) {
      const [x0, z0, x1, , alto, , tipo] = c.e;
      const h = tipo === 'correos' ? alto + 6 : alto; // cuenta la torre del reloj
      const tapa = z0 > foco.z - 0.5 && z0 < foco.z + 1.5 + h * 1.1 && foco.x > x0 - 4.5 && foco.x < x1 + 4.5;
      c.k += ((tapa ? Math.min(1, 0.9 / alto) : 1) - c.k) * Math.min(1, dt * 8);
      c.g.scale.y = c.k;
      if (c.fina) c.g.visible = c.k > 0.4;
    }
    { const [a, b, c] = this.vagon ? [-4, 24, 9] : this.hora.pos; this.sol.position.set(this.mira.x + a, b, this.mira.z + c); }
    this.alumbrar();
    this.sol.target.position.set(this.mira.x, 0, this.mira.z - 3);
    this.animarVida(dt);
    this.vigilar(dt);
    this.dibujar(this.escena, this.camara);
  }

  dibujar(escena, camara) { if (this.pulido) this.pulido.render(escena, camara, escena === this.escena && !this.vagon ? this.lejos * 1.02 : 0); else { this.r.setRenderTarget(null); this.r.render(escena, camara); } }
  // El tren frena, entra en la estación y abre las puertas.
  llegar() { this.llega = 0.001; }

  // Punto de la pantalla (en píxeles) sobre la cabeza de alguien.
  enPantalla(id, alto = ALTO + 0.22) {
    const f = this.gente.get(id);
    if (!f) return null;
    const v = new T.Vector3(f.m.position.x, alto, f.m.position.z).project(this.camara);
    const c = this.r.domElement;
    return { x: ((v.x + 1) / 2) * c.clientWidth, y: ((1 - v.y) / 2) * c.clientHeight };
  }

  // La víctima ve cómo ha sido. El atacante va encapuchado: el secreto sigue a salvo.
  rodar(arma, id) { this.cine = new Cine(arma, this.aspecto(id), this.escena.environment); return DURA; }

  // Antes de empezar: aquí estáis todos, y esto es lo que eres.
  presentar(gente, yo, gafe) { this.cine = new Presentacion(gente.map((id) => ({ yo: id === yo, aspecto: this.aspecto(id) })), gafe, this.escena.environment); }
  // Y al acabar, la escena de quien ha ganado. Se queda en marcha detrás del resultado.
  terminar(ganan, gente) { this.cine?.soltar(); this.cine = new Final(ganan, gente.map((g) => ({ ...g, aspecto: this.aspecto(g.id) })), this.escena.environment); }
  cortar() { this.cine?.soltar(); this.cine = null; }

  cerrar() {
    this.cine?.soltar();
    this.pulido?.soltar();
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
    this.r.toneMapping = T.ACESFilmicToneMapping;
    this.escena = new T.Scene();
    this.escena.environment = ambiente(this.r);
    this.escena.environmentIntensity = 0.7;
    this.camara = new T.PerspectiveCamera(28, 1, 0.5, 20);
    this.camara.position.set(0, 1.7, 5.1);
    this.camara.lookAt(0, 1.05, 0);
    const sol = new T.DirectionalLight('#ffe9c0', 2.4);
    sol.position.set(-3, 5, 4);
    this.escena.add(new T.HemisphereLight('#fff8ea', '#9a86a0', 1.3), sol, tubo(0.95, 1.05, 0.16, '#c2912f', 0, -0.09, 0), tubo(0.85, 0.85, 0.03, '#0b4f3a', 0, 0.005, 0));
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
      animar(this.m, dt, this.reloj, 0);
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
