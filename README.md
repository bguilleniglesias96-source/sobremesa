# Sobremesa

Juegos de cartas para jugar con amigos desde el navegador, cada uno en su móvil u ordenador. Sin instalar nada ni crear cuentas.

**Jugar:** https://bguilleniglesias96-source.github.io/sobremesa/

## Cómo se juega

1. Escribe tu nombre.
2. Elige un juego y crea una partida, o únete con un código.
3. Pulsa **Invitar a amigos** y pasa el enlace.
4. Si eres el anfitrión, puedes añadir bots. Llevan nombres de políticos y presentadores de televisión al azar, con un aspecto de caricatura parecido.

Quien llegue con la partida empezada mira y juega en la siguiente ronda.

La partida vive en el dispositivo del anfitrión: si cierra la página, se acaba.

## Juegos

- **Perihelio** (1 a 8): carrera de naves por la Tierra, Marte, Júpiter y Saturno, con asteroides de por medio.
- **A Galope** (1 a 8): adopta un caballo de raza, cuídalo, pasea por una sierra en 3D y compite en saltos.
- **La Última** (2 a 8): quédate sin cartas antes que nadie y di «¡Uno!» cuando te quede una.
- **El Gafe** (4 a 10): un barrio de Madrid, Tres Cantos o la playa de Valencia en 3D, diez misiones por mapa y alguien que trae mala suerte.

## Reglas de El Gafe

- Se espera dentro del metro, el Cercanías o el autobús que lleva al barrio. Cuando el anfitrión pulsa **¡Bajamos!**, el tren llega, se presenta a todos y cada uno ve qué le ha tocado ser.
- El anfitrión elige barrio (Sol, Nuevos Ministerios, Atocha, Valencia o Tres Cantos) y cuántas misiones hace cada persona.
- Los **vecinos** hacen misiones. Ganan si las acaban todas o si descubren a los gafes.
- El **gafe** (dos a partir de 8 jugadores) tumba a quien pilla solo, puede moverse en metro y sabotear desde su mapa: manifestación que corta una calle, huelga general, apagón o campaña electoral. Gana cuando quedan tantos gafes como vecinos.
- Quien encuentra a alguien en el suelo da la voz, se habla y se vota. Cada persona puede convocar además una reunión desde el punto de salida.
- Algunos vecinos tienen **oficio**: el médico de la Seguridad Social levanta a alguien una vez, el inspector de Hacienda mira cuántas misiones ha hecho otra persona, el técnico de Metro viaja entre bocas y la portera oye por dónde ha caído alguien.
- En la calle solo te oye quien está cerca. Quien cae ve una escena corta de cómo ha sido, sin saber quién, y sigue haciendo sus misiones.
- Mandos: palanca táctil o WASD / flechas; E, Q, F y R para los botones de acción.
- Cada persona puede cambiar su personaje: cuerpo, piel, pelo, peinado, ropa y detalles.

## Reglas de La Última

- Juega una carta del mismo color o valor que la de la mesa. Si no puedes, roba una; si encaja, puedes jugarla.
- **Salta:** el siguiente pierde el turno. **Gira:** cambia el sentido; con dos jugadores, repites.
- **+2 y +4:** el siguiente roba y pierde el turno. El anfitrión puede activar que se acumulen.
- Al quedarte con una carta tienes 5 segundos para pulsar **¡UNO!** Si se te pasa, robas 4.
- Cada turno dura 25 segundos; si se agota, robas y pasas. Si alguien se desconecta, juega un bot por él hasta que vuelva.

## Código

| Archivo | Qué hace |
|---|---|
| `js/ultima.js` | Reglas del juego y decisiones de los bots |
| `js/sala.js` | Jugadores, permisos del anfitrión, turnos |
| `js/red.js` | Conexión entre jugadores (WebRTC con PeerJS) |
| `js/bots.js` | Lista de nombres de los bots |
| `js/gafe.js` | Reglas y bots de El Gafe |
| `js/mapas.js` | Los cinco mapas y los vehículos: edificios, calles y misiones |
| `js/misiones.js` | Minijuegos de las misiones |
| `js/gafe3d.js`, `js/gafeui.js` | Mundo en 3D y pantalla de El Gafe |
| `js/barrio.js`, `js/muneco.js`, `js/materia.js` | Edificios y objetos, personajes, materiales y luz |
| `js/cine.js` | Escenas: cómo cae cada uno, presentación y finales |
| `js/espera.js`, `js/esperaui.js`, `js/vagon.js` | Sala de espera en el vehículo |
| `js/mandos.js` | Palanca táctil y teclado |
| `js/pulido.js` | Sombra de contacto y brillo, solo en ordenadores |
| `js/personaje.js`, `js/editor.js` | Aspecto de los personajes y su editor |
| `js/frases.js` | Frases reales de los bots |
| `js/app.js` | Portada, salas y mesa |
| `js/cartas.js` | Dibujo de las cartas en SVG |
| `js/sonido.js` | Efectos, mezcla y qué música toca en cada momento |
| `js/musica.js` | Las 13 piezas originales y sus instrumentos, generados con Web Audio |
| `js/chat.js` | Chat y bocadillos de cada jugador |
| `js/fondo.js` | Mármol animado con WebGL |
| `js/animaciones.js` | Barajar, repartir, volar cartas y lluvia de billetes |

Pruebas: `npm test` (Node 20 o posterior).

