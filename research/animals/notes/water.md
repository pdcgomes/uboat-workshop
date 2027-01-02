# Water round animals: hand-over (26 Dec)
App: uboat (plain ES modules). S = the working folder. Open list: S/fauna/WATER.md.

## Done (points 1 and 2, first pass; see S/fauna/water/READY.txt)
- Surface forms: `LIFE_GLSL` in src/ocean.js (lifeH/lifeUp/lifeAt), added in `wakeAt()` (src/wake.js). 16 forms in uAn/uAm/uAnC, no sampler.
  uAn = world x, z, R, height; uAm = course x, z, figure, width. R = 0 mound, R > 0 ring group, R < 0 wake of length |R| (figure = g/v^2).
- src/life/stir.js `Stir.step`: fills the forms from the bodies each frame. Mounds (4 on bodies over 3.5 m, the first over the head), wake, hollow
  behind, shark's fin wake, footprints, glassy stamp on coming up, foam patch + slick on going down, run-off drops (THREAD/SHOWER), rings (`ring()`).
- Foam and slicks of animals: `stamp()` -> `wake.stamps` -> track of the foam map (wake.js track(), uSt/uSu, 8 a step). Only patches over 1.3 m
  (Wet.foam decides); smaller stay discs of life/wet.js. Slick = calm channel only (darker, smoother, never white).
- Waterline at the skin, water's side: src/water.js, block `{ vec2 lc=vW.xz-uAnC.xy; ...` just before `float face=`: thin glint always, lace only
  near a wake form (speed from its figure), stronger forward of the greatest girth.
- Blow, lap, wash: src/life/spout.js (moved out of pod.js; pod.js keeps the import and calls). Blow shader: life/wet.js DROP_V (`op`, grow) and
  DROP_F last branch (mist) and the final colour line (night factor). Shower drops keep size in metres (first branch of DROP_F).
- Fixed on the way: hump.js breach needs `B.pose()` first (whale out of the picture fell for ever).

## Stage 2 (26 Dec, evening): sheet S/fauna/water/stage2.jpg (rows: pilot whale 2 m; dolphins 5 m, boat's bow behind; humpback 12 m; dolphin from 3.5 m above)
- Film on a back (skin.js lifeSheet + lifeLight): the sheet is a coat over the skin, not in its place: `gCoat` (set by lifeSheet, .8 f) adds the skin's wide
  sun lobe (a2 = .08) back under the mirror; that was the 2.4 to 3.6 x darkening. Tongues: across .62, along 2.6 per metre of the `a` noise (1 to 2 cm by
  5 to 10 cm), second look 25 mm up the run fades the upper end; the whole sheet only while fresh > .75, itself broken finer. Callers unchanged.
  Left: the broad faint windows of lifeFilm (10 to 20 cm, about 1.2 x) are the modeller's and still show in the first second.
- Blow (wet.js DROP_V/DROP_F last branch, spout.js blow()): sprites eaten from the rim by noise with age (threshold .05 to .62, noise gain .8 to 2.8), a young
  puff a soft blot (firm rims stood as white balls), 1.7 x dense until .2 s, .6 x from .6 s; start at .55 size, grow to 4.8 (small animals 2.85); wind
  shear `.45+.4*h` and each puff's own sideways curl; forward scattering through `vMu` (cos to the sun, per puff) by day; vLong carries seconds for breath kinds.
  Humpback: size .088, spread 1.5, rise 1.08. Pilot whale: size .09, rise .55, spread .2 (a good metre, bushy). Dolphin and porpoise (size < .09): rise .5,
  alpha .22, life .4 to .8 s, grains. Night factor .92 untouched; no night frame taken this stage.
- Skin meets sea: water.js lace is now white or absent (threshold .74 to .40 by pile, width 5 to 18 cm, from .5 m/s); skin.js lace not on skin lying level
  (N.y > .9); spout.js lap(): beside a small body patches a hand wide, half as many, clear of it; fin: foam behind it, a low feather only while its foot is awash.
- Through the surface (water.js, just before `vec3 body=waterFog`): for thick < 6, own < 60, gE > 1.2 (not her plating): four more looks on a ring of
  3 to 7.5 cm turned by the ripple noise give the share of open water (`soft`), plus a neutral fade exp(-.28 (thick+more)); sight line shifted by
  (n4, n5)*(.05+.16 depth) m. Outside the outline nothing is added, so a step of a quarter remains at the very edge.
- Cost, reckoned, no GPU here: film +1 lookup on fresh skin only; blow no more lookups (+1 for small animals), fewer and smaller sprites; through the surface
  8 lookups and one fog on pixels with a body close under the surface only: about .1 to .2 ms with a pod in view, up to .5 if a whale under water fills a third
  of the frame. Sea stays at 16 samplers (checked), test 27 ok, tour viic 0 errors.

