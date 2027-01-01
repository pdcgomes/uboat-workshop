# Turns renders into the site's pictures: python3 tools/pictures.py <folder of renders>
# Each pick: name on the site, render ('-' for none), picture from docs/img to use instead, options.
from PIL import Image
import os,sys
S=os.path.dirname(os.path.abspath(__file__));O=os.path.join(sys.argv[1],'');D=S+'/../../docs/img/';T=S+'/../public/img/'
def put(name,src,alt=None,w=1920,q=86,crop=None):
  f=next((p for p in(O+src,D+(alt or '')) if os.path.isfile(p)),None)
  if not f: print('missing',name); return
  a=Image.open(f).convert('RGB')
  if crop: a=a.crop(crop)
  if a.width>w: a=a.resize((w,round(a.height*w/a.width)),Image.LANCZOS)
  a.save(T+name+'.jpg',quality=q,optimize=True,progressive=True); print(name,a.size,os.path.getsize(T+name+'.jpg')//1024,'KB','' if f.startswith(O) else 'from docs/img')
PICKS=[*[('sea-'+k,'sea-'+k+'.png',a) for k,a in dict(calm='bow-wave.jpg',moderate='under-way.jpg',rough='bow-cutting.jpg',storm='storm-from-tower.jpg',dusk='dusk.jpg',night='dusk.jpg').items()],
*[('room-'+k,k+'.png',None) for k in('control','diesel','bow','captain')],
('side-whole','side-whole.png','under-way.jpg'),('side-cut','side-cut.png','cutaway.jpg'),
('sea-along-hull','-','sea-along-hull.jpg'),('water-running-off','-','water-running-off.jpg'),
('blue-shark','-','blue-shark.jpg'),('humpback-dive','-','humpback-dive.jpg'),('pilot-whales','-','pilot-whales.jpg'),('breach','-','breach.jpg',dict(crop=(0,0,920,750))),
('reef','reef.png','from-below.jpg'),('clown','clown-0.png','from-below.jpg'),('diver','diver.png','from-below.jpg'),
*[('b-'+k,'b-'+k+'.png','from-below.jpg',dict(w=900)) for k in('animals','reefanimals','air','coral','ground','sand')],('b-breath','b-breath.png',None,dict(w=900,crop=(240,0,1040,600))),('b-bubble','b-bubble.png',None,dict(w=900,crop=(340,255,940,705))),
('b-clown','clown-1.png','from-below.jpg',dict(w=1100)),('b-diver','diver.png','from-below.jpg',dict(w=1100))]
for p in PICKS: put(*p[:3],**(p[3] if len(p)>3 else {}))
