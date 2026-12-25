# cadre.py <vue du jeu 1206x2622> <sortie.png> : la vue entière dans un cadre, sur elle-même floutée, avec la place du titre en haut
import sys
from PIL import Image,ImageDraw,ImageEnhance,ImageFilter
W,H=1206,2622
v=Image.open(sys.argv[1]).convert('RGB')
f=v.resize((W//6,H//6)).filter(ImageFilter.GaussianBlur(9)).resize((W,H),Image.BICUBIC)
f=ImageEnhance.Brightness(ImageEnhance.Color(f).enhance(1.25)).enhance(.62)
y0=745;h=H-y0-62;w=round(h*W/H);x0=(W-w)//2;R=58;B=9
def rond(l,t,r,b,ray,S=3):
    q=Image.new('L',((r-l)*S,(b-t)*S),0);ImageDraw.Draw(q).rounded_rectangle((0,0,(r-l)*S-1,(b-t)*S-1),ray*S,fill=255);return q.resize((r-l,b-t),Image.LANCZOS)
o=Image.new('L',(W,H),0);o.paste(rond(x0-B,y0-B,x0+w+B,y0+h+B,R+B),(x0-B,y0-B+22));o=o.filter(ImageFilter.GaussianBlur(34)).point(lambda p:int(p*.8))
f.paste((6,2,18),(0,0),o)
f.paste((255,214,92),(x0-B,y0-B),rond(x0-B,y0-B,x0+w+B,y0+h+B,R+B))
f.paste((22,10,38),(x0-4,y0-4),rond(x0-4,y0-4,x0+w+4,y0+h+4,R+4))
f.paste(v.resize((w,h),Image.LANCZOS),(x0,y0),rond(x0,y0,x0+w,y0+h,R))
f.save(sys.argv[2],compress_level=1);print(sys.argv[2],x0,y0,w,h)
