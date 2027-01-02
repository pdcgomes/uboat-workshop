// The one door between the bench and the animals. Everything else on the bench reads joints, fins and speeds from the frames made here
// and never touches a Swimmer, a Visit or a material. When the skeleton comes, only this file learns how to read it: see readSpine().
// It runs without a picture too (tools/bench.mjs), so that a graph on the page and a mark in the test are the same number.
import * as THREE from '../../vendor/three.module.min.js';
import { Rig, KINDS as RIGS } from '../life/rig/rig.js';
import { Swim, CARDS } from '../life/rig/drive.js';
import { Hunter } from '../life/rig/hunter.js';
import { Company, PACK } from '../life/remora.js';
import { BIRD_ACTS, birdIn, driveBird, readBird, slide, FAR } from './bird.js';

export const STEP = 1 / 60, KEEP = 36 * 60, N = 20; // seconds a step; frames kept; joints along a spine
const TAU = Math.PI * 2, clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;

/** fam: how it is built. whale: spine bends up and down, two flippers; shark: spine bends sideways, four fins; fish: a spine worked out from the shoal's own formula; jelly: bell and threads; little: a small fish with a spine; bird: a stiff body, two wings and two legs (bird.js). */
export const FAMILY = { blueShark: 'shark', greatWhite: 'shark', scallopedHammerhead: 'shark', smoothHammerhead: 'shark', dolphin: 'whale', porpoise: 'whale', pilotWhale: 'whale', spermWhale: 'whale', humpback: 'whale', finWhale: 'whale', mackerel: 'fish', bluefin: 'fish', remora: 'little', pilotFish: 'little', pelagia: 'jelly', compass: 'jelly', fulmar: 'bird', shearwater: 'bird', petrel: 'bird' };
const ONE = { scallopedHammerhead: 'Scalloped hammerhead', mackerel: 'Mackerel' }; // one of them here, not the group

/** What it can be made to do. free: it goes its own way as in the main scene; still: it keeps its course and only does this. */
const ACTS = {
  cruise: { label: 'Cruise', say: 'Steady swimming, straight ahead.', fam: 'whale shark fish little' },
  breathe: { label: 'Breathe', say: 'At the surface: it comes up for air again and again.', fam: 'whale' },
  glide: { label: 'Glide', say: 'Strokes for five seconds, then a rest of five.', fam: 'whale shark' },
  turn: { label: 'Turn', say: 'A wide turn to the left, straight, then to the right.', fam: 'whale shark little' },
  snap: { label: 'Snap', say: 'Out of a calm cruise, a turn or a glide it snaps round to one side and drives on hard, then lets itself run out. Each one is different.', only: 'greatWhite' },
  learnt: { label: 'Bite, learned', say: 'Nobody wrote this bite. It swims along, notices a tuna somewhere ahead and takes it its own way, as it has learned to with its own weight and muscles. Its mood differs each time, from curious to furious.', only: 'greatWhite' },
  dive: { label: 'Go down, come up', say: 'Down for fifteen seconds, then up again, under water.', fam: 'whale shark' },
  free: { label: 'By itself', say: 'It goes where it likes, as in the main scene.', fam: 'whale shark fish little' },
  company: { label: 'With company', say: 'Remoras hold on to its skin and now and then change their place; pilot fish keep station round it. It turns left, then right.', only: 'greatWhite blueShark scallopedHammerhead smoothHammerhead' },
  learntfree: { label: 'Bite, learned, no fish', say: 'The learned bite by itself, to compare with Bite: it snaps at nothing, again and again, to the left and to the right in turn. Each one comes out a little different.', only: 'greatWhite' },
  bite: { label: 'Bite', say: 'On the spot, level, on one heading: every four seconds a bite, about one second long, to the left and to the right in turn. After each it comes back to its line.', only: 'greatWhite' },
  bitefree: { label: 'Bite, swimming on', say: 'The same bites without a line to keep to: every bite turns it aside, and it swims on from there.', only: 'greatWhite' },
  gape: { label: 'Open the mouth', say: 'Every eight seconds the mouth opens slowly to about a third and closes again, as it does now and then in passing.', only: 'greatWhite' },
  fright: { label: 'Fright', say: 'Every six seconds something frightens it.', only: 'mackerel' },
  pulse: { label: 'Swim', say: 'The bell beats and carries it along.', fam: 'jelly' },
  drift: { label: 'Drift', say: 'The bell rests, the threads hang.', fam: 'jelly' },
};
const FISH = { mackerel: { k: 6.0, wave: [.016, -.0675, .162], big: false, turn: 3.4 }, bluefin: { k: 5.2, wave: [.0147, -.1061, .1913], big: true, turn: .95 } }; // as in life/fish.js, where these are not exported

