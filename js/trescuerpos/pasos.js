// El recorrido, escena a escena. Cada paso monta su mundo y dice qué pasa mientras corre.
import * as F from './fisica.js';
import * as M from './mundos.js';

export const NOMBRES = ['la Dorada', 'la Roja', 'la Azul'];
export const dias = (t) => Math.round(t * 10).toLocaleString('es-ES', { useGrouping: 'always' });
const PUNTO = ['oro', 'roja', 'azul'];
const chapa = (i) => `<i class="p ${PUNTO[i]}"></i>`;
const Nombre = (i) => NOMBRES[i][0].toUpperCase() + NOMBRES[i].slice(1);
const elegir = (hacer, ops, cual) => `<div class="opciones" role="group">${ops.map(([v, t]) => `<button class="boton" data-${hacer}="${v}" aria-pressed="${String(v) === String(cual)}">${t}</button>`).join('')}</div>`;
const barra = (id, rotulo, min, max, paso, v, izq, der) => `<label class="barra-d"><span>${rotulo}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${paso}" value="${v}"><small><span>${izq}</span><span>${der}</span></small></label>`;

// Avisa una sola vez cuando el trío pierde a alguien.
const vigilar = (j, s, alSalir) => { if (j.fuera === undefined) { const e = F.expulsado(s); if (e >= 0) { j.fuera = e; j.parar(3); alSalir(e); } } };

