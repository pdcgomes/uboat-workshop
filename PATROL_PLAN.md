# From workshop to patrol: a plan

Status: a proposal, nothing built. 25 December 2026.

## 1. The idea in one paragraph

You command one boat on one patrol. You get orders, choose what to load, leave harbour and cross the ocean in minutes instead of weeks. Then a smudge of smoke or a faint beat of propellers stops the clock. You find out what it is, decide whether to attack, get into position, fire, and then the hunters come for you. If you get home, a chart shows what everyone really did, including everything you never saw. The boat you command is the one already built here: the same engines, batteries, hydrophones, tubes and rooms, now with a job to do.

## 2. What we already have, and what is missing

| Already in the app | Missing |
|---|---|
| Four boats with real dimensions, speeds and ranges; the IXC/40 fitted out room by room | **Steering.** The boat runs dead straight; the sea only moves past it lengthwise |
| Diving, engine telegraph, battery, trim basics | Fuel, air, compressed air, noise and damage as real budgets |
| A hydrophone array that computes what it hears | Real ships for it to hear |
| Periscope attack with lead angle; three torpedo types | Torpedoes and targets sharing one sea with the boat |
| Radar, warning receivers, Enigma and radio as working exhibits | A reason to use them: signals, bearings, warnings |
| Sea up to a storm, day to night, clouds, spray, sea life | Other ships, aircraft, explosions, fires, their wakes |
| Data on 1,153 boats and 73 pieces of equipment | A world: chart, dates, convoys, weather, enemy units |

**The largest technical job is turning.** Waves, wake, hull foam, reflections and spray all assume a straight course. Letting the boat turn through a fixed wave field, with a wake that curves behind it, touches almost every water file. It has to come first, because nothing else in this plan works without it.

## 3. How a patrol would play

1. **Orders.** A date, a patrol area, a boat. You choose the torpedo mix.
2. **Crossing.** You draw a course on the chart and speed up time. Weather, fuel, aircraft and radio signals decide what happens on the way.
3. **Search.** Smoke by day, shadows by night, hydrophones below. A boat on the surface sees far; a boat below hears farther. That trade-off is the heart of the game.
4. **Contact.** Work out course, speed and range from a few bearings. Shadow it, report it, or run ahead on the surface to lie in wait.
5. **Attack.** Submerged by day with the periscope, or on the surface at night. Range, speed and angle on the bow feed the calculator that already exists here.
6. **Hunted.** Section 5.
7. **Home, or not.** Damage, fuel and the remaining torpedoes decide when to turn back.
8. **The true chart.** The whole patrol replayed from above with every ship's real track, what each side knew and when. This is where you learn the most, and few games do it.

**You are the commander, not every man aboard.** You give orders and the crew carries them out: "periscope depth", "silent running", "tubes one and two ready". Whenever you like, you walk to a station and do it yourself: listen at the hydrophone, aim, run the diesels, decode a signal. Every exhibit in the workshop becomes something with consequences.

**What taking over a station means** (decided: commander, any station can be taken over):

- Every station has a crewman who does the job properly by himself. The game is complete without ever leaving the commander's place.
- You take over with one tap and hand back with one tap. The crewman carries on from exactly where you left things.
- While you are at a station, the rest of the crew keeps to your last orders and calls out what matters. Time does not stop.
- Crewmen are good but not perfect: they report with a margin of error, get tired and make mistakes under stress. A practised player can do better at one station, but only at one at a time. That makes taking over a real choice, not a chore or a cheat.
- Inside, the rule is simple: crew and player work the same controls. The simulation does not know who is turning the handwheel, so every station needs building only once.

## 4. Speeding up time

| Situation | Time factor | Example |
|---|---|---|
| Crossing | up to 2048x | 1,500 nautical miles at 10 knots: 150 hours in about 4½ minutes |
| Patrol area | up to 512x | a day in about 3 minutes |
| Contact in reach | up to 32x | running ahead of a convoy for hours |
| Attack or hunted | 1x, up to 8x while waiting | the long, quiet minutes stay long, but not boring |

- **Time drops by itself** when something matters: a sighting, a sound, an aircraft, a radio signal, a fault.
- **Speeding up must never change your luck.** Players of older simulators still argue over whether time compression alters detection. Here every chance is worked out per minute of ship's time, so a quiet hour carries the same risk at 1x and at 2048x. This can be tested automatically.
- The crossing shows the chart with a live view of the boat, so you see weather, dusk and dawn race by.

## 5. Detection and evasion: the centre of the simulation

**One rule for both sides: nobody knows what their sensors did not tell them.** An escort acts on its own picture of where you are, with errors, and that picture goes stale. No hidden cheating. That is also what makes the true chart at the end fair and interesting.

| They find you by | You reduce it by |
|---|---|
| Eyes: silhouette, bow wave, periscope feather, moonlight | Low speed, end-on approach, dark side of the horizon, short periscope looks |
| Radar on ships and aircraft (grows stronger through the war) | Diving in time, warning receivers, staying down by day |
| Hydrophones: your propellers, pumps, dropped tools | Silent speed, pumps off, no repairs |
| ASDIC, the sonar beam | Showing bow or stern, depth, layers of colder water, turning inside the moment they lose contact |
| Direction-finding on your radio | Reporting less, and shorter |
| Torpedo tracks and burning ships | Electric torpedoes, leaving at once |

