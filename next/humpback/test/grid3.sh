# grid3.sh name KX : ten animals, one line
cd /tmp/s/069541952061/scratchpad/fauna/hump2; KX="$2" nice node test/r3.mjs ${3:-5,14,23,31,41,42,43,44,45,46} > out/g3_$1.txt 2>&1
python3 - "$1" <<'P'
import sys,re,collections
t=open('out/g3_%s.txt'%sys.argv[1]).read().split('\n'); c=collections.Counter(); s=0; n=0
for l in t:
    if '|' in l: s+=float(l.split('|')[1].split()[0]); n+=1; c.update(re.findall(r'\*(\w+)',l))
print('%-12s cost %6.1f'%(sys.argv[1],s/max(n,1)), next((l for l in t if l.startswith('mean')),'FAILED '+t[0][:80]), dict(c))
P
