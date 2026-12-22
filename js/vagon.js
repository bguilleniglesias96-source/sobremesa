// El vehículo de espera, abierto como una casa de muñecas: metro, Cercanías o autobús.
import * as T from '../vendor/three.min.js';
import { VEHICULOS } from './mapas.js';
import { CHAPA, CRISTAL, bola, caja, ensuciar, fundir, juntar, lienzo, malla, tono, tubo } from './materia.js';
import { letrero } from './barrio.js';

const PINTA = {
  metro: { pared: '#e9edf0', franja: '#2f6fd6', suelo: '#59606b', mota: '#7d8694', asiento: '#2f6fd6', luz: '#eaf3ff', puertas: [-7, 0, 7], barra: '#f0b429' },
  cercanias: { pared: '#f4f4f1', franja: '#c8202f', suelo: '#4a4f58', mota: '#6d7480', asiento: '#7a2f8a', luz: '#fff4e0', puertas: [-7, 0, 7], barra: '#c9ced6' },
  autobus: { pared: '#f1efe8', franja: '#d8344f', suelo: '#555b60', mota: '#7f868c', asiento: '#d8344f', luz: '#fff6e2', puertas: [-2.35, 7], barra: '#f0b429' },
};

function paisaje(tipo) {
  const t = lienzo(2048, 256, (g, w, h) => {
    const az = (k) => Math.abs(Math.sin(k * 127.1) * 43758.5) % 1;
    if (tipo === 'metro') {
      g.fillStyle = '#0d0f15'; g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 64) { g.fillStyle = '#171b24'; g.fillRect(x, 0, 34, h); g.fillStyle = '#20252f'; g.fillRect(x, 0, 4, h); }
      for (let k = 0; k < 4; k++) { g.strokeStyle = ['#2b3240', '#39424f', '#232a36', '#4a3a2a'][k]; g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, 150 + k * 15 + Math.sin((x / w) * Math.PI * 2 * (3 + k)) * 6); g.stroke(); }
      for (let x = 100; x < w; x += 512) { const d = g.createRadialGradient(x, 70, 4, x, 70, 120); d.addColorStop(0, '#fff3c9'); d.addColorStop(0.12, '#e8b85a'); d.addColorStop(1, 'rgba(232,184,90,0)'); g.fillStyle = d; g.fillRect(x - 130, 0, 260, h); }
      return;
    }
    const d = g.createLinearGradient(0, 0, 0, h);
    d.addColorStop(0, '#6fb2e8'); d.addColorStop(0.62, '#d9ecf5'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.85)';
    for (let k = 0; k < 14; k++) { g.beginPath(); g.ellipse(az(k) * w, 30 + az(k + 50) * 60, 50 + az(k + 9) * 50, 9 + az(k + 3) * 8, 0, 0, 7); g.fill(); }
    if (tipo === 'cercanias') { // la sierra al fondo y encinas
      for (const [c, y, a, n] of [['#9db4c9', 120, 34, 2], ['#7f9a8c', 150, 20, 3], ['#b4a668', 182, 8, 5]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) { const q = (x / w) * Math.PI * 2; g.lineTo(x, y + Math.sin(q * n) * a * 0.5 + Math.sin(q * (n * 3 + 1)) * a * 0.3); } g.lineTo(w, h); g.fill(); }
      for (let k = 0; k < 60; k++) { const x = az(k) * w, y = 192 + az(k + 7) * 50; g.fillStyle = ['#4d6b38', '#5f7d42', '#3f5a30'][k % 3]; g.beginPath(); g.ellipse(x, y, 15 + az(k + 2) * 12, 11 + az(k + 4) * 7, 0, 0, 7); g.fill(); g.fillStyle = '#5b4632'; g.fillRect(x - 2, y + 8, 4, 12); }
    } else { // naranjos y el mar
      g.fillStyle = '#3f9fc4'; g.fillRect(0, 140, w, 40);
      g.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 0; k < 90; k++) g.fillRect(az(k) * w, 142 + az(k + 5) * 34, 16, 1.5);
      g.fillStyle = '#c9a26a'; g.fillRect(0, 178, w, h);
      for (let k = 0; k < 46; k++) { const x = (k / 46) * w + 12, y = 204 + (k % 2) * 16; g.fillStyle = k % 3 ? '#3f7a3a' : '#4f8a45'; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); g.fillStyle = '#f28a1c'; for (let q = 0; q < 6; q++) { g.beginPath(); g.arc(x + Math.cos(q * 2.4) * 12, y + Math.sin(q * 2.4) * 11, 2.8, 0, 7); g.fill(); } }
    }
  });
  t.wrapS = T.RepeatWrapping;
  return t;
}

