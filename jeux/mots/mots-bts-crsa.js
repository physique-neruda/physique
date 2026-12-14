/* =====================================================================
   jeux/mots/mots-bts-crsa.js — listes du jeu « Mot mystère » pour le BTS CRSA (1re et 2e année)
   Un bloc par chapitre :
     MOTS_MYSTERE.push({ classe: "bts-crsa", chapitre: "chNN", titre: "Ch. N · …", texte: `…` });
   Dans texte, une ligne par mot :   mot | interdit, interdit, … | rappel | indice ; indice
   (seul le mot est obligatoire ; une ligne qui commence par # est ignorée).
   Règle : uniquement des notions expliquées dans le cours et les exercices du chapitre.
   v2.1 (14/12/2026) : ch. 0 à 6, tirés des cours de la collection v28.
   ===================================================================== */
var MOTS_MYSTERE = window.MOTS_MYSTERE = window.MOTS_MYSTERE || [];

MOTS_MYSTERE.push({ classe: "bts-crsa", chapitre: "ch00", titre: "Ch. 0 · Outils de base", texte: `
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
Ordonnée à l'origine | b, droite, axe, zéro | la valeur de y quand x = 0
Isoler une grandeur | formule, inconnue, seule, transformer | même opération sur les deux membres de l'égalité
Trigonométrie | sinus, cosinus, tangente, triangle rectangle | sin = opposé / hypoténuse, cos = adjacent / hypoténuse, tan = opposé / adjacent
Écart relatif | différence, pourcentage, comparer, prévision | sous 5 %, la mesure et la prévision sont compatibles
Ordre de grandeur | puissance de 10, environ, vérifier, contrôler | contrôler avant d'écrire un résultat (compétence Valider)
` });

MOTS_MYSTERE.push({ classe: "bts-crsa", chapitre: "ch01", titre: "Ch. 1 · Énergie, puissance, rendement", texte: `
Énergie | joule, J, E, quantité | la quantité totale transférée, en joules
Puissance | watt, W, P, débit | l'énergie transférée par unité de temps, en watts
Kilowattheure | kWh, facture, 3,6 MJ, énergie | 1 kWh = 3,6 MJ : une énergie, pas une puissance
Conservation de l'énergie | conserver, Pa = Pu + Pp, créer, disparaître | P_a = P_u + P_p
Puissance absorbée | Pa, entrée, reçue, absorber | ce que la machine reçoit
Puissance utile | Pu, sortie, recherchée, usage | ce que la machine fournit pour l'usage voulu
Pertes | perdre, chaleur, Pp, thermique | de l'énergie réelle, transférée en chaleur
Chaîne d'énergie | alimenter, distribuer, convertir, transmettre | alimenter, distribuer, convertir, transmettre
Rendement | η, Pu / Pa, sans unité, inférieur à 1 | η = P_u / P_a, toujours < 1
Rendement global | multiplier, chaîne, produit, maillon | les rendements se multiplient : inférieur au plus faible
Efficacité | e, COP, dépasser 1, pompe à chaleur | e = P_utile / P_fournie : peut dépasser 1, l'environnement fournit le reste gratuitement
Ressources énergétiques | fossile, renouvelable, pétrole, soleil | les sources d'énergie primaire
` });

MOTS_MYSTERE.push({ classe: "bts-crsa", chapitre: "ch02", titre: "Ch. 2 · Conversion et stockage de l'énergie", texte: `
Alternateur | tourner, produire, turbine, électricité | toute chaîne de production se termine par une turbine puis lui
Turbine | tourner, pales, vapeur, eau | entraîne l'alternateur
Photovoltaïque | panneau, soleil, cellule, solaire | produit directement de l'électricité, sans alternateur
Convertisseur statique | électronique, redresseur, onduleur, hacheur | redresseur, onduleur, hacheur, gradateur
Redresseur | AC → DC, continu, diode, redresser | transforme l'alternatif en continu
Onduleur | DC → AC, alternatif, onduler, batterie | transforme le continu en alternatif
Hacheur | DC → DC, hacher, continu, réglable | continu vers continu
Gradateur | AC → AC, alternatif, régler, graduer | alternatif vers alternatif
Transformateur | tension, élever, abaisser, bobines | ne change pas la nature du courant : ce n'est pas un convertisseur statique
Variateur de vitesse | moteur, régler, redresseur, onduleur | redresseur puis onduleur
Stockage d'énergie | stocker, batterie, réserve, convertir | on ne stocke pas l'électricité : on la convertit (chimique, mécanique…)
Batterie | accumulateur, chimique, charger, Ah | stockage chimique
Ampère-heure | Ah, charge, batterie, Q | une charge, pas une énergie : E = U × Q
Rendement d'un cycle | charge, décharge, stockage, deux fois | sur un cycle, les pertes comptent deux fois
Supercondensateur | condensateur, pic, puissance, électrostatique | stockage électrostatique, pour un pic de puissance
` });

