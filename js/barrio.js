// Calles, edificios y objetos de cada barrio.
import * as T from '../vendor/three.min.js';
import { LUGARES } from './mapas.js';
import { CHAPA, CRISTAL, agua, bola, caja, cono, copa, ensuciar, fundir, juntar, lienzo, malla, tono, tubo } from './materia.js';

// --- Plano del suelo: sirve para el 3D y para el minimapa ---
export function plano(clave, escala) {
  const m = LUGARES[clave];
  const [x0, z0, x1, z1] = m.limites;
  const c = document.createElement('canvas');
  c.width = (x1 - x0) * escala;
  c.height = (z1 - z0) * escala;
  const g = c.getContext('2d');
  g.scale(escala, escala);
  g.translate(-x0, -z0);
  const fino = escala > 12;
  g.fillStyle = m.suelo;
  g.fillRect(x0, z0, x1 - x0, z1 - z0);
  // losas de granito a matajunta, cada una de su tono
  const azar = (x, z) => Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;
  if (fino) for (let z = z0, f = 0; z < z1; z += 0.6, f++) for (let x = x0 - (f % 2) * 0.55; x < x1; x += 1.1) {
    const a = azar(x, z);
    g.fillStyle = a > 0.5 ? `rgba(255,255,255,${(a - 0.5) * 0.4})` : `rgba(70,45,25,${(0.5 - a) * 0.3})`;
    g.fillRect(x, z, 1.1, 0.6);
    g.fillStyle = 'rgba(50,32,18,.34)';
    g.fillRect(x, z, 1.1, 0.035);
    g.fillRect(x, z, 0.035, 0.6);
    g.fillStyle = 'rgba(255,255,255,.2)';
    g.fillRect(x + 0.035, z + 0.035, 1.06, 0.03);
  }
  const calzada = (x, z, w, h) => {
    if (fino) { g.fillStyle = '#b9b2a6'; g.fillRect(x - 0.28, z - 0.28, w + 0.56, h + 0.56); g.fillStyle = 'rgba(40,30,25,.45)'; g.fillRect(x - 0.06, z - 0.06, w + 0.12, h + 0.12); }
    g.fillStyle = '#54575e';
    g.fillRect(x, z, w, h);
    if (!fino) return;
    const largo = w > h;
    for (const u of [0.2, 0.32, 0.68, 0.8]) { // rodadas
      g.fillStyle = 'rgba(20,20,25,.16)';
      largo ? g.fillRect(x, z + h * u - 0.16, w, 0.32) : g.fillRect(x + w * u - 0.16, z, 0.32, h);
    }
    for (let k = 0; k < (w * h) / 26; k++) { // parches y tapas de alcantarilla
      const px = x + 0.7 + azar(k, w) * (w - 1.8), pz = z + 0.7 + azar(h, k) * (h - 1.8);
      if (k % 3) { g.fillStyle = `rgba(${k % 2 ? '30,30,34' : '150,150,155'},.16)`; g.fillRect(px, pz, 0.5 + azar(k, 3) * 1.5, 0.4 + azar(k, 5)); } else {
        g.fillStyle = '#3b3d42'; g.beginPath(); g.arc(px, pz, 0.36, 0, 7); g.fill();
        g.strokeStyle = '#74777d'; g.lineWidth = 0.05; g.beginPath(); g.arc(px, pz, 0.28, 0, 7); g.moveTo(px - 0.2, pz); g.lineTo(px + 0.2, pz); g.moveTo(px, pz - 0.2); g.lineTo(px, pz + 0.2); g.stroke();
      }
    }
  };
  const hierba = (x, z, w, h) => {
    g.fillStyle = '#7d9c58';
    g.fillRect(x, z, w, h);
    if (fino) for (let k = 0; k < w * h * 26; k++) { g.fillStyle = ['rgba(60,92,38,.5)', 'rgba(150,178,96,.45)', 'rgba(96,128,60,.5)'][k % 3]; g.fillRect(x + azar(k, 1) * (w - 0.1), z + azar(2, k) * (h - 0.2), 0.05, 0.2); }
  };
  const rayas = (x, z, w, h, n, vertical) => {
    g.fillStyle = '#f4f1e8';
    for (let i = 0; i < n; i++) vertical ? g.fillRect(x + (i * w) / n, z, w / n / 2, h) : g.fillRect(x, z + (i * h) / n, w, h / n / 2);
  };
  if (clave === 'sol') { calzada(26, -4.6, 10, 4); calzada(26, 5, 10, 3.4); }
  if (clave === 'ministerios') {
    calzada(6.5, -36, 8.5, 66);
    calzada(-30, -8.6, 36, 3.6);
    calzada(15, -8.2, 19, 4);
    g.fillStyle = '#f4f1e8';
    for (let z = -35; z < 30; z += 3) g.fillRect(10.6, z, 0.25, 1.6);
    rayas(6.5, -10.5, 8.5, 1.8, 8, true);
    rayas(6.5, 18, 8.5, 1.8, 8, true);
    g.fillStyle = m.suelo;
    g.beginPath(); g.arc(9, 24, 4.6, 0, 7); g.fill();
    hierba(-19.5, 2.2, 17, 11.2);
    g.fillStyle = '#d9ccae';
    g.fillRect(-19.5, 6.8, 17, 2.4); g.fillRect(-7, 2.2, 1.6, 11.2);
  }
  if (clave === 'atocha') {
    g.fillStyle = '#54575e';
    g.beginPath(); g.arc(0, 0, 7.6, 0, 7); g.fill();
    calzada(-36, 2.2, 32, 3); calzada(3, -0.6, 31, 5); calzada(-1.5, -30, 6.5, 26); calzada(-6.5, 6, 4.5, 27); calzada(-22, 6, 3.4, 27);
    g.fillStyle = m.suelo;
    g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill();
    hierba(8, -30, 26, 7.4);
    g.fillStyle = '#d9ccae';
    g.fillRect(8, -24, 26, 1.4); g.fillRect(20, -30, 5.5, 7.4);
    g.fillStyle = '#c9a98f';
    g.fillRect(3, 11, 25, 21);
    rayas(-1.5, -9.6, 6.5, 1.6, 6, true);
  }
  if (clave === 'valencia') {
    calzada(1, -28, 3.4, 52);
    for (let z = -27; z < 24; z += 3) { g.fillStyle = '#f4f1e8'; g.fillRect(2.6, z, 0.2, 1.4); }
    rayas(1, 3.6, 3.4, 1.8, 5, true); rayas(1, -12.4, 3.4, 1.8, 5, true);
    // paseo de baldosa ondulada
    g.fillStyle = '#e8d8bd';
    g.fillRect(11, z0, 7, z1 - z0);
    if (fino) for (let z = z0; z < z1; z += 1.1) {
      g.strokeStyle = 'rgba(176,96,72,.62)'; g.lineWidth = 0.34; g.beginPath();
      for (let x = 11; x <= 18; x += 0.2) g.lineTo(x, z + Math.sin(x * 1.8) * 0.26);
      g.stroke();
    }
    // arena seca, arena mojada y espuma
    const d = g.createLinearGradient(18, 0, m.mar + 1, 0);
    [[0, '#ecd6a4'], [0.72, '#e6cc97'], [0.86, '#c6a873'], [0.95, '#a98f66'], [1, '#6fb5b8']].forEach(([k, q]) => d.addColorStop(k, q));
    g.fillStyle = d;
    g.fillRect(18, z0, x1 - 18, z1 - z0);
    if (!fino) { g.fillStyle = '#3f9fc4'; g.fillRect(m.mar, z0, x1 - m.mar, z1 - z0); } else {
      for (let k = 0; k < 1500; k++) { const x = 18.2 + azar(k, 7) * 11, z = z0 + azar(9, k) * (z1 - z0); g.strokeStyle = k % 2 ? 'rgba(255,244,214,.5)' : 'rgba(150,112,62,.28)'; g.lineWidth = 0.07; g.beginPath(); g.ellipse(x, z, 0.3 + azar(k, 4) * 0.5, 0.1, 0.4, 0, Math.PI); g.stroke(); }
      for (let k = 0; k < 90; k++) { const z = z0 + k * 0.6; g.fillStyle = 'rgba(120,86,46,.4)'; g.beginPath(); g.ellipse(29 + Math.sin(k * 0.3) * 0.5 + (k % 2) * 0.25, z, 0.09, 0.16, 0.2, 0, 7); g.fill(); }
    }
    // estanques de la Ciudad de las Artes
    for (const [a, b, w, h] of [[-12, -22.6, 12, 11]]) { g.fillStyle = '#f7f6f0'; g.fillRect(a - 0.4, b - 0.4, w + 0.8, h + 0.8); g.fillStyle = '#7fcbd6'; g.fillRect(a, b, w, h); }
    g.fillStyle = '#f7f6f0'; g.fillRect(-12, -12.4, 12, 1.2);
    g.fillStyle = '#c9584a'; g.beginPath(); g.arc(-5, 5, 2.6, 0, 7); g.fill();
    g.fillStyle = m.suelo; g.beginPath(); g.arc(-5, 5, 2.1, 0, 7); g.fill();
  }
  if (clave === 'trescantos') {
    const tierra = '#d8c6a0';
    hierba(10, -28, 26, 54);
    g.lineCap = 'round'; g.lineJoin = 'round';
    const senda = (p, w, color) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); p.forEach(([x, z], k) => (k ? g.lineTo(x, z) : g.moveTo(x, z))); g.stroke(); };
    senda([[9, -4.5], [36, -4.5]], 3.2, tierra);
    senda([[15.4, -17], [15.4, 7.5], [32.7, 7.5], [32.7, -16.5], [15.4, -16.5], [14.5, -18]], 2, tierra);
    senda([[25, 7.5], [25, 22]], 2.6, tierra); senda([[31, -16], [31, -20]], 3.4, tierra); senda([[9, 21], [25, 21.5]], 2, tierra);
    // anillo verde: el carril bici
    senda([[11.3, -29], [11.3, 27]], 1.7, '#b4513d');
    for (let z = -27; z < 26; z += 2.4) { g.fillStyle = '#f3ead8'; g.fillRect(11.25, z, 0.1, 1.1); }
    calzada(-36, 0.9, 40, 4.2); calzada(4, -28, 4.2, 54);
    for (let x = -35; x < 2; x += 3) { g.fillStyle = '#f4f1e8'; g.fillRect(x, 2.9, 1.6, 0.18); }
    for (let z = -27; z < 26; z += 3) { g.fillStyle = '#f4f1e8'; g.fillRect(6, z, 0.18, 1.6); }
    rayas(-17.6, 0.9, 2.4, 4.2, 5); rayas(4, -7, 4.2, 1.8, 6, true); rayas(4, 6.3, 4.2, 1.8, 6, true);
    // plazas de granito con cenefas
    for (const [x, z, q] of [[-15, -8, 6.6], [-15.5, 13.5, 2.6]]) for (let k = 3; k > 0; k--) { g.fillStyle = k % 2 ? '#b9ab97' : '#ddd3c2'; g.beginPath(); g.arc(x, z, (q * k) / 3 + 1.2, 0, 7); g.fill(); }
    // vías y balasto
    g.fillStyle = '#8c8378'; g.fillRect(-36, -28, 26, 4.2);
    for (let x = -36; x < -10; x += 0.9) { g.fillStyle = '#5b4a3c'; g.fillRect(x, -27.4, 0.4, 3); }
    g.fillStyle = '#c9ccd0'; g.fillRect(-36, -26.9, 26, 0.16); g.fillRect(-36, -25.3, 26, 0.16);
    g.fillStyle = '#e6b83a'; g.fillRect(-36, -23.9, 26, 0.3);
  }
  // acera clara y sombra de contacto alrededor de los edificios
  for (const [a, b, c2, d] of m.edificios) {
    g.fillStyle = 'rgba(255,246,226,.38)';
    g.fillRect(a - 0.95, b - 0.95, c2 - a + 1.9, d - b + 1.9);
  }
  for (const [a, b, c2, d] of m.edificios) for (let k = 5; k > 0; k--) {
    g.fillStyle = 'rgba(50,30,20,.055)';
    g.fillRect(a - k * 0.13, b - k * 0.13, c2 - a + k * 0.26, d - b + k * 0.26);
  }
  if (fino) ensuciar(g, c.width, c.height, 46);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const [t, x, z, v] of m.calles) {
    g.save();
    g.translate(x, z);
    if (v) g.rotate(-Math.PI / 2);
    g.font = '800 1.05px Gabarito, sans-serif';
    g.fillStyle = 'rgba(255,250,235,.6)';
    const w = g.measureText(t).width + 0.7;
    g.fillRect(-w / 2, -0.75, w, 1.5);
    g.fillStyle = '#3d2d1f';
    g.fillText(t, 0, 0.05);
    g.restore();
  }
  return c;
}

