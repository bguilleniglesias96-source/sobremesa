// España en casillas: ciudades, autovías, cuevas y gimnasios. Cada zona se genera siempre igual a partir de su nombre.
import { porNombre } from './datos.js';

export function semilla(txt) {
  let s = 2166136261;
  for (const c of txt) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
  return () => { s = Math.imul(s ^ (s >>> 15), 2246822507); s = Math.imul(s ^ (s >>> 13), 3266489909); s ^= s >>> 16; return (s >>> 0) / 4294967296; };
}
// Los líderes solo dicen frases suyas recogidas en prensa o en el Diario de Sesiones; lo demás son gestos.
export const LIDERES = {
  alcala: { n: 'Manuel Azaña', cargo: 'Presidente del Gobierno y de la Segunda República', medalla: 'Medalla Cigüeña', tipo: 'roca', a: [0, 6, 8, 1, 1, 9, 3, 2], frase: '«Si política es el arte de gobernar a un pueblo, hagamos todos política y cuanta más mejor».', fin: 'Se limpia las gafas despacio y te estrecha la mano.', eq: [['Adoquín', 11], ['Cantín', 12], ['Quesín', 13]] },
  avila: { n: 'Adolfo Suárez', cargo: 'Presidente del Gobierno, 1976-1981', medalla: 'Medalla Muralla', tipo: 'huerta', a: [0, 0, 10, 0, 1, 1, 3], frase: '«Puedo prometer y prometo».', fin: 'Sonríe, se levanta y te cede el sitio.', eq: [['Ajito', 16], ['Tomatín', 17], ['Dehesón', 19]] },
  valladolid: { n: 'José María Aznar', cargo: 'Presidente del Gobierno, 1996-2004', medalla: 'Medalla Pisuerga', tipo: 'chispa', a: [0, 1, 10, 7, 1, 9, 3], frase: '«España va bien».', fin: 'Se atusa el bigote y asiente una sola vez.', eq: [['Farolazo', 22], ['Metrillo', 22], ['Enchufón', 24]] },
  leon: { n: 'José Luis R. Zapatero', cargo: 'Presidente del Gobierno, 2004-2011', medalla: 'Medalla Vidriera', tipo: 'huerta', a: [0, 1, 10, 0, 1, 1, 4], frase: '«La tierra no pertenece a nadie, salvo al viento».', fin: 'Arquea una ceja y te da la medalla.', eq: [['Girasolazo', 26], ['Azafrana', 27], ['Caracolón', 26], ['Naranjazo', 28]] },
  barcelona: { n: 'Estanislao Figueras', cargo: 'Primer presidente de la Primera República, 1873', medalla: 'Medalla Panot', tipo: 'marea', a: [0, 6, 11, 2, 1, 11, 3, 2], frase: '«Señores, voy a serles franco: estoy hasta los cojones de todos nosotros». (Se la atribuyen; hay quien duda de que la dijera).', fin: 'Coge el sombrero y pregunta a qué hora sale el próximo tren a París.', eq: [['Merluzo', 32], ['Calamarón', 33], ['Mejillonazo', 33], ['Carabinazo', 35]] },
  sevilla: { n: 'Felipe González', cargo: 'Presidente del Gobierno, 1982-1996', medalla: 'Medalla Azahar', tipo: 'brasa', a: [0, 9, 10, 0, 1, 8, 5], frase: '«Todo expresidente es como un jarrón chino grande en un apartamento pequeño».', fin: 'Riega un bonsái y te guiña un ojo.', eq: [['Abanicora', 37], ['Picantón', 38], ['Solagarto', 39], ['Toronazo', 40]] },
  ribadeo: { n: 'Leopoldo Calvo-Sotelo', cargo: 'Presidente del Gobierno, 1981-1982', medalla: 'Medalla Faro', tipo: 'chispa', a: [0, 6, 11, 1, 1, 11, 3, 1], frase: '«La transición ha terminado, la democracia está hecha, aunque todavía quede mucho Estado por hacer».', fin: 'Cierra la tapa del piano sin hacer ruido.', eq: [['Lucerazo', 41], ['Metropolo', 42], ['Tronador', 43], ['Gigantón', 44]] },
  pontevedra: { n: 'Mariano Rajoy', cargo: 'Presidente del Gobierno, 2011-2018', medalla: 'Medalla Vieira', tipo: 'marea', a: [0, 6, 10, 5, 1, 1, 3], frase: '«Un vaso es un vaso y un plato es un plato».', fin: 'Mira el reloj y se va a caminar rápido.', eq: [['Boqueronte', 45], ['Charcón', 45], ['Chaparrazo', 47], ['Pulpotente', 48]] },
  moncloa: { n: 'Pedro Sánchez', cargo: 'Presidente del Gobierno desde 2018, en funciones', medalla: 'Medalla Moncloa', tipo: 'comun', a: [0, 0, 0, 0, 1, 1, 1, 1], frase: '«No es no».', fin: 'Se abrocha la chaqueta y aplaude tres veces.', eq: [['Gargolazo', 50], ['Fallardón', 51], ['Jamontaña', 51], ['Gigantón', 52], ['Albuferión', 53], ['Curadón', 54]] },
};
export const GIMNASIOS = ['alcala', 'avila', 'valladolid', 'leon', 'barcelona', 'sevilla', 'ribadeo', 'pontevedra'];

