// Pantallas: alta, menú de juegos, sala de espera y mesa.
import { nuevoCodigo, limpiarCodigo, salaGuardada, serAnfitrion, serInvitado } from './red.js';
import { limpiarNombre, JUEGOS, TIEMPO_TURNO, TIEMPO_UNO } from './sala.js';
import { COLORES, CARTAS_INICIALES } from './ultima.js';
import { COLOR, sprite, joya, dibujar, DORSO } from './cartas.js';
import { limpiar, caja, volar, repartir, cartel, flotar, lluvia, quieto } from './animaciones.js';
import { activo, alternar, ambientar, tocar, vibrar } from './sonido.js';
import { animarFondo } from './fondo.js';
import { MAPAS } from './mapas.js';
import { ROPA, aspectoAlAzar, limpiarAspecto } from './personaje.js';
import { abrirEditor } from './editor.js';
import { abrirChat, cerrarChat, colocar, conectarChat, ponerCharla, porLeer, recibirMensaje, soyYo } from './chat.js';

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
let finUno = 0;
let luzAnterior = null;
let sentidoAnterior = 0;
const enCamino = new Set(); // cartas mías que aún vuelan desde el mazo
const recientes = new Set(); // cartas mías recién llegadas, para resaltarlas
let reparto = null; // { ronda, tiene: { jugador: cartas ya recibidas } } mientras se reparte
let juegoNuevo = 'ultima';
let aspecto;
try { aspecto = limpiarAspecto(JSON.parse(localStorage.getItem('sobremesa.aspecto')) ?? aspectoAlAzar()); } catch { aspecto = aspectoAlAzar(); }
poner(localStorage, 'sobremesa.aspecto', JSON.stringify(aspecto));
let gafe = null; // pantalla de «El Gafe», mientras se juega
let espera = null; // y la del vagón, mientras se espera
let sin3D = false;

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

const ICONOS = {
  musica: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  efectos: '<path d="M4 9v6h4l5 4V5L8 9Z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
};
const interruptor = (cual) => `<button class="icono" data-hacer="${cual}" aria-pressed="${activo[cual]}" aria-label="${cual === 'musica' ? 'Música' : 'Sonidos y vibración'}">
  <svg viewBox="0 0 24 24" aria-hidden="true">${ICONOS[cual]}${activo[cual] ? '' : '<path class="tacha" d="M3 3 21 21"/>'}</svg></button>`;
const botonChat = () => `<button class="icono" data-hacer="chat" aria-label="Chat${porLeer() ? `, ${porLeer()} sin leer` : ''}">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4Z"/></svg>${porLeer() ? `<b class="sin-leer">${Math.min(porLeer(), 9)}</b>` : ''}</button>`;
const mandos = () => `<span class="mandos">${vista ? botonChat() : ''}${interruptor('musica')}${interruptor('efectos')}</span>`;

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

const FICHAS = [
  { id: 'ultima', lema: 'Quédate sin cartas antes que nadie. Y di «¡Uno!» cuando te quede una.', alt: 'Mesa de terciopelo verde con cartas de joyas' },
  { id: 'gafe', lema: 'Haced misiones por Sol, Atocha, Nuevos Ministerios, Tres Cantos o la playa de Valencia. Uno de vosotros trae mala suerte.', alt: 'Personajes en 3D paseando por la Puerta del Sol' },
];
function pantallaMenu() {
  app.innerHTML = `<main class="portada">
    <div class="p-mandos">${mandos()}</div>
    <header class="marca"><h1>Sobremesa</h1><p>Minijuegos para jugar con tus amigos, cada uno desde su móvil. Crea una sala y pasa el enlace.</p></header>
    <section class="p-nombre"><label for="nombre">¿Cómo te llamas?</label>
      <input class="campo" id="nombre" maxlength="16" autocomplete="nickname" value="${esc(nombre)}">
      <button class="boton" data-hacer="personaje">Cambiar mi personaje</button></section>
    <section class="p-juegos" aria-label="Juegos">${FICHAS.map((f) => `<article class="p-juego">
      <img src="img/${f.id}.webp" alt="${f.alt}" width="800" height="500">
      <div><h2>${JUEGOS[f.id].nombre}</h2><p>${f.lema}</p><p class="nota">De ${JUEGOS[f.id].min} a ${JUEGOS[f.id].max} jugadores, con amigos o con bots</p>
      <button class="boton oro" data-hacer="crear" data-juego="${f.id}">Crear sala</button></div></article>`).join('')}<article class="p-juego">
      <img src="img/perihelio.webp" alt="Una nave blanca y naranja entre asteroides, con Júpiter al fondo" width="800" height="500">
      <div><h2>Perihelio</h2><p>Carrera de naves por la Tierra, el gran cañón de Marte, los asteroides de Júpiter y los anillos de Saturno.</p><p class="nota">De 1 a 8 jugadores, con amigos o con bots</p>
      <a class="boton oro" href="naves.html" style="text-decoration:none">Jugar</a></div></article>
      <article class="p-juego">
      <img src="img/galope.webp" alt="Un caballo castaño y su jinete saltando un obstáculo ante la sierra nevada" width="800" height="500">
      <div><h2>A Galope</h2><p>Adopta un caballo de raza, cepíllalo, enséñale trucos, piérdete con él por la sierra y compite en saltos.</p><p class="nota">De 1 a 8 jugadores, cada uno con su caballo</p>
      <a class="boton oro" href="caballos.html" style="text-decoration:none">Jugar</a></div></article>
      <article class="p-juego">
      <img src="img/huevon.webp" alt="Un huevo de oro, tres huevones y su entrenador" width="800" height="500">
      <div><h2>Huevón</h2><p>Recorre España por autovía, captura 121 huevones a cajazos y gana las medallas de los presidentes. Tiene su propia historia.</p><p class="nota">De 1 a 9 jugadores, cada uno con su partida guardada</p>
      <a class="boton oro" href="huevon.html" style="text-decoration:none">Jugar</a></div></article><article class="p-juego">
      <img src="img/trescuerpos.webp" alt="Tres estrellas de colores hundiendo un tapete verde" width="800" height="500">
      <div><h2>Tres Cuerpos</h2><p>Dos estrellas se entienden; con tres, nadie sabe cómo acaba. Descubre por qué y prueba siete soluciones.</p><p class="nota">Para una persona, unos 10 minutos</p>
      <a class="boton oro" href="trescuerpos.html" style="text-decoration:none">Jugar</a></div></article></section>
    <form class="hoja p-codigo" data-form="unirse">
      <label for="codigo">¿Te han pasado un código?</label>
      <div class="fila"><input class="campo codigo crece" id="codigo" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false">
        <button class="boton">Unirme</button></div>
    </form>
  </main>`;
  document.getElementById('nombre').addEventListener('change', (e) => { const n = limpiarNombre(e.target.value); if (n) { nombre = n; poner(localStorage, 'sobremesa.nombre', n); } });
}