// --- Fachadas ---
const hojas = ['#4f9a4b', '#5fae55', '#428a48'];

// Cada textura lleva su mapa de brillo: el cristal refleja el cielo y la pared no.
const fachadas = new Map();
function pintar(w, h, pinta) {
  const cristales = [];
  const vidrio = (g, x, y, a, b, color = '#33485a') => {
    const d = g.createLinearGradient(x, y, x + a, y + b);
    d.addColorStop(0, tono(color, 1.5)); d.addColorStop(0.5, color); d.addColorStop(1, tono(color, 0.6));
    g.fillStyle = d;
    g.fillRect(x, y, a, b);
    cristales.push([x, y, a, b, g.getTransform()]);
  };
  const map = lienzo(w, h, (g) => pinta(g, vidrio));
  const brillo = lienzo(w / 2, h / 2, (g) => {
    g.fillStyle = '#00e000';
    g.fillRect(0, 0, w, h);
    for (const [x, y, a, b, t] of cristales) { g.setTransform(t.a / 2, 0, 0, t.d / 2, t.e / 2, t.f / 2); g.fillStyle = '#002290'; g.fillRect(x, y, a, b); }
  }, false);
  for (const t of [map, brillo]) t.wrapS = t.wrapT = T.RepeatWrapping;
  return new T.MeshStandardMaterial({ map, roughnessMap: brillo, metalnessMap: brillo, roughness: 1, metalness: 1, bumpMap: map, bumpScale: 1.6 });
}
// Un paño de 2×2 huecos distintos: contraventanas abiertas o cerradas, cortinas, ropa tendida…
function fachada(color, tipo) {
  const k = color + tipo;
  if (!fachadas.has(k)) fachadas.set(k, pintar(512, 512, (g, vidrio) => {
    g.scale(512 / 192, 512 / 192);
    g.fillStyle = color;
    g.fillRect(0, 0, 192, 192);
    for (let q = 0; q < 4; q++) {
      g.save();
      g.translate((q % 2) * 96, Math.floor(q / 2) * 96);
      if (tipo === 'torre') {
        g.fillStyle = '#aeb6bd'; g.fillRect(0, 0, 96, 96);
        for (let i = 0; i < 4; i++) { vidrio(g, i * 24 + 1.5, 3, 21, 62, ['#4f6f88', '#58809c', '#48657d'][(i + q) % 3]); vidrio(g, i * 24 + 1.5, 68, 21, 25, '#34495a'); if ((i * 3 + q) % 5 === 0) { g.fillStyle = 'rgba(255,232,170,.5)'; g.fillRect(i * 24 + 3, 6, 18, 20); } }
      } else if (tipo === 'grande') {
        for (let i = 0; i < 6; i++) { g.fillStyle = tono(color, 0.84); g.fillRect(i * 16, 0, 5, 96); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(i * 16 + 5, 0, 1.5, 96); }
        g.fillStyle = '#2f7a4a'; g.fillRect(0, 84, 96, 12);
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 81, 96, 3);
      } else if (tipo === 'muro' || tipo === 'museo') {
        // ladrillo visto y arco de piedra
        for (let j = 0; j < 24; j++) for (let i = -1; i < 13; i++) { g.fillStyle = tono(color, 0.86 + (((i * 7 + j * 13 + q * 5) % 9) + 9) % 9 * 0.03); g.fillRect(i * 8 + (j % 2) * 4 + 0.4, j * 4 + 0.4, 7.4, 3.4); }
        g.fillStyle = '#efe0c4';
        g.beginPath(); g.arc(48, 46, 18, Math.PI, 0); g.lineTo(66, 86); g.lineTo(30, 86); g.fill();
        g.fillStyle = 'rgba(80,50,30,.4)';
        g.beginPath(); g.arc(48, 46, 14, Math.PI, 0); g.lineTo(62, 82); g.lineTo(34, 82); g.fill();
        g.fillStyle = '#34495a';
        g.beginPath(); g.arc(48, 47, 13, Math.PI, 0); g.fill();
        vidrio(g, 35, 47, 26, 34);
        g.fillStyle = '#efe0c4'; g.fillRect(47, 34, 2, 47); g.fillRect(35, 58, 26, 1.6);
      } else if (tipo === 'ladrillo') {
        // ladrillo visto con terraza y toldo verde o naranja: el bloque de toda la vida
        for (let j = 0; j < 24; j++) for (let i = -1; i < 13; i++) { g.fillStyle = tono(color, 0.84 + (((i * 7 + j * 13 + q * 5) % 9) + 9) % 9 * 0.035); g.fillRect(i * 8 + (j % 2) * 4 + 0.4, j * 4 + 0.4, 7.4, 3.4); }
        g.fillStyle = 'rgba(40,22,14,.5)'; g.fillRect(12, 14, 72, 60);
        vidrio(g, 16, 20, 40, 50, '#3a4d5c'); vidrio(g, 60, 20, 20, 30, '#3a4d5c');
        g.fillStyle = '#e9e4d8'; g.fillRect(35, 20, 2.4, 50); g.fillRect(16, 18, 64, 2.4);
        if (q === 1) { g.fillStyle = '#dcd5c5'; for (let y = 20; y < 52; y += 3) g.fillRect(16, y, 40, 2.3); }
        if (q === 2) { g.fillStyle = 'rgba(255,214,140,.7)'; g.fillRect(16, 20, 40, 50); }
        const lona = q % 2 ? '#2f7a4a' : '#d9772e';
        for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? tono(lona, 1.25) : lona; g.fillRect(12 + i * 8, 11, 8, q === 3 ? 24 : 11); }
        g.fillStyle = tono(color, 0.72); g.fillRect(10, 72, 76, 17);
        g.fillStyle = '#e4dccb'; g.fillRect(8, 69, 80, 4);
        g.fillStyle = '#e4dccb'; g.fillRect(0, 92, 96, 4);
      } else {
        // balcón: recerco de piedra, contraventanas de lamas, cristal y barandilla
        g.fillStyle = 'rgba(60,35,20,.28)'; g.fillRect(26, 14, 46, 70);
        g.fillStyle = '#efe3cb'; g.fillRect(24, 12, 46, 70);
        g.fillStyle = tono(color, 1.18); g.fillRect(20, 7, 55, 6);
        g.fillStyle = 'rgba(60,35,20,.35)'; g.fillRect(20, 13, 55, 2.4);
        const verde = ['#4d6a50', '#5c4a3b', '#4d6a50', '#3f5a6a'][q];
        const lamas = (x, w) => { g.fillStyle = verde; g.fillRect(x, 17, w, 63); for (let y = 19; y < 78; y += 3) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + 1.4, y, w - 2.8, 1); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 1.4, y + 1, w - 2.8, 0.7); } };
        if (q === 1) { lamas(29, 18); lamas(47, 18); } else {
          vidrio(g, 29, 17, 36, 63);
          if (q === 2) { g.fillStyle = 'rgba(255,214,140,.75)'; g.fillRect(29, 17, 36, 63); }
          g.fillStyle = 'rgba(250,244,230,.78)'; g.beginPath(); g.moveTo(29, 17); g.quadraticCurveTo(41, 40, 32, 80); g.lineTo(29, 80); g.moveTo(65, 17); g.quadraticCurveTo(53, 40, 62, 80); g.lineTo(65, 80); g.fill();
          g.fillStyle = '#efe3cb'; g.fillRect(46, 17, 2, 63); g.fillRect(29, 32, 36, 1.6);
          lamas(14, 11); lamas(69, 11);
        }
        g.fillStyle = tono(color, 0.8); g.fillRect(0, 91, 96, 5);
        g.fillStyle = tono(color, 1.15); g.fillRect(0, 88.5, 96, 2.5);
      }
      // chorretones de lluvia bajo los huecos
      if (tipo !== 'torre') for (let i = 0; i < 5; i++) { const x = 8 + ((i * 37 + q * 19) % 80); const d = g.createLinearGradient(0, 0, 0, 40 + i * 9); d.addColorStop(0, 'rgba(60,40,25,.2)'); d.addColorStop(1, 'rgba(60,40,25,0)'); g.fillStyle = d; g.fillRect(x, 0, 2 + (i % 3) * 2, 40 + i * 9); }
      g.restore();
    }
    ensuciar(g, 512, 512, 34, 128);
  }));
  return fachadas.get(k);
}
const TOLDOS = ['#b8323f', '#2d7a55', '#2d5a94', '#d08a2a', '#7a4a8c'];
function bajos(semilla) {
  const k = `bajo${semilla}`;
  if (!fachadas.has(k)) fachadas.set(k, pintar(512, 256, (g, vidrio) => {
    g.scale(4, 4);
    g.fillStyle = '#d9cbb2';
    g.fillRect(0, 0, 128, 64);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(90,65,40,${0.05 + ((i * 5 + j * 3) % 4) * 0.035})`; g.fillRect(i * 22 + (j % 2) * 11 - 8, j * 11, 21, 10); }
    g.fillStyle = '#3a2f28'; g.fillRect(5, 18, 72, 46);
    vidrio(g, 8, 24, 66, 34, '#3d4f5d');
    g.fillStyle = 'rgba(255,214,140,.55)'; g.fillRect(8, 24, 66, 34);
    for (let i = 0; i < 9; i++) { g.fillStyle = [TOLDOS[semilla], '#f2e3c2', '#8a5a3c', TOLDOS[(semilla + 2) % 5]][i % 4]; g.fillRect(12 + i * 6.8, 42 - (i % 3) * 5, 4.6, 16 + (i % 3) * 5); }
    g.fillStyle = TOLDOS[semilla]; g.fillRect(5, 9, 72, 11);
    g.fillStyle = '#fff6e4'; g.font = '800 8px Gabarito, sans-serif'; g.textAlign = 'center'; g.fillText(['PANADERÍA', 'MERCERÍA', 'ULTRAMARINOS', 'LIBRERÍA', 'BODEGA'][semilla], 41, 17.5, 66);
    g.fillStyle = '#4a3426'; g.fillRect(88, 12, 28, 52);
    vidrio(g, 91, 16, 22, 16, '#3d4f5d');
    for (const x of [91, 103]) { g.fillStyle = '#5e4331'; g.fillRect(x, 36, 10, 24); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 1.5, 38, 7, 20); g.fillStyle = '#6a4c38'; g.fillRect(x + 2.4, 39, 5.4, 18); }
    g.fillStyle = '#d2a84a'; g.beginPath(); g.arc(102, 48, 1.3, 0, 7); g.fill();
    g.fillStyle = 'rgba(50,35,25,.35)'; g.fillRect(0, 60, 128, 4);
    ensuciar(g, 512, 256, 40, 128);
  }));
  return fachadas.get(k);
}
const materiales = new Map();
// «paso» es cuántos huecos trae la textura en cada dirección
function cuerpoCasa(material, w, h, d, ancho = 3, piso = 3, paso = 2) {
  const g = new T.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const ry = Math.max(1, Math.round(h / piso)) / paso;
  // caras: +x, -x, techo, suelo, +z, -z (4 vértices cada una)
  [d, d, 0, 0, w, w].forEach((largo, c) => {
    const rx = largo ? Math.max(1, Math.round(largo / ancho)) / paso : 0;
    for (let k = c * 4; k < c * 4 + 4; k++) uv.setXY(k, rx ? uv.getX(k) * rx : 0.02, rx ? uv.getY(k) * ry : 0.5);
  });
  return new T.Mesh(g, material);
}
let teja;
function tejas() {
  teja ??= lienzo(256, 256, (g) => {
    g.fillStyle = '#7c3a28';
    g.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 9; i++) {
      const x = i * 32 - 16 + (j % 2) * 16;
      const d = g.createLinearGradient(x, 0, x + 30, 0);
      const b = ['#c06a4a', '#ad553b', '#cb7a55', '#b4603f', '#9d4c36'][(i * 2 + j * 3) % 5];
      d.addColorStop(0, tono(b, 0.6)); d.addColorStop(0.45, tono(b, 1.15)); d.addColorStop(1, tono(b, 0.55));
      g.fillStyle = d;
      g.beginPath(); g.roundRect(x + 1, j * 32, 30, 31, [0, 0, 14, 14]); g.fill();
    }
    ensuciar(g, 256, 256, 60, 128);
  });
  teja.wrapS = teja.wrapT = T.RepeatWrapping;
  return teja;
}
// Tejado a cuatro aguas
function cubierta(w, d, y) {
  const alto = Math.min(1.7, Math.min(w, d) * 0.2);
  const g = new T.CylinderGeometry(0.62, 1, 1, 4, 1).toNonIndexed();
  g.rotateY(Math.PI / 4);
  g.scale((w / 2) * Math.SQRT2, alto, (d / 2) * Math.SQRT2);
  const p = g.attributes.position;
  for (let k = 0; k < p.count; k++) g.attributes.uv.setXY(k, (p.getX(k) + p.getZ(k) * 0.3) / 1.6, (p.getZ(k) + p.getY(k)) / 1.6);
  g.computeVertexNormals();
  if (!materiales.has('teja')) materiales.set('teja', new T.MeshStandardMaterial({ map: tejas(), bumpMap: tejas(), bumpScale: 3, roughness: 0.9, side: T.DoubleSide }));
  const m = new T.Mesh(g, materiales.get('teja'));
  m.position.y = y + alto / 2;
  return m;
}

// Museo de las Ciencias: un esqueleto blanco de costillas inclinadas sobre cristal.
function costillas(w, d, h) {
  const b = '#f6f6f1';
  const g = juntar(caja(w - 1, h * 0.8, d - 2.4, '#6f9fb0', 0, h * 0.4, -0.4, CRISTAL), caja(w, 0.4, d, b, 0, 0.2, 0), caja(w, 0.3, d - 1.8, b, 0, h * 0.8, -0.4));
  for (let i = 0; i <= 14; i++) {
    const x = -w / 2 + 0.4 + (i * (w - 0.8)) / 14;
    const p = caja(0.26, h * 1.12, 0.5, b, x, h * 0.52, d / 2 - 0.75);
    p.rotation.x = -0.2;
    const t = caja(0.24, 0.4, d * 0.62, b, x, h * 0.98, 0.3);
    t.rotation.x = -0.24;
    const pico = cono(0.2, 1.9, b, x, h + 1.1, -d / 4);
    pico.rotation.x = -0.45;
    g.add(p, t, pico);
    if (i < 14) for (let k = 1; k < 4; k++) g.add(caja((w - 0.8) / 14, 0.09, 0.12, b, x + (w - 0.8) / 28, (k * h) / 4.4, d / 2 - 0.62 - k * 0.24));
  }
  return g;
}
// Estación: marquesina de acero, vestíbulo de cristal y el rótulo rojo.
function estacion(w, d, h) {
  const g = juntar(caja(w - 1.4, h - 0.6, d - 1.2, '#7fa9ba', 0, (h - 0.6) / 2, -0.2, { transparent: true, opacity: 0.55, ...CRISTAL }), caja(w, 0.2, d, '#c3beb4', 0, 0.1, 0), caja(w + 1.4, 0.3, d + 1.6, '#e9ecec', 0, h - 0.2, 0, { roughness: 0.4, metalness: 0.4 }), caja(w + 1.42, 0.12, d + 1.62, '#c8202f', 0, h - 0.42, 0));
  for (let i = 0; i <= 7; i++) for (const z of [-1, 1]) g.add(tubo(0.09, 0.09, h - 0.3, '#6d747b', -w / 2 + 0.3 + (i * (w - 0.6)) / 7, (h - 0.3) / 2, (z * d) / 2, CHAPA));
  for (let i = 0; i < 5; i++) g.add(caja(0.5, 1.1, 0.35, i % 2 ? '#c8202f' : '#e9ecec', -w / 2 + 3 + i * 1.7, 0.75, d / 2 - 0.9), caja(0.36, 0.26, 0.04, '#1c3c52', -w / 2 + 3 + i * 1.7, 1.02, d / 2 - 0.7, { emissive: '#2a7fa8' }));
  g.add(caja(4.6, 0.8, 0.14, '#c8202f', 0, h + 0.4, d / 2 + 0.6), letrero('CERCANÍAS · TRES CANTOS', 4.4, 0.6, '#c8202f', '#ffffff', 0, h + 0.4, d / 2 + 0.68), bola(0.42, '#c8202f', -w / 2 + 1.2, h + 0.5, d / 2 + 0.4), letrero('C', 0.5, 0.5, '#c8202f', '#ffffff', -w / 2 + 1.2, h + 0.5, d / 2 + 0.84));
  return g;
}
// Ayuntamiento: volumen claro, pórtico y banderas.
function ayuntamiento(w, d, h) {
  const b = '#efeae0';
  const g = juntar(caja(w, h, d, b, 0, h / 2, 0), caja(w + 0.5, 0.3, d + 0.5, '#fbf8f1', 0, h, 0), caja(w * 0.36, h + 1.7, d * 0.6, '#c0674a', 0, (h + 1.7) / 2, -0.4), caja(w * 0.4, 0.25, d * 0.66, '#fbf8f1', 0, h + 1.8, -0.4));
  for (const z of [-1, 1]) for (let i = 0; i < 9; i++) if (Math.abs(i - 4) > 1) for (let p = 0; p < 2; p++) g.add(caja(0.85, 1.35, 0.1, '#34495a', -w / 2 + 0.9 + (i * (w - 1.8)) / 8, 1.35 + p * 2.05, (z * d) / 2 + z * 0.02, CRISTAL), caja(1.05, 0.12, 0.24, '#fbf8f1', -w / 2 + 0.9 + (i * (w - 1.8)) / 8, 0.6 + p * 2.05, (z * d) / 2 + z * 0.06));
  for (const z of [-1, 1]) {
    g.add(caja(w * 0.36, 2.5, 0.1, '#3d5466', 0, 1.4, (z * d) / 2 + z * 0.03, CRISTAL), caja(w * 0.42, 0.25, 1.1, '#fbf8f1', 0, 2.8, (z * d) / 2 + z * 0.5));
    for (const x of [-1, -0.33, 0.33, 1]) g.add(tubo(0.13, 0.13, 2.7, '#fbf8f1', x * w * 0.19, 1.35, (z * d) / 2 + z * 0.9));
    [['#c8202f', '#f2c230', '#c8202f'], ['#c8202f', '#c8202f', '#c8202f'], ['#24468f', '#24468f', '#24468f']].forEach((l, k) => { const x = (k - 1) * 0.9; g.add(tubo(0.03, 0.03, 1.7, '#b9bec6', x, 3.7, (z * d) / 2 + z * 0.85), ...l.map((c, j) => caja(0.62, 0.15, 0.03, c, x + 0.33, 4.4 - j * 0.15, (z * d) / 2 + z * 0.85))); });
  }
  g.add(letrero('AYUNTAMIENTO', 3.6, 0.5, '#c0674a', '#fff6e4', 0, h + 0.9, d * 0.3 - 0.37));
  return g;
}
function letrero(texto, w, h, fondo, tinta, x, y, z) {
  const t = lienzo(512, Math.round((512 * h) / w), (g, a, b) => { g.fillStyle = fondo; g.fillRect(0, 0, a, b); g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${b * 0.72}px Gabarito, sans-serif`; g.fillText(texto, a / 2, b * 0.53, a - 20); });
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 0.6 }));
  m.position.set(x, y, z);
  return m;
}
export { letrero };
// Acuario: el agua se ve por el cristal; los peces los pone la escena, que son los que se mueven.
function tanque(w, d, h) {
  const g = juntar(caja(w, 0.5, d, '#d9e2e2', 0, 0.25, 0), caja(w - 0.3, h - 0.9, d - 0.3, '#2f9cc4', 0, h / 2, 0, { transparent: true, opacity: 0.42, roughness: 0.05, metalness: 0.2 }), caja(w - 0.5, 0.15, d - 0.5, '#d8c594', 0, 0.55, 0));
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(caja(0.3, h, 0.3, '#f2f4f2', (x * (w - 0.3)) / 2, h / 2, (z * (d - 0.3)) / 2));
  for (const z of [-1, 1]) g.add(caja(w, 0.3, 0.35, '#f2f4f2', 0, h - 0.15, (z * (d - 0.35)) / 2));
  for (const x of [-1, 1]) g.add(caja(0.35, 0.3, d, '#f2f4f2', (x * (w - 0.35)) / 2, h - 0.15, 0));
  for (let i = 0; i < 9; i++) g.add(copa(0.35 + (i % 3) * 0.14, ['#e0705a', '#d99a3f', '#a85a9a', '#5aa06a'][i % 4], -w / 2 + 0.9 + ((i * 1.7) % (w - 1.8)), 0.85, -d / 2 + 0.9 + ((i * 2.9) % (d - 1.8)), i));
  return g;
}