const C = (n, x, y, sal, mas = {}) => ({ tipo: 'ciudad', n, x, y, w: mas.mar === 'E' ? 58 : 50, h: mas.mar === 'S' ? 40 : 34, sal, ...mas });
const R = (n, x, y, w, h, sal, bio, sv, mas = {}) => ({ tipo: 'ruta', n, x, y, w, h, sal, bio, sv, ...mas });
// sal: lado → [zona, lado de llegada, qué hace falta]. Los lados E2 y S2 son una segunda salida.
export const ZONAS = {
  trescantos: C('Tres Cantos', 49, 39, { S: ['m607', 'N'] }, { mon: 'cantos', casas: ['ladrillo', '#a0654f'], lema: 'Donde empieza todo', mus: 'trescantos' }),
  m607: R('M-607 · Carretera de Colmenar', 49, 41, 26, 34, { N: ['trescantos', 'S'], S: ['madrid', 'N'] }, 'campo', [['Bellotín', 3], ['Charquín', 2], ['Adoquín', 2], ['Tostadín', 2], ['Ajito', 2], ['Patinín', 1]], { nv: [2, 4], ent: 2 }),
  madrid: C('Madrid', 48.5, 43, { N: ['m607', 'S'], E: ['a2', 'O'], O: ['a6', 'E', 1], E2: ['a3', 'O', 4], S: ['a4', 'N', 5] }, { casas: ['', '#ead6b0'], lema: 'De aquí al cielo', mus: 'capital', w: 76, h: 72, aero: ['laspalmas', 'santacruz', 'palma'] }),
  a2: R('A-2 · Corredor del Henares', 51.5, 41.8, 46, 24, { O: ['madrid', 'E'], E: ['alcala', 'O'] }, 'campo', [['Metrillo', 1], ['Cantín', 3], ['Farolín', 2], ['Padroncín', 2], ['Pepinillo', 2], ['Gotelín', 2], ['Miaulín', 1]], { nv: [4, 8], ent: 4, banda: 1 }),
  alcala: C('Alcalá de Henares', 55, 41, { O: ['a2', 'E'], E: ['a2b', 'O', 4] }, { mon: 'quijote', casas: ['museo', '#d3a07a'], lema: 'Cuna de Cervantes y pueblo de cigüeñas', mus: 'medieval' }),
  a6: R('A-6 · Puerto de Guadarrama', 43.5, 40, 46, 26, { E: ['madrid', 'O'], O: ['avila', 'E'] }, 'sierra', [['Verraquín', 3], ['Lagartijo', 2], ['Caracolín', 2], ['Arquín', 2], ['Cerillo', 2], ['Tormentín', 1], ['Toretín', 1]], { nv: [10, 14], ent: 4, hito: 'acueducto' }),
  avila: C('Ávila', 39, 39, { E: ['a6', 'O'], N: ['nvi', 'S'] }, { mon: 'verraco', borde: 'muralla', casas: ['', '#cdb489'], lema: 'Dos kilómetros y medio de muralla', mus: 'medieval' }),
  nvi: R('A-6 · Campos de Tordesillas', 38.5, 33.5, 28, 40, { S: ['avila', 'N'], N: ['valladolid', 'S'] }, 'mancha', [['Girasolín', 3], ['Chicharrín', 3], ['Quesín', 2], ['Abaniquín', 2], ['Ladrillín', 2], ['Churrito', 2]], { nv: [15, 19], ent: 4 }),
  valladolid: C('Valladolid', 40, 28.5, { S: ['nvi', 'N'], N: ['a66', 'S'], E: ['atapuerca', 'O', 6] }, { mon: 'fuente', casas: ['', '#d9a98b'], lema: 'Pisuerga, pincho y niebla', mus: 'meseta' }),
  a66: R('A-60 · Tierra de Campos', 37, 22.5, 28, 40, { S: ['valladolid', 'N'], N: ['leon', 'S'] }, 'mancha', [['Molinillo', 2], ['Dolmenín', 2], ['Torazo', 2], ['Lucerín', 2], ['Azafrín', 2], ['Cafelito', 2], ['Bolardín', 2]], { nv: [20, 24], ent: 4, banda: 2 }),
  leon: C('León', 34, 16.5, { S: ['a66', 'N'], O: ['a6b', 'E', 6] }, { mon: 'catedral', casas: ['', '#d8c39a'], lema: 'Pulchra leonina y tapa gratis', mus: 'medieval' }),
  a3: R('A-3 · Tarancón', 56, 48.5, 48, 24, { O: ['madrid', 'E2'], E: ['motilla', 'O'] }, 'mancha', [['Manchegón', 2], ['Azafrín', 2], ['Molinillo', 3], ['Pepinazo', 2], ['Siestón', 1], ['Ajazo', 2], ['Chicharrón', 2]], { nv: [25, 28], ent: 4 }),
  motilla: C('Motilla del Palancar', 63, 52, { O: ['a3', 'E'], E: ['a3b', 'O'] }, { mon: 'gasolinera', casas: ['', '#efe6d2'], lema: 'Parada obligatoria a mitad de camino', mus: 'meseta', pueblo: true }),
  a3b: R('A-3 · Hoces del Cabriel', 68.5, 51.5, 46, 26, { O: ['motilla', 'E'], E: ['valencia', 'O'] }, 'campo', [['Naranjín', 3], ['Petardín', 1], ['Tomatón', 2], ['Goterón', 2], ['Gargolín', 2], ['Lagartorro', 2], ['Caracolón', 2]], { nv: [28, 31], ent: 4 }),
  valencia: C('Valencia', 74, 51, { O: ['a3b', 'E'], S: ['albufera', 'N'] }, { mon: 'agora', mon2: 'ojo', mar: 'E', casas: ['azulejo', '#4f9a6a'], lema: 'Luz, pólvora y arroz', mus: 'mediterranea', puerto: ['palma'] }),
  albufera: R("L'Albufera", 74.5, 56, 32, 32, { N: ['valencia', 'S'] }, 'lago', [['Estanquero', 3], ['Gambón', 2], ['Naranjazo', 2], ['Charcón', 2]], { nv: [30, 34], ent: 2, leyenda: 'Albuferión', lniv: 45 }),
  a2b: R('A-2 · Alcarria y Moncayo', 62, 34, 50, 26, { O: ['alcala', 'E'], E: ['zaragoza', 'O'] }, 'sierra', [['Quemachón', 2], ['Dolmenón', 1], ['Verracón', 2], ['Tormentín', 3], ['Mecherón', 2], ['Audiolargo', 2]], { nv: [29, 32], ent: 5 }),
  zaragoza: C('Zaragoza', 67, 28.5, { O: ['a2b', 'E'], E: ['ap2', 'O'] }, { mon: 'pilar', casas: ['', '#c98f66'], lema: 'Aquí el cierzo te peina', mus: 'jota' }),
  ap2: R('AP-2 · Los Monegros', 76, 27.5, 48, 24, { O: ['zaragoza', 'E'], E: ['barcelona', 'O'] }, 'desierto', [['Lagartorro', 2], ['Bolardón', 2], ['Calçotín', 3], ['Cantorro', 2], ['Turroncín', 2], ['Patinazo', 2]], { nv: [31, 34], ent: 5, banda: 4 }),
  barcelona: C('Barcelona', 86, 27, { O: ['ap2', 'E'] }, { mon: 'sagrada', mar: 'S', casas: ['', '#e4c79a'], lema: 'Todas las manzanas con chaflán', mus: 'mediterranea', mon2: 'torreglories', puerto: ['palma'], aero: ['laspalmas', 'santacruz', 'palma'] }),
  a4: R('A-4 · Despeñaperros', 47, 59, 28, 46, { N: ['madrid', 'S'], S: ['sevilla', 'N'] }, 'dehesa', [['Olivín', 1], ['Dehesón', 3], ['Torazo', 2], ['Porrazo', 2], ['Molinón', 2], ['Quemachón', 2], ['Miaultaje', 1]], { nv: [34, 38], ent: 5 }),
  sevilla: C('Sevilla', 35, 73, { N: ['a4', 'S'], O: ['donana', 'E'], S: ['estrecho', 'N'] }, { mon: 'giralda', mon2: 'torredeloro', casas: ['', '#f0d9a0'], lema: 'Cuarenta y dos a la sombra', mus: 'andaluza' }),
  donana: R('Doñana', 28.5, 75, 40, 28, { E: ['sevilla', 'O'] }, 'bosque', [['Estanquero', 2], ['Jamontaña', 1], ['Girasolazo', 2], ['Caracolón', 2], ['Chicharrón', 2]], { nv: [36, 40], ent: 2, leyenda: 'Encinarca', lniv: 48 }),
  estrecho: R('Tarifa y el Estrecho', 34, 82, 34, 34, { N: ['sevilla', 'S'] }, 'costa', [['Tronador', 1], ['Boqueronte', 2], ['Abanicora', 2], ['Merluzo', 2]], { nv: [38, 42], ent: 2, leyenda: 'Levantrón', lniv: 50 }),
  teide: R('El Teide', 7, 88, 30, 30, { N: ['santacruz', 'S', 9] }, 'volcan', [['Solagarto', 2], ['Hoguerón', 2], ['Cantazo', 2], ['Turronazo', 2]], { nv: [48, 53], ent: 0, leyenda: 'Teidón', lniv: 58 }),
  atapuerca: R('Atapuerca', 47, 25.5, 32, 28, { O: ['valladolid', 'E'] }, 'cueva', [['Cantorro', 3], ['Gargolín', 2], ['Verracón', 2], ['Dolmenón', 2], ['Acueduzo', 1]], { nv: [34, 39], ent: 1, leyenda: 'Iberolito', lniv: 47 }),
  a6b: R('A-6 · O Cebreiro', 27, 14, 48, 28, { E: ['leon', 'O'], O: ['ribadeo', 'E'] }, 'galicia', [['Pulpeiro', 1], ['Picantón', 2], ['Mejillete', 2], ['Goterón', 3], ['Farolazo', 2], ['Dehesón', 2], ['Lucerazo', 2]], { nv: [38, 42], ent: 5, banda: 5 }),
  ribadeo: C('Ribadeo', 22, 8.5, { E: ['a6b', 'O'], O: ['rias', 'E'] }, { mon: 'faro', mar: 'N', casas: ['', '#dfe3e4'], lema: 'La última marea antes de Asturias', mus: 'gallega', pueblo: true }),
  rias: R('Rías Baixas', 13, 13, 32, 42, { E: ['ribadeo', 'O'], S: ['pontevedra', 'N'] }, 'mar', [['Mejillonazo', 2], ['Calamarón', 2], ['Pulpeiro', 1], ['Audiolargo', 1]], { nv: [41, 45], ent: 4 }),
  pontevedra: C('Pontevedra', 11.5, 19, { N: ['rias', 'S'] }, { mon: 'horreo', casas: ['', '#b9b4a8'], lema: 'Ciudad sin coches', mus: 'gallega' }),
  palma: C('Palma', 93, 47, {}, { mon: 'catedral', mon2: 'molinoviento', mar: 'S', casas: ['', '#e8c890'], lema: 'La isla de la calma, menos en agosto', mus: 'mediterranea', puerto: ['valencia', 'barcelona'], aero: ['madrid', 'barcelona'] }),
  laspalmas: C('Las Palmas', 20, 87, {}, { mon: 'faro', mon2: 'dunas', mar: 'S', casas: ['', '#f0b46a'], lema: 'Primavera los doce meses', mus: 'canaria', puerto: ['santacruz'], aero: ['madrid', 'barcelona'] }),
  santacruz: C('Santa Cruz de Tenerife', 9, 84, { S: ['teide', 'N', 9] }, { mon: 'auditorio', mar: 'N', casas: ['', '#e58a6a'], lema: 'Carnaval, papas y mojo', mus: 'canaria', puerto: ['laspalmas'], aero: ['madrid', 'barcelona'] }),
};
const AGUA = { campo: ['Charquín', 'Gotelín'], sierra: ['Botijín', 'Charquín'], mancha: ['Botijín', 'Botijón'], lago: ['Boquerín', 'Gambón', 'Estanquero', 'Merlucín'], costa: ['Boqueronte', 'Calamarín', 'Merluzo'], mar: ['Merluzo', 'Mejillonazo', 'Calamarón', 'Boqueronte', 'Gambón'], bosque: ['Charcón', 'Retirín'], galicia: ['Mejillete', 'Merlucín'] };
export const VIAJABLES = Object.keys(ZONAS).filter((k) => ZONAS[k].tipo === 'ciudad');

