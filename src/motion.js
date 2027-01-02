// How the sea itself moves, for everything that floats or swims in it: boat, whale, shark, bubbles, the diver. The same long waves that lift the boat (ocean.js, waves) also carry the water
// round in circles that die away with depth (Airy's deep-water waves). Height, speed and change of speed of the water at any place, from that one list. 
// life.js (sway) reckons the same way for the animals of the main scene and is to be moved over to this. No drawing, no animal and no boat in here.
// A wave is [height a, kx, kz, w, phase]; y is the depth below still water, less than nothing.
/** o = [vx, vy, vz, ax, ay, az] of the water at x, y, z. dx, dz: the sea's own shift (uScroll). */
export function swell(waves, t, x, y, z, o, dx = 0, dz = 0) {
  o[0] = o[1] = o[2] = o[3] = o[4] = o[5] = 0; const X = x + dx, Z = z + dz;
  for (const [a, kx, kz, w, p] of waves) { const k = Math.hypot(kx, kz); if (!k) continue; const q = a * w * Math.exp(Math.min(0, k * y)), th = kx * X + kz * Z - w * t + p, c = q * Math.cos(th), s = q * Math.sin(th), ux = kx / k, uz = kz / k; o[0] += c * ux; o[1] += s; o[2] += c * uz; o[3] += w * s * ux; o[4] -= w * c; o[5] += w * s * uz; }
  return o;
}
export const heightOf = (waves, t, x, z, dx = 0, dz = 0) => { let y = 0; for (const [a, kx, kz, w, p] of waves) y += a * Math.cos(kx * (x + dx) + kz * (z + dz) - w * t + p); return y; };
