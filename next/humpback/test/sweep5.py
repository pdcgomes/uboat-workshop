# sweep.py seconds a.json b.json: many mixtures of two solutions with a little scatter and more variety; the score is red marks of the bench (4 animals) + red lines of humpback.test. Best in out/sweep5.json
import sys,json,random,subprocess,os,shutil,re,time,threading
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); T=time.time()+float(sys.argv[1]); a=json.load(open(sys.argv[2]))['kv']; R={}
for s in open(B+'/test/spec6.txt').read().replace('\n','').split(','):
    k,r=s.split('='); R[k]=tuple(map(float,r.split(':')[:2]))
R['leap.rollAt']=(.2,.9); R['leap.spin']=(12,45); R['leap.twist']=(10,40); rng=random.Random(11); pool=[]; L=threading.Lock()
KEYS=['rollAt','vary.rollAt','twist','spin','settle.0','settle.1','settle.2','foresee','seeUp','land','letGo','tip','down','snap','arch','archAir','side','sideUnder','calm','lie','zest','haste','hz','hz2','gain','turn','up','rise','keel.0']; KEYS=['leap.'+k for k in KEYS]; OLD=('Jerk of the whole','Blades lean','Arched toward','Beat in the run','Speed gained','Roll when half')
import glob
S0=[{**a,**json.load(open(f))['kv']} for f in sorted(glob.glob(B+'/out/bt_*.json'))]+[a,{**a,**json.load(open(B+'/out/sweep4.json'))['kv']}]; seeds=S0[:]
def draw():
    top=sorted(pool,key=lambda x:x[0])[:8]
    if len(pool)>40 and rng.random()<.75: p,q=rng.choice(top)[1],rng.choice(top)[1]; w=rng.uniform(-.3,1.3); v={k:p[k]*w+q[k]*(1-w) for k in KEYS}; sd=.03
    else:
        g=seeds.pop(0) if seeds else None; p,q=rng.choice(S0),rng.choice(S0); w=rng.random(); v={k:(g or p)[k]*w+(g or q)[k]*(1-w) for k in KEYS}; sd=0 if g else .02
    for k,(lo,hi) in R.items():
        if k in v and rng.random()<.5: v[k]+=(rng.gauss(0,sd) if sd else 0)*(hi-lo)
    return {k:round(x,4) for k,x in v.items()}
def work(i):
    D=f'/tmp/s5w{i}'; shutil.rmtree(D,ignore_errors=True); os.makedirs(D+'/out'); [shutil.copytree(f'{B}/{d}',f'{D}/{d}') for d in ('src','test','tools')]; [os.symlink(os.path.realpath(f'{B}/{d}'),f'{D}/{d}') for d in ('vendor','assets','node_modules')]; shutil.copy(B+'/package.json',D); base=open(B+'/out/kinds_flip.js').read()
    while time.time()<T:
        with L: v=draw()
        open(D+'/src/life/rig/kinds.js','w').write(base); json.dump({'kv':v},open(D+'/out/v.json','w')); subprocess.run(['python3',D+'/test/apply.py',D+'/out/v.json'])
        X=subprocess.run(['nice','node',D+'/tools/bench.mjs','humpback','leap','5,14,23,31','-b','-v'],capture_output=True,text=True); x=X.stdout; red=re.findall(r'^ *x (.*)$',x,re.M)
        if 'marks,' not in x: print('BENCH FAILED',X.stderr[-400:],flush=True); os._exit(1)
        far=0
        for l in red:
            m=re.search(r'^(.*?) ((?:-?[\d.]+|-)(?: / (?:-?[\d.]+|-))+) .*\((-?[\d.]+) to (-?[\d.]+)\)',l)
            if m: lo,hi=float(m[3]),float(m[4]); far+=sum(min(1,max(lo-float(z),float(z)-hi,0)/(hi-lo)) for z in m[2].split(' / ') if z!='-')
        s=len(red)+.7*far+1.5*sum(not l.startswith(OLD) for l in red); t=[]; rh=[float(z) for z in re.search(r'Roll when half out ([-\d. /]+) ',x)[1].split(' / ')]; s+=.06*max(0,74-sum(rh)/4)
        if s<10: y=subprocess.run(['nice','node',D+'/test/humpback.test.mjs'],capture_output=True,text=True).stdout; t=re.findall(r'^RED  (.*?)  ',y,re.M); s+=2.5*len(t); q=[float(z) for z in re.search(r'rolled over when half of its weight is out, deg +([\d ]+?) +\(',y)[1].split()]; s+=.15*max(0,70-sum(q)/8)
        else: s+=4
        with L:
            pool.append((s,v,[l[:60] for l in red],t))
            if s<=min(p[0] for p in pool): json.dump({'c':s,'kv':v,'bench':[l[:110] for l in red],'test':t},open(B+'/out/sweep5.json','w')); print(len(pool),round(s,2),len(red),len(t),[l[:28] for l in red if not l.startswith(OLD)],rh,flush=True)
W=[threading.Thread(target=work,args=(i,)) for i in range(4)]; [w.start() for w in W]; [w.join() for w in W]; print('tried',len(pool))
