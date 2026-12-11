# Site de physique appliquée — notice

Un site statique : rien à installer, pas de base de données, pas de compte à administrer.
Une seule page HTML fait tout le travail, pilotée par un fichier de catalogue.

**Adresse : `https://physique-neruda.github.io/physique/`**

---

## 1. Ce qu'il y a dans le dossier

```
index.html                 toute l'interface : accueil, filières, rubriques, recherche
catalogue.js               LE CATALOGUE — le seul fichier à modifier au quotidien
MODELE_animation.html      le gabarit pour créer une nouvelle animation
LISEZMOI.md                ce fichier
animations/                les animations (.html)
entrainement/              les questionnaires, les cartes de révision et « Mon espace »
   qcm.html                le questionnaire, valable pour tous les chapitres
   cartes.html             les cartes (répétition espacée), valables pour tous les chapitres
   espace.html             « Mon espace » : bilan de l'élève, code de sauvegarde, compte
   srs.js                  le moteur : échéances des cartes, scores, fusion, code de sauvegarde
   compte.js               le compte élève facultatif (SDK Firebase, seule ressource extérieure)
   firebase-config.js      identifiants publics du projet Firebase
   LISEZMOI_espace.md      la notice de tout cela
   qcm-<filière>-chXX.js   un fichier de données par chapitre et par filière
outils/                    les scripts qui fabriquent ces fichiers de données
calorimetre.html           \
rayonnement.html            > redirections de compatibilité, à laisser
flux-thermique.html        /
docs/
   bts-et/c01/ c02/ tp01/ tp02/    un sous-dossier par chapitre
   bts-crsa/               (à créer quand il y aura des documents)
   bts-tsma/ch00/ … ch17/
   1sti2d/ch00/ … ch18/
```

**Toutes les filières rangent leurs PDF par chapitre** : `docs/<filière>/<chapitre>/<type>.pdf`,
par exemple `docs/1sti2d/ch16/cours.pdf` ou `docs/bts-et/c01/prerequis.pdf`. Le nom du fichier
ne répète plus le chapitre, il est déjà dans le chemin. La clé de chapitre est celle de la
collection LaTeX : `chXX` en STI2D, `cXX` et `tpXX` en BTS ET.

**Il n'y a jamais de nouvelle page HTML à créer.** Une filière, une rubrique, un chapitre : tout
sort de `catalogue.js`. `index.html` se charge de l'affichage, du rangement et de la recherche.

L'adresse d'une filière s'obtient en ajoutant son identifiant après un dièse :
`…/physique/#bts-crsa`. C'est cette adresse-là qu'on donne à une classe.

Un **chapitre** a lui aussi son adresse, obtenue en ajoutant une barre oblique et le nom du
chapitre sans accent : `…/physique/#1sti2d/chapitre-16-notion-d-onde-et-information`. Pratique
pour envoyer une classe droit sur le chapitre du jour, sans lui faire traverser la liste.

Un chapitre n'apparaît qu'une fois, même s'il porte des documents dans plusieurs rubriques : la
page de chapitre les range alors sous des sous-titres « Cours », « TP », « S'entraîner ».

---

## 2. La structure

Trois niveaux : la filière, puis le chapitre, puis les documents.

**Les filières** sont déclarées dans `FILIERES`, en haut de `catalogue.js`. L'ordre de la liste
est l'ordre d'affichage sur la page d'accueil. Chacune a :

- un `id` : minuscules, sans accent ni espace. Il sert dans l'adresse **et** comme nom de
  dossier dans `docs/`. Une fois diffusé, ne plus le changer : cela casserait les liens.
- un `nom` et un `sous_titre` affichés ;
- une liste de `rubriques`, qui deviennent les boutons en haut de la page de la filière.
  Le BTS ET en a trois (Cours, TP, ADM), les autres deux. Rien n'empêche d'en ajouter.

**Les chapitres** ne se déclarent nulle part : ils naissent du champ `chapitre` des documents.
Deux documents portant exactement le même texte se retrouvent groupés sous le même titre.
D'où la seule règle à respecter : **copier-coller le texte du chapitre d'un document à
l'autre**, sinon on obtient deux groupes au lieu d'un.

**L'ordre à l'intérieur d'un chapitre est celui de `catalogue.js`.** C'est voulu : on range les
documents dans l'ordre où on veut que l'étudiant les rencontre. Dans le Cours 1, l'animation
« Le chauffage » est placée avant le document « Activité 1 » qui l'accompagne, et le cours à
compléter avant le cours complet.

---

## 3. Ajouter un document

1. **Déposer le fichier.** Un PDF va dans `docs/<id de la filière>/`, une animation dans
   `animations/`. Noms de fichiers en minuscules, sans accent ni espace.
2. **Recopier un bloc dans `DOCUMENTS`**, dans `catalogue.js`, et changer les valeurs. Ne pas
   oublier la virgule après l'accolade fermante, sauf sur le tout dernier bloc.
3. C'est tout.

Le champ `type` vaut `"pdf"` ou `"animation"`. Il décide de la pastille affichée, de la couleur
du liseré, et du fait que le lien s'ouvre dans un nouvel onglet ou non. Le champ `trouve` ne sert
qu'aux animations : c'est la loi qu'elle fait découvrir, affichée en orange.

**Page blanche après modification** : c'est presque toujours une virgule oubliée ou un
guillemet non fermé dans `catalogue.js`. Ouvrir `index.html` par un double-clic avant de mettre
en ligne permet de s'en apercevoir tout de suite.

---

## 4. Ajouter une filière

Un bloc dans `FILIERES`, un dossier du même nom dans `docs/`, et les documents suivent. La
filière apparaît sur la page d'accueil même vide, avec la mention « rien pour l'instant » :
c'est utile pour montrer aux classes concernées que la place est faite.

---

## 5. Mettre à jour le site en ligne

Le site vit dans le dépôt GitHub public `physique`, du compte `physique-neruda`. Pour publier
une modification, sans aucune ligne de commande :

**Ajouter des fichiers.** Sur la page du dépôt, bouton *Add file → Upload files*, puis glisser
les fichiers ou le dossier. Descendre en bas et cliquer *Commit changes*. On peut glisser un
dossier entier, GitHub recrée l'arborescence.

**Modifier `catalogue.js`.** Cliquer sur le fichier dans le dépôt, puis sur l'icône crayon en
haut à droite, éditer directement dans la page, et valider par *Commit changes*.

Dans les deux cas, le site est à jour une à deux minutes plus tard. Si l'ancienne version
s'affiche encore, c'est le cache du navigateur : recharger en navigation privée pour vérifier.

---

## 6. Ce qu'il ne faut pas déposer

**Le dépôt est public**, c'est ce qui rend l'hébergement gratuit. Tout ce qui y est déposé est
visible et téléchargeable par n'importe qui, et indexable par les moteurs de recherche. Une
adresse compliquée ne protège rien : il n'existe pas de « lien secret » sur GitHub Pages.

**Depuis le 2 octobre 2026 (v42), les documents des quatre classes sont chiffrés** : seul le
fichier `.enc` est publié, et il ne s'ouvre qu'avec le mot de passe de la classe (voir la mise à
jour v42 en fin de notice). Le reste — catalogue, animations, questionnaires, outils — reste
public. La règle ci-dessous tient toujours : un mot de passe partagé par une classe finit par
circuler, il ne protège pas un sujet d'examen.

Ne pas y mettre :

- les **corrigés**, quels qu'ils soient. Le site ne contient que les versions élève, et le pied
  de page le dit explicitement ;
- les **sujets d'évaluation à venir**, y compris les sujets type E4 non encore donnés ;
- toute **copie, note, liste d'étudiants** ou document nominatif.

Pour distribuer un corrigé après la séance, l'ENT reste le bon canal.

Si l'on préfère que le site ne remonte pas dans une recherche au nom de l'établissement, ajouter
cette ligne dans le `<head>` de `index.html` : `<meta name="robots" content="noindex">`. Le site
reste accessible à qui a le lien, mais n'est plus référencé.

---

## 7. Déposer les PDF d'un chapitre

Le placement des fichiers et l'écriture du catalogue sont faits par un script de l'archive de
travail :

```
python3 outils/publier.py site-physique                              # catalogue seul
python3 outils/publier.py site-physique --deposer 1sti2d collection  # + les PDF
```

La seconde forme copie les PDF de `collection/chXX/pdf/` vers `docs/1sti2d/chXX/`. La première
se contente de relire ce qui existe déjà dans le site — PDF déposés, animations déclarées,
fichiers d'entraînement — et de réécrire le bloc de catalogue encadré par `>>> bloc genere`.
Elle vaut donc pour **toutes les filières**, y compris celles dont les sources LaTeX ne sont pas
sur la machine : il suffit d'avoir mis les PDF au bon endroit. Le catalogue ne peut jamais
annoncer un fichier absent, puisqu'il est déduit des fichiers présents.

Ce qui est publiable est décrit filière par filière dans `outils/filieres.py`, sous forme de
**liste blanche** : un type de document absent de cette liste n'est jamais copié ni inscrit. Un
second verrou refuse tout nom contenant « corrigé » ou « test ». Sur les 190 PDF que produit la
collection STI2D, 114 sont publiés et 76 restent volontairement de côté.

Les **titres de chapitre** vivent dans `chapitres/<filière>.json`, trois lignes par chapitre.
C'est le seul endroit où un chapitre est nommé.

Le **bilan** est publié : c'est une feuille d'auto-évaluation dont les réponses figurent au bas
de la page, prévue pour l'élève. Le **test** ne sort pas : c'est un support d'évaluation.

À la main, sans le script, la démarche reste celle du §3 : déposer le fichier dans
`docs/<filière>/`, puis recopier un bloc dans `catalogue.js` — mais en dehors des repères
`>>> bloc genere`, sinon le prochain passage du script l'effacera.

---

## 8. Les questionnaires et les cartes de révision

Le dossier `entrainement/` ne contient que **deux pages** : `qcm.html` et `cartes.html`. Elles
servent tous les chapitres de toutes les filières, et n'ont pas à être modifiées quand on en
ajoute un. Le chapitre est passé dans l'adresse :

```
entrainement/qcm.html?f=1sti2d&ch=16&type=prerequis
entrainement/qcm.html?f=1sti2d&ch=16&type=bilan
entrainement/cartes.html?f=1sti2d&ch=16
```

La page va alors lire `entrainement/qcm-1sti2d-ch16.js`, qui contient les questions, les bonnes
réponses, les explications et les cartes. **La filière fait partie du nom** : sans elle, le
chapitre 1 de la 1re STI2D et le cours 1 du BTS ET, tous deux numérotés 01, se recouvriraient.
La progression enregistrée dans le navigateur est séparée de la même façon. **Ajouter un chapitre, c'est déposer un fichier de données de plus** ;
les deux pages ne changent jamais.

Ces fichiers ne s'écrivent pas à la main : ils sont **fabriqués à partir des sources LaTeX** par les
scripts du dossier `outils/` de l'archive de travail (voir son propre LISEZMOI). Les questions
n'existent donc qu'à un seul endroit, le `.tex`. Corriger une faute dans `ch16_bilan.tex` et
relancer la fabrication met le site à jour ; il n'y a pas de deuxième version à maintenir.

Comme pour un PDF ou une animation, l'entrée se recopie dans `catalogue.js`, avec `type: "qcm"` ou
`type: "cartes"` et le chemin complet, paramètre compris :

```js
{
  filiere: "1sti2d", rubrique: "S'entraîner",
  chapitre: "Chapitre 16 — Notion d'onde et information",
  type: "qcm", titre: "Bilan — se tester après",
  fichier: "entrainement/qcm.html?f=1sti2d&ch=16&type=bilan",
  description: "12 questions sur tout le chapitre."
},
```

Rien n'est enregistré ni envoyé : les réponses restent dans le navigateur de l'étudiant. Il n'y a
donc aucun moyen de savoir qui a travaillé — c'est le prix du dispositif sans compte, et la raison
pour laquelle il ne pose aucune question de données personnelles.

---

### Ajouter une filière au dispositif

Trois choses, dans cet ordre :

1. dans `catalogue.js`, ajouter `"S'entraîner"` aux `rubriques` de la filière — c'est déjà fait
   pour les quatre ;
2. dans `outils/filieres.py`, décrire la filière : ses rubriques, la liste blanche de ses types
   de documents, ses animations ;
3. dans `chapitres/<filière>.json`, nommer les chapitres.

Ensuite, une commande par chapitre pour fabriquer les questionnaires, puis `publier.py`. Les
pages `qcm.html` et `cartes.html` ne changent jamais : elles servent déjà toutes les filières.

---

## 9. Créer une animation

Dupliquer `MODELE_animation.html`, le renommer, le déposer dans `animations/`, puis l'inscrire
dans `catalogue.js` comme n'importe quel document, avec `type: "animation"`.

Le modèle contient déjà les couleurs, l'afficheur type multimètre, les curseurs au format
tactile, le bouton *Relever* et le tableau de mesures. Ce qui change réellement d'une animation
à l'autre tient dans deux fonctions : `mesure()` pour la physique, `dessine()` pour le schéma.
Ne pas retoucher le reste : c'est ce qui fait que toutes les animations se ressemblent sans
effort.

Contraintes à respecter, elles sont tenues par les trois animations existantes :

- **un seul fichier autonome**, sans bibliothèque ni appel réseau — le wifi d'un établissement
  peut être filtré, et une animation doit marcher depuis une clé USB ;
- **mobile d'abord** : colonne unique, cibles tactiles d'au moins 40 px, pas de survol ;
- **aucun stockage** : ni cookie, ni `localStorage`. Les mesures vivent en mémoire et
  disparaissent à la fermeture. Conséquence utile : aucune donnée personnelle en jeu, donc
  aucune question RGPD, et l'adresse se diffuse librement.

---

## 10. Points d'attention

**Les noms de fichiers sont sensibles à la casse** sur GitHub Pages. `Cours.pdf` et `cours.pdf`
sont deux fichiers différents, alors qu'ils sont identiques pour Windows. C'est la cause
numéro un des liens morts. Tout en minuscules, toujours.

**Les trois fichiers de redirection à la racine ne doivent pas être supprimés.** Les QR codes
imprimés sur les activités du Cours 1 pointent vers l'ancienne adresse à plat
(`…/physique/calorimetre.html`) ; ces trois fichiers renvoient vers `animations/`. Toute
nouvelle activité doit en revanche pointer directement vers `animations/…`.

**Ne pas renommer un `id` de filière ni un fichier déjà diffusé.** Les liens donnés aux classes
et les QR codes imprimés sur les documents pointent vers l'ancien nom.

**Les animations qui font tourner une simulation dans le temps** se figent si le téléphone se
met en veille ou passe la page en arrière-plan. On relance, ce n'est pas grave, mais mieux vaut
l'avoir dit aux étudiants.


---

## Mise à jour du 6 septembre 2026

**Le BTS TSMA entre sur le site.** Les dix-huit chapitres (ch.0 à ch.17) sont publiés :
prérequis, cours à compléter, cours complet, exercices, bilan sous *Cours* ; activité, situation
type CCF et sujet d'oral sous *TP*. **142 PDF**, rangés comme partout ailleurs en
`docs/bts-tsma/chXX/<type>.pdf`. Aucun corrigé n'est en ligne, ici comme dans les autres
filières : le dépôt est public.

**Deux animations nouvelles pour le TSMA**, appelées depuis la rubrique *TP* du chapitre
concerné :

- `animations/pied-a-coulisse.html` — un pied à coulisse au 1/50 refermé sur un axe de piston.
  L'étudiant lit lui-même le vernier, à la loupe, sur six axes numérotés dont deux sont hors
  cote de façon certaine. Sert l'activité `ch01/activite_anim.pdf`.
- `animations/treuil.html` — un treuil 24 V qui lève une masse réglable, avec chronomètre
  manuel. Sert l'activité `ch02/activite_anim.pdf`.

Ces deux activités portent un **QR code** qui pointe directement sur l'animation : les étudiants
n'ont pas à traverser le site.

**BTS Électrotechnique : le Cours 2 et le TP 2 sont ajoutés.** Cours 2 « Électromagnétisme »
avec ses trois animations (`flux-magnetique.html`, `induction.html`, `reluctance.html`) et les
trois activités qui vont avec ; TP 2 « Dipôles passifs et actifs ». **23 PDF** de plus.

**Les QR codes des documents BTS ET ont été repointés** vers `…/physique/animations/xxx.html`,
l'adresse canonique, au lieu de `…/physique/xxx.html`. Les trois redirections à la racine
(`calorimetre.html`, `rayonnement.html`, `flux-thermique.html`) **restent en place** : les
feuilles déjà distribuées continuent de fonctionner. Ne pas les supprimer.

**Ce qui manque encore.** Le BTS TSMA n'a pas de rubrique *S'entraîner* : les questionnaires
(`entrainement/qcm-btstsma-chXX.js`) et les cartes de révision restent à produire, chapitre par
chapitre, à partir des prérequis et des bilans — c'est le même mécanisme qu'en 1re STI2D, il n'y
a aucune page à créer, seulement les fichiers de données à déposer et une entrée
`type: "qcm"` à ajouter au catalogue.


---

## Mise à jour du 6 septembre 2026 (suite) — l'entraînement du BTS TSMA

Les dix-huit chapitres ont maintenant leur rubrique **S'entraîner** : un questionnaire de
prérequis, un questionnaire de bilan et un jeu de cartes de révision par chapitre, soit
**102 questions de prérequis, 216 questions de bilan et 158 cartes**. Rien de nouveau côté
interface : `qcm.html` et `cartes.html` servent déjà toutes les filières, seuls les fichiers de
données ont été déposés, sous le nom `entrainement/qcm-bts-tsma-chXX.js`.

Le chapitre 0 n'a pas de questionnaire de prérequis, et c'est voulu : il **est** le prérequis de
tous les autres. Son entrée « Prérequis — se tester avant » n'existe donc pas au catalogue.

### D'où viennent ces questions

Elles ne sont pas inventées : elles sortent des documents de la collection LaTeX.

- Le **bilan** de chaque chapitre est déjà un QCM à trois propositions avec corrigé commenté :
  `outils/construire_tsma.py` le lit dans `chXX_bilan.tex`, en extrait la bonne réponse et le
  commentaire, et convertit le LaTeX en texte lisible (unités siunitx, fractions, exposants,
  lettres grecques).
- Les **cartes** sont fabriquées à partir des `\trou{}` du cours à compléter : la phrase du
  cours devient le recto, avec le passage remplacé par « …… », et le contenu du trou devient le
  verso. C'est exactement ce que les étudiants ont à écrire en séance.
- Les **prérequis** papier étant des questions *ouvertes* (calculer, convertir, isoler), ils ne
  peuvent pas être convertis automatiquement. Ils ont été rédigés en QCM à la main, dans
  `outils/prerequis_tsma.py`, à partir des mêmes énoncés et des mêmes corrigés — avec des
  distracteurs choisis parmi les erreurs réellement commises : oubli d'une conversion, racine
  prise pour une division, somme au lieu d'une composition quadratique.

### Régénérer après une modification du cours

```sh
cd outils
python3 construire_tsma.py <chemin>/BTS_TSMA_LaTeX/collection ../entrainement
```

Le script réécrit les dix-huit fichiers de données. Ne jamais éditer un `qcm-bts-tsma-chXX.js`
à la main : la prochaine exécution l'écraserait. Pour changer une question de bilan, corriger
`chXX_bilan.tex` dans la collection ; pour changer un prérequis, corriger
`outils/prerequis_tsma.py`.

---

## Mise à jour du 10 septembre 2026

