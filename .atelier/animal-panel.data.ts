// The judging panel's state. `passed` counts reviewers: 1 biologist, 2 camera operator, 3 effects supervisor.
// state: todo, doing, judging, back (sent back), done. Marks are the camera operator's, before the pass began.
export const data = {
 "title": "Animal judging panel",
 "updated": "2026-12-26T14:09:13+00:00",
 "reviewers": [
  {
   "n": 1,
   "name": "Biologist",
   "asks": "Is it the right animal? Proportions, markings, how it swims and breathes, against photographs and measurements.",
   "now": "Passed the pilot whale's shape, and its skin in air. Next: its skin under water, and the seabirds."
  },
  {
   "n": 2,
   "name": "Camera operator",
   "asks": "Would this shot be kept? Weight, timing, and how body, water and light belong together.",
   "now": "Gave every animal its opening marks. Waits for the first one to pass the biologist."
  },
  {
   "n": 3,
   "name": "Effects supervisor",
   "asks": "A blind test: our pictures mixed with real photographs. Which are ours, and what gives them away?",
   "now": "Has not started."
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
   "imgNote": "third version, 26 Dec",
   "now": "Two small repairs, then light on skin under water",
   "parts": {
    "shape": {
     "passed": 1,
     "state": "doing",
     "left": [
      "Repair: the lip has nearly vanished from the side; half of it comes back, with a notch under the melon"
     ],
     "good": "body, melon, fin, front of the head, calf"
    },
    "skin": {
     "passed": 0,
     "state": "doing",
     "left": [
      "In air: passed, but for a pale line like a glued joint along the foot of the fin",
      "Under water: pale and lit from within; still to be judged"
     ],
     "good": "neutral colour, broken highlight, mottling, drops"
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Goes by as if on a rail: hardly rolls, hardly turns"
     ],
     "good": "tail beat"
    },
    "surface": {
     "passed": 0,
     "state": "doing",
     "left": [
      "A small saddle is left at the neck when the head lifts",
      "Its blow is a dense, tall fog; should be low, bushy and gone in a second or two"
     ],
     "good": "the back rolling over"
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
   "now": "Coming up and going down",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Flukes are flat planks on a round post",
      "Knobs on the head hardly show at the surface"
     ],
     "good": "body and flippers under water, the best large animal so far"
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Black gloss; should be slate grey, satin, scratched",
      "No white water where the body parts the sea"
     ],
     "good": "takes the light shafts well"
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Every turn at the tightest circle",
      "Keeps up with a fast boat for minutes"
     ],
     "good": "tail and flippers"
    },
    "surface": {
     "passed": 0,
     "state": "doing",
     "left": [
      "A plank on a seesaw: head, back and fin out together",
      "Flukes come up without a bow in the tail stock"
     ]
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
   "now": "Coming up and going down",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Blowhole and the forward, left slant of the blow cannot be made out"
     ],
     "good": "unmistakable above and below"
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Wrinkles look like bark; should be long shallow folds",
      "Too black; should be dark grey-brown and matt"
     ]
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Works too hard for its speed",
      "Never turns or rolls"
     ]
    },
    "surface": {
     "passed": 0,
     "state": "doing",
     "left": [
      "Bobs; should lie like a log, blow for minutes, then arch and lift its flukes"
     ]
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
   "now": "Coming up and going down",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "White right jaw and chevrons cannot be made out"
     ],
     "good": "long, slim, small fin far back"
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Black; should be brownish grey satin",
      "No white water along the body"
     ]
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Glides too short for its size",
      "Two animals come too close to each other"
     ]
    },
    "surface": {
     "passed": 0,
     "state": "doing",
     "left": [
      "Back is short and humped; should be very long, flat and slide by for seconds"
     ]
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
   "now": "Next, once the light on skin is right",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Beak is a short black peg",
      "Fins have no thickness",
      "Eye is a dot"
     ],
     "good": "proportions, fin, arc in the leap"
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Seen through the surface it is a flat mint-green cut-out",
      "Pattern too black and too sharp",
      "Lumps in rows, like rivets"
     ]
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Turns flat; should bank 30 to 60 degrees",
      "Too few pauses in the beat"
     ],
     "good": "riding the bow, keeping in pairs"
    },
    "surface": {
     "passed": 0,
     "state": "todo",
     "left": [
      "No fan of spray from the head",
      "Sinks level instead of diving"
     ],
     "good": "quick low roll"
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
   "now": "Waiting",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Flipper and its dark stripe cannot be made out"
     ],
     "good": "reads as a porpoise at once"
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Too even; needs a paler, streaked flank",
      "Fades to nothing seen through the water"
     ]
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Turns flat and never rolls",
      "Races a moving boat without a pause; should leave"
     ]
    },
    "surface": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Head and whole back come out together"
     ],
     "good": "short forward roll, no splash"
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
   "now": "Turning and fins",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Breast fins are short paddles; should be long sabres",
      "Eye too small"
     ],
     "good": "long slim body, long tail"
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Fins and belly glow",
      "No moving light on the back"
     ],
     "good": "the blue"
    },
    "move": {
     "passed": 0,
     "state": "doing",
     "left": [
      "Breast fins stand still",
      "Every turn at the tightest circle"
     ],
     "good": "tail beat"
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
   "now": "Turning and fins",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Gill slits like a bar code",
      "Breast fins too small",
      "Mouth hardly there"
     ],
     "good": "girth, snout, tail"
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "No moving light on the back",
      "Line between grey and white looks stitched",
      "No scars"
     ]
    },
    "move": {
     "passed": 0,
     "state": "doing",
     "left": [
      "Always the same circle",
      "Fins never trim"
     ],
     "good": "speed and beat"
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
   "now": "Head swing",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Notch in the front of the head does not show"
     ],
     "good": "fin, head, long tail"
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Glows pale mint from below; should be a dark shape",
      "Bronze of the back missing"
     ]
    },
    "move": {
     "passed": 0,
     "state": "doing",
     "left": [
      "Head swings out of step with the tail and twice too wide"
     ],
     "good": "the school keeps together"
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
   "now": "Head swing, turning, fins",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Cannot be told from the scalloped one"
     ],
     "good": "fin, head, long tail"
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Glows from below",
      "Bronze of the back missing"
     ]
    },
    "move": {
     "passed": 0,
     "state": "doing",
     "left": [
      "Head swings out of step with the tail",
      "Always the same circle",
      "Fins stand still"
     ]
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
   "now": "Circling beside the boat",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Eye far too small, no mouth line",
      "Finlets too large and too bright"
     ],
     "good": "the best fish: shoulders, fins, tail"
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Needs a mirror flank and bands of light"
     ]
    },
    "move": {
     "passed": 0,
     "state": "doing",
     "left": [
      "Circles without end beside a stopped boat, lying on its side",
      "Head does not answer the tail"
     ],
     "good": "tail beat"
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
   "now": "Swimming measured and nearly right; waits for the silver",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Fins stand up like teeth; should be folded away",
      "A little too deep in the belly"
     ],
     "good": "outline"
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "No silver: flank should be a mirror and flash when the fish rolls",
      "All alike"
     ],
     "good": "stripes, blue-green back"
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Tilt more when the shoal turns",
      "Still to be seen in pictures"
     ],
     "good": "everything else"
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
   "now": "Arms",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Arms are beaded threads; should be thick frilled ribbons"
     ],
     "good": "tentacles, warts"
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Should be see-through, with a bright rim"
     ],
     "good": "colour"
    },
    "move": {
     "passed": 0,
     "state": "doing",
     "left": [
      "Arms are straight sticks; the pulse should run down them"
     ],
     "good": "the pulse"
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
   "now": "Arms",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Arms look like a fish skeleton; should be soft ruffled curtains"
     ],
     "good": "outline of the bell"
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "An opaque teal ball; should be a clear, milky cream dome with brown V marks"
     ]
    },
    "move": {
     "passed": 0,
     "state": "doing",
     "left": [
      "Arms move as one stiff piece"
     ],
     "good": "the pulse"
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
   "now": "First of the three new birds",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "doing",
     "left": [
      "A capsule with a wing stuck through it: no neck, no shoulder, no hooked bill"
     ],
     "good": "length to span"
    },
    "skin": {
     "passed": 0,
     "state": "doing",
     "left": [
      "Flat bands instead of feathers",
      "No light through the spread hand"
     ]
    },
    "move": {
     "passed": 0,
     "state": "doing",
     "left": [
      "A model aeroplane on a wire: never trims, and the head banks with the body"
     ]
    }
   }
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
   "now": "After the fulmar",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Body is a stick; should be a stout cigar"
     ]
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Plain dark; should be brown and scaly with cap and collar"
     ]
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Does not work along the wave troughs"
     ],
     "good": "the long banked turn"
    }
   }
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
   "now": "After the shearwater",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Wings like a swift's; should be short and round",
      "Legs missing"
     ]
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": [
      "White bar is on the wrong side of the wing",
      "Too black"
     ]
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": [
      "Never hangs and patters on the water"
     ],
     "good": "fluttering beat"
    }
   }
  },
  {
   "id": "remora",
   "name": "Remora",
   "group": 4,
   "now": "New, last in the pass. Rides on whales and sharks",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "To be built"
     ]
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": []
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": []
    }
   }
  },
  {
   "id": "pilot-fish",
   "name": "Pilot fish",
   "group": 4,
   "now": "New, last in the pass. Swims with sharks",
   "parts": {
    "shape": {
     "passed": 0,
     "state": "todo",
     "left": [
      "To be built"
     ]
    },
    "skin": {
     "passed": 0,
     "state": "todo",
     "left": []
    },
    "move": {
     "passed": 0,
     "state": "todo",
     "left": []
    }
   }
  }
 ],
 "shared": [
  {
   "title": "Dark regular stripes at flat angles, on all animals",
   "state": "done",
   "note": "one fault in the shading; corrected, not yet in the preview"
  },
  {
   "title": "Pale parts glow; no moving light on backs",
   "state": "todo",
   "note": "one change for all, after the pilot whale"
  },
  {
   "title": "No white water where a body parts the sea",
   "state": "todo"
  },
  {
   "title": "Fins and flukes without thickness",
   "state": "todo"
  },
  {
   "title": "Animals of a kind swim at one speed and fall into step beside a moving boat",
   "state": "doing"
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
  }
 ]
};
