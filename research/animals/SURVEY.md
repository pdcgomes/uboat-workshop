# Survey of all animals (gate 2, wildlife camera operator): opening state

Build: `S/prev71` (frozen copy of what the user has), detail High, boat IXC/40, daylight, default sea, 800x600, software renderer. Pilot whale left out (in work).
Marks 0 to 10; 10 = I would take it for a photograph or film. S = the working folder.

**Where things are.** Single frames: `S/fauna/pics/NAME/i_v.png` (i = frame, v = view). Strips: `S/fauna/boards/strip_NAME_v.jpg`. Boards (render above, photograph below): `S/fauna/boards/*.jpg`. Photographs: `S/fauna/ref/` (Wikimedia Commons; titles in `S/fauna/ref_index*.txt`, `tools/names*.txt`). Run logs with position, pitch and speed per frame: `S/fauna/jA.log`, `jB.log`, `jC.log`. Tools: `S/fauna/surv.cjs` (one browser, many animals; jobs in `jA.cjs`, `jB.cjs`, `jC.cjs`), `tools/strip.py`, `tools/board.py`.
**How seen.** Each animal summoned in the running app (`soon: true`), camera following at 1 to 3 body lengths and at the distance it usually passes; strips of 6 to 18 frames at .07 to .5 s. Surface animals from just above the water and from bridge height; the rest from under water at 5 to 8 m depth with the boat on the surface.
**What I assume and did not see** is marked *(not seen)*. In general I did not see: night, rough sea and storm, medium and light detail, a phone screen (portrait), arrival and leaving of most visits (I joined each visit 6 to 18 s after it began), and how often things repeat over minutes. A humpback breach did not happen in 12 minutes of waiting with `breach: 3`; not judged. Speed of the boat was Half for most runs, which is faster than the director allows for jellyfish, sharks and mackerel; their drift past the camera in my strips is therefore not a fault.

---

## 1. Common dolphin (most often seen from the bridge)
Renders: `strip_dolA_1` (leap, close), `strip_dolB_0` (blow, abeam 2.6 m), `strip_dolB_1` (from bridge height, bow), `strip_dolU_0/1` (under water), boards `dolphin_air_vs_photo.jpg`, `through_surface_vs_photo.jpg`, `dolphin_under_entry.jpg`. Photographs: `dolphin_b.jpg`, `dol_calf.jpg` (Delphinus delphis with calf), `porpoise_c1/c3.jpg` (an animal seen through the surface).

**SHAPE 6**
1. **Head.** Beak is a short thin black peg with a white tip; in `dolphin_b.jpg` it is half the head long, thick at the root, with a crease against the melon and a dark line from its root to the eye and another to the flipper. From ahead and below (`strip_dolU_0`) the head reads as a blunt cream ball: more porpoise than dolphin.
2. Fin, flippers and flukes are blades without thickness: edge on they vanish to a line (`dolphin_under_entry.jpg`). The fin in the photograph has a thick root and a pale grey middle.
3. Tail stock from behind is a thin round rod; it should be a tall narrow blade (keeled above and below) running into the flukes.
4. Eye: a dot. Needs the dark patch round it and a glint.
Good, keep: overall proportions, the falcate fin, the arc of the body in a leap, flipper place.

**MOVEMENT 6.5**
- **Surfacing:** the roll is right in kind: quick, low, about .5 s above water at 5.5 m/s, fin last, a puff of blow, pairs together and the rest within a second or two. First catch: after the blow the body sinks nearly level (pitch -.02 to -.06 rad while dropping .4 m, `jA.log` dolB), so from the bridge it is lowered, not diving. Second: no white water. In the photographs every animal at this speed throws a fan of spray forward from the head and leaves a foam patch; here a few drops.
1. Leap (`strip_dolA_1`): arc and nose-first entry good; body keeps one curve through the whole flight, no straightening at the top, no kick of the flukes on leaving; entry splash too small for the weight.
2. Under water the stroke is small and even; I saw no pause, glide or burst in 2 s strips (short sample).
3. Group under water keeps well: pairs close, mirrored in the surface (`strip_dolU_1`). Keep.
Not seen: riding the bow wave closely (the strip `dolC` went dark), arrival, leaving.

