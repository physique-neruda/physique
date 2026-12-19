# Espace prof — outils du professeur (v62, 3 novembre 2026 ; v64.2 : codes des corrigés)

Adresse : `https://physique-neruda.github.io/physique/prof/` (lien dans l'espace enseignant, `#prive`, et dans
« Mon espace » quand on est connecté avec le compte `prof`). Rien n'y est lisible sans les deux clés.

## Les deux clés

1. **Code enseignant** (celui de l'espace enseignant) : il donne, grâce à `acces.js`, la clé de l'espace
   enseignant. Elle déchiffre sur l'appareil la liste des élèves de l'année et chiffre ou
   déchiffre tout ce que la base ne garde que pour le professeur.
2. **Compte professeur** du site (`prof`, mot de passe dans Bitwarden, revendication `admin`) : il ouvre la base
   Firestore.

Chaque clé se saisit une fois par appareil (« Garder sur cet appareil », « Rester connecté » : à décocher sur
un ordinateur partagé). « Refermer le code enseignant » et « Se déconnecter » sont sur la page d'accueil de
l'espace prof.

## Pages

| Page | Rôle |
|---|---|
| `index.html` + `accueil.js` | accès (les deux clés) et menu |
| `evaluer.html` + `evaluer.js` | évaluation U51 par compétences : reprise des applications « Évaluation U51 » du groupe 1 et d'ETA1 (tuiles photo, grille par élève ou par groupe, pointage par indicateur, binômes et trinômes, bilan, copie pour le registre Excel), avec en plus le choix de la classe, la gestion des épreuves et la publication aux élèves |
| `comportement.html` + `comportement.js` + `criteres.js` | registre de comportement : reprise de l'application « Comportement 1STI2D » (par élève avec punition facultative, par critère, journal, copie pour le classeur), avec en plus le choix de la classe, le travail donné et son échéance (« Rendu »), un bilan par période, l'import des lignes de l'ancienne application |
| `codes.html` + `codes.js` (v64.2) | codes des corrigés à débloquer : pour une classe et un chapitre, le code de la classe de chaque corrigé (exercice, activité, partie d'activité, activité entière), le message à coller dans Pronote avec le lien qui débloque, et le code nominatif de chaque élève (il ne marche qu'une fois les enveloppes déposées par `comptes_firebase.py cles`) ; recalculés sur l'appareil avec le **code enseignant seul** (rien n'est lu ni écrit dans la base ; « Garder sur cet appareil » décoché par défaut, bouton pour le refermer ; les codes nominatifs ne s'impriment pas) |
| `aides.html` + `aides.js` + `aides_codes.js` (v65.4) | codes du jour des **aides aux branchements** de l'ADM série 01 : pour un jour, le code de niveau 2 (indice) et de niveau 3 (solution) de chacun des quatre postes ; Kc = la clé des codes des corrigés de l'année, code = 6 signes de HMAC-SHA256(Kc, `aide|<poste>|<niveau>|<AAAA-MM-JJ>`) ; recalculés avec le code enseignant seul, rien dans la base ; test `entrainement/tests/aides_codes.test.mjs` |
| `../animations/cahier-de-textes.html` (27/11) | **cahier de textes** : pointage des séances par classe et par date (fait, reprise, état, travail à faire), texte à coller dans Pronote, documents distribués en papier, bilan des photocopies ; **animation réservée** (page chiffrée avec la clé de l'espace enseignant, page d'accès à la même adresse) ; **v2.2 (30/11)** : s'ouvre sans code quand l'espace prof le garde sur l'appareil, saisies **synchronisées entre les appareils** (champ `cahier` de `reglages/prof`, chiffré sur l'appareil), export et import d'un fichier en secours ; voir les sections « Cahier de textes » plus bas |
| `socle.js` | accès (`garde`, et `gardeCode` : code enseignant seul), chiffrement, clé des codes des corrigés (`cleCodes`), liste des élèves, fenêtres communes |
| `u51.js` | grille nationale U51 (niveaux, profils, critères) et calculs ; testé par `node --test` |
| `prof.css` | charte commune |

Le SDK Firebase est chargé depuis `www.gstatic.com` (seule ressource extérieure, comme pour « Mon espace ») ;
s'il ne répond pas, les pages le disent au lieu de rester blanches.

## Ce que contient la base (règles v3)

| Document | Contenu | Qui le lit |
|---|---|---|
| `grilles/{épreuve}` | la grille (titres, profil, classe, groupe, indicateurs) ; aucune donnée d'élève | professeur |
| `grilles/{épreuve}/saisies/{opaque}` | une saisie par élève (indicateurs, niveaux fixés, commentaire pour le jury), **chiffrée** ; nom du document opaque | professeur |
| `epreuves/{épreuve}` | fiche publique de l'épreuve, écrite à la publication | élèves de la classe |
| `epreuves/{épreuve}/copies/{identifiant}` | niveaux par compétence et note sur 20 **publiés** | cet élève seul |
| `comportement/{opaque}` | une ligne du registre, **chiffrée** (ni classe, ni date, ni élève en clair ; la base voit seulement l'heure d'écriture de chaque document) | professeur |

