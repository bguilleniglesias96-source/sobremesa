// Todo lo que hay que saber de los huevones: tipos, ataques, especies y objetos.
export const TIPOS = {
  brasa: { n: 'Brasa', c: '#e8542f', i: '🔥', gana: ['huerta', 'chispa'] },
  marea: { n: 'Marea', c: '#2f86d6', i: '🌊', gana: ['brasa', 'roca'] },
  huerta: { n: 'Huerta', c: '#4c9a3a', i: '🌿', gana: ['marea', 'roca'] },
  chispa: { n: 'Chispa', c: '#e0a818', i: '⚡', gana: ['marea', 'huerta'] },
  roca: { n: 'Roca', c: '#94795c', i: '🪨', gana: ['brasa', 'chispa'] },
  comun: { n: 'Común', c: '#8b8794', i: '🥚', gana: [] },
};
export const LISTA_TIPOS = ['brasa', 'marea', 'huerta', 'chispa', 'roca'];
export function eficacia(at, de) {
  if (TIPOS[at].gana.includes(de)) return 2;
  if (at !== 'comun' && (at === de || TIPOS[de].gana.includes(at))) return 0.5;
  return 1;
}

// nombre, tipo, potencia, precisión, usos, efecto [qué, probabilidad]
const A = (n, tipo, pot, prec, pp, ef) => ({ n, tipo, pot, prec, pp, ef });
export const ATAQUES = {
  cabezazo: A('Cabezazo', 'comun', 40, 100, 35), cascarazo: A('Cascarazo', 'comun', 60, 100, 20), empujon: A('Empujón de metro', 'comun', 75, 95, 15), testarazo: A('Testarazo', 'comun', 95, 85, 8),
  grito: A('Grito de bar', 'comun', 0, 100, 25, ['bajaDef', 1]), chuleria: A('Chulería', 'comun', 0, 100, 20, ['subeAtq', 1]), siestazo: A('Siestazo', 'comun', 0, 65, 12, ['duerme', 1]), almuerzo: A('Almuerzo', 'comun', 0, 100, 8, ['cura', 1]), prisas: A('Con prisas', 'comun', 0, 100, 20, ['subeVel', 1]), cascara: A('Doble cáscara', 'comun', 0, 100, 20, ['subeDef', 1]),
  ascua: A('Ascua', 'brasa', 40, 100, 30, ['quema', 0.1]), churrasco: A('Churrasco', 'brasa', 65, 100, 18, ['quema', 0.15]), mascleta: A('Mascletà', 'brasa', 88, 95, 10), hoguera: A('Noche de San Juan', 'brasa', 115, 80, 5, ['quema', 0.3]), picante: A('Unos pican', 'brasa', 0, 85, 15, ['quema', 1]),
  salpicon: A('Salpicón', 'marea', 40, 100, 30), manguerazo: A('Manguerazo', 'marea', 65, 100, 18, ['bajaVel', 0.2]), oleaje: A('Oleaje', 'marea', 88, 95, 10), galerna: A('Galerna', 'marea', 115, 80, 5, ['bajaVel', 0.3]), chapuzon: A('Chapuzón', 'marea', 0, 100, 10, ['cura', 1]),
  hojarasca: A('Hojarasca', 'huerta', 40, 100, 30), mordisco: A('Bocado verde', 'huerta', 60, 100, 15, ['drena', 1]), vendimia: A('Vendimia', 'huerta', 88, 95, 10), cosecha: A('Gran cosecha', 'huerta', 115, 80, 5, ['bajaDef', 0.3]), polen: A('Alergia', 'huerta', 0, 80, 12, ['duerme', 1]),
  calambre: A('Calambre', 'chispa', 40, 100, 30, ['paraliza', 0.1]), chispazo: A('Chispazo', 'chispa', 65, 100, 18, ['paraliza', 0.15]), apagon: A('Apagón', 'chispa', 88, 95, 10), tormenta: A('Tormenta de verano', 'chispa', 115, 80, 5, ['paraliza', 0.3]), factura: A('Factura de la luz', 'chispa', 0, 85, 15, ['paraliza', 1]),
  pedrada: A('Pedrada', 'roca', 40, 100, 30), adoquinazo: A('Adoquinazo', 'roca', 65, 95, 18), derrumbe: A('Derrumbe', 'roca', 88, 95, 10, ['bajaVel', 0.2]), cantera: A('Cantera', 'roca', 115, 80, 5, ['bajaDef', 0.3]), barbacoa: A('Barbacoa de domingo', 'brasa', 78, 100, 12, ['quema', 0.2]), solazo: A('Solazo de agosto', 'brasa', 102, 90, 7), marejada: A('Marejada', 'marea', 102, 90, 7), tobogan: A('Tobogán', 'marea', 78, 100, 12, ['bajaVel', 0.3]), injerto: A('Injerto', 'huerta', 78, 100, 10, ['drena', 1]), olivazo: A('Olivazo', 'huerta', 102, 90, 7), wifi: A('Wifi del vecino', 'chispa', 78, 100, 12, ['paraliza', 0.2]), altatension: A('Alta tensión', 'chispa', 102, 90, 7), terrazo: A('Terrazo', 'roca', 78, 100, 12, ['bajaDef', 0.2]), meteorito: A('Meteorito', 'roca', 102, 90, 7), verbena: A('Verbena', 'comun', 0, 100, 12, ['subeAtq', 1]),
  muralla: A('Muralla', 'roca', 0, 100, 15, ['subeDef', 1]),
};
const PROPIOS = { brasa: ['ascua', 'churrasco', 'mascleta', 'hoguera', 'picante'], marea: ['salpicon', 'manguerazo', 'oleaje', 'galerna', 'chapuzon'], huerta: ['hojarasca', 'mordisco', 'vendimia', 'cosecha', 'polen'], chispa: ['calambre', 'chispazo', 'apagon', 'tormenta', 'factura'], roca: ['pedrada', 'adoquinazo', 'derrumbe', 'cantera', 'muralla'] };

