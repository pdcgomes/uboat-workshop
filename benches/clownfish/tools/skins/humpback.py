"""Makes assets/skins/humpback.webp, the marks on the humpback's skin, from five free photographs (assets/skins/SOURCES.md).
python3 humpback.py FOLDER_WITH_PHOTOGRAPHS OUT.webp     needs numpy, scipy, opencv, pillow

No colours are kept, only masks. Places in the picture (1024 x 1024, y downwards):
  flukes from below    0,0     512 x 256 the left half, 512,0 the right: across the half span (0 at the notch), down the chord from the front edge to the rear
                       r: how far inside the white (127 = its edge, 1 step = EDGE/127 px, so the edge can be shifted and stays sharp near by)   g: 0   b: barnacles
  flipper's pale side  0,256   1024 x 192, root to tip, front edge to rear edge                r: as above   g: soft grey in the white   b: barnacles
  back                 0,448   512 x 512, a piece of 480 without seam (it goes on for 16 all round), 2 m wide
                       r: dark skin with ragged darker fields (127 = middle)   g: pale mottled skin by the fin   b: rings and dots
  broad fields         0,960   128 x 64 each: flukes left, right; 256,960 256 x 64 the flipper: r: way to the border of the white without its islands (1 step = WIDE/127 px of the fields above), g: ochre film, soft (flukes), b: shading in the white
  scars                512,960 64 x 64 each, eight: broken rings, a cut, a pair of nicks, 15 cm wide, as they lie there       all three alike
  throat, whole front  512,448 256 x 512, chin above, 2 m long                                    r: white marks (as above)   g: barnacles   b: tone
  throat, near         768,448 256 x 512, folds upright, 1.1 m long                               r: white marks (as above)   g: 0           b: tone
"""
import sys
import numpy as np, cv2
from scipy import ndimage as nd
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]; EDGE = 14.; WIDE = 64.; rnd = np.random.default_rng(5)
load = lambda i: cv2.cvtColor(cv2.imread(f'{SRC}/humpback_{i}.jpg'), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
grey = lambda a: a @ np.float32([.3, .59, .11])
blur = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def even(l, m, s):  # divided by its own strong blur, reckoned only where m is skin
    m = m.astype(np.float32); return l / np.maximum(blur(l * m, s) / np.maximum(blur(m, s), 1e-3), 1e-3)
def inside(m, k):  # k: pixels of m to one of the picture. signed way to the edge, 0..1 with .5 on the edge
    m = m > .5; return np.clip(.5 + .5 * (nd.distance_transform_edt(m) - nd.distance_transform_edt(~m)) / k / EDGE, 0, 1).astype(np.float32)
def broad(m, k):
    m = blur(m.astype(np.float32), 6.) > .5
    for on in (True, False): lab, n = nd.label(m == on); size = nd.sum(m == on, lab, range(1, n + 1)); m = np.where(np.r_[0, size][lab] * (m == on) > 0, np.where(np.r_[0, size][lab] < .02 * m.size, not on, m), m).astype(bool)   # without its islands
    return np.clip(.5 + .5 * (nd.distance_transform_edt(m) - nd.distance_transform_edt(~m)) / k / WIDE, 0, 1).astype(np.float32)
def shading(l, m): m = nd.binary_erosion(m, iterations=6).astype(np.float32); near = lambda s: blur(l * m, s) / np.maximum(blur(m, s), 1e-3); return np.clip(.5 + 2.5 * (1 - near(9.) / np.maximum(near(170.), .05)), 0, 1) * (blur(m, 9.) > .15) + .5 * (blur(m, 9.) <= .15)
def fit(a, w, h): return cv2.resize(a.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA)
def chart(a, mx, my): return cv2.remap(a, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
atlas = np.zeros((1024, 1024, 3), np.float32)
def put(x, y, *c):
    for i, a in enumerate(c): atlas[y:y + a.shape[0], x:x + a.shape[1], i] = np.clip(a, 0, 1)

# ---- flukes: both edges of each half traced by eye, tip first
a = load(3)
FRONT = [[(138, 470), (143, 505), (155, 550), (180, 592), (222, 634), (270, 672), (330, 712), (400, 760), (480, 806), (560, 845), (640, 880), (720, 910), (800, 930), (948, 950)],
         [(1841, 440), (1836, 480), (1818, 520), (1790, 555), (1740, 590), (1680, 630), (1610, 675), (1530, 720), (1440, 768), (1350, 812), (1260, 856), (1190, 890), (1110, 918), (948, 950)]]
REAR = [[(138, 445), (146, 415), (165, 385), (190, 362), (205, 357), (218, 385), (232, 418), (250, 440), (300, 447), (370, 460), (440, 474), (510, 498), (580, 530), (640, 560), (700, 586), (770, 603), (850, 622), (905, 630), (948, 662)],
        [(1841, 425), (1838, 392), (1822, 362), (1803, 349), (1782, 368), (1768, 402), (1735, 425), (1690, 436), (1630, 440), (1560, 446), (1500, 462), (1430, 486), (1360, 513), (1290, 545), (1210, 570), (1130, 592), (1060, 612), (1000, 630), (948, 662)]]
for k in (0, 1):
    W, H, q = 512, 256, 4; f, r = np.array(sorted(FRONT[k]), float), np.array(sorted(REAR[k]), float); lo, hi = f[0, 0], f[-1, 0]; xs = np.linspace(lo, hi, 400)
    yf, yr = np.interp(xs, f[:, 0], f[:, 1]), np.interp(xs, r[:, 0], r[:, 1]); mid = nd.gaussian_filter1d((yf + yr) / 2, 6); way = np.r_[0, np.cumsum(np.hypot(np.diff(xs), np.diff(mid)))]; way /= way[-1]
    if k == 0: way = 1 - way                                             # 0 at the notch, 1 at the tip
    o = np.argsort(way); u = (np.arange(W * q) + .5) / (W * q); x = np.interp(u, way[o], xs[o]); v = ((np.arange(H * q) + .5) / (H * q))[:, None]
    p = chart(a, np.tile(x, (H * q, 1)), np.interp(x, xs, yf)[None] * (1 - v) + np.interp(x, xs, yr)[None] * v)
    sat = p.max(2) - p.min(2); red = p[..., 0]; U = np.tile(u, (H * q, 1)); shell = step(.05, .12, sat) * step(.3, .45, grey(p)) * step(.86, .90, U + .05 * (np.abs(v - .5) - .5))
    white = blur(red, 2.) > .47; white &= shell < .5; film = np.clip((p[..., 0] - p[..., 2] - .08) / .42, 0, 1) * (U < .80) * (1 - shell)
    put(512 * k, 0, fit(inside(white, q), W, H), np.zeros((H, W)), fit(shell, W, H))
    film = np.maximum(blur(film, 6.), .8 * cv2.GaussianBlur(film, (0, 0), sigmaX=9., sigmaY=95.))   # drawn out along the flow
    put(128 * k, 960, fit(broad(white, q), 128, 64), fit(film, 128, 64), fit(shading(grey(p), white & (film < .12)), 128, 64))

# ---- flipper: both edges traced by eye, [down the picture, across]; its great knobs are laid on the animal's own (KNOB: share of the length here, there)
a = load(4)[20:1440, 1700:2340]; TAIL = np.array([(18, 130), (40, 95), (80, 85), (110, 98), (150, 112), (200, 126), (250, 146), (300, 155), (350, 172), (400, 187), (500, 196), (600, 210), (700, 222), (800, 237), (900, 250), (960, 268), (1000, 282), (1050, 287), (1100, 299), (1200, 303), (1250, 292), (1330, 270)], float)
HEAD = np.array([(18, 190), (40, 232), (80, 288), (100, 301), (130, 316), (150, 340), (190, 358), (220, 368), (240, 390), (290, 402), (340, 408), (400, 433), (450, 456), (480, 508), (520, 520), (560, 494), (600, 508), (640, 511), (700, 515), (760, 522), (800, 525), (850, 541), (900, 566), (940, 578), (970, 570), (1000, 549), (1100, 545), (1200, 545), (1330, 543)], float)
KNOB = [[0, .31, .63, .825, .88, 1], [0, .335, .611, .818, .886, 1]]; W, H, q = 1024, 192, 3; u = np.interp((np.arange(W * q) + .5) / (W * q), KNOB[1], KNOB[0]); v = ((np.arange(H * q) + .5) / (H * q))[:, None]; y = 1330 - u * (1330 - 18)
p = chart(a, np.interp(y, *HEAD.T)[None] * (1 - v) + (np.interp(y, *TAIL.T)[None] + 2) * v, np.tile(y, (H * q, 1))); l = grey(p); shell = blur(step(.05, .14, p[..., 0] - p[..., 2]) * step(.2, .35, l), 3.); white = (blur(l, 1.5) > .27) & (shell < .5)
cloud = np.clip((1.02 - even(l, white, 60)) * 3.5, 0, 1) * nd.binary_erosion(white, iterations=4); put(0, 256, fit(inside(white, q), W, H), fit(blur(cloud, 3.), W, H), fit(shell, W, H))
put(256, 960, fit(broad(white, q), 256, 64), np.zeros((64, 256)), fit(shading(l, white), 256, 64))

# ---- back: evened out, rings and dots taken off and scattered again, the skin itself laid anew from overlapping pieces on a ring in both ways
a = load(1)[1000:1600, 1000:2600]; l = cv2.medianBlur((grey(a) * 255).astype(np.uint8), 3).astype(np.float32) / 255; skin = np.zeros(l.shape, np.uint8)
cv2.fillPoly(skin, [np.array([(330, 385), (560, 280), (830, 180), (1000, 112), (1120, 105), (1160, 170), (1290, 235), (1460, 318), (1370, 335), (1262, 340), (1190, 335), (1120, 390), (880, 442), (620, 482), (330, 490), (260, 460)])], 1)
lone = even(l, skin, 13); mark = ((lone > 1.42) & (skin > 0)).astype(np.uint8); bare = cv2.inpaint((np.clip(l, 0, 1) * 255).astype(np.uint8), nd.binary_dilation(mark, iterations=3).astype(np.uint8), 5, cv2.INPAINT_TELEA).astype(np.float32) / 255
def woven(t, ok, N=480, S=60, O=36):
    B = S + O; out = np.zeros((N, N), np.float32); full = np.zeros((N, N), bool); good = nd.uniform_filter(ok.astype(np.float32), B) > .985; ys, xs = np.nonzero(good[B // 2:-B // 2, B // 2:-B // 2]); ex = np.minimum(np.arange(B), np.arange(B)[::-1]) / O; w = np.clip(np.minimum.outer(ex, ex), 0, 1); used = []
    for j in range(N // S):
        for i in range(N // S):
            Y, X = np.ix_((np.arange(B) + j * S) % N, (np.arange(B) + i * S) % N); old, had = out[Y, X], full[Y, X]; best = None
            for n in rnd.integers(0, len(ys), 500):
                c = t[ys[n]:ys[n] + B, xs[n]:xs[n] + B]; near = sum(max(0, 1 - np.hypot(ys[n] - a, xs[n] - b) / 45) for a, b in used); lc, lo_ = blur(c.copy(), 3.), blur(old.copy(), 3.); e = (((lc - lo_)[had] ** 2).mean() if had.any() else 0) + .006 * near
                if best is None or e < best[0]: best = (e, c, ys[n], xs[n])
            c = best[1].copy(); used.append(best[2:]); k = np.where(had, w, 1.).astype(np.float32); k = np.clip((k - .5) * 3 + .5 + (blur(rnd.standard_normal((B, B)).astype(np.float32), 4.) * 7), 0, 1); k = np.where(had, np.where(w <= .03, 0, k), 1).astype(np.float32); k = np.where(had, blur(k, 1.), 1); out[Y, X] = old * (1 - k) + c * k; full[Y, X] = True
    return out
K = .72; sm = lambda z: cv2.resize(z, None, fx=K, fy=K, interpolation=cv2.INTER_AREA); xx = np.arange(l.shape[1])[None]; dark, pale = skin * (xx < 1130), skin * (xx > 800)
def tone(m, s): z = np.log(np.maximum(even(bare, m, s), .05)); g = z[m > 0]; return np.clip(.5 + (z - np.median(g)) / (2 * 2.4 * g.std()), 0, 1).astype(np.float32)
T1, T2 = woven(sm(tone(dark, 90.)), sm(dark.astype(np.float32)) > .9), woven(sm(tone(pale, 60.)), sm(pale.astype(np.float32)) > .9)
RINGS = [(399, 433), (283, 523), (388, 502), (617, 403), (794, 465), (720, 462), (657, 466), (815, 362), (852, 352), (858, 397), (914, 264), (938, 281), (984, 313), (1001, 346), (1076, 285), (449, 383), (817, 432), (944, 428), (780, 349), (713, 388), (846, 231), (784, 277), (455, 343), (1050, 262), (853, 323), (944, 398)]; DOTS = [(1182, 376), (510, 300), (320, 518), (625, 470), (500, 388), (770, 205), (890, 130), (690, 330), (560, 420), (1120, 262), (1028, 300), (905, 300)]; SCARS = [(770, 202), (850, 235)]
g = grey(a); own = []
for (x, y), r in [(p, 15) for p in RINGS] + [(p, 9) for p in DOTS]: c = g[y - r - 4:y + r + 5, x - r - 4:x + r + 5]; Y, X = np.mgrid[-r - 4:r + 5, -r - 4:r + 5]; c = np.clip((c / np.median(c) - 1.22) / .75, 0, 1) * step(r + 3, r - 1, np.hypot(X, Y)); own.append(c.astype(np.float32))
def closed(c):  # a ring as it lies there: its middle and its uneven radius are looked up, gaps in it closed faintly, all beside it left out
    n = c.shape[0]; h = n // 2; t = np.arange(72) / 72 * 2 * np.pi; rr = np.arange(3., 14., .5); soft = blur(c, .8); best = (-1,)
    for dy in range(-4, 5):
        for dx in range(-4, 5):
            z = nd.map_coordinates(soft, [h + dy + np.outer(rr, np.sin(t)), h + dx + np.outer(rr, np.cos(t))], order=1); m = np.minimum(z, .5).mean(1); i = m[4:].argmax() + 4; e = m[i] - z[:max(1, i - 4)].mean()
            if e > best[0]: best = (e, dy, dx, i, z)
    _, dy, dx, i, z = best; lo = max(0, i - 3); w = nd.gaussian_filter(z[lo:i + 4], [0, 2], mode=['nearest', 'wrap']) + .02; r = nd.gaussian_filter1d((w * rr[lo:lo + len(w), None]).sum(0) / w.sum(0), 3, mode='wrap'); a = nd.gaussian_filter1d(z[lo:i + 4].max(0), 2, mode='wrap'); a = np.clip(.42 + .7 * a / max(a.max(), .05), 0, 1)
    Y, X = np.mgrid[:n, :n] - h; Y = Y - dy; X = X - dx; k = np.arctan2(Y, X) / (2 * np.pi) * 72 % 72; R = np.interp(k, np.arange(73), np.r_[r, r[0]]); A = np.interp(k, np.arange(73), np.r_[a, a[0]]); return (A * np.exp(-((np.hypot(X, Y) - R) / 1.35) ** 2)).astype(np.float32)
own = [closed(c) for c in own[:len(RINGS)]]
for x, y in SCARS: c = blur(g, .7)[y - 17:y + 18, x - 17:x + 18]; Y, X = np.mgrid[-17:18, -17:18]; c = np.clip((c / np.median(c) - 1.25) / .8, 0, 1) * step(17, 12, np.hypot(X, Y)); lab, k = nd.label(c > .12); s = nd.sum(c, lab, range(1, k + 1)); own.append((c * nd.binary_dilation(lab == 1 + np.argmax(s), iterations=1)).astype(np.float32) * .55)
own[len(RINGS):-len(SCARS)] = [.5 * c for c in own[len(RINGS):-len(SCARS)]]
rings = np.zeros((480, 480), np.float32); room = []
for t in range(4000):
    if len(room) >= 28: break
    big = len(room) < 23; i = rnd.integers(0, len(RINGS)) if big else rnd.integers(len(RINGS), len(own)); c = own[i]; size = .55 * 3 ** rnd.random() if big else .72 + .5 * rnd.random(); r = c.shape[0] * K * .5 * size; x, y = rnd.random(2) * 480 if len(room) % 6 == 0 else (np.array([[120, 150], [330, 260], [180, 390]][rnd.integers(3)]) + rnd.standard_normal(2) * [62, 38]) % 480  # in three loose groups, a few alone
    if any(np.hypot((x - a + 240) % 480 - 240, (y - b + 240) % 480 - 240) < r + e for a, b, e in room): continue
    s = c.shape[0]; M = cv2.getRotationMatrix2D((s / 2 - .5, s / 2 - .5), rnd.random() * 360, size); e = int(np.ceil(s * max(size, 1))); M[:, 2] += (e - s) / 2; z = cv2.warpAffine(c, M, (e, e))
    if big and rnd.random() < .55:  # half of them have a gap, a third to two thirds of the ring
        Y, X = np.mgrid[:e, :e] - (e - 1) / 2; k = np.abs((np.arctan2(Y, X) - rnd.random() * 6.283 + np.pi) % (2 * np.pi) - np.pi) / np.pi; w = .3 + .33 * rnd.random(); z = z * step(w - .12, w + .12, k + .10 * np.sin(5 * np.arctan2(Y, X)))
    z = sm(z) * (.35 + .65 * rnd.random() ** 1.5); Y, X = np.ix_((np.arange(z.shape[0]) + int(y)) % 480, (np.arange(z.shape[1]) + int(x)) % 480); rings[Y, X] = np.maximum(rings[Y, X], z); room.append((x, y, r))
put(0, 448, *[np.pad(z, 16, mode='wrap') for z in (T1, T2, np.clip(rings * 1.2, 0, 1))])

for k, i in enumerate([7, 9, 13, 16, 17, 19, -1, 20]):    # a few single scars, crisp and left broken
    x, y = SCARS[0] if i < 0 else RINGS[i]; c = cv2.resize(g[y - 20:y + 20, x - 20:x + 20], (128, 128), interpolation=cv2.INTER_CUBIC); Y, X = np.mgrid[:128, :128] - 63.5; c = blur(c, 1.2)
    c = np.clip((c / np.median(c) - 1.22) / .75, 0, 1) * step(54, 40, np.hypot(X, Y)); lab, n = nd.label(c > .12); size = nd.sum(c, lab, range(1, n + 1)); c *= nd.binary_dilation(np.isin(lab, 1 + np.nonzero(size > .12 * size.max())[0]), iterations=2); put(512 + 64 * k, 960, *[fit(c / max(np.percentile(c, 99), .3), 64, 64)] * 3)

# ---- throat: white scars that run down the folds, barnacles between them
a = load(6)[600:1070, 370:556]; q = 4; W, H = 256, 512; p = cv2.resize(a, (W * q, H * q), interpolation=cv2.INTER_CUBIC); l = grey(p); sat = p[..., 0] - p[..., 2]; body = np.zeros(l.shape, np.uint8)
edge = np.interp(np.arange(H * q) / (H * q), [0, .05, .2, .45, .62, .8, 1], [.60, .76, .80, .90, .95, 1, 1.02]); body[np.arange(W * q)[None] < (edge * W * q)[:, None] - 14] = 1; body[:int(.035 * H * q)] = 0
shell = blur(step(.13, .22, sat) * step(.30, .42, l), 3.) * body; e = l / np.maximum(blur(l, 45.), .06); white = (blur(l, 2.) > .36) & (shell < .4) & (body > 0) & (e > 1.35)
put(512, 448, fit(inside(white, q), W, H), fit(shell, W, H), fit(np.clip(.5 + .22 * np.log(np.maximum(even(l * ~white + .12 * white, body, 60), .1)), 0, 1), W, H))
a = load(2)[840:2000, 1010:1590]; q = 2; l = cv2.fastNlMeansDenoising((np.clip(grey(a) * 1.6, 0, 1) * 255).astype(np.uint8), None, 7, 5, 15).astype(np.float32) / 255; h, w = l.shape; Y, X = np.mgrid[0:h, 0:w]
body = (X > np.interp(Y, [0, 260, 420, 560, 700, 900, 1160], [40, 40, 90, 170, 260, 340, 400])).astype(np.float32); e = even(l, body, 14); white = (e > 1.5) & (l > .20) & (body > 0) & (even(l, body, 40) > 1.6); white = nd.binary_opening(white, iterations=1)
white = cv2.resize(white.astype(np.float32), (W * q * 2, H * q * 2), interpolation=cv2.INTER_CUBIC); put(768, 448, fit(inside(blur(white, 1.5), q * 2), W, H), np.zeros((H, W)), fit(np.clip(.5 + .3 * np.log(np.maximum(even(l, body, 50), .2)), 0, 1), W, H))

im = Image.fromarray((atlas * 255 + .5).astype(np.uint8)); im.save(OUT, quality=82, method=6, use_sharp_yuv=True) if OUT.endswith('webp') else im.save(OUT, quality=84, subsampling=0, optimize=True)
import os; print(OUT, os.path.getsize(OUT) // 1024, 'KB')
if len(sys.argv) > 3: im.save(sys.argv[3])
