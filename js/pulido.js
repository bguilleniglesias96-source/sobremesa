// Acabado de cámara para aparatos con fuerza: sombra de contacto, resplandor de las luces y viñeta.
import * as T from '../vendor/three.min.js';

const VERT = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const AO = `
uniform sampler2D prof; uniform mat4 inv; uniform mat4 proy; uniform vec2 paso; varying vec2 u;
vec3 pos(vec2 q){ vec4 p = inv * vec4(vec3(q, texture2D(prof, q).x) * 2. - 1., 1.); return p.xyz / p.w; }
void main(){
  vec3 p = pos(u);
  if (p.z < -90.) { gl_FragColor = vec4(1.); return; }
  vec3 r = pos(u + vec2(paso.x, 0.)), l = pos(u - vec2(paso.x, 0.)), a = pos(u + vec2(0., paso.y)), b = pos(u - vec2(0., paso.y));
  vec3 dx = abs(r.z - p.z) < abs(p.z - l.z) ? r - p : p - l;
  vec3 dy = abs(a.z - p.z) < abs(p.z - b.z) ? a - p : p - b;
  vec3 n = normalize(cross(dx, dy));
  float giro = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832;
  float o = 0.;
  for (int k = 0; k < 14; k++) {
    float f = (float(k) + .5) / 14.;
    float g = giro + float(k) * 2.39996;
    vec2 d = vec2(cos(g), sin(g)) * f * .85 * proy[1][1] * .5 / -p.z;
    vec3 v = pos(u + d * vec2(paso.x / paso.y, 1.)) - p;
    float q = length(v);
    o += max(0., dot(n, v / (q + .0001)) - .12) * smoothstep(1.5, .1, q);
  }
  gl_FragColor = vec4(vec3(clamp(1. - o / 14. * 2.3, 0., 1.)), 1.);
}`;
const SUAVE = `
uniform sampler2D t; uniform vec2 paso; varying vec2 u;
void main(){ float s = 0.; for (int x = -2; x < 2; x++) for (int y = -2; y < 2; y++) s += texture2D(t, u + (vec2(float(x), float(y)) + .5) * paso).r; gl_FragColor = vec4(vec3(s / 16.), 1.); }`;
const FIN = `
uniform sampler2D color; uniform sampler2D ao; uniform sampler2D prof; uniform mat4 proy; uniform float foco; uniform float grano; varying vec2 u;
vec3 brilla(float n){ vec3 c = textureLod(color, u, n).rgb; return max(c - .95, 0.); }
void main(){
  // lo lejano se desenfoca, como en una foto
  float dist = proy[3][2] / (texture2D(prof, u).x * 2. - 1. + proy[2][2]);
  float lod = foco > 0. ? 1.7 * smoothstep(9., 34., dist - foco) : 0.;
  vec3 c = textureLod(color, u, lod).rgb;
  float o = texture2D(ao, u).r;
  c *= mix(vec3(o), vec3(1.), .12) * mix(vec3(.93, .95, 1.06), vec3(1.), o);
  c += (brilla(2.5) + brilla(3.5) + brilla(4.5) + brilla(5.5)) * .11;
  float g = dot(c, vec3(.299, .587, .114));
  c = mix(vec3(g), c, .97);
  c *= mix(vec3(.95, .985, 1.05), vec3(1.035, 1.005, .955), smoothstep(.05, .9, g)); // sombras frías, luces cálidas
  vec2 d = u - .5; c *= 1. - dot(d, d) * .34;
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy + grano, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .022;
}`;

export class Pulido {
  constructor(r) {
    this.r = r;
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.esc = new T.Scene();
    this.lienzo = new T.Mesh(new T.PlaneGeometry(2, 2));
    this.lienzo.frustumCulled = false;
    this.esc.add(this.lienzo);
    const mat = (fragmentShader, uniforms, toneMapped = false) => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped });
    const v = () => ({ value: new T.Vector2() });
    this.mAO = mat(AO, { prof: { value: null }, inv: { value: null }, proy: { value: null }, paso: v() });
    this.mSuave = mat(SUAVE, { t: { value: null }, paso: v() });
    this.mFin = mat(FIN, { color: { value: null }, ao: { value: null }, prof: { value: null }, proy: { value: null }, foco: { value: 0 }, grano: { value: 0 } }, true);
  }
  medir(w, h) {
    if (this.w === w && this.h === h) return;
    this.soltar();
    this.w = w;
    this.h = h;
    this.color = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, depthTexture: new T.DepthTexture(w, h) });
    const a = Math.ceil(w / 2), b = Math.ceil(h / 2);
    this.a1 = new T.WebGLRenderTarget(a, b);
    this.a2 = new T.WebGLRenderTarget(a, b);
    this.mAO.uniforms.paso.value.set(1 / a, 1 / b);
    this.mSuave.uniforms.paso.value.set(1 / a, 1 / b);
  }
  pasar(m, destino) { this.lienzo.material = m; this.r.setRenderTarget(destino); this.r.render(this.esc, this.cam); }
  render(escena, camara, foco = 0) {
    const { r } = this;
    const t = r.getDrawingBufferSize(new T.Vector2());
    this.medir(t.x, t.y);
    r.setRenderTarget(this.color);
    r.render(escena, camara);
    Object.assign(this.mAO.uniforms.inv, { value: camara.projectionMatrixInverse });
    this.mAO.uniforms.proy.value = camara.projectionMatrix;
    this.mAO.uniforms.prof.value = this.color.depthTexture;
    const sombras = r.shadowMap.autoUpdate;
    r.shadowMap.autoUpdate = false;
    this.pasar(this.mAO, this.a1);
    this.mSuave.uniforms.t.value = this.a1.texture;
    this.pasar(this.mSuave, this.a2);
    this.mFin.uniforms.color.value = this.color.texture;
    this.mFin.uniforms.ao.value = this.a2.texture;
    this.mFin.uniforms.prof.value = this.color.depthTexture;
    this.mFin.uniforms.proy.value = camara.projectionMatrix;
    this.mFin.uniforms.foco.value = foco;
    this.mFin.uniforms.grano.value = (this.mFin.uniforms.grano.value + 7.3) % 97;
    this.pasar(this.mFin, null);
    r.shadowMap.autoUpdate = sombras;
  }
  soltar() { this.color?.depthTexture?.dispose(); this.color?.dispose(); this.a1?.dispose(); this.a2?.dispose(); this.w = 0; }
}
