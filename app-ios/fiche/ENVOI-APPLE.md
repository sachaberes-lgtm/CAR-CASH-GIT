> **26/12/2026 : le build 153 (jeu v1831) est envoyé à App Store Connect** : la 152, plus les chargements courts, le Canyon corrigé et les corrections iOS du 26/12. Archive : `app-ios/build/153`. SOUMIS À L'EXAMEN le 26/12 vers 17 h 37, à la place de la 152 : 39 éléments. Retirer une version sort aussi les 38 achats de l'envoi : les rajouter un par un (tous ensemble, App Store Connect plante) et compter 39 avant d'envoyer. Tout ce qui suit décrit la 152.

# Envoyer CASH CAR 1.1.0 (152) à Apple : la marche à suivre

**SOUMIS À L'EXAMEN le 25/12/2026 à 17 h 27, sur l'accord de Sacha (« Oui, envoie tout »).** État chez Apple : « En attente de vérification », 39 éléments (la version 1.1.0 (152) et les 38 achats). Tout ce qui suit est FAIT : build 152 envoyé et choisi, 7 images en français et 7 en anglais (celles d'octobre retirées), âge 9+ enregistré, réponse au refus envoyée à 17 h 26. Si Apple accepte, le jeu sort tout seul (publication automatique). Le jeu dedans est la v1816 : la v1815 de l'app, plus le choix SOLO / SURVIVANT proposé dès le premier JOUER même quand le serveur dormait.

**Confidentialité CORRIGÉE et publiée le 25/12, juste après la soumission (accord de Sacha)** : position approximative, identifiant de l'appareil, interactions et données publicitaires sont maintenant « liées à l'identité », comme dans le manifeste de Google et dans `PrivacyInfo.xcprivacy`. Relue après rechargement.

| Prêt | Où |
|---|---|
| L'app signée pour l'App Store, 1.1.0 (152) | `app-ios/build/152/ipa/App.ipa` (la 151 reste dans `app-ios/build/ipa/`) |
| Les textes, la note au testeur, la réponse au refus | `app-ios/fiche/FICHE-APP-STORE.md` |
| **7 images en français, 7 en anglais** (1206 × 2622, la taille de l'emplacement OBLIGATOIRE, 6,1 / 6,3 pouces) | `app-ios/fiche/captures/affiches/serie/fr` et `/en` ; fabrication : `app-ios/outils/studio-photo/` |
| À NE PAS METTRE : les séries refusées par Sacha le 25/12 | `captures/fr`, `/en`, `/fr-1206`, `/en-1206`, `captures/affiches/ancienne` |
| 38 captures, une par achat (1290 × 2796) | `app-ios/fiche/captures/achats` |

## Dans l'ordre

1. **Envoyer l'app 152**, sur l'accord de Sacha : `CC_BUILD=152 sh app-ios/envoyer-archive.sh`. ⚠ `archiver.sh` sans `CC_BUILD` vide tout `build/`, les deux apps comprises. Elle apparaît dans App Store Connect environ un quart d'heure plus tard.
2. **Choisir ce build.** App Store Connect › CASH CAR › la version 1.1.0 : choisir le 152 (FAIT le 25/12).
3. **Refaire la classification d'âge** (Informations sur l'app). C'est le point du refus :
   - Jeux d'argent simulés : **Aucun**
   - Boîtes à butin : **Non**
   - Violence de dessin animé : **Peu fréquente / légère**
   - Concours : **Peu fréquent**
   - Contenu des utilisateurs : **Oui** (le pseudo) ; Publicité : **Oui** ; Achats intégrés : **Oui**
   - Avec ces réponses Apple calcule **9+** (au lieu de 13+). ENREGISTRÉ le 25/12 (Vietnam 12+, Brésil A12, pas vendu en Afghanistan ni au Maroc).
4. **Changer les captures** : enlever les 5 d'octobre, mettre celles de `captures/affiches/serie/fr` et `captures/affiches/serie/en`, dans l'ordre des numéros. FAIT le 25/12.
5. ~~**Vérifier les textes.**~~ FAIT le 25/12 : promo, description, mots-clés (FR, EN) et note au testeur enregistrés, relus après rechargement, identiques à la fiche au caractère près.
6. **Confidentialité** : comparer avec le tableau du § 5. Quatre lignes sont « liées à l'identité ».
7. **Les achats** : si un produit manque ou n'a pas de capture, les identifiants et les prix sont dans `app-ios/outils/produits.csv`. Les 38 partent avec la version.
8. **Répondre au refus** dans la conversation d'App Review avec le texte du § 8, puis « Soumettre à nouveau ».

## Pendant l'examen

Le serveur du mode SURVIVANT s'endort au bout de 15 minutes sans joueur et met jusqu'à une minute à se réveiller. La note le dit au testeur. Garder le jeu ouvert sur l'accueil le tient éveillé (avant le build 152, seulement tant qu'aucune course n'a été lancée).

## Ce qui reste un risque

- **Le prix barré de L'ICEBERG** (1,99 € barré, 0,99 €) : le prix barré n'a jamais été pratiqué. Pour l'enlever : ôter `av:'1,99 €'` de sa ligne dans `code/voitures/deblocage.js`, puis refaire l'archive.
- **Des dessins proches de marques ou de films** : LE BLINDÉ NOIR et quelques peintures (ÉCLAIR 95, ECTO, CAPTURE). Apple ne les a pas relevés le 21/12.
- **Aucun achat réel n'a été essayé** : seulement un faux App Store sur le Mac. Un achat en bac à sable avec TestFlight est le vrai contrôle.
- **Le build 152 lui-même n'a pas tourné sur un iPhone** : la v1813 oui (iPhone 13 Pro, le 25/12 au matin). Installer le 152 par TestFlight avant de soumettre.
