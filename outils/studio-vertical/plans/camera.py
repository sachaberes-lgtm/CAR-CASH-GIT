#!/usr/bin/env python3
"""camera.py : calcule la camera attachee, image par image, et ecrit plans/film.json. Controle le cadre AVANT de tourner.
La position de la camera suit la voiture sans aucun retard (sauf un petit glissement borne) ; seules la direction et la bascule sont adoucies."""
import json,math,sys,os
E=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F=E+'/studio/films/expert-palier30-prise1/'
import gzip
# camera.py <rejeu> <debut s> <duree s> <nom du film> : releve labo/poses-<rejeu>.csv.gz (courir.js) -> plans/<nom>.json
REJ,DEB,DUR,NOM=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
Q=[[float(x) for x in l.split(',')] for l in gzip.open(f'{E}/labo/poses-{REJ}.csv.gz','rt').read().split('\n')]
A0=round(DEB*60); NF=round(DUR*60); Q=Q[A0:A0+NF+1]; assert len(Q)==NF+1 and all(q[6]!=3 for q in Q),'la voiture meurt dans le passage'
P=[q[:3] for q in Q]; H=[q[3:6] for q in Q]; S=[[int(q[6]),int(q[8]),0,q[7]] for q in Q]; N=len(P)
add=lambda a,b:[x+y for x,y in zip(a,b)]; sub=lambda a,b:[x-y for x,y in zip(a,b)]; mul=lambda a,k:[x*k for x in a]
dot=lambda a,b:sum(x*y for x,y in zip(a,b)); lon=lambda a:math.sqrt(dot(a,a)); nor=lambda a:mul(a,1/max(1e-9,lon(a)))
cross=lambda a,b:[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
def gauss(T,sig,k,a,b):
    s=sig[k] if isinstance(sig,list) else sig; r=int(3*s)+1; o=[0.0]*len(T[0]); w=0
    for j in range(max(a,k-r),min(b,k+r)+1):
        g=math.exp(-(j-k)**2/(2*s*s)); w+=g
        for c in range(len(o)): o[c]+=g*T[j][c]
    return [x/w for x in o]
coupe=[k+1 for k in range(N-1) if lon(sub(P[k+1],P[k]))>60]; bornes=[0]+coupe+[N]
REC,HAUT,VISE,VH=7.4,2.9,7.0,0.8
table=[None]*N; bilan=[]
for a,b in zip(bornes,bornes[1:]):
    b-=1; I=range(a,b+1)
    d={k:nor(sub(P[min(b,k+1)],P[max(a,k-1)])) for k in I}; D=[d.get(k,[0,0,0]) for k in range(N)]
    vol=[S[k][0]==2 for k in range(N)]
    # douceur de la direction : route 12 images, vol 32, passage progressif
    sg=gauss.__call__ and [32.0 if vol[k] else 12.0 for k in range(N)]
    sg2=[gauss([[x] for x in sg],14,k,a,b)[0] if a<=k<=b else 12 for k in range(N)]
    # demi-tour en vol : la camera ne tourne jamais a plus de 200 degres/s (douceur augmentee sur place)
    for tour in range(7):
        AV={k:nor(gauss(D,sg2,k,a,b)) for k in I}; vite=[k for k in I if k>a and math.degrees(math.acos(max(-1,min(1,dot(AV[k],AV[k-1])))))*60>200]
        if not vite: break
        zone={j for k in vite for j in range(k-50,k+51)}; sg3=[min(110,x*1.35) if k in zone else x for k,x in enumerate(sg2)]
        sg2=[gauss([[x] for x in sg3],10,k,a,b)[0] if a<=k<=b else 12 for k in range(N)]
    # le haut : la normale de la route ; en vol, glisse du decollage a l'atterrissage (les vrilles ne font pas tourner l'image)
    U=[h[:] for h in H]; k=a
    while k<=b:
        if not vol[k]: k+=1; continue
        j=k
        while j<b and vol[j+1]: j+=1
        u0=H[max(a,k-3)]; u1=H[min(b,j+4)]
        for i in range(k-2,j+4):
            if a<=i<=b:
                t=(i-k+3)/(j-k+7); t=t*t*(3-2*t); U[i]=nor(add(mul(u0,1-t),mul(u1,t)))
        k=j+1
    for k in I:
        av=nor(gauss(D,sg2,k,a,b)); up=gauss(U,9,k,a,b); up=nor(sub(up,mul(av,dot(up,av)))); dr=nor(cross(av,up))
        # petit glissement de cote, borne a 0,8 m : la voiture vit dans l'image sans jamais s'approcher du bord
        g=dot(sub(gauss(P,4,k,a,b),P[k]),dr) if a+4<=k<=b-4 else 0
        g=0.8*math.tanh(g/1.6)
        v=gauss([[s[3]] for s in S],14,k,a,b)[0]; ni=gauss([[1.0 if s[1] else 0.0] for s in S],10,k,a,b)[0]
        fov=82+6*ni+6*max(0,min(1,(v-2200)/1800))
        rec=REC+ (1.6*gauss([[1.0 if x else 0.0] for x in vol],12,k,a,b)[0])
        pos=add(add(mul(av,-rec),mul(up,HAUT)),mul(dr,g)); vis=add(add(mul(av,VISE),mul(up,VH)),mul(dr,g*0.5))
        table[k]=pos+vis+up+[fov]
# controle : la voiture dans l'image, la vitesse de rotation de la camera
def ecran(k,q):
    t=table[k]; f=nor(sub(t[3:6],t[0:3])); r=nor(cross(f,t[6:9])); u=cross(r,f); w=sub(q,t[0:3]); z=dot(w,f); h=math.tan(math.radians(t[9]/2))
    return 0.5+dot(w,r)/z/h/(9/16)/2, 0.5-dot(w,u)/z/h/2
X=[ecran(k,[0,0,0]) for k in range(N)]; print('voiture a l ecran : x %.3f a %.3f, y %.3f a %.3f'%(min(x for x,y in X),max(x for x,y in X),min(y for x,y in X),max(y for x,y in X)))
rot=[]
for k in range(1,N):
    if k in coupe: continue
    f=[nor(sub(table[i][3:6],table[i][0:3])) for i in(k-1,k)]; rot.append((math.degrees(math.acos(max(-1,min(1,dot(*f)))))*60,k))
rot.sort(reverse=True); print('rotation max (degres/s) :',[(round(r),k) for r,k in rot[:3]],'mediane',round(rot[len(rot)//2][0]))
for a in range(0,N,60): print(a,round(max(r for r,k in rot if a<=k<a+60)),end=' | ')
print('\ncoupes',coupe)
q=[]
for a,b in zip(bornes,bornes[1:]):
    q.append({'de':0 if a==0 else round((a-0.5)/60,6),'a':DUR if b==N else round((b-0.5)/60,6),'camera':'attachee','cible':REJ,'image0':a,'lissage':0,'table':[[round(x,4) for x in t] for t in table[a:b]]})
# le quart d'image en plus : le temps de la course ne tombe jamais pile entre deux images du jeu (l'image du portail serait tiree au sort)
c0=round(A0/60+0.25/60,6)
p={'nom':NOM,'ips':60,'duree':DUR,'sortie':{'largeur':1080,'hauteur':1920,'rendu':[2160,3840],'sousImages':5,'sousImagesAuto':True,'obturateur':0.5},
 'voitures':[{'rejeu':REJ,'nom':'le bot'}],'hote':REJ,'temps':[{'a':0,'course':c0},{'a':DUR,'course':round(c0+DUR,6)}],'plans':q,'trainee':{'on':False},'ombres':{'carte':4096,'rayon':80},'note':'Camera attachee, calculee par plans/camera.py'}
json.dump(p,open(f'{E}/plans/{NOM}.json','w'),ensure_ascii=False)
print('km/h moyen',round(sum(x[3] for x in S)/N),'max',max(x[3] for x in S),'vol %.0f %%'%(100*sum(x[0]==2 for x in S)/N))