const barraGafe = () => `<button class="enlace" data-hacer="compartir" aria-label="Sala ${vista.codigo}. Invitar a amigos">Sala <strong>${vista.codigo}</strong></button>
      ${mandos()}<button class="enlace" data-hacer="salir" title="${vista.yo === vista.anfitrion ? 'Cerrar sala' : 'Salir'}">Salir</button>`;

// El 3D pesa: solo se descarga al entrar en una sala de «El Gafe».
function pantallaVagon() {
  if (espera) { espera.actualizar?.(vista); return; }
  let cancelado = false;
  app.innerHTML = '<main class="pagina centro"><div class="hoja"><h2>Subiendo al vagón</h2></div></main>';
  espera = { cerrar() { cancelado = true; } };
  import('./esperaui.js').then(({ PantallaEspera }) => {
    if (cancelado) return;
    espera = new PantallaEspera(app, { enviar: (a) => sesion?.enviar(a), barra: barraGafe() });
    espera.actualizar(vista);
  }).catch((e) => { console.error(e); espera = null; sin3D = true; pintar(); avisar('Este navegador no puede con el 3D.'); });
}
function pantallaGafe() {
  if (gafe) { gafe.actualizar?.(vista); return; }
  // Si estábamos en el vagón, primero llega a la estación.
  if (espera) {
    if (espera.partir && vista.partida.fase === 'intro' && !espera.sale) { espera.partir(vista.partida.quedan, () => { espera?.cerrar(); espera = null; if (vista?.partida) pintar(); }); return; }
    if (espera.sale && vista.partida.fase === 'intro') return;
    espera.cerrar();
    espera = null;
  }
  let cancelado = false;
  app.innerHTML = '<main class="gafe g-carga"><h2>Montando el barrio</h2></main>';
  gafe = { cerrar() { cancelado = true; } };
  import('./gafeui.js').then(({ PantallaGafe }) => new Promise((si) => { requestAnimationFrame(() => setTimeout(() => si(PantallaGafe), 30)); })).then((PantallaGafe) => {
    if (cancelado) return;
    gafe = new PantallaGafe(app, { enviar: (a) => sesion?.enviar(a), barra: barraGafe() });
    gafe.actualizar(vista);
  }).catch((e) => { console.error(e); gafe = null; avisar('No se ha podido cargar el 3D. Recarga la página.'); });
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
  const { max, min, nombre: titulo } = JUEGOS[v.juego];
  const lleno = v.jugadores.length >= max;
  const jefe = v.jugadores.find((j) => j.id === v.anfitrion)?.nombre ?? '';
  const detalle = (j) => [
    j.id === v.yo && 'tú', j.id === v.anfitrion && 'anfitrión', j.bot && 'bot',
    !j.presente && 'sin conexión', j.victorias && `${j.victorias} ${j.victorias === 1 ? 'victoria' : 'victorias'}`,
  ].filter(Boolean).join(', ');
  app.innerHTML = `<main class="pagina">
    <div class="saludo"><h1>${titulo}</h1>${mandos()}<button class="enlace" data-hacer="salir">${mando ? 'Cerrar sala' : 'Salir'}</button></div>
    <section class="hoja"><h2>Código de la sala</h2>
      <div class="gran-codigo">${v.codigo}</div>
      <button class="boton oro" data-hacer="compartir">Invitar a amigos</button>
      <p class="nota">${textoEstado() || (mando ? 'Deja esta página abierta: la partida vive en tu dispositivo.' : `Cuando ${esc(jefe)} empiece, entrarás en la mesa.`)}</p>
    </section>
    <section class="hoja"><h2>${v.jugadores.length} de ${max} jugadores</h2>
      <button class="boton" data-hacer="personaje">Cambiar mi personaje</button>
      <ul class="lista">${v.jugadores.map((j) => `<li><i class="g-cara" style="--c:${ROPA[j.aspecto?.ropa ?? 0]}"></i><span class="quien" data-habla="${j.id}">${esc(j.nombre)} <span class="nota">${detalle(j)}</span></span>
        ${mando && j.id !== v.yo ? `<button class="quitar" data-hacer="quitar" data-id="${j.id}" aria-label="Quitar a ${esc(j.nombre)}">Quitar</button>` : ''}</li>`).join('')}</ul>
      ${mando ? `<button class="boton" data-hacer="bot" ${lleno ? 'disabled' : ''}>Añadir un bot</button>` : ''}
    </section>
    ${v.juego === 'gafe' ? `<section class="hoja"><h2>Barrio</h2>
      <div class="mapas">${Object.entries(MAPAS).map(([k, m]) => `<button data-hacer="mapa" data-id="${k}" aria-pressed="${v.mapa === k}" ${mando ? '' : 'disabled'}><strong>${m.nombre}</strong><span>${m.lema}</span></button>`).join('')}</div>
      <h2>Misiones por persona</h2>
      <div class="mapas tres">${[3, 5, 10].map((n) => `<button data-hacer="porCabeza" data-id="${n}" aria-pressed="${v.porCabeza === n}" ${mando ? '' : 'disabled'}><strong>${n}</strong></button>`).join('')}</div></section>` : ''}
    ${mando ? `<section class="hoja">
      ${v.juego === 'gafe' ? '' : `<label class="casilla"><input type="checkbox" data-cambia="acumular" ${v.acumular ? 'checked' : ''}>
        <span><strong>Acumular +2 y +4</strong><span class="nota">Si tienes otro, lo echas y se suma para el siguiente.</span></span></label>`}
      <button class="boton oro" data-hacer="empezar" ${v.jugadores.length < min ? 'disabled' : ''}>Empezar partida</button>
      ${v.jugadores.length < min ? `<p class="nota">Hacen falta al menos ${min} jugadores. Invita a alguien o añade bots.</p>` : ''}</section>`
    : v.acumular ? '<p class="pronto">En esta partida se acumulan los +2 y +4.</p>' : ''}
  </main>`;
}

