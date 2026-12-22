// Aspecto de cada personaje. Solo números, para que viaje ligero y sea fácil de validar.
export const ROPA = ['#d8344f', '#2f6fd6', '#2f9e5b', '#f0b429', '#8b4fc4', '#ef7f2e', '#2bb3b8', '#e66aa6', '#7a5a44', '#59657a', '#f4f1ea', '#23242c'];
export const PANTALON = ['#3a4152', '#2c4f86', '#6b4a34', '#23242c', '#8a8f99', '#c7b08a', '#7d2c3f', '#4d6b48'];
export const PIEL = ['#fbe0cc', '#f3c9a5', '#e8b48c', '#c98f66', '#a9714b', '#7c4f33', '#553522'];
export const PELO = ['#1f1b1c', '#3a2a20', '#5e3a22', '#b5622e', '#d9a441', '#efdca0', '#b9b4ac', '#e85d8a', '#4b7bd8', '#f1efe9'];
export const PEINADOS = ['Corto', 'Tupé', 'Media melena', 'Melena', 'Moño', 'Coletas', 'Rizos', 'Gorra', 'Calva', 'Coleta', 'Raya al lado', 'Entradas', 'Flequillo', 'Cresta'];
export const EXTRAS = ['Nada', 'Gafas', 'Barba', 'Bufanda', 'Pendientes', 'Gafas y barba', 'Perilla', 'Bigote', 'Gafas de sol', 'Auriculares'];
export const ESTILOS = ['Informal', 'De traje', 'Sudadera', 'Camisa abierta'];
export const TALLAS = ['Normal', 'Delgado', 'Corpulento'];
// campo -> cuántas opciones hay
const TOPE = { cuerpo: 2, talla: TALLAS.length, estilo: ESTILOS.length, ropa: ROPA.length, pantalon: PANTALON.length, piel: PIEL.length, pelo: PELO.length, peinado: PEINADOS.length, extra: EXTRAS.length };