export function edificio([x0, z0, x1, z1, h, color, tipo], n, sencillo) {
  const w = x1 - x0;
  const d = z1 - z0;
  const propio = { costillas, tanque, estacion, ayuntamiento }[tipo];
  if (propio) {
    const f = fundir(propio(w, d, h), true);
    f.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
    return f;
  }
  const g = new T.Group();
  const base = tipo === 'muro' || tipo === 'torre' ? 0 : 2;
  const normal = !tipo || tipo === 'correos' || tipo === 'ministerio' || tipo === 'reina' || tipo === 'museo';
  if (base) {
    const b = cuerpoCasa(tipo === 'grande' ? fachada('#dfe8df', '') : bajos(n % 5), w, base, d, 4, 2, tipo === 'grande' ? 2 : 1);
    b.position.y = base / 2;
    g.add(b);
  }
  const c = cuerpoCasa(fachada(color, tipo ?? ''), w - (base ? 0.16 : 0), h - base, d - (base ? 0.16 : 0));
  c.position.y = base + (h - base) / 2;
  g.add(c);
  if (tipo !== 'muro') g.add(caja(w + 0.5, 0.26, d + 0.5, tono(color, 1.06), 0, h, 0), caja(w + 0.26, 0.16, d + 0.26, tono(color, 0.86), 0, h - 0.22, 0));
  if (base) g.add(caja(w + 0.14, 0.14, d + 0.14, tono(color, 1.08), 0, base, 0));
  if (normal) {
    g.add(cubierta(w - 0.3, d - 0.3, h + 0.13));
    for (let i = -1; i <= 1; i += 2) g.add(caja(0.6, 1.5, 0.6, '#a5624c', (i * w) / 3.6, h + 1.3, -d / 8), caja(0.74, 0.14, 0.74, '#7d4636', (i * w) / 3.6, h + 2.05, -d / 8));
    if (!sencillo && w > 7) { // buhardillas
      const cuantas = Math.floor(w / 4.5);
      for (let i = 0; i < cuantas; i++) {
        const x = (i - (cuantas - 1) / 2) * 4.2;
        g.add(caja(1.1, 0.95, 1, tono(color, 1.03), x, h + 0.7, d / 2 - 1.05), caja(0.62, 0.55, 0.06, '#40566a', x, h + 0.7, d / 2 - 0.52), caja(1.35, 0.13, 1.2, '#8c4532', x, h + 1.24, d / 2 - 1.02));
      }
    }
  } else if (tipo !== 'muro') {
    g.add(caja(w - 1, 0.35, d - 1, '#8e949c', 0, h + 0.25, 0));
    for (let i = 0; i < 3; i++) g.add(caja(1.1, 0.7, 0.9, '#d5d9dd', -w / 4 + (i * w) / 4, h + 0.7, (i % 2 ? 1 : -1) * d * 0.16));
    if (tipo === 'torre') g.add(tubo(0.07, 0.1, 2.6, '#c0392b', w / 4, h + 1.6, 0));
  }
  // vida a pie de calle: faroles, letreros, macetas, cajas de fruta y pizarras pegados a la pared
  if (!sencillo && base) {
    for (let i = 0, x = -w / 2 + 1; x < w / 2 - 0.6; i++, x += 2.3) {
      const c = (i * 7 + n * 3) % 6;
      const z = d / 2 + 0.24;
      if (c === 0) g.add(caja(0.5, 0.75, 0.05, '#23312b', x, 0.4, z + 0.05), caja(0.56, 0.05, 0.3, '#8a6242', x, 0.03, z), ...[0, 1, 2].map((k) => caja(0.3 - k * 0.06, 0.03, 0.01, '#f4f1e8', x, 0.62 - k * 0.14, z + 0.08)));
      if (c === 1) for (const k of [0, 1]) g.add(caja(0.5, 0.22, 0.34, '#b98a52', x + k * 0.55, 0.15, z), ...[0, 1, 2, 3, 4].map((q) => bola(0.085, [['#d8344f', '#f28a1c'], ['#7fb04a', '#f2d13a']][k][q % 2], x + k * 0.55 - 0.17 + (q % 3) * 0.17, 0.3, z - 0.07 + Math.floor(q / 3) * 0.15)));
      if (c === 2 || c === 5) g.add(tubo(0.2, 0.15, 0.36, '#a5583d', x, 0.18, z), copa(0.28, hojas[i % 3], x, 0.55, z, i + n));
      if (c === 3) g.add(tubo(0.17, 0.15, 0.62, '#4a5a52', x, 0.32, z, CHAPA), tubo(0.19, 0.19, 0.06, '#33403a', x, 0.65, z));
      if (i % 2 && normal) g.add(caja(0.05, 0.05, 0.4, '#23242a', x, base + 0.75, d / 2 + 0.2), caja(0.17, 0.26, 0.17, '#fff1b8', x, base + 0.56, d / 2 + 0.38, { emissive: '#c89a3a' }), cono(0.16, 0.12, '#23242a', x, base + 0.76, d / 2 + 0.38));
    }
  }
  if (tipo === 'ladrillo' && !sencillo) {
    const vanos = Math.max(1, Math.round(w / 3)), pisos = Math.max(1, Math.round((h - base) / 3)), alto = (h - base) / pisos;
    for (const s of [-1, 1]) for (let i = 0; i < vanos; i++) for (let p = 0; p < pisos; p++) {
      const x = -w / 2 + ((i + 0.5) * w) / vanos, y = base + p * alto;
      const lona = (i + p + n) % 2 ? '#2f7a4a' : '#d9772e';
      g.add(caja(2.3, 0.62, 0.1, tono(color, 0.8), x, y + alto * 0.17, s * (d / 2 + 0.55)), caja(2.3, 0.1, 0.62, '#d9d0c0', x, y + 0.06, s * (d / 2 + 0.28)), caja(2.36, 0.07, 0.16, '#e4dccb', x, y + alto * 0.17 + 0.33, s * (d / 2 + 0.55)));
      if ((i * 3 + p + n) % 3 !== 1) { const t = caja(2.2, 0.04, 0.85, lona, x, y + alto * 0.83, s * (d / 2 + 0.36)); t.rotation.x = s * 0.55; g.add(t); }
      if ((i + p * 2 + n) % 3 === 0) g.add(copa(0.2, hojas[p % 3], x + 0.6, y + alto * 0.17 + 0.45, s * (d / 2 + 0.52), i + p));
    }
  }
  // relieve en la cara que se ve: balcones y toldos
  if (!sencillo && (normal || tipo === 'grande') && tipo !== 'ministerio') {
    const vanos = Math.max(1, Math.round(w / 3));
    const pisos = Math.max(1, Math.round((h - base) / 3));
    const alto = (h - base) / pisos;
    for (let i = 0; i < vanos; i++) for (let p = 0; p < pisos; p++) {
      const x = -w / 2 + ((i + 0.5) * w) / vanos;
      const y = base + p * alto + alto * 0.13;
      g.add(caja(1.95, 0.1, 0.5, tono(color, 0.92), x, y, d / 2 + 0.16), caja(1.95, 0.05, 0.05, '#2b2b30', x, y + 0.62, d / 2 + 0.38));
      for (let b = -3; b <= 3; b++) g.add(caja(0.035, 0.58, 0.035, '#2b2b30', x + b * 0.31, y + 0.33, d / 2 + 0.38));
      if ((i * 3 + p + n) % 3 === 0) g.add(caja(0.9, 0.2, 0.22, '#a5583d', x, y + 0.2, d / 2 + 0.5), ...[-0.3, 0, 0.3].map((q, k) => bola(0.13, ['#ef5f7e', '#fff', '#ffd75a'][(k + i) % 3], x + q, y + 0.38, d / 2 + 0.52)));
    }
    const tiendas = Math.max(1, Math.round(w / 4));
    for (let i = 0; i < tiendas; i++) {
      const x = -w / 2 + ((i + 0.33) * w) / tiendas;
      const lona = tipo === 'grande' ? '#2f7a4a' : TOLDOS[(n + (i % 2)) % 5];
      for (let k = 0; k < 6; k++) { const t = caja(0.42, 0.05, 1, k % 2 ? '#fff6e4' : lona, x - 1.05 + k * 0.42, 1.62, d / 2 + 0.42); t.rotation.x = 0.42; g.add(t); }
    }
  }
  if (tipo === 'correos') {
    g.add(caja(3, 2.4, 2.4, '#ecd9b8', 0, h + 1.8, -d / 2 + 1.6), caja(3.3, 0.2, 2.7, '#fbf3e2', 0, h + 3, -d / 2 + 1.6), caja(2, 1.6, 1.8, '#ecd9b8', 0, h + 3.7, -d / 2 + 1.6), cono(1.3, 1.6, '#6d7480', 0, h + 5.3, -d / 2 + 1.6), bola(0.2, '#e6b445', 0, h + 6.2, -d / 2 + 1.6));
    // el reloj mira a la plaza, pero también se pone detrás para que se vea con esta cámara
    for (const q of [-1, 1]) {
      const e = malla(new T.CylinderGeometry(0.75, 0.75, 0.12, 20), '#fffdf4', 0, h + 3.7, -d / 2 + 1.6 + q * 0.95);
      e.rotation.x = Math.PI / 2;
      g.add(e, caja(0.09, 0.5, 0.06, '#222', 0, h + 3.93, -d / 2 + 1.6 + q * 1.04), caja(0.35, 0.09, 0.06, '#222', 0.15, h + 3.7, -d / 2 + 1.6 + q * 1.04));
    }
  }
  if (tipo === 'ministerio' && w > 12) for (let i = -3; i <= 3; i++) g.add(tubo(0.3, 0.34, 3.6, '#fbf3e2', i * 1.9, 1.8, d / 2 + 0.35), caja(0.8, 0.2, 0.8, '#fbf3e2', i * 1.9, 3.7, d / 2 + 0.35));
  if (tipo === 'reina') for (const i of [-1, 1]) g.add(caja(1.6, h + 1, 1.2, '#a9d3e0', i * 4, (h + 1) / 2, d / 2 + 0.4, { transparent: true, opacity: 0.6, ...CRISTAL }));
  const f = fundir(g, true);
  f.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
  return f;
}

