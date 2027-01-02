// The open sea on the bench: the main scene's own sea (seascene.js: waves, sky, foam, light, thrown water, air, and the way it puts a picture together), without a boat. Nothing of it is
// written again here. The animal of the bench comes into it as a visitor that is led by the recorded frames: this file only says where it lies, and keeps the sea's clock on the time line.
import * as THREE from '../../vendor/three.module.min.js';
import { SeaScene } from '../seascene.js';
import { blow, drip } from '../life/spout.js';
import { N } from './source.js';

const DEEP = 60, WARM = 90, WARM_LEAP = 200, q = new THREE.Quaternion(), up = new THREE.Vector3(), nothing = () => {};
/** A boat that is not there, for a sea without one: she lies deep and far off, stopped, and has no hull the water could meet. */
export function noBoat() { const F = value => ({ value }), v2 = () => F(new THREE.Vector2()), v4 = () => F(new THREE.Vector4()); const none = { boat: { L: .1, beam: .1, wl: -DEEP, draught: 0, props: {} }, state: { depth: DEEP, sea: true, inside: false, speed: 0, head: 0, v: 0, mode: 'sea' }, root: new THREE.Object3D(), open: false, hull: { u: { uInv: F(new THREE.Matrix4()), uWaterY: F(0), uCaus: v4(), uCausA: F(null), uCausB: F(null), uCausS: v2(), uKOn: F(0), uKT: F(null), uKBox: v4() }, shells: {}, fittings: {}, anim: {} } }; none.root.position.set(1e5, 0, 1e5); return none; }
export class OpenSea {
  constructor(stage, src, level = 'high') {
    this.stage = stage; this.src = src; this.sea = new SeaScene(stage.r, level, false); this.world = new THREE.Scene(); this.key = new THREE.DirectionalLight(); this.fill = new THREE.HemisphereLight(); this.detail = level;
    this.none = noBoat();
    this.who = { all: [], age: 0, o: { still: true }, drawn: [], orders: nothing, step: nothing, swing: nothing, shift: nothing, dispose: nothing, can: () => [] }; this.P = new Float32Array(N * 4); this.enter();
  }
  /** The animal goes into the sea as it now is. */
  enter() { const U = this.sea.water.uniforms; this.sea.boat = this.none; U.uL.value = .1; U.uHalfL.value = .05; U.uFoamBox.value.set(1e5, -25, 100, 50); this.life = this.sea.life; this.life.auto = false; this.life.visits = [this.who]; this.reset(); }
  /** high: all there is, and it stays so however slow the pictures come; medium, light: less of it, and less sharp where the machine cannot keep up. */
  refine(level) { if (level === this.detail) return; this.detail = level; this.life.group.removeFromParent(); this.sea.build(level); this.sea.ready = false; this.enter(); }
  get full() { return this.detail === 'high'; }
  get ready() { return !!this.sea.ready; }
  set(k, v) { this.sea.set(k, v); } get opts() { return this.sea.opts; }
  /** Whether this animal has a body the water can take. */
  get can() { const s = this.src; return !!(s.B && s.S?.geo && s.S.mesh); }
  /** Another animal, or the time line begins again. */
  reset() { this.t = null; this.S = null; }
  /** The frame as it lies in this sea: lifted by the waves that pass, less the deeper it is. */
  at(f) { const O = this.sea.ocean, x = f.x, z = f.z, h = O.height(x, z, Math.max(0, -f.y)), P = this.P; P.set(f.P); for (let i = 0; i < N; i++) P[i * 4 + 1] += h; return { ...f, P, y: f.y + h, lift: h }; }
  /** The animal as the sea's own laws ask for it. */
  lead(f, g, was, dt) {
    const s = this.src, B = s.B, K = s.S.K; if (!this.can) { this.who.all = []; return; } if (!this.S || this.S.of !== s.S) { const S = this.S = { of: s.S, K, name: s.name, mesh: s.S.mesh, geo: s.S.geo, bone: true, breath: 0, was: 0, body: { K, len: s.len, v: 0, yaw: 0, pitch: 0, pos: new THREE.Vector3(), vel: new THREE.Vector3(), at: new THREE.Vector3(), c: 1, s: 0, P: this.P, Q: B.Q }, prof: null }; S.point = (u, y, o) => { const x = Math.max(0, Math.min(N - 1.001, u * (N - 1))), j = x | 0, k = x - j, P = S.body.P, a = j * 4; q.fromArray(S.body.Q, a); up.set(0, 1, 0).applyQuaternion(q); const l = y * s.len; return o.set(P[a] + (P[a + 4] - P[a]) * k + up.x * l, P[a + 1] + (P[a + 5] - P[a + 1]) * k + up.y * l, P[a + 2] + (P[a + 6] - P[a + 2]) * k + up.z * l); }; this.who.all = [S]; }
    const S = this.S, b = S.body; if (was && dt > 0) b.vel.set((f.x - was.x) / dt, (g.y - was.y) / dt, (f.z - was.z) / dt); b.pos.set(g.x, g.y, g.z); b.v = f.v || b.vel.length(); b.yaw = f.yaw; b.pitch = f.pitch; b.Q = f.Q; b.at.y = g.lift; b.rig = f.rig && s.rig?.K?.flippers ? { ...f.rig, K: s.rig.K, mode: f.mode } : null; S.mesh = s.S.mesh; S.geo = s.S.geo; S.br = /^leap/.test(s.act) && /rise|air|fall|sink/.test(f.mode) ? { ph: 1 } : null; S.air = f.mode === 'air' || f.mode === 'fall';
    if (dt > 0 && K?.blow) { if (f.breath && !S.was) S.breath = s.len < 3.6 ? .35 + .12 * s.len : .5 + Math.sqrt(s.len) * .28; blow(this.life.E, S, dt); drip(this.life.E, S, dt); } S.was = f.breath; this.life.near(b.pos);
  }
  /** One step of the sea with the animal in frame f. quick: only what the animal does to the water, to catch up after a leap of time. */
  one(f, dt, cam, quick) {
    const Sea = this.sea, L = this.life, g = this.at(f); this.stage.lay(g); this.src.B?.pos.set(g.x, g.y, g.z); this.lead(f, g, this.was, dt); this.was = { x: f.x, y: g.y, z: f.z }; Sea.ocean.uniforms.uScroll.value.set(this.src.moved || 0, 0);
    if (quick) { Sea.ocean.time += dt; L.step(dt, { level: 0, flow: 0, camera: cam, light: Sea.opts.light, weather: Sea.opts.weather, depth: DEEP, boat: null, open: false, off: false, under: cam.position.y < 0 }); L.patch.run({ posed: true }); Sea.water.wake.step(dt, 0, 0, { x: 0, z: 0 }, 0); }
    else { Sea.update(dt, this.none, cam, this.world, this.key, this.fill); if (dt > 0) Sea.water.wake.step(dt, 0, 0, { x: 0, z: 0 }, 0); } this.t = f.t; return g;
  }
  /** One picture, onto the page. False while the sky is still being made: then the bench shows its plain water. */
  draw(f, i, cam, real, over = null) {
    const St = this.stage, Sea = this.sea, L = this.life, s = this.src, r = St.r; if (!this.ready) { this.none.state.sea = true; Sea.update(0, this.none, cam, this.world, this.key, this.fill); return false; }
    let dt = this.t == null ? -1 : f.t - this.t; if (dt < 0 || dt > .25) { /* a leap of time: the water is run again from some seconds before */ L.patch.clear(); L.seaAir?.clear(); this.was = null; this.S = null; const k0 = Math.floor(i), n = Math.min(/^leap|flukes/.test(s.act) ? WARM_LEAP : WARM, k0); if (this.t != null) Sea.ocean.time += dt; let last = null; for (let k = n; k >= 1; k--) { const g = s.frame(k0 - k); if (last != null && !(g.t > last)) continue; if (last == null) Sea.ocean.time -= f.t - g.t; this.one(g, last == null ? 1 / 60 : Math.min(.2, g.t - last), cam, true); last = g.t; } dt = last != null && f.t > last ? Math.min(.2, f.t - last) : 0; }
    this.one(f, dt, cam, false);
    // the skin reads the light and the waves of this sea while the picture is made, and its own again afterwards
    const U = St.U, R = Sea.water.uniforms, keep = []; for (const k in U) if (R[k] && R[k] !== U[k] && k !== 'uNoise') { keep.push([U[k], U[k].value]); U[k].value = R[k].value; } const net = L.shared.uNet; if (U.uNet && net) { keep.push([U.uNet, U.uNet.value]); U.uNet.value = net.value; }
    const own = new Set(St.own), G = s.life.group, home = G.parent, was = G.children.map(x => x.visible); for (const x of G.children) x.visible = own.has(x) && St.show.skin !== 'off'; for (const a of St.mats) { a.blendAlpha = 1; if (a.uniforms.uSea) a.uniforms.uSea.value = 0; } for (const x of St.own) x.frustumCulled = false; /* its place is known to the shader alone */ for (const x of St.own) for (const c of x.children) if (c.isShade) c.visible = true; this.world.add(G); G.visible = true;
    R.uMask.value = 1; /* and what the sea does with the light round things that lie in it or stand out of it (bent rays through a raised wave, soft outlines) is done where there is a boat; hers is far away */ R.uWakeOn.value = .25; /* the sea shows the white that has been left on it only where a boat's own foam is shown; she is not here, but the whale's white is */ const o = { ...this.none, state: { ...this.none.state, depth: Math.max(0, -cam.position.y) } }; Sea.render(this.world, cam, o, r.domElement.width, r.domElement.height, real, !this.full); home?.add(G); G.children.forEach((x, j) => { x.visible = was[j]; }); for (const [u, v] of keep) u.value = v; return true;
  }
}