Usa [PeerJS](https://peerjs.com) y [Three.js](https://threejs.org) (licencia MIT) y las tipografías [Gabarito](https://github.com/naipefoundry/gabarito) y Limelight (licencia OFL). Proyecto de aficionados, sin relación con ninguna marca de juegos ni con los comercios que aparecen. Los bots llevan nombres de políticos y presentadores en tono de humor; sus frases son citas publicadas en prensa y no expresan nada más que eso.

## Huevón

Aventura en `huevon.html`: 121 huevones de cinco tipos, un mundo abierto con 33 zonas entre ciudades, autovías e islas, edificios con interior, hospitales, vehículos, metro, ferri y avión, ocho gimnasios y la Moncloa. La partida se guarda en el navegador. Para jugar con amigos: menú → Jugar con amigos.

| Archivo | Qué hace |
|---|---|
| `js/huevon/datos.js` | Tipos, ataques, especies, objetos y niveles |
| `js/huevon/combate.js` | Las cuentas del combate, la captura y la experiencia |
| `js/huevon/mundo.js` | Ciudades, rutas, líderes y gente |
| `js/huevon/bicho.js`, `monumentos.js`, `muebles.js`, `escena.js` | Todo lo que se ve en 3D |
| `js/huevon/viajes.js` | Cinemáticas de metro, avión y ferri |
| `js/huevon/juego.js` | Historia, menús, cinemáticas y combates en pantalla |
| `js/huevon/red.js` | Conexión entre amigos |

Los presidentes solo dicen frases suyas recogidas en prensa o en el Diario de Sesiones; el resto son gestos.

## Tres Cuerpos

El problema de los tres cuerpos, explicado jugando, en `trescuerpos.html`. Va en línea recta: con dos cuerpos es fácil; luego vienen tres problemas, cada uno con sus soluciones para probar, y un laboratorio para montar tu propio trío.

- **A. No hay fórmula:** calcular a pasitos, o que la tercera no pese.
- **B. Un pelo lo cambia todo:** medir mejor, o lanzar 60 mundos a la vez.
- **C. Casi siempre sale una despedida:** bailar en ocho, que mande una, o dos juntas y una lejos.

| Archivo | Qué hace |
|---|---|
| `js/trescuerpos/fisica.js` | Gravedad de Newton y cálculo del movimiento |
| `js/trescuerpos/mundos.js` | Los tríos de cada escena |
| `js/trescuerpos/escena.js` | El tapete, las estrellas y las estelas en 3D |
| `js/trescuerpos/pasos.js` | Los textos y el recorrido |
| `js/trescuerpos/juego.js` | Botones, laboratorio y reloj |

Las distancias, los pesos y los días son inventados; la física es la de Newton.

## A Galope

Juego en `caballos.html`. Catorce razas reales con sus capas, cuidados (cepillo, ducha, cascos, comida, trucos), una sierra abierta de 900 × 900 m con diez sitios por descubrir, y concursos de salto en seis alturas contra rivales o contra amigos. La partida se guarda en el navegador. Para jugar juntos: cuadra → Amigos.

| Archivo | Qué hace |
|---|---|
| `js/caballos/razas.js` | Razas, capas y caracteres |
| `js/caballos/vida.js` | Necesidades, niveles, trucos, tienda y encargos |
| `js/caballos/reglas.js` | Recorridos, faltas y clasificación |
| `js/caballos/cuerpo.js`, `caballo.js`, `jinete.js` | Anatomía, esqueleto, pelaje y aires |
| `js/caballos/sierra.js`, `mundo.js`, `pista.js` | Relieve y todo lo que se ve |
| `js/caballos/juego.js`, `red.js` | El juego y la conexión entre amigos |

La letra de los títulos es Caprasimo (licencia SIL OFL, en `vendor/caprasimo-LICENSE.txt`).

## Perihelio

Carrera de naves en `naves.html`. Cuatro sectores seguidos, o uno suelto: órbita baja entre chatarra espacial, Valles Marineris, los asteroides de Júpiter y los anillos de Saturno. Cuatro naves, ocho pinturas y hasta siete rivales. Para jugar juntos: Correr con amigos → Abrir sala → Invitar.

- Las puertas recargan el turbo; fallar una quita empuje un momento. Ir pegado detrás de otra nave (rebufo) también da velocidad.
- Los golpes gastan escudo, que se recupera, y casco, que no. Sin casco pierdes unos segundos y vuelves a la pista.
- Las rocas pequeñas se rompen al chocar o a disparos; las medianas salen despedidas; las grandes mandan.
- Teclado: flechas o WASD, espacio turbo, mayúsculas freno, F disparar, V cámara. También vale un mando.

| Archivo | Qué hace |
|---|---|
| `js/naves/reglas.js` | Recorridos, vuelo, choques, rivales y clasificación |
| `js/naves/espacio.js` | Planetas, cielo, rocas, cañón y puertas |
| `js/naves/nave.js` | Las cuatro naves |
| `js/naves/efectos.js` | Resplandor, chispas, estelas y el salto |
| `js/naves/juego.js`, `red.js` | El juego y la conexión entre amigos |

Las distancias y velocidades están encogidas para poder correr. Imágenes de Marte, Júpiter, Saturno y la Luna: [Solar System Scope](https://www.solarsystemscope.com/textures), licencia CC BY 4.0, reducidas y recomprimidas. Tierra: Blue Marble de la NASA; nubes: Natural Earth III de Tom Patterson; luces nocturnas y mares: ejemplos de Three.js. Tipografía Saira (licencia SIL OFL, en `vendor/saira-LICENSE.txt`).
