// A small learner: from what the animal feels to what it asks of its muscles. Plain JavaScript, no node in it: the same file runs in the page.
//   const N = new Net(weights), orders = new Float32Array(8); each 1/30 s: N.act(E.feel(), E.n, will, orders); E.ask(orders); E.step(4); at a new meeting N.forget().
// will: { fine (see sense), pace (m/s it likes to go when calm), eager (-1 calm .. 1 hunts), patience (-1 lets it go after a miss .. 1 comes round again) }: the character, given from the card or the situation, never learned.
// One hidden layer and four numbers of memory of its own (two quick, two slow).
// Left and right are the same animal: every answer is the mean of the answer to what it feels and the mirrored answer to the mirrored feeling. So it cannot have a handed trick,
// and every try teaches both sides. Upright feelings are `even`, sideways ones `odd` (they change sign in a mirror).
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

/** The feelings made handy. x: gets them; gives how many. Sizes in body lengths, so that a small one and a large one are the same learner. */
export const SENSES = [ // [name, 1 even | -1 odd]
  ['beat sine', -1], ['beat cosine', -1], ['beat', 1], ['stroke', 1], ['fast muscle', 1], ['tired', 1],
  ['way ahead', 1], ['way up', 1], ['way right', -1], ['rolling', -1], ['turning', -1], ['pitching', 1], ['nose up', 1], ['back up', 1], ['lean', -1], ['near the surface', 1],
  ['neck bend', -1], ['front bend', -1], ['loin bend', -1], ['tail bend', -1], ['jaw open', 1], ['jaw rate', 1], ['jaw muscle', 1], ['head lift', 1], ['fins together', 1], ['fins apart', -1],
  ['aim ahead', 1], ['aim up', 1], ['aim right', -1], ['aim up, fine', 1], ['aim right, fine', -1], ['aim above level', 1], ['distance', 1], ['near', 1], ['at the mouth', 1], ['near and up', 1], ['near and right', -1],
  ['closing', 1], ['aim moves up', 1], ['aim moves right', -1], ['thick', 1], ['squeeze', 1], ['pull', 1], ['held', 1], ['sunk in', 1], ['left of it', 1], ['pressed', 1],
  ['will: pace', 1], ['will: eager', 1], ['will: patience', 1], ['has just bitten', 1]];
export const NS = SENSES.length, HID = 20, MEM = 4, OUT = 8, NO = OUT + MEM;
const SG = Float32Array.from(SENSES, s => s[1]), MG = [1, -1, 1, -1] /* memory: even, odd */, TAU = [.15, .15, .9, .9] /* s */;
// orders as the net gives them: stroke, beat, bend (odd), head, jaw, fins together, fins apart (odd), urgency
const OG = [1, 1, -1, 1, 1, 1, -1, 1];
export const NI = NS + MEM, NP0 = NI * HID + HID + HID * NO + NO, NP = NP0 + OUT; // and eight more: what having bitten changes at once in each order, without the detour (sideways orders take none of it)

export function sense(f, n, w, x) {
  const j = 16 + n - 1, t = j + 6, m = t + 8, q = (n - 1) / 3; let k = 0;
  x[k++] = f[0]; x[k++] = f[1]; x[k++] = 2 * f[2]; x[k++] = f[3]; x[k++] = f[4]; x[k++] = f[5];
  x[k++] = 3 * f[6]; x[k++] = 7 * f[7]; x[k++] = 7 * f[8]; x[k++] = 3 * f[9]; x[k++] = 3 * f[10]; x[k++] = 3 * f[11]; x[k++] = 2.5 * f[12]; x[k++] = f[13]; x[k++] = 2 * f[14]; x[k++] = Math.exp(-10 * Math.max(0, f[15]));
  x[k++] = 2 * f[16]; for (let b = 0; b < 3; b++) { let s = 0, c = 0; for (let i = Math.round(b * q); i < Math.round((b + 1) * q); i++) { s += f[16 + i]; c++; } x[k++] = 3.5 * s / c; }
  x[k++] = f[j]; x[k++] = f[j + 1]; x[k++] = f[j + 2]; x[k++] = f[j + 3]; x[k++] = (f[j + 4] + f[j + 5]) / 2; x[k++] = (f[j + 4] - f[j + 5]) / 2;
  const a = f[t], u = f[t + 1], r = f[t + 2], d = Math.atanh(clamp(f[t + 3], 0, .9999)) /* lengths */, near = Math.exp(-d / .4), at = Math.exp(-d / (w.fine || .08)) /* fine: about the size of the mouth, for a kind whose mouth is not the great white's */;
  x[k++] = a; x[k++] = u; x[k++] = r; x[k++] = Math.tanh(5 * u); x[k++] = Math.tanh(5 * r); x[k++] = clamp(3 * (a * f[12] + u * f[13] + r * f[14]), -1.5, 1.5); x[k++] = .6 * Math.log(d + .05); x[k++] = near; x[k++] = at; x[k++] = near * u; x[k++] = near * r;
  x[k++] = -3 * f[t + 4]; x[k++] = 4 * f[t + 5]; x[k++] = 4 * f[t + 6]; x[k++] = f[t + 7];
  x[k++] = f[m]; x[k++] = .5 * f[m + 1]; x[k++] = f[m + 2]; x[k++] = f[m + 3]; x[k++] = f[m + 4]; x[k++] = f[m + 5];
  x[k++] = w.pace - 1; x[k++] = w.eager; x[k++] = w.patience; x[k++] = 0; /* has just bitten: the net keeps that itself (act) */ return k; }

