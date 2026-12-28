# Air bubbles in sea water: what is published

How far to trust each line: **[S]** seen in a search extract of the paper or of a review of it, the paper itself not opened (the sites could not be opened from here). **[M]** well-known textbook formula written down from memory, not looked up here; check before quoting. **[E]** own estimate. Nothing here was read in full.

## 1. One bubble
**Which water.** Sea water is not clean, but it is not "fully dirty" either: natural sea water gave speeds only 1 to 2 cm/s under distilled water and well above the dirty curve; above 1.4 mm diameter no clear difference (Patro and Leifer, about 2002, scribd.com/document/60864204) [S]. So: *slightly contaminated* is used, clean and dirty are the two edges of the allowed range. Above about 6 mm the state of the surface no longer matters [M].

**Speed.** Drag for clean / slight / full contamination: Tomiyama et al. 1998 [M]. Dirty, Eo < 40: Grace et al. 1976 in Clift, Grace, Weber 1978 [M]. Clean, d > 1.3 mm: U² = 2.14 σ/ρd + .505 g d (Mendelson 1967, Clift 1978) [M]. Domes: U = .707 √(g d), drag 8/3 (Davies and Taylor 1950; review arxiv.org/pdf/2501.02988) [S].

**Shape.** Height/width = 1 − .75 tanh(.165 We) at high Reynolds number (Loth 2008) [M]; contaminated 1/(1 + .163 Eo^.757) (Wellek 1966) [M], which is said to be doubtful for bubbles because it comes from drops (Besagni) [S]. Near 2 mm flat above and round below (Herrada and Eggers 2023, PNAS, PMC9942867) [S]; the own solution in ref/ shows the same. Domes: half angle about 50 degrees at high Re, front radius 1.14 d (Clift 1978 in arxiv 2501.02988) [S]; from these, width 1.75 d and height/width .23 [E, geometry]. Wake closed below Re 110, open and unsteady above (Bhaga and Weber 1981) [S]. Skirts belong to viscous liquids; in water the edge tears into small bubbles instead [M].

**Path.** Straight up to 1.85 mm diameter (Herrada and Eggers 2023: radius .926 mm, within 2 % of experiment) [S]. Then zigzag, often passing into a spiral; a third "rocking" path for large ones (review, core.ac.uk/download/78385789.pdf) [S]. 39 rad/s = 6.2 Hz at 2.5 mm (Ellingsen and Risso 2001, in arxiv 1706.05840) [S]. A zigzag cuts its wake twice a period, a spiral never (Wu, patt-sol/9804002) [S]. No table of amplitudes was found: the ranges in check.mjs are [E].

**Wobble.** Sphere, mode n: ω² = (n−1)(n+1)(n+2) σ/ρR³, damping (n+2)(2n+1) ν/R² (Lamb 1932) [M]. Flattened, modes 2,0 and 2,2: capillary waves round the body (Lunde and Perkins 1998) [M for the formula]. Vortex shedding locks on to mode 2,0 at Re about 3000, roughly 12 mm (same paper) [S]. Domes: no published number found; gravity-capillary sloshing of the underside, ω² = gk + σk³/ρ, k = 1.84 to 3.83 over the half width [E].

**First half second.** A large bubble let go from rest is pierced from below and becomes a ring (Walters and Davidson 1963, quoted in arxiv 1810.08757) [S]; one that grows while it rises stays whole at 20 mm (own solution in ref/). **Growth**: volume goes as 1/pressure, d as p^(−1/3): from 20 m to 10 m depth +14 % in d, from 10 m to the surface +26 % [E, Boyle].

| d mm | speed m/s dirty to clean (slight) | height/width | path | wobble Hz |
|---|---|---|---|---|
| .5 | .04 to .07 (.05) | .92 to 1 | straight | 820 to 1290 |
| 1 | .11 to .25 (.17) | .82 to 1 | straight | 290 to 460 |
| 2 | .19 to .29 (.29) | .64 to .95 | onset of zigzag | 107 to 162 |
| 4 | .24 to .25 (.24) | .56 to .81 | zigzag, spiral | 38 to 57 |
| 6 | .23 to .24 (.23) | .45 to .68 | spiral, rocking | 20 to 31 |
| 10 | .23 to .26 (.25) | .28 to .48 | rocking | 8 to 15 |
| 20 | .31 to .33 | .21 to .30 | rocking dome | 4 to 11 [E] |
| 50 | .50 | .21 to .30 | dome, sways | 2.6 to 6 [E] |
| 100 | .70 | .21 to .30 | dome, sways | 1.8 to 4.2 [E] |