export const PASOS = [
  {
    cap: 'inicio', rotulo: 'Para empezar', titulo: 'Con dos, está chupado',
    texto: 'Todo lo que pesa hunde el tapete, y lo demás rueda hacia el hueco: eso es la gravedad. Con <b>dos cuerpos</b> hay una fórmula que te dibuja el futuro entero de golpe. Es la línea de puntos.',
    prueba: 'Elige con qué fuerza lanzas la bola pequeña. Nunca se sale de lo previsto.',
    datos: { k: 1.15 },
    controles: (d) => barra('k', 'Fuerza del lanzamiento', 0.55, 1.5, 0.05, d.k, 'Floja', 'Fuerte'),
    montar(j, d) {
      j.mundo = M.pareja(d.k); j.maximo = 5.5; j.minimo = d.k >= 1.41 ? 3 : Math.min(5.5, Math.max(2, (1.6 * d.k ** 2 / (2 - d.k ** 2)) * 1.08)); j.futuro = [M.orbitaPareja(d.k)];
      j.decir(d.k >= 1.41 ? 'Tan fuerte que se escapa y no vuelve. La fórmula también lo sabía.' : Math.abs(d.k - 1) < 0.03 ? 'Un círculo casi perfecto.' : 'Una elipse: dará esta misma vuelta para siempre.');
    },
  },
  {
    cap: 'A', rotulo: 'Problema A', titulo: 'Llega la tercera y se acabó la fórmula',
    texto: 'Ahora son tres estrellas y cada una tira de las otras dos a la vez. Más de 300 años después de Newton, <b>no hay una fórmula práctica</b> que te diga dónde estarán.',
    prueba: 'Apuesta: una de las tres va a salir despedida. ¿Cuál?',
    controles: (d) => elegir('apuesta', [0, 1, 2].map((i) => [i, chapa(i) + Nombre(i)]), d.apuesta),
    datos: {},
    montar(j, d) {
      j.mundo = M.trio(); j.parado = d.apuesta === undefined;
      if (!j.parado) j.decir(`Has apostado por ${NOMBRES[d.apuesta]}. A ver…`);
    },
    cada(j, d) {
      vigilar(j, j.mundo, (e) => {
        const bien = Number(d.apuesta) === e;
        j.cartel(`¡Adiós, ${NOMBRES[e].replace('la ', '')}!`, bien ? 'gana' : 'fin');
        j.decir(`${bien ? '¡Has acertado!' : 'Has fallado.'} ${Nombre(e)} se fue el día ${dias(j.mundo.t)}. No había fórmula que consultar: tocaba esperar y mirar.`);
      });
    },
    dato: 'En 1912 Karl Sundman encontró una fórmula en forma de suma infinita. Es correcta, pero hacen falta tantísimos términos que no sirve para calcular nada.',
  },
  {
    cap: 'A', rotulo: 'Problema A · Solución 1', titulo: 'Calcularlo a pasitos',
    texto: 'Si no puedes saltar al final, camina. El ordenador mira hacia dónde tira cada estrella, las mueve <b>un poquito</b> y vuelve a mirar. Las bolas claras son el cálculo; las de color, la realidad.',
    prueba: 'Cambia el tamaño del paso y mira cuánto tardan en separarse.',
    datos: { h: 0.2 },
    controles: (d) => elegir('h', [[0.2, 'Pasos grandes'], [0.04, 'Medianos'], [0.005, 'Diminutos']], d.h),
    montar(j, d) {
      j.mundo = M.trio(); j.doble = M.trio(); const h = Number(d.h);
      j.moverDoble = (t) => { while (j.doble.t + h <= t + 1e-9) F.pasoSimple(j.doble, h); };
      j.decir(`${Math.round(1 / h)} cuentas por cada 10 días.`);
    },
    cada(j, d) {
      if (j.falla) return;
      // se comparan los dos en el mismo instante
      if (Math.abs(j.doble.t - j.mundo.t) < 0.011 && F.separacion(j.mundo, j.doble) > 0.5) {
        j.falla = true; j.parar(4); j.cartel('El cálculo se ha perdido', 'fin');
        j.decir(`Ha acertado hasta el día ${dias(j.mundo.t)}. ${Number(d.h) > 0.01 ? 'Prueba con pasos más pequeños.' : 'Es el que más aguanta, a cambio de hacer 40 veces más cuentas que con los grandes.'}`);
      }
    },
    veredicto: '<b>Funciona</b>, y es lo que se usa de verdad. A cambio, son muchas cuentas y siempre queda un error pequeñito. Quédate con ese error, que vuelve en el problema B.',
  },
  {
    cap: 'A', rotulo: 'Problema A · Solución 2', titulo: 'Que la tercera no pese',
    texto: 'Si la tercera es una pluma (una nave, un satélite), <b>no mueve a las otras dos</b>. Ellas siguen su fórmula, los raíles de puntos, y solo hay que calcular la pequeña.',
    prueba: 'Dale peso a la Azul y fíjate en los raíles.',
    datos: { m: 0 },
    controles: (d) => barra('m', 'Peso de la Azul', 0, 0.8, 0.05, d.m, 'Una pluma', 'Una estrella'),
    montar(j, d) {
      const m = Number(d.m);
      j.mundo = M.conPluma(m); j.futuro = [M.circulo(0.7)]; j.minimo = 3;
      j.decir(m === 0 ? 'La pareja va clavada por su raíl.' : m < 0.3 ? 'Ya se nota: la pareja empieza a salirse del raíl.' : 'La pareja va dando tumbos. La fórmula de dos ya no vale.');
    },
    veredicto: '<b>Funciona si una es muy ligera.</b> Es el punto de partida para planear viajes espaciales: la nave no mueve ni a la Tierra ni a la Luna.',
  },
  {
    cap: 'B', rotulo: 'Problema B', titulo: 'Un pelo lo cambia todo',
    texto: 'Vale, calculamos a pasitos. Pero ¿desde dónde? Aquí hay <b>dos mundos iguales</b>. En el de bolas claras, la Dorada empieza una milésima más allá. No se ve ni a simple vista.',
    prueba: 'Dale a empezar y espera al final de los dos.',
    datos: {},
    controles: () => '<button class="boton oro" data-otra>Empezar</button>',
    esperar: true,
    montar(j) {
      j.mundo = M.trio(); j.doble = M.trio(); j.doble.c[0].x += 1e-3;
      j.moverDoble = (t) => F.avanzar(j.doble, t - j.doble.t);
    },
    cada(j) {
      if (!j.falla && F.separacion(j.mundo, j.doble) > 0.5) { j.falla = true; j.cartel('Se separan', 'prisa'); j.decir(`Iban calcadas hasta el día ${dias(j.mundo.t)}. Desde aquí, cada mundo a lo suyo.`); }
      // se apunta la primera que se va de cada mundo
      j.a ??= F.expulsado(j.mundo) >= 0 ? F.expulsado(j.mundo) : undefined;
      j.b ??= F.expulsado(j.doble) >= 0 ? F.expulsado(j.doble) : undefined;
      const { a, b } = j;
      if (!j.hecho && a !== undefined && b !== undefined) { j.hecho = true; j.parar(3); j.cartel('Dos finales distintos', 'fin'); j.decir(`En un mundo se va ${NOMBRES[a]} y en el otro, ${NOMBRES[b]}. Solo por una milésima.`); }
    },
    dato: 'A esto se le llama caos. No es azar: si empiezas exactamente igual, acaba exactamente igual. El lío es que nunca puedes medir «exactamente».',
  },
  {
    cap: 'B', rotulo: 'Problema B · Solución 1', titulo: 'Medir mejor',
    texto: 'Lo primero que se le ocurre a cualquiera: comprar un telescopio mejor. Cada opción mide <b>10 veces mejor</b> que la anterior.',
    prueba: 'Prueba las tres y compara cuánto dura cada predicción.',
    datos: { p: 0.01, marcas: {} },
    controles: (d) => elegir('p', [[0.01, 'Telescopio normal'], [0.001, '10 veces mejor'], [0.0001, '100 veces mejor']], d.p) + `<div class="marcas">${[0.01, 0.001, 0.0001].map((p, i) => `<div><span>${['Normal', '×10', '×100'][i]}</span><i style="--v:${(d.marcas[p] ?? 0) / 2.4}%"></i><b>${d.marcas[p] ? `${d.marcas[p]} días` : '?'}</b></div>`).join('')}</div>`,
    montar(j, d) {
      j.mundo = M.trioLargo(); j.doble = M.trioLargo(); j.doble.c[0].x += Number(d.p);
      j.moverDoble = (t) => F.avanzar(j.doble, t - j.doble.t);
      j.decir('Las bolas claras son tu predicción.');
    },
    cada(j, d) {
      if (j.falla || F.separacion(j.mundo, j.doble) < 0.5) return;
      j.falla = true; j.parar(5); d.marcas[d.p] = Math.round(j.mundo.t * 10); j.repintar();
      j.cartel(`Aguantó ${d.marcas[d.p]} días`, 'fichas');
      j.decir(Object.keys(d.marcas).length === 3 ? 'Medir 100 veces mejor ni siquiera ha doblado los días.' : 'La predicción ya no vale. Prueba otro telescopio.');
    },
    veredicto: '<b>Ayuda, pero poco.</b> Cada vez que mides 10 veces mejor ganas más o menos los mismos días. Para predecir muy lejos harían falta medidas imposibles.',
  },
  {
    cap: 'B', rotulo: 'Problema B · Solución 2', titulo: 'Lanzar 60 mundos a la vez',
    texto: 'Si no puedes saber <b>qué</b> pasará, averigua <b>qué es lo más probable</b>. Soltamos 60 copias, cada una movida un pelo, y contamos los finales. Es la idea con la que se da el porcentaje de lluvia.',
    prueba: 'Mira cómo la nube empieza junta y se deshace.',
    datos: {},
    controles: () => '<div id="recuento" class="marcas"></div><button class="boton" data-otra>Lanzar otras 60</button>',
    montar(j) {
      j.mundo = M.trio(); j.oculto = true; j.minimo = 2.4; j.cuenta = [0, 0, 0];
      j.nube = Array.from({ length: 60 }, () => { const s = M.trio(); s.c.forEach((b) => { b.x += (Math.random() - 0.5) * 0.04; b.y += (Math.random() - 0.5) * 0.04; }); return F.centrar(s); });
      j.vivos = new Set(j.nube.map((_, i) => i)); j.contar();
      j.decir('Cada punto es una estrella en un mundo posible.');
    },
    cada(j) {
      if (j.ciclo % 5) return;
      let cambia = false;
      for (const k of j.vivos) { const e = F.expulsado(j.nube[k]); if (e >= 0) { j.cuenta[e]++; j.vivos.delete(k); cambia = true; } }
      if (cambia) j.contar();
      if (!j.hecho && j.mundo.t > 60) {
        j.hecho = true; j.parar(0); const top = j.cuenta.indexOf(Math.max(...j.cuenta));
        j.decir(`Día 600: la que más veces se ha ido es ${NOMBRES[top]}, en ${j.cuenta[top]} de los 60 mundos. En ${j.vivos.size} siguen las tres juntas.`);
      }
    },
    veredicto: '<b>Funciona, si cambias la pregunta.</b> No sabrás el final de tu mundo, pero sí cuánto apostar por cada uno.',
  },
  {
    cap: 'C', rotulo: 'Problema C', titulo: 'Tres es multitud',
    texto: 'Ya sabemos calcular y apostar. Pero tarde o temprano suele pasar lo mismo: <b>una sale despedida</b>. ¿Se puede vivir a tres? Lagrange encontró en 1772 este triángulo que gira perfecto.',
    prueba: 'Está precioso. Ahora sóplale un poquito.',
    datos: {},
    controles: () => '<button class="boton oro" data-empujar="0.01">Soplar a la Dorada</button>',
    montar(j) { j.mundo = M.triangulo(); j.decir('Equilibrio perfecto, como un lápiz de pie sobre la punta.'); },
    empujado: 'Un soplido del 1 %. Espera y verás…',
    cada(j) {
      if (!j.falla && j.empujones && F.distanciaMinima(j.mundo) < 1.3) { j.falla = true; j.cartel('El triángulo se rompe', 'fin'); j.decir('Era un equilibrio de mentira: aguanta solo si nadie respira.'); }
      vigilar(j, j.mundo, (e) => { j.cartel(`¡Adiós, ${NOMBRES[e].replace('la ', '')}!`, 'fin'); j.decir(`${Nombre(e)} se ha ido y las otras dos se quedan en pareja, el final más habitual.`); });
    },
    dato: 'Los planetas del Sistema Solar también son caóticos, solo que tan despacio que hablamos de millones de años.',
  },
  {
    cap: 'C', rotulo: 'Problema C · Solución 1', titulo: 'Bailar en ocho',
    texto: 'Tres estrellas iguales persiguiéndose por el <b>mismo camino con forma de ocho</b>, sin chocar nunca. Lo encontró un ordenador en 1993 y se demostró en 2000.',
    prueba: 'Compara un soplido con un empujón de los buenos.',
    datos: {},
    controles: () => '<div class="opciones"><button class="boton" data-empujar="0.005">Soplar</button><button class="boton" data-empujar="0.35">Empujar fuerte</button></div>',
    montar(j) { j.mundo = M.ocho(); j.minimo = 1.5; j.decir('Las tres pasan por los mismos sitios, por turnos.'); },
    empujado: (k) => (k < 0.1 ? 'Ni se inmuta: el ocho tiembla un poco y sigue.' : '¡Hala! A ver cuánto aguanta ahora.'),
    cada(j) { if (!j.falla && j.ciclo % 5 === 0 && M.fueraDelOcho(j.mundo) > 0.5) { j.falla = true; j.cartel('Se acabó el baile', 'fin'); j.decir('Ya no hay ocho. Perdona un soplido, pero no un empujón.'); } vigilar(j, j.mundo, () => {}); },
    veredicto: '<b>Funciona, pero es delicado.</b> Necesita tres estrellas iguales y muy bien colocadas. En el cielo nadie ha visto uno todavía.',
  },
  {
    cap: 'C', rotulo: 'Problema C · Solución 2', titulo: 'Que mande una',
    texto: 'El mismo triángulo de antes, pero ahora la Dorada pesa <b>50 veces más</b> que la Roja, y la Azul es una mota. El equilibrio de mentira se vuelve de verdad.',
    prueba: 'Empuja a la Azul: se aparta y vuelve a su sitio.',
    datos: {},
    controles: () => '<button class="boton oro" data-empujar="0.02" data-quien="2">Empujar a la Azul</button>',
    montar(j) { j.mundo = M.troyano(); j.minimo = 2.4; j.decir('Siguen las tres en triángulo.'); },
    empujado: 'Se balancea, pero no se va.',
    cada(j) { vigilar(j, j.mundo, () => { j.cartel('Demasiados empujones', 'fin'); j.decir('Todo tiene un límite. Dale a repetir y no abuses.'); }); },
    veredicto: '<b>Funciona, y existe.</b> Júpiter lleva así a miles de asteroides, los troyanos, delante y detrás de él. La grande tiene que pesar unas 25 veces más que la segunda.',
  },
  {
    cap: 'C', rotulo: 'Problema C · Solución 3', titulo: 'Dos juntas y una lejos',
    texto: 'Si dos van muy pegadas, desde lejos parecen <b>una sola</b>. La tercera gira alrededor de «esa una», y el problema de tres se convierte en dos problemas de dos.',
    prueba: 'Aleja a la Azul hasta que las tres aguanten.',
    datos: { r: 1.6 },
    controles: (d) => barra('r', 'Distancia de la Azul', 1.4, 4.5, 0.1, d.r, 'Pegada', 'Lejos'),
    montar(j, d) { j.mundo = M.jerarquia(Number(d.r)); j.minimo = Math.max(2, d.r * 1.1); j.decir('A ver cuánto duran…'); },
    cada(j) {
      if (j.hecho) return;
      vigilar(j, j.mundo, (e) => { j.hecho = true; j.cartel(`¡Adiós, ${NOMBRES[e].replace('la ', '')}!`, 'fin'); j.decir(`Solo han durado ${dias(j.mundo.t)} días. Demasiado cerca: aléjala más.`); });
      if (!j.hecho && j.mundo.t > 80) { j.hecho = true; const lejos = Number(j.datos.r) >= 3.2; j.cartel('¡800 días juntas!', 'gana'); j.decir(lejos ? 'Y siguen tan tranquilas. Esta es la buena.' : 'De momento aguantan, pero están en el límite. Más lejos es más seguro.'); }
    },
    veredicto: '<b>La mejor para durar.</b> Así van el Sol, la Tierra y la Luna, y también Alfa Centauri: dos estrellas juntas y la tercera lejísimos.',
  },
  {
    cap: 'fin', rotulo: 'Entonces, ¿qué?', titulo: 'Mi propuesta',
    texto: 'El problema de los tres cuerpos no tiene <b>una</b> solución: tiene una para cada pregunta. Yo las juntaría así:',
    controles: () => `<ol class="resumen">
      <li><b>Para que duren:</b> dos juntas y la tercera lejos. Si una es enorme, también vale el triángulo.</li>
      <li><b>Para saber dónde estarán pronto:</b> calcular a pasitos, bien pequeños.</li>
      <li><b>Para saber qué pasará muy tarde:</b> soltar muchos mundos y contar finales.</li>
    </ol>`,
    datos: {},
    montar(j) { j.mundo = M.jerarquia(3.4); j.minimo = 3.6; },
    veredicto: 'Ahora te toca a ti: en el laboratorio montas tu propio trío y ves si aguanta.',
  },
];
