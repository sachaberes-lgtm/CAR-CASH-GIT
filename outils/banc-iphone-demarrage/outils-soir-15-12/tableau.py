#!/usr/bin/env python3
"""Résumé d'une série de sonde : tableau.py fichiers… → une ligne JSON par passage + un tableau lisible."""
import sys,json,statistics as st
R=[]
for f in sys.argv[1:]:
    L=open(f,errors='replace').read().split('\n');E=[]
    for l in L:
        i=l.find('SDEM {')
        if i>=0:
            try:E.append(json.loads(l[i+5:]))
            except Exception:pass
    r={'fichier':f.split('/')[-1][:-4],'tete':L[0][2:]}
    pg=[e for e in E if e['ev']=='page'];r['pages']=len(pg);r['eco']=pg[0].get('eco') if pg else None
    r['perdu']=sum(1 for l in L if 'Context Lost' in l)
    ph={};th=None
    for e in E:
        if e['ev']=='phase':
            ph.setdefault(e['a'],round(e['t']/1000,1))
            if th is None and e.get('th') is not None:th=e['th']
    r['th']=th;r['phases']=ph
    r['film']=ph.get('film');r['boule']=ph.get('boule');r['menu']=ph.get('menu')
    T=[e for e in E if e['ev']=='trou'];P={}
    for t in T:P[t['p']]=max(P.get(t['p'],0),t['d'])
    r['pire_par_phase']=P
    B=[e for e in E if e['ev']=='bloc'];r['pire_appel']=max([b.get('d',0) for b in B],default=0)
    bl=[e for e in E if e['ev']=='bilan']
    if bl:r['ips']={k:round(h['n']*1000/max(1,h['ms']),1) for k,h in bl[-1]['H'].items()}
    r['notes']=[e['g']+' : '+e['m'][:300] for e in E if e['ev']=='note' and any(x in (e['g']+e['m']) for x in('guichet','paquet','chargé','contexte','relance','pilote','fondu'))][:12]
    R.append(r)
json.dump(R,open('resume.json','w'),ensure_ascii=False,indent=1)
f=lambda x:'—' if x is None else ('%.1f'%x if isinstance(x,float) else str(x))
print('%-22s %3s %3s %6s %6s %6s %5s %4s %7s %7s %7s %7s  i/s film/menu/course'%('passage','th','éco','film','boule','menu','pages','lost','serp','film','menu','appel'))
for r in R:
    P=r['pire_par_phase'];ips=r.get('ips',{})
    crs=max([v for k,v in P.items() if k.startswith('multi')],default=None)
    print('%-22s %3s %3s %6s %6s %6s %5d %4d %7s %7s %7s %7s  %s/%s/%s  %s'%(r['fichier'],f(r['th']),f(r['eco']),f(r['film']),f(r['boule']),f(r['menu']),r['pages'],r['perdu'],
      f(P.get('serpent')),f(P.get('film')),f(P.get('menu')),f(r['pire_appel']),f(ips.get('film')),f(ips.get('menu')),f(ips.get('multi-course')),('multi pire '+str(crs)) if crs else ''))
