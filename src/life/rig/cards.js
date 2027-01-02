// The cards: one animal, one set of numbers. Every number says where it is from: [sheet] the reference sheet of the kind, [form] measured
// on the drawn form, [law] a formula named beside it, [est] an estimate of ours that no measurement stands behind.
// Lengths are shares of the body length unless a unit is named; angles in degrees.
export const CARDS = {
  greatWhite: {
    len: 4.8, // m [sheet: 3.5 to 5]
    density: 1035, // kg/m3 [est]: a little heavier than the sea (1025); no swim bladder, a large oily liver. Weight in water about one hundredth of its weight
    keel: .004, // the weight lies this far under the middle of the form [est]: what rights it slowly when nothing else does
    // s, half height, half width, middle above the line of the joints [form: the drawn outline of the body]
    outline: [[0, .001, .001, 0], [.027, .0204, .026, -.0054], [.058, .0304, .0428, -.0067], [.1, .0522, .0628, -.0189], [.16, .0693, .082, -.0243], [.2, .0783, .0918, -.0243], [.27, .0938, .1036, -.0258], [.3, .0997, .1064, -.0259], [.38, .0947, .0924, -.0183], [.46, .0876, .082, -.0184], [.54, .0745, .0678, -.0163], [.62, .0531, .0488, -.0116], [.7, .032, .0312, -.0074], [.77, .0194, .024, -.0062], [.83, .0178, .0204, -.0056]],
    // pieces from the snout back. side, up, twist: how far the joint in front of the piece turns, one way [sheet 6, all est there]; firm: stiffness against the trunk's [sheet 6, est]
    spine: [
      { name: 'skull', at: 0 },
      { name: 'gills', at: .13, side: 6, up: 3, twist: 2, firm: 3, lift: 35 }, // lift: the snout goes up 30 to 40 degrees in a bite [sheet 6, from a search extract]
      { name: 'chest', at: .25, side: 3.5, up: 2.5, twist: 2, firm: 1.5 },
      { name: 'fore', at: .36, side: 3.5, up: 2.5, twist: 2, firm: 1 },
      { name: 'mid', at: .46, side: 3.5, up: 2.5, twist: 2, firm: 1 },
      { name: 'loin', at: .56, side: 7.5, up: 2.5, twist: 3, firm: .7 },
      { name: 'hind', at: .64, side: 7.5, up: 2.5, twist: 3, firm: .5 },
      { name: 'root', at: .72, side: 10, up: 2, twist: 3, firm: .5 },
      { name: 'stalk', at: .77, side: 10, up: 1.5, twist: 3, firm: .35, firmUp: 3 },
      { name: 'blade', at: .83, side: 25, up: 1, twist: 2, firm: .2, blade: true },
    ],
    // the tail fin as one plate: height .30 (lobes .27 and .23 long [sheet 1]), area [form, by eye +-15 %]; give: degrees it yields to the water at the usual pace [sheet 6: 25 and a quarter beat behind, est]
    blade: { span: .30, area: .018, thick: .06, at: .4, hold: .45, give: 25, up: .05 }, // up: share of its sideways push that lifts the tail [est; the upper lobe is the longer and stiffer, as in all sharks, in this kind only a little]
    fins: {
      // breast fins: root .25 to .33, .20 long [sheet 1]; area each [form, +-15 %]; held out and down by `down` [est from photographs]; feather: how far they are twisted at the root [sheet 6: 15, est]
      breast: { at: .30, out: .105, low: -.05, span: .20, area: .0105, down: 25, feather: 15, flap: 20, cd0: .012 },
      back: { at: .42, up: .125, span: .10, area: .0062, cd0: .012 }, // first back fin: foot .36 to .50, .09 to .10 high [sheet 1]
      belly: { at: .60, out: .05, low: -.04, span: .05, area: .0016, down: 35 }, // pelvic fins [form]
      keel: { at: .80, span: .05, area: .0035 }, // the flat keels on the tail stalk, as one level plate [form]
    },
    // lower jaw. hinge: s and height of the joint [form: corner of the mouth .115 to .135]; len: hinge to the front teeth; wide, thick [form]; mass: share of the skull piece's weight [est];
    // gape: widest opening [est from the films: the mouth stands open to about a right angle between the jaws, the lower jaw doing 55 of it];
    // close: moment of the closing muscle at 4.8 m, Nm [hunt sheet: bite 4.8 kN at the front teeth, 9.4 kN at the back, scaled from a model; times the jaw's length .5 m]; open: the opening muscle's share of that [est];
    // rise: seconds for the jaw muscle to come in [est]; teeth: where the front teeth meet, along the jaw from the hinge; grip: holding force of the teeth as a multiple of the squeeze [est: serrated, hooked teeth]
    jaw: { hinge: [.125, -.045], len: .105, wide: .10, thick: .03, mass: .2, gape: 55, close: 2400, open: .17, rise: .16, quick: 125 /* deg/s it shuts at with nothing between the teeth: a whole bite takes .75 to 1.7 s, 1 s in the mean (Tricas and McCosker 1984), in film the shutting is about half of it */, teeth: .85, grip: 2.5 },
    // beat [sheet 6]: speed = 1.96 x beats + .28 (m/s, per second), .38 a second at 1.03 m/s; k: waves along the body [today's movement, est]; wave: half the sweep the muscles ask for at s, a0 + a3 s^3 [est, set so that the sweep that comes out meets sheet 6]
    // hzMax: the fastest beat [own estimate; hunt sheet: 2.5 a second at 6.5 m/s; with 3.3 it passed 7 m/s]
    beat: { hz: .38, v: 1.03, law: [1.96, .28], hzMax: 3.0, k: .92, wave: [.004, .10] },
    // muscle: the most a flank can pull [law: stress x section x lever]. stress: what swimming muscle of fish holds [est, from the usual 100 to 200 kPa of the literature, not looked up];
    // share: how much of the body's section is swimming muscle on one flank [est]; lever: at what share of the half width it pulls [est]
    // muscle. stress: what a square metre of muscle pulls at most, N [from a source, from memory: fish white muscle 150 to 250 kPa]. share: how much of the body's cross-section is swimming muscle
    //   [own estimate: about half in the mackerel sharks; .28 before, with which it only reached 4.2 m/s]. steady: the red muscle's part of it, the only one at work without urgency
    //   [own estimate: a few per cent of the body]. With these, 16 s of full urgency bring it to 6 m/s in 6 s and 6.2 at most (hunt sheet: 6.5 within 7 to 16 s; never above 6.5 to 7).
    //   Mass of this body 1430 kg at 4.8 m [from the form's volume; hunt sheet: 700 to 1240 kg at 4.5 m, which is 850 to 1500 kg at 4.8 m].
    muscle: { stress: 180e3, share: .45, lever: .5, tendon: true, keel: [.7, .9],
      // two muscles in one flank. steady: the share that is red, works without tiring and does all the cruising [est; red muscle is a few hundredths of such a shark's weight].
      // The rest is white: idle in cruising, all of it there `rise` seconds after it is called [est: a fast muscle's twitch], empty after `tire` seconds of full use and back after `rest` seconds [both est]
      steady: .06, rise: .07, tire: 40, rest: 300,
      strung: .8, reach: 1.2 }, // reach: how much larger a stroke it asks for when it is urgent [est]; strung: how nearly the skin's tension tunes the body to its beat [est; pressure under the skin and its stiffness rise with pace in sharks, Wainwright and others 1978, not looked up] // tendon [anatomy of the mackerel sharks: the red muscle pulls the tail through long sinews]
    skin: { cf: .0034, form: 2.6, cross: 1.0 }, // friction [law: .074 Re^-.2 at Re 5e6], form drag on top [est, raised from 1.25 so that the tail sweeps as wide as measured; it costs about half a metre a second at the top; friction falls with pace as its fifth root (tree.js, slick)], drag across a round body [est]
    steer: { flex: 2.6, /* flex: how much further than its swimming range the spine bends sideways for a sharp turn [own estimate: a whole body in a C of about 120 degrees; the ranges of the spine on this card are those of swimming] */ climb: 20, glideAt: 6, bank: 22, radius: 3, bend: .45, arch: 8, neck: 5.5 /* how fast the muscles of the neck come in, 1/s [est: film, the head needs about a third of the bite to go up] */ }, // steepest climb it wishes; gliding when it wants down steeper than this [sheet 6: nearly every descent]; bank in its tightest usual turn [sheet 6: 10 to 30], that turn's radius in lengths [sheet 6: 1.5 to 6]; how much of the joints' range a turn may take [est]; degrees the trunk arches to tip itself [est, sheet 6: whole trunk 15]
  },
  // The tiger shark. Its sheet: research/animals/sheets/tiger.md. Movement is the weak part: pace is measured (four tagged adults), beat, sweep and muscle are estimates.
  tigerShark: {
    len: 3.8, // m [sheet: adults 3.5 to 4.7]
    density: 1031, // kg/m3 [est, found with this body]: it sinks slowly when it stops (Nakamura 2011, from an extract); at 1040 the fins cannot carry it at its measured pace: it sinks, nose up
    keel: .005, // [est]: a deep belly and a large liver high up
    late: true, // the braking of fins and body is taken at the end of each step (tree.js)
    jaw: { hinge: [.094, -.0295], len: .048, wide: .088, thick: .032, mass: .2, gape: 49, close: 800, open: .17, rise: .18, quick: 110, calm: 95, teeth: .85, grip: 3, hook: 1.2e5 /* N for every metre its teeth are sunk in, each row: about twelve teeth 10 mm broad in flesh that gives at 1 MPa [est]; notched and saw-edged, they stay in until the jaw opens */, arch: .038 /* half the breadth of the arch of teeth near the corner [sheet: mouth .088 from corner to corner, teeth a little inside] */, nose: [[-.010, .003, .012], [-.035, .004, .020], [-.094, .004, .023], [-.24, .001, .074]] /* rounds in the head that nothing passes through [form]: x, y, radius */ }, // [photographs and film: about 48 degrees, held; opens in about .6 s, shuts in .5; close: est]
    eye: { level: .8, most: 26, beat: 1.5, damp: .42, sway: .20, lid: { shut: .13, open: .42 } }, // [film]: the ball keeps level while the head tips (level: how much of the tilt it takes back, most: degrees), late and with a little swing, like a compass in its bowl (beat: swings a second, damp: 1 would be none), and looks back against the sway of the head; lid: seconds the third eyelid takes
    outline: [[0, .001, .0035, 0], [.012, .0168, .0418, .0028], [.027, .0227, .0502, .0045], [.058, .0412, .0563, -.0012], [.1, .0582, .0622, -.0042], [.16, .07, .067, -.001], [.2, .0755, .069, .001], [.27, .0807, .0703, .0032], [.3, .0827, .0704, .0042], [.38, .0825, .0669, .0042], [.46, .0725, .0576, .0019], [.54, .0554, .044, -.0002], [.62, .0384, .0301, -.0019], [.7, .0262, .0196, -.0022], [.77, .0187, .0151, .0002], [.83, .0178, .012, .010]], // [form, fromform.js]: 457 kg at 3.8 m; the mean of catches is 370, full females weigh up to half as much again
    // all [est]: stiff in front, more supple than the great white from the back fin on
    spine: [
      { name: 'skull', at: 0 },
      { name: 'gills', at: .14, side: 7, up: 4, twist: 3, firm: 4, lift: 31, liftBy: 3 }, // lift: 25 to 35 degrees with the mouth wide open, while chin and belly stay one line [film, photographs]
      { name: 'chest', at: .24, side: 4.5, up: 3, twist: 3, firm: 2 },
      { name: 'fore', at: .34, side: 5, up: 3, twist: 3, firm: 1 },
      { name: 'mid', at: .44, side: 6, up: 3, twist: 3, firm: .9 },
      { name: 'loin', at: .53, side: 8.5, up: 3, twist: 4, firm: .6 },
      { name: 'hind', at: .61, side: 9.5, up: 3, twist: 4, firm: .45 },
      { name: 'root', at: .69, side: 11, up: 2.5, twist: 4, firm: .35 },
      { name: 'stalk', at: .74, side: 12, up: 2, twist: 4, firm: .28, firmUp: 1.5 },
      { name: 'blade', at: .80, side: 28, up: 2, twist: 6, firm: .15, blade: true },
    ],
    blade: { span: .213, area: .0140, thick: .05, at: .4, hold: .45, give: 28, curl: .042 /* how far the lobe's tip trails, lengths [est from three photographs: its last third is turned far out of the plane] */, up: .12 }, // span, area [form and sheet 4, +-15 %]; give, up [est]: the long upper lobe lifts more than in the great white
    fins: {
      breast: { at: .236, out: .0622, low: -.0230, span: .145, area: .0080, down: 24, tip: -.05, feather: 15, flap: 20, cd0: .012 }, // [form; area with the foot; low: where it leaves the flank, photographs]; tip: straight to slightly drooping at cruise, eight photographs
      back: { at: .376, up: .106, span: .0867, area: .0061, cd0: .012 }, // [form]
      belly: { at: .554, out: .0412, low: -.038, span: .036, area: .0017, down: 46 }, // [form]
      keel: { at: .73, span: .036, area: .0012 }, // [est]: a low fold, a third of the great white's
    },
    beat: { hz: .40, v: .7, law: [1.75, 0], hzMax: 2.4, k: .9, wave: [.003, .10], vary: .12 }, // pace and rhythm [motion tags on four sharks, raw data, and a film: .64 to .78 m/s at .32 to .48 beats a second, so about .45 of its length a beat]; vary: no two beats last quite the same [est]; the rest [est]: the sweep comes out at .04 to .05 of the length at the snout, .08 at the root of the tail, .13 at its tip
    muscle: { stress: 180e3, share: .46, lever: .5, tendon: true, keel: [.66, .80], steady: .08, rise: .08, tire: 30, rest: 400, strung: .7, reach: 1.25 }, // [est]; tendon: without it the thin stalk cannot turn the long tail and it cruises at half its pace
    skin: { cf: .0036, form: 3.0, cross: 1.0 }, // [law and est, as the great white]
    steer: { flex: 3.2, climb: 15, glideAt: 30, bank: 18, radius: 2, bend: .55, arch: 12, neck: 4 }, // climb [sheet 6: 5 to 14 degrees]; it glides far more rarely than the great white; the rest [est]
  },
};
