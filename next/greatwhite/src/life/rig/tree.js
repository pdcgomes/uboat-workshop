// Bodies in water as trees of stiff pieces: the shared ground for animals whose movement is to come out of mass, muscle and water.
// No kind of animal is named here. A body is a root piece that floats free and pieces hung on it by joints: a ball (three turns:
// twist about the length, bend to the side, bend up and down) or a hinge (one turn, e.g. a lower jaw). What the pieces weigh, how
// the joints are sprung and how strong the muscles are comes from outside as plain numbers (see build.js).
//
// The law. Every piece carries, besides its own mass, the water it has to push aside (added mass, different along and across).
// Mass and carried water together are one inertia; the equations of a tree of such bodies are then exactly Kirchhoff's equations
// for bodies in an ideal fluid, piece by piece, and the moment that turns a long body broadside (Munk) is in them without being
// written down. On top come the forces an ideal fluid does not give: friction along, drag across, the drag of turning, the lift
// of blades and fins (with stall), the lift of a body where it narrows (the flow lets go there), weight and buoyancy.
// The tree is solved by the articulated-body method (Featherstone 1983): three sweeps over the pieces, cost in proportion to
// their number. Springs and dampers of the joints are taken at the end of the step (implicit), so that stiff joints and hard
// stops stay calm at a step of 1/120 s.
//
// Axes of a piece: x forward, y to its back, z to its right side. A piece lies behind its joint: its middle is at -l/2 on x.
// World: y up. Six-vectors: turning first, then going (v = [w, v]; force = [moment, force]), taken at the piece's joint.
//
// Several bodies live in one World. Links join a point of one body to a point of another by a spring that can give (see Link):
// the same force acts on both with opposite sign, so a blow is shared by their masses and nothing is held by an unseen hand.

export const RHO = 1025, G = 9.81;
const f64 = n => new Float64Array(n);