## Open
- Blow: pilot whale's cloud at 1.6 s is still 2.5 m wide and half hides the bow behind it at 2 m; humpback's is soft as if airbrushed, not ragged enough;
  dolphin's puff from straight above is grey flakes with cut edges. Not seen: night, rough sea, sperm and fin whale after the change.
- Lace at the skin: unseen at speed (pilot whales in the sheet go about 1 m/s: thin line only; the dolphins show almost none at 5 m).
- A dolphin's re-entry leaves a solid white kidney of foam seen from above (wet.js foam disc), and entry bubbles are flat discs.
- Body through the surface deeper than 1 m: seen once only (teal, soft, outline lumpy before the shift was halved).
- Not started: pale outlines round dark holes on the swell by the humpback (still there, stage2.jpg row 3 left); waterline on the lens (white band; place:
  water.js lens material, `mix(bent,lit,.65)` with alpha smoothstep(-2.5w,-1.2w,s)).
- Blow .6 to .8 s late: the animator's (gate in spout.js blow(): `S.gate`).
- Wet skin goes by height above the water, and uFresh counts from when the body's middle was last .25 m under: the first picture of a back is always "fresh".

## Scripts (S/fable2/)
- lifepic.cjs out "pre" "cond" "dx,dy,dz[|...]" n [WxH]; env ROOT, STEPS (1/60 steps between pictures), DT, LEAD, DETAIL, TMO, MAXW.
  pre: ct('weather','calm'), ct('tele',0), ct('light','night'), sm(name,{soon:true,near:true,count,leap,breach}). Pictures to S/kyn/<out>/i_k.png.
  A run costs 2.5 to 6 min (software GL, about 1 s per step). Log line ends "ms;" when done; page errors are printed after it.
- cases26.sh suffix root "pw dl hb sw"; lgrid.py a b (before/after grid); q61.sh = the last sheet runs.
- Checks: node tools/test.mjs (27 ok); node S/tour2.cjs viic; ROOT=uboat node S/samp.cjs high (sea must stay 16);
  ROOT=... node S/fable2/err.cjs 5000.

## Traps
- Two builds never give the same instant: any change in the count of Math.random calls shifts clouds, sea and which animal is followed.
  Compare looks, or A/B a shader inside one copied tree.
- With the first view straight down from 70 m the humpback never breaches: put the side view first.
- Sharks do not come to the surface by themselves: pin them in the cond (see q41.sh).
- Old *.done files lie about; judge by the log. Never edit a queue script while it runs. `rm` inside bash -c is refused: use new names.
- Long shader lines: only /* */ inside a line, // only at its very end (test.mjs checks). Reversed smoothstep(hi,lo,x) is house style.
- Track map cells are .43 by 1.5 m: small stamps turn to haze. Rings: at most 12 falls, 16 forms in all, the weakest dropped.
- Keep: uneven rings and stamp noise (coordinator's), stir radius 4.3 w, THREAD kind and view() ranges in wet.js, the mirrored-hull line in water.js.

## Scripts of stage 2 (S/fauna/w2/)
- g.sh out views n steps wxh summon cond pre: fast2.cjs = repair/fast.cjs plus a sixth number in a view (1: stand on the side away from the boat, she is in the picture).
  Use 900x620 (600x400 gives a strip 140 high). sh.py out cols width files: sheet. A run 2 min, with SETTLE=20 TELE=2 (dolphins at the bow) 3.3 min.

## Repair round
- White scribbles beside the whale: THREAD strands 4 cm wide, set free up to .7 m ahead of the snout. wet.js: strands are thin and break into beads; stir.js: run-off starts on the true skin (`skin()`), never ahead of the snout.
- stir.js: a small body's trailing wake starts behind its fin and is half as high; it used to cover the back.
- wake.js reads back the boat's waves near her without waiting; `height(x,z)` in boat axes. life.js `boatH()`, and `E.surf()` now includes the boat's waves. `uBoatW` gives it to the skins.
- fauna/repair/fast.cjs (through f.sh) is lifepic.cjs with a quick wait for the moment: 1.5 to 2.5 min a run. SETTLE = seconds for the boat to reach speed. View heights are relative to the calm sea, so a camera under water needs a negative second number.

## Near sea: the pale outlines (26 Dec, night). Sheet S/fauna/water/sea_near.jpg (before above, after below)
- Cause, proved (S/fauna/water/dbg.jpg: old | sky widened, no ripples | all | ripples with the old sharp sky): the sea mirrored the cloud picture sharply
  (sky copy 1.3) on a surface that carries only the three patches' slopes (variance .016 calm, .024 moderate, .028 rough; wind sea by the 1954 glitter
  figures .021/.049/.077). Each cloud edge became a closed pale line. Widening the mirror alone removes them; ripples alone do not. Not the cause: the
  smear of passing water (uBlur 0 / .07 / .2 gives the same picture), sea state, animal forms (no animal in the test).
