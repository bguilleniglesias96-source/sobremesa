// Tres trozos de Madrid, esquemáticos. x crece hacia el este y z hacia el sur; 1 unidad son unos 3 metros.
// edificios: [x0, z0, x1, z1, alto, color, tipo]   objetos: [tipo, x, z, giro]
// misiones: { t: título, x, z, j: minijuego, d: datos }
const COMPRA = {
  regalo: { pide: 'Llévate lo de la lista', si: ['🧣 Bufanda', '🎧 Cascos', '🧴 Colonia'], no: ['🛞 Rueda', '🪠 Desatascador', '🦞 Bogavante'] },
  napolitana: { pide: 'Pide el desayuno de la lista', si: ['🥐 Napolitana', '☕ Café con leche', '🍊 Zumo'], no: ['🍣 Sushi', '🌮 Taco', '🥡 Fideos'] },
  calamares: { pide: 'Monta el bocadillo de calamares', si: ['🥖 Pan', '🦑 Calamares', '🍋 Limón'], no: ['🍫 Chocolate', '🍌 Plátano', '🍓 Fresa'] },
  cafe: { pide: 'Pide para la oficina', si: ['☕ Cortado', '🥪 Pincho', '💧 Agua'], no: ['🍾 Champán', '🍕 Pizza', '🍦 Helado'] },
  paella: { pide: 'Echa solo lo que lleva una paella valenciana', si: ['🍚 Arroz', '🍗 Pollo', '🫘 Garrofón'], no: ['🌭 Chorizo', '🍕 Piña', '🧀 Queso'] },
  pan: { pide: 'El recado de la panadería', si: ['🥖 Barra', '🥐 Cruasanes', '🍩 Rosquillas'], no: ['🔩 Tornillos', '🐟 Merluza', '🧦 Calcetines'] },
  libro: { pide: 'Encuentra los libros de la lista', si: ['📕 Fortunata y Jacinta', '📗 Luces de bohemia', '📘 La colmena'], no: ['📒 Guía de teléfonos', '📓 Agenda de 1998', '📙 Manual del vídeo'] },
};

