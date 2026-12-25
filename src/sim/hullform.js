// The hull as the water simulation sees it: for every station and distance off the centreline, where the plating starts below and ends above.

export const NS = 256, NZ = 32, ZMAX = 4, SPLIT = 1.6;
/** Tables over (station, |z|): r lowest point of the hull there, g highest (the deck at most), in boat metres; 99 where there is no hull. bmax: widest half-breadth per station. deck: deck height and half-width per station. */
export function hullTables(b, beamAt, linesOf) { // the two functions of hull.js are handed in, so that this file stands alone
  const L = linesOf(b), t = new Float32Array(NS * NZ * 4), bmax = new Float32Array(NS), deck = new Float32Array(NS * 2);
  for (let i = 0; i < NS; i++) { const x = (i + .5) / NS * b.L, D = L.D(x), ys = [], bs = []; for (let y = -6; y <= D - .02; y += .05) { ys.push(y); bs.push(beamAt(b, x, y)); } const m = Math.max(...bs, 0); bmax[i] = m; deck[i * 2] = D; deck[i * 2 + 1] = beamAt(b, x, D - .05);
    for (let j = 0; j < NZ; j++) { const z = Math.min(j / (NZ - 1) * ZMAX, Math.max(m - .01, 0)), o = (j * NS + i) * 4; let lo = 99, hi = -99; for (let k = 0; k < ys.length; k++) if (bs[k] >= z) { if (lo > 98) lo = ys[k]; hi = ys[k]; } if (hi > D - .12) hi = D; t[o] = lo; t[o + 1] = hi; t[o + 2] = m; t[o + 3] = D; } }
  return { t, bmax, deck, L: b.L, wl: b.wl, y1: b.wl - SPLIT };
}
/** Height of the immersed column in the two slabs above a point given in boat coordinates (x along, y the sea surface there, z across). dz: cell size, for the edge. */
export function columnAt(T, x, y, z, dz) {
  const s = x / T.L; if (s <= 0 || s >= 1) return [0, 0]; const fi = Math.min(NS - 1.001, Math.max(0, s * NS - .5)), i = Math.floor(fi), u = fi - i, az = Math.abs(z), fj = Math.min(az / ZMAX, 1) * (NZ - 1), j = Math.min(NZ - 2, Math.floor(fj)), v = fj - j;
  const at = c => { const q = (a, b) => T.t[(b * NS + a) * 4 + c]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; };
  const m = at(2), cov = Math.max(0, Math.min(az + dz / 2, m) - Math.max(az - dz / 2, -m)) / dz; if (cov <= 0) return [0, 0]; const lo = at(0), top = Math.min(y, at(1));
  return [Math.max(0, Math.min(top, T.y1) - lo) * cov, Math.max(0, top - Math.max(lo, T.y1)) * cov];
}
