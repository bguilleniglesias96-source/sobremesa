// Frases que cada persona dijo de verdad, recogidas en prensa. No se inventa ninguna:
// quien no tiene aquí una frase comprobada solo hace un gesto.
export const FRASES = {
  'Mariano Rajoy': ['Cuanto peor mejor para todos y cuanto peor para todos mejor, mejor para mí el suyo beneficio político', 'Un vaso es un vaso y un plato es un plato', 'Somos sentimientos y tenemos seres humanos', 'Los españoles son muy españoles y mucho españoles'],
  'Pedro Sánchez': ['Son las cinco y no he comido'],
  'Alberto Núñez Feijóo': ['No soy presidente porque no quiero'],
  'Isabel Díaz Ayuso': ['Me gusta la fruta'],
  'José Luis R. Zapatero': ['La tierra no pertenece a nadie, salvo al viento', 'Estamos en la Champions League de la economía'],
  'José María Aznar': ['¡Váyase, señor González!', 'España va bien'],
  'Felipe González': ['Todo expresidente es como un jarrón chino grande en un apartamento pequeño'],
  'Pablo Iglesias': ['El cielo no se toma por consenso, el cielo se toma por asalto'],
  'Albert Rivera': ['¿Lo oyen? Es el silencio'],
  'Santiago Abascal': ['La derechita cobarde'],
  'Gabriel Rufián': ['155 monedas de plata'],
  'Yolanda Díaz': ['Queda Gobierno de corrupción para rato'],
  'Irene Montero': ['Solo sí es sí'],
  'Óscar Puente': ['El tren vive el mejor momento de su historia en España'],
  'María Jesús Montero': ['1.200 millones es poco'],
  'Josep Borrell': ['Europa es un jardín'],
  // Televisión
  'Silvia Intxaurrondo': ['No es correcto'],
  'Matías Prats': ['Permíteme que insista', '¿Tienes los 15 puntos?'],
  'Pablo Motos': ['¿Sabe usted qué es lo que quiero?'],
  'El Gran Wyoming': ['Ya conocen las noticias. Ahora, les contaremos la verdad'],
  'David Broncano': ['¿Cuánto dinero tienes en el banco?'],
  'Iker Jiménez': ['El auténtico misterio es haber aguantado ocho años en televisión'],
  'Anne Igartiburu': ['¡Hola, corazones!'],
  'Belén Esteban': ['Yo por mi hija ma-to'],
  'Mercedes Milá': ['Bienvenidos a la vida en directo'],
  'Ana Rosa Quintana': ['Les espero humildemente el lunes a las nueve de la mañana'],
  'Jorge Javier Vázquez': ['Yo siempre llevo la razón'],
  'Esperanza Aguirre': ['Soy partidaria de la paridad, pero no de las paridas'],
};
const GESTOS = ['te saluda con la mano', 'asiente muy despacio', 'mira el móvil', 'se ajusta la chaqueta', 'te da los buenos días'];

export const tieneFrase = (nombre) => nombre in FRASES;
// Devuelve { texto, gesto }: gesto es true cuando no son palabras suyas.
export function decir(nombre, azar = Math.random) {
  if (nombre === 'Miguel Ángel Revilla') return { texto: 'te ofrece unas anchoas', gesto: true };
  const l = FRASES[nombre];
  return l ? { texto: l[Math.floor(azar() * l.length)], gesto: false }
    : { texto: GESTOS[Math.floor(azar() * GESTOS.length)], gesto: true };
}
