// Mármol vivo: las vetas ondulan y por ellas corren descargas doradas.
// Si no hay WebGL 2, o se ha pedido menos movimiento, queda la imagen fija del CSS.
const VERTICE = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;

const FRAGMENTO = `#version 300 es
precision highp float;
uniform sampler2D marmol; uniform vec2 tam; uniform float t; out vec4 color;
float azar(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(azar(i), azar(i + vec2(1, 0)), f.x), mix(azar(i + vec2(0, 1)), azar(i + vec2(1, 1)), f.x), f.y);
}
float veta(vec3 c) { return smoothstep(.015, .2, c.r - c.b); }
void main() {
  vec2 uv = gl_FragCoord.xy / tam; uv.y = 1. - uv.y;
  float r = tam.x / tam.y; // la imagen es cuadrada: se recorta como «cover»
  uv = (uv - .5) * (r > 1. ? vec2(1., 1. / r) : vec2(r, 1.)) * .94 + .5;

  // dos pulsos que viajan por las vetas en sentidos distintos
  float campo = ruido(uv * 3.2) * 9.;
  float a = pow(.5 + .5 * sin(campo + uv.x * 9. + uv.y * 4. - t * 2.3), 6.);
  float b = pow(.5 + .5 * sin(campo * 1.3 - uv.y * 11. + uv.x * 3. - t * 1.7 + 2.), 9.);
  float pulso = a + b;

  // ondulación lenta y temblor eléctrico allí donde pasa el pulso
  vec2 onda = vec2(sin(uv.y * 8. + t * .55) + sin(uv.y * 17. - uv.x * 6. - t * .8) * .5,
                   sin(uv.x * 9. - t * .47) + sin(uv.x * 15. + uv.y * 7. + t * .7) * .5) * .0115;
  vec2 temblor = (vec2(ruido(uv * 48. + t * 5.), ruido(uv * 48. - t * 4.4 + 9.)) - .5) * .017 * min(pulso, 1.);
  vec2 q = uv + onda + temblor;

  vec3 base = texture(marmol, q).rgb;
  float nucleo = veta(base);
  // arcos finos que se despegan de la veta y vuelven
  vec2 salto = (vec2(ruido(uv * 26. - t * 2.6 + 4.), ruido(uv * 26. + t * 2.9 + 17.)) - .5) * .05;
  float arco = veta(texture(marmol, q + salto).rgb) * smoothstep(.35, 1., pulso);
  float halo = veta(textureLod(marmol, q, 3.2).rgb * 1.5) * .55 + veta(textureLod(marmol, q, 5.).rgb * 2.4) * .3;
  vec3 c = base * (.85 + .25 * sin(t * .6 + campo));
  c += nucleo * pulso * vec3(1., .86, .55) * 1.5;
  c += arco * vec3(1., .8, .45) * .75;
  c += halo * pulso * vec3(.95, .6, .2) * 1.05;
  color = vec4(c, 1.);
}`;

export function animarFondo() {
  const menos = matchMedia('(prefers-reduced-motion: reduce)');
  if (menos.matches) return;
  const lienzo = document.createElement('canvas');
  lienzo.id = 'fondo';
  lienzo.setAttribute('aria-hidden', 'true');
  const gl = lienzo.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;

  const compilar = (tipo, codigo) => {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, codigo);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VERTICE));
  gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, FRAGMENTO));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const uT = gl.getUniformLocation(prog, 't');
  const uTam = gl.getUniformLocation(prog, 'tam');

  const medir = () => {
    // Basta con esta resolución: el fondo es suave y así gasta poca batería.
    const e = Math.min(1, 1100 / Math.max(innerWidth, innerHeight));
    lienzo.width = Math.round(innerWidth * e);
    lienzo.height = Math.round(innerHeight * e);
    gl.viewport(0, 0, lienzo.width, lienzo.height);
    gl.uniform2f(uTam, lienzo.width, lienzo.height);
  };

  const img = new Image();
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    medir();
    addEventListener('resize', medir);
    document.body.prepend(lienzo);
    let ultimo = 0;
    let parado = false;
    let previo = 0;
    let lentos = 0;
    const cuadro = (ms) => {
      if (parado) return;
      requestAnimationFrame(cuadro); // se detiene solo con la pestaña oculta
      // Si el aparato no puede con ello de forma sostenida, mejor fijo que a tirones.
      const salto = ms - previo;
      previo = ms;
      if (salto < 1000) lentos = salto > 70 ? lentos + 1 : Math.max(0, lentos - 0.5);
      if (lentos > 40) return parar();
      if (ms - ultimo < 30 || document.body.classList.contains('jugando-gafe')) { previo = ms; return; }
      ultimo = ms;
      gl.uniform1f(uT, (ms / 1000) % 3600);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const parar = () => { parado = true; lienzo.remove(); };
    lienzo.addEventListener('webglcontextlost', parar);
    menos.addEventListener('change', parar);
    requestAnimationFrame(cuadro);
  };
  img.src = 'img/marmol.webp';
}
