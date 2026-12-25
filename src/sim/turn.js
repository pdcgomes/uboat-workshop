// How a U-boat answers her rudder. Measured values: boat manual of the Type VII C (uboatarchive.net/Manual/Manual.htm, pages 17 to 19):
// turning circle with 32 degrees of rudder 270 m at 17.7 kn, 265 at 16.3, 253 at 12.4, 245 at 10.2, 230 at 7.2; with 15 degrees 530 m;
// submerged 180 to 280 m; half a circle in 70, 71, 77, 93 and 143 s; the rudder goes over to 32 degrees in 7.3 s.
// Speed lost and quickness are fitted to those times (within a tenth). No such table was found for the other types: they are scaled by length, an estimate.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), KN = .5144, RAD = Math.PI / 180, L7 = 67.1;
const LOSS = .36, QUICK = .4, SLOW = 4; /* share of the speed lost hard over; lag of the turn and of the speed, in boat lengths run */
const PIVOT = .34; /* she turns about a point this share of her length ahead of the middle, so the middle slides outward */

/** Turning circle in metres with 32 degrees of rudder, at a speed ordered in knots. */
export const circle = (L, kn, dived) => (dived ? 160 + 16 * Math.min(kn, 8) : 202 + 3.8 * Math.min(kn, 19)) * L / L7;

export class Turn {
  /** L: length in m; max: rudder stop in degrees; rate: degrees a second. */
  constructor({ L, max = 30, rate = 4.4 }) { Object.assign(this, { L, max, rate }); this.reset(); }
  reset(head = 0) { this.head = this.want = head; this.yaw = this.slip = this.rud = this.lost = this.heel = 0; this.order = null; this.way = { x: 0, z: 0 }; }
  /** Rudder to so many degrees, + to starboard; null: steady on the course she lies on now. */
  helm(deg) { if (deg == null || !Number.isFinite(deg)) { this.order = null; this.want = this.head + this.yaw * 9; } else this.order = clamp(deg, -this.max, this.max); }
  /** Steer to a heading (radians, as three.js counts them). */
  steer(head) { this.order = null; this.want = head; }
  /** Share of the ordered speed she keeps. */
  get keep() { return 1 - this.lost; }
  /** kn: speed along the bow now; rate: slower when steered by hand. */
  step(dt, kn, dived, rate = this.rate) {
    if (!(dt > 0)) return;
    for (let left = dt; left > 1e-6; left -= .1) { const h = Math.min(.1, left), u = Math.max(0, kn * KN), L = this.L;
      const to = this.order ?? clamp((this.want - this.head) * -140 + this.yaw * 900, -this.max, this.max); /* the helmsman: meets her before she is on her course */
      this.rud += clamp(to - this.rud, -rate * h, rate * h);
      const x = this.rud / 32, s = Math.sign(x) * Math.abs(x) ** .9, now = u < .05 ? 0 : -2 * u / circle(L, kn / this.keep, dived) * s; /* + rudder to starboard turns the heading down */
      this.yaw += (now - this.yaw) * (1 - Math.exp(-h * Math.max(u, .25) / (QUICK * L))); this.lost += (LOSS * Math.abs(x) - this.lost) * (1 - Math.exp(-h * Math.max(u, .4) / (SLOW * L) * 1.4));
      this.slip = this.yaw * PIVOT * L; /* + to starboard: turning to starboard (yaw < 0) the middle slides to port */
      this.head += this.yaw * h;
      const g = u * this.yaw / 9.81, a = clamp(g * (dived ? -1 : 2.3), -.09, .09); /* she leans outward on the surface; under water the tower drags her inward */ this.heel += (a - this.heel) * (1 - Math.exp(-h * .5));
    }
    const u = kn * KN, c = Math.cos(this.head), s = Math.sin(this.head); this.way.x = u * c + this.slip * s; this.way.z = -u * s + this.slip * c;
  }
}
/** Compass course in degrees; the picture's +x is taken as 235 degrees, south-west, out into the Atlantic. */
export const course = head => ((235 - head / RAD) % 360 + 360) % 360;
