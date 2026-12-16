import sys,json,glob,os,re,statistics as st,subprocess
D=sys.argv[1]
exec(open(sys.argv[2]).read().split("f=lambda")[0].replace("D=sys.argv[1];R=[]","R=[]"))
f=lambda x:'—' if x is None else ('%.1f'%x if isinstance(x,float) else str(x))
G={}
for r in R:
    m=re.match(r'(v\d+)p?-([a-z]+)',r['n']);G.setdefault((m.group(2),m.group(1)),[]).append(r)
ordre={'froid':0,'chaud':1,'grotte':2,'grottefaim':3,'multi':4,'cache':5}
nom={'froid':'premier lancement','chaud':'relance','grotte':'grotte (relance)','grottefaim':'grotte + filmfaimavant=14','multi':'Survivant nuages','cache':'lancé caché (exprès)'}
print('| passage | version | n | film | boule | menu | trous > 250 ms | leur somme (s) | le pire (ms) | pire gel au menu (ms) |\n|---|---|---|---|---|---|---|---|---|---|')
for k in sorted(G,key=lambda k:(ordre.get(k[0],9),k[1])):
    v=G[k]; md=lambda key:st.median([x[key] for x in v if x[key] is not None]) if any(x[key] is not None for x in v) else None
    print('| %s | %s | %d | %s | %s | %s | %s | %s | %s | %s |'%(nom.get(k[0],k[0]),k[1],len(v),f(md('film')),f(md('boule')),f(md('menu')),f(float(md('n250'))),f(md('s250')),f(int(md('max250'))),f(int(md('menumax')))))
print('\n@@@\n')
print('| passage | th | film | boule | menu | trous > 250 | somme | pire | dont JS | menu pire |\n|---|---|---|---|---|---|---|---|---|---|')
for r in R:print('| %s | %s | %s | %s | %s | %d | %.1f | %d | %d | %d |'%(r['n'],f(r['th']),f(r['film']),f(r['boule']),f(r['menu']),r['n250'],r['s250'],r['max250'],r['js250'],r['menumax']))
