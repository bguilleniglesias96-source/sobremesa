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

const C = (n, x, y, sal, mas = {}) => ({ tipo: 'ciudad', n, x, y, w: 36, h: 32, sal, ...mas });
const R = (n, x, y, w, h, sal, bio, sv, mas = {}) => ({ tipo: 'ruta', n, x, y, w, h, sal, bio, sv, ...mas });
// sal: lado → [zona, lado de llegada, qué hace falta]. Los lados E2 y S2 son una segunda salida.
export const ZONAS = {
  trescantos: C('Tres Cantos', 49, 39, { S: ['m607', 'N'] }, { mon: 'cantos', casas: ['ladrillo', '#a0654f'], lema: 'Donde empieza todo', mus: 'trescantos' }),
  m607: R('M-607 · Carretera de Colmenar', 49, 41, 26, 34, { N: ['trescantos', 'S'], S: ['madrid', 'N'] }, 'campo', [['Bellotín', 3], ['Charquín', 2], ['Adoquín', 2], ['Tostadín', 2], ['Ajito', 2], ['Patinín', 1]], { nv: [2, 4], ent: 2 }),
  madrid: C('Madrid', 48.5, 43, { N: ['m607', 'S'], E: ['a2', 'O'], O: ['a6', 'E', 1], E2: ['a3', 'O', 4], S: ['a4', 'N', 5] }, { mon: 'oso', mon2: 'alcachofa', casas: ['', '#ead6b0'], lema: 'De aquí al cielo', mus: 'sol', w: 40, moncloa: true }),
  a2: R('A-2 · Corredor del Henares', 51.5, 41.8, 46, 24, { O: ['madrid', 'E'], E: ['alcala', 'O'] }, 'campo', [['Metrillo', 1], ['Cantín', 3], ['Farolín', 2], ['Padroncín', 2], ['Pepinillo', 2], ['Gotelín', 2], ['Miaulín', 1]], { nv: [4, 8], ent: 4, banda: 1 }),
  alcala: C('Alcalá de Henares', 55, 41, { O: ['a2', 'E'], E: ['a2b', 'O', 4] }, { mon: 'quijote', casas: ['museo', '#d3a07a'], lema: 'Cuna de Cervantes y pueblo de cigüeñas', mus: 'ministerios' }),
  a6: R('A-6 · Puerto de Guadarrama', 43.5, 40, 46, 26, { E: ['madrid', 'O'], O: ['avila', 'E'] }, 'sierra', [['Verraquín', 3], ['Lagartijo', 2], ['Caracolín', 2], ['Arquín', 2], ['Cerillo', 2], ['Tormentín', 1], ['Toretín', 1]], { nv: [10, 14], ent: 4, hito: 'acueducto' }),
  avila: C('Ávila', 39, 39, { E: ['a6', 'O'], N: ['nvi', 'S'] }, { mon: 'verraco', borde: 'muralla', casas: ['', '#cdb489'], lema: 'Dos kilómetros y medio de muralla', mus: 'atocha' }),
  nvi: R('A-6 · Campos de Tordesillas', 38.5, 33.5, 28, 40, { S: ['avila', 'N'], N: ['valladolid', 'S'] }, 'mancha', [['Girasolín', 3], ['Chicharrín', 3], ['Quesín', 2], ['Abaniquín', 2], ['Ladrillín', 2], ['Churrito', 2]], { nv: [15, 19], ent: 4 }),
  valladolid: C('Valladolid', 40, 28.5, { S: ['nvi', 'N'], N: ['a66', 'S'], E: ['atapuerca', 'O', 6] }, { mon: 'fuente', casas: ['', '#d9a98b'], lema: 'Pisuerga, pincho y niebla', mus: 'ministerios' }),
  a66: R('A-60 · Tierra de Campos', 37, 22.5, 28, 40, { S: ['valladolid', 'N'], N: ['leon', 'S'] }, 'mancha', [['Molinillo', 2], ['Dolmenín', 2], ['Torazo', 2], ['Lucerín', 2], ['Azafrín', 2], ['Cafelito', 2], ['Bolardín', 2]], { nv: [20, 24], ent: 4, banda: 2 }),
  leon: C('León', 34, 16.5, { S: ['a66', 'N'], O: ['a6b', 'E', 6] }, { mon: 'catedral', casas: ['', '#d8c39a'], lema: 'Pulchra leonina y tapa gratis', mus: 'atocha' }),
  a3: R('A-3 · Tarancón', 56, 48.5, 48, 24, { O: ['madrid', 'E2'], E: ['motilla', 'O'] }, 'mancha', [['Manchegón', 2], ['Azafrín', 2], ['Molinillo', 3], ['Pepinazo', 2], ['Siestón', 1], ['Ajazo', 2], ['Chicharrón', 2]], { nv: [25, 28], ent: 4 }),
  motilla: C('Motilla del Palancar', 63, 52, { O: ['a3', 'E'], E: ['a3b', 'O'] }, { mon: 'gasolinera', casas: ['', '#efe6d2'], lema: 'Parada obligatoria a mitad de camino', mus: 'trescantos', pueblo: true }),
  a3b: R('A-3 · Hoces del Cabriel', 68.5, 51.5, 46, 26, { O: ['motilla', 'E'], E: ['valencia', 'O'] }, 'campo', [['Naranjín', 3], ['Petardín', 1], ['Tomatón', 2], ['Goterón', 2], ['Gargolín', 2], ['Lagartorro', 2], ['Caracolón', 2]], { nv: [28, 31], ent: 4 }),
  valencia: C('Valencia', 74, 51, { O: ['a3b', 'E'], S: ['albufera', 'N'] }, { mon: 'agora', mon2: 'ojo', mar: 'E', casas: ['azulejo', '#4f9a6a'], lema: 'Luz, pólvora y arroz', mus: 'valencia' }),
  albufera: R("L'Albufera", 74.5, 56, 32, 32, { N: ['valencia', 'S'] }, 'lago', [['Estanquero', 3], ['Gambón', 2], ['Naranjazo', 2], ['Charcón', 2]], { nv: [30, 34], ent: 2, leyenda: 'Albuferión', lniv: 45 }),
  a2b: R('A-2 · Alcarria y Moncayo', 62, 34, 50, 26, { O: ['alcala', 'E'], E: ['zaragoza', 'O'] }, 'sierra', [['Quemachón', 2], ['Dolmenón', 1], ['Verracón', 2], ['Tormentín', 3], ['Mecherón', 2], ['Audiolargo', 2]], { nv: [29, 32], ent: 5 }),
  zaragoza: C('Zaragoza', 67, 28.5, { O: ['a2b', 'E'], E: ['ap2', 'O'] }, { mon: 'pilar', casas: ['', '#c98f66'], lema: 'Aquí el cierzo te peina', mus: 'atocha' }),
  ap2: R('AP-2 · Los Monegros', 76, 27.5, 48, 24, { O: ['zaragoza', 'E'], E: ['barcelona', 'O'] }, 'desierto', [['Lagartorro', 2], ['Bolardón', 2], ['Calçotín', 3], ['Cantorro', 2], ['Turroncín', 2], ['Patinazo', 2]], { nv: [31, 34], ent: 5, banda: 4 }),
  barcelona: C('Barcelona', 86, 27, { O: ['ap2', 'E'] }, { mon: 'sagrada', mar: 'S', casas: ['', '#e4c79a'], lema: 'Todas las manzanas con chaflán', mus: 'ministerios' }),
  a4: R('A-4 · Despeñaperros', 47, 59, 28, 46, { N: ['madrid', 'S'], S: ['sevilla', 'N'] }, 'dehesa', [['Olivín', 1], ['Dehesón', 3], ['Torazo', 2], ['Porrazo', 2], ['Molinón', 2], ['Quemachón', 2], ['Miaultaje', 1]], { nv: [34, 38], ent: 5 }),
  sevilla: C('Sevilla', 35, 73, { N: ['a4', 'S'], O: ['donana', 'E'], S: ['estrecho', 'N'] }, { mon: 'giralda', casas: ['', '#f0d9a0'], lema: 'Cuarenta y dos a la sombra', mus: 'sol' }),
  donana: R('Doñana', 28.5, 75, 40, 28, { E: ['sevilla', 'O'] }, 'bosque', [['Estanquero', 2], ['Jamontaña', 1], ['Girasolazo', 2], ['Caracolón', 2], ['Chicharrón', 2]], { nv: [36, 40], ent: 2, leyenda: 'Encinarca', lniv: 48 }),
  estrecho: R('Tarifa y el Estrecho', 34, 82, 34, 34, { N: ['sevilla', 'S'], S: ['teide', 'N', 9] }, 'costa', [['Tronador', 1], ['Boqueronte', 2], ['Abanicora', 2], ['Merluzo', 2]], { nv: [38, 42], ent: 2, leyenda: 'Levantrón', lniv: 50 }),
  teide: R('El Teide', 12, 86, 30, 30, { N: ['estrecho', 'S'] }, 'volcan', [['Solagarto', 2], ['Hoguerón', 2], ['Cantazo', 2], ['Turronazo', 2]], { nv: [48, 53], ent: 0, leyenda: 'Teidón', lniv: 58 }),
  atapuerca: R('Atapuerca', 47, 25.5, 32, 28, { O: ['valladolid', 'E'] }, 'cueva', [['Cantorro', 3], ['Gargolín', 2], ['Verracón', 2], ['Dolmenón', 2], ['Acueduzo', 1]], { nv: [34, 39], ent: 1, leyenda: 'Iberolito', lniv: 47 }),
  a6b: R('A-6 · O Cebreiro', 27, 14, 48, 28, { E: ['leon', 'O'], O: ['ribadeo', 'E'] }, 'galicia', [['Pulpeiro', 1], ['Picantón', 2], ['Mejillete', 2], ['Goterón', 3], ['Farolazo', 2], ['Dehesón', 2], ['Lucerazo', 2]], { nv: [38, 42], ent: 5, banda: 5 }),
  ribadeo: C('Ribadeo', 22, 8.5, { E: ['a6b', 'O'], O: ['rias', 'N'] }, { mon: 'faro', mar: 'N', casas: ['', '#dfe3e4'], lema: 'La última marea antes de Asturias', mus: 'trescantos', pueblo: true }),
  rias: R('Rías Baixas', 13, 13, 32, 42, { N: ['ribadeo', 'O'], S: ['pontevedra', 'N'] }, 'mar', [['Mejillonazo', 2], ['Calamarón', 2], ['Pulpeiro', 1], ['Audiolargo', 1]], { nv: [41, 45], ent: 4 }),
  pontevedra: C('Pontevedra', 11.5, 19, { N: ['rias', 'S'] }, { mon: 'horreo', casas: ['', '#b9b4a8'], lema: 'Ciudad sin coches', mus: 'trescantos' }),
};
const AGUA = { campo: ['Charquín', 'Gotelín'], sierra: ['Botijín', 'Charquín'], mancha: ['Botijín', 'Botijón'], lago: ['Boquerín', 'Gambón', 'Estanquero', 'Merlucín'], costa: ['Boqueronte', 'Calamarín', 'Merluzo'], mar: ['Merluzo', 'Mejillonazo', 'Calamarón', 'Boqueronte', 'Gambón'], bosque: ['Charcón', 'Retirín'], galicia: ['Mejillete', 'Merlucín'] };
export const VIAJABLES = Object.keys(ZONAS).filter((k) => ZONAS[k].tipo === 'ciudad');

