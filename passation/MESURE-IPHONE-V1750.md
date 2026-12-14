# Mesure du Survivant à 8 sur l'iPhone, v1750 : PAS FAITE, mode d'emploi prêt (14/12, 01 h 25)

Sacha : « pas de mesure pour l'instant, on fera après ». Il n'y a aucun chiffre de la v1750.
L'iPhone 13 Pro est resté verrouillé, ou l'app restait cachée derrière l'écran verrouillé, de 00 h 30 à 01 h 22.
Pour la cause des « 20 i/s avec cad=30 » d'hier soir, voir `passation/FLUIDE-SURVIVANT.md` : le téléphone était à l'état CRITICAL (`th=3`) et `crit20` vise alors 50 ms.

## Relancer
1. Si le jeu a changé : `sh app-ios/outils/app-banc.sh --installer` (CC BANC, `com.sachaberes.carcash.banc`, à côté de la vraie app qu'on ne touche jamais).
   Il faut `app-ios/node_modules`, à cloner d'un worktree voisin : `cp -Rc ../optimisation-ultime/app-ios/node_modules app-ios/`. Prévoir environ 300 Mo libres.
2. Serveur v1750 local, pour avoir les bots sans gels (voir plus bas) :
   `cd serveur-multi && PORT=8917 NODE_PATH=/Users/sachaberes/cash-car/multi-mobile/serveur-multi/node_modules nohup node serveur.cjs &`
   Noter son PID, l'arrêter par ce PID seulement. Une autre session a déjà tué tous les `serveur.cjs` du Mac d'un coup.
   Vérifier qu'il répond depuis l'adresse du Mac : `curl http://$(ipconfig getifaddr en0):8917/sante`. Le 14/12, c'était `172.20.10.13`, le Mac étant sur le partage de connexion de l'iPhone.
3. `sh outils/multi/mesure-iphone-survivant.sh "" 172.20.10.13:8917` (ou `render` à la place de l'adresse). Les sorties vont dans `~/cash-car/ios-ultime-mesures/survivant-MMJJ-HHMM/` (`A.txt`… et les journaux bruts).
   Le script attend que l'app soit visible, puis enchaîne les passes, environ 7 min en tout. Il faut l'écran allumé, sur l'écran d'accueil.

## Les passes (75 s chacune, Survivant à 8 = 7 bots, sans `chalbat`)
| | carte | interrupteurs |
|---|---|---|
| A | nuages, midi | SANS tout : `&sans=lodloin,lodbrume,ombreloin,etiqlegere,horspiste,flammesvues,allocmulti,guettefruits,murelente,filetraf,partagebots,videbots,hcclent,ecolelente,hudglisse,temoingels,filmdessine,meuteloin,presentsur,grottefine,meuteleg,departfroid,botslisses,graphplus,cpusurv,caissesbelles` |
| B | nuages, midi | AVEC tout |
| C | nuages, midi | AVEC tout sauf `&sans=graphplus` |
| D | ville, midi | AVEC tout, carte de jour pour voir `caissesbelles` (halo entier au N1) |
| R | nuages, midi | B sur le serveur Render, pour comparer les bots |

À relever par passe, dans le battement CCBANC : `vise` (cadence visée, ajoutée en v1744), `ips`, `rendu_ms`, `pire`, `appels`, `geo`, `th`, `h`.
- **Jeter une passe à `th=3`** : `crit20` y vise 20 i/s exprès. Attendre un téléphone froid, `th` ≤ 2, idéalement débranché.
- `dbgGraphPlus()` n'est pas dans le battement. On a `QL=` (cran), `DPR=`, `N=` (niveau du profil). Pour le reste, il faut l'inspecteur web de Safari sur l'app Debug.
- Saccades des bots à l'œil : il n'y a pas d'outil de capture d'écran de l'iPhone sur ce Mac (pas de `pymobiledevice3`). Il faut que Sacha regarde.

## Pourquoi le serveur local, et pas Render
Dans l'app, `MULTI.pagePublique()` est vrai (`EN_APP`) : `MULTI.adresse()` rend `MULTI.ADRESSE` = `wss://cashcar-survivant.onrender.com` (`code/multi/multi-coeur.js`).
Le serveur Render tourne la version qu'on y a déployée. Les « bots sans gels voulus » de la v1750 sont côté SERVEUR : ils n'y sont pas tant qu'on n'a pas redéployé, ce qui demande l'accord de Sacha.
`?serveur=` passe avant tout le reste (`MULTI.adresse`), donc `&serveur=ws%3A%2F%2F<ip-du-mac>%3A8917` dans `CC_QS` envoie l'app sur le serveur du Mac.
⚠ Non vérifié : que WKWebView accepte bien `ws://` en clair depuis `capacitor://localhost`. La seule tentative a échoué pour une autre raison, la page cachée. Si la sonde reste au menu alors que `bloc` n'a pas de `h`, essayer `render` et le noter.
Le serveur local prévient : « routes enregistrées sur cashcar-v1697 ». Si les pistes ont changé, les bots peuvent sortir de la route (`node tests/bots-traces.cjs`).

## Le piège : l'écran verrouillé et `document.hidden`
- `devicectl … process launch` réussit même quand l'iPhone affiche encore l'écran verrouillé (Face ID passé, `passcodeRequired: false`, mais pas balayé). L'app tourne alors derrière : `document.hidden` est vrai et le jeu ne dessine rien.
- Dans le battement, ça donne `état=menu ips=0 geo=0 … bloc=LIh` (`L` = liaison pas finie, `I` = intro qui couvre, **`h` = page cachée**). L'essai Survivant ne part jamais.
- 01 h 08 : la passe A a tourné 75 s pour rien de cette façon, et l'ancien script a cru le serveur local injoignable. Le script du dépôt teste maintenant `h` avant de lancer quoi que ce soit.
- `xcrun devicectl device info lockState --device <id>` : `passcodeRequired: true` = verrouillé. `false` ne suffit pas, il faut l'écran d'accueil.