const v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), ax = new THREE.Vector3(), ay = new THREE.Vector3(), az = new THREE.Vector3();

/** One moment. P: joints, x y z and girth; Q: their frames; F: fins, four numbers each; T: bend of the flukes or the tail blade; the rest in plain numbers. */
const blank = () => ({ t: 0, P: new Float32Array(N * 4), Q: new Float32Array(N * 4), F: new Float32Array(16), T: new Float32Array(4), x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, v: 0, phase: 0, amp: 0, air: 0, breath: 0, mode: '', cut: 0, raw: null, rope: null, sig: null });

export class Source {
  /** Life and SPECIES come from outside, so that the test can hold older copies of the animals against the same measures. */
  constructor({ Life, SPECIES, water, ocean, renderer = null, level = 'high' }) {
    this.SPECIES = SPECIES; ocean.waves = null; // still water: Life.surf() then gives the plain level
    const life = this.life = new Life({ water, ocean, spray: null, level, director: false, renderer }); life.bones = false; /* the present animal is shown as it is; the skeleton has a switch of its own here */ life.hull.set(.1, .001); this.eye = new THREE.PerspectiveCamera(36, 1, .1, 9000);
    this.ring = Array.from({ length: KEEP }, blank); this.n = 0; this.t = 0; this.name = null;
  }
  /** Whether this kind has a skeleton of its own, and what it can do with it. */
  static family(name) { return FAMILY[name]; }
  /** What only the new skeleton can do (true), or only the movement of the main scene (false); null: both. */
  static needs(act) { return act === 'snap' || act === 'learnt' || act === 'learntfree' ? true : act === 'bite' || act === 'bitefree' || act === 'gape' ? false : null; }
  static rigged(name) { return !!RIGS[name] || !!CARDS[name]; }
  static kinds(SPECIES) { return Object.keys(FAMILY).filter(k => SPECIES[k]).map(k => ({ key: k, label: ONE[k] || SPECIES[k].label, fam: FAMILY[k] })); }
  /** Takes away what is there and lets one animal in. o: seed, act, speed (m/s, where the kind allows it). */
  start(name, o = {}) {
    if (name !== this.name) for (const f of this.ring) f.bait = f.raw = f.rope = f.G = f.rig = f.U = f.W = null; /* nothing of another kind is left behind */ this.life.clear(); this.company?.dispose(); this.company = null; const fam = this.fam = FAMILY[name], act = this.act = o.act || (fam === 'jelly' ? 'pulse' : fam === 'bird' ? 'mix' : 'cruise'), seed = this.seed = o.seed ?? 5; this.name = name; this.n = 0; this.t = 0; this.way = 0; this.span = 0; this.run = this.moved = 0; this.asked = null; this.after = o.after ?? 2; this.speed = o.speed || 0;
    this.life.hull.h = fam === 'bird' ? -12 : .05; if (fam === 'bird') return this.startBird(o); /* no boat to fly over either */
    const free = !ACTS[act] || act === 'free' || act === 'breathe', top = !ACTS[act] || act === 'breathe'; this.top = top; this.free = free; this.eye.position.set(0, top ? 4 : fam === 'jelly' ? -3 : -9, fam === 'jelly' ? 6 : 26); /* a jellyfish grows its arms and threads only for an eye that is near */ this.eye.lookAt(0, top ? 0 : fam === 'jelly' ? -3 : -9, 0); this.eye.updateMatrixWorld(); this.tick(0); // the surroundings are known before it is let in
    const p = { seed, company: false, count: 1, stay: 1e6, near: true, soon: true, blows: act === 'breathe' ? 1e6 : 40, stayUp: act === 'breathe' }; if (!free || fam === 'jelly') { p.still = true; p.depth = this.depth = fam === 'jelly' ? 3 : fam === 'fish' ? 5 : 12; }
    this.visit = this.life.summon(name, p); this.o = this.visit.o; this.S = this.visit.all[0]; this.B = this.S.body || null; this.v0 = this.S.v0 || this.B?.v || 0; this.fins = null; this.ropes = null; this.tk = 1; this.yw = this.ys = undefined;
    if (fam === 'fish') { const V = this.visit; this.len = V.L[0]; this.at0 = new THREE.Vector3(); this.last = [V.P[0], V.P[1], V.P[2]]; if (free) this.o.still = false; } else if (fam === 'jelly') { this.a = this.visit.jel[0]; this.len = this.a.R * 2; this.pos = this.a.pos.clone(); } else { this.len = this.B.len; this.mat = this.S.mesh.material; this.uF = this.S.F.length; }
    if (act === 'company') this.company = new Company(this.life, this.S, { seed });
    this.rig = null; this.rigDeed = false; this.rigOn = !!o.rig && (!!RIGS[name] && fam === 'whale' || !!CARDS[name]); if (this.rigOn) { /* the animal of today only lends its skin; it is held still, and the skeleton moves in it. A kind with a card (cards.js) swims on the shared body engine */ this.rig = act === 'learnt' || act === 'learntfree' ? new Hunter(name, { seed, len: this.B.len, depth: this.depth, free: act === 'learntfree' }) : CARDS[name] ? new Swim(name, { seed, len: this.B.len, at: [0, -this.depth, 0] }) : new Rig(name, { seed, len: this.B.len, at: [0, top ? -.6 * this.B.len : -this.depth, 0] }); this.B.P.fill(0); this.v0 = this.rig.wish.speed; if (this.speed) this.rig.wish.speed = this.speed; for (let i = 0; i < (act === 'learnt' || act === 'learntfree' ? 2 : 8) * 60; i++) { this.t = i * STEP; this.drive(STEP); this.rig.step(STEP); } this.t = 0; }
    this.meta = { name, fam, act, rig: this.rigOn, len: this.len, vertical: fam === 'whale', limit: null, step: STEP, pack: PACK, company: this.company?.all.map(o => ({ name: o.name, len: o.len })) || null }; return this;
  }
  /** A bird over a level sea in a fresh wind. Whatever watches it is far above, for it turns away from an eye that is near. */
  startBird(o) {
    const { name, act, seed } = this; this.top = true; this.free = act === 'free'; this.eye.position.set(0, 60, 0); this.eye.lookAt(0, 0, 0); this.eye.updateMatrixWorld(); this.tick(0); this.visit = this.life.summon(name, birdIn(act, seed)); this.o = this.visit.o; this.S = this.visit.all[0]; this.B = this.rig = this.fins = this.ropes = null; this.rigDeed = this.rigOn = false; this.len = this.S.len; this.span = this.S.K.half * 2 * this.len; this.v0 = this.S.K.v; this.mat = this.S.mesh.material; this.run = this.moved = 0; this.cell = act === 'patter' ? .05 : this.len < .3 ? .5 : 1; /* the grid: fine enough for its size, wide enough not to flicker at its speed */ if (act === 'patter') this.S.yaw = 0; for (let i = 0; i < 8 * 60; i++) { driveBird(this, STEP); this.tick(STEP); } /* it has found its height and pace before it is shown */ this.run = 0;
    this.meta = { name, fam: 'bird', act, rig: false, len: this.len, span: this.span, vertical: false, limit: null, step: STEP, pack: PACK, company: null }; return this;
  }
  /** [{ key, label, say, deed }]: the behaviours of a kind; deeds are those the main scene offers as buttons. */
  acts(name = this.name, rig = false) { const fam = FAMILY[name]; if (fam === 'bird') return Object.entries(BIRD_ACTS).filter(([, a]) => !a.only || a.only.split(' ').includes(name)).map(([key, a]) => ({ key, label: a.label, say: a.say })); const out = Object.entries(ACTS).filter(([k, a]) => !(rig && k === 'free') && ( a.only ? a.only.split(' ').includes(name) : a.fam.split(' ').includes(fam))).map(([key, a]) => ({ key, label: a.label, say: a.say })); for (const [key, label, say, who] of [['hop', 'High leap', 'A run-up, then a leap clear of the water.', 'dolphin'], ['leap', 'Leap', 'The great leap; the run-up begins below.', 'humpback'], ['flukes', 'Dive, tail up', 'The last breath, then straight down.', 'humpback spermWhale'], ...(rig ? [['arch', 'Last dive', 'The last breath, then down with a high back, the flukes under water.', 'finWhale']] : [])]) if (who.split(' ').includes(name) && !(rig && key === 'flukes' && name === 'spermWhale') /* its dive on the skeleton is not as good yet as the present one */) out.push({ key, label, say, deed: true }); return out; }
  get canSpeed() { return !this.free && (this.fam === 'whale' || this.fam === 'shark' || this.fam === 'little'); }
  /** Pace range that may be asked of this kind, m/s. */
  get paces() { return [this.v0 * .5, this.v0 * 1.8]; }
  setSpeed(x) { this.speed = x || 0; }

