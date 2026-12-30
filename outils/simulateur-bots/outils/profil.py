import json,sys,glob,collections
d=json.load(open(glob.glob(sys.argv[1]+'/*.cpuprofile')[0]))
N={n['id']:n for n in d['nodes']};par={}
for n in d['nodes']:
    for c in n.get('children',[]):par[c]=n['id']
selft=collections.Counter()
for s,dt in zip(d['samples'],d['timeDeltas']):selft[s]+=dt
tot=sum(selft.values());own=collections.Counter();inc=collections.Counter()
nom=lambda n:n['callFrame']['functionName'] or '(anon:%s:%d)'%(n['callFrame']['url'][-18:],n['callFrame']['lineNumber'])
for i,t in selft.items():
    own[nom(N[i])]+=t;vu=set();k=i
    while k is not None:
        m=nom(N[k])
        if m not in vu:vu.add(m);inc[m]+=t
        k=par.get(k)
print('total s',tot/1e6)
print('PROPRE');[print('  %5.1f%% %s'%(100*t/tot,n)) for n,t in own.most_common(32)]
print('INCLUS');[print('  %5.1f%% %s'%(100*t/tot,n)) for n,t in inc.most_common(75)]
