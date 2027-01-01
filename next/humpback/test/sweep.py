# sweep.py seconds a.json b.json: many mixtures of two solutions with a little scatter and more variety; the score is red marks of the bench (4 animals) + red lines of humpback.test. Best in out/sweep.json
import sys,json,random,subprocess,os,shutil,re,time,threading
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); T=time.time()+float(sys.argv[1]); a,b=[json.load(open(f))['kv'] for f in sys.argv[2:4]]; R={}
for s in open(B+'/test/spec6.txt').read().replace('\n','').split(','):
    k,r=s.split('='); R[k]=tuple(map(float,r.split(':')[:2]))
rng=random.Random(5); pool=[]; L=threading.Lock()
def draw():
    top=sorted(pool,key=lambda x:x[0])[:8]
    if len(pool)>40 and rng.random()<.75:
        p,q=rng.choice(top)[1],rng.choice(top)[1]; w=rng.random(); sd=.018; v={k:p[k]*w+q[k]*(1-w) for k in p}
    else:
        w=rng.random(); sd=.025; v={k:a.get(k,b[k])*w+b[k]*(1-w) for k in b}; v['leap.vary.rollAt']=rng.uniform(.26,.42); v['leap.vary.zest']=rng.uniform(.14,.22); v['leap.rollAt']=rng.uniform(.17,.33)
    for k,(lo,hi) in R.items():
        if k in v: v[k]=min(hi if 'vary' not in k else .45,max(lo,v[k]+rng.gauss(0,sd)*(hi-lo)))
    return {k:round(x,4) for k,x in v.items()}
def work(i):
    D=f'/tmp/claude-0/sw{i}'; shutil.rmtree(D,ignore_errors=True); os.makedirs(D+'/out'); [shutil.copytree(f'{B}/{d}',f'{D}/{d}') for d in ('src','test','tools')]; [os.symlink(os.path.realpath(f'{B}/{d}'),f'{D}/{d}') for d in ('vendor','assets','node_modules')]; shutil.copy(B+'/package.json',D); base=open(B+'/out/kinds_r5.js').read()
    while time.time()<T:
        with L: v=draw()
        open(D+'/src/life/rig/kinds.js','w').write(base); json.dump({'kv':v},open(D+'/out/v.json','w')); subprocess.run(['python3',D+'/test/apply.py',D+'/out/v.json'])
        X=subprocess.run(['nice','node',D+'/tools/bench.mjs','humpback','leap','5,14,23,31','-b','-v'],capture_output=True,text=True); x=X.stdout; red=re.findall(r'^ *x (.*)$',x,re.M)
        if 'marks,' not in x: print('BENCH FAILED',X.stderr[-400:],flush=True); os._exit(1)
        far=0
        for l in red:
            m=re.search(r'^(.*?) ((?:-?[\d.]+|-)(?: / (?:-?[\d.]+|-))+) .*\((-?[\d.]+) to (-?[\d.]+)\)',l)
            if m: lo,hi=float(m[3]),float(m[4]); far+=sum(min(1,max(lo-float(z),float(z)-hi,0)/(hi-lo)) for z in m[2].split(' / ') if z!='-')
        s=len(red)+.7*far; t=[]
        if s<12.5: y=subprocess.run(['nice','node',D+'/test/humpback.test.mjs'],capture_output=True,text=True).stdout; t=re.findall(r'^RED  (.*?)  ',y,re.M); s+=1.2*len(t)
        else: s+=4
        with L:
            pool.append((s,v,[l[:60] for l in red],t))
            if s<=min(p[0] for p in pool): json.dump({'c':s,'kv':v,'bench':[l[:110] for l in red],'test':t},open(B+'/out/sweep.json','w')); print(len(pool),round(s,2),len(red),len(t),flush=True)
W=[threading.Thread(target=work,args=(i,)) for i in range(4)]; [w.start() for w in W]; [w.join() for w in W]; print('tried',len(pool))
