/* =====================================================================
   jeux/mots/mots-1sti2d.js — listes du jeu « Mot mystère » pour la 1re STI2D
   Un bloc par chapitre :
     MOTS_MYSTERE.push({ classe: "1sti2d", chapitre: "chNN", titre: "Ch. N · …", texte: `…` });
   Dans texte, une ligne par mot :   mot | interdit, interdit, … | rappel | indice ; indice
   (seul le mot est obligatoire ; une ligne qui commence par # est ignorée).
   Règle : uniquement des notions expliquées dans le cours et les exercices du chapitre.
   v2.1 (14/12/2026) : ch. 0 à 5, tirés des cours de la collection (v17 ; ch. 4 en v23).
   ===================================================================== */
var MOTS_MYSTERE = window.MOTS_MYSTERE = window.MOTS_MYSTERE || [];

MOTS_MYSTERE.push({ classe: "1sti2d", chapitre: "ch00", titre: "Ch. 0 · Outils de base en physique-chimie", texte: `
Unité | grandeur, mètre, mesurer, découpage | un résultat a toujours une valeur et une unité ; une unité est un découpage
Puissance de 10 | exposant, zéro, dix, 10³ | 10^a × 10^b = 10^(a+b) ; exposant négatif = nombre plus petit que 1
Ordre de grandeur | puissance de 10, environ, vérifier, proche | la puissance de 10 la plus proche : sert à contrôler un résultat
Préfixe | kilo, milli, cran, devant | un cran = un facteur 10 ; « Kevin Hurle Dans Un Débarras Complètement Moisi »
Kilo | k, 1000, km, mille | 10³ : trois crans au-dessus de l'unité
Milli | m, millième, 0,001, mm | 10⁻³ : trois crans en dessous de l'unité
Micro | µ, millionième, microbe, 10⁻⁶ | 10⁻⁶ : trois crans après milli
Nano | n, milliardième, 10⁻⁹, nm | 680 nm = 680 × 10⁻⁹ m
Méga | M, million, Mo, 10⁶ | 10⁶ : trois crans au-dessus de kilo
Giga | G, Go, milliard, 10⁹ | 2,4 GHz = 2,4 × 10⁹ Hz
Conversion | convertir, crans, unité, changer | compter les crans, puis le signe : découpage plus fin → le nombre augmente
Système international | SI, mètre, kilogramme, seconde | avant tout calcul : longueurs en m, masses en kg, durées en s
Litre | L, dm³, volume, bouteille | 1 L = 1 dm³ = 10⁻³ m³ ; pour un volume, chaque cran compte trois fois
Durée | heure, minute, seconde, temps | se compte par 60 : 1,5 h = 1 h 30 min ; 1 h = 3600 s
Facteur 3,6 | km/h, m/s, vitesse, diviser | de km/h en m/s, on divise par 3,6
Proportionnalité | proportionnel, coefficient, droite, origine | quotient constant ; graphiquement, une droite passant par l'origine
Coefficient de proportionnalité | quotient, constant, multiplier, proportionnel | le nombre par lequel on multiplie toujours pour passer d'une grandeur à l'autre
Origine | zéro, droite, axes, point | une droite ne suffit pas : pour être proportionnelle, elle doit passer par l'origine
Quatrième proportionnelle | règle de trois, tableau, trois valeurs, produit en croix | trois valeurs connues, la quatrième cherchée : passage à l'unité
Produit en croix | croiser, multiplier, égalité, quotients | 54 / 6,0 = m / 14 donc m = 54 × 14 / 6,0
Passage à l'unité | ramener, 1, diviser, multiplier | 6,0 m pèsent 54 g, donc 1,0 m pèse 9,0 g
Isoler une grandeur | formule, inconnue, seule, transformer | faire la même opération sur les deux membres de l'égalité
` });

