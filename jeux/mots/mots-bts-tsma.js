/* =====================================================================
   jeux/mots/mots-bts-tsma.js — listes du jeu « Mot mystère » pour le BTS TSMA (1re et 2e année)
   Un bloc par chapitre :
     MOTS_MYSTERE.push({ classe: "bts-tsma", chapitre: "chNN", titre: "Ch. N · …", texte: `…` });
   Dans texte, une ligne par mot :   mot | interdit, interdit, … | rappel | indice ; indice
   (seul le mot est obligatoire ; une ligne qui commence par # est ignorée).
   Règle : uniquement des notions expliquées dans le cours et les exercices du chapitre.
   v2.1 (14/12/2026) : ch. 0 à 5, tirés des cours de la collection v13.
   ===================================================================== */
var MOTS_MYSTERE = window.MOTS_MYSTERE = window.MOTS_MYSTERE || [];

MOTS_MYSTERE.push({ classe: "bts-tsma", chapitre: "ch00", titre: "Ch. 0 · Outils de base", texte: `
Unité | grandeur, mètre, mesurer, découpage | une unité est un découpage : plus il est fin, plus le nombre est grand
Écriture scientifique | puissance de 10, a × 10ⁿ, entre 1 et 10, EXP | a × 10ⁿ avec 1 ≤ a < 10
Chiffres significatifs | chiffre, arrondir, précision, produit | produit ou quotient : autant que la donnée la moins précise
Préfixe | kilo, milli, cran, devant | un cran = un facteur 10 ; les préfixes s'appliquent au gramme, pas au kilogramme
Conversion | convertir, crans, unité, signe | compter les crans, puis choisir le signe
Unité composée | m², m³, carré, cube | chaque cran compte deux fois (surface) ou trois fois (volume)
Bar | pression, pascal, 10⁵, unité | 1 bar = 10⁵ Pa
Kelvin | K, température, 273, degré | T (K) = θ (°C) + 273
Tour par minute | tr/min, vitesse de rotation, 2π/60, rad/s | 1 tr/min = 2π/60 rad/s
Facteur 3,6 | km/h, m/s, vitesse, diviser | de km/h en m/s, on divise par 3,6
Proportionnalité | proportionnel, coefficient, droite, origine | quotient constant ; droite passant par l'origine
Quatrième proportionnelle | règle de trois, tableau, trois valeurs, produit en croix | elle suppose le passage par l'origine
Pente | coefficient directeur, droite, a, (y₂ − y₁)/(x₂ − x₁) | se lit sur deux points éloignés et s'écrit avec son unité
Isoler une grandeur | formule, inconnue, seule, transformer | même opération sur les deux membres de l'égalité
Trigonométrie | sinus, cosinus, tangente, triangle rectangle | sin = opposé / hypoténuse, cos = adjacent / hypoténuse, tan = opposé / adjacent
Ordre de grandeur | puissance de 10, environ, vérifier, contrôler | contrôler avant d'écrire un résultat (compétence Valider)
` });

MOTS_MYSTERE.push({ classe: "bts-tsma", chapitre: "ch01", titre: "Ch. 1 · Mesures, erreurs et incertitudes", texte: `
Erreur aléatoire | hasard, disperser, change, moyenner | change de valeur et de signe d'une mesure à l'autre ; se réduit en moyennant
Erreur systématique | décaler, toujours, même sens, répéter | décale toutes les mesures dans le même sens ; répéter ne la corrige jamais
Incertitude-type | u, s/√n, doute, racine | série : u = s / √n ; mesure unique : u = d / (2√3)
Écart-type | s, dispersion, série, étalement | décrit la dispersion d'une série
Incertitude élargie | U, k = 2, 95 %, intervalle | U = 2u : niveau de confiance d'environ 95 %
Niveau de confiance | 95 %, probabilité, k, intervalle | la probabilité que la valeur vraie soit dans l'intervalle
Résolution | d, graduation, plus petit, afficheur | mesure unique : u = d / (2√3)
Classe d'un appareil | c, calibre, pourcentage, précision | u = c × E / (100√3)
Calibre | E, gamme, multimètre, maximum | la valeur maximale mesurable sur la position choisie
Précision relative | U / x, pourcentage, rapport, divisée | U / x
Source dominante | plus grande, écraser, améliorer, incertitude | c'est sur elle seule qu'il faut agir pour améliorer la mesure
Quadrature | relatives, produit, quotient, racine | produit ou quotient : les incertitudes relatives se composent en quadrature
Valeur de référence | attendue, intervalle, comparer, appartenir | conclure : dire si la référence appartient à l'intervalle
` });

MOTS_MYSTERE.push({ classe: "bts-tsma", chapitre: "ch02", titre: "Ch. 2 · Énergie, puissance, rendement", texte: `
Énergie | joule, J, E, kWh | E = P × t
Puissance | watt, W, P, E / t | P = E / t
Kilowattheure | kWh, 3,6 MJ, facture, énergie | 1 kWh = 3,6 MJ
Cheval-vapeur | ch, 736, moteur, puissance | 1 ch = 736 W
Couple | C, N·m, rotation, P = C ω | P = C ω en rotation
Vitesse angulaire | ω, rad/s, 2πN/60, tourner | ω = 2π N / 60 : passage obligé de tout calcul de rotation
Puissance hydraulique | p × Qv, pression, débit, vérin | P = p × Q_v
Puissance mécanique | F × v, force, vitesse, translation | P = F v en translation
Chaîne d'énergie | convertisseur, étages, entrée, sortie | les rendements en série se multiplient
Rendement | η, utile, absorbée, inférieur à 1 | η = P_utile / P_absorbée ; ce qui manque part en chaleur
Puissance utile | Pu, sortie, recherchée, usage | ce que le convertisseur fournit pour l'usage voulu
Puissance absorbée | Pa, entrée, reçue, consommée | ce que le convertisseur reçoit ; η = P_u / P_a
Consommation spécifique | g/kWh, carburant, masse, moteur | masse de carburant par unité d'énergie mécanique : le vrai indicateur d'un moteur
Gazole | diesel, carburant, 36 MJ, litre | 1 L de gazole ≈ 36 MJ
` });

