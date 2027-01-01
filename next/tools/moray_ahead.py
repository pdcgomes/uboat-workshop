# moray_ahead.py <src/seascape>...: turned back but carried past all the same: then it goes on, if that is the shorter way home. Twice is once.
import sys
for d in sys.argv[1:]:
    p=d+'/moraymind.js'; s=open(p).read()
    if 'this.ahead' in s: print(d,'has it'); continue
    a="this.route = T.slice(0, k).reverse();"; assert s.count(a)==1
    s=s.replace(a,"this.ahead = { T, k, d: this.rig.d }; "+a)
    b="while (this.i < T.length && near(T[this.i])) this.i++; if (this.i >= T.length) { this.homeward(a, t); break; }"; assert s.count(b)==1
    s=s.replace(b,"while (this.i < T.length && near(T[this.i])) this.i++; if (this.ahead && this.fled2 && g.d > this.ahead.d + .8 && this.goesOn(a)) { this.grow(); break; } if (this.i >= T.length) { this.homeward(a, t); break; }")
    c="  /** What is in the way along one bow"; assert s.count(c)==1
    s=s.replace(c,"""  /** There was no room to turn and it has come past: does it get home sooner by going on than by going back? */
  goesOn(a) { const { T, k } = this.ahead, R = this.route, far = (p, q) => hyp(p[0] - q[0], (p[1] - q[1]) * .5, p[2] - q[2]), H = this.home.way.at(0, [0, 0, 0]), long = (L, i) => { let s = 0, p = a; for (; i < L.length; i++) { s += far(p, L[i]); p = L[i]; } return s + far(p, H); }; for (let j = T.length - 1; j >= k; j--) if (hyp(T[j][0] - a[0], T[j][2] - a[2]) < .5) { if (long(T, j + 1) > long(R, this.i) - .6) return false; this.route = T; this.i = j + 1; this.round = 0; this.ahead = null; return true; } return false; }
"""+c)
    open(p,'w').write(s); print(d,'changed')
