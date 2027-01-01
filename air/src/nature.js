// What nature does where a stream of water falls onto the sea, as plain formulas. No drawing in here. Sources and how sure each number is: docs/air/STUDY.md.
// Units: metres, seconds, cubic metres; flow q in m3/s. Tools: air/tools/table.mjs prints the table of the study.
export const G = 9.81, ONSET = 1, SEA = .75, HALF = Math.tan(12.5 * Math.PI / 180);
// ONSET: speed below which a rough stream drags no air under. SEA: share of fresh water's air that sea water takes (sign measured, size estimated). HALF: spread of the stream under water.

/** Rise of one bubble in still sea water by its diameter: small ones creep, from 1.5 mm on all rise at about .23 m/s, caps faster. */
export function rise(d) { const s = 1.02 * G * d * d / (18 * 1.05e-6), m = .135 * Math.sqrt(d / 1e-3) + 60 * d, b = Math.sqrt(2.14 * .073 / (1025 * d) + .505 * G * d); return 1 / Math.cbrt(1 / s ** 3 + 1 / m ** 3 + 1 / b ** 3); }

/** Length after which a stream of first width d0 and speed v0 is torn into strings and drops. */
export const tears = (d0, v0) => 13 * d0 * Math.sqrt(1025 * v0 * v0 * d0 / .073);

/** The stream where it meets the sea. h: fall, q: flow, v0: speed at the lip. */
export function impact(h, q, v0 = .5) { const v = Math.sqrt(v0 * v0 + 2 * G * Math.max(h, 0)), d = Math.sqrt(4 * q / (Math.PI * v)), d0 = Math.sqrt(4 * q / (Math.PI * v0)), L = tears(d0, v0); return { v, d, d0, L, torn: Math.min(1, Math.max(0, h / L - .8) / .6) }; }

/** Air dragged under, as a share of the water that falls: 0 below the onset, then .04 Fr^.28 (h/d)^.4, held at 1.5. */
export function share(h, d, v) { if (v <= ONSET) return 0; const s = .04 * Math.pow(v * v / (G * d), .28) * Math.pow(Math.min(h / d, 100), .4); return SEA * Math.min(1.5, s) * (1 - (ONSET / v) ** 2); }

/** Under water: a cone that takes in water as it widens and is held up by the air in it. Returns rows [depth, half width, speed on the axis, share of air] down to where its speed is that of a bubble rising. No number in it is fitted. */
export function cone(d, v, qa, ut = .23) { const dz = Math.max(.002, d / 20), rows = []; let r = d / 2, M = v * v * Math.PI * r * r; for (let z = 0; z < 12; z += dz) { const R = d / 2 + z * HALF, A = Math.PI * R * R, u = Math.sqrt(Math.max(M, 0) / A), a = Math.min(.6, qa / (qa + A * u)); rows.push([z, R, u, a]); if (u <= ut || M <= 0) break; M -= a * G * A * dz; } return rows; }

/** Everything about one stream. */
export function stream(h, q, v0 = .5) { const I = impact(h, q, v0), s = share(h, I.d, I.v) * (1 - .4 * I.torn), qa = s * q, C = cone(I.d, I.v, qa), e = C[C.length - 1]; return { ...I, share: s, qa, cone: C, deep: e[0], wide: 2 * e[1], simple: I.v * I.d / (2 * HALF * .23) }; }

/** Sizes of the bubbles: number falls as d^-1.5 up to the size that turbulence tears (some 1.5 to 2 mm across), then as d^-3.33. Draws one by volume, so that equal parcels of air can carry it. */
export function size(rnd, d0 = 1.5e-3, lo = 3e-4, hi = 6e-3) { const a = Math.pow(d0, 2.5) - Math.pow(lo, 2.5), A = a / 2.5 * Math.pow(d0, 1.5), B = Math.pow(d0, 3.33) * (Math.pow(hi, .67) - Math.pow(d0, .67)) / .67, t = rnd() * (A + B); return t < A ? Math.pow(Math.pow(lo, 2.5) + t / A * a, .4) : Math.pow(Math.pow(d0, .67) + (t - A) / B * (Math.pow(hi, .67) - Math.pow(d0, .67)), 1 / .67); }
/** How long a bubble lasts on the sea, by its diameter: mean in seconds. */
export const lasts = d => .8 + 2.2 * Math.exp(-(((d - 2.5e-3) / 2.5e-3) ** 2));