// Sitio de cada uno en la mesa: yo abajo y los demás alrededor, en el sentido del reloj.
// Devuelve x e y entre -1 y 1; el exponente los empuja hacia las esquinas.
function lugar(k, total) {
  const a = Math.PI / 2 + (2 * Math.PI * k) / total;
  const empuja = (n) => Math.sign(n) * Math.abs(n) ** 0.6;
  const r = (n) => Math.round(empuja(n) * 1000) / 1000;
  return [r(Math.abs(Math.cos(a)) < 1e-6 ? 0 : Math.cos(a)), r(Math.abs(Math.sin(a)) < 1e-6 ? 0 : Math.sin(a))];
}

// Las cartas que le quedan a un rival, boca abajo y abiertas en torno a su retrato.
function abanico(n) {
  const ver = Math.min(n, 16);
  const paso = Math.min(17, 168 / Math.max(ver - 1, 1));
  return Array.from({ length: ver }, (_, i) =>
    `<i style="--a:${((i - (ver - 1) / 2) * paso).toFixed(1)}deg"></i>`).join('') + `<b>${n}</b>`;
}

// Mi mano: en abanico y solapada, con más filas si no caben de forma cómoda.
function repartirEnFilas(n) {
  const estrecha = innerWidth <= 560;
  const ancho = !estrecha ? 104 : innerHeight <= 700 ? 72 : 86;
  const sitioLibre = Math.min(innerWidth, 980) - 54;
  const caben = Math.floor((sitioLibre - ancho) / (estrecha ? 34 : 44)) + 1;
  const filas = Math.max(1, Math.ceil(n / caben));
  const porFila = Math.ceil(n / filas);
  const paso = Math.min(ancho + 6, (sitioLibre - ancho) / Math.max(porFila - 1, 1));
  return { ancho, porFila, paso };
}
function miMano(cartas, dibujarCarta) {
  const { ancho, porFila, paso } = repartirEnFilas(cartas.length);
  let html = '';
  for (let f = 0; f < cartas.length; f += porFila) {
    const fila = cartas.slice(f, f + porFila);
    const giro = Math.min(3.5, 22 / fila.length);
    html += `<div class="fila-mano" style="--w:${ancho}px;--solape:${(paso - ancho).toFixed(1)}px">${fila.map((c, k) => {
      const d = k - (fila.length - 1) / 2;
      return dibujarCarta(c, f + k, `--r:${(d * giro).toFixed(1)}deg;--y:${(d * d * giro * 0.45).toFixed(1)}px`);
    }).join('')}</div>`;
  }
  return html;
}
const iniciales = (n) => n.split(/[\s.]+/).filter((x) => /^[\p{Lu}\p{N}]/u.test(x)).slice(0, 2).map((x) => x[0]).join('') || [...n][0].toUpperCase();
// Retraso negativo: así la cuenta atrás sigue donde iba aunque se redibuje la mesa.
const gastado = (fin, total) => `animation-duration:${total}ms;animation-delay:${Math.min(0, fin - Date.now() - total)}ms`;