// Gente inventada que te encuentras por ahí.
const GENTE = [['Dominguero', 'Paco'], ['Jubilado de obra', 'Anselmo'], ['Repartidora', 'Lucía'], ['Opositor', 'Rubén'], ['Peregrina', 'Carmiña'], ['Camarero', 'Toñín'], ['Tuno', 'Beltrán'], ['Runner', 'Vanesa'], ['Cuñado', 'Íñigo'], ['Becaria', 'Noa'], ['Pescadero', 'Quique'], ['Abuela', 'Remedios'], ['Camionera', 'Loli'], ['Ciclista', 'Gorka'], ['Farmacéutico', 'Damián'], ['Turista', 'Günther'], ['Pastora', 'Aldara'], ['Informático', 'Nacho'], ['Surfista', 'Marea'], ['Feriante', 'Curro'], ['Notaria', 'Pilar'], ['Vigilante', 'Mateo'], ['Jardinera', 'Flor'], ['Taxista', 'Germán'], ['Universitario', 'Dani'], ['Chef', 'Amparo'], ['Guiri', 'Kevin'], ['Costalero', 'Rafa'], ['Gaitero', 'Brais'], ['Castellera', 'Mireia'], ['Panadero', 'Fermín'], ['Influencer', 'Zoe']];
const RETOS = ['Mi cuñado me ha dicho que así no se lanza una caja. Verás tú.', 'Llevo aquí parado desde la hora del vermú. ¡A luchar!', '¿Tú sabes quién soy yo? Yo tampoco, pero vamos.', 'Si ganas, te digo dónde aparcar.', 'Esto lo arreglo yo en dos turnos.', '¡Eh! Has pisado mi sombra.', 'Vengo entrenando desde el puente de la Constitución.', 'No tengo prisa: el atasco dura hasta Navidad.', 'Mis huevones son de corral. Los tuyos, ya veremos.', 'Un combate y una caña, por ese orden.', 'Me quedan cinco minutos de descanso. Me sobran cuatro.', 'A mí me enseñó mi abuela, y a mi abuela no le gana nadie.'];
const CAES = ['Pues me vuelvo a casa.', 'La próxima invitas tú.', 'Habrá sido el sol.', 'Esto en mi pueblo no pasa.', 'Enhorabuena. De mala gana, pero enhorabuena.', 'Apúntatelo, que no se repite.'];
const CHARLAS = ['Si una caja no funciona, cánsalo primero: con poca vida entran mejor.', 'Dormidos o con calambres se dejan meter en la caja mucho antes.', 'Brasa gana a Huerta y a Chispa. Marea gana a Brasa y a Roca. Apúntatelo.', 'Huerta puede con Marea y con Roca. Chispa, con Marea y con Huerta.', 'Roca aplasta a Brasa y a Chispa. Lo dice hasta el del bar.', 'En la hierba alta hay huevones salvajes. Por el asfalto vas tranquilo.', 'El menú del día del bar deja a tu equipo como nuevo. Y es gratis.', 'Dicen que hay cinco legendarios, uno por cada tipo.', 'La Banda de la Sartén va diciendo que quiere hacer la tortilla más grande del mundo.', 'Tortilla con cebolla. Fin de la conversación.', 'Tortilla sin cebolla. Fin de la conversación.', 'Desde la boca de metro puedes volver a cualquier ciudad que hayas pisado.', 'El Huevo de Colón se quedó de pie él solo. Eso no lo hace cualquiera.', 'Hay huevones de color raro. Uno de cada noventa. Yo vi uno y no llevaba cajas.'];