export class Vagon {
  constructor(tipo, destino) {
    this.tipo = tipo;
    const P = (this.P = PINTA[tipo]);
    const [x0, z0, x1, z1] = VEHICULOS[tipo].limites;
    const g = (this.grupo = new T.Group());
    const zf = z0 - 0.55; // pared del fondo
    const L = x1 - x0 + 1;
    const fijo = new T.Group();

    const suelo = lienzo(1024, 256, (c, w, h) => { c.fillStyle = P.suelo; c.fillRect(0, 0, w, h); for (let k = 0; k < 2600; k++) { c.fillStyle = k % 3 ? P.mota : '#2f343c'; c.fillRect((k * 97.3) % w, (k * 53.7) % h, 2, 2); } c.fillStyle = P.franja; c.fillRect(0, h * 0.02, w, 5); c.fillStyle = '#f0b429'; for (const x of P.puertas) for (let k = 0; k < 9; k++) c.fillRect(((x - 0.9 + k * 0.2 - x0 + 0.5) / L) * w, h * 0.06, 6, 15); ensuciar(c, w, h, 50); });
    const piso = new T.Mesh(new T.PlaneGeometry(L, z1 - zf + 0.4), new T.MeshStandardMaterial({ map: suelo, roughness: 0.42, metalness: 0.05 }));
    piso.rotation.x = -Math.PI / 2;
    piso.position.set(0, 0, (zf + z1 + 0.4) / 2);
    piso.receiveShadow = true;
    fijo.add(caja(L + 0.5, 0.5, z1 - zf + 0.9, '#2a2e35', 0, -0.27, (zf + z1 + 0.4) / 2));

    // pared del fondo por tramos: puerta, ventana, puerta…
    const cortes = [x0 - 0.5, ...P.puertas.flatMap((x) => [x - 0.95, x + 0.95]), x1 + 0.5];
    for (let k = 0; k < cortes.length; k += 2) {
      const a = cortes[k], b = cortes[k + 1], w = b - a, m = (a + b) / 2;
      if (w < 0.3) continue;
      fijo.add(caja(w, 1.05, 0.16, P.pared, m, 0.52, zf), caja(w, 0.95, 0.16, P.pared, m, 2.72, zf), caja(w, 0.16, 0.18, P.franja, m, 0.98, zf + 0.01));
      const n = Math.max(1, Math.round(w / 2.4));
      for (let i = 0; i <= n; i++) fijo.add(caja(0.16, 1.3, 0.18, P.pared, a + (i * w) / n, 1.65, zf));
      for (let i = 0; i < n; i++) { const c = a + ((i + 0.5) * w) / n; fijo.add(caja(w / n - 0.16, 1.24, 0.03, '#a9c4d4', c, 1.66, zf, { transparent: true, opacity: 0.16, ...CRISTAL }), caja(w / n - 0.14, 0.05, 0.1, '#33373f', c, 1.07, zf + 0.06), caja(w / n - 0.14, 0.05, 0.1, '#33373f', c, 2.26, zf + 0.06)); }
    }
    fijo.add(caja(L, 0.45, 0.17, P.pared, 0, 2.98, zf), caja(L, 0.09, 0.24, '#d9dde0', 0, 3.4, zf));
    fijo.add(caja(L - 1, 0.05, 0.1, P.luz, 0, 3.32, zf + 0.12, { emissive: P.luz }));
    // extremos y murete de delante
    for (const s of [-1, 1]) {
      const x = s > 0 ? x1 + 0.55 : x0 - 0.55;
      fijo.add(caja(0.16, 3.2, z1 - zf + 0.5, P.pared, x, 1.6, (zf + z1) / 2 + 0.25), caja(0.2, 0.16, z1 - zf + 0.5, P.franja, x, 0.98, (zf + z1) / 2 + 0.25), caja(0.2, 2.2, 1.3, '#39424d', x, 1.1, 0.2), caja(0.22, 1, 0.8, '#7fa2b4', x, 1.6, 0.2, CRISTAL));
    }
    fijo.add(caja(L + 0.4, 0.42, 0.14, tono(P.pared, 0.9), 0, 0.2, z1 + 0.55), caja(L + 0.4, 0.1, 0.18, P.franja, 0, 0.42, z1 + 0.55));

    for (const [t, x, z] of VEHICULOS[tipo].objetos) {
      if (t === 'asientos') for (const q of [-0.9, 0, 0.9]) {
        const res = caja(0.74, 0.78, 0.13, P.asiento, x + q, 0.98, z - 0.42);
        res.rotation.x = -0.12;
        fijo.add(caja(0.76, 0.13, 0.62, P.asiento, x + q, 0.5, z), res, caja(0.6, 0.05, 0.5, tono(P.asiento, 1.35), x + q, 0.57, z), caja(0.1, 0.45, 0.4, '#6d747c', x + q, 0.24, z, CHAPA), bola(0.07, P.barra, x + q - 0.36, 1.42, z - 0.45), bola(0.07, P.barra, x + q + 0.36, 1.42, z - 0.45));
      }
      if (t === 'barra') { fijo.add(tubo(0.045, 0.045, 3, P.barra, x, 1.5, z, CHAPA), tubo(0.1, 0.12, 0.08, '#8b9098', x, 0.04, z, CHAPA)); }
    }
    const larga = tubo(0.03, 0.03, L - 1.4, P.barra, 0, 2.62, -1.4, CHAPA);
    larga.rotation.z = Math.PI / 2;
    fijo.add(larga);
    this.asas = Array.from({ length: Math.floor((L - 3) / 1.5) }, (_, k) => { const a = juntar(caja(0.05, 0.3, 0.02, '#33373f', 0, -0.15, 0), malla(new T.TorusGeometry(0.1, 0.022, 6, 16), '#f1efe9', 0, -0.38, 0)); a.position.set(x0 + 1.4 + k * 1.5, 2.62, -1.4); const f = fundir(a); const h = juntar(); h.position.copy(a.position); f.children.forEach((c) => c.geometry.translate(-a.position.x, -a.position.y, -a.position.z)); h.add(...f.children); g.add(h); return h; });
    // plano de la línea y anuncios
    const linea = { metro: ['Pinar', 'Chamartín', 'Cuatro Caminos', 'Sol', 'Atocha', 'Portazgo'], cercanias: ['Atocha', 'Sol', 'Chamartín', 'Cantoblanco', 'Tres Cantos', 'Colmenar'], autobus: ['Estació', 'Mestalla', 'El Port', 'Oceanogràfic', 'Malvarrosa'] }[tipo];
    const mapa = lienzo(1024, 128, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 1024, 128); c.fillStyle = P.franja; c.fillRect(50, 58, 924, 12); c.textAlign = 'center'; linea.forEach((n, k) => { const x = 60 + (k * 900) / (linea.length - 1); c.fillStyle = '#fff'; c.strokeStyle = P.franja; c.lineWidth = 7; c.beginPath(); c.arc(x, 64, 13, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#23242c'; c.font = '800 25px Gabarito, sans-serif'; c.fillText(n, Math.min(940, Math.max(84, x)), k % 2 ? 110 : 34); }); });
    const cuadro = new T.Mesh(new T.PlaneGeometry(4.2, 0.52), new T.MeshStandardMaterial({ map: mapa, roughness: 0.5 }));
    cuadro.position.set(P.puertas[0] + 3.4, 2.62, zf + 0.09);
    fijo.add(cuadro, letrero('NO ES MALA SUERTE, ES EL GAFE', 2.4, 0.5, '#f0b429', '#2a1d14', P.puertas.at(-1) - 2.9, 2.62, zf + 0.09), letrero('DEJEN SALIR ANTES DE ENTRAR', 2, 0.34, '#2f9e5b', '#ffffff', P.puertas.at(-1) + 2.5, 2.62, zf + 0.09));
    if (tipo === 'autobus') { // puesto del conductor
      const v = malla(new T.TorusGeometry(0.33, 0.04, 8, 24), '#1c1d21', x1 - 0.1, 1.05, 2.4);
      v.rotation.y = Math.PI / 2 - 0.4;
      fijo.add(v, caja(0.8, 0.9, 1.7, '#33373f', x1 + 0.2, 0.45, 2.4), caja(0.5, 0.08, 0.5, '#23242a', x1 - 0.9, 0.55, 2.5));
    }

    // cartel luminoso con el destino
    this.cartel = lienzo(1024, 96, () => {});
    const led = new T.Mesh(new T.PlaneGeometry(5.4, 0.5), new T.MeshBasicMaterial({ map: this.cartel }));
    led.position.set(0, 2.98, zf + 0.14);
    fijo.add(caja(5.6, 0.62, 0.16, '#14161b', 0, 2.98, zf + 0.04));
    g.add(piso, fundir(fijo), led);
    this.rotular(destino);

    // puertas correderas
    this.puertas = P.puertas.flatMap((x) => [-1, 1].map((s) => {
      const p = fundir(juntar(caja(0.94, 2.6, 0.08, tono(P.franja, 1.05), 0, 1.3, 0), caja(0.62, 1.3, 0.1, '#7fa2b4', 0, 1.62, 0, CRISTAL), caja(0.05, 2.5, 0.12, '#1c1d21', -s * 0.46, 1.27, 0)));
      const h = juntar(p);
      h.position.set(x + s * 0.475, 0, zf - 0.02);
      h.userData = { x: h.position.x, s };
      g.add(h);
      return h;
    }));

    // el mundo que pasa por las ventanas
    this.fuera = paisaje(tipo);
    const fondo = new T.Mesh(new T.PlaneGeometry(46, 6.4), new T.MeshBasicMaterial({ map: this.fuera, fog: false }));
    fondo.position.set(0, 1.7, zf - 3.2);
    this.fuera.repeat.set(1.45, 1);
    g.add(fondo);
    this.rayas = Array.from({ length: 6 }, (_, k) => { const m = tipo === 'metro' ? caja(1.6, 0.05, 0.05, '#ffe6a8', 0, 0.8 + (k % 3) * 0.55, zf - 1.2, { emissive: '#ffcf6a' }) : tubo(0.07, 0.09, 6, '#6d747c', 0, 1.6, zf - 1.2); m.position.x = -20 + k * 7; g.add(m); return m; });
    // la estación de destino, que entra cuando frena
    this.anden = fundir(juntar(caja(44, 0.4, 3, '#c9c3b8', 0, -0.25, zf - 1.75), caja(44, 0.06, 0.4, '#f0b429', 0, -0.02, zf - 0.5), caja(44, 5, 0.2, tipo === 'metro' ? '#cfc8b6' : '#b9b09f', 0, 2.2, zf - 2.9), caja(44, 0.5, 0.24, P.franja, 0, 2.95, zf - 2.85), ...[-13, -6.8, 0, 6.8, 13].map((x) => letrero((destino ?? '').toUpperCase(), 4.4, 0.95, '#ffffff', '#1d2a55', x, 1.2, zf - 2.76))));
    this.anden.visible = false;
    g.add(this.anden);
    this.luz = new T.PointLight('#fff1cf', 0, 14, 1.4);
    this.luz.position.set(P.puertas[1] ?? 0, 1.8, zf - 0.7);
    g.add(this.luz);
    this.v = 1;
    this.recorrido = 0;
  }

  rotular(destino) {
    if (destino === this.destino) return;
    this.destino = destino;
    const c = this.cartel.image;
    const g = c.getContext('2d');
    g.fillStyle = '#0c0e12'; g.fillRect(0, 0, 1024, 96);
    g.fillStyle = '#ffb02e'; g.font = '800 62px Gabarito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(`PRÓXIMA PARADA: ${String(destino).toUpperCase()}`, 512, 52, 980);
    g.fillStyle = 'rgba(12,14,18,.55)';
    for (let x = 0; x < 1024; x += 5) g.fillRect(x, 0, 1.6, 96);
    for (let y = 0; y < 96; y += 5) g.fillRect(0, y, 1024, 1.6);
    this.cartel.needsUpdate = true;
  }

  // «llega»: segundos desde que empieza a frenar; undefined mientras viaja
  animar(dt, t, llega) {
    const s = (a, b) => { const u = Math.min(1, Math.max(0, (llega - a) / (b - a))); return u * u * (3 - 2 * u); };
    this.v = llega === undefined ? 1 : 1 - s(0, 1.7);
    this.recorrido += dt * this.v;
    this.fuera.offset.x = this.recorrido * (this.tipo === 'metro' ? 0.34 : 0.09);
    for (const r of this.rayas) { r.position.x -= dt * this.v * 26; if (r.position.x < -23) r.position.x += 46; r.visible = this.v > 0.12; }
    this.asas.forEach((a, k) => { a.rotation.z = Math.sin(t * 3.1 + k * 0.5) * 0.1 * this.v + (llega !== undefined ? Math.sin(Math.min(3, llega) * 5) * 0.28 * Math.exp(-llega) : 0); });
    this.grupo.position.y = this.v * (Math.sin(t * 17) * 0.006 + Math.sin(t * 5.3) * 0.008);
    if (llega !== undefined) {
      this.anden.visible = true;
      this.anden.position.x = 32 * (1 - s(0.2, 1.7));
      const abre = s(1.9, 2.5);
      this.puertas.forEach((p) => { p.position.x = p.userData.x + p.userData.s * abre * 0.86; });
      this.luz.intensity = abre * 20;
    }
  }
}