**A hunt, minute by minute:** the pings get shorter, the escort speeds up, and right before the attack it runs over you and loses contact. The charges need time to sink. In those seconds you turn, change depth or speed. Then the noise of the explosions hides you both. Repeat for hours, while the battery drains and the air goes bad.

**Damage** (its own milestone, "Destruction" in [`ROADMAP.md`](ROADMAP.md)) uses the compartments that already exist in the cutaway: leaks by depth, a heavy stern, broken gauges, failing light, chlorine from the battery, a jammed plane. Repairs make noise. You see it in the rooms already built.

**Escorts** move between clear states: keep station, investigate, hunt, attack, search, give up and return to the convoy. Their skill and equipment depend on the year.

## 6. How it would work inside

1. **A simulation without pictures.** Boat, ships, sensors, weapons, weather and orders run on their own; the 3D view only shows the result. It can then be tested without graphics: thousands of hunts overnight.
2. **Three rings around you.**

| Ring | Who is in it | Detail |
|---|---|---|
| Ocean | convoys, aircraft patrols, weather | simple tracks on a chart, one step a minute |
| Contact, about 40 km | each ship on its own | sensors, decisions, several steps a second when it matters |
| In sight | the ships you can see | full models, wakes, smoke, fire |

3. **Checked against history.** Wartime analysts recorded how often attacks succeeded, how long hunts lasted and how often boats escaped. Our automatic runs should land near those numbers. If they do not, the model is wrong, and we fix the model, not the odds.
4. **Saving at any moment,** since a phone gets put away. How best to store a patrol inside the app still has to be checked.
5. **New models:** three or four merchant types and a tanker, a Flower-class corvette, a destroyer or frigate, two or three aircraft. Built like the boats, from real dimensions.
6. **Proven methods first,** as agreed for clouds and water: published sonar equations and detection laws, not our own inventions.

**On the phone:** three layers you swipe between: chart, station, outside view. Orders as large buttons, a dial for bearings, everything playable with one thumb in portrait. Ten-minute sessions must feel complete.

## 7. Stages, each playable by itself

| Stage | What you can do at the end | Size |
|---|---|---|
| **0 Under way** | Steer, turn and hold a course through the real sea, with a curving wake | large, mostly water work |
| **1 The crossing** | Chart, courses, time factor, weather, fuel, battery and air; aircraft force you to dive | medium |
| **2 The lone ship** | Find, track and attack one merchant ship by day or night; torpedoes run in the real sea | large |
| **3 The hunted** | One corvette hunts you: sonar, depth charges, damage, escape | large, and the riskiest |
| **4 The full patrol** | Harbour to harbour with orders, logbook and the true chart | medium |
| **5 The convoy** | Many ships, several escorts, radio reports, other boats | large |
| **6 The war years** | Different years and areas, all four boats, equipment that changes, several patrols | medium |

**The decision point is after stage 3.** One ship and one hunter show whether it is gripping. If that hunt is not tense, a convoy will not save it.

**A cheap test before any of it:** stage 3 as a flat chart with sounds: your boat, one corvette, pings, turns, depth charges, no 3D at all. It tells us whether the idea works before we rebuild the water, and its rules carry over into the real thing.

## 8. What could go wrong

| Risk | Answer |
|---|---|
| Turning breaks the carefully built water | Stage 0 alone first, judged by you on the phone like now |
| Too heavy for the phone with several ships | Distant ships as simple shapes, a limit on full models, measured from stage 2 on |
| The hunter feels stupid or unfair | The flat test first, many automatic runs, the true chart to show its reasoning |
| Real patrols were mostly waiting | Time factor, varied events; quiet patrols allowed but short |
| It grows without end | Each stage finished and playable before the next starts |

## 9. Tone

This is a war in which most U-boat men died, and tens of thousands of merchant seamen with them. The simulator can be tense without cheering. I suggest: no Nazi symbols, ships with names and crews, lifeboats after a sinking, plain words in the logbook, and the losses of both sides at the end of a patrol. Later, perhaps, the same hunt from the corvette's bridge.

The spoiler protection for *Shadow Divers* stays: no patrol, place or boat that gives anything away until you say you have finished the book.

## 10. Sources to build on

- **U-boat Archive** (reachable): real war diaries, German technical documents, headquarters diary. The diaries are the best model for how a patrol unfolds.
- **uboat.net** (reachable): Allied warship classes, convoys, dates.
- **U-boat Commander's Handbook**, US Navy translation of the 1943 edition: how attack and evasion were taught. Not found on the archive at first try; other copies exist.
- **Antisubmarine Warfare in World War II**, US Operations Evaluation Group, on HyperWar (ibiblio.org): the wartime statistics for section 6. The site is not yet allowed in this environment.
- **Waddington, "O.R. in World War 2"** (1973): how the British analysed the same hunts.
- Older simulators such as *Silent Hunter III*, and what their players still criticise.

Figures in this plan for time factors, ranges of the rings and numbers of ships are starting values, not researched facts.

## 11. Decisions for you, when you feel like it

1. **Commander or everything by hand?** Decided: commander, with the option to take over any station.
2. **How strict?** Suggested: honest physics and honest enemies, with optional help such as an automatic plot.
3. **Which first patrol?** Suggested: an IXC/40 alone in the Atlantic in early 1943, because its rooms are finished and both sides are dangerous.
4. **Does a sunk boat end it?** Suggested: yes, but you can go back to the last quiet moment.
5. **When?** Suggested: finish water, clouds and animals first, with the flat hunting test as a small side project whenever you want it.