MOTS_MYSTERE.push({ classe: "bts-crsa", chapitre: "ch03", titre: "Ch. 3 · Énergie thermique", texte: `
Capacité thermique massique | c, 4185, J/(kg·K), chauffer | Q = m c Δθ ; c_eau = 4185 J/(kg·K)
Chaleur latente | L, changement d'état, Q = mL, fondre | Q = m L pendant un changement d'état, à température constante
Changement d'état | fusion, vaporisation, solide, liquide | la température ne bouge pas pendant le changement
Fusion | fondre, glace, solide, liquide | vaporiser coûte sept fois plus que fondre
Vaporisation | vapeur, bouillir, liquide, gaz | passage de liquide à gaz : sept fois plus coûteux que la fusion
Calorimètre | Dewar, isolé, ΣQ = 0, mesurer | dans un calorimètre, la somme des chaleurs échangées est nulle
Diagramme de phases | pression, température, courbe, états | sur une courbe, deux états coexistent
Conduction | matière, solide, contact, transmettre | transfert dans la matière, sans déplacement de matière
Convection | fluide, déplacer, courant, chaud | transfert par un fluide qui se déplace
Rayonnement | lumière, vide, soleil, infrarouge | sans support : traverse le vide
Flux thermique | φ, watts, puissance, paroi | φ = S Δθ / R : une puissance
Résistance thermique | R, isolant, couches, m²·K/W | les résistances des couches s'additionnent
Écart de température | Δθ, kelvin, degré, différence | autant en K qu'en °C
Pompe à chaleur | chauffer, PAC, efficacité, extérieur | même machine que le réfrigérateur : e_chaud = e_froid + 1
Machine frigorifique | froid, réfrigérateur, refroidir, frigo | P_chaud = P_élec + P_froid
SCOP | efficacité, saison, moyenne, pompe à chaleur | l'efficacité moyenne sur la saison
` });

MOTS_MYSTERE.push({ classe: "bts-crsa", chapitre: "ch04", titre: "Ch. 4 · Mécanique du solide", texte: `
Bilan des forces | inventaire, liste, corps, inventaire | toujours commencer par lui : une force est exercée par un corps identifiable
Principe fondamental de la dynamique | PFD, ΣF = m a, accélération, somme | la somme des forces impose l'accélération, pas la vitesse
Principe d'inertie | immobile, vitesse constante, ΣF = 0, nulle | immobile ou à vitesse constante : somme des forces nulle
Plan incliné | pente, angle, α, sin | P∥ = P sin α
Vitesse angulaire | ω, rad/s, tourner, N × 2π/60 | l'angle balayé chaque seconde ; v = r ω
Accélération angulaire | ω point, rad/s², Δω/Δt, décélération | la vitesse angulaire gagnée chaque seconde
Moment d'une force | M = F × d, N·m, bras de levier, tourner | une force dont la droite d'action passe par l'axe a un moment nul
Bras de levier | d, distance, axe, perpendiculaire | distance de l'axe à la droite d'action
Moment d'inertie | J, rotation, masse, axe | ΣM = J ω̇ ; J dépend de la masse et de sa distance à l'axe
Travail d'une force | W, joule, F d cos θ, moteur | positif si moteur, négatif si résistant, nul si perpendiculaire
Couple | C, N·m, moteur, rotation | P = C ω en rotation
Énergie cinétique | ½mv², vitesse, Ec, mouvement | varie comme v² : doubler la vitesse quadruple la distance d'arrêt
Théorème de l'énergie cinétique | Ec2 − Ec1, ΣW, variation, travail | ΔEc = ΣW : ignore la durée et la forme du trajet
Énergie mécanique | Em, Ec + Ep, conservation, frottement | se conserve sans frottement
Énergie potentielle | Ep, mgz, hauteur, altitude | Ep = m g z ; Em = Ec + Ep
` });

