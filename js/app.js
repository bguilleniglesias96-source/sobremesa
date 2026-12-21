// Pantallas: alta, menú de juegos, sala de espera y mesa.
import { nuevoCodigo, limpiarCodigo, salaGuardada, serAnfitrion, serInvitado } from './red.js';
import { limpiarNombre, MAX_JUGADORES } from './sala.js';
import { COLORES, CARTAS_INICIALES } from './ultima.js';
import { COLOR, sprite, joya, dibujar, DORSO } from './cartas.js';
import { limpiar, caja, volar, repartir, cartel, lluvia, quieto } from './animaciones.js';

document.body.insertAdjacentHTML('afterbegin', sprite());
const app = document.getElementById('app');
const dialogo = document.getElementById('colores');
const aviso = document.getElementById('aviso');

const leer = (almacen, k) => { try { return almacen.getItem(k); } catch { return null; } };
const poner = (almacen, k, v) => { try { almacen.setItem(k, v); } catch { /* nada */ } };

let nombre = limpiarNombre(leer(localStorage, 'sobremesa.nombre'));
// El token identifica esta pestaña para poder volver a la partida si se recarga.
let token = leer(sessionStorage, 'sobremesa.token');
if (!token) {
  token = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
  poner(sessionStorage, 'sobremesa.token', token);
}

let codigo = limpiarCodigo(new URLSearchParams(location.hash.slice(1)).get('sala'));
let sesion = null;
let vista = null;
let estado = '';
let finTurno = 0;
let reparto = null; // { ronda, tiene: { jugador: cartas ya recibidas } } mientras se reparte
let editando = false;

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

let relojAviso;
function avisar(texto) {
  aviso.textContent = texto;
  clearTimeout(relojAviso);
  relojAviso = setTimeout(() => { aviso.textContent = ''; }, 4500);
}

const NOMBRES = { salta: 'salta turno', gira: 'cambio de sentido', color: 'cambio de color', '+2': 'más dos', '+4': 'más cuatro y cambio de color' };
const nombreCarta = (c) => `${NOMBRES[c.valor] ?? c.valor}${c.color ? `, ${COLOR[c.color]}` : ''}`;

const carta = (c, clase = '') =>
  `<div class="carta ${clase}" role="img" aria-label="${nombreCarta(c)}">${dibujar(c)}</div>`;

// --- Pantallas ---
function pantallaAlta() {
  app.innerHTML = `<main class="pagina centro">
    <div class="marca"><h1>Sobremesa</h1>
      <p>${codigo ? 'Te han invitado a una partida.' : 'Los juegos de siempre con tus amigos, ahora sobre mármol.'}</p></div>
    <form class="hoja" data-form="alta">
      <label for="nombre">¿Cómo te llamas?</label>
      <input class="campo" id="nombre" maxlength="16" autocomplete="nickname" required value="${esc(nombre)}">
      <button class="boton oro">${codigo ? `Entrar en la sala ${codigo}` : 'Entrar'}</button>
    </form></main>`;
  document.getElementById('nombre').focus();
}

function pantallaMenu() {
  const muestra = [{ color: 'esmeralda', valor: '7' }, { color: 'oro', valor: '+2' }, { color: 'rubi', valor: '1' }];
  app.innerHTML = `<main class="pagina">
    <div class="saludo"><h1>Hola, ${esc(nombre)}</h1><button class="enlace" data-hacer="renombrar">Cambiar nombre</button></div>
    <section class="hoja juego">
      <div class="muestra" aria-hidden="true">${muestra.map((c) => carta(c)).join('')}</div>
      <div class="texto"><h2>La Última</h2>
        <p class="nota">Quédate sin cartas antes que nadie. Y avisa cuando te quede una. De 2 a ${MAX_JUGADORES} jugadores.</p>
        <button class="boton oro" data-hacer="crear">Crear partida</button></div>
    </section>
    <form class="hoja" data-form="unirse">
      <label for="codigo">¿Te han pasado un código?</label>
      <div class="fila"><input class="campo codigo crece" id="codigo" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" required>
        <button class="boton">Unirme</button></div>
    </form>
    <div class="pronto"><strong>Próximos juegos</strong><p>Frases gamberras y La República</p></div>
  </main>`;
}

function pantallaEspera() {
  app.innerHTML = `<main class="pagina centro"><div class="hoja">
    <h2>Buscando la sala ${codigo}</h2><p class="nota">Suele tardar unos segundos.</p>
    <button class="boton" data-hacer="salir">Cancelar</button></div></main>`;
}