  /** One step of 1/60 s, and a frame of it. */
  /** Out of a calm cruise, a turn or a glide it throws itself round to one side, then drives on hard for a moment and lets itself run out. When, to which side, how far and how long: different each time (from the seed). */
  snap(t, W, L) { const N = this.nap; if (!N || t < N.t0) { const r = n => { const x = Math.sin((this.seed || 1) * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); }; this.nap = { t0: t, r, k: 0, at: t + 5 }; } const S = this.nap, r = S.r, q = S.k * 7;
    const p = t - S.at, side = r(q) < .5 ? -1 : 1, round = .55 + .9 * r(q + 1), drive = .5 + 1.6 * r(q + 2), hard = .6 + .4 * r(q + 3), before = r(q + 4), end = round + drive;
    W.act = before > .72 && p < 0 && p > -3.5 ? 'glide' : 'cruise'; if (before < .3 && p < 0 && p > -4) W.turn = -side * W.speed / (3 * L);
    this.rig.asks = p >= 0 && p < round ? { stroke: .45 + .3 * hard, beat: .4 + .25 * hard, bend: side * hard, head: 0, jaw: .06, finR: .6 * side * hard, finL: -.6 * side * hard, urge: 1 } : null;
    W.urge = p >= round && p < end ? 1 : 0; if (W.urge) W.speed = 6; if (p > end + 6 + 6 * r(q + 5)) { S.k++; S.at = t + 3 + 5 * r(q + 6); } }
  step(dt = STEP) { this.drive(dt); if (this.rig) this.rig.step(dt); else this.tick(dt); if (this.fam === 'bird' && this.o.still) this.run += this.S.v * dt; this.t += dt; const f = this.ring[this.n % KEEP]; this.n++; f.slid = 0; if (this.run > FAR) { this.run -= FAR; this.moved += FAR; f.slid = FAR; for (const g of this.ring) if (g !== f) slide(g, FAR); } this.read(f); if (this.rig) this.rigDeed = this.act === 'flukes' || this.act === 'arch' ? f.mode === 'sink' : ['rise', 'air', 'fall'].includes(f.mode); return f; }
  tick(dt) { const E = this.life.E, U = this.life.water.uniforms; this.life.step(dt, { level: 0, flow: 0, camera: this.eye, light: 'day', weather: 'calm', depth: this.top ? 0 : 20, boat: null, open: false, off: false, under: !this.top }); if (this.company && dt > 0) this.company.step(dt); if (U.uAnC?.value) U.uAnC.value.w = 0; /* no humps and rings on the bench's plain sheet: the water patch will bring its own */ return E; }
  /** The wishes that make it do what was asked, set before each step. */
  drive(dt) {
    if (this.fam === 'bird') { if (this.visit.age > 380) this.visit.age -= 200; return driveBird(this, dt); }
    if (this.rig) { const W = this.rig.wish, L = this.len, t = this.t, a = this.act; W.act = a === 'arch' ? 'flukes' : a; W.speed = this.speed || this.v0; W.turn = 0; W.depth = this.top ? .6 * L : this.depth; if (a === 'turn') { const p = t % 32, side = p < 12 ? 1 : p > 16 && p < 28 ? -1 : 0; W.turn = side * W.speed / (3 * L); } if (a === 'dive') W.depth = this.depth + (t % 36 > 2 && t % 36 < 17 ? 1.2 * L + 9 : 0); if (a === 'snap') this.snap(t, W, L); if (a === 'learnt' || a === 'learntfree') W.act = 'cruise'; return; }
    if (!this.life.visits.includes(this.visit) || !this.visit.all.length) { /* it has gone its way: another of its kind comes, its time runs on */ const t = this.t, n = this.n; this.start(this.name, { seed: this.seed, act: this.act, speed: this.speed }); this.t = t; this.n = n; this.after = t + 2; this.fresh = true; }
    const V = this.visit, S = this.S, B = this.B, t = this.t, act = this.act, fam = this.fam; if (V.age > 380) { V.age -= 200; } // a visit ends by itself after seven minutes: not here
    if (fam === 'jelly') { this.a.idle = act === 'drift'; this.a.rest = 9; return; }
    if (fam === 'fish') { if (act === 'fright' && Math.floor(t / 6) !== Math.floor((t - dt) / 6) && t > 1) { V.A[0] = 1; V.B[0] += (Math.floor(t / 6) % 2 ? 1 : -1) * 2.5; } return; }
    const pace = this.speed || this.v0; if (!this.free) { S.v0 = pace; this.o.v = pace; this.o.turn = 0; this.o.depth = this.depth; }
    if (act === 'bite' || act === 'bitefree') { if (act === 'bite') S.spot ||= { yaw: B.yaw, x: B.pos.x, y: -this.depth, z: B.pos.z }; if (Math.floor((t + 2.5) / 4) !== Math.floor((t - dt + 2.5) / 4) && t > 1) S.bite(undefined, 1, act === 'bite' ? (this.turnTo = -(this.turnTo || -1)) : 0); }
    if (act === 'gape') { if (Math.floor((t + 7) / 8) !== Math.floor((t - dt + 7) / 8) && t > .5) S.mouth.gape(); }
    if (act === 'glide') { const rest = t % 10 > 5; if (S.runT !== undefined) { S.runT = 9; S.gl = rest; } else { S.rest = 9; S.glide = rest ? 1 : 0; if (rest) this.o.v = Math.min(pace, B.v * 1.02); } }
    if (act === 'turn' || act === 'company') { const co = act === 'company', p = t % (co ? 40 : 32), side = co ? p > 9 && p < 19 ? 1 : p > 29 && p < 39 ? -1 : 0 : p < 12 ? 1 : p > 16 && p < 28 ? -1 : 0, R = fam === 'whale' || co ? 3 : 2.5; this.o.turn = side * clamp(pace / (R * B.len) / 1.6, .03, .6) * (B.early ? 4 : 1) * (this.tk ??= 1); if (side) { /* the wish is trimmed until the circle has the size that was meant */ const w = Math.abs(B.yaw - (this.yw ?? B.yaw)) / dt; this.yw = B.yaw; this.ys = (this.ys ?? w) + (w - (this.ys ?? w)) * Math.min(1, dt * .8); if (co ? p % 20 > 13 : p % 16 > 4) this.tk = clamp(this.tk * (1 + clamp(1 - this.ys * R * B.len / Math.max(B.v, .1), -1, 1) * dt * .5), .15, 3); } else this.yw = B.yaw; }
    if (act === 'dive') this.o.depth = this.depth + (t % 36 > 2 && t % 36 < 17 ? 1.2 * B.len + 9 : 0);
    if (!this.free) return;
    if (fam === 'whale' && S.pk || this.top && /Whale|humpback/.test(this.name)) { this.eye.position.x = B.pos.x; this.eye.updateMatrixWorld(); } // it is watched from abeam all the way
    if (this.top && !ACTS[act] && !this.asked && t > this.after) { const c = V.can(this.life.E).find(a => a.key === act); if (c?.ready && V.ask(act, this.life.E)) this.asked = t; }
    if (this.asked && !V.wish?.[act] ) this.asked = null, this.after = t + 4; // and again when it has rested
  }
  /** A leap or a tail dive as one whole piece: what comes before it is run unseen, then the deed is worked out from its first moment to its last, far faster than it is shown, and lies ready in the ring. So it begins at once, is the same each time for the same seed, and its whole arc is known before the first picture. Gives false when it did not happen. */
  take(name, o = {}) {
    this.start(name, { ...o, after: 1 }); let n = 0; this.whole = false; const on = () => this.state === 'under way'; while (!on() && n++ < 90 * 60) this.step(); if (!on()) return false; const most = KEEP - 150; let i = 0, calm = 0; while (i++ < most && calm < (this.len > 8 ? 600 : 330)) { this.step(); if (!on()) calm++; } let all = Math.min(this.count, i - 1 + 120); { /* the piece that is shown: from the run-up (fourteen seconds for a great whale, four for a dolphin) before it first breaks the surface with speed, or before the tail dive, to some seconds after */ const c = this.count, dry = k => { const f = this.frame(k); let d = 0; for (let j = 0; j < N; j++) if (f.P[j * 4 + 1] > 0) d++; return d / N; }; let a = -1, b = -1; for (let k = c - all; k < c; k++) if (this.act === 'flukes' ? this.frame(k).mode === 'down' : dry(k) > .3) { if (a < 0) a = k; b = k; } if (a >= 0) { this.trim(Math.min(c, c - Math.max(0, a - (this.act === 'flukes' ? 240 : this.len > 8 ? 840 : 240)))); const end = Math.min(this.count, this.act === 'flukes' ? 1e9 : this.count - (c - 1 - b) + (this.len > 8 ? 700 : 480)); const more = Math.min(90, this.count - end); this.whole = more > 0; /* the second and a half after it comes from the same run: stepping on from here would jump to a later moment */ this.n = end + more; all = this.n; } } const t0 = this.frame(this.count - all).t; this.trim(all); for (let k = 0; k < all; k++) this.frame(k).t -= t0; this.t -= t0; return true;
  }
  /** Keeps only the last m frames. */
  trim(m) { const c = this.count, keep = []; for (let i = c - m; i < c; i++) keep.push(this.frame(i)); const rest = this.ring.filter(f => !keep.includes(f)); this.ring = [...keep, ...rest]; this.n = m; }
  /** State of the deed for the note on the page. */
  get state() { if (this.fam === 'bird') return ''; if (this.rig) return ACTS[this.act] ? '' : this.rigDeed ? 'under way' : 'getting ready'; const V = this.visit; if (ACTS[this.act]) return ''; const Q = V.wish?.[this.act]; return !Q ? 'waiting to begin' : Q.rest > 0 ? 'rests before the next' : Q.on ? 'under way' : 'getting ready'; }

