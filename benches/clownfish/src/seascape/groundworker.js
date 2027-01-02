// Lays out and bakes a ground away from the picture. Several of these work side by side; each makes the same place from the same card and seed.
import { place } from './ground.js'; import { boxed } from './mesh.js';
import { bakeBlock, maps, rugosity, strays, steepest, levelOf, thinReady } from './bake.js'; import { slim, packBlock, zip, openAll } from './pack.js';
import { groundPattern, GROUND } from './groundpattern.js';
let P = null, key = ''; const send = o => { const t = new Set(), seek = v => { if (!v || typeof v !== 'object') return; if (ArrayBuffer.isView(v)) return void t.add(v.buffer); for (const k in v) seek(v[k]); }; seek(o); postMessage(o, [...t]); }, need = q => { const k = q.card.id + q.seed; if (k !== key) { P = place(q.card, q.seed); key = k; } return P; };
/** Where the rock stands: windows round the large heaps, or the whole place. */
export const windows = P => { const l = P.heaps.filter(h => h.a > 3.5); return !P.heaps.length ? [[-P.half * .6, -P.half * .6, P.half * .6, P.half * .6]] : (l.length ? l : P.heaps.slice(0, 3)).map(h => [h.x - h.a, h.z - h.b, h.x + h.a, h.z + h.b]); };
onmessage = async e => { const q = e.data; await thinReady(); const t = performance.now();
  if (q.do === 'pattern') return send({ did: 'pattern', layer: q.layer, n: q.n, data: groundPattern(GROUND[q.layer], q.n, 3) });
  if (q.do === 'open') { try { const b = new Uint8Array(await (await fetch(q.url)).arrayBuffer()); const h = await openAll(b, q.card, s => send({ did: 'block', id: q.id, fine: true, s })); return send({ did: 'opened', id: q.id, bytes: b.length, most: Math.max(...h.sizes), in25: h.in25 }); } catch (x) { return send({ did: 'opened', id: q.id, failed: String(x) }); } }
  if (q.do === 'place') { const p = need(q); return send({ did: 'place', id: q.id, ripple: p.ripple, start: view(p), ms: performance.now() - t }); }
  if (q.do === 'block') { const p = need(q), b = bakeBlock(p, q.i, q.j, q.fine ? {} : { cell: 1 / 4, levels: [[200, .05, 2500]], slip: .04 }), s = slim(b); const out = { did: 'block', id: q.id, fine: q.fine, s, ms: performance.now() - t }; if (q.fine) { const m = strays(p, levelOf(b, 1), 1500); out.found = { p95: m.p95, in25: m.in25, tris: b.idx.map(a => a.length / 3), bytes: (await zip(packBlock(s))).length }; } return send(out); }
  if (q.do === 'solid') { const p = need(q), g = boxed(p.field, .2, [p.box[0], p.box[1], p.box[2], p.box[3], p.box[4] + 1, p.box[5]], .6, 'plain'), v = new Int8Array(g.v.length); for (let i = 0; i < v.length; i++) v[i] = Math.round(g.v[i] / .6 * 127); return send({ did: 'solid', id: q.id, solid: { v, n: g.n, step: g.step, at: [p.box[0], p.box[1], p.box[2]], unit: .6 / 127 } }); }
  if (q.do === 'ring') { const p = need(q); return send({ did: 'ring', id: q.id, base: grid(p) }); }
  if (q.do === 'numbers') { const p = need(q), l = windows(p).map(w => rugosity(p, .12, w)), n = l.reduce((a, b) => a + b.squares, 0); return send({ did: 'numbers', id: q.id, rugosity: l.reduce((a, b) => a + b.value * b.squares, 0) / n, steepest: steepest(p), holes: p.homes.length, loose: p.L.length, ms: performance.now() - t }); }
  if (q.do === 'maps') { const p = need(q); return send({ did: 'maps', id: q.id, maps: maps(p) }); }
};
/** Where a diver would first look from: a little off the largest heap, against the light. */
function view(p) { if (p.card.start) return p.card.start; const h = p.heaps[0]; if (!h) return { t: [0, 2, 0], a: .6, e: .1, r: 7 }; const s = [.81, .58]; let d = h.a * 1.3; for (; d > 0 && p.gap(h.x + s[0] * d, h.z + s[1] * d) > .05; d -= .1); return { t: [h.x + s[0] * (d - .5), p.sand(h.x + s[0] * d, h.z + s[1] * d) + .8, h.z + s[1] * (d - .5)], a: .62, e: .16, r: 4.6 }; }
/** Far floor on a wide grid, for the ring round the place. */
function grid(p) { const n = 65, s = 4, h = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) h[i + n * j] = p.base((i - 32) * s, (j - 32) * s); return { n, s, h }; }