const cache = new Map();
export function zona(id) {
  if (!cache.has(id)) cache.set(id, id.startsWith('gim-') ? gimnasio(id) : ZONAS[id].tipo === 'ciudad' ? ciudad(id) : ruta(id));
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

function ciudad(id) {
  const d = ZONAS[id], az = semilla(id), { w, h } = d, z = hoja(id, w, h, '.');
  Object.assign(z, { n: d.n, tipo: 'ciudad', def: d, bio: 'campo' });
  const cx = w >> 1, cy = 15;
  const pinta = (x0, y0, x1, y1, c) => { for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) z.t[y][x] = c; };
  pinta(cx - 1, 3, cx + 1, h - 4, 'p'); pinta(3, cy - 1, w - 4, cy + 1, 'p'); pinta(cx - 6, cy - 3, cx + 6, cy + 3, 'p');
  pinta(3, 11, w - 4, 11, 'p'); pinta(3, 25, w - 4, 25, 'p'); pinta(3, 11, 3, 25, 'p'); pinta(w - 4, 11, w - 4, 25, 'p');
  const sal = { N: [cx, 0], S: [cx, h - 1], E: [w - 1, cy], O: [0, cy], E2: [w - 1, 25] };
  for (const l in d.sal) {
    const [x, y] = sal[l]; z.salidas[l] = { x, y, dir: l[0] };
    if (l === 'N') pinta(cx - 1, 0, cx + 1, 4, 'r'); if (l === 'S') pinta(cx - 1, h - 5, cx + 1, h - 1, 'r');
    if (l === 'E') pinta(w - 5, cy - 1, w - 1, cy + 1, 'r'); if (l === 'O') pinta(0, cy - 1, 4, cy + 1, 'r'); if (l === 'E2') pinta(w - 5, 24, w - 1, 26, 'r');
  }
  if (d.mar === 'E') { pinta(w - 3, 0, w - 1, h - 1, '~'); pinta(w - 6, 0, w - 4, h - 1, 'a'); }
  if (d.mar === 'S') { pinta(0, h - 3, w - 1, h - 1, '~'); pinta(0, h - 6, w - 1, h - 4, 'a'); }
  if (d.mar === 'N') { pinta(0, 0, w - 1, 2, '~'); pinta(0, 3, w - 1, 4, 'a'); }
  // borde
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const b = Math.min(x, y, w - 1 - x, h - 1 - y);
    if (b > 1 || z.t[y][x] !== '.') continue;
    if (d.borde === 'muralla') { z.sol[y][x] = true; if (b === 1 && (x + y) % 2 === 0) z.objs.push({ tipo: 'muro', x, y }); else if (b === 0 && (x * 3 + y) % 9 === 0) z.objs.push({ tipo: 'arbol', x, y }); } else { z.sol[y][x] = true; if ((x + y * 2) % 3 === 0 || b === 1 && (x + y) % 2 === 0) z.objs.push({ tipo: az() < 0.7 ? 'arbol' : 'cipres', x, y }); }
  }
  const huecos = { A: [5, 7], B: [11, 7], C: [cx + 3, 7], D: [w - 11, 7], E: [5, 20], F: [11, 20], G: [cx + 3, 20], H: [w - 11, 20] };
  const casa = (k, clase, wd = 5) => {
    const [x, y] = huecos[k], alto = clase === 'bar' || clase === 'tienda' ? 5 : clase === 'gimnasio' || clase === 'moncloa' ? 6.4 : (d.pueblo ? 5 : 6) + Math.floor(az() * 3);
    z.casas.push({ x, y, w: wd, h: 4, alto, clase, color: d.casas[1], tipo: d.casas[0] });
    for (let j = 0; j < 4; j++) for (let i = 0; i < wd; i++) z.sol[y + j][x + i] = true;
    if (clase !== 'casa') z.puertas[`${x + 2},${y + 3}`] = clase;
    pinta(x - 1, y + 4, x + wd, y + 4, 'p');
  };
  casa('B', 'bar', 4); casa('C', 'tienda');
  if (LIDERES[id]) casa('D', 'gimnasio', 6); else casa('D', 'casa');
  casa('A', 'casa'); casa('E', id === 'trescantos' ? 'laboratorio' : 'casa'); if (d.moncloa) casa('H', 'moncloa', 6); else if (!d.pueblo) casa('H', 'casa');
  // monumento
  const mon = (t, x, y, a, b) => { z.objs.push({ tipo: t, x, y, mon: true }); for (let j = -b; j <= b; j++) for (let i = -a; i <= a; i++) if (z.dentro(x + i, y + j)) z.sol[y + j][x + i] = true; };
  pinta(cx + 2, 19, w - 13, 24, 'p');
  if (d.mon) mon(d.mon, cx + 5, 21, 2, 1);
  if (d.mon2) mon(d.mon2, 13, 21, 2, 1); else casa('F', 'casa', 4);
  poner(z, 'metro', cx - 5, cy + 3); z.puertas[`${cx - 5},${cy + 3}`] = 'metro';
  for (const [x, y] of [[cx - 5, cy - 3], [cx + 5, cy - 3], [cx + 5, cy + 3], [4, 12], [w - 5, 12], [4, 24], [w - 5, 24]]) if (!z.sol[y][x]) poner(z, 'farola', x, y);
  for (const [x, y] of [[cx - 3, cy - 3], [cx + 3, cy - 3], [cx + 3, cy + 3]]) poner(z, 'banco', x, y);
  for (let k = 0; k < 26; k++) { const x = 3 + Math.floor(az() * (w - 6)), y = 5 + Math.floor(az() * (h - 10)); if (z.t[y][x] === '.' && !z.sol[y][x]) poner(z, ['arbol', 'maceta', 'naranjo', 'cipres'][Math.floor(az() * 4)], x, y); }
  // vecinos
  const sitios = [[cx - 3, cy], [cx + 4, cy + 1], [6, cy - 2], [w - 8, cy + 2], [cx + 2, 12], [8, 25], [cx - 2, 23]];
  sitios.forEach(([x, y], k) => { if (!z.sol[y][x] && !z.gente.some((g) => g.x === x && g.y === y)) z.gente.push({ id: `${id}-v${k}`, x, y, dir: 'NSEO'[Math.floor(az() * 4)], clase: 'vecino', famoso: k === 1 || k === 4, txt: CHARLAS[Math.floor(az() * CHARLAS.length)], n: GENTE[Math.floor(az() * GENTE.length)].join(' ') }); });
  if (LIDERES[id]) z.gente.push({ id: `${id}-lema`, x: w - 5, y: 11, dir: 'S', clase: 'vecino', n: 'Conserje', txt: `Este es el gimnasio de ${d.n}. Dentro espera ${LIDERES[id].n}. Suele llevar huevones de tipo ${LIDERES[id].tipo}.` });
  z.tesoros.push({ id: `${id}-t`, x: 4, y: 26, o: d.pueblo ? 'mudanza' : 'tortilla', q: 2 });
  z.sol[26][4] = false; z.t[26][4] = '.'; z.objs = z.objs.filter((o) => o.x !== 4 || o.y !== 26);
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
  // tramos en obras: el asfalto se corta y hay que pasar por la hierba
  z.obras = [];
  if (firme === 'r') for (let k = 0; k < 2; k++) { const [a, b] = cam[Math.floor(cam.length * (k ? 0.68 : 0.36))]; pinta(a, b, 2, ',', (i, j) => Math.min(i, j, w - 1 - i, h - 1 - j) > 1 && z.t[j][i] !== '~'); z.obras.push([a, b]); }
  // borde y arboleda
  const lista = ARBOLES[bio], arbol = () => lista[Math.floor(az() * lista.length)];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const b = Math.min(x, y, w - 1 - x, h - 1 - y);
    if (b <= 1 && !cerca(x, y, 1)) { z.sol[y][x] = true; if (z.t[y][x] !== '~' && (b === 1 ? (x + y) % 2 === 0 : (x + y * 2) % 3 === 0)) z.objs.push({ tipo: arbol(), x, y }); } else if (z.t[y][x] === base && !cerca(x, y, 2) && az() < (bio === 'bosque' ? 0.2 : 0.11)) poner(z, arbol(), x, y);
  }
  for (const [a, b] of z.obras) for (const [i, j] of [[-1, -1], [1, 1]]) if (!cam.some(([p, q]) => p === a + i && q === b + j)) poner(z, 'valla', a + i, b + j);
  if (d.hito) { const [a, b] = cam[Math.floor(cam.length * 0.55)]; z.objs.push({ tipo: d.hito, x: a, y: b, mon: true }); }
  // gente que reta
  const usados = [];
  for (let k = 0; k < (d.ent ?? 0) + (d.banda ? 2 : 0); k++) {
    for (let intento = 0; intento < 60; intento++) {
      const [a, b] = cam[Math.floor(cam.length * ((k + 0.6 + az() * 0.6) / ((d.ent ?? 0) + (d.banda ? 2 : 0) + 0.8))) % cam.length], [dx, dy] = Object.values(DELTA)[Math.floor(az() * 4)], x = a + dx * 2, y = b + dy * 2;
      if (!z.dentro(x, y) || z.sol[y][x] || z.t[y][x] === '~' || cerca(x, y, 1) || Math.min(x, y, w - 1 - x, h - 1 - y) < 2 || usados.some(([p, q]) => Math.hypot(p - x, q - y) < 5)) continue;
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
export function alcanza(z, a, b, nada = false) {
  const q = [a], v = new Set([a.join()]);
  while (q.length) { const [x, y] = q.shift(); if (x === b[0] && y === b[1]) return true; for (const [i, j] of Object.values(DELTA)) { const k = `${x + i},${y + j}`; if (!v.has(k) && libre(z, x + i, y + j, nada) && !(z.gente.some((g) => g.x === x + i && g.y === y + j) && (x + i !== b[0] || y + j !== b[1]))) { v.add(k); q.push([x + i, y + j]); } } }
  return false;
}
function gimnasio(id) {
  const ciu = id.slice(4), l = LIDERES[ciu], fin = ciu === 'moncloa', z = hoja(id, 15, 18, 's'), az = semilla(id);
  Object.assign(z, { n: fin ? 'Gimnasio final · La Moncloa' : `Gimnasio de ${ZONAS[ciu].n}`, tipo: 'sala', def: { mus: 'votar', tipoSala: l.tipo }, bio: 'sala', ciudad: ciu });
  for (let y = 0; y < 18; y++) for (let x = 0; x < 15; x++) if (!x || !y || x === 14 || (y === 17 && x !== 7) || y === 1) z.sol[y][x] = true;
  for (const y of [4, 8, 12]) for (const x of [2, 4, 10, 12]) poner(z, 'columna', x, y);
  z.salidas.S = { x: 7, y: 17, dir: 'S' };
  z.gente.push({ id: `lider-${ciu}`, x: 7, y: 3, dir: 'S', clase: 'lider', lider: ciu, n: l.n });
  const nv = l.eq[0][1] - 1, amb = { alcala: ['Cantín', 'Ladrillín', 'Adoquín'], avila: ['Pepinillo', 'Caracolín', 'Bellotín'] }[ciu] ?? l.eq.map((e) => e[0]);
  if (!fin) [[5, 13, 'E'], [9, 9, 'O']].forEach(([x, y, dir], k) => z.gente.push({ id: `${id}-a${k}`, x, y, dir, clase: 'rival', n: ['Asesor', 'Portavoz'][k] + ' ' + GENTE[Math.floor(az() * 32)][1], txt: ['Antes de la audiencia, pasas por mí.', 'No haré declaraciones. Haré un combate.'][k], fin: 'Se abre un turno de réplica. Otro día.', eq: [[porNombre(amb[k]), nv - 1], [porNombre(amb[k + 1 < amb.length ? k + 1 : 0]), nv]], premio: nv * 50 }));
  else z.gente.push({ id: 'sarten-jefe', x: 7, y: 9, dir: 'S', clase: 'jefe', n: 'Don Sartén', eq: [[porNombre('Quemachón'), 48], [porNombre('Ajazo'), 48], [porNombre('Gazpachón'), 49], [porNombre('Turronazo'), 49], [porNombre('Hoguerón'), 51]], premio: 9000, txt: '¡Cuarenta y siete millones de raciones! ¡La tortilla que unirá a España de una vez! Y tú vienes a por el huevo.', fin: 'Está bien… Nunca quise fundirlo. Solo quería que alguien viniera a comer.' });
  return z;
}