**SKIN 4.5**
1. **Seen through the surface they are not dolphins but flat mint-green cut-outs** (`through_surface_vs_photo.jpg`, `strip_dolB_1` frames 5 to 8): only the pale patches show, saturated, hard-edged, self-lit, while the dark back vanishes. This is the view the user has most. `porpoise_c1/c3.jpg`: the whole animal shows, soft-edged, tinted by the water, broken by the ripples above it, with light playing on the back.
2. Cape is near black; in `dolphin_b.jpg` and `dol_calf.jpg` it is a mid slate grey (about 35 to 45 % grey) and the tan patch is no brighter than twice that. Contrast now is that of a killer whale.
3. Every border of the pattern is knife sharp. In life the cape edge is crisp but the tan runs into the grey of the flank through a soft, slightly streaked zone, and the belly edge is blurred.
4. Dry and clean in air: one long highlight. A wet dolphin carries a hundred small glints, a sheet of water running back from the head and drops flying. No scratches, no rake marks, no difference between individuals that I could find (five in a pod looked the same).
5. Under water the flukes are an unlit black shape beside a pale stock (`dolphin_under_entry.jpg`); flukes are the same grey as the back and lit like it. Faint cross bands on the flank read as the mesh.

## 2. Blue shark (most often seen under water)
Renders: `strip_bs_0` (abeam 3.5 m), `strip_bs_1` (front quarter), `strip_bs_2` (passing at 12 m), board `blueshark_vs_photo.jpg`. Photographs: `blueshark_c.jpg` (Mark Conlin), `blueshark_b.jpg`.

**SHAPE 6.5**
1. **Pectorals are short white paddles.** In `blueshark_c.jpg` each is a long narrow sabre, as long as the head and gills together, held out and a little down, dark blue above and white below. Now about two thirds of that, broad, bright white on both faces.
2. Eye is a small black dot; the blue shark's is large and round with a pale ring, the first thing one sees of the head.
3. Snout a little short and blunt; mouth line and labial fold hardly there; gill slits are five even strokes.
4. Pelvic, anal and second dorsal read as white tabs stuck on.
Good, keep: the long slim body, the dorsal well back, the long upper tail lobe, the lazy carriage.

**MOVEMENT 6** — Surfacing: not seen at the surface in this build.
1. **From abeam the fore two thirds are a rigid bar for 2.4 s**; only the tail works (`strip_bs_0`, 8 frames). A cruising blue shark is an eel compared with other sharks: the wave is visible from the gills back and the snout swings a little against the tail.
2. Tail sweep itself is slow and wide, good (`strip_bs_1`). Keep.
3. No change of mind in what I saw: no dip of a pectoral, no roll in a turn, no pause. (Sample 2.4 s; the BRIEF describes passes and rounds I did not sit through.)

**SKIN 5.5**
1. **Fins and belly glow.** Pale parts are brighter than anything else in the water and stay bright at 12 m (`strip_bs_2`); in `blueshark_b.jpg` the underside in open water is a pale blue-grey no brighter than the lit water behind it.
2. No moving light on the back. `blueshark_b.jpg`: bright bands of the surface light across back and flank. Here the back is an even dark blue with one lighter stripe along the flank that looks painted.
3. Blue is right in hue, but the step from back to white belly is a line; it should grade through a bright metallic blue flank.
Good, keep: the indigo, the countershading, the way it sits in the light shafts at distance.

## 3. Fulmar
Renders: `strip_ful_0` (abeam 2.2 m), `strip_ful2_0` (from above), `strip_ful2_1` (from ahead), board `birds_vs_photo.jpg`, far: `finU_and_birds_far.jpg`. Photographs: `fulmar_c2.jpg` (in flight, Moher), `fulmar_c6.jpg`, `fulmar_c3.jpg`.