**Le BTS CRSA entre sur le site.** Les dix-sept chapitres (ch.0 à ch.16) sont publiés :
prérequis, cours à compléter, cours complet, exercices, bilan sous *Cours* ; activités,
situation type CCF, devoir type E32 et sujet d'oral sous *TP*. **149 PDF**, plus l'animation
`animations/mcc-banc-essai.html` rattachée à l'activité 1 du chapitre 1. Le questionnaire
diagnostique du chapitre 0 n'est **pas** publié : c'est un support de positionnement, passé en
première séance.

**Le BTS ET est à jour et complété.** Les 46 PDF déjà en ligne ont été remplacés — toute la
collection a été recompilée avec le gabarit v0.4 — et le **chapitre 0, « Outils
mathématiques »**, s'y ajoute. Le chapitre 9 n'est pas publié. Les chapitres portent désormais
le nom qu'ils portent sur les documents eux-mêmes : *Chapitre 0*, *Cours 1*, *Cours 2*,
*TP 1*, *TP 2*.

**Une filière « Outils », transversale.** Elle ne dépend d'aucune classe et rassemble ce qui
sert partout. Deux animations pour commencer :

- `animations/conversion-unites.html` — **convertir avec les puissances de dix**, et rien
  d'autre : aucune virgule ne se déplace, aucune échelle à descendre. Sous chaque unité est
  écrit son **rang**, et c'est toujours celui du préfixe **seul** — jamais élevé au carré ni au
  cube. Le raisonnement : chercher la puissance de dix normale de chaque préfixe, compter
  l'écart entre les deux rangs *sans signe*, et seulement **ensuite**, s'il s'agit d'une aire ou
  d'un volume, élever au carré ou au cube la puissance de dix ainsi trouvée — une fois, pas
  deux. Le signe arrive en dernier, donné par la taille des unités.
  Trois cas particuliers y sont traités :
  - **aires et volumes** : `2 rangs → 10²`, puis `(10²)² = 10⁴` ;
  - **capacités** : le pont `1 L = 1 dm³` n'est pas un décor, c'est la **route**. Un schéma
    en trois cases montre le chemin — `cL → L = dm³ → mm³` — et chaque unité est située par
    rapport au pont, jamais par rapport au mètre cube, qui n'apparaît que s'il est lui-même
    demandé. Quand les deux unités sont de la même famille, le schéma le dit et on ne
    traverse pas ;
  - **unités composées** (m/s, L/min, g/cm³) : **trois étapes, pas une de plus**. Mettre sous
    forme de fraction — « 72 km pour 1 h, une seule » ; convertir le haut et le bas, une ligne
    chacun ; diviser. Quand les deux conversions sont des puissances de dix, la dernière étape
    est une simple soustraction d'exposants : `10⁻³ ÷ 10⁻⁶ = 10³`. Sinon, la puissance de dix
    s'applique d'abord, le facteur ensuite (`30 × 10⁻³ = 3 × 10⁻²`, puis `÷ 60`) — jamais de
    décimal intermédiaire à rallonge. Les conversions qui ont leur propre onglet ne sont
    **pas** redémontrées : `1 cm³ = 10⁻⁶ m³` est donné tel quel, avec un renvoi vers
    *Capacités* ; `1 h = 3600 s` est simplement rappelé.

  - **durées** : un onglet à part, parce qu'il le faut. Le préambule le dit sans détour —
    *au-dessus de la seconde, on n'est plus dans le système décimal* : plus de rang, plus de
    puissance de dix. On écrit alors l'équivalence entre **les deux unités demandées**
    (`1 h = 60 min`, `1 j = 24 h`, `1 min = 60 000 ms`) et on conclut par un **tableau de
    proportionnalité** à quatre cases. La seconde n'est plus un passage obligé : on n'y passe
    que si on la demande. Sous la seconde, la méthode des rangs reprend ses droits et
    l'animation le dit. Le piège du
    `51,15 min` y a son étape à lui : on lit 51,15, on écrit *51 min 15 s*, c'est faux —
    `0,15 min × 60 = 9 s`, donc **51 min 9 s**. L'afficheur montre les deux écritures du même
    instant côte à côte, et l'entraînement redonne la forme h-min-s à la correction.

  Les gammes sont étendues : `GW MW kW W mW µW nW`, `MV kV V mV µV nV`, `MA kA A mA µA nA`,
  `km … mm µm nm`, `kg … mg µg ng`, et un onglet **Condensateurs** `F mF µF nF pF` — le seul
  endroit où le pico serve. Il s'appelle ainsi, et non « Capacité », pour ne pas être confondu
  avec l'onglet des litres et des mètres cubes. Résultats en écriture scientifique, saisie acceptant
  `2,5 × 10^3` comme `2,5e3`, et dix conversions au hasard pour s'entraîner.
- `animations/transformer-formule.html` — douze relations du programme, une lettre à isoler,
  et **deux colonnes côte à côte** : la méthode « équation » (multiplier ou diviser les deux
  côtés, avec les simplifications barrées) et la méthode « produit en croix » (chaque lettre
  traverse en diagonale). Les deux tombent sur le même résultat, ce qui est l'argument.
  Application numérique, puis série d'entraînement. La méthode « prendre des valeurs simples »
  de la fiche collège-lycée n'y figure pas, volontairement.

Pour en ajouter une : la déposer dans `animations/`, l'inscrire dans `ANIMATIONS["outils"]`
de `outils/filieres.py`, ajouter son chapitre dans `chapitres/outils.json`, relancer
`publier.py`. Aucune page HTML à créer.

### Les cartes de révision ont été refaites

L'ancienne fabrique ne tirait que des textes à trous : plusieurs chapitres n'en avaient
aucune, et certaines cartes étaient des fragments incompréhensibles hors de leur page, ou deux
variantes de la même phrase. `outils/cartes.py` les fabrique maintenant à partir de **quatre
sources**, dans cet ordre : les **définitions** du cours, les encadrés **à retenir**, les
**textes à trous** (une carte par phrase au plus, jamais deux), et les **questions du bilan**,
bien posées par construction. Un recto qui ne se comprend pas seul est écarté : amorce
allusive (« Ni… », « Ce qui… »), renvoi à une figure, trou en tête de phrase.

Deux défauts ont été corrigés en septembre. Des cartes **trop longues** — l'énoncé tenait cinq
lignes : le recto est plafonné à 165 caractères, le verso à 260, coupé à la fin d'une phrase.
Et surtout des cartes qui **donnaient la réponse dans la question** : « En ……, les flèches sont
de sens contraires, alors qu'en convention générateur… » ne teste plus rien. Le filtre compare
la réponse attendue au texte de l'énoncé et écarte la carte si elle y figure. Le test ne porte
que sur ce qu'il faut trouver, jamais sur l'explication qui suit — celle-là reprend forcément
des mots de la question, c'est sa raison d'être. Deux cartes qui attendent la même réponse ne
sont gardées qu'une fois.

**Les 826 cartes du site — toutes filières, tous chapitres — passent ce filtre**, et aucun
chapitre n'en a moins de douze. Pour repasser l'ensemble après une modification :

```sh
python3 outils/refaire_cartes.py entrainement
```

Les filières dont les sources LaTeX sont sur la machine se régénèrent entièrement par
`construire.py` ; les autres gardent ce qui tient debout et se complètent avec les questions de
leur bilan puis de leurs prérequis.

### Export Anki

Chaque jeu de cartes porte un bouton **« Télécharger pour Anki »**. Il fabrique dans le
navigateur un fichier texte tabulé qu'Anki lit tel quel (*Fichier › Importer*) : les en-têtes
`#separator`, `#html`, `#deck` et `#tags` lui disent où ranger les cartes et sous quelles
étiquettes. Le paquet s'appelle `Physique::BTS CRSA::Chapitre 5 …`, les étiquettes reprennent
la filière et le chapitre. Rien n'est envoyé nulle part, rien n'est installé : le fichier se
fabrique dans le téléphone, comme le reste du site.

Il n'y a **pas** de `.apkg` : ce format est une base de données compressée, qu'une page
statique ne peut pas produire. Le texte tabulé donne le même résultat à l'import, et il a
l'avantage de rester lisible et corrigeable.

### Régénérer après une modification du cours

```sh
python3 outils/construire.py bts-crsa <...>/BTS_CRSA_LaTeX/collection entrainement
python3 outils/construire.py bts-et   <...>/BTS_ET_LaTeX               entrainement
python3 outils/publier.py .
```

### Les prérequis du CRSA et du BTS ET

Ils sont écrits, à la main, dans `outils/prerequis_crsa.py` (chapitres 1 à 16, six questions
chacun) et `outils/prerequis_et.py` (Cours 1, Cours 2, TP 1, TP 2). Ils reprennent les gestes
de la feuille papier du chapitre, avec les mêmes nombres, pour que l'étudiant qui a fait la
feuille retrouve ses calculs. Les distracteurs ne sont pas décoratifs : ce sont les erreurs
qu'on voit vraiment — le quotient à l'envers, le rang de dix décalé, le carré oublié, la
calculatrice restée en radians.

Les 120 réponses numériques ont été recalculées une à une avant livraison. Les chapitres 0 des
trois BTS n'en ont pas, et n'en auront pas : c'est eux, le rattrapage.

```sh
python3 outils/prerequis_crsa.py entrainement
python3 outils/prerequis_et.py   entrainement
```

`construire.py` ne les écrase plus : il relit les prérequis du fichier existant avant de
réécrire le reste.

### Une erreur corrigée au passage

Le corrigé du bilan du chapitre 0 du CRSA est écrit dans un troisième format (`\textbf{1 b}
et \textbf{2 b}`, numéro et lettre dans la même accolade) que le lecteur ne connaissait pas.
Faute de le reconnaître, il faisait tomber **les douze réponses sur la première proposition**.
Le questionnaire était donc entièrement faux en ligne. `construire.py` lit maintenant les trois
formats, et refuse de publier un questionnaire dont il n'a su lire aucune réponse. Deux
propositions identiques dans le bilan du chapitre 4 (`ω` et `ω̇`, que la conversion en texte
confondait) sont également distinctes à présent.

### Cartes de définitions pour les quatre filières

Les collections LaTeX de la 1re STI2D et du BTS TSMA sont maintenant sur la machine :
`enrichir_cartes.py` va y chercher les **définitions**, les encadrés **à retenir** et les
textes à trous, sans toucher aux questionnaires déjà en place.

```sh
python3 outils/enrichir_cartes.py 1sti2d   <...>/collection entrainement
python3 outils/enrichir_cartes.py bts-tsma <...>/collection entrainement
```

Sur les 826 cartes du site : 154 définitions, 102 encadrés à retenir, 212 textes à trous,
358 questions.


---

## Correctif du 10 septembre 2026 — animations sans niveau

Trois animations portaient le nom d'une filière dans leur titre et leur sous-titre :
`pied-a-coulisse.html` et `treuil.html` annonçaient « BTS TSMA · chapitre 1 » ou « chapitre 2 »,
`mcc-banc-essai.html` annonçait « Lycée Pablo Neruda — BTS CRSA — chapitre 1 ». Un élève de
1re STI2D à qui on donne le pied à coulisse voyait donc s'afficher BTS TSMA.

Les trois sont maintenant **neutres** : le titre décrit l'instrument et la notion, jamais la
classe. Le lien de retour « Toutes les animations » y a été ajouté, comme sur les autres — il
pointe vers `../index.html` sans ancre de filière, pour la même raison.

C'est la règle à tenir pour toute nouvelle animation : **aucune mention de niveau, de filière
ni de numéro de chapitre à l'intérieur du fichier.** Le rattachement à un chapitre se fait dans
`ANIMATIONS` de `outils/filieres.py`, et là seulement — une même animation peut ainsi servir à
plusieurs classes sans être dupliquée.

Le pied à coulisse est d'ailleurs désormais déclaré **deux fois** : au chapitre 1 du BTS TSMA
et au chapitre 1 de la 1re STI2D, dont l'activité refondue s'appuie dessus pour sa partie B.
Un seul fichier, deux rattachements.

L'activité `docs/1sti2d/ch01/activite.pdf` a été remplacée par sa nouvelle version (les cinq
parties A à E, la comparaison 1/10 contre 1/50, la décision de conformité). Le corrigé n'est
pas publié, conformément à la liste blanche.


---

## Mise à jour du 16 septembre 2026

**BTS TSMA, collection v3.** Les 18 chapitres redéposés (146 PDF). Quatre documents nouveaux :
les **activités sur banc** des chapitres 3, 4 et 5, adossées au matériel Jeulin et Eurosmart,
et une seconde activité sur animation au chapitre 5. Le type `activite_banc` est entré dans la
liste blanche de `outils/filieres.py`, avec son propre libellé — il ne remplace pas
`activite`, les deux coexistent. Nouvelle animation : `viscosimetre.html`, rattachée au
chapitre 5, qui remplace le banc capillaire et ses bains thermostatés.

**BTS ET, collection v2.** Redéposée, plus l'animation `caracteristiques.html` rattachée à
l'activité du TP 2 — un montage unique où l'on remplace le dipôle, et un tableau de points
(U ; I) qu'on remplit soi-même.

**Le fil ADM entre sur le site.** Le chapitre *ADM 1 — Schémas électriques et appareillage de
commande* est publié dans sa rubrique **ADM**, distincte de *Cours* et de *TP* : sept PDF
(prérequis, cours et cours à compléter, activité, exercices, bilan, situation U51) et trois
animations — `contacteur.html`, `demarrage-direct.html`, `etoile-triangle.html` — placées
respectivement avant l'activité, avant les exercices et avant la situation U51. Pas de sujet
type E4 : l'ADM est une épreuve pratique, la situation U51 en tient lieu. Son questionnaire de
prérequis (six questions) est dans `outils/prerequis_et.py` avec les autres ; son bilan et ses
quatorze cartes sortent de la collection comme partout ailleurs.

Les cinq animations livrées avec ces archives portaient de nouveau un niveau dans leur titre
(« BTS TSMA ch.5 », « TP 2 (BTS Électrotechnique) »). Elles ont été neutralisées et ont reçu
leur lien « Toutes les animations », conformément à la règle posée le 10 septembre.

**Le site** : 660 entrées au catalogue, 466 PDF, 16 animations, 1101 questions, 840 cartes.


### Les cartes de l'ADM viennent du paquet, pas du cours

Le chapitre ADM 1 est livré avec un paquet Anki de **51 cartes écrites à la main** : un symbole
normalisé au recto, le nom de l'appareil, son intérêt, son fonctionnement et une photo du
matériel réel au verso. Les refabriquer depuis le cours donnerait autre chose. `cartes_anki.py`
lit donc le `.apkg` — une archive zip contenant une base SQLite et ses médias numérotés — et
recopie les cartes telles quelles, images comprises :

```sh
python3 outils/cartes_anki.py <paquet.apkg> bts-et adm01 entrainement \
        ../docs/bts-et/adm01/symboles-anki.apkg
```

Les 86 images sont déposées dans `entrainement/media/adm01/`. Le fichier de données reçoit
`cartes_figees: true` : `construire.py` et `refaire_cartes.py` respectent ce drapeau et ne
reconstruisent plus les cartes de ce chapitre. Et le bouton de la page cartes ne fabrique plus
un texte tabulé — il donne **le paquet lui-même**, qui seul emporte les images.

Ce sont donc exactement les mêmes cartes des deux côtés : sur le site pour réviser au doigt,
dans Anki pour la répétition espacée.

### Une panne silencieuse corrigée

Les liens de la rubrique *S'entraîner* étaient construits sur le **numéro** du chapitre. Au
CRSA et en STI2D, numéro et clé coïncident ; au BTS ET, `Cours 1` et `TP 1` portent tous deux
le numéro 1, et l'adresse cherchait `qcm-bts-et-ch01.js`, qui n'existe pas. **Toute la rubrique
S'entraîner du BTS ET était morte**, sans message d'erreur visible dans le catalogue.

`publier.py` passe désormais la **clé** du chapitre (`ch=c01`, `ch=adm01`), et `qcm.html` comme
`cartes.html` l'acceptent — les anciennes adresses numérotées restent valides. Les fichiers de
données portent en plus une `etiquette` (« Cours 1 », « ADM 1 ») affichée en en-tête à la place
de « Chapitre 1 ».


---

## Mise à jour du 17 septembre 2026 — ADM 1 en version 15

Le chapitre *ADM 1 — Schémas électriques et appareillage de commande* est redéposé dans sa
version 15 : les sept PDF publiés (les trois corrigés et le corrigé U51 restent hors ligne),
les trois animations, et le paquet Anki de 51 cartes. Tous les fichiers ont changé — la
collection a été recompilée de bout en bout.

Le questionnaire de bilan (16 questions) est relu depuis la nouvelle source. Les prérequis
restent ceux de `outils/prerequis_et.py`, que `construire.py` ne touche pas. Les cartes du
chapitre sont réinjectées depuis le `.apkg` de la v15, avec ses 86 images.

Les trois animations arrivaient sans mention de niveau — la règle du 10 septembre est passée
dans la chaîne amont. Il n'y restait qu'à poser le lien « Toutes les animations ».

**Le site** : 661 entrées, 466 PDF, 16 animations, 1101 questions, 877 cartes.


---

## Mise à jour du 20 septembre 2026 — 1re STI2D en version 5

Les 19 chapitres redéposés (114 PDF). L'activité du **chapitre 2** est refondue : partie A
construite sur une facture d'électricité et sur la nouvelle animation, partie B refaite sur la
chaîne de la lampe — transformateur puis ampoule, deux maillons réellement consécutifs, au lieu
du sèche-cheveux dont le moteur et la résistance sont en parallèle. Six figures de rappel ont
quitté la feuille d'exercices, où elles donnaient la réponse avant l'énoncé, et le prix du kWh
est unifié à 0,28 € partout.

Nouvelle animation : `wattmetre-de-prise.html`, rattachée au chapitre 2 juste avant l'activité.
Dix appareils d'élève, la puissance réellement appelée, une durée d'usage quotidien, et
l'énergie qui s'en déduit. Elle arrivait sans mention de niveau — il n'y restait qu'à poser le
lien « Toutes les animations ».

**Le site** : 662 entrées, 466 PDF, 17 animations, 1101 questions, 877 cartes.


---

## Mise à jour du 21 septembre 2026

**Un troisième outil transversal : le tableur.** `animations/tableur.html` — *Calculer, tracer
et modéliser avec un tableur* — est un tutoriel pas à pas sur Excel : saisir un tableau de
mesures, écrire une formule et la recopier, tracer un nuage de points, ajouter une courbe de
tendance et lire son équation. Il ouvre la rubrique **Mesure** de la filière Outils, restée
vide jusqu'ici, sous un chapitre `ou03` « Utiliser un tableur ».

**BTS ET, collection v5.** Seul le **TP 2** a changé : ses dix documents publiés sont
remplacés. Son bilan est relu depuis la nouvelle source ; la feuille de prérequis a gardé les
mêmes questions, le questionnaire en ligne reste donc aligné. Les animations du fil Cours sont
identiques à celles du site au lien de retour près — les versions du site, qui pointent vers
la racine, sont conservées.

**ADM 1, v16.** Seule l'animation `etoile-triangle.html` a changé ; elle est remplacée. PDF et
paquet Anki identiques à la v15, les 51 cartes figées restent en place.

**1re STI2D.** L'animation `wattmetre-de-prise.html` du chapitre 2 passe en v5.

Les trois animations remplacées arrivaient sans mention de niveau ; le lien « Toutes les
animations » y a été posé.

**Le site** : 663 entrées, 466 PDF, 18 animations, 1101 questions, 877 cartes.


---

## Mise à jour du 24 septembre 2026 — BTS ET v10, CRSA ch.17, ch.0 des trois BTS

