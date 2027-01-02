import json,sys,os
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as p
fs=[m for m in (2,6,20,50,100) if os.path.exists(f'axi_{m}.json')]
f,a=p.subplots(len(fs),9,figsize=(12,1.5*len(fs)))
for i,m in enumerate(fs):
    s=json.load(open(f'axi_{m}.json'))['shapes']; n=len(s)
    for k in range(9):
        q=s[min(n-1,round((n-1)*(k+1)/9))]; x=[c[0] for c in q['p']]; y=[c[1] for c in q['p']]; A=a[i][k]; A.fill(x+[-v for v in x[::-1]],y+y[::-1],'#8cc'); A.set_xlim(-1,1); A.set_ylim(-.9,.7); A.set_aspect('equal'); A.axis('off'); A.set_title(f"{m} mm {q['t']:.2f}s",fontsize=7)
p.tight_layout(); p.savefig('shapes.png',dpi=80)
