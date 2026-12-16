#!/usr/bin/env python3
"""synthese.py dossier → par passage : th, instants, trous > 250 ms sous le serpent (après 2 s, donc hors lecture du script), pires du menu ; puis médianes par groupe."""
import sys,json,glob,os,re,statistics as st
D=sys.argv[1];R=[]
for f in sorted(glob.glob(D+'/*.txt')):
    if f.endswith('.resume.txt'):continue
    n=os.path.basename(f)[:-4];E=[]
    for l in open(f,errors='replace'):
        i=l.find('SDEM {')
        if i>=0:
            try:E.append(json.loads(l[i+5:]))
            except:pass
    ph={};th=None
    for e in E:
        if e['ev']=='phase':
            ph.setdefault(e['a'],e['t']/1000)
            if th is None and e.get('th') is not None:th=e['th']
    T=[e for e in E if e['ev']=='trou']
    sp=[t for t in T if t.get('p')=='serpent' and t['t']>2000 and t['d']>250]
    spjs=[t for t in sp if t.get('js',0)>=0.5*t['d']]
    mn=[t for t in T if t.get('p')=='menu']
    co=[t for t in T if t.get('p') not in('serpent','menu','film','boule','script')]
    R.append(dict(n=n,th=th,film=ph.get('film'),boule=ph.get('boule'),menu=ph.get('menu'),course=ph.get('multi-course'),
      n250=len(sp),s250=sum(t['d'] for t in sp)/1000,max250=max([t['d'] for t in sp],default=0),js250=len(spjs),
      menumax=max([t['d'] for t in mn],default=0),menu1s=sum(1 for t in mn if t['d']>1000),coursemax=max([t['d'] for t in co],default=0),perdu=sum(1 for e in E if 'Context' in json.dumps(e))))
f=lambda x:'—' if x is None else ('%.1f'%x if isinstance(x,float) else str(x))
print('%-22s %2s %6s %6s %6s %6s │ %4s %6s %6s %3s │ %6s %3s │ %6s'%('passage','th','film','boule','menu','course','n250','somme','pire','JS','menu','>1s','course'))
for r in R:print('%-22s %2s %6s %6s %6s %6s │ %4d %6.1f %6d %3d │ %6d %3d │ %6d'%(r['n'],f(r['th']),f(r['film']),f(r['boule']),f(r['menu']),f(r['course']),r['n250'],r['s250'],r['max250'],r['js250'],r['menumax'],r['menu1s'],r['coursemax']))
print('\nMÉDIANES')
G={}
for r in R:
    m=re.match(r'(v\d+)p?-([a-z]+)',r['n']);G.setdefault(m.group(1)+' '+m.group(2),[]).append(r)
for k,v in sorted(G.items(),key=lambda x:(x[0].split()[1],x[0])):
    md=lambda key:st.median([x[key] for x in v if x[key] is not None]) if any(x[key] is not None for x in v) else None
    print('%-16s ×%d  film %s boule %s menu %s │ trous>250 %s, somme %s s, pire %s ms │ menu pire %s ms'%(k,len(v),f(md('film')),f(md('boule')),f(md('menu')),f(md('n250')),f(md('s250')),f(md('max250')),f(md('menumax'))))
