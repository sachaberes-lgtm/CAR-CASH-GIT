# assemble une prise rangée dans garde/ (ou out/) -> finales/<n>.png
import sys,os
from PIL import Image,ImageFilter,ImageChops
R=os.environ['CC_STUDIO'].rstrip('/')+'/'
os.makedirs(R+'finales',exist_ok=True)
for n in sys.argv[1:]:
    d=R+('garde/' if os.path.exists(R+'garde/'+n+'-m.png') else 'out/')+n
    a=Image.open(d+'-bg.jpg').convert('RGB');b=Image.open(d+'-car.jpg').convert('RGB')
    m=Image.open(d+'-m.png').convert('L').filter(ImageFilter.GaussianBlur(.8*a.width/804))
    c=ImageChops.lighter(a,b.point(lambda v:int(v*.92)));a.paste(c,(0,0),m);a.save(R+'finales/'+n+'.png',compress_level=1);print(n,a.size)