export class Body {
  /** pieces: [{ parent, at [x,y,z] of the joint in the parent's axes, ax [axes that turn: 0 twist, 1 side, 2 up-down] or null for the root,
   *    m, c [middle], ic [inertia about the middle, three], am [carried water along x, y, z], ai [carried water in turning, three], vol,
   *    drag: { ax, ay, az (areas times coefficient: along, seen from above, seen from the side), ry, rz (turning) }, lift: { y, z } (area times slope where it narrows) }]
   *  fins: [{ piece, at, span [unit], chord [unit], area, ar (span² / area), cd0, feather, hold }]: plates that lift. */
  constructor(pieces, fins = [], o = {}) {
    const n = this.n = pieces.length; this.pieces = pieces; this.fins = fins; this.sea = o.sea || null; this.keel = o.keel || 0; this.t = 0;
    this.par = new Int32Array(n); this.k = new Int32Array(n); this.axs = []; this.rj = f64(n * 3); this.c = f64(n * 3); this.m = f64(n); this.vol = f64(n);
    this.Ir = f64(n * 36); this.Iw = f64(n * 36); // inertia of the flesh, and of the carried water, about the joint
    for (let i = 0; i < n; i++) { const P = pieces[i]; this.par[i] = P.parent ?? -1; if (i && !(this.par[i] < i)) throw new Error('a piece must come after its parent'); this.axs.push(P.ax || []); this.k[i] = i ? P.ax.length : 0; this.rj.set(P.at || [0, 0, 0], i * 3); this.c.set(P.c, i * 3); this.m[i] = P.m; this.vol[i] = P.vol;
      inertia(this.Ir, i * 36, P.c, [P.m, P.m, P.m], P.ic); inertia(this.Iw, i * 36, P.c, P.am, P.ai); }
    // state: the root's place and turn in the world, every joint's turn (child to parent) and rate (in the child's axes)
    this.pos = f64(3); this.q = f64(n * 4); for (let i = 0; i < n; i++) this.q[i * 4 + 3] = 1; this.v0 = f64(6); this.w = f64(n * 3);
    // joints: spring to a rest, damping, a muscle that pulls to a wanted angle with a ceiling, soft stops at the ends of the range
    this.Ks = f64(n * 3); this.Kc = f64(n * 3); this.Kp = f64(n * 3); this.Kd = f64(n * 3); this.tmax = f64(n * 3); this.want = f64(n * 3); this.wantV = f64(n * 3); this.lo = f64(n * 3).fill(-9); this.hi = f64(n * 3).fill(9); this.Kstop = f64(n * 3); this.Dstop = f64(n * 3); /* a stop that also brakes: a hard contact that does not throw back */ this.pull = f64(n * 3); /* a muscle's pull given outright (a jaw muscle): moment, already within its limits */
    this.ang = f64(n * 3); this.tq = f64(n * 3); this.load = f64(n * 3); this.stop = f64(n * 3); // read by others: angle, the muscle's moment, its share of the ceiling, push of a stop
    // work space
    this.E = f64(n * 9); this.R = f64(n * 9); this.p = f64(n * 3); this.v = f64(n * 6); this.cb = f64(n * 6); this.pA = f64(n * 6); this.IA = f64(n * 36); this.U = f64(n * 18); this.Di = f64(n * 9); this.u = f64(n * 3); this.a = f64(n * 6); this.arm = f64(n * 3); this.fx = f64(n * 6); this.ext = f64(n * 6); this.wet = f64(n).fill(1);
    this.finF = f64(fins.length * 3); this.finN = f64(fins.length); this.feather = f64(fins.length); this.finWet = f64(fins.length).fill(1);
    this.mass = this.m.reduce((a, b) => a + b, 0); this.power = { muscle: 0, water: 0 }; this.thrust = 0; this.dragF = 0; this.fwd = 0;
    this.kin();
  }
  /** Where every piece is: its turn in the world (R: its axes as columns), its joint's place (p), and its velocity in its own axes (v). */
  kin() {
    const { n, par, q, R, E, p, v, w, rj, cb } = this;
    for (let i = 0; i < n; i++) { const o9 = i * 9, o3 = i * 3, o6 = i * 6, pr = par[i];
      if (pr < 0) { rot(q, 0, R, 0); p[0] = this.pos[0]; p[1] = this.pos[1]; p[2] = this.pos[2]; for (let k = 0; k < 6; k++) v[k] = this.v0[k]; for (let k = 0; k < 6; k++) cb[k] = 0; continue; }
      rot(q, i * 4, E, o9); /* E holds child to parent here */ const a = pr * 9, b = pr * 3, c6 = pr * 6;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R[o9 + r * 3 + c] = R[a + r * 3] * E[o9 + c] + R[a + r * 3 + 1] * E[o9 + 3 + c] + R[a + r * 3 + 2] * E[o9 + 6 + c];
      const rx = rj[o3], ry = rj[o3 + 1], rz = rj[o3 + 2]; for (let r = 0; r < 3; r++) p[o3 + r] = p[b + r] + R[a + r * 3] * rx + R[a + r * 3 + 1] * ry + R[a + r * 3 + 2] * rz;
      // the parent's velocity at the joint, in the child's axes, and the joint's own turning on top
      const wx = v[c6], wy = v[c6 + 1], wz = v[c6 + 2], lx = v[c6 + 3] + wy * rz - wz * ry, ly = v[c6 + 4] + wz * rx - wx * rz, lz = v[c6 + 5] + wx * ry - wy * rx;
      for (let r = 0; r < 3; r++) { v[o6 + r] = E[o9 + r] * wx + E[o9 + 3 + r] * wy + E[o9 + 6 + r] * wz + w[o3 + r]; v[o6 + 3 + r] = E[o9 + r] * lx + E[o9 + 3 + r] * ly + E[o9 + 6 + r] * lz; }
      // what the turning of both together adds (v x joint rate)
      const ax = v[o6], ay = v[o6 + 1], az = v[o6 + 2], vx = v[o6 + 3], vy = v[o6 + 4], vz = v[o6 + 5], jx = w[o3], jy = w[o3 + 1], jz = w[o3 + 2];
      cb[o6] = ay * jz - az * jy; cb[o6 + 1] = az * jx - ax * jz; cb[o6 + 2] = ax * jy - ay * jx; cb[o6 + 3] = vy * jz - vz * jy; cb[o6 + 4] = vz * jx - vx * jz; cb[o6 + 5] = vx * jy - vy * jx; }
  }
  /** A force (world) at a place (world) on piece i, for this step: links, blows, a rope. */
  push(i, px, py, pz, fx, fy, fz) { const R = this.R, o = i * 9, p = this.p, o3 = i * 3, dx = px - p[o3], dy = py - p[o3 + 1], dz = pz - p[o3 + 2], e = this.ext, o6 = i * 6;
    const lx = R[o] * fx + R[o + 3] * fy + R[o + 6] * fz, ly = R[o + 1] * fx + R[o + 4] * fy + R[o + 7] * fz, lz = R[o + 2] * fx + R[o + 5] * fy + R[o + 8] * fz, qx = R[o] * dx + R[o + 3] * dy + R[o + 6] * dz, qy = R[o + 1] * dx + R[o + 4] * dy + R[o + 7] * dz, qz = R[o + 2] * dx + R[o + 5] * dy + R[o + 8] * dz;
    e[o6] += qy * lz - qz * ly; e[o6 + 1] += qz * lx - qx * lz; e[o6 + 2] += qx * ly - qy * lx; e[o6 + 3] += lx; e[o6 + 4] += ly; e[o6 + 5] += lz; }
  /** Place and velocity (world) of a point given in piece i's axes. */
  point(i, x, y, z, o = [0, 0, 0], vel = null) { const R = this.R, a = i * 9, p = this.p, v = this.v, b = i * 6; for (let r = 0; r < 3; r++) o[r] = p[i * 3 + r] + R[a + r * 3] * x + R[a + r * 3 + 1] * y + R[a + r * 3 + 2] * z;
    if (vel) { const lx = v[b + 3] + v[b + 1] * z - v[b + 2] * y, ly = v[b + 4] + v[b + 2] * x - v[b] * z, lz = v[b + 5] + v[b] * y - v[b + 1] * x; for (let r = 0; r < 3; r++) vel[r] = R[a + r * 3] * lx + R[a + r * 3 + 1] * ly + R[a + r * 3 + 2] * lz; } return o; }

