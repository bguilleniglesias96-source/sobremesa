// Lo que se ve: un tapete que se hunde bajo el peso de cada estrella, sus estelas y sus dobles.
import * as T from '../../vendor/three.min.js';

export const COLORES = ['#ffc94d', '#ff4f6e', '#5ccbff'];
const HONDO = 0.55; // cuánto se hunde el tapete
const BLANDO = 0.3;

const POZO = `
uniform vec3 uC[3];
float pozo(vec2 p){ float y=0.; for(int i=0;i<3;i++){ vec2 d=p-uC[i].xy; y-=${HONDO}*uC[i].z/sqrt(dot(d,d)+${BLANDO * BLANDO}); } return max(y,-2.4); }`;

const halo = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,.85)'); r.addColorStop(0.25, 'rgba(255,255,255,.32)'); r.addColorStop(0.6, 'rgba(255,255,255,.07)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(c);
};

// Cinta que sigue el tapete. Sirve para estelas, órbitas previstas y flechas.
class Cinta {
  constructor(escena, uC, color, { ancho = 0.035, max = 520, fuerza = 1, rayas = 0 } = {}) {
    this.max = max; this.ancho = ancho; this.rayas = rayas; this.puntos = [];
    const g = this.g = new T.BufferGeometry();
    this.pos = new Float32Array(max * 6); this.a = new Float32Array(max * 2);
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3).setUsage(35048));
    g.setAttribute('a', new T.BufferAttribute(this.a, 1).setUsage(35048));
    const idx = [];
    for (let i = 0; i < max - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setIndex(idx);
    this.malla = new T.Mesh(g, new T.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, blending: T.AdditiveBlending,
      uniforms: { uC, uColor: { value: new T.Color(color) }, uF: { value: fuerza } },
      vertexShader: `${POZO} attribute float a; varying float vA; void main(){ vA=a; gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x,pozo(position.xz)+.05,position.z,1.); }`,
      fragmentShader: `uniform vec3 uColor; uniform float uF; varying float vA; void main(){ gl_FragColor=vec4(uColor,vA*uF); }`,
    }));
    this.malla.frustumCulled = false; this.malla.renderOrder = 2;
    escena.add(this.malla);
  }
  poner(puntos, desvanece = false) { this.puntos = puntos.slice(-this.max); this.desvanece = desvanece; this.dibujar(1); }
  sumar(x, y) {
    this.desvanece = true;
    this.puntos.push([x, y]);
    if (this.puntos.length > this.max) this.puntos.shift();
  }
  vaciar() { this.puntos = []; this.g.setDrawRange(0, 0); }
  dibujar(escala) {
    const p = this.puntos, n = p.length;
    if (n < 2) { this.g.setDrawRange(0, 0); return; }
    for (let i = 0; i < n; i++) {
      const [x, y] = p[i], q = p[Math.min(i + 1, n - 1)], o = p[Math.max(i - 1, 0)];
      let dx = q[0] - o[0], dy = q[1] - o[1];
      const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const k = this.desvanece ? i / (n - 1) : 1;
      const w = this.ancho * escala * (this.desvanece ? 0.25 + 0.75 * k : 1);
      this.pos.set([x - dy * w, 0, y + dx * w, x + dy * w, 0, y - dx * w], i * 6);
      this.a[i * 2] = this.a[i * 2 + 1] = this.desvanece ? k * k : this.rayas && (i >> 1) % 2 ? 0 : 0.9;
    }
    this.g.attributes.position.needsUpdate = true; this.g.attributes.a.needsUpdate = true;
    this.g.setDrawRange(0, (n - 1) * 6);
  }
}

