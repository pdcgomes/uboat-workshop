import json,os,subprocess,re,sys,shutil,concurrent.futures as f
B='/tmp/s/069541952061/scratchpad/fauna/hump2'; a=json.load(open(B+'/out/sweep.json'))['kv']; b=json.load(open(B+'/out/sweep4.json'))['kv']; J=json.load(open(sys.argv[1])); base=open(B+'/out/kinds_flip.js').read()
def run(z):
    i,(n,w,over)=z; D=f'/tmp/s4w{i%4}'; v={k:round(a[k]*(1-w)+b[k]*w,4) for k in b}; v.update(over)
    for q in('rig','measure'): shutil.copy(f'{B}/src/life/rig/{q}.js',f'{D}/src/life/rig/{q}.js')
    open(D+'/src/life/rig/kinds.js','w').write(base); json.dump({'kv':v},open(D+'/out/v.json','w')); subprocess.run(['python3',D+'/test/apply.py',D+'/out/v.json'],check=True)
    x=subprocess.run(['nice','node',D+'/tools/bench.mjs','humpback','leap','5,14,23,31','-b','-v'],capture_output=True,text=True).stdout; y=subprocess.run(['nice','node',D+'/test/humpback.test.mjs'],capture_output=True,text=True).stdout
    json.dump({'kv':v},open(f'{B}/out/bt_{n}.json','w')); g=lambda s: (re.search(s+r'([-\d. /]+)',x) or [0,'?'])[1].strip()
    return f"{n:10} half {g('Roll when half out ')} | seen {g('before it is half out ')} | jerk {g('Jerk of the whole body ')} | red: "+', '.join(re.sub(r'\(.*','',l)[:16]+' '+re.search(r' ((?:-?[\d.]+)(?: / [-\d.]+)+)',l)[1] for l in re.findall(r'^ *x (.*)$',x,re.M) if not l.startswith('Jerk') and not l.startswith('Roll when'))+' | test '+str(re.findall(r'^RED +(.{40})',y,re.M))+' rolls '+re.search(r'weight is out, deg +([\d ]+)',y)[1].strip()
L=list(enumerate(J))
def lane(k): return [print(run(z),flush=True) for z in L if z[0]%4==k]
with f.ThreadPoolExecutor(4) as p: list(p.map(lane,range(4)))
