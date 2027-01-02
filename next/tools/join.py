#!/usr/bin/env python3
"""python3 join.py <copy>: puts the honeycomb moray into a copy of the reef that has the giant one (work_mp, or later ones such as work_mq).
New files are taken over whole; in shared files only the lines below are changed. Stops, and changes nothing, if a place is not found."""
import json, os, re, shutil, sys
H = os.path.dirname(os.path.abspath(__file__)); SRC = H + '/../work_hc/src/seascape/'; T = os.path.join(H, '..', sys.argv[1], 'src/seascape/')
NEW = ['morayteeth.js', 'moraynet.js', 'moraynetskin.js', 'moraynetlook.js', 'cards/moray_honeycomb.json']
# teeth of both morays: the old row out of morayform.js, the new ones from morayteeth.js
FORM_TOP = '// The body of an eel-shaped fish as one net without seams: two shells (back and belly side) that part at the mouth and are one behind it, fins grown out of them, a mouth with inside, teeth, eyes and nose tubes. Straight, at rest, mouth shut; the bend is done elsewhere (morayrig.js).\n'
TEETH_OLD = '  /* teeth: one row on each jaw, long ones in front, a few on the roof */ if (L.tooth) { const T = card.teeth, tooth = (s, y, z, dir, long, wide, jaw, lean) => { const n = L.tooth, f = V.length / WIDE, rows = L.tooth > 4 ? 3 : 2; for (let i = 0; i <= rows; i++) { const u = i / rows, r = wide * (1 - u) ** .7 * (1 + .25 * (1 - u)), h = long * u, back = long * lean * u * u; for (let j = 0; j < n; j++) { const a = j / n * 6.2832; add([s + back + r * 1.25 * Math.cos(a), y + dir * h, z + r * Math.sin(a)], [Math.cos(a), dir * .25, Math.sin(a)], [u, j / n], [3, jaw, 0, .45 + .55 * u]); } } for (let i = 0; i < rows; i++) for (let j = 0; j < n; j++) { const a = f + i * n + j, b = f + i * n + (j + 1) % n; dir > 0 ? I.push(a, a + n, b, b, a + n, b + n) : I.push(a, b, a + n, b, b + n, a + n); } };\n    for (const up of [true, false]) { const N = up ? T.upper : T.lower; for (let i = 0; i < N; i++) for (const side of [1, -1]) { const u = (i + .35 + .3 * hash(i * 3 + (up ? 1 : 2) + side)) / N, s0 = up ? .0030 : .0042, s = s0 + (M.corner * .79 - s0) * u ** 1.25, a = B.inner(s, .06, up), g = B.inner(s, .15, up), deep = Math.abs(g[0] - a[0]), /* rooted in the gum behind the lip, not on its edge */ k = hash(i * 7.3 + side * 2.1 + (up ? 0 : 5)), big = Math.max(0, 1 - u * 2.6), long = (T.long[1] + (T.long[0] - T.long[1]) * big) * (.50 + .85 * k); tooth(s, g[0] + (up ? .0004 : -.0004), (Math.min(a[1], g[1]) - .0009 * (1 - u)) * side, up ? -1 : 1, long + deep, T.wide * (.8 + .5 * big), B.jaw(s, 0, up), .12 + .34 * hash(i * 5.1 + side)); } } for (let i = 0; i < T.roof; i++) { const s = .012 + i * .0062, a = B.inner(s, 1, true); tooth(s, a[0], (hash(i) - .5) * .001, -1, T.long[0] * 1.15, T.wide * 1.2, 0, .5); } }\n'
TEETH_NEW = '  /* teeth: which ones and where says morayteeth.js */ if (L.tooth) for (const t of teethOf(card, B, hash)) { const n = L.tooth, f = V.length / WIDE, rows = n > 4 ? 4 : 2; for (let i = 0; i <= rows; i++) { const u = i / rows, r = t.wide * ((1 - u) ** .85 + .02), b = u ** t.bow; for (let j = 0; j < n; j++) { const a = j / n * 6.2832; add([t.s + t.back * b + r * 1.2 * Math.cos(a), t.y + t.dir * t.long * u, t.z + t.in * b + r * Math.sin(a)], [Math.cos(a), t.dir * .25, Math.sin(a)], [u, j / n], [3, t.jaw, 0, .45 + .55 * u]); } } for (let i = 0; i < rows; i++) for (let j = 0; j < n; j++) { const a = f + i * n + j, b = f + i * n + (j + 1) % n; t.dir > 0 ? I.push(a, a + n, b, b, a + n, b + n) : I.push(a, b, a + n, b, b + n, a + n); } }\n'
EDIT = {
 'morayform.js': [("* (up ? .02 : .03); } /* hardly:", "* (this.card.mouth.round || (up ? .02 : .03)); } /* hardly:"), ("z += .0007 * Math.exp(-((s - N.rear[0])", "z += (N.rise || .0007) * Math.exp(-((s - N.rear[0])"), (TEETH_OLD, TEETH_NEW), (FORM_TOP, FORM_TOP + "import { teethOf } from './morayteeth.js';\n")],
 'morayview.js': [("paint(r, P, what, points) { const t", "paint(r, P, what, points) { if (P.ready && !P.ready(this.seed, points > 1e8)) return; /* its net is still being worked out */ const t"), ("HL = r.L * .143,", "HL = r.L * r.card.head,"), ("this.own = ownOf(card, t);", "this.own = ownOf(card, t); { const I = card.colour.irises; if (I) this.own.cIris.value = new THREE.Color(I[seed % I.length]); } /* no two have the same eyes */")],
 'moraymaker.js': [("import { EelPainter } from './morayskin.js';", "import { painterFor } from './moraynetskin.js';"), ("P = new EelPainter(card)", "P = painterFor(card)"), ("mind.hold = true; for (const w of", "mind.hold = true; await P.prepare?.(seed); for (const w of")],
 'morayreef.js': [("new EelPainter(this.card)", "painterFor(this.card)"), ("import { EelPainter, spell } from './morayskin.js';", "import { spell } from './morayskin.js'; import { painterFor } from './moraynetskin.js';")],
 'moraybreath.js': [("{ const c = card.breath, H = card.head, m = (x, y, k) => x + (y - x) * k,", "{ const c = card.breath, H = card.head; s *= c.near || 1; /* a shorter jaw: throat and cheeks lie nearer the snout */ const m = (x, y, k) => x + (y - x) * k,"), ("vec3 sacAt(float s, vec4 a, float g){ float x=", "vec3 sacAt(float s, vec4 a, float g){ s*=${fl(c.near || 1)}; float x=")],
 'morayskin.js': [("import { rng } from './rand.js';\nconst F", "import { rng } from './rand.js'; import { netLook } from './moraynetlook.js';\nconst F"),
  ("const eelText = (card, L) => { const B = new Eel(card),", "const eelText = (card, L) => { const X = netLook(card) /* empty for a moray without a net */, B = new Eel(card),"),
  ("a=A.rgb*A.rgb; sl=", "a=A.rgb*A.rgb;${X.gap} sl="),
  ("a*=1.+.35*m+.25*n; /* folds of the lining */", "a*=1.+.35*m+.25*n; /* folds of the lining */${X.maw}"),
  ("smoothstep(.16,.03,vB.y)*.5); wet=.85;", "smoothstep(.16,.03,vB.y)*${card.net ? '.15' : '.5'}); wet=${card.net ? '.40' : '.85'};"),
  ("a*=inside; ao=open;", "a*=inside*(1.-.72*smoothstep(.02,.07,vB.y)*smoothstep(.85,.34,vB.y)*smoothstep(${fl(M.corner)},${fl(M.corner * .85)},s)); /* the gum behind the teeth lies dark */ ao=open;"),
  ("inside*=smoothstep(.95,.45,u)*.97+.03;", "inside*=smoothstep(.95,.45,u)*.97+.03;${X.mawLight}"),
  ("a=cTooth*mix(vec3(.62,.55,.42),vec3(1.),smoothstep(.0,.35,vB.x)); wet=1.; ao*=mix(.55,1.,vB.x); }", "/* ivory, clearer towards the tip, wet; the light comes from the water in front of the mouth */ a=cTooth*mix(vec3(.70,.57,.38),vec3(1.24,1.13,.98),smoothstep(.16,.52,vB.x)); wet=1.; ao=open*mix(.62,1.,smoothstep(.0,.5,vB.x))*mix(1.,.78,smoothstep(.015,.045,s)); N=normalize(N*.6+V*.6+vec3(0.,.45,0.)); a*=mix(vec3(1.42,1.06,.80),vec3(1.),smoothstep(.05,.85,dot(N,uSunDir))); /* in the shade of the head ivory would turn green */ }"),
  ("wet=.6; thin=.5; }", "wet=.6; thin=.5;${X.tube} }"),
  ("/* the gill hole: it opens and shuts with the breath */ vec2 g=", "/* the gill hole: it opens and shuts with the breath */${X.slit} vec2 g="),
  ("if(d<2.4){ float in1", "if(d<${card.net ? '0.' : '2.4'}){ float in1"),
  ("a*=mix(.55,1.,deep);", "a*=mix(.55,1.,deep);${X.iris}"),
  (".85*smoothstep(.9984,.9995,b)", "${card.net ? '.42*smoothstep(.9935,.9995,b)' : '.85*smoothstep(.9984,.9995,b)'}"),
  ("vec3(1.,.98,.92)*(3.*pow(max(dot(N,H),0.),900.)+.2*pow(", "vec3(1.,.98,.92)*(${card.net ? '.25' : '3.'}*pow(max(dot(N,H),0.),900.)+${card.net ? '.012' : '.2'}*pow("),
  ("vec3(.05*sin(uTime*1.7+sd*2.),.70,", "vec3(.05*sin(uTime*1.7+sd*2.),${card.net ? '1.15' : '.70'},"),
  ("c+=li*vec3(.60,.38,.20)*thin*thin*back*.35*uSunPow*open;", "c+=li*${card.net ? '(a*1.25+.01)' : 'vec3(.60,.38,.20)'}*thin*thin*back*.35*uSunPow*open;")] }
