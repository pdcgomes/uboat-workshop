# apply.py best.json...: writes the numbers of a search into the humpback in kinds.js
import json,re,sys,os
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/life/rig/kinds.js'); t=open(p).read()
for f in sys.argv[1:]:
    for a,v in json.load(open(f))['kv'].items():
        i=t.index('humpback: {'); g,n=a.split('.',1); j=t.index(g+': {',i); e=min(x for x in (t.find("src: '",j),t.find('marks:',j)) if x>0); s=t[j:e]
        if re.match(r'settle\.\d',n):
            m=re.search(r'settle: \[([^\]]*)\]',s); q=m[1].split(','); q[int(n[-1])]=' '+str(v); s=s[:m.start(1)]+','.join(q).strip()+s[m.end(1):]; c=1
        elif n.startswith('vary.'):
            m=re.search(r'vary: \{[^}]*\}',s); z,c=re.subn(r'(?<![A-Za-z])'+n[5:]+r': [\d.]+',n[5:]+': '+str(v),m[0]); s=s[:m.start()]+z+s[m.end():]
        elif n.startswith('shoulder.'):
            j=t.index('shoulder: {',j); e=t.index("src: '",j); s=t[j:e]; s,c=re.subn(r'(?<![A-Za-z])'+n[9:]+r': [\d.]+',n[9:]+': '+str(v),s,count=1); assert c
        elif n=='keel.0': s,c=re.subn(r'keel: \[-?[\d.]+',f'keel: [{v}',s,count=1)
        else: s,c=re.subn(r'(?<![A-Za-z0-9])'+n+r': -?\.?[\d.]+',f'{n}: {v}',s,count=1)
        if not c: s=re.sub(r'\{',f'{{ {n}: {v},',s,count=1)
        t=t[:j]+s+t[e:]
open(p,'w').write(t)
