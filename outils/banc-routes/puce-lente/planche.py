# planche.py <dossier> <sortie> t0 t1 pas [cols] : les photos du dossier entre t0 et t1 (ms), une toutes les `pas` ms, étiquetées
import sys,os,re
from PIL import Image,ImageDraw
d,out,t0,t1,pas=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]);cols=int(sys.argv[6]) if len(sys.argv)>6 else 8
L=sorted((int(re.sub(r'\D','',f)),f) for f in os.listdir(d) if f.endswith('.jpg'))
pris=[];t=t0
while t<=t1:
    if not L:break
    b=min(L,key=lambda x:abs(x[0]-t))
    if not pris or pris[-1]!=b:pris.append(b)
    t+=pas
im=[Image.open(os.path.join(d,f)) for _,f in pris]
w,h=im[0].size;n=len(im);r=(n+cols-1)//cols
P=Image.new('RGB',(w*cols,(h+16)*r),'black');D=ImageDraw.Draw(P)
for i,(a,b) in enumerate(zip(pris,im)):
    x,y=(i%cols)*w,(i//cols)*(h+16);P.paste(b,(x,y+16));D.text((x+4,y+2),'%.1f s'%(a[0]/1000),fill='white')
P.save(out,quality=85);print(n,P.size)
