#!/usr/bin/env python3
"""Bakes the diver's body from the MakeHuman base mesh into cards/body.bin.

Source: https://github.com/makehumancommunity/makehuman (data/3dobjs/base.obj, data/rigs/default.mhskel,
data/rigs/default_weights.mhw, data/targets/macrodetails/*.target). These assets are CC0 1.0 (LICENSE.md, part C,
and the licence line inside each file). See cards/SOURCES.md.

Usage: python3 tools/bake_body.py <folder with the downloaded files> <out file>
Needs numpy and pyfqmr (mesh simplification, MIT, used as a tool only).

What it does: adds the young adult targets, turns the mesh into the body frame of the physics (x to the head,
y to the back, z to the right hand, metres, zero between the hip joints, 1.80 m tall), folds the 163 bones of the
default skeleton into 61, cuts the feet off (boots are drawn instead), works out for every corner where it is
along arm and leg (for cuffs, seams, pads), and makes three levels of detail.
"""
import json, struct, sys
import numpy as np, pyfqmr

D, OUT = sys.argv[1].rstrip('/') + '/', sys.argv[2]
V, F, g = [], [], None
for l in open(D + 'base.obj'):
    if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): g = l.split()[1]
    elif l.startswith('f '): F.append((g, [int(x.split('/')[0]) - 1 for x in l.split()[1:]]))
V = np.array(V)
def target(name):
    d = np.zeros_like(V)
    for l in open(D + name + '.target'):
        if l[0] == '#' or not l.strip(): continue
        a = l.split(); d[int(a[0])] = [float(x) for x in a[1:4]]
    return d
ETH = ['caucasian', 'african', 'asian']
man = sum(target(e + '-male-young') for e in ETH) / 3
woman = sum(target(e + '-female-young') for e in ETH) / 3
# morphs: what is added to the man. All carry the joints' helper corners along, so joints move too.
MORPH = {'woman': woman - man, 'heavy': target('universal-male-young-averagemuscle-maxweight'), 'strong': target('universal-male-young-maxmuscle-averageweight')}
V = V + man
quads = [f for g, f in F if g == 'body']; NB = 1 + max(i for f in quads for i in f)
skel = json.load(open(D + 'default.mhskel')); W = json.load(open(D + 'default_weights.mhw'))['weights']
# --- to the body frame
def frame(P): return np.stack([P[:, 1], -P[:, 2], -P[:, 0]], 1)
jraw = lambda P, n: P[skel['joints'][n]].mean(0)
tall = V[:NB, 1].max() - V[:NB, 1].min(); S = 1.8 / tall
zero = (jraw(V, 'upperleg01.L____head') + jraw(V, 'upperleg01.R____head')) / 2
X = frame((V - zero) * S); M = {k: frame(v * S) for k, v in MORPH.items()}
def joint(n, P=None): return (X if P is None else P)[skel['joints'][n]].mean(0)
head = lambda b, P=None: joint(skel['bones'][b]['head'], P); tail = lambda b, P=None: joint(skel['bones'][b]['tail'], P)
# --- bones: ours <- theirs
SIDE = {'L': 'L', 'R': 'R'}
OURS = [('hips', ['root', 'spine05', 'pelvis.L', 'pelvis.R'], 'spine05', 'spine05'), ('waist', ['spine04', 'spine03'], 'spine04', 'spine03'), ('chest', ['spine02'], 'spine02', 'spine02'), ('chest2', ['spine01', 'breast.L', 'breast.R'], 'spine01', 'spine01'),
        ('neck', ['neck01', 'neck02', 'neck03'], 'neck01', 'neck03'), ('head', ['head'], 'head', 'head'), ('jaw', ['jaw', 'special04'], 'jaw', 'jaw')]
for s in 'LR':
    OURS += [('lidU.' + s, ['orbicularis03.' + s], 'orbicularis03.' + s, 'orbicularis03.' + s), ('lidL.' + s, ['orbicularis04.' + s], 'orbicularis04.' + s, 'orbicularis04.' + s)]