// Hospitales públicos (o centro de salud, donde no hay hospital)
export const HOSPITAL = { trescantos: 'Centro de Salud', madrid: 'Hospital La Paz', alcala: 'Hospital Príncipe de Asturias', avila: 'Hospital Ntra. Sra. de Sonsoles', valladolid: 'Hospital Río Hortega', leon: 'Hospital de León', motilla: 'Centro de Salud', valencia: 'Hospital La Fe', zaragoza: 'Hospital Miguel Servet', barcelona: "Hospital Vall d'Hebron", sevilla: 'Hospital Virgen del Rocío', ribadeo: 'Centro de Salud', pontevedra: 'Hospital Montecelo', palma: 'Hospital Son Espases', laspalmas: 'Hospital Doctor Negrín', santacruz: 'Hospital de La Candelaria' };
export const tiendaDe = (id) => (VIAJABLES.indexOf(id) % 2 ? 'Mercadoña' : 'Ahorramenos');

// Gente inventada que te encuentras por ahí.
const GENTE = [['Dominguero', 'Paco'], ['Jubilado de obra', 'Anselmo'], ['Repartidora', 'Lucía'], ['Opositor', 'Rubén'], ['Peregrina', 'Carmiña'], ['Camarero', 'Toñín'], ['Tuno', 'Beltrán'], ['Runner', 'Vanesa'], ['Cuñado', 'Íñigo'], ['Becaria', 'Noa'], ['Pescadero', 'Quique'], ['Abuela', 'Remedios'], ['Camionera', 'Loli'], ['Ciclista', 'Gorka'], ['Farmacéutico', 'Damián'], ['Turista', 'Günther'], ['Pastora', 'Aldara'], ['Informático', 'Nacho'], ['Surfista', 'Marea'], ['Feriante', 'Curro'], ['Notaria', 'Pilar'], ['Vigilante', 'Mateo'], ['Jardinera', 'Flor'], ['Taxista', 'Germán'], ['Universitario', 'Dani'], ['Chef', 'Amparo'], ['Guiri', 'Kevin'], ['Costalero', 'Rafa'], ['Gaitero', 'Brais'], ['Castellera', 'Mireia'], ['Panadero', 'Fermín'], ['Influencer', 'Zoe']];
const RETOS = ['Mi cuñado me ha dicho que así no se lanza una caja. Verás tú.', 'Llevo aquí parado desde la hora del vermú. ¡A luchar!', '¿Tú sabes quién soy yo? Yo tampoco, pero vamos.', 'Si ganas, te digo dónde aparcar.', 'Esto lo arreglo yo en dos turnos.', '¡Eh! Has pisado mi sombra.', 'Vengo entrenando desde el puente de la Constitución.', 'No tengo prisa: el atasco dura hasta Navidad.', 'Mis huevones son de corral. Los tuyos, ya veremos.', 'Un combate y una caña, por ese orden.', 'Me quedan cinco minutos de descanso. Me sobran cuatro.', 'A mí me enseñó mi abuela, y a mi abuela no le gana nadie.'];
const CAES = ['Pues me vuelvo a casa.', 'La próxima invitas tú.', 'Habrá sido el sol.', 'Esto en mi pueblo no pasa.', 'Enhorabuena. De mala gana, pero enhorabuena.', 'Apúntatelo, que no se repite.'];
const CHARLAS = ['Si una caja no funciona, cánsalo primero: con poca vida entran mejor.', 'Dormidos o con calambres se dejan meter en la caja mucho antes.', 'Brasa gana a Huerta y a Chispa. Marea gana a Brasa y a Roca. Apúntatelo.', 'Huerta puede con Marea y con Roca. Chispa, con Marea y con Huerta.', 'Roca aplasta a Brasa y a Chispa. Lo dice hasta el del bar.', 'En la hierba alta hay huevones salvajes. Por el asfalto vas tranquilo.', 'El menú del día del bar deja a tu equipo como nuevo. Y es gratis.', 'Dicen que hay cinco legendarios, uno por cada tipo.', 'La Banda de la Sartén va diciendo que quiere hacer la tortilla más grande del mundo.', 'Tortilla con cebolla. Fin de la conversación.', 'Tortilla sin cebolla. Fin de la conversación.', 'Desde la boca de metro puedes volver a cualquier ciudad que hayas pisado.', 'El Huevo de Colón se quedó de pie él solo. Eso no lo hace cualquiera.', 'Hay huevones de color raro. Uno de cada noventa. Yo vi uno y no llevaba cajas.'];

const cache = new Map();
export function zona(id) {
  if (!cache.has(id)) cache.set(id, id.startsWith('gim-') ? gimnasio(id) : id.startsWith('int:') ? interior(id) : id === 'madrid' ? madrid() : ZONAS[id].tipo === 'ciudad' ? ciudad(id) : ruta(id));
  return cache.get(id);
}
// Suelo: . césped  , hierba alta  r asfalto  p paseo  a arena  ~ agua  s suelo de sala  c roca de cueva  v ceniza
function hoja(id, w, h, base) {
  const t = Array.from({ length: h }, () => Array(w).fill(base)), sol = Array.from({ length: h }, () => Array(w).fill(false));
  return { id, w, h, t, sol, objs: [], casas: [], puertas: {}, gente: [], tesoros: [], salidas: {}, dentro: (x, y) => x >= 0 && y >= 0 && x < w && y < h };
}
export const libre = (z, x, y, nada) => z.dentro(x, y) && !z.sol[y][x] && (z.t[y][x] !== '~' || nada);
const DELTA = { N: [0, -1], S: [0, 1], E: [1, 0], O: [-1, 0] };
const poner = (z, tipo, x, y, mas = {}) => { z.objs.push({ tipo, x, y, ...mas }); if (!mas.hueco) z.sol[y][x] = true; };