Un document chiffré n'a que trois champs `{v, iv, d}` ; la base en voit seulement le nombre et l'heure d'écriture. Clé des données = HMAC-SHA256(clé de l'espace
enseignant, `neruda|donnees|v1`), AES-256-GCM, chemin du document en donnée authentifiée ; noms opaques =
HMAC-SHA256(clé de l'espace enseignant, `neruda|ids|v1`). Changer le code enseignant ne change pas la clé de
l'espace enseignant : les données restent lisibles.

La liste des élèves n'est **jamais** dans la base : elle est dans l'espace
enseignant, chiffrée (`prive-atelier/donnees/eleves.json` dans l'atelier → `prive/<opaque>.enc` en ligne),
comme les grilles préparées (`epreuves_u51.json`). Ces deux fichiers figurent dans la liste chiffrée de
l'espace enseignant avec le type `donnees`, que l'espace enseignant n'affiche pas.

## Ajouter ou modifier une épreuve

Dans Évaluer, bouton **Épreuves…** : *Nouvelle épreuve*, *Modifier*, *Dupliquer* (par exemple pour l'autre
classe), *Fichier .json* (exporter une grille), *Importer un fichier de grille*, *Importer les grilles
préparées*, *Supprimer* (avec ses saisies et sa publication, après avoir tapé SUPPRIMER). Une grille modifiée
après des saisies garde les observations des indicateurs conservés ; celles d'un indicateur supprimé ne
comptent plus.

Grille préparée par Claude : soit un fichier `.json` à importer (format `{"format": "neruda-grille-u51",
"grille": {…}}` ou `{"epreuves": […]}`), soit une nouvelle version de `prive-atelier/donnees/epreuves_u51.json`
publiée avec le site (puis *Importer les grilles préparées* : seules les nouvelles sont ajoutées).

**Depuis la v63** :
- **Indicateurs « sur la feuille »** (`"f": true` dans la grille, case « feuille » dans l'éditeur) : ce qui s'évalue
  sur le document réponse ramassé. Ils s'affichent en rappel sous leur compétence, ne se cochent pas et ne comptent
  pas dans le niveau proposé ; seuls les indicateurs **au poste** se cochent.
- **Compétence sans indicateur à cocher** (par exemple C2 et C17 quand tout se lit sur la feuille) : acceptée ; son
  niveau se fixe à la main après correction, et la note reste provisoire (tuile « à fixer ») tant qu'il ne l'est pas.
- **Importer un fichier dont une grille a le même code** qu'une grille présente : le site propose de la remplacer ;
  les saisies sont conservées (un indicateur retiré, ou passé « sur la feuille », ne compte plus).

## Publier aux élèves

Bilan › **Publier aux élèves…** : chaque élève dont la note est complète voit dans « Mon espace » ses
niveaux par compétence et sa note sur 20 pour l'épreuve, et l'évolution de ses niveaux d'une épreuve à
l'autre — rien d'autre. Colonne « Publié » : ✓ à jour, ✓* modifié depuis (publier à nouveau). **Retirer la
publication** efface les copies publiées ; les saisies restent.

## Fiches des copies corrigées (v64)

`fiches.html` : après la correction d'un devoir (copies scannées), **importer** le fichier de fiches, vérifier
l'**aperçu** (chaque ligne s'ouvre sur la fiche telle que l'élève la lira), puis **Publier aux élèves**. Chaque
élève lit la sienne, et elle seule, dans « Mon espace » : appréciation, points de chaque question et total, note
(brute, ramenée au barème si besoin), compétences, barème détaillé ; bouton « Imprimer ma fiche ». **Devoirs
publiés** : *Voir* (les fiches en ligne) et *Retirer de « Mon espace »* (taper RETIRER) ; le fichier reste sur
l'ordinateur et peut être republié (une nouvelle publication remplace l'ancienne).

Format du fichier (`fiches_<devoir>.json`, à garder dans NE_PAS_PUBLIER : il contient des noms) :

```json
{"format": "neruda-fiches", "version": 1,
 "epreuve": {"id": "et1a-test-adm0bis", "classe": "et1a", "titre": "Test — ADM 0 bis", "court": "Test ADM 0 bis",
             "nature": "Test écrit, 30 min", "date": "2026-11-05", "bareme": 20,
             "competences": {"C13": "Réaliser des mesures"},
             "questions": [{"q": "1", "intitule": "Choisir l'appareil", "max": 4, "competences": ["C13"],
                            "detail": "2 pt l'appareil, 2 pt le calibre justifié."}]},
 "fiches": [{"eleve": "DURAND Hugo", "points": {"1": 3.5}, "appreciation": "…", "niveaux": {"C13": "N3"}},
            {"identifiant": "lea.m", "absent": true}]}
```

- L'élève est désigné par le **nom écrit sur la copie** (« NOM Prénom », « Prénom NOM », « NOM P. ») ou par son
  identifiant ; le rapprochement se fait **sur cet appareil**, avec la liste chiffrée ; un nom non reconnu se
  choisit dans la liste. La base ne reçoit que l'identifiant.
- La note est la **somme des points** (ramenée au barème si le total des questions en diffère) ; un champ
  « note » n'est qu'un contrôle. Points hors barème, doublons, question inconnue : la fiche est écartée.
- **Tout champ PAP** (`pap`, `coef`, `note_pap`…) est écarté : ni coefficient ni note après aménagement dans la
  base ; la note officielle reste dans Pronote. Une appréciation qui contient le nom de famille de l'élève est
  signalée (à retirer : les noms ne vont pas dans la base).
- *Modèle vide pour une classe…* : un fichier à remplir avec les élèves de la classe (il contient leurs noms).

## Comptes et règles

Règles à coller dans la console : `firestore_v4.rules` des outils de comptes v5 (NE_PAS_PUBLIER). Essai réel des
règles : `python comptes_firebase.py verifier --cle …` (53 essais, comptes éphémères supprimés à la fin). Les règles
n'acceptent dans une copie publiée que les niveaux, la note, le barème, la date et, pour un devoir, l'appréciation,
les points par question et l'absence. Depuis la v64, le site est fermé : le code enseignant saisi ici ouvre aussi,
sur l'appareil, les cours de toutes les classes (pas l'espace enseignant de l'accueil, qui le redemande).

## Deux appareils

Téléphone et ordinateur voient les mêmes données, y compris hors connexion (cache de l'appareil). Une **même**
saisie modifiée sur deux appareils à la fois : la dernière écriture l'emporte. Évaluer un élève donné sur un seul
appareil à la fois ; le comportement, lui, est une ligne par événement : rien ne se perd. Les saisies ne
s'ouvrent qu'une fois lues dans la base ou le cache (« Lecture des saisies… un instant »).

## v65 (6 novembre 2026) : tableau de bord, corrigés partagés

**Tableau de bord** (`tableau.html`, les deux clés) : l'activité des élèves, par classe et par élève, lue dans la base
(cartes, questionnaires, animations, corrigés débloqués) avec la liste chiffrée pour les noms. Période 7, 30 ou
70 jours ; chiffres clés, élèves actifs par jour, chapitres travaillés (élèves × chapitres : cartes apprises ou
meilleur score), animations, tableau des élèves ; un clic sur un nom donne le détail chapitre par chapitre. Chaque
graphique a son tableau (« Voir le tableau »). Les titres des chapitres et le texte des questions viennent des
données du site : ouvrir le code enseignant sur l'accueil du site s'ils manquent.

**Mesures d'activité** : coupées tant qu'on ne les active pas (bandeau du tableau de bord). Avant : diffuser aux
élèves et aux familles le texte d'information (bouton « Copier le texte », annexe B de la fiche de traitement v3).
Activées : temps de travail ACTIF par jour et par sorte de page (une page oubliée ouverte ne compte pas),
animations ouvertes et temps passé, documents ouverts, réussite question par question (« Questions les plus
ratées »). Jamais pour le compte professeur, le compte collègue ni l'invité. « Couper » : les appareils arrêtent
et effacent ce qu'ils avaient noté ; « Effacer les mesures déjà envoyées » vide la base. Un élève qui s'y oppose :
sa fiche › « L'exclure des mesures » (la base refuse alors ses envois), puis « Effacer ses mesures ».

**Corrigés partagés** (`partages.html`, les deux clés) : pour une classe ou pour un élève, chaque corrigé de
« Codes des corrigés » a sa case. Cochée : ouvert sans code. Décochée : FERMÉ, codes compris (code de la classe et
codes nominatifs refusés ; ce qui avait été débloqué par code se referme à la visite suivante). « Par code » (ou
« Comme la classe » pour un élève) : la décision est retirée, les codes remarchent. Entre la classe et l'élève, la
décision la plus récente l'emporte. Récapitulatif : par chapitre (ouverts, fermés, débloqués par code, exceptions)
et par élève. Partages de départ : les « corrigés des séances » de la v64.2 deviennent des cases cochées (sept
classes) et les énoncés d'approfondissement de BTS CRSA s'ouvrent à l'élève qui les a demandés — faits une fois
par `comptes_firebase.py cles` (outils v7), sinon par le bouton du bandeau.

Règles : `firestore_v6.rules` (outils de comptes v7), essai réel : `verifier` (101 essais).


## v65.5 (17 novembre 2026) : activités guidées

**Page `seance.html` + `seance.js`** (les deux clés), pensée pour le téléphone du professeur pendant une activité faite
sur le site par les élèves (première activité : TP 3 du BTS ET, « Régime sinusoïdal », page élève
`../activites/guidee.html?a=bts-et.regime-sinusoidal`).

- **Visas** : chaque demande d'un poste arrive en tête de liste (la plus ancienne d'abord, en rouge au-delà de 5 min).
  Une demande s'ouvre sur les **photos du poste** (élèves ayant demandé, et ceux du même poste arrêtés au même visa ;
  toucher une photo pour retirer ou ajouter), le **schéma attendu**, la liste de ce qu'on vérifie et, si une épreuve
  d'Évaluer est liée à la séance, ses **critères « au poste »** (A / P / N, écrits dans les saisies chiffrées d'Évaluer,
  exactement comme depuis la page Évaluer). On accorde en **glissant** la poignée verte jusqu'au bout (un simple toucher
  ne suffit pas) ; ou « À reprendre » avec un motif (puces + précision), que l'élève lit aussitôt.
