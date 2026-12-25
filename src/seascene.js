// Owns the ocean, sky, water and render pipeline, and lights the boat to match.
import { pocketOf } from './anchor.js';
import * as THREE from '../vendor/three.module.min.js';
import { Ocean } from './ocean.js';
import { Sky, LIGHTS } from './sky.js';
import { STATIONS } from './wake.js';
import { SHEET, DROPS, MIST } from './spray.js';
import { beamAt, linesOf } from './hull.js';
import { hullTables } from './sim/hullform.js';
import { Deck } from './sim/deck.js';
import { OCEAN_GLSL } from './ocean.js';
import { WAKE_GLSL } from './wake.js';
import { RIPPLE_GLSL } from './hullside.js';
// the height of the sea over a point of the deck, for the water draining off the casing: the ocean with its chop undone, plus the boat's own waves taken at the deck edge
const DRAIN_SEA = OCEAN_GLSL + WAKE_GLSL + RIPPLE_GLSL + ' uniform float uLevel; float own_(vec2 p){ return wakeAt(p,0.).x+ripAt(p,1.).x; } float seaY(vec2 p, vec2 out_){ vec2 q=p; vec3 D; for(int i=0;i<6;i++){ D=oceanDisp(q,1.); q+=(p-D.xz-q)*.65; } gSeaOff=q-p; return uLevel+D.y+own_(out_); }';
import { Water } from './water.js';
import { Pipeline } from './render.js';
import { Motes } from './motes.js';
import { Caustics } from './caustics.js';
import { Life } from './life/life.js';

const LEVELS = { high: { N: 256, sky: 3072, rings: 320, spokes: 480, foam: [1280, 288], drops: 1800, side: { rip: [768, 224], skin: [1024, 224], drops: 15000, cols: 400, deck: [128, 16, 1] }, ao: true, samples: 4, ssr: 1 }, medium: { N: 256, sky: 2048, rings: 240, spokes: 360, foam: [1152, 256], drops: 1400, side: { rip: [640, 192], skin: [1024, 224], drops: 12000, cols: 320, deck: [96, 12, 1] }, ao: true, samples: 4, ssr: 1 }, light: { N: 128, sky: 1024, rings: 170, spokes: 240, foam: [832, 192], drops: 900, side: { rip: [448, 128], skin: [640, 192], drops: 8000, cols: 220, deck: [64, 8, 0] }, ao: false, samples: 2, ssr: 0 } };
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

