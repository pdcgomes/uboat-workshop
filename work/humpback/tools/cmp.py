# python3 cmp.py out old_prefix new_prefix view : film over ours before over ours now
import sys,os
from PIL import Image,ImageDraw
out,old,new,v=sys.argv[1:5]; F=os.environ.get('FILM','film')+'/' # folder with up.jpg and splash.jpg (pictures of the real leap)
U=Image.open(F+'up.jpg'); S=Image.open(F+'splash.jpg'); W,H=300,400
def film(I,k):
    w=I.width/6; h=I.height/2; c=I.crop((int((k%6)*w),int((k//6)*h),int((k%6+1)*w-50),int((k//6)*h+h*.90))); r=min(c.width/W,c.height/H); cw,ch=W*r,H*r; x=(c.width-cw)/2; y=c.height-ch; return c.crop((int(x),int(y),int(x+cw),int(y+ch))).resize((W,H))
cells=[(U,2),(U,3),(U,4),(U,7),(S,3),(S,5),(S,8),(S,10)]; names=['film','before','now']
C=Image.new('RGB',(W*8,H*3)); d=ImageDraw.Draw(C)
for i,(I,k) in enumerate(cells): C.paste(film(I,k),(i*W,0))
for r,p in ((1,old),(2,new)):
    try: P=Image.open(f'{p}_{v}.jpg')
    except FileNotFoundError: continue
    w,h=P.width//4,P.height//2
    for i in range(8): C.paste(P.crop(((i%4)*w,(i//4)*h,(i%4+1)*w,(i//4+1)*h)).resize((W,H)),(i*W,r*H))
for r,n in enumerate(names): d.text((6,r*H+H-16),n,fill=(255,255,0))
C.save(out,quality=90)