MOTS_MYSTERE.push({ classe: "1sti2d", chapitre: "ch01", titre: "Ch. 1 · Mesure et incertitudes", texte: `
Mesure | mesurer, comparer, unité, valeur | mesurer, c'est comparer à une unité de référence
Résultat de mesure | valeur, incertitude, unité, ± | trois éléments indissociables : d = (25,020 ± 0,008) mm
Incertitude | doute, ±, u, précision | le doute qui accompagne toujours une valeur mesurée
Pied à coulisse | longueur, pièce, mesurer, millimètre | l'instrument de mesure des longueurs du laboratoire
Justesse | juste, valeur vraie, systématique, moyenne | écart entre la moyenne des mesures et la valeur vraie
Fidélité | fidèle, regroupement, aléatoire, dispersion | regroupement des mesures entre elles
Erreur systématique | toujours, justesse, zéro, réglage | un appareil mal réglé : répéter la mesure ne la corrige pas
Erreur aléatoire | hasard, fidélité, répéter, moyenne | lecture, vibrations : elle se compense en faisant la moyenne
Étalonner | régler, instrument, justesse, référence | le remède à un défaut de justesse
Chiffres significatifs | chiffre, arrondir, précision, produit | produit et quotient gardent le plus petit nombre de chiffres significatifs
Moyenne | m, somme, diviser, n | le meilleur estimateur : m = (x₁ + … + xₙ) / n
Histogramme | barres, cloche, graphique, valeurs | en cloche : la signature des erreurs aléatoires
Écart-type | s, dispersion, série, étalement | décrit la dispersion d'une série de mesures
Incertitude-type | u, s/√n, doute, racine de n | u = s / √n pour une série ; u = a / √3 pour une mesure unique
Dispersion | disperser, étalement, écart-type, fidélité | les valeurs d'une série ne sont pas identiques mais se groupent
Mesure unique | une, seule, notice, a/√3 | sans série : u = a / √3, a = demi-largeur (précision de la notice ou graduation / 2)
Écart normalisé | En, comparer, 2, référence | En = |m − m_ref| / √(u² + u_ref²)
Compatible | En, 2, accord, recouvrent | En < 2 : les deux intervalles se recouvrent
Barre d'incertitude | graphique, point, trait, modèle | un modèle est validé s'il passe par toutes les barres
Valeur de référence | plan, tabulée, attendue, comparer | la valeur à laquelle on confronte la mesure
` });

MOTS_MYSTERE.push({ classe: "1sti2d", chapitre: "ch02", titre: "Ch. 2 · Énergie, puissance, chaînes", texte: `
Énergie | joule, J, E, capacité | capacité à provoquer un changement ; se conserve et change de forme
Joule | J, énergie, unité, wattheure | l'unité de l'énergie ; 1 Wh = 3600 J
Conservation de l'énergie | conserver, créer, disparaître, principe | l'énergie ne se crée pas et ne disparaît pas : elle se convertit
Puissance | watt, W, P, débit | P = E / Δt : l'énergie transférée par unité de temps
Watt | W, puissance, joule par seconde, plaque | 1 W = 1 J/s
Wattheure | Wh, 3600, heure, watt | 1 Wh = 1 W pendant 3600 s = 3600 J
Kilowattheure | kWh, facture, 3,6 × 10⁶, wattheure | 1 kWh = 3,6 × 10⁶ J : le kWh facture, le joule calcule
Facture | payer, kilowattheure, prix, électricité | elle compte l'énergie, pas la puissance
Chaîne énergétique | schéma, convertisseur, réservoir, flèche | réservoirs, convertisseurs, transferts, se lit de gauche à droite
Convertisseur | convertir, moteur, transformer, chaîne | change une forme d'énergie en une autre
Réservoir d'énergie | stock, départ, batterie, réseau | le point de départ d'une chaîne énergétique
Pertes | perdre, chaleur, thermique, flèche vers le bas | l'énergie non utile, presque toujours thermique
Rendement | η, utile, absorbée, pourcentage | η = utile / absorbée : sans unité, toujours inférieur à 1
Énergie utile | sortie, rendement, voulu, obtenir | ce que l'on cherche à obtenir du convertisseur
Énergie absorbée | absorber, reçue, entrée, consommée | ce que le convertisseur reçoit
Rendement global | multiplier, chaîne, produit, maillon | η_global = η₁ × η₂ × … : plus petit que le plus faible maillon
Maillon faible | chaîne, pire, rendement, améliorer | c'est lui qu'il faut améliorer en premier
Moteur électrique | mécanique, tourner, convertir, axe | convertit l'énergie électrique en énergie mécanique
Compresseur | air, comprimé, pression, atelier | réseau → moteur → étage de compression → air comprimé
Lampe LED | diode, éclairer, 9 W, ampoule | 9 W éclairent autant qu'une lampe à filament de 60 W
Économie d'énergie | économiser, éteindre, moins, facture | agir sur la puissance (meilleur rendement) ou sur la durée
` });