function pantallaMesa() {
  const v = vista;
  const p = v.partida;
  const de = (id) => v.jugadores.find((j) => j.id === id);
  const mando = v.yo === v.anfitrion;
  const miTurno = p.turno === v.yo && !reparto;
  const cuantas = (id) => (reparto ? reparto.tiene[id] ?? 0 : p.cuantas[id]);
  const i = p.orden.indexOf(v.yo);
  const rivales = [...p.orden.slice(i + 1), ...p.orden.slice(0, Math.max(i, 0))];
  const mirando = i < 0;
  const total = p.orden.length + (mirando ? 1 : 0); // quien mira ocupa el hueco de abajo
  const publico = v.jugadores.filter((j) => !p.orden.includes(j.id) && j.presente && j.id !== v.yo);
  const conTurno = reparto || p.ganador ? null : p.turno;
  const [lx, ly] = conTurno && conTurno !== v.yo ? lugar(rivales.indexOf(conTurno) + 1, total) : [0, 1];
  const puedeRobar = miTurno && p.robada === null;

  let texto;
  if (p.ganador) texto = p.ganador === v.yo ? '¡Has ganado!' : `Gana ${esc(de(p.ganador).nombre)}`;
  else if (reparto) texto = 'Repartiendo';
  else if (!miTurno) texto = `Turno de ${esc(de(p.turno).nombre)}`;
  else if (p.pendiente) texto = p.jugables.length ? `Responde o roba ${p.pendiente}` : `Te toca robar ${p.pendiente}`;
  else if (p.robada !== null) texto = 'Puedes jugar la que has robado';
  else texto = p.jugables.length ? 'Te toca' : 'No tienes ninguna: roba';

  const botones = [
    miTurno && p.robada !== null ? '<button class="boton" data-hacer="pasar">Me la quedo</button>' : '',
    p.ganador && mando ? '<button class="boton" data-hacer="sala">Volver a la sala</button><button class="boton oro" data-hacer="empezar">Otra ronda</button>' : '',
  ].join('');
  const orden = [...p.mano].sort((a, b) =>
    (a.color ? COLORES.indexOf(a.color) : 9) - (b.color ? COLORES.indexOf(b.color) : 9) || a.valor.localeCompare(b.valor));
  const subida = document.querySelector('.mano')?.scrollTop ?? 0;

  app.innerHTML = `<main class="mesa ${reparto ? 'repartiendo' : ''}">
    <div class="barra"><button class="enlace" data-hacer="compartir" aria-label="Sala ${v.codigo}. Invitar a amigos">Sala <strong>${v.codigo}</strong></button>${textoEstado()}
      ${mandos()}<button class="enlace" data-hacer="salir">Salir</button></div>
    <div class="ronda ${rivales.length > 3 ? 'muchos' : ''}">
      <div class="tapete">${conTurno ? `<div class="luz" style="left:${50 + lx * 50}%;top:${50 + ly * 50}%"></div>` : ''}</div>
      <svg class="sentido ${p.sentido < 0 ? 'reves' : ''}" viewBox="0 0 200 200" role="img" aria-label="Sentido: ${p.sentido < 0 ? 'contrario al reloj' : 'del reloj'}" style="animation-delay:-${Date.now() % 12000}ms">
        <path d="M22 72A83 83 0 0 1 172 58M178 128A83 83 0 0 1 28 142"/><path class="punta" d="M182 72 160 66 178 46ZM18 128 40 134 22 154Z"/></svg>
      <div class="centro-mesa">
        <div class="montones">
          <button class="carta dorso" data-hacer="robar" ${puedeRobar ? '' : 'disabled'} aria-label="Robar${p.pendiente ? ` ${p.pendiente}` : ''}">
            ${DORSO}${puedeRobar ? `<span class="robar">Robar${p.pendiente ? ` ${p.pendiente}` : ''}</span>` : ''}</button>
          ${reparto ? '<div class="carta hueco"></div>' : carta(p.mesa, 'arriba')}
        </div>
        <div class="palo">${reparto ? '' : `${joya(p.color, 30)}${COLOR[p.color]}`}</div>
        <p class="suceso" aria-live="polite">${reparto ? 'Barajando y repartiendo' : esc(p.suceso)}</p>
      </div>
      <ul class="asientos" aria-label="Rivales">${rivales.map(de).map((j, k) => {
        const [x, y] = lugar(k + 1, total);
        const toca = conTurno === j.id;
        const globo = p.ganador === j.id ? 'Gana' : reparto || p.ganador ? '' : p.avisos[j.id] ? '¡UNO!' : p.sinAvisar[j.id] ? '¿UNO?' : '';
        return `<li data-sitio="${j.id}" class="asiento ${toca ? 'turno' : ''} ${j.presente ? '' : 'ausente'} ${cuantas(j.id) === 1 && !reparto ? 'una' : ''}" ${toca ? 'aria-current="true"' : ''}
          style="left:${50 + x * 50}%;top:${50 + y * 50}%;transform:translate(${-50 - x * 50}%,${-50 - y * 50}%)">
          <div class="figura" data-habla="${j.id}" style="--tono:color-mix(in srgb, ${ROPA[j.aspecto?.ropa ?? 0]} 72%, #000)">
            <div class="abanico" role="img" aria-label="${cuantas(j.id)} cartas">${abanico(cuantas(j.id))}</div>
            <span class="cara" aria-hidden="true">${esc(iniciales(j.nombre))}</span>
            ${toca && finTurno ? `<svg class="tiempo" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" pathLength="100" style="${gastado(finTurno, TIEMPO_TURNO)}"/></svg>` : ''}</div>
          <span class="nombre">${esc(j.nombre)}${j.presente ? '' : ' (sin conexión)'}</span>
          ${globo ? `<span class="globo">${globo}</span>` : ''}</li>`;
      }).join('')}</ul>
    </div>
    <section class="mio ${miTurno ? 'turno' : ''}" aria-label="Tu mano">
      ${miTurno && finTurno ? `<div class="barra-tiempo" style="${gastado(finTurno, TIEMPO_TURNO)}"></div>` : ''}
      <div class="orden"><p>${texto} <span class="nota" id="reloj"></span></p><div class="fila">${botones}</div></div>
      ${mirando ? `<p class="pronto"><strong>Estás mirando.</strong> ${p.ganador ? 'Entras en cuanto empiece la próxima ronda.' : 'Juegas en la próxima ronda.'}</p>` : ''}
      ${publico.length ? `<p class="pronto">${publico.length === 1 ? 'Mira' : 'Miran'}: ${publico.map((j) => esc(j.nombre)).join(', ')}</p>` : ''}
      ${p.ganador && !mando && !mirando ? '<p class="pronto">El anfitrión puede empezar otra ronda.</p>' : ''}
      <div class="mano ${miTurno ? 'toca' : ''}">${miMano(orden, (c, k, estilo) => `<button style="${estilo}" class="carta ${(reparto && k >= (reparto.tiene[v.yo] ?? 0)) || enCamino.has(c.id) ? 'falta' : ''} ${recientes.has(c.id) ? 'nueva' : ''}" data-hacer="jugar" data-carta="${c.id}"
        ${p.jugables.includes(c.id) && !reparto ? '' : 'disabled'} aria-label="${nombreCarta(c)}">${dibujar(c)}</button>`)}
        ${p.sinAvisar[v.yo] && !p.ganador ? `<button class="uno" data-hacer="uno"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" pathLength="100" style="${gastado(finUno, TIEMPO_UNO)}"/></svg>¡UNO!</button>` : ''}</div>
    </section></main>`;
  document.querySelector('.mano').scrollTop = subida;
  // Al cambiar el sentido, las flechas dan un latigazo hacia el lado nuevo.
  if (sentidoAnterior && sentidoAnterior !== p.sentido && !quieto()) {
    document.querySelector('.sentido path').parentNode.animate([
      { opacity: 1, strokeWidth: 9, filter: 'drop-shadow(0 0 10px #ffe19a)' }, { opacity: 0.8, strokeWidth: 4, filter: 'none' }], 1400);
  }
  sentidoAnterior = p.sentido;
  // La luz viaja de un sitio a otro al cambiar el turno.
  const luz = document.querySelector('.luz');
  if (luz) {
    const aqui = { left: luz.style.left, top: luz.style.top };
    if (luzAnterior && luzAnterior.left + luzAnterior.top !== aqui.left + aqui.top && !quieto()) {
      luz.animate([luzAnterior, aqui], { duration: 450, easing: 'cubic-bezier(.3,.7,.3,1)' });
    }
    luzAnterior = aqui;
  } else luzAnterior = null;
  pintarReloj();
}

let tictac = 0;
function pintarReloj() {
  const r = document.getElementById('reloj');
  if (!r) return;
  const s = Math.ceil((finTurno - Date.now()) / 1000);
  r.textContent = finTurno && !reparto && s >= 0 ? `${s} s` : '';
  r.classList.toggle('prisa', s <= 5);
  if (vista?.partida?.turno === vista?.yo && finTurno && !reparto && s <= 5 && s > 0 && s !== tictac) tocar('prisa');
  tictac = s;
}
setInterval(pintarReloj, 500);

let ultima = '';
function pintar() {
  document.title = vista?.partida?.turno === vista?.yo && vista?.partida && !reparto ? '¡Te toca! Sobremesa' : 'Sobremesa: minijuegos con amigos';
  const foco = document.activeElement?.dataset ?? {};
  let pantalla;
  const enGafe = vista?.partida?.tipo === 'gafe';
  const enVagon = vista?.juego === 'gafe' && !vista.partida && !!sesion && !sin3D;
  if (!enGafe && gafe) { gafe.cerrar(); gafe = null; }
  if (!enGafe && !enVagon && espera) { espera.cerrar(); espera = null; }
  document.body.classList.toggle('jugando-gafe', enGafe || enVagon);
  if (codigo && !sesion) { pantalla = 'alta'; pantallaAlta(); }
  else if (!sesion) { pantalla = 'menu'; pantallaMenu(); }
  else if (!vista) { pantalla = 'espera'; pantallaEspera(); }
  else if (enGafe) { pantalla = 'gafe'; pantallaGafe(); }
  else if (enVagon) { pantalla = 'vagon'; pantallaVagon(); }
  else if (vista.partida) { pantalla = 'mesa'; pantallaMesa(); }
  else { pantalla = 'sala'; pantallaSala(); }
  if (pantalla !== 'gafe') ambientar(!!nombre && pantalla !== 'alta', { mesa: 'cartas', vagon: 'vagon' }[pantalla]);
  if (pantalla !== ultima) { scrollTo(0, 0); ultima = pantalla; }
  else if (foco.hacer) {
    const s = `[data-hacer="${foco.hacer}"]${foco.carta ? `[data-carta="${foco.carta}"]` : ''}${foco.id ? `[data-id="${foco.id}"]` : ''}`;
    app.querySelector(s)?.focus({ preventScroll: true });
  }
  colocar();
}

// --- Entrar y salir de salas ---
const sitio = (id) => (id === vista.yo ? document.querySelector('.mano') : document.querySelector(`[data-sitio="${id}"] .abanico`));
const mazoEn = () => caja(document.querySelector('.dorso'));

function empezarReparto(v) {
  reparto = { ronda: v.ronda, tiene: {} };
  pintar();
  enCamino.clear();
  recientes.clear();
  sentidoAnterior = 0;
  tocar('barajar');
  tocar('barajar', 520);
  const mio = reparto;
  repartir({
    jugadores: v.partida.orden,
    cartas: CARTAS_INICIALES,
    mazo: mazoEn,
    destino: (id, n) => caja(id === vista.yo ? document.querySelectorAll('.mano .carta')[n] : sitio(id)),
    alRecibir(id, n) {
      if (reparto !== mio) return;
      mio.tiene[id] = Math.max(n, mio.tiene[id] ?? 0);
      if (!quieto()) tocar('repartir');
      if (id === vista.yo) {
        const c = document.querySelectorAll('.mano .carta')[n - 1];
        c?.classList.remove('falta');
        c?.animate([{ transform: 'rotateY(90deg)' }, { transform: 'rotateY(0)' }], 200);
      } else { const s = sitio(id); if (s) s.innerHTML = abanico(n); }
    },
    alAcabar() {
      if (reparto !== mio) return;
      reparto = null;
      const m = mazoEn();
      pintar();
      volar({ de: m, a: caja(ocultar('.arriba')), carta: vista.partida.mesa, ms: 520, giro: 0, voltea: true, alLlegar: mostrar });
      tocar('carta', 350);
      if (vista.partida.turno === vista.yo) avisarTurno(500);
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

function avisarTurno(espera = 0) {
  tocar('turno', espera);
  vibrar(90);
}
const SUENA = { salta: 'salta', gira: 'gira', '+2': 'fichas', '+4': 'fichas', color: 'color' };

// Lo que se oye. Va aparte de las animaciones para que avise aunque la pestaña esté oculta.
function sonarCambios(antes) {
  const p = vista.partida;
  if (p.mesa.id !== antes.mesa.id) {
    tocar('carta', 330);
    if (SUENA[p.mesa.valor]) tocar(SUENA[p.mesa.valor], 400);
  }
  const suma = (x) => Object.values(x.cuantas).reduce((a, b) => a + b, 0);
  const robadas = suma(p) - suma(antes) + (p.mesa.id !== antes.mesa.id ? 1 : 0);
  for (let k = 0; k < Math.min(robadas, 8); k++) tocar('robar', 120 + k * 110);
  if (p.orden.some((id) => p.avisos[id] && !antes.avisos[id])) tocar('uno');
  if (p.sinAvisar[vista.yo] && !antes.sinAvisar[vista.yo]) vibrar([120, 60, 120]);
  if (/ no dice «¡Uno!»/.test(p.suceso) && p.suceso !== antes.suceso) {
    tocar('multa');
    if (antes.sinAvisar[vista.yo] && !p.sinAvisar[vista.yo]) vibrar(300);
  }
  if (p.ganador && !antes.ganador) {
    tocar(p.ganador === vista.yo ? 'gana' : 'fin', 450);
    if (p.ganador === vista.yo) vibrar([100, 60, 100, 60, 250]);
  } else if (p.turno === vista.yo && (antes.turno !== vista.yo || p.jugada !== antes.jugada)) avisarTurno(480);
}

// Compara la mesa de antes con la de ahora y anima lo que ha pasado.
function animarCambios(antes, origen) {
  const p = vista.partida;
  if (p.mesa.id !== antes.mesa.id) {
    volar({ de: origen ?? caja(sitio(antes.turno)), a: caja(ocultar('.arriba')), carta: p.mesa, ms: origen ? 380 : 520, giro: origen ? origen.g : 120, voltea: !origen, alLlegar: mostrar });
  }
  for (const id of p.orden) {
    const jugada = p.mesa.id !== antes.mesa.id && id === antes.turno ? 1 : 0;
    const nuevas = p.cuantas[id] - antes.cuantas[id] + jugada;
    if (id === vista.yo) {
      const tenia = new Set(antes.mano.map((c) => c.id));
      const llegan = p.mano.filter((c) => !tenia.has(c.id));
      if (llegan.length && !quieto()) {
        llegan.forEach((c) => {
          enCamino.add(c.id);
          document.querySelector(`.mano [data-carta="${c.id}"]`)?.classList.add('falta');
        });
        llegan.forEach((c, k) => volar({
          de: mazoEn(), a: caja(document.querySelector(`.mano [data-carta="${c.id}"]`)), carta: c, ms: 620, espera: k * 170, giro: 0, voltea: true,
          alLlegar() {
            enCamino.delete(c.id);
            recientes.add(c.id);
            const el = document.querySelector(`.mano [data-carta="${c.id}"]`);
            el?.classList.remove('falta');
            el?.classList.add('nueva');
            setTimeout(() => {
              recientes.delete(c.id);
              document.querySelector(`.mano [data-carta="${c.id}"]`)?.classList.remove('nueva');
            }, 2600);
          },
        }));
      }
    } else {
      for (let k = 0; k < Math.min(nuevas, 8); k++) volar({ de: mazoEn(), a: caja(sitio(id)), espera: 120 + k * 130 });
    }
    if (nuevas > 1) flotar(`+${nuevas}`, caja(id === vista.yo ? document.querySelector('.fila-mano') : sitio(id)), 300);
    if (p.avisos[id] && !antes.avisos[id]) cartel('¡Uno!');
  }
  if (/ no dice «¡Uno!»/.test(p.suceso) && p.suceso !== antes.suceso) cartel('¡A chupar 4!', 'rojo');
  if (p.ganador && !antes.ganador) { lluvia(); cartel(p.ganador === vista.yo ? '¡Has ganado!' : '¡Se acabó!'); }
}

function alVer(v) {
  const antes = vista;
  const jugada = v.partida?.mesa && document.querySelector(`.mano [data-carta="${v.partida.mesa.id}"]`);
  const origen = jugada ? caja(jugada) : null;
  vista = v;
  soyYo(v.yo);
  finTurno = v.quedan ? Date.now() + v.quedan : 0;
  finUno = Date.now() + (v.uno?.[v.yo] ?? 0);
  if (dialogo.open && v.partida?.turno !== v.yo) dialogo.close();
  if (v.partida?.tipo === 'gafe') return pintar();
  if (reparto && (!v.partida || v.ronda !== reparto.ronda || v.partida.jugada > 0)) { reparto = null; limpiar(); enCamino.clear(); }
  if (v.partida && v.reparto > 1500 && antes?.ronda !== v.ronda) return empezarReparto(v);
  pintar();
  if (v.partida && antes?.partida && antes.ronda === v.ronda && !reparto) {
    animarCambios(antes.partida, origen);
    sonarCambios(antes.partida);
  }
  if (!v.partida && antes && v.jugadores.length > antes.jugadores.length) tocar('entra');
}
function alEstado(e) {
  if (e === estado) return;
  estado = e;
  if (vista) pintar();
}
function volverAlMenu() {
  cerrarChat();
  sesion = null; vista = null; codigo = ''; estado = ''; reparto = null; limpiar(); enCamino.clear(); sentidoAnterior = 0;
  if (dialogo.open) dialogo.close();
  history.replaceState(null, '', location.pathname + location.search);
  pintar();
}
function abrirSala(anfitrion) {
  if (!globalThis.Peer) return avisar('No se ha cargado la conexión. Recarga la página.');
  history.replaceState(null, '', `#sala=${codigo}`);
  const datos = { codigo, juego: juegoNuevo, token, aspecto, nombre, alVer, alEstado, alHablar: recibirMensaje, alCharla: ponerCharla,
    alMundo: (m) => (vista?.partida ? gafe : espera)?.mundo?.(m),
    alFuera: (motivo) => { volverAlMenu(); avisar(motivo); } };
  vista = null;
  sesion = anfitrion ? serAnfitrion(datos) : serInvitado(datos);
  pintar();
}