  /** The water, the weight and the joints: all forces of this moment. still: no water forces beyond the carried water (tests). */
  forces(h) {
    const { n, R, p, v, c, fx, ext, wet, pieces, fins } = this, fwd0 = R[0], fwd1 = R[3], fwd2 = R[6], sw = this.late && !this.ideal; let thrust = 0, drag = 0, pw = 0; if (sw) this.brake.fill(0);
    for (let i = 0; i < n; i++) { const P = pieces[i], o9 = i * 9, o6 = i * 6, o3 = i * 3, cx = c[o3], cy = c[o3 + 1], cz = c[o3 + 2];
      // how much of it is under the sea
      let wt = 1; if (this.sea) { const my = p[o3 + 1] + R[o9 + 3] * cx + R[o9 + 4] * cy + R[o9 + 5] * cz, mx = p[o3] + R[o9] * cx + R[o9 + 1] * cy + R[o9 + 2] * cz, mz = p[o3 + 2] + R[o9 + 6] * cx + R[o9 + 7] * cy + R[o9 + 8] * cz, d = this.sea(mx, mz, this.t) - my, r = P.rad || .1; wt = d >= r ? 1 : d <= -r ? 0 : .5 + .5 * Math.sin(Math.PI / 2 * d / r); } wet[i] = wt;
      const wx = v[o6], wy = v[o6 + 1], wz = v[o6 + 2], ux = v[o6 + 3] + wy * cz - wz * cy, uy = v[o6 + 4] + wz * cx - wx * cz, uz = v[o6 + 5] + wx * cy - wy * cx; // its middle through the water, in its own axes
      let Fx = 0, Fy = 0, Fz = 0, Mx = 0, My = 0, Mz = 0;
      if (!this.ideal) { const D = P.drag, Lf = P.lift, q = .5 * RHO * wt, au = Math.abs(ux);
        Fx = -q * D.ax * au * ux * (this.slick ? Math.min(1.3, Math.max(.6, Math.pow(Math.max(au, .1) / this.slick, -.2))) : 1) /* skin friction falls slowly as the pace rises (as the fifth root of it, the law for a rough-flowing skin); slick: the pace at which the piece's number was taken */; Fy = -q * (D.ay * Math.abs(uy) + Lf.y * au) * uy; Fz = -q * (D.az * Math.abs(uz) + Lf.z * au) * uz;
        Mx = -q * D.rx * Math.abs(wx) * wx; My = -q * D.ry * Math.abs(wy) * wy; Mz = -q * D.rz * Math.abs(wz) * wz;
        if (sw) { slow(this.brake, i, cx, cy, cz, 0, 1, 0, q * (2 * D.ay * Math.abs(uy) + Lf.y * au)); slow(this.brake, i, cx, cy, cz, 0, 0, 1, q * (2 * D.az * Math.abs(uz) + Lf.z * au)); const e = i * 36; this.brake[e] += 2 * q * D.rx * Math.abs(wx); this.brake[e + 7] += 2 * q * D.ry * Math.abs(wy); this.brake[e + 14] += 2 * q * D.rz * Math.abs(wz); }
        pw += Fx * ux + Fy * uy + Fz * uz + Mx * wx + My * wy + Mz * wz; const al = (Fx * R[o9] + Fy * R[o9 + 1] + Fz * R[o9 + 2]) * fwd0 + (Fx * R[o9 + 3] + Fy * R[o9 + 4] + Fz * R[o9 + 5]) * fwd1 + (Fx * R[o9 + 6] + Fy * R[o9 + 7] + Fz * R[o9 + 8]) * fwd2; if (al > 0) thrust += al; else drag -= al; }
      // weight at the middle of the mass (a little towards the belly: keel), lift of the pushed-aside water at the middle of the form
      const W = -P.m * G * (this.weigh ?? 1), B = RHO * P.vol * G * wt * (this.weigh ?? 1), gx = R[o9 + 3], gy = R[o9 + 4], gz = R[o9 + 5], ky = cy - this.keel;
      const wfx = gx * W, wfy = gy * W, wfz = gz * W, bfx = gx * B, bfy = gy * B, bfz = gz * B; Fx += wfx + bfx; Fy += wfy + bfy; Fz += wfz + bfz; Mx += (ky - cy) * wfz; Mz -= (ky - cy) * wfx; /* the weight acts a little below the middle: its moment about the middle */
      fx[o6] = Mx + cy * Fz - cz * Fy + ext[o6]; fx[o6 + 1] = My + cz * Fx - cx * Fz + ext[o6 + 1]; fx[o6 + 2] = Mz + cx * Fy - cy * Fx + ext[o6 + 2]; fx[o6 + 3] = Fx + ext[o6 + 3]; fx[o6 + 4] = Fy + ext[o6 + 4]; fx[o6 + 5] = Fz + ext[o6 + 5]; }
    // fins and blades: plates that lift across the flow and stall
    for (let j = 0; j < fins.length; j++) { const F = fins[j], i = F.piece, o6 = i * 6, o9 = i * 9, a = F.at, wx = v[o6], wy = v[o6 + 1], wz = v[o6 + 2], ux = v[o6 + 3] + wy * a[2] - wz * a[1], uy = v[o6 + 4] + wz * a[0] - wx * a[2], uz = v[o6 + 5] + wx * a[1] - wy * a[0];
      const s = F.span, c0 = F.chord, fe = this.feather[j] + (F.set || 0), nx0 = s[1] * c0[2] - s[2] * c0[1], ny0 = s[2] * c0[0] - s[0] * c0[2], nz0 = s[0] * c0[1] - s[1] * c0[0], cf = Math.cos(fe), sf = Math.sin(fe);
      // feathered: the chord is turned about the span, its front edge towards the face's normal
      const chx = cf * c0[0] + sf * nx0, chy = cf * c0[1] + sf * ny0, chz = cf * c0[2] + sf * nz0, nx = cf * nx0 - sf * c0[0], ny = cf * ny0 - sf * c0[1], nz = cf * nz0 - sf * c0[2];
      const u = ux * chx + uy * chy + uz * chz, wn = ux * nx + uy * ny + uz * nz, sp2 = u * u + wn * wn, sp = Math.sqrt(sp2); let wt = wet[i]; if (this.sea && F.own) { const P = this.point(i, a[0], a[1], a[2], T3); const d = this.sea(P[0], P[2], this.t) - P[1], r = F.rad || .1; wt = d >= r ? 1 : d <= -r ? 0 : .5 + .5 * d / r; } this.finWet[j] = wt;
      if (sp < 1e-6 || this.ideal) { this.finN[j] = 0; this.finF[j * 3] = this.finF[j * 3 + 1] = this.finF[j * 3 + 2] = 0; continue; }
      const al = Math.atan2(-wn, Math.abs(u)), aa = Math.abs(al), st = F.hold ?? .3, g = aa <= st ? 0 : aa >= st + .17 ? 1 : (aa - st) / .17, sg = g * g * (3 - 2 * g), slope = 2 * Math.PI * F.ar / (F.ar + 2), sa = Math.sin(al), ca = Math.cos(al);
      const cl0 = slope * al, cl = (1 - sg) * cl0 + sg * 1.2 * sa * ca, cd = (1 - sg) * ((F.cd0 ?? .01) + cl0 * cl0 / (Math.PI * F.ar * .9)) + sg * 1.2 * sa * sa, qA = .5 * RHO * F.area * sp2 * wt; if (sw) slow(this.brake, i, a[0], a[1], a[2], nx, ny, nz, .5 * RHO * F.area * wt * ((1 - sg) * slope * sp + sg * 2.4 * Math.abs(wn)));
      // lift stands across the flow (in the plane of chord and normal), drag along it
      const dxn = u / sp, dzn = wn / sp, su = u < 0 ? -1 : 1, L = qA * cl, Dg = qA * cd, fu = -Dg * dxn - L * su * dzn, fn = -Dg * dzn + L * Math.abs(dxn);
      let Fx = fu * chx + fn * nx, Fy = fu * chy + fn * ny, Fz = fu * chz + fn * nz; if (F.up) { /* a blade whose upper part leads and whose lower part trails throws the water a little downwards at every stroke, whichever way it goes: a share of its push lifts */ const q = F.up * Math.abs(fn); Fx += q * s[0] * -1; Fy += q * -s[1]; Fz += q * -s[2]; } this.finN[j] = fn; this.finF[j * 3] = Fx; this.finF[j * 3 + 1] = Fy; this.finF[j * 3 + 2] = Fz;
      fx[o6] += a[1] * Fz - a[2] * Fy; fx[o6 + 1] += a[2] * Fx - a[0] * Fz; fx[o6 + 2] += a[0] * Fy - a[1] * Fx; fx[o6 + 3] += Fx; fx[o6 + 4] += Fy; fx[o6 + 5] += Fz; pw += Fx * ux + Fy * uy + Fz * uz;
      const alg = (Fx * R[o9] + Fy * R[o9 + 1] + Fz * R[o9 + 2]) * fwd0 + (Fx * R[o9 + 3] + Fy * R[o9 + 4] + Fz * R[o9 + 5]) * fwd1 + (Fx * R[o9 + 6] + Fy * R[o9 + 7] + Fz * R[o9 + 8]) * fwd2; if (alg > 0) thrust += alg; else drag -= alg; }
    this.thrust = thrust; this.dragF = drag; this.power.water = pw;
    // joints: angle from the turn between the two pieces, then spring, muscle with its ceiling, stops. What is sprung is taken at the end of the step.
    const { q, w, k, axs, Ks, Kc, Kp, Kd, tmax, want, wantV, lo, hi, Kstop, ang, tq, load, u, arm, stop } = this; let pm = 0;
    for (let i = 1; i < n; i++) { const o4 = i * 4, o3 = i * 3, qx = q[o4], qy = q[o4 + 1], qz = q[o4 + 2], qw = q[o4 + 3], sl = Math.hypot(qx, qy, qz), th = sl < 1e-9 ? 2 : 2 * Math.atan2(sl, qw) / sl; ang[o3] = qx * th; ang[o3 + 1] = qy * th; ang[o3 + 2] = qz * th;
      for (const d of axs[i]) { const x = o3 + d, a = ang[x], r = w[x]; let K = Ks[x], D = Kc[x], t = -K * a - D * r + this.pull[x];
        if (tmax[x] > 0) { const tm = Kp[x] * (want[x] - a) + Kd[x] * (wantV[x] - r), mx = tmax[x]; /* at its ceiling the muscle still gives like the same spring, only slacker by as much as it is overasked: so the ceiling is met without a jerk */ const sc = tm > mx ? mx / tm : tm < -mx ? -mx / tm : 1; t += sc * tm; K += sc * Kp[x]; D += sc * Kd[x]; tq[x] = sc * tm; load[x] = tq[x] / mx; pm += tq[x] * r; }
        if (this.pull[x]) pm += this.pull[x] * r; stop[x] = 0; /* a stop is met in the step in which the joint would pass it, not one step late: so a fast jaw lands on its stop and does not go through */ if (a > hi[x] || a + h * r > hi[x]) { const s = -Kstop[x] * (a - hi[x]); t += s - this.Dstop[x] * r; K += Kstop[x]; D += this.Dstop[x]; stop[x] = s; } else if (a < lo[x] || a + h * r < lo[x]) { const s = -Kstop[x] * (a - lo[x]); t += s - this.Dstop[x] * r; K += Kstop[x]; D += this.Dstop[x]; stop[x] = s; }
        u[x] = t - h * K * r; arm[x] = h * D + h * h * K; } }
    this.power.muscle = pm; ext.fill(0);
  }

