# reads the pictures of stillness.mjs: share of squares of 13 points that moved
import sys,glob,re,collections; import numpy as np; from PIL import Image
D=collections.defaultdict(list)
for f in sorted(glob.glob(sys.argv[1]+'/s*_0.png')):
    m=re.search(r's([\d.]+)_d([\d.]+)_0',f); I=[]
    for j in range(4):
        a=np.asarray(Image.open(f.replace('_0.png',f'_{j}.png')).convert('L'),float)[:598,:390]; b=a.reshape(46,13,30,13).transpose(0,2,1,3).reshape(46,30,169); b=b-b.mean(2,keepdims=True); I.append(b)
    mv=np.zeros((46,30),bool)
    for j in range(1,4):
        n=np.sqrt((I[0]**2).sum(2)*(I[j]**2).sum(2))+40; c=(I[0]*I[j]).sum(2)/n; mv|=(c<.80)&(np.maximum(I[0].std(2),I[j].std(2))>2.5)
    D[float(m[2])].append(mv.mean())
for d in sorted(D,reverse=True): print(f'{d:5} m  '+' '.join(f'{100*x:4.0f}%' for x in D[d])+f'   mean {100*np.mean(D[d]):.0f}%')