# what the honeycomb moray needs beside the giant's own numbers in the newer breath and posture (since work_mq)
BREATH = {"gape": [1.5, 11.5], "still": [0.5, 4], "open": [7.5, 14], "warn": [34, 48], "pouch": .22, "sac": .010, "near": 1.20, "cheek": .024, "chamber": .030}
# outline of the head, measured on breath.mp4 at 10.6 s (mouth shut, throat fullest) at ten stations, jaw = .048: blunt high snout, thin lower jaw, and behind the corner of the mouth a deep loose bag. LOW is the middle of the breath, .002 above the film; the lower jaw after the open mouth at 12.7 s (.012 thick in the middle), since the upper lip hides part of it when shut
TOP = [[0, .0156], [.003, .0155], [.007, .0171], [.012, .0187], [.018, .0198], [.024, .0208], [.036, .0240], [.048, .0281], [.064, .0325]]
LOW = [[0, -.0108], [.003, -.0100], [.007, -.0104], [.012, -.0114], [.024, -.0143], [.036, -.0172], [.048, -.0204], [.060, -.0248], [.072, -.0298], [.084, -.0334], [.096, -.0358], [.110, -.0376], [.125, -.0385], [.150, -.0388], [.200, -.0376]]
# back fin: in breath.mp4 the line of the back simply runs on behind the head; it rises slowly from there
FIN = [[.096, 0], [.12, .0010], [.15, .0032], [.18, .0066], [.22, .0118], [.27, .0178], [.33, .0240], [.40, .0295], [.50, .0350], [.60, .0340], [.70, .0330], [.80, .0315], [.90, .0235], [.95, .0122], [.98, .0048], [1, .0005]]
TEETH = {"fang": .0040, "hide": .0036} # hide: stand back in the gum while the gape is that of a breath, come out between 14 and 30 degrees
CALM = {"iris": "#4a3a30", "irises": ["#54392a", "#4a4036", "#4f4238", "#463d2c", "#51473a"], "irisOut": "#2b2d33", "ring": "#575b60"}
LOOK = [("ring*.8); m*=1.-.80*ring;", "ring*.5); m*=1.-.80*ring;"), ("q.x*=q.x<0.?.42:.60; a*=1.-.60*smoothstep(.0052,.0010,length(q));", "q.x*=q.x<0.?.42:.60; a*=1.-.35*smoothstep(.0026,.0006,length(q));")]
EYE = {"r": .0028, "hill": .0009} # with its ring of skin .062 of the head across, as on the film and in the sheet
TILT = {"rest": [18, 45], "risen": [25, 50], "low": -5, "high": 60}
# the neck of a slimmer, smaller animal: quicker, and the neck comes sooner after the head (estimates); reach: 1 to 2 heads show as a rule, seldom more (sheet 3)
NECK = {"late": 1.2, "pace": .7, "bow": .20}
REACH = [.105, .12, .14, .165, .19, .22, .25]
# with the soft skin (a card that has breath.pump) some numbers mean something else: sac, how far the throat goes for 10 degrees of gape, .065 of a jaw, and the pace at rest, both from the film of this species; rolls and fold from the trial of the giant's maker
SOFT = {"sac": .035, "rest": [16, 24], "rolls": 6.5, "fold": .047, "slant": 3.5, "shade": .62, "fan": .0015}
new = {}
for f, L in EDIT.items():
    s = open(T + f).read()
    for a, b in L:
        if b in s: continue
        if a not in s: sys.exit(f'{f}: not found: {a[:70]}')
        s = s.replace(a, b)
    new[f] = s