export function limpiarAspecto(a) {
  return Object.fromEntries(Object.entries(TOPE).map(([k, n]) => [k, Number.isInteger(a?.[k]) && a[k] >= 0 && a[k] < n ? a[k] : 0]));
}
export function aspectoAlAzar(cuerpo, azar = Math.random) {
  const de = (n) => Math.floor(azar() * n);
  const mujer = cuerpo ?? de(2);
  return {
    cuerpo: mujer, talla: de(3), estilo: [0, 0, 2, 3, 1][de(5)], ropa: de(ROPA.length), pantalon: de(PANTALON.length), piel: de(5), pelo: de(7),
    peinado: mujer ? [2, 3, 4, 5, 6, 9, 12][de(7)] : [0, 1, 10, 6, 12, 7, 13][de(7)], extra: mujer ? [0, 0, 1, 4, 8, 9][de(6)] : [0, 0, 1, 2, 7, 8, 9][de(7)],
  };
}
// Caricatura de los bots a partir de rasgos que reconoce cualquiera: pelo, gafas, barba y ropa.
// [cuerpo, pelo, peinado, detalle, estilo, ropa, pantalón, complexión]
const RASGOS = {
  'Pedro Sánchez': [0, 0, 0, 0, 1, 1, 1, 1], 'Alberto Núñez Feijóo': [0, 6, 10, 0, 1, 9, 3], 'Santiago Abascal': [0, 0, 1, 2, 1, 2, 3],
  'Yolanda Díaz': [1, 4, 3, 0, 0, 10, 4], 'Isabel Díaz Ayuso': [1, 1, 3, 4, 0, 0, 3], 'Pablo Iglesias': [0, 2, 9, 6, 0, 4, 1, 1],
  'Irene Montero': [1, 1, 3, 0, 0, 4, 3], 'Ione Belarra': [1, 2, 2, 0, 0, 2, 3], 'Gabriel Rufián': [0, 0, 0, 2, 1, 11, 3],
  'Mariano Rajoy': [0, 6, 10, 5, 1, 1, 3], 'José María Aznar': [0, 1, 10, 7, 1, 9, 3], 'José Luis R. Zapatero': [0, 1, 10, 0, 1, 1, 4],
  'Felipe González': [0, 9, 10, 0, 1, 8, 5], 'Albert Rivera': [0, 2, 1, 0, 1, 5, 1], 'Inés Arrimadas': [1, 2, 3, 0, 0, 5, 3],
  'Pablo Casado': [0, 2, 0, 2, 1, 1, 1], 'José Luis M.-Almeida': [0, 1, 10, 1, 1, 6, 1], 'Cuca Gamarra': [1, 4, 2, 0, 0, 1, 3],
  'Miguel Tellado': [0, 1, 11, 2, 1, 9, 3], 'María Jesús Montero': [1, 4, 6, 4, 0, 0, 3], 'Óscar Puente': [0, 6, 0, 2, 1, 0, 3],
  'Félix Bolaños': [0, 1, 10, 1, 1, 9, 3], 'F. Grande-Marlaska': [0, 6, 0, 0, 1, 11, 3], 'Margarita Robles': [1, 4, 2, 0, 0, 2, 3],
  'Nadia Calviño': [1, 2, 0, 4, 0, 10, 3], 'Josep Borrell': [0, 6, 11, 1, 1, 1, 3], 'Carles Puigdemont': [0, 1, 2, 1, 1, 11, 3],
  'Oriol Junqueras': [0, 6, 11, 2, 1, 9, 3, 2], 'Salvador Illa': [0, 0, 10, 1, 1, 11, 3], 'Ada Colau': [1, 2, 2, 0, 0, 0, 1],
  'Manuela Carmena': [1, 6, 2, 0, 0, 6, 4], 'Mónica García': [1, 2, 2, 0, 0, 2, 1], 'Juanma Moreno': [0, 1, 1, 0, 1, 1, 5],
  'Emiliano García-Page': [0, 6, 10, 0, 1, 0, 3], 'I. Espinosa de los Monteros': [0, 1, 10, 2, 1, 2, 5], 'Rocío Monasterio': [1, 4, 3, 4, 0, 2, 3],
  'Javier Ortega Smith': [0, 6, 0, 2, 1, 2, 3, 2], 'Macarena Olona': [1, 0, 3, 0, 0, 0, 3], 'Esperanza Aguirre': [1, 4, 2, 4, 0, 1, 3],
  'Soraya S. de Santamaría': [1, 1, 2, 0, 0, 1, 3], 'Aitor Esteban': [0, 6, 11, 1, 1, 2, 3], 'Alberto Garzón': [0, 1, 0, 2, 0, 0, 1],
  'Miguel Ángel Revilla': [0, 6, 10, 7, 1, 8, 5, 2],
  'Silvia Intxaurrondo': [1, 1, 2, 0, 0, 0, 3], 'Matías Prats': [0, 6, 10, 0, 1, 1, 3], 'Pablo Motos': [0, 3, 1, 0, 3, 11, 1],
  'El Gran Wyoming': [0, 6, 11, 0, 1, 11, 3], 'David Broncano': [0, 2, 6, 2, 2, 3, 1, 1], 'Iker Jiménez': [0, 1, 2, 6, 3, 11, 3, 1],
  'Anne Igartiburu': [1, 4, 2, 4, 0, 0, 3], 'Belén Esteban': [1, 5, 3, 4, 0, 7, 3], 'Mercedes Milá': [1, 9, 0, 1, 0, 5, 3],
  'Ana Rosa Quintana': [1, 4, 2, 0, 0, 10, 3], 'Jorge Javier Vázquez': [0, 0, 0, 5, 1, 4, 3], 'Karlos Arguiñano': [0, 6, 10, 2, 0, 10, 3],
  'Jordi Hurtado': [0, 2, 10, 0, 1, 6, 3], 'Alberto Chicote': [0, 0, 8, 2, 0, 5, 3, 2], 'Carlos Sobera': [0, 0, 10, 0, 1, 9, 3],
  'Susanna Griso': [1, 4, 3, 0, 0, 1, 3],
};
export function aspectoDeBot(nombre) {
  const r = RASGOS[nombre];
  if (!r) return aspectoAlAzar();
  const [cuerpo, pelo, peinado, extra, estilo, ropa, pantalon, talla = 0] = r;
  return { cuerpo, talla, estilo, ropa, pantalon, piel: 1, pelo, peinado, extra };
}