- **BTS ET** : trois chapitres entrent sur le site — **Cours 3 (Les combustions)**, **TP 3
  (Régime sinusoïdal monophasé)** et **ch.9 (Distribution et qualité de l'énergie électrique)**,
  ce dernier rangé dans la rubrique TP. Le Cours 3 arrive avec ses trois animations
  (`combustion.html`, `pouvoir-calorifique.html`, `groupe-electrogene.html`), placées devant
  les feuilles d'activité correspondantes (`a1_equation`, `a2_energie`, `a3_groupe`, ajoutées
  à la liste blanche). Déclarations : `chapitres/bts-et.json`, `DOSSIERS_ET`,
  `RUBRIQUE_DU_CHAPITRE` et `ANIMATIONS` dans `outils/filieres.py`. L'ADM 1 est redéposé depuis
  sa version 16.
- **BTS CRSA** : le **ch.17 (Filtrage et conversion)** est ajouté (`chapitres/bts-crsa.json`).
- **Ch.0 des trois BTS** redéposés : la phrase mnémotechnique après milli devient « Mille
  Microbes Nagent Profondément », et les feuilles d'exercices TSMA et ET n'ont plus de figure
  qui donne la réponse.
- Questionnaires et cartes régénérés par `construire.py` pour le BTS ET et le CRSA : les
  prérequis écrits à la main et les 51 cartes figées de l'ADM 1 sont conservés. **Les nouveaux
  chapitres (Cours 3, TP 3, ch.9, CRSA ch.17) n'ont pas encore de prérequis en ligne** : ils
  s'écrivent à la main dans `prerequis_et.py` et `prerequis_crsa.py`.
- Aucun corrigé n'est en ligne (vérifié).

**Le site** : 716 entrées, 508 PDF, 21 animations, 1151 questions, 933 cartes.


---

## Mise à jour du 25 septembre 2026 (v19)

- **Outils** : nouvelle animation `animations/latispro.html` (tutoriel LatisPro : acquérir,
  calculer, tracer, modéliser), déclarée comme `ou04` dans `chapitres/outils.json` et dans
  `ANIMATIONS["outils"]`, rubrique Mesure. Elle ne mentionne ni classe ni chapitre et sert donc
  à toutes les filières.
- **BTS ET, Cours 2** : PDF redéposés (flux signalé hors programme, ferromagnétisme et champ
  électrique ajoutés), bilan de 14 questions régénéré.
- **`construire.py`** : nouvelle fonction `sans_hors_programme()` — ce qui est dans un encadré
  `horsprogramme`, dans une méthode étiquetée `\horsprog` ou dans un paragraphe titré
  « (hors programme) » ne produit plus aucune carte de révision.
- **BTS CRSA, ch.3** : activité redéposée, avec les photos du calorimètre du labo.

## Mise à jour du 25 septembre 2026, suite (v20)

- Bilans redéposés et questionnaires en ligne régénérés pour le BTS ET (ch.0, TP 1, TP 2,
  Cours 1, Cours 3, ch.9), l'ADM 1 et le CRSA (ch.1, 4, 16, 17) : les bonnes réponses ne sont
  plus presque toutes en « b ».
- CRSA ch.3 : activité redéposée avec l'identification du calorimètre (Sordalab CALORIM2).

## Mise à jour du 25 septembre 2026, fin (v21)

- **Bilans 1re STI2D et BTS TSMA** : propositions remises dans l'ordre du papier (dont les lettres
  ont été redistribuées), PDF redéposés.
- **Explications sans lettres** : le site mélange les propositions à chaque tirage, donc une
  explication disant « la réponse a » ne voulait rien dire en ligne. Toutes les lettres des
  explications (bilans et prérequis, toutes filières) sont remplacées par le texte de la
  proposition : « la réponse « m²/s » est celle de la viscosité cinématique ». Nouveau module
  `outils/renvois.py`, appelé par `construire.py` et `construire_tsma.py` à chaque écriture.
- **ATTENTION `construire_tsma.py`** : il refabrique les cartes à partir du cours à compléter
  (9 cartes par chapitre) et écrase les 14 cartes enrichies. Après l'avoir lancé, remettre les
  cartes de la version précédente (c'est ce qui a été fait ici), ou relancer la chaîne
  d'enrichissement des cartes.

## Mise à jour du 25 septembre 2026 (v22) — CRSA ch.3

- Nouvelle activité 2 (transferts thermiques) et deux animations reprises du BTS ET, placées
  devant elle : `flux-thermique.html` et `rayonnement.html` (déclarées dans
  `ANIMATIONS["bts-crsa"]`, titres dans `TITRES_PARTICULIERS`). Cours, exercices, bilan
  redéposés ; questionnaire et cartes du chapitre régénérés.

## Mise à jour du 26 septembre 2026 (v23)

- 1re STI2D ch.3 et ch.5, BTS ET Cours 1 et TP 1, ADM 1, BTS CRSA ch.2 et ch.11 redéposés.
- BTS ET Cours 1 : activités renommées `a2_flux` et `a3_rayonnement` (liste blanche et
  animations de `filieres.py` suivent ; les anciens PDF `a2_rayonnement` et `a3_flux` sont retirés).


## Mise à jour du 27 septembre 2026 (v24)

- ADM 1 : nouveau symbole du disjoncteur magnétothermique — cours redéposé, paquet Anki
  (`docs/bts-et/adm01/symboles-anki.apkg`) et image de la carte en ligne
  (`entrainement/media/adm01/adm01-disj-3p.png`) remplacés.

## Mise à jour du 29 septembre 2026 (v25)

- **Tutoriel LatisPro** (`animations/latispro.html`) : nouvelle partie 5 « Capteur de pression »,
  cinq étapes — brancher le capteur et passer en mode **Pas à pas** avec **Entrée clavier** (nom h,
  unité m) ; acquérir point par point (F10, une profondeur tapée par point, Fin) ; tracer P = f(h)
  en style Points ; modéliser par une **droite affine** ; exploiter la pente (ρ = a/g ≈ 997 kg/m³)
  et l'ordonnée à l'origine (Patm). Bilan complété. Testé dans un navigateur : 18 étapes, aucune
  erreur de script.

## Mise à jour du 29 septembre 2026, suite (v26)

- **Outils** : nouvelle animation `calculatrice-puissances.html` (ou05, rubrique Calcul) — quatre
  calculatrices photographiées, cinq exercices joués touche par touche sur un écran simulé
  (notation scientifique, produit, piège de la division, puissances, affichage SCI), encadré
  « À retenir » propre à chaque modèle.
- **BTS TSMA ch.3** : deux animations placées devant les activités —
  `maquette-pression.html` (poste 2 de l'activité sur banc : trois pistons, valeurs des mesures
  réelles, saturation du capteur, presse hydraulique) et `eprouvette-pression.html` (partie huile
  de l'activité expérimentale). Activités redéposées.

## Mise à jour du 29 septembre 2026, fin (v27)

- **Tableur** (`animations/tableur.html`) : le tracé part désormais d'une **cellule vide** —
  graphique en nuage de points vide, clic droit, **Sélectionner des données**, **Ajouter**, puis
  la fenêtre « Modifier la série » remplie à la souris (nom : C1 ; valeurs X : B2:B9 ; valeurs Y :
  effacer « ={1} », puis C2:C9). 13 étapes au lieu de 11, testé sans erreur.
- **Calculatrices** : écrans aux couleurs de chaque modèle (blanc pour la TI-83 Premium CE,
  cristaux liquides gris-vert pour les trois autres) au lieu d'un écran noir.

## Mise à jour du 30 septembre 2026 (v28)

- **BTS ET — nouvelle rubrique « TP systèmes »**, à part de l'ADM 1 : ADM 2 (four industriel) et
  ADM 3 (banc départ-moteur). Chapitres `adm02` et `adm03` dans `chapitres/bts-et.json`, rubrique
  dans `FILIERES` et `RUBRIQUE_DU_CHAPITRE`, dossiers dans `DOSSIERS_ET` (`racine_site/ADM2`,
  `racine_site/ADM3`), sujets `tp_four` et `tp_banc` dans la liste blanche (les corrigés restent
  hors ligne), animations `four-industriel.html` et `banc-depart-moteur.html`.
- **Calculatrices** : la touche à presser est entourée sur la photo du clavier, à chaque étape
  (positions relevées pour les quatre modèles).

## Mise à jour du 30 septembre 2026, suite (v29)

- 1re STI2D : feuilles d'exercices redéposées (quinze exercices renouvelés dans onze chapitres).

## Mise à jour du 30 septembre 2026, fin (v30)

- **LatisPro** : deux tutoriels nettement séparés — boutons « Tutoriel 1 / Tutoriel 2 » au-dessus
  de la scène, liste des étapes en deux blocs titrés, numérotation et bilan propres à chacun
  (13 et 6 étapes), nom du fichier dans la barre de titre (TP_condensateur.ltp / TP_pression.ltp).
- **Calculatrices** : bouton « Touche précédente » et flèches ← → du clavier.
- **BTS CRSA ch.3** : animation « Le chauffage » ajoutée devant l'activité 1 ; titres des deux
  activités mis à jour ; PDF redéposés.

## Mise à jour du 1er octobre 2026 (v31)

- Quatre collections redéposées après l'audit : exercices renouvelés (CRSA, BTS ET, TSMA), QR codes
  dans les activités sur animation, renvois activités/exercices dans les cours, ch.9 STI2D au
  calorimètre Sordalab.

## Mise à jour du 1er octobre 2026, suite (v32)

- BTS TSMA : activités des ch.4, 5, 9, 10, 16 et 17 adaptées au matériel de Rostand, redéposées.

## Mise à jour du 1er octobre 2026, fin (v33)

- BTS CRSA : chapitre 18 « Transmission du signal » ajouté (documents, questionnaire et cartes de révision).

## Mise à jour du 2 octobre 2026 (v34)

- BTS ET : TP 4 « Le triphasé » ajouté (documents, questionnaire et cartes de révision).

## Mise à jour du 2 octobre 2026, suite (v35)

- BTS CRSA : chapitre 19 « Réponse des systèmes linéaires et résonance » ajouté (documents, questionnaire, cartes).

## Mise à jour du 2 octobre 2026, fin (v36)

- BTS CRSA : chapitre 20 « Systèmes asservis » et nouvelle animation `regulation.html` (correcteur PI, thermostat TOR).

## Mise à jour du 2 octobre 2026, fin (v37)

- BTS ET : TP 5 « Les transformateurs » ajouté (documents, questionnaire, cartes).

## Mise à jour du 2 octobre 2026, fin (v38)

- BTS ET : TP 6 « Le redressement » ajouté (documents, questionnaire, cartes).

## Mise à jour du 2 octobre 2026, fin (v39)

- BTS ET : TP 7 « Le régime non sinusoïdal » ajouté ; fil TP de 1re année complet.

## Mise à jour du 2 octobre 2026, nuit (v40)

- BTS ET : Cours 4 « Statique des fluides » (fil du collègue) ajouté, avec l animation de l éprouvette.
- Correctif des QR codes des activités au simulateur (BTS ET, TSMA) : PDF redéposés.

## Mise à jour du 2 octobre 2026, nuit (v41)

- BTS ET : Cours 5 « Mécanique en translation » (fil du collègue) et nouvelle animation `chariot-filoguide.html`.


---

## Mise à jour du 2 octobre 2026 (v42) — documents réservés aux élèves

**Ce qui change pour les élèves.** Sur la page d'une classe, un bandeau dit que les documents sont
réservés. Au premier document touché, le site demande le mot de passe de la classe ; il le vérifie
dans le navigateur, puis le document s'ouvre (dans un nouvel onglet ; téléchargé sur Android).
« Se souvenir sur cet appareil » évite de le retaper ; à décocher sur un ordinateur du lycée. Le
bouton *Fermer l'accès* efface la mémorisation. Les **animations, questionnaires, cartes et
outils restent libres**, sans mot de passe : ils servent à plusieurs classes et ne contiennent
rien de nominatif.

**Comment c'est protégé.** Ce n'est pas un simple masquage : chaque PDF (et le paquet Anki) est
chiffré en AES-256 avant d'être déposé. Le dépôt ne contient plus que des fichiers `.enc`
illisibles ; quelqu'un qui trouve l'adresse d'un document ou parcourt le dépôt GitHub n'obtient
rien sans le mot de passe. La clé est dérivée du mot de passe dans le navigateur de l'élève
(PBKDF2, 300 000 tours) ; le mot de passe n'est écrit nulle part dans le site. Aucun compte,
aucune adresse mail, rien d'envoyé : toujours aucune question RGPD.

**Limite à connaître.** C'est un mot de passe par classe. Un élève peut le donner à quelqu'un, et
on ne peut pas retirer l'accès d'un seul élève : on change le mot de passe de toute la classe
(une commande, voir plus bas). Chaque rentrée, en changer pour toutes les classes.

### Deux dossiers désormais

```
site-physique/          L'ATELIER. PDF en clair, scripts, catalogue. On y travaille,
                        on ne le publie plus.
site-en-ligne/          CE QUI PART SUR GITHUB. Fabriqué par outils/chiffrer.py.
NE_PAS_PUBLIER/
   mots_de_passe.json   les mots de passe, les sels et la clé de l'espace enseignant — SECRET
prive-atelier/          les documents de l'espace enseignant, EN CLAIR — jamais sur GitHub
```

`index.html` est le même dans les deux : dans l'atelier (pas de fichier `acces.js`), les PDF
s'ouvrent directement comme avant ; dans `site-en-ligne/`, `acces.js` active le verrou.

### Fabriquer la version en ligne

Après toute modification de l'atelier (nouveaux PDF, `publier.py`, etc.) :

```sh
python3 site-physique/outils/chiffrer.py site-physique site-en-ligne --cles NE_PAS_PUBLIER/mots_de_passe.json --prive prive-atelier
```

Un PDF inchangé redonne exactement le même `.enc` : GitHub Desktop ne montre comme modifiés que
les documents qui ont réellement changé. Le script s'arrête en erreur s'il reste un seul PDF en
clair dans une filière protégée.

### Changer un mot de passe

```sh
python3 site-physique/outils/chiffrer.py site-physique site-en-ligne --cles NE_PAS_PUBLIER/mots_de_passe.json --nouveau 1sti2d
python3 site-physique/outils/chiffrer.py ... --nouveau 1sti2d --mot "mon-choix-perso"
python3 site-physique/outils/chiffrer.py ... --nouveau 1sti2d bts-crsa bts-et bts-tsma   # rentrée
```

Tous les documents de la filière sont rechiffrés (tout est à renvoyer sur GitHub), l'ancien mot de
passe ne marche plus, et les téléphones qui l'avaient mémorisé le redemandent.

Rendre une filière publique : supprimer son bloc dans `mots_de_passe.json` et refabriquer.
Les BTS ET scolaires et apprentis partagent le mot de passe `bts-et` ; les deux années de CRSA et
de TSMA aussi.

### Une fois pour toutes : effacer l'historique GitHub

Jusqu'à la v41, les PDF ont été publiés **en clair**. Ils restent dans l'**historique** du dépôt :
n'importe qui peut remonter un ancien commit et les télécharger. Déposer les `.enc` par-dessus ne
suffit pas ; il faut repartir d'un dépôt neuf, à la même adresse (les QR codes continuent de
marcher) :

1. github.com → dépôt `physique` → **Settings** → tout en bas, **Delete this repository**.
2. Sur le PC, dans GitHub Desktop : *Repository → Remove* sur `physique`, puis renommer le dossier
   `Documents\GitHub\physique` en `physique-ancien` (à supprimer plus tard).
3. Créer un dossier vide `Documents\GitHub\physique` et y copier **le contenu** de
   `site-en-ligne/` (pas le dossier lui-même : `index.html` doit être à la racine).
4. GitHub Desktop : *File → Add local repository* → ce dossier → *create a repository* →
   *Create repository*, puis **Publish repository** sur le compte `physique-neruda`, en
   **décochant « Keep this code private »** (GitHub Pages gratuit exige un dépôt public).
5. github.com → nouveau dépôt `physique` → **Settings → Pages** → *Deploy from a branch*,
   `main`, `/ (root)` → *Save*. Le site revient à la même adresse en une ou deux minutes.

Ce qui a déjà été téléchargé ou archivé par des tiers avant aujourd'hui ne peut évidemment pas
être rappelé.

### Ensuite, à chaque mise à jour

Copier le contenu de `site-en-ligne/` dans `Documents\GitHub\physique` (remplacer les fichiers),
puis dans GitHub Desktop *Commit to main* et *Push origin*. Ne jamais y copier `site-physique/`
ni `NE_PAS_PUBLIER/`.

**Au passage** : dans la liste des documents, le titre et la description d'un document
s'affichaient collés sur une seule ligne (« PrérequisÀ faire avant… ») ; ils sont de nouveau
sur deux lignes.


### Le code enseignant

Un **code enseignant** ouvre d'un coup les documents des quatre classes. Il se tape dans la même
fenêtre que le mot de passe de classe, sur n'importe quelle page de classe ; le site essaie
d'abord le mot de passe de la classe, puis le code enseignant. Il est rangé dans
`NE_PAS_PUBLIER/mots_de_passe.json` (bloc `_prof`) et n'est écrit nulle part dans le site :
`acces.js` ne contient que les clés des classes, chiffrées avec lui.

Changer de code : `chiffrer.py … --nouveau prof` (ou `--nouveau prof --mot "…"`). Changer le mot
de passe d'une classe ne change pas le code enseignant, qui continue d'ouvrir cette classe.

À ne saisir que sur ses propres appareils, ou en décochant « Se souvenir sur cet appareil » :
un poste du lycée qui l'a mémorisé reste ouvert sur toutes les classes jusqu'à *Fermer l'accès*
(à faire classe par classe).


### Les corrigés des séances

Une rubrique **Corrigés** apparaît dans chaque classe. Elle porte, chapitre par chapitre, un
**corrigé des séances** : la correction des seuls exercices et parties d'activité déjà traités en
classe, d'après le classeur de pointage (cahier de textes v16 du 1er octobre). Ce qui est pointé
« à finir », ou donné pour une échéance pas encore passée, n'y figure pas.

C'est la seule exception au verrou « corrige » de `publier.py` (`AUTORISES`), et elle ne tient que
parce que les documents des classes sont chiffrés : `chiffrer.py` s'arrête net s'il trouve un
corrigé en clair dans une filière non protégée. Les corrigés complets, eux, ne sortent toujours pas.

Les numéros d'exercices sont ceux de la feuille élève (un corrigé qui saute de l'exercice 4 au 6
est normal). Le document est l'union des classes d'une même filière (CRSA 1re et 2e année
ensemble, scolaires et apprentis ensemble en BTS ET) ; les versions par classe sont livrées à part.
À refaire au fil de l'avancement, à partir du classeur à jour.


### L'espace enseignant caché

Une page **invisible** : `…/physique/#prive`. Aucun lien n'y mène depuis l'accueil pour un élève ;
une carte « Espace enseignant » n'apparaît que sur l'appareil où le code enseignant a été saisi.

Elle contient ce qui ne doit jamais tomber entre les mains des étudiants, rangé par filière et
par chapitre : **corrigés complets** (exercices, activités, CCF, devoirs E32, oraux, sujets E4,
situations U51, diagnostics), **tests et leurs corrigés** (STI2D), et les **quatre livres du
professeur**. Les sources sont dans `prive-atelier/`, à côté du site et pas dedans :

```
prive-atelier/<filière>/<chapitre>/<document>.pdf     exemple : 1sti2d/ch02/test_corrige.pdf
prive-atelier/livres/Livre_professeur_<classe>.pdf
```

Protection : clé aléatoire à part (bloc `_prive` de `mots_de_passe.json`), que seul le code
enseignant déverrouille — un mot de passe de classe n'y donne jamais accès. Dans le dépôt, tout est
dans `prive/` sous des **noms opaques** (`3fa9c1….enc`), et la liste des documents (`index.enc`)
est chiffrée elle aussi : quelqu'un qui parcourt le dépôt ne voit ni les titres, ni les chapitres.

