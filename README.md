# Sobremesa

Juegos de cartas para jugar con amigos desde el navegador, cada uno en su móvil u ordenador. Sin instalar nada ni crear cuentas.

**Jugar:** https://bguilleniglesias96-source.github.io/sobremesa/

## Cómo se juega

1. Escribe tu nombre.
2. Elige un juego y crea una partida, o únete con un código.
3. Pulsa **Invitar a amigos** y pasa el enlace.
4. Si eres el anfitrión, puedes añadir bots. Llevan nombres de políticos españoles al azar.

Quien llegue con la partida empezada mira y juega en la siguiente ronda.

La partida vive en el dispositivo del anfitrión: si cierra la página, se acaba.

## Juegos

- **La Última:** quédate sin cartas antes que nadie y avisa cuando te quede una.
- Próximamente: Frases gamberras y La República.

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
| `js/app.js` | Pantallas |
| `js/cartas.js` | Dibujo de las cartas en SVG |
| `js/sonido.js` | Efectos y música, generados con Web Audio |
| `js/chat.js` | Chat y bocadillos de cada jugador |
| `js/fondo.js` | Mármol animado con WebGL |
| `js/animaciones.js` | Barajar, repartir, volar cartas y lluvia de billetes |

Pruebas: `npm test` (Node 20 o posterior).

Usa [PeerJS](https://peerjs.com) (licencia MIT) y las tipografías [Gabarito](https://github.com/naipefoundry/gabarito) y Limelight (licencia OFL). Proyecto de aficionados, sin relación con ninguna marca de juegos.