MOTS_MYSTERE.push({ classe: "bts-tsma", chapitre: "ch03", titre: "Ch. 3 · Statique des fluides", texte: `
Pression | pascal, force, surface, bar | p = F / S : une force répartie
Pascal | Pa, unité, newton, mètre carré | 1 bar = 10⁵ Pa = 0,1 MPa
Bar | pression, 10⁵, manomètre, unité | on lit en bar, on calcule en pascals
Section d'un piston | S, πD²/4, diamètre, surface | S = π D² / 4
Principe fondamental de l'hydrostatique | PFH, ρgh, profondeur, repos | Δp = ρ g h : ni la forme ni le volume n'interviennent
Masse volumique | ρ, kg/m³, rho, densité | intervient dans Δp = ρ g h
Pression relative | manomètre, atmosphérique, effective, zéro | se compte à partir de la pression atmosphérique
Pression absolue | vide, gaz, atmosphérique, zéro | se compte à partir du vide ; les gaz se calculent en absolu
Pression atmosphérique | air, absolue, relative, 1013 | p_abs = p_atm + p_rel
Manomètre | pression, aiguille, afficher, relative | il affiche la pression relative
Théorème de Pascal | transmettre, intégralement, F₁/S₁, fluide | F₂ = F₁ × S₂ / S₁ : on multiplie la force, on divise la course
Vérin | piston, tige, hydraulique, pousser | sa force vaut p × S
Fluide incompressible | volume, constant, liquide, huile | le PFH et le théorème de Pascal le supposent
` });

MOTS_MYSTERE.push({ classe: "bts-tsma", chapitre: "ch04", titre: "Ch. 4 · Dynamique des fluides", texte: `
Débit volumique | Qv, volume, temps, m³/s | Q_v = V / t = S × v ; L/min ÷ 60 000 → m³/s
Débit massique | Qm, masse, kg/s, ρ | Q_m = ρ × Q_v
Équation de continuité | débit, constant, S₁v₁, section | S₁ v₁ = S₂ v₂ : le fluide accélère dans les rétrécissements
Rétrécissement | étroit, diamètre, section, accélérer | diviser le diamètre par deux multiplie la vitesse par quatre
Écoulement permanent | constant, temps, régime, stable | rien ne change au cours du temps en chaque point ; condition de la continuité et de Bernoulli
Fluide parfait | viscosité, frottement, idéal, Bernoulli | sans viscosité
Théorème de Bernoulli | p + ½ρv² + ρgz, conserver, ligne de courant, constante | se conserve pour un fluide parfait en écoulement permanent
Effet Venturi | vitesse, pression, diminuer, débitmètre | là où la vitesse augmente, la pression statique diminue
Vidange | réservoir, √(2gh), orifice, vider | v = √(2gh), indépendante du liquide
Pompe | Δp, ajouter, circuit, hydraulique | en circuit réel, elle ajoute Δp_pompe
Pertes de charge | perdre, conduite, Δp, frottements | les conduites retirent Δp_pertes
` });

MOTS_MYSTERE.push({ classe: "bts-tsma", chapitre: "ch05", titre: "Ch. 5 · Viscosité et pertes de charge", texte: `
Viscosité dynamique | η, Pa·s, glissement, couches | résistance au glissement des couches les unes sur les autres
Viscosité cinématique | ν, η/ρ, m²/s, ISO VG | ν = η / ρ ; ISO VG 46 : 46 mm²/s à 40 °C
Température | chaud, froid, degré, huile | la viscosité s'effondre quand elle monte : facteur 90 entre 0 et 100 °C
Écoulement laminaire | filets, Re < 2000, parabolique, glisser | les filets glissent sans se mélanger ; profil parabolique
Écoulement turbulent | tourbillons, chaotique, Re > 3000, aplati | profil de vitesse aplati
Nombre de Reynolds | Re, ρvD/η, régime, sans unité | laminaire si Re < 2000, turbulent si Re > 3000
Perte de charge | chute de pression, Δp, chaleur, circuit | chute de pression entre deux points, dissipée en chaleur, jamais récupérée
Pertes régulières | longueur, droite, conduite, tuyau | sur les longueurs droites
Pertes singulières | coude, raccord, accident, vanne | à chaque accident du circuit ; sur un engin, elles dominent souvent
Loi de Poiseuille | Qv, D⁴, laminaire, 128 | Q_v = π Δp D⁴ / (128 η L), en laminaire uniquement
Diamètre | D, D⁴, levier, tuyau | doubler le diamètre multiplie le débit par 16
Huile hydraulique | ISO VG, viscosité, engin, circuit | sa viscosité chute d'un facteur 90 entre 0 et 100 °C
` });
