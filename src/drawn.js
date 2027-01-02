// The sea as it is drawn, read back at a handful of points.
// The boat, the spray and the camera reckon with ocean.height(), the strongest waves only; the picture has all of them, pushed sideways into crests,
// plus the boat's own waves and the ripples at the hull. Here the drawn height is worked out on the graphics card at up to 256 points and fetched
// without waiting, so it arrives a frame or two late. What is kept per point is the difference to the reckoned height at the moment of asking, smoothed:
// the reckoning stays the predictor and the difference corrects it. If nothing comes back the difference fades and the reckoning stands alone.
// Points are given in the coordinates of the picture (boat at the origin); the step to sea coordinates is uScroll in oceanDisp, the same single place as for the sea itself.
import * as THREE from '../vendor/three.module.min.js';
import { OCEAN_GLSL } from './ocean.js';
import { WAKE_GLSL } from './wake.js';
import { RIPPLE_GLSL } from './hullside.js';

export const SLOTS = 256, FIXED = 112;            // slots below FIXED have standing owners: 0..95 stations at the hull, 96..104 the boat's pose, 105 stem, 106 camera
const FS = `precision highp float; precision highp sampler2D; out vec4 o; uniform sampler2D uPts; ${OCEAN_GLSL}${WAKE_GLSL}${RIPPLE_GLSL}
vec2 pk(float h){ float v=clamp((h+32.)/64.,0.,1.)*255.; return vec2(floor(v)/255.,fract(v)); }
void main(){ vec4 P=texelFetch(uPts,ivec2(gl_FragCoord.xy),0); if(P.z<.5){ o=vec4(0.); return; } float h=oceanHeight(P.xy); o=vec4(pk(h+wakeAt(P.xy,0.).x+ripAt(P.xy,0.).x),pk(h)); }`;