const pintor = (z) => (x0, y0, x1, y1, c) => { for (let y = Math.max(0, y0); y <= Math.min(z.h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(z.w - 1, x1); x++) z.t[y][x] = c; };
function construir(z, d, clase, x, y, w, mas = {}) { // un edificio en el que se puede entrar
  const k = z.casas.length, alto = { hospital: 9, tienda: 5, gimnasio: 7, moncloa: 7, laboratorio: 6, motor: 5, puerto: 6, aeropuerto: 6 }[clase] ?? (d.pueblo ? 6 : 8) + ((x * 7 + y) % 3), p = x + (w >> 1);
  z.casas.push({ x, y, w, h: 4, alto, clase, color: d.casas[1], tipo: d.casas[0], puerta: w >> 1, ...mas });
  for (let j = 0; j < 4; j++) for (let i = 0; i < w; i++) z.sol[y + j][x + i] = true;
  z.puertas[`${p},${y + 3}`] = `${clase}:${k}`;
}
function monumento(z, t, x, y, a, b, mas = {}) { z.objs.push({ tipo: t, x, y, mon: true, ...mas }); for (let j = -b; j <= b; j++) for (let i = -a; i <= a; i++) if (z.dentro(x + i, y + j)) z.sol[y + j][x + i] = true; }
function vecindad(z, id, az, sitios) {
  sitios.forEach(([x, y], k) => { if (z.dentro(x, y) && !z.sol[y][x] && !z.gente.some((g) => g.x === x && g.y === y)) z.gente.push({ id: `${id}-v${k}`, x, y, dir: 'NSEO'[Math.floor(az() * 4)], clase: 'vecino', pasea: true, famoso: k % 3 === 1, txt: CHARLAS[Math.floor(az() * CHARLAS.length)], n: GENTE[Math.floor(az() * GENTE.length)].join(' ') }); });
}
function adornar(z, az, n, tipos) { for (let k = 0; k < n; k++) { const x = 3 + Math.floor(az() * (z.w - 6)), y = 5 + Math.floor(az() * (z.h - 10)); if (z.t[y][x] === '.' && !z.sol[y][x] && !Object.keys(z.puertas).some((p) => { const [a, b] = p.split(',').map(Number); return Math.abs(a - x) < 2 && y > b && y < b + 3; })) poner(z, tipos[Math.floor(az() * tipos.length)], x, y); } }
function bordear(z, d, az) {
  const { w, h } = z;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const b = Math.min(x, y, w - 1 - x, h - 1 - y), c = z.t[y][x];
    if (b > 1 || 'rp'.includes(c)) continue;
    z.sol[y][x] = true; if (c !== '.') continue;
    if (d.borde === 'muralla') { if (b === 1 && (x + y) % 2 === 0) z.objs.push({ tipo: 'muro', x, y }); else if (b === 0 && (x * 3 + y) % 9 === 0) z.objs.push({ tipo: 'arbol', x, y }); } else if ((x + y * 2) % 3 === 0 || (b === 1 && (x + y) % 2 === 0)) z.objs.push({ tipo: az() < 0.7 ? 'arbol' : 'cipres', x, y });
  }
}
function ciudad(id) {
  const d = ZONAS[id], az = semilla(id), { w, h } = d, z = hoja(id, w, h, '.'), cx = 25, cy = 15, pinta = pintor(z);
  Object.assign(z, { n: d.n, tipo: 'ciudad', def: d, bio: 'campo' });
  const fw = d.mar === 'E' ? 47 : w - 4, ar = d.mar === 'N' ? 5 : 0, ab = d.mar === 'S' ? 31 : h - 1;
  pinta(3, 11, fw, 12, 'p'); pinta(3, 24, fw, 25, 'p'); pinta(3, 11, 4, 25, 'p'); pinta(fw - 1, 11, fw, 25, 'p');
  pinta(cx - 3, d.sal.N ? 0 : 6, cx + 3, d.sal.S ? h - 1 : 27, 'p'); pinta(d.sal.O ? 0 : 3, cy - 2, d.sal.E ? w - 1 : fw, cy + 2, 'p'); pinta(cx - 8, cy - 3, cx + 8, cy + 3, 'p');
  // calzada en cruz con rotonda
  pinta(cx - 1, d.sal.N ? 0 : 8, cx + 1, d.sal.S ? h - 1 : 25, 'r'); pinta(d.sal.O ? 0 : 5, cy - 1, d.sal.E ? w - 1 : fw - 2, cy + 1, 'r'); pinta(cx - 3, cy - 3, cx + 3, cy + 3, 'r');
  const sal = { N: [cx, 0], S: [cx, h - 1], E: [w - 1, cy], O: [0, cy] };
  for (const l in d.sal) { const [x, y] = sal[l]; z.salidas[l] = { x, y, dir: l }; }
  if (d.mar === 'E') { pinta(w - 5, 0, w - 1, h - 1, '~'); pinta(w - 9, 0, w - 6, h - 1, 'a'); }
  if (d.mar === 'S') { pinta(0, h - 4, w - 1, h - 1, '~'); pinta(0, h - 7, w - 1, h - 5, 'a'); if (d.sal.S) pinta(cx - 1, 26, cx + 1, h - 1, 'r'); }
  if (d.mar === 'N') { pinta(0, 0, w - 1, 2, '~'); pinta(0, 3, w - 1, 4, 'a'); }
  void ar; void ab;
  bordear(z, d, az);
  const casa = (clase, x, y, wd, mas) => construir(z, d, clase, x, y, wd, mas);
  casa('casa', 5, 7, 5); casa('hospital', 11, 7, 7, { rot: HOSPITAL[id] }); casa('tienda', 28, 7, 6, { rot: tiendaDe(id) });
  if (LIDERES[id]) casa('gimnasio', 35, 7, 7); else casa('casa', 35, 7, 5);
  casa(id === 'trescantos' ? 'laboratorio' : 'casa', 5, 20, 6);
  if (d.mon2) monumento(z, d.mon2, 15, 21, 2, 1); else casa('casa', 13, 20, 5);
  pinta(29, 18, 36, 25, 'p'); if (d.mon) monumento(z, d.mon, 32, 21, 2, 1);
  const extra = [...(d.puerto ? ['puerto'] : []), ...(d.aero ? ['aeropuerto'] : []), ...(['trescantos', 'valencia', 'sevilla', 'zaragoza', 'leon'].includes(id) ? ['motor'] : [])];
  if (extra[0]) casa(extra[0], 38, 20, 7); else casa('casa', 39, 20, 5);
  if (extra[1]) { if (d.mon2) { casa(extra[1], 5, 26 - 0, 7); } else casa(extra[1], 13, 26, 7); pinta(3, 30, 21, 30, 'p'); pinta(3, 25, 4, 30, 'p'); }
  poner(z, 'metro', cx - 6, cy + 5); z.puertas[`${cx - 6},${cy + 5}`] = 'metro'; z.sol[cy + 6][cx - 6] = false; z.t[cy + 5][cx - 6] = 'p'; pinta(cx - 7, cy + 4, cx - 5, cy + 7, 'p');
  z.plaza = [cx - 6, cy + 6];
  monumento(z, 'rotonda', cx, cy, 1, 1);
  for (const [x, y] of [[cx - 5, cy - 4], [cx + 5, cy - 4], [cx + 5, cy + 4], [5, 13], [fw - 2, 13], [5, 23], [fw - 2, 23], [16, 13], [38, 13], [16, 17], [38, 17], [cx - 3, 23], [cx + 3, 9]]) if (z.dentro(x, y) && !z.sol[y][x] && z.t[y][x] !== 'r') poner(z, 'farola', x, y);
  for (const [x, y] of [[cx - 8, cy - 3], [cx + 8, cy - 3], [cx + 8, cy + 3], [31, 25], [35, 25], [9, 13]]) if (!z.sol[y][x] && z.t[y][x] !== 'r') poner(z, 'banco', x, y);
  adornar(z, az, d.pueblo ? 40 : 50, d.mar ? ['palmera', 'naranjo', 'maceta', 'arbol'] : ['arbol', 'maceta', 'naranjo', 'cipres']);
  vecindad(z, id, az, [[20, 12], [30, 13], [9, 12], [42, 12], [28, 17], [8, 24], [22, 24], [40, 24], [34, 24], [18, 18]]);
  if (LIDERES[id]) z.gente.push({ id: `${id}-lema`, x: 41, y: 12, dir: 'S', clase: 'vecino', n: 'Conserje', txt: `Este es el gimnasio de ${d.n}. Dentro espera ${LIDERES[id].n}. Suele llevar huevones de tipo ${LIDERES[id].tipo}.` });
  if (d.mar) for (let k = 0; k < 6; k++) { const x = d.mar === 'E' ? w - 8 + (k % 2) : 6 + k * 7, y = d.mar === 'E' ? 4 + k * 4 : d.mar === 'S' ? h - 6 : 3; if (!z.sol[y][x] && z.t[y][x] === 'a') poner(z, 'sombrilla', x, y); }
  z.tesoros.push({ id: `${id}-t`, x: 22, y: 5 + (d.mar === 'N' ? 1 : 0), o: d.pueblo ? 'mudanza' : 'tortilla', q: 2 }); z.sol[5][22] = z.sol[6][22] = false; z.objs = z.objs.filter((o) => o.mon || o.x !== 22 || (o.y !== 5 && o.y !== 6));
  return z;
}
// Madrid, más grande: la Castellana de arriba abajo con sus torres.
function madrid() {
  const id = 'madrid', d = ZONAS[id], az = semilla(id), { w, h } = d, z = hoja(id, w, h, '.'), cx = 38, pinta = pintor(z);
  Object.assign(z, { n: d.n, tipo: 'ciudad', def: d, bio: 'campo' });
  for (const [y, a, b] of [[15, 0, w - 1], [36, 4, w - 5], [54, 4, w - 1]]) { pinta(a, y - 2, b, y + 2, 'p'); }
  pinta(cx - 4, 0, cx + 4, h - 1, 'p'); for (const x of [6, w - 7]) pinta(x - 1, 13, x + 1, 56, 'p');
  pinta(cx - 14, 44, cx + 14, 52, 'p'); // Sol y alrededores
  for (const [y, a, b] of [[15, 0, w - 1], [36, 6, w - 7], [54, 6, w - 1]]) pinta(a, y - 1, b, y + 1, 'r');
  pinta(cx - 2, 0, cx + 2, h - 1, 'r'); pinta(cx - 4, 11, cx + 4, 19, 'r'); pinta(cx - 4, 32, cx + 4, 40, 'r');
  z.salidas = { N: { x: cx, y: 0, dir: 'N' }, S: { x: cx, y: h - 1, dir: 'S' }, O: { x: 0, y: 15, dir: 'O' }, E: { x: w - 1, y: 15, dir: 'E' }, E2: { x: w - 1, y: 54, dir: 'E' } };
  bordear(z, d, az);
  const casa = (c, x, y, wd, mas) => construir(z, d, c, x, y, wd, mas);
  [0, 1, 2, 3].forEach((k) => monumento(z, `torre${k + 1}`, 47 + k * 6, 6, 1, 1, { alta: true })); // Cuatro Torres
  casa('hospital', 24, 8, 9, { rot: 'Hospital La Paz' }); casa('hospital', 9, 8, 9, { rot: 'Hospital Ramón y Cajal' });
  monumento(z, 'kioI', cx - 6, 22, 1, 1, { alta: true }); monumento(z, 'kioD', cx + 6, 22, 1, 1, { alta: true }); // plaza de Castilla
  casa('aeropuerto', 58, 20, 9); casa('casa', 48, 20, 6); casa('casa', 10, 20, 6); casa('motor', 19, 20, 8);
  casa('casa', 48, 28, 6, { tipo2: 'torre' }); casa('casa', 58, 28, 6); casa('casa', 10, 28, 6); casa('casa', 19, 28, 6); casa('tienda', 27, 28, 6, { rot: 'Mercadoña' });
  monumento(z, 'picasso', 47, 41, 1, 1, { alta: true }); monumento(z, 'puertaalcala', cx, 36, 2, 1);
  casa('moncloa', 10, 40, 9); casa('tienda', 22, 40, 6, { rot: 'Ahorramenos' }); casa('casa', 53, 40, 6); casa('casa', 61, 40, 6);
  monumento(z, 'oso', cx + 8, 48, 1, 1); monumento(z, 'carlos', cx - 11, 48, 2, 1);
  casa('casa', 10, 47, 6); casa('casa', 19, 47, 5); casa('casa', 55, 47, 6);
  casa('casa', 10, 58, 6); casa('casa', 19, 58, 6); casa('casa', 27, 58, 5); casa('casa', 46, 58, 6); casa('casa', 60, 58, 6);
  monumento(z, 'alcachofa', cx + 16, 59, 1, 1);
  for (const y of [12, 24, 32, 44, 51, 62]) pinta(8, y, w - 9, y, z.t[y][8] === 'r' ? 'r' : 'p');
  pinta(cx - 2, 0, cx + 2, h - 1, 'r');
  for (const m of [[cx - 7, 46], [cx + 7, 27]]) { poner(z, 'metro', ...m); z.puertas[`${m[0]},${m[1]}`] = 'metro'; pinta(m[0] - 1, m[1], m[0] + 1, m[1] + 2, 'p'); }
  z.plaza = [cx - 7, 47];
  for (let y = 4; y < h - 3; y += 6) for (const x of [cx - 4, cx + 4]) if (!z.sol[y][x] && z.t[y][x] === 'p') poner(z, 'farola', x, y);
  for (let x = 9; x < w - 8; x += 7) for (const y of [13, 17, 34, 38, 52, 56]) if (!z.sol[y][x] && z.t[y][x] === 'p') poner(z, (x + y) % 3 ? 'farola' : 'arbol', x, y);
  for (const [x, y] of [[cx - 5, 50], [cx + 5, 50], [cx + 5, 45], [cx - 12, 51], [cx + 12, 51]]) if (!z.sol[y][x]) poner(z, 'banco', x, y);
  adornar(z, az, 120, ['arbol', 'arbol', 'maceta', 'cipres']);
  vecindad(z, id, az, [[cx - 6, 49], [cx + 5, 47], [cx + 10, 51], [cx - 12, 46], [30, 12], [18, 12], [52, 12], [62, 24], [52, 24], [24, 24], [14, 32], [30, 32], [56, 32], [24, 44], [14, 44], [58, 44], [cx - 5, 61], [16, 62], [50, 62], [cx + 5, 30]]);
  z.tesoros.push({ id: 'madrid-t', x: 7, y: 63, o: 'tortilla', q: 3 }); z.sol[63][7] = false; z.objs = z.objs.filter((o) => o.mon || o.x !== 7 || o.y !== 63);
  return z;
}

