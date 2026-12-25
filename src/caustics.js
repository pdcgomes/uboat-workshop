// Caustics: a sheet of sunlight is bent by the simulated waves and laid out again some metres down. Where the sheet bunches up
// the light is stronger, where it is stretched it is weaker, so the pattern moves and changes with the real sea surface above.
import * as THREE from '../vendor/three.module.min.js';
import { PATCH } from './ocean.js';

const VS = `precision highp float; precision highp sampler2D; uniform sampler2D uS; uniform float uL, uK; varying vec2 vO;
void main(){ vec2 s=textureLod(uS,position.xy,uL>20.?1.:.6).xy; vO=position.xy; gl_Position=vec4((position.xy-s*uK/uL)*2.-1.,0.,1.); }`;
const FS = `precision highp float; varying vec2 vO; uniform vec3 uCh; uniform float uSize; void main(){ vec2 a=dFdx(vO)*uSize, b=dFdy(vO)*uSize; gl_FragColor=vec4(uCh*min(abs(a.x*b.y-a.y*b.x),14.),1.); }`;
/** Lookup shared by the hull, the particles and the light shafts. g: point on the surface the light came through, d: metres below it. Average is 1. */
export const CAUSTIC_GLSL = `uniform sampler2D uCausA, uCausB; uniform vec4 uCaus; uniform vec2 uCausS;
float caustic(vec2 g, float d, float lod){ vec2 q=g+uCausS; vec2 wide=textureLod(uCausB,q/${PATCH[1].toFixed(1)},lod*.5+.5).rg; vec2 a=textureLod(uCausA,(q+(wide.g-1.)*.35)/${PATCH[2].toFixed(1)},lod+min(d*.09,1.5)).rg; float c=mix(a.r,a.g,smoothstep(3.,11.,d)); c=mix(1.,c,smoothstep(0.,2.2,d)); return c*mix(1.,wide.r,.75*smoothstep(1.,8.,d)); }`;

export class Caustics {
  constructor(renderer, ocean, grid) {
    this.r = renderer; this.ocean = ocean; const rt = n => { const t = new THREE.WebGLRenderTarget(n, n, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }); t.texture.anisotropy = 8; return t; };
    this.a = rt(512); this.b = rt(256); const m = .16, n = grid, pos = new Float32Array((n + 1) ** 2 * 3), idx = new Uint32Array(n * n * 6); let k = 0; // a little wider than one tile, so light bent in from next door is counted
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const p = (j * (n + 1) + i) * 3; pos[p] = -m + i / n * (1 + 2 * m); pos[p + 1] = -m + j / n * (1 + 2 * m); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, c = a + n + 1; idx.set([a, a + 1, c, a + 1, c + 1, c], k); k += 6; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    this.m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { uS: { value: null }, uL: { value: 1 }, uK: { value: 1 }, uCh: { value: new THREE.Vector3() }, uSize: { value: 512 } }, vertexShader: VS, fragmentShader: FS });
    const mesh = new THREE.Mesh(g, this.m); mesh.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(mesh); this.cam = new THREE.Camera();
  }
  update() {
    const r = this.r, u = this.m.uniforms, S = this.ocean.uniforms.uSlope.value, old = r.getRenderTarget(), ac = r.autoClear, col = r.getClearColor(new THREE.Color()), al = r.getClearAlpha(); r.autoClear = false; r.setClearColor(0, 1);
    // bending through the surface turns a ray by about a quarter of the wave's slope
    const pass = (t, i, jobs) => { r.setRenderTarget(t); r.clear(true, false, false); const mip = t.texture.generateMipmaps; jobs.forEach(([d, ...ch], q) => { t.texture.generateMipmaps = mip && q === jobs.length - 1; u.uS.value = S[i]; u.uL.value = PATCH[i]; u.uK.value = d * .25; u.uCh.value.set(...ch); u.uSize.value = t.width; r.render(this.scene, this.cam); }); t.texture.generateMipmaps = mip; };
    pass(this.a, 2, [[4, 1, 0, 0], [10, 0, 1, 0]]); pass(this.b, 1, [[9, 1, 0, 0], [5, 0, 1, 0]]); r.setRenderTarget(old); r.autoClear = ac; r.setClearColor(col, al);
  }
  dispose() { this.a.dispose(); this.b.dispose(); this.m.dispose(); this.scene.children[0].geometry.dispose(); }
}
