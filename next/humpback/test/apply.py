# apply.py best.json...: writes the numbers of a search into the humpback in kinds.js
import json,re,sys,os
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/life/rig/kinds.js'); t=open(p).read()
for f in sys.argv[1:]:
    for a,v in json.load(open(f))['kv'].items():
        i=t.index('humpback: {'); g,n=a.split('.',1); j=t.index(g+': {',i); e=min(x for x in (t.find("src: '",j),t.find('marks:',j)) if x>0); s=t[j:e]
        if n=='keel.0': s,c=re.subn(r'keel: \[-?[\d.]+',f'keel: [{v}',s,count=1)
        else: s,c=re.subn(r'(?<![A-Za-z0-9])'+n+r': -?\.?[\d.]+',f'{n}: {v}',s,count=1)
        if not c: s=re.sub(r'\{',f'{{ {n}: {v},',s,count=1)
        t=t[:j]+s+t[e:]
open(p,'w').write(t)
