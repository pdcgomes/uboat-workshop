// More forms of standing life, each grown by its own rule from a card. engine: "plates", "cap", "vessel", "bush", "tree", "net". Four levels, one light, numbers measured on the result.
import { growPlates, growCap, growVessel, open, carry, held } from './sheet.js'; import { growBush, growTree, meshOf } from './tuft.js'; import { growNet, netMesh, netPicture, slimNet, solidity } from './fan.js'; import { thinReady, thin, openEdges } from './mesh.js';
const steps = { plates: [[62, 9], [34, 6], [15, 4], [7, 2]], cap: [[72, 34], [44, 21], [24, 11], [10, 7]], vessel: [[110, 24], [60, 14], [24, 9], [11, 6]] };
/** levels: how many of the four are wanted. */
export async function growForm(card, seed, age, { with: w = {} } = {}) {
  await thinReady(); const e = card.engine; let levels, G, net = null;
  if (steps[e]) { G = e === 'plates' ? growPlates(card, seed, age, w.form || card.form) : e === 'cap' ? growCap(card, seed, age) : growVessel(card, seed, age); levels = steps[e].map(([a, b], i) => { const k = e === 'plates' ? Math.sqrt(4 / (G.parts.length + 1)) : 1; return G.make(Math.max(e === 'plates' ? 4 : 5, Math.round(a * k)), Math.max(2, Math.round(b * (e === 'plates' ? Math.sqrt(k) : 1)))); }); levels.forEach((m, i) => { m.ao = i ? carry(levels[0], m) : open(m, { floor: -.01, cells: e === 'plates' ? 40 : 30 }); }); }
  else if (e === 'bush' || e === 'tree') { G = e === 'bush' ? growBush(card, seed, age) : growTree(card, seed, age); const big = e === 'bush' ? G.R : G.H; levels = meshOf(G, e === 'bush' ? Math.max(.0036, Math.min(.0058, big * .032)) : Math.max(.0036, big * .014), [6000, 2000, 600, 140], e === 'bush' ? 0 : -9); }
  else if (e === 'net') { G = growNet(card, seed, age); net = slimNet(G); const upTo = (most, n, o) => { let t = G.w0 * 1.5, m; do { m = netMesh(G, n, { ...o, over: t }); t *= 1.25; } while (m.idx.length / 3 > most && t < 1); return m; }; levels = [upTo(4500, 20, { step: 2, sides: 6 }), upTo(1300, 12, { step: 3, sides: 4 }), upTo(400, 7, { step: 5, sides: 3 }), netMesh(G, 4, null)]; for (const m of levels) m.ao = new Uint8Array(m.pos.length / 3).fill(235); }
  else throw new Error('no such engine: ' + e); return { levels, net, G, engine: e };
}
/** Numbers of one grown thing, in the units of its card. */
export function formNumbers(card, f, age) {
  const m = f.levels[0], p = m.pos, G = f.G, o = {}, r2 = v => +v.toFixed(2); let x0 = 9, x1 = -9, z0 = 9, z1 = -9, y1 = 0; for (let i = 0; i < p.length; i += 3) if (p[i + 1] > 0) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); z0 = Math.min(z0, p[i + 2]); z1 = Math.max(z1, p[i + 2]); y1 = Math.max(y1, p[i + 1]); } o.width = r2(Math.max(x1 - x0, z1 - z0) * 100); o.height = r2(y1 * 100);
  if (f.engine === 'bush') { // thickness: twice the way from each tip's axis to the skin; distance: that of an even lattice with as many tips on the outer skin
    o.branch = r2(widthAt(m, G.tips, G.width) * 1000); o.ratio = r2(Math.sqrt(1.1547 * 2 * Math.PI * G.R * G.R * .92 / G.tips.length) * 1000 / o.branch); o.tips = G.tips.length; }
  if (f.engine === 'net') { const pic = netPicture(f.net, 1024), s = solidity(pic, 1024), w = median(G.E.map(q => q[2] * 2)); o.strand = r2(w * 1000); let L = 0; for (const [a, b] of G.E) L += Math.hypot(G.X[a] - G.X[b], G.Y[a] - G.Y[b]); o.covered = r2(s * 100); o.gap_ratio = r2(gapsOf(pic, 1024) / (w * 1024 / G.size)); o.yearly = r2(G.high * 100 / age); o.knots = G.X.length; o.flat = r2((z1 - z0) / (x1 - x0)); }
  if (f.engine === 'vessel') { o.volume = r2(held(m) * 1000); o.ribs = G.ribs; o.mouth = r2(G.mouth * 100); o.closed = openEdges(m); }
  if (f.engine === 'plates') { o.plates = G.parts.length; o.thick = r2(card.growth.thick * 1000); let A = 0, B = 0; for (let t = 0; t < m.idx.length; t += 3) { const [a, b, c] = [m.idx[t] * 3, m.idx[t + 1] * 3, m.idx[t + 2] * 3], u = [0, 1, 2].map(i => p[b + i] - p[a + i]), v = [0, 1, 2].map(i => p[c + i] - p[a + i]); A += .5 * Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]); } B = Math.PI / 4 * (x1 - x0) * (z1 - z0); o.surface = r2(A / B); }
  if (f.engine === 'cap') { o.folds = G.folds; o.fold_high = r2(G.high * 100); o.closed = openEdges(m); } if (f.engine === 'tree') { o.bunches = G.bunches; } return o;
}
const median = a => { const b = Array.from(a).sort((x, y) => x - y); return b[b.length >> 1]; };
/** Middle width of the gaps along straight cuts through the net, in dots. */
function gapsOf(pic, n) { const L = []; for (let j = 20; j < n; j += 17) { let last = -1; for (let i = 0; i < n; i++) if (pic[(i + n * j) * 4 + 1] > 127) { if (last >= 0 && i - last > 1) L.push(i - last - 1); last = i; } } return median(L) || 0; }
function widthAt(m, tips, w) { const W = []; for (const t of tips) { let s = 0, c = 0; for (let i = 0; i < m.pos.length; i += 3) { const x = m.pos[i] - t[0], y = m.pos[i + 1] - t[1], z = m.pos[i + 2] - t[2], d = Math.hypot(x, y, z); if (d < w * .75) { s += d; c++; } } if (c > 3) W.push(2 * s / c); } return median(W); }