export class Probe {
  constructor(renderer, ocean, U) {
    this.r = renderer; this.ocean = ocean; const N = SLOTS, u = { uPts: { value: null } }; for (const k of ['uDisp', 'uSlope', 'uPatch', 'uScroll', 'uHd', 'uAn', 'uAm', 'uAnC', 'uAnF', 'uWkA', 'uWkB', 'uWk', 'uWakeOn', 'uBowK', 'uRipT', 'uRip', 'uSideOn']) u[k] = U[k];
    this.p = new Float32Array(N * 4); this.tex = u.uPts.value = new THREE.DataTexture(this.p, N, 1, THREE.RGBAFormat, THREE.FloatType); this.rt = new THREE.WebGLRenderTarget(N, 1, { depthBuffer: false });
    this.mat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'precision highp float; in vec3 position; void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: FS });
    this.scene = new THREE.Scene(); this.cam = new THREE.Camera(); this.quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), this.mat); this.quad.frustumCulled = false; this.scene.add(this.quad);
    this.c = new Float32Array(N * 2); /* difference per slot as handed out: with the boat's waves and ripples, and the waves alone */ this.d = new Float32Array(N * 2); /* as last read */ this.ex = new Float32Array(N); this.g = new Float32Array(N * 2); this.q = new Uint8Array(N); this.seen = new Int32Array(N).fill(-99); this.tau = new Float32Array(N).fill(.05); this.tau[106] = 0; /* smoothing time per slot; the camera takes each answer as it comes, it must know its side of the surface */ this.own = new Uint8Array(N); this.px = new Uint8Array(N * 4);
    this.frame = 0; this.age = 0; this.sync = null; this.pbo = null; this.on = true; this.fq = 0; this.late = 0; this.wait = false; /* late: frames to hold an answer back at least, to try out a slow machine; wait: read at once and wait for it, for pictures made frame by frame in one go, where the browser never gets round to answering */
  }
  /** Says where slot i is in this frame and returns how far the drawn sea stood above the reckoned height there (sea: the waves alone, without the boat's own). extra: what the caller adds to ocean.height() himself. */
  at(i, x, z, extra = 0, sea = false) { const p = this.p; if (this.seen[i] < this.frame - 2) { this.c.fill(0, i * 2, i * 2 + 2); this.d.fill(0, i * 2, i * 2 + 2); } p[i * 4] = x; p[i * 4 + 1] = z; this.ex[i] = extra; this.seen[i] = this.frame; return this.c[i * 2 + (sea ? 1 : 0)]; }
  /** The same for a point without a slot of its own: it takes the answer of a point being followed within a metre, or starts following this one. Points not asked for again are dropped. */
  near(x, z) {
    const p = this.p, f = this.frame; let b = -1, bd = 1; for (let i = 0; i < SLOTS; i++) if (this.seen[i] >= f - 2) { const d = (p[i * 4] - x) ** 2 + (p[i * 4 + 1] - z) ** 2; if (d < bd) { bd = d; b = i; } }
    if (b >= 0 && (b < FIXED || this.own[b])) return this.c[b * 2]; if (b < 0) { for (b = FIXED; b < SLOTS; b++) if (!this.own[b] && this.seen[b] < f - 20) break; if (b === SLOTS) return 0; } return this.at(b, x, z);
  }
  /** n slots for one owner (an animal, say); null when there are none left. */
  take(n) { const s = [], f = this.frame; for (let i = FIXED; i < SLOTS && s.length < n; i++) if (!this.own[i] && this.seen[i] < f - 20) s.push(i); if (s.length < n) return null; for (const i of s) { this.own[i] = 1; this.seen[i] = -99; } return s; }
  give(s) { for (const i of s) { this.own[i] = 0; this.seen[i] = -99; } }
  /** Once a frame, after the sea, the boat's waves and the ripples have been worked out: takes in the last answer if it is there and asks again. Never waits. */
  step(dt) { this.ask(dt); const c = this.c, d = this.d; for (let i = 0; i < SLOTS; i++) { const k = this.tau[i] > 0 ? 1 - Math.exp(-dt / this.tau[i]) : 1; c[i * 2] += (d[i * 2] - c[i * 2]) * k; c[i * 2 + 1] += (d[i * 2 + 1] - c[i * 2 + 1]) * k; } } /* what is handed out follows the last answer smoothly, frame by frame, however unevenly the answers come */
  ask(dt) {
    const r = this.r, gl = r.getContext(), PP = gl.PIXEL_PACK_BUFFER, N = SLOTS, f = ++this.frame; this.age += dt;
    if (!this.on || gl.isContextLost()) { this.sync = this.pbo = null; this.fade(dt); return; }
    try {
      if (this.sync) { const st = gl.clientWaitSync(this.sync, 0, 0); if (st === gl.TIMEOUT_EXPIRED || f - this.fq < this.late) { if (this.age > .4) this.fade(dt); return; } gl.deleteSync(this.sync); this.sync = null;
        if (st !== gl.WAIT_FAILED) { gl.bindBuffer(PP, this.pbo); gl.getBufferSubData(PP, 0, this.px); gl.bindBuffer(PP, null); this.got(); } }
      const p = this.p, g = this.g; let n = 0; for (let i = 0; i < N; i++) { const on = this.seen[i] >= f - 2 ? 1 : 0; p[i * 4 + 2] = this.q[i] = on; if (on) { n++; g[i * 2 + 1] = this.ocean.height(p[i * 4], p[i * 4 + 1]); g[i * 2] = g[i * 2 + 1] + this.ex[i]; } } if (!n) return;
      const old = r.getRenderTarget(); this.tex.needsUpdate = true; r.setRenderTarget(this.rt); r.render(this.scene, this.cam); if (this.wait) { gl.readPixels(0, 0, N, 1, gl.RGBA, gl.UNSIGNED_BYTE, this.px); r.setRenderTarget(old); this.got(); return; } this.pbo ||= gl.createBuffer(); gl.bindBuffer(PP, this.pbo); gl.bufferData(PP, N * 4, gl.STREAM_READ); gl.readPixels(0, 0, N, 1, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(PP, null); this.sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); this.fq = f; r.setRenderTarget(old);
    } catch (e) { this.on = false; } // no such reading here: the reckoned sea alone
    if (this.age > .4) this.fade(dt);
  }
  got() { const px = this.px, g = this.g, d = this.d, f = this.frame; this.age = 0; for (let i = 0; i < SLOTS; i++) if (this.q[i] && this.seen[i] >= f - 3) { const o = i * 4; d[i * 2] = (px[o] + px[o + 1] / 255) / 255 * 64 - 32 - g[i * 2]; d[i * 2 + 1] = (px[o + 2] + px[o + 3] / 255) / 255 * 64 - 32 - g[i * 2 + 1]; } }
  fade(dt) { const k = Math.exp(-Math.max(dt, .016) * 4), c = this.c; for (let i = 0; i < c.length; i++) { c[i] *= k; this.d[i] *= k; } }
  dispose() { this.rt.dispose(); this.tex.dispose(); this.mat.dispose(); this.quad.geometry.dispose(); if (this.pbo) this.r.getContext().deleteBuffer(this.pbo); if (this.sync) this.r.getContext().deleteSync(this.sync); }
}