// Puntos redondos que siempre miran a la cámara.
class Puntos {
  constructor(escena, colores, tam, fuerza) {
    const n = colores.length, g = this.g = new T.BufferGeometry(), idx = [];
    this.pos = new Float32Array(n * 12);
    const esq = new Float32Array(n * 8), col = new Float32Array(n * 12);
    for (let i = 0; i < n; i++) {
      esq.set([-1, -1, 1, -1, 1, 1, -1, 1], i * 8);
      for (let k = 0; k < 4; k++) new T.Color(colores[i]).toArray(col, i * 12 + k * 3);
      idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    }
    g.setIndex(idx);
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3).setUsage(35048));
    g.setAttribute('esq', new T.BufferAttribute(esq, 2)); g.setAttribute('col', new T.BufferAttribute(col, 3));
    this.malla = new T.Mesh(g, new T.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending,
      uniforms: { uTam: { value: tam }, uF: { value: fuerza } },
      vertexShader: 'attribute vec2 esq; attribute vec3 col; uniform float uTam; varying vec2 vE; varying vec3 vC; void main(){ vE=esq; vC=col; vec4 q=modelViewMatrix*vec4(position,1.); q.xy+=esq*uTam; gl_Position=projectionMatrix*q; }',
      fragmentShader: 'uniform float uF; varying vec2 vE; varying vec3 vC; void main(){ float d=dot(vE,vE); if(d>1.) discard; gl_FragColor=vec4(vC,(1.-d*d)*uF); }',
    }));
    this.malla.frustumCulled = false;
    escena.add(this.malla);
  }
  poner(i, x, y, z) { for (let k = 0; k < 4; k++) this.pos.set([x, y, z], i * 12 + k * 3); }
  listo() { this.g.attributes.position.needsUpdate = true; }
}

export class Escena {
  constructor(caja) {
    this.caja = caja;
    const r = this.r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.setClearColor('#07090c');
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    r.domElement.setAttribute('aria-hidden', 'true');
    caja.append(r.domElement);
    this.escena = new T.Scene();
    this.cam = new T.PerspectiveCamera(42, 1, 0.1, 200);
    this.giro = 0; this.alto = 0.92; this.radio = 2.5;
    this.uC = { value: [0, 1, 2].map(() => new T.Vector3(0, 0, 0)) };
    this.masas = [0, 0, 0];
    this.crearTapete(); this.crearCielo();
    const tex = halo();
    const bola = (color, doble) => {
      const g = new T.Group();
      const m = new T.Mesh(new T.SphereGeometry(1, 40, 28), new T.ShaderMaterial({
        transparent: doble, uniforms: { uColor: { value: new T.Color(color) }, uT: { value: 0 }, uD: { value: doble ? 1 : 0 } },
        vertexShader: 'varying vec3 vN,vP,vV; void main(){ vP=position; vN=normalize(normalMatrix*normal); vec4 q=modelViewMatrix*vec4(position,1.); vV=normalize(-q.xyz); gl_Position=projectionMatrix*q; }',
        fragmentShader: `uniform vec3 uColor; uniform float uT,uD; varying vec3 vN,vP,vV;
          float o(vec3 p){ return sin(p.x*5.+uT+sin(p.y*4.-uT*.7))*sin(p.y*6.-uT*.5+sin(p.z*5.))*sin(p.z*5.5+uT*.6); }
          void main(){ float f=max(dot(vN,vV),0.); float n=o(vP)+.5*o(vP*2.1);
            vec3 c=mix(uColor*.62,uColor*1.15,smoothstep(-.5,.7,n)); c=mix(c,vec3(1.,.98,.92),pow(f,3.)*.62); c+=uColor*pow(1.-f,2.)*.5;
            gl_FragColor=uD>.5?vec4(mix(uColor,vec3(1.),.35),.25+.75*pow(1.-f,1.5)):vec4(c,1.); }`,
      }));
      const h = new T.Sprite(new T.SpriteMaterial({ map: tex, color, blending: T.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, opacity: doble ? 0.25 : 0.8 }));
      h.scale.setScalar(doble ? 4 : 7);
      m.renderOrder = 4; h.renderOrder = 3;
      g.add(m, h); g.bolita = m; g.visible = false;
      this.escena.add(g);
      return g;
    };
    this.bolas = COLORES.map((c) => bola(c, false));
    this.dobles = COLORES.map((c) => bola(c, true));
    this.estelas = COLORES.map((c) => new Cinta(this.escena, this.uC, c));
    this.estelasDobles = COLORES.map((c) => new Cinta(this.escena, this.uC, new T.Color(c).lerp(new T.Color('#fff'), 0.55), { ancho: 0.016, fuerza: 0.75 }));
    this.futuro = [0, 1].map(() => new Cinta(this.escena, this.uC, '#fff4d0', { ancho: 0.02, max: 260, rayas: 1 }));
    this.flechas = COLORES.map((c) => {
      const v = new Cinta(this.escena, this.uC, c, { ancho: 0.03, max: 12 });
      const punta = new T.Mesh(new T.ConeGeometry(0.1, 0.26, 16), new T.MeshBasicMaterial({ color: c, depthTest: false, transparent: true }));
      punta.renderOrder = 5; punta.visible = false; this.escena.add(punta);
      v.punta = punta;
      return v;
    });
    // Enjambre: tres puntos de color por cada mundo posible.
    this.nube = new Puntos(this.escena, Array.from({ length: 180 }, (_, i) => COLORES[i % 3]), 0.05, 0.75);
    this.nube.malla.visible = false; this.nube.malla.renderOrder = 4;
    new ResizeObserver(() => this.medir()).observe(caja);
    this.medir();
    this.girar();
  }

