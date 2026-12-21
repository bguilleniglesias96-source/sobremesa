// Conexión directa entre navegadores (WebRTC) con PeerJS. No hay servidor propio:
// PeerJS solo presenta a los jugadores entre sí.
import { Sala } from './sala.js';

const PREFIJO = 'sobremesa-guillen-';
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ';
const LATIDO = 4000;
const PERDIDO = 14000;
const GUARDADA = 'sobremesa.sala';

export function nuevoCodigo() {
  const azar = crypto.getRandomValues(new Uint32Array(5));
  return [...azar].map((n) => LETRAS[n % LETRAS.length]).join('');
}

export const limpiarCodigo = (c) => String(c ?? '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);

export function salaGuardada(codigo) {
  try {
    const d = JSON.parse(sessionStorage.getItem(GUARDADA));
    return d?.codigo === codigo ? d : null;
  } catch { return null; }
}

const olvidarSala = () => { try { sessionStorage.removeItem(GUARDADA); } catch { /* nada */ } };

// Ambos lados ofrecen lo mismo: { enviar(accion), salir() }
export function serAnfitrion({ codigo, juego, token, nombre, aspecto, alVer, alEstado, alHablar, alCharla, alMundo }) {
  const enlaces = new Map(); // conexión -> { id, visto }
  let sala = null;
  let yo = null;
  let cerrado = false;

  const difundir = () => {
    if (!sala || cerrado) return;
    try { sessionStorage.setItem(GUARDADA, JSON.stringify(sala.guardar())); } catch { /* nada */ }
    for (const [con, e] of enlaces) {
      if (!e.id || !con.open) continue;
      if (sala.jugadores.some((j) => j.id === e.id)) con.send({ t: 'vista', v: sala.vista(e.id) });
      else { con.send({ t: 'fuera', motivo: 'El anfitrión te ha sacado de la sala.' }); enlaces.delete(con); }
    }
    if (yo) alVer(sala.vista(yo));
  };

  const repetir = (m, oye) => {
    for (const [con, e] of enlaces) if (e.id && con.open && (!oye || oye(e.id))) con.send({ t: 'chat', m });
    if (!oye || oye(yo)) alHablar(m);
  };

  const datos = salaGuardada(codigo);
  sala = datos
    ? Sala.recuperar(datos, { alCambiar: difundir, alHablar: repetir })
    : new Sala({ codigo, juego, alCambiar: difundir, alHablar: repetir });
  yo = sala.entrar(token, nombre, aspecto).id;
  sala.alMundo = () => {
    for (const [con, e] of enlaces) if (e.id && con.open) con.send({ t: 'mundo', m: sala.partida.mundo(e.id) });
    alMundo(sala.partida.mundo(yo));
  };
  difundir();
  alCharla(sala.charla);

  let peer;
  const abrir = () => {
    if (cerrado) return;
    peer = new globalThis.Peer(PREFIJO + codigo);
    peer.on('open', () => alEstado('lista'));
    peer.on('connection', (con) => {
      const e = { id: null, visto: Date.now() };
      con.on('data', (m) => {
        e.visto = Date.now();
        if (!m || typeof m !== 'object') return;
        if (m.t === 'hola' && !e.id) {
          const r = sala.entrar(m.token, m.nombre, m.aspecto);
          if (r.error) { con.send({ t: 'fuera', motivo: r.error }); return; }
          for (const [otra, x] of enlaces) if (x.id === r.id) { enlaces.delete(otra); otra.close(); }
          e.id = r.id;
          enlaces.set(con, e);
          difundir();
          con.send({ t: 'charla', l: sala.charla });
        } else if (m.t === 'accion' && e.id) sala.recibir(e.id, m.a);
        else if (m.t === 'adios' && e.id) { enlaces.delete(con); sala.salir(e.id); }
        else if (m.t === 'ping') con.send({ t: 'pong' });
      });
      con.on('close', () => {
        if (enlaces.delete(con)) sala.ausentar(e.id);
      });
    });
    peer.on('disconnected', () => { if (!cerrado) { alEstado('sin-red'); setTimeout(revivir, 1500); } });
    peer.on('error', (err) => {
      if (cerrado) return;
      if (err.type === 'unavailable-id') {
        // Tras recargar, el código tarda unos segundos en quedar libre.
        peer.destroy();
        setTimeout(abrir, 3000);
      } else if (err.type !== 'peer-unavailable') alEstado('sin-red');
    });
  };
  const revivir = () => {
    if (cerrado || !peer) return;
    if (peer.destroyed) abrir();
    else if (peer.disconnected) peer.reconnect();
  };
  abrir();

  const reloj = setInterval(() => {
    revivir();
    for (const [con, e] of enlaces) {
      if (Date.now() - e.visto > PERDIDO) { enlaces.delete(con); sala.ausentar(e.id); con.close(); }
    }
  }, LATIDO);
  const alVolver = () => {
    if (document.hidden) return;
    for (const e of enlaces.values()) e.visto = Date.now(); // el móvil estaba dormido
    revivir();
  };
  document.addEventListener('visibilitychange', alVolver);

  return {
    enviar: (a) => sala.recibir(yo, a),
    salir() {
      cerrado = true;
      sala.cerrada = true;
      sala.parar();
      olvidarSala();
      clearInterval(reloj);
      document.removeEventListener('visibilitychange', alVolver);
      for (const con of enlaces.keys()) con.send({ t: 'fuera', motivo: 'El anfitrión ha cerrado la sala.' });
      setTimeout(() => peer?.destroy(), 400);
    },
  };
}

export function serInvitado({ codigo, token, nombre, aspecto, alVer, alEstado, alHablar, alCharla, alMundo, alFuera }) {
  let peer;
  let con;
  let cerrado = false;
  let visto = Date.now();
  let dentro = false;
  let fallos = 0;
  let espera;

  const fin = (motivo) => { parar(); alFuera(motivo); };
  const reintentar = () => {
    if (cerrado) return;
    clearTimeout(espera);
    fallos++;
    if (!dentro && fallos > 5) return fin('No encuentro esa sala. Comprueba el código y que el anfitrión la tenga abierta.');
    alEstado(dentro ? 'reconectando' : 'buscando');
    espera = setTimeout(conectar, 2500);
  };

  const conectar = () => {
    if (cerrado) return;
    const viejo = peer;
    con = null;
    viejo?.destroy();
    visto = Date.now();
    const mio = new globalThis.Peer();
    peer = mio;
    const vigente = () => peer === mio && !cerrado;
    mio.on('open', () => {
      if (!vigente()) return;
      const c = mio.connect(PREFIJO + codigo, { reliable: true });
      con = c;
      c.on('open', () => c.send({ t: 'hola', token, nombre, aspecto }));
      c.on('data', (m) => {
        if (!vigente()) return;
        visto = Date.now();
        if (m?.t === 'vista') { dentro = true; fallos = 0; alEstado('lista'); alVer(m.v); }
        if (m?.t === 'mundo') alMundo(m.m);
        if (m?.t === 'chat') alHablar(m.m);
        if (m?.t === 'charla') alCharla(m.l);
        if (m?.t === 'fuera') fin(m.motivo);
      });
      c.on('close', () => { if (vigente()) reintentar(); });
    });
    mio.on('error', () => { if (vigente()) reintentar(); });
  };

  const reloj = setInterval(() => {
    if (con?.open) con.send({ t: 'ping' });
    if (Date.now() - visto > PERDIDO) { visto = Date.now(); reintentar(); }
  }, LATIDO);

  function parar() {
    cerrado = true;
    clearInterval(reloj);
    clearTimeout(espera);
    setTimeout(() => peer?.destroy(), 400);
  }

  alEstado('buscando');
  conectar();

  return {
    enviar: (a) => { if (con?.open) con.send({ t: 'accion', a }); },
    salir() { if (con?.open) con.send({ t: 'adios' }); parar(); },
  };
}
