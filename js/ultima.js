// Reglas de «La Última». Sin pantalla ni red: solo el estado de la partida.

export const COLORES = ['rubi', 'oro', 'esmeralda', 'zafiro'];
export const CARTAS_INICIALES = 7;

export function crearBaraja() {
  const baraja = [];
  let id = 0;
  const meter = (color, valor) => baraja.push({ id: id++, color, valor });
  for (const color of COLORES) {
    meter(color, '0');
    for (let copia = 0; copia < 2; copia++) {
      for (let n = 1; n <= 9; n++) meter(color, String(n));
      meter(color, 'salta');
      meter(color, 'gira');
      meter(color, '+2');
    }
  }
  for (let i = 0; i < 4; i++) {
    meter(null, 'color');
    meter(null, '+4');
  }
  return baraja;
}

export function barajar(cartas, azar = Math.random) {
  const c = [...cartas];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

export function nuevaPartida(jugadores, { acumular = false } = {}, azar = Math.random) {
  let mazo = barajar(crearBaraja(), azar);
  const manos = {};
  for (const id of jugadores) manos[id] = mazo.splice(0, CARTAS_INICIALES);
  // La primera carta de la mesa siempre es un número.
  const i = mazo.findIndex((c) => /^\d$/.test(c.valor));
  const [primera] = mazo.splice(i, 1);
  return {
    orden: [...jugadores],
    manos,
    mazo,
    mesa: [primera],
    color: primera.color,
    turno: Math.floor(azar() * jugadores.length),
    sentido: 1,
    acumular,
    pendiente: 0, // cartas acumuladas por +2 / +4
    robada: null, // id de la carta que acaba de robar quien tiene el turno
    avisos: {}, // quién ha dicho «¡Última!»
    pillable: null, // quién se ha quedado con una carta sin avisar
    ganador: null,
    suceso: 'Empieza la partida',
    jugada: 0,
  };
}

export const jugadorActual = (p) => p.orden[p.turno];
export const cartaMesa = (p) => p.mesa[p.mesa.length - 1];

export function sePuedeJugar(p, carta) {
  const arriba = cartaMesa(p);
  if (p.pendiente > 0) {
    return carta.valor === '+4' || (carta.valor === '+2' && arriba.valor === '+2');
  }
  if (!carta.color) return true;
  return carta.color === p.color || carta.valor === arriba.valor;
}

export function jugables(p, id) {
  if (p.ganador || jugadorActual(p) !== id) return [];
  return p.manos[id]
    .filter((c) => (p.robada === null || c.id === p.robada) && sePuedeJugar(p, c))
    .map((c) => c.id);
}

function pasarTurno(p, pasos = 1) {
  const n = p.orden.length;
  p.turno = (((p.turno + p.sentido * pasos) % n) + n) % n;
  p.robada = null;
  p.jugada++;
}

function robarCartas(p, id, cuantas, azar) {
  let robadas = 0;
  while (robadas < cuantas) {
    if (!p.mazo.length) {
      if (p.mesa.length < 2) break; // no queda ninguna carta libre
      const arriba = p.mesa.pop();
      p.mazo = barajar(p.mesa, azar);
      p.mesa = [arriba];
    }
    p.manos[id].push(p.mazo.pop());
    robadas++;
  }
  if (robadas) delete p.avisos[id];
  if (p.pillable === id && p.manos[id].length > 1) p.pillable = null;
  return robadas;
}

const NOMBRE_COLOR = { rubi: 'rubí', oro: 'oro', esmeralda: 'esmeralda', zafiro: 'zafiro' };

// Aplica una acción. Devuelve true si era válida; si no, no cambia nada.
export function actuar(p, id, accion, nombre = (x) => x, azar = Math.random) {
  if (p.ganador || !p.manos[id] || !accion) return false;

  if (accion.tipo === 'ultima') {
    const n = p.manos[id].length;
    const aTiempo = n === 1 || (n === 2 && jugadorActual(p) === id);
    if (!aTiempo || p.avisos[id]) return false;
    p.avisos[id] = true;
    if (p.pillable === id) p.pillable = null;
    p.suceso = `${nombre(id)}: ¡Última!`;
    return true;
  }

  if (accion.tipo === 'pillar') {
    const victima = p.pillable;
    if (!victima || victima === id) return false;
    p.pillable = null;
    robarCartas(p, victima, 2, azar);
    p.suceso = `${nombre(id)} pilla a ${nombre(victima)}: roba 2`;
    return true;
  }

  if (jugadorActual(p) !== id) return false;

  if (accion.tipo === 'robar') {
    if (p.robada !== null) return false;
    if (p.pillable !== id) p.pillable = null;
    if (p.pendiente > 0) {
      const n = robarCartas(p, id, p.pendiente, azar);
      p.pendiente = 0;
      p.suceso = `${nombre(id)} roba ${n} y pierde el turno`;
      pasarTurno(p);
      return true;
    }
    const n = robarCartas(p, id, 1, azar);
    p.suceso = `${nombre(id)} ${n ? 'roba una carta' : 'pasa'}`;
    const nueva = p.manos[id][p.manos[id].length - 1];
    if (n && sePuedeJugar(p, nueva)) p.robada = nueva.id;
    else pasarTurno(p);
    return true;
  }

  if (accion.tipo === 'pasar') {
    if (p.robada === null) return false;
    p.suceso = `${nombre(id)} se la queda`;
    pasarTurno(p);
    return true;
  }

  if (accion.tipo === 'jugar') {
    if (!jugables(p, id).includes(accion.carta)) return false;
    const mano = p.manos[id];
    const i = mano.findIndex((c) => c.id === accion.carta);
    const carta = mano[i];
    if (!carta.color && !COLORES.includes(accion.color)) return false;

    mano.splice(i, 1);
    p.mesa.push(carta);
    p.color = carta.color || accion.color;
    p.pillable = null;
    p.suceso = carta.color
      ? `${nombre(id)} juega`
      : `${nombre(id)} cambia a ${NOMBRE_COLOR[p.color]}`;

    if (!mano.length) {
      p.ganador = id;
      p.jugada++;
      p.suceso = `${nombre(id)} se queda sin cartas`;
      return true;
    }
    if (mano.length === 1 && !p.avisos[id]) p.pillable = id;
    if (mano.length > 1) delete p.avisos[id];

    const n = p.orden.length;
    const siguiente = p.orden[(((p.turno + p.sentido) % n) + n) % n];
    if (carta.valor === 'salta') {
      p.suceso = `${nombre(id)} salta a ${nombre(siguiente)}`;
      pasarTurno(p, 2);
    } else if (carta.valor === 'gira') {
      p.sentido *= -1;
      p.suceso = `${nombre(id)} cambia el sentido`;
      pasarTurno(p, n === 2 ? 2 : 1); // con dos jugadores, vuelve a jugar
    } else if (carta.valor === '+2' || carta.valor === '+4') {
      const suma = Number(carta.valor);
      if (p.acumular) {
        p.pendiente += suma;
        p.suceso = `${nombre(id)} echa un ${carta.valor}: van ${p.pendiente}`;
        pasarTurno(p);
      } else {
        const r = robarCartas(p, siguiente, suma, azar);
        p.suceso = `${nombre(siguiente)} roba ${r} y pierde el turno`;
        pasarTurno(p, 2);
      }
    } else {
      pasarTurno(p);
    }
    return true;
  }
  return false;
}

// Lo que haría un bot cuando le toca.
export function decidirBot(p, id, azar = Math.random) {
  const ids = jugables(p, id);
  if (!ids.length) return { tipo: p.robada !== null ? 'pasar' : 'robar' };
  const mano = p.manos[id];
  const n = p.orden.length;
  const rival = p.manos[p.orden[(((p.turno + p.sentido) % n) + n) % n]].length;
  const cuenta = (color) => mano.filter((c) => c.color === color).length;
  const nota = (c) => {
    let v = azar();
    if (!c.color) v -= 6;
    else v += cuenta(c.color) * 0.5;
    if (!/^\d$/.test(c.valor)) v += rival <= 2 ? 10 : 1;
    return v;
  };
  const carta = mano
    .filter((c) => ids.includes(c.id))
    .map((c) => [nota(c), c])
    .sort((a, b) => b[0] - a[0])[0][1];
  const color = carta.color ? undefined : [...COLORES].sort((a, b) => cuenta(b) - cuenta(a))[0];
  return { tipo: 'jugar', carta: carta.id, color };
}

// Lo que ve un jugador: su mano y, de los demás, solo cuántas cartas tienen.
export function vistaPartida(p, id) {
  return {
    mano: p.manos[id] || [],
    jugables: jugables(p, id),
    cuantas: Object.fromEntries(p.orden.map((j) => [j, p.manos[j].length])),
    orden: p.orden,
    turno: p.ganador ? null : jugadorActual(p),
    sentido: p.sentido,
    mesa: cartaMesa(p),
    color: p.color,
    mazo: p.mazo.length,
    pendiente: p.pendiente,
    robada: jugadorActual(p) === id ? p.robada : null,
    avisos: p.avisos,
    pillable: p.pillable,
    ganador: p.ganador,
    suceso: p.suceso,
    jugada: p.jugada,
  };
}
