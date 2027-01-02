THE WATER OF A LEAP (and of any large body that breaks the surface): how it works, numbers, tools, what is open
================================================================================================================

WHAT DRIVES IT
Nothing is played by name. The patch (src/life/patch.js) moves the sea from the real skin of the animals; src/life/splash.js
makes pieces of water from what the body does there. What it takes from the body: the places of its skin now and one step
ago (so: speed, where it breaks the surface, wet area), its length, its lie, how hard it goes in. Two limits by size:
water let go by the skin is worked out for the largest animal over 6 m at the surface (patch.js, shedder), and the
plane that parts "before" from "behind" goes through the largest animal (patch.js, middle). A great white of 4.5 m gets
jets, sheets and fountain, but no skirt until that 6 is lowered. Two things are still asked for by the skin of the species:
  uShed  (uniform, how much water still runs down; set by patch.js for any material that has it): only humpback.js draws it
  gGlow  (global in skin.js, pale skin glowing under water): only humpback.js sets it

PIECES (splash.js, STEP): 64 x 64 (Light 40 x 40), two float pictures
  P0 = x, height over the mean level, z (the sea's own axes), age (-1 free, -2 came down)
  P1 = speed, 64*kind + 8*dq + size.  kind 0 sheet, 1 mist, 2 run-off, 3 air under water
  dq 0..6 = how much water left together; 7 = the closing fountain alone
  Heights count from the swell for every kind (function swell in STEP, added again in HEAP_V and DROP_V). Run-off used to count
  from the mean level: in the trough of a swell the skirt was cut off in the air.
Births, by order: jet where a body goes in; surface asked to rise too fast; collar round a body that comes out; the closing
hollow (function shut); and, in pieces still free, water shed by rising skin (uSkin: triangles by lot of their area).
  shut(): FOAM keeps per cell how fast the body went under (y) and seconds since (z). Half width R is measured from cell to
  cell. Sides meet after 1.1*sqrt(R/g); speed 1.42*sqrt(2*g*H), H at most 1.5 R; lasts .32 s. The linear waves of the patch
  never throw this by themselves (checked: no new pieces after .2 s), so it is a rule of its own.

DRAWING: three steps
  1. HEAP: every piece is laid additively into a small picture, a third of the size, left half before the animal, right half
     behind it. o0 = amount, amount*speed, amount*tear; o1 = depth, mist, clear water, strings. Hidden per piece by the depth.
  2. LIT_F: one pass turns amount into water: closed where much lies along the sight, torn where little. The grain goes along
     with the mean speed, laid twice and cross-faded (.44 s), drawn out along the way by anisotropic reading. Shade: two
     readings toward the sun. Green at the foot where it is clear. At the edge of a body the cell with the nearest depth is read.
  3. DROPS: 12 points a piece (Light 5), seen only where the heap is thin; short streaks.
  COMP_F lays it over the picture; in the main scene it writes a depth, so that a swell in front hides the water.
  The old leaves (DRAW_V/F) now draw only the bubbles under water (kind 3).

NUMBERS TO TUNE
  splash.js  SHUT .40     share of the hollow's water that leaves as the fountain (more: denser)
             lobe .66..1.18 in the fountain's birth: how uneven, and the height (1.34 was far too high)
             SHED .22     thickness of the film on rising skin, in cells (more: thicker skirt); exp(-out/.42): how long it lasts
             smoothstep(1.6,3.6,v.y): only skin that shoots up sheds. Below that a fin whale's back gets white puffs
             HEAP_V: f: when a sheet turns to mist (.15 to 1.15 s), clear: height of the green foot
             LIT_F: grain() length of the streaks; lit: light to dark; .62*gr: strength of the green
  patch.js   uShed: full from 4 m/s upward, gone with a time of 1.1 s
  humpback.js  threads: th=mix(.80,.45,k) how many, exp(sub*.17) how far up; gGlow .95: glow of pale skin under water
  skin.js    gGlow line in lifeLight: colour and how fast it fades with depth

FILES CHANGED   src/life/splash.js, src/life/patch.js, src/life/humpback.js, src/life/skin.js. Nothing else of the app.
TOOLS (need playwright; not part of the app; run from the folder of the app)
  wstrip.cjs ROOT outprefix seed views t0|t,t,t t1 n W H far light js act kind   the bench with moving water; times from the
     hit (first frame of 'sink'; the body first touches about .25 s before). FOLLOW=1: the camera goes along on the way up.
     light: sea or a name from sky.js (day, dusk ..; the sky picture itself stays that of day).
  appshot.cjs out.jpg seed light times az dist W H level   the app's own page: sends for a humpback, asks it to leap.
     KIND=finWhale AT=0 UP=1: another animal, without a leap. Judge here in the end: the bench has no swell, and glow and
     contrast look harder there than in the real sea.
  cmp.py out before now view   film over before over now (FILM=folder of up.jpg and splash.jpg)
  strips/run.sh, app.sh, look.sh: the calls used. OLD=1 is only in these two tools: it serves the saved strips/orig_*.js in
     place of the files of the app. The app itself has no such switch; without these files it does nothing.
  leapstrip.cjs shows NO moving water (it runs while the bench is still on the level sheet): do not judge water by it.

STILL WEAK BESIDE THE FILM
  - The fountain's top: the film's ends in a high ragged crest of lace and single drops; ours is rounder and softer.
  - The green in the foot of sheets and fountain is a faint grey green; the film's glows, most of all against the sun.
  - Glow under the surface: seen on pale flippers; weak beside the film's broad turquoise patches. An animal with a dark throat shows none there.
  - From the side the dark hollow between the two sheets is hardly seen; from the front it is.
  - White water left lying on the surface has large even patches with hard edges (older code, not touched).
  - Where a body stands in its hole there is a hard dark slit under the skirt (bench, side view).
  - Seed 14 gives a lower, wider fountain than seed 5.
  - No phone has been timed. Counts are in the report of this round.

NEXT: AIR UNDER WATER (not begun)
  Pieces of kind 3 are already born: three in ten of the sheet's pieces that land, and an eighth of the jet goes down with the
  body. They are still drawn by the old leaves. A heap of their own (same way: amount, then one pass that lights it) would make
  one cloud of them: white and dense at first, turquoise deeper down, rising about .2 m/s. Seen from above it must go through
  the sea's own picture of what lies below it (before the sea is drawn), not over it; seen from below it is drawn as now.
  Then: bubbles that trail from flippers and flukes, and the blow. Free pieces are the limit: count them first at the hit.
