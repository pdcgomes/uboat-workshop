# The dive map: depth lines every 2 m, what hangs over, sand, blocks, three sights, north, scale, and a cut through the roof. Reads map.json and map_top.bin of make.mjs.
import json, math, numpy as np
from PIL import Image, ImageDraw, ImageFont
H = __file__.rsplit('/', 1)[0] + '/'
M = json.load(open(H + 'map.json')); nx, nz, st, x0, z0, deep = [M[k] for k in ('nx', 'nz', 'step', 'x0', 'z0', 'deep')]
raw = np.fromfile(H + 'map_top.bin', dtype=np.uint8); n = nx * nz
top = np.frombuffer(raw[:4 * n].tobytes(), np.float32).reshape(nz, nx); under = np.frombuffer(raw[4 * n:8 * n].tobytes(), np.float32).reshape(nz, nx); sand = raw[8 * n:].reshape(nz, nx) > 0
D = deep - top
def blur(a, k=2):
    for _ in range(k):
        p = np.pad(a, 1, mode='edge'); a = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:] + 2 * p[1:-1, 1:-1]) / 6
    return a
S, SS = 11, 2; K = S * SS; W, L, T = int(120 * S), 70, 96; PW, PH = W + 2 * L, T + 80 * S + 400
im = Image.new('RGB', (PW * SS, PH * SS), (250, 250, 247)); d = ImageDraw.Draw(im, 'RGBA')
def font(s, b=False): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s * SS)
X = lambda x: (x - x0) * K + L * SS; Z = lambda z: (z - z0) * K + T * SS; INK = (24, 44, 62)
# tint by depth, pale above, darker below; sand warm; light from the north-west
up = lambda a: np.array(Image.fromarray(a.astype(np.float32)).resize((int(120 * K), int(80 * K)), Image.BICUBIC))
Df = up(blur(D, 1)); sf = up(sand.astype(np.float32)); t = np.clip((Df - 4) / 24, 0, 1)[..., None]
band = np.floor(Df / 2) * 2; t = np.clip((band - 4) / 24, 0, 1)[..., None]
rock = np.array([226, 240, 240]) * (1 - t) + np.array([84, 140, 172]) * t; sandc = np.array([252, 244, 214]) * (1 - t) + np.array([196, 196, 168]) * t
g = blur(top, 1); gy, gx = np.gradient(g, st); nrm = 1 / np.sqrt(1 + gx ** 2 + gy ** 2); hill = up((gx * .5 + gy * .5 + .9) * nrm); k = np.clip(.80 + .24 * hill, .62, 1.06)[..., None]
m = np.clip((sf - .35) / .3, 0, 1)[..., None]; col = np.clip((rock * (1 - m) + sandc * m) * k, 0, 255).astype(np.uint8); im.paste(Image.fromarray(col), (int(X(x0)), int(Z(z0))))
d = ImageDraw.Draw(im, 'RGBA'); rng = np.random.default_rng(3)
for _ in range(5200):
    i, j = rng.integers(0, nx), rng.integers(0, nz)
    if sand[j, i]: x, z = X(x0 + (i + rng.random()) * st), Z(z0 + (j + rng.random()) * st); d.ellipse([x - 1.3, z - 1.3, x + 1.3, z + 1.3], fill=(120, 100, 60, 110))
# depth lines: marching squares, joined
def contour(a, lv):
    seg = {}; A = a >= lv
    def cr(j, i, e):
        (p, q), (r, s) = {0: ((j, i), (j, i + 1)), 1: ((j, i + 1), (j + 1, i + 1)), 2: ((j + 1, i), (j + 1, i + 1)), 3: ((j, i), (j + 1, i))}[e]; u = a[p, q]; v = a[r, s]; f = (lv - u) / (v - u); return (round(q + (s - q) * f, 4), round(p + (r - p) * f, 4))
    c = A[:-1, :-1] * 1 + A[:-1, 1:] * 2 + A[1:, 1:] * 4 + A[1:, :-1] * 8
    TB = {1: [(3, 0)], 2: [(0, 1)], 3: [(3, 1)], 4: [(1, 2)], 5: [(3, 0), (1, 2)], 6: [(0, 2)], 7: [(3, 2)], 8: [(2, 3)], 9: [(0, 2)], 10: [(0, 1), (2, 3)], 11: [(1, 2)], 12: [(1, 3)], 13: [(0, 1)], 14: [(3, 0)]}
    for j, i in zip(*np.nonzero((c > 0) & (c < 15))):
        for a1, b1 in TB[int(c[j, i])]:
            p, q = cr(j, i, a1), cr(j, i, b1); seg.setdefault(p, []).append(q); seg.setdefault(q, []).append(p)
    out = []
    while seg:
        ends = [p for p, l in seg.items() if len(l) == 1]; p = ends[0] if ends else next(iter(seg)); l = [p]
        while p in seg and seg[p]:
            q = seg[p].pop(); 
            if not seg[p]: del seg[p]
            if q in seg and p in seg[q]:
                seg[q].remove(p)
                if not seg[q]: del seg[q]
            l.append(q); p = q
        out.append(l)
    return out
