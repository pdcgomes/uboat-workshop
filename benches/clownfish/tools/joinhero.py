# gives the hero fish the two doors that the arms ask for; python3 joinhero.py <folder>
import sys
p=sys.argv[1]+'/src/seascape/heromind.js'; s=open(p).read()
mark="  /** Whoever cannot give way pushes back"
assert s.count(mark)==1
s=s.replace(mark,'''  /** For the arms, when they take a step: every fish with its real shape, and how it stood just then. Copies: they go to a worker. */
  hand() { if (!this.card) return {}; const fish = [], snaps = []; this.q.forEach((q, k) => { const s = this.bodies(this.g.from + k); s.flat ||= Int32Array.from(s.parts.flatMap(p => [p.from, p.to])); fish.push({ cones: s.cones.slice(), slabs: s.slabs.slice(), parts: s.flat.slice() }); snaps.push(q.rig.p.slice()); }); return { fish, snaps }; }
  /** Shown as the arms saw it: between two of those moments, moved by as much as the arms held it off. The life of the fish itself goes on ahead of that and is not touched. */
  draw(A, B, f, off) { this.q.forEach((q, k) => { const a = A[k], b = B[k], p = q.rig.p, o = off?.[k], ld = this.deep?.a?.loads?.[k]; if (a && b) { const t = POSE.turn * 4, e = POSE.at * 4, w = a[t] * b[t] + a[t + 1] * b[t + 1] + a[t + 2] * b[t + 2] + a[t + 3] * b[t + 3] < 0 ? -1 : 1; for (let i = 0; i < p.length; i++) p[i] = a[i] + ((i >= t && i < t + 4 ? w : 1) * b[i] - a[i]) * f; const l = Math.hypot(p[t], p[t + 1], p[t + 2], p[t + 3]) || 1; for (let i = 0; i < 4; i++) p[t + i] /= l; if (o) for (let c = 0; c < 3; c++) p[e + c] += o[c]; const { S } = this, n = (this.g.from + k) * 3; for (let c = 0; c < 3; c++) S.P[n + c] = p[e + c]; } if (ld) this.push(this.g.from + k, ld[0] * 120, ld[1] * 120, ld[2] * 120); }); }
'''+mark)
if 'POSE' not in s.split('export class')[0]: s=s.replace("import { Rig, Shape, STEP } from './herorig.js';","import { Rig, Shape, STEP } from './herorig.js'; import { POSE } from './heroform.js';")
open(p,'w').write(s)
p=sys.argv[1]+'/src/seascape/heroview.js'; s=open(p).read()
a="  has(S, i) { const f = S.G[S.g[i]].mind?.hero && this.of.get(S.G[S.g[i]].mind)?.[i - S.G[S.g[i]].from]; return !!f && f.painted >= 4; }"
assert s.count(a)==1
s=s.replace(a,"  /* rather nothing for a moment than another fish in its place */ has(S, i) { const h = S.G[S.g[i]].mind?.hero; return !!h && !this.kinds[h]?.failed; }")
b=".catch(e => console.error('hero card: ' + e.message))"; assert s.count(b)==1
s=s.replace(b,".catch(e => { k.failed = true; console.error('hero card: ' + e.message); })"); open(p,'w').write(s)
p=sys.argv[1]+'/src/seascape/clownbench.js'; s=open(p).read(); s=s.replace("q.face = q.yaw;","q.face = shoals.yaw[group.from];").replace("const y = q.yaw + .45;","const y = shoals.yaw[group.from] + .45;"); assert 'q.yaw' not in s; open(p,'w').write(s)
p=sys.argv[1]+'/clown.html'; s=open(p).read()
if 'id="veil"' not in s:
    s=s.replace('<div id="low">','<div id="veil" role="status">The anemone is growing …</div>\n<div id="low">',1).replace('@media(max-width:370px)','#veil{position:fixed;inset:0;display:grid;place-items:center;background:#0f5f8c;transition:opacity .7s;pointer-events:none;font-size:17px}#veil.off{opacity:0}@media(max-width:370px)',1); open(p,'w').write(s)
p=sys.argv[1]+'/src/seascape/clownbench.js'; s=open(p).read()
if '#veil' not in s:
    a="lt = n; requestAnimationFrame(tick); }"; assert s.count(a)==1
    s=s.replace(a,"lift(n); "+a).replace("let lt = 0, ls = 0, fps = 60;","/* the page opens when arms and fish are there: nobody sees them come */ let veil = $('#veil'), v0 = 0; function lift(n) { if (!veil) return; v0 ||= n; const a = anemone.list[0]; if (a?.age) a.age = 2; const h = fish.hero?.of.get(nest), ok = S.kind !== 'clown' || a?.age > 1.3 && (!S.fish || h?.some(f => f?.painted >= 4)); if (ok || n - v0 > 60000) { veil.classList.add('off'); const v = veil; veil = null; setTimeout(() => v.remove(), 900); } }\nlet lt = 0, ls = 0, fps = 60;",1); open(p,'w').write(s)