export const ESPECIES = [null]; // el número de Huevoteca es la posición
// tipo, forma, nombres, colores [cuerpo, adorno, barriga], rasgos por fase, total de estadísticas de la última fase, reparto [ps, ataque, defensa, velocidad, especial], niveles, texto
function linea(tipo, forma, nombres, col, rasgos, total, rep, niv, txt, mas = {}) {
  const n = nombres.length, s = rep.reduce((a, b) => a + b, 0), pri = ESPECIES.length;
  nombres.forEach((nombre, k) => {
    const q = total * (n === 1 ? 1 : n === 2 ? [0.64, 1][k] : [0.59, 0.77, 1][k]);
    ESPECIES.push({
      id: pri + k, n: nombre, tipo, forma, col, rasgos: rasgos.split('/').slice(0, k + 1).join(' ').split(' ').filter(Boolean), fase: k, fases: n,
      base: rep.map((r) => Math.round((q * r) / s)), evo: k < n - 1 ? { a: pri + k + 1, niv: niv[k] } : null, txt: txt.split('/')[k] ?? txt.split('/')[0],
      cap: mas.leyenda ? 6 : [190, 90, 45][n === 1 ? 1 : k], leyenda: !!mas.leyenda, familia: pri,
    });
  });
}
const L = linea;
// — Iniciales —
L('brasa', 'pie', ['Petardín', 'Mascletón', 'Fallardón'], ['#e4502e', '#ffc23c', '#ffe3b0'], 'mecha orejas/cresta/alas llama', 530, [8, 9, 7, 10, 11], [16, 32], 'Nació en marzo, entre petardos. Se enciende con un estornudo./Marca el ritmo con la tripa: cinco minutos y tiembla la plaza./Cada año arde entero y cada año vuelve más grande.');
L('marea', 'pulpo', ['Pulpín', 'Pulpeiro', 'Pulpotente'], ['#a14a8f', '#4aa8c9', '#f0cfe4'], 'gorro/ventosas antenas/corona', 530, [10, 9, 10, 8, 10], [16, 32], 'Siempre pide cachelos. No se fía de los platos de madera./Abraza con ocho brazos: imposible irse de la sobremesa./Dicen que mueve las mareas para que no se enfríe la fiesta.');
L('huerta', 'pie', ['Olivín', 'Olivarón', 'Aceitauro'], ['#7f9a34', '#3f6b2c', '#dfe6a8'], 'hoja/cuernos hojas/cuernos2 cola', 530, [10, 11, 10, 8, 8], [16, 32], 'Si te descuidas, rueda debajo de la mesa./Se unta de aceite antes de pelear: no hay quien lo agarre./Mitad olivo, mitad toro. Mil años y de primera prensada.');
// — Brasa —
L('brasa', 'serpiente', ['Churrito', 'Porrazo'], ['#d99a4e', '#7a4526', '#f4d9a4'], 'llama/cresta', 400, [8, 9, 7, 9, 8], [20], 'Solo sale de madrugada, cuando cierran los bares./Se moja en chocolate y golpea sin piedad.');
L('brasa', 'pie', ['Padroncín', 'Picantón'], ['#4d9a3d', '#d23b2a', '#cfe59a'], 'rabito/llama cuernos', 410, [7, 10, 7, 11, 9], [22], 'Unos pican y otros no. Este no avisa./Llora él, lloras tú y llora la mesa de al lado.');
L('brasa', 'cuatro', ['Lagartijo', 'Lagartorro', 'Solagarto'], ['#d9772c', '#f4c542', '#ffe9b5'], 'cola/puas/cresta llama', 500, [8, 10, 8, 12, 9], [18, 34], 'Vive en la pared que da al sur./Se pone la gorra de lado a las dos de la tarde./Aguanta agosto en Córdoba sin aire acondicionado.');
L('brasa', 'pie', ['Cerillo', 'Mecherón', 'Hoguerón'], ['#f0d9b0', '#d8342a', '#fff4d8'], 'mecha/llama/puas', 490, [9, 8, 8, 9, 13], [19, 35], 'Se enfada con nada./Nunca devuelve el mechero que le prestas./Salta por encima de sí mismo en San Juan.');
L('brasa', 'roca', ['Tostadín', 'Quemachón'], ['#c98a4a', '#6a3d20', '#f3d6a0'], 'orejas/llama', 395, [10, 9, 11, 5, 7], [21], 'Con tomate y aceite. Con mantequilla se ofende./Se olvidó en la tostadora y le gustó.');
L('brasa', 'cuatro', ['Siestón'], ['#c46a4a', '#ffd9a0', '#ffe9cf'], 'orejas cola', 440, [15, 9, 10, 3, 8], [], 'Duerme de tres a seis. Despertarlo cuenta como combate.');
L('brasa', 'cuatro', ['Toretín', 'Torazo', 'Toronazo'], ['#6b2f24', '#efe3cc', '#c98a6a'], 'cuernos/cola/cuernos2 llama', 515, [10, 13, 10, 9, 6], [20, 36], 'Embiste a los contenedores rojos, a los verdes y a los de vidrio./Vive tan tranquilo en la dehesa y no quiere líos./Una mirada suya vacía la carretera.');
L('brasa', 'torre', ['Cafelito', 'Carajillón'], ['#5a3826', '#f4ead8', '#c79a6a'], 'asa/llama', 405, [7, 8, 7, 13, 10], [23], 'Hasta que no se toma a sí mismo no es persona./Tiembla. Mucho. Todo el rato.');
L('brasa', 'pajaro', ['Abaniquín', 'Abanicora'], ['#c92f4e', '#ffd36b', '#ffe3d0'], 'cresta/cola', 415, [7, 8, 7, 12, 11], [24], 'Mueve el aire caliente de un sitio a otro./Con un golpe seco de abanico te lo dice todo.');
// — Marea —
L('marea', 'pez', ['Boquerín', 'Boqueronte'], ['#8fa9bd', '#4f6f8c', '#eef4f8'], 'aletas/cuernos', 400, [9, 10, 9, 10, 6], [22], 'En vinagre se pone filosófico./Va en banco. El banco no le concede créditos.');
L('marea', 'serpiente', ['Gambito', 'Gambón', 'Carabinazo'], ['#ef8a78', '#ffd0c0', '#fff0ea'], 'antenas/puas/cresta', 495, [8, 11, 9, 11, 9], [18, 33], 'Sacrifica lo que haga falta en la apertura./A la plancha impone más./Su precio en Navidad da más miedo que él.');
L('marea', 'concha', ['Mejillete', 'Mejillonazo'], ['#2c3350', '#f08a3c', '#f7c590'], 'antenas/puas', 410, [10, 7, 15, 4, 8], [24], 'Se agarra a la roca y no suelta el tema./Al vapor abre la boca y no hay quien lo calle.');
L('marea', 'torre', ['Botijín', 'Botijón'], ['#c9764a', '#8f4a2c', '#efc09a'], 'asa/corona', 400, [12, 7, 12, 4, 8], [20], 'Mantiene el agua fresca y el rencor intacto./Tiene un principio que nadie sabe explicar.');
L('marea', 'pie', ['Gotelín', 'Goterón', 'Chaparrazo'], ['#5fb2e6', '#dff3ff', '#eafaff'], 'mecha/orejas/corona', 490, [10, 7, 9, 9, 13], [17, 33], 'Vive en las paredes de los pisos de los ochenta./Cae siempre en el mismo cubo./Aparece justo cuando tiendes la ropa.');
L('marea', 'cuatro', ['Charquín', 'Charcón'], ['#5a9e6a', '#2f86d6', '#dff0c4'], 'ojos/cola', 395, [9, 9, 8, 10, 8], [19], 'Salta justo cuando pasas con zapatillas blancas./Se cree un pantano.');
L('marea', 'pez', ['Merlucín', 'Merluzo'], ['#a9b8c4', '#5d7486', '#f6f8fa'], 'aletas/cresta', 420, [14, 9, 9, 6, 6], [25], 'Mira fijo. No está pensando en nada./Se muerde la cola y queda de lujo.');
L('marea', 'pulpo', ['Calamarín', 'Calamarón'], ['#e3b9a4', '#c8763e', '#fff0e2'], 'aletas/ventosas', 410, [7, 9, 7, 13, 10], [23], 'Busca pan desde que llegó a la Plaza Mayor./Lleva puesto el flotador de serie.');
L('marea', 'pajaro', ['Retirín', 'Estanquero'], ['#3d7a58', '#e6b23a', '#d9e2dc'], 'pico/cola', 405, [9, 8, 8, 11, 9], [21], 'Pato del Retiro. Vive de la barandilla./Cobra por las barcas y no da cambio.');
// — Huerta —
L('huerta', 'pie', ['Naranjín', 'Naranjazo', 'Zumazo'], ['#f08a24', '#3f8a35', '#ffd9a0'], 'hoja/hojas/corona', 495, [11, 9, 9, 9, 11], [17, 33], 'Corre porque se le van las vitaminas./Tres por un euro en la puerta de casa./Recién exprimido no tiene rival.');
L('huerta', 'pie', ['Tomatín', 'Tomatón', 'Gazpachón'], ['#d9362c', '#4a8a34', '#ffc3b0'], 'hoja/orejas/corona', 490, [13, 10, 8, 7, 10], [18, 34], 'El último miércoles de agosto se esconde./Sabe a tomate. Ya no quedan así./Se sirve frío y sin preguntar.');
L('huerta', 'cuatro', ['Bellotín', 'Dehesón', 'Jamontaña'], ['#8a5a3a', '#e6a09a', '#f3cfc0'], 'orejas cola/hocico/cuernos', 510, [15, 11, 11, 5, 6], [20, 36], 'Solo come bellota y lo cuenta en cada cena./Pasea dos hectáreas al día./Cinco jotas. Se le trata de usted.');
L('huerta', 'pie', ['Ajito', 'Ajazo'], ['#f4efe2', '#b48ac0', '#ffffff'], 'mecha/puas', 395, [8, 8, 8, 9, 11], [22], 'Nadie se le acerca, y él sin saber por qué./Repite. Repite. Repite.');
L('huerta', 'torre', ['Girasolín', 'Girasolazo'], ['#5a8f3a', '#f5c02c', '#6a4526'], 'petalos/hojas', 410, [9, 6, 8, 8, 14], [23], 'Gira la cabeza para seguir al sol y los cotilleos./De noche mira a los otros girasoles.');
L('huerta', 'serpiente', ['Pepinillo', 'Pepinazo'], ['#4f8a34', '#c6de6a', '#dff0a8'], 'hoja/puas', 395, [8, 12, 8, 10, 5], [21], 'Pequeño, ácido y en bote./Lo que él llama un saludo.');
L('huerta', 'concha', ['Caracolín', 'Caracolón'], ['#b98a5a', '#6a4a30', '#e9d2a4'], 'antenas/puas', 405, [11, 7, 15, 2, 9], [22], 'Saca los cuernos al sol desde 1950./Va con la casa a cuestas: el alquiler está imposible.');
L('huerta', 'torre', ['Calçotín', 'Calçotazo'], ['#eef0dc', '#4f9a4a', '#ffffff'], 'hojas/corona', 400, [9, 10, 8, 9, 8], [21], 'Necesita babero./Se come mirando al cielo.');
L('huerta', 'pajaro', ['Azafrín', 'Azafrana'], ['#8a54b8', '#f0702c', '#ead8f6'], 'petalos/cola', 425, [7, 7, 7, 12, 14], [26], 'Vale su peso en oro, y pesa poco./Tiñe el arroz y la ropa para siempre.');
// — Chispa —
L('chispa', 'pie', ['Enchufín', 'Enchufón', 'Enchufadísimo'], ['#f2c62e', '#3a3f4a', '#fff3c0'], 'antenas/orejas cola/corona', 495, [8, 9, 8, 12, 11], [18, 34], 'Conoce a alguien que conoce a alguien./Entró de becario y ya manda./Tiene primos en todas las paredes.');
L('chispa', 'torre', ['Farolín', 'Farolazo'], ['#2f3a38', '#ffd36b', '#ffe9a8'], 'corona/llama', 400, [8, 7, 11, 6, 13], [22], 'Ilumina la calle, menos la tuya./Dice que tiene ases. No tiene ases.');
L('chispa', 'serpiente', ['Metrillo', 'Metropolo'], ['#d6323c', '#f4f4f4', '#2f5fae'], 'ojos/antenas', 420, [11, 11, 10, 11, 6], [24], 'Próximo huevón en: 7 minutos./Atención: huevón en curva.');
L('chispa', 'cuatro', ['Patinín', 'Patinazo'], ['#3fb68a', '#22272e', '#d6f4e8'], 'antenas/cola', 395, [6, 9, 6, 15, 8], [20], 'Aparece tirado en medio de la acera./Va por donde no debe y llega antes.');
L('chispa', 'roca', ['Wasapín', 'Audiolargo'], ['#3cbf6a', '#f4fff8', '#1f6a3c'], 'antenas/orejas', 400, [10, 6, 8, 9, 13], [23], 'Te ha visto y no contesta./Siete minutos de ataque para decir «vale».');
L('chispa', 'bicho', ['Chicharrín', 'Chicharrón'], ['#7a8f3a', '#d9e07a', '#e9efb0'], 'alas antenas/puas', 390, [8, 8, 8, 12, 9], [19], 'Canta a cuarenta grados y sin parar./Crujiente por fuera, ruidoso por dentro.');
L('chispa', 'cuatro', ['Miaulín', 'Miaultaje'], ['#e9b84a', '#4a3520', '#fff0cf'], 'orejas cola/puas', 430, [7, 9, 7, 15, 10], [25], 'Gata de Madrid, de las de verdad./Su ronroneo carga el móvil en una hora.');
L('chispa', 'torre', ['Molinillo', 'Molinón', 'Gigantón'], ['#f2efe6', '#5a6a80', '#ffffff'], 'aspas/puerta/corona', 510, [12, 11, 12, 5, 10], [20, 36], 'Que no es un gigante, que es un molino./Si lo miras mucho, parece un gigante./Vale, sí: era un gigante.');
L('chispa', 'bicho', ['Lucerín', 'Lucerazo'], ['#3a3350', '#ffe04a', '#fff6b0'], 'alas/antenas corona', 405, [8, 6, 8, 11, 13], [22], 'Se enciende cuando ya has encontrado las llaves./Lo contrataron para la feria de abril.');
L('chispa', 'pajaro', ['Tormentín', 'Tronador'], ['#5a6480', '#ffd84a', '#c8d0e4'], 'cresta/cola puas', 440, [8, 10, 8, 12, 12], [28], 'Llega a la hora de la piscina./Primero la luz, luego el ruido, luego las sillas volando.');
// — Roca —
L('roca', 'roca', ['Cantín', 'Cantorro', 'Cantazo'], ['#a9a297', '#6f6a62', '#d8d2c6'], 'ojos/musgo/puas', 495, [11, 12, 14, 5, 5], [18, 34], 'Son tres hermanos y fundaron una ciudad./Rueda cuesta abajo por el carril bici./Lleva ahí desde antes que el Cercanías.');
L('roca', 'roca', ['Adoquín', 'Adocazo'], ['#7d8088', '#4b4d55', '#b8bac0'], 'musgo/cuernos', 395, [9, 12, 13, 5, 5], [21], 'No es muy listo, pero es buena persona./Bajo él está la playa, dicen.');
L('roca', 'torre', ['Dolmenín', 'Dolmenón'], ['#8f8a7a', '#5e7a4a', '#c6c0ae'], 'musgo/corona', 410, [12, 8, 15, 3, 7], [24], 'Cinco mil años y nadie le ha pedido la licencia./Sabe la hora por el solsticio. Solo esa.');
L('roca', 'roca', ['Ladrillín', 'Ladrillazo', 'Pelotazo'], ['#b85a3c', '#e9dcc4', '#d98a6a'], 'casco/puerta/corona', 500, [12, 13, 12, 6, 5], [19, 35], 'Sube de precio mientras lo miras./Sesenta metros, interior, para reformar./Nadie lo vio venir. Todos lo vieron venir.');
L('roca', 'cuatro', ['Arquín', 'Acueduzo'], ['#c9b48a', '#8a7650', '#e9dcbc'], 'puerta/cuernos', 410, [13, 8, 15, 3, 5], [23], 'Se sostiene sin cemento y sin quejarse./Lo hizo el diablo en una noche, o eso cuenta él.');
L('roca', 'cuatro', ['Verraquín', 'Verracón'], ['#8d8d86', '#5b5d58', '#bdbdb4'], 'hocico cola/cuernos', 415, [12, 12, 13, 4, 5], [22], 'Lleva en el prado desde los vetones./Los cuatro de siempre, quietos y a lo suyo.');
L('roca', 'concha', ['Quesín', 'Manchegón', 'Curadón'], ['#e9c46a', '#8a6a34', '#fff0c0'], 'ojos/antenas/corona', 490, [13, 9, 14, 5, 7], [18, 34], 'Tierno. Se le nota./Semicurado: ya contesta./Doce meses en bodega y mal genio.');
L('roca', 'roca', ['Turroncín', 'Turronazo'], ['#e6cfa0', '#fff6e2', '#c99a5a'], 'casco/puas', 400, [9, 11, 15, 4, 5], [24], 'Del blando. Se deshace en halagos./Del duro. Ha roto más muelas que nadie.');
L('roca', 'torre', ['Bolardín', 'Bolardón'], ['#6f767c', '#f0b429', '#b0b6bc'], 'casco/puas', 390, [10, 11, 14, 4, 4], [20], 'Aparece donde ayer no estaba./Tiene pintura de cuarenta coches.');
L('roca', 'pajaro', ['Gargolín', 'Gargolazo'], ['#7c7a84', '#4e4c58', '#a9a7b2'], 'cuernos/cola', 430, [9, 12, 12, 9, 6], [27], 'Escupe agua a los turistas./Vigila la catedral y las palomas.');
// — Legendarios —
L('brasa', 'cuatro', ['Teidón'], ['#4a2620', '#ff6a1c', '#ffb04a'], 'cuernos2 llama puas cola', 610, [11, 11, 10, 9, 13], [], 'Duerme bajo la isla, a 3.715 metros. Cuando sueña, sale humo.', { leyenda: true });
L('marea', 'serpiente', ['Albuferión'], ['#1f6f8a', '#9fe0c8', '#e4fff4'], 'cuernos2 cresta aletas', 610, [12, 9, 11, 10, 12], [], 'Guardián del lago. Quien lo ve al atardecer cocina bien para siempre.', { leyenda: true });
L('huerta', 'pie', ['Encinarca'], ['#5a4630', '#4a8a34', '#c9b98a'], 'cuernos2 hojas corona cola', 610, [13, 11, 13, 7, 10], [], 'La primera encina. Lleva un bosque sobre los hombros.', { leyenda: true });
L('chispa', 'pajaro', ['Levantrón'], ['#e9ecf4', '#3f6fe0', '#ffe14a'], 'cresta cola puas corona', 610, [9, 10, 9, 14, 12], [], 'El viento de levante hecho ave. Vuelve locos a los del Estrecho.', { leyenda: true });
L('roca', 'roca', ['Iberolito'], ['#8a6a4a', '#e0503a', '#c9a57a'], 'cuernos2 puas musgo', 610, [13, 13, 14, 5, 9], [], 'Lo pintaron en una cueva hace quince mil años. Aún se acuerda.', { leyenda: true });
L('chispa', 'pie', ['Huevísimo'], ['#f4d060', '#fff7dc', '#fffdf2'], 'corona alas cresta cola', 680, [12, 11, 11, 11, 12], [], 'El Huevo de Colón: el que se quedó de pie. De él salieron todos los demás.', { leyenda: true });
export const INICIALES = [1, 4, 7];
export const porNombre = (n) => ESPECIES.find((e) => e?.n === n)?.id;