  /** One step of h seconds. */
  step(h) {
    const { n, par, k, axs, E, rj, v, cb, pA, IA, U, Di, u, a, arm, Ir, Iw, wet, w, q, fx } = this;
    this.kin(); this.forces(h);
    // outward: each piece's inertia (flesh and the water it carries, as far as it is wet) and what its own movement does to it
    for (let i = 0; i < n; i++) { const o = i * 36, o6 = i * 6, wt = wet[i]; for (let j = 0; j < 36; j++) IA[o + j] = Ir[o + j] + wt * Iw[o + j]; if (this.late) for (let j = 0; j < 36; j++) IB[j] = IA[o + j]; mul6(IA, o, v, o6, T6); crf(v, o6, T6, pA, o6); for (let j = 0; j < 6; j++) pA[o6 + j] -= fx[o6 + j]; if (this.late) for (let j = 0; j < 36; j++) IA[o + j] = IB[j] + h * this.brake[o + j]; }
    // inward: each piece hands its inertia and its load on to its parent, as they are felt through the joint
    for (let i = n - 1; i > 0; i--) { const o = i * 36, o6 = i * 6, o3 = i * 3, o9 = i * 9, o18 = i * 18, ax = axs[i], kk = ax.length, pr = par[i];
      if (kk === 3) { for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) U[o18 + r * 3 + c] = IA[o + r * 6 + c]; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) M3[r * 3 + c] = IA[o + r * 6 + c] + (r === c ? arm[o3 + r] : 0); inv3(M3, Di, o9); for (let r = 0; r < 3; r++) T3[r] = u[o3 + r] - pA[o6 + r];
        // IA -= U Di U', pA += IA c + U Di (u - S'pA)
        for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) UD[r * 3 + c] = U[o18 + r * 3] * Di[o9 + c] + U[o18 + r * 3 + 1] * Di[o9 + 3 + c] + U[o18 + r * 3 + 2] * Di[o9 + 6 + c];
        for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) IA[o + r * 6 + c] -= UD[r * 3] * U[o18 + c * 3] + UD[r * 3 + 1] * U[o18 + c * 3 + 1] + UD[r * 3 + 2] * U[o18 + c * 3 + 2];
        mul6(IA, o, cb, o6, T6); for (let r = 0; r < 6; r++) T6[r] += pA[o6 + r] + UD[r * 3] * T3[0] + UD[r * 3 + 1] * T3[1] + UD[r * 3 + 2] * T3[2]; }
      else { const d = ax[0], dd = 1 / (IA[o + d * 6 + d] + arm[o3 + d]), uu = u[o3 + d] - pA[o6 + d]; Di[o9] = dd; for (let r = 0; r < 6; r++) U[o18 + r * 3] = IA[o + r * 6 + d];
        for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) IA[o + r * 6 + c] -= U[o18 + r * 3] * dd * U[o18 + c * 3];
        mul6(IA, o, cb, o6, T6); for (let r = 0; r < 6; r++) T6[r] += pA[o6 + r] + U[o18 + r * 3] * dd * uu; }
      // through the joint to the parent: X' IA X and X' p, with X = [E 0; -E r× E] (E: parent to child)
      xform(E, o9, rj, o3, X6); for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { let s = 0; for (let j = 0; j < 6; j++) s += IA[o + r * 6 + j] * X6[j * 6 + c]; IX[r * 6 + c] = s; }
      const po = pr * 36, p6 = pr * 6; for (let r = 0; r < 6; r++) { for (let c = 0; c < 6; c++) { let s = 0; for (let j = 0; j < 6; j++) s += X6[j * 6 + r] * IX[j * 6 + c]; IA[po + r * 6 + c] += s; } let s = 0; for (let j = 0; j < 6; j++) s += X6[j * 6 + r] * T6[j]; pA[p6 + r] += s; } }
    // the root: free in the water
    for (let j = 0; j < 36; j++) A6[j] = IA[j]; for (let j = 0; j < 6; j++) a[j] = -pA[j]; solve6(A6, a);
    // outward again: accelerations
    for (let i = 1; i < n; i++) { const o6 = i * 6, o3 = i * 3, o9 = i * 9, o18 = i * 18, ax = axs[i], kk = ax.length, p6 = par[i] * 6; xform(E, o9, rj, o3, X6);
      for (let r = 0; r < 6; r++) { let s = cb[o6 + r]; for (let j = 0; j < 6; j++) s += X6[r * 6 + j] * a[p6 + j]; a[o6 + r] = s; }
      if (kk === 3) { for (let r = 0; r < 3; r++) { let s = u[o3 + r] - pA[o6 + r]; for (let j = 0; j < 6; j++) s -= U[o18 + j * 3 + r] * a[o6 + j]; T3[r] = s; } for (let r = 0; r < 3; r++) { const dd = Di[o9 + r * 3] * T3[0] + Di[o9 + r * 3 + 1] * T3[1] + Di[o9 + r * 3 + 2] * T3[2]; QD[r] = dd; } for (let r = 0; r < 3; r++) { a[o6 + r] += QD[r]; w[o3 + r] += h * QD[r]; } }
      else { const d = ax[0]; let s = u[o3 + d] - pA[o6 + d]; for (let j = 0; j < 6; j++) s -= U[o18 + j * 3] * a[o6 + j]; const dd = Di[o9] * s; a[o6 + d] += dd; w[o3 + d] += h * dd; } }
    // on by one step: rates first, then places with the new rates
    // the root: its turning and going are carried on in the world's axes (so that a free body keeps its way exactly while it turns), then read back in its own
    const v0 = this.v0, R = this.R, ax = a[3] + v0[1] * v0[5] - v0[2] * v0[4], ay = a[4] + v0[2] * v0[3] - v0[0] * v0[5], az = a[5] + v0[0] * v0[4] - v0[1] * v0[3], W = T6;
    for (let r = 0; r < 3; r++) { W[r] = R[r * 3] * (v0[0] + h * a[0]) + R[r * 3 + 1] * (v0[1] + h * a[1]) + R[r * 3 + 2] * (v0[2] + h * a[2]); W[3 + r] = R[r * 3] * (v0[3] + h * ax) + R[r * 3 + 1] * (v0[4] + h * ay) + R[r * 3 + 2] * (v0[5] + h * az); this.pos[r] += h * W[3 + r]; }
    turnBy(q, 0, (v0[0] + h * a[0]) * h, (v0[1] + h * a[1]) * h, (v0[2] + h * a[2]) * h); rot(q, 0, R, 0);
    for (let r = 0; r < 3; r++) { v0[r] = R[r] * W[0] + R[3 + r] * W[1] + R[6 + r] * W[2]; v0[3 + r] = R[r] * W[3] + R[3 + r] * W[4] + R[6 + r] * W[5]; } for (let i = 1; i < n; i++) turnBy(q, i * 4, w[i * 3] * h, w[i * 3 + 1] * h, w[i * 3 + 2] * h);
    this.t += h;
  }

  /** The books, for the tests: momentum (world) of flesh and carried water, and energy of movement with height and springs. */
  books() { this.kin(); const { n, R, v, Ir, Iw, wet, p, c, pieces } = this, P = [0, 0, 0], Lm = [0, 0, 0]; let kin = 0, pot = 0, spr = 0;
    for (let i = 0; i < n; i++) { const o = i * 36, o6 = i * 6, o9 = i * 9; for (let j = 0; j < 36; j++) A6[j] = Ir[o + j] + wet[i] * Iw[o + j]; mul6(A6, 0, v, o6, T6); for (let j = 0; j < 6; j++) kin += .5 * v[o6 + j] * T6[j];
      const fx = R[o9] * T6[3] + R[o9 + 1] * T6[4] + R[o9 + 2] * T6[5], fy = R[o9 + 3] * T6[3] + R[o9 + 4] * T6[4] + R[o9 + 5] * T6[5], fz = R[o9 + 6] * T6[3] + R[o9 + 7] * T6[4] + R[o9 + 8] * T6[5], nx = R[o9] * T6[0] + R[o9 + 1] * T6[1] + R[o9 + 2] * T6[2], ny = R[o9 + 3] * T6[0] + R[o9 + 4] * T6[1] + R[o9 + 5] * T6[2], nz = R[o9 + 6] * T6[0] + R[o9 + 7] * T6[1] + R[o9 + 8] * T6[2], px = p[i * 3], py = p[i * 3 + 1], pz = p[i * 3 + 2];
      P[0] += fx; P[1] += fy; P[2] += fz; Lm[0] += nx + py * fz - pz * fy; Lm[1] += ny + pz * fx - px * fz; Lm[2] += nz + px * fy - py * fx;
      const my = py + R[o9 + 3] * c[i * 3] + R[o9 + 4] * c[i * 3 + 1] + R[o9 + 5] * c[i * 3 + 2]; pot += (pieces[i].m - RHO * pieces[i].vol * wet[i]) * G * (this.weigh ?? 1) * my;
      for (const d of this.axs[i]) { const x = i * 3 + d, a = this.ang[x]; spr += .5 * this.Ks[x] * a * a; } }
    return { P, L: Lm, kin, pot, spr, E: kin + pot + spr }; }
}

