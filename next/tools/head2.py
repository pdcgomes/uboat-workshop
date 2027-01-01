#!/usr/bin/env python3
"""python3 head2.py <copy>: shared files, three switches on a card, all off when absent (the giant stays as it is): teeth.hide (how far the teeth stand back in the gum while the mouth opens no wider than a breath), breath.slant (folds run down and back from the corner of the mouth), breath.shade (how dark the creases are). Twice is harmless."""
import sys
T = 'reef/' + sys.argv[1] + '/src/seascape/'
E = {'moraybreath.js': [
 ("float e=smoothstep(.050,.092,s)*(1.-smoothstep(.185,.275,s))*smoothstep(.03,.22,w)", "float e=smoothstep(${c.slant ? '.040,.070' : '.050,.092'},s)*(1.-smoothstep(.185,.275,s))*smoothstep(.03,.22,w)"),
 ("deep=${fl(H * c.fold)}*e*g*mix(.75,1.,smoothstep(.095,.135,s))", "deep=${fl(H * c.fold)}*e*g*${c.slant ? 'mix(1.15,.9,smoothstep(.095,.135,s))*mix(.8,1.25,smoothstep(.3,.8,w))' : 'mix(.75,1.,smoothstep(.095,.135,s))'}"),
 ("float f=6.2832*(${fl(c.rolls || 6.2)}*w-.75*w*w)+", "float f=6.2832*(${fl(c.rolls || 6.2)}*(w+${fl(c.slant || 0)}*s)-.75*w*w)+"),
 ("-deep*dv*(58.*cos(q)+54.*cos(r)+25.6*cos(z))); }", "-deep*dv*(${fl(6.2832 * (c.rolls || 6.2) * (c.slant || 0))}+58.*cos(q)+54.*cos(r)+25.6*cos(z))); }")],
 'morayskin.js': [
 ("hang=A.y*.55*pic.y; }", "hang=A.y*.55*pic.y; }${c.teeth?.hide ? ` if(part>2.5&&part<3.5) { float h=1.-smoothstep(.24,.52,uLife.x); q.y+=(jaw>.5?-.62:1.)*${fl(c.teeth.hide)}*h; q.z*=1.-.24*h; } /* in a quiet breath the lips cover the teeth */` : ''}"),
 ("a*=1.-.42*k; ao*=1.-.38*k;", "a*=1.-${fl(card.breath.shade ?? .42)}*k; ao*=1.-.38*k;")]}
new = {}
for f, L in E.items():
    s = open(T + f).read()
    for a, b in L:
        if b in s: continue
        assert s.count(a) == 1, (f, s.count(a), a[:60]); s = s.replace(a, b)
    new[f] = s
for f, s in new.items(): open(T + f, 'w').write(s)
print('head2 in', sys.argv[1])
