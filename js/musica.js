// La banda sonora: una pieza original para cada sitio y cada momento, tocada nota a nota con Web Audio.
export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
export const azar = (a, b) => a + Math.random() * (b - a);
export const elige = (l) => l[Math.floor(Math.random() * l.length)];

// --- Piezas básicas ---
const ruidos = new WeakMap();
function ruidoDe(ctx) {
  if (!ruidos.has(ctx)) {
    const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ruidos.set(ctx, b);
  }
  return ruidos.get(ctx);
}
function envolvente(ctx, salida, t, vol, ataque, dura) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + ataque + dura);
  g.connect(salida);
  return g;
}
export function nota(ctx, salida, t, { f, hasta, tipo = 'sine', vol = 0.2, ataque = 0.005, dura = 0.3 }) {
  const o = ctx.createOscillator();
  o.type = tipo;
  o.frequency.setValueAtTime(f, t);
  if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + ataque + dura);
  o.connect(envolvente(ctx, salida, t, vol, ataque, dura));
  o.start(t);
  o.stop(t + ataque + dura + 0.05);
}
export function soplo(ctx, salida, t, { f, q = 1, tipo = 'bandpass', vol = 0.2, ataque = 0.003, dura = 0.08 }) {
  const s = ctx.createBufferSource();
  s.buffer = ruidoDe(ctx);
  const filtro = ctx.createBiquadFilter();
  filtro.type = tipo;
  filtro.frequency.value = f;
  filtro.Q.value = q;
  s.connect(filtro).connect(envolvente(ctx, salida, t, vol, ataque, dura));
  s.start(t, azar(0, 0.6));
  s.stop(t + ataque + dura + 0.05);
}

// --- Música: un trío de salón que improvisa sobre 16 compases ---
const COMPAS = (60 / 92) * 4;
// [nota del bajo, quinta, acorde]
const GM = [43, 50, [53, 57, 58, 62]];
const C13 = [36, 43, [52, 57, 58, 62]];
const FA = [41, 48, [52, 55, 57, 60]];
const DM = [38, 45, [53, 57, 60, 64]];
const SIB = [46, 41, [57, 60, 62, 65]];
const MIB = [39, 46, [55, 58, 61, 65]];
const LAM = [45, 40, [55, 59, 60, 64]];
const RE7 = [38, 45, [54, 57, 60, 63]];
const RUEDA = [GM, C13, FA, DM, GM, C13, FA, FA, SIB, MIB, LAM, RE7, GM, C13, FA, RE7];
const RITMOS = [[0, 1.66], [0.66, 2], [1, 2.66], [0, 2.66], [0]];

function piano(ctx, s, t, midi, vol, dura) {
  const f = hz(midi);
  nota(ctx, s, t, { f, vol, ataque: 0.008, dura });
  nota(ctx, s, t, { f: f * 2.003, vol: vol * 0.22, ataque: 0.004, dura: dura * 0.5 });
  nota(ctx, s, t, { f: f * 7, vol: vol * 0.05, ataque: 0.002, dura: 0.09 });
}
function vibrafono(ctx, s, t, midi, vol) {
  nota(ctx, s, t, { f: hz(midi), vol, ataque: 0.004, dura: 1.3 });
  nota(ctx, s, t, { f: hz(midi) * 4, vol: vol * 0.18, ataque: 0.002, dura: 0.25 });
}
function contrabajo(ctx, s, t, midi, vol) {
  nota(ctx, s, t, { f: hz(midi), tipo: 'triangle', vol, ataque: 0.012, dura: 0.5 });
  nota(ctx, s, t, { f: hz(midi + 12), vol: vol * 0.35, ataque: 0.008, dura: 0.25 }); // para que se oiga en el móvil
}

let voz = 2;
function tocarCompas(ctx, s, t0, n) {
  const p = COMPAS / 4;
  const en = (tiempo) => t0 + tiempo * p + azar(0, 0.008);
  const [bajo, quinta, acorde] = RUEDA[n % 16];
  const sigue = RUEDA[(n + 1) % 16][0];
  contrabajo(ctx, s, en(0), bajo, 0.3);
  contrabajo(ctx, s, en(1), quinta, 0.24);
  contrabajo(ctx, s, en(2), elige([bajo, acorde[0] - 12, quinta]), 0.26);
  contrabajo(ctx, s, en(3), sigue + elige([-1, 1]), 0.24);
  for (const r of elige(RITMOS)) acorde.forEach((m) => piano(ctx, s, en(r), m, azar(0.045, 0.06), azar(0.7, 1.2)));
  for (const r of [0, 1, 1.66, 2, 3, 3.66]) soplo(ctx, s, en(r), { f: 7500, tipo: 'highpass', vol: r % 2 === 1 ? 0.035 : 0.02, dura: 0.07 });
  for (const r of [1, 3]) soplo(ctx, s, en(r), { f: 2600, q: 0.4, vol: 0.03, ataque: 0.06, dura: 0.16 });
  // La melodía solo usa notas del acorde y se mueve de vecina en vecina, con silencios.
  if (n % 4 !== 3 && Math.random() < 0.7) {
    const altas = [...acorde, ...acorde.map((m) => m + 12)].map((m) => m + 12).filter((m) => m < 86);
    for (const r of elige([[0, 0.66, 1], [0.66, 1.66, 2], [1, 2.66], [0, 1, 1.66, 2.66]])) {
      voz = Math.min(altas.length - 1, Math.max(0, voz + elige([-2, -1, 1, 1, 2])));
      vibrafono(ctx, s, en(r), altas[voz], azar(0.07, 0.1));
    }
  }
}


