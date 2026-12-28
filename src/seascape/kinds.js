// The few shapes that are drawn many times: grown from their cards, measured, and packed into one small file.
// Plain sums, no drawing library; runs in a worker and in node.
import { grow, build, thinReady } from './colony.js';
import { growForm } from './forms.js';
import { zip, unzip } from './pack.js';
export const LEVELS = [6000, 2000, 600, 130], WAYS = 24;
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;

/** A card with some of its numbers changed, as a mix asks for it. */
export function changed(card, w) { const o = structuredClone(card), put = (a, b) => { for (const k in b) if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k]) put(a[k], b[k]); else a[k] = b[k]; }; if (w) put(o, w); if (w?.stones?.count === 0) delete o.stones.block; return o; }
/** Short sum over the text of the cards: tells whether a packed file still belongs to them. */
export function mark(list) { let h = 2166136261; for (const c of JSON.stringify(list)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0).toString(16); }
export const markOf = (mix, cards) => mark(mix.kinds.map(k => [k.id, k.with || 0, k.trim || 0, k.grow, cards[k.card]]));

/** Numbers the settler needs of one shape. Measured on the mesh, so any kind of growth will do. */
export function outline(m) {
  const N = m.pos.length / 3, p = m.pos, W = WAYS, far = new Float32Array(W), reach = new Float32Array(W), foot = new Float32Array(W); let top = 0, low = 0;
  for (let i = 0; i < N; i++) { top = Math.max(top, p[i * 3 + 1]); low = Math.min(low, p[i * 3 + 1]); }
  let root = 0; const rows = new Float32Array(8), lowest = new Float32Array(W).fill(9), c = [], s = []; for (let k = 0; k < W; k++) { c.push(Math.cos(k / W * 2 * Math.PI)); s.push(Math.sin(k / W * 2 * Math.PI)); }
  for (let i = 0; i < N; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], r = Math.hypot(x, z), k = Math.round((Math.atan2(z, x) / (2 * Math.PI) + 1) * W) % W; if (r > reach[k]) { reach[k] = r; lowest[k] = y; } if (y > Math.max(low + .003, -.008) && y < Math.max(.03, top * .08)) foot[k] = Math.max(foot[k], r); if (y > -.004) { const q = Math.min(7, Math.max(0, y / top * 8 | 0)); rows[q] = Math.max(rows[q], r); } else root = Math.max(root, r); for (let j = 0; j < W; j++) { const v = x * c[j] + z * s[j]; if (v > far[j]) far[j] = v; } }
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length; let area = 0; for (let k = 0; k < W; k++) area += .5 * reach[k] * reach[(k + 1) % W] * Math.sin(2 * Math.PI / W); area = Math.max(area, .8 * Math.PI * mean(reach) ** 2);
  const r3 = a => Array.from(a, v => +v.toFixed(4)), wide = Math.sqrt(area / Math.PI) * 2;
  // free height below the rim: how high the lowest outer part of the shape hangs
  let under = 9; for (let i = 0; i < N; i++) { const r = Math.hypot(p[i * 3], p[i * 3 + 2]); if (r > wide * .3 && r < wide * .42 && p[i * 3 + 1] < under) under = p[i * 3 + 1]; }
  if (mean(foot) > wide * .3) under = 0; // it stands on its whole width
  // a shape that hangs out from a stem is two bodies: a stem of radius stem[0], and from height stem[1] on all the rest
  let q = 0; while (q < 7 && rows[q] < wide * .3) q++; const stem = q >= 3 && under > top * .3 ? [+Math.max(root, ...rows.slice(0, q)).toFixed(4), +(q / 8 * top).toFixed(4)] : null;
  return { stem, far: r3(far), reach: r3(reach), rimY: r3(lowest), foot: r3(foot), rows: r3(rows), high: +top.toFixed(4), low: +low.toFixed(4), wide: +wide.toFixed(4), area: +area.toFixed(5), under: +cl(under, 0, 9).toFixed(3) };
}

const lv0 = b => b.levels[0], OWN = ['plates', 'cap', 'vessel', 'bush', 'tree', 'net'];
/** The same shape set lower by d: what then lies well under its new foot is left out. A dome so stands on its wide middle, not on a narrow base. */
function sunk(m, d, lump = null) { const down = lump ? Math.round(d / lump[0] * 16) : 0, pos = m.pos.slice(), keep = []; if (lump) d = down * lump[0] / 16; let H = 0; for (let i = 1; i < pos.length; i += 3) { pos[i] -= d; H = Math.max(H, pos[i]); } for (let t = 0; t < m.idx.length; t += 3) if (Math.max(pos[m.idx[t] * 3 + 1], pos[m.idx[t + 1] * 3 + 1], pos[m.idx[t + 2] * 3 + 1]) > -.13 * H) keep.push(m.idx[t], m.idx[t + 1], m.idx[t + 2]); const to = new Map(), idx = Uint32Array.from(keep, v => { if (!to.has(v)) to.set(v, to.size); return to.get(v); }), n = to.size, o = { pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), idx, mat: new Uint8Array(n * 4), ao: new Uint8Array(n) }; for (const [v, k] of to) { for (let c = 0; c < 3; c++) { o.pos[k * 3 + c] = pos[v * 3 + c]; o.nor[k * 3 + c] = m.nor[v * 3 + c]; } for (let c = 0; c < 4; c++) o.mat[k * 4 + c] = m.mat[v * 4 + c]; if (lump) o.mat[k * 4 + 3] = down; o.ao[k] = m.ao[v]; } return o; }