export const MAPAS = {
  sol: {
    nombre: 'Sol', espera: 'metro', lema: 'Del Oso y el Madroño a Doña Manolita',
    cortes: [['Preciados', -14, -21, -9, -18], ['Carmen', -1, -17, 4, -14], ['Mayor', -25, 3, -22, 8], ['Alcalá', 22.5, -5, 25.5, 0]], hora: 'anochecer', suelo: '#c9c4bb', acera: '#b5afa5',
    limites: [-36, -34, 36, 23], salida: [0, 3],
    edificios: [
      [-36, -3.5, -30, 3, 8, '#e9dcc2'], [-27, -3.5, -20, 3, 9, '#f0e2c6'],
      [-36, -16, -14, -9, 11, '#ecd9b6'], [-36, -30, -14, -20, 11, '#efe0c4'],
      [-9, -30, -1, -9, 9, '#f2efe6', 'grande'], [4, -30, 14, -9, 11, '#ead6b0'],
      [19, -30, 36, -5, 11, '#efe0c4'], [22, 0, 36, 4, 9, '#e6d0a8'],
      [-8, 10, 6, 19, 6, '#c4705a', 'correos'], [11, 9, 20, 19, 7, '#f0d2a6'],
      [24, 9, 36, 19, 7, '#e6b793'], [-36, 8, -12, 19, 7, '#efcfa2'],
    ],
    calles: [
      ['PUERTA DEL SOL', -4, -7], ['CALLE MAYOR', -28, 5.5], ['CALLE DEL ARENAL', -27, -6.2], ['CALLE DE PRECIADOS', -11.5, -20, 1],
      ['CALLE DEL CARMEN', 1.5, -18, 1], ['CALLE DE LA MONTERA', 16.5, -18, 1], ['CALLE DE ALCALÁ', 28, -2.5], ['CARRERA DE SAN JERÓNIMO', 28, 6.5],
      ['CALLE DE CARRETAS', 8.5, 15, 1], ['CALLE DEL CORREO', -10, 15, 1], ['CALLE DE TETUÁN', -25, -18], ['ESPOZ Y MINA', 22, 14, 1], ['HACIA CALLAO', 0, -32],
    ],
    objetos: [
      ['oso', 13, -4], ['carlos', -14, -0.6], ['bancada', 0.5, -7], ['mariblanca', -18.5, -6], ['km0', -1, 8.6], ['cercanias', 8, -6], ['navidad', -8, -4],
      ['farola', -5, 5], ['farola', 6, 5], ['farola', 17, 5], ['farola', -18, 5.5], ['banco', -11, 6.5], ['banco', 12, 6.8],
      ['terraza', 15.8, 7.2], ['terraza', -33, 6.5], ['terraza', -33.5, -6.6], ['buzon', 6.8, 8.6],
      ['quiosco', 18, 1.5], ['quiosco', 20, -3], ['farola', 3.3, -13], ['farola', -13.3, -26], ['bolardos', 27.5, -4.4], ['bolardos', 27.5, 5.2],
    ],
    metro: [[-13, 3.5], [10, 2.5], [16.5, -27]],
    rotulos: [['Doña Manolita', 4, -23], ['El Corte Inglés', -9, -15], ['La Mallorquina', -20, 0], ['San Ginés', -28.5, -3.5], ['Casa Labra', -21, -16], ['Casa de Diego', 19, -8], ['Real Casa de Correos', -1, 10]],
    misiones: [
      { t: 'Compra un décimo en Doña Manolita', x: 3, z: -23, j: 'numero', d: { pide: 'Pide este número de lotería', n: 5 } },
      { t: 'Compra un regalo en El Corte Inglés', x: -10, z: -15, j: 'compra', d: COMPRA.regalo },
      { t: 'Hazte una foto con el Oso y el Madroño', x: 13, z: -2, j: 'foto', d: { pide: 'Dispara cuando el oso esté en el centro', cosa: '🐻' } },
      { t: 'Desayuna una napolitana en La Mallorquina', x: -19, z: 0.5, j: 'compra', d: COMPRA.napolitana },
      { t: 'Pisa el Kilómetro 0', x: -1, z: 7.6, j: 'foto', d: { pide: 'Planta los pies justo en la placa', cosa: '👣' } },
      { t: 'Tómate las uvas bajo el reloj', x: 3.5, z: 9, j: 'toques', d: { pide: 'Cómete las 12 uvas', cosa: '🍇', n: 12 } },
      { t: 'Moja un churro en San Ginés', x: -28.5, z: -1, j: 'aguanta', d: { pide: 'Mantén pulsado y suelta en lo dorado', cosa: '☕', boton: 'Mojar' } },
      { t: 'Fríe bacalao en Casa Labra', x: -21, z: -17, j: 'aguanta', d: { pide: 'Sácalo cuando esté dorado', cosa: '🐟', boton: 'Freír' } },
      { t: 'Elige un abanico en Casa de Diego', x: 18.2, z: -8, j: 'memoria', d: { pide: 'Repite el orden de los abanicos', cosas: ['🔴', '🟡', '🟢', '🔵'] } },
      { t: 'Cuenta las palomas de Carlos III', x: -14, z: -4, j: 'cuenta', d: { pide: '¿Cuántas palomas hay?', cosa: '🕊️', otra: '🍂' } },
    ],
  },
  ministerios: {
    nombre: 'Nuevos Ministerios', espera: 'metro', lema: 'Entre la Castellana y las torres de AZCA',
    cortes: [['la Castellana', 1, -20, 21, -17.5], ['Raimundo Fernández Villaverde', -19, -9, -16, -3], ['Orense', -29, -21, -25, -18]], hora: 'manana', suelo: '#c2c2c0', acera: '#aeb0b2',
    limites: [-34, -36, 34, 30], salida: [9, 0],
    edificios: [
      [-26, -2, -20, 20, 6, '#cdbfa3', 'ministerio'], [-20, 14, -4, 20, 5, '#cdbfa3', 'ministerio'], [-20, -3, -6, 1.5, 6, '#cdbfa3', 'ministerio'],
      [-13, -18, 1, -9, 6, '#f2efe6', 'grande'], [-4, -28, 1, -21, 22, '#8a5636', 'oxido'], [-24, -29, -15, -21, 32, '#eef0f0', 'picasso'],
      [-4, -36, 1, -32, 24, '#a9adb0', 'europa'], [-25, -18, -17, -9, 8, '#6b4630', 'bronce'], [-34, -36, -29, -9, 12, '#c9b79c', 'lamas'], [-34, -4, -30, 30, 6, '#c9a98b'],
      [21, -36, 34, -9, 8, '#d3b394'], [21, -3, 34, 8, 7, '#e0c3a2'], [22, 13, 34, 24, 6, '#b9674c', 'museo'],
    ],
    calles: [
      ['PASEO DE LA CASTELLANA', 10.5, -16, 1], ['PASEO DE LA CASTELLANA', 10.5, 12, 1], ['RAIMUNDO FERNÁNDEZ VILLAVERDE', -14, -6.3], ['CALLE ORENSE', -27, -22, 1],
      ['AZCA', -10, -29.5], ['PLAZA DE PABLO RUIZ PICASSO', -9.5, -20], ['PLAZA DE SAN JUAN DE LA CRUZ', 9, 28.5], ['JARDINES DEL MINISTERIO', -11, 3], ['CALLE DE VITRUVIO', 27, 10.5],
    ],
    objetos: [
      ...Array.from({ length: 7 }, (_, i) => ['arco', 1, 1.5 + i * 3]),
      ['estanque', -12, 8], ['fuente', 9, 24], ['cercanias', -3, -6.5], ['arbol', 5, -30], ['arbol', 5, -23], ['arbol', 5, -13], ['arbol', 5, 5], ['arbol', 5, 15],
      ['arbol', 16.5, -30], ['arbol', 16.5, -20], ['arbol', 16.5, -12], ['arbol', 16.5, 3], ['arbol', 16.5, 14], ['arbol', -17, 12], ['arbol', -6, 12], ['arbol', -17, 4],
      ['terraza', -11.5, -27.3], ['terraza', -7, -28], ['maceta', -13.5, -19.5], ['buzon', 18.5, 1], ['maceta', 19.5, -2], ['terraza', -27.5, -31],
      ['farola', 4, 0], ['farola', 17, -1], ['farola', -8, -32], ['jardinera', -11.5, -21.8], ['banco', -9, -22.5], ['banco', -12, 12], ['taxi', 25, -5.2, 1], ['taxi', -21, -7, 1], ['quiosco', 18.5, 10], ['esqueleto', 20, 20],
    ],
    metro: [[-8, -4.8], [18.5, -6], [-27, -12]],
    rotulos: [['El Corte Inglés', 1, -13], ['Torre Picasso', -15, -24], ['Castellana 81', 1, -24], ['Torre Europa', 1, -34], ['Museo de Ciencias Naturales', 22, 18], ['Arquería', 1, 11], ['Ministerio', -20, 8]],
    misiones: [
      { t: 'Sella un papel en el Ministerio', x: -19, z: 8, j: 'memoria', d: { pide: 'Sella las copias en su orden', cosas: ['🟥', '🟨', '🟩', '🟦'] } },
      { t: 'Haz una foto de la Arquería', x: 3, z: 11, j: 'foto', d: { pide: 'Dispara con el arco en el centro', cosa: '🏛️' } },
      { t: 'Compra en El Corte Inglés de Castellana', x: 2, z: -13, j: 'compra', d: COMPRA.regalo },
      { t: 'Pasa el torno de la línea 8', x: -3, z: -4.6, j: 'aguanta', d: { pide: 'Empuja el torno y suelta en lo dorado', cosa: '🎫', boton: 'Empujar' } },
      { t: 'Sube a la Torre Picasso', x: -14, z: -25, j: 'numero', d: { pide: 'Marca el código de la visita', n: 4 } },
      { t: 'Lleva café a una oficina de AZCA', x: -9, z: -24, j: 'compra', d: COMPRA.cafe },
      { t: 'Cuenta huesos en Ciencias Naturales', x: 20.5, z: 17.5, j: 'cuenta', d: { pide: '¿Cuántos huesos hay?', cosa: '🦴', otra: '🪨' } },
      { t: 'Pide un deseo en San Juan de la Cruz', x: 9, z: 20.8, j: 'toques', d: { pide: 'Lanza 8 monedas', cosa: '🪙', n: 8 } },
      { t: 'Cruza la Castellana en verde', x: 17.5, z: -9, j: 'foto', d: { pide: 'Cruza cuando pase por el centro', cosa: '🚶' } },
      { t: 'Reparte currículums en la calle Orense', x: -27, z: -26, j: 'toques', d: { pide: 'Entrega 10 currículums', cosa: '📄', n: 10 } },
    ],
  },
  atocha: {
    nombre: 'Atocha', espera: 'cercanias', lema: 'La estación, los museos y la Cuesta de Moyano',
    cortes: [['el Paseo del Prado', -4, -21, 9, -18.5], ['la Ronda de Atocha', -16.5, 1, -13.5, 9], ['la Cuesta de Moyano', 17.5, -22, 20, -16]], hora: 'tarde', suelo: '#c8c3ba', acera: '#b5afa5',
    limites: [-36, -30, 34, 33], salida: [-5, 4],
    edificios: [
      [-31, -19, -15, -8, 9, '#e4dccb', 'reina'], [-10, -30, -4, -9, 10, '#e6c79c'], [9, -16, 27, -7, 7.5, '#b4553f', 'fomento'],
      [-31, -4, -17, 1, 5, '#c98d6b'], [-36, 7, -23, 33, 7, '#e4bd97'], [-18, 9, -8, 33, 7, '#efd0a4'], [-36, -30, -14, -23, 11, '#dfc09a'], [31, -16, 34, 4, 6, '#d9b08c'],
      // paredes de la estación: se entra por el norte y por el oeste
      [2, 10, 12, 11, 5, '#9c6350', 'muro'], [18, 10, 29, 11, 5, '#9c6350', 'muro'], [2, 11, 3, 17, 4, '#9c6350', 'muro'], [2, 23, 3, 32, 4, '#9c6350', 'muro'], [28, 11, 29, 32, 4, '#9c6350', 'muro'],
    ],
    calles: [
      ['GLORIETA DEL EMPERADOR CARLOS V', 0, 7.5], ['PASEO DEL PRADO', 2.5, -20, 1], ['CALLE DE ATOCHA', -12, -17, 1], ['CUESTA DE MOYANO', 18, -18], ['RONDA DE ATOCHA', -27, 4],
      ['PASEO DE LAS DELICIAS', -3, 20, 1], ['STA. MARÍA DE LA CABEZA', -20.5, 20, 1], ['PASEO DE LA INFANTA ISABEL', 20, -2], ['ESTACIÓN DE ATOCHA', 15, 29.5], ['REAL JARDÍN BOTÁNICO', 20, -27], ['PLAZA DE SÁNCHEZ BUSTILLO', -21, -6],
    ],
    objetos: [
      ['alcachofa', 0, 0], ['cipres', -6.6, -6.2], ['cipres', 7, -6.1], ['jardin', 9.5, 20], ['jardin', 21.5, 20], ['caseta', 11, -19.8], ['caseta', 14.5, -19.8], ['caseta', 21, -19.8], ['caseta', 24.5, -19.8],
      ['flores', 12, -25], ['flores', 18, -25], ['flores', 27, -25], ['arbol', 9, -28], ['arbol', 23, -28], ['arbol', 31, -27], ['arbol', 31, -21], ['arbol', 6.5, -12], ['arbol', 6.5, -20], ['arbol', -2, -14], ['arbol', -2, -24],
      ['terraza', -12.6, -6.6], ['terraza', -33, 3.6], ['maceta', 11, 8.6], ['maceta', 19, 8.6], ['buzon', 7.5, -5], ['terraza', 28, -4.4],
      ['farola', -7, -3], ['farola', 8, 5], ['farola', 22, 5], ['banco', -11, 5], ['banco', 12, 5.5], ['taxi', 14, 1, 1], ['taxi', 26, 0.4, 1], ['taxi', -24, 5.5, 1], ['quiosco', -13, -3], ['tren', 15.5, 27], ['farola', -20.5, 12],
    ],
    altos: [['boveda', 15.5, 10.5, 13.5, 0.5, 13]],
    metro: [[-11, 1], [6, 7], [25, -4.5]],
    rotulos: [['El Brillante', -7, -9], ['Museo Reina Sofía', -20, -8], ['Ministerio de Agricultura', 18, -7], ['Conservatorio', -17, -1.5], ['Estación de Atocha', 15, 10], ['Jardín Botánico', 23, -22]],
    misiones: [
      { t: 'Riega el jardín tropical', x: 15.5, z: 20, j: 'aguanta', d: { pide: 'Riega y suelta en lo dorado', cosa: '🌴', boton: 'Regar' } },
      { t: 'Bocadillo de calamares en El Brillante', x: -7, z: -8, j: 'compra', d: COMPRA.calamares },
      { t: 'Busca libros en la Cuesta de Moyano', x: 18, z: -20.5, j: 'compra', d: COMPRA.libro },
      { t: 'Sube al Reina Sofía', x: -20, z: -7, j: 'numero', d: { pide: 'Marca el código de tu entrada', n: 4 } },
      { t: 'Foto con la Fuente de la Alcachofa', x: 0, z: 3.4, j: 'foto', d: { pide: 'Dispara con la fuente en el centro', cosa: '⛲' } },
      { t: 'Saca el billete del tren', x: 15.5, z: 13, j: 'numero', d: { pide: 'Escribe tu localizador', n: 5 } },
      { t: 'Cuenta columnas en el Ministerio', x: 17, z: -6, j: 'cuenta', d: { pide: '¿Cuántas columnas hay?', cosa: '🏛️', otra: '🌿' } },
      { t: 'Huele las flores del Botánico', x: 23, z: -23.5, j: 'toques', d: { pide: 'Huele 8 flores', cosa: '🌷', n: 8 } },
      { t: 'Afina en el Conservatorio', x: -16, z: -1.5, j: 'memoria', d: { pide: 'Repite la melodía', cosas: ['🎻', '🎹', '🎺', '🥁'] } },
      { t: 'Da de comer a los gorriones del Prado', x: 2, z: -16, j: 'toques', d: { pide: 'Echa 9 migas', cosa: '🐤', n: 9 } },
    ],
  },
  valencia: {
    nombre: 'Valencia', espera: 'autobus', lema: 'La Malvarrosa, el Oceanogràfic y mucha paella', hora: 'mediodia', suelo: '#d9d6cd', acera: '#c9c4b8', mar: 31, arena: 18,
    cortes: [['el Paseo Marítimo', 11, -12, 18, -9.5], ['el túnel de los tiburones', -25, -2.5, -21.5, 0], ['la playa', 18, 4.5, 34, 7]],
    limites: [-38, -28, 34, 24], salida: [-4, 5],
    edificios: [
      [-35, -26, -14, -18, 7, '#f3f4f0', 'costillas'],
      [-32, -6, -25, 3, 3.6, '#2b8fb5', 'tanque'], [-21.5, -6, -14.5, 3, 3.6, '#2b8fb5', 'tanque'],
      [5, -26, 11, -13, 7, '#3f8f9c', 'azulejo'], [5, -9, 11, 2, 5, '#4f9a6a', 'azulejo'], [5, 6, 11, 20, 7, '#3f6fae', 'azulejo'],
    ],
    calles: [
      ['PASEO MARÍTIMO', 14.5, -17, 1], ['PASEO MARÍTIMO', 14.5, 14, 1], ['PLAYA DE LA MALVARROSA', 26, 17], ['CIUDAD DE LAS ARTES Y LAS CIENCIAS', -23, -12.5],
      ['OCEANOGRÀFIC', -23, 6], ['AVENIDA DEL PUERTO', 2.4, 10, 1], ['PLAZA DE LA MASCLETÀ', -5, 8.5],
    ],
    objetos: [
      ['ojo', -6, -15], ['concha', -9, 15], ['delfines', -25, 15], ['agua', -6, -20.5], ['tunel', -23.25, -1.5], ['agora', -34.5, 16.9], ['umbracle', -18, 22.8], ['cipres', -2, -8], ['cipres', -12.8, -13],
      ...[-23, -15, -7, 1, 9, 17].flatMap((z) => [['palmera', 12.3, z], ['palmera', 17.3, z + 4]]),
      ['sombrilla', 21, -20], ['sombrilla', 26, -18], ['sombrilla', 22, -7], ['sombrilla', 27, -4], ['sombrilla', 21, 11], ['sombrilla', 26, 13.5], ['sombrilla', 28, 2],
      ['socorrista', 27.5, -12], ['red', 23, -14], ['chiringuito', 21.5, 2.5], ['barca', 27, 9], ['castillo', 24, -2], ['barca', 22, 19],
      ['terraza', 14.5, -6], ['terraza', 14.8, 4], ['terraza', 14.5, -21], ['naranjo', -11, -9], ['naranjo', -11, -5], ['naranjo', -11, -1], ['naranjo', -11, 3], ['naranjo', -35.5, -9], ['naranjo', -35.5, 0], ['naranjo', -35, 8], ['naranjo', -1, -10], ['naranjo', -1, -4],
      ['farola', -13, 8], ['farola', -1, 1], ['farola', -30, -14], ['farola', -16, -14], ['farola', 12.5, -11], ['farola', 12.5, 7], ['banco', -18, 8.5], ['banco', -8, 1], ['maceta', -13, -8], ['maceta', -33, 6], ['buzon', -1, 13],
    ],
    fondo: [['arpa', -13, -38]],
    metro: [[-2, -22], [-2, 19], [-34, 11]], parada: 'TRANVÍA',
    rotulos: [['Museo de las Ciencias', -24, -18], ['Hemisfèric', -6, -13], ['Túnel de los tiburones', -23.25, 3.5], ['Oceanogràfic', -9, 17], ['Delfinario', -25, 17.5], ['Ágora', -34.5, 19.4], ['Umbracle', -18, 22.8], ['Arrocería', 11, -18], ['Horchatería', 11, -4], ['Chiringuito', 21.5, 3]],
    misiones: [
      { t: 'Haz una paella en la arrocería', x: 12.4, z: -18, j: 'compra', d: COMPRA.paella },
      { t: 'Moja el fartón en la horchata', x: 12.4, z: -4, j: 'aguanta', d: { pide: 'Mantén pulsado y suelta en lo dorado', cosa: '🥛', boton: 'Mojar' } },
      { t: 'Cuenta tiburones en el túnel', x: -23.25, z: 1.5, j: 'cuenta', d: { pide: '¿Cuántos tiburones hay?', cosa: '🦈', otra: '🐠' } },
      { t: 'Da de comer a los delfines', x: -25, z: 10.6, j: 'toques', d: { pide: 'Lanza 10 sardinas', cosa: '🐟', n: 10 } },
      { t: 'Foto del Hemisfèric', x: -6, z: -10.5, j: 'foto', d: { pide: 'Dispara con el ojo en el centro', cosa: '👁️' } },
      { t: 'Haz un experimento en el Museo', x: -24, z: -16.5, j: 'memoria', d: { pide: 'Mezcla los tubos en su orden', cosas: ['🟥', '🟨', '🟩', '🟦'] } },
      { t: 'Alquila una hamaca en el chiringuito', x: 21.5, z: 5, j: 'numero', d: { pide: 'Marca el número de tu hamaca', n: 4 } },
      { t: 'Recoge plásticos de la playa', x: 24.5, z: -9.5, j: 'toques', d: { pide: 'Recoge 10 vasos', cosa: '🥤', n: 10 } },
      { t: 'Saluda a las belugas del Oceanogràfic', x: -9, z: 20.3, j: 'foto', d: { pide: 'Dispara cuando la beluga pase por el centro', cosa: '🐋' } },
      { t: 'Enciende la mascletà', x: -5, z: 6.5, j: 'memoria', d: { pide: 'Repite el orden de los truenos', cosas: ['💥', '🎆', '🧨', '🎇'] } },
    ],
  },
  trescantos: {
    nombre: 'Tres Cantos', lema: 'De la estación al lago del Parque Central', hora: 'tarde', suelo: '#c9c3b8', acera: '#b6afa3', espera: 'cercanias',
    cortes: [['el puente del lago', 17, -5.8, 31, -3.2], ['la Avenida de Viñuelas', 2, -11.5, 17, -8.5], ['la Plaza del Ayuntamiento', -18, 8, -13, 11]],
    limites: [-36, -28, 36, 26], salida: [-14, -2],
    edificios: [
      [-30, -23, -16, -18, 3.6, '#dfe5e6', 'estacion'], [-9, -27, -2, -18, 11, '#b9866a', 'torre'],
      [-36, -14, -25, -3, 14, '#a0654f', 'ladrillo'], [-6, -13, 2, -4, 14, '#a87158', 'ladrillo'],
      [-31, 8, -18, 15, 5, '#efeae0', 'ayuntamiento'], [-13, 8, -2, 16, 5, '#aa7159', 'ladrillo'], [-36, 19, -20, 26, 7, '#cf9a78', 'ladrillo'], [-15, 20, -2, 26, 7, '#a26a55', 'ladrillo'],
    ],
    calles: [
      ['PLAZA DE LA ESTACIÓN', -23, -14.8], ['PLAZA CENTRAL', -19.5, -9.5], ['AVENIDA DE LOS ENCUARTES', -20, 3], ['AVENIDA DE VIÑUELAS', 6, 13, 1],
      ['PLAZA DEL AYUNTAMIENTO', -24, 17], ['PARQUE CENTRAL', 24, 9], ['ANILLO VERDE', 11.3, 17, 1],
    ],
    objetos: [
      ['tren', -23, -26], ['tortugas', -15, -8], ['peseta', -15.5, 13.5], ['cantos', 14.5, -20], ['lago', 24, -10], ['lago', 24, 1.2], ['puente', 24, -4.5], ['depuradora', 31, -20],
      ['escenario', 25, 17], ['patos', 24, -10], ['patos', 25, 1.2],
      ...[-20, -10, -21.5, -8.5].map((x, k) => ['peral', x, [-5, -5, -11.5, -15][k]]), ['peral', -33, -.8], ['peral', -12, -13], ['peral', -18, -16],
      ...[[20, -25], [25, -23], [16, 8], [31, 9.5], [32, 22], [14, 14], [14.5, -14]].map(([x, z]) => ['arbol', x, z]),
      ...[[12.6, -26], [35, -25], [34.5, -7], [34.5, 7], [35, 20], [18.5, 22.5]].map(([x, z]) => ['pino', x, z]), ...[[33.5, -14], [33.5, 0], [20, 11.5], [34, 14]].map(([x, z]) => ['mimosa', x, z]),
      ['cipres', -22.6, -12.5], ['cipres', -7.4, -13.6], ['cipres', 16.6, -23], ['cipres', 28, 12], ['esferas', -24.5, 6.9], ['jardinera', -19.5, -9.8],
      ['bici', 13, -2.6], ['bici', 13, -1.4], ['columpio', 15.5, 19], ['terraza', -8.5, -15.5], ['terraza', -22, -1.2], ['banco', -17.5, -5], ['banco', -12, -5.2], ['banco', 15, 4], ['banco', 32, -3], ['quiosco', -10.5, -10.5],
      ['farola', -19, -13], ['farola', -9.5, -1.2], ['farola', -23, 7], ['farola', 14, -8], ['farola', 14, 10], ['farola', 33, -10], ['buzon', -7.5, -1.5], ['contenedor', -34, 7], ['contenedor', -32.4, 7], ['semaforo', 2.6, 6.3], ['semaforo', 9, .2], ['moto', -4, 6.8],
    ],
    metro: [[-12.5, -18], [10, 21], [-34, 16.5]], parada: 'CERCANÍAS',
    rotulos: [['Estación de Cercanías', -23, -18.5], ['Plaza Central', -15, -6.5], ['Ayuntamiento', -24.5, 8], ['Casa de la Cultura', -7.5, 8], ['Fuente de la Peseta', -15.5, 14.5], ['Los tres cantos', 14.5, -18.8], ['Lago', 24, -7.5], ['Torre del Parque', 31, -18.5], ['Recinto Ferial', 25, 18.5], ['Edificio La Encina', -5.5, -18.5], ['Panadería', -30.5, -3]],
    misiones: [
      { t: 'Saca el billete de Cercanías', x: -23, z: -16.6, j: 'numero', d: { pide: 'Marca el código de tu billete', n: 4 } },
      { t: 'Compra el pan en el sector', x: -30.5, z: -1.8, j: 'compra', d: COMPRA.pan },
      { t: 'Cuenta las tortugas de la fuente', x: -15, z: -4.9, j: 'cuenta', d: { pide: '¿Cuántas tortugas hay?', cosa: '🐢', otra: '🐸' } },
      { t: 'Empadrónate en el Ayuntamiento', x: -24.5, z: 6.6, j: 'numero', d: { pide: 'Marca tu número de turno', n: 5 } },
      { t: 'Saca libros de la Casa de la Cultura', x: -7.5, z: 6.6, j: 'compra', d: COMPRA.libro },
      { t: 'Foto a la fuente de la Peseta', x: -15.5, z: 17.2, j: 'foto', d: { pide: 'Dispara con la peseta en el centro', cosa: '🪙' } },
      { t: 'Da de comer a los patos', x: 15.4, z: -10.5, j: 'toques', d: { pide: 'Echa 10 trocitos de lechuga', cosa: '🥬', n: 10 } },
      { t: 'Infla la rueda de la bici', x: 13.2, z: 0.6, j: 'aguanta', d: { pide: 'Mantén pulsado y suelta en lo dorado', cosa: '🚲', boton: 'Inflar' } },
      { t: 'Afina las Veladas del Lago', x: 25, z: 20.6, j: 'memoria', d: { pide: 'Repite el ensayo de la banda', cosas: ['🎸', '🥁', '🎺', '🎹'] } },
      { t: 'Busca un milano desde la torre', x: 31, z: -17, j: 'foto', d: { pide: 'Dispara cuando pase por el centro', cosa: '🦅' } },
    ],
  },
};