Ds = blur(D, 3); marks = []
for lv in range(4, 30, 2):
    for l in contour(Ds, lv):
        ln = sum(math.dist(a, b) for a, b in zip(l, l[1:])) * st
        if ln < 5: continue
        P = [(X(x0 + (x + .5) * st), Z(z0 + (y + .5) * st)) for x, y in l]; main = lv % 10 == 0; d.line(P, fill=INK + (235 if main else 150,), width=5 if main else 2, joint='curve')
        if ln > 30: marks.append((lv, P))
# the roof: what hangs over open water
U = under > .8; lab = blur(U.astype(float), 2)
for l in contour(lab, .5):
    if len(l) > 40:
        P = [(X(x0 + (x + .5) * st), Z(z0 + (y + .5) * st)) for x, y in l]; d.polygon(P, fill=(40, 30, 60, 60))
        for a, b in list(zip(P, P[1:]))[::2]: d.line([a, b], fill=(70, 30, 90), width=5)
for bx, bz, r, kind in M['blocks']:
    R = r * K * .8
    if kind == 'block': P = [(X(bx) + math.cos(a * 1.05 + bx) * R * (.85 + .25 * ((a * 7) % 3) / 2), Z(bz) + math.sin(a * 1.05 + bx) * R * .85) for a in range(6)]; d.polygon(P, fill=(120, 128, 130, 190), outline=INK)
    else: d.ellipse([X(bx) - R, Z(bz) - R, X(bx) + R, Z(bz) + R], outline=(60, 90, 70), width=3)
used = [[X(x0) + 120 * K - 130 * SS, Z(z0), X(x0) + 120 * K, Z(z0) + 110 * SS]] * 1
skip = lambda q: (q[0] > X(x0) + 120 * K - 118 * SS and q[1] < Z(z0) + 118 * SS) or (q[0] > X(x0) + 120 * K - 290 * SS and q[1] > Z(z0) + 80 * K - 76 * SS) or any(abs(q[0] - X(s['x']) - o[0] * SS - 90 * SS) < 110 * SS and abs(q[1] - Z(s['z']) - o[1] * SS) < 34 * SS for s, o in zip(M['sights'], OFF))
OFF = [(150, -150), (190, 60), (170, 110)]
def put(s, x, y, f, fill=INK, pad=5, anchor='mm', back=(250, 250, 247, 225)):
    b = d.textbbox((x, y), s, font=f, anchor=anchor); d.rounded_rectangle([b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad], 6, fill=back); d.text((x, y), s, font=f, fill=fill, anchor=anchor); used.append(b)
for lv, P in marks:
    for want in ((.07, .5, .93) if lv < 8 or lv > 23 else (.05, .95)):
        zt = Z(z0 + 80 * want); q = min(P, key=lambda p: abs(p[1] - zt))
        if abs(q[1] - zt) < 60 and not skip(q) and all(math.hypot(q[0] - (b[0] + b[2]) / 2, q[1] - (b[1] + b[3]) / 2) > 46 for b in used): put(str(lv), *q, font(11, lv % 10 == 0), pad=3)
# sights
RED = (178, 42, 32); off = OFF
for i, s in enumerate(M['sights']):
    x, y = X(s['x']), Z(s['z']); ox, oy = off[i]; tx, ty = x + ox * SS, y + oy * SS
    d.line([x, y, tx, ty], fill=RED, width=4); d.ellipse([x - 24, y - 24, x + 24, y + 24], fill=RED, outline='white', width=4); d.text((x, y), str(i + 1), font=font(14, True), fill='white', anchor='mm')
    a, b = f"{s['name']}, {s['depth']:g} m", s['text']; w = max(d.textlength(a, font=font(15, True)), d.textlength(b, font=font(12))) + 28; d.rounded_rectangle([tx, ty - 44, tx + w, ty + 44], 10, fill=(255, 255, 255, 240), outline=RED, width=3); d.text((tx + 14, ty - 18), a, font=font(15, True), fill=INK, anchor='lm'); d.text((tx + 14, ty + 20), b, font=font(12), fill=(70, 84, 96), anchor='lm')