for s in 'LR':
    e = lambda n: n + '.' + s
    OURS += [(e('clavicle'), [e('clavicle'), e('shoulder01')], e('clavicle'), e('shoulder01')), (e('cap'), [e('upperarm01')], e('upperarm01'), e('upperarm01')), (e('upperarm'), [e('upperarm02')], e('upperarm01'), e('upperarm02')),
             (e('forearm'), [e('lowerarm01')], e('lowerarm01'), e('lowerarm01')), (e('forearm2'), [e('lowerarm02')], e('lowerarm02'), e('lowerarm02')), (e('hand'), [e('wrist')] + [e('metacarpal%d' % i) for i in range(1, 5)], e('wrist'), e('metacarpal2'))]
    for f in range(1, 6):
        for k in range(1, 4): OURS.append((e('f%d%d' % (f, k)), [e('finger%d-%d' % (f, k))], e('finger%d-%d' % (f, k)), e('finger%d-%d' % (f, k))))
    OURS += [(e('hipcap'), [e('upperleg01')], e('upperleg01'), e('upperleg01')), (e('thigh'), [e('upperleg02')], e('upperleg01'), e('upperleg02')), (e('shin'), [e('lowerleg01'), e('lowerleg02')], e('lowerleg01'), e('lowerleg02')),
             (e('foot'), [e('foot')] + [b for b in skel['bones'] if b.startswith('toe') and b.endswith(s)], e('foot'), e('toe3-1'))]
names = [o[0] for o in OURS]; mine = {}
for i, o in enumerate(OURS):
    for b in o[1]: mine[b] = i
def up(b):  # every other bone goes to the nearest one above it that we keep
    while b not in mine: b = skel['bones'][b]['parent']
    return mine[b]
wt = np.zeros((NB, len(OURS)))
for b, L in W.items():
    i = up(b)
    for v, w in L:
        if v < NB: wt[v, i] += w
wt /= wt.sum(1, keepdims=True)
raw = lambda pre: sum(np.bincount([v for v, w in W[b] if v < NB], [w for v, w in W[b] if v < NB], NB) for b in W if b.startswith(pre))
lips, brow = raw('oris'), raw('oculi')
# --- where along arm and leg: everything is worked out on the right side and mirrored
B = lambda n: names.index(n); P = X[:NB].copy(); sgn = np.where(P[:, 2] < 0, -1., 1.); Pm = P * [1, 1, 1]; Pm[:, 2] = np.abs(Pm[:, 2])
unit = lambda v: v / np.linalg.norm(v)
def chain(pts, e1s, Pm=None):
    if Pm is None: Pm = globals()["Pm"]
    NB = len(Pm)
    """pts: joints of the chain. e1s: for every piece the direction where the angle is zero. Gives for every corner t (pieces along the chain, by the nearest place on it; before the first and after the last it runs on) and (cos, sin) of the angle round."""
    t = np.zeros(NB); cs = np.zeros((NB, 2)); ws = np.zeros(NB); m = len(pts) - 1
    for k in range(m):  # every piece gives its own answer; near a joint the two are mixed by how near each is, so nothing jumps in the crook
        a, b = pts[k], pts[k + 1]; u = unit(b - a); L = np.linalg.norm(b - a); e1 = unit(e1s[k] - u * (e1s[k] @ u)); e2 = np.cross(u, e1)
        r = Pm - a; f = (r @ u) / L; fc = np.clip(f, -9 if k == 0 else 0, 9 if k == m - 1 else 1); d = np.linalg.norm(r - np.outer(fc * L, u), axis=1); w = 1 / (d ** 4 + 1e-9)
        fs = np.clip(f, -9 if k == 0 else -.35, 9 if k == m - 1 else 1.35); rr = r - np.outer(f * L, u); n = np.linalg.norm(rr, axis=1) + 1e-9
        t += w * (k + fs); cs += (w / n)[:, None] * np.stack([rr @ e1, rr @ e2], 1); ws += w
    return t / ws, cs / (np.linalg.norm(cs, axis=1, keepdims=True) + 1e-9)