/** A tie between a point of one body and a point of another (or of the world, b = null): a spring with damping that gives way for good
 *  above a limit. The same force on both, with opposite sign. This is what teeth, a rope or a grip are made of. */
export class Link {
  constructor(a, ia, pa, b, ib, pb, o = {}) { Object.assign(this, { a, ia, pa, b, ib, pb, k: 1e4, c: 1e2, slack: 0, limit: Infinity, held: true, force: 0 }, o); this.A = [0, 0, 0]; this.B = [0, 0, 0]; this.VA = [0, 0, 0]; this.VB = [0, 0, 0]; }
  apply() { if (!this.held) { this.force = 0; return; } const { A, B, VA, VB } = this; this.a.point(this.ia, ...this.pa, A, VA); if (this.b) this.b.point(this.ib, ...this.pb, B, VB); else { B[0] = this.pb[0]; B[1] = this.pb[1]; B[2] = this.pb[2]; VB[0] = VB[1] = VB[2] = 0; }
    const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], d = Math.hypot(dx, dy, dz); if (d < 1e-9 || d <= this.slack) { this.force = 0; return; } const ux = dx / d, uy = dy / d, uz = dz / d, rate = (VB[0] - VA[0]) * ux + (VB[1] - VA[1]) * uy + (VB[2] - VA[2]) * uz, f = Math.max(0, this.k * (d - this.slack) + this.c * rate);
    if (f > this.limit) { this.held = false; this.force = 0; return; } this.force = f; this.a.push(this.ia, A[0], A[1], A[2], f * ux, f * uy, f * uz); if (this.b) this.b.push(this.ib, B[0], B[1], B[2], -f * ux, -f * uy, -f * uz); }
}

