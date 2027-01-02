// Seeded random numbers and smooth noise. The same seed always gives the same place.
export function rng(seed) { let a = (Math.imul(seed | 0, 0x9E3779B1) ^ 0x5bd1e995) >>> 0; const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.in = (lo, hi) => lo + (hi - lo) * f(); f.gauss = () => { const u = Math.max(1e-9, f()), v = f(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2831853 * v); }; f.pick = l => l[Math.min(l.length - 1, f() * l.length | 0)]; return f; }
export const hash3 = (x, y, z, s = 0) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const fade = t => t * t * (3 - 2 * t);
/** Smooth noise, -1 to 1, one bump per unit of length. */
export function noise3(x, y, z, s = 0) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = fade(x - X), v = fade(y - Y), w = fade(z - Z); let r = 0;
  for (let c = 0; c < 8; c++) { const i = c & 1, j = (c >> 1) & 1, k = c >> 2; r += hash3(X + i, Y + j, Z + k, s) * (i ? u : 1 - u) * (j ? v : 1 - v) * (k ? w : 1 - w); } return r * 2 - 1; }
export const fbm3 = (x, y, z, n, s = 0) => { let a = 1, r = 0, t = 0; for (let i = 0; i < n; i++) { r += a * noise3(x, y, z, s + i * 17); t += a; a *= .5; x = x * 2.03 + 5.1; y = y * 2.03 + 1.7; z = z * 2.03 + 9.2; } return r / t; };
/** Distance to the nearest and second nearest of loosely spread points, one per unit cube. Gives rounded lumps with creases between. */
export function lumps3(x, y, z, s = 0) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = 9, b = 9; for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = X + i, q = Y + j, r = Z + k, dx = p + .15 + .7 * hash3(p, q, r, s) - x, dy = q + .15 + .7 * hash3(p, q, r, s + 1) - y, dz = r + .15 + .7 * hash3(p, q, r, s + 2) - z, d = dx * dx + dy * dy + dz * dz; if (d < a) { b = a; a = d; } else if (d < b) b = d; } return [Math.sqrt(a), Math.sqrt(b)]; }
