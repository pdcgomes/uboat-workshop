# Draws what motion.mjs recorded: for each movement the stick figure from the side, from above and from ahead, one beside the other in time, and the joints' angles and paces as curves. python3 diver/tools/motion.py <folder> [movement ...]
import json, sys, glob, os
from PIL import Image, ImageDraw, ImageFont
d = sys.argv[1]; names = sys.argv[2:] or [os.path.basename(f)[:-5] for f in sorted(glob.glob(d + '/*.json'))]
try: font = ImageFont.load_default(13)
except TypeError: font = ImageFont.load_default()
STICKS = [('head','neck','k'),('neck','chest','k'),('chest','waist','k'),('waist','hips','k')] + [(a+s,b+s,c) for s,c in (('L','b'),('R','r')) for a,b in (('shoulder','elbow'),('elbow','wrist'),('wrist','index'),('hip','knee'),('knee','ankle'),('ankle','tip'))] + [('shoulderL','shoulderR','k'),('hipL','hipR','k')]
INK = {'k': (60,60,60), 'b': (30,110,200), 'r': (205,70,40)}
VIEWS = [('side', lambda p: (p[0], -p[1])), ('above', lambda p: (p[0], p[2])), ('ahead', lambda p: (p[2], -p[1]))]
for n in names:
    J = json.load(open(f'{d}/{n}.json')); F = J['frames']; N = 12; W, H = 150, 150; S = 62; L = 44
    img = Image.new('RGB', (L + N*W, 3*H + 2*190 + 24), 'white'); g = ImageDraw.Draw(img); g.text((6, 4), f"{n}   {len(F)/30:.1f} s, left blue, right red, body frame", fill='black', font=font)
    for v, (vn, pr) in enumerate(VIEWS):
        g.text((4, 24 + v*H + H//2), vn, fill='black', font=font)
        for i in range(N):
            k = round(i*(len(F)-1)/(N-1)); cx, cy = L + i*W + W//2, 24 + v*H + H//2
            for back, pale in ((8, .75), (4, .5), (0, 0)):
                P = F[max(0, k-back)]['P']
                for a, b, c in STICKS:
                    (x1, y1), (x2, y2) = pr(P[a]), pr(P[b]); col = tuple(int(u + (255-u)*pale) for u in INK[c]); g.line((cx + x1*S, cy + y1*S, cx + x2*S, cy + y2*S), fill=col, width=3 if not back else 1)
                x, y = pr(P['head']); r = 7; 
                if not back: g.ellipse((cx + x*S - r, cy + y*S - r, cx + x*S + r, cy + y*S + r), outline=INK['k'])
            if v == 0: g.text((cx - W//2 + 4, 24 + H - 16), f'{k/30:.1f}', fill=(120,120,120), font=font)
    A = J['angles']; sets = [[('shoulderR',(205,70,40)),('elbowR',(235,150,40)),('wristR',(150,40,140)),('shoulderL',(30,110,200)),('elbowL',(40,170,190)),('head turn',(90,90,90)),('head nod',(170,170,170))], [('hipR',(205,70,40)),('kneeR',(235,150,40)),('ankleR',(150,40,140)),('hipL',(30,110,200)),('kneeL',(40,170,190)),('ankleL',(80,80,200)),('body pitch',(120,120,120))]]
    for q, st in enumerate(sets):
        y0 = 24 + 3*H + q*190
        for half, (what, h) in enumerate((('degrees', 100), ('degrees a second', 80))):
            top = y0 + half*104; data = []
            for k, c in st:
                a = A[k]; data.append((k, c, a if not half else [(a[i+2]-a[i-2])*15 for i in range(2, len(a)-2)]))
            lo = min(min(a) for _, _, a in data); hi = max(max(a) for _, _, a in data); hi = max(hi, lo + 5)
            g.rectangle((L, top, L + N*W - 1, top + h), outline=(210,210,210)); g.text((2, top), f'{hi:.0f}', fill='black', font=font); g.text((2, top + h - 14), f'{lo:.0f}', fill='black', font=font); g.text((L + N*W - 130, top + 2), what, fill=(120,120,120), font=font)
            for j, (k, c, a) in enumerate(data):
                g.line([(L + i*(N*W)/len(a), top + h - 2 - (v - lo)/(hi - lo)*(h - 4)) for i, v in enumerate(a)], fill=c, width=2)
                if not half: g.text((L + 6 + j*95, top + 2), k, fill=c, font=font)
    img.save(f'{d}/{n}.png')