const BASE = { cueva: 'c', desierto: 'a', volcan: 'v', costa: 'a' };
const ARBOLES = { campo: ['arbol', 'arbol', 'pino', 'cipres'], sierra: ['pino', 'pino', 'arbol', 'penasco'], mancha: ['vid', 'olivo', 'pino'], desierto: ['penasco', 'mata', 'penasco'], dehesa: ['olivo', 'olivo', 'arbol'], bosque: ['pino', 'arbol', 'pino'], costa: ['palmera', 'mata', 'pino'], galicia: ['arbol', 'pino', 'arbol'], lago: ['arbol', 'mata', 'naranjo'], mar: ['penasco'], cueva: ['penasco'], volcan: ['penasco'] };
function ruta(id) {
  const d = ZONAS[id], az = semilla(id), { w, h, bio } = d, base = BASE[bio] ?? '.', z = hoja(id, w, h, base);
  Object.assign(z, { n: d.n, tipo: 'ruta', def: d, bio, oscuro: bio === 'cueva' });
  const lados = Object.keys(d.sal), sal = { N: [w >> 1, 0], S: [w >> 1, h - 1], E: [w - 1, h >> 1], O: [0, h >> 1] };
  for (const l of lados) z.salidas[l] = { x: sal[l][0], y: sal[l][1], dir: l[0] };
  const firme = bio === 'cueva' || bio === 'bosque' || bio === 'volcan' || bio === 'lago' || bio === 'costa' ? 'p' : 'r', cam = [];
  const hacia = (a, b) => { // camino que serpentea de a hasta b
    let [x, y] = a; const [bx, by] = b, hor = Math.abs(bx - x) >= Math.abs(by - y);
    cam.push([x, y]);
    const paso = () => { cam.push([x, y]); };
    while (x !== bx || y !== by) {
      const falta = hor ? Math.abs(bx - x) : Math.abs(by - y);
      if (falta <= 6 || falta <= Math.abs(hor ? by - y : bx - x) + 2) { if (hor ? y !== by : x !== bx) { if (hor) y += Math.sign(by - y); else x += Math.sign(bx - x); } else if (hor) x += Math.sign(bx - x); else y += Math.sign(by - y); paso(); continue; }
      const recto = 4 + Math.floor(az() * 4);
      for (let k = 0; k < recto && (hor ? Math.abs(bx - x) : Math.abs(by - y)) > 6; k++) { if (hor) x += Math.sign(bx - x); else y += Math.sign(by - y); paso(); }
      const lado = az() < 0.5 ? -1 : 1, q = 2 + Math.floor(az() * 4);
      for (let k = 0; k < q; k++) { const nx = hor ? x : x + lado, ny = hor ? y + lado : y; if (nx < 6 || ny < 6 || nx > w - 7 || ny > h - 7) break; x = nx; y = ny; paso(); }
    }
  };
  const fin = lados.length > 1 ? sal[lados[1]] : [w >> 1, lados[0] === 'N' ? h - 7 : h >> 1];
  const meta = lados.length > 1 ? fin : lados[0] === 'E' ? [6, h >> 1] : lados[0] === 'O' ? [w - 7, h >> 1] : [w >> 1, h - 7];
  hacia(sal[lados[0]], meta);
  const cerca = (x, y, r) => cam.some(([a, b]) => Math.abs(a - x) <= r && Math.abs(b - y) <= r);
  const pinta = (x, y, r, c, si) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (z.dentro(x + i, y + j) && (!si || si(x + i, y + j))) z.t[y + j][x + i] = c; };
  // agua
  if (bio === 'mar') { for (let y = 5; y < h - 5; y++) for (let x = 0; x < w; x++) z.t[y][x] = '~'; for (const y of [3, 4, h - 5, h - 4]) for (let x = 0; x < w; x++) z.t[y][x] = 'a'; for (let k = 0; k < 5; k++) { const x = 5 + Math.floor(az() * (w - 10)), y = 9 + Math.floor(az() * (h - 18)); pinta(x, y, 1, 'a'); } }
  if (bio === 'lago') { for (let y = 9; y < h - 3; y++) for (let x = 3; x < w - 3; x++) if (Math.hypot((x - w / 2) / (w / 2 - 3), (y - h / 2 - 3) / (h / 2 - 6)) < 1) z.t[y][x] = '~'; pinta(meta[0], meta[1] - 3, 2, '.'); }
  if (bio === 'costa') for (let y = h - 12; y < h; y++) for (let x = 0; x < w; x++) z.t[y][x] = '~';
  if (['campo', 'sierra', 'galicia', 'bosque', 'dehesa'].includes(bio)) for (let k = 0; k < 2; k++) { const x = 6 + Math.floor(az() * (w - 12)), y = 6 + Math.floor(az() * (h - 12)); for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) if (Math.hypot(i / 3.2, j / 2.3) < 1 && z.dentro(x + i, y + j) && !cerca(x + i, y + j, 2)) z.t[y + j][x + i] = '~'; }
  // hierba alta
  const nh = Math.round((w * h) / 90);
  for (let k = 0; k < nh; k++) { const [a, b] = cam[Math.floor(az() * cam.length)], x = a + Math.floor((az() - 0.5) * 14), y = b + Math.floor((az() - 0.5) * 14), r = 1 + Math.floor(az() * 2); pinta(x, y, r, ',', (i, j) => z.t[j][i] === base && Math.min(i, j, w - 1 - i, h - 1 - j) > 1); }
  // firme de la carretera
  const nada = bio === 'mar' || bio === 'lago' || bio === 'costa';
  for (const [x, y] of cam) pinta(x, y, 1, firme, (i, j) => !nada || z.t[j][i] !== '~');
  z.cam = cam; z.firme = firme;
  if (firme === 'r') { // la calzada sigue una curva suave, no la cuadrícula
    let q = cam.filter((_, k) => k % 3 === 0 || k === cam.length - 1).map((c) => [...c]); for (let k = 0; k < 6; k++) q = q.map((c, i) => (i && i < q.length - 1 ? [(q[i - 1][0] + c[0] * 2 + q[i + 1][0]) / 4, (q[i - 1][1] + c[1] * 2 + q[i + 1][1]) / 4] : c));
    const lejos = (x, y) => { let m = 99; for (let k = 1; k < q.length; k++) { const [ax, ay] = q[k - 1], [bx, by] = q[k], l = (bx - ax) ** 2 + (by - ay) ** 2 || 1, u = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l)); m = Math.min(m, Math.hypot(x - ax - u * (bx - ax), y - ay - u * (by - ay))); } return m; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const l = lejos(x, y); if (l < 1.75) z.t[y][x] = 'r'; else if (z.t[y][x] === 'r' || (l < 2.6 && z.t[y][x] !== base)) z.t[y][x] = base; }
    z.lejos = lejos;
  }
  // borde y arboleda
  const lista = ARBOLES[bio], arbol = () => lista[Math.floor(az() * lista.length)];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const b = Math.min(x, y, w - 1 - x, h - 1 - y);
    if (b <= 1 && !cerca(x, y, 1)) { z.sol[y][x] = true; if (z.t[y][x] !== '~' && (b === 1 ? (x + y) % 2 === 0 : (x + y * 2) % 3 === 0)) z.objs.push({ tipo: arbol(), x, y }); } else if (z.t[y][x] === base && !cerca(x, y, 2) && !(z.lejos?.(x, y) < 2.9) && az() < (bio === 'bosque' ? 0.2 : 0.11)) poner(z, arbol(), x, y);
  }
  if (d.hito) { const [a, b] = cam[Math.floor(cam.length * 0.55)]; z.objs.push({ tipo: d.hito, x: a, y: b, mon: true }); }
  // gente que reta
  const usados = [];
  for (let k = 0; k < (d.ent ?? 0) + (d.banda ? 2 : 0); k++) {
    for (let intento = 0; intento < 60; intento++) {
      const [a, b] = cam[Math.floor(cam.length * ((k + 0.6 + az() * 0.6) / ((d.ent ?? 0) + (d.banda ? 2 : 0) + 0.8))) % cam.length], [dx, dy] = Object.values(DELTA)[Math.floor(az() * 4)], x = a + dx * 2, y = b + dy * 2;
      if (!z.dentro(x, y) || z.sol[y][x] || z.t[y][x] === '~' || cerca(x, y, 1) || z.lejos?.(x, y) < 2.1 || Math.min(x, y, w - 1 - x, h - 1 - y) < 2 || usados.some(([p, q]) => Math.hypot(p - x, q - y) < 5)) continue;
      usados.push([x, y]);
      const banda = d.banda && k % 2 === 1 && k < 5, g = GENTE[Math.floor(az() * GENTE.length)], nv = d.nv[1] + (banda ? 1 : 0), sv = d.sv;
      const eq = Array.from({ length: d.nv[0] < 5 ? 1 : 1 + Math.floor(az() * 3) }, () => [porNombre(banda ? ['Tostadín', 'Tomatín', 'Ajito', 'Cerillo', 'Pepinillo'][Math.floor(az() * 5)] : sv[Math.floor(az() * sv.length)][0]), nv - Math.floor(az() * 2)]);
      z.gente.push({ id: `${id}-e${k}`, x, y, dir: Object.keys(DELTA).find((q) => DELTA[q][0] === -dx && DELTA[q][1] === -dy), clase: banda ? 'banda' : 'rival', n: banda ? 'Pinche de la Sartén' : g.join(' '), txt: banda ? ['¡Todos los huevones a la sartén!', 'Con cebolla o con cebolla. Elige.', 'La jefa ha dicho que nadie pasa.'][Math.floor(az() * 3)] : RETOS[Math.floor(az() * RETOS.length)], fin: CAES[Math.floor(az() * CAES.length)], eq, premio: 40 * nv + (banda ? 100 : 0) });
      break;
    }
  }
  // cosas por el suelo
  const cosas = d.nv[0] < 12 ? ['carton', 'croqueta', 'manzanilla', 'colonia'] : d.nv[0] < 30 ? ['mudanza', 'tortilla', 'cafe', 'bombon'] : ['fuerte', 'cocido', 'cafe', 'bombon'];
  for (let k = 0, n = 0; k < 200 && n < 4; k++) { const [a, b] = cam[Math.floor(az() * cam.length)], x = a + Math.floor((az() - 0.5) * 12), y = b + Math.floor((az() - 0.5) * 12); if (libre(z, x, y) && !cerca(x, y, 2) && !z.gente.some((g) => g.x === x && g.y === y) && alcanza(z, sal[lados[0]], [x, y])) { z.tesoros.push({ id: `${id}-t${n}`, x, y, o: cosas[n], q: cosas[n] === 'carton' ? 5 : 2 }); n++; } }
  if (d.leyenda) z.leyenda = { x: bio === 'costa' ? w - 7 : meta[0], y: bio === 'costa' ? 15 : meta[1] - 2, id: porNombre(d.leyenda), niv: d.lniv };
  if (z.leyenda) { for (let j = -1; j <= 2; j++) for (let i = -1; i <= 1; i++) { const x = z.leyenda.x + i, y = z.leyenda.y + j; z.sol[y][x] = false; z.t[y][x] = bio === 'costa' ? 'a' : firme; } z.objs = z.objs.filter((o) => Math.abs(o.x - z.leyenda.x) > 1 || o.y < z.leyenda.y - 1 || o.y > z.leyenda.y + 2); z.gente = z.gente.filter((g) => Math.abs(g.x - z.leyenda.x) > 1 || Math.abs(g.y - z.leyenda.y) > 2); }
  z.salvajes = d.sv.map(([n, p]) => [porNombre(n), p]);
  z.enAgua = (AGUA[bio] ?? AGUA.campo).map((n) => [porNombre(n), 1]);
  return z;
}
// Interiores: cada edificio por dentro, con su gente.
const HABLAN = ['Pasa, pasa, que está la puerta abierta. Siempre.', 'Mi hija se fue a Barcelona en avión y me llama los domingos.', '¿Quieres un café? Tengo del normal.', 'Este piso era de mi abuela. La calefacción también.', 'He visto uno de esos huevones en la despensa. Se ha comido las magdalenas.', 'Con la bici se llega a todas partes. Con el coche, también, pero hay que aparcar.', 'En el hospital te los dejan nuevos y no te cobran nada.', 'Los vídeos enseñan ataques que no se aprenden solos. Mi sobrino los colecciona.', 'El ferri a Palma sale de Valencia y de Barcelona. Llévate una rebequita.', 'A Canarias se va en avión desde Madrid o desde Barcelona.', 'El tercero B pone la música muy alta. El tercero B soy yo.', 'Si tu huevón lleva puesto un objeto de su tipo, pega más fuerte.'];
const REGALOS = ['bombon', 'mt_siestazo', 'cafe', 'mt_verbena', 'tortilla', 'll_casco', 'mudanza', 'mt_almuerzo', 'manzanilla', 'fuerte'];
function interior(id) {
  const [, ciu, clase, k] = id.split(':'), az = semilla(id), tam = { casa: [13, 11], hospital: [19, 13], tienda: [19, 13], motor: [17, 12], puerto: [17, 11], aeropuerto: [19, 12], laboratorio: [15, 11] }[clase], [w, h] = tam, z = hoja(id, w, h, 's'), m = w >> 1;
  const rot = zona(ciu).casas[k]?.rot;
  Object.assign(z, { n: { casa: `Casa ${['de los García', 'de los Pérez', 'de Conchi', 'de los López', 'de Paqui y Ramón', 'de los Ruiz', 'compartida', 'de la tía Merche'][Math.floor(az() * 8)]}`, hospital: rot, tienda: rot, motor: 'Ruedas Manolo', puerto: 'Estación marítima', aeropuerto: `Aeropuerto de ${ZONAS[ciu].n}`, laboratorio: 'Laboratorio Yema' }[clase], tipo: 'sala', clase, def: { mus: { hospital: 'hospital', tienda: 'super', casa: 'hogar', laboratorio: 'hogar' }[clase] ?? 'espera' }, bio: 'sala', ciudad: ciu });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!x || y < 2 || x === w - 1 || (y === h - 1 && x !== m)) z.sol[y][x] = true;
  z.salidas.S = { x: m, y: h - 1, dir: 'S' };
  const mu = (t, x, y, a = 1, b = 1, mas = {}) => { z.objs.push({ tipo: t, x: x + (a - 1) / 2, y: y + (b - 1) / 2, mueble: true, ...mas }); if (!mas.hueco) for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) z.sol[y + j][x + i] = true; };
  const p = (q, x, y, mas) => z.gente.push({ id: `${id}-${q}`, x, y, dir: 'S', clase: 'vecino', n: GENTE[Math.floor(az() * GENTE.length)][1], txt: HABLAN[Math.floor(az() * HABLAN.length)], ...mas });
  if (clase === 'casa') {
    const v = Math.floor(az() * 3), iz = v % 2;
    mu('cocina', iz ? 8 : 1, 2, 4, 1); mu('nevera', iz ? 7 : 5, 2); mu('mesa', iz ? 8 : 2, 5, 2, 1); mu('silla', iz ? 7 : 1, 5); mu('silla', iz ? 10 : 4, 5);
    mu('sofa', iz ? 2 : 8, 5, 3, 1); mu('tele', iz ? 2 : 8, 2, 3, 1); mu('alfombra', iz ? 2 : 8, 3, 3, 2, { hueco: true });
    mu('cama', iz ? 1 : 10, 7, 2, 2); mu('estanteria', iz ? 11 : 1, 8); mu('planta', iz ? 11 : 1, 9); mu('cuadro', 6, 1, 1, 1, { hueco: true, c: v });
    p('a', iz ? 6 : 6, 5); if (az() < 0.7) p('b', iz ? 9 : 3, 7, { dir: 'N' }); if (az() < 0.45) z.gente[0].regalo = REGALOS[Math.floor(az() * REGALOS.length)]; if (az() < 0.4) z.mascota = { x: 9, y: 9, id: porNombre(['Miaulín', 'Bellotín', 'Retirín', 'Caracolín', 'Tostadín'][Math.floor(az() * 5)]) };
  } else if (clase === 'hospital') {
    mu('mostrador', m - 2, 4, 5, 1, { c: '#3f8fb0' }); p('medica', m, 3, { n: ['Doctora Sanz', 'Doctor Iglesias', 'Enfermera Lola', 'Enfermero Toni'][Math.floor(az() * 4)], oficio: 'curar', bata: true });
    for (const x of [1, 15]) for (const y of [3, 6, 9]) mu('camilla', x, y, 2, 1, { c: y }); for (const x of [6, 7, 11, 12]) mu('silla', x, 9); mu('planta', 4, 2); mu('planta', 14, 2); mu('gotero', 3, 5); mu('gotero', 14, 8); mu('pantalla', m - 1, 1, 3, 1, { hueco: true });
    p('p1', 13, 6, { txt: 'Llevo aquí desde las nueve. Pero me han tratado de maravilla.' }); p('p2', 5, 7, { txt: 'Mi huevón se tragó una caja. La caja, con otro huevón dentro.', bata: true, dir: 'O' });
  } else if (clase === 'tienda') {
    for (const y of [4, 7]) for (const x of [2, 7]) mu('lineal', x, y, 4, 1, { c: x + y }); mu('nevera', 1, 2); mu('nevera', 2, 2); mu('nevera', 3, 2); mu('fruta', 5, 2, 3, 1); mu('fruta', 9, 2, 3, 1); mu('mostrador', 13, 6, 4, 1, { c: rot === 'Mercadoña' ? '#2f8f5a' : '#c8402f' }); mu('cajero', 14, 6, 1, 1, { hueco: true });
    p('caja', 15, 5, { n: 'Cajera Puri', oficio: 'vender', txt: '¿Bolsa?' }); p('c1', 6, 6, { txt: 'He venido a por pan y llevo cuarenta euros.' }); p('c2', 11, 9, { txt: 'La otra cola siempre va más rápido. Siempre.' });
  } else if (clase === 'motor') {
    mu('cocheexpo', 2, 4, 3, 2, { c: 0 }); mu('cocheexpo', 12, 4, 3, 2, { c: 1 }); mu('biciexpo', 7, 3, 1, 1); mu('biciexpo', 9, 3, 1, 1); mu('mostrador', 6, 7, 3, 1, { c: '#4b5570' }); p('vende', 7, 6, { n: 'Manolo', oficio: 'motor' }); mu('planta', 1, 2); mu('planta', 15, 2);
  } else if (clase === 'puerto' || clase === 'aeropuerto') {
    mu('mostrador', m - 2, 4, 5, 1, { c: clase === 'puerto' ? '#1f5fae' : '#d89a1a' }); p('taq', m, 3, { n: clase === 'puerto' ? 'Taquillera Nieves' : 'Azafato Hugo', oficio: clase }); mu('pantalla', m - 1, 1, 3, 1, { hueco: true, c: 1 }); for (const x of [2, 3, 4, w - 5, w - 4, w - 3]) mu('silla', x, 7); mu('maleta', 5, 8); mu('maleta', w - 6, 6); mu('planta', 1, 2); mu('planta', w - 2, 2);
    p('v1', 3, 6, { txt: clase === 'puerto' ? 'Yo me mareo hasta en la bañera.' : 'He pasado el control tres veces por un cinturón.' });
  } else { mu('estanteria', 1, 2); mu('estanteria', 2, 2); mu('estanteria', 12, 2); mu('estanteria', 13, 2); mu('mostrador', 5, 4, 5, 1, { c: '#5f7f9a' }); mu('incubadora', 4, 2); mu('incubadora', 10, 2); mu('planta', 1, 8); mu('pantalla', 6, 1, 3, 1, { hueco: true }); p('ayuda', 7, 3, { n: 'Ayudante Leo', oficio: 'laboratorio', bata: true }); }
  return z;
}