// --- Más instrumentos ---
// Cuerda pulsada (Karplus-Strong): se calcula una vez por nota y se guarda.
const cuerdas = new WeakMap();
function cuerda(ctx, s, t, midi, vol, brillo = 0.5, dura = 1.6) {
  if (!cuerdas.has(ctx)) cuerdas.set(ctx, new Map());
  const guardadas = cuerdas.get(ctx), k = `${midi}|${brillo}`;
  if (!guardadas.has(k)) {
    const sr = ctx.sampleRate, ciclo = sr / hz(midi) - 0.5, n = Math.floor(ciclo), b = ctx.createBuffer(1, Math.floor(sr * 1.8), sr), d = b.getChannelData(0);
    let y = 0;
    for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * brillo; d[i] = y; }
    let media = 0; for (let i = 0; i < n; i++) media += d[i] / n;
    let pico = 0; for (let i = 0; i < n; i++) { d[i] -= media; pico = Math.max(pico, Math.abs(d[i])); }
    for (let i = 0; i < n; i++) d[i] /= pico;
    for (let i = n; i < d.length; i++) d[i] = 0.4985 * (d[i - n] + (i > n ? d[i - n - 1] : 0));
    guardadas.set(k, { b, r: hz(midi) / (sr / (n + 0.5)) });
  }
  const { b, r } = guardadas.get(k), o = ctx.createBufferSource();
  o.buffer = b;
  o.playbackRate.value = r;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.setValueAtTime(vol, t + dura * 0.7);
  g.gain.linearRampToValueAtTime(0.0001, t + dura);
  o.connect(g).connect(s);
  o.start(t);
  o.stop(t + dura + 0.02);
}
// Sonido sostenido: vientos, cuerdas frotadas, acordeón y sintetizadores.
function largo(ctx, s, t, midi, dura, { vol = 0.1, tipos = ['sawtooth'], corte = 1800, ataque = 0.04, suelta = 0.09, vibra = 0, desafina = 0 }) {
  const f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'lowpass';
  f.frequency.setValueAtTime(corte * 0.6, t);
  f.frequency.linearRampToValueAtTime(corte, t + ataque * 2);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + ataque);
  g.gain.setValueAtTime(vol * 0.85, Math.max(t + ataque, t + dura - suelta));
  g.gain.linearRampToValueAtTime(0.0001, t + dura + suelta);
  f.connect(g).connect(s);
  tipos.forEach((tipo, k) => {
    const o = ctx.createOscillator();
    o.type = tipo;
    o.frequency.value = hz(midi);
    o.detune.value = (k - (tipos.length - 1) / 2) * desafina;
    if (vibra) { const l = ctx.createOscillator(), a = ctx.createGain(); l.frequency.value = 5.4; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(vibra, t + Math.min(0.4, dura)); l.connect(a).connect(o.detune); l.start(t); l.stop(t + dura + suelta); }
    o.connect(f);
    o.start(t);
    o.stop(t + dura + suelta + 0.02);
  });
}
const flauta = (c, s, t, m, d, vol = 0.09) => { largo(c, s, t, m, d, { vol, tipos: ['triangle'], corte: 2600, ataque: 0.05, vibra: 11 }); soplo(c, s, t, { f: hz(m) * 2, q: 3, vol: vol * 0.25, ataque: 0.02, dura: 0.12 }); };
const acordeon = (c, s, t, m, d, vol = 0.045) => largo(c, s, t, m, d, { vol, tipos: ['sawtooth', 'square', 'sawtooth'], desafina: 9, corte: 2300, ataque: 0.03 });
const dulzaina = (c, s, t, m, d, vol = 0.05) => largo(c, s, t, m, d * 0.93, { vol, tipos: ['sawtooth', 'square'], desafina: 5, corte: 3000, ataque: 0.02, suelta: 0.04, vibra: 9 });
const metal = (c, s, t, m, d, vol = 0.06) => largo(c, s, t, m, d * 0.88, { vol, tipos: ['sawtooth', 'sawtooth'], desafina: 8, corte: 2100, ataque: 0.03, suelta: 0.06, vibra: d > 1 ? 7 : 0 });
const arcos = (c, s, t, m, d, vol = 0.03, corte = 1300) => largo(c, s, t, m, d, { vol, tipos: ['sawtooth', 'sawtooth', 'sawtooth'], desafina: 13, corte, ataque: 0.35, suelta: 0.5 });
function organillo(c, s, t, m, vol) { // cilindro de púas: ataque seco y un punto desafinado
  nota(c, s, t, { f: hz(m), tipo: 'triangle', vol, ataque: 0.002, dura: 0.55 });
  nota(c, s, t + 0.004, { f: hz(m) * 2.006, tipo: 'triangle', vol: vol * 0.5, ataque: 0.002, dura: 0.32 });
  nota(c, s, t, { f: hz(m) * 5.02, vol: vol * 0.16, ataque: 0.001, dura: 0.07 });
}
const bombo = (c, s, t, vol = 0.5) => nota(c, s, t, { f: 125, hasta: 44, vol, ataque: 0.002, dura: 0.24 });
const caja = (c, s, t, vol = 0.12) => { soplo(c, s, t, { f: 2300, q: 0.5, vol, dura: 0.1 }); nota(c, s, t, { f: 210, hasta: 150, tipo: 'triangle', vol: vol * 0.7, ataque: 0.001, dura: 0.07 }); };
const plato = (c, s, t, vol = 0.03, dura = 0.05) => soplo(c, s, t, { f: 7800, tipo: 'highpass', vol, dura });
const madera = (c, s, t, f, vol = 0.1) => nota(c, s, t, { f, hasta: f * 0.82, tipo: 'triangle', vol, ataque: 0.001, dura: 0.045 });