const textoEstado = () => (estado === 'sin-red' || estado === 'reconectando' ? 'Reconectando…' : '');

function pantallaSala() {
  const v = vista;
  const mando = v.yo === v.anfitrion;
  const lleno = v.jugadores.length >= MAX_JUGADORES;
  const jefe = v.jugadores.find((j) => j.id === v.anfitrion)?.nombre ?? '';
  const detalle = (j) => [
    j.id === v.yo && 'tú', j.id === v.anfitrion && 'anfitrión', j.bot && 'bot',
    !j.presente && 'sin conexión', j.victorias && `${j.victorias} ${j.victorias === 1 ? 'victoria' : 'victorias'}`,
  ].filter(Boolean).join(', ');
  app.innerHTML = `<main class="pagina">
    <div class="saludo"><h1>La Última</h1><button class="enlace" data-hacer="salir">${mando ? 'Cerrar sala' : 'Salir'}</button></div>
    <section class="hoja"><h2>Código de la sala</h2>
      <div class="gran-codigo">${v.codigo}</div>
      <button class="boton oro" data-hacer="compartir">Invitar a amigos</button>
      <p class="nota">${textoEstado() || (mando ? 'Deja esta página abierta: la partida vive en tu dispositivo.' : `Cuando ${esc(jefe)} empiece, entrarás en la mesa.`)}</p>
    </section>
    <section class="hoja"><h2>${v.jugadores.length} de ${MAX_JUGADORES} jugadores</h2>
      <ul class="lista">${v.jugadores.map((j) => `<li><span class="quien">${esc(j.nombre)} <span class="nota">${detalle(j)}</span></span>
        ${mando && j.id !== v.yo ? `<button class="quitar" data-hacer="quitar" data-id="${j.id}" aria-label="Quitar a ${esc(j.nombre)}">Quitar</button>` : ''}</li>`).join('')}</ul>
      ${mando ? `<button class="boton" data-hacer="bot" ${lleno ? 'disabled' : ''}>Añadir un bot</button>` : ''}
    </section>
    ${mando ? `<section class="hoja">
      <label class="casilla"><input type="checkbox" data-cambia="acumular" ${v.acumular ? 'checked' : ''}>
        <span><strong>Acumular +2 y +4</strong><span class="nota">Si tienes otro, lo echas y se suma para el siguiente.</span></span></label>
      <button class="boton oro" data-hacer="empezar" ${v.jugadores.length < 2 ? 'disabled' : ''}>Empezar partida</button>
      ${v.jugadores.length < 2 ? '<p class="nota">Hacen falta al menos 2 jugadores. Invita a alguien o añade un bot.</p>' : ''}</section>`
    : v.acumular ? '<p class="pronto">En esta partida se acumulan los +2 y +4.</p>' : ''}
  </main>`;
}

