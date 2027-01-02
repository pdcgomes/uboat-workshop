// One swell and one current for all that hangs in the water or stands in it: bits, turf, feelers, arms, fans, small fish. Ask here, so that all of it moves together.
// Plain sums, no drawing library. The same two questions exist for shaders: SWELL_GLSL.
import { travel } from './ground.js';
const RAD = Math.PI / 180, TAU = Math.PI * 2;
export class Swell {
  /** card: a place's card with swell { high, period, toward } and current { toward, speed }. */
  constructor(card) { const s = card.swell, c = card.current || { toward: s.toward, speed: 0 }; this.w = TAU / s.period; this.high = s.high; this.period = s.period; this.way = [Math.cos(s.toward * RAD), Math.sin(s.toward * RAD)]; this.stream = [Math.cos(c.toward * RAD) * (c.speed || 0), Math.sin(c.toward * RAD) * (c.speed || 0)]; this.long = 9.81 * s.period ** 2 / TAU; this.t = 0; this.deep = 0; this.half = 0; this.U = { uSwell: { value: [1, 0, 0, 0] }, uStream: { value: [0, 0, 0, 0] } }; this.set(0, 10); }
  /** Every picture: the time, and how deep the bottom is where one looks. */
  set(t, deep) { deep = Math.max(1.5, deep); if (Math.abs(deep - this.deep) > .05) { this.deep = deep; this.half = travel(this.high, this.period, deep) / 2; } this.t = t; const a = this.U.uSwell.value, b = this.U.uStream.value; a[0] = this.way[0]; a[1] = this.way[1]; a[2] = this.half; a[3] = this.w * t % TAU; b[0] = this.stream[0] * t; b[1] = this.stream[1] * t; b[2] = TAU / this.long; b[3] = this.w; }
  /** Where the water at x, z has gone from its middle place, along the swell, in metres. late: seconds behind. */
  gone(x, z, late = 0, t = this.t) { return this.half * Math.sin(this.w * (t - late) - (x * this.way[0] + z * this.way[1]) * TAU / this.long); }
  /** How fast it goes there, metres a second. */
  speed(x, z, late = 0, t = this.t) { return this.half * this.w * Math.cos(this.w * (t - late) - (x * this.way[0] + z * this.way[1]) * TAU / this.long); }
}
export const SWELL_GLSL = `uniform vec4 uSwell, uStream; /* way x z, half the travel, phase; carried by the current x z, waves on a metre, turn in a second */
float swellAt(vec3 p, float late){ return uSwell.w-dot(p.xz,uSwell.xy)*uStream.z-late*uStream.w; }
vec3 gone(vec3 p, float late){ return vec3(uSwell.x,0.,uSwell.y)*uSwell.z*sin(swellAt(p,late)); }
vec3 surge(vec3 p, float late){ return vec3(uSwell.x,0.,uSwell.y)*uSwell.z*uStream.w*cos(swellAt(p,late)); }
`;