// --- Partituras ---
const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const midi = (n) => SEMI[n[0]] + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0) + 12 * (Number(n.at(-1)) + 1);
// 'd5:1.5 -:.5 …' → [[tiempo, nota, duración]…] de cada compás
export const leer = (texto) => texto.trim().split('|').map((c) => { let t = 0; return c.trim().split(/\s+/).flatMap((x) => { const [n, d] = x.split(':'); const e = [[t, n === '-' ? 0 : midi(n), Number(d)]]; t += Number(d); return n === '-' ? [] : e; }); });
const TIPOS = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], 9: [0, 4, 7, 14] };
// 'Am7' → { bajo, quinta, notas } con las notas recogidas alrededor del do central
const cifra = (c, desde = 55) => { const [, r, q] = c.match(/^([A-G][#b]?)(.*)$/); const f = midi(`${r[0].toLowerCase()}${r[1] ?? ''}2`); return { bajo: f, quinta: f + 7 > 50 ? f - 5 : f + 7, notas: TIPOS[q].map((x) => { let n = f + x; while (n < desde) n += 12; while (n >= desde + 12) n -= 12; return n; }).sort((a, b) => a - b) }; };
const cifras = (texto, desde) => texto.trim().split(/\s+/).map((c) => cifra(c, desde));

// Cada pieza: pulsaciones por minuto, tiempos por compás y qué toca en el compás n.
// `en(x)` da el instante del tiempo x; `p` es lo que dura un tiempo.
const pieza = (ppm, tiempos, toca, nivel = 1) => ({ nivel, compas: (60 / ppm) * tiempos, toca: (c, s, t0, n) => { const p = 60 / ppm; toca({ c, s, n, p, en: (x, humano = 0.006) => t0 + x * p + azar(0, humano) }); } });

const chotis = { a: cifras('G G D7 D7 D7 D7 G G C G D7 G C G D7 G'), m: leer(`b4:.75 d5:.25 g5:1 f#5:.5 e5:.5 d5:1 | b4:.75 a4:.25 b4:1 d5:1 -:1 | c5:.75 e5:.25 a5:1 g5:.5 f#5:.5 e5:1 | d5:.75 c#5:.25 d5:1 f#5:1 -:1
  | a5:.75 g5:.25 f#5:1 e5:.5 d5:.5 c5:1 | f#4:.75 a4:.25 c5:1 e5:1 d5:1 | b4:.5 c5:.5 d5:.5 e5:.5 d5:1 b4:1 | g4:1 b4:.5 d5:.5 g5:1 -:1
  | e5:.75 g5:.25 c6:1 b5:.5 a5:.5 g5:1 | d5:.75 g5:.25 b5:1 a5:.5 g5:.5 d5:1 | f#5:.5 a5:.5 c6:.5 a5:.5 f#5:.5 e5:.5 d5:1 | b5:1 g5:.5 d5:.5 b4:1 -:1
  | e5:.5 f#5:.5 g5:.5 a5:.5 g5:1 e5:1 | d5:.5 e5:.5 d5:.5 b4:.5 g4:1 d5:1 | c5:.5 b4:.5 a4:.5 f#5:.5 e5:1 f#5:1 | g5:1 d5:.5 b4:.5 g4:1 -:1`) };
const noche = { a: cifras('Am7 FM7 CM7 G Am7 FM7 CM7 G'), m: leer('e5:1.5 d5:.5 c5:1 a4:1 | c5:1.5 a4:.5 g4:2 | e5:1 g5:1 d5:1 e5:1 | d5:1.5 b4:.5 g4:2 | a4:.5 c5:.5 e5:1 a5:1 g5:1 | a5:1.5 g5:.5 e5:2 | g5:1 e5:1 d5:1 c5:1 | d5:4') };
const tren = { a: cifras('Dm Dm Gm A7 Dm Bb Gm A7 F C Gm Dm Bb F A7 Dm'), m: leer(`d5:1.5 e5:.5 f5:1 a5:1 | g5:.5 f5:.5 e5:.5 f5:.5 d5:2 | bb4:1.5 d5:.5 g5:1 f5:1 | e5:3 -:1 | f5:1.5 e5:.5 d5:1 a4:1 | bb4:1 d5:1 f5:2 | g5:.5 f5:.5 e5:.5 d5:.5 bb4:1 d5:1 | c#5:3 -:1
  | a5:1.5 g5:.5 f5:1 c5:1 | e5:1 g5:1 c5:2 | bb4:.5 c5:.5 d5:.5 g5:.5 f5:1 d5:1 | a4:3 -:1 | d5:1 f5:1 bb5:1 a5:1 | a5:1.5 g5:.5 f5:2 | e5:.5 f5:.5 g5:.5 e5:.5 c#5:1 a4:1 | d5:3 -:1`) };
const jota = { a: cifras('D D A7 A7 A7 A7 D D G D A7 D G D A7 D'), m: leer(`f#5:1 a5:1 f#5:1 | d5:.5 e5:.5 f#5:1 a5:1 | g5:1 e5:1 c#5:1 | a4:.5 b4:.5 c#5:1 e5:1 | g5:1 b5:1 g5:1 | e5:.5 f#5:.5 g5:1 e5:1 | f#5:.5 g5:.5 f#5:.5 e5:.5 d5:1 | a5:2 -:1
  | b5:1.5 a5:.5 g5:1 | a5:1.5 g5:.5 f#5:1 | g5:.5 f#5:.5 e5:1 c#5:1 | d5:.5 e5:.5 f#5:2 | b5:1 d6:1 b5:1 | a5:1 f#5:1 d5:1 | e5:.5 g5:.5 f#5:.5 e5:.5 c#5:1 | d5:2 -:1`) };
const parque = { a: cifras('GM7 D Em7 CM7 G D CM7 D'), m: leer('d5:2 b4:1 d5:1 | a4:3 -:1 | g4:1 b4:1 e5:1 d5:1 | e5:3 -:1 | d5:1.5 g5:.5 f#5:1 d5:1 | a5:2 f#5:2 | e5:1 d5:1 c5:1 e5:1 | d5:3 -:1') };
const anden = { a: cifras('DM7 Bm7 Em7 A7 F#m7 B7 Em7 A7'), m: leer('f#5:1.5 a5:.5 -:.5 f#5:1.5 | e5:1 d5:1.5 b4:1.5 | d5:1.5 g5:.5 -:.5 b5:1.5 | a5:3 -:1 | c#6:1.5 a5:.5 -:.5 e5:1.5 | d#5:1 f#5:1 a5:2 | g5:1 f#5:.5 e5:.5 d5:1 b4:1 | c#5:3 -:1') };
const bolero = { a: cifras('Am Dm E7 Am FM7 Dm7 E7 Am'), m: leer('e5:1.5 d5:.5 c5:1 e5:1 | d5:3 a4:1 | g#4:1 b4:1 d5:1 f5:1 | e5:3 -:1 | c5:1 f5:1 a5:1 g5:1 | f5:2.5 e5:.5 d5:1 | b4:1 d5:1 g#5:1 b5:1 | a5:3 -:1') };
const fiesta = { a: cifras('Bb Eb F7 Bb Gm Eb F7 Bb'), m: leer('f5:.5 f5:.5 bb5:1 a5:.5 bb5:.5 d6:1 | c6:1 bb5:.5 g5:.5 eb5:2 | f5:.5 g5:.5 a5:.5 bb5:.5 c6:1 a5:1 | bb5:1.5 f5:.5 d5:2 | g5:1 bb5:.5 a5:.5 g5:1 d5:1 | eb5:.5 g5:.5 bb5:1 c6:1 bb5:1 | a5:.5 bb5:.5 c6:.5 d6:.5 c6:1 a5:1 | bb5:2 -:2') };
const funesto = { a: cifras('Dm Gm A7 Dm Bb Gm A7 Dm'), m: leer('a4:.5 d5:.5 f5:1.5 e5:.5 d5:1 | bb4:.5 d5:.5 g5:2 f5:1 | e5:.75 f5:.25 e5:1 c#5:1 a4:1 | d5:3 -:1 | f5:.5 d5:.5 bb5:1.5 a5:.5 g5:1 | g5:.5 f5:.5 d5:1 bb4:2 | c#5:1 e5:1 g5:1 bb5:1 | a5:1 f5:1 d5:2') };

const camino = { a: cifras('C G Am F C G F C'), m: leer('g4:.5 c5:.5 e5:1 d5:.5 c5:.5 e5:1 | d5:1.5 b4:.5 g4:2 | a4:.5 c5:.5 e5:1 a5:1 g5:1 | f5:.5 e5:.5 d5:1 c5:2 | e5:1 g5:1 c6:1 g5:1 | b5:.5 a5:.5 g5:1 d5:2 | f5:.5 a5:.5 g5:.5 f5:.5 e5:1 d5:1 | c5:3 -:1') };
const pelea = { a: cifras('Am Am F G Am C Dm E7'), m: leer('a4:.5 c5:.5 e5:1 d5:.5 c5:.5 d5:1 | e5:.5 a5:.5 g5:.5 e5:.5 a5:2 | f5:.5 a5:.5 c6:1 a5:.5 f5:.5 c5:1 | d5:.5 g5:.5 b5:1 a5:.5 g5:.5 d5:1 | c5:.5 e5:.5 a5:1 e5:.5 c5:.5 a4:1 | g5:1 e5:.5 g5:.5 c6:2 | f5:.5 e5:.5 d5:.5 f5:.5 a5:1 f5:1 | e5:.5 g#5:.5 b5:1 g#5:1 e5:1') };
const duelo = { a: cifras('Dm Dm C Bb Dm Gm A7 A7'), m: leer('d5:1.5 e5:.5 f5:.5 e5:.5 d5:1 | a5:1.5 g5:.5 f5:1 a5:1 | g5:.5 f5:.5 e5:1 c5:1 e5:1 | d5:.5 f5:.5 bb5:2 a5:1 | f5:.5 a5:.5 d6:1 c6:.5 a5:.5 f5:1 | bb5:.5 a5:.5 g5:1 d5:1 g5:1 | a5:.5 bb5:.5 a5:.5 g5:.5 e5:1 c#5:1 | e5:1 g5:1 a5:2') };

const villa = { a: cifras('Dm7 G7 CM7 Am7 Dm7 E7 Am Am'), m: leer('a4:.5 d5:.5 f5:1 e5:.5 d5:.5 a5:1 | g5:1.5 f5:.5 d5:1 b4:1 | c5:.5 e5:.5 g5:1 b5:.5 a5:.5 g5:1 | e5:3 -:1 | f5:.5 e5:.5 d5:1 a5:1 f5:1 | e5:.5 g#5:.5 b5:1 a5:.5 g#5:.5 e5:1 | a5:1.5 e5:.5 c5:1 e5:1 | a4:2 -:2') };
const claustro = { a: cifras('Dm C Dm Am F C Am Dm'), m: leer('d5:1 a4:.5 d5:.5 e5:1 | e5:1 g5:.5 e5:.5 c5:1 | f5:1 e5:.5 d5:.5 a4:1 | c5:1 a4:2 | a5:1 g5:.5 f5:.5 c5:1 | e5:1 g5:.5 e5:.5 d5:1 | c5:.5 d5:.5 e5:1 c5:1 | d5:3') };
const llano = { a: cifras('Am G F G Am G F E7'), m: leer('e5:2 c5:1 a4:1 | b4:1.5 d5:.5 g5:2 | f5:1 a5:1 c5:2 | d5:3 -:1 | e5:1 a5:1 g5:1 e5:1 | d5:1.5 b4:.5 g4:2 | a4:1 c5:1 f5:1 a5:1 | g#5:2 e5:2') };
const costa = { a: cifras('DM7 GM7 DM7 A Bm7 GM7 Em7 A7'), m: leer('f#5:.5 a5:.5 d6:1 c#6:.5 a5:.5 f#5:1 | b5:1.5 g5:.5 d5:2 | f#5:.5 a5:.5 f#5:1 e5:.5 d5:.5 a4:1 | c#5:1 e5:3 | d5:.5 f#5:.5 b5:1 a5:1 f#5:1 | g5:1.5 b5:.5 a5:1 g5:1 | e5:.5 g5:.5 b5:1 g5:1 e5:1 | a5:3 -:1') };
const patio = { a: cifras('Am G F E7 Am G F E7'), m: leer('a5:.5 g5:.5 a5:1 e5:1 | g5:.5 f5:.5 g5:1 d5:1 | f5:.5 e5:.5 f5:.5 g5:.5 a5:1 | g#5:1 e5:2 | c6:.5 b5:.5 a5:1 e5:1 | b5:.5 a5:.5 g5:1 d5:1 | a5:.5 g5:.5 f5:.5 e5:.5 d5:.5 c5:.5 | b4:1 e5:2') };
const muineira = { a: cifras('G G D G C G D G'), m: leer('g5:.5 b5:.5 d6:.5 b5:.5 g5:1 | a5:.5 b5:.5 a5:.5 g5:.5 d5:1 | f#5:.5 a5:.5 d6:.5 a5:.5 f#5:1 | g5:1 b5:.5 a5:.5 g5:1 | e5:.5 g5:.5 c6:.5 g5:.5 e5:1 | d5:.5 g5:.5 b5:.5 a5:.5 g5:1 | a5:.5 f#5:.5 d5:.5 e5:.5 f#5:1 | g5:2 -:1') };
const folia = { a: cifras('C F G7 C Am Dm G7 C'), m: leer('g5:.5 e5:.5 c5:.5 e5:.5 g5:1 c6:1 | a5:.5 f5:.5 c5:.5 f5:.5 a5:2 | b5:.5 g5:.5 f5:.5 d5:.5 b4:1 g5:1 | e5:1 g5:1 c5:2 | c6:.5 a5:.5 e5:.5 a5:.5 c6:1 e5:1 | d5:.5 f5:.5 a5:1 f5:2 | g5:.5 f5:.5 d5:.5 b4:.5 f5:1 d5:1 | c5:3 -:1') };
const olas = (c, s, t, d) => soplo(c, s, t, { f: 480, hasta: 900, q: 0.4, vol: 0.05, ataque: d * 0.4, dura: d });
const pajaro = (c, s, t) => { for (let k = 0; k < 3; k++) nota(c, s, t + k * 0.13, { f: azar(2500, 3300), hasta: azar(3100, 4100), vol: 0.012, dura: 0.07 }); };
const palmas = (c, s, t, v = 0.09) => soplo(c, s, t, { f: 1500, q: 1.1, vol: v, dura: 0.05 });

const cuadraM = { a: cifras('G D Em C G Am D G'), m: leer('b4:1 d5:1 g5:1 | f#5:1.5 e5:.5 d5:1 | e5:1 g5:1 b5:1 | a5:.5 g5:.5 e5:2 | d5:1 g5:1 b5:1 | c6:1.5 b5:.5 a5:1 | a5:.5 g5:.5 f#5:1 d5:1 | g5:3') };
const monteM = { a: cifras('Dm C F C Dm Am G Dm'), m: leer('d5:1.5 e5:.5 f5:1 a5:1 | g5:1.5 f5:.5 e5:1 c5:1 | a5:1.5 g5:.5 f5:1 c6:1 | g5:3 -:1 | a5:1 d6:1.5 c6:.5 a5:1 | c6:1.5 b5:.5 a5:1 e5:1 | g5:1 b5:1 a5:1 g5:1 | d5:3 -:1') };
const concursoM = { a: cifras('D G D A Bm G A D'), m: leer('d5:.5 f#5:.5 a5:1 a5:.5 b5:.5 a5:1 | b5:.5 g5:.5 d5:1 g5:1 b5:1 | a5:.5 f#5:.5 d5:.5 f#5:.5 a5:2 | c#6:.5 b5:.5 a5:1 g5:.5 f#5:.5 e5:1 | f#5:1 b5:1 d6:1 b5:1 | b5:.5 a5:.5 g5:1 b5:.5 a5:.5 g5:1 | a5:.5 g5:.5 f#5:.5 e5:.5 c#5:1 e5:1 | d5:3 -:1') };
const orbitaM = { a: cifras('Am F C G Dm Am F E7'), m: leer('e5:3 a5:1 | c6:3 a5:1 | g5:2 e5:2 | d5:4 | f5:3 a5:1 | e5:2 c5:2 | a4:2 c5:2 | b4:4') };
const perihelioM = { a: cifras('Am F C G Am F Dm E7'), m: leer('a4:1.5 e5:1.5 d5:1 | c5:1.5 f5:1.5 a5:1 | g5:1.5 e5:.5 c5:1 g5:1 | b5:1.5 a5:.5 g5:2 | a5:1.5 c6:1.5 b5:1 | a5:1 f5:1 c5:2 | d5:1.5 f5:1.5 a5:1 | g#5:3 -:1') };
export const PIEZAS = {
  // En órbita: acordes muy largos y un pulso de radiofaro
  orbita: pieza(66, 4, ({ c, s, n, p, en }) => { const { bajo, quinta, notas } = orbitaM.a[n % 8], parte = Math.floor(n / 8) % 3; [bajo, quinta, ...notas].forEach((m, k) => largo(c, s, en(0), m, p * 4.3, { vol: k ? 0.02 : 0.05, tipos: ['sawtooth', 'triangle'], desafina: 9, corte: 620 + parte * 260, ataque: 1.2, suelta: 1.6 })); for (let k = 0; k < 8; k++) nota(c, s, en(k / 2, 0), { f: hz(notas[(k * 2) % 3] + 12 + (k % 4 === 3 ? 12 : 0)), vol: 0.032, dura: 0.9 }); if (parte) for (const [x, m, d] of orbitaM.m[n % 8]) { nota(c, s, en(x), { f: hz(m), vol: 0.075, ataque: 0.12, dura: d * p * 1.1 }); nota(c, s, en(x) + p * 0.75, { f: hz(m), vol: 0.022, ataque: 0.1, dura: d * p }); } }, 1.1),
  // La carrera: bajo a semicorcheas, bombo recto y metales
  perihelio: pieza(136, 4, ({ c, s, n, p, en }) => { const { bajo, quinta, notas } = perihelioM.a[n % 8], parte = Math.floor(n / 8) % 4; for (let k = 0; k < 16; k++) if (k % 4) largo(c, s, en(k / 4, 0), k % 8 === 7 ? quinta : bajo, p * 0.17, { vol: 0.1, tipos: ['sawtooth'], corte: 420 + parte * 170 + (k % 4) * 90, ataque: 0.004, suelta: 0.03 }); for (const x of [0, 1, 2, 3]) bombo(c, s, en(x, 0), 0.36); for (const x of [1, 3]) caja(c, s, en(x, 0), 0.075); for (let k = 0; k < 8; k++) plato(c, s, en(k / 2, 0), k % 2 ? 0.026 : 0.01, 0.04); if (parte > 0) for (let k = 0; k < 16; k++) nota(c, s, en(k / 4, 0), { f: hz(notas[(k * 5) % 3] + 12 * (1 + (k % 6 > 2))), tipo: 'triangle', vol: 0.03, dura: 0.11 }); notas.forEach((m) => largo(c, s, en(0), m, p * 3.9, { vol: 0.012, tipos: ['sawtooth', 'sawtooth'], desafina: 11, corte: 1500, ataque: 0.06, suelta: 0.2 })); if (parte > 1) for (const [x, m, d] of perihelioM.m[n % 8]) { metal(c, s, en(x), m - 12, d * p * 0.95, 0.036); if (parte === 3) nota(c, s, en(x), { f: hz(m), tipo: 'sawtooth', vol: 0.022, ataque: 0.02, dura: d * p * 0.9 }); } }, 0.92),
  // La cuadra por la mañana: guitarra tranquila, en tres
  cuadra: pieza(84, 3, ({ c, s, n, p, en }) => { const { bajo, quinta, notas } = cuadraM.a[n % 8], parte = Math.floor(n / 8) % 4; [bajo, notas[0], notas[1], notas[2], notas[1], notas[0]].forEach((m, k) => cuerda(c, s, en(k / 2, 0.012), m + (k ? 12 : 0), k ? 0.11 : 0.24, 0.45, 1.5)); if (parte) for (const [x, m, d] of cuadraM.m[n % 8]) { if (parte === 1) cuerda(c, s, en(x), m, 0.2, 0.55, Math.min(1.8, d * p + 0.5)); else flauta(c, s, en(x), m, d * p * 0.92, 0.075); if (parte === 3) piano(c, s, en(x), m - 12, 0.05, 0.9); } if (parte > 1) arcos(c, s, en(0), quinta, p * 2.9, 0.011, 800); if (n % 5 === 2) pajaro(c, s, en(1.4)); }, 1.1),
  // El monte: cuerdas largas, flauta y un pulso de cascos muy lejano
  monte: pieza(76, 4, ({ c, s, n, p, en }) => { const { bajo, quinta, notas } = monteM.a[n % 8], parte = Math.floor(n / 8) % 4; [bajo, quinta, ...(parte > 1 ? notas : [])].forEach((m) => arcos(c, s, en(0), m, p * 4.1, 0.013, 850)); [0, 1.5, 2, 3.5].forEach((x, k) => cuerda(c, s, en(x), notas[k % 3] + (k % 2 ? 12 : 0), 0.09, 0.5, 1.6)); if (parte) for (const [x, m, d] of monteM.m[n % 8]) { if (parte === 2) metal(c, s, en(x), m - 12, d * p, 0.03); else flauta(c, s, en(x), m, d * p * 0.94, 0.085); } if (n % 8 === 7) soplo(c, s, en(0), { f: 480, hasta: 800, q: 0.6, vol: 0.03, ataque: 1.5, dura: 3 }); if (n % 6 === 3) pajaro(c, s, en(2)); }, 1.15),
  // Concurso: al galope, con palmas y metales
  concurso: pieza(132, 4, ({ c, s, n, p, en }) => { const { bajo, quinta, notas } = concursoM.a[n % 8], parte = Math.floor(n / 8) % 3; [0, 1, 2, 3].forEach((x) => { contrabajo(c, s, en(x), x % 2 ? quinta : bajo, 0.19); madera(c, s, en(x), 620, 0.05); madera(c, s, en(x + 0.33), 520, 0.03); madera(c, s, en(x + 0.66), 560, 0.045); }); for (const x of [0.5, 1.5, 2.5, 3.5]) notas.forEach((m) => cuerda(c, s, en(x), m + 12, 0.05, 0.7, 0.2)); caja(c, s, en(1), 0.05); caja(c, s, en(3), 0.06); for (const [x, m, d] of concursoM.m[n % 8]) { if (parte === 0) cuerda(c, s, en(x), m, 0.2, 0.75, 0.5); else if (parte === 1) metal(c, s, en(x), m - 12, d * p, 0.045); else { flauta(c, s, en(x), m, d * p * 0.85, 0.07); metal(c, s, en(x), m - 12, d * p, 0.025); } } if (n % 8 === 7) for (const x of [2, 2.5, 3, 3.25, 3.5, 3.75]) palmas(c, s, en(x)); }, 1),
  // Madrid: bajo caminante, piano y metales
  capital: pieza(116, 4, ({ c, s, n, p, en }) => { const { bajo, quinta, notas } = villa.a[n % 8], parte = Math.floor(n / 8) % 4; [bajo, bajo + 3, quinta, bajo + 9].forEach((m, k) => contrabajo(c, s, en(k), k === 1 || k === 3 ? notas[k % notas.length] - 12 : m, 0.22)); for (const x of n % 2 ? [0.66, 2] : [1.66, 3.66]) notas.forEach((m) => piano(c, s, en(x), m, 0.05, 0.3)); for (const x of [0, 1, 1.66, 2, 3, 3.66]) plato(c, s, en(x), 0.022, 0.05); for (const x of [1, 3]) soplo(c, s, en(x), { f: 2400, q: 0.5, vol: 0.05, dura: 0.12 }); if (parte) for (const [x, m, d] of villa.m[n % 8]) { if (parte === 2) piano(c, s, en(x), m, 0.13, 0.8); else metal(c, s, en(x), m - 12, d * p, 0.045); } }, 1.1),
  // Ciudades con muralla y catedral
  medieval: pieza(92, 3, ({ c, s, n, p, en }) => { const { bajo, quinta, notas } = claustro.a[n % 8], parte = Math.floor(n / 8) % 3; if (n % 2 === 0) [bajo, quinta].forEach((m) => arcos(c, s, en(0), m, p * 5.6, 0.016, 700)); [bajo, notas[0], notas[1], notas[2], notas[1], notas[0]].forEach((m, k) => cuerda(c, s, en(k / 2), m + (k ? 12 : 0), k ? 0.12 : 0.24, 0.6, 0.9)); nota(c, s, en(0), { f: 110, hasta: 70, tipo: 'triangle', vol: 0.13, dura: 0.14 }); if (parte) for (const [x, m, d] of claustro.m[n % 8]) { flauta(c, s, en(x), m, d * p * 0.9, 0.085); if (parte === 2) cuerda(c, s, en(x), m - 5, 0.1, 0.6, 0.7); } if (n % 16 === 15) nota(c, s, en(1), { f: 392, vol: 0.09, dura: 2.6 }); }, 1.2),
  // La meseta: guitarra sola y viento
  meseta: pieza(88, 4, ({ c, s, n, p, en }) => { const { bajo, notas } = llano.a[n % 8], parte = Math.floor(n / 8) % 3; [bajo, notas[0], notas[2], notas[1], notas[2], notas[0], notas[1], notas[2]].forEach((m, k) => cuerda(c, s, en(k / 2, 0.012), m, k ? 0.13 : 0.26, 0.42, 1.4)); if (n % 4 === 0) soplo(c, s, en(0), { f: 520, hasta: 760, q: 0.6, vol: 0.03, ataque: 1.4, dura: 3.4 }); if (parte) for (const [x, m, d] of llano.m[n % 8]) { if (parte === 1) cuerda(c, s, en(x), m, 0.22, 0.6, Math.min(1.7, d * p + 0.4)); else flauta(c, s, en(x), m, d * p * 0.9, 0.08); } if (n % 4 === 1) pajaro(c, s, en(2.4)); }, 1.1),
  // Mediterráneo: guitarra clara, vibráfono y olas
  mediterranea: pieza(108, 4, ({ c, s, n, p, en }) => { const { bajo, quinta, notas } = costa.a[n % 8], parte = Math.floor(n / 8) % 3; for (const [x, m] of [[0, bajo], [1.5, quinta], [2.5, bajo]]) contrabajo(c, s, en(x), m, 0.19); for (const x of [0.5, 1, 2, 2.5, 3.5]) notas.forEach((m, k) => cuerda(c, s, en(x) + k * 0.01, m, 0.075, 0.55, 0.5)); for (let k = 0; k < 8; k++) plato(c, s, en(k / 2), k % 2 ? 0.02 : 0.01, 0.04); if (n % 3 === 0) olas(c, s, en(0), 3.6); if (parte) for (const [x, m, d] of costa.m[n % 8]) { if (parte === 1) vibrafono(c, s, en(x), m, 0.11); else { cuerda(c, s, en(x), m, 0.2, 0.62, Math.min(1.5, d * p + 0.4)); flauta(c, s, en(x), m, d * p * 0.85, 0.045); } } }, 1.1),
  // Sevilla: cadencia, rasgueo y palmas
  andaluza: pieza(150, 3, ({ c, s, n, p, en }) => { const { bajo, notas } = patio.a[n % 8], parte = Math.floor(n / 8) % 3; cuerda(c, s, en(0), bajo, 0.28, 0.45, 0.9); for (const x of [0.5, 1, 1.5, 2, 2.25, 2.5]) notas.forEach((m, k) => cuerda(c, s, en(x) + (x % 1 ? 3 - k : k) * 0.011, m, x === 1 || x === 2 ? 0.12 : 0.06, 0.65, 0.35)); for (const x of n % 2 ? [0, 1, 1.5, 2] : [0.5, 1, 2, 2.5]) palmas(c, s, en(x)); if (n % 4 === 3) for (let k = 0; k < 4; k++) madera(c, s, en(2 + k / 4), 2300, 0.07); if (parte) for (const [x, m, d] of patio.m[n % 8]) { cuerda(c, s, en(x), m, 0.25, 0.7, Math.min(1.2, d * p + 0.3)); if (parte === 2 && d >= 1) for (let k = 1; k < 5; k++) cuerda(c, s, en(x + k * 0.18), m, 0.09, 0.7, 0.2); } }, 1),
  // Galicia: gaita, tamboril y lluvia fina
  gallega: pieza(126, 3, ({ c, s, n, p, en }) => { const { notas } = muineira.a[n % 8], parte = Math.floor(n / 8) % 3; if (n % 2 === 0) [43, 55, 62].forEach((m) => largo(c, s, en(0), m, p * 6, { vol: 0.016, tipos: ['sawtooth', 'square'], desafina: 6, corte: 900, ataque: 0.2, suelta: 0.3 })); for (const x of [0, 1, 1.5, 2, 2.5]) caja(c, s, en(x), x ? 0.028 : 0.06); bombo(c, s, en(0), 0.2); notas.forEach((m, k) => cuerda(c, s, en(k), m, 0.1, 0.5, 0.6)); soplo(c, s, en(0), { f: 5200, tipo: 'highpass', vol: 0.006, ataque: 0.4, dura: p * 3 }); if (parte !== 2) for (const [x, m, d] of muineira.m[n % 8]) dulzaina(c, s, en(x), m - (parte ? 12 : 0), d * p, 0.04); else for (const [x, m, d] of muineira.m[n % 8]) flauta(c, s, en(x), m, d * p * 0.9, 0.08); }, 1),
  // Canarias: timple agudo y percusión de playa
  canaria: pieza(138, 4, ({ c, s, n, p, en }) => { const { bajo, quinta, notas } = folia.a[n % 8], parte = Math.floor(n / 8) % 3; [bajo, quinta, bajo, quinta].forEach((m, k) => cuerda(c, s, en(k), m, 0.22, 0.35, 0.6)); for (const x of [0.5, 1, 1.5, 2.5, 3, 3.5]) notas.forEach((m, k) => cuerda(c, s, en(x) + k * 0.008, m + 12, 0.07, 0.8, 0.22)); for (let k = 0; k < 8; k++) plato(c, s, en(k / 2), k % 2 ? 0.026 : 0.012, 0.03); for (const x of [0, 1.5, 3]) madera(c, s, en(x), 1250, 0.05); if (n % 4 === 0) olas(c, s, en(0), 3.4); if (parte) for (const [x, m, d] of folia.m[n % 8]) { if (parte === 1) cuerda(c, s, en(x), m + 12, 0.16, 0.85, 0.4); else flauta(c, s, en(x), m, d * p * 0.88, 0.09); } }, 1),
  hospital: pieza(78, 4, ({ c, s, n, p, en }) => { const { bajo, notas } = parque.a[n % 8]; contrabajo(c, s, en(0), bajo, 0.13); [0, 1, 2, 1].forEach((k, i) => vibrafono(c, s, en(i), notas[k] + 12, 0.07)); notas.forEach((m) => arcos(c, s, en(0), m, p * 3.7, 0.009, 900)); if (n % 2 === 0) nota(c, s, en(3.5), { f: 988, vol: 0.02, dura: 0.12 }); }, 1.2),
  // Hilo musical de supermercado
  super: pieza(134, 4, ({ c, s, n, p, en }) => { const { bajo, quinta, notas } = anden.a[n % 8]; for (const [x, m] of [[0, bajo], [1.5, quinta], [2, quinta], [3.5, bajo]]) contrabajo(c, s, en(x), m, 0.17); for (const x of [0.5, 1.5, 3]) notas.forEach((m) => organillo(c, s, en(x), m, 0.022)); for (let k = 0; k < 8; k++) plato(c, s, en(k / 2), 0.014, 0.03); for (const [x, m] of anden.m[n % 8]) organillo(c, s, en(x), m, 0.055); if (n % 16 === 15) [784, 659, 523].forEach((f, k) => nota(c, s, en(2 + k * 0.5), { f, vol: 0.06, dura: 0.5 })); }, 1.1),
  hogar: pieza(76, 4, ({ c, s, n, en }) => { const { bajo, notas } = llano.a[(n + 2) % 8]; piano(c, s, en(0), bajo, 0.12, 1.6); [0, 1, 2, 1, 2, 0].forEach((k, i) => piano(c, s, en(1 + i / 2, 0.02), notas[k] + (i > 3 ? 12 : 0), 0.07, 0.9)); nota(c, s, en(0), { f: 1900, vol: 0.006, dura: 0.03 }); nota(c, s, en(2), { f: 1600, vol: 0.006, dura: 0.03 }); }, 1.3),
  viaje: pieza(132, 4, ({ c, s, n, p, en }) => { const { bajo, notas } = camino.a[n % 8]; for (let k = 0; k < 8; k++) largo(c, s, en(k / 2, 0), bajo, p * 0.3, { vol: 0.09, tipos: ['sawtooth'], corte: 560, ataque: 0.006, suelta: 0.03 }); for (let k = 0; k < 16; k++) nota(c, s, en(k / 4, 0), { f: hz(notas[k % notas.length] + 12 * (k % 8 > 3 ? 2 : 1)), tipo: 'triangle', vol: 0.03, dura: 0.12 }); for (const x of [0, 2]) bombo(c, s, en(x, 0), 0.3); for (const x of [1, 3]) caja(c, s, en(x, 0), 0.06); for (const [x, m, d] of camino.m[n % 8]) arcos(c, s, en(x), m, d * p, 0.02, 2200); }, 0.9),
  jazz: { nivel: 1.4, compas: COMPAS, toca: tocarCompas },
  // Sol: chotis de organillo
  sol: pieza(92, 4, ({ c, s, n, en }) => {
    const { bajo, quinta, notas } = chotis.a[n % 16];
    [0, 2].forEach((x, k) => contrabajo(c, s, en(x), k ? quinta : bajo, 0.24));
    for (const x of [1, 3]) notas.forEach((m) => organillo(c, s, en(x), m, 0.035));
    for (const [x, m, d] of chotis.m[n % 16]) {
      organillo(c, s, en(x), m, 0.12);
      if (d === 1) for (let k = 1; k < 4; k++) organillo(c, s, en(x + k * 0.22), m, 0.04);
      if (n % 32 > 15) organillo(c, s, en(x), m - 12, 0.05);
    }
    if (n % 32 > 15) for (const x of [1, 1.5, 3]) madera(c, s, en(x), 1500, 0.05);
  }, 1.9),
  // Nuevos Ministerios: electrónica de oficinas al amanecer
  ministerios: pieza(106, 4, ({ c, s, n, p, en }) => {
    const { bajo, notas } = noche.a[n % 8], parte = Math.floor(n / 8) % 4, f = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5];
    notas.forEach((m) => largo(c, s, en(0), m, p * 3.8, { vol: 0.022, tipos: ['sawtooth', 'sawtooth'], desafina: 14, corte: 700 + parte * 260, ataque: 0.4, suelta: 0.35 }));
    if (parte !== 3) for (const x of f) largo(c, s, en(x, 0), bajo - (bajo > 45 ? 12 : 0) + (x % 2 === 1.5 ? 12 : 0), p * 0.3, { vol: 0.13, tipos: ['sawtooth', 'square'], corte: 520, ataque: 0.008, suelta: 0.04 });
    for (let k = 0; k < 16; k++) if ((k * 5 + n) % 8 !== 3) nota(c, s, en(k / 4, 0), { f: hz(notas[(k * 3 + n) % notas.length] + 12 + (k % 5 === 0 ? 12 : 0)), tipo: 'triangle', vol: k % 4 ? 0.035 : 0.055, dura: 0.16 });
    if (parte) { for (const x of [0, 1, 2, 3]) if (parte < 3) bombo(c, s, en(x, 0), 0.38); for (const x of [0.5, 1.5, 2.5, 3.5]) plato(c, s, en(x, 0), 0.04, 0.06); if (parte < 3) for (const x of [1, 3]) soplo(c, s, en(x, 0), { f: 1700, q: 0.7, vol: 0.11, dura: 0.1 }); }
    if (parte >= 2) for (const [x, m, d] of noche.m[n % 8]) largo(c, s, en(x), m, d * p * 0.9, { vol: 0.045, tipos: ['square', 'sawtooth'], desafina: 10, corte: 1700, vibra: 8 });
  }, 0.62),
  // Atocha: el traqueteo del tren y un acordeón
  atocha: pieza(112, 4, ({ c, s, n, p, en }) => {
    const { bajo, quinta, notas } = tren.a[n % 16];
    for (let k = 0; k < 16; k++) soplo(c, s, en(k / 4), { f: k % 4 === 0 ? 1500 : 3400, q: 0.5, vol: [0.075, 0.018, 0.045, 0.05][k % 4], dura: 0.05 });
    [bajo, quinta, bajo, quinta].forEach((m, k) => contrabajo(c, s, en(k), m, 0.22));
    for (const x of [0.5, 1.5, 2.5, 3.5]) notas.forEach((m, k) => cuerda(c, s, en(x) + k * 0.008, m, 0.075, 0.45, 0.35));
    const solo = Math.floor(n / 16) % 2;
    for (const [x, m, d] of tren.m[n % 16]) { if (solo) cuerda(c, s, en(x), m, 0.26, 0.55, Math.min(1.7, d * p + 0.5)); else acordeon(c, s, en(x), m, d * p * 0.92); }
    if (n % 16 === 7) for (const m of [69, 73, 76]) largo(c, s, en(2), m, p * 1.6, { vol: 0.02, tipos: ['triangle'], ataque: 0.15, suelta: 0.3, vibra: 6 });
  }, 1.25),
  // Valencia: guitarra, dulzaina y tabal a tres por cuatro
  valencia: pieza(158, 3, ({ c, s, n, p, en }) => {
    const { bajo, quinta, notas } = jota.a[n % 16], solo = Math.floor(n / 16) % 3;
    cuerda(c, s, en(0), n % 2 ? quinta : bajo, 0.3, 0.35, 0.9);
    for (const x of [1, 1.66, 2]) notas.forEach((m, k) => cuerda(c, s, en(x) + (x === 1.66 ? 2 - k : k) * 0.012, m, x === 1.66 ? 0.06 : 0.1, 0.6, 0.5));
    nota(c, s, en(0), { f: 150, hasta: 95, tipo: 'triangle', vol: 0.2, dura: 0.12 });
    for (const x of n % 4 === 3 ? [1, 1.33, 1.66, 2, 2.5] : [1, 2, 2.5]) caja(c, s, en(x), 0.035);
    for (const [x, m, d] of jota.m[n % 16]) { if (solo === 1) { cuerda(c, s, en(x), m, 0.26, 0.6, Math.min(1.5, d * p + 0.5)); cuerda(c, s, en(x), m - 12, 0.12, 0.5, 0.6); } else dulzaina(c, s, en(x), m, d * p, solo ? 0.05 : 0.042); }
  }),
  // Tres Cantos: tarde tranquila de parque
  trescantos: pieza(74, 4, ({ c, s, n, p, en }) => {
    const { bajo, notas } = parque.a[n % 8], parte = Math.floor(n / 8) % 3;
    const l = [bajo, ...notas, ...notas.map((m) => m + 12)];
    [0, 2, 3, 4, 2, 5, 4, 3].forEach((k, i) => cuerda(c, s, en(i / 2, 0.014), l[k % l.length], i ? 0.15 : 0.26, 0.4, 1.7));
    notas.slice(0, 3).forEach((m) => arcos(c, s, en(0), m, p * 3.6, 0.011, 1000));
    if (parte) for (const [x, m, d] of parque.m[n % 8]) { if (parte === 1) flauta(c, s, en(x), m, d * p * 0.95, 0.1); else vibrafono(c, s, en(x), m, 0.13); }
    if (n % 4 === 2) for (let k = 0; k < 3; k++) nota(c, s, en(2.5 + k * 0.16, 0.05), { f: azar(2600, 3300), hasta: azar(3200, 4000), vol: 0.014, dura: 0.07 }); // un gorrión
  }),
  // El andén: bossa de espera
  espera: pieza(128, 4, ({ c, s, n, p, en }) => {
    const { bajo, quinta, notas } = anden.a[n % 8], parte = Math.floor(n / 8) % 3;
    for (const [x, m] of [[0, bajo], [1.5, quinta], [2, quinta], [3.5, anden.a[(n + 1) % 8].bajo]]) contrabajo(c, s, en(x), m, 0.21);
    for (const x of n % 2 ? [0.5, 1.5, 3] : [0, 1, 2.5, 3.5]) notas.forEach((m) => cuerda(c, s, en(x), m, 0.085, 0.38, 0.55));
    for (let k = 0; k < 8; k++) plato(c, s, en(k / 2), k % 2 ? 0.014 : 0.024, 0.04);
    for (const x of n % 2 ? [1, 2.5] : [0, 1.5, 3]) madera(c, s, en(x), 1150, 0.055);
    if (parte) for (const [x, m, d] of anden.m[n % 8]) { if (parte === 1) flauta(c, s, en(x), m, d * p * 0.9, 0.085); else vibrafono(c, s, en(x), m, 0.11); }
  }, 1.2),
  // Para la baraja, además del jazz
  bolero: pieza(90, 4, ({ c, s, n, p, en }) => {
    const { bajo, quinta, notas } = bolero.a[n % 8], parte = Math.floor(n / 8) % 2;
    for (const [x, m] of [[0, bajo], [1.5, quinta], [2, bajo], [3, quinta]]) contrabajo(c, s, en(x), m, 0.23);
    [0, 1, 2, 1, 2, 1, 2, 1].forEach((k, i) => cuerda(c, s, en(i / 2), notas[k], 0.13, 0.42, 0.9));
    for (let k = 0; k < 8; k++) plato(c, s, en(k / 2), k % 2 ? 0.012 : 0.026, 0.05);
    for (const [x, m, d] of bolero.m[n % 8]) { if (parte) { piano(c, s, en(x), m, 0.13, 1.2); piano(c, s, en(x), m - 12, 0.06, 1); } else largo(c, s, en(x), m - 12, d * p * 0.93, { vol: 0.07, tipos: ['sawtooth', 'triangle'], corte: 1100, ataque: 0.05, vibra: 12, desafina: 4 }); }
  }, 1.1),
  // Presentación: redoble y cuerdas que suben
  intro: pieza(96, 4, ({ c, s, n, p, en }) => {
    const r = [38, 41, 43, 45][n % 4];
    [r, r + 12, r + 19, r + 24].forEach((m) => arcos(c, s, en(0), m, p * 3.4, 0.045, 900 + (n % 4) * 500));
    for (let k = 0; k < 8; k++) cuerda(c, s, en(k / 2), r + [12, 24, 19, 24, 15, 24, 19, 26][k], 0.2, 0.5, 0.5);
    bombo(c, s, en(0), 0.55); bombo(c, s, en(2.5), 0.35);
    for (let k = 0; k < 8; k++) caja(c, s, en(3 + k / 8, 0), 0.02 + k * 0.008);
  }, 0.85),
  // Asamblea: pizzicato y reloj
  votar: pieza(104, 4, ({ c, s, n, p, en }) => {
    const r = [48, 48, 44, 43][Math.floor(n / 2) % 4];
    [0, 7, 12, 7, 3, 7, 11, 7].forEach((k, i) => { if (!(i === 5 && n % 2)) cuerda(c, s, en(i / 2), r + k + (r === 43 && k === 3 ? 1 : 0), i ? 0.17 : 0.28, 0.4, 0.32); });
    for (let k = 0; k < 4; k++) madera(c, s, en(k, 0), k % 2 ? 1500 : 2000, 0.05);
    if (n % 4 > 1) [[0, r + 15 + (r === 43 ? 1 : 0), 1.5], [1.5, r + 14, 0.5], [2, r + 12, 1.8]].forEach(([x, m, d]) => largo(c, s, en(x), m - 12, d * p, { vol: 0.07, tipos: ['sawtooth', 'square'], corte: 650, desafina: 4 }));
    if (n % 8 === 7) [79, 78, 77, 76].forEach((m, k) => cuerda(c, s, en(2 + k / 2), m, 0.12, 0.6, 0.4));
  }),
  // Apagón: latidos y cuerdas quietas
  apagon: pieza(66, 4, ({ c, s, n, p, en }) => {
    for (const x of [0, 1, 2, 3]) { nota(c, s, en(x), { f: 72, hasta: 46, vol: 0.5, dura: 0.16 }); nota(c, s, en(x + 0.28), { f: 64, hasta: 42, vol: 0.32, dura: 0.18 }); nota(c, s, en(x), { f: 145, hasta: 95, vol: 0.09, dura: 0.08 }); }
    [38, 45, 51, 50 + (n % 2) * 7].forEach((m) => arcos(c, s, en(0), m, p * 3.7, 0.04, 620));
    [[0.5, 86], [1.5, 85], [2.75, 80]].forEach(([x, m]) => { if (Math.random() < 0.7) vibrafono(c, s, en(x), m + elige([0, 0, -5]), 0.045); });
  }),
  // Verbena de los vecinos
  gana: pieza(132, 4, ({ c, s, n, p, en }) => {
    const { bajo, quinta, notas } = fiesta.a[n % 8];
    for (const [x, m] of [[0, bajo], [2, quinta]]) { largo(c, s, en(x), m, p * 0.7, { vol: 0.13, tipos: ['sawtooth', 'triangle'], corte: 600, ataque: 0.02 }); bombo(c, s, en(x), 0.38); }
    for (const x of [1, 3]) { notas.forEach((m) => metal(c, s, en(x), m, p * 0.35, 0.026)); caja(c, s, en(x), 0.09); }
    for (const x of [0.5, 1.5, 2.5, 3.5, 3.75]) caja(c, s, en(x), 0.028);
    for (const [x, m, d] of fiesta.m[n % 8]) { metal(c, s, en(x), m - 12, d * p, 0.07); if (n % 16 > 7) metal(c, s, en(x), m, d * p, 0.03); }
    if (n % 8 === 0) plato(c, s, en(0), 0.07, 0.9);
  }, 0.8),
  // Gana la mala suerte: tango torcido
  pierde: pieza(108, 4, ({ c, s, n, p, en }) => {
    const { bajo, notas } = funesto.a[n % 8];
    for (const x of [0, 1.5, 2, 3]) { contrabajo(c, s, en(x), bajo, 0.26); notas.forEach((m) => piano(c, s, en(x), m, x === 1.5 ? 0.03 : 0.045, 0.28)); }
    for (const [x, m, d] of funesto.m[n % 8]) acordeon(c, s, en(x), m, d * p * 0.88, 0.05);
    if (n % 4 === 3) [0, 1, 2, 3].forEach((k) => piano(c, s, en(2 + k / 2), [57, 56, 55, 54][k], 0.1, 0.4));
    caja(c, s, en(3.5), 0.03);
  }),
  // Huevón: de camino, con guitarra y flauta
  ruta: pieza(124, 4, ({ c, s, n, p, en }) => {
    const { bajo, quinta, notas } = camino.a[n % 8], parte = Math.floor(n / 8) % 3;
    [bajo, quinta, bajo, quinta].forEach((m, k) => cuerda(c, s, en(k), m, 0.24, 0.35, 0.7));
    for (const x of [0.5, 1.5, 2.5, 3, 3.5]) notas.forEach((m, k) => cuerda(c, s, en(x) + k * 0.009, m, 0.075, 0.55, 0.4));
    for (let k = 0; k < 8; k++) plato(c, s, en(k / 2), k % 2 ? 0.02 : 0.01, 0.04);
    for (const x of [1, 3]) caja(c, s, en(x), 0.045);
    if (parte) for (const [x, m, d] of camino.m[n % 8]) { if (parte === 1) flauta(c, s, en(x), m, d * p * 0.92, 0.1); else { organillo(c, s, en(x), m, 0.09); cuerda(c, s, en(x), m - 12, 0.16, 0.5, 0.6); } }
  }),
  // Huevón: combate
  batalla: pieza(164, 4, ({ c, s, n, p, en }) => {
    const { bajo, notas } = pelea.a[n % 8], parte = Math.floor(n / 8) % 3;
    for (let k = 0; k < 8; k++) largo(c, s, en(k / 2, 0), bajo + (k % 4 === 3 ? 12 : 0), p * 0.34, { vol: 0.12, tipos: ['sawtooth', 'square'], corte: 620, ataque: 0.006, suelta: 0.03 });
    for (const x of [0, 1.5, 2]) bombo(c, s, en(x, 0), 0.42);
    for (const x of [1, 3]) caja(c, s, en(x, 0), 0.12);
    for (let k = 0; k < 8; k++) plato(c, s, en(k / 2, 0), 0.028, 0.04);
    for (let k = 0; k < 16; k++) if ((k * 3 + n) % 5 < 3) nota(c, s, en(k / 4, 0), { f: hz(notas[k % notas.length] + 12), tipo: 'triangle', vol: 0.03, dura: 0.09 });
    for (const [x, m, d] of pelea.m[n % 8]) metal(c, s, en(x), parte === 1 ? m - 12 : m, d * p, parte === 2 ? 0.055 : 0.045);
  }, 0.8),
  // Huevón: líder de gimnasio, a paso de clarines
  lider: pieza(148, 4, ({ c, s, n, p, en }) => {
    const { bajo, quinta, notas } = duelo.a[n % 8];
    for (let k = 0; k < 8; k++) largo(c, s, en(k / 2, 0), k % 2 ? quinta : bajo, p * 0.36, { vol: 0.13, tipos: ['sawtooth', 'square'], corte: 560, ataque: 0.006, suelta: 0.03 });
    for (const x of [0, 0.75, 1.5, 2.5]) bombo(c, s, en(x, 0), 0.42);
    for (const x of [1, 3, 3.5]) caja(c, s, en(x, 0), 0.12);
    for (const x of [0, 1.5, 3]) notas.forEach((m) => metal(c, s, en(x), m, p * 0.45, 0.022));
    for (const x of [0.5, 0.75, 1.5, 2.5, 2.75, 3.5]) madera(c, s, en(x), 1700, 0.05);
    for (const [x, m, d] of duelo.m[n % 8]) { metal(c, s, en(x), m, d * p, 0.05); if (n % 16 > 7) cuerda(c, s, en(x), m + 12, 0.1, 0.6, 0.5); }
  }, 0.8),
};
// Qué suena en cada sitio. Donde hay varias, se van turnando.
export const LISTAS = { menu: ['espera', 'jazz'], cartas: ['jazz', 'bolero', 'espera'], vagon: ['espera'], espera: ['espera'], sol: ['sol'], ministerios: ['ministerios'], atocha: ['atocha'], valencia: ['valencia'], trescantos: ['trescantos'], intro: ['intro'], votar: ['votar'], apagon: ['apagon'], gana: ['gana'], pierde: ['pierde'], ruta: ['ruta', 'meseta'], capital: ['capital', 'sol'], medieval: ['medieval'], meseta: ['meseta'], mediterranea: ['mediterranea'], jota: ['valencia'], andaluza: ['andaluza'], gallega: ['gallega'], canaria: ['canaria'], hospital: ['hospital'], super: ['super'], hogar: ['hogar'], salon: ['votar'], viaje: ['viaje'], batalla: ['batalla'], lider: ['lider'], cuadra: ['cuadra', 'hogar'], monte: ['monte', 'meseta'], concurso: ['concurso'], orbita: ['orbita'], perihelio: ['perihelio', 'viaje'] };
