#!/usr/bin/env python3
"""python3 moray_acts.py <src/seascape folder> ... : the moray's buttons on the bench. Each asks for something the animal's own mind can want or meet; none plays a fixed movement. Twice is once."""
import sys
def once(s, a, b, f):
    assert s.count(a) == 1, (f, s.count(a), a[:80]); return s.replace(a, b)
for d in sys.argv[1:]:
    f = d + '/moraymaker.js'; s = open(f).read()
    if "'Yawn'" in s: print('has it', f); continue
    s = once(s, "let scare = 0, light = 0, alone = false;", "let scare = 0, light = 0, alone = false, quiet = 0, near = 0, watch = 0, calm = false, asked = 0; const C = card.home, shy = C.shy !== false, home = () => mind.does === 'home', clear = () => { scare = near = watch = quiet = 0; };", f)
    s = once(s, "scare = Math.max(0, scare - dt); const e = scare > 0 ? rig.p.map((v, i) => v + rig.t[0][i] * .5) : it.blind || alone ? null : eye;",
      "scare = Math.max(0, scare - dt); quiet = Math.max(0, quiet - dt); near = Math.max(0, near - dt); watch = Math.max(0, watch - dt); asked = Math.max(0, asked - dt); if (asked > 0 && home()) { const y = rig.br; if (y.now.yawn) asked = 0; else y.yawnIn = !card.trips || rig.d / rig.L > .26 ? -1 : Math.max(y.yawnIn, 1); } const ahead = m => rig.p.map((v, i) => v + rig.t[0][i] * m); /* near: somebody comes slowly, stays close before its face, and leaves */ const e = scare > 0 ? ahead(.5) : near > 0 ? ahead(C.close * .5 + .36 * Math.max(0, 4 - (THREAT - near)) + .5 * Math.max(0, 1 - near)) : watch > 0 ? eye : it.blind || alone || calm || quiet > 0 ? null : eye;", f)
    s = once(s, "mind.bold = scare > 0 ? 0 : +!!it.bold;", "mind.bold = scare > 0 || near > 0 ? 0 : +!!(it.bold || watch > 0);", f)
    s = once(s, "/** What the moving shadow is told of one animal. */", "const THREAT = 10; /* seconds from the first sight of the one who comes too close until he has gone */\n/** What the moving shadow is told of one animal. */", f)
    i = s.index("    acts: ["); j = s.index("\n", i)
    s = s[:i] + """    /* name, what it does, { can: possible just now, on: happening just now } */
    acts: [['Calm', () => { calm = !calm; if (calm) clear(); }, { on: () => calm }],
      ['Yawn', () => { if (rig.br.now.yawn || asked > 0) return; clear(); quiet = 22; asked = 14; mind.shy = 0; if (card.trips && !mind.peek) mind.peek = { t: 0, x: 0, stay: 15 }; /* it comes out as far as a wide mouth needs room, and then yawns */ }, { can: home, on: () => home() && (!!rig.br.now.yawn || asked > 0) }],
      ...shy ? [['Threaten', () => { clear(); alone = false; near = THREAT; }, { can: home, on: () => near > 0 }]] : [],
      ['Watch me', () => { clear(); alone = false; watch = 20; }, { can: home, on: () => watch > 0 }],
      ['Lie down', () => { clear(); quiet = 14; mind.shy = 0; mind.close = false; mind.peek = null; mind.stir = 14; rig.want.pose = { s: .25, h: -.8, tip: .6, lie: 1 }; }, { can: home, on: () => home() && !!rig.want.pose?.lie }],
      ...card.trips ? [['Half out', () => { if (home() && !mind.peek) { clear(); alone = true; mind.peek = { t: 0, x: 0, stay: 14 }; } }, { can: home, on: () => home() && !!mind.peek }]] : [],
      ['Hunt', () => { if (home()) { clear(); alone = true; mind.hunt(); } }, { can: home, on: () => !home() }],
      ['Turn back', () => { if (mind.does === 'hunt' && !mind.fled2 && !mind.last) mind.turnsBack(); }, { can: () => mind.does === 'hunt' && !mind.fled2 && !mind.last, on: () => !home() && !!mind.fled2 }],
      ...shy ? [['Draw back', () => { clear(); scare = 3; alone = false; }, { can: home, on: () => scare > 0 }]] : [],
      ['Other door', () => { if (home()) { clear(); other(); } }, { can: home }]],""" + s[j:]
    open(f, 'w').write(s); print('done', f)