// Coloca cada zona en un único mapa continuo, encajando las salidas. Las islas quedan aparte, en el mar.
export const SITIO = {};
{
  const deja = (id, x, y) => { if (SITIO[id]) return; SITIO[id] = { x, y }; const a = zona(id); for (const l in ZONAS[id].sal) { const [b, m] = ZONAS[id].sal[l], q = zona(b), s = a.salidas[l], t = q.salidas[m], [i, j] = DELTA[s.dir]; deja(b, i ? x + (i > 0 ? a.w : -q.w) : x + s.x - t.x, j ? y + (j > 0 ? a.h : -q.h) : y + s.y - t.y); } };
  queueMicrotask(() => { deja('madrid', 0, 0); deja('palma', 700, 0); deja('laspalmas', 0, 700); deja('santacruz', -500, 700); });
}
export const sitio = (id) => SITIO[id] ?? { x: 3000, y: 0 };
export function zonaEn(x, y) { for (const id in SITIO) { const s = SITIO[id], d = ZONAS[id]; if (x >= s.x - 0.5 && y >= s.y - 0.5 && x < s.x + d.w - 0.5 && y < s.y + d.h - 0.5) return id; } return null; }

export function alcanza(z, a, b, nada = false) {
  const q = [a], v = new Set([a.join()]);
  while (q.length) { const [x, y] = q.shift(); if (x === b[0] && y === b[1]) return true; for (const [i, j] of Object.values(DELTA)) { const k = `${x + i},${y + j}`; if (!v.has(k) && libre(z, x + i, y + j, nada) && !(z.gente.some((g) => g.x === x + i && g.y === y + j) && (x + i !== b[0] || y + j !== b[1]))) { v.add(k); q.push([x + i, y + j]); } } }
  return false;
}
function gimnasio(id) {
  const ciu = id.slice(4), l = LIDERES[ciu], fin = ciu === 'moncloa', z = hoja(id, 15, 18, 's'), az = semilla(id);
  Object.assign(z, { n: fin ? 'Gimnasio final · La Moncloa' : `Gimnasio de ${ZONAS[ciu].n}`, tipo: 'sala', def: { mus: 'salon', tipoSala: l.tipo }, bio: 'sala', ciudad: ciu });
  for (let y = 0; y < 18; y++) for (let x = 0; x < 15; x++) if (!x || !y || x === 14 || (y === 17 && x !== 7) || y === 1) z.sol[y][x] = true;
  for (const y of [4, 8, 12]) for (const x of [2, 4, 10, 12]) poner(z, 'columna', x, y);
  z.salidas.S = { x: 7, y: 17, dir: 'S' };
  z.gente.push({ id: `lider-${ciu}`, x: 7, y: 3, dir: 'S', clase: 'lider', lider: ciu, n: l.n });
  const nv = l.eq[0][1] - 1, amb = { alcala: ['Cantín', 'Ladrillín', 'Adoquín'], avila: ['Pepinillo', 'Caracolín', 'Bellotín'] }[ciu] ?? l.eq.map((e) => e[0]);
  if (!fin) [[5, 13, 'E'], [9, 9, 'O']].forEach(([x, y, dir], k) => z.gente.push({ id: `${id}-a${k}`, x, y, dir, clase: 'rival', n: ['Asesor', 'Portavoz'][k] + ' ' + GENTE[Math.floor(az() * 32)][1], txt: ['Antes de la audiencia, pasas por mí.', 'No haré declaraciones. Haré un combate.'][k], fin: 'Se abre un turno de réplica. Otro día.', eq: [[porNombre(amb[k]), nv - 1], [porNombre(amb[k + 1 < amb.length ? k + 1 : 0]), nv]], premio: nv * 50 }));
  else z.gente.push({ id: 'sarten-jefe', x: 7, y: 9, dir: 'S', clase: 'jefe', n: 'Don Sartén', eq: [[porNombre('Quemachón'), 48], [porNombre('Ajazo'), 48], [porNombre('Gazpachón'), 49], [porNombre('Turronazo'), 49], [porNombre('Hoguerón'), 51]], premio: 9000, txt: '¡Cuarenta y siete millones de raciones! ¡La tortilla que unirá a España de una vez! Y tú vienes a por el huevo.', fin: 'Está bien… Nunca quise fundirlo. Solo quería que alguien viniera a comer.' });
  return z;
}