function pantallaMesa() {
  const v = vista;
  const p = v.partida;
  const de = (id) => v.jugadores.find((j) => j.id === id);
  const mando = v.yo === v.anfitrion;
  const miTurno = p.turno === v.yo && !reparto;
  const cuantas = (id) => (reparto ? reparto.tiene[id] ?? 0 : p.cuantas[id]);
  const i = p.orden.indexOf(v.yo);
  let rivales = [...p.orden.slice(i + 1), ...p.orden.slice(0, i)];
  if (p.sentido < 0) rivales = rivales.reverse(); // siempre en el orden en que van a jugar
  const estadoRival = (j) => {
    if (p.avisos[j.id] && p.cuantas[j.id] === 1) return '¡Última!';
    if (!j.presente) return 'Sin conexión';
    if (reparto) return j.bot ? 'Bot' : '';
    if (p.turno === j.id) return j.bot ? 'Pensando' : 'Le toca';
    return j.bot ? 'Bot' : '';
  };
  const puedeAvisar = !p.ganador && !p.avisos[v.yo] && (p.mano.length === 1 || (p.mano.length === 2 && miTurno));
  const puedeRobar = miTurno && p.robada === null;

  let texto;
  if (p.ganador) texto = p.ganador === v.yo ? '¡Has ganado!' : `Gana ${esc(de(p.ganador).nombre)}`;
  else if (reparto) texto = 'Repartiendo';
  else if (!miTurno) texto = `Turno de ${esc(de(p.turno).nombre)}`;
  else if (p.pendiente) texto = p.jugables.length ? `Responde o roba ${p.pendiente}` : `Te toca robar ${p.pendiente}`;
  else if (p.robada !== null) texto = 'Puedes jugar la que has robado';
  else texto = p.jugables.length ? 'Te toca' : 'No tienes ninguna: roba';

  const botones = [
    p.pillable && p.pillable !== v.yo ? `<button class="boton pillar" data-hacer="pillar">¡Pillar a ${esc(de(p.pillable).nombre)}!</button>` : '',
    miTurno && p.robada !== null ? '<button class="boton" data-hacer="pasar">Me la quedo</button>' : '',
    puedeAvisar ? '<button class="boton oro" data-hacer="ultima">¡Última!</button>' : '',
    p.ganador && mando ? '<button class="boton" data-hacer="sala">Volver a la sala</button><button class="boton oro" data-hacer="empezar">Otra ronda</button>' : '',
  ].join('');
  const orden = [...p.mano].sort((a, b) =>
    (a.color ? COLORES.indexOf(a.color) : 9) - (b.color ? COLORES.indexOf(b.color) : 9) || a.valor.localeCompare(b.valor));
  const subida = document.querySelector('.mano')?.scrollTop ?? 0;

  app.innerHTML = `<main class="mesa ${reparto ? 'repartiendo' : ''}">
    <div class="barra"><span>Sala <strong>${v.codigo}</strong> ${textoEstado()}</span>
      <button class="enlace" data-hacer="salir">${mando ? 'Cerrar sala' : 'Salir'}</button></div>
    <ul class="rivales ${rivales.length > 3 ? 'muchos' : ''}" aria-label="Rivales, en orden de turno">${rivales.map(de).map((j) => `<li data-sitio="${j.id}" class="rival ${p.turno === j.id && !reparto ? 'turno' : ''} ${j.presente ? '' : 'ausente'} ${p.avisos[j.id] && p.cuantas[j.id] === 1 ? 'avisa' : ''}">
      <span class="cuantas" aria-label="${cuantas(j.id)} cartas">${DORSO}<b>${cuantas(j.id)}</b></span>
      <span class="nombre">${esc(j.nombre)}</span><span class="estado">${estadoRival(j)}</span></li>`).join('')}</ul>
    <div class="centro-mesa">
      <div class="montones">
        <button class="carta dorso" data-hacer="robar" ${puedeRobar ? '' : 'disabled'} aria-label="Robar${p.pendiente ? ` ${p.pendiente}` : ''}">
          ${DORSO}${puedeRobar ? `<span class="robar">Robar${p.pendiente ? ` ${p.pendiente}` : ''}</span>` : ''}</button>
        ${reparto ? `<div class="carta hueco"></div>` : carta(p.mesa, 'arriba')}
        <div class="palo">${reparto ? '' : `${joya(p.color, 54)}${COLOR[p.color]}`}</div>
      </div>
      <p class="suceso" aria-live="polite">${reparto ? 'Barajando y repartiendo' : esc(p.suceso)}</p>
    </div>
    <section class="mio ${miTurno ? 'turno' : ''}" aria-label="Tu mano">
      <div class="orden"><p>${texto} <span class="nota" id="reloj"></span></p><div class="fila">${botones}</div></div>
      ${p.ganador && !mando ? '<p class="pronto">El anfitrión puede empezar otra ronda.</p>' : ''}
      <div class="mano ${miTurno ? 'toca' : ''}">${orden.map((c, k) => `<button class="carta ${reparto && k >= (reparto.tiene[v.yo] ?? 0) ? 'falta' : ''}" data-hacer="jugar" data-carta="${c.id}"
        ${p.jugables.includes(c.id) && !reparto ? '' : 'disabled'} aria-label="${nombreCarta(c)}">${dibujar(c)}</button>`).join('')}</div>
    </section></main>`;
  document.querySelector('.mano').scrollTop = subida;
  pintarReloj();
}

function pintarReloj() {
  const r = document.getElementById('reloj');
  if (!r) return;
  const s = Math.ceil((finTurno - Date.now()) / 1000);
  r.textContent = finTurno && s <= 20 && s >= 0 ? `${s} s` : '';
}
setInterval(pintarReloj, 500);

let ultima = '';
function pintar() {
  const foco = document.activeElement?.dataset ?? {};
  let pantalla;
  if (!nombre || editando || (codigo && !sesion)) { pantalla = 'alta'; pantallaAlta(); }
  else if (!sesion) { pantalla = 'menu'; pantallaMenu(); }
  else if (!vista) { pantalla = 'espera'; pantallaEspera(); }
  else if (vista.partida) { pantalla = 'mesa'; pantallaMesa(); }
  else { pantalla = 'sala'; pantallaSala(); }
  if (pantalla !== ultima) { scrollTo(0, 0); ultima = pantalla; }
  else if (foco.hacer) {
    const s = `[data-hacer="${foco.hacer}"]${foco.carta ? `[data-carta="${foco.carta}"]` : ''}${foco.id ? `[data-id="${foco.id}"]` : ''}`;
    app.querySelector(s)?.focus({ preventScroll: true });
  }
}