// Hueco que ocupa cada objeto (medio ancho, medio fondo). Los que no salen se pueden pisar.
const BULTO = { oso: [1, .8], caballo: [1.2, 1], mariblanca: [.7, .7], cercanias: [1.8, 1], navidad: [1.5, 1.5], fuente: [2.2, 2.2], farola: [.25, .25], banco: [.9, .4], quiosco: [.9, .8], arbol: [.4, .4], taxi: [.9, 1.7], arco: [.5, .5], estanque: [4, 2.5], esqueleto: [.8, 1], jardin: [3.5, 6], caseta: [1.2, .7], flores: [1.8, 1], tren: [8, 1], terraza: [1.1, 1.1], maceta: [.45, .45], buzon: [.35, .35], ojo: [5, 2.6], concha: [4, 3.4], delfines: [4.6, 3], agua: [3, 1.8], palmera: [.35, .35], sombrilla: [.2, .2], socorrista: [.9, .9], red: [.15, 2.6], chiringuito: [1.9, 1.1], barca: [1, 1.9], castillo: [.7, .6], naranjo: [.4, .4], tortugas: [2.4, 2.4], peseta: [1.6, 1.6], cantos: [2.6, 1.3], lago: [7, 4.2], depuradora: [1.5, 1.5], escenario: [3.4, 1.7], peral: [.4, .4], bici: [.9, .3], columpio: [1.5, .8], contenedor: [.7, .6], carlos: [3.4, 2.1], bancada: [6.2, .4], alcachofa: [2.3, 2.3], cipres: [.35, .35], pino: [.4, .4], mimosa: [.4, .4], agora: [2.7, 3.2], jardinera: [1.5, .6], semaforo: [.2, .2], moto: [.9, .4], asientos: [1.35, .55], barra: [.12, .12] };