  read(f) { f.t = this.t; f.sig = null; f.cut = this.fresh ? 1 : 0; this.fresh = false; if (this.fam === 'jelly') this.readJelly(f); else if (this.fam === 'fish') this.readFish(f); else if (this.fam === 'bird') { readBird(this.S, f, this.run); } else this.readSpine(f); return f; }
  /** Joints, frames and fins of a body with a spine. This is the place where a skeleton plugs in: fill the same fields from its joints. */
  readSpine(f) { if (this.rig) { this.rig.frame(f); f.t = this.t; if (this.mat.uniforms.uG) { f.G ||= new Float32Array(8); f.G.fill(0); } f.raw ||= {}; f.raw.fresh = 0; return; } const B = this.B, S = this.S; f.rig = f.com = f.vcom = f.dry = null; B.pose(); f.P.set(B.P); f.Q.set(B.Q); S.F.forEach((x, i) => x.toArray(f.F, i * 4)); this.mat.uniforms.uTip.value.toArray(f.T); f.x = B.pos.x; f.y = B.pos.y; f.z = B.pos.z; f.yaw = B.yaw; f.pitch = B.pitch; f.roll = B.roll; f.own = (B.spin || 0) + (B.spin2 || 0); f.v = B.v; f.phase = B.phase; f.amp = B.ampS ?? B.amp; if (this.company) { const m = this.company.all.length * PACK; if (f.C?.length !== m) f.C = new Float32Array(m); this.company.write(f.C); } else f.C = null; f.air = S.air ? 1 : 0; f.breath = S.breath > 0 ? 1 : 0; f.mode = S.br ? 'leap' + S.br.ph : S.dv ? 'down' : S.mode || ''; const G = this.mat.uniforms.uG; if (G) { f.G ||= new Float32Array(8); G.value.forEach((x, i) => x.toArray(f.G, i * 4)); } f.raw ||= {}; f.raw.fresh = this.mat.uniforms.uFresh?.value || 0; f.raw.jaw = this.mat.uniforms.uJaw?.value || 0; f.raw.bite = this.mat.uniforms.uBite ? [...this.mat.uniforms.uBite.value.toArray(), ...(this.mat.uniforms.uGorge?.value.toArray() || []), ...(this.mat.uniforms.uGill?.value || [])] : null; if (this.act === 'bite' || this.act === 'bitefree') { /* the camera holds the trunk just behind the gills, smoothed, and does not turn */ const c = this.eyeAt && this.n > 1 ? this.eyeAt : (this.eyeAt = [0, 1, 2].map(i => f.P[20 + i])), k = 1 - Math.exp(-STEP / .28); for (let i = 0; i < 3; i++) c[i] += (f.P[20 + i] - c[i]) * k; f.raw.cam = [...c]; } else f.raw.cam = this.eyeAt = null; }
  /** A shoal's fish has no spine: its bend is a formula in the shader. The same formula gives twenty joints. */
  readFish(f) {
    const V = this.visit, K = FISH[this.name], L = this.len, A = this.at0, l = this.last, still = this.o.still; f.v = Math.hypot(V.W[0], V.W[1], V.W[2]); if (still) A.addScaledVector(v.set(V.W[0], V.W[1], V.W[2]), this.n > 1 ? STEP : 0); else A.set(V.P[0], V.P[1], V.P[2]); /* standing still for the shoal, it is moved on here */
    const r = f.raw ||= {}; r.P = [A.x, still ? V.P[1] : A.y, A.z]; if (still) A.y = V.P[1]; r.W = [V.W[0], V.W[1], V.W[2]]; for (const k of ['F', 'Q', 'B', 'S', 'H', 'A', 'J']) r[k] = V[k] ? V[k][0] : 0; r.age = V.age; l[0] = V.P[0];
    const d = ax.set(...r.W).divideScalar(f.v || 1), e = L * .42, turn = clamp(r.B * (K.big ? .22 : .10), -.45, .45), hard = r.H * (.85 + .5 * (V.J ? r.J : r.A)) * (1 + .2 * Math.sin(r.age * (.6 + .9 * r.S) + r.S * 50)) + .3 * Math.min(1, Math.abs(r.B) / K.turn); r.turn = turn; r.hard = hard;
    const rt = az.crossVectors(d, v.set(0, 1, 0)).normalize(), up = ay.crossVectors(rt, d), c = Math.cos(r.Q), s = Math.sin(r.Q), U = v.copy(up).multiplyScalar(c).addScaledVector(rt, s), R = w.copy(rt).multiplyScalar(c).addScaledVector(up, -s), hx = r.P[0] + d.x * e, hy = r.P[1] + d.y * e, hz = r.P[2] + d.z * e;
    for (let j = 0; j < N; j++) { const x = j / (N - 1), A0 = (K.wave[0] + x * K.wave[1] + x * x * K.wave[2]) * hard, g = K.k * x - r.F, o = x - .35, z = A0 * Math.sin(g) + turn * o * Math.abs(o), m = (K.wave[1] + 2 * x * K.wave[2]) * hard * Math.sin(g) + A0 * K.k * Math.cos(g) + turn * 2 * Math.abs(o), k = j * 4; let sh = 0; for (let i = 0; i < 5; i++) { const y = x * (i + .5) * .2, a = K.k * y - r.F, u = (K.wave[1] + 2 * y * K.wave[2]) * hard * Math.sin(a) + (K.wave[0] + y * K.wave[1] + y * y * K.wave[2]) * hard * K.k * Math.cos(a) + turn * 2 * Math.abs(y - .35); sh += Math.hypot(1, u) - 1; } sh *= x * .2; /* as the shader has it */ for (let i = 0; i < 3; i++) f.P[k + i] = [hx, hy, hz][i] + ((sh - x) * d.getComponent(i) + z * R.getComponent(i)) * L; f.P[k + 3] = 1;
      const h = Math.hypot(1, m), fx = (d.x - m * R.x) / h, fy = (d.y - m * R.y) / h, fz = (d.z - m * R.z) / h, sx = (R.x + m * d.x) / h, sy = (R.y + m * d.y) / h, sz = (R.z + m * d.z) / h; m4.set(fx, U.x, sx, 0, fy, U.y, sy, 0, fz, U.z, sz, 0, 0, 0, 0, 1); q.setFromRotationMatrix(m4); if (j && q.x * f.Q[k - 4] + q.y * f.Q[k - 3] + q.z * f.Q[k - 2] + q.w * f.Q[k - 1] < 0) q.set(-q.x, -q.y, -q.z, -q.w); f.Q[k] = q.x; f.Q[k + 1] = q.y; f.Q[k + 2] = q.z; f.Q[k + 3] = q.w; }
    f.x = r.P[0]; f.y = r.P[1]; f.z = r.P[2]; f.yaw = Math.atan2(-d.z, d.x); f.pitch = Math.asin(clamp(d.y, -1, 1)); f.roll = r.Q; f.phase = r.F; f.amp = hard; f.air = f.breath = 0; f.mode = r.A > .3 ? 'fright' : '';
  }
  /** The bell: how far it is squeezed, the way it points, and every thread as fourteen points about it. */
  readJelly(f) { const a = this.a, r = f.raw ||= {}; if (this.n > 1) { this.pos.addScaledVector(v.copy(a.axis), a.v * STEP); if (this.pos.y > -1) this.pos.y = -1; } r.pos = this.pos.toArray(); r.q = a.q.toArray(); r.axis = a.axis.toArray(); r.c = a.c; r.lag = a.lag; r.R = a.R; const m = a.str?.length || 0, J = m ? a.str[0].p.length : 0; if (m && f.rope?.length !== m * J) f.rope = new Float32Array(m * J); if (m) a.str.forEach((s, i) => f.rope.set(s.p, i * J)); r.arms = m ? a.str.map(s => s.arm) : []; f.x = this.pos.x; f.y = this.pos.y; f.z = this.pos.z; f.v = Math.abs(a.v); f.phase = a.t * TAU; f.amp = a.c; f.mode = a.idle ? 'rests' : ''; f.yaw = f.pitch = f.roll = 0; }