**SHAPE 4**
1. **Body is a smooth capsule with a wing stuck through it.** `fulmar_c2.jpg`: big round head on a bull neck, deep chest, the wing growing out of a thick shoulder, a fanned tail, feet tucked under it. Here: no neck, no shoulder, tail a small wedge.
2. Wing is a scimitar bent in one even curve, without a wrist and thin as paper from ahead (`strip_ful2_1`). A fulmar's wing is straight and stiff with a slight bend at the wrist, thick at the leading edge, the primaries making a blunt hand.
3. Bill is a yellow nub; it should be heavy, hooked, with the tube on top: this is what makes it a fulmar and not a gull.
Good, keep: span to length, and the view from above (`strip_ful2_0`), where rows of feathers and the pale patch in the hand show: that view nearly works.

**MOVEMENT 4.5** — Surfacing/diving: not seen; the birds neither settle on the water nor take off from it.
1. **A model aeroplane on a wire.** Ten frames over .7 s and six over 2 s: the pose does not change at all. Stiff wings are right for a fulmar, but a living one trims all the time: the tail twists, wingtips flex in gusts, and above all **the head stays level while the body banks**. Here the head banks with the body (`strip_ful2_1`).
2. No flap seen in my samples (the BRIEF gives 80 % gliding; fine), so not judged.
3. Height: passes at 6 to 7 m. Fulmars near a boat work the wave troughs, wingtip a hand above the water, and rise only to turn.

**SKIN 4**
1. Flat grey bands with vector edges on the wing from the side; no feather tracts, no dark tips, no shadow of wing on body.
2. White of the body is a clean plastic white with fine stipple; needs the soft grey smudge before the eye, yellowish tinge, shading under the chin and at the wing root.
3. No translucency in the spread hand against the sky.

## 4. Mackerel
Renders: `strip_mackS_0` (shoal at 9 m), `strip_mackF_0` (inside the shoal), board `mackerel_vs_photo.jpg`. Photographs: `mackerel_c.jpg` (shoal from above), `mackerel_b.jpg` (fish on ice, for the pattern only).

**SHAPE 5.5**
1. Fins and finlets stand up as dark teeth; at this size a swimming mackerel shows almost no fins (they are folded into grooves), only the forked tail.
2. Body right in outline; seen close it is a little too deep-bellied and too stiff-straight.

**MOVEMENT 6** — Surfacing: not applicable.
1. **The shoal does not flash.** At 9 m it holds together well and has a believable loose edge, but every fish keeps upright and the same; in a real shoal a few roll every second and throw a flash of silver, and a turn runs through it as a wave of light.
2. Inside the shoal the bodies look rigid at .07 s steps (the camera did not hold one fish; weak evidence).
Good, keep: spacing, the common heading with small differences, size of the shoal.

**SKIN 3.5**
1. **No silver.** Close to, the fish are gunmetal toys with stripes (`mackerel_vs_photo.jpg`, top). A mackerel's flank and belly are a mirror: under water they take the colour of the water beside them, lighter than the back, with a white belly, and they flare when the fish rolls. The stripes belong to the upper third only.
2. All alike.
Good, keep: the stripes themselves; the blue-green back.

## 5. Mauve stinger (Pelagia)
Renders: `strip_pel_0`, boards `jelly_vs_photo.jpg`, `pelagia_vs_photo.jpg`. Photographs: `pelagia_c0.jpg`, `pelagia_c4.jpg`.

**SHAPE 6**
1. **Oral arms are beaded threads.** In `pelagia_c0.jpg` the four arms are thick frilled ribbons, as thick as a finger at the root, two to three bell widths long, the heaviest part of the animal. This is the single change that would make it a Pelagia.
2. Tentacles fine and long: good. Bell with warts: good, a little too much a half ball; in life flatter at rest, with a scalloped rim.

**MOVEMENT 6** — small, soft pulse, several sizes, drifting with the water: believable. In 1.4 s I could not see the rim lead the pulse or the arms follow late (short sample). Keep the unevenness between animals.

**SKIN 6** — colour right. Needs see-through: the far rim and the arms seen through the bell, a bright rim where the light passes edge on.