sh, el, wr, kn3, tip = head('upperarm01.R'), head('lowerarm01.R'), head('wrist.R'), head('finger3-1.R'), tail('finger3-3.R')
hinge = unit(np.cross(el - sh, wr - el)); across = unit(head('finger2-1.R') - head('finger5-1.R'))
fing = ['hand'] + ['f%d%d' % (f, k) for f in range(1, 6) for k in range(1, 4)]
ARM = ([sh, el, wr, tip], [hinge, hinge, across]); tA, aA = chain(*ARM)
wA = np.minimum(1, sum(np.where(sgn > 0, wt[:, B(n + '.R')], wt[:, B(n + '.L')]) for n in ['cap', 'upperarm', 'forearm', 'forearm2'] + fing))
hp, kn, an, toe = head('upperleg01.R'), head('lowerleg01.R'), head('foot.R'), tail('toe3-3.R') if 'toe3-3.R' in skel['bones'] else tail('foot.R')
out_ = np.array([0, 0, 1.]); LEG = ([hp, kn, an, toe], [out_, out_, out_]); tL, aL = chain(*LEG)
wL = np.minimum(1, sum(np.where(sgn > 0, wt[:, B(n + '.R')], wt[:, B(n + '.L')]) for n in ['hipcap', 'thigh', 'shin', 'foot']))
wH = wt[:, [B(n) for n in ['head', 'jaw', 'lidU.L', 'lidU.R', 'lidL.L', 'lidL.R']]].sum(1) + .5 * wt[:, B('neck')]
# --- faces: quads to triangles; the feet go (boots are drawn as kit)
foot = wt[:, B('foot.L')] + wt[:, B('foot.R')]
tris = np.array([t for q in quads if max(foot[q]) < .98 or min(tL[q]) < 1.93 for t in ((q[0], q[1], q[2]), (q[0], q[2], q[3]))])
def normals(P, T):
    n = np.zeros_like(P); c = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    for k in range(3): np.add.at(n, T[:, k], c)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)
N0 = normals(P, tris)
if (N0[:, 1] * P[:, 1]).sum() < 0: tris = tris[:, ::-1].copy(); N0 = -N0  # faces must look outward
def top4(w):
    i = np.argsort(-w, 1)[:, :4]; v = np.take_along_axis(w, i, 1); v = np.round(v / v.sum(1, keepdims=True) * 255); v[:, 0] += 255 - v.sum(1); return i.astype(np.uint8), v.astype(np.uint8)
def pack(ids, T):
    """One level: the corners ids (of the full mesh, or new places with a nearest full corner) and triangles T."""
    p, src = ids; n = normals(p, T); same = ((p - P[src]) ** 2).sum(1) < 1e-12; n[same] = N0[src[same]]; si, sw = top4(wt[src]); u8 = lambda a: np.clip(np.round(a * 255), 0, 255).astype(np.uint8)
    pm = p.copy(); pm[:, 2] = np.abs(pm[:, 2]); ta, aa = chain(ARM[0], ARM[1], pm); tl, al = chain(LEG[0], LEG[1], pm)  # where along arm and leg: from the corner's own place, so that lines across a limb run straight
    reg = np.stack([u8(wA[src]), u8(wL[src]), u8(np.minimum(1, wH[src])), u8(np.clip(lips[src], 0, 1))], 1)
    tt = np.clip(np.round(np.stack([ta, tl], 1) * 4096), -32767, 32767).astype(np.int16)
    ang = np.clip(np.round(np.concatenate([aa, al], 1) * 127), -127, 127).astype(np.int8)
    extra = np.stack([u8(np.clip(brow[src], 0, 1)), u8(sgn[src] * .5 + .5), np.zeros(len(src), np.uint8), np.zeros(len(src), np.uint8)], 1)
    nn = np.concatenate([np.round(n * 127).astype(np.int8), np.zeros((len(n), 1), np.int8)], 1)
    mor = [np.clip(np.round(M[k][src] * 32767 / .08), -32767, 32767).astype(np.int16) for k in M]
    parts = [p.astype('<f4'), nn, si, sw, reg, tt.astype('<i2'), ang, extra] + [m.astype('<i2') for m in mor] + [T.astype('<u2')]
    return parts
