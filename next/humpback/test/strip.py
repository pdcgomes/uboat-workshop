# plain solid body (dark back, pale belly) from the skeleton's joints, from the side; no browser. python3 strip.py out.jpg label=a.json label=b.json [--side -1]
import sys,json,numpy as np
from PIL import Image,ImageDraw
out=sys.argv[1]; side=-1 if '--flip' in sys.argv else 1; rows=[a.split('=') for a in sys.argv[2:] if '=' in a]; W=int(next((a[4:] for a in sys.argv if a.startswith('--w:')),230)); H=int(W*.95)
def rot(q,v):
    x,y,z,w=q; u=np.array([x,y,z]); return v+2*np.cross(u,np.cross(u,v)+w*v)
def mesh(fr,J):
    L=J['L']; P=np.array(fr['P']).reshape(20,4)[:,:3]; Q=np.array(fr['Q']).reshape(20,4); ol=np.array(J['outline'],float); tris=[]
    E=np.array([rot(q,np.array([1.,0,0])) for q in Q]); U=np.array([rot(q,np.array([0,1.,0])) for q in Q]); S=np.array([rot(q,np.array([0,0,1.])) for q in Q])
    def at(s):
        x=min(max(s,0),1)*19; i=min(18,int(x)); t=x-i; return [A[i]*(1-t)+A[i+1]*t for A in (P,E,U,S)]
    ss=np.concatenate([np.linspace(0,.12,7),np.linspace(.16,1,34)]); n=20; rings=[]
    for s in ss:
        p,e,u,w=at(s); h=np.interp(s,ol[:,0],ol[:,1])*L; b=np.interp(s,ol[:,0],ol[:,2])*L; rings.append([(p+u*h*np.cos(a)+w*b*np.sin(a),np.cos(a),np.sin(a)) for a in np.linspace(0,2*np.pi,n,endpoint=False)])
    for i in range(len(ss)-1):
        for k in range(n):
            a,b,c,d=rings[i][k],rings[i][(k+1)%n],rings[i+1][(k+1)%n],rings[i+1][k]; g=(a[1]+b[1])/2; col=(62,66,72) if g>-.35 or ss[i]>.62 and g>-.8 else (205,205,198); 
            if g<-.35 and ss[i]<.55 and k%2: col=(165,166,162)
            tris.append(([a[0],b[0],c[0],d[0]],col))
    F=J['flip']; 
    for sd in (0,1):
        sg=-1 if sd else 1; d,tw,sw=fr['F'][sd*4:sd*4+3]; p,e,u,w=at(F['at']); p=p+w*sg*.075*L-u*.03*L; dr=w*sg*np.cos(d)*np.cos(sw)+u*np.sin(d)-e*np.sin(sw); dr/=np.linalg.norm(dr); c=e-dr*np.dot(e,dr); c/=np.linalg.norm(c); nn=np.cross(c,dr); c=c*np.cos(tw)+nn*np.sin(tw); sp=F['span']*L; ch=F['chord']*L/2; prev=None
        for t in np.linspace(0,1,7):
            g=ch*(1-.6*t**2)*(1 if t<1 else .3); m=p+dr*sp*t-e*.1*sp*t*t; q=(m+c*g,m-c*g)
            if prev: tris.append(([prev[0],q[0],q[1],prev[1]],(226,226,220)))
            prev=q
    p,e,u,w=at(.94); p2,e2,u2,w2=at(1.); hs=J['fluke']*L/2
    for sg in (1,-1):
        prev=None
        for t in np.linspace(0,1,6): le=p-e*(.055*L*t**1.2)+w*sg*hs*t; te=p2+w2*sg*hs*t-e2*(.02*L*np.sin(t*np.pi)*-1+.0*L) ; te=te if t<1 else le-e2*.01*L; q=(le,te); 
        for t in np.linspace(0,1,6):
            le=p-e*(.055*L*t**1.2)+w*sg*hs*t; te=p2+w2*sg*hs*t+e2*.018*L*np.sin(t*np.pi)*(1 if t<1 else 0); te=te if t<1 else le-e2*.008*L
            if prev: tris.append(([prev[0],le,te,prev[1]],(70,74,80)))
            prev=(le,te)
    p,e,u,w=at(.64); h=np.interp(.64,ol[:,0],ol[:,1])*L; tris.append(([p+u*h*.95+e*.03*L,p+u*(h+.03*L)-e*.015*L,p+u*(h+.02*L)-e*.03*L,p+u*h*.9-e*.05*L],(50,54,60))); return P,E,tris
img=Image.new('RGB',(0,0)); R=[]
for lab,f in rows:
    J=json.load(open(f)); L=J['L']; fs=J['frames']; im=Image.new('RGB',(W*len(fs),H+16),(196,212,222)); 
    P0=np.array(fs[len(fs)//3]['P']).reshape(20,4)[:,:3]; h=P0[0]-P0[19]; h[1]=0; 
    # the way it goes: from the first frame to the last
    c=lambda fr:np.array(fr['P']).reshape(20,4)[8,:3]
    h=c(fs[-1])-c(fs[0]); h[1]=0; h/=np.linalg.norm(h); v=-np.cross(h,[0,1,0])*side # as an eye sees it (before 1 Jan, second round, left and right were mirrored)
    if lab.endswith('_front'): h,v=np.cross(-h,[0,1,0]),-h # it comes towards us
    if side<0: pass
    sc=W/1.15/L*.98
    for i,fr in enumerate(fs):
        P,E,T=mesh(fr,J); cx=(P[:,0].mean()*h[0]+P[:,2].mean()*h[2]); cell=Image.new('RGB',(W*2,(H)*2),(196,212,222)); dr=ImageDraw.Draw(cell); wl=H*.66*2; dr.rectangle([0,wl,W*2,H*2],fill=(70,98,116))
        px=lambda q:((( q[0]*h[0]+q[2]*h[2]-cx)*sc+W/2)*2,wl-q[1]*sc*2); light=np.array(h*.25+np.array([0,.8,0])-v*.55); light/=np.linalg.norm(light)
        for q,col in sorted(T,key=lambda t:-np.mean([np.dot(a,v) for a in t[0]])):
            nn=np.cross(q[1]-q[0],q[3]-q[0])+np.cross(q[2]-q[1],q[3]-q[1]); l=np.linalg.norm(nn)
            if l<1e-9: continue
            nn/=l; 
            if np.dot(nn,v)>0: nn=-nn
            k=.5+.6*max(0,np.dot(nn,light)); y=np.mean([a[1] for a in q]); cc=np.array(col)*k
            if y<0: cc=cc*.28+np.array([58,88,108])*.72
            dr.polygon([px(a) for a in q],fill=tuple(int(min(255,x)) for x in cc))
        dr.line([0,wl,W*2,wl],fill=(225,235,240),width=2); cell=cell.resize((W,H),Image.LANCZOS); im.paste(cell,(i*W,16)); ImageDraw.Draw(im).text((i*W+5,2),f"{lab if i==0 else ''} {fr['t']:.2f} s {fr['m']}",fill=(20,20,20))
    R.append(im)
if any(a.startswith('--top:') for a in sys.argv):
    t=Image.open(next(a[6:] for a in sys.argv if a.startswith('--top:'))).convert('RGB'); w=R[0].width; R.insert(0,t.resize((w,int(t.height*w/t.width))))
Z=Image.new('RGB',(max(r.width for r in R),sum(r.height for r in R)),(255,255,255)); y=0
for r in R: Z.paste(r,(0,y)); y+=r.height
Z.save(out,quality=88)
