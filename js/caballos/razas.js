// Razas de verdad, sus capas y su carácter. Las notas van de 1 a 10.
// forma: alto (a la cruz, en metros), cuerpo (grosor), pata (hueso), largo de pata, cuello, arco del cuello, cabeza, perfil (+ acarnerado, - cóncavo), crin, cola, cernejas
const F = (alto, cuerpo, pata, largo, cuello, arco, cabeza, perfil, crin, cola, cern) => ({ alto, cuerpo, pata, largo, cuello, arco, cabeza, perfil, crin, cola, cern });
export const RAZAS = {
  pre: { n: 'Pura Raza Española', de: 'España', precio: 900, forma: F(1.58, 1.04, 1, 1, 1.12, 0.8, 1, 0.5, 0.52, 1.1, 0), dotes: { velocidad: 6, salto: 7, fondo: 7, temple: 9 }, capas: ['tordo', 'tordorodado', 'castano', 'negro'], txt: 'Elegante y noble. Aprende rápido y luce como nadie en las figuras.' },
  arabe: { n: 'Árabe', de: 'Península arábiga', precio: 950, forma: F(1.5, 0.93, 0.9, 1.02, 0.92, 0.75, 0.92, -0.9, 0.42, 1.05, 0), dotes: { velocidad: 8, salto: 6, fondo: 10, temple: 5 }, capas: ['tordo', 'alazan', 'castano', 'negro'], txt: 'Perfil cóncavo y cola en alto. Puede pasarse el día en la montaña.' },
  psi: { n: 'Pura Sangre Inglés', de: 'Inglaterra', precio: 1100, forma: F(1.64, 0.9, 0.9, 1.08, 0.92, 0.2, 0.96, 0, 0.26, 0.95, 0), dotes: { velocidad: 10, salto: 8, fondo: 6, temple: 3 }, capas: ['castano', 'alazan', 'zaino', 'tordo'], txt: 'El más rápido. Sensible: si lo aprietas de más, se pone nervioso.' },
  hanoveriano: { n: 'Hannoveriano', de: 'Alemania', precio: 1300, forma: F(1.68, 1, 1.02, 1.05, 1, 0.45, 1, 0.1, 0.24, 1, 0), dotes: { velocidad: 7, salto: 10, fondo: 7, temple: 7 }, capas: ['castano', 'alazan', 'zaino', 'negro'], txt: 'Nacido para el salto y la doma. Grande, potente y sensato.' },
  frison: { n: 'Frisón', de: 'Frisia, Países Bajos', precio: 1200, forma: F(1.62, 1.1, 1.1, 0.99, 1.14, 1, 1, 0.1, 0.62, 1.25, 0.9), dotes: { velocidad: 5, salto: 5, fondo: 6, temple: 9 }, capas: ['negro'], txt: 'Negro entero, crines larguísimas y trote de cuento.' },
  cuarto: { n: 'Cuarto de Milla', de: 'Estados Unidos', precio: 850, forma: F(1.52, 1.12, 1, 0.96, 1, 0.1, 0.94, 0, 0.32, 1, 0), dotes: { velocidad: 9, salto: 6, fondo: 5, temple: 9 }, capas: ['alazan', 'palomino', 'bayo', 'castano'], txt: 'Arranca como un cohete en distancias cortas. Un trozo de pan.' },
  appaloosa: { n: 'Appaloosa', de: 'Estados Unidos', precio: 880, forma: F(1.53, 1.03, 0.98, 0.99, 0.98, 0.1, 0.98, 0, 0.2, 0.75, 0), dotes: { velocidad: 7, salto: 7, fondo: 8, temple: 7 }, capas: ['leopardo', 'manta'], txt: 'Cada uno lleva sus manchas. Pisa seguro entre piedras.' },
  akhal: { n: 'Akhal-Teke', de: 'Turkmenistán', precio: 1500, forma: F(1.58, 0.84, 0.86, 1.08, 0.86, 0.1, 0.96, 0.1, 0.14, 0.85, 0), dotes: { velocidad: 9, salto: 8, fondo: 10, temple: 4 }, capas: ['dorado', 'perla', 'zaino'], txt: 'Fino como un galgo y con un pelo que brilla como el metal.' },
  asturcon: { n: 'Asturcón', de: 'Asturias, España', precio: 600, forma: F(1.27, 1.12, 1.02, 0.88, 1.02, 0.3, 1.05, 0, 0.42, 1.1, 0.25), dotes: { velocidad: 4, salto: 5, fondo: 9, temple: 7 }, capas: ['negro', 'zaino'], txt: 'Pequeño y duro. La montaña es su casa desde hace siglos.' },
  haflinger: { n: 'Haflinger', de: 'Tirol', precio: 750, forma: F(1.44, 1.14, 1.06, 0.92, 1.08, 0.5, 1, -0.1, 0.5, 1.1, 0.25), dotes: { velocidad: 5, salto: 5, fondo: 9, temple: 9 }, capas: ['crinblanca'], txt: 'Dorado con crines blancas. Sube cuestas sin despeinarse.' },
  shetland: { n: 'Poni de Shetland', de: 'Escocia', precio: 500, forma: F(1.02, 1.3, 1.16, 0.76, 1.2, 0.4, 1.16, 0, 0.58, 1.2, 0.5), dotes: { velocidad: 3, salto: 4, fondo: 7, temple: 6 }, capas: ['alazan', 'negro', 'pio', 'crinblanca'], txt: 'Un metro de caballo y diez de cabezonería.' },
  shire: { n: 'Shire', de: 'Inglaterra', precio: 1250, forma: F(1.78, 1.22, 1.34, 1.02, 1.14, 0.4, 1.12, 0.6, 0.36, 0.95, 1.3), dotes: { velocidad: 4, salto: 3, fondo: 8, temple: 10 }, capas: ['negroblanco', 'zaino', 'tordo'], txt: 'Un gigante con campanas de pelo en los cascos. Todo corazón.' },
  pinto: { n: 'Paint Horse', de: 'Estados Unidos', precio: 900, forma: F(1.53, 1.08, 1, 0.98, 1, 0.1, 0.96, 0, 0.32, 1, 0), dotes: { velocidad: 8, salto: 7, fondo: 6, temple: 8 }, capas: ['pio', 'pionegro'], txt: 'Manchas grandes de dos colores: no hay dos iguales.' },
  islandes: { n: 'Islandés', de: 'Islandia', precio: 800, forma: F(1.38, 1.13, 1.05, 0.9, 1.06, 0.4, 1.06, 0, 0.56, 1.2, 0.35), dotes: { velocidad: 6, salto: 5, fondo: 10, temple: 8 }, capas: ['bayo', 'plata', 'pio', 'castano'], txt: 'Pelo de abrigo y paso comodísimo. La nieve ni la nota.' },
};
// Fauna del monte: misma anatomía, otras medidas
RAZAS.ciervo = { oculta: true, n: 'Ciervo', forma: F(1.18, 0.8, 0.72, 1.1, 0.74, 0.2, 0.74, 0, 0.05, 0.16, 0), dotes: { velocidad: 9, salto: 9, fondo: 9, temple: 1 }, capas: ['ciervo'] };
export const ELEGIBLES = Object.keys(RAZAS).filter((k) => !RAZAS[k].oculta);
// Capas: pelo, cabos (crin, cola y patas bajas), y dibujo
export const CAPAS = {
  tordo: { n: 'Tordo', pelo: '#dcd8d0', cabos: '#e9e6df', patas: '#9b9791', hocico: '#4a4644', moteado: 0.25 },
  tordorodado: { n: 'Tordo rodado', pelo: '#8f8f93', cabos: '#d9d7d3', patas: '#4c4a4c', hocico: '#2f2d2e', rodado: 1 },
  castano: { n: 'Castaño', pelo: '#7a3f20', cabos: '#17110e', patas: '#1c1411', hocico: '#2a1c16', puntas: 1 },
  zaino: { n: 'Zaino', pelo: '#3a2219', cabos: '#130f0d', patas: '#17110e', hocico: '#4a2f20', puntas: 0.7 },
  alazan: { n: 'Alazán', pelo: '#a4552a', cabos: '#b5693a', patas: '#96491f', hocico: '#7c4a34' },
  negro: { n: 'Negro', pelo: '#1b191b', cabos: '#121113', patas: '#151315', hocico: '#1c1a1b' },
  negroblanco: { n: 'Negro calzado', pelo: '#1d1a1b', cabos: '#141214', patas: '#1a1718', hocico: '#2a2627', calzado: 1 },
  palomino: { n: 'Palomino', pelo: '#cf9a4e', cabos: '#f3ead2', patas: '#c9954f', hocico: '#6d5140' },
  crinblanca: { n: 'Alazán crin blanca', pelo: '#b87434', cabos: '#f4ecd6', patas: '#c08a50', hocico: '#a9805c', vientre: 1 },
  bayo: { n: 'Bayo', pelo: '#c79a5e', cabos: '#1d1613', patas: '#231a16', hocico: '#33261f', puntas: 1, raya: 1 },
  plata: { n: 'Negro plata', pelo: '#46332b', cabos: '#d5c7b0', patas: '#3a2a24', hocico: '#2c211d', rodado: 0.4 },
  dorado: { n: 'Dorado', pelo: '#c98f3c', cabos: '#7a4a22', patas: '#a87030', hocico: '#5f4636', metal: 1 },
  perla: { n: 'Perla', pelo: '#ead9b8', cabos: '#f1e6cc', patas: '#e2cda6', hocico: '#c69a86', metal: 1, claros: 1 },
  leopardo: { n: 'Leopardo', pelo: '#ece7de', cabos: '#cfc7ba', patas: '#d5cec2', hocico: '#8c6d62', motas: '#3a251b' },
  manta: { n: 'Manta nevada', pelo: '#6b3a20', cabos: '#1f1612', patas: '#2a1d17', hocico: '#6a4a3c', manta: '#efeae0', motas: '#4a2c1c' },
  pio: { n: 'Pío alazán', pelo: '#9a4f28', cabos: '#e9dfd0', patas: '#efe9de', hocico: '#c08f80', pio: '#f2ede3', calzado: 1 },
  ciervo: { n: 'Ciervo', pelo: '#8a5a34', cabos: '#c9a878', patas: '#7a5232', hocico: '#2a1c14', vientre: 1 },
  pionegro: { n: 'Pío negro', pelo: '#1f1b1c', cabos: '#1a1718', patas: '#f0ece4', hocico: '#6f5550', pio: '#f3efe8', calzado: 1 },
};
export const DOTES = { velocidad: 'Velocidad', salto: 'Salto', fondo: 'Fondo', temple: 'Temple' };
export const CARACTERES = [
  { id: 'goloso', n: 'Goloso', txt: 'Haría cualquier cosa por una zanahoria.' }, { id: 'curioso', n: 'Curioso', txt: 'Encuentra más cosas en los paseos.' }, { id: 'mimoso', n: 'Mimoso', txt: 'Las caricias le valen el doble.' },
  { id: 'valiente', n: 'Valiente', txt: 'Rara vez se planta ante un salto.' }, { id: 'juguetón', n: 'Juguetón', txt: 'Aprende los trucos antes.' }, { id: 'tranquilo', n: 'Tranquilo', txt: 'Se cansa menos.' },
];
export const NOMBRES = ['Trueno', 'Canela', 'Romero', 'Luna', 'Bandolero', 'Niebla', 'Almendro', 'Estrella', 'Jarama', 'Azahar', 'Pícaro', 'Nevada', 'Regalado', 'Brisa', 'Tizón', 'Aurora', 'Guadarrama', 'Marqués', 'Lluvia', 'Zafiro', 'Bravío', 'Miel', 'Cometa', 'Ventisca'];
// Marcas de la cara y calcetines
export const CARAS = ['nada', 'lucero', 'cordon', 'careto'];
export function dado(txt) { let s = 2166136261; for (const c of String(txt)) s = Math.imul(s ^ c.charCodeAt(0), 16777619); return () => { s = Math.imul(s ^ (s >>> 15), 2246822507); s = Math.imul(s ^ (s >>> 13), 3266489909); s ^= s >>> 16; return (s >>> 0) / 4294967296; }; }
export function nacer(raza, azar = Math.random) {
  const R = RAZAS[raza], e = (l) => l[Math.floor(azar() * l.length)], capa = e(R.capas), C = CAPAS[capa];
  return { raza, capa, sexo: azar() < 0.5 ? 'yegua' : 'caballo', cara: C.motas || R.oculta || capa.startsWith('tordo') ? 'nada' : e(CARAS), calcetines: [0, 0, 0, 0].map(() => (C.calzado ? 0.8 + azar() * 0.2 : azar() < 0.35 && capa !== 'negro' && !R.oculta ? 0.25 + azar() * 0.5 : 0)), semilla: Math.floor(azar() * 1e6), caracter: e(CARACTERES).id, dotes: Object.fromEntries(Object.keys(DOTES).map((k) => [k, Math.max(1, Math.min(10, R.dotes[k] + Math.round((azar() - 0.5) * 2)))])) };
}
