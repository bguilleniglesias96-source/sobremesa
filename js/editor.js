// Editor de personaje. Se abre desde la portada y desde la sala.
import { TALLAS, ESTILOS, EXTRAS, PANTALON, PEINADOS, PELO, PIEL, ROPA, aspectoAlAzar, limpiarAspecto } from './personaje.js';

const COLORES = [['piel', 'Piel', PIEL], ['pelo', 'Color de pelo', PELO], ['ropa', 'Ropa', ROPA], ['pantalon', 'Pantalón o zapatos', PANTALON]];
const LISTAS = [['cuerpo', 'Cuerpo', ['Hombre', 'Mujer']], ['estilo', 'Estilo', ESTILOS], ['peinado', 'Peinado', PEINADOS], ['extra', 'Detalle', EXTRAS], ['talla', 'Complexión', TALLAS]];

export function abrirEditor(aspecto, alGuardar) {
  let a = limpiarAspecto(aspecto);
  let escena = null;
  const d = document.createElement('dialog');
  d.className = 'editor';
  d.setAttribute('aria-labelledby', 't-editor');
  const grupo = ([k, t, l], color) => `<fieldset><legend>${t}</legend><div class="${color ? 'e-colores' : 'e-lista'}">${l.map((v, i) =>
    `<button type="button" data-k="${k}" data-v="${i}" ${color ? `style="--c:${v}" aria-label="${t} ${i + 1}"` : ''}>${color ? '' : v}</button>`).join('')}</div></fieldset>`;
  d.innerHTML = `<div class="e-vista" aria-hidden="true"></div>
    <div class="e-mandos"><h2 id="t-editor">Tu personaje</h2>
      ${grupo(LISTAS[0])}${grupo(COLORES[0], true)}${grupo(LISTAS[2])}${COLORES.slice(1).map((g) => grupo(g, true)).join('')}${grupo(LISTAS[1])}${grupo(LISTAS[3])}${grupo(LISTAS[4])}</div>
    <div class="e-pie"><button type="button" class="boton" data-azar>Al azar</button><button type="button" class="boton oro" data-listo>Guardar</button></div>`;
  document.body.append(d);
  const pintar = () => {
    d.querySelectorAll('[data-k]').forEach((b) => b.setAttribute('aria-pressed', a[b.dataset.k] === Number(b.dataset.v)));
    escena?.poner(a);
  };
  d.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.k) {
      const cuerpo = b.dataset.k === 'cuerpo' && a.cuerpo !== Number(b.dataset.v);
      a = { ...a, [b.dataset.k]: Number(b.dataset.v) };
      // Al cambiar de cuerpo se propone un peinado habitual; luego vale cualquiera.
      if (cuerpo) a.peinado = a.cuerpo ? 3 : 0;
      pintar();
    } else if ('azar' in b.dataset) { a = aspectoAlAzar(); pintar(); }
    else if ('listo' in b.dataset) { alGuardar(a); d.close(); }
  };
  d.onclose = () => { escena?.cerrar(); escena = null; d.remove(); };
  d.showModal();
  pintar();
  import('./gafe3d.js').then(({ Escaparate }) => {
    if (!d.open) return;
    escena = new Escaparate(d.querySelector('.e-vista'));
    pintar();
  }).catch(() => { d.querySelector('.e-vista').textContent = 'No se puede mostrar en 3D, pero tus cambios se guardan.'; });
}
