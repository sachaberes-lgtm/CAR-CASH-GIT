# lis.py mes/<étiquette>.txt : images par seconde, script, pires images, état thermique (th) et photos d'un passage de passe.sh
import sys,json,base64,collections
f=sys.argv[1];ph={};S=[];O=collections.Counter()
for l in open(f,errors='replace'):
    i=l.find('SDEM {')
    if i<0:continue
    try:o=json.loads(l[i+5:])
    except Exception:
        try:o=json.loads(l[i+5:].rstrip().rstrip('"').replace('\\"','"'))
        except Exception:continue
    e=o.get('ev')
    if e=='photo':ph.setdefault((o['n'],o['ou']),{})[o['k']]=o['d']
    elif e=='s':S.append(o)
    elif e in('cerr','rejet','erreur'):O[(e,o.get('m','')[:200])]+=1
    elif e in('phase','boule prête','cc:revele') :print(e,o.get('de',''),o.get('a',''),o.get('t'),'th',o.get('th'))
    elif e=='trou' and o['d']>250 and (o.get('p') or '').startswith('multi'):print('  TROU',o['t'],o['d'],'js',o['js'],o['p'],o['g'])
    elif e=='bloc' and o['d']>150 and (o.get('p') or '').startswith('multi'):print('  BLOC',o['t'],o['d'],o['n'],o['st'][:260])
seg=None
for o in S+[{'ou':None}]:
    if seg and o['ou']!=seg[0]['ou']:
        x=sorted(a['ips'] for a in seg);j=sorted(a['js'] for a in seg);n=len(x)
        print('%-11s %3d s · i/s méd %.0f, bas10 %.0f · js méd %.1f ms · pire %d ms · images>45ms %d · dpr %s→%s · %s→%s · th %s→%s · prog %s→%s'%(seg[0]['ou'],n,x[n//2],x[n//10],j[n//2],max(a['pire'] for a in seg),sum(a['gros'] for a in seg),seg[0].get('dpr'),seg[-1].get('dpr'),seg[0].get('pil'),seg[-1].get('pil'),seg[0].get('th'),seg[-1].get('th'),seg[0].get('pr'),seg[-1].get('pr')));seg=None
    if o['ou']:seg=(seg or [])+[o]
for (k,v) in O.most_common(12):print(v,k)
for (n,ou),d in ph.items():
    try:open(f.replace('.txt','-%02d-%s.jpg'%(n,ou)),'wb').write(base64.b64decode(''.join(d[k] for k in sorted(d)).split(',')[1]+'=='))
    except Exception as x:print('photo',n,x)
print(len(ph),'photos')
