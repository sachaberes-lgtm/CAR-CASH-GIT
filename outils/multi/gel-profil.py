"""gel-profil.py <profil.json> [seuil_ms] : dans un profil brut (banc-iphone-survivant.cjs --cpuprofil a:b --brut f), les tranches sans repos plus longues que le seuil,
et pour chacune l'arbre d'appel (temps total) des branches qui comptent. (24/12/2026, grande optimisation)"""
import json,sys
p=json.load(open(sys.argv[1]));seuil=float(sys.argv[2]) if len(sys.argv)>2 else 300
N={n['id']:n for n in p['nodes']};P={}
for n in p['nodes']:
    for c in n.get('children',[]):P[c]=n['id']
t=0;blocs=[];cur=None
for s,d in zip(p['samples'],p['timeDeltas']):
    d/=1000;f=N[s]['callFrame']['functionName']
    if f in('(idle)','(program)','(root)'):
        if cur and (cur['vide']+d)<=12:cur['vide']+=d;cur['fin']=t+d
        elif cur:blocs.append(cur);cur=None
    else:
        if not cur:cur={'deb':t,'fin':t,'vide':0,'s':{}}
        cur['s'][s]=cur['s'].get(s,0)+d;cur['fin']=t+d;cur['vide']=0
    t+=d
if cur:blocs.append(cur)
nom=lambda i:(lambda c:(c['functionName'] or '(anonyme)')+' :'+str(c['lineNumber']+1))(N[i]['callFrame'])
for b in sorted(blocs,key=lambda b:b['deb']-b['fin'])[:4]:
    dur=b['fin']-b['deb']
    if dur<seuil:continue
    T={}
    for s,d in b['s'].items():
        i=s
        while i is not None:T[i]=T.get(i,0)+d;i=P.get(i)
    print('=== bloc à %.0f ms, %.0f ms'%(b['deb'],dur))
    def va(i,pr):
        for c in sorted(N[i].get('children',[]),key=lambda c:-T.get(c,0)):
            if T.get(c,0)>=max(8,dur*.03) and pr<16:print('  '*pr+'%.0f  %s'%(T[c],nom(c)));va(c,pr+1)
    va(p['nodes'][0]['id'],1)