## 6. Storm petrel
Renders: `strip_pet_0`, board `birds_vs_photo.jpg`. Photographs: `petrel_c4.jpg` (on the water), `petrel_c7.jpg`, `petrel_c1.jpg` (in the hand).

**SHAPE 4** — 1. Wings are long sickles like a swift's; a storm petrel's are short and round-tipped, held bent at the wrist, each about as long as the body. 2. Legs missing: they dangle and patter on the water whenever it feeds, which is most of the time behind a boat. 3. Tail square-ended, good.
**MOVEMENT 5** — flutter with changing beat and quick turns low over the water: right idea (`strip_pet_0`). First catch: it flies through, it never hangs and patters with wings held up in a V. Surfacing/settling: not seen.
**SKIN 3.5** — 1. **A clean white stripe along the upper wing**: wrong side. The white bar is on the *under*wing; above there is only a faint paler brown band on the coverts. 2. Jet black; should be sooty brown-black, matt. 3. White rump good; it should wrap round to the flanks.

## 7. Great shearwater
Renders: `strip_she_0`, board `birds_vs_photo.jpg`. Photograph: `shearwater_00.jpg` (in flight, Sagres).

**SHAPE 3.5** — 1. **Body is a stick**: seen from above its width is a quarter of what it should be (`strip_she_0` frames 5 to 10); a shearwater is a stout cigar. 2. Wing one smooth crescent without wrist or hand. 3. Tail a round paddle on a stalk.
**MOVEMENT 5** — the long banked turn with one wingtip down is the right thing to show and reads well at 12 m (`finU_and_birds_far.jpg`). Head banks with the body. No shearing along a trough with a few quick stiff beats in between seen (short sample).
**SKIN 3.5** — above it should be brown and scaly with a dark cap, white collar and white horseshoe at the tail base; cap and bands are there but as ruled stripes on plain dark. Underside: white with dark wing margins and a dusky belly patch (`shearwater_00.jpg`); now grey bands.

## 8. Compass jellyfish
Renders: `strip_com_0`, board `jelly_vs_photo.jpg`. Photograph: `compass_b.jpg`.

**SHAPE 5** — 1. **Oral arms are a fish skeleton**: a straight spine with spikes. In `compass_b.jpg` they are long soft ruffled curtains, trailing two bell heights and more. 2. Bell good in outline; rim lappets missing.
**MOVEMENT 5.5** — pulse slow and even; arms move as one stiff piece.
**SKIN 4** — 1. Bell is an opaque teal ball with tan stripes. It should be a clear, slightly milky cream dome with sixteen brown V marks and a brown spot at the crown, the inside seen through it. 2. Colour drowned in the water tint at 1 m; warm tones should survive that near.

## 9. Harbour porpoise
Renders: `strip_por_0`. Photographs: `porpoise_c3.jpg`, `porpoise_c1.jpg`.
**SHAPE 6** — small, blunt, low triangular fin: reads as a porpoise at once. Flipper and its dark stripe to the mouth not made out in my frames.
**MOVEMENT 6** — **Surfacing:** a short forward roll, no splash, under again in about a third of a second: right in kind. First catch: head and whole back above water together in one frame; the roll should travel along the back, head already under when the fin is at the top. Seen once only.
**SKIN 5** — grey back with a sheen; but `porpoise_c3.jpg` shows what is missing: mottled dark grey running into a paler flank with streaks, and the light net on the back just under the surface. Seen through the water it fades to nothing here (`through_surface_vs_photo.jpg`, top right).