Le dossier se reconstruit à partir des collections et des livres du professeur avec
`outils/preparer_prive.py` (voir son en-tête). Mettre à jour : remplacer ou ajouter des PDF
dans `prive-atelier/`, puis relancer `chiffrer.py`
avec `--prive prive-atelier`. Un document inchangé garde le même fichier chiffré.

Rien n'empêche de mettre un sujet d'examen ici, mais le plus sûr pour une épreuve à venir reste
de ne pas le mettre en ligne du tout.

### Ce que voient les élèves (décision du 3 octobre 2026)

Avec le mot de passe de la classe : **prérequis, cours complet, cours à compléter, exercices,
bilan, activités** (expérimentales, documentaires, sur animation, TP) et **corrigés des séances**.
Sans mot de passe, comme avant : **animations, questionnaires et cartes de révision**.

Ne sont plus publiés côté élèves : les énoncés de **situation type CCF, devoir type E32, oral,
sujet type E4** (sujet, dossier ressources, documents réponses) et **situation U51**. Ils sont
commentés dans `outils/filieres.py` (« CACHÉ ») et rangés dans l'espace enseignant, à côté de
leurs corrigés. `preparer_prive.py` les y met automatiquement.

**Dans le dossier du dépôt**, supprimer les anciens fichiers de ces énoncés s'ils y sont encore :
dans l'Explorateur, rechercher `ccf.pdf.enc`, `devoir.pdf.enc`, `oral.pdf.enc`, `u51.pdf.enc`,
`e4_*.pdf.enc` dans `docs\` et les supprimer. (Ils ont été vidés, donc illisibles, mais autant
qu'ils disparaissent du dépôt.)

## Mise à jour du 3 octobre 2026 (v43) — BTS ET : chapitres cachés et ADM 4 à 7

### Chapitres retirés du site élèves

`outils/filieres.py` porte désormais une liste `CHAPITRES_CACHES`. Un chapitre qui y
figure disparaît entièrement du catalogue (PDF, animations, QCM, cartes) et
`publier.py --deposer` ne le redépose plus. Pour le BTS ET :

- `c04` Statique des fluides et `c05` Mécanique en translation : cours assurés par le collègue ;
- `ch09` Distribution et qualité de l'énergie électrique.

Leurs PDF sont rangés dans l'espace enseignant (`prive-atelier/bts-et/<ch>/`), où ils
restent accessibles avec le code enseignant. Pour en remettre un en ligne : le retirer
de la liste, remettre ses PDF dans `docs/bts-et/<ch>/`, relancer `publier.py` puis
`chiffrer.py`. Les animations de ces chapitres restent dans `animations/` (elles servent
aussi en CRSA ou en TSMA) mais ne sont plus listées en BTS ET.

### ADM 4 à 7 ajoutés (rubrique « TP systèmes »)

| Chapitre | Sujet (mot de passe de la classe) | Animation (libre) |
|---|---|---|
| adm04 Centrale de pompage | `tp_piscine.pdf` (archive v2) | `animations/centrale-pompage.html` |
| adm05 Système de levage | `tp_levage.pdf` (v1) | `animations/systeme-levage.html` |
| adm06 Éclairage scénique Ermalux | `tp_ermalux.pdf` (v1) | **non publiée** : autorisation de diffusion du schéma ERM à vérifier |
| adm07 Harmocem | `tp_harmocem.pdf` (v1) | `animations/harmocem.html` |

Les corrigés des sept TP ADM (ADM 1 : activité, exercices, situation U51 et son
corrigé ; ADM 2 à 7 : corrigé du TP) sont dans l'espace enseignant.
Les PDF de l'ADM 1 déjà en ligne (compilés le 1er octobre) sont plus récents que
l'archive v21 : ils n'ont pas été remplacés.

### Les cartes de révision sont écrites à la main (octobre 2026)

Les cartes fabriquées par `outils/cartes.py` restaient trop automatiques : titres d'encadrés
transformés en questions (« Qu'appelle-t-on « Deux protections complémentaires » ? »), trous
pris au hasard dans le cours, questions du bilan recopiées sans leurs choix, formules tronquées.
Elles ne collaient pas aux attendus du chapitre.

Elles sont désormais **écrites à la main**, chapitre par chapitre, dans
`outils/cartes_manuelles/` (un fichier par filière : `sti2d.py`, `crsa.py`, `tsma.py`, `et.py`).
Chaque carte est rattachée au paragraphe du cours dont elle vient, et elle est de l'un des deux
types :

- **Notion** : une définition, une formule avec ses unités, un ordre de grandeur, une
  distinction à ne pas confondre ;
- **Méthode** : un savoir-faire, les étapes dans l'ordre, sur l'exemple du cours.

Tous les chapitres sont couverts (3 octobre 2026) : 1re STI2D ch. 0 à 18 (305 cartes),
BTS CRSA ch. 0 à 20 (324), BTS TSMA ch. 0 à 17 (284), BTS ET ch. 0, cours 1 à 3 et TP 1 à 7
(236) — **1149 cartes**. Restent hors de ce dispositif, côté BTS ET : les cours 4 et 5 (cours
du collègue, masqués sur le site), le chapitre 9 (masqué) et ADM 1 (paquet Anki déjà écrit à
la main, voir plus haut).

```
python3 outils/injecter_cartes_manuelles.py entrainement
```

recopie ces cartes dans les fichiers de données et pose `cartes_figees: true`.
`construire.py`, `construire_tsma.py`, `enrichir_cartes.py`, `completer_cartes.py` et
`refaire_cartes.py` ne touchent plus à un chapitre dont les cartes sont écrites à la main.
Un chapitre ajouté plus tard garde ses cartes automatiques tant qu'on ne lui a pas écrit
ses cartes dans `outils/cartes_manuelles/`.

## Mise à jour du 7 octobre 2026 (v44) — calculatrice refaite

- **Calculatrices** (`animations/calculatrice-puissances.html`) : animation refaite sur le modèle des
  émulateurs en ligne. Les photos sont remplacées par quatre claviers **redessinés et cliquables**
  (TI-83 Premium CE, Casio Graph 35+E II, Casio fx-92+ Spéciale Collège et **NumWorks**, qui remplace
  la TI-83 Plus). L'écran calcule vraiment : affichage naturel (cases d'exposant, fractions, racines,
  ×10ˣ de la fx-92), priorités, résultat précédent, erreurs propres à chaque modèle, fractions
  exactes et S⇔D des Casio, fraction ≈ décimal de la NumWorks, réglages NORMAL/SCI, Norm 1/2, Sci,
  degrés/radians atteints par les **vrais menus** (mode, SET UP, CONFIG, Paramètres).
- Deux modes : **Exercices guidés** (l'élève appuie lui-même ; touche refusée si ce n'est pas la
  bonne, touche attendue entourée, consigne pas à pas, « Tout jouer », bilan d'erreurs) et
  **Calculatrice libre** (journal des touches pressées). Clavier de l'ordinateur accepté.
- Six exercices : 4,5 × 10⁻³ ; produit ; piège de la division (saisie fautive puis bonne) ;
  puissances ; affichage scientifique ; **nouveau** : degrés ou radians (sin 30°).
- Fichier passé de 200 ko (photos) à environ 70 ko. Testé dans Chromium : les six exercices
  aboutissent sur les quatre modèles, aucune erreur de script, pas de défilement horizontal
  sur téléphone. Fiche du catalogue mise à jour.

## Mise à jour du 7 octobre 2026, suite (v45) — calculatrice : zoom et statistiques

- **Écran agrandi** : bouton « Agrandir l'écran » sous la calculatrice (ou clic sur l'écran). Une
  copie agrandie de l'écran, tenue à jour en direct, s'affiche au-dessus des exercices ; sur
  téléphone, elle reste collée en haut pendant qu'on fait défiler le clavier, avec la consigne
  de l'étape en dessous.
- **Statistiques à une variable** simulées sur les quatre modèles, par les vrais chemins :
  TI-83 Premium CE ([stats] 1:Modifier…, éditeur L1-L3, puis CALC 1:Stats 1-Var, Calculer) ;
  Graph 35+E II ([MENU] 2 STAT, List 1-4, [F2] CALC, [F1] 1-VAR) ; fx-92+ Spéciale Collège
  ([MENU] 2 Statistiques, 1 1-Variable, colonne x, [OPTN] 2 Calcul 1-variable) ; NumWorks
  (application Statistiques, colonne V1, onglet Stats). Résultats : moyenne, sommes, σ et s,
  n, min, quartiles, médiane, max (Q1/Q3 par demi-séries sur TI et Casio, définition française
  sur NumWorks). Histogrammes et boîtes non simulés.
- **Exercice guidé 7** : cinq mesures d'une résistance (98, 102, 100, 101, 99 Ω) → x̄ = 100 Ω,
  σ ≈ 1,41 Ω, s ≈ 1,58 Ω ; l'explication rappelle que l'incertitude-type se calcule avec
  l'écart-type expérimental s (u = s/√n).
- Testé dans Chromium : les sept exercices aboutissent sur les quatre modèles, aucune erreur de
  script, pas de défilement horizontal sur téléphone. Fiche du catalogue mise à jour.

## Mise à jour du 7 octobre 2026, fin (v46) — LatisPro : trois tutoriels de plus

`animations/latispro.html` passe de deux à **cinq tutoriels**, construits d'après les vidéos et les
notices rangées dans `2026-2027\latispro` :

- **Tutoriel 1** : menu clic droit du graphe complété d'après les captures (Loupe, Repère orthonormé,
  Créer Flèche / Droite / Commentaire, Copie Graphique, Méthode des tangentes…) ; nouvelle étape
  « Annoter le graphe » (commentaire τ = … ms) ; la courbe modèle reste affichée après fermeture
  de la modélisation ; menu Traitements ▸ Calculs spécifiques ▸ Dérivée.
- **Tutoriel 3 — Signal périodique (GBF)**, 8 étapes : premier essai avec les réglages par défaut
  (200 points sur 20 ms, sinusoïde méconnaissable), réglage de la durée et du nombre de points,
  case Périodique, mode permanent qui « saute » puis déclenchement (EA1, montant, 0 V), arrêt par
  Échap, période au réticule sur trois périodes (T = 0,952 ms, f ≈ 1 050 Hz), commentaire.
- **Tutoriel 4 — Tableau saisi à la main**, 8 étapes : Variables ▸ Nouvelle (V en mL, P en hPa),
  saisie, tracé P = f(V) par glisser-déposer, linéarisation `=1/V`, P = f(1/V), modèle linéaire
  (P × V constant, loi de Mariotte), équation affichée en commentaire.
- **Tutoriel 5 — Pointage vidéo**, 9 étapes : module AVI, ouverture du film, origine, étalon d'un
  mètre, sens des axes, pointage manuel de 23 images avec zoom, transfert vers Mouvement X / Y et
  renommage, trajectoire y = f(x), dérivées (vx constante, vy de pente ≈ −9,8 m/s²), feuille de
  calcul (v, Ec, Epp, Em quasi constante), modèle parabole et retour à g et à l'angle de tir.
- Testé dans Chromium : les 45 étapes se jouent sans erreur de script. Fiche du catalogue mise à jour.

## Mise à jour du 8 octobre 2026 (v47) — LatisPro : graphismes d'après les captures

- **Habillage** refait d'après les captures d'écran et les photos de LatisPro / Sysam-SP5 : barres
  de titre et bandeaux gris-bleu, boutons arrondis en relief (enfoncés quand ils sont actifs),
  boutons « Courbes » et « Acquisition » de la boîte de paramètres, onglets Temporelle / Pas à pas /
  XY, cases rondes pour Périodique et Mode permanent, barre d'outils à boutons carrés.
- **Entrées nommées EA0 à EA7** partout (tutoriels 1, 2 et 3).
- **Tutoriel 1, déclenchement** : la section « Entrées Analogiques » est repliée par son bouton ⌃
  pour faire apparaître Seuil et Pré-Trig, qui étaient cachés en bas de la boîte (même geste dans
  le tutoriel 3). Modèle de charge affiché sous son vrai nom A*(1-exp(-(X-Δ)/τ))+V0, avec Δ et V0.
- **Tutoriel 2 refait** dans la vraie présentation du mode pas à pas : capteur reconnu sur EA0
  (bouton « Pression »), onglet Pas à pas avec Abscisse Clavier / Titrage / Abscisse Instrumentée /
  Ordonnée Clavier, unité choisie dans la liste (Mètre (m)), fenêtre **Acquisition pas à pas**
  (mesure en direct, Point Acquis, Trier par abscisse croissante, bouton Acquérir), boîte
  Propriétés avec la liste des styles (Trait, Croix, Histogramme…), modélisation affine développée.
- Testé dans Chromium : les 45 étapes se jouent sans erreur de script.

## Mise à jour du 8 octobre 2026, suite (v48) — LatisPro : générateur intégré et barre d'outils

- **Troisième bouton de la boîte de paramètres rétabli** (coche verte, paramétrage de l'émission),
  dans tous les tutoriels.
- **Tutoriel 6 — Générateur intégré (Sysam-SP5)**, 6 étapes : ouvrir le paramétrage de l'émission,
  Sortie 1 (SA1) / Sortie 2 (SA2), Sortie active, forme d'onde (Sinus, Rampe, Triangle, Constante,
  Carré, Courbes), Minimum / Maximum / Fréquence, Mode GBF (émission permanente) ou émission
  synchronisée à l'acquisition (bouton Emettre) ; câblage SA1 → EA0 sur la face avant ;
  visualisation de la sinusoïde ; arrêt en décochant Sortie active. Rappel : la Sysam-Campus du
  lycée Rostand n'a pas de sortie, on y utilise un GBF séparé (tutoriel 3).
- **Barre d'outils de la version actuelle** : le bouton Acquisition est le bouton « lecteur » bleu ▶,
  suivi du haut-parleur ; icônes redessinées dans l'ordre Nouveau, Ouvrir, Enregistrer, Imprimer,
  AVI, Tableur, Modélisation, Mesures auto, Acquisition, Son, Afficheurs, Notes, Mosaïque, Aide,
  avec leur infobulle.
- **Boîte de paramètres** redessinée d'après la capture de la version actuelle : bandeaux clairs,
  boutons EA0… rectangulaires (bleu clair une fois activés), cases à cocher carrées pour
  Périodique et Mode permanent.
- Testé dans Chromium : les 51 étapes se jouent sans erreur de script.

## Mise à jour du 8 octobre 2026, fin (v49) — calculatrices redessinées d'après les photos

`animations/calculatrice-puissances.html` : les quatre calculatrices sont redessinées d'après les
photos rangées dans `2026-2027\calculatrice`.

- **TI-83 Premium CE Edition Python** : tête noire autour de l'écran, corps blanc, chiffres gris
  foncé, touche 2nde bleue, alpha verte, rangée f(x) / fenêtre / zoom / trace / graphe, pavé
  rond, inscription « TEXAS INSTRUMENTS ». Touches **trig** (menu sin, cos, tan et réciproques),
  **résol** et **n/d** à leur vraie place ; x⁻¹ = 2nde matrice, π = 2nde trig.
- **Casio Graph 35+E** (et non plus « 35+E II ») : corps blanc bordé de bleu-vert, touches F1…F6
  en goutte, pavé REPLAY ovale, SHIFT jaune, ALPHA orange, EXE violette, DEL / AC gris, touche
  **F↔D** pour passer d'une fraction à son écriture décimale.
- **Casio fx-92 Collège** (et non plus « fx-92+ Spéciale Collège ») : corps vert d'eau, touches
  rondes blanches, SECONDE bleue, bloc ACCUEIL / CONFIG / retour / OK / VARIABLE / FONCTION /
  CATALOG / OUTILS, touches Rép et **FORMAT**. Valeur décimale : SECONDE puis EXE (≈), ou
  FORMAT ▸ Décimal ; nombre négatif : SECONDE puis − ; statistiques par ACCUEIL puis OUTILS.
- **NumWorks** : touches blanches arrondies avec leurs fonctions secondes écrites dedans, touche
  maison orange, OK et retour ronds, touche **Ans**.
- Les exercices guidés suivent les nouvelles touches (textes « À retenir » mis à jour).
- Testé dans Chromium : les 28 exercices se jouent sans erreur sur les quatre modèles ; pas de
  défilement horizontal sur un téléphone (375 px).


## Fusion du 8 octobre 2026 (v50) — deux versions du site réunies

Deux sessions de travail avaient fait évoluer le site en parallèle depuis le 2 octobre (v41) :
l'une avec le chiffrement, l'espace enseignant, les ADM 4 à 7, les cartes écrites à la main, la
calculatrice et LatisPro (v42 à v49 ci-dessus) ; l'autre avec le Cours 6 du BTS ET, les renvois
complétés, les corrections du ch.2 CRSA et le nouveau devoir E32 du ch.1 CRSA. Le 8 octobre, la
seconde a été envoyée sur GitHub par erreur, en clair, par-dessus la première. Cette v50 repart de
la version chiffrée du 3 octobre et y réunit tout, **en gardant pour chaque document la version la
plus récente** (date de compilation du PDF) :

- 221 documents mis à jour ou ajoutés : CRSA ch.1 (devoir et corrigé), ch.2 (cours, exercices,
  activité, devoir, CCF, oral et corrigés), ch.20 ; BTS ET TP 4 à 7, ADM 1, Cours 4 et 5 ; tests et
  corrigés de 1re STI2D recompilés le 1er octobre. Aucun document de cette version n'était plus
  ancien que celui en ligne.
- BTS ET Cours 6 « Énergie, rayonnement, photométrie » : comme les Cours 4 et 5 (cours du collègue),
  il est rangé dans l'espace enseignant et ajouté à `CHAPITRES_CACHES`. Ses deux animations
  (`corps-chaud.html`, `eclairage-atelier.html`) sont dans `animations/`, non listées.
- Calculatrice (v49, claviers redessinés d'après les photos) et LatisPro (v48, six tutoriels).
- Livre du professeur BTS ET : version v11.
- Le nombre de cartes affiché dans le catalogue est désormais le vrai nombre de cartes écrites à la
  main (il restait à 14 partout).
- Sujets d'évaluation (CCF, devoirs E32, oraux, E4, U51) et corrigés : toujours dans l'espace
  enseignant chiffré uniquement.
- ADM 3 (banc départ-moteur) : sujet et corrigé **v3 du 8 octobre** (pince HZO50, fiche Rigol,
  question D.3 sur la composante continue). L'animation en ligne reste celle des cinq folios
  (40 étapes) ; la v3 de l'animation (17 étapes, photo + folio animé) n'est pas encore publiée.

## Mise à jour du 8 octobre 2026 (v51) — espace enseignant en dossiers, ADM 2 à 7 réservés

- **ADM 2 à 7 retirés du site élèves** (`CHAPITRES_CACHES`) : sujets, corrigés et animations
  (four, banc départ-moteur — les deux versions —, centrale de pompage, levage, Harmocem) sont dans
  l'espace enseignant, dossier « TP systèmes ». Seul l'ADM 1 reste en ligne, avec ses animations.
- **Espace enseignant réorganisé en dossiers** : Livres du professeur · Diaporamas · Tests ·
  Exercices corrigés · Corrections des activités · Évaluations (sujets et corrigés) · TP systèmes
  (ADM 2 à 7) · Chapitres retirés du site élèves. Dans chaque dossier : par classe, puis par
  chapitre. Les animations des chapitres retirés y figurent en lien.
- **Diaporamas** (73 chapitres) : uniquement dans l'espace enseignant
  (`prive-atelier/diaporamas/<filière>/<chapitre>/diaporama.pdf`).
- **BTS CRSA ch.1 : deux devoirs E32** — n°1 (devoir d'origine) et n°2 (air comprimé et
  récupération de chaleur, 8 octobre), chacun avec son corrigé.
- Outils : `chiffrer.py` range chaque document dans son dossier (`dossier_prive`) ;
  `preparer_prive.py` reconnaît `devoir2`, `devoir3`…

## Mise à jour du 14 octobre 2026 (v53) — ADM 0, simulations réservées, STI2D ch.3, CRSA ch.4

- **BTS ET — ADM 0 « Instruments de mesure : se former avant les TP »** (nouveau chapitre `adm00`,
  rubrique ADM, avant l'ADM 1) : l'activité (archive ADM 0 v2) et les six fiches méthodes
  (`fiche_ut803`, `fiche_sdm3055`, `fiche_ds1104z`, `fiche_ds1102cd`, `fiche_ca8331`,
  `fiche_fiwatt`), avec le mot de passe de la classe ; le corrigé est dans l'espace enseignant
  (Corrections des activités › BTS ET › ADM 0).
- **Simulations des instruments réservées à la classe** (décision du 14 octobre 2026) :
  `instruments.html`, `multimetre-ut803.html`, `multimetre-sdm3055.html`, `oscilloscope.html`,
  `wattmetre.html`, `analyseur-reseau.html`. Elles sont listées dans `ANIMATIONS_PROTEGEES`
  (`outils/filieres.py`). Dans l'atelier, elles restent en clair dans `animations/` ; en ligne,
  `chiffrer.py` publie `<nom>.html.enc` (chiffré avec la clé `bts-et`) et, **à la même adresse**,
  une page d'accès fabriquée d'après `outils/porte_animation.html`. Les QR codes de l'activité et
  des fiches marchent donc toujours. La page d'accès reprend l'accès déjà ouvert sur l'appareil
  (sur la page de la classe ou sur une autre simulation) ; sinon elle demande le mot de passe de
  la classe ou le code enseignant. Après déchiffrement, la simulation s'affiche à la même adresse
  (ancres `#comp`, `#miss`, `#ds1102`… conservées, progression et codes de fin inchangés).
  Le catalogue marque ces animations d'un cadenas (`protege: true`).
  Pour réserver une autre animation : l'ajouter à `ANIMATIONS_PROTEGEES` et refabriquer.