// Qué aprende cada especie y cuándo.
export function aprende(id) {
  const e = ESPECIES[id], [a, b, c, d, x] = PROPIOS[e.tipo], q = e.familia % 5;
  const otro = PROPIOS[LISTA_TIPOS[(LISTA_TIPOS.indexOf(e.tipo) + 1 + (e.familia % 4)) % 5]];
  return [[1, 'cabezazo'], [3, ['grito', 'chuleria', 'prisas', 'cascara', 'grito'][q]], [5, a], [11, x], [15, 'cascarazo'], [18, b], [23, ['siestazo', 'almuerzo', 'chuleria', 'almuerzo', 'siestazo'][q]], [27, otro[1]], [31, c], [36, 'empujon'], [41, otro[2]], [45, d], [50, 'testarazo']];
}
export const ESTADISTICAS = ['PS', 'Ataque', 'Defensa', 'Velocidad', 'Especial'];
export const stat = (h, k) => { const b = Math.floor(((2 * ESPECIES[h.id].base[k] + (h.iv?.[k] ?? 15)) * h.niv) / 100); return k ? b + 5 : b + h.niv + 10; };
export const xpDe = (niv) => Math.floor(niv ** 3 * 0.8);
export function crear(id, niv, azar = Math.random) {
  const ats = [];
  for (const [n, a] of aprende(id)) if (n <= niv && !ats.includes(a)) ats.push(a);
  const h = { id, niv, xp: xpDe(niv), iv: [0, 0, 0, 0, 0].map(() => Math.floor(azar() * 32)), ats: ats.slice(-4).map((a) => ({ a, pp: ATAQUES[a].pp })), est: null, bri: azar() < 1 / 90 };
  if (!h.ats.some((x) => ATAQUES[x.a].pot)) h.ats[0] = { a: 'cabezazo', pp: 35 };
  h.ps = stat(h, 0);
  return h;
}
export const nombreDe = (h) => h.mote || ESPECIES[h.id].n;