export class Net {
  constructor(w) { this.w = w ? Float32Array.from(w) : new Float32Array(NP); this.m = new Float32Array(MEM); this.x = new Float32Array(NI); this.z = new Float32Array(NI); this.h = new Float32Array(HID); this.a = new Float32Array(NO); this.b = new Float32Array(NO); this.on = new Float32Array(OUT); this.forget(); }
  forget() { this.m.fill(0); this.wide = false; this.ago = 99; }
  /** It feels that it has bitten: the jaws were wide and have shut, and nothing is held. Full for two seconds, then it fades. Without it the moment after a bite felt like the one before the strike, and it stayed drawn up for the next. */
  bitten(f, n, dt) { const j = 16 + n - 1, open = f[j], held = f[j + 16] > .5; this.ago += dt; if (held) { this.ago = 99; this.wide = true; } else if (open > .45) this.wide = true; else if (this.wide && open < .2) { this.wide = false; this.ago = 0; } return this.ago < 2 ? 1 : Math.exp((2 - this.ago) / .8); }
  /** One side: inputs x to raw answers o (before the last bend). */
  raw(x, o) { const w = this.w, h = this.h; let k = 0; for (let i = 0; i < HID; i++) { let s = 0; for (let j = 0; j < NI; j++) s += w[k++] * x[j]; h[i] = Math.tanh(s + w[k++]); } for (let i = 0; i < NO; i++) { let s = 0; for (let j = 0; j < HID; j++) s += w[k++] * h[j]; o[i] = s + w[k++]; } }
  act(f, n, will, out, dt = 1 / 30) { const { x, z, a, b, m, on } = this; sense(f, n, will, x); const sat = x[NS - 1] = this.bitten(f, n, dt); for (let j = 0; j < MEM; j++) x[NS + j] = m[j]; for (let j = 0; j < NS; j++) z[j] = x[j] * SG[j]; for (let j = 0; j < MEM; j++) z[NS + j] = m[j] * MG[j];
    this.raw(x, a); this.raw(z, b); for (let i = 0; i < OUT; i++) on[i] = Math.tanh((a[i] + OG[i] * b[i]) / 2 + (OG[i] > 0 ? this.w[NP0 + i] * sat : 0)); for (let j = 0; j < MEM; j++) m[j] += (Math.tanh((a[OUT + j] + MG[j] * b[OUT + j]) / 2) - m[j]) * Math.min(1, dt / TAU[j]);
    return orders(on, out); } }
/** From the net's eight (fins together, fins apart) to the border's eight (right fin, left fin), and back. */
export const orders = (on, out) => { for (let i = 0; i < 5; i++) out[i] = on[i]; out[5] = clamp(on[5] + on[6], -1, 1); out[6] = clamp(on[5] - on[6], -1, 1); out[7] = on[7]; return out; };
export const unorders = (a, on) => { for (let i = 0; i < 5; i++) on[i] = a[i]; on[5] = (a[5] + a[6]) / 2; on[6] = (a[5] - a[6]) / 2; on[7] = a[7]; return on; };
export const MIRROR = { SG, OG, MG };