- **1re STI2D ch.3** : documents de la collection v13 (nouvelle loi des mailles) ; corrigés, test
  et diaporama v5 dans l'espace enseignant ; livre du professeur 1re STI2D v5.
- **BTS CRSA ch.4** : activité sur l'animation `rail-coussin-air.html` (en accès libre), cours et
  cours à compléter de la collection v18 ; corrigé de l'activité dans l'espace enseignant.
- **BTS ET Cours 1** : devoir surveillé (sujet et corrigé) dans l'espace enseignant, dossier
  Évaluations (c'était la v52, jamais envoyée) ; livre du professeur BTS ET1 v12.
- `chiffrer.py` : le bloc `_prive` du fichier des mots de passe peut porter l'IV de l'enveloppe
  (`"iv"`), ce qui permet de refabriquer le site à l'identique à partir d'un fichier de mots de
  passe reconstitué. Les devoirs du BTS ET s'appellent « Devoir surveillé » dans l'espace
  enseignant (et non « Devoir type E32 »).

## Mise à jour du 14 octobre 2026 (v54) — ADM 0 bis, simulations v4, bouton retour partout

- **BTS ET — ADM 0 bis « Premiers pas avec les appareils de mesure »** (archive ADM 0 v4), à faire
  **avant** l'activité de l'ADM 0, en deux versions de la même source : `activite_bis_3h.pdf`
  (tout est noté) et `activite_bis_2h.pdf` (questions « Pour aller plus loin » facultatives). Elles
  sont rangées dans le chapitre `adm00`, en tête, avec le mot de passe de la classe. Les deux
  corrigés sont dans l'espace enseignant (Corrections des activités › BTS ET › ADM 0). Types
  `activite_bis_3h` / `activite_bis_2h` ajoutés à la liste blanche du BTS ET (`filieres.py`).
- **ADM 0** : activité et corrigé **v3** (l'ADM 0 bis en prérequis). Les six fiches méthodes sont
  celles de la v53 (seule la date de compilation différait).
- **Simulations des instruments v4** : `oscilloscope.html` (écran plus lisible, « 🔍 Grand
  écran »), `analyseur-reseau.html` (grand écran) et `instruments.html` (bouton « ← Toutes les
  animations »). Multimètres et wattmètre inchangés. Toujours réservées au BTS ET.
- **Bouton retour sur toutes les animations** (décision du 14 octobre 2026 : « systématiquement sur
  toutes ») : `retour_animations_v1.py` passé sur `animations/` (hors les six simulations, qui ont
  leur propre retour) : 15 boutons ajoutés, 6 liens cassés corrigés (`index.html` →
  `../index.html`). Le bouton revient à la page du site d'où l'on vient, sinon à l'accueil (QR code).
  La **page d'accès** des simulations réservées (`outils/porte_animation.html`) a reçu le même
  bouton « ← Retour », visible dès l'ouverture (avant, le seul lien n'apparaissait qu'avec le
  formulaire). **Toute nouvelle animation doit avoir ce bouton.**

## Mise à jour du 19 octobre 2026 (v55) — CRSA ch.4 : activité de découverte, rail à coussin d'air v2

- **BTS CRSA, chapitre 4 — nouvelle activité « Que fait une force à un chariot ? »** (collection
  CRSA v19). L'ancienne activité supposait connus le principe fondamental (projeté sur le rail) et
  le travail ; la nouvelle les fait **découvrir**, en deux parties d'environ 1 h (élève 9 p. :
  partie 1 p. 1-6, partie 2 p. 7-9). Le corrigé (11 p.) remplace l'ancien dans l'espace enseignant
  (Corrections des activités › BTS CRSA › chapitre 4). Titre et description particuliers ajoutés
  dans `filieres.py` (`TITRES_PARTICULIERS`).
- **Cours et cours à compléter du ch.4** : encadrés de renvoi à l'activité, nouvel encadré
  « Projeter sur l'axe du mouvement » (§2), angle du travail noté θ (§4 et « L'essentiel ») ;
  pages 1, 2, 4 et 7 (cours) et 1 à 4 et 7 (cours à compléter), les autres identiques au pixel.