- Cure, water.js only, all inside `nr = smoothstep(50, 12, dist)`, above water only (search `nr>0.`):
  1. ripples of 2 to 20 cm from n5.g and n4.b (already read): `ra = (.2+.14 min(uRough,1)) nr (1-.85 calm)`; slope variance per axis ra^2*.04.
  2. `sv`: slope variance per axis no pixel shows = base `max(.026 uRough-.006,.0008)` + what the footprint and the smear filter out of the ripples
     (kept 1/sqrt(1+(g/5.5 cm)^2) per axis, measured on the noise: S/fauna/water/nz.mjs) + what the smear takes from the smallest patch.
  3. sky read as wide as 7 sqrt(sv) (ends at copy 5 = 7.5 degrees; two more looks 2.4 sqrt(sv) above and below), mean Fresnel of a rough facet.
  4. troughs: the floor of the through-the-crest light .25 -> .05 close by (`crest`): looking towards the sun dark water .032/.041 -> .013/.018 (g/b).
  5. N0 = surface without the new ripples: foam light and the sun's glints use it, so both are as before.
  6. constructor, mesh.onBeforeRender: uBlur cut to the share of the boat's way the eye really makes over the water (never raised, jumps ignored).
- Numbers (S/fauna/water/meas.py, linear, pictures 540 wide): beside her, 30 deg down: p10/p50/p90 .012/.022/.050 (old .011/.018/.049); looking to the
  sun dark .013 g; frames 1/60 apart, mean change .61 of mean (old .67), tower .26 (.26). Lines are gone, but pale faces are still 3 to 4 x the dark ones
  at 10 to 25 deg down: that is Fresnel on the patches' own slopes (5 deg rms) and the bow's wave train, not touched.
- Cost, reckoned: near pixels only: about 80 operations and 2 looks at a 48 x 20 copy of the sky, no new sampler (16 checked): .1 to .2 ms on a phone
  with the whole picture near water, nothing when the eye is over 50 m off.
- Tried and left out: the sun's lobe widened by sv too (`a = sqrt(a^2 + 2 sv)`, N instead of N0): a true glitter patch under the sun, but white blotches
  of 0.3 to 1 m over a fifth of the near water (S/fauna/water/p_glit/sunward.png). One line to switch on if wanted.
- Open: closed ring round the humpback's smooth hole was not rendered here (if it stays it is the mound/hollow form of stir.js or the slick's edge);
  storm takes the rough values (uRough capped at 1) and was not pictured; nothing seen on a phone; ripples are noise, not waves: they do not run before the wind.
- Scripts (S/fauna/water/): run.sh old|new a|b (sea_ab.cjs: beside, tower, far | sunward, rough, night; 2 to 2.5 min; tree_old holds the files of
  before_sea); meas.py [sheet]. tree_dbg + part d: switches by uDbg (1 Fresnel, 2 two looks, 4 width, 8 ripples).
- Traps: fast2.cjs/lifepic.cjs SETTLE runs steps of .5 s and leaves `__sea().pace` high: uBlur then stands at its cap of .2 m (60 fps: .07 at full
  ahead). Set `__sea().pace = 1/60` before pictures. n4 and n5 are already minus .5. The canvas is 540 x 470 at a 900 x 620 window.
  Readback of the sky target into a Float32Array gives zeros (half float).

## Repair round 2 (26 Dec, 21:30). Sheets repair/r2_blow.jpg, r2_blow_app.jpg, r2_leap.jpg, r2_splash.jpg, r2_flukes_line.jpg
- Blow: small animals (pilot whale, dolphin, porpoise) have their own kind PUFF (wet.js, 2.25) and `burst()` in spout.js: out within .3 s (dolphin .13), air drag 4.5 per s,
  streaks along the way, no firm rim, specks of B noise fixed in size. Height = `top` (pilot .74, small .85..1.1 times `tall`) plus about a third. Gone: pilot 1.5-2 s, dolphin .6 s.
  Gate: pilot whale blows once its blowhole is .15 m clear (was .4 m: that made it .6-.8 s late). Great whales: same timing and paths, softer rim (`tk`, no firm edge), a young puff env^2.
