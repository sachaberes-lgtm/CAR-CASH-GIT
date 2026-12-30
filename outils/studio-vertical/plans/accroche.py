#!/usr/bin/env python3
"""accroche.py <duree s> <rejeu> : le passage qui tient le mieux l'attention. Imprime du JSON (vide si rien de bon).
Il faut : jamais longtemps sans qu'il se passe quelque chose (decollage, atterrissage, portail, figure, boost), un debut fort (3 premieres secondes),
de la vitesse, des decors differents, aucune mort et 3 s de marge avant la suivante."""
import sys,gzip,json,os,math
E=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D=float(sys.argv[1]); n=sys.argv[2]
P=[[float(x) for x in l.split(',')] for l in gzip.open(f'{E}/labo/poses-{n}.csv.gz','rt').read().split('\n')]
T=json.load(gzip.open(f'{E}/labo/trajectoires/{n}.json.gz')); N=len(P); W=int(D*60)
port=[k for k in range(1,N) if math.dist(P[k][:3],P[k-1][:3])>60 and P[k][6]!=3]
F=sorted([k for k in range(1,N) if P[k][6]!=P[k-1][6] and 3 not in(P[k][6],P[k-1][6])]+port+[round(e[0]*60) for e in T['ev'] if e[1] in('bump','figure_payee')]+[k for k in range(1,N) if P[k][8] and not P[k-1][8]])
pi=[e[0]*60 for e in T['ev'] if e[1]=='piece']; ex=[0]; le=[0]; ck=[0]
for p in P: ex.append(ex[-1]+(p[6]==3)); le.append(le[-1]+(p[7]<300)); ck.append(ck[-1]+p[7])
dec=[r['carte'] for r in T['routes']]; R=[]
for a in range(300,N-W-180,30):
    b=a+W
    if ex[b+180]-ex[a-120] or le[b]-le[a] or P[a][6]!=1 or P[b][6]!=1: continue
    if any(k-90<a<k+60 or k-60<b<k+120 for k in port): continue
    f=[k for k in F if a<k<b]; q=[a]+f+[b]; vide=max(y-x for x,y in zip(q,q[1:]))/60
    q0=[k for k in port if k<=a]; np=[k for k in port if a<k<b]; ds=dec[len(q0):len(q0)+len(np)+1]
    v=(ck[b]-ck[a])/W; vd=(ck[a+180]-ck[a])/180; pc=sum(a<=x<b for x in pi)/D; vol=sum(P[k][6]==2 for k in range(a,b,6))*6/W
    tot=sum(1 for k in f if k<a+240)
    note=v/2000+.45*min(len(set(ds))-1,3)+.04*min(pc,12)+.8*min(vol,.3)+.3*min(vd/2000,1)+.15*min(tot,3)-.06*max(0,vide-6)
    R.append((round(note,2),a/60,round(v),round(max(P[k][7] for k in range(a,b))),round(vide,1),round(pc,1),round(vol,2),ds,[round((k-a)/60) for k in np]))
R.sort(key=lambda r:-r[0])
if R and len(set(R[0][7]))>1:
    r=R[0]; print(json.dumps(dict(rejeu=n,note=r[0],debut=round(r[1],2),kmh=r[2],max=r[3],vide=r[4],pieces=r[5],vol=r[6],decors=r[7],portails=r[8]),ensure_ascii=False))
