#!/usr/bin/env python3
"""python3 bench_acts.py <bench folder>: buttons light up while they happen, are off while they cannot, and stand in two rows of five when there are many."""
import sys
def once(s, a, b):
    assert s.count(a) == 1, (s.count(a), a[:80]); return s.replace(a, b)
for d in sys.argv[1:]:
    f = d + '/src/seascape/animalbench.js'; s = open(f).read()
    if 'now.push' not in s:
        s = once(s, "for (const [n, f] of it.acts) { const b = document.createElement('button');", "const now = []; for (const [n, f, k] of it.acts) { const b = document.createElement('button');")
        s = once(s, "b.onclick = () => { act = n; f(); }; $('#acts').append(b); }", "b.onclick = () => { act = n; f(); state(); }; if (k) now.push(() => { if (k.on) b.setAttribute('aria-pressed', !!k.on()); if (k.can) { const no = !k.can(); if (b.disabled !== no) b.disabled = no; } }); $('#acts').append(b); } $('#acts').classList.toggle('many', it.acts.length > 6); function state() { for (const f of now) f(); } state();")
        s = once(s, ".join(''); } requestAnimationFrame(tick); };", ".join(''); state(); } requestAnimationFrame(tick); };"); open(f, 'w').write(s)
    f = d + '/index.html'; s = open(f).read()
    if '.many' not in s: s = once(s, "#wait{position:fixed", ".row.many{display:grid;grid-template-columns:repeat(5,1fr)}.row.many>button{padding:0 2px;font-size:13px}button:disabled{opacity:.42;cursor:default}\n#wait{position:fixed"); open(f, 'w').write(s)
    print('done', d)
