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
};