// Donde se espera a que llegue todo el mundo: dentro del vehículo que os lleva al barrio.
export const VEHICULOS = {
  metro: { nombre: 'Metro', limites: [-11.5, -3.1, 11.5, 3.4], salida: [0, 0.4] },
  cercanias: { nombre: 'Cercanías', limites: [-11.5, -3.1, 11.5, 3.4], salida: [0, 0.4] },
  autobus: { nombre: 'Autobús', limites: [-9.5, -3.1, 9.5, 3.4], salida: [0, 0.4] },
};
for (const [k, v] of Object.entries(VEHICULOS)) Object.assign(v, { interior: k, edificios: [], calles: [], metro: [], rotulos: [], misiones: [], objetos: [
  ...[-9.4, -4.7, 4.7, 9.4].filter((x) => Math.abs(x) < v.limites[2] - 1.4).map((x) => ['asientos', x, -2.35]), ...[-7, -2.35, 2.35, 7].map((x) => ['barra', x, 0.9]),
] });
export const LUGARES = { ...MAPAS, ...VEHICULOS };

export const RADIO = 0.45;
export function solidos(clave) {
  const m = LUGARES[clave];
  return [...(m.mar ? [[m.mar, m.limites[1], m.limites[2], m.limites[3]]] : []), ...m.edificios.map(([a, b, c, d]) => [a, b, c, d]),
    ...m.objetos.filter(([t]) => BULTO[t]).map(([t, x, z, g]) => {
      const [w, d] = g ? [...BULTO[t]].reverse() : BULTO[t];
      return [x - w, z - d, x + w, z + d];
    })];
}
export function libre(clave, lista, x, z, r = RADIO) {
  const [a, b, c, d] = LUGARES[clave].limites;
  if (x < a + r || z < b + r || x > c - r || z > d - r) return false;
  return !lista.some((s) => x > s[0] - r && x < s[2] + r && z > s[1] - r && z < s[3] + r);
}
// Avanza resbalando por las paredes.
export function mover(clave, lista, x, z, dx, dz) {
  if (libre(clave, lista, x + dx, z)) x += dx;
  if (libre(clave, lista, x, z + dz)) z += dz;
  return [x, z];
}