- **Exercices, devoir et oral du ch.4** : θ dans les formules de la page 1 (exercices côté
  élèves ; corrigé, devoir, oral et leurs corrigés dans l'espace enseignant). **Prérequis du
  ch.4** : questions 2 et 5 revues (PDF) ; dans le QCM « se tester avant »
  (`entrainement/qcm-bts-crsa-ch04.js`, source `outils/prerequis_crsa.py`), la question sur
  *d* = ½ *a t*² devient une question de triangle rectangle. **Cartes du ch.4**
  (`outils/cartes_manuelles/crsa.py`) : W = F d cos θ, et une carte « Projeter sur l'axe du
  mouvement » (16 cartes).
- Effet de bord voulu : en relançant `prerequis_crsa.py`, l'explication d'une question du
  prérequis du ch.14 retrouve son texte (« le repère du temps de réponse d'un capteur » au lieu
  de « « 3,8 »'un capteur », abîmé dans la version en ligne).
- **Animation `rail-coussin-air.html` version 2** : onglets « Chariot tiré » (treuil à force
  constante, frein à patin, fil décroché au passage de la cellule, instant et vitesse à la cellule,
  courbe de la vitesse) et « Rail incliné » (durées inchangées au millième ; vitesse au passage,
  courbe et dynamomètre de retenue en plus). Bouton retour conservé. Même adresse : les QR codes
  marchent ; `#tire` ou `#incline` en fin d'adresse ouvre l'onglet voulu. Description du catalogue
  mise à jour (`filieres.py`, `ANIMATIONS`).

## Mise à jour du 19 octobre 2026 (v56) — CRSA ch.5 : activité de découverte, animation « Pression dans un liquide »

- **Contient aussi toute la v55** (CRSA ch.4) : la v55 n'avait pas encore été poussée. Partir du
  dépôt en v54 (commit `1da692d`) et recopier les fichiers de la v56 suffit.
- **Nouvelle animation `animations/pression-liquide.html`** (BTS CRSA, chapitre 5, rubrique TP,
  avant l'activité) : colonne graduée d'un mètre avec deux capteurs au fond, l'un en Pa (pression
  relative), l'autre en hPa (pression absolue) — leurs étiquettes à l'écran restent neutres
  (« en pascals », « en hectopascals ») : c'est l'activité qui fait trouver ce qu'ils mesurent ;
  eau, huile de table et deux liquides inconnus X et Y ; second onglet avec quatre récipients de
  formes différentes (tube fin, bécher, erlenmeyer, vase évasé), **vides à l'ouverture**, un
  capteur au fond de chacun et le volume affiché. Tableau des mesures notées, graphique
  *p* = *f*(*h*), copie vers un tableur. Bouton retour ; aucune mention de niveau ni de chapitre ;
  `#recipients` en fin d'adresse ouvre le second onglet. Publique (pas dans
  `ANIMATIONS_PROTEGEES`) : le QR code de l'activité y mène directement.
- **BTS CRSA, chapitre 5 — nouvelle activité « Peut-on identifier un liquide sans le peser ? »**
  (collection CRSA v20), en ouverture du chapitre, sur cette animation : aucune loi donnée,
  *p*abs = *p*atm + *p*rel et *p* = ρ*gh* établis à partir des mesures (environ 2 h ; élève 8 p., corrigé 8 p.
  dans l'espace enseignant). Titre et description dans `filieres.py` (`TITRES_PARTICULIERS`,
  `ANIMATIONS`).
- **Cours, cours à compléter et exercices du ch.5** : nouvelles figures (pressions absolue et
  relative, méthode de Bernoulli pas à pas), un schéma par exercice, données des exercices 2, 3,
  5, 6 et 7 changées ; corrigé des exercices dans l'espace enseignant. Prérequis, bilan, CCF,
  devoir et oral inchangés.
- **Cartes du ch.5** (`outils/cartes_manuelles/crsa.py`) : *p*abs = *p*atm + *p*rel ajouté à la carte
  « Pression absolue et relative », nouvelle carte de méthode « Identifier un liquide sans le
  peser » (16 cartes).
- **Lignes « Pour trouver » des animations du rail (ch.4) et de la pression (ch.5)** : elles
  donnaient la loi que l'activité fait découvrir (Σ*F* = *m a*, *p* = ρ*gh*) ; elles annoncent
  désormais la question (« Ce qui relie la force… », « Ce qui fixe la pression au fond d'un
  liquide, et ce qui n'y change rien »). D'autres animations du catalogue ont le même défaut
  (par exemple celles du ch.3 du BTS TSMA) : à reprendre avec leurs activités.

## Mise à jour du 30 octobre 2026 (v57) — CRSA ch.6 (animation « Écoulement dans un tube »), 1re STI2D v14, BTS TSMA v10, BTS ET v25

- **Contient aussi toute la v56 et la v55** (CRSA ch.4 et ch.5) : aucune des deux n'avait encore
  été poussée. Partir du dépôt en v54 (commit `1da692d`) et recopier les fichiers de la v57 suffit.
- **Nouvelle animation `animations/ecoulement-tube.html`** (BTS CRSA, chapitre 6, rubrique TP,
  avant l'activité), deux onglets. « Tube transparent » : un filet de colorant injecté au centre
  d'un tube, quatre fluides (eau froide, eau tiède, eau glycérinée, huile VG 46, viscosité
  affichée), tubes de 10 et 20 mm, débit de 0 à 12 L/min au dixième ; boutons « rectiligne »,
  « ondulé », « brouillé » pour noter ce que l'on voit (aucun nom de régime à l'écran, débit nul
  à l'ouverture ; le débit s'affiche aussi dans le dessin). « Pertes de charge » : tube d'essai
  horizontal (4, 6 ou 8 mm ; longueur 1,00 ou 2,00 m entre les deux prises, le tube s'arrête juste
  après la seconde), huile VG 46 à 40, 20 ou 10 °C ou eau, débitmètre, deux manomètres, retour par
  un clapet taré, limiteur de pression à 1000 kPa dessiné (un message dit quand il s'ouvre), tableau
  et graphique des mesures, copie vers un tableur. Bouton retour ; `#pertes` en fin d'adresse ouvre
  le second onglet.
  Publique (pas dans `ANIMATIONS_PROTEGEES`).
- **BTS CRSA, chapitre 6 — nouvelle activité « Que se passe-t-il dans un tube quand on augmente
  le débit ? »** (collection CRSA v21), en deux parties, sur cette animation : les régimes et le
  nombre de Reynolds (partie 1, en ouverture), puis ce dont dépend la perte de charge (partie 2,
  avant le §4) ; aucune loi donnée avant les mesures (élève 10 p., corrigé 10 p. dans l'espace
  enseignant). Version relue par un relecteur indépendant le 30/10 (prévision posée avant
  d'ouvrir l'animation, durées, eau dans le tube de 4 mm). Titre et description dans `filieres.py` (`TITRES_PARTICULIERS`, `ANIMATIONS` ;
  ligne « Pour trouver » : « Ce qui décide de la façon dont un fluide s'écoule dans un tube, et de
  la pression qu'il y perd. »).
- **Cours, cours à compléter, exercices et prérequis du ch.6** : nouveaux exemples résolus,
  figure des régimes refaite, figures du cours à compléter sans les réponses des trous, un schéma
  par exercice, données des exercices 4 et 7 et des prérequis changées ; corrigé des exercices
  dans l'espace enseignant. Bilan, CCF, devoir et oral inchangés.
- **Questionnaire de prérequis du ch.6** (`outils/prerequis_crsa.py`) : les six questions suivent
  les nouveaux nombres de la feuille, en *x* plutôt qu'en *D*, et leurs explications ne dévoilent
  plus ce que l'activité fait découvrir. **Cartes du ch.6** (`outils/cartes_manuelles/crsa.py`) :
  carte « Deux fluides, deux régimes » sur le nouvel exemple du cours, deux cartes ajoutées
  (« Le filet de colorant », « Ce dont dépend la perte de charge »).
- **Cours à compléter du ch.5** (collection CRSA v21) : ses figures ne montrent plus ce que le
  texte met en trou (formules vedettes, mots à écrire) ; le cours intégral ne change pas.
- **1re STI2D** (collection v14) : ch.2 cours et cours à compléter (p. 3, « une lampe de 20 W ») ;
  ch.3 feuille d'exercices (exercice 8 avec son schéma) et bilan (Q12), devoir et corrigés dans
  l'espace enseignant ; **ch.4** : nouvelle activité de découverte (*f* = 1/*T* et
  *U*eff = *U*max/√2 trouvées par la mesure), cours et cours à compléter (renvois, figures sans les
  réponses des trous), exercices (chronogrammes, données changées) et corrigés ; ch.17 et ch.18 :
  renvois de chapitres corrigés. Questionnaire du bilan du ch.3 et carte « fil de liaison » : « les
  deux bouts du fil sont au même potentiel ».
- **BTS TSMA** (collection v10) : ch.2 cours, cours à compléter et exercices (exercice 4) ;
  **ch.3** : activité sur banc réécrite en découverte de *p* = *F*/*S*, activité, cours, cours à
  compléter, exercices, CCF et corrigés ; ch.4 corrigé des exercices ; ch.5 activité sur animation
  (QR code vers `viscosimetre.html`). Lignes « Pour trouver » des animations
  `eprouvette-pression` et `maquette-pression` (TSMA ch.3) réécrites : elles donnaient la loi.
  Cartes : rendements en cascade (ch.2), méthode de la pente au capteur absolu, conclusion avec
  *U* = 2*u* et nouvelle carte « incertitude d'une puissance » (ch.3).
- **BTS ET** (collection v25) : **TP 3** — activité expérimentale réécrite en découverte (prise
  en main, puis parties A à E, chacune annoncée dans le cours par un encadré « Sur la paillasse »),
  cours et cours à compléter (déphasage, montage de la méthode dessiné, figures sans les réponses
  des trous), exercices (nouvelles données, schémas) et corrigés dans l'espace enseignant ;
  **Cours 2** — cours et cours à compléter (figures sans les formules en trou, règle des trois
  doigts dessinée), activité 3 (nouvelle partie D), exercices (schémas) et corrigé, situation U51
  recalée sur la maquette réelle (espace enseignant). Fiches des activités des TP 1, 2 et 3 : titre
  « Activité expérimentale » au lieu de « Activité documentaire » (`TITRES_PARTICULIERS`).


## Mise à jour du 31 octobre 2026 (v58) — CRSA ch.7-8, BTS TSMA v11 (animation « Conduite à deux sections »), BTS ET v26, 1re STI2D v15

- **Contient aussi toute la v57** (et donc les v55 et v56), qui n'avait pas encore été poussée le
  31/10 au matin : partir du dépôt en v54 (commit `1da692d`) et recopier les fichiers suffit.
- **Nouvelle animation `animations/conduite-deux-sections.html`** (BTS TSMA, chapitre 4, rubrique
  TP, avant l'activité) : une pompe, une vanne à huit crans, une conduite horizontale transparente
  de 20,0 mm qui se rétrécit à 12,0 mm, deux tubes piézométriques à lire à la loupe, une éprouvette
  de 5 L et un chronomètre manuel. Elle n'affiche jamais le débit, les vitesses ni les pressions ;
  pompe arrêtée et niveaux égaux à l'ouverture ; bouton retour. Modèle (en tête du fichier) :
  chute de pression mesurée = 1,05 × ½ρ(v₂² − v₁²), le bon signe (frottements). Publique. Ligne
  « Pour trouver » : « Ce que devient la pression de l'eau là où la conduite se rétrécit, et ce qui
  la relie au débit. » Le QR code de l'activité du ch.4 y mène : **elle doit être en ligne avant
  d'imprimer l'activité**.
- **BTS CRSA** (collection v22) : **ch.7** — activité de découverte « Trois résistances, deux
  façons de les relier : qu'est-ce qui change ? » (matériel de B002) et son corrigé, cours, cours à
  compléter, exercices (un schéma par exercice) et corrigé, prérequis (nombres neutres), CCF et
  corrigé (A1 rectifié : triangle) ; **ch.8** — activité de découverte en trois séances « Comment
  mesurer ce qui abîme les pièces et les personnes ? », cours (encadré « Le logarithme décimal »),
  cours à compléter, exercices et corrigé, prérequis, bilan, corrigés du devoir et de l'oral.
  Questionnaires de prérequis des ch.7 et 8 alignés sur les feuilles (ils ne dévoilent plus
  *U* = √3 *V* ni la protection par le zinc) ; bilan du ch.8 régénéré ; cartes du ch.8 : « Outil —
  le logarithme décimal », « Méthode — Exploiter une fiche de données de sécurité », seuils
  80/85/87 dB(A) précisés.
- **BTS TSMA** (collection v11) : ch.2 (unité « g/kWh ») cours, cours à compléter, exercices,
  bilan ; ch.3 cours à compléter (figures sans ce qui est en trou) ; **ch.4** — activité de
  découverte sur la nouvelle animation, activité sur banc (fin de chapitre), cours, cours à
  compléter, exercices, bilan, prérequis et corrigés ; **ch.5** — activité sur animation (loi en
  D⁴ découverte), activité sur relevés, activité sur banc réécrite, cours, cours à compléter,
  exercices, prérequis, oral et corrigés. Titres des activités des ch.4 et 5 dans
  `TITRES_PARTICULIERS` ; ligne « Pour trouver » du viscosimètre réécrite (elle donnait la
  conclusion) ; explications du questionnaire de prérequis du ch.5 neutralisées ; carte « Remplir
  une tonne à eau par le haut » (ch.4).
- **BTS ET** (collection v26) : **fiche méthode « Incertitude d'une mesure »** (chapitre 0,
  nouveau document `docs/bts-et/ch00/fiche_incertitude.pdf`, déclaré dans `DOCUMENTS`) ; **TP 4**
  — activité expérimentale réécrite (titre et description), cours, cours à compléter, exercices,
  prérequis, U51 et corrigés ; cartes « La plaque à bornes » et « Un seul wattmètre, si le neutre
  est là » ; **Cours 3** — activité documentaire (titre « Régler le brûleur d'une chaudière »),
  activité 2, cours, cours à compléter, exercices et corrigés ; corrigé de la U51 du TP 3.
- **1re STI2D** (collection v15) : **ch.5** — activité de découverte de la loi d'Ohm, cours, cours à
  compléter, exercices, devoir et corrigés ; carte de la ligne (0,476 Ω, loi des mailles) ; **ch.6**
  — activité, cours, cours à compléter, exercices, prérequis et corrigés ; explication de la
  question des dérivées du questionnaire de prérequis (« on l'admet »).
- **Outils** : `construire_tsma.py` et `construire.py` retirent enfin les mots « tcolorbox »,
  « enumerate », « document » restés à la fin de la dernière explication de chaque bilan, et
  `\SIrange{2}{5}{\percent}` s'écrit « 2 à 5 % » (au lieu de « 25 »). Les questionnaires des
  bilans CRSA, ET et TSMA ont été régénérés (`construire.py bts-crsa`, `construire.py bts-et`,
  `construire_tsma.py`), puis cartes manuelles et prérequis réinjectés.
- Commentaire de `catalogue.js` : le champ `trouve` donne la question à laquelle l'animation fait
  répondre, sans la loi.

## Mise à jour du 1er novembre 2026 (v59) — Cours 4, 5 et 6 du BTS ET de retour, simulations de la 1re STI2D, ch.4 v17, test TSMA ch.1

- **Contient toute la v58** (donc les v55 à v57), qui n'avait toujours pas été poussée le 1/11 :
  partir du dépôt en v54 (commit `1da692d`) et recopier les fichiers suffit.
- **BTS ET — Cours 4 (Statique des fluides), Cours 5 (Mécanique en translation) et Cours 6
  (Énergie, rayonnement, photométrie) sont de nouveau en ligne côté élèves** : M. Cronenberger en
  reprend la charge à la place de son collègue (décision du 1/11). Les trois chapitres sont retirés
  de `CHAPITRES_CACHES` (`outils/filieres.py`) ; leurs documents élèves (prérequis, activités au
  simulateur, cours, cours à compléter, activité, exercices, bilan) reviennent dans
  `docs/bts-et/c04/`, `c05/`, `c06/` et quittent le dossier « Chapitres retirés » de l'espace
  enseignant ; leurs animations (`eprouvette-pression`, `chariot-filoguide`, `treuil`,
  `corps-chaud`, `eclairage-atelier`), questionnaires de bilan et cartes réapparaissent dans le
  catalogue. Les corrigés, sujets type E4 et situations U51 restent dans l'espace enseignant
  (dossiers Exercices corrigés, Corrections des activités, Évaluations). Titres des activités
  dans `TITRES_PARTICULIERS`. `chapitres/bts-et.json` réordonné (Cours 1 à 6, puis TP 1 à 7,
  ch.9, ADM) pour que les chapitres s'affichent dans cet ordre. Le chapitre 9 et les ADM 2 à 7
  restent réservés.
- **1re STI2D — trois nouvelles animations, libres** (comme les autres animations de la classe) :
  `animations/multimetre-sdm3055-essentiel.html` (chapitres 3 et 4, rubrique TP),
  `animations/gbf-mtx3240.html` et `animations/oscilloscope-ds1102cd.html` (chapitre 4). Ce sont
  les simulations des appareils de la paillasse (archive `STI2D_simulations_appareils_v2`), tirées
  de celles du BTS ET et ramenées au vocabulaire de la fiche des appareils ; bouton retour présent.
  Le multimètre accepte `?max=2` (niveaux ★ et ★★ seulement) : c'est l'adresse du QR code de la
  partie A de l'activité sur simulations. Lignes « Pour trouver » sans les lois du chapitre 4.
- **1re STI2D ch.4** (collection v17) : nouvelle **activité sur simulations**
  (`docs/1sti2d/ch04/activite_simulations.pdf`, type `activite_simulations` déclaré dans
  `DOCUMENTS`, partie A en début de chapitre et parties B et C après le paragraphe 4), nouvelle
  **fiche « Les appareils de la paillasse »** (`fiche_appareils.pdf`, type `fiche_appareils`),
  activité expérimentale terminée par cette fiche, cours et cours à compléter (encadrés
  « Activité »). Corrigés de l'activité et de l'activité sur simulations dans l'espace enseignant
  (titre « Activité sur simulations — corrigé », `TITRES_PRIVES` de `chiffrer.py`).
- **BTS TSMA — test du chapitre 1** (sujet et corrigé, v1 du 31/10) dans l'espace enseignant,
  dossier Tests.
- **Diaporamas régénérés** depuis les dernières collections (espace enseignant, dossier
  Diaporamas) : voir la liste de la mise à jour v59 dans `LISEZMOI_v59.md` de l'archive.

## Mise à jour du 2 novembre 2026 (v60) — ADM série 01 des apprentis, aides aux branchements, simulations v5, Mon espace (historique local), couche Firebase prête à brancher

- **BTS ET — nouveau chapitre `adms01` « ADM série 01 — Découvrir les systèmes et leurs mesures
  (apprentis) »** (`chapitres/bts-et.json`, entre l'ADM 1 et l'ADM 2 ; rubrique ADM forcée dans
  `RUBRIQUE_DU_CHAPITRE`) : quatre activités de 3 h en trinôme pour la classe des apprentis ETA1,
  une par poste — four industriel, banc départ-moteur, banc Harmocem, coffret de compensation
  d'énergie réactive (`docs/bts-et/adms01/s01_four.pdf`, `s01_banc.pdf`, `s01_harmocem.pdf`,
  `s01_compensation.pdf`, types `s01_*` déclarés dans `DOCUMENTS`, chiffrés comme les autres
  documents de la filière). Les corrigés, avec les notes pour le professeur et les indicateurs
  U51, sont dans l'espace enseignant, dossier « Corrections des activités » (titres « Série 01 —
  … — corrigé et notes pour le professeur », `TITRES_PRIVES` et `dossier_prive` de `chiffrer.py`).
  Les PDF ne passent pas par `publier.py --deposer` (noms `ET1_adm_serie01_<système>_v1.pdf` dans
  la collection) : ils sont copiés à la main dans `docs/bts-et/adms01/` et `prive-atelier/bts-et/adms01/`.
- **Quatre animations « Aide aux branchements », réservées** (`animations/aide-branchements-four.html`,
  `-banc.html`, `-harmocem.html`, `-compensation.html` ; `ANIMATIONS` chapitre `adms01`, après les
  quatre énoncés ; `ANIMATIONS_PROTEGEES` : même mécanisme que les simulations, page d'accès à la même
  adresse, QR code de la partie C de chaque activité). Sur la photo ou le schéma de la face avant du
  poste : points de mesure numérotés, modes « Montre-moi » (les cordons se dessinent vers l'appareil
  et ses réglages s'affichent), « Je vérifie » (l'élève branche lui-même, la page corrige) et « Points
  de mesure » ; bouton « ← Retour » (retour à la page du site d'origine, sinon accueil). Une page par
  système, un seul fichier chacune (photo incluse).
- **« Mon espace » (`espace.html`) : l'historique de travail de l'élève, sans compte.** La page relit
  ce que le navigateur a déjà enregistré et le présente : cartes dues aujourd'hui par chapitre (lien
  direct vers les cartes), série de jours de révision, scores des questionnaires (meilleur, dernier
  essai, nombre d'essais, questions ratées), étoiles, défis réussis, badges et code de fin des
  simulations d'appareils. Lien « Mon espace » dans l'en-tête de l'accueil ; les trois pieds de page
  (accueil, cartes, questionnaires) disent désormais que l'historique reste dans le navigateur et que
  rien n'est envoyé sans compte. Aucun nom de famille, aucune photo.
- **Cartes de révision : répétition espacée.** Chaque carte garde une facilité, un intervalle et une
  échéance (`neruda.cartes.<filière>.<chapitre>`, objet v2) : « Je savais » allonge l'intervalle (1, 3,
  7, 18 jours…), « À revoir » le ramène à un jour ; l'accueil annonce les cartes dues et propose
  « Réviser les cartes dues » ou « Tout revoir » ; une série compte les jours consécutifs avec au
  moins une carte révisée (`neruda.serie`). L'ancien tableau des cartes « sues » est repris
  (intervalle 7 jours).
- **Questionnaires : scores conservés** (`neruda.qcm.<filière>.<chapitre>.<type>`, objet v2 :
  meilleur, dernier, total, tentatives, questions ratées, date) ; la page de résultat affiche le
  meilleur score et le nombre d'essais ; l'ancienne chaîne est reprise comme dernier essai.
- **Code de sauvegarde.** Sur « Mon espace », l'élève génère un code (toutes ses traces, compressées,
  en base64url), le copie et le colle sur un autre appareil : fusion élément par élément, l'horodatage
  le plus récent gagne, rien de plus récent n'est écrasé. Un bouton permet d'effacer l'historique d'un
  ordinateur partagé. Les clés d'accès aux documents ne voyagent jamais.
- **Couche Firebase prête à brancher, inactive** (le projet Firebase n'est pas encore créé).
  `firebase-config.js` (`null` = rien ne change), `sync.js` (outils locaux `NerudaStock` + couche
  `NerudaSync`, qui ne charge le SDK compat 10.14.1 depuis gstatic que si une configuration existe),
  bloc « Compte » de « Mon espace » (identifiant `prenom.initiale`, « Rester connecté » décoché par
  défaut, « Synchroniser maintenant »), règles Firestore et marche à suivre dans `outils/firebase/`.
  Modèle : un document par élève et par usage (`cartes`, `qcm`, `simulations`, `eleves`), même
  structure qu'en local, fusion identique à celle du code de sauvegarde, envoi à la connexion et en
  fin de série, persistance hors ligne. Non testé contre un vrai projet (seulement avec un SDK
  factice) : prévoir un essai avec le compte professeur avant d'ouvrir aux élèves. Étape 3 à venir :
  script de création des comptes.
- **Tests** (hors du site, dossier `controles/` de l'archive) : `test_espace_v60.py` (Playwright,
  139 vérifications : cartes, questionnaires, Mon espace, code de sauvegarde, SDK factice, 375 px) et
  `test_site_v60.py` (version en ligne : chapitre ADM série 01, mot de passe, PDF déchiffré, aide par
  sa page d'accès, retour, simulations, Mon espace, espace enseignant).
- **Simulations des instruments v5** (`animations/instruments.html`, `multimetre-ut803.html`,
  `multimetre-sdm3055.html`, `oscilloscope.html`, `wattmetre.html`, `analyseur-reseau.html`, toujours
  réservées, mêmes adresses) : les six pages ont les **cinq mêmes onglets** Tutoriel · Comprendre la
  mesure · Mode libre · **Jeux** · Mon bilan — l'onglet Jeux remplace « Charges mystères » et
  « Missions » et liste tous les défis par niveau (★ les bases, ★★ les réglages, ★★★ pièges et
  systèmes ; missions puis charges mystères ; verrouillage des niveaux inchangé), avec des variantes
  de difficulté cumulables : ⏱ contre-la-montre (temps cible divisé par deux, bonus temps 20, badge
  « Contre-la-montre »), 🙈 sans indice (+10), 🎯 un seul essai (+10). Thème commun (`kit/theme.css` :
  gris froid, bleu « SELECT », barre d'onglets façon clavier, chiffres façon afficheur, mode sombre,
  téléphone sans défilement horizontal). Les anciennes ancres `#myst` et `#miss` ouvrent l'onglet
  Jeux filtré ; nouvelle ancre `#jeux` (et `#ds1102-jeux`). **Compatibilité** : mêmes clés de
  stockage, mêmes progressions et mêmes codes de fin qu'en v4 (un code v4 reste vérifiable).
  **Deux corrections** : les pénalités « fusible grillé » (−20), « court-circuit » (−25) et « manœuvre
  sous tension » (−10, comptée une fois par manœuvre) sont enfin appliquées (le kit déclarait `GAME`
  sans l'exposer à `window`) et le message « fusible fondu » reste affiché 7 s ; la notion « lire
  l'écran » dit maintenant 12 divisions horizontales pour les deux oscilloscopes. Archive
  `BTS_ET_instruments_simulations_v5.zip` (sources, tests, captures, `LISEZMOI_v5.md`).

## Mise à jour du 3 novembre 2026 (v61) — couche personnelle branchée sur le projet Firebase, comptes élèves facultatifs

La v61 **contient toute la v60 du 2 novembre** (ADM série 01, aides aux branchements, simulations v5)
et remplace sa couche personnelle « prête à brancher » par la couche branchée sur le projet Firebase
du site, créé le 2 novembre (`physique-neruda-4a8f8`). Deux sessions avaient construit la même chose
en parallèle le 2/11 : il n'en reste qu'une.

- **Supprimés** (ne plus les copier ; s'ils sont déjà dans le dossier GitHub, les effacer) :
  `espace.html`, `sync.js`, `firebase-config.js` à la racine, et `outils/firebase/`.
- **« Mon espace »** est maintenant `entrainement/espace.html` (lien en tête et en pied de l'accueil) :
  bilan de l'appareil (cartes par chapitre : à revoir / apprises / total ; questionnaires ;
  simulations), **code de sauvegarde** pour changer d'appareil sans compte, **connexion facultative**
  (identifiant `prénom.initiale` + mot de passe donnés par le professeur, « Rester connecté » décoché
  par défaut) et, connecté, **« Mes compétences »** (les évaluations publiées par le professeur).
- **Cartes de révision à intervalles croissants** (`entrainement/cartes.html`) : trois réponses après
  le retournement — « Je ne savais pas » (demain), « Presque » (intervalle × 1,2), « Je savais »
  (1 jour, 3 jours, puis × facilité) —, « N cartes à revoir aujourd'hui » (échéances atteintes + un
  paquet de 10 nouvelles), cartes apprises (≥ 7 jours), série de jours ; l'ancien tableau des cartes
  « sues » (v59) est converti tout seul. Export Anki inchangé.
- **Questionnaires** (`entrainement/qcm.html`) : meilleur score, dernier essai, nombre d'essais et
  questions ratées conservés ; « Essai n° k », « Nouveau meilleur score ».
- **Moteur commun** `entrainement/srs.js` (planification, fusion « le plus récent gagne », code de
  sauvegarde `NRD1z.`/`NRD1r.`), testé en Node (`node --test entrainement/tests/srs.test.mjs`).
- **Compte** `entrainement/compte.js` + `entrainement/firebase-config.js` (valeurs publiques du
  projet) : SDK Firebase 10.12.2 chargé depuis `www.gstatic.com` — **seule ressource extérieure du
  site** ; s'il ne charge pas (pas de réseau, vieux navigateur), les pages fonctionnent exactement
  comme sans compte. Trois documents par élève dans Firestore (`cartes/{uid}`, `qcm/{uid}`,
  `simulations/{uid}`), fusion carte par carte avec le local, une écriture au plus par usage et par
  rafale, jamais le nom tapé dans une simulation, jamais les documents du site ni les mots de passe
  des filières. Règles de sécurité et outils de création des comptes dans l'archive confidentielle
  `outils_comptes_v1` (`NE_PAS_PUBLIER` du Drive, jamais ici). Détail : `entrainement/LISEZMOI_espace.md`.
- Rien d'autre ne change par rapport à la v60 : catalogue, documents chiffrés, espace enseignant
  (596 entrées), animations et simulations sont ceux de la v60, à l'octet près.

## Mise à jour du 3 novembre 2026 (v62) — espace prof : évaluer (U51) et comportement, chiffrés de bout en bout

- **Espace prof** (`prof/`, lien dans l'espace enseignant et, pour le compte `prof`, dans « Mon espace ») :
  deux clés — le **code enseignant** (il déchiffre sur l'appareil la liste des élèves, et
  chiffre ce que la base ne garde que pour le professeur) et le **compte professeur** du site (il ouvre la
  base). Détail : `prof/LISEZMOI_prof.md`.
- **Évaluer** (`prof/evaluer.html`) : les deux applications « Évaluation U51 » (groupe 1, ETA1) réunies dans
  le site — tuiles photo, grille par élève ou par groupe, pointage par indicateur, binômes et trinômes,
  bilan, copie pour le registre Excel — plus le choix de la classe, la gestion des épreuves (créer, modifier,
  dupliquer, importer, exporter, supprimer), cinq grilles préparées (TP 2 D du groupe 1, les quatre activités
  de la série 01 d'ETA1) et la **publication** aux élèves (niveaux et note sur 20, rien d'autre). Les
  saisies sont **chiffrées sur l'appareil** avant d'aller dans la base.
- **Comportement** (`prof/comportement.html`) : l'application « Comportement 1STI2D » dans le site — par
  élève (punition facultative, avec maintenant le travail donné et son échéance) ou par critère, journal
  (« Rendu »), **bilan par période**, copie pour le classeur, import des lignes de l'ancienne application.
  Chaque ligne est **chiffrée sur l'appareil** : la base ne voit ni nom, ni événement, ni date d'événement
  (seulement l'heure d'écriture de chaque ligne).
- **Liste des élèves et grilles préparées** : `prive-atelier/donnees/eleves.json` (liste de l'année,
  pour les tuiles de la classe) et `prive-atelier/donnees/epreuves_u51.json`, chiffrés par `chiffrer.py`
  dans l'espace enseignant (type `donnees`, non affichés dans `#prive` : 596 documents listés comme
  avant, 598 chiffrés). Jamais dans la base.
- **« Mes compétences »** (`entrainement/espace.html`, `compte.js`) : copies lues sous l'identifiant de
  l'élève, note à la française, **évolution par compétence** d'une épreuve à l'autre.
- `outils/chiffrer.py` : chiffre aussi les `.json` de `prive-atelier/donnees/`. Reconstruction de
  l'atelier : `reconstruire_atelier_v3.py` (NE_PAS_PUBLIER), qui remet ces deux fichiers en clair.
- Base : **règles v3** à coller dans la console (outils de comptes v3, NE_PAS_PUBLIER), essai réel avec
  `python comptes_firebase.py verifier --cle …`.
- Tests : `prof.test.js` (67 vérifications, faux SDK, fichiers chiffrés réels), `compte.test.js` (29),
  `navigateur.js` (72), `node --test` : `u51.test.mjs` (8) et `entrainement/tests/srs.test.mjs` (10).

## Mise à jour du 3 novembre 2026, soir (v63) — Évaluer : gestes au poste, document réponse en rappel

- **Évaluer** (`prof/u51.js`, `prof/evaluer.js`, `prof/evaluer.html`) : un indicateur peut être marqué « sur la
  feuille » (`"f": true`) : il s'affiche en rappel sous sa compétence et ne se coche pas ; seuls les gestes observés
  au poste se cochent et proposent le niveau. Une compétence sans indicateur à cocher est acceptée : son niveau se
  fixe à la main après correction du document réponse (tuile « à fixer » et note provisoire jusque-là). Les lignes
  « document réponse — ne pas cocher » des grilles v1 du TP 2 D n'ont plus lieu d'être.
- **Import d'une grille de même code** : remplacement proposé, saisies conservées.
- Grilles du TP 2 partie D (épreuve blanche, ET1A et groupe 1) : `grilles_u51_tp02D_blanc_v2.json`
  (Drive, `BTS ET\ADM\evaluation_U51`) — 7 gestes au poste (C13), 17 indicateurs du document réponse en rappel.
- Tests : `prof.test.js` (espace prof, faux SDK, fichiers chiffrés réels), `u51.test.mjs`, `grille_tp02D.test.mjs`.


## Mise à jour du 4 novembre 2026 (v64) — site fermé, nouvelle présentation, fiches des copies corrigées

- **Site fermé** : plus rien ne s'ouvre sans un **compte élève** (Firebase) ou un **accès de secours**. Tout le
  contenu est chiffré par `outils/chiffrer.py` : documents (`docs/<filière>/…enc`), questionnaires et cartes
  (`entrainement/qcm-<filière>-<chapitre>.js.enc`), catalogue (`catalogue/<partie>.enc` ; `catalogue.js` n'est
  plus qu'un témoin), animations (`animations/<nom>.html.enc`, avec à la même adresse une **page d'accès** qui
  demande la connexion puis affiche l'animation : les QR codes imprimés marchent toujours), et les sources de
  l'atelier qui portent du contenu (`outils/cartes_manuelles/`, `outils/prerequis_*.py`, `outils/filieres.py`,
  `chapitres/*.json`), et les images des cartes et des questionnaires (`entrainement/media/…png.enc`, clé de la
  filière qui les cite, ou clé commune ; `commun/donnees.js` les déchiffre à l'affichage).
- **Les clés** (fichier `mots_de_passe_v3.json`, NE_PAS_PUBLIER et Bitwarden, **jamais ici**) : une clé tirée au
  hasard par filière, une **clé commune** (toutes les animations, partie commune du catalogue), la clé de
  l'espace enseignant (inchangée). Un élève connecté reçoit, depuis la base, la clé de sa filière et la clé
  commune : il voit **les cours de sa classe et toutes les animations du site** ; l'invité, la clé commune
  seulement ; le compte prof, toutes les clés de filière. Les clés restent dans l'onglet, et sur l'appareil
  seulement avec « Rester connecté » ; « Se déconnecter » les efface. La clé de l'espace enseignant n'est
  jamais gardée en clair sur l'appareil : dans l'onglet seulement, ou dans le coffre non exportable de l'espace
  prof avec « Rester connecté ». Les clés lues dans la base ne passent pas par le cache de Firestore sur
  l'appareil (cache en mémoire).
- **Accès de secours** (replié sous le formulaire de connexion) : le **mot de passe de la classe** (nouveaux
  mots de passe, tirés au hasard, gardés pour le dépannage) ouvre la clé de la filière et la clé commune ; le
  **code enseignant** ouvre tout. Sans compte, l'avancement reste sur l'appareil. Si un mot de passe de secours
  a circulé : `chiffrer.py … --nouvelle-cle <filière>` (nouvelle clé et nouveau mot de passe), publier, puis
  `comptes_firebase.py cles`. `--nouveau` seul change le mot de passe sans changer la clé : il ne retire
  l'accès à personne.
- **Nouvelle présentation** (validée le 4/11) : `commun/theme.css` (papier clair, encre bleu nuit, écran
  d'oscilloscope comme seul décor, police IBM Plex Sans hébergée avec le site — SIL OFL 1.1, `commun/polices/`
  —, mode sombre automatique), sur l'accueil, la connexion, les pages de chapitre (cartouche, tuiles
  « S'entraîner » en haut, rail des chapitres), les cartes, les questionnaires, « Mon espace » et les pages
  d'accès des animations. L'espace prof garde sa charte (`prof/prof.css`).
- **Accueil de l'élève** : « Réviser mes N cartes du jour » (`entrainement/cartes.html?f=<filière>&jour=1`,
  toutes les cartes dues de la classe), « Reprendre » le dernier chapitre ouvert, l'écran de ses réponses aux
  cartes sur 14 jours (journal `neruda.journal`, par appareil, réuni par le compte), les chapitres, les outils
  communs, toutes les animations. Professeur : les classes, l'espace prof, l'espace enseignant.
- **Fiches des copies corrigées** : `prof/fiches.html` importe le fichier de fiches d'un devoir (format
  « neruda-fiches », voir `prof/LISEZMOI_prof.md`), montre chaque fiche telle que l'élève la lira, puis
  « Publier aux élèves » ; chacun lit la sienne dans « Mon espace » (appréciation, points par question, note
  brute, compétences, barème détaillé ; imprimable). Le nom écrit sur la copie est rapproché sur l'appareil de
  la liste chiffrée : la base ne reçoit que l'identifiant. **Ni coefficient PAP ni note après aménagement.**
- **Identifiants stables des cartes** (`outils/ids_cartes.py`) : chaque carte porte un `id` (au départ son rang,
  donc aucun historique ne bouge) que les outils de fabrication conservent ; l'avancement suit la carte même si
  le paquet est réordonné ou coupé en paquets par notion.
- `commun/` : `cles.js` (les clés sur l'appareil), `connexion.js` (la carte « Se connecter »), `donnees.js`
  (catalogue et questionnaires chiffrés), `fiche.js` et `fiche.css` (la fiche d'un devoir), `theme.css`.
- Ce qui reste en clair, sans contenu de cours : les pages et leurs scripts, `acces.js` (identifiants des clés,
  témoins, enveloppes), les scripts de fabrication (`outils/*.py` hors ceux cités plus haut), les notices.
  `chiffrer.py` fabrique dans un dossier temporaire et s'arrête, sans toucher au site en ligne, si un fichier
  en clair sort de cette liste (`CLAIR_PERMIS`) ou si un fichier en clair contient un mot de passe, une clé ou
  le nom complet d'un élève de la liste.
- Base : **règles v4** et **outils de comptes v5** (`cles` dépose les clés, `depannage` crée des comptes de
  secours, `verifier` fait 53 essais). Reconstruction de l'atelier : `reconstruire_atelier_v4.py`
  (NE_PAS_PUBLIER). Mise en ligne : `LISEZMOI_v64.md` (après la distribution des comptes).
- Tests : `site_v64.test.js` (108 vérifications, faux SDK, liste d'élèves fictive), `node --test` :
  `entrainement/tests/srs.test.mjs` (13) et `fiche.test.mjs` (4) ; aller-retour atelier → site chiffré →
  atelier reconstruit identique au fichier près.

## Mise à jour du 4 novembre 2026 (v64.1) — la v63.1 et le chapitre 4 du CRSA (collection v23)

- **La v63.1 reprise** (session IN4) : `animations/principe-inertie.html` (« Forces et principe d'inertie ») ;
  comme toutes les animations de la v64, page d'accès et clé commune, **à la même adresse** que le QR code de
  l'activité préalable. Son entrée dans `ANIMATIONS["bts-crsa"]` (`outils/filieres.py`) est placée devant le
  document de l'activité préalable (`"avant": "activite_prealable"`).
- **CRSA ch.4, collection v23** : nouveau type de document `activite_prealable` (rubrique TP, avant `activite`) et
  son titre particulier (« Activité préalable — Immobile ou à vitesse constante : que disent les forces ? ») ;
  dans `docs/bts-crsa/ch04/` : `activite_prealable.pdf` (nouveau), `cours.pdf`, `cours_a_completer.pdf` et
  `activite.pdf` (v23). Les autres PDF du chapitre sont identiques au pixel à ceux du site : ils n'ont pas été
  remplacés. Description de l'activité « chariot » : « Partie 1 après l'activité préalable ». Rubrique TP du
  ch.4 : animation « Forces et principe d'inertie », activité préalable, animation « Rail à coussin d'air »,
  activité « Que fait une force à un chariot ? ».
- **Espace enseignant** : `bts-crsa/ch04/activite_prealable_corrige.pdf` (nouveau : « Activité préalable —
  corrigé », dans Corrections des activités ; titre et rang ajoutés à `TITRES_PRIVES` et `ORDRE_PRIVE` de
  `outils/chiffrer.py`) et `activite_corrige.pdf` (v23) ; diaporamas du CRSA ch.4 v3 (295 p.) et ch.5 v2 (219 p.).
- Catalogue : 739 entrées. Tests : `site_v64.test.js` (112 vérifications) ; aller-retour atelier → site chiffré
  → atelier reconstruit identique au fichier près.

## Mise à jour du 4 novembre 2026 (v64.2) — corrigés à débloquer par code, BTS TSMA v12

- **Corrigés à débloquer** (un par exercice, par activité, ou par partie d'activité quand elle se fait en
  plusieurs fois) : `outils/fabriquer_corriges.py` les fabrique depuis les sources LaTeX des collections (corrigé
  recompilé, une page neuve par exercice ou par partie, découpé avec qpdf, paginé « 1 / n » ; notes pour le
  professeur retirées ; texte comparé au corrigé complet de l'espace enseignant) dans
  `prive-atelier/corriges/<filière>/<chapitre>/<élément>.pdf`, avec la liste `prive-atelier/donnees/corriges.json`
  (`elements` : id `<filière>.<chapitre>.<élément>`, titre, sorte, numéro, étoiles, partie, pages ; `groupes` :
  activité découpée → ses parties). Hors du périmètre : ADM, chapitres cachés, tests, devoirs, CCF, oraux, E4, U51.
  Commande : `python3 -I site-physique/outils/fabriquer_corriges.py site-physique prive-atelier <collections> <travail>`
  (collections décompressées : `sti2d/STI2D_annee_19ch_avec_ch00`, `crsa/BTS_CRSA_LaTeX`, `tsma/BTS_TSMA_LaTeX`,
  `et/BTS_ET_LaTeX` ; babel français installé, `lmodern` masqué comme pour les collections). Une note pour le
  professeur restée dans la source ou dans le PDF, ou une compilation en erreur : l'élément n'est pas publié (ÉCHEC
  dans le journal, code de sortie 1). Une note doit être écrite avec `\noteprof` ou dans un encadré titré
  « Note(s) pour le professeur » : une remarque sans étiquette ne peut pas être reconnue.
- **Chiffrement** (`outils/chiffrer.py`, voir son en-tête) : chaque corrigé dans `corriges/<nom opaque>.enc` avec sa
  propre clé (tirée de la clé de l'espace enseignant, stable d'une année à l'autre) ; dans la partie de chaque
  filière du catalogue, la liste et, pour chaque classe, une enveloppe par corrigé et par activité découpée (code de
  la classe, PBKDF2 100 000 tours, sel de la classe ; IV lié au contenu). Les codes changent avec l'année scolaire
  (`--annee`, sinon celle du jour). `donnees/corriges.json` est publié dans l'espace enseignant avec l'année (page
  « Codes des corrigés »). Garde-fous : `corriges/` ne contient que des fichiers NRD1 aux noms opaques, autant que de
  corrigés listés ; groupes vérifiés (parties existantes, de la même filière, sans doublon) ; avec `pdftotext`, une
  note pour le professeur restée dans un corrigé arrête la fabrication.
- **Côté élève** : `commun/corriges.js` (déblocage, clés gardées dans l'onglet — et sur l'appareil avec « Rester
  connecté » — au nom du compte, synchronisées dans la base `deblocages/{uid}` ; code nominatif : sans rapport avec
  celui de la classe, il ouvre l'enveloppe de l'élève lue dans `codes/{uid}`, déposée par `comptes_firebase.py cles`),
  rubrique « Corrigés des exercices et des activités » de chaque
  chapitre dans `index.html`, liens `#corrige=<id>~<CODE>[,…]` (Pronote), `entrainement/compte.js`
  (`codesCorriges`, `deblocages`, `enregistrerDeblocages`), `commun/cles.js` (`deriverPrive`, restreint aux
  dérivations des corrigés : le code enseignant ouvre tout ; `oublier` efface les corrigés débloqués),
  `commun/donnees.js` (`CORRIGES`).
- **Côté professeur** : `prof/codes.html` + `prof/codes.js` (« Codes des corrigés » : code de la classe, message
  Pronote, codes nominatifs ; le code enseignant seul suffit, `prof/socle.js` : `gardeCode`, `cleCodes`).
- **Base** : règles **v5** (`codes/{uid}` lu par l'élève actif seul ; `deblocages/{uid}` écrit par l'élève, lu par
  le professeur) et outils de comptes **v6** (`cles --site <clone>` dépose les enveloppes des codes nominatifs : à
  relancer après chaque version du site qui change la liste des corrigés, et à la rentrée ; `verifier` : 68 essais).
- Vecteurs d'essai : `outils/tests_codes.py` et `entrainement/tests/corriges.test.mjs` (mêmes calculs en Python,
  côté élève et côté professeur).
- **BTS TSMA v12** (logo du lycée Jean Rostand) : 112 PDF élèves (les exercices des ch.7 et 8 étaient les
  corrigés), corrigés, CCF et oraux, livre du professeur v4, diaporamas v2 ; logo remplacé directement dans les PDF
  des corrigés des séances (ch.0, ch.1) et du test du ch.1 (`outils/remplacer_logo_pdf.py` de la collection).
  Pied de page des animations `pied-a-coulisse.html` et `treuil.html` : « M. Cronenberger » (elles servent aussi en
  1re STI2D et en BTS ET). **Espace enseignant** : tests de l'ADM 0 bis, 30 min (v1) et 1 h (v2), dans Tests
  (`bts-et/adm00/test_bis_30min…`, `test_bis_1h…`).
- Tests : `site_v64.test.js` et `site_v642_corriges.test.js` (Chromium) ; aller-retour atelier → site → atelier
  (`reconstruire_atelier_v5.py`) identique au fichier près, rechiffrement identique à l'octet.


---

## Mise à jour du 7 novembre 2026 (v65.1) — parcours de révision du chapitre 3 de la 1re STI2D

La v65 (tableau de bord, corrigés partagés, compte collègue, mesures d'activité) est décrite dans
`prof/LISEZMOI_prof.md`, partie « v65 ».

**Nouvelle animation : `animations/parcours-courant-continu.html`**, « Parcours de révision — Courant continu ».
Tout le chapitre en une page : six questions de départ, quatre niveaux (un fil et deux points, loi des nœuds,
conventions générateur et récepteur, loi des mailles), chacun avec ses mots, une prévision, l'animation, le cours,
un exemple résolu, l'entraînement et un boss ; un laboratoire virtuel, un exercice de bac monté pas à pas, le boss
final, le cours imprimable niveau par niveau et les cartes de la « quête du jour ». Déclarée dans `ANIMATIONS` de
`outils/filieres.py` au chapitre 3 de la 1re STI2D, rubrique *Cours*, juste avant le bilan ; chiffrée avec la clé
commune comme les autres animations, ouverte par sa page d'accès (mesures v65 comprises).

Faite à part, elle a été mise au format du site : en-tête HTML complet, **plus d'appel à Google Fonts** (les polices
du système prennent le relais : aucun appel réseau), bouton *Retour* v1 dans le bandeau, **aucune mention de
classe** (règle du 10 septembre : « 1re STI2D » retiré du sur-titre, du pied de page et des références au
programme). Le pied de page et l'aide disaient « rien n'est envoyé » : c'est vrai des réponses, pas du temps passé
quand le professeur active les mesures ; la phrase dit désormais que les réponses ne sont jamais envoyées. La
progression reste dans le navigateur (clé `ludo5-sti2d-continu-v1`, que le compte ne synchronise pas) ;
l'identifiant interne, repris dans le code ENT de fin de séance, est inchangé.

**Le site** : 729 entrées au catalogue (une de plus).

## Mise à jour du 16 novembre 2026 (v65.4) — aides aux branchements v2 : aide graduée et codes du jour

Demande de M. Cronenberger : la solution était donnée trop facilement aux élèves. Les quatre pages
`animations/aide-branchements-{four,banc,harmocem,compensation}.html` (mêmes adresses : les QR codes ne changent pas)
passent en **v2** :
- l'élève **branche seul** (onglet « Je branche », par défaut) ; « Vérifier » ne dit que le **nombre** de cordons et de
  réglages à revoir. La page ne contient plus la solution en clair : seulement des empreintes des bons cordons et réglages ;
- **niveau 1 — repérage** (gratuit) : ouvert après une vérification ratée, les points du système qui servent à la mesure
  clignotent ;
- **niveau 2 — indice** et **niveau 3 — solution** (« Montre-moi ») : chiffrés dans la page, ils s'ouvrent avec le
  **code du jour** du poste, donné par le professeur (`prof/aides.html`, « Codes des aides aux branchements » ; code
  enseignant seul). Un code ne vaut que pour un poste, un niveau et un jour (enveloppes du 16/11/2026 au 10/07/2027 ;
  PBKDF2 100 000 tours). Pénalité : −0,5 point (niveau 2), −1 point (niveau 3) sur la partie C ; la page affiche le
  niveau atteint, l'élève le coche sur l'énoncé ;
- Kc = HMAC-SHA256(kpr, `neruda|codes-corriges|<année>`) (celle des codes des corrigés), code = 6 signes de
  HMAC-SHA256(Kc, `aide|<poste>|<niveau>|<AAAA-MM-JJ>`) ; clé du niveau L = HMAC-SHA256(kpr, `neruda|aides|cle|<poste>|<L>`).
  Les pages se fabriquent avec `build_aides.py` v2 (archive `BTS_ET_ADM_serie01_v2.zip`, `--cles mots_de_passe_v3.json`) :
  **à refaire à la rentrée** (nouvelle année des codes, nouvel intervalle de dates).
- Énoncés et corrigés de la série 01 en **v2** (`docs/bts-et/adms01/`, espace enseignant) : encadré « En cas de difficulté »
  de la partie C (niveaux, pénalité, case « niveau d'aide atteint ») ; note pour le professeur. Une seule page change par
  énoncé (four et banc p. 7, Harmocem et compensation p. 6).


---

## Mise à jour du 17 novembre 2026 (v65.5) — activités guidées (pilote : TP 3 du BTS ET), animation « Déphasage »

La v65.5 **contient la v65.4 du 16 novembre** (aides aux branchements v2), jamais poussée seule.

- **Activités guidées** : `activites/guidee.html` + `activites/guidee.js` (en clair, aucun contenu de cours) ouvrent
  `activites/<filière>.<activité>.js.enc`, chiffré avec la clé de la filière (compte élève ou accès de secours de la
  classe). Première activité : `activites/guidee.html?a=bts-et.regime-sinusoidal`, l'activité expérimentale du TP 3
  (prise en main, parties A à E, mêmes numéros et mêmes lettres que la feuille, qui reste la version de secours). Les
  étapes s'ouvrent l'une après l'autre ; les mesures sont contrôlées par leur **cohérence** (plages larges, Z_C × f
  constant, U_R/R = I…), jamais par une valeur unique ; les prévisions sont figées avant la mesure ; les conclusions
  s'écrivent avant de voir la conclusion attendue ; aides graduées (aide 1 après un essai, aide 2 après deux, aide 3
  après trois), liens vers les simulations du site ; deux **visas** (montage de la partie B, ampèremètre de la partie C)
  donnés d'un geste depuis le téléphone du professeur, ou par un code de secours du jour.
- **Espace prof › Activités guidées** (`prof/seance.html`) : voir `prof/LISEZMOI_prof.md`, partie v65.5.
- **Animation `animations/dephasage-fresnel.html`** (« Déphasage et représentation de Fresnel », v1 du 17/11) : clé
  commune, page d'accès comme les autres ; appelée par les aides de l'activité guidée. **Pas encore rattachée aux
  chapitres** (entrées `ANIMATIONS` de `outils/filieres.py` et ligne de `entrainement/srs.js` à ajouter à la prochaine
  fabrication complète : BTS ET TP 3, BTS CRSA ch. 7 et 19, BTS TSMA ch. 13 et 17).
- `outils/chiffrer.py` : chiffre `activites/<filière>.<activité>.js` avec la clé de la filière ; `activites/guidee.html`
  et `guidee.js` admis en clair. Reconstruction de l'atelier : `reconstruire_atelier_v7.py` (NE_PAS_PUBLIER).
- **Base** : règles **v7** (`firestore_v7.rules`, outils de comptes, NE_PAS_PUBLIER) — à publier dans la console
  **avant** d'ouvrir une séance : sans elles, les élèves ne peuvent pas lire la séance ni écrire leur avancement.

## Mise à jour du 17 novembre 2026, soir (v65.6) — catalogue

- Nouveau type de ligne **`activite`** dans le catalogue (`index.html`, TYPES) : « Activité guidée sur le site » dans
  BTS ET › TP 3, juste avant « Activité expérimentale » (lien `activites/guidee.html?a=bts-et.regime-sinusoidal`).
- Animation **Déphasage et représentation de Fresnel** rattachée à BTS ET TP 3, BTS CRSA ch. 7 et 19, BTS TSMA ch. 13
  et 17 ; clé `anim-dephasage-fresnel` dans `SRS.SIMULATIONS`.
- **Retrait** du « Parcours de révision — Courant continu » (1re STI2D ch. 3).
- Feuille du TP 3 (activité) en **v26** : encadré « Activité guidée sur le site » (QR code, chemin depuis un ordinateur,
  adresse directe), bloc LaTeX `acces-activite.tex` (`\accesactivite`).

## Mise à jour du 18 novembre 2026 (v65.7) — ADM série 01 en activités guidées

- **Quatre activités guidées** : `activites/bts-et.adm-s01-four.js`, `…-banc.js`, `…-harmocem.js`,
  `…-compensation.js` (chiffrées avec la clé bts-et). La **feuille est notée** (toutes les réponses s'y écrivent) ; le
  site guide pas à pas (mêmes numéros), ouvre les simulations et l'**aide aux branchements** (dans le même onglet : son
  « Retour » ramène à l'activité, et le niveau d'aide atteint est repris), demande les **visas**, contrôle la
  **vraisemblance** des mesures (jamais une réponse de la feuille), chronomètre les **attentes de 5 minutes** du coffret
  de compensation, et recueille les **codes de fin** des simulations. Un groupe par système : pas de numéro de poste.
- **Moteur** (`activites/guidee.js`, en clair, sans contenu de cours) : champs texte (codes), champs facultatifs, étape
  d'attente minutée (`attente`), étape facultative « Passer », ressource ouverte dans le même onglet (`meme`), niveau
  de l'aide aux branchements lu dans l'onglet (`aide`), message de réussite propre à l'étape (`bravo`), contrôles de
  vraisemblance pouvant être maintenus (`vraisemblance`).
- **Catalogue** : quatre lignes « Activité guidée — … » dans ADM série 01, chacune juste avant sa feuille.
- **Feuilles de l'ADM série 01 en v3** : même encadré QR code + chemin depuis un ordinateur + adresse ; corrigés
  inchangés (v2). PDF du site remplacés (`docs/bts-et/adms01/s01_*.pdf`).
- **Espace enseignant** : `donnees/visas_guidees.json` (chiffré, clé privée) — listes du professeur, schémas corrigés,
  photos annotées des postes, critères d'Évaluer et motifs « à reprendre » des visas de l'ADM : rien de cela n'est dans
  le fichier de l'activité que l'élève télécharge.
- **Espace prof › Activités guidées** : plusieurs séances de la même classe suivies à la fois (voir
  `prof/LISEZMOI_prof.md`, partie v65.7). Aucune nouvelle règle de base (règles v7).

## Mise à jour du 18 novembre 2026 (v65.8) — l'animation « Déphasage » dans les cours

Encadré « Animation du site » (QR code, chemin depuis un ordinateur, adresse) dans le cours complet et le cours à
compléter : BTS ET TP 3 (fin du § 4, représentation de Fresnel), BTS CRSA ch. 7 (après la définition du déphasage) et
ch. 19 (fin du § 5, résonance), BTS TSMA ch. 13 (fin du § 5, résonance) et ch. 17 (fin du § 3, les trois puissances).
Bloc LaTeX `acces-animation-cours.tex` (`\accesanimation`). PDF du site remplacés ; versions : BTS ET TP 3 v26, CRSA
ch. 7 et 19 v24, TSMA ch. 13 et 17 v13.


## Mise à jour du 25 novembre 2026 (v65.12) — CRSA ch.4 : l'activité « Faire tourner » (collection v25)

- **Activité sur la rotation** : nouveau type de document `activite_rotation` (rubrique TP, après `activite`) et son
  titre particulier (« Activité — Qu'est-ce qui fait tourner, et qu'est-ce qui résiste ? ») ;
  `docs/bts-crsa/ch04/activite_rotation.pdf` (7 pages, avant le paragraphe 3 du cours). Rubrique TP du ch.4 : animation
  « Forces et principe d'inertie », activité préalable, animation « Rail à coussin d'air », activité sur le chariot,
  animation « Faire tourner », activité sur la rotation.
- **Animation « Faire tourner »** (`animations/faire-tourner.html`) : page d'accès et clé commune comme les autres, **à la
  même adresse** que le code QR de l'activité ; deux bancs (clé de serrage, plateau tournant) et quatre niveaux de jeux
  avec un code de fin. Son entrée dans `ANIMATIONS["bts-crsa"]` (`outils/filieres.py`) est placée devant le document de
  l'activité (`"avant": "activite_rotation"`). Elle est aussi dans « Mon espace » (`SRS.SIMULATIONS`, clé
  `neruda.anim.faire-tourner`) : mêmes étoiles et même barème (6, 9, 12 points) que les autres animations à jeux.
- **PDF élèves remplacés** : `cours.pdf` et `cours_a_completer.pdf` (§ 3 réécrit : décrire la rotation, ce qui fait
  tourner, ce qui résiste, la loi), `exercices.pdf` et `bilan.pdf`. Les autres PDF du chapitre sont identiques au pixel
  à ceux du site : ils n'ont pas été remplacés.
- **Questionnaire du ch.4** : le bilan passe de 12 à 14 questions (deux nouvelles : deux volants de même masse, où tirer
  sur une clé) ; les 16 cartes (écrites à la main) et les 6 prérequis sont inchangés ; description du bilan : « Quatorze
  questions pour se tester ».
- **Outils de fabrication** : `construire_tsma.py` écrit « 45° » (le degré disparaissait) et « F × d » (et non « F× d ») ;
  `construire.py` écrit « dω/dt » (et non « domega/dt ») et garde le point de ω̇ dans l'énoncé et le corrigé commenté
  (« Avec ω l'accélération angulaire » était faux). Les autres chapitres n'ont pas été refabriqués : leur texte ne
  changera qu'au prochain passage de l'outil.
- **Espace enseignant** : `bts-crsa/ch04/activite_rotation_corrige.pdf` (nouveau : « Activité sur la rotation —
  corrigé », dans Corrections des activités ; titre et rang ajoutés à `TITRES_PRIVES` et `ORDRE_PRIVE` de
  `outils/chiffrer.py`), `exercices_corrige.pdf`, `ccf.pdf` et `ccf_corrige.pdf` (v25) ; diaporama du CRSA ch.4 v5 (399 p.).
- **Corrigés à débloquer** : ch.4 refabriqué par `outils/fabriquer_corriges.py` ; nouvel élément `activite_rotation`
  (l'activité entière, sans les notes pour le professeur) ; corrigés des exercices 1, 3 et 7 remplacés, les autres sont
  identiques au pixel et n'ont pas été remplacés. Une note pour le professeur placée dans une activité doit être
  délimitée (entre accolades ou dans `\noteprof`) : sans cela, l'outil retire aussi ce qui la suit jusqu'à la ligne vide.
- Catalogue : 741 entrées (739 en v65.11).

## Mise à jour du 27 novembre 2026 (sans numéro) — le cahier de textes dans l'espace prof

- **Animations réservées à l'enseignant** : déclarées dans `ANIMATIONS_PROTEGEES` de `outils/filieres.py`, chiffrées avec
  la clé de l'espace enseignant (`prive`), page d'accès à la même adresse. Première : le cahier de textes
  (`animations/cahier-de-textes.html`, carte « Cahier de textes » de `prof/index.html`). **Sans sa ligne dans
  `ANIMATIONS_PROTEGEES`, la fabrication chiffrerait la page avec la clé commune** (lisible par tout élève connecté).
  Commit `9f0f89a` « cahier de texte en ligne » (29/11). Détails : `prof/LISEZMOI_prof.md`, section « Cahier de textes ».

## Mise à jour du 30 novembre 2026 (v65.13) — page d'accès de l'espace enseignant, cahier de textes synchronisé

- **Page d'accès des animations de l'espace enseignant** (clé `prive` : cahier de textes, animations des ADM 2 à 7) :
  nouveau modèle `outils/porte_animation_prof.html`, que `outils/chiffrer.py` choisit pour la clé `prive` ; les pages
  d'accès des élèves (`outils/porte_animation.html`) ne changent pas. L'animation s'ouvre seule quand le code enseignant
  est gardé sur l'appareil par l'espace prof (« Garder sur cet appareil ») ; sinon une seule case « Code enseignant »
  (remplissable par Bitwarden) avec « Garder sur cet appareil », qui range le code dans le même coffre que l'espace prof.
  Avant : le code était redemandé à chaque onglet, dans l'« Accès de secours » d'une carte de connexion dont les cases
  « Identifiant » et « Mot de passe » restaient affichées vides.
- **Cahier de textes v2.2** : synchronisation entre les appareils du professeur par la base (champ `cahier` de
  `reglages/prof`, chiffré sur l'appareil avec HMAC-SHA256(clé de l'espace enseignant, `neruda|cahier|v1`) ; aucune
  nouvelle règle de base). Détails : `prof/LISEZMOI_prof.md`, section « Cahier de textes v2.2 ».
- Fichiers : les 7 pages d'accès `prive` de `animations/`, `animations/cahier-de-textes.html.enc`,
  `outils/porte_animation_prof.html` (nouveau), `outils/chiffrer.py`, `prof/index.html`, `prof/LISEZMOI_prof.md`, ce
  fichier. Vérifié : atelier reconstruit avec `reconstruire_atelier_v7.py` puis site refait par `chiffrer.py` avec la
  vraie clé = dépôt, fichier pour fichier (2 324 fichiers).

## Mise à jour du 2 décembre 2026 (v65.14) — « Mes codes d'accès » : codes Cours Particule dans Mon espace

- **Mon espace** affiche à l'élève connecté les codes personnels que le professeur lui a attribués sur d'autres
  sites (Cours Particule pour commencer) : code, lien du site, QR code à l'écran et **fiche PDF à télécharger**
  (adresse, code, QR code), fabriquée dans le navigateur. Détails : `entrainement/LISEZMOI_espace.md`, section v65.14.
- **Base** : `codes-externes/{uid}`, déposé par `comptes_firebase.py codes-externes` (outils de comptes v8) et lu par
  l'élève actif seul : **règles v8** (`firestore_v8.rules` = v7 + ce seul bloc) à publier dans la console.
- Fichiers : `commun/qrcode.js` et `commun/pdfcode.js` (nouveaux, en clair : ils ne portent aucun contenu de cours ;
  admis par `CLAIR_PERMIS` de `outils/chiffrer.py`, qui ne change pas), `entrainement/compte.js`,
  `entrainement/espace.html`, `entrainement/LISEZMOI_espace.md`, ce fichier. Aucun fichier chiffré ne change : le
  catalogue, les documents et l'espace enseignant sont ceux de la v65.13.

## Mise à jour du 2 décembre 2026 (v65.15) — TP 4 du BTS ET v28 (pupitre ATV), animation « Le réseau triphasé »

La v65.15 **contient la v65.14** (même jour, jamais poussée seule) : un seul *Commit* pour les deux.

- **TP 4 du BTS ET en v28** (collection BTS ET v28, session TRP du 25/11 : pupitre mobile ATV, moteur MAS20,
  cohérence revue). PDF élèves remplacés : `docs/bts-et/tp04/activite.pdf` (10 p., QR code du banc virtuel page 2),
  `cours.pdf` et `cours_a_completer.pdf` (8 p., encadré de l'animation après « L'essentiel »), `bilan.pdf` (corrigé de
  la question 9). Prérequis et exercices identiques au pixel : non remplacés.
- **Animation « Le réseau triphasé »** (`animations/reseau-triphase.html`, v1 du 25/11) : page d'accès et clé commune
  comme les autres, **à l'adresse imprimée dans les QR codes** du cours et de l'activité (`…/reseau-triphase.html` et
  `…?banc`). Tutoriel des six paragraphes du cours (plein écran pour le vidéoprojecteur), banc virtuel des parties A à
  D, onze jeux, code TRI. Catalogue : BTS ET › TP 4 › TP, juste avant l'activité (entrée dans `ANIMATIONS` de
  `outils/filieres.py` ; « Pour trouver » écrit en questions, la partie A faisant découvrir le lien entre tension simple
  et tension composée) ; « Mon espace » : clé `anim-reseau-triphase` dans `SRS.SIMULATIONS` (`entrainement/srs.js`).
  Catalogue : 742 entrées (741 en v65.14).
- **Questionnaire du TP 4** refait avec `outils/construire.py` sur le bilan v28 (12 questions ; les 17 cartes écrites à
  la main et leurs identifiants sont conservés) : l'explication de la question 9 désignait la mauvaise réponse
  (« √3 UIcosφ » au lieu de « √3 UI ») ; degrés rétablis (« 120° »).
- **Espace enseignant** : TP 4 v28 (`activite_corrige.pdf` 11 p., `u51.pdf`, `u51_corrige.pdf` 6 p., `e4_corrige.pdf`) ;
  dans **Tests**, les trois tests d'une heure déjà passés : BTS ET Cours 1 « conduction et rayonnement » (20/11),
  BTS ET Cours 4 « statique des fluides » (24/11), BTS CRSA ch.3 (20/11) — `test.pdf` et `test_corrige.pdf` de
  `bts-et/c01`, `bts-et/c04`, `bts-crsa/ch03`. Les sujets B (rattrapages à venir) ne sont **pas** en ligne.
- **Corrigés à débloquer** : TP 4 refabriqué par `outils/fabriquer_corriges.py` sur les sources v28 (`lmodern` masqué,
  babel français installé) ; parties A à D de l'activité mises à jour (A : 5 pages, C : 2 pages) ; corrigés des
  exercices identiques au pixel, non remplacés. Mêmes identifiants : **pas besoin de relancer
  `comptes_firebase.py cles`**.
- Vérifié : atelier reconstruit avec `reconstruire_atelier_v7.py` puis site refait par `chiffrer.py` avec la vraie clé
  = dépôt v65.13, fichier pour fichier (2 324 fichiers), avant toute modification.

## Mise à jour du 4 décembre 2026 (v65.16) — Fresnel v2.1, animation « Puissances P, Q, S », 1re STI2D ch.6 v19 et ch.7 v22

- **Animation « Déphasage et représentation de Fresnel » v2.1** (`animations/dephasage-fresnel.html`, même adresse,
  même clé) : dans « Cercle et sinusoïdes », tirer le bout d'un vecteur (souris, doigt, clavier) fonctionne de nouveau
  (les poignées ne sont plus recréées à chaque reconstruction de la figure).
- **Nouvelle animation « Puissances active, réactive et apparente »** (`animations/puissances-pqs.html`, v1 du 4/12,
  clé commune) : six leçons, atelier de compensation (`?atelier`), huit jeux, code PQS. Catalogue : BTS ET › TP 3
  (après « Déphasage et représentation de Fresnel », avant le bilan), BTS CRSA › ch.7 et BTS TSMA › ch.17 (rubrique
  Cours, avant le bilan) ; « Mon espace » : clé `anim-puissances-pqs` dans `SRS.SIMULATIONS`.
- **1re STI2D ch.6 v19** (session DPV du 3/12) : activité réécrite sur l'animation et la photo de Mars, cours,
  cours à compléter, exercices (9 au lieu de 8 : nouvel ex. 2, les suivants décalés), bilan (corrigé Q11) ; espace
  enseignant : corrigés de l'activité, des exercices et du devoir. Prérequis inchangés.
- **Nouvelle animation « Deux points de vue »** (`animations/deux-points-de-vue.html`, v4, clé commune) : à l'adresse
  du QR code de l'activité du ch.6 ; catalogue 1re STI2D › ch.6 › TP, avant l'activité ; clé
  `neruda.anim.deux-points-de-vue` dans `SRS.SIMULATIONS`.
- **1re STI2D ch.7 v22** (v20 : activité sur `principe-inertie.html` ; v21 : cours 9 p. et exercices revus ; v22 :
  point d'application de la poussée, cours § 1.3 et corrigé ex. 8) : activité, cours, cours à compléter, exercices ;
  espace enseignant : corrigés de l'activité et des exercices. Bilan, prérequis, devoir inchangés.
  « Forces et principe d'inertie » ajoutée au catalogue 1re STI2D › ch.7 › TP, avant l'activité (même fichier que le
  CRSA ch.4). Catalogue : 747 entrées (742 en v65.15).
- **Corrigés à débloquer** des ch.6 et 7 refabriqués (`fabriquer_corriges.py … 1sti2d/ch06 1sti2d/ch07`, liste
  fusionnée dans `corriges.json`) : ch.6 → ex01 à **ex09**, activité en **A (parties A et B, même séance), C, D** ;
  ch.7 → ex01 à ex10, activité A, B, C. Identifiants nouveaux `1sti2d.ch06.ex09` et `1sti2d.ch06.activite-D`,
  retiré `1sti2d.ch06.activite-B` (fichier `corriges/40bf9fa57c0548131b7a.enc` supprimé) : **relancer
  `comptes_firebase.py cles` après le Push**. Les numéros des exercices du ch.6 sont décalés à partir de l'ex. 2.
- Vérifié : atelier reconstruit avec `reconstruire_atelier_v7.py` puis site refait par `chiffrer.py` avec la vraie clé
  = dépôt v65.15 (`62882ca`), fichier pour fichier, avant toute modification.

## Mise à jour du 11 décembre 2026 (v65.18) — BTS CRSA ch.5 (collection v27), animations des fluides avec jeux

La v65.18 **contient la v65.17** (7/12, jamais poussée seule).

- **BTS CRSA ch.5 v27** (session P5C) : trois activités. Nouveau type de document `activite_pression` (Activité 1, en
  ouverture, sur `maquette-pression.html`) et `activite_ecoulement` (Activité 3, deux parties, sur
  `conduite-deux-sections.html`) dans `DOCUMENTS["bts-crsa"]` ; `activite` devient « Activité 2 ». Cours, cours à
  compléter, exercices (nouvel ex. 4 « Le cric hydraulique », anciens 4-8 → 5-9), bilan (14 questions) remplacés ;
  prérequis inchangé (identique au pixel, PDF de la v26 gardé). Espace enseignant : corrigés des trois activités,
  des exercices, oral (Q5) ; CCF et devoir inchangés. Questionnaire du ch.5 refait par `construire.py` (14 questions ;
  cartes écrites à la main conservées). Titres des nouveaux corrigés dans `TITRES_PRIVES` de `chiffrer.py`.
- **Animations `maquette-pression.html` v3 et `conduite-deux-sections.html` v2** (mêmes adresses : TSMA ch.3-4 et
  CRSA ch.5) : onglets Jeux et Mon bilan ; clés `neruda.anim.maquette-pression` et `neruda.anim.conduite-deux-sections`
  dans `SRS.SIMULATIONS`. Catalogue : CRSA ch.5 › TP, chacune juste avant son activité (751 entrées).
- **Diaporamas** (espace enseignant, clé collègue) : CRSA ch.4 v6 et ch.5 v3 (outils v11).
- **Corrigés à débloquer** du CRSA ch.5 : ex01 à **ex09**, `activite`, **`activite_pression`**, **`activite_ecoulement`**
  (trois identifiants nouveaux : relancer `comptes_firebase.py cles`). Pour la fabrication, les trois passages
  « \emph{Pour le professeur} » des activités 1 et 3 ont été mis dans `\noteprof{…}` (copie de travail seulement) :
  sans cela le retrait des notes coupait l'encadré « enavance » et la compilation échouait. À reporter dans la
  collection à sa prochaine version.