MOTS_MYSTERE.push({ classe: "1sti2d", chapitre: "ch03", titre: "Ch. 3 · Courant continu", texte: `
Intensité | courant, I, ampère, A | débit de charges dans un fil ; flèche sur le fil
Ampère | A, intensité, courant, unité | l'unité de l'intensité
Tension | U, volt, V, différence | une différence d'état électrique entre deux points
Volt | V, tension, unité, U | l'unité de la tension
Ampèremètre | ampère, mesurer, intensité, série | se branche en série, dans le fil
Voltmètre | volt, mesurer, tension, dérivation | se branche en dérivation, entre deux points
Multimètre | mesurer, voltmètre, ampèremètre, COM | affiche une valeur signée : en voltmètre, V_HI − V_LO
Série | même intensité, à la suite, un seul chemin, nœud | en série, l'intensité est la même partout
Dérivation | parallèle, même tension, branches, partager | en dérivation, même tension ; l'intensité se partage
Loi des nœuds | nœud, entrant, sortant, somme | Σ I entrant = Σ I sortant
Maille | chemin, fermé, boucle, tour | un chemin fermé du circuit, fait de branches
Loi des mailles | maille, somme, nulle, tour | Σ U = 0 sur un tour : +U si la flèche suit le parcours, −U sinon
Branche | nœuds, portion, série, principale | portion de circuit entre deux nœuds ; ses dipôles sont en série
Branche principale | générateur, nœuds, pile, partage | celle qui contient le générateur
Convention récepteur | sens contraires, recevoir, flèches, U et I | flèches de U et de I de sens contraires
Convention générateur | même sens, fournir, flèches, U et I | flèches de U et de I de même sens
Récepteur | recevoir, lampe, moteur, résistance | dipôle qui reçoit de l'énergie
Générateur | fournir, pile, batterie, alternateur | dipôle qui fournit de l'énergie
Potentiel | V, hauteur, dénivelé, point | U_AB = V_A − V_B : la tension est un dénivelé de potentiel
` });

MOTS_MYSTERE.push({ classe: "1sti2d", chapitre: "ch04", titre: "Ch. 4 · Grandeurs périodiques", texte: `
Sinusoïdal | sinus, courbe, secteur, vague | la forme de la tension du secteur
Alternateur | tourner, bobine, produire, alterner | une bobine qui tourne dans un champ magnétique : tension sinusoïdale
Transformateur | transformer, élever, abaisser, tension | il ne fonctionne qu'avec une tension variable
Signal périodique | période, répéter, motif, courbe | un motif qui se répète
Période | T, durée, motif, seconde | la durée d'un seul motif, en secondes
Fréquence | f, hertz, Hz, par seconde | le nombre de motifs dans une seconde : f = 1 / T
Hertz | Hz, fréquence, unité, par seconde | 50 Hz : la fréquence du secteur
Oscilloscope | écran, courbe, divisions, oscillogramme | durée = divisions × base de temps ; tension = divisions × sensibilité
Base de temps | division, horizontale, durée, oscilloscope | la durée représentée par une division horizontale
Sensibilité verticale | division, volts, tension, hauteur | la tension représentée par une division verticale
Division | carreau, écran, grille, 10 | l'écran : 10 divisions en largeur, 8 en hauteur
Valeur moyenne | aire, période, DC, nulle | aire algébrique / période ; nulle pour une sinusoïde
Aire algébrique | surface, positive, négative, axe | au-dessus de l'axe elle compte positivement, en dessous négativement
Décalage | OFFSET, U₀, continue, monter | ajouté à chaque instant : toute la courbe monte de U₀ ; valeur moyenne = U₀
Composante continue | continu, décalage, U₀, moyenne | l'autre nom du décalage ; elle se lit en DCV
Couplage AC | AC, alternatif, retirer, oscilloscope | l'oscilloscope retire le décalage et montre la partie alternative
Valeur efficace | Ueff, RMS, échauffement, racine de 2 | carré, puis moyenne, puis racine ; Umax / √2 pour une sinusoïde seulement
Valeur maximale | max, Umax, sommet, crête | ce que l'on voit à l'oscilloscope ; le voltmètre ACV affiche moins
TRUE RMS | voltmètre, efficace, vrai, découpage | seul voltmètre exact sur un signal non sinusoïdal (variateur, découpage)
Secteur | prise, 230 V, 50 Hz, réseau | une tension sinusoïdale de fréquence 50 Hz
` });