- **Suivi** : par poste, chaque élève avec son étape, le temps passé, les aides et les essais ; ✋ visa demandé, ⏱ même
  étape depuis plus de N minutes (réglable), 🛟 aide 3 ouverte, ⚑ mesure maintenue malgré l'alerte de cohérence, 💤 plus de
  nouvelles depuis 6 min. Toucher un élève : toutes ses étapes et ses réponses ; « Débloquer cette étape » (elle compte
  comme faite), « Accorder le visa », changer de poste.
- **Étapes** : pour chaque étape, faits / élèves au travail, élèves arrêtés dessus, temps médian, aides, essais moyens ;
  toucher une ligne : les réponses de toute la classe (répartition des choix, prévisions, conclusions rédigées).
- **Réglages** : ouvrir / fermer la séance (fermée : les élèves relisent sans avancer), parties ouvertes, aides
  **formatif** (gratuites, mais visibles) ou **évalué** (aide 2 : 0,5 point ; aide 3 : 1 point, par étape), montrer la
  réponse attendue après celle de l'élève, **tout ouvrir** (panne, fin de séance : toutes les étapes, sans visa), seuil de
  l'alerte « bloqué », **épreuve d'Évaluer liée**, **codes de secours du jour** (un par visa, valables ce jour et pour cette
  classe : l'élève sans réseau le tape sous « Pas de réseau ? »), QR code et adresse de l'activité, effacer la séance.

**Base (règles v7)** : `seances/{classe}--{activité}` (réglages, écrits par le professeur, lus par les élèves de la
classe ; empreintes PBKDF2 des codes de secours, jamais les codes), `seances/{…}/eleves/{uid}` (avancement : étapes,
essais, aides, réponses, demande de visa ; écrit par l'élève seulement quand la séance est ouverte et que c'est celle de sa
classe), `seances/{…}/visas/{uid}` (visas, refus, déblocages, poste imposé ; écrits par le professeur, lus par l'élève).
Le contenu de l'activité (étapes, schémas des visas) est lu dans `../activites/<filière>.<activité>.js.enc`, chiffré
avec la clé de la filière : rien de l'énoncé n'est en clair dans la page du professeur.

**Codes de secours** : code = 6 signes de `ALPHABET_CODES` tirés de HMAC-SHA256(clé des noms, `guidee|secours|<séance>|<visa>|<AAAA-MM-JJ>`)
(`idOpaque`), recalculés sur l'appareil ; la séance garde seulement `{date, sel, tours: 60000, h: {visa: PBKDF2(code, sel|visa)}}`.

## v65.7 (18 novembre 2026) : plusieurs activités guidées en même temps (ADM série 01)

- **Une classe, plusieurs séances** : la page suit toutes les activités guidées de la classe choisie. L'onglet
  **Visas** reçoit les demandes de toutes les séances ouvertes, dans une seule file (la plus ancienne en tête), avec le
  nom du système (« Four · Léa M., Hugo D. »). **Suivi** montre une section par activité ouverte. **Étapes** et
  **Réglages** portent sur l'activité choisie dans la liste (● = séance ouverte).
- **Réglages › Créer et ouvrir toutes les séances de la série** (ADM série 01) : les quatre séances d'un coup, toutes
  les parties ouvertes, aides en formatif, et l'épreuve d'Évaluer du système liée si elle existe pour la classe
  (s01four, s01banc, s01harmocem, s01comp).
- **Feuille du visa** : la liste de ce qu'on vérifie, le **schéma corrigé** et les **photos annotées** du poste, les
  **critères** du visa (indicateurs de la grille, dans l'ordre utile) et des **motifs** propres au système viennent de
  `donnees/visas_guidees.json` (espace enseignant chiffré) ; pour le TP 3, ils restent ceux de l'activité.
- **Groupes** : dans une activité « groupe unique » (un trinôme par système), pas de numéro de poste ; la demande
  porte les prénoms du groupe.
- **Alerte « bloqué »** : au-delà du seuil réglé ou, s'il est plus long, de la durée prévue de l'étape (simulations).
- Le **QR code** de chaque activité est imprimé en tête de sa feuille, avec l'adresse et le chemin sur le site : plus
  besoin de le projeter (il reste dans Réglages).

## Cahier de textes (27 novembre 2026) : une animation réservée à l'espace enseignant

- **Où** : `animations/cahier-de-textes.html` (carte « Cahier de textes » de la page d'accueil de l'espace prof).
  C'est une animation **réservée** : le site publie `cahier-de-textes.html.enc` (la page, chiffrée avec la clé de
  l'espace enseignant, `prive`) et, à la même adresse, une page d'accès. Elle s'ouvre avec le code enseignant (depuis
  le 30/11 : sans rien demander quand l'espace prof le garde sur l'appareil, voir la section suivante) ; ni la clé
  commune ni une clé de classe ne l'ouvrent. Le plan des cours qu'elle contient (chapitres, documents, plages de questions) n'est donc jamais en clair
  sur GitHub.
- **Déclaration** : `ANIMATIONS_PROTEGEES` de `outils/filieres.py` (`"animations/cahier-de-textes.html": "prive"`).
  **Sans cette ligne, la fabrication du site chiffrerait la page avec la clé commune**, que reçoit tout élève connecté.
  L'animation n'est pas dans `ANIMATIONS` : aucune ligne du catalogue, la carte de `index.html` est son seul lien.
- **Ce que fait la page** : cinq onglets. *Séance* : pointage par classe et par date (fait, reprise, état, travail à
  faire, remarque). *Pronote* : le texte prêt à coller, par titres (cours, activités, exercices en gras et en italique ;
  « Partie » soulignée ; plages de questions), copié avec sa mise en forme. *Papier* : une touche par document
  distribué. *Bilan* des photocopies. *Données* : export et import d'un fichier.
- **Saisies** : dans le navigateur de chaque appareil (`localStorage`, clé `neruda.cahier.v1`) et, depuis la v2.2
  (30/11), dans la base, chiffrées, pour passer d'un appareil à l'autre (section suivante). L'export est un fichier
  `.json` à garder hors du dépôt (il contient les saisies) ; l'import fusionne : la saisie la plus récente de chaque
  ligne l'emporte.
- **Mettre à jour la page** : mettre la nouvelle page en clair dans l'atelier (`animations/cahier-de-textes.html`) et
  fabriquer le site comme d'habitude : la page chiffrée est refaite (la page d'accès ne change pas). Une page
  inchangée donne exactement le même fichier chiffré : GitHub ne voit aucune modification.

## Cahier de textes v2.2 (30 novembre 2026, v65.13) : page d'accès et synchronisation entre appareils

- **Page d'accès des animations de l'espace enseignant** (clé `prive` : le cahier de textes et les animations des
  ADM 2 à 7) : modèle `outils/porte_animation_prof.html`, choisi par `outils/chiffrer.py` pour la clé `prive` ; les
  pages d'accès des élèves (`outils/porte_animation.html`) ne changent pas. Dans l'ordre :
  1. la clé de l'espace enseignant est déjà ouverte dans l'onglet : l'animation s'ouvre ;
  2. **le code gardé par l'espace prof sur l'appareil** (« Garder sur cet appareil » : base IndexedDB `neruda-prof`,
     clés non extractibles, voir `socle.js`) : l'animation s'ouvre sans rien demander, comme les outils de l'espace prof ;
  3. sinon, une seule case « Code enseignant » (`autocomplete="current-password"` : Bitwarden la remplit ; la fiche
     Bitwarden du code doit porter l'adresse `physique-neruda.github.io`) et la case « Garder sur cet appareil »
     (décochée par défaut), qui range dans le même coffre exactement les clés de l'espace prof (même forme :
     `{sel, garder, jeton, prive, fichiers, donnees, ids}`, mêmes dérivations) : le code n'est plus demandé, ni là, ni
     dans l'espace prof.
  « Refermer le code enseignant sur cet appareil » (accueil de l'espace prof) vide ce coffre : le code est alors
  redemandé partout. La page d'accès ne crée rien sur un appareil qui n'a pas de coffre.
- **Synchronisation** (page v2.2) : ouverte sur le site avec le compte professeur connecté sur l'appareil (le même que
  l'espace prof, « Rester connecté » ; sinon un formulaire dans l'onglet Données), la page passe ses saisies d'un
  appareil à l'autre par le champ `cahier` du document `reglages/prof` (lu et écrit par le seul compte professeur :
  **aucune nouvelle règle de base**). Contenu : `{v: 1, z, iv, d}` = l'état complet (forme de l'export), compressé
  (deflate-raw, `z: 1`) puis chiffré sur l'appareil en AES-256-GCM avec **Kc = HMAC-SHA256(clé de l'espace enseignant,
  `neruda|cahier|v1`)**, donnée authentifiée `reglages/prof#cahier` ; la base ne voit qu'un bloc illisible. La clé de
  l'espace enseignant vient du coffre (clé HMAC `fichiers`) ou, à défaut, de l'onglet (code saisi dans la page d'accès).
- **Fonctionnement** : fusion saisie par saisie (la plus récente l'emporte, comme l'import) ; écoute en direct de la
  base ; envoi 2 s après chaque saisie (transaction : lire, fusionner, écrire seulement si la base n'a pas déjà tout) ;
  hors ligne, tout reste sur l'appareil et part au retour du réseau. Une copie de la base que la page ne sait pas ouvrir
  (autre clé, version plus récente de la page) n'est **jamais écrasée**. Avec la synchronisation, Annuler,
  « Remplacer tout par ce fichier », « Restaurer l'état d'avant le dernier import » et « Tout effacer » datent ce qu'ils
  changent (traces d'effacement) pour l'emporter aussi sur les autres appareils ; « Tout effacer » efface donc partout.
  Ouverte comme simple fichier, la page reste sans aucun appel réseau, comme la v2.1.
- **Taille** : la base limite un document à 1 Mo ; la page refuse d'envoyer plus de 800 000 caractères. Les autres champs
  de `reglages/prof` (repères du comportement et des partages) ne sont jamais touchés (écritures en fusion de champs).

## v65.19 (11 décembre 2026) : Questions en direct

`direct.html` + `direct.js` (les deux clés) : des questionnaires façon Socrative avec les comptes du site. Page de l'élève :
`../entrainement/direct.html` (+ `direct.js`) ; ce qui est commun aux deux : `../entrainement/direct-commun.js` (lecture
des fichiers, calcul des scores ; testé par `node --test entrainement/tests/direct.test.mjs`). L'élève connecté n'a aucun
code de salle à taper : la page écoute la séance de SA classe ; un bandeau « Questionnaire en cours » s'affiche aussi en
tête de l'accueil et de « Mon espace » (`commun/bandeau-direct.js`).

- **Trois modes** : *piloté* (question par question : réponses reçues avec les prénoms de ceux qui ont répondu,
  « Fermer les réponses et montrer les résultats », « Montrer la bonne réponse », « Question suivante », « Rouvrir ») ;
  *à son rythme* (tableau élèves × questions qui se remplit en direct, réussite par question, les plus ratées, réponses
  courtes en clair ; heure limite facultative ; l'élève « rend ») ; *question rapide* (A ou B jusqu'à A à E, vrai/faux,
  nombre, réponse courte, posée à l'oral ; la bonne réponse se touche après coup ; les suivantes s'enchaînent).
- **Formatif** : la correction suit chaque réponse. **Noté** : rien avant que le professeur la montre ; la bonne réponse
  n'est même pas dans la base lue par l'élève avant ce moment.
- **Sources** : bilans et prérequis du site (catalogue, `qcm-<filière>-<chapitre>`) ; fichier `.xlsx` au modèle d'import
  de Socrative (colonne A le type, B la question, C à G les propositions, H à L les bonnes lettres, M l'explication),
  lu sur l'appareil, accents compris ; texte collé ou `.txt` au format des collections (`1. Question`, `*a) bonne`,
  `b) …`, `Explication : …`, `= 1,2e7 Pa (2 %)` pour une valeur numérique, rien pour une réponse courte) ;
  « Mes questionnaires » (enregistrés chiffrés).
- **Écran du vidéoprojecteur** : `direct.html?ecran=<classe>` (bouton dans la page), sans aucun nom : la question, le QR
  code de la page élève pendant qu'elle est ouverte, le nombre de réponses, puis les barres et la bonne réponse.
- **Séances passées** : à la fermeture (ou au lancement d'une autre séance pour la classe), la séance et toutes les
  réponses sont archivées CHIFFRÉES ; tableau par élève (noms de la liste chiffrée, élèves absents compris), export CSV
  (Excel) et « Copier les notes pour Pronote » (une note sur 20 par ligne, ordre alphabétique, « Abs »). Note = bonnes
  réponses / questions notées × 20 ; « je ne sais pas » compte faux ; une réponse courte n'est pas notée.
- **Base (règles v9)** : `direct/{classe}` (la séance telle que l'élève la voit, écrite ici), `direct/{classe}/reponses/{uid}`
  (écrites par l'élève seul, séance ouverte de SA classe, numéro de séance en cours, avant l'heure limite + 2 min),
  `direct-prof/{opaque}` (chiffrés, professeur seul : questionnaire complet de la séance en cours, questionnaires
  enregistrés, archives). Les réponses d'une séance passée sont effacées de la base au lancement de la suivante.
- **Quotas gratuits** (50 000 lectures et 20 000 écritures par jour, remis à zéro vers 9 h) : une séance de 30 élèves et
  20 questions coûte environ 4 000 lectures (règles comprises) et 650 écritures.
- Limites connues : une séance à la fois par classe ; l'heure de la réponse est celle du téléphone (la base ne vérifie
  que l'heure limite) ; les questions d'un bilan du site sont déjà lisibles par un élève connecté qui fouille son
  navigateur : pour une évaluation notée, préférer un questionnaire importé.

## v65.20 (11 décembre 2026) : accueil réorganisé et emploi du temps Pronote

`index.html` + `accueil.js` + la fin de `prof.css` (classes `ap-…`) : l'accueil de l'espace prof.

- **Barre des classes** (Toutes, 1re STI2D, CRSA 1 et 2, ET 1, ET apprentis, TSMA 1 et 2) : la classe choisie filtre les
  documents et devient la **classe active** ; en ouvrant un outil depuis l'accueil, elle est passée à son réglage de classe
  (`prof-direct.classe`, `prof-comportement-classe`, `prof-evaluer-classe`…), l'outil s'ouvre donc dessus. Sans classe
  choisie, la classe active est celle du cours en cours d'après l'emploi du temps.
- **Recherche** (en-tête) : outils, les quelque 620 documents de l'espace enseignant (« ch5 crsa », « ccf tsma », « diaporama »…),
  élèves (ouvre le tableau de bord sur leur classe). Tout se fait sur l'appareil, après déchiffrement.
- **Aujourd'hui** : les cours du jour (heure de Paris, salle, annulé, reporté, classe absente, salle changée, cours
  déplacé), le cours en cours encadré, les jours de stage, vacances et conseils de classe ; chaque cours ouvre le cahier de
  textes sur sa séance et sa date ; « pointée » / « à pointer » d'après le pointage du cahier SUR CET APPAREIL ; la liste
  des séances de la semaine pas encore pointées. Raccourcis de la classe active : Pointer la séance, Questions en direct,
  Comportement, Documents de la classe.
- **Rubriques repliables avec logos** (dessins au trait) : En classe (orange), Suivi des élèves (bleu), Documents (vert
  d'eau : les huit dossiers de l'espace enseignant, avec le nombre de documents, ouverts ici même). L'étoile d'un outil
  l'épingle ; les derniers outils et documents ouverts suivent. Préférences de cet appareil seulement.
- **Documents** : `prive/index.enc` et `prive/<id>.enc` déchiffrés avec la clé de l'espace enseignant (ou la clé
  « collegue » qui en est tirée pour les livres du professeur et les diaporamas) : `socle.js`, `fichierPrive()`.

### Emploi du temps : comment il arrive

Pronote publie l'emploi du temps en iCal, mais **refuse qu'une page du site le lise** (protection CORS des navigateurs,
vérifiée le 11/12 sur les deux lycées). D'où deux chemins, qui donnent le même fichier chiffré (`../commun/edt.js`) :

1. **Le robot GitHub** (`.github/workflows/edt.yml`, `outils/edt_robot.mjs`) : 4 passages par jour (4 h, 5 h, 10 h,
   11 h UTC, soit vers 6 h et 12 h à Paris été comme hiver ; GitHub les lance parfois avec un quart d'heure de retard),
   plus « Run workflow » à la main. Il lit les deux liens Pronote dans `edt/sources.enc` (chiffrés), analyse les cours et
   pousse `edt.enc` (chiffré) dans la branche **`edt`** du dépôt, à part du site (rien à tirer avant vos Push). La page le
   lit sur `raw.githubusercontent.com`. Une source en panne garde sa lecture précédente. Le journal public n'écrit que des
   nombres (« neruda : 603 évènements lus »).
2. **Import en secours** (accueil › Emploi du temps : réglages › « Importer des fichiers .ics… ») : le fichier téléchargé
   depuis Pronote est analysé ici et gardé chiffré sur cet appareil (`localStorage` « neruda.edt.local ») ; pour chaque
   lycée, la lecture la plus récente (robot ou import) l'emporte.

Clé : `Kedt = HMAC-SHA256(clé de l'espace enseignant, "neruda|edt|v1")` (AES-GCM). Le robot n'a QUE cette clé (secret
`EDT_CLE`), qui ne sert qu'à l'emploi du temps. Les liens Pronote ne sont nulle part en clair dans le dépôt.

**Réglage unique (une fois)** : accueil de l'espace prof › « Emploi du temps : réglages » › « Afficher la clé du robot » ›
Copier ; puis sur github.com, dépôt `physique` › Settings › Secrets and variables › Actions › New repository secret :
Name `EDT_CLE`, Secret = la clé copiée › Add secret. Enfin onglet Actions › « Emploi du temps (Pronote) » › Run workflow
(si GitHub demande d'activer les workflows, accepter). Au bout d'une minute, la coche verte : l'accueil affiche les cours.

- **Changer un lien Pronote** (Pronote régénère le lien si on le réinitialise) : `edt/sources.enc` se refabrique depuis
  l'atelier (`{"neruda": "<lien>", "rostand": "<lien>"}` chiffré avec Kedt, données additionnelles `edt/sources`).
- GitHub suspend les tâches planifiées d'un dépôt sans aucun commit pendant 60 jours (il prévient par courriel) : un
  Push du site, ou « Enable workflow » dans l'onglet Actions, les relance.
- Correspondance Pronote → séances du cahier : `seanceDe()` dans `commun/edt.js` (1STI2D1 / P1 / P2, STS1CRSA, STS2CRSA,
  STS1ET, [STS1ETP1], STS1ETA : physique → TP, ANAL.DIAGN.MAINTEN. → ADM, TSMA 1 et 2). [STS1ETP2] n'est rattaché à
  aucune séance. Tests : `node --test entrainement/tests/edt.test.mjs`.

### Cahier de textes v2.3 (`../animations/cahier-de-textes.html.enc`)

- Sous l'en-tête, les **cours du jour choisi** (emploi du temps) : un toucher choisit la séance ; annulés barrés.
- Ouvert sans précision, il se place sur la **séance en cours** (de 15 min avant à 20 min après le cours) ; les liens de
  l'accueil passent la séance et la date dans l'adresse (`?seance=CRSA2&date=2026-12-11`).
- Travail à faire : bouton **« Prochain cours (mar. 15/12) »** pour l'échéance, et « Donné le › Ce jour » la propose seul.
- Sans code enseignant sur l'appareil, ou ouvert comme fichier : rien ne change par rapport à la v2.2.

## v65.21 (14 décembre 2026) : importer une activité guidée depuis un fichier (sans Push)

**Où** : `seance.html` › onglet Réglages › en bas, « Activités importées (sans Push) » › **Importer une activité (.json ou .js)**.
La liste montre chaque activité importée (Ouvrir, Fichier .json pour la garder ou la transmettre, Supprimer).

**Formats** (`guidees-import.js`) :
- `.json` au format `neruda-activite-guidee` : `{format, v: 1, filiere, court, serie, prelude, activite: {id, titre, parties,
  visas, etapes}, images}`. `activite` a la forme de `window.ACTIVITE` ; les vérifications programmées (`verif` d'une étape
  ou d'un champ, `attendu` d'un champ) s'écrivent en texte (`"A => A.r('u') > 3 ? '' : 'Trop faible'"`), les petites
  fonctions qu'elles utilisent dans `prelude`. Variante `code` (le script complet) : c'est ce que donne « Fichier .json ».
- `.js` d'activité du site, en clair (`window.IMAGES = …; window.ACTIVITE = …;`), tel qu'avant `outils/chiffrer.py`.
Le fichier est exécuté dans un cadre isolé (iframe sandbox), jamais dans la page qui tient les clés, puis contrôlé (id,
parties, types d'étapes, visas, images) : les erreurs s'affichent et bloquent l'enregistrement.

**Stockage (règles v10)** : `guidees/{filière}.{activité}` (titre, nom court, série, nombre de morceaux, date : en clair,
comme la liste de `seance.js`) + `guidees/{…}/morceaux/{0..n}` : le contenu CHIFFRÉ avec la clé de la filière, même format
que les fichiers `.enc` (NRD1, AES-GCM, AAD `guidees/<filière>.<activité>`), coupé en morceaux de 700 000 caractères (12 au
plus, ≈ 6 Mo). Lecture : tout le monde (sans la clé, c'est illisible, comme les `.enc` du dépôt public) ; écriture et
liste : le professeur seul. Écriture en un seul lot : un élève ne lit jamais un mélange de deux versions.

**Élèves** : même adresse que les autres activités, `activites/guidee.html?a=<filière>.<activité>` (QR code dans Réglages).
La page cherche d'abord le fichier `.enc` du site, puis la base (`commun/guidee-base.js`). Séances, visas, avancement :
inchangés (`seances/{classe}--{activité}`). Réimporter (même filière, même `id`) remplace l'activité et garde les séances.
Un `id` déjà publié en fichier est refusé. Tests : `node --test entrainement/tests/guidee-import.test.mjs`
(avec `TP3_JS=… TP3_JSON=…` : compare l'épreuve TP 3 en .js et en .json).

## v65.22 (14 décembre 2026) : Questions en direct, enchaînement libre et tableau en direct

- **Les élèves avancent seuls par défaut** : au lancement, « Les élèves avancent seuls (à leur rythme) » est coché
  d'office (le choix est retenu sur l'appareil, réglage `direct.mode2`). « Vous faites avancer la classe, question par
  question » reste possible.
- **Libérer la classe en cours de séance** : en mode piloté, le bouton « Laisser les élèves avancer seuls » passe la
  séance à son rythme sans rien perdre ; chaque élève reprend à sa première question sans réponse.
- **Tableau des réponses en direct** (comme Socrative) : une ligne par élève, une colonne par question, case verte
  (juste), rouge (faux) ou bleue (réponse donnée, pas encore jugée), score de chaque élève et % de la classe par question.
  Sur la page prof (piloté et à son rythme, note /20), et au vidéoprojecteur : bouton « Tableau au vidéoprojecteur ↗ »
  ou boutons Question / Tableau en bas de l'écran (`direct.html?ecran=<classe>&vue=tableau`). À l'écran : « Masquer
  les noms » (Élève 1, 2… dans un ordre mélangé) et « Masquer juste/faux ». En piloté, la question en cours reste
  en bleu tant que les réponses sont ouvertes, pour ne pas souffler la bonne réponse.
- L'écran suit aussi le questionnaire chiffré de la séance (`direct-prof`), ce qui lui permet d'afficher les noms
  déchiffrés et les corrections. Aucune règle Firestore à changer.
- **Afficher ou non les réponses** au vidéoprojecteur : bouton « Masquer les réponses » du tableau (les cases ne gardent
  que leur couleur), en plus de « Masquer les noms » et « Masquer juste/faux » (réglages `direct.ecranTexte`,
  `direct.ecranNoms`, `direct.ecranJuste`, retenus sur l'appareil).
- **Mode course** (façon « Space Race ») : au lancement « à son rythme », choisir « Mode course » : chacun pour soi ou
  2 à 6 équipes (Rouge, Bleue, Verte, Orange, Violette, Jaune). Les élèves de la classe sont répartis au hasard, à
  tour de rôle (`course: {n, eq: {uid: équipe}}` dans `direct/{classe}` ; un élève absent de la liste reçoit une équipe
  tirée de son uid). Chaque bonne réponse fait avancer la fusée : avancée d'une équipe = bonnes réponses / (élèves
  de l'équipe × questions notées), en individuel bonnes réponses / questions notées (seuls les élèves qui ont commencé
  ont une piste). L'élève voit la couleur de son équipe en haut de sa page. Écran : vue « Course » par défaut
  (`&vue=course`), 🏆 à 100 %. Sur la page prof : la course au-dessus du tableau, avec le détail par équipe.

## v65.23 (14 décembre 2026) : Mot mystère en ligne, épreuve TP 3 v2 à importer

- **Jeu « Mot mystère »** (dossier `../jeux/`, voir aussi `jeu_mot_mystere_v2/LISEZMOI` sur le Drive) : version classe
  `jeux/mot-mystere.html` (à projeter : dos au tableau, téléphone de l'animateur par QR code, version inversée ;
  coopératif ou 2 à 4 équipes) et version solo `jeux/mot-mystere-solo.html` (« Qui suis-je ? », « À deux »).
  Tuile « Mot mystère » dans la rubrique En classe de l'accueil ; bloc « Jeux » dans Mon espace des élèves.
  Listes : `jeux/mots/mots-<classe>.js` (v2.1 : 1re STI2D ch. 0-7, CRSA ch. 0-6, TSMA ch. 0-5, ET c00-c05 et tp01-tp05). Records dans le navigateur seulement.
  Rien dans la base, aucune règle à changer.
- **Épreuve expérimentale TP 3 BTS ET1, v2** (boîte C50 à 1,50 µF, R = 1000 Ω) : pas de fichier dans le dépôt (le dépôt
  est public, l'activité n'y est pas en clair) ; elle s'importe avec la fonction de la v65.21 : Activités guidées ›
  Réglages › « Importer une activité » › `bts-et.epreuve-tp03_v2.json`. Adresse élève (QR code de la feuille) :
  `activites/guidee.html?a=bts-et.epreuve-tp03` (le site cherche le .enc puis la base).

## v65.24 (15 décembre 2026) : écran du vidéoprojecteur plus rapide, vue Correction

- **Ouverture plus rapide** : la liste des élèves n'est plus téléchargée deux fois (celle lue pour vérifier le code
  enseignant sert directement, `socle.js`) ; l'écran s'abonne à la séance sans attendre la liste des élèves, les comptes
  ni le questionnaire chiffré (ils arrivent en même temps et complètent l'affichage) ; « Ouverture de la séance… » au lieu
  de « Pas de séance » pendant le chargement.
- **Mise à jour en place** : l'écran se redessine au plus une fois par image et ne remplace que ce qui change (figures
  déchiffrées gardées, barres qui glissent, plus de clignotement) ; QR code calculé une fois ; les figures ne sont plus
  surveillées à nouveau à chaque réponse.
- **Pourcentages réduits** en vue Question ; à son rythme, la réussite par question est une liste compacte et chaque
  ligne ouvre sa correction.
- **Vue « Correction »** (comme le rapport de Socrative) : bouton Correction en bas de l'écran ou « Correction au
  vidéoprojecteur ↗ » sur la page prof (`&vue=analyse`). Une question à la fois : énoncé, part de la classe pour chaque
  proposition (valeurs ou textes donnés pour les questions ouvertes), « Montrer la réponse » (bonne réponse en vert,
  explication, % de réponses justes), Précédente / Suivante. Clavier : flèches ← →, espace = montrer/cacher la réponse.

## v65.25 (15 décembre 2026) : Mot mystère en Questions en direct (version inversée, ardoise sur le téléphone)

- **Nouveau type de question « Mot mystère »** (`t: "mot"`, `mot`, `indices: [{type, texte}]`) : la version inversée du jeu
  `jeux/mot-mystere.html`, mais chaque élève tape sa réponse sur son téléphone (son « ardoise »), depuis Mon espace.
  Réponse acceptée comme dans le jeu : accents, majuscules, article et pluriel ignorés, une faute tolérée dès 5 lettres
  (deux dès 10). Fonctions `lireMots`, `indicesMot`, `questionMot`, `accepte`, `motNormal` dans `direct-commun.js`.
- **Préparer › « Mot mystère »** : cocher un ou plusieurs chapitres des listes du jeu (`jeux/mots/mots-<filière>.js`),
  choisir le nombre de mots (tirés au hasard) ; chaque mot devient une question avec les indices du jeu (indices écrits,
  rappel du cours, mots associés, initiale et nombre de lettres ; le mot est masqué dans les indices). Le questionnaire
  peut s'enregistrer dans « Mes questionnaires ».
- **Piloté (conseillé)** : bouton « Indice suivant (k / n) » ; la séance publiée ne contient que les indices dévoilés
  (`indice` dans `direct/{classe}`), jamais le mot avant la correction. Page prof : réponses nommées en vert/rouge avec
  l'indice où l'élève a répondu. Écran : indices en grand, puis réponses regroupées (« pression ×12 ») et le mot.
- **À son rythme** : l'élève dévoile lui-même « Un autre indice » ; le nombre d'indices vus part avec la réponse (`k`).
- Tableau, course et vue Correction fonctionnent aussi avec ce type. Aucune règle Firestore à changer.

## v65.26 (15 décembre 2026) : images dans les questions en direct

- Les questions des **bilans du site** gardaient déjà leurs figures. Désormais, **toute question** peut recevoir une image
  (photo, schéma) : Préparer › « 2. Choisir les questions » › bouton « ＋ Image » de la question (« Changer l'image »,
  « Retirer »). L'image est choisie sur l'appareil et réduite sur place (900 px au plus, JPEG, 140 ko au plus) ; 520 ko
  d'images au plus par séance (la séance publiée est un seul document de la base, 1 Mo au plus).
- Affichage : sous l'énoncé, sur le téléphone de l'élève, sur la page prof et au vidéoprojecteur (vues Question et
  Correction). Champ `img` (data:image/…;base64, vérifié par `Q.normaliser`), rendu par `Q.imageHtml`.
- Dans les documents chiffrés du professeur (séance en cours, Mes questionnaires, séances passées ; 200 ko au plus
  chacun d'après les règles), l'image est rangée dans son propre document chiffré (`sorte: "image"`, id tiré de
  l'image, partagé si la même image revient) et la question ne garde que `imgId`. Aucune règle Firestore à changer.
- Avec le lien du jeu Mot mystère (`?source=mots&fil=…&ch=…`, ajouté par le fil du jeu) : Préparer s'ouvre directement
  sur la source « Mot mystère », la bonne classe et les chapitres cochés.

### v65.27 — Questions en direct : groupes de TP

- À côté du choix de la classe, un menu **Groupe** apparaît dès que la classe a au moins deux groupes dans la liste des élèves (ET1 G1/G2, 1STI2D…) : « Toute la classe » ou « Groupe G1 », « Groupe G2 »… Le choix est mémorisé par classe.
- Une séance lancée pour un groupe ne compte que ses élèves (« / 15 élèves »), au tableau des réponses, en course, au vidéoprojecteur (« BTS ET 1 · G2 ») et dans les séances passées (CSV, copie Pronote).
- La séance porte `groupe` et `pour` (uid des élèves du groupe) ; un élève d'un autre groupe voit « Le questionnaire en cours est pour le groupe G2 » et le bandeau de l'accueil ne s'affiche pas pour lui. Pas de changement de règles Firestore.

### v65.28 — Questions en direct : figures des bilans et prérequis du site

- Préparer › « Bilans du site » : la figure d'une question (schéma chiffré `media/<filière>/<ch>-<Nom>.png`) est déchiffrée sur l'appareil du professeur et devient l'**image de la question** (`img`) : elle s'affiche sur les téléphones, sur la page prof et au vidéoprojecteur. Un schéma PNG léger (≤ 45 ko) reste en PNG (traits nets) ; sinon il est réduit en JPEG comme une photo. Au-delà de 520 ko d'images pour la séance, les figures suivantes ne sont pas reprises (un message le dit).
- La balise `<img>` est retirée de l'énoncé, des propositions et de l'explication ; la capacité à revoir (`renvoi`, « § 3 · … ») est ajoutée à l'explication (« À revoir : … »), visible à la correction.
- `commun/donnees.js` exporte `imageBlob(chemin, filière)` (l'image déchiffrée, en Blob). Pas de changement de règles Firestore.

### v65.28 — Activités guidées : un seul PC par groupe (règles v11)

- **Côté élève** (`activites/guidee.html`) : un seul élève du groupe se connecte sur le PC. À l'accueil, sous le choix du poste, « Vous êtes plusieurs sur ce PC ? » : il ajoute chaque camarade par son **identifiant du site** (`paul.c`, majuscules et accents sans importance ; 5 au plus). En haut de la page : « Noa + 2 · poste 3 », et un bandeau « Sur ce PC : … ». Toucher le prénom rouvre l'accueil (changer de poste, ajouter ou retirer un camarade, bouton « Reprendre ») : l'avancement est conservé.
- **Côté professeur** (`prof/seance.js`) : chaque camarade sans avancement à lui est suivi avec l'avancement du PC (« sur le PC de Noa », 👥 sur la tuile) : même étape, même demande de visa (une seule carte, avec les photos de tous). Le visa, « À reprendre », le déblocage d'une étape et le poste s'écrivent pour **toute l'équipe** ; les critères d'Évaluer se cochent pour chacun. Un identifiant inconnu dans la classe est signalé en orange dans la fiche de l'élève. Un prénom seul est accepté s'il est unique dans la classe.
- Un camarade qui ouvre ensuite l'activité sur un autre appareil avec son compte garde **son propre** avancement (il retrouve les visas déjà accordés au groupe).
- **Base** : champ `groupe` (liste d'identifiants) dans `seances/{s}/eleves/{uid}` → **règles v11** (`NE_PAS_PUBLIER\firestore_v11.rules`, = v10 + ce champ). Sans elles, la page élève renvoie l'avancement sans le groupe (rien n'est bloqué) et prévient « préviens le professeur ».
- Essais : règles v10/v11 dans l'émulateur (5 cas chacune) ; page élève dans Chrome (9 vérifications, avec et sans v11) ; logique de la page prof hors navigateur (10 vérifications).

## v65.30 (16 décembre 2026) : le cahier de textes dans « Mon espace » des élèves (règles v12)

Pour l'élève qui n'a pas Pronote sous la main (alternant en entreprise, absent) : chaque élève connecté voit dans
« Mon espace » le contenu des séances et le travail à faire de SA classe, avec des liens directs vers les documents,
questionnaires et animations du site.

- **Rien de plus à saisir** : c'est le texte de l'onglet *Pronote* du cahier de textes (page v2.4), calculé avec les mêmes
  fonctions. La page le publie toute seule, 3 s après chaque synchronisation réussie (compte professeur connecté), dans
  `cahier-classes/{classe}` = `{v, classe, maj, sig, seances}` ; un document n'est réécrit que s'il a changé (`sig`,
  empreinte du contenu). Ne sortent jamais : photocopies, effectifs, lignes non pointées, état « hors Pronote ».
  La remarque d'un élément et l'état (« à finir », « corrigé ») sortent, comme dans Pronote.
- **Réglages** (onglet *Données* › *Mon espace des élèves*) : interrupteur « Publier » (arrêter efface les documents
  publiés) et, dans « Quelles classes voient quelles séances », une case par classe pour chaque séance du cahier. Par
  défaut (comme `commun/edt.js`) : 1STI2D classe/G1/G2 → sti2d ; CRSA1/2, TSMA1/2 → leur classe ; ET1 cours et ET1 TP
  (groupe 1) → et1 ; ET1 app TP et ADM → et1a. Gardés dans le champ `cahierEleves` de `reglages/prof` (en clair,
  professeur seul : `{actif, classes: {onglet: [classes]}, maj}`). Un groupe (G1, G2) ne voit que ses séances et celles
  de la classe entière, d'après le champ `groupe` de son compte.
- **Liens** : `commun/cahier-eleves.js` relie chaque élément au dossier du site (ETC C2 → `bts-et/c02`, ETTP TP2 →
  `bts-et/tp02`, ADM → `bts-et/adm00|adm01|adms01`, STI2D/CRSA/TSMA → `chNN`) et à ses fichiers : Cours → cours à
  compléter + cours complet ; Activité → le PDF de l'activité (« Activité 2 (…) » → `a2_*.pdf` ; « Activité sur banc »
  → `activite_banc.pdf` ; sinon `activite.pdf`) avec l'animation qui l'accompagne dans le catalogue et celles citées
  (« Animation « … » ») ; Exercices → `exercices.pdf` ; QCM → questionnaire prérequis ou bilan ; Autre → la fiche du
  même nom ; Évaluation → aucun lien. « Mon espace » ne montre que les liens présents dans le catalogue de l'élève
  (un document masqué n'apparaît pas) ; le titre du chapitre ouvre sa page (`index.html#<filière>/<chapitre>`).
- **Règles v12 à publier AVANT le Push** (`NE_PAS_PUBLIER/firestore_v12.rules` = v11 + `cahier-classes`) ; sans elles
  la page du cahier affiche « La base refuse la publication… » et « Mon espace » ne montre rien.
- Tests : `node --test entrainement/tests/cahier-eleves.test.mjs` (dans l'atelier, le dernier test compare aussi au vrai
  noyau de la page : même texte que l'onglet Pronote).

## v65.31 (16 décembre 2026) : TP noté au format des livrets (BTS TSMA ch. 3) — grille en points, badges, onglets, point automatique

Pas de nouvelles règles : la v65.31 marche avec les règles **v12** (celles de la v65.30).

- **Évaluer — profil « TP noté BTS TSMA (U32) — barème en points »** (`prof/u51.js`, profil `tsma`) : compétences APP,
  ANA, REA, VAL, COM. Chaque indicateur porte ses points (`pts`) ; la note est la somme des points (acquis = tous,
  partiel = la moitié, non = 0) ; un niveau fixé à la main remplace les points de la compétence par (ses points) ×
  (taux du niveau). Le niveau de chaque compétence reste proposé comme pour l'U51 et part à l'élève à la publication.
  L'éditeur ne montre que les compétences de la famille du profil (ET : C2…C18 ; TSMA : APP…COM) et un champ « pts » ;
  il refuse une grille dont le barème ne fait pas 20. Registre et CSV : colonnes de la famille du profil (l'ET ne change
  pas). Grille prête : `grille_tsma_tp-bidon.json` (Évaluer › Gérer › importer un fichier ; classe `tsma1` par défaut).
- **Activité guidée « Le bidon sans étiquette »** (`bts-tsma.tp-bidon.json`, Activités guidées › Réglages › Importer) :
  chaque visa porte ses `criteres` (codes de la grille) : liée à l'épreuve d'Évaluer dans les réglages de la séance, la
  feuille du visa montre les bons critères à cocher.
- **Badges** (`activites/guidee.js`) : un badge par visa obtenu et un « Activité terminée », écrits dans le compte de
  l'élève (`simulations/{uid}`, clé `neruda.badges.<uid>.<filière>.<activité>`, jamais gardés sur un PC partagé) et
  affichés dans « Mon espace » (bloc « Badges des activités guidées »). Un camarade déclaré sur le PC d'un groupe reçoit
  ses visas de la séance mais ses badges n'arrivent dans son espace qu'après avoir ouvert l'activité une fois avec son
  propre compte.
- **Plan de l'activité dans la séance** (`prof/seance.js`) : le document `seances/{classe}--{activité}` porte `plan`
  (parties, étapes, visas ; ni énoncé ni réponse), écrit à la création de la séance et rattrapé à l'ouverture de la page
  Activités guidées pour une séance déjà créée.
- **Cahier de textes v2.5** : en tête de la vue Séance, « Activités guidées — le point » (avec la synchronisation, compte
  professeur) : pour chaque activité guidée des classes de la séance, élèves ayant fini chaque partie, visas, et la liste
  des élèves (étapes faites, partie en cours, badges). « Reporter dans le pointage du … » pointe les parties à la date
  choisie (1re fois, ou reprise), « à finir » tant que tous n'ont pas fini, remarque « terminée par n élèves sur N »
  (jamais par-dessus une remarque écrite à la main). Lignes du classeur : clé `guidees` du bloc de données
  (`{"tp-bidon": {"P": "TSMA|ch03|Act13", …}}`), sinon par l'intitulé (titre de l'activité + nom de la partie).
  Calculs : `commun/guidee-point.js`, tests `entrainement/tests/guidee-point.test.mjs`. Classeur : TSMA ch. 3, lignes
  Act13-15 (TP noté, parties P, M, C) et documents papier « TP noté — livret » (12 p.) et « TP noté — aides » (2 p.).
- **Onglets d'une page de chapitre** (`index.html`) : champ `onglet` du catalogue (et `note_onglet`, une phrase en tête
  de l'onglet). TSMA ch. 3 : onglet « Cours et exercices » (tout l'existant, l'entraînement et les corrigés) et onglet
  « TP noté » (livret, fiche d'aides, activité guidée). Entrées à la main dans `catalogue.js`, après le bloc généré.

## v65.37 (18 décembre 2026) : Questions en direct, jeu chrono

Un quatrième mode de séance, « 🏆 Jeu chrono » (Préparer › choisir les questions › mode Jeu chrono › Lancer, puis
« Écran du vidéoprojecteur ↗ ») : la classe joue ensemble, une question à la fois.

- **Écran projeté** : salle d'attente (QR code, prénoms des élèves qui ont rejoint, équipes), puis pour chaque question
  l'énoncé, le compte à rebours et les propositions en couleur avec une forme (rond bleu, triangle orange, carré violet,
  losange vert…). Quand le temps est fini, ou dès que tous les joueurs ont répondu, la correction passe toute seule :
  histogramme des réponses, bonne réponse mise en avant, explication. Ensuite le classement (5 premiers, ou les équipes
  et les 3 meilleurs joueurs), puis la question suivante ; à la fin, le podium. Barre d'espace, Entrée ou flèche droite =
  bouton suivant ; « Sans le classement » saute le classement ; « Masquer les noms » reste disponible.
- **Téléphone** : seulement les boutons de couleur et forme (Vrai/Faux écrits pour un vrai-faux ; plusieurs choix puis
  « Valider » pour une question à plusieurs réponses ; champ de saisie pour une valeur numérique), le chrono, puis
  « Juste ✓ +points » ou « Faux ✗ », sa place et ses points. Connexion habituelle du compte élève.
- **Points** : bonne réponse = 1000 points tout de suite, 500 à la dernière seconde (linéaire) ; bonus de série +100 par
  bonne réponse d'affilée après la première (500 au plus). Faux, « je ne sais pas », trop tard ou pas de réponse = 0 et
  la série repart à zéro. Les questions sans bonne réponse connue (réponse courte) ne comptent pas et ne cassent pas la
  série : mieux vaut les éviter dans un jeu (un avertissement le rappelle au lancement).
- **Réglages** : temps par question (10 s à 2 min), chacun pour soi ou 2 à 6 équipes, équipes choisies par les élèves
  dans la salle d'attente ou faites au hasard. Score d'une équipe = moyenne de ses joueurs (une équipe nombreuse n'est
  pas avantagée).
- **Temps de réponse** : mesuré par le téléphone depuis qu'il a reçu la question (champ `d`, en ms, dans la réponse),
  donc indépendant de l'heure des appareils.
- **Après la partie** (« Terminer et archiver ») : Séances passées garde, en plus des réponses, les points et le rang de
  chaque élève, le podium (ou les équipes), et la liste « Notions à revoir » (questions réussies par moins de 60 % de la
  classe, avec le « À revoir : … » de l'explication), aussi affichée pour les autres modes. Export CSV avec Points et Rang.
  Rien n'est écrit dans Évaluer (grilles de compétences) : la synthèse est dans Séances passées.
- **Base** : aucune nouvelle règle (règles v13 inchangées). Le déroulé du jeu est dans `direct/{classe}` (phase
  `attente`, `classement`, `podium`, objet `jeu` : durée, équipes, totaux sans nom pour que chaque téléphone calcule sa
  place) ; l'équipe choisie par l'élève est `r.eq` dans sa réponse.
- Calculs communs : `entrainement/direct-commun.js` (`pointsReponse`, `bilanJeu`, `classementJeu`), tests dans
  `entrainement/tests/direct.test.mjs`.
## v65.38 (18 décembre 2026) : espace prof et « Mon espace » simplifiés, charte du site

- **prof.css** : les outils du professeur prennent la charte du site (papier clair, encre bleu nuit, bleu des simulations, police IBM Plex Sans de `commun/polices/`) au lieu de l'en-tête bleu foncé. Mêmes noms de variables : aucune page d'outil n'a changé.
- **Accueil (index.html, accueil.js)** : en-tête avec recherche et bouton **Réglages** (emploi du temps Pronote, « Ce que voit qui », refermer le code, se déconnecter) ; barre des classes ; bloc **« Maintenant »** : le cours en cours (ou le prochain), quatre boutons (pointer la séance, questions en direct, comportement, activités guidées), les séances à pointer, la journée à droite ; les outils en deux listes (En classe, Suivi des élèves), l'étoile met un outil en favori en tête de sa liste ; les documents en dossiers, filtrés par la classe active (« toutes les classes » pour tout voir). La barre « Épinglés / Derniers ouverts » disparaît (les favoris déjà épinglés sont gardés).
- **Mon espace (entrainement/espace.html)** : « Bonjour Prénom », trois chiffres (cartes à revoir, travail à faire, dernière note) et quatre onglets : Semaine (cahier de textes), Résultats (évaluations, badges), S'entraîner (cartes, questionnaires, simulations, Mot mystère), Plus (compte, codes d'accès, code de sauvegarde). Mêmes blocs et mêmes données qu'avant ; une adresse en `#resultats`, `#entrainement`, `#plus` ou `#evaluations` ouvre le bon onglet.