/** Grows one variant and gives its levels. */
export async function growKind(kind, i, card) { await thinReady(); const g = kind.grow[i], trim = g.trim ?? kind.trim, c = changed(changed(card, kind.with), g.with); if (OWN.includes(c.engine)) { const f = await growForm(c, g.seed, g.age), lv = f.levels.map(m => ({ pos: m.pos, nor: m.nor, idx: m.idx, mat: m.mat, ao: m.ao })).map(m => trim ? sunk(m, trim * outline(f.levels[0]).high) : m), o = outline(lv[0]); if (kind.foot) o.foot = o.foot.map(() => kind.foot); if (kind.measure === 'high') o.wide = o.high; /* what grows upright in a plane or as a tree is sized by its height */ return { kind: kind.id, card: kind.card, at: i, seed: g.seed, age: g.age, levels: lv, ...(f.net ? { net: f.net } : {}), ...o }; }
  const G = grow(c, g.seed, Math.min(c.growth.until, g.age * 1.04)), tips = card.engine === 'tips';
  const b = build(c, G, g.seed, g.age, { fine: tips ? .0066 : .011, tris: 16000, levels: LEVELS, small: false, sand: 0 }), lv = b.levels.map(m => ({ pos: m.pos, nor: m.nor, idx: m.idx, mat: m.mat, ao: m.ao, lump: m.lump })).map(m => trim ? { ...sunk(m, trim * outline(lv0(b)).high, m.lump), lump: m.lump } : m);
  return { kind: kind.id, card: kind.card, at: i, seed: g.seed, age: g.age, levels: lv, ...outline(lv[0]) }; }

// ---- one file for all: whole numbers, one byte row per part, gzip ----
const bytes = a => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
const split = a => { const b = bytes(a), n = a.length, o = new Uint8Array(n * 2); for (let i = 0; i < n; i++) { o[i] = b[i * 2]; o[i + n] = b[i * 2 + 1]; } return o; }, join2 = b => { const n = b.length / 2, o = new Uint8Array(n * 2); for (let i = 0; i < n; i++) { o[i * 2] = b[i]; o[i * 2 + 1] = b[i + n]; } return new Int16Array(o.buffer); };
export async function packKinds(list, head) { const parts = [], H = { ...head, kinds: list.map(k => { const o = { ...k }; o.levels = k.levels.map(m => { const n = m.pos.length / 3, big = Math.max(...Array.from(m.pos, Math.abs)), P = new Int16Array(n * 3), D = new Int16Array(n * 3), I = new Int16Array(m.idx.length); for (let i = 0; i < n * 3; i++) P[i] = Math.round(m.pos[i] / big * 32767); for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) D[i + c * n] = (P[i * 3 + c] - (i ? P[i * 3 - 3 + c] : 0)) << 16 >> 16; for (let i = 0; i < I.length; i++) I[i] = m.idx[i] - (i ? m.idx[i - 1] : 0); const N = new Int8Array(n * 3); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) N[i + c * n] = Math.round(m.nor[i * 3 + c] * 127); const M = new Uint8Array(n * 5); for (let i = 0; i < n; i++) { for (let c = 0; c < 4; c++) M[i + c * n] = m.mat[i * 4 + c]; M[i + 4 * n] = m.ao[i]; } parts.push(split(D), bytes(N), M, split(I)); return { n, t: I.length, big, ...(m.lump ? { lump: m.lump } : {}) }; }); if (k.net) { parts.push(split(k.net.p), split(k.net.e)); o.net = { at: k.net.at, size: k.net.size, p: k.net.p.length, e: k.net.e.length }; } return o; }) };
  const j = new TextEncoder().encode(JSON.stringify(H)), all = new Uint8Array(4 + j.length + parts.reduce((a, p) => a + p.length, 0)); new DataView(all.buffer).setInt32(0, j.length, true); all.set(j, 4); let at = 4 + j.length; for (const p of parts) { all.set(p, at); at += p.length; } return zip(all); }
export async function openKinds(z) { const b = await unzip(z), n = new DataView(b.buffer, b.byteOffset).getInt32(0, true), H = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))); let at = 4 + n; const take = l => { const s = b.slice(at, at + l); at += l; return s; };
  for (const k of H.kinds) { k.levels = k.levels.map(({ n, t, big, lump }) => { const D = join2(take(n * 6)), N = new Int8Array(take(n * 3).buffer), M = take(n * 5), I = join2(take(t * 2)), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), mat = new Uint8Array(n * 4), ao = new Uint8Array(n), idx = new Uint32Array(t); for (let c = 0; c < 3; c++) { let v = 0; for (let i = 0; i < n; i++) { v = (v + D[i + c * n]) << 16 >> 16; pos[i * 3 + c] = v / 32767 * big; nor[i * 3 + c] = N[i + c * n] / 127; } } for (let i = 0; i < n; i++) { for (let c = 0; c < 4; c++) mat[i * 4 + c] = M[i + c * n]; ao[i] = M[i + 4 * n]; } let v = 0; for (let i = 0; i < t; i++) idx[i] = v += I[i]; return { pos, nor, idx, mat, ao, lump }; }); if (k.net) { const p = join2(take(k.net.p * 2)), e = join2(take(k.net.e * 2)); k.net = { ...k.net, p, e: new Uint16Array(e.buffer) }; } } return H; }
