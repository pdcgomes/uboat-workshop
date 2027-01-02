// Gas as plain sums. An amount of gas is kept in "bar litres": litres it would fill at 1 bar if it were ideal, at the temperature of the water. Every transfer moves such an amount, so nothing is made or lost.
export const WATER = { salt: { rho: 1.025, name: 'Salt' }, fresh: { rho: 1.000, name: 'Fresh' } }; // kg per litre
export const SURFACE = 1.013, G = 9.81; // bar; m/s2
/** Absolute pressure in bar at a depth in metres. */
export const pressure = (depth, rho = 1.025) => SURFACE + Math.max(0, depth) * rho * G / 100;
export const MIXES = { air: { o2: .209, he: 0 }, ean32: { o2: .32, he: 0 }, ean50: { o2: .50, he: 0 }, tmx2135: { o2: .21, he: .35 }, o2: { o2: 1, he: 0 } };
/** kg per bar litre at t degrees C: 1 bar litre = 100 J, n = 100 / RT. */
export const density = (mix = MIXES.air, t = 18) => { const n2 = 1 - mix.o2 - mix.he, M = mix.o2 * 31.998 + mix.he * 4.0026 + n2 * (mix.o2 > .5 ? 28.014 : 28.16); return 100 / (8.314 * (273.15 + t)) * M / 1000; };
/** How much less gas a full cylinder holds than Boyle says. Curve through table values for air at 300 K (100 bar .993, 200 bar 1.033, 300 bar 1.11); helium about 1 + .00048 p. */
export const Z = (p, mix = MIXES.air) => (1 - mix.he) * (1 - 3.03e-4 * p + 2.33e-6 * p * p) + mix.he * (1 + 4.8e-4 * p);
/** Bar litres in a vessel of V litres at p bar absolute, and the way back. */
export const amount = (p, V, mix) => p * V / Z(p, mix);
export const pressureOf = (n, V, mix) => { let p = n / V; for (let i = 0; i < 12; i++) { const q = n / V * Z(p, mix); if (Math.abs(q - p) < 1e-7) return q; p = .35 * p + .65 * q; } return p; };
