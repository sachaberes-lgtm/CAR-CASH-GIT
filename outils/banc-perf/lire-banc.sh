#!/bin/sh
# (2026-11-07, passe 3, P7) LIT LA BOÎTE NOIRE ET LE JOURNAL DU BANC de l'iPhone branché : `cashcarErr` (gels, erreurs, sondes serpent/fluide/memoire) ET
# `cashcarBanc` (une ligne par étape du banc automatique, banc-iphone.js), fondus en UNE sortie triée par l'heure, au format de boite-noire.sh
# (« jj/mm HH:MM:SS xN genre | message | où | v version ») que garde-iphone.cjs sait lire. LECTURE SEULE ; iPhone branché ET déverrouillé.
# (2026-12-15, lot E) EN TÊTE, le résumé du DERNIER LANCEMENT (`cashcarLancement` : étapes, lier, prêt, film, boule, menu, les 5 pires trous, guichet, « lancé caché »,
# le lancement d'avant sur une ligne) ; ses lignes commencent toutes par « # », les lignes de la boîte noire ne changent pas.
#   sh outils/banc-perf/lire-banc.sh [bundle] [device]      (bundle `banc` = l'app de mesure ; défaut : com.sachaberes.carcash, puis l'app de mesure · iPhone 13 Pro FE6F8B40-…)    sortie 1 si illisible
B=${1:-com.sachaberes.carcash}; D=${2:-FE6F8B40-DCFF-5E04-B578-871A79EDCF17}; T=$(mktemp -d)
[ -n "$1" ] && CC_BUNDLE_DONNE=1
. "$(dirname "$0")/copie-localstorage.sh"
copie_ls "$B" "$D" "$T" "key in ('cashcarErr','cashcarBanc','cashcarLancement')" || { rm -rf "$T"; exit 1; }
for K in cashcarErr cashcarBanc cashcarLancement; do sqlite3 "$T/localstorage.sqlite3" "select hex(value) from ItemTable where key='$K'" > "$T/$K.hex"; done
python3 - "$T" <<'PY'
import sys,binascii,json,time
T=sys.argv[1];tout=[]
def resume(T):
    # (2026-12-15, lot E) LE RÉSUMÉ DU DERNIER LANCEMENT (`cashcarLancement`, écrit par page/debut-corps.html et moteur/resume-lancement.js), EN TÊTE : une ligne par jalon,
    # puis les 5 pires trous sous le serpent. Toutes ses lignes commencent par « # » : garde-iphone.cjs et iphone-auto.sh ne lisent que les lignes « jj/mm HH:MM:SS … ».
    try:h=open('%s/cashcarLancement.hex'%T).read().strip()
    except Exception:h=''
    if not h:print('# (pas de résumé du dernier lancement : clé cashcarLancement absente, version d\'avant le lot E ?)');return
    try:R=json.loads(binascii.unhexlify(h).decode('utf-16le','replace'))
    except Exception as e:print('# cashcarLancement illisible : %s'%e,file=sys.stderr);return
    if not isinstance(R,dict):return
    s=lambda x:'—' if x is None else '%.1f s'%x
    hr=lambda d:time.strftime('%d/%m %H:%M:%S',time.localtime((d or 0)/1000))
    J=R.get('j') or {};P=R.get('pret') or {};M=R.get('menu') or {};vus=set(R.get('retenu') or [])
    TH={0:'nominal',1:'correct',2:'sérieux',3:'critique'};BR={1:'non',2:'en charge',3:'plein'}
    def etat(e):
        if not e:return '—'
        b=e.get('bat');b='?' if b is None or b<0 else '%d %%'%round(b)
        th=e.get('th');th='?' if th is None else '%s (%s)'%(th,TH.get(th,'?'))
        return 'thermique %s · éco %s · branché %s · batterie %s'%(th,'?' if e.get('eco') is None else e.get('eco'),BR.get(e.get('br'),'?'),b)
    print('# ===== DERNIER LANCEMENT · v %s · %s · %s · dernier jalon « %s » à %s ====='%(R.get('v','?'),hr(R.get('d')),'app' if R.get('app') else 'web',R.get('dernier','?'),s(R.get('maj'))))
    if R.get('q'):print('#   paramètres : %s'%R.get('q'))
    for k in ('etapes','lier'):print('# %-8s %s%s'%(k,s(J.get(k)),'  (a retenu le film)' if k in vus else ''))
    if J.get('pret') is None:
        a=R.get('attend') or {};print('# %-8s —  (jamais prêt%s)'%('prêt',' : attendait « %s » à %s'%(a.get('quoi'),s(a.get('t'))) if a else ''))
    else:
        pl='PLAFOND %s a joué, manquait « %s »'%(s(P.get('plafond')),P.get('manque')) if P.get('joue') else 'tout prêt (plafond %s)'%s(P.get('plafond'))
        print('# %-8s %s  · %s · temps vu %s · %s programmes'%('prêt',s(J.get('pret')),pl,s(P.get('vu')),P.get('programmes','?')))
    for k in ('film','boule'):print('# %-8s %s'%(k,s(J.get(k))))
    print('# %-8s %s%s'%('menu',s(J.get('menu')),'  · %s programmes'%M.get('programmes','?') if J.get('menu') is not None else ''))
    if P.get('guichet'):print('# guichet  au prêt : %s'%P.get('guichet'))
    if M.get('guichet'):print('# guichet  au menu : %s'%M.get('guichet'))
    if P.get('qui'):print('# programmes au prêt : %s'%P.get('qui'))
    if M.get('qui'):print('# programmes au menu : %s'%M.get('qui'))
    e0=R.get('etat0');print('# téléphone au départ%s : %s'%(' (relevé à %s)'%s(e0.get('t')) if e0 else '',etat(e0)))
    if e0 and R.get('etat') and R.get('etat')!={k:v for k,v in (e0 or {}).items() if k!='t'}:print('# téléphone au dernier jalon : %s'%etat(R.get('etat')))
    tr=R.get('trous')
    if tr is None:print('# trous    — (sonde du serpent absente : ?sonde=0 ?)')
    else:
        print('# trous    %s sous le serpent (> 120 ms), %s en tout%s'%(R.get('nTrous',0),s(R.get('trousS') or 0),' · les %d pires :'%len(tr) if tr else ''))
        for i,x in enumerate(tr):print('#   %d. %5s ms à %s · JS %s · GL %s · fil %s%s'%(i+1,x.get('d'),s(x.get('t')),x.get('js'),x.get('gl'),x.get('fil'),' · '+x['pile'] if x.get('pile') else ''))
    if R.get('cache'):
        c=R['cache'];de=' ; '.join('de %s à %s'%(s(x.get('de')),s(x.get('a')) if x.get('a') is not None else 'la fin (encore caché)') for x in c)
        print('# LANCÉ CACHÉ : %s caché%s — %s → passage à écarter'%(s(R.get('cacheS')),' dès l\'ouverture' if R.get('cacheDebut') else '',de))
    A=R.get('avant')
    if isinstance(A,dict):
        Ja=A.get('j') or {};ta=A.get('trous') or []
        print('# précédent : v %s · %s · %s · pire trou %s · caché %s'%(A.get('v','?'),hr(A.get('d')),' · '.join('%s %s'%(k,s(Ja.get(k))) for k in ('etapes','lier','pret','film','boule','menu')),('%s ms'%ta[0].get('d')) if ta else '—',s(A.get('cacheS') or 0)))
    print('# =====')
try:resume(T)
except Exception as e:print('# résumé du lancement illisible : %s'%e)
for K in('cashcarErr','cashcarBanc'):
    h=open('%s/%s.hex'%(T,K)).read().strip()
    if not h:continue
    try:
        d=json.loads(binascii.unhexlify(h).decode('utf-16le','replace'))
        for x in d:x['_k']=K
        tout+=d
    except Exception as e:print('# %s illisible : %s'%(K,e),file=sys.stderr)
print('# %d entrées (cashcarErr + cashcarBanc, la plus ancienne en premier)'%len(tout))
for x in sorted(tout,key=lambda x:x.get('t0',0)):
    print(time.strftime('%d/%m %H:%M:%S',time.localtime(x.get('t0',0)/1000)),'x%s'%x.get('n',1),x.get('g'),'|',x.get('m'),'|',x.get('o'),'| v',x.get('v'))
PY
rm -rf "$T"
