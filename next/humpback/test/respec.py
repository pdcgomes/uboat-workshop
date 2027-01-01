# respec.py best.json spec 'key=lo:hi[:start]' ... : the same ranges, starting where the last search ended
import json,sys
k=json.load(open(sys.argv[1]))['kv']; R={}
for a in open(sys.argv[2]).read().split(','): n,r=a.split('='); r=[float(x) for x in r.split(':')]; R[n]=[r[0],r[1],k.get(n,r[-1])]
for a in sys.argv[3:]: n,r=a.split('='); r=[float(x) for x in r.split(':')]; R[n]=[r[0],r[1],r[2] if len(r)>2 else k.get(n,(r[0]+r[1])/2)]
print(','.join(f'{n}={lo}:{hi}:{min(hi,max(lo,s))}' for n,(lo,hi,s) in R.items()))
