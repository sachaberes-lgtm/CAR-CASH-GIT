#!/usr/bin/env python3
"""Lit les sorties de sonde.js (lignes « SDEM {json} »). lire-sonde.py [--trous] fichier…"""
import sys,json,re
det='--trous' in sys.argv
for f in [a for a in sys.argv[1:] if not a.startswith('--')]:
    L=open(f,errors='replace').read().split('\n');E=[]
    for l in L:
        i=l.find('SDEM {')
        if i>=0:
            try:E.append(json.loads(l[i+5:]))
            except Exception:pass
    print('\n=====',L[0][2:])
    pg=[e for e in E if e['ev']=='page']
    if len(pg)>1:print('!! la page est repartie de zéro',len(pg)-1,'fois (contexte 3D perdu ?)')
    if pg:print('éco',pg[0].get('eco'),'thermique au départ',pg[0].get('th'))
    for e in E:
        if e['ev'] in('DOMContentLoaded','boule prête','cc:revele'):print('%7.1f s  %s'%(e['t']/1000,e['ev']))
        if e['ev']=='phase':print('%7.1f s  %s → %s   (th %s)'%(e['t']/1000,e['de'],e['a'],e.get('th')))
        if e['ev']=='erreur':print('   ERREUR JS',e['m'],e['l'])
        if e['ev']=='note' and e['g'] in('chargement','chargement2','chargement3','natif','attente','intro') or (e['ev']=='note' and e['g'].startswith(('erreur','panne','promesse'))):print('   note %s : %s'%(e['g'],e['m'][:420]))
    T=[e for e in E if e['ev']=='trou'];P={}
    for t in T:
        p=P.setdefault(t['p'],[0,0,0,0,{}]);p[0]+=1;p[1]+=t['d'];p[2]=max(p[2],t['d']);p[3]+=t.get('js',0)
        for k,v in t['g'].items():p[4][k]=p[4].get(k,0)+v[0]
    print('TROUS > 80 ms par phase : nombre · total · pire · part JS des images · appels les plus chers')
    for k,p in P.items():print('  %-14s %4d · %6.1f s · %5d ms · js %5.1f s · %s'%(k,p[0],p[1]/1000,p[2],p[3]/1000,', '.join('%s %d'%(a,b) for a,b in sorted(p[4].items(),key=lambda x:-x[1])[:6])))
    if det:
        for t in sorted(T,key=lambda t:-t['d'])[:14]:print('    %6.1f s  %5d ms  js %5d  %-8s %s'%(t['t']/1000,t['d'],t.get('js',0),t['p'],t['g']))
    B=[e for e in E if e['ev']=='bilan']
    if B:
        b=B[-1];print('bilan à %.0f s, programmes %s'%(b['t']/1000,b['progs']))
        for k,h in b['H'].items():print('  %-14s %5.1f s · %5.1f i/s · pire %5d · images ≤20/36/52/110/300/+ : %s'%(k,h['ms']/1000,h['n']*1000/max(1,h['ms']),h['pire'],h['i']))
        print('  WebGL/2D (total ms, appels, pire) :',', '.join('%s %d/%d/%d'%(k,*v) for k,v in sorted(b['gl'].items(),key=lambda x:-x[1][0])[:12]))