/** Bodies and the ties between them, stepped together. */
export class World { constructor() { this.bodies = []; this.links = []; } step(h) { for (const b of this.bodies) b.kin(); for (const l of this.links) l.apply(); for (const b of this.bodies) b.step(h); } }

// small tools ------------------------------------------------------------------------------------------------------------------
const T6 = f64(6), T3 = f64(3), QD = f64(3), M3 = f64(9), UD = f64(18), X6 = f64(36), IB = f64(36), IX = f64(36), A6 = f64(36);
/** The water's braking taken at the end of the step instead of its beginning (body.late): without it a light slim body with long fins is braked past standstill at every step and shakes itself to pieces. A plate at (x, y, z) that faces n feels c newtons more for each m/s. */
function slow(D, i, x, y, z, nx, ny, nz, c) { G6[0] = y * nz - z * ny; G6[1] = z * nx - x * nz; G6[2] = x * ny - y * nx; G6[3] = nx; G6[4] = ny; G6[5] = nz; const o = i * 36; for (let r = 0; r < 6; r++) { const g = c * G6[r]; for (let s = 0; s < 6; s++) D[o + r * 6 + s] += g * G6[s]; } }
const G6 = f64(6);
/** Inertia about the joint of a body whose middle is at c: masses m (three, along its axes), turning inertia ic (three). */
function inertia(I, o, c, m, ic) { const [x, y, z] = c, C = [0, -z, y, z, 0, -x, -y, x, 0], M = [m[0], m[1], m[2]];
  for (let r = 0; r < 3; r++) for (let s = 0; s < 3; s++) { let a = 0; for (let j = 0; j < 3; j++) a -= C[r * 3 + j] * M[j] * C[j * 3 + s]; I[o + r * 6 + s] = a + (r === s ? ic[r] : 0); I[o + r * 6 + 3 + s] = C[r * 3 + s] * M[s]; I[o + (3 + r) * 6 + s] = -M[r] * C[r * 3 + s]; I[o + (3 + r) * 6 + 3 + s] = r === s ? M[r] : 0; } }