for f, s in new.items(): open(T + f, 'w').write(s)
for f in NEW:
    if not os.path.exists(T + f) or not os.path.samefile(SRC + f, T + f): shutil.copy(SRC + f, T + f)
p = T + 'cards/moray_giant.json'; s = open(p).read(); s = re.sub(r'"teeth": \{[^}]*\}', '"teeth": { "fang": 0.0050, "back": 0.0017, "wide": 0.00110, "rear": [9, 8], "roof": 3, "lack": 0.12 }', s); open(p, 'w').write(s)
p = T + 'moraynetskin.js'; s = open(p).read()
for a, b in LOOK:
    if b in s: continue
    if s.count(a) != 1: sys.exit('moraynetskin.js: not found: ' + a[:60])
    s = s.replace(a, b)
open(p, 'w').write(s)
g = json.load(open(T + 'cards/moray_giant.json'))
if 'still' in g['breath']:
    p = T + 'cards/moray_honeycomb.json'; c = json.load(open(p)); c['breath'] = {**g['breath'], **BREATH}; c['breath']['note'] = 'Times, yawn and amounts as on the card of the giant moray (see "from" there). Own: how far the mouth stands open (fauna/sheet/honeycombmoray.md 3), near: throat and cheeks lie nearer the snout.'; c['breath'].pop('from', None); c['home'] = {**g['home'], **c['home'], 'tilt': {**g['home']['tilt'], **TILT, 'from': 'snout up 10 to 40 at rest (six photographs), mouth line 45 to 65 on film, which lies about 10 above the axis'}}; c['swim'] = g['swim']
    if 'neck' in g['home']: c['home']['neck'] = {**g['home']['neck'], **NECK}; c['home']['reach'] = REACH
    if 'pump' in g['breath']: c['breath'].update(SOFT)
    for k in g:
        if k not in c and k not in ('colour',): c[k] = g[k]
    c['top'] = TOP + [q for q in c['top'] if q[0] > .066]; c['low'] = LOW + [q for q in c['low'] if q[0] > .25]; c['eye'].update(EYE); c['finTop']['high'] = FIN; c['teeth'].update(TEETH); c['mouth']['lip'] = .0024; c['colour'].update(CALM)
    if 'trips' in g: c['trips'] = {**g['trips'], 'peek': {**g['trips']['peek'], 'up': -16}} # half out the neck stands and the head bends forward; with the tilt it has at the door it stood like a post two thirds of the time
    open(p, 'w').write(json.dumps(c, indent=1))
print('joined into', sys.argv[1])
