// The skeletons, as data. One entry per kind: the outline the masses come from, the pieces of the spine with their joints, the fins, the rhythm, and what it does at the surface.
// Lengths are shares of the body length (0 snout, 1 notch of the flukes). Angles in degrees: + bends the hind part down (belly side), - up (back side).
// src says where a value is from; 'estimate' marks what no measurement was found for.
const E = 'estimate';

/** A joint: at (place along the body), lo..hi (range), amp (half swing in a full stroke), arch (most it is held bent to steer up or down), stiff (passive, share of the muscle's), passive (no muscle at all). side, twist (most it bends sideways and twists, degrees each way; where not named: six tenths and a third of its bend up and down, flukes 6 and 10, blades 2 and 3; estimate from stills of leaping humpbacks, S/fauna/verify/stills.json: sideways 5 to 25 over the body, head twisted 10 to 30 against the trunk). */
const j = (name, at, lo, hi, amp, arch, o = {}) => ({ name, at, lo, hi, amp, arch, ...o });

export const KINDS = {
  pilotWhale: {
    label: 'Long-finned pilot whale', vertical: true, len: 5.2, lenSrc: 'adults 4.2 to 6 m (Bloch and others 1993)',
    density: 1025, densitySrc: 'estimate: neutral at the depth it swims at (lungs pressed small)',
    //        s     half height  half width     (from the body as modelled in life/pilot.js, after Sergeant 1962)
    outline: [[0, 0, 0], [.03, .05, .041], [.06, .063, .056], [.135, .078, .07], [.25, .0935, .085], [.31, .1, .0875], [.4, .0975, .083], [.5, .087, .071], [.6, .073, .055], [.7, .0575, .038], [.8, .044, .023], [.89, .031, .013], [.955, .0175, .0095], [1, .003, .002]],
    // the neck vertebrae of pilot whales are fused: the head nods very little. Bending sits behind the rib cage and is greatest at the base of the tail stock and at the insertion of the flukes (Long and others 1997 for dolphins).
    spine: [
      j('skull', 0, 0, 0, 0, 0),
      j('neck', .13, -2, 2.5, 0, 1.5, { firm: 3.5, src: 'neck vertebrae fused; stiffness of neck and chest against the loin from sheet/pilot.md' }),
      j('chest', .24, -1.5, 1.5, 0, .7, { stiff: true, firm: 2.5, src: 'the rib cage hardly bends; estimate' }),
      j('loin', .42, -8, 8, .4, 6, { firm: 1.8, src: E }),
      j('loin 2', .54, -11, 11, 5.5, 8, { src: E }),
      j('tail stock', .66, -15, 15, 9.5, 5, { src: 'most bending at the base of the stock (Long and others 1997)' }),
      j('tail stock 2', .77, -20, 20, 13.5, 3, { src: E }),
      j('tail stock 3', .86, -22, 22, 14, 2, { src: E }),
      j('flukes', .93, -32, 32, 0, 0, { fluke: true, feather: .9, src: 'flukes turn at a joint of their own, pitch about 30 degrees to the stock (Fish 1993)' }),
      j('blades', .965, -28, 28, 0, 0, { passive: true, flex: 11, src: 'estimate: the rear half of the blade gives about 10 degrees at full stroke' }),
    ],
    flukes: { span: .235, area: .0165, slope: 2.7, src: 'span Bloch and others 1993; lift slope for aspect 3.3 with unsteady loss (Fish 1993)' },
    flippers: { shoulder: { hz: 2, src: 'estimate: a short stiff flipper swings faster than the humpback’s long one' }, at: .2, span: .19, chord: .045, out: .075, lo: -35, hi: 35, slope: 2.4, wander: 5, rate: .3, src: 'a fifth of the length (Sergeant 1962); angles estimate' },
    beat: { hz: .45, v: 1.8, k: .86, hzMax: 1.1, src: 'estimate from speed over stride; k: the wave along the body about as long as the body (estimate)' },
    lungs: { share: .02, neutral: 10, src: 'air of 20 to 40 ml a kilo, a deep diver at the low end (Piscitelli and others 2010); the depth at which it weighs nothing: estimate' },
    skin: { cf: .007, src: 'estimate: over twice a flat plate, as for swimming dolphins (Fish 1998)' },
    breath: { every: 9, up: .05, down: .2, hold: .9, climb: 15, src: 'timing and depths as in life/pod.js, which passed for nose, blow, fin' },
    turn: { radius: 2.2, bank: 25 },
    side: { slip: 10, gain: 16, learn: 8, src: 'how hard it bends sideways against its slip, for a turn it wants, and how fast it learns a lasting error: set by hand so that a turn of three lengths radius is made and the course holds (S/fauna/r4w/tn2.mjs); a body with no fin on back or belly does not hold its course by itself' },
    twist: { firm: .5, damp: .9, src: 'estimate: about its length the spine is half as firm as up and down' },
    headShare: .245, headShareSrc: 'sweep of the snout .04 against .18 to .20 at the flukes (sheet/pilot.md, section 6), and a tenth',
    fin: { at: .385, base: .15, high: .065, src: 'life/pilot.js: on a base of .15 from .31' },
  },
  humpback: {
    label: 'Humpback whale', vertical: true, len: 13, lenSrc: 'adults 11.5 to 14.5 m',
    density: 1025, densitySrc: E,
    outline: [[0, 0, 0], [.02, .022, .0345], [.06, .038, .0555], [.1, .049, .0675], [.19, .069, .083], [.25, .0795, .091], [.32, .089, .099], [.4, .097, .102], [.48, .0985, .097], [.56, .0946, .086], [.65, .0876, .071], [.73, .07, .051], [.8, .0525, .0345], [.88, .0344, .0178], [.94, .022, .0122], [.965, .0075, .006], [1, .003, .002]],
    spine: [
      j('skull', 0, 0, 0, 0, 0),
      j('neck', .2, -3, 3.5, 0, 3, { firm: 3.5, src: 'neck vertebrae free in rorquals; estimate' }),
      j('chest', .31, -2, 2, 0, 1, { stiff: true, firm: 2.5, src: 'the rib cage hardly bends; estimate' }),
      j('loin', .45, -10, 10, .5, 7, { firm: 1.8, hard: 4, src: 'estimate; hard: what a sprint stroke adds to its swing, degrees (the stroke of a leap is taken up from the loins: at half a beat a second and 6 to 8 m/s the flukes must sweep over a third of the length, Segre and others 2020 with a Strouhal number of .3)' }),
      j('loin 2', .56, -12.5, 12.5, 4, 10, { hard: 1.5, src: 'estimate; hard as the loin' }),
      j('tail stock', .67, -17, 17, 9, 11, { src: 'bend over the top 48 degrees in a tail-up dive (hand/rig_lessons.md)' }),
      j('tail stock 2', .77, -21, 21, 11, 9, { src: 'up to 11.3 degrees at each of twenty joints in the tail (hand/rig_lessons.md): 22 at one of these'}),
      j('tail stock 3', .86, -22, 22, 10.5, 7, { src: 'as tail stock 2' }),
      j('flukes', .925, -35, 35, 0, 0, { fluke: true, feather: .88, src: 'fluke joint 35 degrees each way (sheet/humpback.md); Gough and others 2019, 2021' }),
      j('blades', .962, -30, 30, 0, 0, { passive: true, flex: 10, src: 'estimate: the rear half gives under 10 degrees at pace, 15 to 20 in a sprint (sheet/humpback.md)' }),
    ],
    flukes: { span: .32, area: .026, slope: 3.2, hold: 2.5, airDamp: 8, src: 'span .31 to .33 (sheet/humpback.md); Woodward and others 2006; lift slope for aspect 3.9 (Helmbold) with unsteady loss; a beating blade keeps its lift to twice the angle of a still one (Read and others 2003)' },
    flippers: { at: .28, span: .3, chord: .07, out: .09, lo: -40, hi: 40, slope: 3, wander: 12, rate: .3, src: 'a third of the length, Fish and Battle 1995 (lift)' },
    beat: { hz: .2, v: 1.9, k: 1.03, hzMax: .8, src: '.16 to .20 a second at 1.6 to 2 m/s, .25 at 2.6 (sheet/humpback.md; Gough and others 2019); the same stride of .85 lengths held to the 7.5 to 8 m/s of a leap gives .7 (Segre and others 2020 for the speeds)' },
    lungs: { share: 0.065, neutral: 10, src: 'air of 27 to 70 ml a kilo and a body near the weight of the sea without it (Narazaki and others 2018); the share within that by the search for the breath; the depth at which it weighs nothing: estimate' },
    skin: { cf: .0075, src: 'estimate. Segre and others 2020, equation 8, gives .0056 at the usual pace (.072 Re^-.2, doubled for a body that swims, times 1.155 for its width): a quarter less. Not taken in round 7: breath and tail-up dive were searched with this value and got worse with the other' },
    muscle: { stress: 250e3, share: .3, fluke: .6, src: 'estimate: the back muscle a third of the largest section, 250 kPa, pulling through tendons at half the height of the body there (Arkowitz and Rommel 1985 for the build)' },
    breath: { every: 20, up: 0.058, down: 0.3, hold: 0.3, climb: 9.4, dip: 16.0, roll: { down: 26.7, secs: 7 }, marks: { blow: [1.5, 9], blowFor: [1, 7], backFor: [1.5, 10], order: [2.5, 5.5] },
      marksSrc: 'fin 3 to 4 s after the blow, 3 to 5 still right (sheet/humpback.md), half a second either side for the time between blowhole and blow; the others: times of the pilot whale by the time it takes to swim its own length, estimate',
      src: 'breaths 15 to 30 s apart (sheet/humpback.md); the rest found by search (S/fauna/rig2/opt.mjs brE, over five animals of 11.6 to 14 m) for blowhole and back at the fin clear, the fin 3 to 4 s after the blowhole, flukes under' },
    turn: { radius: 2.4, bank: 28, hold: .15 },
    side: { slip: 10, gain: 16, learn: 8, src: 'how hard it bends sideways against its slip, for a turn it wants, and how fast it learns a lasting error: set by hand so that a turn of three lengths radius is made and the course holds (S/fauna/r4w/tn2.mjs); a body with no fin on back or belly does not hold its course by itself' },
    twist: { firm: .5, damp: .9, src: 'estimate: about its length the spine is half as firm as up and down' },
    headShare: .27, headShareSrc: 'sweep of the snout .05 against .20 at the flukes (sheet/humpback.md, section 6), and a tenth',
    fin: { at: .67, base: .06, high: .02, src: 'life/humpback.js: a small fin on a hump, two thirds back' },
    leap: { run: 1, before: 1, swell: 1.5, reach: 1, wave: .8, side: 0.911, calm: 6, calmL: 5, spreadAt: 1, spreadFor: 2, lie: 3, rise: 16, deep: 3.15, level: 1.5, turn: 2.5, up: 56.118, hz: 0.6, hz2: 0.8, amp: 1.65, amp2: 1.65, land: 24.26, landAt: 0.529, quick: 3.97, settle: [.5, 3.5, 3.5], gentle: 0.7, away: 0.9, bite: 0.011, rollAt: -0.1, twist: 35.461, air: 0.091, spin: 53.193, tip: 1.001, over: 0.109, down: 55, archAir: 1.025, either: true, vary: { up: 2.5, twist: 2, level: 1 },
      src: 'found by search (S/fauna/rig2/opt.mjs leapH: separable CMA-ES, seed 12345, some 10000 runs in all over 4 animals) for the measures of hand/rig_lessons.md and Segre and others 2020, with every joint within its range and every muscle under its ceiling; vary: how much each leap differs, either: to either side; spin 45 to 50 by hand with the spine that twists (roll 82 to 131 degrees in all); tip: in the air it tips its fore body over with the sideways bend too (at 1 it comes in nose first and gains way from its fall, at .25 it leaves the water straight). Round 5, found again by a small search over five animals (S/fauna/r5w/es.mjs, eval.mjs): land, landAt, quick: from landAt of its length out it wants its fore body land degrees above level and changes its mind quick times faster in the air (stills of eight leaps: curled forward 34 to 55 degrees with .6 out, head 8 to 22 degrees up at the hit); calm, calmL: how fast the bends follow in the air; side: lying on its side it steers its climb by the sideways bend; run: speed before the climb, in cruising speeds. Round 7, the run (Segre and others 2020, measured on tagged adults; S/fauna/hand/leap_r7.md): run: it goes down at its ordinary pace; deep: lengths down; level: seconds it takes to level out there; turn: seconds to lift the nose; before, swell: the first hard stroke begins this long before the nose lifts and swells over this time; hz to hz2, amp to amp2: beat and strength from the start of the climb to the surface; reach: how much of the sprint swing of the loins (spine: hard) it uses; wave: length of the wave along the body in a sprint, in ordinary ones turned over (.8: a quarter longer). Set by hand over five animals (S/fauna/r7w/lp.mjs, diag.mjs). Round 6, set by hand over five animals (S/fauna/r6w/lp.mjs, eval.mjs), no measurement exists for what follows the hit: settle: it rights itself from the first to the second time and takes its first easy stroke at the third (seconds for the usual length); lie: degrees nose up it wants to lie while the water stops it; rise: the steepest it comes up to blow afterwards; gentle: how hard the easy strokes are; away: the share of its way it asks to keep while it comes up to blow; spreadAt, spreadFor: when the flipper laid back at the hit is spread again' },
    flukesUp: { tip: 5.238, arch: 0.665, amp: 1.854, slow: 1.14, over: 7.35, swing: 1.914, lift: 0.903, pace: 1.203, dry: 0.335, down: 67.071, up: 0.056, ease: 0.467, hz: 0, secs: 9,
      src: 'found by search (S/fauna/rig2/opt.mjs fluG) for the values of hand/rig_lessons.md: stock 80 degrees, flukes .18 of the length out for 3 to 4 s, no slap; not reached in full, see hand/rig.md; round 5: searched again (S/fauna/r5w/es.mjs flukes) for less jerk and bend at the tail root, the height did not move' },
  },
};