/* Ch. 5 — tiré du cours v27/v28 */
MOTS_MYSTERE.push({ classe: "bts-crsa", chapitre: "ch05", titre: "Ch. 5 · Statique et dynamique des fluides", texte: `
Fluide incompressible | masse volumique, constante, liquide, compresser | ρ reste constante quelle que soit la pression : les liquides, pas les gaz
Air comprimé | gaz, pneumatique, compresseur, incompressible | un gaz : les relations du chapitre ne s'y appliquent pas
Pression | pascal, force, surface, bar | p = F / S : une force répartie sur une surface
Pascal | Pa, unité, pression, newton | 1 Pa = 1 N réparti sur 1 m² ; une très petite unité
Bar | pression, pascal, 100 000, unité | 1 bar = 10⁵ Pa ≈ 10 m d'eau ; convertir avant tout calcul
Pression absolue | vide, relative, atmosphérique, zéro | comptée à partir du vide : p_abs = p_atm + p_rel
Pression relative | absolue, atmosphérique, manomètre, zéro | comptée à partir de la pression atmosphérique, nulle à l'air libre
Pression atmosphérique | air, absolue, relative, 1013 | ≈ 1,013 × 10⁵ Pa ; la référence de la pression relative
Principe fondamental de l'hydrostatique | profondeur, hauteur, ρgh, repos | p_B − p_A = ρ g h ; seule compte la hauteur, ni la forme ni le volume
Tube piézométrique | tuyau, vertical, hauteur, manomètre | l'eau y monte d'une hauteur h : p_rel = ρ g h sur l'axe de la conduite
Théorème de Pascal | transmettre, intégralement, liquide, piston | une augmentation de pression se transmet à tout le liquide au repos
Presse hydraulique | piston, surface, force, Pascal | F₁ / S₁ = F₂ / S₂ : les forces dans le rapport des surfaces
Cric hydraulique | voiture, soulever, piston, Pascal | petit effort sur le petit piston, grande force sur le grand
Vérin | piston, pousser, hydraulique, tige | sa force vaut p × S ; 63 mm sous 120 bar : 37 kN
Débit volumique | volume, temps, Qv, m³/s | Q_v = S × v, en m³/s
Débit massique | masse, Qm, kg/s, masse volumique | Q_m = ρ × Q_v, en kg/s
Vitesse moyenne | v, section, débit, mètre par seconde | v = Q_v / S dans une section
Section | surface, diamètre, conduite, πd² | S = π d² / 4 : diamètre ÷ 2, section ÷ 4
Équation de continuité | débit, conserver, S₁v₁, rétrécissement | S₁ v₁ = S₂ v₂ : section plus petite, vitesse plus grande
Fluide parfait | frottement, idéal, Bernoulli, perte | s'écoule sans aucun frottement
Écoulement permanent | temps, constant, changer, stabilisé | en chaque point, rien ne change au cours du temps
Théorème de Bernoulli | énergie, vitesse, altitude, constante | ½ρv² + ρgz + p reste constante pour un fluide parfait incompressible
Énergie cinétique | vitesse, ½mv², mouvement, masse | le terme ½ρv² de Bernoulli, par mètre cube
Énergie de position | altitude, hauteur, mgz, z | le terme ρgz de Bernoulli, par mètre cube
Vidange | bac, vider, orifice, écoulement | v = √(2gh) : ne dépend pas de la masse volumique ; le débit diminue
Pertes de charge | frottement, énergie, conduite, chapitre 6 | dans un fluide réel la somme de Bernoulli diminue le long de l'écoulement
` });

MOTS_MYSTERE.push({ classe: "bts-crsa", chapitre: "ch06", titre: "Ch. 6 · Viscosité et pertes de charge", texte: `
Viscosité | μ, ν, résistance, épais | mesure la résistance du fluide à l'écoulement ; dépend fortement de la température
Viscosité cinématique | ν, μ / ρ, m²/s, nu | ν = μ / ρ, en m²/s
Nombre de Reynolds | Re, v d / ν, sans unité, régime | Re = v d / ν
Écoulement laminaire | Re < 2000, couches, lent, régulier | λ = 64 / Re
Écoulement turbulent | Re > 4000, tourbillons, désordre, rapide | les pertes suivent le carré du débit
Bernoulli corrigé | pertes, Δp, arrivée, théorème | le terme de pertes, toujours positif, se place du côté de l'arrivée
Pertes de charge régulières | longueur, λ, L/D, conduite | Δp = λ (L/D) ½ ρ v²
Pertes de charge singulières | coude, vanne, K, rétrécissement | Δp = (ΣK) ½ ρ v² ; les K s'additionnent
Coefficient de perte de charge | λ, lambda, régime, Reynolds | λ = 64 / Re en laminaire
Diamètre | D, conduite, section, levier | en laminaire, Δp ∝ 1 / D⁴ : le levier le plus efficace
Pompe | pomper, Δp, débit, moteur | fournit dénivelé, pertes et pression ; P_hyd = Δp × Q_v
Puissance hydraulique | P_hyd, Δp × Qv, watts, pompe | P_hyd = Δp × Q_v, puis diviser par le rendement
Vanne | robinet, régler, débit, fermer | régler un débit à la vanne dissipe volontairement de la puissance
` });