  /** Frames that are kept, oldest first: count and the i-th of them. */
  get count() { return Math.min(this.n, KEEP); }
  frame(i) { const c = this.count; return this.ring[(this.n - c + clamp(i | 0, 0, c - 1)) % KEEP]; }
  /** A moment between two frames, for slow motion. */
  between(x, o) { const i = Math.floor(x), t = x - i, a = this.frame(i), b = this.frame(i + 1); if (t < 1e-3 || a === b) return a; o.t = lerp(a.t, b.t, t); if (!a.C) o.C = null; if (!a.bait) o.bait = null; if (!a.U) o.U = o.W = null; for (const k of ['P', 'F', 'T', 'G', 'rope', 'C', 'U', 'W', 'bait']) if (a[k] && b[k]) { if (o[k]?.length !== a[k].length) o[k] = new Float32Array(a[k].length); const A = a[k], C = b[k], D = o[k]; for (let j = 0; j < A.length; j++) D[j] = A[j] + (C[j] - A[j]) * t; }
    for (let j = 0; j < N; j++) { const k = j * 4, A = a.Q, C = b.Q, s = A[k] * C[k] + A[k + 1] * C[k + 1] + A[k + 2] * C[k + 2] + A[k + 3] * C[k + 3] < 0 ? -1 : 1; let l = 0; for (let i = 0; i < 4; i++) { const x = o.Q[k + i] = A[k + i] + (C[k + i] * s - A[k + i]) * t; l += x * x; } l = Math.sqrt(l) || 1; for (let i = 0; i < 4; i++) o.Q[k + i] /= l; }
    for (const k of ['x', 'y', 'z', 'pitch', 'roll', 'v', 'amp']) o[k] = lerp(a[k], b[k], t); o.yaw = a.yaw + Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)) * t; o.phase = a.phase + Math.atan2(Math.sin(b.phase - a.phase), Math.cos(b.phase - a.phase)) * t; o.air = a.air; o.breath = a.breath; o.mode = a.mode; o.sig = a.sig; const r = a.raw, s = b.raw; if (r) { o.raw = { ...r }; for (const k of ['P', 'W', 'pos', 'q', 'axis', 'bite', 'cam']) if (r[k] && s[k]) o.raw[k] = r[k].map((x, i) => lerp(x, s[k][i], t)); for (const k of ['Q', 'B', 'H', 'A', 'c', 'lag', 'turn', 'hard', 'age', 'fresh', 'jaw', 'face']) if (r[k] != null) o.raw[k] = lerp(r[k], s[k], t); if (r.F != null) o.raw.F = o.phase; } return o; }
}
export { blank, FISH };