  crearTapete() {
    this.tapete = new T.Mesh(new T.PlaneGeometry(2, 2, 170, 170).rotateX(-Math.PI / 2), new T.ShaderMaterial({
      transparent: true, uniforms: { uC: this.uC, uCol: { value: COLORES.map((c) => new T.Color(c)) }, uPaso: { value: 0.5 } },
      vertexShader: `${POZO} varying vec2 vP,vL; varying float vY; void main(){ vL=position.xz; vec4 p=modelMatrix*vec4(position,1.); vP=p.xz; vY=pozo(p.xz); p.y=vY; gl_Position=projectionMatrix*viewMatrix*p; }`,
      fragmentShader: `uniform vec3 uC[3]; uniform vec3 uCol[3]; uniform float uPaso; varying vec2 vP,vL; varying float vY;
        float malla(float e){ vec2 g=vP/e; vec2 w=fwidth(g)*1.25; vec2 l=abs(fract(g-.5)-.5)/w; return 1.-min(min(l.x,l.y),1.); }
        void main(){ vec3 c=mix(vec3(.018,.15,.105),vec3(.006,.05,.045),smoothstep(0.,-1.8,vY));
          vec3 luz=vec3(0.); for(int i=0;i<3;i++){ vec2 d=vP-uC[i].xy; luz+=uCol[i]*min(uC[i].z*4.,1.)*(.42*exp(-dot(d,d)*2.6)+.10/(1.+dot(d,d)*1.4)); }
          c+=luz*.8; float g=max(malla(uPaso)*.34,malla(uPaso*4.)*.62);
          c+=(vec3(.80,.60,.24)+luz)*g*.75; float f=1.-smoothstep(.55,1.,length(vL)); gl_FragColor=vec4(c,f); }`,
    }));
    this.tapete.frustumCulled = false; this.tapete.renderOrder = 1;
    this.escena.add(this.tapete);
  }

  crearCielo() {
    const cielo = new Puntos(this.escena, Array(700).fill('#d9cfb8'), 0.13, 0.6);
    for (let i = 0; i < 700; i++) {
      const a = Math.random() * 6.283, z = Math.random() * 1.8 - 1, k = Math.sqrt(Math.max(0, 1 - z * z));
      cielo.poner(i, 90 * k * Math.cos(a), 90 * z, 90 * k * Math.sin(a));
    }
    cielo.listo();
  }

  medir() {
    const { clientWidth: w, clientHeight: h } = this.caja;
    if (!w || !h) return;
    this.r.setSize(w, h);
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
  }

  // Sube la imagen una parte del alto, para dejar sitio al texto de la portada.
  subir(k) {
    if (k === this.subida) return;
    this.subida = k;
    const { clientWidth: w, clientHeight: h } = this.caja;
    if (k) this.cam.setViewOffset(w, h, 0, h * k, w, h); else this.cam.clearViewOffset();
  }