// --- Entrar y salir de salas ---
const sitio = (id) => (id === vista.yo ? document.querySelector('.mano') : document.querySelector(`[data-sitio="${id}"] .cuantas`));
const mazoEn = () => caja(document.querySelector('.dorso'));

function empezarReparto(v) {
  reparto = { ronda: v.ronda, tiene: {} };
  pintar();
  const mio = reparto;
  repartir({
    jugadores: v.partida.orden,
    cartas: CARTAS_INICIALES,
    mazo: mazoEn,
    destino: (id, n) => caja(id === vista.yo ? document.querySelectorAll('.mano .carta')[n] : sitio(id)),
    alRecibir(id, n) {
      if (reparto !== mio) return;
      mio.tiene[id] = Math.max(n, mio.tiene[id] ?? 0);
      if (id === vista.yo) {
        const c = document.querySelectorAll('.mano .carta')[n - 1];
        c?.classList.remove('falta');
        c?.animate([{ transform: 'rotateY(90deg)' }, { transform: 'rotateY(0)' }], 200);
      } else sitio(id)?.querySelector('b')?.replaceChildren(String(n));
    },
    alAcabar() {
      if (reparto !== mio) return;
      reparto = null;
      const m = mazoEn();
      pintar();
      volar({ de: m, a: caja(ocultar('.arriba')), carta: vista.partida.mesa, alLlegar: mostrar });
    },
  });
}

// La carta de verdad se esconde mientras vuela su copia.
function ocultar(s) {
  const el = document.querySelector(s);
  if (el && !quieto()) el.style.visibility = 'hidden';
  return el;
}
const mostrar = () => { const el = document.querySelector('.arriba'); if (el) el.style.visibility = ''; };

// Compara la mesa de antes con la de ahora y anima lo que ha pasado.
function animarCambios(antes, origen) {
  const p = vista.partida;
  if (p.mesa.id !== antes.mesa.id) {
    volar({ de: origen ?? caja(sitio(antes.turno)), a: caja(ocultar('.arriba')), carta: p.mesa, ms: 380, giro: origen ? 12 : 160, alLlegar: mostrar });
  }
  for (const id of p.orden) {
    const jugada = p.mesa.id !== antes.mesa.id && id === antes.turno ? 1 : 0;
    const nuevas = p.cuantas[id] - antes.cuantas[id] + jugada;
    if (id === vista.yo) {
      const tenia = new Set(antes.mano.map((c) => c.id));
      const m = mazoEn();
      p.mano.filter((c) => !tenia.has(c.id)).forEach((c, k) => {
        const el = document.querySelector(`.mano [data-carta="${c.id}"]`);
        if (!el || !m || quieto()) return;
        const d = caja(el);
        el.animate([
          { transform: `translate(${m.x - d.x}px, ${m.y - d.y}px) rotateY(180deg) scale(1.2)`, opacity: 0 },
          { opacity: 1, offset: 0.2 },
          { transform: getComputedStyle(el).transform },
        ], { duration: 480, delay: k * 130, easing: 'cubic-bezier(.22,.8,.3,1)', fill: 'backwards' });
      });
    } else {
      for (let k = 0; k < Math.min(nuevas, 8); k++) volar({ de: mazoEn(), a: caja(sitio(id)), espera: 120 + k * 110 });
    }
    if (p.avisos[id] && !antes.avisos[id]) cartel('¡Última!');
  }
  if (/ pilla a /.test(p.suceso) && p.suceso !== antes.suceso) cartel('¡Pillado!', 'rojo');
  if (p.ganador && !antes.ganador) { lluvia(); cartel(p.ganador === vista.yo ? '¡Has ganado!' : '¡Se acabó!'); }
}