export const OBJETOS = {
  carton: { n: 'Caja de cartón', i: '📦', p: 100, caja: 1, d: 'La de toda la vida. Se lanza y a rezar.' },
  mudanza: { n: 'Caja de mudanza', i: '🗃️', p: 300, caja: 1.6, d: 'Doble capa y pone FRÁGIL.' },
  fuerte: { n: 'Caja fuerte', i: '🧰', p: 650, caja: 2.3, d: 'Pesa, pero de ahí no sale nadie.' },
  navidad: { n: 'Cesta de Navidad', i: '🎁', p: 0, caja: 999, d: 'Nadie se resiste a una cesta. Captura segura.' },
  croqueta: { n: 'Croqueta', i: '🥟', p: 120, cura: 25, d: 'Recupera 25 PS.' },
  tortilla: { n: 'Pincho de tortilla', i: '🍳', p: 350, cura: 70, d: 'Recupera 70 PS. No preguntes por la cebolla.' },
  cocido: { n: 'Cocido completo', i: '🍲', p: 900, cura: 999, d: 'Recupera todos los PS.' },
  cafe: { n: 'Café solo', i: '☕', p: 600, revive: 0.5, d: 'Reanima a un huevón debilitado.' },
  manzanilla: { n: 'Manzanilla', i: '🍵', p: 200, estado: true, d: 'Cura quemaduras, calambres y sueño.' },
  bombon: { n: 'Bombón de nivel', i: '🍬', p: 0, nivel: 1, d: 'Sube un nivel.' },
  colonia: { n: 'Colonia a granel', i: '🧴', p: 250, repele: 120, d: 'Los salvajes no se acercan en 120 pasos.' },
};

