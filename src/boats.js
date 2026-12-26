// Boat data. x runs from the stern (0) to the bow (L) in metres, as German yards numbered frames.
// y is measured from the pressure-hull axis, z is positive to starboard.
// lines: [x, keel y, max-beam y, half beam, deck half width, deck y, bilge fullness]
export const BOATS = {
  iid: {
    name: 'Type IID', role: 'Coastal boat', year: '1940', built: 16, L: 43.97, beam: 4.92, draught: 3.9, height: 8.4, phL: 29.8, phD: 4.0,
    disp: [314, 364], speed: [12.7, 7.4], range: ['5,650 nm at 8 kn', '56 nm at 4 kn'], sub: [56, 4, 7.4], crew: 25, torps: '5, or 12 mines', tubesText: '3 bow', depth: 'about 80 m working, 150 m crush',
    engine: { label: 'MWM RS 127 S', cyl: 6, hp: 350, rpm: 1000, blower: 'none' }, motor: { label: 'SSW PG VV 322/36', hp: 205 }, cells: 62, 
    blurb: 'Nicknamed the canoe. Small, quick to dive and good for training crews, but short-legged and with only five torpedoes. It worked the North Sea and British coastal waters.',
    wl: 1.45, tower: { x: [20.6, 24.6], w: 1.55, top: 5.0 },
    lines: [[0,1,1.4,.05,.05,1.8,1.6],[2.5,.3,1,.5,.4,1.95,1.6],[6,-1.1,.5,1.3,.8,2.1,1.7],[11,-2.2,.1,2.06,1.1,2.25,2],[17,-2.45,0,2.12,1.3,2.35,2.2],[27,-2.45,0,2.12,1.3,2.42,2.2],[33,-2.4,.3,1.68,1,2.55,1.9],[38,-2.15,.8,1.05,.7,2.75,1.6],[42,-.8,1.6,.4,.33,3,1.3],[43.5,1.6,2.6,.1,.1,3.1,1.3],[43.97,3,3.05,.02,.02,3.15,1.3]],
    ph: [[6,.85,.3],[10,1.6,.1],[14,2,0],[27,2,0],[31,1.75,0],[35.8,1.15,.05]], saddle: [11.5, 31, 1.75, .72, 1.25],
    tubes: { bow: { x: [33.4, 40.4], at: [[.45,-.35],[.45,.35],[-.25,0]] } },
    props: { x: 5.1, y: -1.05, z: 1.05, R: .52, blades: 3, rpm: [400, 300] }, planes: { bow: [38, -.55, 1.5], stern: [3.3, -1.05, 1.3] }, rudder: { x: 2.6, y: -.7, h: 1.7, z: [0] },
    ballast: [[7, 11], [15, 25], [31, 36]], deckgun: null, flak: 'light', snorkel: false,
    rooms: [['motor','emotor',6,11.5],['diesel','diesel',11.5,17.5],['crew','galley',17.5,21],['control','control',21,25.5],['captain','radio',25.5,28.5],['bow','bow',28.5,35.8]],
  },
  viic: {
    name: 'Type VIIC', role: 'Atlantic workhorse', year: '1940', built: 568, L: 67.1, beam: 6.2, draught: 4.74, height: 9.6, phL: 50.5, phD: 4.7,
    disp: [769, 871], speed: [17.7, 7.6], range: ['8,500 nm at 10 kn', '80 nm at 4 kn'], sub: [80, 4, 7.6], crew: '44 to 52', torps: '14', tubesText: '4 bow, 1 stern', depth: 'about 230 m, crush 250 to 295 m',
    engine: { label: 'Germaniawerft F46', cyl: 6, hp: 1600, rpm: 470, blower: 'Roots blower' }, motor: { label: 'AEG GU 460/8–27', hp: 375 }, cells: 124,
    blurb: 'More were built than any other submarine before or since. The fuel sits in saddle tanks strapped to a single pressure hull, which keeps the boat small and handy enough to slip inside a convoy.',
    wl: 1.89, tower: { x: [31.6, 36.4], w: 1.75, top: 5.75 },
    lines: [[0,1.3,1.8,.05,.05,2.2,1.6],[3,.5,1.3,.5,.4,2.35,1.6],[7.5,-.9,.7,1.3,.8,2.5,1.7],[13,-2,.3,2.1,1.15,2.65,1.9],[20,-2.75,0,2.5,1.4,2.75,2.1],[28,-2.85,0,2.58,1.7,2.85,2.2],[40,-2.85,0,2.58,1.7,2.9,2.2],[48,-2.85,.1,2.4,1.3,3,2],[55,-2.8,.5,1.85,1.05,3.15,1.8],[61,-2.5,1,1.1,.7,3.35,1.5],[65,-1,1.8,.42,.35,3.6,1.3],[66.6,1.5,2.9,.12,.12,3.75,1.3],[67.1,3.7,3.75,.02,.02,3.85,1.3]],
    ph: [[7.5,.9,.45],[12,1.5,.2],[18,2.1,.05],[23,2.35,0],[43,2.35,0],[50,2.1,0],[58,1.32,.05]], saddle: [15.5, 47, 2.1, 1.0, 1.55],
    tubes: { bow: { x: [55.4, 63], at: [[.5,-.36],[.5,.36],[-.3,-.36],[-.3,.36]] }, stern: { x: [10.8, 2.8], at: [[1,0]] } },
    props: { x: 6, y: -1.15, z: 1.35, R: .62, blades: 3, rpm: [470, 285] }, planes: { bow: [60.4, -.95, 1.9], stern: [4.1, -1.15, 1.75] }, rudder: { x: 3.4, y: -.75, h: 1.9, z: [-1.35, 1.35] },
    ballast: [[8.5, 14], [22, 29], [29, 38], [38, 45], [57, 63]], deckgun: [41.6, 8.8], flak: 'heavy', snorkel: 'fold', snorkelZ: -1,
    rooms: [['motor','emotor',7.5,17],['diesel','diesel',17,25],['crew','galley',25,31],['control','control',31,36.5],['captain','radio',36.5,39.8],['officers','officers',39.8,45],['bow','bow',45,58]],
  },
  ixc40: {
    name: 'Type IXC/40', role: 'Ocean raider', year: '1942', built: 87, L: 76.76, beam: 6.86, draught: 4.67, height: 9.6, phL: 58.75, phD: 4.4,
    disp: [1144, 1257], speed: [18.3, 7.3], range: ['13,850 nm at 10 kn', '63 nm at 4 kn'], sub: [63, 4, 7.3], crew: '48 to 56', torps: '22', tubesText: '4 bow, 2 stern', depth: 'about 230 m',
    engine: { label: 'MAN M9V 40/46', cyl: 9, hp: 2200, rpm: 470, timing: { intake: [285, 575], exhaust: [135, 415] }, blower: 'exhaust turbocharger' }, motor: { label: 'SSW 2 GU 345/34', hp: 500 }, cells: 124,
    blurb: 'Built to cross the Atlantic and stay there. A full outer hull wraps the pressure hull, and the gap between them holds the fuel for patrols off the Americas, Africa and beyond. The price was a big, slow-diving boat.',
    // Measured from the wartime Type IXC/40 sketchbook, plates 6 to 8 (U-boat Archive), using the frame scales printed on them,
    // and from Portsmouth Naval Shipyard report 2G-9C (1946). See research/ixc40-measurements.md.
    form: 'ixc', wl: 1.77, tower: { x: [35.2, 41.3], w: 2.2, top: 6.7, pt: [36.9, 40.4], wells: [[37.74, .5], [38.86, .19]], hatch: 39.5 },
    // lines: [x, underside of hull body, max-beam y, half beam, deck half width, deck y, bilge fullness, saddle-tank form 0..1]
    lines: [[0,1.5,1.9,.1,.08,2.3,1.6,0],[.45,1.3,1.95,.3,.24,2.4,1.7,0],[2.3,1.05,1.75,.72,.6,2.53,1.8,0],[3.8,.85,1.6,.98,.85,2.62,1.9,0],[4.5,.36,1.35,1.1,.95,2.66,1.9,0],[6,.22,1.2,1.27,1.1,2.72,1.9,0],[8.7,-.12,.95,1.56,1.35,2.84,1.9,0],[11.7,-.7,.75,1.9,1.55,2.93,1.95,.1],[16.8,-1.5,.35,2.36,1.8,3,2,.65],[21.8,-2.24,.1,2.8,2.02,3.05,2.1,1],[27.4,-2.24,.05,3.17,2.2,3.08,2.2,1],[33,-2.24,.05,3.4,2.3,3.1,2.2,1],[40,-2.24,.05,3.43,2.32,3.12,2.2,1],[43.3,-2.24,.05,3.42,2.3,3.13,2.2,1],[49.6,-2.24,.05,3.14,2.1,3.16,2.2,1],[55.2,-2.24,.1,2.72,1.82,3.2,2.1,1],[60.8,-2.02,.4,2.2,1.5,3.32,1.9,.6],[64.7,-1.82,.75,1.75,1.3,3.44,1.75,.1],[67.8,-1.65,1.05,1.42,1.13,3.56,1.6,0],[71.4,-1.42,1.5,.98,.86,3.7,1.5,0],[73.1,-1.08,1.85,.72,.67,3.78,1.4,0],[74.3,-.3,2.3,.52,.5,3.83,1.4,0],[75.5,1.35,2.9,.32,.32,3.88,1.35,0],[76.4,2.75,3.4,.15,.16,3.9,1.3,0],[76.76,3.35,3.6,.03,.03,3.8,1.3,0]],
    keel: [[6.1,.2,.05],[7.25,-1.32,.08],[12,-1.34,.14],[19.4,-1.36,.4],[21.6,-2.9,.58],[58.2,-2.9,.58],[61.2,-2.05,.3],[63,-1.8,.1]],
    ph: [[9.2,1.08,1],[10.4,1.19,.9],[20.6,2.12,.1],[21.9,2.2,0],[55.8,2.2,0],[57,2.17,.03],[63.6,1.68,.56],[64.6,1.58,.6],[67.1,1.26,.66]], saddle: null,
    tubes: { bow: { x: [64, 71.3], at: [[1.1,-.67],[1.1,.67],[.16,-.67],[.16,.67]] }, stern: { x: [12, 4.7], at: [[.9,-.56],[.9,.56]] } },
    props: { x: 8.81, y: -.97, z: 1.18, R: .9, blades: 3, rpm: [470, 285] }, planes: { bow: [68, -.7, 1.75], stern: [7.5, -.97, 1.7] }, rudder: { x: 5.9, y: -.88, h: 2.15, z: [-.975, .975] },
    // saddle and end tanks: [x0, x1, kind, name]
    ballast: [[4.8, 16.8, 'main', 'Diving tank 1'], [21.8, 27.4, 'fuelballast', 'Fuel or ballast 3'], [33, 36.4, 'fuelballast', 'Fuel or ballast 4'], [43.3, 47, 'main', 'Diving tank 5'], [47, 52, 'fuelballast', 'Fuel or ballast 6'], [52, 60.9, 'fuelballast', 'Fuel or ballast 7'], [60.9, 71.2, 'main', 'Diving tank 8']],
    fixed: [[16.8, 21.8, 'fuel', 'Fuel 1a'], [27.4, 33, 'fuel', 'Fuel 2a'], [36.4, 39.3, 'regulating', 'Regulating bunker 1'], [39.3, 41.7, 'regulating', 'Regulating tank 2'], [41.7, 43.3, 'negative', 'Quick-dive tank']],
    // berths, men and spare torpedoes from report 2G-9C, sections S33 and S75-3
    // battery cells per side from plate 8: [x of the first cell, cells in each row]
    cellPlan: { pitch: .633, rows: [[0, -1.42], [.42, -1.42], [.8, -1.36], [1.19, -1.24]], x: [[42.75, 8], [49.95, 9]] },
    notes: { captain: 'The captain had a bunk, a desk and a green curtain on the port side. The radio and sound rooms face him across the passage, so he heard every contact and every signal first.', officers: 'Three officers shared this space with the only passage forward. The lower berths were the seats at table, and more battery cells lie under the floor.', motor: 'The electric motors sat under the floor on the propeller shafts. On the surface the diesels turned them as generators to charge the batteries. The switchboards stood on both sides of the passage.', galley: 'One cook fed about fifty men from a floor 70 centimetres wide. Everything was electric, so cooking submerged drew on the batteries.', crew: 'Four chief petty officers berthed at the after end, then twelve petty officers with eight berths between them. Half the battery lies under the floor.', bow: 'Fifteen men shared ten folding berths here. Four spare torpedoes lay under the floor plates, so loading a tube meant clearing the gear away, folding the berths and lifting the floor.', stern: 'Twelve men shared eight berths. Two spare torpedoes lay under the floor. If the electric steering failed, a hand wheel swung down from overhead between the tubes.' },
    deckgun: [46.6, 10.5], flak: 'heavy', snorkel: 'fold', snorkelZ: 1, floor: { stern: -.15, motor: -.67, diesel: -.67, control: -.52, captain: -.22, officers: -.22, galley: -.12, crew: -.12, bow: -.22 },
    rooms: [['stern','sterntubes',9.2,20],['motor','emotor',20,26.2],['diesel','diesel',26.2,36.2],['control','control',36.2,42.1],['captain','radio',42.1,45.15],['officers','officers',45.15,48],['galley','galley',48,49.9],['crew','quarters',49.9,55.6],['bow','bow',55.6,67.1]],
  },
  xxi: {
    name: 'Type XXI', role: 'Electric boat', year: '1944', built: 118, L: 76.7, beam: 8.0, draught: 6.32, height: 11.3, phL: 60.5, phD: 5.3,
    disp: [1621, 1819], speed: [15.6, 17.2], range: ['15,500 nm at 10 kn', '340 nm at 5 kn'], sub: [340, 5, 17.2], crew: '57 to 60', torps: '23', tubesText: '6 bow', depth: 'about 240 m, designed for more',
    engine: { label: 'MAN M6V 40/46 KBB', cyl: 6, hp: 2000, rpm: 520, blower: 'exhaust turbocharger' }, motor: { label: 'SSW 2 GU 365/30', hp: 2500 }, creep: { label: 'SSW GV 323/28', hp: 113 }, cells: 372,
    blurb: 'The first boat designed to live underwater. Three times the battery, a hull shaped for submerged speed, and powered torpedo reloading. Only two sailed on war patrols before the surrender, but every navy studied it afterwards.',
    wl: 1.72, tower: { x: [36.5, 48.5], w: 1.9, top: 6.6, fin: true },
    lines: [[0,.2,.6,.05,.05,.9,1.8],[3,-.6,.3,.5,.3,1.2,1.8],[8,-2,-.3,1.45,.7,1.9,1.9],[15,-3.4,-.6,2.5,1.2,2.75,2.1],[24,-4.4,-.4,3.2,1.7,3,2.3],[34,-4.6,-.2,3.3,1.8,3.1,2.4],[50,-4.6,-.2,3.3,1.7,3.1,2.4],[60,-4.4,-.2,2.9,1.4,3.05,2.2],[68,-3.9,-.1,2,.9,2.9,2],[73,-3,0,1.15,.55,2.65,1.9],[76,-1.3,.4,.42,.2,2,1.8],[76.7,.3,.6,.03,.03,.9,1.8]],
    ph: [[7.5,1.1,0],[14,2,0],[22,2.62,0],[54,2.62,0],[62,2.2,0],[68,1.5,0]], lobe: [20, 60, 1.72, -2.45], saddle: null,
    tubes: { bow: { x: [65.6, 73.4], at: [[.75,-.42],[.75,.42],[.05,-.42],[.05,.42],[-.65,-.42],[-.65,.42]] } },
    props: { x: 5, y: -.75, z: 1.75, R: 1.07, blades: 3, rpm: [321, 330] }, planes: { bow: [66, 1.5, 2.2], stern: [2.6, -.55, 2.6] }, rudder: { x: 1.6, y: -.4, h: 2.7, z: [0] },
    ballast: [[8, 15], [22, 29], [29, 36], [46, 53], [60, 66]], deckgun: null, flak: 'turret', snorkel: 'raise', snorkelZ: -1,
    rooms: [['motor','emotor',7.5,18],['diesel','diesel',18,27],['crew','quarters',27,33.2],['galley','galley',33.2,36],['control','control',36,43],['captain','radio',43,47],['officers','officers',47,55],['bow','bow',55,68]],
  },
};