MOTS_MYSTERE.push({ classe: "1sti2d", chapitre: "ch05", titre: "Ch. 5 · Puissance, énergie électriques, loi d'Ohm", texte: `
Loi d'Ohm | U = R × I, résistance, proportionnelle, conducteur | U = R × I pour un conducteur ohmique
Résistance | R, ohm, Ω, résister | caractéristique du composant : matière, longueur, section ; ne dépend ni de U ni de I
Ohm | Ω, résistance, unité, R | l'unité de la résistance
Conducteur ohmique | résistance, U = R × I, proportionnelle, Ohm | la tension à ses bornes est proportionnelle à l'intensité
Puissance électrique | P = U × I, watt, W, dipôle | P = U × I pour tout dipôle
Signe de la puissance | positif, négatif, recevoir, fournir | en convention récepteur : P > 0 il reçoit, P < 0 il fournit
Effet Joule | chaleur, chauffer, R × I², échauffement | P_J = R × I² : défaut dans un câble, but dans un radiateur
Radiateur | chauffer, chaleur, Joule, résistance | l'effet Joule y est le but recherché
Chute de tension | baisser, ligne, R × I, câble | dans une ligne : R_ligne × I
Section d'un câble | mm², épaisseur, diamètre, fil | la résistance est inversement proportionnelle à la section
Haute tension | 400 kV, ligne, pylône, élevée | à puissance fixée, augmenter U diminue I, donc les pertes en I²
Ligne électrique | câble, transport, pylône, pertes | pertes R_ligne × I² et chute de tension R_ligne × I
Chaîne de distribution | 400 kV, 230 V, étages, poste | 400 kV → 90 kV → 20 kV → 230 V, un transformateur à chaque étage
Bilan de puissance | utile, absorbée, pertes, rendement | pertes = absorbée − utile ; rendement = utile / absorbée
Tétanisation | muscles, lâcher, 10 mA, contracter | 10 mA : on ne peut plus lâcher la prise
Paralysie respiratoire | respirer, 30 mA, poumons, bloquer | 30 mA : le seuil du disjoncteur différentiel
Fibrillation cardiaque | cœur, 75 mA, battre, mortel | 75 mA
Tension limite de sécurité | 50 V, 25 V, sec, humide | 50 V en local sec, 25 V en local humide
Disjoncteur magnétothermique | disjoncter, câble, surcharge, court-circuit | protège le câble ; calibre accordé à la section
Disjoncteur différentiel | disjoncter, 30 mA, personnes, aller et retour | compare l'intensité aller et retour : protège les personnes
Court-circuit | disjoncter, surintensité, fils, toucher | le magnétothermique coupe
Calibre | ampères, disjoncteur, section, 25 A | doit être inférieur à ce que la section du câble supporte
` });