d.rectangle([X(x0), Z(z0), X(x0) + 120 * K, Z(z0) + 80 * K], outline=INK, width=4)
d.text((L * SS, 20 * SS), 'Wall site, first trial', font=font(24, True), fill=INK); d.text((L * SS, 56 * SS), 'Depth in metres, a line every 2 m, thick at 10 and 20. Invented site, shaped after Andaman numbers. Not for navigation.', font=font(13), fill=(70, 84, 96))
# north and scale, in the sand where nothing else lies
nx_, ny_ = X(x0) + 120 * K - 62 * SS, Z(z0) + 62 * SS; d.ellipse([nx_ - 42 * SS, ny_ - 42 * SS, nx_ + 42 * SS, ny_ + 42 * SS], fill=(255, 255, 255, 235), outline=INK, width=3); d.polygon([(nx_, ny_ - 34 * SS), (nx_ - 11 * SS, ny_ + 20 * SS), (nx_, ny_ + 11 * SS), (nx_ + 11 * SS, ny_ + 20 * SS)], fill=INK); d.text((nx_, ny_ + 31 * SS), 'N', font=font(13, True), fill=INK, anchor='mm')
bx, by = X(x0) + 120 * K - 262 * SS, Z(z0) + 80 * K - 34 * SS; d.rounded_rectangle([bx - 14 * SS, by - 30 * SS, bx + 20 * K + 28 * SS, by + 20 * SS], 8, fill=(255, 255, 255, 235))
for i in range(4): d.rectangle([bx + i * 5 * K, by, bx + (i + 1) * 5 * K, by + 9 * SS], fill=INK if i % 2 == 0 else 'white', outline=INK, width=2)
for v in (0, 10, 20): d.text((bx + v * K, by - 11 * SS), f'{v} m' if v else '0', font=font(11), fill=INK, anchor='mm')
put('shore side', X(x0) + 60 * SS, Z(0), font(12)); put('open sea', X(x0) + 120 * K - 60 * SS, Z(2), font(12))
ly, lx = T * SS + 80 * K + 32 * SS, L * SS
for kind, text in (('roof', 'rock hangs over open water'), ('sand', 'sand'), ('rock', 'rock and coral, darker = deeper'), ('block', 'fallen block'), ('head', 'large coral head')):
    b = [lx, ly - 9 * SS, lx + 26 * SS, ly + 9 * SS]
    if kind == 'roof': d.rectangle(b, fill=(190, 196, 208)); [d.line([lx + k * 5 * SS, b[1], lx + k * 5 * SS + 3 * SS, b[1]], fill=(70, 30, 90), width=5) for k in range(5)]
    elif kind == 'sand': d.rectangle(b, fill=(212, 206, 178))
    elif kind == 'rock': d.rectangle(b, fill=(150, 184, 202))
    elif kind == 'block': d.polygon([(b[0] + 4, ly), (b[0] + 20, b[1]), (b[2] - 12, b[1] + 4), (b[2] - 4, ly + 6), (b[2] - 18, b[3]), (b[0] + 14, b[3] - 4)], fill=(120, 128, 130), outline=INK)
    else: d.ellipse([lx + 8, b[1], lx + 8 + 18 * SS, b[3]], outline=(60, 90, 70), width=3)
    d.text((lx + 34 * SS, ly), text, font=font(12), fill=INK, anchor='lm'); lx += (34 + 34) * SS + d.textlength(text, font=font(12))
# the cut A to B through the roof, and the plain slope beside it
cy = T * SS + 80 * K + 62 * SS; y = Z(M['cuts'][0][0])
for a, s in ((X(x0) + 6, 'A'), (X(x0) + 120 * K - 6, 'B')): d.line([a, y, a + (40 if s == 'A' else -40), y], fill=RED, width=6); put(s, a + (58 if s == 'A' else -58), y, font(14, True), RED)
c = np.array(M['cuts'][0][1]); h, w = c.shape; pic = np.zeros((h, w, 4), np.uint8); pic[c == 1] = (120, 138, 144, 255); pic[c == 2] = (226, 212, 166, 255); pic[c == 0] = (222, 236, 242, 255); ph = int(h * .2 * K * .98); P = Image.fromarray(pic[::-1]).resize((int(w * .2 * K), int(h * .2 * K)), Image.BICUBIC); im.paste(P, (int(X(x0)), int(cy)), P); d = ImageDraw.Draw(im, 'RGBA')
for v in range(0, 29, 4):
    yy = cy + v * K; d.line([X(x0), yy, X(x0) + 120 * K, yy], fill=INK + (70,), width=1); d.text((X(x0) - 8 * SS, yy), str(v), font=font(11), fill=INK, anchor='rm')
d.rectangle([X(x0), cy, X(x0) + 120 * K, cy + h * .2 * K], outline=INK, width=3); put('Cut A to B through the roof, height and length at the same scale', X(x0) + 14 * SS, cy + 22 * SS, font(13, True), anchor='lm')
edge = M['sights'][1]['x'] - 1.5
for a, b, s, dy in ((-60, edge - 9, 'reef top: corals', 4), (edge + 5, edge + 5, '', 0), (edge + 26, 60, 'sand, falling 4 degrees', 20)):
    if s: put(s, X((a + b) / 2), cy + 7.2 * K if dy == 4 else cy + (dy + 1.5) * K, font(12), pad=4)
put('roof', X(edge + 8), cy + 13.4 * K, font(12), pad=4, anchor='lm'); put('broken rock', X(edge + 13), cy + 20.4 * K, font(12), pad=4, anchor='lm')
im.resize((PW, PH), Image.LANCZOS).save(H + 'map.png'); print('map.png', PW, PH)