// --- Objetos ---
const AGUA = agua('#3f9db8', [2, 2]);
// Carrocería con forma de coche, no de caja.
export function coche(color) {
  const f = new T.Shape();
  f.moveTo(-1.6, 0.32); f.lineTo(1.62, 0.32); f.quadraticCurveTo(1.72, 0.62, 1.5, 0.78); f.lineTo(0.78, 0.9); f.lineTo(0.3, 1.42); f.quadraticCurveTo(0, 1.5, -0.7, 1.46); f.lineTo(-1.25, 0.96); f.lineTo(-1.62, 0.88); f.quadraticCurveTo(-1.74, 0.6, -1.6, 0.32);
  const c = new T.Shape();
  c.moveTo(0.68, 0.92); c.lineTo(0.27, 1.36); c.lineTo(-0.66, 1.39); c.lineTo(-1.1, 0.96); c.lineTo(0.68, 0.92);
  const lleva = (s, w, b) => new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 5 }).translate(0, 0, -w / 2).rotateY(-Math.PI / 2);
  const ruedas = [[-0.72, 1], [0.72, 1], [-0.72, -1], [0.72, -1]].flatMap(([x, z]) => [[0.32, 0.2, '#1c1d21'], [0.19, 0.22, '#b9bec6']].map(([r, w, q]) => { const m = tubo(r, r, w, q, x, 0.32, z); m.rotation.z = Math.PI / 2; return m; }));
  return juntar(malla(lleva(f, 1.36, 0.09), color, 0, 0, 0, CHAPA), malla(lleva(c, 1.6, 0.01), '#1e2a35', 0, 0, 0, CRISTAL), caja(1.2, 0.36, 0.06, '#1e2a35', 0, 1.14, 0.62, CRISTAL), caja(0.34, 0.15, 0.08, '#fff6d8', -0.5, 0.66, 1.66, { emissive: '#8a7a50' }), caja(0.34, 0.15, 0.08, '#fff6d8', 0.5, 0.66, 1.66, { emissive: '#8a7a50' }), caja(0.32, 0.14, 0.08, '#b81f2c', -0.52, 0.72, -1.7, { emissive: '#5a0a10' }), caja(0.32, 0.14, 0.08, '#b81f2c', 0.52, 0.72, -1.7, { emissive: '#5a0a10' }), caja(0.6, 0.15, 0.05, '#f4f4f0', 0, 0.45, 1.72), ...ruedas);
}
export const OBJETOS = {
  oso() {
    const p = '#6b4a34';
    const oso = juntar(tubo(0.45, 0.55, 1.2, p, 0, 0.75, 0), bola(0.42, p, 0.1, 1.65, 0), bola(0.14, p, -0.12, 2, 0.2), bola(0.14, p, -0.12, 2, -0.2), bola(0.17, '#8a644a', 0.45, 1.6, 0), caja(0.75, 0.2, 0.2, p, 0.5, 1.25, 0.25), caja(0.75, 0.2, 0.2, p, 0.5, 1.25, -0.25));
    oso.position.set(-0.75, 0.7, 0);
    const ramas = [[0.75, 3.1, 0], [0.3, 2.9, 0.35], [1.1, 2.8, -0.3], [0.8, 2.7, 0.5]].map(([x, y, z], k) => copa(0.7, '#4c8a4a', x, y, z, k + 3));
    const fruta = [[0.4, 3.2, 0.7], [1, 2.8, 0.95], [1.4, 3.1, 0.2], [0.2, 2.6, 0.9]].map(([x, y, z]) => bola(0.12, '#d3372f', x, y, z));
    return juntar(caja(2.6, 0.7, 1.7, '#cfc7b8', 0, 0.35, 0), oso, tubo(0.13, 0.18, 2, '#6d4c33', 0.8, 1.6, 0), ...ramas, ...fruta);
  },
  caballo() {
    const b = '#4f6f61';
    const M = { roughness: 0.45, metalness: 0.55 };
    const p = (m, x, y, z, giro = 0) => { m.scale.set(x, y, z); m.rotation.z = giro; return m; };
    const patas = [[-0.62, 0.2, 0.12], [-0.5, -0.2, -0.1], [0.55, 0.2, 0], [0.75, -0.2, 0.75]].map(([x, z, g]) => p(tubo(0.11, 0.07, 1, b, x, 2.45 + g * 0.2, z, M), 1, 1, 1, g));
    return juntar(caja(2.7, 0.3, 1.8, '#c9bda6', 0, 0.15, 0), caja(2.3, 1.45, 1.4, '#d9cfbd', 0, 1, 0), caja(2.6, 0.2, 1.7, '#c9bda6', 0, 1.8, 0), caja(1.2, 0.6, 0.04, '#7d6a48', 0, 1.05, 0.72, M),
      p(bola(0.42, b, 0, 3.15, 0, M), 2.1, 0.95, 0.85), p(tubo(0.17, 0.3, 0.95, b, 0.95, 3.6, 0, M), 1, 1, 0.8, -0.5), p(bola(0.2, b, 1.3, 4, 0, M), 1.75, 0.85, 0.8, -0.35), p(tubo(0.05, 0.1, 0.9, b, -0.95, 2.95, 0, M), 1, 1, 1, -0.35), ...patas,
      p(tubo(0.2, 0.3, 0.8, b, -0.05, 3.85, 0, M), 1, 1, 0.9), bola(0.2, b, -0.05, 4.45, 0, M), p(cono(0.3, 0.22, b, -0.05, 4.65, 0, M), 1.2, 1, 1), p(tubo(0.05, 0.05, 0.8, b, 0.32, 3.95, 0.25, M), 1, 1, 1, 1.1), p(caja(0.7, 0.9, 0.5, b, -0.32, 3.7, 0, M), 0.5, 1, 1, 0.25));
  },
  mariblanca: () => juntar(tubo(0.35, 0.45, 2.2, '#d9cfbd', 0, 1.1, 0), tubo(0.18, 0.32, 1.1, '#fbfaf5', 0, 2.75, 0), bola(0.2, '#fbfaf5', 0, 3.45, 0)),
  km0() {
    const t = lienzo(256, 256, (g) => {
      g.fillStyle = '#8b8378'; g.fillRect(0, 0, 256, 256);
      g.fillStyle = '#e9e2d2'; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill();
      g.strokeStyle = '#b3473a'; g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 98, 0, 7); g.stroke();
      g.fillStyle = '#3b2c22'; g.textAlign = 'center'; g.font = '900 60px Gabarito'; g.fillText('KM. 0', 128, 148);
      g.font = '700 22px Gabarito'; g.fillText('ORIGEN DE LAS CARRETERAS', 128, 186, 170);
    });
    const p = new T.Mesh(new T.PlaneGeometry(1.7, 1.7), new T.MeshStandardMaterial({ map: t }));
    p.rotation.x = -Math.PI / 2;
    p.position.y = 0.03;
    return p;
  },
  cercanias() {
    const v = malla(new T.SphereGeometry(1.9, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#9fdcec', 0, 0, 0, { transparent: true, opacity: 0.5, ...CRISTAL });
    v.scale.set(1.1, 0.9, 0.65);
    return juntar(v, caja(1.5, 1.4, 0.2, '#27313c', 0, 0.7, 1.05), bola(0.36, '#d8344f', 0, 1.95, 0.75));
  },
  navidad() {
    const g = juntar(tubo(0.22, 0.26, 0.7, '#5c4330', 0, 0.35, 0), malla(new T.OctahedronGeometry(0.42), '#ffd75a', 0, 5.9, 0, { emissive: '#d8a020' }));
    for (let c = 0; c < 9; c++) {
      const r = 1.75 * (1 - c / 10);
      const f = new T.ConeGeometry(r, 1.05, 26, 3, true);
      const p = f.attributes.position;
      for (let k = 0; k < p.count; k++) { const y = p.getY(k); const u = 0.5 - y / 1.05; const q = 1 + (k % 2 ? 0.16 : -0.1) * u; p.setXYZ(k, p.getX(k) * q, y - (k % 2 ? 0.14 : 0) * u, p.getZ(k) * q); }
      f.computeVertexNormals();
      f.rotateY(c * 0.7);
      g.add(malla(f, ['#1f5c37', '#2a6f43', '#347d4c'][c % 3], 0, 1 + c * 0.53, 0));
    }
    for (let i = 0; i < 44; i++) {
      const k = i / 44;
      const r = 1.68 * (1 - k * 0.88);
      g.add(bola(0.09, ['#ffd75a', '#ff4a60', '#7fd0ff', '#ffffff'][i % 4], Math.cos(i * 2.4) * r, 0.75 + k * 4.6, Math.sin(i * 2.4) * r, i % 2 ? { emissive: '#a8842a' } : CHAPA));
    }
    return g;
  },
  fuente: () => juntar(tubo(2.2, 2.3, 0.6, '#cfc7b8', 0, 0.3, 0), tubo(1.95, 1.95, 0.1, AGUA, 0, 0.6, 0), tubo(0.3, 0.4, 1.5, '#d9cfbd', 0, 1.1, 0), tubo(1, 0.5, 0.3, '#d9cfbd', 0, 1.85, 0), bola(0.42, '#bfe8f5', 0, 2.3, 0)),
  farola: () => juntar(tubo(0.07, 0.12, 3, '#2d3a35', 0, 1.5, 0), bola(0.26, '#fff1b8', 0, 3.15, 0, { emissive: '#8a7430' }), cono(0.26, 0.25, '#2d3a35', 0, 3.45, 0)),
  banco: () => juntar(caja(1.8, 0.14, 0.6, '#9c6a40', 0, 0.5, 0), caja(1.8, 0.5, 0.1, '#9c6a40', 0, 0.85, -0.28), caja(0.12, 0.5, 0.5, '#33363c', -0.7, 0.25, 0), caja(0.12, 0.5, 0.5, '#33363c', 0.7, 0.25, 0)),
  quiosco: () => juntar(caja(1.8, 2, 1.6, '#2f6b57', 0, 1, 0), caja(1.5, 0.9, 0.1, '#f7e8c4', 0, 1.2, 0.82), cono(1.5, 0.8, '#244f41', 0, 2.4, 0)),
  arbol(n) {
    const a = tubo(0.05, 0.08, 1, '#6a4c33', 0.32, 1.8, 0.1); a.rotation.z = -0.8;
    const b = tubo(0.05, 0.08, 1, '#6a4c33', -0.3, 1.85, 0); b.rotation.z = 0.7;
    const c = hojas[n % 3], d = hojas[(n + 1) % 3];
    return juntar(tubo(0.66, 0.66, 0.05, '#5c4632', 0, 0.04, 0), malla(new T.TorusGeometry(0.68, 0.05, 6, 20).rotateX(Math.PI / 2), '#a9a296', 0, 0.06, 0), tubo(0.13, 0.25, 1.9, '#70523a', 0, 0.95, 0), a, b,
      copa(0.98, c, 0, 2.5, 0, n + 1), copa(0.72, d, 0.62, 2.15, 0.35, n + 4), copa(0.68, c, -0.6, 2.2, -0.1, n + 7), copa(0.62, d, 0.1, 3.2, 0.1, n + 2), copa(0.5, d, -0.2, 2.05, 0.62, n + 9));
  },
  taxi: () => juntar(coche('#fbfbf8'), caja(1.62, 0.3, 0.5, '#d3372f', 0, 0.62, 0.3), caja(0.5, 0.2, 0.25, '#4fbf6b', 0, 1.6, -0.1, { emissive: '#1d6a34' })),
  arco: () => juntar(caja(0.9, 3.4, 0.9, '#e6d8ba', 0, 1.7, 0), caja(1, 0.7, 3, '#d8c7a6', 0, 3.75, 0.05), caja(1.15, 0.2, 3, '#f3e9d2', 0, 4.15, 0.05)),
  estanque: () => juntar(caja(8, 0.4, 5, '#cfc7b8', 0, 0.2, 0), caja(7.4, 0.1, 4.4, AGUA, 0, 0.42, 0)),
  esqueleto() {
    const h = '#f5efdf';
    return juntar(caja(1.6, 0.4, 2, '#7a6a58', 0, 0.2, 0), ...Array.from({ length: 5 }, (_, i) => { const c = malla(new T.TorusGeometry(0.36, 0.06, 6, 12), h, 0, 1.3, -0.7 + i * 0.3); return c; }), caja(0.1, 0.1, 2, h, 0, 1.68, 0), caja(0.4, 0.4, 0.6, h, 0, 2.1, 1), caja(0.1, 1, 0.1, h, 0.2, 0.8, -0.4), caja(0.1, 1, 0.1, h, -0.2, 0.8, 0.3));
  },
  jardin() {
    const g = juntar(caja(7, 0.5, 12, '#8d5c44', 0, 0.25, 0), caja(6.6, 0.12, 11.6, '#5a7a3a', 0, 0.52, 0));
    for (let i = 0; i < 9; i++) {
      const x = ((i % 3) - 1) * 2;
      const z = (Math.floor(i / 3) - 1) * 3.6 + (i % 2);
      const p = OBJETOS.palmera(i);
      p.scale.setScalar(0.78 + (i % 3) * 0.1);
      p.position.set(x, 0.4, z);
      g.add(p);
    }
    return g;
  },
  caseta: () => juntar(caja(2.4, 1.7, 1.3, '#8a6242', 0, 0.85, 0), caja(2.7, 0.16, 1.8, '#5d6f63', 0, 1.8, 0.1), ...['#c0392b', '#2d5a94', '#2d7a55', '#d08a2a', '#7a4a8c', '#efe5cf', '#b8323f'].map((c, i) => caja(0.24, 0.42, 0.14, c, -0.9 + i * 0.3, 1.1, 0.7))),
  flores() {
    const g = juntar(caja(3.6, 0.35, 2, '#7a573a', 0, 0.17, 0), caja(3.4, 0.1, 1.8, '#5fae55', 0, 0.38, 0));
    for (let i = 0; i < 18; i++) g.add(bola(0.17, ['#ef5f7e', '#ffd75a', '#fff', '#b56ae0'][i % 4], -1.5 + (i % 6) * 0.6, 0.6, -0.6 + Math.floor(i / 6) * 0.6));
    return g;
  },
  terraza(n) {
    const lona = TOLDOS[n % 5];
    const gajos = Array.from({ length: 8 }, (_, k) => malla(new T.ConeGeometry(1.35, 0.55, 3, 1, true, (k * Math.PI) / 4, Math.PI / 4), k % 2 ? '#fff6e4' : lona, 0, 2.35, 0, { side: T.DoubleSide }));
    const sillas = [0, 1, 2, 3].map((k) => { const q = juntar(caja(0.4, 0.07, 0.4, '#d9a45a', 0, 0.42, 0), caja(0.4, 0.45, 0.06, '#d9a45a', 0, 0.68, 0.2), caja(0.3, 0.4, 0.3, '#5a5f68', 0, 0.2, 0)); q.position.set(Math.sin(k * 1.571) * 0.85, 0, Math.cos(k * 1.571) * 0.85); q.rotation.y = k * 1.571; return q; });
    return juntar(tubo(0.05, 0.05, 2.3, '#e9e2d2', 0, 1.15, 0), ...gajos, tubo(0.5, 0.5, 0.07, '#f4f1ea', 0, 0.75, 0), tubo(0.07, 0.07, 0.18, '#e6b445', 0.2, 0.87, 0.1), tubo(0.08, 0.06, 0.1, '#fff', -0.2, 0.83, -0.1), ...sillas);
  },
  maceta: () => juntar(tubo(0.45, 0.34, 0.55, '#a5583d', 0, 0.28, 0), copa(0.5, '#4f9a4b', 0, 0.85, 0, 3), bola(0.12, '#ef5f7e', 0.25, 1.05, 0.25), bola(0.12, '#ffd75a', -0.2, 1.1, 0.25), bola(0.12, '#fff', 0.05, 0.95, 0.42)),
  buzon: () => juntar(tubo(0.32, 0.32, 1.2, '#f0b429', 0, 0.6, 0), malla(new T.SphereGeometry(0.32, 12, 8, 0, 7, 0, 1.571), '#f0b429', 0, 1.2, 0), caja(0.36, 0.06, 0.05, '#23242c', 0, 0.98, 0.31)),
  palmera(n) {
    const g = new T.Group();
    for (let i = 0; i < 7; i++) { const t = tubo(0.15 - i * 0.008, 0.19 - i * 0.008, 0.62, i % 2 ? '#8b6a48' : '#7a5a3b', Math.sin(i * 0.22) * 0.3, 0.3 + i * 0.6, 0); g.add(t); }
    for (let k = 0; k < 11; k++) {
      const h = new T.PlaneGeometry(2.3, 0.62, 8, 2);
      const p = h.attributes.position;
      for (let q = 0; q < p.count; q++) { const u = (p.getX(q) + 1.15) / 2.3; const v = p.getY(q); p.setXYZ(q, 0.1 + u * 2, 0.55 * Math.sin(u * 2) - u * u * 1.25 - Math.abs(v) * 0.6, v * (1 - u * 0.75) * (q % 2 ? 1 : 0.72)); }
      h.computeVertexNormals();
      const m = malla(h, ['#4f8a3c', '#6a9d48', '#3f7634'][k % 3], 0.3, 4.35, 0, { side: T.DoubleSide });
      m.rotation.y = k * 0.571 + n;
      g.add(m);
    }
    for (let k = 0; k < 5; k++) g.add(bola(0.12, '#b8752e', 0.3 + Math.cos(k * 1.25) * 0.2, 4.15, Math.sin(k * 1.25) * 0.2));
    return g;
  },
  naranjo(n) {
    const g = juntar(tubo(0.6, 0.66, 0.4, '#c8755a', 0, 0.2, 0), tubo(0.1, 0.15, 1.4, '#6d5038', 0, 1, 0), copa(0.95, '#3f7a3a', 0, 2.2, 0, n), copa(0.6, '#4a8841', 0.4, 2.6, 0.2, n + 3));
    for (let k = 0; k < 13; k++) { const a = k * 2.4, y = -0.5 + (k / 13) * 1.2; g.add(bola(0.12, '#f28a1c', Math.cos(a) * 0.95 * Math.sqrt(1 - y * y * 0.8), 2.25 + y, Math.sin(a) * 0.95 * Math.sqrt(1 - y * y * 0.8))); }
    return g;
  },
  sombrilla(n) {
    const c = TOLDOS[n % 5];
    const tela = Array.from({ length: 10 }, (_, k) => malla(new T.ConeGeometry(1.35, 0.6, 2, 1, true, (k * Math.PI) / 5, Math.PI / 5), k % 2 ? '#fff6e4' : c, 0, 2.05, 0, { side: T.DoubleSide }));
    const g = juntar(tubo(0.035, 0.035, 2.2, '#f1efe9', 0, 1.1, 0), ...tela);
    g.rotation.z = 0.14;
    const toalla = juntar(caja(0.85, 0.03, 1.8, c, 0.9, 0.03, 0.4), ...[-2, 0, 2].map((k) => caja(0.86, 0.035, 0.16, '#fff6e4', 0.9, 0.032, 0.4 + k * 0.28)), bola(0.17, ['#ef5f7e', '#ffd75a', '#3aa0d8'][n % 3], 0.2, 0.17, 1.1));
    const tumbona = juntar(caja(0.7, 0.07, 1.2, '#f4f1ea', -0.9, 0.32, 0.4), (() => { const r = caja(0.7, 0.07, 0.8, '#f4f1ea', -0.9, 0.56, -0.42); r.rotation.x = 0.7; return r; })(), ...[[-1.2, 0], [-0.6, 0], [-1.2, 0.9], [-0.6, 0.9]].map(([x, z]) => caja(0.06, 0.32, 0.06, '#a9774a', x, 0.16, z)));
    return juntar(g, toalla, tumbona);
  },
  socorrista: () => juntar(...[[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]].map(([x, z]) => caja(0.14, 1.9, 0.14, '#f4f1ea', x, 0.95, z)), caja(1.6, 0.14, 1.6, '#b98a5a', 0, 1.9, 0), caja(1.5, 1, 0.1, '#d8344f', 0, 2.45, -0.7), caja(0.1, 0.7, 1.4, '#f4f1ea', -0.72, 2.3, 0), caja(0.1, 0.7, 1.4, '#f4f1ea', 0.72, 2.3, 0), caja(1.8, 0.12, 1.8, '#d8344f', 0, 3.35, 0), ...[-0.7, 0.7].map((x) => caja(0.08, 1.4, 0.08, '#f4f1ea', x, 2.65, 0.7)), malla(new T.TorusGeometry(0.28, 0.09, 8, 18), '#ffffff', 0, 2.45, -0.6), tubo(0.03, 0.03, 1.5, '#f4f1ea', 0.75, 4, -0.7), caja(0.6, 0.36, 0.03, '#2f9e5b', 0.42, 4.5, -0.7)),
  red() {
    const g = juntar(tubo(0.06, 0.06, 2.2, '#f0b429', 0, 1.1, -2.5), tubo(0.06, 0.06, 2.2, '#f0b429', 0, 1.1, 2.5), caja(0.04, 0.08, 5, '#ffffff', 0, 2.05, 0), caja(0.04, 0.05, 5, '#ffffff', 0, 1.35, 0), bola(0.2, '#fff6e4', 1.6, 0.2, 0.8));
    for (let k = 0; k <= 16; k++) g.add(caja(0.02, 0.7, 0.02, '#f4f1ea', 0, 1.7, -2.4 + k * 0.3));
    for (let k = 1; k < 3; k++) g.add(caja(0.02, 0.02, 4.8, '#f4f1ea', 0, 1.35 + k * 0.23, 0));
    return g;
  },
  chiringuito() {
    const g = juntar(caja(3.8, 1.1, 0.25, '#a9774a', 0, 0.55, 1), caja(4, 0.1, 0.6, '#d9b27a', 0, 1.15, 1.05), caja(3.8, 2.3, 0.15, '#3aa0b8', 0, 1.15, -1), ...[-1.8, 1.8].flatMap((x) => [tubo(0.08, 0.08, 2.5, '#8a6242', x, 1.25, 1), caja(0.12, 1.1, 2, '#a9774a', x, 0.55, 0)]));
    for (let k = 0; k < 3; k++) { g.add(malla(new T.CylinderGeometry(0.4, 3.3 - k * 0.7, 0.6, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.62), ['#cda55c', '#d9b56e', '#c39a50'][k], 0, 2.55 + k * 0.36, 0)); }
    ['#d8344f', '#f0b429', '#2f9e5b', '#e8e2cf', '#ef7f2e'].forEach((c, k) => g.add(tubo(0.08, 0.1, 0.36, c, -1.4 + k * 0.4, 1.38, 1, CRISTAL)));
    for (let k = 0; k < 9; k++) g.add(tubo(0.07, 0.08, 0.32, ['#4a7a3a', '#7a2c2c', '#d9b84a'][k % 3], -1.5 + k * 0.36, 1.75, -0.8, CRISTAL));
    return g;
  },
  barca(n) {
    const f = new T.Shape();
    f.moveTo(0, -1.9); f.quadraticCurveTo(1.05, -0.8, 0.8, 1.5); f.lineTo(-0.8, 1.5); f.quadraticCurveTo(-1.05, -0.8, 0, -1.9);
    const h = new T.ExtrudeGeometry(f, { depth: 0.55, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 2 });
    h.rotateX(Math.PI / 2);
    return juntar(malla(h, n % 2 ? '#2f7fb0' : '#d8344f', 0, 0.72, 0), caja(1.45, 0.06, 2.4, '#caa06a', 0, 0.8, 0.2), ...[-0.5, 0.5].map((z) => caja(1.6, 0.08, 0.3, '#f4f1ea', 0, 0.9, z)), malla(new T.TorusGeometry(0.2, 0.07, 8, 14), '#ffffff', 0.9, 0.6, 0.3), tubo(0.04, 0.05, 2.4, '#8a6242', 0, 1.9, -0.6), malla(new T.ConeGeometry(0.95, 1.8, 3, 1, true).scale(1, 1, 0.12), '#fffaf0', 0.1, 2.1, -0.45, { side: T.DoubleSide }));
  },
  castillo() {
    const a = '#d9b878';
    const torre = (x, z, h) => [tubo(0.2, 0.24, h, a, x, h / 2, z), cono(0.25, 0.3, tono(a, 0.9), x, h + 0.14, z)];
    return juntar(cono(1.1, 0.25, tono(a, 0.95), 0, 0.1, 0), caja(0.9, 0.45, 0.8, a, 0, 0.3, 0), ...torre(-0.45, -0.4, 0.8), ...torre(0.45, -0.4, 0.8), ...torre(-0.45, 0.4, 0.75), ...torre(0.45, 0.4, 0.75), ...torre(0, 0, 1.1), caja(0.3, 0.18, 0.02, '#d8344f', 0.15, 1.52, 0), tubo(0.18, 0.14, 0.32, '#3aa0d8', 1, 0.16, 0.4));
  },
  // Hemisfèric: un ojo de cristal bajo su párpado blanco, sobre el agua
  ojo() {
    const parpado = new T.SphereGeometry(5.2, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.62, 0.5);
    const blanco = malla(new T.SphereGeometry(5.3, 36, 10, Math.PI, Math.PI, 0, Math.PI / 2).scale(1, 0.66, 0.52), '#f7f7f2', 0, 0.1, 0, { side: T.DoubleSide, roughness: 0.5 });
    const g = juntar(malla(parpado, '#8fc4d4', 0, 0.1, 0, { transparent: true, opacity: 0.38, ...CRISTAL }), blanco, bola(1.75, '#e9e6dc', 0, 1.35, 0.3), malla(new T.SphereGeometry(1.79, 22, 12, 0, 7, 0, 0.7).rotateX(1.2), '#31576b', 0, 1.35, 0.32, CRISTAL), malla(new T.TorusGeometry(5.2, 0.14, 8, 50).rotateX(Math.PI / 2).scale(1, 1, 0.5), '#f7f7f2', 0, 0.16, 0));
    for (let k = -5; k <= 5; k++) { const a = new T.TorusGeometry(2.6 * Math.sqrt(1 - (k / 5.6) ** 2), 0.055, 6, 18, Math.PI / 2).rotateY(-Math.PI / 2).scale(1, 1.24, 1); g.add(malla(a, '#f7f7f2', k * 0.93, 0.1, 0)); }
    return g;
  },
  agua: () => juntar(caja(6.4, 0.24, 4, '#f7f7f2', 0, 0.12, 0), caja(6, 0.1, 3.6, AGUA, 0, 0.24, 0), ...[-2, 0, 2].map((x) => cono(0.12, 1.6, '#e9f8ff', x, 0.9, 0, { transparent: true, opacity: 0.6 }))),
  // Oceanogràfic: la cubierta en forma de nenúfar
  concha() {
    const h = new T.PlaneGeometry(1, 1, 96, 14);
    const p = h.attributes.position;
    for (let q = 0; q < p.count; q++) {
      const a = (p.getX(q) + 0.5) * Math.PI * 2;
      const v = p.getY(q) + 0.5;
      const gajo = Math.abs(Math.cos(a * 4));
      const r = v * (3.3 + gajo * 1.5);
      p.setXYZ(q, Math.cos(a) * r, 1.5 + gajo * v * v * 2.5 - (1 - gajo) * v * 1.35 + (1 - v) * 0.5, Math.sin(a) * r * 0.86);
    }
    h.computeVertexNormals();
    const g = juntar(malla(h, '#fafaf5', 0, 0, 0, { side: T.DoubleSide, roughness: 0.45 }), tubo(2.7, 2.7, 1.7, '#5a93a8', 0, 0.85, 0, CRISTAL), tubo(3.2, 3.3, 0.16, '#e6e2d6', 0, 0.08, 0));
    for (let k = 0; k < 16; k++) g.add(caja(0.09, 1.7, 0.09, '#fafaf5', Math.cos(k * 0.3927) * 2.72, 0.85, Math.sin(k * 0.3927) * 2.72));
    return g;
  },
  delfines() {
    const g = juntar(caja(9.2, 0.7, 6, '#f2f4f2', 0, 0.35, 0), caja(8.6, 0.1, 5.4, AGUA, 0, 0.68, 0), caja(3, 0.2, 0.9, '#caa06a', 0, 0.8, 2.6));
    for (let k = 0; k < 3; k++) g.add(caja(9.2, 0.5, 0.6, ['#3aa0d8', '#f2f4f2', '#3aa0d8'][k], 0, 0.6 + k * 0.45, -2.9 - k * 0.5));
    return g;
  },
  tunel() {
    const g = new T.Group();
    const cristal = new T.CylinderGeometry(1.75, 1.75, 6, 20, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2);
    g.add(malla(cristal, '#63c4e4', 0, 1.1, -0.0, { transparent: true, opacity: 0.22, side: T.DoubleSide, ...CRISTAL }));
    for (let k = 0; k < 4; k++) g.add(malla(new T.TorusGeometry(1.76, 0.07, 6, 20, Math.PI), '#f2f4f2', 0, 1.1, -2.9 + k * 1.95), caja(0.12, 1.1, 0.14, '#f2f4f2', -1.76, 0.55, -2.9 + k * 1.95), caja(0.12, 1.1, 0.14, '#f2f4f2', 1.76, 0.55, -2.9 + k * 1.95));
    return g;
  },
  peral(n) { return juntar(tubo(0.62, 0.62, 0.05, '#5c4632', 0, 0.04, 0), tubo(0.09, 0.16, 1.7, '#6a5140', 0, 0.85, 0), copa(0.78, '#f4eef0', 0, 2.2, 0, n), copa(0.55, '#e9e6d8', 0.42, 2.7, 0.15, n + 3), copa(0.5, '#cfe0b4', -0.42, 1.95, 0.2, n + 5)); },
  tortugas() {
    const g = juntar(tubo(2.4, 2.5, 0.55, '#c9bfae', 0, 0.27, 0), tubo(2.15, 2.15, 0.1, AGUA, 0, 0.52, 0), tubo(0.75, 0.95, 0.8, '#b9ab97', 0, 0.5, 0), tubo(0.9, 0.9, 0.12, '#d8cebd', 0, 0.94, 0));
    const tortuga = (x, y, z, q, giro) => {
      const c = malla(new T.SphereGeometry(0.42, 16, 10, 0, 7, 0, 1.6).scale(1, 0.75, 1.2), '#4d6b3f', 0, 0.1, 0, { roughness: 0.4, metalness: 0.3 });
      const t = juntar(c, ...[0, 1, 2, 3, 4, 5].map((k) => bola(0.12, '#6b8a52', Math.cos(k * 1.05) * 0.24, 0.3, Math.sin(k * 1.05) * 0.3)), bola(0.17, '#8aa06a', 0, 0.2, 0.62), ...[[-0.36, 0.3], [0.36, 0.3], [-0.36, -0.3], [0.36, -0.3]].map(([a, b]) => { const p = bola(0.13, '#8aa06a', a, 0.07, b); p.scale.set(1.2, 0.5, 1.3); return p; }), ...[-1, 1].map((k) => bola(0.03, '#111', k * 0.08, 0.27, 0.75)));
      t.scale.setScalar(q); t.position.set(x, y, z); t.rotation.y = giro;
      return t;
    };
    g.add(tortuga(0, 1, 0, 1.15, 0.5), tortuga(1.5, 0.5, 0.7, 0.6, 2), tortuga(-1.45, 0.5, 0.75, 0.6, -1.2), tortuga(0.1, 0.5, 1.6, 0.55, 0.2));
    return g;
  },
  // La peseta: moneda gigante de pie sobre la fuente
  peseta() {
    const oro = { roughness: 0.28, metalness: 0.75 };
    const cara = (z, giro) => { const t = lienzo(256, 256, (g) => { g.fillStyle = '#c9a24a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#8a6a22'; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.stroke(); g.fillStyle = '#7a5c1a'; g.textAlign = 'center'; g.font = '900 120px Gabarito'; g.fillText('1', 128, 150); g.font = '800 34px Gabarito'; g.fillText('PESETA', 128, 196); g.font = '700 22px Gabarito'; g.fillText('★ ★ ★', 128, 58); }); const m = new T.Mesh(new T.CircleGeometry(1.25, 40), new T.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 3, ...oro })); m.position.set(0, 2.1, z); m.rotation.y = giro; return m; };
    const canto = malla(new T.CylinderGeometry(1.28, 1.28, 0.26, 48).rotateX(Math.PI / 2), '#b98f36', 0, 2.1, 0, oro);
    return juntar(tubo(1.6, 1.7, 0.5, '#c9bfae', 0, 0.25, 0), tubo(1.4, 1.4, 0.08, AGUA, 0, 0.5, 0), caja(0.9, 0.6, 0.6, '#b9ab97', 0, 0.65, 0), canto, cara(0.135, 0), cara(-0.135, Math.PI));
  },
  // Los tres cantos que dan nombre al pueblo
  cantos() {
    const roca = (r, x, z, alto, s) => { const g = new T.IcosahedronGeometry(r, 3); const p = g.attributes.position; const v = new T.Vector3(); for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); const q = 1 + 0.09 * Math.sin(v.x * 4 + s) * Math.sin(v.y * 5 + s) + 0.06 * Math.sin(v.z * 7 - s * 2) + 0.03 * Math.sin(v.x * 15 + v.y * 11); p.setXYZ(k, v.x * q, v.y * q * alto, v.z * q); } g.computeVertexNormals(); return malla(g, ['#a39c90', '#948c80', '#b0a89a'][s % 3], x, r * alto * 0.72, z); };
    return juntar(roca(1.05, -1.5, 0, 1.15, 1), roca(1.3, 0.2, -0.1, 1.35, 2), roca(0.95, 1.75, 0.1, 1, 3), ...[-2.2, -0.7, 1, 2.3].map((x, k) => copa(0.26, hojas[k % 3], x, 0.18, 0.95, k)));
  },
  lago(n) {
    const f = new T.Shape();
    for (let k = 0; k <= 60; k++) { const a = (k / 60) * Math.PI * 2; const q = (v, p) => Math.sign(v) * Math.abs(v) ** p; const x = q(Math.cos(a), 0.55) * 6.95 * (1 + 0.012 * Math.sin(a * 7 + n)), y = q(Math.sin(a), 0.55) * 4.15 * (1 + 0.02 * Math.sin(a * 5 + n)); k ? f.lineTo(x, y) : f.moveTo(x, y); }
    const orilla = new T.ExtrudeGeometry(f, { depth: 0.12, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.1, bevelSegments: 2 }).rotateX(-Math.PI / 2);
    const lamina = new T.ExtrudeGeometry(f, { depth: 0.02, bevelEnabled: false }).rotateX(-Math.PI / 2).scale(0.965, 1, 0.955);
    const uv = lamina.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) / 3.4, uv.getY(k) / 3.4);
    const g = juntar(malla(orilla, '#a89a80', 0, 0, 0), malla(lamina, AGUA, 0, 0.225, 0));
    for (let k = 0; k < 18; k++) { const a = k * 2.1 + n; const x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.55 * 6.3, z = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.55 * 3.6; if (k % 3) for (let j = 0; j < 5; j++) { const t = cono(0.03, 0.9 + (j % 3) * 0.25, '#7a9a4a', x + Math.sin(j * 2) * 0.16, 0.6, z + Math.cos(j * 3) * 0.12); t.rotation.z = Math.sin(j * 4) * 0.16; g.add(t); } else g.add(tubo(0.3, 0.3, 0.02, '#5a8a45', x * 0.8, 0.26, z * 0.75), bola(0.08, '#f6c6d6', x * 0.8, 0.32, z * 0.75)); }
    return g;
  },
  patos: () => new T.Group(),
  puente() {
    const g = new T.Group();
    for (let k = 0; k < 46; k++) g.add(caja(0.29, 0.07, 2.6, ['#a97b4c', '#9c6f42', '#b48656'][k % 3], -6.9 + k * 0.307, 0.05, 0));
    for (const z of [-1.28, 1.28]) { g.add(caja(14.2, 0.09, 0.1, '#7d5632', 0, 0.95, z), caja(14.2, 0.06, 0.07, '#7d5632', 0, 0.55, z)); for (let k = 0; k <= 9; k++) g.add(caja(0.12, 1, 0.12, '#6b4a2b', -7 + k * 1.555, 0.5, z)); }
    return g;
  },
  depuradora() {
    const g = juntar(tubo(1.05, 1.35, 8.4, '#c9b79a', 0, 4.2, 0), tubo(1.75, 1.2, 0.9, '#b8674b', 0, 8.6, 0), tubo(1.85, 1.85, 0.16, '#e4dccb', 0, 9.1, 0), tubo(1.35, 1.35, 1.1, '#6f97a8', 0, 9.7, 0, CRISTAL), tubo(1.75, 1.75, 0.2, '#b8674b', 0, 10.3, 0), cono(1.5, 0.9, '#7a4433', 0, 10.8, 0), tubo(0.04, 0.04, 1.4, '#d7dade', 0, 11.7, 0));
    for (let k = 0; k < 6; k++) g.add(tubo(1.12 + (6 - k) * 0.035, 1.14 + (6 - k) * 0.035, 0.12, '#b8674b', 0, 1 + k * 1.3, 0), caja(0.3, 0.6, 0.1, '#34495a', 0, 1.6 + k * 1.3, 1.22 - k * 0.035, CRISTAL));
    return g;
  },
  escenario() {
    const g = juntar(caja(6.8, 0.6, 3.4, '#3a3d45', 0, 0.3, 0), caja(6.9, 0.08, 3.5, '#8a6a48', 0, 0.62, 0), caja(6.6, 3, 0.12, '#1d2440', 0, 2.1, -1.55), letrero('VELADAS EN EL LAGO', 5.6, 0.8, '#1d2440', '#ffd75a', 0, 2.75, -1.47));
    for (const x of [-3.2, 3.2]) { g.add(caja(0.18, 4, 0.18, '#9aa0a8', x, 2, 1.4, CHAPA), caja(0.18, 4, 0.18, '#9aa0a8', x, 2, -1.4, CHAPA), caja(0.8, 1.5, 0.6, '#17181c', x * 0.92, 1.35, 1.1), tubo(0.24, 0.24, 0.04, '#3c3f47', x * 0.92, 1.6, 1.42).rotateX(Math.PI / 2)); }
    g.add(caja(6.8, 0.2, 0.2, '#9aa0a8', 0, 4, 1.4, CHAPA), ...['#ff5a6e', '#ffd75a', '#7fd0ff', '#8fe07a', '#ff9ad0'].map((c, k) => cono(0.2, 0.36, c, -2.4 + k * 1.2, 3.75, 1.4, { emissive: c })));
    g.add(tubo(0.42, 0.42, 0.5, '#c8202f', 0, 0.95, -0.6), tubo(0.26, 0.26, 0.3, '#c8202f', -0.6, 1.15, -0.4), tubo(0.33, 0.33, 0.02, '#e6b445', 0.65, 1.5, -0.5, CHAPA), tubo(0.02, 0.02, 1.2, '#b9bec6', 1.6, 1.2, 0.5), bola(0.07, '#17181c', 1.6, 1.85, 0.5));
    return g;
  },
  bici(n) {
    const c = ['#2f9e5b', '#d8344f', '#2f6fd6'][n % 3];
    const barra = (x0, y0, x1, y1, q = 0.03) => { const l = Math.hypot(x1 - x0, y1 - y0); const m = tubo(q, q, l, c, (x0 + x1) / 2, (y0 + y1) / 2, 0, CHAPA); m.rotation.z = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2; return m; };
    return juntar(...[-0.55, 0.55].flatMap((x) => [malla(new T.TorusGeometry(0.33, 0.035, 8, 28), '#1c1d21', x, 0.36, 0), ...[0, 1, 2, 3].map((k) => { const r = caja(0.62, 0.008, 0.008, '#c9ced6', x, 0.36, 0); r.rotation.z = k * 0.785; return r; })]), barra(-0.55, 0.36, -0.15, 0.82), barra(-0.15, 0.82, 0.38, 0.82), barra(-0.05, 0.36, 0.38, 0.82), barra(-0.05, 0.36, -0.18, 0.95), barra(-0.55, 0.36, -0.05, 0.36), barra(0.55, 0.36, 0.36, 0.98), caja(0.26, 0.06, 0.13, '#1c1d21', -0.2, 0.98, 0), caja(0.05, 0.05, 0.5, '#1c1d21', 0.36, 1, 0), caja(0.06, 0.5, 0.06, '#8b9098', 0.1, 0.25, 0.22));
  },
  moto: (n) => juntar(...[-0.6, 0.6].map((x) => malla(new T.TorusGeometry(0.24, 0.085, 10, 24), '#1c1d21', x, 0.32, 0)), malla(new T.SphereGeometry(0.4, 18, 12).scale(1.35, 0.62, 0.42), ['#2bb3b8', '#d8344f', '#f0b429'][n % 3], -0.3, 0.62, 0, CHAPA), caja(0.62, 0.1, 0.3, '#2b2320', -0.3, 0.88, 0), (() => { const m = caja(0.12, 0.85, 0.34, ['#2bb3b8', '#d8344f', '#f0b429'][n % 3], 0.45, 0.72, 0, CHAPA); m.rotation.z = 0.3; return m; })(), caja(0.5, 0.07, 0.3, '#33363c', 0.1, 0.3, 0), caja(0.05, 0.05, 0.62, '#1c1d21', 0.32, 1.14, 0), bola(0.1, '#fff6d8', 0.5, 0.98, 0, { emissive: '#8a7a50' })),
  semaforo: () => juntar(tubo(0.05, 0.07, 2.6, '#33403a', 0, 1.3, 0), caja(0.26, 0.76, 0.22, '#1c211f', 0, 2.75, 0), ...[['#ff4a3a', 3], ['#5a4a1a', 2.75], ['#1f4a2a', 2.5]].map(([c, y]) => bola(0.085, c, 0, y, 0.1, { emissive: c === '#ff4a3a' ? '#ff2a1a' : '#000000' }))),
  contenedor: (n) => juntar(caja(1.3, 0.95, 0.95, ['#2f7a4a', '#f0b429', '#2f6fd6'][n % 3], 0, 0.65, 0), caja(1.36, 0.14, 1, tono(['#2f7a4a', '#f0b429', '#2f6fd6'][n % 3], 0.7), 0, 1.18, 0), ...[-0.5, 0.5].map((x) => tubo(0.09, 0.09, 0.9, '#1c1d21', x, 0.1, 0).rotateX(Math.PI / 2))),
  columpio() {
    const g = juntar(caja(3, 0.09, 0.09, '#d8344f', 0, 2.1, 0), caja(3.6, 0.03, 2, '#c9825f', 0, 0.02, 0));
    for (const x of [-1.45, 1.45]) for (const s of [-1, 1]) { const p = tubo(0.05, 0.05, 2.25, '#2f6fd6', x, 1.05, s * 0.35); p.rotation.x = s * -0.32; g.add(p); }
    for (const x of [-0.6, 0.6]) g.add(caja(0.45, 0.06, 0.2, '#f0b429', x, 0.6, 0), ...[-0.2, 0.2].map((q) => tubo(0.012, 0.012, 1.5, '#b9bec6', x + q, 1.35, 0)));
    return g;
  },
  asientos: () => new T.Group(),
  barra: () => new T.Group(),
  tren() {
    const g = juntar(caja(16, 1.5, 1.7, '#f7f7f4', 0, 1.1, 0), ...Array.from({ length: 9 }, (_, i) => caja(1.2, 0.5, 1.74, '#33404d', -6.4 + i * 1.6, 1.35, 0)), caja(15.4, 0.2, 1.3, '#dfe3e6', 0, 1.95, 0), caja(16.04, 0.16, 1.74, '#8b4fc4', 0, 0.75, 0), caja(16, 0.3, 1.4, '#3a3d44', 0, 0.2, 0));
    return g;
  },
};

export function cartel(texto, { fondo = '#fff6e4', tinta = '#2b1d12', alto = 0.85 } = {}) {
  const t = lienzo(512, 96, (g) => {
    g.font = '800 54px Gabarito, sans-serif';
    const w = Math.min(500, g.measureText(texto).width + 44);
    g.fillStyle = tinta;
    g.beginPath(); g.roundRect(256 - w / 2, 6, w, 84, 14); g.fill();
    g.fillStyle = fondo;
    g.beginPath(); g.roundRect(256 - w / 2 + 5, 11, w - 10, 74, 10); g.fill();
    g.fillStyle = tinta;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(texto, 256, 50, w - 30);
  });
  const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: true }));
  s.scale.set((alto * 512) / 96, alto, 1);
  return s;
}

