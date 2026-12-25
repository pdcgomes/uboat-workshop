// Foam of breaking crests on a fine map that follows the boat (after Crest, SIGGRAPH 2017: foam is born where the Jacobian of the horizontal displacement shows the surface squashed or folded, kept in a map that stays fixed on the water, faded over time, and turned into white by a threshold in the sea shader).
// The wave tiles keep such foam each for itself, at 3.3 m texels on the storm's long swell. Here the three tiles are summed first, at 0.5 m: a long crest breaks where the short seas riding on it pinch it further, so its front is ragged and its own.
// All of it is in SEA coordinates (world xz + uScroll, both components): the map does not know which way the boat heads.
import * as THREE from '../vendor/three.module.min.js';
import { OCEAN_GLSL } from './ocean.js';

const N = 256, SIZE = 128, TX = SIZE / N;
const FS = `precision highp float; precision highp sampler2D; out vec4 o; ${OCEAN_GLSL} uniform sampler2D prev; uniform vec4 box, was; uniform float dt, foamAt, keep; uniform vec2 adv;
vec3 D(vec2 q){ return textureLod(uDisp[0],q/uPatch.x,0.).xyz+textureLod(uDisp[1],q/uPatch.y,0.).xyz+textureLod(uDisp[2],q/uPatch.z,0.).xyz*.6; }
float old(vec2 q){ vec2 u=(q-was.xy)/was.z+.5; vec2 e=smoothstep(vec2(0.),vec2(.02),u)*smoothstep(vec2(1.),vec2(.98),u); return texture(prev,u).r*e.x*e.y; }
void main(){ vec2 q=box.xy+(gl_FragCoord.xy/${N}.-.5)*box.z; const float e=${TX.toFixed(2)}; vec3 x=(D(q+vec2(e,0.))-D(q-vec2(e,0.)))/(2.*e), z=(D(q+vec2(0.,e))-D(q-vec2(0.,e)))/(2.*e); float J=(1.+x.x)*(1.+z.z)-x.z*z.x;
 float f=old(q); if(dt<9.) f=max(f,old(q-adv*dt)*smoothstep(foamAt+.1,foamAt-.02,J)); else f=0.; f=max(f*exp(-dt*keep),clamp((foamAt-J)*4.,0.,1.)); o=vec4(f,J,0.,1.); }`;

export class FineFoam {
  constructor(renderer, ocean) {
    this.r = renderer; this.ocean = ocean; const rt = () => new THREE.WebGLRenderTarget(N, N, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, colorSpace: THREE.NoColorSpace });
    this.t = [rt(), rt()]; this.i = 0; this.box = new THREE.Vector4(0, 0, SIZE, 0); this.first = true;
    this.m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { uDisp: ocean.uniforms.uDisp, uSlope: ocean.uniforms.uSlope, uPatch: ocean.uniforms.uPatch, uScroll: ocean.uniforms.uScroll, prev: { value: null }, box: { value: this.box }, was: { value: new THREE.Vector4(0, 0, SIZE, 0) }, dt: { value: 0 }, foamAt: { value: .5 }, keep: { value: .3 }, adv: { value: new THREE.Vector2() } }, vertexShader: 'precision highp float; in vec3 position; void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: FS });
  }
  get texture() { return this.t[this.i].texture; }
  /** centre: where the map should lie, in sea coordinates; it is moved there in whole texels, so that what is kept is never resampled by the move. */
  step(dt, cx, cz) {
    const u = this.m.uniforms, O = this.ocean, a = this.t[this.i], b = this.t[this.i ^= 1]; u.was.value.copy(this.box); this.box.x = Math.round(cx / TX) * TX; this.box.y = Math.round(cz / TX) * TX;
    u.prev.value = a.texture; u.dt.value = this.first ? 99 : dt; this.first = false; u.foamAt.value = .5 + (O.sea.foam || 0); u.keep.value = O.sea.keep || .42; const v = .8 * Math.sqrt(9.81 * O.c[0].L / 8 / (2 * Math.PI)); u.adv.value.set(Math.cos(O.swellDir) * v, Math.sin(O.swellDir) * v);
    const rt = this.r.getRenderTarget(); O.pass(this.m, b); this.r.setRenderTarget(rt);
  }
  dispose() { this.t.forEach(t => t.dispose()); this.m.dispose(); }
}