(Worked out in src/published.js from the formulas above, 5 to 8 % margins added in the checks.)

## 2. Many bubbles (step 2): names only
Added mass 1/2 for a sphere, more when flat (Lamb) · side lift that changes sign near 5 to 6 mm in water (Tomiyama 2002) · followers drawn into a leader's wake (Fan and Tsuchiya 1990) · joining after the film has drained (Prince and Blanch 1990); salt slows it · break-up above a critical Weber number in turbulence (Hinze 1955, Martinez-Bazan 1999); largest dome in still water about 5 cm unless let go gently (Grace 1978) · clouds as particles in a moving fluid, two-way coupling (Euler-Lagrange) · air below the grid as particles with coupling: Stomakhin, Wretborn, Blom, Daviet 2020 [S]; Wretborn et al. 2025 lets dense particles merge into resolved air [S]; Patkar et al. 2013; Hong et al. "Bubbles alive" with SPH [S]. All others [M].

## 3. Drawing air under water
Index 1.34: total reflection from 48.3 degrees in sea water (48.6 fresh). A sphere reflects totally outside 1/1.34 = 75 % of its radius: broad mirror ring, bright above and dark below, a small wide-angle view in the middle [E, Snell]. Films use traced dielectrics on a two-phase surface plus particles (Stomakhin 2020) [S]. Live: front and back faces in two pictures, refract twice (Wyman 2005) [M]. The dark outside of Snell's window comes from total reflection at the sea surface (Monzon et al. 2024, live spectral water) [S].

## 4. Verdict
- **Reference**: axisymmetric Navier-Stokes with a marker surface (ref/axi.mjs). Done for 2, 6 and 20 mm. It cannot zigzag, tilt or tear: at 20 mm the edge grows a skirt that a real one loses, and at 50 and 100 mm the edge rolls up, folds over itself and the run is worthless from there on.
- **Live**: rigid-body impulse equations (added mass, after Mougin and Magnaudet) + wake oscillator (Facchinetti 2004) + surface modes with real frequency and damping. A full 3-D two-phase solution needs about a million cells for a clean 6 mm bubble: not on a phone.

## 5. A whole breath (step 2)
All from search extracts or from memory; no paper could be opened from here (arxiv and PMC are outside the allowed network).
- Bubble-laden thermals: radius grows .18 of the height, the same for 19 runs (J. Fluid Mech. 2021, vol. 924, A31) [S]. A thermal with heat release .24 (J. Met. Soc. Japan 1976) [S]; dry thermals about .25 [M].
- Bubbles let go by divers are mostly caps, about .5 m/s, up to 7 to 8 cm before they part (Bubble-Induced Cave Collapse, PMC4388830) [S]. Largest in still water 49 mm (Clift 1978, in arxiv 1701.06157) [S]; no simple rule exists (J. Fluid Mech. 1987, 184, 399) [S]. **No measured sizes of breath bubbles found.**
- Break-up by turbulence: small pieces as d^-3/2, time as d^3/2 (Riviere 2022, arxiv 2112.06480) [S]; rate .25 sqrt(8.2 (eps d)^2/3 - 12 sigma/rho d)/d (Martinez-Bazan 1999) [M]; Hinze size .725 (sigma/rho)^.6 eps^-.4 [M]; breaking waves d^-3/2 and d^-10/3 (Deane and Stokes 2002) [M].
- Joining: film time sqrt(r^3 rho/16 sigma) ln(h0/hf) (Prince and Blanch 1990) [M]. Salt holds small ones apart above about .175 mol/l; the film stalls near 30 nm for some 6 ms (arxiv 2007.10972) [S].
- Pinch-off at a mouth 1.138 Q^1.2/g^.6 (Davidson and Schueler 1960) [M]. Side lift with change of sign (Tomiyama 2002) [M]. Turbulence below the grid by one equation (Deardorff 1980) [M].
- Second round, all from memory, not looked up again [M]: side lift C = -.27 to -.29 for large deformed bubbles (Tomiyama 2002); turbulence made of a few waves without divergence (Fung 1992, kinematic simulation); hardly any joining of bubbles of some mm in sea water (Craig 1993); MacCormack transport with limits (Selle 2008), tried and dropped.
