"""Colle des photos en planche, chacune avec son nom : python3 outils/planche-photos.py sortie.jpg colonnes largeur photo1 photo2 …"""
import sys,os
from PIL import Image,ImageDraw
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);F=sys.argv[4:]
I=[Image.open(f).convert('RGB') for f in F];h=max(round(i.height*w/i.width) for i in I)
P=Image.new('RGB',(c*w,-(-len(I)//c)*(h+13)),(20,20,20));D=ImageDraw.Draw(P)
for k,(f,i) in enumerate(zip(F,I)):
    x,y=k%c*w,k//c*(h+13);P.paste(i.resize((w,round(i.height*w/i.width)),Image.LANCZOS),(x,y+13));D.text((x+3,y+1),os.path.splitext(os.path.basename(f))[0],fill=(255,220,120))
P.save(o,quality=86)