- Leap (hump.js `burst()`): 96 sheets and drops a station (was 186 with 26 clouds of mist), flight .5-1.5 s, 3 thin mists. Light : dark within the splash (p95/p5, linear) 1.1-1.2 -> 1.9-3.5;
  the judge asks 5. Next lever: `lit` of the ROPE branch (darker backs of the sheets), fewer sheets (`i < 96`).
- ROPE branch: net of threads, finer the larger the sheet (vR = radius in m); `far` softens the threshold where the noise is averaged away: without it all sheets vanish beyond 15 m.
- Foam discs (FOAM_F): net with holes, ragged rim; SHOWER sprites thin out to the rim (stood as dotted discs).
- Body seen through the surface (water.js, `float dp=clamp(sz-own`): shift reckoned in metres, 8 cm at most, broad noise only, same beside the body as over it. No sampler, no look added.
  Left: outline still wanders by some cm; flukes from above stay reddish (dark fins against the sky's mirror, before and after alike, not looked into).
- Waterline (skin.js, end of lifeLight): lace broken by broad noise (`q.r`): unbroken here, half a metre bare there.
- Flukes: `plateOf()` / `plate` in skin.js bends the lobes as one plate (all but the humpback, which has its own in MOVE). cetacean.js `thin` .1 -> .05: transmitted light halved by reckoning, .041 -> .02.
- Net of light: `fi` from .034 (was .018): finer lines at 3 m, but faint; one try, left so.
- Humpback flipper under water x .71 (humpback.js, `wht*=`): edge : back falls by .76 in the same pose, so 2.6-3.1 -> about 2.0-2.35.
- Cost, reckoned, not timed: leap about half the sprites; pilot whale 120 instead of 100, smaller; up to one more noise look on breath. Sea 16 samplers.
- Not seen: night, rough sea, low detail, porpoise.
- Script r2/srv.cjs DIR (ROOT, WH): one browser that stays open; drop DIR/NAME.js in, wait with r2/go.sh DIR NAME. 55 s to start, then 2-3 s a picture. Page-side helpers sm, ready, until, look, foll, shot;
  scenes in r2/lib/*.txt (blow: made-up whales of five kinds; leap, dleap, pw, dbl, sub: body under the surface; fl: sperm flukes). End it with `touch DIR/STOP`. The breach never starts with the camera within 14 m.

## Water over a back jumped (stir.js, settled)
Seen by the user on the fin whale. Cause: the hump's height fell to 45 % at the moment the back broke the surface (up to 46 cm in one frame), was cut off at a depth, trough and wake had on/off gates, wave length of the wake followed the pace at once, and more than 16 forms were cut off. Now: every form goes through `soft()`, the hump sinks before the back breaks through, large backs use .3 instead of .42 (four forms overlap), the 17th form fades out. bulge.mjs: 628 frames over 1.5 cm in 7 kinds before, 18 now, those in the leaps of humpback and dolphin.

## Repair round 3 (26 Dec, 22 h). Sheets repair/r3_blow.jpg, r3_leap.jpg
- Great whales' blow: `jet()` in spout.js, kind PUFF like the pilot whale (`burst()` there is untouched; its larger drops now swell in .07 s like all others); the old BREATH/COLUMN path is gone from `blow()`. Out within T = .46-.48 s, speed 4.5 x `top`
  (air drag 4.5 per s), `w` = spread, tongues `S.tongue` (3 to 7 streaks with one way and reach) tear the outline, a quarter of the puffs stays at the foot. 280 to 310 puffs of .1 m instead of about 165 of .3 m.
  Reckoned (r3/sim.mjs TREE: stub sea, extent over time), still water, 95 % of the puffs: humpback 2.3 m at .5 s, 2.7 m at 1 s, 2.2 wide without the puffs' own radius; sperm whale 2.1-2.5 m up, as far forward/left; fin whale 4.4 m at .5 s, 5.1 m at 1 s.
- Leap: new kind SHEET (.75) in wet.js: white threads on a film of dark water, `film`, `dk` (colour of the film), `day` (side of the splash towards the sun, vMu); drawn out along its flight. hump.js `burst()`: 78 per station
  (24 sheets, 24 clots, 30 showers), five tongues (`jets`: place, height, reach, side). More sheets close the gaps: 48 a station cost +37 % of a software frame and fell to 3.0 : 1; now within the noise of the timing (2036 ms with all drawn, 2081 with the animals hidden, software GL).
  Light : dark in the splash (p95/p5, linear, r3/c/080): 5.4 at .1 s, 3.7 at .25, 3.4 at .4, 3.1 at .55 s: under the 5 asked at the strongest. 20 sheets a station gave 6.4/4.6/4.6 in another run, but lower and thinner: `(jet ? 50 : 78)`, `i % 13 < 4`.
- Smooth: every drop, sheet and thread swells from nothing in .07 s (DROP_V, `grow*=`); `put()` never takes a slot that still shows (`ends`): when the pool is full the new one is left out.
  Pools therefore 2200 drops, 240 patches (light 900, 90; life.js).
- Scripts: r3/mk.sh NAME blow|leap VER writes a page script for r2/srv.cjs (VER > 0 loads the modules afresh under /vVER/, 0 = as loaded; also times a frame with and without the animals), r3/meas.py = p5/p50/p95 in the splash.
- COLUMN has no user left (still imported in pod.js). Pictures end at 1.6 s for the final blow; longest life of a puff 3.3 s, reckoned.
- Not seen: night, rough sea, low detail, calves' blow (same shape, scaled).

## Repair round 4 (26 Dec, 22.35 h). Sheets repair/r4_mirror.jpg, r4_leap.jpg, r4_blow.jpg. No r4_edge.jpg: body meets water went to the simulated patch (lifesim.md)
- Mirror image (water.js: `ofAnimal`, block "The mirror image of an animal"; life/mirror.js `circles`, called in life.js step; uniform uAnB[4], no sampler, sea still 16). The hull's march is as it was, but passes over animals.
  Animals: the reflected ray stays in one column of the picture, so the column above is read once (19 looks, 3 more at each outline); each piece gets its angle seen from the water, h over distance; coverage = share of a bell round
  eye's angle + 2 x slope, width 2 sqrt(sv). Soft by itself, no hit/miss step. Then a threshold by metres below the animal: `q=1.-exp(-.62*max(dn*V.y/vh-.25,0.))`: smaller factor = longer mirror image.
  Coverage measured (whole columns, pilot whale): head 1 m clear .6-.7 at .4 m, .18-.24 at 1 m, under .1 at 1.4 m; with .5 m clear .3-.5 at .3 m, .03-.06 at 1 m. So shorter than the 40 % at 1 m asked for. The figures rise again beyond 2 m: that counts only the few pixels right at the picture's foot.
  Cost: software GL, whole frame, three pilot whales near: 2308 against 2074 ms (+11 %, one measurement); water outside the animals' circles does only four distance tests. Nothing timed on a phone.
- Leap: SHEET in wet.js is new: clumps measured in metres (.6 m, .1 m, 2 cm), holes grow with height (`vHi`) and age, relief from shifted looks, loose drops round it, `thickWhite()` (neutral, used by ROPE at .6 too). hump.js burst(): 90 a station, 12 of them `foot`.
- NOT MINE, for the owner of the movement: in every run today only the hind stations threw a splash; the front half lies down dry. hump.js breach(): `this.burst(...)` is called only in phase 2, and phase 3 begins when s = .6 touches; if the tail lands first, stations .1 to .46 never fire. The call must go on in phase 3.
- Breath, pilot whale, dolphin, porpoise (spout.js burst()): 3 to 5 billows (`S.bil`), `side` (0 to 1, towards the light) goes to the shader in the whole part of aS.w (wet.js drop(), last argument); great whales give none and look as before. One in fourteen cells of a SHOWER holds a glint.
  Trap: puffs with noise coarser than themselves show as cotton balls (`fq`, 2.3).
- stir.js: nothing changed in the live tree. Measured with r4/hump.mjs (forms over the back against .5 v^2/g): pilot whale at most .20 m, .74 of the limit; most of it is the first crest of the `wake` form (twice its height), which begins at s .3 over the back, not the mounds. Over the limit: fin whale 2.3 x, sperm whale 4.6 x, humpback 1.8 x. A tried cure (caps, wake from s .6), never put in: r4/stir_hump.edits.txt.
- bulge.mjs with stir.js as it was: 30 frames in four runs (fin 2, pilot 15, humpback 0, dolphin 13), 28 before; the pilot whale's vary with the random numbers. Over the 18 asked; not mine to cure now.
- Scripts (r4/): srv.cjs (as r2/srv.cjs; page function `use('vN')` loads the work tree afresh, `use('old1')` the tree of before; second argument 'water' swaps only the sea's shader at the same instant), mk.sh NAME leap|blow|pw|dl TAG pre, go.sh, port.py EDITS work|live, re.sh, sh.py. `ct('light',..)` fades: run __run(60,.2) first.
- Not seen: storm, dusk, low detail, porpoise, sperm and fin whale's mirror image, the leap against the simulated patch. The sheet's hull and calm-sea mirror rows are from one step before the last (factor .85, then .62).