// Un corte de calle solo frena a quien está fuera: quien ya estaba dentro puede salir.
export const conCorte = (lista, corte, x, z) =>
  (corte && !(x > corte[0] - RADIO && x < corte[2] + RADIO && z > corte[1] - RADIO && z < corte[3] + RADIO) ? [...lista, corte] : lista);

// Cuadrícula para que los bots encuentren el camino.
export class Rejilla {
  constructor(clave, corte) {
    const [a, b, c, d] = LUGARES[clave].limites;
    Object.assign(this, { x0: a, z0: b, w: c - a, h: d - b, campos: new Map() });
    const lista = [...solidos(clave), ...(corte ? [corte] : [])];
    this.paso = new Uint8Array(this.w * this.h);
    for (let k = 0; k < this.paso.length; k++) {
      this.paso[k] = libre(clave, lista, a + (k % this.w) + 0.5, b + Math.floor(k / this.w) + 0.5, 0.48) ? 1 : 0;
    }
  }
  casilla(x, z) {
    const cx = Math.floor(x - this.x0);
    const cz = Math.floor(z - this.z0);
    const k = cz * this.w + cx;
    if (this.paso[k]) return k;
    let mejor = -1;
    let dist = 1e9;
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
      const nx = cx + i;
      const nz = cz + j;
      if (nx < 0 || nz < 0 || nx >= this.w || nz >= this.h) continue;
      const n = nz * this.w + nx;
      const d = (this.x0 + nx + 0.5 - x) ** 2 + (this.z0 + nz + 0.5 - z) ** 2;
      if (this.paso[n] && d < dist) { dist = d; mejor = n; }
    }
    return mejor;
  }
  // Distancia de cada casilla al destino.
  campo(x, z) {
    const meta = this.casilla(x, z);
    if (this.campos.has(meta)) return this.campos.get(meta);
    const dist = new Int16Array(this.paso.length).fill(-1);
    const cola = [meta];
    dist[meta] = 0;
    for (let i = 0; i < cola.length; i++) {
      const k = cola[i];
      const cx = k % this.w;
      for (const [n, vale] of [[k - 1, cx > 0], [k + 1, cx < this.w - 1], [k - this.w, k >= this.w], [k + this.w, k < this.paso.length - this.w]]) {
        if (vale && this.paso[n] && dist[n] < 0) { dist[n] = dist[k] + 1; cola.push(n); }
      }
    }
    if (this.campos.size > 60) this.campos.clear();
    this.campos.set(meta, dist);
    return dist;
  }
  // Punto al que caminar ahora para acercarse al destino.
  siguiente(x, z, dist) {
    const k = this.casilla(x, z);
    let mejor = k;
    const cx = k % this.w;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const n = k + j * this.w + i;
      if (cx + i < 0 || cx + i >= this.w || n < 0 || n >= dist.length || dist[n] < 0) continue;
      if (i && j && !(this.paso[k + i] && this.paso[k + j * this.w])) continue;
      if (dist[n] < dist[mejor]) mejor = n;
    }
    return [this.x0 + (mejor % this.w) + 0.5, this.z0 + Math.floor(mejor / this.w) + 0.5];
  }
}
