// Two bodies meeting at a mouth: squeeze, hold, slip, tear. Shared; no kind is named. Everything here is a pair of equal and opposite forces between the two bodies
// (tree.js, Body.push), so what one gains in momentum the other loses; springs here only give back what was put into them, and every slip or brake takes energy away.
//   squeeze: the prey is a round bar along its length; the mouth meets the ball of it that is nearest. Each row of teeth, upper and lower, is a line along its jaw; where the line is inside the ball it is pressed out of it by the flesh (a spring with a brake).
//     Two rows on opposite sides squeeze it; rows that meet it off its middle push it out of the mouth or into it, as a real mouthful slips.
//   hold: each row holds the prey at the place where it went in, by a short spring, with no more force than `grip` times its own pressing; beyond that the flesh slides through the teeth.
//   bitten through: flesh pressed by a row resists with k times the depth; where the closing muscle is stronger than that all the way, the rows meet and the mouthful is cut out.
//   tear: the prey's flesh bears `strength` newtons at a bite; pulled harder for long enough a piece of `piece` kg comes away in the mouth and the prey is free.
//   ram: the head cannot pass through the prey: a round head against a round prey, pressed apart.
import { Body, RHO } from './tree.js';

/** A lump of flesh as a body of one piece: a bait, or a stand-in for a fish until it has a card of its own. o: mass kg, r (half thickness) m, len m, strength N, piece kg. */
export function lump(o = {}) { const m = o.mass ?? 30, len = o.len ?? .8, r = o.r ?? Math.sqrt(m / (1050 * Math.PI * len)), am = RHO * Math.PI * r * r * len, cf = o.cf ?? .01;
  const b = new Body([{ m, vol: m / (o.density ?? RHO) /* as heavy as the water unless told otherwise */, c: [0, 0, 0], ic: [m * r * r / 2, m * len * len / 12, m * len * len / 12], am: [.1 * m, am, am], ai: [0, am * len * len / 12, am * len * len / 12], rad: r, drag: { ax: cf * 2 * Math.PI * r * len + .3 * Math.PI * r * r, ay: 2 * r * len, az: 2 * r * len, rx: .1 * len * r ** 4, ry: 2 * r * len ** 4 / 32, rz: 2 * r * len ** 4 / 32 }, lift: { y: 0, z: 0 } }], [], { sea: o.sea });
  b.r = r; b.len = len; b.strength = o.strength ?? 3000; b.pieceKg = o.piece ?? Math.min(.4 * m, 12); b.whole = m; b.left = 1; return b; }

