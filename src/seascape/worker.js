// Grows and meshes away from the picture, so the hand never waits. Only the newest wish counts.
import { grow, build, measure, thinReady, ground, litter } from './colony.js';
import { pattern, LAYERS } from './pattern.js';
const kept = new Map(); let last = 0;
const send = (o) => { const t = []; const seek = v => { if (!v || typeof v !== 'object') return; if (ArrayBuffer.isView(v)) { t.push(v.buffer); return; } for (const k in v) seek(v[k]); }; seek(o); postMessage(o, [...new Set(t)]); };
// grown only as far as asked at first; all the way as soon as an older age is wished for
const growth = (card, seed, age) => { const k = card.id + seed, was = kept.get(k); if (!was || was.until < age) { if (kept.size > 12) kept.delete(kept.keys().next().value); const t = performance.now(), until = was ? card.growth.until : Math.min(card.growth.until, age * 1.04), G = grow(card, seed, until); kept.set(k, { G, until, ms: performance.now() - t }); } return kept.get(k); };
const slim = m => ({ pos: m.pos, nor: m.nor, idx: m.idx, mat: m.mat, ao: m.ao, off: m.off });
onmessage = async e => { const q = e.data; await thinReady();
  if (q.do === 'patterns') { const data = new Uint8Array(q.n * q.n * 4 * LAYERS.length), t = performance.now(); LAYERS.forEach((l, i) => data.set(pattern(l, q.n, i + 3, [1, 1.6, 1.1, .8, 1][i]), i * q.n * q.n * 4)); return send({ did: 'patterns', n: q.n, layers: LAYERS.length, data, ms: performance.now() - t }); }
  if (q.do === 'litter') return send({ did: 'litter', form: q.form, mesh: slim(litter(q.seed, 26, .34, 1.5, q.near, q.sticks)) });
  if (q.do === 'sand') { const g = ground(null, q.half, 160, 1, q.far); return send({ did: 'sand', ground: g, id: q.id }); }
  if (q.do === 'one') { last = q.id; await new Promise(r => setTimeout(r)); if (q.id !== last) return; const { G, ms } = growth(q.card, q.seed, q.age), t = performance.now(), tip = q.card.engine === 'tips', b = build(q.card, G, q.seed, q.age, q.rough ? { fine: tip ? (q.card.growth.spread ? .015 : .008) : .016, tris: 25000, sand: 90 } : { fine: tip ? (q.card.growth.spread && q.age > 5 ? .0054 : .0042) : .0066, tris: Math.min(q.tris, tip ? (q.card.growth.spread ? 48000 : 1e9) : 32000), sand: q.card.growth.spread ? 150 : 180 }); const ms2 = performance.now() - t; await new Promise(r => setTimeout(r)); if (q.id !== last && !q.rough) return;
    return send({ did: 'one', id: q.id, seed: q.seed, rough: !!q.rough, mesh: slim(b.mesh), sprigs: b.sprigs, ground: b.ground, box: b.box, found: q.rough ? null : measure(q.card, G, b, q.seed, q.age), ms: { grow: Math.round(ms), build: Math.round(ms2), steps: b.ms }, full: b.full }); }
  if (q.do === 'set') { const out = [], t = performance.now(); for (const c of q.cards) for (const v of c.kinds) { const { G } = growth(c.card, v.seed, v.age), b = build(c.card, G, v.seed, v.age, { fine: c.card.engine === 'tips' ? .0072 : .013, tris: 16000, levels: q.levels, small: false, sand: false }); out.push({ card: c.card.id, at: v.at, levels: b.levels.map(slim), box: b.box }); postMessage({ did: 'step', id: q.id }); } return send({ did: 'set', id: q.id, kinds: out, ms: performance.now() - t }); }
};
