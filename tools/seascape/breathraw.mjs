// Runs the full breath once and keeps every bubble's way: node breathraw.mjs <folder of the breath> <out> <seed> <litres> <seconds of blowing> [deep] [seconds]
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [src, out, seed, V, dur, deep = 10, secs = 15] = process.argv.slice(2), { Breath, NL } = await import(pathToFileURL(path.resolve(src, 'src/breath.js')));
const B = new Breath({ seed: +seed, depth: +deep, ny: Math.round((+deep + .4) * 20), end: +deep - .1, full: 2400 });
const uid = new Int32Array(6400), born = [], lid = new Int32Array(NL), L = []; const P0 = B.parcel.bind(B), D0 = B.drop.bind(B), L0 = B.lump.bind(B);
let from = null; const track = (list, root) => { list.push({ t: B.t, root, k: [] }); return list.length - 1; };
/* a bubble torn from another left the mouth when that one did: the nearest one there is */
const rootAt = (x, y, z) => { if (y < .12) return B.t; let b = 1e9, r = B.t; for (let i = 0; i < NL; i++) if (B.on[i]) { const d = (B.Lx[i] - x) ** 2 + (B.Ly[i] - y) ** 2 + (B.Lz[i] - z) ** 2; if (d < b) { b = d; r = L[lid[i]].root; } } for (let i = 0; i < B.np - 1; i++) { const d = (B.x[i] - x) ** 2 + (B.y[i] - y) ** 2 + (B.z[i] - z) ** 2; if (d < b) { b = d; r = born[uid[i]].root; } } return r; };
B.parcel = (x, y, z, ...a) => { const i = P0(x, y, z, ...a); if (i >= 0) uid[i] = track(born, rootAt(x, y, z)); return i; };
B.drop = i => { const j = B.np - 1; born[uid[i]].end = B.t; if (i !== j) uid[i] = uid[j]; D0(i); };
B.lump = m => { const i = L0(m); if (i >= 0) lid[i] = track(L, -1); return i; };
B.breathe(+V, +dur); const T = +secs, h = 1 / 60, mouth = []; const t0 = Date.now();
for (let s = 0; s < T * 60; s++) { B.step(h); if (s % 2) continue; const t = B.t; mouth.push(B.mo.x, B.mo.z, B.mo.yaw); for (let i = 0; i < B.np; i++) born[uid[i]].k.push(t, B.x[i], B.y[i], B.z[i], B.d[i], B.n[i], B.sp[i]); for (let i = 0; i < NL; i++) if (B.on[i]) { const o = L[lid[i]]; if (o.root < 0) o.root = B.Ly[i] < .15 ? o.t : 0, o.root ||= rootAt(B.Lx[i], B.Ly[i], B.Lz[i]); o.k.push(t, B.Lx[i], B.Ly[i], B.Lz[i], B.La[i], B.LE[i], B.Lc[i], B.Ltx[i], B.Ltz[i], B.LA[4 * i], B.LA[4 * i + 1], B.LA[4 * i + 2], B.LA[4 * i + 3], B.LV[i], B.Lhold[i]); } if (s % 120 === 0) console.error(s / 60, B.np, B.nl, ((Date.now() - t0) / 1000).toFixed(1)); }
fs.writeFileSync(out, JSON.stringify({ seed: +seed, V: +V, dur: +dur, deep: +deep, T, mouth, p: born.map(o => ({ t: o.t, r: o.root, e: o.end, k: o.k.map(v => +v.toPrecision(5)) })).filter(o => o.k.length), L: L.map(o => ({ t: o.t, r: o.root, k: o.k.map(v => +v.toPrecision(5)) })).filter(o => o.k.length) }));