export class Teeth {
  /** a: the biter. up: [piece, x, y, z, x2, y2, z2]: the upper row of teeth as a line on that piece, from the front teeth to the last ones near the corner of the mouth; low: the same on the lower jaw; head: [piece, x, y, z, radius], what of the head cannot pass through the prey.
   *  o: grip, k (N/m of flesh pressed in), hold (N/m), tough (s it bears its strength before it tears), brake (N s/m). */
  constructor(a, up, low, head, o = {}) { Object.assign(this, { a, up, low, head, grip: 2.5, k: 3e4, hold: 3e4, tough: .25, brake: 600, back: .3 }, o); this.row = [up, low].map(at => ({ at, F: [0, 0, 0], B: [0, 0, 0], X: [0, 0, 0], V: [0, 0, 0], J: [0, 0, 0], VJ: [0, 0, 0], an: [0, 0, 0], aj: [0, 0, 0], in: false, N: 0, f: 0, pen: 0 })); this.U = this.row[0].F; this.C = [0, 0, 0]; this.VC = [0, 0, 0]; this.A = [0, 0, 0]; this.VA = [0, 0, 0]; this.H = [0, 0, 0]; this.VH = [0, 0, 0]; this.reset(); }
  reset() { for (const r of this.row) { r.in = false; r.N = r.f = r.pen = 0; } this.held = false; this.N = 0; this.pull = 0; this.between = 0; this.gap = 0; this.dist = 9; this.wear = 0; this.bitten = 0; this.free = 0; this.ram = 0; this.work = 0; this.through = 0; this.top = 0; }
  /** b: the prey (its first piece is what can be bitten). Call when both bodies know where they are (kin), before both are stepped; h: the step. */
  apply(b, h) {
    const { a, C, VC, A, VA, H, VH } = this, r = b.r, R = b.R, p = b.p, r0 = this.row[0], r1 = this.row[1]; a.point(r0.at[0], r0.at[1], r0.at[2], r0.at[3], r0.F); a.point(r1.at[0], r1.at[1], r1.at[2], r1.at[3], r1.F);
    // the prey is a round bar along its own length; what the mouth meets is the ball of it nearest the mouth
    { const half = Math.max(0, b.len / 2 - r), mx = (r0.F[0] + r1.F[0]) / 2 - p[0], my = (r0.F[1] + r1.F[1]) / 2 - p[1], mz = (r0.F[2] + r1.F[2]) / 2 - p[2], t = Math.min(half, Math.max(-half, mx * R[0] + my * R[3] + mz * R[6])); this.along = t; b.point(0, t, 0, 0, C, VC); } if (this.free > 0) this.free -= h; /* a torn piece is in the mouth: the prey is let go for a moment */
    let Nsum = 0, pens = 0, both = 0, fx0 = 0, fy0 = 0, fz0 = 0, pw = 0;
    for (const T of this.row) { const X = T.X, V = T.V, F = T.F, B = T.B, at = T.at; a.point(at[0], at[1], at[2], at[3], F); a.point(at[0], at[4], at[5], at[6], B);
      // the place on the row nearest the middle of the prey
      const sx = B[0] - F[0], sy = B[1] - F[1], sz = B[2] - F[2], u = Math.min(1, Math.max(0, ((C[0] - F[0]) * sx + (C[1] - F[1]) * sy + (C[2] - F[2]) * sz) / (sx * sx + sy * sy + sz * sz))), jx = at[1] + u * (at[4] - at[1]), jy = at[2] + u * (at[5] - at[2]), jz = at[3] + u * (at[6] - at[3]); a.point(at[0], jx, jy, jz, X, V);
      const dx = X[0] - C[0], dy = X[1] - C[1], dz = X[2] - C[2], d = Math.hypot(dx, dy, dz), pen = r - d; T.N = T.f = 0; T.pen = Math.max(0, pen);
      if (pen <= 0 || d < 1e-6 || this.free > 0) { T.in = false; continue; }
      // where that is in the prey, and how the flesh there moves
      const qx = X[0] - p[0], qy = X[1] - p[1], qz = X[2] - p[2], lx = R[0] * qx + R[3] * qy + R[6] * qz, ly = R[1] * qx + R[4] * qy + R[7] * qz, lz = R[2] * qx + R[5] * qy + R[8] * qz; b.point(0, lx, ly, lz, A, VA);
      const nx = dx / d, ny = dy / d, nz = dz / d, vn = (V[0] - VA[0]) * nx + (V[1] - VA[1]) * ny + (V[2] - VA[2]) * nz /* going in: negative */, N = Math.max(0, (vn > 0 ? this.back : 1) * this.k * pen - this.brake * vn) /* flesh that has been pressed in or cut pushes back with only a part of the force it took: a bite does not bounce */; T.N = N;
      a.push(at[0], X[0], X[1], X[2], N * nx, N * ny, N * nz); b.push(0, X[0], X[1], X[2], -N * nx, -N * ny, -N * nz); pw += N * vn; Nsum += N; pens += pen; both++;
      // hold: the teeth that went in stay where they went in; the place on the jaw and the place in the prey are tied by a short spring, no stronger than grip times the pressing. Beyond that the flesh slides through the teeth
      if (!T.in) { T.in = true; T.an[0] = lx; T.an[1] = ly; T.an[2] = lz; T.aj[0] = jx; T.aj[1] = jy; T.aj[2] = jz; }
      const an = T.an, aj = T.aj, J = T.J, VJ = T.VJ; a.point(at[0], aj[0], aj[1], aj[2], J, VJ); b.point(0, an[0], an[1], an[2], A, VA); let ex = J[0] - A[0], ey = J[1] - A[1], ez = J[2] - A[2]; const e = Math.hypot(ex, ey, ez), most = this.grip * N;
      if (this.hold * e > most && e > 1e-9) { const keep = most / (this.hold * e), mx = ex * (1 - keep), my = ey * (1 - keep), mz = ez * (1 - keep); an[0] += R[0] * mx + R[3] * my + R[6] * mz; an[1] += R[1] * mx + R[4] * my + R[7] * mz; an[2] += R[2] * mx + R[5] * my + R[8] * mz; ex *= keep; ey *= keep; ez *= keep; b.point(0, an[0], an[1], an[2], A, VA); }
      let gx = this.hold * ex + this.brake * (VJ[0] - VA[0]), gy = this.hold * ey + this.brake * (VJ[1] - VA[1]), gz = this.hold * ez + this.brake * (VJ[2] - VA[2]); { const g = Math.hypot(gx, gy, gz); if (g > most && g > 1e-9) { gx *= most / g; gy *= most / g; gz *= most / g; } } T.f = Math.hypot(gx, gy, gz); /* on the prey, towards the jaw */ b.push(0, A[0], A[1], A[2], gx, gy, gz); a.push(at[0], J[0], J[1], J[2], -gx, -gy, -gz); pw += gx * (VA[0] - VJ[0]) + gy * (VA[1] - VJ[1]) + gz * (VA[2] - VJ[2]); fx0 += gx; fy0 += gy; fz0 += gz; }
    const U = this.row[0].F, Lw = this.row[1].F; this.gap = Math.hypot(U[0] - Lw[0], U[1] - Lw[1], U[2] - Lw[2]); this.dist = Math.hypot(C[0] - (U[0] + Lw[0]) / 2, C[1] - (U[1] + Lw[1]) / 2, C[2] - (U[2] + Lw[2]) / 2);
    this.N = Nsum / 2; this.between = pens; this.held = both === 2; this.pull = Math.hypot(fx0, fy0, fz0); /* what the prey is dragged by: the two rows' holds together */
    // bitten through: the two rows have met inside the prey (the closing muscle was stronger than the flesh between them): what was between them comes away
    if (both === 2 && this.gap < .25 * r && b.left > 0) { this.through1 = true; this.tear(b); }
    // tear: pulled beyond what the flesh bears, for long enough, a piece comes away
    if (this.pull > b.strength && both) { this.wear += h * (this.pull / b.strength - 1) / this.tough; if (this.wear >= 1 && b.left > 0) this.tear(b); } else this.wear = Math.max(0, this.wear - h);
    // ram: the head cannot pass through the prey
    { a.point(this.head[0], this.head[1], this.head[2], this.head[3], H, VH); const hx = C[0] - H[0], hy = C[1] - H[1], hz = C[2] - H[2], hd = Math.hypot(hx, hy, hz), over = this.head[4] + r - hd; this.ram = 0; if (over > 0 && hd > 1e-6) { const ux = hx / hd, uy = hy / hd, uz = hz / hd, rate = (VC[0] - VH[0]) * ux + (VC[1] - VH[1]) * uy + (VC[2] - VH[2]) * uz, F = Math.max(0, (rate > 0 ? this.back : 1) * this.k * over - this.brake * rate); b.push(0, C[0], C[1], C[2], F * ux, F * uy, F * uz); a.push(this.head[0], H[0], H[1], H[2], -F * ux, -F * uy, -F * uz); this.ram = F; pw += F * rate; } }
    // the books of the mouth: the work all these forces do on both bodies together. Springs take and give back less; brakes and slips only take. So this sum may never rise above nought
    this.work += pw * h; this.through += Math.abs(pw) * h; if (this.work > this.top) this.top = this.work;
  }
  /** A piece comes away: the prey is lighter and smaller by it, and free. */
  tear(b) { const kg = Math.min(b.pieceKg, b.m[0] * .6), k = 1 - kg / b.m[0], P = b.pieces[0]; for (let j = 0; j < 36; j++) { b.Ir[j] *= k; b.Iw[j] *= k; } b.m[0] *= k; b.mass = b.m[0]; P.m *= k; P.vol *= k; b.vol[0] *= k; b.r *= Math.cbrt(k); b.left = b.m[0] / b.whole; this.bitten += kg; for (const T of this.row) T.in = false; this.held = false; this.wear = 0; this.free = .4; }
}