const area = g => { const p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), v = i => ix ? ix.getX(i) : i; let s = 0; for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, v(i)); b.fromBufferAttribute(p, v(i + 1)).sub(a); c.fromBufferAttribute(p, v(i + 2)).sub(a); s += b.cross(c).length() / 2; } return s; }; // square metres of a mesh
export class SeaScene {
  constructor(renderer, level = 'high', sim = 'drain') { this.sim = sim; this.r = renderer; this.pipe = new Pipeline(renderer); this.scene = new THREE.Scene(); this.opts = { weather: 'moderate', light: 'day' }; this.build(level); this.slow = 0; }
  build(level) {
    const L = this.level = LEVELS[level] ? level : 'high', q = LEVELS[L]; this.water?.face.removeFromParent(); this.sky?.mesh.removeFromParent(); this.water?.dispose(); this.ocean?.dispose(); this.sky?.dispose(); this.scene.clear();
    this.ocean = new Ocean(this.r, q.N); this.sky = new Sky(this.r, q.sky); this.water = new Water(this.r, this.ocean, this.sky, q); this.boat = null; if (this.sim === 'drain') this.water.deck = new Deck(this.r, this.water.uniforms, { dx: .3, age: true, seaU: this.water.uniforms, seaGLSL: DRAIN_SEA }); /* the water draining off the casing: only its small state in the boat's own coordinates, which the planks' own shading draws; no second surface, the sea is left as it is */ this.water.uniforms.uDetail.value = q.ssr; this.water.face.renderOrder = -9; this.motes?.dispose(); this.caustics?.dispose(); this.caustics = new Caustics(this.r, this.ocean, { high: 256, medium: 192, light: 128 }[L]); const CU = this.water.uniforms; CU.uCausA = { value: this.caustics.a.texture }; CU.uCausB = { value: this.caustics.b.texture }; CU.uCausS = this.ocean.uniforms.uScroll; CU.uCaus = { value: new THREE.Vector4() }; this.motes = new Motes(this.water, { high: 22000, medium: 12000, light: 6000 }[L]); this.life?.dispose(); this.life = new Life({ water: this.water, ocean: this.ocean, level: L, renderer: this.r, target: () => this.pipe.a }); this.scene.add(this.life.ghosts); this.scene.add(this.water.mesh, this.water.spray.mesh, this.water.side.group, this.motes.group); this.pipe.ao = q.ao; this.pipe.samples = q.samples; this.pipe.scale = 1; this.pipe.attach(this.water); this.ocean.set(this.opts.weather); this.dress(); this.boat = null;
  }
  /** Takes the sky and water backdrop out of the shared scene when leaving the boat view. */
  leave(scene) { this.life.clear(); this.life.group.removeFromParent(); scene.remove(this.sky.mesh, this.water.face); }
  /** A storm brings its own sky by day. */
  dress() { const l = this.opts.light; this.sky.set(this.opts.weather === 'storm' && (l === 'day' || l === 'overcast') ? 'gale' : l); }
  set(k, v) { this.opts[k] = v; if (k === 'weather') this.ocean.set(v); this.dress(); }
  /** Called once per frame before drawing. */
  update(dt, o, camera, scene, key, fill) {
    const s = o.state, b = o.boat, W = this.water, U = W.uniforms, l = this.sky.light, level = b.wl + s.depth, cy = camera.position.y, near = level - cy < 150 && s.sea;
    if (this.boat !== o) { this.boat = o; U.uHullTex.value = o.hull.hullTex; U.uL.value = b.L; U.uBoot.value = b.wl + .3; U.uPocket.value.set(...pocketOf(b)); U.uHalfL.value = b.L / 2; U.uFoamBox.value.set(-b.L / 2 - 140, -25, b.L + 147, 50); W.wake.setHull(b, o.hull.hullTex); W.side.setBoat(o); if (W.deck) W.deck.setBoat({ L: b.L, deck: hullTables(b, beamAt, linesOf).deck, tower: b.tower }); }
    this.ready = this.sky.step({ dt, wind: this.ocean.sea.wind, dir: this.ocean.swellDir, flow: s.speed * .5144 }); if (this.sky.env && scene.environment !== this.sky.env.texture) scene.environment = this.sky.env.texture;
    const first = this.ocean.flip === 0; if (near && (dt > 0 || first)) { this.ocean.uniforms.uScroll.value.x += s.speed * .5144 * dt; this.ocean.update(dt); { const O = this.ocean, on = (O.sea.foam || 0) > 0 && O.span > 1.5 && (this.fineOn ??= typeof location !== 'undefined' && /[?&]fine\b/.test(location.search)), d = O.swellDir, v = .8 * Math.sqrt(9.81 * O.c[0].L / 8 / (2 * Math.PI)); this.water.wake.fine = on ? { at: .5 + O.sea.foam, keep: .16, gate: 1.6, vx: Math.cos(d) * v, vz: Math.sin(d) * v, dx: Math.cos(d), dz: Math.sin(d) } : null; } /* breakers' foam map (wake.js): only in a sea that breaks; gate: how high a crest must stand, m */ }
    U.uTime.value += dt; if (dt > 0) this.pace = damp(this.pace || dt, dt, .6, dt); U.uPace.value = Math.min(.04, this.pace || .016); U.uBlur.value = Math.min(.2, s.speed * .5144 * (this.pace || 0) * .45); /* foam is drawn smeared along its path by half a frame's travel, as a camera would see it; sharp, it would strobe */ U.uLevel.value = level; W.breakers.step(s.sea && !s.inside ? dt : 0, this.ocean, camera, this.opts.weather === 'storm' ? 0 : { high: 24, medium: 16, light: 10 }[this.level]); U.uCentre.value.set(camera.position.x, 0, camera.position.z); U.uAmb.value = (l.horizon.x + l.horizon.y + l.zenith.y + l.zenith.z) * .35; U.uScatter.value.copy(l.scatter); U.uRough.value = { calm: .25, moderate: .6, rough: 1, storm: 1.5 }[this.opts.weather];
    const surf = s.depth < 2.5; U.uSpeed.value = s.speed; U.uWakeOn.value = s.depth < 9 ? Math.exp(-s.depth * .45) * Math.min(1, s.speed / 2.5) : 0; o.root.updateWorldMatrix(true, false); U.uInvBoat.value.copy(o.root.matrixWorld).invert(); o.hull.u.uInv.value.copy(U.uInvBoat.value); o.hull.u.uWaterY.value = s.sea ? level : -999; 
    // the bow's own wave grows as the stem buries and all but goes when it lifts clear; uWind is the air past the boat a metre or two up, which fine spray goes with
    if (near && dt > 0 && s.sea && s.depth < 9 && !s.inside) { const S = W.wake.meet(dt, o, this.ocean, level); { const e = o.root.matrixWorld.elements, x = b.L - 2.5, px = e[0] * x + e[4] * b.wl + e[12], pz = e[2] * x + e[6] * b.wl + e[14], py = e[1] * x + e[5] * b.wl + e[13]; U.uBowK.value = damp(U.uBowK.value, THREE.MathUtils.clamp(1 + (level + this.ocean.height(px, pz) - py) / (b.draught * .6), .12, 1.7), 2.5, dt); }
    if (U.uWind) { const w = this.ocean.sea.wind * .55, d = this.ocean.swellDir; U.uWind.value.set(w * Math.cos(d) - s.speed * .5144, w * Math.sin(d)); } { const h = o.hull.u; if (W.deck) { if (s.depth < 2.5) W.deck.step(dt, o.root.matrixWorld); else W.deck.rest(); h.uKOn.value = U.uKOn.value; h.uKT.value = U.uKT.value; h.uKBox.value.copy(U.uKBox.value); } else h.uKOn.value = 0; } W.side.step(dt, o, s.speed * .5144, 1 - THREE.MathUtils.smoothstep(s.depth, .8, 2.2)); W.wake.step(dt, s.speed * .5144, s.telegraph ? 1 : 0); this.spray(dt, o, level, S, camera); } else if (dt > 0) W.side.rest(dt);
    if (dt > 0) W.spray.step(dt);
    this.open = o.open; W.face.visible = o.open; if (o.open) { camera.updateMatrixWorld(); W.pit(camera, b.L, o.halfBeam, s.depth + b.draught, level); } else U.uPit.value.set(0, 0, 0); U.uMask.value = o.open || s.depth < 1.5 ? 1 : 0; W.mesh.visible = near && !s.inside;
    const ap = this.ocean.height(camera.position.x, camera.position.z), wy = o.open ? 1e9 : level + ap + (s.sea && !s.inside && Math.abs(cy - level - ap) < 5 ? W.side.eye(camera.position, ap) : 0); /* the sea as drawn, not the handful of waves the boat rides on: within its error the camera saw the hull under water unfogged for a frame */ this.under = s.sea && !o.open && !s.inside && cy < wy + .04; /* a little early: the lower edge of the view dips in before the eye does */ U.uBelow.value = this.under ? 1 : 0; this.sub = s.sea && !o.open && !s.inside ? Math.min(1, Math.max(0, .5 - (cy - wy) / .6)) : 0; U.uLens.value.x = s.sea && !o.open && !s.inside && Math.abs(cy - wy) < 1.2 ? .5 : 0; W.lens.visible = U.uLens.value.x > 0; /* near the surface the view is split pixel by pixel (water.js LENS_GLSL); sub: how far the eye is under, for the exposure, which may not jump */
    this.motes.group.visible = this.under; this.water.spray.mesh.visible = near && !s.inside && !this.under && !o.open; W.side.group.visible = this.water.spray.mesh.visible && U.uSideOn.value > .01; if (dt > 0 && s.sea) { if (s.depth > .5) this.bubbles(dt, o, level); this.jets(dt, o, level); this.motes.step(dt, s.speed * .5144, level, s.v || 0); }
    { // sunlight reaches down along the bent ray, steeper than in air
      const on = s.sea && near && !s.inside && (o.open || s.depth > .3 && this.under), h = Math.hypot(l.sun.x, l.sun.z), q = Math.min(.74, h / 1.333), t = q / Math.sqrt(1 - q * q) / (h || 1), C = U.uCaus.value, H = o.hull.u; C.set(l.sun.x * t, l.sun.z * t, U.uTime.value, on ? { day: 1, overcast: .2, dusk: .8, night: .7 }[this.opts.light] : 0); H.uCaus.value.copy(C); H.uCausA.value = this.caustics.a.texture; H.uCausB.value = this.caustics.b.texture; H.uCausS.value.copy(this.ocean.uniforms.uScroll.value); if (on && (dt > 0 || !this.lit)) { this.caustics.update(); this.lit = true; } }
    if (this.life.group.parent !== scene) scene.add(this.life.group); this.life.step(dt, { level, flow: s.speed * .5144, camera, light: this.opts.light, weather: this.opts.weather, depth: s.depth, boat: b, open: o.open, off: s.inside || !s.sea, under: this.under }); this.life.view(camera, this.under && !this.water.uniforms.uLens.value.x) /* in the split view the backdrop stays the one for air: it filled the sky with sea colour */;
    this.refresh(o, key);
    // light: the sun or moon outside, dimmed and tinted by the water above the boat
    const T = c => Math.exp(-Math.max(0, s.depth) * c), sea = s.sea; this.shadow(key, l, camera, s); key.color.setRGB(l.sunCol.x * (sea ? T(.045) : 1), l.sunCol.y * (sea ? T(.017) : 1), l.sunCol.z * (sea ? T(.014) : 1)); key.intensity = s.inside ? 0 : l.sunPow * (sea ? 1 : .8); if (sea) key.intensity *= .3 + .7 * this.sky.sunlit; if (l === LIGHTS.night && !sea) key.intensity = 1.6; const dim = sea ? T(.013) : 1;
    scene.environmentIntensity = damp(scene.environmentIntensity, s.inside ? .05 : (o.open ? 1.05 : (this.under && !U.uLens.value.x) ? .3 : 1) * dim, 6, dt || 1); fill.intensity = s.inside ? .12 : o.open ? .5 * dim * Math.min(1, l.sunPow) : (this.under && !U.uLens.value.x) ? 1.25 * dim * Math.min(1, l.sunPow) : 0; if ((this.under && !U.uLens.value.x)) { fill.color.setRGB(.3, .78, .86); fill.groundColor.setRGB(.004, .02, .03); } else { fill.color.set(s.inside ? 0xffe6c4 : 0xdfeceb); fill.groundColor.set(0x46524f); } scene.background = null; scene.fog = null; this.sky.mesh.visible = sea && !(this.under && !U.uLens.value.x) && !s.inside; if (this.sky.mesh.parent !== scene) scene.add(this.sky.mesh); if (W.face.parent !== scene) scene.add(W.face); this.sky.mesh.position.set(camera.position.x, 0, camera.position.z);
  }
  /** Decides which shadows are redrawn this frame. The lamps' shadows hardly change, and the sun does not reach the rooms. */
  refresh(o, key) {
    const s = o.state, L = o.hull.shadowLamp, n = this.tick = (this.tick || 0) + 1, D = o.hull.dsl; key.shadow.autoUpdate = false; if (!s.inside && (s.mode === 'whole' || n % 2 === 0)) key.shadow.needsUpdate = true;
    if (L) { const at = s.room + ' ' + L.position.x.toFixed(2) + s.inside + !!o.far, moving = s.room === 'diesel' && D?.rpm > 0; if (at !== this.lampAt || s.inside && n % (moving ? (s.open ? 3 : 6) : 10) === 0) L.shadow.needsUpdate = true;
      if (at !== this.lampAt) { // standing inside, only this room's things need to throw shadows; from far off, only the plain large parts do
        const r = s.inside && o.boat.rooms.find(q => q[0] === s.room), v = new THREE.Vector3(); o.hull.interior.traverse(m => { if (!m.isMesh) return; const u = m.userData; u.casts ??= m.castShadow; if (!r || m.isInstancedMesh) { u.heavy ??= (m.geometry.index || m.geometry.attributes.position).count > 9000 || area(m.geometry) < 8; m.castShadow = u.casts && !(o.far && u.heavy); return; } m.geometry.boundingSphere || m.geometry.computeBoundingSphere(); o.root.worldToLocal(v.copy(m.geometry.boundingSphere.center).applyMatrix4(m.matrixWorld)); m.castShadow = u.casts && v.x > r[2] - 1 && v.x < r[3] + 1; }); }
      this.lampAt = at; }
    o.hull.shells.visible = o.hull.fittings.visible = !s.inside;
  }
  /** Fits the shadow map to what is on screen, so shadows stay fine-grained and free of stripes. */
  shadow(key, l, camera, s) {
    const c = key.shadow.camera, f = this.focus, d = f ? camera.position.distanceTo(f) : 60, r = Math.min(46, Math.max(11, 11 * 1.35 ** Math.ceil(Math.log(d * .62 / 11) / Math.log(1.35)))), texel = 2 * r / key.shadow.mapSize.x, t = new THREE.Vector3(); if (f && r < 45) t.copy(f);
    const z = l.sun.clone(), x = new THREE.Vector3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x), a = Math.round(t.dot(x) / texel) * texel, b = Math.round(t.dot(y) / texel) * texel; t.copy(x).multiplyScalar(a).addScaledVector(y, b); key.target.position.copy(t); key.target.updateMatrixWorld(); key.position.copy(t).addScaledVector(z, 70);
    if (this.sr !== r) { this.sr = r; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); } key.shadow.normalBias = texel * 1.8 + .012; key.shadow.bias = -(texel * 1.2 + .015) / 130;
  }
  /** The casing draining through the flood slots: where the jets fall in they drive plumes of small bubbles a metre or two down, which spread, fall astern and rise again. */
  jets(dt, o, level) {
    const s = o.state, b = o.boat, m = o.root.matrixWorld, M = this.motes, v = s.speed * .5144, p = this.sp ||= new THREE.Vector3(), R = Math.random, S = this.water.wake.st, J = this.water.uniforms.uJet.value, P = M.pl; J.fill(0); const live = this.under && S && s.depth < 1.5; if (!live) { P.fill(0); return; }
    const run = (k, rate, fn) => { this[k] = (this[k] || 0) + dt * rate; while (this[k] > 1) { this[k]--; fn(); } };
    S.forEach((q, i) => { const drop = q.slot - q.y, jet = drop > .1 && q.x > b.L * .1 && q.x < b.L * .93 ? q.wet * Math.min(1, drop) : 0; J[i] = jet; const w = P[i * 4 + 3], g = w + (jet - w) * Math.min(1, dt / (jet > w ? .3 : 1.5)); /* a plume builds up in 0.3 s and dies in 1.5 */
      p.set(q.x, q.y, q.side * (Math.max(.12, beamAt(b, q.x, q.y)) + .22)).applyMatrix4(m); const h = this.ocean.height(p.x, p.z); P[i * 4] = p.x; P[i * 4 + 1] = level + h; P[i * 4 + 2] = p.z; P[i * 4 + 3] = g < .02 ? 0 : g; if (jet < .08) return; const k = Math.sqrt(Math.min(1.5, drop + .3));
      run('bj' + i, jet * 26, () => { const big = R() < .03; M.emit(p.x + (R() - .5) * .8, level + h - .1 - R() * (.4 + k), p.z + q.side * (R() - .3) * .5, -v * .5 + (R() - .5) * .4, -(.5 + R() * 1.5) * k, q.side * (R() - .2) * .4, big ? .03 + R() * .03 : .004 + R() * .011, big ? .9 : 1); M.life[M.i] = .35 + R() * .3; M.top[M.i] = h; }); /* hundreds of tiny bubbles in and under the plume, few glassy ones */
      run('bw' + i, jet * 1.1, () => { M.emit(p.x - .3 - R() * .8, level + h - .5 - R() * 1.2, p.z + q.side * R() * .6, -v * .8, -.3 * R(), q.side * R() * .2, .6 + R() * .4, .1 + R() * .14); M.top[M.i] = h; }); }); /* the veil that drifts aft and rises: few, large, faint */
  }
  bubbles(dt, o, level) {
    const s = o.state, b = o.boat, m = o.root.matrixWorld, M = this.motes, v = s.speed * .5144, p = new THREE.Vector3(), R = Math.random; if (!this.under) return;
    const run = (k, rate, fn) => { this[k] = (this[k] || 0) + dt * rate; while (this[k] > 1) { this[k]--; fn(); } };
    if (s.venting || s.depth < 16 && s.v > .4) run('bv', 640, () => { const vents = [.09, .23, .31, .44, .62, .8, .93], x = b.L * vents[R() * vents.length | 0] + R() * 1.4; p.set(x, o.hull.L.D(x) - .1, (R() - .5) * 2.4).applyMatrix4(m); const big = R() < .3, g = .6 + .4 * Math.sin(x * 2.1 + (this.bt || 0)); M.emit(p.x + (big ? (R() - .5) * 1.2 : 0), p.y, p.z, -v * .6, (1 + R() * 1.6) * g, (R() - .5) * 1.6, big ? .3 + R() ** 2 * .7 : .008 + R() ** 2 * .06, big ? .35 + .5 * g : .9); }); this.bt = (this.bt || 0) + dt * 2.3; /* each vent breathes at its own pace */
    if (v > 1.2 && s.depth < 60) run('bp', 60 * v / 4, () => { const a = R() * 6.28, r = b.props.R * (.75 + R() * .25), sd = R() < .5 ? -1 : 1; p.set(b.props.x - .2, b.props.y + Math.sin(a) * r, sd * (b.props.z || 0) + Math.cos(a) * r).applyMatrix4(m); const big = R() < .12; M.emit(p.x, p.y, p.z, -v * 1.5, (R() - .5) * .6, (R() - .5) * .8, big ? .25 + R() * .3 : .01 + R() * .03, big ? .4 : .8); });
    if (s.order === 'snorkel' && s.prop === 'diesels' && o.hull.anim.snorkel) run('be', 150, () => { p.setFromMatrixPosition(o.hull.anim.snorkel.matrixWorld); M.emit(p.x - .4, level - .9 - R() * .4, p.z + (R() - .5) * .6, -v * .8 - 1, .3, (R() - .5) * 2, R() < .35 ? .3 + R() * .5 : .02 + R() * .08, .9); });
    if (s.depth < 30) run('bl', 5, () => { const x = b.L * (.1 + R() * .8); p.set(x, o.hull.L.D(x), (R() - .5) * 2).applyMatrix4(m); M.emit(p.x, p.y, p.z, -v, .3, 0, .01 + R() * .03, .8); });
  }
  /** Water breaking over the casing, churned up by the screws and blown out of the tanks. S holds, for each stretch of each side, how high the water stands and how fast it is climbing. */
  spray(dt, o, level, S, camera) {
    const s = o.state, b = o.boat, P = this.water.spray, v = s.speed * .5144, m = o.root.matrixWorld, p = this.sp ||= new THREE.Vector3(), R = Math.random, hull = (x, y) => beamAt(b, x, y), due = n => Math.floor(n) + (R() < n % 1 ? 1 : 0), v2 = Math.min(1.4, (v / 8.6) ** 2), dx = b.L / STATIONS;
    if (this.water.spray.mesh.visible === false) return;
    for (const q of S) {
      const x0 = q.x, sd = q.side, D = o.hull.L.D(x0), out = (x, y, off) => p.set(x, y, sd * (Math.max(.12, hull(x, y)) + off)).applyMatrix4(m);
      // a sea over the deck edge breaks across the casing
      if (q.over > .15 && s.depth < 1.5) for (let i = due(q.over * 9 * dt * dx); i--;) { const x = x0 + (R() - .5) * dx; out(x, D + .05, -.1 - R() * .5); P.emit(DROPS, p.x, p.y, p.z, -v * .6, .5 + R() * 1.5 * q.over, -sd * (R() * 1.6 - .4), .2 + R() * .35, .85, .5 + R() * .4, p.y - .35); }
    }
    // white water heaped up by the screws
    if (v > 3 && s.telegraph) for (let i = due(v2 * 26 * dt); i--;) { p.set(-1 - R() * 3.5, b.wl + .02, (R() - .5) * 2.4).applyMatrix4(m); P.emit(R() < .4 ? SHEET : DROPS, p.x, level + this.ocean.height(p.x, p.z), p.z, -v * (.5 + R() * .3), .6 + R() * 1.5 * v2, (R() - .5) * 1.8, .2 + R() * .35, .75, .5 + R() * .4, p.y - .6); }
    // the wind tears water off the breaking fronts: spume that streams off to leeward and drives low over the sea
    { const sea = this.ocean.sea, k = Math.min(1, (sea.wind - 11) / 14), d = this.ocean.swellDir, wx = sea.wind * .55 * Math.cos(d) - v, wz = sea.wind * .55 * Math.sin(d), sc = this.ocean.uniforms.uScroll.value, B = this.water.breakers, cw = (B.c || 8) * .8;
      if (k > 0 && s.depth < 3) for (const q of B.list) if (q.k > .3) for (let i = due(q.W * (.35 + .8 * k) * q.k * dt * 6); i--;) { const t = (R() * 2 - 1) * q.W * .85, x = q.x - sc.x - Math.sin(d) * t, z = q.z - sc.y + Math.cos(d) * t; if (Math.abs(z) < 5 && Math.abs(x) < b.L / 2 + 3) continue; const y = level + this.ocean.height(x, z) + .2, u = R(), kind = MIST; /* drops from here showed as black specks against bright water close to the camera */
        P.emit(kind, x, y, z, Math.cos(d) * cw - v + (kind === MIST ? wx * .3 : R() - .5), kind === MIST ? .4 + R() * 1.4 : 1 + R() * 2.5 * (.4 + k), Math.sin(d) * cw + (kind === MIST ? wz * .3 : R() - .5), kind === MIST ? 1 + R() * 1.8 * (.5 + k) : .35 + R() * .6, kind === MIST ? .2 + .14 * k : .7, kind === MIST ? 1.2 + R() * 1.4 : .6 + R() * .5, y - 2.5); } }
    // air driven out of the tanks when diving carries water up with it
    if (s.venting) for (let i = due(300 * dt); i--;) { const vents = [.09, .23, .31, .44, .62, .8, .93], x = b.L * vents[R() * vents.length | 0] + R() * 1.2, sd = R() < .5 ? -1 : 1; p.set(x, o.hull.L.D(x) + .1, sd * (.3 + R() * .9)).applyMatrix4(m); const y = Math.max(p.y, level + this.ocean.height(p.x, p.z)), t = R(), kind = t < .35 ? MIST : t < .6 ? SHEET : DROPS; P.emit(kind, p.x, y, p.z, -v * .6 + R() - .5, 3 + R() * 4.2, (R() - .5) * 1.5, kind === MIST ? .6 + R() * .8 : .25 + R() * .4, kind === MIST ? .3 : .85, .8 + R() * .7, y - .4); }
  }
  render(scene, camera, o, w, h, dt, adapt) {
    // lower the resolution a little when the graphics card cannot keep up, and raise it again when it can
    if (adapt && dt > 0 && dt < .7) { this.slow = damp(this.slow || .016, dt, 1.2, dt); this.cool = (this.cool ?? 4) - dt; if (this.cool < 0) { const P = this.pipe;
      if (this.before && this.slow > this.before * .9) { P.scale = this.was; this.before = 0; this.cool = 45; } // it did not help: the screen itself is running slower, so give the detail back
      else if (this.slow > .027 && P.scale > (this.slow > .05 ? .45 : .7)) { this.before = this.slow; this.was = P.scale; P.scale = Math.max(this.slow > .05 ? .45 : .7, P.scale * (this.slow > .05 ? .7 : .85)); this.cool = 2.5; }
      else { this.before = 0; if (this.slow < .0175 && P.scale < 1) { P.scale = Math.min(1, P.scale * 1.07); this.cool = 4; } } } }
    if (o.state.sea && !o.state.inside) this.r.setClearColor(this.under ? 0x000000 : this.clear ||= new THREE.Color(.012, .04, .046), 1); else this.r.setClearColor(o.state.inside ? 0x000000 : this.air, 1);
    this.pipe.resize(w, h); const l = this.sky.light; this.pipe.render(scene, camera, this.scene, { under: this.under, fog: o.state.sea && !o.open && !o.state.inside, water: o.state.sea && (this.water.mesh.visible || this.water.face.visible), motes: this.motes, exposure: o.state.inside ? 1.15 : l.exposure * (1 + (this.sub || 0) * (.5 + Math.min(o.state.depth, 90) * .035)), time: this.water.uniforms.uTime.value });
  }
}