// Vídeos que enseñan un ataque: sirven para los de su tipo; los comunes, para todos.
for (const [a, p] of [['barbacoa', 1800], ['solazo', 4200], ['tobogan', 1800], ['marejada', 4200], ['injerto', 1800], ['olivazo', 4200], ['wifi', 1800], ['altatension', 4200], ['terrazo', 1800], ['meteorito', 4200], ['verbena', 1200], ['siestazo', 1500], ['almuerzo', 1500], ['empujon', 2200], ['testarazo', 3600]]) OBJETOS[`mt_${a}`] = { n: `Vídeo: ${ATAQUES[a].n}`, i: '📼', p, mt: a, d: `Enseña ${ATAQUES[a].n} (${TIPOS[ATAQUES[a].tipo].n}${ATAQUES[a].pot ? `, fuerza ${ATAQUES[a].pot}` : ''}) a ${ATAQUES[a].tipo === 'comun' ? 'cualquiera' : `los de tipo ${TIPOS[ATAQUES[a].tipo].n}`}.` };
export const puedeAprender = (h, a) => !h.ats.some((q) => q.a === a) && (ATAQUES[a].tipo === 'comun' || ATAQUES[a].tipo === ESPECIES[h.id].tipo);
// Objetos que lleva puestos un huevón durante los combates
Object.assign(OBJETOS, {
  ll_brasa: { n: 'Mechero de bar', i: '🔥', p: 1500, lleva: 'brasa', d: 'Puesto: ataques de Brasa un 20 % más fuertes.' }, ll_marea: { n: 'Gorro de natación', i: '🩱', p: 1500, lleva: 'marea', d: 'Puesto: ataques de Marea un 20 % más fuertes.' }, ll_huerta: { n: 'Abono natural', i: '🌱', p: 1500, lleva: 'huerta', d: 'Puesto: ataques de Huerta un 20 % más fuertes.' }, ll_chispa: { n: 'Regleta', i: '🔌', p: 1500, lleva: 'chispa', d: 'Puesto: ataques de Chispa un 20 % más fuertes.' }, ll_roca: { n: 'Baldosa suelta', i: '🧱', p: 1500, lleva: 'roca', d: 'Puesto: ataques de Roca un 20 % más fuertes.' },
  ll_casco: { n: 'Casco de obra', i: '⛑️', p: 2400, lleva: 'casco', d: 'Puesto: recibe un 15 % menos de daño.' }, ll_paella: { n: 'Táper de la abuela', i: '🍱', p: 2400, lleva: 'taper', d: 'Puesto: recupera un poco de vida cada turno.' },
});
