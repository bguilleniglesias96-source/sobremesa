import { tieneFrase } from './frases.js';

// Nombres de los bots. Para añadir o quitar, edita esta lista.
export const POLITICOS = [
  'Pedro Sánchez', 'Alberto Núñez Feijóo', 'Santiago Abascal', 'Yolanda Díaz',
  'Isabel Díaz Ayuso', 'Pablo Iglesias', 'Irene Montero', 'Ione Belarra',
  'Gabriel Rufián', 'Mariano Rajoy', 'José María Aznar', 'José Luis R. Zapatero',
  'Felipe González', 'Albert Rivera', 'Inés Arrimadas', 'Pablo Casado',
  'José Luis M.-Almeida', 'Cuca Gamarra', 'Miguel Tellado', 'María Jesús Montero',
  'Óscar Puente', 'Félix Bolaños', 'F. Grande-Marlaska', 'Margarita Robles',
  'Nadia Calviño', 'Josep Borrell', 'Carles Puigdemont', 'Oriol Junqueras',
  'Salvador Illa', 'Ada Colau', 'Manuela Carmena', 'Mónica García',
  'Juanma Moreno', 'Emiliano García-Page', 'I. Espinosa de los Monteros',
  'Rocío Monasterio', 'Javier Ortega Smith', 'Macarena Olona',
  'Esperanza Aguirre', 'Soraya S. de Santamaría', 'Aitor Esteban',
  'Alberto Garzón', 'Miguel Ángel Revilla',
];

export const TELE = [
  'Silvia Intxaurrondo', 'Matías Prats', 'Pablo Motos', 'El Gran Wyoming', 'David Broncano', 'Iker Jiménez',
  'Anne Igartiburu', 'Belén Esteban', 'Mercedes Milá', 'Ana Rosa Quintana', 'Jorge Javier Vázquez',
  'Karlos Arguiñano', 'Jordi Hurtado', 'Alberto Chicote', 'Carlos Sobera', 'Susanna Griso',
];
export const FAMOSOS = [...POLITICOS, ...TELE];

const CLAVE = 'sobremesa.bots';

// Saca un nombre al azar y no lo repite hasta que hayan salido todos.
export function sacarNombre(ocupados = [], almacen = globalThis.localStorage, azar = Math.random) {
  let usados = [];
  try { usados = JSON.parse(almacen.getItem(CLAVE)) || []; } catch { /* sin memoria */ }
  let libres = FAMOSOS.filter((n) => !usados.includes(n) && !ocupados.includes(n));
  if (!libres.length) {
    usados = [];
    libres = FAMOSOS.filter((n) => !ocupados.includes(n));
  }
  // Salen más a menudo quienes tienen una frase conocida.
  const conFrase = libres.filter(tieneFrase);
  if (conFrase.length && azar() < 0.7) libres = conFrase;
  const nombre = libres[Math.floor(azar() * libres.length)];
  try { almacen.setItem(CLAVE, JSON.stringify([...usados, nombre])); } catch { /* sin memoria */ }
  return nombre;
}
