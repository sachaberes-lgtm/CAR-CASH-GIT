# remettre.py <dossier des annexes> : film colle de plusieurs morceaux -> numero d'image = heure de course x 60 ; controle a plat. Refuse si l'heure de course a un trou.
import json,sys
d=sys.argv[1]; J=json.load(open(d+'/images.json')); I=J['images']; a=round(I[0]['course']*60)
if I[0]['image']!=a:
    for i,x in enumerate(I):
        n=round(x['course']*60); assert n==a+i,('trou',i,x['course']); x['image']=n
    json.dump(J,open(d+'/images.json','w')); print('numeros remis :',I[0]['image'],'a',I[-1]['image'])
C=json.load(open(d+'/controle.json')); m=[k for k in C if k.startswith('morceau')]
if m:
    assert all(v['exact'] is True for k in m for q,v in C[k].items() if q!='_plan'),'un morceau pas exact'
    json.dump({k+' '+q:v for k in m for q,v in C[k].items() if q!='_plan'},open(d+'/controle.json','w')); print('controle a plat :',len(m),'morceaux exacts')
