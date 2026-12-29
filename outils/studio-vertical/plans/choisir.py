#!/usr/bin/env python3
"""choisir.py <duree s> <rejeu…> : note toutes les fenetres d'une course (vitesse, boost, pieces, decors traverses, vol) et sort les meilleures."""
import sys,gzip,json,os,math
E=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D=float(sys.argv[1])
for n in sys.argv[2:]:
    P=[[float(x) for x in l.split(',')] for l in gzip.open(f'{E}/labo/poses-{n}.csv.gz','rt').read().split('\n')]
    T=json.load(gzip.open(f'{E}/labo/trajectoires/{n}.json.gz')); N=len(P); W=int(D*60)
    morts=[k for k in range(1,N) if P[k][6]==3 and P[k-1][6]!=3]; expl=[0]
    for p in P: expl.append(expl[-1]+(p[6]==3))
    lent=[0]
    for p in P: lent.append(lent[-1]+(p[7]<300))
    mort=N; chance=[e[0] for e in T['ev'] if e[1]=='seconde_chance']
    # un portail : la voiture change de monde d'une image a l'autre
    port=[k for k in range(1,N) if math.dist(P[k][:3],P[k-1][:3])>60 and k<mort]
    pi=[e[0]*60 for e in T['ev'] if e[1]=='piece']
    ck=[0]
    for p in P: ck.append(ck[-1]+p[7])
    R=[]
    for a in range(300,min(N,mort)-W-20,30):
        b=a+W
        if expl[b]-expl[a-120] or lent[b]-lent[a]: continue
        if P[b][6]!=1 or P[a][6]!=1: continue
        np=sum(a<k<b for k in port)
        if any(k-90<a<k+60 or k-60<b<k+120 for k in port): continue
        v=(ck[b]-ck[a])/W; vol=sum(P[k][6]==2 for k in range(a,b,6))*6/W; pc=sum(a<=x<b for x in pi)/D
        R.append((v/2500+0.45*min(np,3)+0.05*min(pc,12)+0.6*min(vol,.35),a,np,round(v),round(max(P[k][7] for k in range(a,b))),round(vol,2),round(pc,1)))
    R.sort(reverse=True)
    noms=[r['carte']+'/'+str(r['meteo']) for r in T['routes']]
    print(n,[(round(e[0]),e[3]) for e in T['ev'] if e[1]=='route'],'morts a',[round(m/60) for m in morts],'s | portails',[round(k/60) for k in port],'| decors',noms)
    vu=[]
    for r in R:
        if all(abs(r[1]-x)>1200 for x in vu):
            vu.append(r[1]); i=sum(k<=r[1] for k in port); print('   note %.2f debut %.1f s portails %d moy %d max %d vol %.2f pieces/s %.1f'%(r[0],r[1]/60,*r[2:]),[round((k-r[1])/60) for k in port if r[1]<k<r[1]+W])
        if len(vu)>=3: break
