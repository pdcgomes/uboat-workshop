// The judging panel's state. `passed` counts reviewers: 1 biologist, 2 camera operator, 3 effects supervisor.
// state: todo, doing, judging, back (sent back), done. Marks are the camera operator's, before the pass began.
export const data = {
 "title": "Animal judging panel",
 "updated": "2026-12-28T14:59:04+00:00",
 "reviewers": [
  {
   "n": 1,
   "name": "Biologist",
   "asks": "Is it the right animal? Proportions, markings, how it swims and breathes, against photographs and measurements.",
   "now": "Now a new independent reviewer for every round, who gets pictures in pairs, old and new, and is not told which is which. From 8 of 10 with no fault at first glance a part passes."
  },
  {
   "n": 2,
   "name": "Camera operator",
   "asks": "Would this shot be kept? Weight, timing, and how body, water and light belong together.",
   "now": "Judges film strips of breath, dive, leap and swimming, again old against new without knowing which. Before that the movement is measured against limits from papers."
  },
  {
   "n": 3,
   "name": "Effects supervisor",
   "asks": "A blind test: our pictures mixed with real photographs. Which are ours, and what gives them away?",
   "now": "Comes last, among real photographs, once the first two pass."
  }
 ],
 "groups": [
  "Whales and dolphins",
  "Sharks and fish",
  "Jellyfish",
  "Seabirds",
  "New"
 ],
 "animals": [
  {
   "id": "pilot",
   "name": "Pilot whale",
   "group": 0,
   "img": "docs/panel/pilot.jpg",
   "imgNote": "fifth version, 26 Dec",
   "now": "Joined version on the bench; next round waits for a free place",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Rounder outline from ahead",
      "Cheek and chin: fine wrinkles, small pale marks",
      "Water in short wavy cracks across the flow",
      "Throat patch with folds and shading",
      "Mouth line of uneven width"
     ],
     "good": "Lips, blowhole, satin skin, glint in the eye",
     "mark": 6
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [],
     "good": "throat patch and wet shine; the old skin won and stays",
     "mark": 8
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Look at it on the bench with New skeleton"
     ],
     "good": "swims, glides, turns and dives inside all limits on the skeleton",
     "byNumbers": true
    },
    "surface": {
     "passed": 0,
     "state": "todo",
     "left": [
      "One pull of the back at the limit on some breaths"
     ],
     "good": "the tail works through the whole breath now, 8 where it had 5.5",
     "mark": 8
    }
   }
  },
  {
   "id": "humpback",
   "name": "Humpback",
   "group": 0,
   "img": "docs/panel/humpback.jpg",
   "marks": {
    "shape": 6,
    "skin": 4.5,
    "move": 5,
    "surface": 3.5
   },
   "now": "On its skeleton in the main simulation; better in all six comparisons, not yet true to life",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Neck folds a little like hoses"
     ],
     "good": "head, lower jaw, knobs, blowholes",
     "mark": 7
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Calmer dark fields between the mottling",
      "Softer edges of the white"
     ],
     "good": "Dark flanks, soft white, no smeared patch",
     "mark": 7
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Flippers still a little tied to the tail beat",
      "The bend behind the back fin, spread forward",
      "Head nods a little too much",
      "Flippers rest a little too long while it breathes",
      "A jerk in the leap"
     ],
     "good": "Calm, slow flippers that no longer move as a pair",
     "byNumbers": true,
     "mark": 6
    },
    "surface": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Body bends in the leap",
      "Flukes stand spread and upright for longer",
      "A blow of about 3 m that one can see",
      "No burst of spray where the tail slides in",
      "Foam as lace instead of a solid patch",
      "Water falling from the flukes as a curtain"
     ],
     "good": "low level head, dive in one movement, leap that topples and lands along its length",
     "mark": 5.5
    }
   }
  },
  {
   "id": "sperm",
   "name": "Sperm whale",
   "group": 0,
   "img": "docs/panel/sperm.jpg",
   "marks": {
    "shape": 6.5,
    "skin": 5,
    "move": 4,
    "surface": 4
   },
   "now": "New head in main; next round after Saturday's reset",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Lower jaw a round rod in its groove",
      "Head less of a box",
      "Eye a bulge, not a crater",
      "Scars in clumps, not scattered"
     ],
     "good": "forehead, mouth, eye, hump and knuckles",
     "mark": 6
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Folds a little even, they stop abruptly behind the flipper"
     ],
     "good": "short folds that join and part; passes far off in the sea",
     "mark": 7.5
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Tail leans a little too much in the dive"
     ],
     "good": "dive with the tail up, 7 where it had 5",
     "mark": 7
    },
    "surface": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Flukes still travel a little far between breaths"
     ],
     "good": "the blow, 8 of 10",
     "mark": 7.5
    }
   }
  },
  {
   "id": "fin",
   "name": "Fin whale",
   "group": 0,
   "img": "docs/panel/fin.jpg",
   "marks": {
    "shape": 6.5,
    "skin": 5,
    "move": 5.5,
    "surface": 5.5
   },
   "now": "Second round on the bench; the next waits for a free place",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Blowholes on a raised mound",
      "Pale patch as a sweep with a sharp rear edge",
      "Skin with fine relief close up",
      "Grooves as soft folds",
      "Eye with a heavier lid"
     ],
     "good": "Outline from above, small eye, chin",
     "mark": 6.5
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "A little airbrushed, no small scars"
     ],
     "good": "brown-grey, chevron, pale swirls at the shoulder",
     "mark": 7.5
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [],
     "good": "swims, glides, turns and dives inside all limits on the skeleton",
     "byNumbers": true
    },
    "surface": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Comes up a little steeply, chin clear of the water",
      "Goes down a little fast"
     ],
     "good": "back rolls through, fin last and alone",
     "mark": 7
    }
   }
  },
  {
   "id": "dolphin",
   "name": "Common dolphin",
   "group": 0,
   "img": "docs/panel/dolphin.jpg",
   "marks": {
    "shape": 6,
    "skin": 4.5,
    "move": 6.5,
    "surface": 6.5
   },
   "now": "New head in main; next round after Saturday's reset",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Beak longer and slimmer, lower jaw of its own",
      "Eye in a small sharp patch",
      "Back darker, border sharper"
     ],
     "good": "back, beak, groove at the forehead",
     "mark": 6.5
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Yellow patch like a sticker: lower edge should melt into the belly",
      "Stripe from beak to flipper too faint"
     ],
     "good": "uneven patch, dark band over it",
     "mark": 7.5
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [],
     "good": "inside all limits",
     "byNumbers": true
    },
    "surface": {
     "passed": 0,
     "state": "todo",
     "left": [
      "White balls beside the fin cured since; look again"
     ],
     "good": "breath, 7.5 where it had 2",
     "mark": 7.5
    }
   }
  },
  {
   "id": "porpoise",
   "name": "Harbour porpoise",
   "group": 0,
   "img": "docs/panel/porpoise.jpg",
   "marks": {
    "shape": 6,
    "skin": 5,
    "move": 6,
    "surface": 6
   },
   "now": "The head is next in line for the shared parts: edges, eyes, swellings",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Looks out of focus, head like an egg"
     ],
     "good": "blended flipper, small chin spot",
     "mark": 7
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Belly under water one flat tone with a hard edge"
     ],
     "good": "soft grey cloud on the flank, one clean mouth line",
     "mark": 7
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Turns a little wide when left alone"
     ],
     "good": "stroke and pace",
     "mark": 7.5
    },
    "surface": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Back shows under the fin now; look again"
     ],
     "good": "quick roll, gone in 1.1 seconds",
     "mark": 7.5
    }
   }
  },
  {
   "id": "blue-shark",
   "name": "Blue shark",
   "group": 1,
   "img": "docs/panel/blue-shark.jpg",
   "marks": {
    "shape": 6.5,
    "skin": 5.5,
    "move": 6
   },
   "now": "The head is next in line for the shared parts: edges, eyes, swellings",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Eye like a button"
     ],
     "good": "long narrow fins, eye at its height, blue to the tip",
     "mark": 7
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "A narrow streak of shine on the back in the sea"
     ],
     "good": "deep blue back, clear white belly",
     "mark": 7
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [],
     "good": "slow wide turns, fins that trim; passed by you",
     "byNumbers": true
    }
   }
  },
  {
   "id": "great-white",
   "name": "Great white",
   "group": 1,
   "img": "docs/panel/great-white.jpg",
   "marks": {
    "shape": 6.5,
    "skin": 5,
    "move": 5.5
   },
   "now": "New mouth on the bench; next round after the hammerheads",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Less bare gum below the outer teeth",
      "Inside of the mouth: a paler floor, not a black hole",
      "Upper lip with soft notches",
      "Gill slits less like knife cuts"
     ],
     "good": "Teeth in two ranks in real gum, corner of the mouth, size and place of the eye",
     "mark": 5.5
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Fins and border changed since: look again"
     ],
     "good": "pale belly, light under water",
     "mark": 7.5
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Pace should fall a little in the glide"
     ],
     "good": "inside all limits",
     "mark": 8
    }
   }
  },
  {
   "id": "scalloped",
   "name": "Scalloped hammerhead",
   "group": 1,
   "img": "docs/panel/scalloped.jpg",
   "marks": {
    "shape": 7,
    "skin": 5.5,
    "move": 6
   },
   "now": "New head in main; next round after Saturday's reset",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "End of the hammer thinner round the eye",
      "Eye with iris, pale rim and glint",
      "Lower jaw melting into the throat",
      "Dusky hind corner below",
      "Nostril as a nick, gills uneven"
     ],
     "good": "Hammer as a thin blade",
     "mark": 6
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Light line where the fins begin"
     ],
     "good": "gills, flank",
     "mark": 7
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "A slight corner where the tail blade begins"
     ],
     "good": "inside all limits",
     "mark": 7
    }
   }
  },
  {
   "id": "smooth",
   "name": "Smooth hammerhead",
   "group": 1,
   "img": "docs/panel/smooth.jpg",
   "marks": {
    "shape": 6.5,
    "skin": 5.5,
    "move": 6
   },
   "now": "New head in main; next round after Saturday's reset",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "End of the hammer thinner round the eye",
      "Eye with iris, pale rim and glint",
      "Lower jaw melting into the throat",
      "Dusky hind corner below",
      "Nostril as a nick, gills uneven"
     ],
     "good": "Hammer as a thin blade",
     "mark": 6
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Light line where the fins begin"
     ],
     "good": "soft shine, pale flank",
     "mark": 7
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [],
     "good": "inside all limits",
     "byNumbers": true
    }
   }
  },
  {
   "id": "bluefin",
   "name": "Bluefin tuna",
   "group": 1,
   "img": "docs/panel/bluefin.jpg",
   "marks": {
    "shape": 7,
    "skin": 5,
    "move": 5
   },
   "now": "Third round on the bench, ready for your eye",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Metal instead of matt skin",
      "Softer lines round jaw and gill cover",
      "Uneven ring round the eye"
     ],
     "good": "Fins, eye and gill cover",
     "mark": 7
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Bars on the flank too clear and even",
      "Light along the flank in a steep bank not looked at"
     ],
     "good": "silver flank, dark blue back",
     "mark": 7.5
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Beats a little fast for its pace when left alone"
     ],
     "good": "long straight stretches, wide turns",
     "byNumbers": true
    }
   }
  },
  {
   "id": "mackerel",
   "name": "Mackerel",
   "group": 1,
   "img": "docs/panel/mackerel.jpg",
   "marks": {
    "shape": 5.5,
    "skin": 3.5,
    "move": 6
   },
   "now": "Third round on the bench, ready for your eye",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Eye sunk under a clear lid",
      "Faint scales",
      "Bars that break up and reach the nape",
      "Clearer breast fin"
     ],
     "good": "Silver belly, calm flashes in the shoal",
     "mark": 6.5
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Light under water changed since: look again"
     ],
     "good": "fine uneven bars, blue-green back, eye",
     "mark": 7
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Tail blade a little flat in a fright"
     ],
     "good": "the whole shoal; you liked it",
     "byNumbers": true
    }
   }
  },
  {
   "id": "mauve-stinger",
   "name": "Mauve stinger",
   "group": 2,
   "img": "docs/panel/mauve-stinger.jpg",
   "marks": {
    "shape": 6,
    "skin": 6,
    "move": 6
   },
   "now": "New colours on the bench",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Far rim shows as a hard step"
     ],
     "good": "bell, arms, long threads",
     "mark": 7.5
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Turns blue-grey at a distance"
     ],
     "good": "clear violet bell, rust-brown warts",
     "mark": 7
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [],
     "good": "pulse and drift inside all limits",
     "byNumbers": true
    }
   }
  },
  {
   "id": "compass",
   "name": "Compass jellyfish",
   "group": 2,
   "img": "docs/panel/compass.jpg",
   "marks": {
    "shape": 5,
    "skin": 4,
    "move": 5.5
   },
   "now": "New colours on the bench",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Frill like torn strips, should be soft curtains"
     ],
     "good": "bell, lobes, dense arms",
     "mark": 7
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Hard steps of colour where arms cross the brown marks"
     ],
     "good": "sixteen marks, rim spots, brown middle line",
     "mark": 7
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [],
     "good": "pulse and drift inside all limits",
     "byNumbers": true
    }
   }
  },
  {
   "id": "fulmar",
   "name": "Fulmar",
   "group": 3,
   "img": "docs/panel/fulmar.jpg",
   "marks": {
    "shape": 4,
    "skin": 4,
    "move": 4.5
   },
   "now": "New body, feathers and stroke on the bench",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Forehead a little upright"
     ],
     "good": "head, bill, long tail",
     "mark": 7
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Scales run to the wing tip"
     ],
     "good": "soft grey above, dark wing tips",
     "mark": 7.5
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Wrist a little loose"
     ],
     "good": "glides and wheels",
     "byNumbers": true,
     "mark": 7
    }
   },
   "imgNote": "first version of the new bird, 26 Dec"
  },
  {
   "id": "shearwater",
   "name": "Great shearwater",
   "group": 3,
   "img": "docs/panel/shearwater.jpg",
   "marks": {
    "shape": 3.5,
    "skin": 3.5,
    "move": 5
   },
   "now": "New body, feathers and stroke on the bench",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Bill hangs a little"
     ],
     "good": "long stiff wings, wedge tail",
     "mark": 7
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "White rump too broad from the side"
     ],
     "good": "cap, collar, marks under the wing",
     "mark": 7.5
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Wrist a little loose"
     ],
     "good": "the glide",
     "byNumbers": true,
     "mark": 7
    }
   },
   "imgNote": "first version of the new bird, 26 Dec"
  },
  {
   "id": "petrel",
   "name": "Storm petrel",
   "group": 3,
   "img": "docs/panel/petrel.jpg",
   "marks": {
    "shape": 4,
    "skin": 3.5,
    "move": 5
   },
   "now": "New body and a new walk on the water, on the bench",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Wrist still a corner"
     ],
     "good": "wing outline, feet",
     "mark": 7.5
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Dark gap behind the white rump"
     ],
     "good": "white rump, bar under the wing",
     "mark": 7.5
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Ankles and flat feet are in, not yet reviewed"
     ],
     "good": "flutters and walks on the water",
     "byNumbers": true,
     "mark": 6.5
    }
   },
   "imgNote": "second version, 26 Dec"
  },
  {
   "id": "remora",
   "name": "Remora",
   "group": 4,
   "now": "With all four sharks in the main simulation; whales and dolphins later",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Plates of the disc still too leaf-like"
     ],
     "good": "disc, body, fins",
     "mark": 7
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Skin a little matt and soft close up"
     ],
     "good": "dark grey-brown",
     "mark": 6.5
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Head swings a little too much"
     ],
     "good": "lets go, climbs the flank and settles by the back fin",
     "mark": 7.5
    }
   }
  },
  {
   "id": "pilot-fish",
   "name": "Pilot fish",
   "group": 4,
   "now": "With all four sharks in the main simulation; whales and dolphins later",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Eye a little like glass",
      "Tail tips cut square",
      "Breast fin with a hard root"
     ],
     "good": "Lips, gill plates, snout and fins",
     "mark": 7
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [],
     "good": "dark bars",
     "mark": 7.5
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "One crosses over the shark's snout"
     ],
     "good": "keeps station round the shark",
     "mark": 6.5
    }
   }
  }
 ],
 "shared": [
  {
   "title": "Dark regular stripes at flat angles, on all animals",
   "state": "done",
   "note": "corrected"
  },
  {
   "title": "Pale parts glow; no moving light on backs",
   "state": "done",
   "note": "corrected on every animal; light net under water on all"
  },
  {
   "title": "No white water where a body parts the sea",
   "state": "doing",
   "note": "bulge, foam, slick and thrown water are in, a blow of its own for each whale; white water along the hull of a fast whale still thin"
  },
  {
   "title": "Fins and flukes without thickness",
   "state": "done",
   "note": "every fin has a thickness now"
  },
  {
   "title": "Animals of a kind swim at one speed and fall into step beside a moving boat",
   "state": "done",
   "note": "each has a speed of its own"
  }
 ],
 "verdicts": [
  {
   "at": "2026-12-26T13:42:24+00:00",
   "who": "Camera operator",
   "title": "All but the pilot whale: opening marks",
   "ok": null,
   "text": "Nothing reaches 8 of 10. Shapes are mostly the right animal; skin, and where body meets water, say \"rendered\"."
  },
  {
   "at": "2026-12-26T12:52:40+00:00",
   "who": "Biologist",
   "title": "Pilot whale, first version: no",
   "ok": false,
   "text": "Regular dark stripes, bronze shine, duck lip, doll's eye, folded neck, no light under water."
  },
  {
   "at": "2026-12-26T13:57:27+00:00",
   "who": "Biologist",
   "title": "Pilot whale, second version: no, by a little",
   "ok": false,
   "text": "Stripes gone, body right. Left: brown in the sun, and the front of the head."
  },
  {
   "at": "2026-12-26T13:59:23+00:00",
   "who": "Biologist",
   "title": "Swimming, all swimmers measured",
   "ok": null,
   "text": "Tail beats good in almost every animal. Turns, rolls, fins and arms are not."
  },
  {
   "at": "2026-12-26T14:09:13+00:00",
   "who": "Biologist",
   "title": "Pilot whale, third version: yes for shape, and for skin in air",
   "ok": true,
   "text": "Two repairs due: the lip from the side, and a pale line at the foot of the fin. Skin under water is judged on its own."
  },
  {
   "at": "2026-12-26T15:19:45+00:00",
   "who": "Biologist",
   "title": "Light on skin under water: yes for pilot whale, dolphin, blue shark, humpback",
   "ok": true,
   "text": "Backs catch the light, bellies are darker, and light from the waves moves over them. The pilot whale has now passed the first review for shape and for skin."
  },
  {
   "at": "2026-12-26T15:22:54+00:00",
   "who": "Biologist",
   "title": "Coming up: yes for pilot whale and fin whale",
   "ok": true,
   "text": "The pilot whale has now passed the first review on every point."
  },
  {
   "at": "2026-12-26T15:22:54+00:00",
   "who": "Biologist",
   "title": "Coming up: no for humpback, sperm whale, dolphin and porpoise",
   "ok": false,
   "text": "The dolphin often breathes under water, the tails of the big whales hang instead of standing, the humpback lies too low and is too slow, the porpoise is too slow. For the humpback the right values were found and filmed."
  },
  {
   "at": "2026-12-26T15:22:54+00:00",
   "who": "Biologist",
   "title": "Swimming: yes for pilot whale, dolphin and porpoise",
   "ok": true,
   "text": "Judged on measurements. The turns of the humpback are right too, its slow stroke is not yet."
  },
  {
   "at": "2026-12-26T15:50:23+00:00",
   "who": "Biologist",
   "title": "Storm petrel: yes for shape and feathers; fulmar: yes for flight",
   "ok": true,
   "text": "Two small repairs to the feathers of the petrel."
  },
  {
   "at": "2026-12-26T15:50:23+00:00",
   "who": "Biologist",
   "title": "Fulmar and shearwater: no for body and feathers",
   "ok": false,
   "text": "The fulmar is too slender, its bill too long and its wing patches too bright. The shearwater has a scythe for a wing and folds its hand in the beat. The feet of the petrel miss the water when it patters."
  },
  {
   "at": "2026-12-26T16:23:38+00:00",
   "who": "Biologist",
   "title": "Swimming: yes for tuna, mackerel, both jellyfish, blue shark, great white and smooth hammerhead",
   "ok": true,
   "text": "The tuna should come by at 5 to 10 m every two or three minutes."
  },
  {
   "at": "2026-12-26T16:23:38+00:00",
   "who": "Biologist",
   "title": "Swimming: no for the scalloped hammerhead, close",
   "ok": false,
   "text": "The head is right now, but the sharks of the school swim too close to each other."
  },
  {
   "at": "2026-12-26T16:28:43+00:00",
   "who": "Camera operator",
   "title": "Pilot whale: yes for shape, swimming and surfacing",
   "ok": true,
   "text": "The shot is kept from 6 m outward and under water."
  },
  {
   "at": "2026-12-26T16:28:43+00:00",
   "who": "Camera operator",
   "title": "Pilot whale: no for skin within 3 m",
   "ok": false,
   "text": "Close up the head looks like dry rubber. The blow and the still sea around the head are faults of the water, not of the whale."
  },
  {
   "at": "2026-12-26T16:33:51+00:00",
   "who": "Biologist",
   "title": "Swimming: yes for the scalloped hammerhead, and for both repairs to the tuna",
   "ok": true,
   "text": "All sharks, fish and jellyfish have now passed the first review for swimming."
  },
  {
   "at": "2026-12-26T17:26:52+00:00",
   "who": "Biologist",
   "title": "Humpback: breath",
   "ok": true,
   "text": "Snout, blow, round back and fin all pass through one place."
  },
  {
   "at": "2026-12-26T17:26:52+00:00",
   "who": "Camera operator",
   "title": "Humpback: breath",
   "ok": true,
   "text": "Weight and order read true. The blow is too thin."
  },
  {
   "at": "2026-12-26T17:26:52+00:00",
   "who": "Biologist",
   "title": "Humpback: last dive",
   "ok": false,
   "text": "Arch and flukes are right; the white flipper lies in the air."
  },
  {
   "at": "2026-12-26T17:26:52+00:00",
   "who": "Biologist",
   "title": "Sperm whale: last dive",
   "ok": false,
   "text": "Flukes are right; the underside of the tail hangs clear of the sea."
  },
  {
   "at": "2026-12-26T17:26:52+00:00",
   "who": "Biologist",
   "title": "Dolphin: new body, first draft",
   "ok": false,
   "text": "Body, beak and fin are right; the colours are not yet."
  },
  {
   "at": "2026-12-26T17:26:52+00:00",
   "who": "Biologist",
   "title": "Hammerheads: light on their backs",
   "ok": true,
   "text": "The blotches are gone."
  },
  {
   "at": "2026-12-26T17:26:52+00:00",
   "who": "Camera operator",
   "title": "Pilot whale: skin from close by",
   "ok": false,
   "text": "Mouth, eye and blowhole are right; lines along the side give it away."
  },
  {
   "at": "2026-12-26T18:26:17+00:00",
   "who": "Biologist",
   "title": "Dolphin: new body, skin and breath",
   "ok": true,
   "text": "Right in shape and colour, in air and under water."
  },
  {
   "at": "2026-12-26T18:26:17+00:00",
   "who": "Camera operator",
   "title": "Dolphin: from close by",
   "ok": false,
   "text": "Good at 8 m under water; colour at the surface, flippers and foam give it away."
  },
  {
   "at": "2026-12-26T18:26:17+00:00",
   "who": "Biologist",
   "title": "Sperm whale, humpback, porpoise: surfacing",
   "ok": true,
   "text": "By measurement; pictures still to come."
  },
  {
   "at": "2026-12-26T18:26:17+00:00",
   "who": "Camera operator",
   "title": "Pilot whale: skin from close by, second look",
   "ok": false,
   "text": "The lines are gone; the wet patches are too dark."
  },
  {
   "at": "2026-12-26T19:15:35+00:00",
   "who": "Camera operator",
   "title": "Pilot whale: skin from close by, third look",
   "ok": true,
   "text": "Wet, then satin; the dark patches are gone."
  },
  {
   "at": "2026-12-26T19:15:35+00:00",
   "who": "Biologist",
   "title": "Sperm, fin and humpback whale: swimming",
   "ok": true,
   "text": "Stroke, glide and turns are right; humpback by measurement."
  },
  {
   "at": "2026-12-26T19:15:35+00:00",
   "who": "Camera operator",
   "title": "Sperm and fin whale: swimming",
   "ok": true,
   "text": "One stroke of each seen."
  },
  {
   "at": "2026-12-26T19:15:35+00:00",
   "who": "Biologist",
   "title": "Humpback: last dive, now seen in pictures",
   "ok": false,
   "text": "The tail comes up stiff while the back fin is still out."
  },
  {
   "at": "2026-12-26T20:26:06+00:00",
   "who": "Camera operator",
   "title": "Pilot whale: light net under water, from two metres",
   "ok": true,
   "text": "Fine lines, no curls. Second reviewer done."
  },
  {
   "at": "2026-12-26T21:01:53+00:00",
   "who": "Camera operator",
   "title": "Dolphin: shape, skin, swimming",
   "ok": true,
   "text": "Passes as footage from the side at 3 and 8 m."
  },
  {
   "at": "2026-12-26T21:01:53+00:00",
   "who": "Camera operator",
   "title": "Dolphin: coming up",
   "ok": false,
   "text": "Breath late and built of discs; shreds when seen from above."
  },
  {
   "at": "2026-12-26T21:01:53+00:00",
   "who": "Biologist",
   "title": "Humpback: new body and skin",
   "ok": true,
   "text": "Right for the species; knobs a little large."
  },
  {
   "at": "2026-12-26T21:01:53+00:00",
   "who": "Camera operator",
   "title": "Humpback: shape and swimming",
   "ok": true,
   "text": "Holds from close by."
  },
  {
   "at": "2026-12-26T21:01:53+00:00",
   "who": "Camera operator",
   "title": "Humpback: skin in the air",
   "ok": false,
   "text": "Too smooth, and the white ends too sharply."
  },
  {
   "at": "2026-12-26T21:01:53+00:00",
   "who": "Biologist",
   "title": "Humpback: last dive",
   "ok": false,
   "text": "Back fin goes under and nothing shows until the tail comes; the back must run on."
  },
  {
   "at": "2026-12-26T21:01:53+00:00",
   "who": "Biologist",
   "title": "Humpback: leap",
   "ok": true,
   "text": "Rise, turn and fall are right."
  },
  {
   "at": "2026-12-26T21:01:53+00:00",
   "who": "Camera operator",
   "title": "Humpback: leap",
   "ok": false,
   "text": "Only for the water: the splash hangs like fog."
  },
  {
   "at": "2026-12-26T21:18:18+00:00",
   "who": "You",
   "title": "Humpback: swimming, leap and tail dive, live on the phone",
   "ok": false,
   "text": "Tail stiff and stubby; leap and dive jerk and snap. Two earlier passes withdrawn."
  },
  {
   "at": "2026-12-26T21:39:39+00:00",
   "who": "Effects supervisor",
   "title": "Pilot whale: shape and swimming, among photos",
   "ok": true,
   "text": "Nothing there gives it away."
  },
  {
   "at": "2026-12-26T21:39:39+00:00",
   "who": "Effects supervisor",
   "title": "Pilot whale: skin and water, among photos",
   "ok": false,
   "text": "All eight pictures were told from the photos, most by the water: mirror image, edge and breath."
  },
  {
   "at": "2026-12-26T21:46:02+00:00",
   "who": "You",
   "title": "Pilot whale: coming up and going down, live on the phone",
   "ok": false,
   "text": "Tail stiff and bowed the wrong way. Earlier passes for surfacing withdrawn."
  },
  {
   "at": "2026-12-26T21:57:41+00:00",
   "who": "You",
   "title": "Blue shark and mackerel, live on the phone",
   "ok": true,
   "text": "Look good."
  },
  {
   "at": "2026-12-26T21:57:41+00:00",
   "who": "You",
   "title": "Sperm whale and great white, live on the phone",
   "ok": false,
   "text": "Still look quite bad."
  },
  {
   "at": "2026-12-26T21:57:41+00:00",
   "who": "You",
   "title": "Humpback: fins and water",
   "ok": false,
   "text": "The water does not answer to the fins. To be solved by physics for every part of every animal."
  },
  {
   "at": "2026-12-26T22:11:24+00:00",
   "who": "You",
   "title": "The reviews themselves",
   "ok": false,
   "text": "Experts said yes to glaring mistakes. All earlier passes no longer count."
  },
  {
   "at": "2026-12-27T00:19:05+00:00",
   "who": "Biologist",
   "title": "Great white, new body",
   "ok": false,
   "text": "A museum toy: 0 of 8 parts pass, eight corrections with measures."
  },
  {
   "at": "2026-12-27T01:14:58+00:00",
   "who": "Biologist",
   "title": "Great white and sperm whale",
   "ok": false,
   "text": "Both new ones nearer to life, the whale by far. 7 of 11 parts each, 14 corrections each."
  },
  {
   "at": "2026-12-27T02:08:00+00:00",
   "who": "Outside zoologist",
   "title": "Humpback, body",
   "ok": false,
   "text": "1 of 8 parts passed (light and dark). Chin discs look like eyes, folds behind the cheek missing, from ahead a lid on a bowl. Correct it."
  },
  {
   "at": "2026-12-27T02:08:00+00:00",
   "who": "Outside zoologist",
   "title": "Fin whale, body",
   "ok": false,
   "text": "1 of 8 parts passed (back fin). Stalk runs through the flukes, blowholes are two rectangles, corner of the mouth too far forward. Rebuild it."
  },
  {
   "at": "2026-12-27T02:08:00+00:00",
   "who": "Outside zoologist",
   "title": "Pilot whale, body",
   "ok": false,
   "text": "5 of 8 parts passed. Lower jaw square in front, lip hardly stands out, melon a box from above. Correct it."
  },
  {
   "at": "2026-12-27T02:49:02+00:00",
   "who": "Blind reviewer",
   "title": "Humpback's leap, three versions as outlines",
   "ok": false,
   "text": "Tonight's version best with 6 of 10; the one you rejected got 3. Tips over too fast in the air, head goes in before the tail. Right order of versions without knowing them, but the reviewer missed most rows made wrong on purpose"
  },
  {
   "at": "2026-12-27T02:56:30+00:00",
   "who": "Second body reviewer",
   "title": "Pilot whale",
   "ok": false,
   "text": "6 of 10, nearest to release. Throat patch too far back, crease like a second mouth, eye like a rivet"
  },
  {
   "at": "2026-12-27T02:56:30+00:00",
   "who": "Second body reviewer",
   "title": "Fin whale",
   "ok": false,
   "text": "4 of 10. Good outline and skin; flipper roots, chevron, border and tail root to correct"
  },
  {
   "at": "2026-12-27T02:56:30+00:00",
   "who": "Second body reviewer",
   "title": "Great white",
   "ok": false,
   "text": "4 of 10. Mouth still wrong: stained teeth, gum too deep, no palate"
  },
  {
   "at": "2026-12-27T03:58:47+00:00",
   "who": "Third body reviewer",
   "title": "Pilot whale",
   "ok": false,
   "text": "7.5 of 10, the nearest. Nothing false in the side, head and sea views. A nick at the tail root shows close up; patches of light under water have hard edges"
  },
  {
   "at": "2026-12-27T03:58:47+00:00",
   "who": "Third body reviewer",
   "title": "Humpback",
   "ok": false,
   "text": "7 of 10. Convincing as a whole. The tail looks stuck on close up; the knobs on the head are too few and too scattered"
  },
  {
   "at": "2026-12-27T03:58:47+00:00",
   "who": "Third body reviewer",
   "title": "Sperm whale",
   "ok": false,
   "text": "6.5 of 10. The blowhole looks like a picture fault; step at the tail root; the hump sits too far back"
  },
  {
   "at": "2026-12-27T03:58:47+00:00",
   "who": "Third body reviewer",
   "title": "Fin whale",
   "ok": false,
   "text": "6 of 10. The tail ends as a stump on the flukes; the pale lines behind the head look like a strap; the pale patch behind the right mouth corner is missing"
  },
  {
   "at": "2026-12-27T03:58:47+00:00",
   "who": "Third body reviewer",
   "title": "Great white",
   "ok": false,
   "text": "6.5 of 10, best of the five under water. At rest the wrong row of teeth shows: it must be the lower one; the root of the tail is blurred; snout a little too thin"
  },
  {
   "at": "2026-12-27T04:23:15+00:00",
   "who": "Blind movement reviewer",
   "title": "Humpback, leap",
   "ok": false,
   "text": "4.5 and 5 of 10 for the two newest versions, 2 for the one before. Good until the landing; after it no life, no rest at the surface, no breath. Splash right in size, wrong in form: a pillow instead of sheets to the side, and no white water left behind"
  },
  {
   "at": "2026-12-27T04:34:12+00:00",
   "who": "Independent shark reviewer",
   "title": "Scalloped hammerhead",
   "ok": false,
   "text": "6.5 of 10. Good from 10 m, not close up: the mouth is a black hole with a thick lip, the neck under the hammer has a bright edge, the notches in front are too shallow"
  },
  {
   "at": "2026-12-27T04:34:12+00:00",
   "who": "Independent shark reviewer",
   "title": "Smooth hammerhead",
   "ok": false,
   "text": "6 of 10. Mouth and neck as above; upper tail lobe too short, small fins too small; a layman cannot tell it from the scalloped one"
  },
  {
   "at": "2026-12-27T04:56:35+00:00",
   "who": "Fourth body reviewer",
   "title": "Humpback",
   "ok": false,
   "text": "7 of 10, good from 15 m. Close up: knobs too even and too few, barnacles look printed, blowholes stand open under water"
  },
  {
   "at": "2026-12-27T04:56:35+00:00",
   "who": "Fourth body reviewer",
   "title": "Pilot whale",
   "ok": false,
   "text": "6.5 of 10, good from 15 m. Close up: skin empty like rubber, eye like a doll's, throat patch too bright"
  },
  {
   "at": "2026-12-27T04:56:35+00:00",
   "who": "Fourth body reviewer",
   "title": "Fin whale",
   "ok": false,
   "text": "6 of 10. The pale patch is one cloud instead of soft streaks, dark disc round the eye, throat grooves too regular"
  },
  {
   "at": "2026-12-27T04:56:35+00:00",
   "who": "Fourth body reviewer",
   "title": "Sperm whale",
   "ok": false,
   "text": "5.5 of 10. The lower jaw hangs like a plank, the front is too square, the eye is a button"
  },
  {
   "at": "2026-12-27T05:07:47+00:00",
   "who": "Blind movement reviewer, round 6",
   "title": "Humpback",
   "ok": false,
   "text": "6.5 of 10, the best so far. The landing is now right: plunge, stop, rise. Rises without tail strokes, lands stiff, and the climb does not gain speed"
  },
  {
   "at": "2026-12-27T05:34:38+00:00",
   "who": "Independent shark reviewer, round 2",
   "title": "Great white",
   "ok": false,
   "text": "6.5 of 10, convincing from 10 m. Close up the snout is a round thumb instead of a pointed cone, the mouth a thin smile, the breast fins glow under water"
  },
  {
   "at": "2026-12-27T05:34:38+00:00",
   "who": "Independent shark reviewer, round 2",
   "title": "Scalloped hammerhead",
   "ok": false,
   "text": "6.5 of 10, convincing from 10 m. The front edge looks like the toes of a paw, the tail tip is round"
  },
  {
   "at": "2026-12-27T05:34:38+00:00",
   "who": "Independent shark reviewer, round 2",
   "title": "Smooth hammerhead",
   "ok": false,
   "text": "7 of 10, convincing from 10 m. Best hammer outline of the two. The tail tip is round like a spoon"
  },
  {
   "at": "2026-12-27T05:34:38+00:00",
   "who": "Movement, measured against tagged whales",
   "title": "Humpback",
   "ok": false,
   "text": "Climb of the leap now follows the measured speed over the last 5 seconds. Still 3 strokes too many; swim up and fall not done yet"
  },
  {
   "at": "2026-12-27T06:11:19+00:00",
   "who": "Blind comparison, whale bodies round 3",
   "title": "Sperm whale",
   "ok": false,
   "text": "7 of 10 (before: 6.5). The forehead now slopes, the lip looks like torn paper"
  },
  {
   "at": "2026-12-27T06:11:19+00:00",
   "who": "Blind comparison, whale bodies round 3",
   "title": "Fin whale",
   "ok": false,
   "text": "6.5 of 10 (before: 4.5). The edge of the white is too straight, the back is empty"
  },
  {
   "at": "2026-12-27T06:11:19+00:00",
   "who": "Blind comparison, whale bodies round 3",
   "title": "Humpback",
   "ok": false,
   "text": "7 of 10 (before: 7, close up 6 to 7). The knobs on the lip stand in line like rivets"
  },
  {
   "at": "2026-12-27T06:11:19+00:00",
   "who": "Blind comparison, whale bodies round 3",
   "title": "Pilot whale",
   "ok": false,
   "text": "6.5 of 10 (before: 5.5). The lip is a hard button; the darkness in the sea is corrected since"
  },
  {
   "at": "2026-12-27T07:03:36+00:00",
   "who": "Blind comparison, leap round 8",
   "title": "Humpback",
   "ok": false,
   "text": "6.5 of 10 (round 6 by the same eye: 5.5). The tail starts and drives the climb; after the landing it sinks too little and rises without a real stroke"
  },
  {
   "at": "2026-12-27T07:03:36+00:00",
   "who": "Blind comparison, sharks round 3",
   "title": "Great white",
   "ok": false,
   "text": "6.5 of 10 (before: 5.5). Snout and mouth right; too many upper teeth bare at rest, back glows under water"
  },
  {
   "at": "2026-12-27T07:03:36+00:00",
   "who": "Blind comparison, sharks round 3",
   "title": "Scalloped hammerhead",
   "ok": false,
   "text": "6 of 10 (before: 4.5). Dents of the front edge run back as grooves, pelvic fins too flat"
  },
  {
   "at": "2026-12-27T07:03:36+00:00",
   "who": "Blind comparison, sharks round 3",
   "title": "Smooth hammerhead",
   "ok": false,
   "text": "6.5 of 10 (before: 5.5). A metallic sheen on neck and shoulder"
  },
  {
   "at": "2026-12-27T07:24:31+00:00",
   "who": "Blind comparison, whales round 4",
   "title": "Fin whale",
   "ok": false,
   "text": "7 of 10 (before: 6). White jaw and mouth line right; flank too cloudy, needs one strong pale chevron"
  },
  {
   "at": "2026-12-27T07:24:31+00:00",
   "who": "Blind comparison, whales round 4",
   "title": "Humpback",
   "ok": false,
   "text": "6.5 of 10. Knobs right; white patches look like chalk, must thin out and cross the folds"
  },
  {
   "at": "2026-12-27T07:24:31+00:00",
   "who": "Blind comparison, whales round 4",
   "title": "Sperm whale",
   "ok": false,
   "text": "Round 4 was worse (6), round 3 is back (7). Head and knuckles right; white lip looks like torn paper"
  },
  {
   "at": "2026-12-27T07:24:31+00:00",
   "who": "Blind comparison, whales round 4",
   "title": "Pilot whale",
   "ok": false,
   "text": "Round 4 was worse (6), round 3 is back (6.5). Lip sits like a button, should be a flat brim"
  },
  {
   "at": "2026-12-27T07:38:11+00:00",
   "who": "Blind comparison, dolphin and porpoise round 1",
   "title": "Common dolphin",
   "ok": false,
   "text": "7.5 of 10 from 5 to 10 m, 6 close (before: 6.5 and 5). Mouth runs too near the eye, eye too round, yellow patch too even"
  },
  {
   "at": "2026-12-27T07:38:11+00:00",
   "who": "Blind comparison, dolphin and porpoise round 1",
   "title": "Harbour porpoise",
   "ok": false,
   "text": "7.5 of 10 from 5 to 10 m, 6 close (before: 3.5 and 2.5). Dark snout spot too large and too sharp, cheek stripe reads as a second mouth"
  },
  {
   "at": "2026-12-27T08:06:40+00:00",
   "who": "Blind review, leap round 9",
   "title": "Humpback",
   "ok": false,
   "text": "7 of 10 (climb 7.5, air 7.5, after the landing 6.5; round 8 by the same eye: 4.5). Sinks and swims up. Left: a snap of the tail, a harder fall, slower strokes"
  },
  {
   "at": "2026-12-27T08:06:40+00:00",
   "who": "Blind comparison, sharks round 4",
   "title": "Great white",
   "ok": false,
   "text": "Round 3: 7 of 10, round 4: 6.5. Teeth like a denture, gum too smooth. The mix of both rounds has not been judged"
  },
  {
   "at": "2026-12-27T08:06:40+00:00",
   "who": "Blind comparison, sharks round 4",
   "title": "Scalloped hammerhead",
   "ok": false,
   "text": "7 of 10 (before: 6). Breast fin sits on like a board, gills like louvres"
  },
  {
   "at": "2026-12-27T08:06:40+00:00",
   "who": "Blind comparison, sharks round 4",
   "title": "Smooth hammerhead",
   "ok": false,
   "text": "7 of 10 (before: 6). Same foot of the breast fin, back fin too broad"
  },
  {
   "at": "2026-12-27T08:36:06+00:00",
   "who": "Blind comparison, whales round 5",
   "title": "Fin whale",
   "ok": false,
   "text": "Before: 6.5 of 10, round 5: 5.5. Skin like brushed metal, pale chevron too weak"
  },
  {
   "at": "2026-12-27T08:36:06+00:00",
   "who": "Blind comparison, whales round 5",
   "title": "Long-finned pilot whale",
   "ok": false,
   "text": "Round 5: 6.5 of 10, before: 6.5. Better in the sea; the lip was better before"
  },
  {
   "at": "2026-12-27T08:36:06+00:00",
   "who": "Blind comparison, whales round 5",
   "title": "Humpback",
   "ok": false,
   "text": "Before: 6.5 of 10, round 5: 6.5 and softer. The white patch behind the eye looks rolled on"
  },
  {
   "at": "2026-12-27T08:36:06+00:00",
   "who": "Blind comparison, whales round 5",
   "title": "Sperm whale",
   "ok": false,
   "text": "Before: 6.5 of 10, round 5: 6. The pale lip looks like torn paper"
  },
  {
   "at": "2026-12-27T08:42:55+00:00",
   "who": "Blind comparison, round 2",
   "title": "Common dolphin",
   "ok": false,
   "text": "7 of 10 (before: 6.5). The groove at the forehead is there now. The eye is a flat black drop"
  },
  {
   "at": "2026-12-27T08:42:55+00:00",
   "who": "Blind comparison, round 2",
   "title": "Harbour porpoise",
   "ok": false,
   "text": "7.5 of 10 (before: 6.5). Soft grey cloud on the flank, one clean mouth line. The eye is too large and flat"
  },
  {
   "at": "2026-12-27T09:04:16+00:00",
   "who": "Blind comparison, whales round 6",
   "title": "Fin whale",
   "ok": false,
   "text": "7 of 10 (before: 6.5). The dark band at the shoulder is right in idea, but reads as a strap"
  },
  {
   "at": "2026-12-27T09:04:16+00:00",
   "who": "Blind comparison, whales round 6",
   "title": "Long-finned pilot whale",
   "ok": false,
   "text": "7 of 10 (before: 6.5). Back fin looks put on; head too dark under water"
  },
  {
   "at": "2026-12-27T09:04:16+00:00",
   "who": "Blind comparison, whales round 6",
   "title": "Humpback",
   "ok": false,
   "text": "7 of 10, better only from near (folds at the neck). They still look like hoses"
  },
  {
   "at": "2026-12-27T09:04:16+00:00",
   "who": "Blind comparison, whales round 6",
   "title": "Sperm whale",
   "ok": false,
   "text": "7 of 10, better from near. Head too clean: scars, peeling skin and folds round the eye are missing"
  },
  {
   "at": "2026-12-27T09:05:21+00:00",
   "who": "Blind review, leap round 10",
   "title": "Humpback",
   "ok": false,
   "text": "Best of three: 7 of 10 (climb 7.5, air 6.5, after the landing 7). Sinks to 6 m without a jerk. Left: tail wakes too late, falls over too stiffly, strokes a little fast"
  },
  {
   "at": "2026-12-27T09:22:03+00:00",
   "who": "Blind comparison, round 3",
   "title": "Common dolphin",
   "ok": false,
   "text": "7.5 of 10, from near 6.5 (before: 5.5). A living eye now. The flipper sits on like a plank"
  },
  {
   "at": "2026-12-27T09:22:03+00:00",
   "who": "Blind comparison, round 3",
   "title": "Harbour porpoise",
   "ok": false,
   "text": "7 of 10, from near 6.5 (before: 5). A living eye now. The dark stripe under the chin is too broad, blowhole too far back"
  },
  {
   "at": "2026-12-27T09:37:18+00:00",
   "who": "Blind comparison, sharks round 5",
   "title": "Great white",
   "ok": false,
   "text": "7.5 of 10, from near 7 (before: 7.3 and 6.6). Fins too dark under water (mended since), a disc at the root of the tail"
  },
  {
   "at": "2026-12-27T09:37:18+00:00",
   "who": "Blind comparison, sharks round 5",
   "title": "Scalloped hammerhead",
   "ok": false,
   "text": "7.5 of 10 (before: 7). Breast fin grows out of the body now. The mouth was better before"
  },
  {
   "at": "2026-12-27T09:37:18+00:00",
   "who": "Blind comparison, sharks round 5",
   "title": "Smooth hammerhead",
   "ok": false,
   "text": "7.5 of 10 (before: 6.9). Mouth and belly under water were better before"
  },
  {
   "at": "2026-12-27T09:52:35+00:00",
   "who": "Blind comparison, leap round 11",
   "title": "Humpback",
   "ok": false,
   "text": "Leap 7 of 10 (climb 8, air 7.5, after 6.5), breathing 7. Still rises with a quiet tail for two seconds after the landing"
  },
  {
   "at": "2026-12-27T09:52:35+00:00",
   "who": "Blind comparison, round 4",
   "title": "Dolphin",
   "ok": false,
   "text": "New version not better (6 against 6.5): flipper too narrow. Flipper colour and yellow patch are better and are kept"
  },
  {
   "at": "2026-12-27T09:52:35+00:00",
   "who": "Blind comparison, round 4",
   "title": "Porpoise",
   "ok": false,
   "text": "6.5 of 10 (before 6): better chin, blowhole and stripe. Forehead too pale, eye too round"
  },
  {
   "at": "2026-12-27T09:56:05+00:00",
   "who": "Blind comparison, joined version",
   "title": "Dolphin",
   "ok": false,
   "text": "7.5 of 10 (before: 7). Forehead still a plain cone, root of the flipper looks set in"
  },
  {
   "at": "2026-12-27T10:19:41+00:00",
   "who": "Blind comparison, leap round 12",
   "title": "Humpback",
   "ok": false,
   "text": "Leap 7.5 of 10 (climb 8, air 7.5, after 7.5), breathing 7. Tips over a little too fast in the air, flipper stiff as a pole"
  },
  {
   "at": "2026-12-27T10:19:41+00:00",
   "who": "Blind comparison, sharks round 6",
   "title": "Great white",
   "ok": false,
   "text": "8.2 of 10 as a whole, 7.8 close up. Lower teeth too thin, white band over the lip too narrow from ahead"
  },
  {
   "at": "2026-12-27T10:19:41+00:00",
   "who": "Blind comparison, sharks round 6",
   "title": "Scalloped hammerhead",
   "ok": false,
   "text": "8 of 10 as a whole, 7.5 close up. Front edge of the hammer too straight"
  },
  {
   "at": "2026-12-27T10:19:41+00:00",
   "who": "Blind comparison, sharks round 6",
   "title": "Smooth hammerhead",
   "ok": false,
   "text": "8.2 of 10 as a whole, 7.7 close up. Shine on the back like brushed metal"
  },
  {
   "at": "2026-12-27T10:23:47+00:00",
   "who": "Blind comparison, round 6",
   "title": "Dolphin",
   "ok": false,
   "text": "7.5 of 10, 6.5 close up. The back climbs too far behind the head, skin too even"
  },
  {
   "at": "2026-12-27T10:23:47+00:00",
   "who": "Blind comparison, round 6",
   "title": "Porpoise",
   "ok": false,
   "text": "7.5 of 10 (before 6.5), 6.5 close up. Snout too blunt from above, dark cloud over the flipper"
  },
  {
   "at": "2026-12-27T11:01:25+00:00",
   "who": "Blind comparison, round 7",
   "title": "Dolphin",
   "ok": false,
   "text": "7.5 of 10 for the version that stays, 6.5 close up. Colours too evenly filled, lower back a little too pale, flipper with a dark rim"
  },
  {
   "at": "2026-12-27T11:01:25+00:00",
   "who": "Blind comparison, joined version",
   "title": "Porpoise",
   "ok": false,
   "text": "7.5 of 10, 6.5 close up. Flipper is a flat black paddle, should be lighter with a rounded root"
  },
  {
   "at": "2026-12-27T11:14:55+00:00",
   "who": "Blind comparison, leap round 13",
   "title": "Humpback",
   "ok": false,
   "text": "7 rising, 6 to 7.5 in the air, 6.5 after the landing, from a stricter reviewer. Left: flipper on the water side stands straight out, limp tail after the landing, flukes too low as it lands"
  },
  {
   "at": "2026-12-27T11:14:55+00:00",
   "who": "Blind comparison, sharks round 7",
   "title": "Great white",
   "ok": false,
   "text": "7.5 of 10, 6 close up. Middle lower teeth are stubs, nose from ahead is a cone"
  },
  {
   "at": "2026-12-27T11:14:55+00:00",
   "who": "Blind comparison, sharks round 7",
   "title": "Scalloped hammerhead",
   "ok": false,
   "text": "7.5 of 10 (before 7), 6.5 close up. Gills look drawn with a pen"
  },
  {
   "at": "2026-12-27T11:14:55+00:00",
   "who": "Blind comparison, sharks round 7",
   "title": "Smooth hammerhead",
   "ok": false,
   "text": "7.5 of 10, 6.5 close up (before 6). Gills too long and drawn with a pen"
  },
  {
   "at": "2026-12-27T11:20:27+00:00",
   "who": "Blind comparison, after the landing",
   "title": "Humpback",
   "ok": false,
   "text": "7 of 10 (before 6 and 5.5). Sinks and does not float. Last stroke before the breath a little too hard, a short pause at depth"
  },
  {
   "at": "2026-12-27T11:20:27+00:00",
   "who": "Blind comparison, colours",
   "title": "Dolphin",
   "ok": false,
   "text": "7.5 of 10, 7 close up. Dark band over the yellow patch could be darker still"
  },
  {
   "at": "2026-12-27T11:20:27+00:00",
   "who": "Blind comparison, colours",
   "title": "Porpoise",
   "ok": false,
   "text": "7.5 of 10, 7.5 close up for the version that stays. Back fin far too pale"
  },
  {
   "at": "2026-12-27T11:40:28+00:00",
   "who": "Blind comparison, after the landing (three whales)",
   "title": "Humpback",
   "ok": false,
   "text": "6, 6.5 and 7 of 10, level with the version before. The smaller whales use their tail too little on the way up"
  },
  {
   "at": "2026-12-27T11:40:28+00:00",
   "who": "Blind comparison, back fin",
   "title": "Porpoise",
   "ok": false,
   "text": "7.5 of 10, 7 close up, 6.5 under water. Flipper looks like a paddle set on, underside dull under water"
  },
  {
   "at": "2026-12-27T11:54:21+00:00",
   "who": "Blind comparison, round 8",
   "title": "Great white",
   "ok": false,
   "text": "8 of 10 as a whole and from afar, 7 close up, with a resting mouth that grinned. After the mouth was closed: 7.5 and 7, against 6.5 and 5.5 before (another reviewer)"
  },
  {
   "at": "2026-12-27T11:54:21+00:00",
   "who": "Blind comparison, round 8",
   "title": "Scalloped hammerhead",
   "ok": false,
   "text": "7.5 of 10, 7 close up, 8 from afar. Nostril notch and waves of the hammer a little too shallow, eye a plain black ball"
  },
  {
   "at": "2026-12-27T11:54:21+00:00",
   "who": "Blind comparison, round 8",
   "title": "Smooth hammerhead",
   "ok": false,
   "text": "7.5 of 10, 7 close up, 8 from afar. Black patch above the breast fin, since removed: clearly better in a second comparison"
  },
  {
   "at": "2026-12-27T11:54:21+00:00",
   "who": "Blind comparison, flipper",
   "title": "Porpoise",
   "ok": false,
   "text": "7 of 10, 6 close up, 7 under water; before 6.5, 5.5 and 6. Dark band across the root, since softened"
  },
  {
   "at": "2026-12-27T12:25:02+00:00",
   "who": "Marks on the bench",
   "title": "Great white",
   "ok": true,
   "text": "No red marks left on three animals: the small jerks at the start and end of a run of strokes are gone"
  },
  {
   "at": "2026-12-27T12:25:02+00:00",
   "who": "Marks on the bench",
   "title": "Scalloped hammerhead",
   "ok": true,
   "text": "No red marks left on three animals: the small jerks at the start and end of a run of strokes are gone"
  },
  {
   "at": "2026-12-27T12:25:02+00:00",
   "who": "Marks on the bench",
   "title": "Smooth hammerhead",
   "ok": true,
   "text": "No red marks left on three animals: the small jerks at the start and end of a run of strokes are gone"
  },
  {
   "at": "2026-12-27T12:48:07+00:00",
   "who": "Blind review, movement",
   "title": "Dolphin",
   "ok": false,
   "text": "Breath 7.5 (before 2). Left: the far breast fin stands out about 35 degrees"
  },
  {
   "at": "2026-12-27T12:48:07+00:00",
   "who": "Blind review, movement",
   "title": "Porpoise",
   "ok": false,
   "text": "Swimming 7.5, breath 7.5. Left: the head comes a little too high, the breath starts late"
  },
  {
   "at": "2026-12-27T12:48:07+00:00",
   "who": "Blind review, movement",
   "title": "Scalloped hammerhead",
   "ok": false,
   "text": "7 (before 6). Left: a slight corner where the tail blade begins"
  },
  {
   "at": "2026-12-27T12:48:07+00:00",
   "who": "Blind review, movement",
   "title": "Great white",
   "ok": false,
   "text": "6.5 (before 6). Left: the tail is still a little aside early in a glide"
  },
  {
   "at": "2026-12-27T12:50:59+00:00",
   "who": "Blind review, movement",
   "title": "Sperm whale",
   "ok": false,
   "text": "On the skeleton: breath 7 (present one 5.5), dive 3.5 (present one 7). Left: the hump goes under for some seconds, the dive needs a rounder back and a steeper body"
  },
  {
   "at": "2026-12-27T12:50:59+00:00",
   "who": "Blind review, movement",
   "title": "Fin whale",
   "ok": false,
   "text": "On the skeleton: breath 7.5 (present one 3.5), last dive 6.5. Left: too little back shows in the last dive"
  },
  {
   "at": "2026-12-27T13:08:44+00:00",
   "who": "Blind review, shape and skin",
   "title": "Great white",
   "ok": false,
   "text": "7.5 and 7 (before 6.5 and 6.5). Left: a snout a little too shallow, teeth too even, a faint ring under the throat in the bite"
  },
  {
   "at": "2026-12-27T13:08:44+00:00",
   "who": "Blind review, shape and skin",
   "title": "Scalloped hammerhead",
   "ok": false,
   "text": "7.5 and 7 (before 6 and 6). Left: the eye is a little small and sits too much in the middle"
  },
  {
   "at": "2026-12-27T13:08:44+00:00",
   "who": "Blind review, shape and skin",
   "title": "Smooth hammerhead",
   "ok": false,
   "text": "7 and 7 (before 6.5 and 6). Left: the breast fins could still be a little longer"
  },
  {
   "at": "2026-12-27T13:58:19+00:00",
   "who": "Movement reviewer",
   "title": "Fin whale",
   "ok": false,
   "text": "Breath 7.0 and last dive 6.5, both better than before. Left: thin blow a little late, chin a little high, a burst of spray at the dive, no tail beat for some seconds"
  },
  {
   "at": "2026-12-27T13:58:19+00:00",
   "who": "Movement reviewer",
   "title": "Sperm whale",
   "ok": false,
   "text": "Dive 7.0, breath 6.0 (old movement; the new one lost). Left: the back folds in one place instead of arching, flukes stiff, whole animal goes under again after surfacing"
  },
  {
   "at": "2026-12-27T13:58:19+00:00",
   "who": "Skin reviewer",
   "title": "Humpback",
   "ok": false,
   "text": "7.0. Neck folds much better. Left: white patches like cotton clouds, eye like a button"
  },
  {
   "at": "2026-12-27T13:58:19+00:00",
   "who": "Skin reviewer",
   "title": "Fin whale",
   "ok": false,
   "text": "6.0. Left: too little contrast at the shoulder, blue-grey instead of brown-grey"
  },
  {
   "at": "2026-12-27T13:58:19+00:00",
   "who": "Skin reviewer",
   "title": "Sperm whale",
   "ok": false,
   "text": "6.0. Left: head too even, body folds too weak"
  },
  {
   "at": "2026-12-27T14:16:12+00:00",
   "who": "Movement reviewer",
   "title": "Sperm whale",
   "ok": false,
   "text": "Dive with the tail up 7.0 (the version before it 5.0). Left: splash and foam too loud as the tail goes in, flukes straighten a little fast, tail leans 10 to 15 degrees too much"
  },
  {
   "at": "2026-12-27T14:29:21+00:00",
   "who": "Marks on the bench",
   "title": "Sperm whale",
   "ok": true,
   "text": "Turns 2.7 lengths wide and more, sweep of the tail 14 to 15 % (before 1.3 and 11.6)"
  },
  {
   "at": "2026-12-27T14:29:21+00:00",
   "who": "Marks on the bench",
   "title": "Fin whale",
   "ok": true,
   "text": "Beats its tail again about 6 s into the last dive"
  },
  {
   "at": "2026-12-27T14:51:42+00:00",
   "who": "Breath reviewer",
   "title": "Fin whale",
   "ok": false,
   "text": "Blow 7, breath 7, last dive 7. Splash at the snout looked like a second blow; calmed since"
  },
  {
   "at": "2026-12-27T14:51:42+00:00",
   "who": "Breath reviewer",
   "title": "Humpback",
   "ok": false,
   "text": "Blow 5, breath 7.5. The blow was a sheaf of rays; since made one bush"
  },
  {
   "at": "2026-12-27T14:51:42+00:00",
   "who": "Breath reviewer",
   "title": "Sperm whale",
   "ok": false,
   "text": "Blow 8, breath 6.5. Left: it seesaws, the tail swings too far while it lies there"
  },
  {
   "at": "2026-12-27T14:51:42+00:00",
   "who": "Breath reviewer",
   "title": "Pilot whale",
   "ok": false,
   "text": "Blow 5.5, breath 4.5. Fin before the head, then flat for 3 seconds; rebuilt since"
  },
  {
   "at": "2026-12-27T14:51:42+00:00",
   "who": "Breath reviewer",
   "title": "Dolphin",
   "ok": false,
   "text": "Blow 6, breath 7.5. The blow was too thick; thinner since"
  },
  {
   "at": "2026-12-27T14:51:42+00:00",
   "who": "Breath reviewer",
   "title": "Porpoise",
   "ok": false,
   "text": "Blow 8, breath 6. Left: half the back lies flat and dry, should be a short round hump"
  },
  {
   "at": "2026-12-27T14:51:42+00:00",
   "who": "Company reviewer",
   "title": "Remora",
   "ok": false,
   "text": "Shape 6.5, skin 7, behaviour 7 (before 6.5, 5.5, 5.5). Left: snout too blunt, disc sits on like a cap"
  },
  {
   "at": "2026-12-27T14:51:42+00:00",
   "who": "Company reviewer",
   "title": "Pilot fish",
   "ok": false,
   "text": "Shape 7, skin 6.5, behaviour 6.5 (before 6, 5.5, 4.5). Left: rows of white dots on the head, mouth too level, back too pale between the bars"
  },
  {
   "at": "2026-12-27T15:12:11+00:00",
   "who": "Skin reviewer",
   "title": "Fin whale",
   "ok": false,
   "text": "7.5 (old 7): the edge behind the head now fades like smoke. Left: the dark shoulder is one round lobe, should be broken by thin swirls"
  },
  {
   "at": "2026-12-27T15:12:11+00:00",
   "who": "Skin reviewer",
   "title": "Humpback",
   "ok": false,
   "text": "7.5 (old 6.5): white with firm, torn edges. Left: flecks all one size, should be a few larger fields thinning into specks"
  },
  {
   "at": "2026-12-27T15:12:11+00:00",
   "who": "Skin reviewer",
   "title": "Sperm whale",
   "ok": false,
   "text": "Old skin kept, 7.5 against 7. Left: should have many short, dense folds"
  },
  {
   "at": "2026-12-27T15:12:11+00:00",
   "who": "Skin reviewer",
   "title": "Pilot whale",
   "ok": true,
   "text": "8, old skin kept: throat patch almost as photographed"
  },
  {
   "at": "2026-12-27T15:12:11+00:00",
   "who": "Company reviewer",
   "title": "Pilot fish",
   "ok": false,
   "text": "Shape 8, skin 7.5. Left: from the front an egg with eyes like stuck-on discs"
  },
  {
   "at": "2026-12-27T15:12:11+00:00",
   "who": "Company reviewer",
   "title": "Remora",
   "ok": false,
   "text": "Shape 7.5, skin 7.5. Left: pinched crease in the lips, jaw like a duck's bill"
  },
  {
   "at": "2026-12-27T15:22:35+00:00",
   "who": "Breath reviewer",
   "title": "Pilot whale",
   "ok": false,
   "text": "Blow 7.5, breath 8 (before 5 and 5.5). The blow came a third of a second late; earlier since"
  },
  {
   "at": "2026-12-27T15:22:35+00:00",
   "who": "Breath reviewer",
   "title": "Porpoise",
   "ok": false,
   "text": "Blow 7, breath 7.5 (before 6). Left: the back under the fin should show a little more"
  },
  {
   "at": "2026-12-27T15:22:35+00:00",
   "who": "Breath reviewer",
   "title": "Sperm whale",
   "ok": false,
   "text": "Blow 8, breath 7.5 (before 6.5). Left: flukes still travel a little far"
  },
  {
   "at": "2026-12-27T15:22:35+00:00",
   "who": "Breath reviewer",
   "title": "Fin whale",
   "ok": false,
   "text": "Blow 8, breath 7.5, last dive 7. Left: comes up a little steeply, last arch a little flat"
  },
  {
   "at": "2026-12-27T15:22:35+00:00",
   "who": "Breath reviewer",
   "title": "Humpback",
   "ok": false,
   "text": "Blow 7.5 (before 5), breath 7.5. Left: fin shows a little early after the blow"
  },
  {
   "at": "2026-12-27T15:22:35+00:00",
   "who": "Breath reviewer",
   "title": "Dolphin",
   "ok": false,
   "text": "Blow 6, breath 7.5. White balls beside the fin; cured since"
  },
  {
   "at": "2026-12-27T15:28:06+00:00",
   "who": "Fish and underwater photo expert",
   "title": "Bluefin tuna",
   "ok": false,
   "text": "Shape 7.5, skin 7 (before 6 and 5.5). Gill cover looked like a helmet, yellow finlets too dim at sea; both changed since"
  },
  {
   "at": "2026-12-27T15:28:06+00:00",
   "who": "Fish and underwater photo expert",
   "title": "Mackerel",
   "ok": false,
   "text": "Shape 6.5, skin 7.5 (before 5 and 5). Tail lobes too thin, fish in shade nearly black; both changed since"
  },
  {
   "at": "2026-12-27T15:38:14+00:00",
   "who": "Jellyfish and underwater photo expert",
   "title": "Compass jellyfish",
   "ok": false,
   "text": "Shape 7, skin 7 (before 5 and 4). Bell was silver grey instead of cream, changed since; root of the arms is a smooth sack"
  },
  {
   "at": "2026-12-27T15:38:14+00:00",
   "who": "Jellyfish and underwater photo expert",
   "title": "Mauve stinger",
   "ok": false,
   "text": "Shape 7.5, skin 7 (before 5.5 and 3). Warts stood in even rows, changed since; folded bands inside still thin"
  },
  {
   "at": "2026-12-27T15:52:17+00:00",
   "who": "Seabird and photo expert",
   "title": "Fulmar",
   "ok": false,
   "text": "Shape 6, skin 5 (before 5 and 4). Underwing pattern like a bar code, feathers like fish scales, wing too broad"
  },
  {
   "at": "2026-12-27T15:52:17+00:00",
   "who": "Seabird and photo expert",
   "title": "Great shearwater",
   "ok": false,
   "text": "Shape 6.5, skin 6 (before 4 and 3.5). Edges of the pattern too hard, white rump band too wide, tail like a paddle"
  },
  {
   "at": "2026-12-27T15:52:17+00:00",
   "who": "Seabird and photo expert",
   "title": "Storm petrel",
   "ok": false,
   "text": "Shape 6.5, skin 6 (before 4.5 and 4.5). White bar under the wing has a comb edge, rump and tail do not join"
  },
  {
   "at": "2026-12-27T16:10:05+00:00",
   "who": "Whale skin and photo expert",
   "title": "Humpback",
   "ok": false,
   "text": "Skin 7.5 (before 6.5), close to passing; far off in the sea it passes. The flat grey patch on the left neck has been changed since"
  },
  {
   "at": "2026-12-27T16:10:05+00:00",
   "who": "Whale skin and photo expert",
   "title": "Fin whale",
   "ok": false,
   "text": "Skin 7.5 (before 7). Pale swirls now break the dark shoulder. Still a little airbrushed, no small scars"
  },
  {
   "at": "2026-12-27T16:10:05+00:00",
   "who": "Whale skin and photo expert",
   "title": "Sperm whale",
   "ok": false,
   "text": "Skin 7.5 (before 6.5), far off in the sea it passes. Folds still a little even and stop abruptly behind the flipper"
  },
  {
   "at": "2026-12-27T16:19:16+00:00",
   "who": "Seabird, fish and jellyfish expert",
   "title": "Fulmar",
   "ok": false,
   "text": "Shape 6.5, skin 6 (before 6 and 4.5). Body like porcelain, tail too small"
  },
  {
   "at": "2026-12-27T16:19:16+00:00",
   "who": "Seabird, fish and jellyfish expert",
   "title": "Great shearwater",
   "ok": false,
   "text": "Shape 6.5, skin 6.5 (before 6 and 5). White collar too wide on the nape, tail short"
  },
  {
   "at": "2026-12-27T16:19:16+00:00",
   "who": "Seabird, fish and jellyfish expert",
   "title": "Storm petrel",
   "ok": false,
   "text": "Shape 6, skin 6; level with the version before. White rump too long, wings a little like paddles"
  },
  {
   "at": "2026-12-27T16:19:16+00:00",
   "who": "Seabird, fish and jellyfish expert",
   "title": "Mackerel",
   "ok": false,
   "text": "Shape 6.5, skin 6.5 (before 5.5 and 6 with this reviewer). Eye like a target, border between green and white too hard"
  },
  {
   "at": "2026-12-27T16:19:16+00:00",
   "who": "Seabird, fish and jellyfish expert",
   "title": "Mauve stinger",
   "ok": false,
   "text": "Shape 7, skin 6 (before 7 and 5). Warts too even and too red"
  },
  {
   "at": "2026-12-27T16:19:16+00:00",
   "who": "Seabird, fish and jellyfish expert",
   "title": "Compass jellyfish",
   "ok": false,
   "text": "Shape 7.5, skin 7 (before 7.5 and 6.5). Mouth arms like glass splinters"
  },
  {
   "at": "2026-12-27T16:19:16+00:00",
   "who": "Whale, fish and jellyfish expert",
   "title": "Bluefin tuna",
   "ok": false,
   "text": "Shape 7.5, skin 7.5. The version of before was better in all four pictures with a difference and is back on the bench"
  },
  {
   "at": "2026-12-27T16:19:16+00:00",
   "who": "Whale, fish and jellyfish expert",
   "title": "Humpback",
   "ok": false,
   "text": "Skin 7.5 (before 7): the smaller, streaked patch on the neck won all three pictures"
  },
  {
   "at": "2026-12-27T16:36:35+00:00",
   "who": "Fish and jellyfish expert",
   "title": "Mackerel",
   "ok": false,
   "text": "Shape 6.5, skin 6.5 (before 6 and 5 with this reviewer). Flank more porcelain than silver, tail lobes not joined; the tail has been changed since"
  },
  {
   "at": "2026-12-27T16:36:35+00:00",
   "who": "Fish and jellyfish expert",
   "title": "Mauve stinger",
   "ok": false,
   "text": "Shape 7, skin 7 (before 6.5 and 5). One flat pink, warts too pale; both changed since"
  },
  {
   "at": "2026-12-27T16:36:35+00:00",
   "who": "Fish and jellyfish expert",
   "title": "Compass jellyfish",
   "ok": false,
   "text": "Shape 6.5, skin 6.5 (before 6.5 and 6). Arms like blurred cloth; a torn edge and a darker middle line added since"
  },
  {
   "at": "2026-12-27T16:40:24+00:00",
   "who": "Seabird, fish and jellyfish expert, second look",
   "title": "Fulmar",
   "ok": false,
   "text": "Shape 6, skin 6.5 (before 5 and 5). Body too fat; made slimmer since"
  },
  {
   "at": "2026-12-27T16:40:24+00:00",
   "who": "Seabird, fish and jellyfish expert, second look",
   "title": "Great shearwater",
   "ok": false,
   "text": "Shape 6.5, skin 6.5 (before 5 and 5.5). Upper side a flat brown, pale feather fringes missing"
  },
  {
   "at": "2026-12-27T16:40:24+00:00",
   "who": "Seabird, fish and jellyfish expert, second look",
   "title": "Storm petrel",
   "ok": false,
   "text": "Shape 5.5, skin 6 (before 5 and 5). Too heavy, tail too short; both changed since"
  },
  {
   "at": "2026-12-27T16:40:24+00:00",
   "who": "Seabird, fish and jellyfish expert, second look",
   "title": "Mackerel",
   "ok": false,
   "text": "Shape 7, skin 6.5 (before 6.5 and 6.5). Tail fin without rays, flank matt"
  },
  {
   "at": "2026-12-27T16:40:24+00:00",
   "who": "Seabird, fish and jellyfish expert, second look",
   "title": "Mauve stinger",
   "ok": false,
   "text": "Shape 7, skin 7 (before 7 and 6.5). Warts look a little printed, arms milky in the sea"
  },
  {
   "at": "2026-12-27T16:40:24+00:00",
   "who": "Seabird, fish and jellyfish expert, second look",
   "title": "Compass jellyfish",
   "ok": false,
   "text": "Shape 7, skin 6.5 (before 6.5 and 6). Frills still flat strips with even teeth"
  },
  {
   "at": "2026-12-27T17:12:13+00:00",
   "who": "Blind comparison, blue shark, dolphin, porpoise",
   "title": "Blue shark",
   "ok": false,
   "text": "Shape 7, skin 7 (before 6 and 5.5). Blue to the tip of the snout, longer breast fins. The shine on the flank and the eye ring softened since, better again"
  },
  {
   "at": "2026-12-27T17:12:13+00:00",
   "who": "Blind comparison, blue shark, dolphin, porpoise",
   "title": "Dolphin",
   "ok": false,
   "text": "Shape 7.5, skin 7.5 (before 7.5 and 7). Yellow patch still a little like a sticker"
  },
  {
   "at": "2026-12-27T17:12:13+00:00",
   "who": "Blind comparison, blue shark, dolphin, porpoise",
   "title": "Porpoise",
   "ok": false,
   "text": "Shape 7, skin 7 (before 7 and 6.5). Belly under water one flat tone; forehead a little upright"
  },
  {
   "at": "2026-12-27T17:12:13+00:00",
   "who": "Breath reviewer, blind",
   "title": "Fin whale",
   "ok": false,
   "text": "New breath 5.5, the one before 7: back and fin vanished together. The one before is back"
  },
  {
   "at": "2026-12-27T17:12:13+00:00",
   "who": "Marks on the bench",
   "title": "Storm petrel",
   "ok": true,
   "text": "No red marks left: comes down to walk on the water without a snap"
  },
  {
   "at": "2026-12-27T17:24:49+00:00",
   "who": "Flight expert, film strips and numbers",
   "title": "Fulmar",
   "ok": false,
   "text": "Beat 6, glide 7, turn 7. Stroke too shallow (cured since)"
  },
  {
   "at": "2026-12-27T17:24:49+00:00",
   "who": "Flight expert, film strips and numbers",
   "title": "Great shearwater",
   "ok": false,
   "text": "Beat 6, glide 7, turn 7. Stroke too shallow (cured since)"
  },
  {
   "at": "2026-12-27T17:24:49+00:00",
   "who": "Flight expert, film strips and numbers",
   "title": "Storm petrel",
   "ok": false,
   "text": "Beat 6.5, turn 7, landing 7, walk 5. Wing too soft on the way down (cured since)"
  },
  {
   "at": "2026-12-27T17:24:49+00:00",
   "who": "Blind comparison, seabirds",
   "title": "Fulmar",
   "ok": false,
   "text": "Shape 6, skin 6: belly too blue, no neck"
  },
  {
   "at": "2026-12-27T17:24:49+00:00",
   "who": "Blind comparison, seabirds",
   "title": "Great shearwater",
   "ok": false,
   "text": "Shape 6.5, skin 7: scaled back is good; belly too blue"
  },
  {
   "at": "2026-12-27T17:24:49+00:00",
   "who": "Blind comparison, seabirds",
   "title": "Storm petrel",
   "ok": false,
   "text": "Shape 5, skin 6: head and neck one tube, tail too short"
  },
  {
   "at": "2026-12-27T17:58:28+00:00",
   "who": "Blind comparison, bodies of the seabirds",
   "title": "Fulmar",
   "ok": false,
   "text": "Shape 7, skin 7.5 (old body 5.5 and 6). Forehead a little upright"
  },
  {
   "at": "2026-12-27T17:58:28+00:00",
   "who": "Blind comparison, bodies of the seabirds",
   "title": "Great shearwater",
   "ok": false,
   "text": "Shape 7, skin 7.5 (old 5.5 and 5.5). White rump too broad from the side"
  },
  {
   "at": "2026-12-27T17:58:28+00:00",
   "who": "Blind comparison, bodies of the seabirds",
   "title": "Storm petrel",
   "ok": false,
   "text": "Shape 7.5, skin 7.5 (old 6 and 6.5). Wrist still a corner"
  },
  {
   "at": "2026-12-27T17:58:28+00:00",
   "who": "Blind comparison, mackerel and jellyfish",
   "title": "Mackerel",
   "ok": false,
   "text": "Shape 6.5, skin 6: tail fin too short, back glows in the sea. Smear on the flank taken out since"
  },
  {
   "at": "2026-12-27T17:58:28+00:00",
   "who": "Blind comparison, mackerel and jellyfish",
   "title": "Compass jellyfish",
   "ok": false,
   "text": "Shape 7, skin 7 (before 6.5 and 6). Ring on the crown was broken, round since"
  },
  {
   "at": "2026-12-27T17:58:28+00:00",
   "who": "Blind comparison, mackerel and jellyfish",
   "title": "Mauve stinger",
   "ok": false,
   "text": "Shape 7.5, skin 7 (before 7 and 5.5). Folds too loud, softer since"
  },
  {
   "at": "2026-12-27T17:58:28+00:00",
   "who": "Movement expert, film strips and numbers",
   "title": "Great white",
   "ok": false,
   "text": "Glide 7.5: loses speed a little fast"
  },
  {
   "at": "2026-12-27T17:58:28+00:00",
   "who": "Movement expert, film strips and numbers",
   "title": "Pilot fish",
   "ok": false,
   "text": "6: noses turn where they do not go (cured since)"
  },
  {
   "at": "2026-12-27T17:58:28+00:00",
   "who": "Movement expert, film strips and numbers",
   "title": "Fulmar",
   "ok": false,
   "text": "Beat 7"
  },
  {
   "at": "2026-12-27T17:58:28+00:00",
   "who": "Movement expert, film strips and numbers",
   "title": "Great shearwater",
   "ok": false,
   "text": "Beat 7"
  },
  {
   "at": "2026-12-27T17:58:28+00:00",
   "who": "Movement expert, film strips and numbers",
   "title": "Storm petrel",
   "ok": false,
   "text": "Beat 7.5, walk 5.5 (legs out of time, cured since)"
  },
  {
   "at": "2026-12-27T17:58:28+00:00",
   "who": "Breath reviewer, blind, three versions",
   "title": "Fin whale",
   "ok": false,
   "text": "The earlier breath won again, narrowly: 7 against 6.5 and 5.5. The new one rises better, but its fin shows too early"
  },
  {
   "at": "2026-12-27T18:02:33+00:00",
   "who": "Blind comparison, second look at the mackerel",
   "title": "Mackerel",
   "ok": false,
   "text": "Shape 7.5, skin 7 (before 7 and 6). Under water back too bright, flank too blue: changed since"
  },
  {
   "at": "2026-12-27T18:32:07+00:00",
   "who": "Blind comparison, three sharks close up",
   "title": "Great white",
   "ok": false,
   "text": "Shape 7.5, skin 7.5 (before 6.5). Fins too bare, border to the white too torn: both changed since"
  },
  {
   "at": "2026-12-27T18:32:07+00:00",
   "who": "Blind comparison, three sharks close up",
   "title": "Scalloped hammerhead",
   "ok": false,
   "text": "Shape 7, skin 7: the old skin stays, larger eye taken. Fins look set on"
  },
  {
   "at": "2026-12-27T18:32:07+00:00",
   "who": "Blind comparison, three sharks close up",
   "title": "Smooth hammerhead",
   "ok": false,
   "text": "Shape 7.5, skin 7: the old skin stays, longer fins taken. Fins look set on"
  },
  {
   "at": "2026-12-27T19:09:45+00:00",
   "who": "Movement review from film strips",
   "title": "Great white",
   "ok": true,
   "text": "Glide 8 of 10: nothing wrong at first glance"
  },
  {
   "at": "2026-12-27T19:09:45+00:00",
   "who": "Movement review from film strips",
   "title": "Pilot fish",
   "ok": false,
   "text": "7 and 6.5: one stood glued to the fin beside it. Changed since"
  },
  {
   "at": "2026-12-27T19:09:45+00:00",
   "who": "Movement review from film strips",
   "title": "Remora",
   "ok": false,
   "text": "7.5 swimming freely: the head swings a little too much"
  },
  {
   "at": "2026-12-27T19:09:45+00:00",
   "who": "Movement review from film strips",
   "title": "Storm petrel",
   "ok": false,
   "text": "Walk 6: tail in the water, no foot lifted. Changed since"
  },
  {
   "at": "2026-12-27T19:09:45+00:00",
   "who": "Movement review from film strips",
   "title": "Humpback",
   "ok": false,
   "text": "Slow climb 6, turn 7: the flippers row, the body is stiff in the turn. Changed since"
  },
  {
   "at": "2026-12-27T19:14:49+00:00",
   "who": "You",
   "title": "Remora",
   "ok": false,
   "text": "Blocky and inorganic"
  },
  {
   "at": "2026-12-27T19:24:43+00:00",
   "who": "Blind comparison, skin",
   "title": "Humpback",
   "ok": false,
   "text": "New skin better in all 14 pictures, 7 against 5. White flecks too bright, back fin bare, ochre patch and white fields hard-edged"
  },
  {
   "at": "2026-12-27T19:24:43+00:00",
   "who": "Blind comparison, movement",
   "title": "Humpback",
   "ok": false,
   "text": "Better than before: slow climb 6 against 5, turn 6.5 against 6. Flippers still followed the beat, front half rocked"
  },
  {
   "at": "2026-12-27T19:24:43+00:00",
   "who": "Blind comparison, movement",
   "title": "Pilot fish",
   "ok": false,
   "text": "Slightly better, 6.5 against 6, not certain. One crosses over the shark's snout"
  },
  {
   "at": "2026-12-27T19:24:43+00:00",
   "who": "Blind comparison, movement",
   "title": "Storm petrel",
   "ok": false,
   "text": "Clearly better, 6.5 against 4. Legs still like straight scissors, no bend at the ankle"
  },
  {
   "at": "2026-12-27T19:29:16+00:00",
   "who": "Reviewer: does it look alive?",
   "title": "Sperm whale",
   "ok": false,
   "text": "6 out of 10 close up. Lower jaw like a peeled strip, eye like a pin-prick"
  },
  {
   "at": "2026-12-27T19:29:16+00:00",
   "who": "Reviewer: does it look alive?",
   "title": "Great white",
   "ok": false,
   "text": "5.5 out of 10 close up. White and grey meet like torn paper, mouth without flesh"
  },
  {
   "at": "2026-12-27T19:29:16+00:00",
   "who": "Reviewer: does it look alive?",
   "title": "Dolphin",
   "ok": false,
   "text": "5.5 out of 10 close up. Beak too short and round, dead eye"
  },
  {
   "at": "2026-12-27T19:29:16+00:00",
   "who": "Reviewer: does it look alive?",
   "title": "Porpoise",
   "ok": false,
   "text": "5 out of 10 close up. Looks out of focus, head like an egg"
  },
  {
   "at": "2026-12-27T19:29:16+00:00",
   "who": "Reviewer: does it look alive?",
   "title": "Pilot whale",
   "ok": false,
   "text": "5 out of 10 close up. No lips, eye hardly to be found"
  },
  {
   "at": "2026-12-27T19:29:16+00:00",
   "who": "Reviewer: does it look alive?",
   "title": "Blue shark",
   "ok": false,
   "text": "5 out of 10 close up. Eye like a button"
  },
  {
   "at": "2026-12-27T19:29:16+00:00",
   "who": "Reviewer: does it look alive?",
   "title": "Fin whale",
   "ok": false,
   "text": "4.5 out of 10 close up. Step on the head, square eye"
  },
  {
   "at": "2026-12-27T19:29:16+00:00",
   "who": "Reviewer: does it look alive?",
   "title": "Smooth hammerhead",
   "ok": false,
   "text": "4 out of 10 close up. Hammer thick as clay, no nostril"
  },
  {
   "at": "2026-12-27T19:29:16+00:00",
   "who": "Reviewer: does it look alive?",
   "title": "Mackerel",
   "ok": false,
   "text": "4 out of 10 close up. Face without bones"
  },
  {
   "at": "2026-12-27T19:29:16+00:00",
   "who": "Reviewer: does it look alive?",
   "title": "Bluefin tuna",
   "ok": false,
   "text": "3.5 out of 10 close up. Jaw and gill cover drawn like ink lines"
  },
  {
   "at": "2026-12-27T19:29:16+00:00",
   "who": "Reviewer: does it look alive?",
   "title": "Pilot fish",
   "ok": false,
   "text": "3 out of 10 close up. Snout nearly twice too long, mouth too low"
  },
  {
   "at": "2026-12-27T19:51:29+00:00",
   "who": "Blind comparison",
   "title": "Remora",
   "ok": false,
   "text": "New one better in 11 of 12. Correct 7 against 5.5, alive 6 against 3.5. Eye too small, disc black when riding, cheek dented, fin edges ragged"
  },
  {
   "at": "2026-12-27T19:51:29+00:00",
   "who": "Blind comparison, skin 2",
   "title": "Humpback",
   "ok": false,
   "text": "Better in 12 of 14, 7 against 6, alive 6 against 5. White on the flipper too flat, body like marble, black of the flukes empty, knobs striped"
  },
  {
   "at": "2026-12-27T19:54:02+00:00",
   "who": "Blind comparison 2",
   "title": "Remora",
   "ok": false,
   "text": "Cures better in 8 of 9: correct 7, alive 5.5. Plates of the disc like leaves, skin a little matt"
  },
  {
   "at": "2026-12-27T20:11:23+00:00",
   "who": "You",
   "title": "Remora",
   "ok": true,
   "text": "Looks much better"
  },
  {
   "at": "2026-12-27T20:18:30+00:00",
   "who": "Fish photographer, blind",
   "title": "Pilot fish",
   "ok": true,
   "text": "New better in 11 of 11 pictures. Correct 7 (before 5.5), alive close up 6 (before 3). Still to do: softer gill edges, smoother face, higher back fin, eye without dots"
  },
  {
   "at": "2026-12-27T20:24:41+00:00",
   "who": "Fish photographer, blind",
   "title": "Pilot fish",
   "ok": true,
   "text": "Corrected version better in 9 of 10 pictures. Correct 7, alive close up 6. Left: eye a little like glass, tail tips cut square, breast fin with a hard root"
  },
  {
   "at": "2026-12-27T20:24:41+00:00",
   "who": "Shark biologist, blind",
   "title": "Great white",
   "ok": false,
   "text": "New face better in 7 of 10 pictures, worse in 2, level in 1, but only 5.5 for correct and 4.5 for alive: a better finish on the same mouth. Lower teeth like thorns, mouth hollow, upper lip cut with a knife, too wide from ahead"
  },
  {
   "at": "2026-12-27T20:49:49+00:00",
   "who": "Fish photographer, blind",
   "title": "Bluefin tuna",
   "ok": true,
   "text": "New better in 9 of 10 pictures, one level. Correct 6.5 (before 5.5), alive close up 5 (before 3). Left: streaks too strong, border with steps, gill edge zigzags"
  },
  {
   "at": "2026-12-27T20:49:49+00:00",
   "who": "Fish photographer, blind",
   "title": "Mackerel",
   "ok": false,
   "text": "New better in all 9 near pictures, worse in both shoal pictures: the nearest fish look like another species. Correct 6 (before 5.5), alive 5 (before 3.5)"
  },
  {
   "at": "2026-12-27T21:00:13+00:00",
   "who": "Shark biologist, blind",
   "title": "Great white",
   "ok": false,
   "text": "Second mouth round worse in 7 of 10 pictures: from the side the arch of the mouth became a slit and the snout a grey cap. Better in three: eye that rolls back at the bite, eye close up, gills. Old 5.5 correct, 4 alive; new 4 and 3.5"
  },
  {
   "at": "2026-12-27T21:01:53+00:00",
   "who": "Humpback expert, blind",
   "title": "Humpback",
   "ok": true,
   "text": "Skin: new better in 13 of 14 pictures, one level. 7 at first glance (before 6), alive close up 6.5 (before 5). Left: change from mottled front to plain rear too sudden, a smeared pale patch, knobs like beads, scars on the flukes like pins"
  },
  {
   "at": "2026-12-27T21:25:19+00:00",
   "who": "Fish expert, blind",
   "title": "Bluefin tuna",
   "ok": true,
   "text": "Detailed head better in 10 of 10 pictures. 6 correct, 4.5 alive (before 5 and 2.5). Left: breast fin like a black board, skin more painted cloud than metal, stepped gill edge, eye ring too regular"
  },
  {
   "at": "2026-12-27T21:25:19+00:00",
   "who": "Fish expert, blind",
   "title": "Mackerel",
   "ok": true,
   "text": "Detailed head better in 11 of 11 pictures, shoal included. 6 correct, 4.5 alive (before 5 and 3). Left: dull strip along the belly, eye like a cogwheel, white jaw plate, flat green back"
  },
  {
   "at": "2026-12-27T21:25:19+00:00",
   "who": "Humpback expert, blind",
   "title": "Humpback",
   "ok": true,
   "text": "Last skin round better in 13 of 14 pictures, one level. This reviewer was stricter: 7 at first glance, 5.5 alive (the version before 6 and 4.5). Left: flank a little too even, white fields with hard edges, scars alike"
  },
  {
   "at": "2026-12-27T21:38:23+00:00",
   "who": "Shark biologist, blind",
   "title": "Great white",
   "ok": true,
   "text": "Head shaped over photographs better in 10 of 10 pictures. 6 correct, 4.5 alive (before 4.5 and 3.5). Left: teeth look set on, no crease behind the corner of the mouth, snout like a knob from ahead, border of grey and white too even, blank throat"
  },
  {
   "at": "2026-12-27T21:54:15+00:00",
   "who": "Fish expert, blind",
   "title": "Bluefin tuna",
   "ok": true,
   "text": "Third round better in 8 of 10 pictures, one level, one lost (the far school: fins like grey paddles; darkened afterwards, not reviewed again). 7 correct, 5.5 alive (before 6 and 4). Left: skin matt instead of metal, black hairlines round jaw and gill cover, even ring round the eye"
  },
  {
   "at": "2026-12-27T21:54:15+00:00",
   "who": "Fish expert, blind",
   "title": "Mackerel",
   "ok": true,
   "text": "Third round better in all 11 pictures, shoal included. 6.5 correct, 5 alive (before 6 and 3.5). Left: eye like a button, skin airbrushed, bars too even, breast fin too black"
  },
  {
   "at": "2026-12-27T22:11:13+00:00",
   "who": "Pilot whale expert, blind",
   "title": "Pilot whale",
   "ok": true,
   "text": "New head better in 11 of 11 pictures. 6 correct, 4 alive (before 4 and 2.5). Still a vinyl model up close: skin with one-way streaks, shine like stickers, lips like piping, jaw too blunt from below, throat patch flat"
  },
  {
   "at": "2026-12-27T22:14:49+00:00",
   "who": "Humpback cameraperson, blind",
   "title": "Humpback",
   "ok": true,
   "text": "Calmer flippers better in 2 of 3 strips, 1 level. 6 of 10 against 5, slow cruise 7 for both; the tail beat looks right. Judged from stills, so quick jerks were not covered. Left: flippers sweep too far and in step, head nods a little too much"
  },
  {
   "at": "2026-12-27T22:31:06+00:00",
   "who": "Second humpback cameraperson, blind",
   "title": "Humpback",
   "ok": true,
   "text": "Slower flippers better in 3 of 4 strips, 1 level, by a little (1 to 1.5 of 3). 6 of 10 against 5. Left: near flipper still sweeps a bit like a stroke, both move within one tail beat; the tail bends rather suddenly behind the back fin. Its advice to cut the tail swing was not taken: the swing is at the low end of what was measured on living whales"
  },
  {
   "at": "2026-12-27T22:45:56+00:00",
   "who": "Shark biologist, blind",
   "title": "Great white",
   "ok": false,
   "text": "First try: better in 9 of 12 pictures, but worse in both bites: gum too dark, too heavy. 5 correct, 4 alive against 4.5 and 3. Not installed"
  },
  {
   "at": "2026-12-27T22:45:56+00:00",
   "who": "Second shark biologist, blind",
   "title": "Great white",
   "ok": true,
   "text": "With paler gum and shorter teeth: better in 10 of 12, both bites among them; worse in both under-water pictures, where the gum shone like metal (calmed since, not yet reviewed). 5.5 correct, 4 alive against 5 and 3.5. Left: too much bare gum under the outer teeth, a black hole for a mouth, teeth thin edge-on, upper lip a clean cut"
  },
  {
   "at": "2026-12-27T22:48:14+00:00",
   "who": "Rorqual expert, blind",
   "title": "Fin whale",
   "ok": true,
   "text": "New head better in 11 of 11 pictures. 5.5 correct, 4 alive against 4 and 3. Left: eye about 1.4 times too big in a drilled hole; from above the head is an arrowhead (0.59 of its length wide at the corner of the mouth, photograph 0.46); pale streaks combed into fingers; ridge a hairline; chin bald"
  },
  {
   "at": "2026-12-27T23:01:12+00:00",
   "who": "Pilot whale expert, blind",
   "title": "Pilot whale",
   "ok": false,
   "text": "Second round worse in 9 of 11 pictures (6 correct, 3.5 alive against 6.5 and 4): mouth a slot without lips, pale dots like dust, the sheet of water like a torn sticker. Better only in the eye's glint and the throat patch"
  },
  {
   "at": "2026-12-27T23:10:30+00:00",
   "who": "Pilot whale expert, blind",
   "title": "Pilot whale",
   "ok": true,
   "text": "Joined version better in 7 of 11, 1 level: 6 correct, 4.5 alive against 6 and 4, a narrow win. Left: cheek and chin empty close up, forehead too dry, water hangs in upright drips, throat patch flat with a toothed edge, mouth an even black cut, straight pieces in the outline from ahead"
  },
  {
   "at": "2026-12-27T23:13:03+00:00",
   "who": "Shark biologist, blind",
   "title": "Scalloped hammerhead",
   "ok": true,
   "text": "Thin hammer better in every picture (14 of 14 for both kinds): 6 correct, 4.5 alive against 4.5 and 3.5. Left: eye in a swollen knob, no glint; lower jaw like a puppet's from ahead; hind corner white below where it should be dusky; nostril a black tab; underside flat and empty"
  },
  {
   "at": "2026-12-27T23:13:03+00:00",
   "who": "Shark biologist, blind",
   "title": "Smooth hammerhead",
   "ok": true,
   "text": "Thin hammer better in every picture (14 of 14 for both kinds): 6 correct, 4 alive against 4.5 and 3.5; eye, mouth and thickness judged from knowledge, no near photograph of a living one. Left: eye in a swollen knob, no glint; lower jaw like a puppet's from ahead; hind corner white below where it should be dusky; nostril a black tab; underside flat and empty"
  },
  {
   "at": "2026-12-27T23:27:46+00:00",
   "who": "Rorqual expert, blind",
   "title": "Fin whale",
   "ok": true,
   "text": "Second round better in 11 of 11: 6.5 correct, 4.5 alive against 5 and 3. Left: blowholes without a raised mound; the pale patch a round puff instead of a sweep with a sharp dark edge; skin blurred close up; grooves like pencil lines; eye too neat"
  },
  {
   "at": "2026-12-28T00:26:53+00:00",
   "who": "Fourth outside reviewer, unlabelled",
   "title": "Sperm whale",
   "ok": false,
   "text": "New head better in 7 of 7: 6 for correct, 5 for alive (old 4 and 3). Left: white lip looks like torn paper and is missing on the lower jaw, jaw ends in a blade, ripples like cloth"
  },
  {
   "at": "2026-12-28T00:26:53+00:00",
   "who": "Fourth outside reviewer, unlabelled",
   "title": "Scalloped hammerhead",
   "ok": false,
   "text": "Second round better in 4 of 4: 6 and 5 (before 5 and 4). Left: eye like a button, teeth an even comb, underside too dark"
  },
  {
   "at": "2026-12-28T00:26:53+00:00",
   "who": "Fourth outside reviewer, unlabelled",
   "title": "Smooth hammerhead",
   "ok": false,
   "text": "Second round better in 4 of 4: 6 and 4.5 (before 4 and 3.5). Left: pale painted comma by the eye, lumpy wing tip"
  },
  {
   "at": "2026-12-28T00:26:53+00:00",
   "who": "Fourth outside reviewer, unlabelled",
   "title": "Common dolphin",
   "ok": false,
   "text": "New head better in 7 of 7: 6.5 and 5 (old 5 and 4). Left: frayed colour borders, flipper stripe too hard, mouth slot three times too wide, one even matt skin"
  },
  {
   "at": "2026-12-28T13:01:16+00:00",
   "who": "Movement, unlabelled",
   "title": "Humpback whale",
   "ok": true,
   "text": "In the open sea, on the skeleton: the ordinary breath beats the old one in calm and moderate sea, 5.5 to 4 and 5.5 to 3.5"
  },
  {
   "at": "2026-12-28T13:01:16+00:00",
   "who": "Movement, unlabelled",
   "title": "Humpback whale",
   "ok": false,
   "text": "In the open sea, on the skeleton: leap like a stiff log, 4.5 to 6; tail dive flat, 2 to 6. The old movement stays until these win"
  },
  {
   "at": "2026-12-28T14:59:04+00:00",
   "who": "Independent movement reviewer",
   "title": "Humpback in the sea",
   "ok": true,
   "text": "Skeleton against old movement, unlabelled: better in all six. Breath 6 to 4 and 5.5 to 4, leap 6 to 4 and 6 to 3, tail dive 5.5 to 3.5 and 5 to 4. Not yet true to life: body too stiff in the leap, flukes up only briefly, blow far too weak, foam too solid"
  }
 ]
};