## 10. Bluefin tuna
Renders: `strip_tunaF_0/1`, board `bluefin_vs_plate.jpg`. Reference: `bluefin_a.jpg` (a painted plate, for shape only; no usable photograph found).
**SHAPE 7** — the best fish: heavy shoulders, sickle fins, finlets, narrow stock with keels. 1. Eye is a pin-prick (a tuna's is large); no mouth line; gill cover a hairline. 2. Pectoral is a dark dash painted on the flank. 3. Finlets too large and too bright a yellow-green.
**MOVEMENT 5** — eight frames over .8 s: the body does not change at all and the tail is out of the picture in most; I cannot say it swims. Tunas are stiff, but the tail beats 2 to 3 times a second and the head yaws a little with it. Needs a proper strip.
**SKIN 5** — smooth gradient of blue-grey; needs the mirror flank (as mackerel), the dark blue back sharply set off, and light bands from above.

## 11. Humpback
Renders: `strip_humS_0` (blow, .2 s steps), `strip_humA_0/1`, boards `humpback_surfacing_humA.jpg`, `humpback_flukes_vs_eyjafjordur.jpg`, `whales_under.jpg`. Photographs: `humpback_00` to `_06.jpg` (Eyjafjordur, diving and fluke series), `humpback_08.jpg`.

**SHAPE 6 at the surface, 7 under water** — 1. Flukes from astern are thin flat planks with square tips on a round post; `humpback_02/05.jpg`: thick at the root, the stock a tall keeled blade, edges scalloped, tips swept. 2. Line of the back breaks in front of the fin (a hinge) when the body bends. 3. Knobs on the head and the splash guard hardly show at the surface. Good, keep: the under water body with grooves and long knobbed flippers (`whales_under.jpg`) is the best large animal in the set.

**MOVEMENT 3.5 at the surface, 5 under water**
- **Surfacing (the user's remark):** full notes with numbers in `S/fauna/move/SURVEY_NOTE.md`. First catch: **a plank on a seesaw.** Pitch runs as one smooth sine from 15° nose up to 15° nose down in 3.4 s while the part above water stays one low black lens with the fin on it; head, 8 m of back and fin are out together. In life the body runs along its own curve like a wheel: blowholes first and nearly level, the back lengthening backwards, the fin at the crown 2 to 3 s after the blow when the head is long under, then the hump and stock bending over steeply. No hold at the top, no arch, 3.5 s where 4 to 6 are needed.
- Flukes up (`humpback_flukes_vs_eyjafjordur.jpg`): the stock rises as a straight post and the flukes come out level; no bow in the stock, no droop and flick of the tips, a thin curtain of water where `humpback_02/05.jpg` show sheets of it and a boil of foam at the foot.
- Under water: flippers held out at one angle like aircraft wings for the whole strip; they should trail, scull and change. Body glide good.
- Breach: not seen.

**SKIN 4.5 at the surface, 6 under water** — 1. **Black gloss.** `humpback_01/03.jpg`: slate grey, satin, mottled, with pale scratches, white on the knuckles; never black in daylight. 2. Fine even lines run along the back like pinstripes (`humpback_surfacing_humA.jpg`). 3. No white water at the waterline: the body stands in clean sea. 4. The pale flipper seen through the water is right in idea (they do show green) but is a flat bright shape. Under water the body takes the light shafts well. Keep.

## 12. Sperm whale
Renders: `strip_spA_0` (surface, abeam 12 m), `whales_under.jpg` (bottom rows). Photographs: `sperm_00.jpg`, `sperm_03.jpg`, `sperm_01.jpg` (fluke).
**SHAPE 6.5** — square head, low hump, small flippers: unmistakable both above and below. Blowhole and the forward-left slant of the blow not made out. 
**MOVEMENT 4** — **Surfacing:** first catch: it bobs. In 3.2 s the head shows as a box, goes wholly under, and the hump comes up behind it while the head is down (pitch .02 to .13 rad, `jC.log` spA). A sperm whale at the surface is a log: head and hump awash together, hardly moving, a blow every 10 to 15 s for minutes, then the back arches high and the flukes come up. Lying still is its whole character.
**SKIN 5** — black with white specks at the surface; should be dark grey-brown, matt, wrinkled like a prune behind the head, smooth on the head. Under water good tone, the wrinkles read as noise.

## 13. Scalloped and smooth hammerhead
Renders: `strip_hhS_0/2`, board `hammer_vs_photo.jpg`. Photographs: `hammer_00.jpg` (school), `hammer_t.jpg`.
**SHAPE 7 / 6.5** — tall fin, head, long tail: good, and the school from below against the surface is the best shot in the set. I could not tell the smooth from the scalloped at 4.5 m; the front edge of the head (scalloped with a middle notch, smooth without) is not readable.
**MOVEMENT 6** — school keeps a loose common heading: good. Each animal is stiff forward of the fin; hammerheads swing the head widely from side to side with every beat: that is their signature and it is missing.
**SKIN 5.5** — 1. **Seen from below and at 12 m the school glows pale mint** (`hammer_vs_photo.jpg`, top right); in `hammer_00.jpg` they are dark shapes against the light. 2. Bronze-grey of the back missing; they are blue-grey like the others.

## 14. Great white
Renders: `strip_gw_0`, board `white_vs_photo.jpg`. Photographs: `white_a.jpg` (Guadalupe), `white_01.jpg`.
**SHAPE 6.5** — girth, cone snout, crescent tail right. 1. Gill slits are five long black bars like a bar code. 2. Pectoral too small and without its dark tip below. 3. Mouth and teeth hardly there; the slight open mouth is the animal.
**MOVEMENT 5.5** — six frames over 2.4 s abeam are the same picture: a statue drifting. Stiff is right, still is not: slow wide tail, head held, pectorals trimming.
**SKIN 5** — 1. **No light on the back.** `white_a.jpg` is nothing but the net of surface light running over a grey back; without it the animal is a matt model. 2. The ragged line between grey and white has even white notches like stitches. 3. No scars, no dark freckles on the flank.

## 15. Fin whale
Renders: `finU_and_birds_far.jpg` (under water, 24 m); surface: see addendum. Photographs: `fin_a.jpg` (from the air), `fin_g.jpg`.
**SHAPE 6.5** — long, slim, small fin far back: right as a shape in the gloom. Asymmetric jaw (white on the right) and the chevrons not readable at that distance.
**MOVEMENT 5.5** — **Surfacing** (`strip_finA_0`, 12 frames at .25 s, from 40 m astern; `finwhale_vs_photo.jpg`): a low dark back with the fin slides over in about 3 s behind a tall blow: right in kind and believable at that distance. First catch: the back is short and humped like a dolphin's; `finw_c1/c2.jpg` show the mark of a fin whale: a very long, flat, shallow back sliding by for seconds before the small fin comes at all. Seen once, far off, from astern only.
**SKIN 5** — black; `finw_c1.jpg`: brownish grey satin with a long soft highlight, the body below the surface showing as a pale green halo round it, white water along the waterline. Under water at 24 m it is a dark gliding shape, which is how one sees it. Keep.

---

## Marks

| | Shape | Movement | Skin | seen |
|---|---|---|---|---|
| Common dolphin | 6 | 6.5 | 4.5 | often, near |
| Blue shark | 6.5 | 6 | 5.5 | often, near |
| Fulmar | 4 | 4.5 | 4 | often, mid |
| Mackerel | 5.5 | 6 | 3.5 | often, near |
| Mauve stinger | 6 | 6 | 6 | often, near |
| Storm petrel | 4 | 5 | 3.5 | often, far |
| Great shearwater | 3.5 | 5 | 3.5 | often, mid |
| Compass jellyfish | 5 | 5.5 | 4 | north only |
| Harbour porpoise | 6 | 6 | 5 | north only |
| Bluefin tuna | 7 | 5 | 5 | seldom |
| Humpback, surface | 6 | 3.5 | 4.5 | seldom, the user watches it |
| Humpback, under water | 7 | 5 | 6 | seldom |
| Sperm whale | 6.5 | 4 | 5 | seldom |
| Scalloped hammerhead | 7 | 6 | 5.5 | seldom |
| Smooth hammerhead | 6.5 | 6 | 5.5 | seldom |
| Great white | 6.5 | 5.5 | 5 | rare |
| Fin whale | 6.5 | 5.5 | 5 | seldom, far |

Nothing reaches 8. Shapes are mostly the right animal (gate 1 work shows); skin and the meeting of body and water are what say "rendered".

## Ranked: what to rework first (how bad x how often x how near)
1. **Common dolphin**: skin and the view through the surface (the mint cut-outs), then head and beak, then spray.
2. **The three birds**, fulmar first: body and wing shape, head held level, feather tracts. They are in the sky nearly every minute.
3. **Humpback at the surface** (and with it sperm and fin whale): the surfacing movement, the black gloss, white water. The user has named it.
4. **Mackerel**: silver flank and flashing. One material change.
5. **Blue shark**: pectorals, eye, light on the back, flex of the forebody. Already the best of the common ones; small steps carry it far.
6. **Compass jellyfish**: arms and a clear bell. Then Pelagia's arms.
7. Great white, hammerheads, bluefin: light on the back, eyes, head swing, tail beat.
8. Porpoise: small.

## Faults shared by several animals (one change, many cured)
1. **Pale parts are self-lit** (skin.js, light under water): white bellies, fins and flippers glow, from below, at distance and through the surface (dolphin, blue shark, hammerheads, humpback flipper). Pale skin must take the colour and level of the water light around it: darker than the surface seen from below, tinted and dimmed with distance, and through the surface the *whole* body must show with a soft, rippled outline, not the pale patches alone.
2. **No light net on backs near the surface.** skin.js has a caustic term (`uCaus`), but at 5 to 8 m under a sunny sea I could not see it on any back. On white shark, blue shark, porpoise and dolphin photographs it is the main thing that ties the animal to the water. Check strength and scale; it should be strong in the top 5 m and gone by 15.
3. **The sea does not answer a body** (wet.js, stir.js): no white water where a back breaks the surface, no spray fan at a dolphin's head, thin curtains off flukes; and under water the bubbles of an entry are flat white paper discs (`dolphin_under_entry.jpg`). Bubbles need shading (dark rim, bright core, smaller, far more of them, rising and thinning).
4. **Surfacing is a pitch about the middle** (pod.js path): humpback, sperm whale, porpoise, in a lesser way dolphin. The body should run along its own curve through one place in the surface, with a hold at the top.
5. **Black is too black, edges too sharp, skin too clean** (skin.js, the paint functions): dolphin cape, humpback, sperm whale, petrel. Lift blacks to slate, soften the far side of every marking, add a wet layer in air (many small glints, a running sheet) and one layer of wear (scratches, mottling) that differs by individual.
6. **Fins, flukes and wings have no thickness** (geo.js fin builder, `thick`): edge on they are lines; roots do not swell into the body. Thicker leading edges and a fillet at every root.
7. **Eyes are dots** on every fish, shark and dolphin: size, a ring or patch, one glint.
8. **Held poses**: fulmar, white shark, tuna, whale flippers keep one pose for seconds. A slow trim on everything that glides (swim.js `drift` on fins, tail, head) and the head held level in birds.
9. Not an animal, but seen beside them: fine diagonal hatching in the lit water under the surface when close (`bluefin_vs_plate.jpg`, `mackerel_vs_photo.jpg`), and the bubble discs above.

## Only small corrections needed
Mauve stinger (arms), harbour porpoise (roll, mottling), bluefin (eye, pectoral, finlets, tail beat), hammerheads (head swing, tone), blue shark (pectorals, eye). The humpback and sperm whale under water need little; at the surface they need the most.

---
## Addendum after the last runs (`jC.log`)
- **Deep dives arch well.** Humpback before the flukes (`strip_humF2_0`, board `humpback_flukes_side_vs_eyjafjordur.jpg`): the back with fin and knuckles turns over steadily, pitch -.16 to -.78 rad in 3.2 s; sperm whale (`strip_spF_0`): a high round back, pitch to -.58. Both read as the real thing in outline and must be kept. The fault is the *ordinary* breath (seesaw), not the last one. My strips ended before the flukes came out in side view; flukes judged from astern only.
- Sperm whale skin in that strip: white specks like sequins on black (`strip_spF_0`); the wrinkles should be soft dark folds, not bright points.
- **At depth pale skin glows more, not less** (`deep_light.jpg`: blue shark and mackerel at 30 m, boat at 55 m): the shark is a bright pale-blue body in dark water and the far mackerel are brighter than the near ones. Belongs to shared fault 1.
