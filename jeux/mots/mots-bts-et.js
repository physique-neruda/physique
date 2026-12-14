/* =====================================================================
   jeux/mots/mots-bts-et.js — listes du jeu « Mot mystère » pour le BTS ET (1re année, scolaires et apprentis)
   Un bloc par chapitre :
     MOTS_MYSTERE.push({ classe: "bts-et", chapitre: "c01", titre: "Cours 1 · …", texte: `…` });
   Dans texte, une ligne par mot :   mot | interdit, interdit, … | rappel | indice ; indice
   (seul le mot est obligatoire ; une ligne qui commence par # est ignorée).
   Règle : uniquement des notions expliquées dans le cours et les exercices du chapitre.
   v2.1 (14/12/2026) : ch. 0, Cours 1 à 5, TP 1 à 5, tirés de la collection (v28 ; Cours 2 à 5 en v27).
   Les TP sont communs aux scolaires et aux apprentis.
   ===================================================================== */
var MOTS_MYSTERE = window.MOTS_MYSTERE = window.MOTS_MYSTERE || [];

MOTS_MYSTERE.push({ classe: "bts-et", chapitre: "c00", titre: "Ch. 0 · Outils de base", texte: `
Unité | grandeur, mètre, mesurer, découpage | une unité est un découpage : plus il est fin, plus le nombre est grand
Écriture scientifique | puissance de 10, a × 10ⁿ, entre 1 et 10, EXP | a × 10ⁿ avec 1 ≤ a < 10
Chiffres significatifs | chiffre, arrondir, précision, produit | produit ou quotient : autant que la donnée la moins précise
Préfixe | kilo, milli, cran, devant | un cran = un facteur 10 ; les préfixes s'appliquent au gramme, pas au kilogramme
Conversion | convertir, crans, unité, signe | compter les crans, puis choisir le signe
Unité composée | m², m³, carré, cube | chaque cran compte deux fois (surface) ou trois fois (volume)
Kelvin | K, température, 273, degré | T (K) = θ (°C) + 273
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

MOTS_MYSTERE.push({ classe: "bts-et", chapitre: "c01", titre: "Cours 1 · Énergie interne et transferts thermiques", texte: `
Kelvin | K, température absolue, 273, zéro absolu | T (K) = θ (°C) + 273 ; un écart est le même dans les deux échelles
Zéro absolu | −273 °C, agitation, limite, kelvin | l'arrêt de l'agitation microscopique, inatteignable
Énergie interne | U, microscopique, agitation, stocker | la somme des énergies des constituants microscopiques
Pt100 | sonde, platine, linéaire, capteur | capteur de température linéaire et précis
Thermocouple | capteur, hautes températures, soudure, deux métaux | pour les hautes températures
CTN | thermistance, seuil, capteur, résistance | pour détecter des seuils
Capacité thermique massique | c, J/(kg·K), échauffer, Q = mcΔθ | l'énergie pour élever de 1 degré la température de 1 kg
Chaleur latente | L, changement d'état, Q = mL, température constante | changer d'état coûte Q = m L, à température constante
Conduction | matière, contact, solide, transmettre | transfert dans la matière
Convection | fluide, déplacement, courant d'air, chaud | transfert par déplacement d'un fluide
Rayonnement | sans support, vide, Stefan, infrarouge | P = ε σ S T⁴, en kelvins obligatoirement
Flux thermique | Φ, watts, paroi, puissance | Φ = λ S Δθ / e = Δθ / R_th
Conductivité thermique | λ, lambda, matériau, isolant | intervient dans Φ = λ S Δθ / e
Résistance thermique | R_th, couches, série, isolant | les couches s'ajoutent en série comme des résistances
Émissivité | ε, surface, 0 et 1, Stefan | entre 0 et 1 selon l'état de surface
Caméra thermique | infrarouge, image, rayonnement, température | mesure le rayonnement des surfaces
Rendement | η, Wu / Wa, pertes, chaleur | W_a = W_u + W_p ; les pertes sont de la chaleur à évacuer
` });

MOTS_MYSTERE.push({ classe: "bts-et", chapitre: "c02", titre: "Cours 2 · Électromagnétisme", texte: `
Champ magnétique | B, tesla, vecteur, aimant | un vecteur, en teslas, décrit par des lignes de champ
Tesla | T, champ, unité, B | l'unité du champ magnétique
Lignes de champ | courbes, croiser, aimant, limaille | elles ne se croisent jamais
Solénoïde | bobine, spires, B = μ₀ n I, uniforme | à l'intérieur, champ uniforme B = μ₀ n I
Règle de la main droite | doigts, pouce, sens, courant | doigts dans le sens du courant, pouce dans le sens du champ
Induction | induit, variation, f.é.m., bobine | une tension apparaît dès que le champ qui traverse la bobine varie
Force électromotrice induite | f.é.m., tension, variation, spires | d'autant plus grande que la variation est rapide, les spires nombreuses
Courant induit | circuit fermé, induction, variation, bobine | circule si le circuit est fermé
Loi de Lenz | s'opposer, induit, conservation, cause | le champ induit s'oppose au changement qui l'a créé
Force de Laplace | F = B I ℓ sin α, conducteur, champ, moteur | conversion électrique → mécanique
Ferromagnétique | fer, nickel, cobalt, aimant | canalise et renforce le champ ; il sature
Saturation | maximum, fer, limite, plus | le fer ne renforce plus le champ au-delà
Champ rémanent | rester, aimantation, fer dur, aimant | ce qui reste dans le fer quand le courant est coupé
Courants de Foucault | tôles, pertes, feuilleté, induits | une des deux pertes du fer, avec l'hystérésis
Hystérésis | cycle, pertes, fer, aimantation | une des deux pertes du fer
Champ électrique | E, V/m, E = U/d, plaques | entre deux plaques : E = U / d
Rigidité diélectrique | claquage, isolant, champ disruptif, arc | le champ au-delà duquel un isolant cesse d'isoler
Arc électrique | étincelle, ouverture, claquage, interrupteur | apparaît à l'ouverture d'un circuit
` });

MOTS_MYSTERE.push({ classe: "bts-et", chapitre: "c03", titre: "Cours 3 · Les combustions", texte: `
Combustion | brûler, feu, combustible, comburant | réaction chimique entre un combustible et un comburant, qui libère de l'énergie
Combustible | brûler, carburant, gaz, bois | ce qui brûle
Comburant | dioxygène, air, O₂, oxygène | presque toujours le dioxygène de l'air
Triangle du feu | combustible, comburant, énergie d'activation, éteindre | en retirer un côté éteint le feu
Équation de combustion | équilibrer, CH₄, réactifs, produits | équilibrer dans l'ordre C, puis H, puis O
Combustion complète | CO₂, H₂O, assez, dioxygène | produits : CO₂ et H₂O
Combustion incomplète | CO, suie, manque, dioxygène | il se forme du monoxyde de carbone, et parfois de la suie
Monoxyde de carbone | CO, toxique, inodore, incomplète | gaz toxique et inodore
Mole | 6,02 × 10²³, paquet, n, quantité | n = m / M
Masse molaire | M, g/mol, C = 12, atomes | la masse d'une mole
Volume molaire | Vm, 24 L/mol, gaz, n | V = n × Vm
Pouvoir calorifique | PCI, MJ/kg, énergie, combustible | énergie libérée par la combustion complète de 1 kg ; E = m × PCI
Limites d'explosivité | LIE, LSE, mélange, explosion | un gaz n'explose qu'entre la LIE et la LSE
Feu électrique | couper, CO₂, extincteur, eau | d'abord couper le courant, puis l'extincteur CO₂
` });

MOTS_MYSTERE.push({ classe: "bts-et", chapitre: "c04", titre: "Cours 4 · Statique des fluides", texte: `
Masse volumique | ρ, kg/m³, m/V, rho | ρ = m / V
Pression | pascal, F/S, force, surface | p = F / S ; 1 bar = 10⁵ Pa
Bar | 10⁵, pascal, pression, 10 m d'eau | 10 m d'eau ≈ 1 bar
Pression relative | manomètre, atmosphérique, absolue, zéro | ce qu'affiche un manomètre
Pression absolue | vide, atmosphérique, relative, zéro | p_abs = p_atm + p_rel
Statique des fluides | Δp = ρgh, profondeur, hauteur, repos | Δp = ρ g h : seule la hauteur compte
Paradoxe hydrostatique | forme, récipient, hauteur, même pression | la pression au fond ne dépend pas de la forme du récipient
Vases communicants | relier, même niveau, récipients, tuyau | le liquide s'y établit au même niveau
Capteur de niveau | hauteur, h = Δp/(ρg), cuve, mesure | h = Δp / (ρ g)
Poussée d'Archimède | flotter, immergé, F_A, fluide | F_A = ρ_fluide × V_immergé × g
Débit volumique | Qv, S × v, volume, temps | Q_v = S v
Puissance hydraulique | Δp × Qv, pompe, watts, débit | P_hyd = Δp × Q_v ; puissance à l'arbre = P_hyd / η
` });

MOTS_MYSTERE.push({ classe: "bts-et", chapitre: "c05", titre: "Cours 5 · Mécanique en translation", texte: `
Vitesse | v, m/s, Δx/Δt, rapide | v = Δx / Δt
Accélération | a, m/s², Δv/Δt, démarrage | a = Δv / Δt
Uniformément accéléré | démarrage, accélération constante, ½at², v = at | v = a t et x = ½ a t²
Vitesse angulaire | ω, rad/s, 2πn/60, tourner | ω = 2π n / 60
Rayon | R, v = Rω, roue, tambour | v = R ω : de la rotation à la translation
Principe fondamental de la dynamique | PFD, ΣF = m a, somme, forces | ΣF = m a ; en croisière, les forces se compensent
Pente | α, sin, pourcentage, incliné | composante m g sin α ; pente de p % : sin α ≈ p / 100
Travail | W, joule, F × d, force | W = F d
Énergie cinétique | Ec, ½mv², vitesse, mouvement | Ec = ½ m v²
Énergie potentielle | Ep, mgh, hauteur, altitude | Ep = m g h
Énergie mécanique | Em, Ec + Ep, conservation, frottement | sans frottement, elle se conserve
Puissance mécanique | P = F v, force, vitesse, watts | puissance électrique = puissance mécanique / rendement
` });

MOTS_MYSTERE.push({ classe: "bts-et", chapitre: "tp01", titre: "TP 1 · Notions fondamentales d'électricité", texte: `
Courant électrique | I, ampère, porteurs de charge, déplacement | I = Q / t : la charge qui traverse une section par seconde
Potentiel | V, niveau électrique, masse, point | chaque point a un potentiel, repéré par rapport à la masse
Tension | U, volt, deux points, différence | U_AB = V_A − V_B
Masse | référence, 0 V, potentiel, borne noire | le point de référence des potentiels
Relation de Chasles | U_AC, somme, addition, tensions | U_AC = U_AB + U_BC
Ampèremètre | ampère, série, intensité, mesurer | en série
Voltmètre | volt, dérivation, tension, mesurer | en dérivation
Convention récepteur | opposées, flèches, U et I, reçoit | en convention récepteur, P = U I > 0 : le dipôle reçoit
Loi des nœuds | nœud, entre, ressort, somme | ce qui entre ressort
Loi des mailles | maille, ΣU = 0, tour, somme | sur un tour complet, Σ U = 0
Résistance équivalente | Req, série, parallèle, associer | série : R₁ + R₂ ; parallèle : 1/Req = 1/R₁ + 1/R₂
Diviseur de tension | U₂ = U R₂/(R₁+R₂), deux résistances, série, partager | U₂ = U × R₂ / (R₁ + R₂)
Rhéostat | résistance réglable, deux bornes, courant, curseur | câblé sur deux bornes, il règle un courant
Potentiomètre | trois bornes, curseur, diviseur, tension réglable | câblé sur trois bornes, il règle une tension
Résistivité | ρ, Ω·m, matériau, R = ρℓ/S | R = ρ ℓ / S
Loi d'Ohm | U = R I, résistance, conducteur ohmique, proportionnel | pour un conducteur ohmique
Puissance électrique | P = U I, watts, débit, énergie | W = P × t pour une puissance constante
TRMS | true RMS, efficace, vraie, forme d'onde | mesure la vraie valeur efficace quelle que soit la forme
` });

MOTS_MYSTERE.push({ classe: "bts-et", chapitre: "tp02", titre: "TP 2 · Dipôles passifs et actifs", texte: `
Caractéristique | courbe, I(U), dipôle, tracer | courbe du courant en fonction de la tension ; ne dépend que du dipôle
Dipôle passif | origine, recevoir, caractéristique, résistance | sa caractéristique passe par l'origine
Dipôle actif | source, générateur, origine, pile | sa caractéristique ne passe pas par l'origine
Dipôle ohmique | droite, origine, U = R I, résistance | caractéristique rectiligne passant par l'origine
Puissance admissible | maximum, chauffer, résistance, watts | à vérifier pour un dipôle ohmique
Diode | sens, passante, bloquée, non linéaire | passive mais non linéaire
Varistance | surtension, VDR, non linéaire, protéger | passive non linéaire : sa résistance dépend du point de fonctionnement
Condensateur | C, farad, q = C u, armatures | i = C du/dt ; en continu établi, il se comporte comme un interrupteur ouvert
Capacité | C, farad, F, q = C u | en farads
Bobine | L, henry, inductance, spires | u = L di/dt ; en continu établi, elle se comporte comme un fil
Inductance | L, henry, H, bobine | u = L di/dt ; énergie stockée ½ L i²
Modèle de Thévenin | E, r, série, source réelle | U = E − r I
Force électromotrice | E, tension à vide, f.é.m., source | la tension à vide d'une source réelle
Résistance interne | r, pente, source, chute | la pente de U = E − r I
Point de fonctionnement | intersection, caractéristiques, courbes, croisement | l'intersection des caractéristiques de la source et de la charge
` });

MOTS_MYSTERE.push({ classe: "bts-et", chapitre: "tp03", titre: "TP 3 · Régime sinusoïdal monophasé", texte: `
Tension sinusoïdale | sinus, Umax sin(ωt), alternatif, courbe | u(t) = Umax sin(ω t)
Pulsation | ω, rad/s, 2πf, oméga | ω = 2π f
Période | T, durée, motif, seconde | f = 1 / T
Valeur efficace | U, Umax/√2, échauffement, RMS | Umax / √2 en sinusoïdal uniquement
Déphasage | φ, décalage, 360 × Δt/T, avance | φ = 360° × Δt / T ; son signe dit qui est en avance
Vecteur de Fresnel | flèche, valeur efficace, angle, référence | longueur = valeur efficace, angle = déphasage
Impédance | Z, U/I, ohms, généralise | Z = U / I : généralise la résistance
Impédance d'une bobine | Lω, +90°, L, oméga | Z_L = L ω, tension en avance de 90°
Impédance d'un condensateur | 1/(Cω), −90°, C, oméga | Z_C = 1 / (C ω), tension en retard de 90°
Puissance active | P, watts, UI cos φ, consommée | P = U I cos φ
Puissance réactive | Q, var, UI sin φ, bobine | Q = U I sin φ
Puissance apparente | S, VA, U × I, voltampère | S = U I ; S² = P² + Q²
Facteur de puissance | cos φ, P/S, relever, k | la part de la puissance transportée réellement utilisée
Théorème de Boucherot | additionner, P et Q, jamais S, bilan | on additionne les P et les Q, jamais les S ni les I
Relèvement du facteur de puissance | condensateur, Q_C, tan φ, compenser | Q_C = P (tan φ − tan φ′), puis C = Q_C / (U² ω)
` });

MOTS_MYSTERE.push({ classe: "bts-et", chapitre: "tp04", titre: "TP 4 · Le triphasé", texte: `
Réseau triphasé | phases, 230/400 V, 120°, trois | trois tensions décalées de 120°
Tension simple | V, phase-neutre, 230 V, neutre | entre une phase et le neutre
Tension composée | U, entre phases, 400 V, √3 | U = V √3
Neutre | fil, retour, N, équilibré | récepteur équilibré : aucun courant dans le neutre
Couplage étoile | Y, V, I = J, neutre | chaque élément sous V, I = J
Couplage triangle | Δ, U, J√3, barrettes | chaque élément sous U, I = J √3
Plaque signalétique | lire, moteur, tensions, inscriptions | la plus petite tension est celle d'un enroulement
Barrettes | plaque à bornes, couplage, U1, W2 | se posent hors tension pour choisir le couplage
Récepteur équilibré | identiques, trois, neutre, même | les trois éléments sont identiques
Puissance active en triphasé | √3 U I cos φ, P, watts, trois | P = √3 U I cos φ
Méthode des deux wattmètres | P₁ + P₂, puissance, mesure, appareils | P = P₁ + P₂
` });

MOTS_MYSTERE.push({ classe: "bts-et", chapitre: "tp05", titre: "TP 5 · Les transformateurs", texte: `
Transformateur | enroulements, primaire, secondaire, alternatif | deux enroulements sur un circuit magnétique feuilleté ; alternatif uniquement
Circuit magnétique feuilleté | tôles, fer, feuilles, Foucault | limite les courants de Foucault
Isolation galvanique | isoler, séparer, pas de contact, sécurité | le primaire et le secondaire ne sont pas reliés électriquement
Rapport de transformation | m, N₂/N₁, U₂/U₁, spires | m = N₂ / N₁ = U₂ / U₁ = I₁ / I₂
Transformateur parfait | idéal, sans pertes, S₁ = S₂, m | S₁ = S₂
Primaire | entrée, réseau, N₁, enroulement | l'enroulement relié à la source
Secondaire | sortie, charge, N₂, enroulement | l'enroulement relié à la charge
Puissance apparente nominale | Sn, VA, plaque, I₂n | I₂n = Sn / U₂₀
Pertes fer | constantes, vide, circuit magnétique | constantes ; mesurées par l'essai à vide
Pertes cuivre | P_J, Joule, R_s I₂², enroulements | mesurées par l'essai en court-circuit
Essai à vide | P₁₀, pertes fer, m, secondaire ouvert | donne P_fer et m
Essai en court-circuit | tension réduite, P_J, R_s, Z_s | sous tension réduite : donne P_J, R_s, Z_s, X_s
Chute de tension | ΔU₂, Kapp, charge, baisse | ΔU₂ ≈ R_s I₂ cos φ₂ + X_s I₂ sin φ₂
Rendement | η, P₂, pertes, maximal | η = P₂ / (P₂ + P_fer + P_J), maximal quand P_J = P_fer
` });