  // Arrastrar gira la cámara, salvo que el laboratorio agarre antes una estrella.
  girar() {
    const el = this.caja; let de = null;
    el.addEventListener('pointerdown', (e) => {
      const p = this.suelo(e);
      de = { x: e.clientX, y: e.clientY, mio: this.agarrar?.(e, p) };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!de) return;
      if (de.mio) { this.mover?.(this.suelo(e)); return; }
      this.giro -= (e.clientX - de.x) * 0.006;
      this.alto = Math.min(1.5, Math.max(0.35, this.alto + (e.clientY - de.y) * 0.004));
      de.x = e.clientX; de.y = e.clientY;
    });
    const fin = () => { if (de?.mio) this.soltar?.(); de = null; };
    el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin);
  }
  suelo(e) {
    const b = this.caja.getBoundingClientRect();
    const o = this.cam.position;
    const v = new T.Vector3(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2, 0.5).unproject(this.cam).sub(o);
    const k = (-0.5 - o.y) / v.y; // corte con el plano medio del tapete
    return k > 0 ? { x: o.x + v.x * k, y: o.z + v.z * k } : null;
  }

  altura(x, y) {
    let h = 0;
    for (const c of this.uC.value) h -= HONDO * c.z / Math.sqrt((x - c.x) ** 2 + (y - c.y) ** 2 + BLANDO * BLANDO);
    return Math.max(h, -2.4);
  }

  limpiar() {
    [...this.estelas, ...this.estelasDobles, ...this.futuro].forEach((c) => c.vaciar());
    this.verFlechas(null);
    this.nube.malla.visible = false;
  }
  apuntar(s, doble = false) {
    const cintas = doble ? this.estelasDobles : this.estelas;
    s.c.forEach((b, i) => cintas[i].sumar(b.x, b.y));
  }
  verFlechas(s, escala = 1) {
    this.flechas.forEach((f, i) => {
      const b = s?.c[i];
      f.punta.visible = !!b;
      if (!b) { f.vaciar(); return; }
      const fx = b.x + b.vx * escala, fy = b.y + b.vy * escala;
      f.poner(Array.from({ length: 12 }, (_, k) => [b.x + (fx - b.x) * k / 11, b.y + (fy - b.y) * k / 11]));
      f.punta.position.set(fx, this.altura(fx, fy) + 0.06, fy);
      f.punta.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(b.vx, 0, b.vy).normalize());
      f.punta.scale.setScalar(this.radio / 2.5);
    });
  }
  verNube(mundos) {
    mundos.forEach((s, k) => s.c.forEach((b, i) => this.nube.poner(k * 3 + i, b.x, this.altura(b.x, b.y) + 0.12, b.y)));
    this.nube.listo();
    this.nube.malla.material.uniforms.uTam.value = 0.02 * this.radio;
    this.nube.malla.visible = true;
  }

  pintar({ mundo, doble, minimo = 1.7, maximo = 4.6, oculto = false }, dt, t) {
    // La cámara se abre para que quepan todas, hasta un límite.
    let r = minimo;
    for (const b of [...mundo.c, ...(doble?.c ?? [])]) r = Math.max(r, Math.hypot(b.x, b.y) * 1.12);
    this.radio += (Math.min(r, maximo) - this.radio) * Math.min(1, dt * 1.6);
    const R = this.radio, media = Math.tan((this.cam.fov * Math.PI) / 360);
    const d = Math.max(R / (media * this.cam.aspect), (R * 0.82) / media) + R * 0.35;
    this.cam.position.set(Math.sin(this.giro) * Math.cos(this.alto) * d, Math.sin(this.alto) * d - 0.4, Math.cos(this.giro) * Math.cos(this.alto) * d);
    this.cam.lookAt(0, -0.4, 0);

    for (let i = 0; i < 3; i++) {
      const b = mundo.c[i];
      // la masa entra poco a poco para que el tapete no dé un salto
      this.masas[i] += ((b && !oculto ? b.m : 0) - this.masas[i]) * Math.min(1, dt * 5);
      if (b) this.uC.value[i].set(b.x, b.y, this.masas[i]); else this.uC.value[i].z = this.masas[i];
    }
    this.tapete.scale.setScalar(Math.max(R * 3.4, 8));
    const poner = (g, b, esDoble) => {
      g.visible = !!b && !oculto;
      if (!g.visible) return;
      const k = (0.09 + 0.1 * Math.cbrt(b.m)) * (0.55 + R * 0.2) * (esDoble ? 0.72 : 1);
      g.scale.setScalar(k);
      g.position.set(b.x, this.altura(b.x, b.y) + k * 0.9, b.y);
      g.bolita.material.uniforms.uT.value = t * 1.3;
    };
    for (const { punta } of this.flechas) if (punta.visible) punta.position.y = this.altura(punta.position.x, punta.position.z) + 0.06;
    this.bolas.forEach((g, i) => poner(g, mundo.c[i], false));
    this.dobles.forEach((g, i) => poner(g, doble?.c[i], true));
    [...this.estelas, ...this.estelasDobles].forEach((c) => c.dibujar(0.5 + R * 0.2));
    this.r.render(this.escena, this.cam);
  }
}
