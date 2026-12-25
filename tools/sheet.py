import sys
from PIL import Image
out,cols,*fs=sys.argv[1:];ims=[Image.open(f).convert('RGB') for f in fs];w,h=ims[0].size;c=int(cols);s=Image.new('RGB',(w*c,h*((len(ims)+c-1)//c)))
for i,m in enumerate(ims):s.paste(m,((i%c)*w,(i//c)*h))
s.save(out)