async function compartir() {
  const url = `${location.origin}${location.pathname}#sala=${vista.codigo}`;
  const tactil = matchMedia('(pointer: coarse)').matches;
  if (navigator.share && tactil) {
    try { await navigator.share({ title: 'Sobremesa', text: `Vente a jugar a ${JUEGOS[vista.juego].nombre}. Sala ${vista.codigo}`, url }); return; }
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

// Hace falta un nombre para crear una sala o entrar en ella.
function guardarNombre() {
  const c = document.getElementById('nombre');
  const n = limpiarNombre(c?.value ?? nombre);
  if (!n) { avisar('Primero, dinos cómo te llamas.'); c?.focus(); return false; }
  nombre = n;
  poner(localStorage, 'sobremesa.nombre', n);
  return true;
}

app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-hacer]');
  if (!b || b.disabled) return;
  const hacer = b.dataset.hacer;
  if (hacer === 'chat') abrirChat();
  else if (hacer === 'personaje') {
    abrirEditor(aspecto, (a) => {
      aspecto = a;
      poner(localStorage, 'sobremesa.aspecto', JSON.stringify(a));
      sesion?.enviar({ tipo: 'aspecto', valor: a });
    });
  }
  else if (hacer === 'musica' || hacer === 'efectos') {
    // Solo se cambia el botón, para no borrar lo que se esté escribiendo.
    alternar(hacer);
    b.outerHTML = interruptor(hacer);
    app.querySelector(`[data-hacer="${hacer}"]`).focus({ preventScroll: true });
  } else if (hacer === 'crear') {
    if (!guardarNombre()) return;
    juegoNuevo = b.dataset.juego; codigo = nuevoCodigo(); abrirSala(true); }
  else if (hacer === 'compartir') compartir();
  else if (hacer === 'salir') {
    const pregunta = vista && vista.yo === vista.anfitrion
      ? '¿Cerrar la sala? Se acabará para todos.' : '¿Salir de la partida?';
    if (vista && (vista.partida || vista.yo === vista.anfitrion) && !confirm(pregunta)) return;
    sesion?.salir();
    volverAlMenu();
  } else if (hacer === 'mapa') sesion.enviar({ tipo: 'mapa', valor: b.dataset.id });
  else if (hacer === 'porCabeza') sesion.enviar({ tipo: 'porCabeza', valor: Number(b.dataset.id) });
  else if (hacer === 'quitar') sesion.enviar({ tipo: 'quitar', id: b.dataset.id });
  else if (hacer === 'jugar') {
    const id = Number(b.dataset.carta);
    if (vista.partida.mano.find((c) => c.id === id).color) sesion.enviar({ tipo: 'jugar', carta: id });
    else elegirColor(id);
  } else sesion.enviar({ tipo: hacer });
});
// «¡Uno!» responde al tocar, sin esperar a levantar el dedo: la mesa puede redibujarse en medio.
app.addEventListener('pointerdown', (e) => {
  if (e.target.closest('[data-hacer="uno"]')) sesion?.enviar({ tipo: 'uno' });
});
app.addEventListener('change', (e) => {
  if (e.target.dataset.cambia === 'acumular') sesion.enviar({ tipo: 'acumular', valor: e.target.checked });
});
app.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.target.dataset.form === 'alta') {
    if (guardarNombre() && codigo) abrirSala(false);
  } else {
    if (!guardarNombre()) return;
    codigo = limpiarCodigo(document.getElementById('codigo').value);
    if (codigo.length === 5) abrirSala(false);
    else { codigo = ''; avisar('El código tiene 5 letras.'); }
  }
});
let relojMedida;
addEventListener('resize', () => {
  clearTimeout(relojMedida);
  relojMedida = setTimeout(() => { if (vista?.partida && !reparto) pintar(); }, 150);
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
conectarChat({
  enviar: (texto) => sesion?.enviar({ tipo: 'chat', texto }),
  alLeer() { const b = app.querySelector('[data-hacer="chat"]'); if (b) b.outerHTML = botonChat(); },
});
animarFondo();
arrancar();
