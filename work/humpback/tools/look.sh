# strips/look.sh tag_seed : the now strip, hit half of front and side, large
cd "$(dirname "$0")/.."; python3 - $1 $2 <<'P'
import sys
from PIL import Image
t=sys.argv[1]; r=int(sys.argv[2]) if len(sys.argv)>2 else 1
a=Image.open(f'strips/{t}_front.jpg');b=Image.open(f'strips/{t}_side.jpg')
o=Image.new('RGB',(1440,960));o.paste(a.crop((0,480*r,1440,480*r+480)),(0,0));o.paste(b.crop((0,480*r,1440,480*r+480)),(0,480));o.save('strips/z.jpg')
P
