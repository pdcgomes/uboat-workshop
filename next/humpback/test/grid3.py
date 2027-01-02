# grid3.py list : each line "name {KX}", four at a time
import subprocess,sys,concurrent.futures as f
L=[l.rstrip('\n').split(' ',1) for l in open(sys.argv[1]) if l.strip()]
with f.ThreadPoolExecutor(4) as p:
    for r in p.map(lambda a: subprocess.run(['bash','test/grid3.sh']+a,capture_output=True,text=True).stdout,L): print(r,end='',flush=True)