export const ROOMS = {
  stern: ['Stern torpedo room', 'Two tubes fire aft over the propellers. Engine and motor hands slept here, under chain hoists and beside the emergency hand steering wheel.', 'tube'],
  motor: ['Electric motor room', 'Each motor sits on its propeller shaft between two clutches. It drives the boat when submerged, and turns into a generator when the diesel spins it on the surface.', 'drive'],
  diesel: ['Diesel engine room', 'Two engines with a narrow walkway between. On the surface they drank air through a trunk to the tower, and the noise made speech impossible.', 'diesel'],
  galley: ['Galley', 'One small electric stove fed about fifty men. Early in a patrol, hams, sausages and loaves hung from every pipe.', null],
  crew: ['Petty officers’ quarters', 'Bunks line both sides and hinge up for access. Below the deck plates are half the battery cells. Everyone going fore or aft walked through here.', 'drive'],
  control: ['Control room', 'The Zentrale, the heart of the boat. Diving planes, helm, ballast valves, trim pumps, chart table and the sky periscope are all within a few steps of each other.', 'periscope'],
  captain: ['Captain, radio and sound rooms', 'The commander slept behind a green curtain, not a door, directly across the passage from the radio and hydrophone operators, so he heard contacts first.', 'enigma'],
  officers: ['Officers’ and chiefs’ quarters', 'Wood veneer and a folding table, but still the main corridor. More battery cells lie under the floor.', 'drive'],
  bow: ['Bow torpedo room', 'Home to about half the crew and most of the torpedoes. Only as torpedoes were fired did the men gain space to stand up, eat at a table or sling a bunk.', 'tube'],
};