MOTS_MYSTERE.push({ classe: "1sti2d", chapitre: "ch06", titre: "Ch. 6 · Cinématique", texte: `
Référentiel | point de vue, observer, repère, relatif | le point de vue depuis lequel on observe le mouvement ; il faut toujours le préciser
Trajectoire | positions, chemin, courbe, ligne | l'ensemble des positions successives d'un point ; elle dépend du référentiel
Mouvement relatif | référentiel, immobile, dépend, observateur | un objet peut être immobile dans un référentiel et en mouvement dans un autre
Translation | orientation, superposables, glisser, solide | le solide garde la même orientation ; ses points ont des trajectoires superposables
Point matériel | centre de masse, modèle, masse, solide | on remplace le solide en translation par un point placé en son centre de masse
Vitesse moyenne | v, d / Δt, m/s, distance | v = d / Δt ; de km/h en m/s on divise par 3,6
Vitesse instantanée | dérivée, tangente, instant, limite | la limite de la vitesse moyenne quand Δt tend vers zéro : pente de la tangente à x(t)
Accélération | a, m/s², Δv / Δt, augmenter | a = Δv / Δt : la vitesse gagnée chaque seconde
Dérivée | dériver, pente, tangente, t² → 2t | la vitesse est la dérivée de la position, l'accélération celle de la vitesse
Mouvement uniforme | constante, vitesse, a = 0, régulier | la vitesse ne change pas : accélération nulle, mais pas arrêt
Mouvement accéléré | a > 0, augmenter, vitesse, démarrage | la vitesse augmente : a > 0
Mouvement freiné | a < 0, diminuer, ralentir, frein | la vitesse diminue : a < 0
Uniformément varié | accélération constante, droite, chute libre, démarrage | accélération constante non nulle : v(t) est une droite
Mouvement circulaire uniforme | cercle, tourner, rond, vitesse constante | l'accélération n'est pas nulle : la direction de la vitesse change
Chronophotographie | photos, espacements, positions, intervalles | les espacements donnent le régime : constants, croissants ou décroissants
Distance de réaction | réflexe, seconde, conducteur, v × t | d_r = v × t_r : le véhicule roule encore à vitesse constante
Distance de freinage | freiner, v², décélération, carré | d_f = v² / (2a) : deux fois plus vite, quatre fois plus long
Distance d'arrêt | arrêter, somme, réaction, freinage | D = d_r + d_f
` });

MOTS_MYSTERE.push({ classe: "1sti2d", chapitre: "ch07", titre: "Ch. 7 · Forces et principe d'inertie", texte: `
Force | newton, N, vecteur, action | modélise une action mécanique ; se représente par un vecteur
Newton | N, force, unité, valeur | l'unité de la valeur d'une force
Vecteur | flèche, direction, sens, valeur | point d'application, direction, sens, valeur ; la longueur suit une échelle
Point d'application | où, appliquer, centre de gravité, contact | au centre de gravité pour le poids, à l'endroit du contact pour les autres forces
Action de contact | toucher, support, corde, frottement | l'action naît là où les deux objets se touchent
Action à distance | toucher, poids, gravité, loin | rien ne touche l'objet : au programme, seul le poids
Poids | P = m × g, gravité, newton, peser | P = m × g, appliqué au centre de gravité ; dépend du lieu
Masse | kg, kilogramme, peser, m | partout la même, contrairement au poids
Centre de gravité | G, poids, point, milieu | point d'application du poids
Réaction du support | table, normale, R, perpendiculaire | force du support, perpendiculaire à la surface d'appui
Force élastique | ressort, k, allongement, Δℓ | F = k × Δℓ
Frottement | glisser, frotter, ralentir, f | force de contact qui s'oppose au glissement ; le frottement fluide croît avec la vitesse
Résultante des forces | somme, vecteurs, bout à bout, nulle | somme vectorielle ; nulle : les vecteurs tête à queue forment une boucle fermée
Principe d'inertie | résultante nulle, Newton, immobile, uniforme | résultante nulle ⇔ immobile ou translation rectiligne uniforme
Équilibre | immobile, repos, nulle, forces | un solide immobile : la résultante des forces est nulle
Plan incliné | pente, angle, α, sin | P∥ = P sin α le long de la pente, P⊥ = P cos α perpendiculairement
Composante | projection, sin, cos, pente | le poids se décompose le long de la pente et perpendiculairement
` });