function mul6(I, o, v, ov, out) { for (let r = 0; r < 6; r++) { let s = 0; for (let j = 0; j < 6; j++) s += I[o + r * 6 + j] * v[ov + j]; out[r] = s; } }
/** v x* f: what a moving body's own momentum does to it. */
function crf(v, o, f, out, oo) { const wx = v[o], wy = v[o + 1], wz = v[o + 2], vx = v[o + 3], vy = v[o + 4], vz = v[o + 5], nx = f[0], ny = f[1], nz = f[2], fx = f[3], fy = f[4], fz = f[5];
  out[oo] = wy * nz - wz * ny + vy * fz - vz * fy; out[oo + 1] = wz * nx - wx * nz + vz * fx - vx * fz; out[oo + 2] = wx * ny - wy * nx + vx * fy - vy * fx; out[oo + 3] = wy * fz - wz * fy; out[oo + 4] = wz * fx - wx * fz; out[oo + 5] = wx * fy - wy * fx; }
/** Rotation matrix (columns: the turned axes) of a quaternion. */
function rot(q, o, R, ro) { const x = q[o], y = q[o + 1], z = q[o + 2], w = q[o + 3]; R[ro] = 1 - 2 * (y * y + z * z); R[ro + 1] = 2 * (x * y - z * w); R[ro + 2] = 2 * (x * z + y * w); R[ro + 3] = 2 * (x * y + z * w); R[ro + 4] = 1 - 2 * (x * x + z * z); R[ro + 5] = 2 * (y * z - x * w); R[ro + 6] = 2 * (x * z - y * w); R[ro + 7] = 2 * (y * z + x * w); R[ro + 8] = 1 - 2 * (x * x + y * y); }
/** The six by six that carries a movement from the parent's axes to the child's. C: child to parent (as kin() left it), r: the joint in the parent. */
function xform(C, o, rj, ro, X) { const rx = rj[ro], ry = rj[ro + 1], rz = rj[ro + 2]; X.fill(0); for (let r = 0; r < 3; r++) { const e0 = C[o + r], e1 = C[o + 3 + r], e2 = C[o + 6 + r]; /* row r of E = column r of C */ X[r * 6] = e0; X[r * 6 + 1] = e1; X[r * 6 + 2] = e2; X[(r + 3) * 6 + 3] = e0; X[(r + 3) * 6 + 4] = e1; X[(r + 3) * 6 + 5] = e2;
    /* -E r× */ X[(r + 3) * 6] = -(e1 * rz - e2 * ry); X[(r + 3) * 6 + 1] = -(e2 * rx - e0 * rz); X[(r + 3) * 6 + 2] = -(e0 * ry - e1 * rx); } }