function alVer(v) {
  const antes = vista;
  const jugada = v.partida && document.querySelector(`.mano [data-carta="${v.partida.mesa.id}"]`);
  const origen = jugada ? caja(jugada) : null;
  vista = v;
  finTurno = v.quedan ? Date.now() + v.quedan : 0;
  if (dialogo.open && v.partida?.turno !== v.yo) dialogo.close();
  if (reparto && (!v.partida || v.ronda !== reparto.ronda || v.partida.jugada > 0)) { reparto = null; limpiar(); }
  if (v.partida && v.reparto > 1500 && antes?.ronda !== v.ronda) return empezarReparto(v);
  pintar();
  if (v.partida && antes?.partida && antes.ronda === v.ronda && !reparto) animarCambios(antes.partida, origen);
}
function alEstado(e) {
  if (e === estado) return;
  estado = e;
  if (vista) pintar();
}
function volverAlMenu() {
  sesion = null; vista = null; codigo = ''; estado = ''; reparto = null; limpiar();
  if (dialogo.open) dialogo.close();
  history.replaceState(null, '', location.pathname + location.search);
  pintar();
}
function abrirSala(anfitrion) {
  if (!globalThis.Peer) return avisar('No se ha cargado la conexión. Recarga la página.');
  history.replaceState(null, '', `#sala=${codigo}`);
  const datos = { codigo, juego: 'ultima', token, nombre, alVer, alEstado,
    alFuera: (motivo) => { volverAlMenu(); avisar(motivo); } };
  vista = null;
  sesion = anfitrion ? serAnfitrion(datos) : serInvitado(datos);
  pintar();
}

async function compartir() {
  const url = `${location.origin}${location.pathname}#sala=${vista.codigo}`;
  const tactil = matchMedia('(pointer: coarse)').matches;
  if (navigator.share && tactil) {
    try { await navigator.share({ title: 'Sobremesa', text: `Vente a jugar a La Última. Sala ${vista.codigo}`, url }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); avisar('Enlace copiado. Pégalo en el grupo.'); }
  catch { prompt('Copia este enlace:', url); }
}

function elegirColor(id) {
  dialogo.innerHTML = `<h2 id="t-colores">¿A qué color cambias?</h2><div class="elige">${COLORES.map((c) =>
    `<button class="${c}" data-color="${c}">${joya(c, 44)}${COLOR[c]}</button>`).join('')}</div>
    <button class="boton" data-color="">Mejor no</button>`;
  dialogo.onclick = (e) => {
    const b = e.target.closest('[data-color]');
    if (!b) return;
    dialogo.close();
    if (b.dataset.color) sesion?.enviar({ tipo: 'jugar', carta: id, color: b.dataset.color });
  };
  dialogo.showModal();
}

app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-hacer]');
  if (!b || b.disabled) return;
  const hacer = b.dataset.hacer;
  if (hacer === 'renombrar') { editando = true; pintar(); }
  else if (hacer === 'crear') { codigo = nuevoCodigo(); abrirSala(true); }
  else if (hacer === 'compartir') compartir();
  else if (hacer === 'salir') {
    const pregunta = vista && vista.yo === vista.anfitrion
      ? '¿Cerrar la sala? Se acabará para todos.' : '¿Salir de la partida?';
    if (vista && (vista.partida || vista.yo === vista.anfitrion) && !confirm(pregunta)) return;
    sesion?.salir();
    volverAlMenu();
  } else if (hacer === 'quitar') sesion.enviar({ tipo: 'quitar', id: b.dataset.id });
  else if (hacer === 'jugar') {
    const id = Number(b.dataset.carta);
    if (vista.partida.mano.find((c) => c.id === id).color) sesion.enviar({ tipo: 'jugar', carta: id });
    else elegirColor(id);
  } else sesion.enviar({ tipo: hacer });
});
app.addEventListener('change', (e) => {
  if (e.target.dataset.cambia === 'acumular') sesion.enviar({ tipo: 'acumular', valor: e.target.checked });
});
app.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.target.dataset.form === 'alta') {
    const n = limpiarNombre(document.getElementById('nombre').value);
    if (!n) return;
    nombre = n;
    editando = false;
    poner(localStorage, 'sobremesa.nombre', n);
    if (codigo) abrirSala(false); else pintar();
  } else {
    codigo = limpiarCodigo(document.getElementById('codigo').value);
    if (codigo.length === 5) abrirSala(false);
    else { codigo = ''; avisar('El código tiene 5 letras.'); }
  }
});
addEventListener('hashchange', () => {
  const c = limpiarCodigo(new URLSearchParams(location.hash.slice(1)).get('sala'));
  if (c && c !== codigo) location.reload();
});

// Al recargar: el anfitrión recupera su sala y el invitado vuelve a su sitio.
function arrancar() {
  const era = leer(sessionStorage, 'sobremesa.dentro');
  if (nombre && codigo && salaGuardada(codigo)) abrirSala(true);
  else if (nombre && codigo && era === codigo) abrirSala(false);
  else pintar();
}
addEventListener('pagehide', () => poner(sessionStorage, 'sobremesa.dentro', sesion ? codigo : ''));
arrancar();
