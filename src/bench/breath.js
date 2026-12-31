// The breath on the bench, and the water that runs off lifted flukes: the same as in the open sea (life/spout.js), thrown from the frames that are kept. Every drop flies by a formula of its own from the moment it was born, so the time line can be turned back and the breath with it.
import * as THREE from '../../vendor/three.module.min.js';
import { Wet } from '../life/wet.js';
import { blow, drip } from '../life/spout.js';

const F = value => ({ value }), N = 20, up = new THREE.Vector3(), q = new THREE.Quaternion();
export class Breath {
  constructor(stage) {
    this.stage = stage; const U = stage.U, scene = this.scene = new THREE.Scene(); this.wet = new Wet({ water: { uniforms: U }, ghosts: scene, inBoat: false, stir: null, hull: { h: 0 }, ch: 1, sh: 0, E: { sun: U.uSunDir.value } }, 6000, 4); this.wet.F.x.removeFromParent(); this.wet.foam = () => {}; /* the bench's own water has its foam */
    this.E = { wet: this.wet, under: false, flow: 0, surf: () => 0, calm: true }; this.seen = -1; this.who = null; this.till = -1;
    this.quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u; void main(){ u=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D tA; varying vec2 u; void main(){ gl_FragColor=texture2D(tA,u); }', uniforms: { tA: F(null) }, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor })); this.quad.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qc = new THREE.Camera(); this.size = new THREE.Vector2();
  }
  clear() { const D = this.wet.D; D.ends.fill(-1); D.at.aA.array.fill(-1e6); D.lo = 0; D.hi = D.n - 1; D.till = -1; this.seen = -1; this.S = null; }
  /** Takes in the frames that have come since: where one breathes, the drops are thrown at the time of that frame. */
  follow(src) {
    const c = src.count, last = src.frame(c - 1); if (!src.S?.K?.blow || !c) return false; if (this.who !== src.S || last.t < this.seen - 1e-4) { this.clear(); this.who = src.S; } if (last.t <= this.seen) return true; let i = c - 1; while (i > 0 && src.frame(i - 1).t > this.seen) i--;
    const S = this.S ||= { K: src.S.K, name: src.name, breath: 0, was: 0, body: { len: src.len, yaw: 0, pitch: 0, vel: new THREE.Vector3() }, point: (s, y, o) => { const f = this.f, x = Math.max(0, Math.min(N - 1.001, s * (N - 1))), j = x | 0, k = x - j, P = f.P, a = j * 4; q.fromArray(f.Q, a); up.set(0, 1, 0).applyQuaternion(q); const l = y * S.body.len; return o.set(P[a] + (P[a + 4] - P[a]) * k + up.x * l, P[a + 1] + (P[a + 5] - P[a + 1]) * k + up.y * l, P[a + 2] + (P[a + 6] - P[a + 2]) * k + up.z * l); } };
    for (let p = i ? src.frame(i - 1) : null; i < c; i++) { const f = this.f = src.frame(i), dt = p ? Math.min(.05, f.t - p.t) : 0, B = S.body, L = B.len; if (dt > 0 && !f.cut) { B.yaw = f.yaw; B.pitch = f.pitch; B.vel.set((f.x - p.x) / dt, (f.y - p.y) / dt, (f.z - p.z) / dt); if (f.breath && !S.was) S.breath = L < 3.6 ? .35 + .12 * L : .5 + Math.sqrt(L) * .28; this.wet.T.value = f.t; blow(this.E, S, dt); drip(this.E, S, dt); } S.was = f.breath; p = f; }
    this.seen = last.t; return true;
  }
  /** Draws what is in the air at frame f into the animal's picture, behind and before the body by its depth. */
  draw(r, cam, target, f) {
    const src = this.stage.src; if (!this.follow(src) || cam.position.y < .02) return; const D = this.wet.D; this.wet.T.value = f.t; this.wet.view(false); if (!D.x.visible && D.till <= f.t) return; D.x.visible = true;
    const w = target.width >> 1, h = target.height >> 1, U = this.stage.U, res = this.size.copy(U.uRes.value), dep = U.uDepth.value; if (!this.t) this.t = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false }); else if (this.t.width !== w || this.t.height !== h) this.t.setSize(w, h);
    U.uRes.value.set(w, h); U.uDepth.value = target.depthTexture; r.setRenderTarget(this.t); r.setClearColor(0, 0); r.clear(); r.render(this.scene, cam); U.uRes.value.copy(res); U.uDepth.value = dep; this.quad.material.uniforms.tA.value = this.t.texture; r.setRenderTarget(target); r.render(this.qs, this.qc);
  }
}
