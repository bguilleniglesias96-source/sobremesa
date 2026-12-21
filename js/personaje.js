// Aspecto de cada personaje. Solo números, para que viaje ligero y sea fácil de validar.
export const ROPA = ['#d8344f', '#2f6fd6', '#2f9e5b', '#f0b429', '#8b4fc4', '#ef7f2e', '#2bb3b8', '#e66aa6', '#7a5a44', '#59657a', '#f4f1ea', '#23242c'];
export const PANTALON = ['#3a4152', '#2c4f86', '#6b4a34', '#23242c', '#8a8f99', '#c7b08a', '#7d2c3f', '#4d6b48'];
export const PIEL = ['#fbe0cc', '#f3c9a5', '#e8b48c', '#c98f66', '#a9714b', '#7c4f33', '#553522'];
export const PELO = ['#1f1b1c', '#3a2a20', '#7b4a26', '#b5622e', '#d9a441', '#efdca0', '#b9b4ac', '#e85d8a', '#4b7bd8'];
export const PEINADOS = ['Corto', 'Tupé', 'Media melena', 'Melena', 'Moño', 'Coletas', 'Rizos', 'Gorra', 'Calva'];
export const EXTRAS = ['Nada', 'Gafas', 'Barba', 'Bufanda', 'Pendientes'];
// campo -> cuántas opciones hay
const TOPE = { cuerpo: 2, ropa: ROPA.length, pantalon: PANTALON.length, piel: PIEL.length, pelo: PELO.length, peinado: PEINADOS.length, extra: EXTRAS.length };

export function limpiarAspecto(a) {
  return Object.fromEntries(Object.entries(TOPE).map(([k, n]) => [k, Number.isInteger(a?.[k]) && a[k] >= 0 && a[k] < n ? a[k] : 0]));
}
export function aspectoAlAzar(cuerpo, azar = Math.random) {
  const de = (n) => Math.floor(azar() * n);
  const mujer = cuerpo ?? de(2);
  return {
    cuerpo: mujer, ropa: de(ROPA.length), pantalon: de(PANTALON.length), piel: de(5), pelo: de(7),
    peinado: mujer ? [2, 3, 4, 5, 6][de(5)] : [0, 1, 0, 6, 1][de(5)], extra: mujer ? [0, 0, 1, 4][de(4)] : [0, 0, 1, 2][de(4)],
  };
}
const ELLAS = new Set(['Yolanda', 'Isabel', 'Irene', 'Ione', 'Inés', 'Cuca', 'María', 'Margarita', 'Nadia', 'Ada', 'Manuela', 'Mónica', 'Rocío', 'Macarena', 'Esperanza', 'Soraya']);
// Los bots llevan un aspecto al azar: no pretenden parecerse a nadie.
export const aspectoDeBot = (nombre) => aspectoAlAzar(ELLAS.has(nombre.split(' ')[0]) ? 1 : 0);