def level(T, keep):
    """Fewer triangles; every new corner takes what the nearest old one knows."""
    used = np.unique(T); re = -np.ones(NB, int); re[used] = np.arange(len(used)); p = P[used]; T2 = re[T]
    if keep >= 1: return (p, used), T2
    s = pyfqmr.Simplify(); s.setMesh(p, T2); s.simplify_mesh(target_count=int(len(T2) * keep), aggressiveness=5, preserve_border=True, verbose=False); q, t, _ = s.getMesh()
    src = np.array([used[np.argmin(((p - v) ** 2).sum(1))] for v in q]); return (q, src), t
# near: everything, but hands and head stay whole while the rest loses a quarter. middle and far: all thinned.
fine = (wH > .5) | (tA > 1.86) & (wA > .5)
def split(T, keepFine, keepRest):
    isf = fine[T].all(1); a, ta = level(T[isf], keepFine); b, tb = level(T[~isf], keepRest)
    return (np.concatenate([a[0], b[0]]), np.concatenate([a[1], b[1]])), np.concatenate([ta, tb + len(a[0])])
levels = [split(tris, 1, .60), split(tris, .30, .22), level(tris, .045)]
# --- the file: a text head, then the numbers
bones = []
for n, _, h, t in OURS:
    bones.append({'name': n, 'head': [round(float(x), 5) for x in head(h)], 'tail': [round(float(x), 5) for x in tail(t)], 'move': {k: [round(float(x), 5) for x in head(h, M[k])] + [round(float(x), 5) for x in tail(t, M[k])] for k in M}})
eye = {}
for s in 'lr':
    e = np.array(sorted(set(i for g, f in F if g == 'helper-%s-eye' % s for i in f))); c = X[e].mean(0); eye[s.upper()] = {'at': [round(float(x), 5) for x in c], 'r': round(float(np.linalg.norm(X[e] - c, axis=1).max()), 5)}
marks = {'mouth': ((head('oris05') + head('oris01')) / 2).tolist(), 'lipUp': head('oris05').tolist(), 'lipLow': head('oris01').tolist(), 'headTop': P[np.argmax(P[:, 0])].tolist(), 'knuckles': {s: [head('finger%d-1.%s' % (f, s)).tolist() for f in range(2, 6)] for s in 'LR'}, 'tips': {s: [tail('finger%d-3.%s' % (f, s)).tolist() for f in range(1, 6)] for s in 'LR'}}
blob = b''; info = {'source': 'MakeHuman base mesh, skeleton and weights, CC0 1.0', 'bones': bones, 'eyes': eye, 'marks': marks, 'morphs': list(M), 'morphScale': .08, 'levels': []}
for (ids, T) in levels:
    parts = pack(ids, T); n = len(ids[0]); info['levels'].append({'at': len(blob), 'corners': n, 'triangles': len(T)})
    for a in parts:
        b = a.tobytes(); blob += b + b'\0' * (-len(b) % 4)
txt = json.dumps(info, separators=(',', ':')).encode(); txt += b' ' * (-len(txt) % 4)
open(OUT, 'wb').write(struct.pack('<I', len(txt)) + txt + blob)
print('bones', len(OURS), 'levels', [(l['corners'], l['triangles']) for l in info['levels']], 'bytes', 4 + len(txt) + len(blob))
for n in ['hips', 'waist', 'chest', 'chest2', 'neck', 'head', 'clavicle.R', 'cap.R', 'upperarm.R', 'forearm.R', 'hand.R', 'hipcap.R', 'thigh.R', 'shin.R', 'foot.R']: print(n.ljust(12), bones[B(n)]['head'], bones[B(n)]['tail'])
print('eyes', eye, 'mouth', np.round(marks['mouth'], 3), 'top', np.round(marks['headTop'], 3), 'back at chest', P[(abs(P[:, 0] - .35) < .03)][:, 1].max(), 'belly', P[(abs(P[:, 0] - .15) < .03) & (abs(P[:,2])<.1)][:, 1].min(), 'chest front', P[(abs(P[:, 0] - .38) < .03)& (abs(P[:,2])<.1)][:, 1].min())
