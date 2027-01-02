// The published laws one bubble is driven by or held against. SI units, sea water at about 15 to 20 C.
export const G = 9.81, RHO = 1025, SIG = .073, NU = 1.1e-6, MU = RHO * NU;
export const NW = 1.34;                                   // refractive index of sea water; total reflection from 48.3 degrees
export const Eo = (d) => RHO * G * d * d / SIG, Mo = G * MU ** 4 / (RHO * SIG ** 3);
// Tomiyama, Kataoka, Zun, Sakaguchi 1998: drag on the sphere of the same volume. k = 16, 24 | 48, 72, none: pure, slightly, fully contaminated
export function cdTomiyama(Re, eo, state = 'slight') {
  const f = (1 + .15 * Re ** .687) / Re, wob = 8 / 3 * eo / (eo + 4);
  if (state === 'pure') return Math.max(Math.min(16 * f, 48 / Re), wob);
  if (state === 'slight') return Math.max(Math.min(24 * f, 72 / Re), wob);
  return Math.max(24 * f, wob);
}
export function uTomiyama(d, state) {
  let lo = 1e-4, hi = 2; for (let i = 0; i < 50; i++) { const u = (lo + hi) / 2; if (cdTomiyama(u * d / NU, Eo(d), state) * u * u > 4 / 3 * G * d) hi = u; else lo = u; } return lo;
}
// Grace, Wairegi, Nguyen 1976 (in Clift, Grace, Weber 1978): contaminated water, Eo < 40
export function uGrace(d) { const H = 4 / 3 * Eo(d) * Mo ** -.149 * (MU / .0009) ** -.14, J = H > 59.3 ? 3.42 * H ** .441 : .94 * H ** .757; return MU / RHO / d * Mo ** -.149 * (J - .857); }
// Clift, Grace, Weber 1978 after Mendelson 1967: pure water, d > 1.3 mm
export const uWave = (d) => Math.sqrt(2.14 * SIG / (RHO * d) + .505 * G * d);
export const uCap = (d) => .707 * Math.sqrt(G * d);       // Davies and Taylor 1950
export function uRange(d) { if (Eo(d) > 40) { const u = uCap(d); return [u * .92, u * 1.08]; } const dirty = Math.min(uGrace(d), uTomiyama(d, 'full')), clean = d > .0013 ? uWave(d) : uTomiyama(d, 'pure'); return [.95 * dirty, 1.05 * clean]; }
export const uMid = (d) => Eo(d) > 40 ? uCap(d) : uTomiyama(d, 'slight');
export const eLoth = (We) => 1 - .75 * Math.tanh(.165 * We);  // Loth 2008: height/width at high Reynolds number
export const eWellek = (d) => 1 / (1 + .163 * Eo(d) ** .757); // Wellek 1966: contaminated
export function eRange(d) { const u = uRange(d); if (Eo(d) > 40) return [.21, .30]; const a = eLoth(RHO * u[1] ** 2 * d / SIG), b = eWellek(d); return [Math.min(a, b) * .93, Math.min(1, Math.max(a, b, eLoth(RHO * u[0] ** 2 * d / SIG)) * 1.05)]; }
// wobble of the flattened sphere, mode 2,0: capillary wave round the body, Lunde and Perkins 1998; Lamb 1932 for the sphere (12 in place of 8)
export const f20 = (d, chi) => Math.sqrt(16 * Math.SQRT2 * chi * chi / (chi * chi + 1) ** 1.5 * SIG / (RHO * (d / 2) ** 3)) / 2 / Math.PI;
export const fLamb = (d, l = 2) => Math.sqrt((l - 1) * (l + 1) * (l + 2) * SIG / (RHO * (d / 2) ** 3)) / 2 / Math.PI;
export function fRange(d) { const chi = 1 / eLoth(RHO * uMid(d) ** 2 * d / SIG);
  if (Eo(d) > 40) { const a = .873 * d, f = (k) => Math.sqrt(G * k + SIG * k ** 3 / RHO) / 2 / Math.PI; return [f(1.84 / a) * .8, f(3.83 / a) * 1.25]; } // sloshing of the underside, own estimate
  return [.85 * f20(d, chi), 1.1 * fLamb(d)]; }