function inv3(m, out, o) { const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5], g = m[6], h = m[7], i = m[8], A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, det = 1 / (a * A + b * B + c * C); out[o] = A * det; out[o + 1] = (c * h - b * i) * det; out[o + 2] = (b * f - c * e) * det; out[o + 3] = B * det; out[o + 4] = (a * i - c * g) * det; out[o + 5] = (c * d - a * f) * det; out[o + 6] = C * det; out[o + 7] = (b * g - a * h) * det; out[o + 8] = (a * e - b * d) * det; }
/** Solves A x = b in place (A is symmetric and positive: Cholesky). */
function solve6(A, b) { for (let i = 0; i < 6; i++) { for (let j = 0; j <= i; j++) { let s = A[i * 6 + j]; for (let k = 0; k < j; k++) s -= A[i * 6 + k] * A[j * 6 + k]; A[i * 6 + j] = i === j ? Math.sqrt(s) : s / A[j * 6 + j]; } }
  for (let i = 0; i < 6; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= A[i * 6 + k] * b[k]; b[i] = s / A[i * 6 + i]; } for (let i = 5; i >= 0; i--) { let s = b[i]; for (let k = i + 1; k < 6; k++) s -= A[k * 6 + i] * b[k]; b[i] = s / A[i * 6 + i]; } }
/** q <- q * turn(by the small turn x, y, z given in the turned body's own axes). */
export function turnBy(q, o, x, y, z) { const a = Math.hypot(x, y, z), s = a < 1e-8 ? .5 : Math.sin(a / 2) / a, dx = x * s, dy = y * s, dz = z * s, dw = Math.cos(a / 2), qx = q[o], qy = q[o + 1], qz = q[o + 2], qw = q[o + 3];
  let nx = qw * dx + qx * dw + qy * dz - qz * dy, ny = qw * dy - qx * dz + qy * dw + qz * dx, nz = qw * dz + qx * dy - qy * dx + qz * dw, nw = qw * dw - qx * dx - qy * dy - qz * dz; const l = 1 / Math.hypot(nx, ny, nz, nw); q[o] = nx * l; q[o + 1] = ny * l; q[o + 2] = nz * l; q[o + 3] = nw * l; }
