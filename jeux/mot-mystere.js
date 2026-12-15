/* =====================================================================
   jeux/mot-mystere.js — moteur du jeu « Mot mystère » (v2, 14/12/2026)
   Deux pages, un moteur (body[data-page]) :
     mot-mystere.html       VERSION CLASSE : dos au tableau, téléphone de l'animateur (QR code),
                            version inversée (indices projetés, réponses sur ardoise) ;
                            toute la classe en coopératif (objectif) ou 2 à 4 équipes.
     mot-mystere-solo.html  VERSION SOLO : « Qui suis-je ? » (indices un par un, réponse tapée)
                            et « À deux » (un téléphone, toucher ou inclinaison).
   Les mots : jeux/mots/mots-<classe>.js (window.MOTS_MYSTERE) ou une liste collée.
   Ligne d'une liste :  mot | interdits, … | rappel | indice ; indice   (seul le mot est obligatoire)
   Rien n'est envoyé sur le réseau : réglages, liste perso et records restent dans localStorage.
   ===================================================================== */
(function () {
  "use strict";

  var PAGE = document.body.dataset.page === "solo" ? "solo" : "classe";
  var CLASSES = [
    { id: "1sti2d", nom: "1re STI2D" }, { id: "bts-et", nom: "BTS ET" },
    { id: "bts-crsa", nom: "BTS CRSA" }, { id: "bts-tsma", nom: "BTS TSMA" },
    { id: "perso", nom: PAGE === "solo" ? "Ma liste" : "Ma liste" }
  ];
  var CLE_REGLAGES = "neruda.motmystere." + PAGE;
  var CLE_RECORDS = "neruda.motmystere.records";
  var SEUIL_GESTE = 0.6, SEUIL_NEUTRE = 0.35;   /* inclinaison : voir surOrientation */

  /* ---------------------------------------------------------------- outils */
  var $ = function (id) { return document.getElementById(id); };
  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function melanger(t) {
    for (var i = t.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = t[i]; t[i] = t[j]; t[j] = x; }
    return t;
  }
  function pluriel(n, mot) { return n + " " + mot + (Math.abs(n) > 1 ? "s" : ""); }
  function lireJSON(cle) { try { return JSON.parse(localStorage.getItem(cle) || "{}") || {}; } catch (e) { return {}; } }
  function ecrireJSON(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { } }
  function duree(s) { return s ? (s >= 60 ? Math.floor(s / 60) + " min" + (s % 60 ? " " + (s % 60) : "") : s + " s") : "sans limite"; }

  /* ---------------------------------------------------------------- listes */
  function lireListe(texte) {
    var mots = [];
    String(texte || "").split(/\r?\n/).forEach(function (ligne) {
      ligne = ligne.trim();
      if (!ligne || ligne.charAt(0) === "#") return;
      var p = ligne.split("|").map(function (s) { return s.trim(); });
      if (!p[0]) return;
      var decoupe = function (s, sep) { return (s || "").split(sep).map(function (x) { return x.trim(); }).filter(Boolean); };
      mots.push({ mot: p[0], interdits: decoupe(p[1], /[,;]/), rappel: p[2] || "", indices: decoupe(p[3], ";") });
    });
    return mots;
  }
  var chargees = {};
  function chargerClasse(classe) {
    if (!chargees[classe]) chargees[classe] = new Promise(function (ok) {
      var s = document.createElement("script");
      s.src = "mots/mots-" + classe + ".js?v=2.1";
      s.onload = function () { ok(chapitresDe(classe)); };
      s.onerror = function () { ok([]); };
      document.head.appendChild(s);
    });
    return chargees[classe];
  }
  function chapitresDe(classe) {
    return (window.MOTS_MYSTERE || []).filter(function (e) { return e.classe === classe; })
      .sort(function (a, b) { return a.chapitre.localeCompare(b.chapitre, "fr", { numeric: true }); })
      .map(function (e) { return { chapitre: e.chapitre, titre: e.titre || e.chapitre, mots: lireListe(e.texte) }; });
  }
  function versB64(t) {
    var o = new TextEncoder().encode(t), s = "";
    for (var i = 0; i < o.length; i++) s += String.fromCharCode(o[i]);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function depuisB64(b) {
    var s = atob(b.replace(/-/g, "+").replace(/_/g, "/")), o = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) o[i] = s.charCodeAt(i);
    return new TextDecoder().decode(o);
  }

  /* ---------------------------------------------------------------- réponses tapées et indices */
  function sansAccents(s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe").replace(/æ/g, "ae"); }
  /* « Les pressions absolues » → « pression absolue » : minuscules, sans accents ni ponctuation,
     sans article au début, sans s/x final des mots */
  function normaliser(s) {
    var t = sansAccents(s).replace(/[^a-z0-9]+/g, " ").trim();
    t = t.replace(/^(le|la|les|l|un|une|des|du|de la|d)\s+/, "");
    return t.split(" ").map(function (m) { return m.length > 3 ? m.replace(/[sx]$/, "") : m; }).join(" ");
  }
  function distance(a, b) {
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) d[i] = [i];
    for (j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  /* Accents et majuscules ignorés ; une faute de frappe tolérée à partir de 5 lettres, deux à partir de 10 */
  function accepte(reponse, mot) {
    var a = normaliser(reponse), b = normaliser(mot);
    if (!a) return false;
    if (a === b || a.replace(/ /g, "") === b.replace(/ /g, "")) return true;
    var tol = b.length >= 10 ? 2 : (b.length >= 5 ? 1 : 0);
    return distance(a, b) <= tol;
  }
  /* Cache le mot (et sa famille) dans un indice : « … » */
  var VARIANTES = { a: "[aàâä]", e: "[eéèêë]", i: "[iîï]", o: "[oôö]", u: "[uùûü]", c: "[cç]", y: "[yÿ]" };
  function masquer(texte, mot) {
    var res = String(texte);
    normaliser(mot).split(" ").forEach(function (t) {
      if (t.length < 4) return;
      var racine = t.slice(0, Math.max(4, t.length - 2));
      var motif = racine.split("").map(function (c) { return VARIANTES[c] || c.replace(/[^a-z0-9]/g, "\\$&"); }).join("");
      try { res = res.replace(new RegExp("(^|[^\\p{L}])" + motif + "\\p{L}*", "giu"), "$1…"); } catch (e) { }
    });
    return res;
  }
  /* Les indices d'un mot, du plus difficile au plus facile : indices écrits dans la liste, rappel du cours,
     mots associés (les « interdits »), et pour finir l'initiale et le nombre de lettres. */
  function indicesDe(m) {
    var t = [];
    m.indices.forEach(function (x) { t.push({ type: "Indice", texte: masquer(x, m.mot) }); });
    if (m.rappel) t.push({ type: "Ce que dit le cours", texte: masquer(m.rappel, m.mot) });
    m.interdits.forEach(function (x) {
      var y = masquer(x, m.mot);
      if (/[\p{L}\d]/u.test(y.replace(/…/g, ""))) t.push({ type: "Mot associé", texte: y });
    });
    var lettres = sansAccents(m.mot).replace(/[^a-z0-9]/g, "").length;
    var nbMots = m.mot.trim().split(/[\s'’-]+/).length;
    t.push({ type: "Dernier indice", texte: "Commence par « " + m.mot.trim().charAt(0).toUpperCase() + " », " + lettres + " lettres" +
      (nbMots > 1 ? " en " + nbMots + " mots" : "") });
    return t;
  }

  /* ================================================================ écran de choix */
  var memo = lireJSON(CLE_REGLAGES);
  var params = new URLSearchParams(location.search);
  var classeChoisie = null, chapitresAffiches = [];

  function formule() { var r = document.querySelector('input[name="formule"]:checked'); return r ? r.value : ""; }
  function setFormule(v) { var r = document.querySelector('input[name="formule"][value="' + v + '"]'); if (r) r.checked = true; }
  function val(id) { var e = $(id); return e ? e.value : ""; }
  function coche(id) { var e = $(id); return !!(e && e.checked); }

  function majVisibilite() {
    var f = formule(), coop = val("equipes") === "0";
    document.querySelectorAll("[data-pour]").forEach(function (el) {
      var ok = el.dataset.pour.split(" ").indexOf(f) >= 0;
      if (el.hasAttribute("data-si-coop")) ok = ok && coop;
      el.hidden = !ok;
    });
    majRecord();
  }

  function construireOnglets() {
    var z = $("classes"); z.innerHTML = "";
    CLASSES.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = c.nom; b.dataset.classe = c.id; b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () { choisirClasse(c.id); });
      z.appendChild(b);
    });
  }
  function choisirClasse(id, cochesImposes) {
    classeChoisie = id; memo.classe = id; ecrireJSON(CLE_REGLAGES, memo);
    Array.prototype.forEach.call($("classes").children, function (b) { b.setAttribute("aria-pressed", b.dataset.classe === id ? "true" : "false"); });
    var perso = id === "perso";
    $("zonePerso").hidden = !perso; $("zoneChapitres").hidden = perso;
    majRecord();
    if (perso) return Promise.resolve();
    $("zoneChapitres").innerHTML = '<p class="vide">Chargement…</p>';
    return chargerClasse(id).then(function (chs) {
      if (classeChoisie !== id) return;
      chapitresAffiches = chs;
      if (!chs.length) { $("zoneChapitres").innerHTML = '<p class="vide">Pas encore de liste de mots pour cette classe.</p>'; return; }
      var coches = cochesImposes || (memo.chapitres && memo.chapitres[id]) || [];
      $("zoneChapitres").innerHTML = '<div class="chapitres">' + chs.map(function (c) {
        return '<label><input type="checkbox" value="' + esc(c.chapitre) + '"' + (coches.indexOf(c.chapitre) >= 0 ? " checked" : "") +
          "><span>" + esc(c.titre) + " <small>(" + c.mots.length + " mots)</small></span></label>";
      }).join("") + "</div>";
      majRecord();
    });
  }
  function chapitresCoches() {
    return Array.prototype.map.call($("zoneChapitres").querySelectorAll("input:checked"), function (i) { return i.value; });
  }
  function motsChoisis() {
    if (classeChoisie === "perso") return lireListe($("perso").value);
    var ch = chapitresCoches(), mots = [];
    chapitresAffiches.forEach(function (c) { if (ch.indexOf(c.chapitre) >= 0) mots = mots.concat(c.mots); });
    return mots;
  }
  function reglages() {
    var f = formule(), eq = PAGE === "classe" ? parseInt(val("equipes"), 10) || 0 : 0;
    return {
      formule: f, equipes: eq, coop: eq === 0,
      objectif: parseInt(val("objectif"), 10) || 0,
      duree: parseInt(val("duree"), 10) || 0,
      nbMots: parseInt(val("nbMots"), 10) || 0,
      tabou: val("tabou") || "passer",
      interdits: coche("interdits"), son: coche("son"), front: coche("front")
    };
  }
  function memoriser() {
    var r = reglages();
    ["formule", "duree", "nbMots", "tabou", "objectif"].forEach(function (k) { memo[k] = r[k]; });
    memo.equipes = val("equipes"); memo.interdits = r.interdits; memo.son = r.son; memo.front = r.front;
    if (classeChoisie && classeChoisie !== "perso") { memo.chapitres = memo.chapitres || {}; memo.chapitres[classeChoisie] = chapitresCoches(); }
    memo.perso = $("perso").value;
    ecrireJSON(CLE_REGLAGES, memo);
  }

  /* ---------------------------------------------------------------- records (solo, dans ce navigateur) */
  function cleRecord() {
    var f = formule();
    var ch = classeChoisie === "perso" ? "perso" : chapitresCoches().slice().sort().join("+");
    if (!classeChoisie || !ch) return null;
    return classeChoisie + "|" + ch + "|" + f + (f === "deux" ? "|" + val("duree") : (f === "quisuisje" ? "|" + val("nbMots") : ""));
  }
  function majRecord() {
    majLienDirect();
    if (PAGE !== "solo" || !$("records")) return;
    var k = cleRecord(), r = k && lireJSON(CLE_RECORDS)[k];
    $("records").textContent = r ? "Ton record avec ces réglages : " + r.score + (r.max ? " / " + r.max : "") + " (" + r.date + ")" : "";
  }
  function enregistrerRecord(score, max) {
    var k = cleRecord(); if (!k) return false;
    var tout = lireJSON(CLE_RECORDS), avant = tout[k];
    if (avant && avant.score >= score) return false;
    tout[k] = { score: score, max: max || 0, date: new Date().toLocaleDateString("fr-FR") };
    ecrireJSON(CLE_RECORDS, tout);
    return !!avant || score > 0;
  }

  /* ================================================================ règles (écran projeté) */
  var PERMIS = "une définition, l'unité, l'appareil de mesure, un exemple vu en cours ou en TP, une formule où le mot n'apparaît pas, " +
    "une cause ou une conséquence, un contraire.";
  var INTERDIT = "le mot, un mot de sa famille, son symbole (« P », « U »…), les mots barrés, épeler ou dire « ça commence par… », " +
    "mimer, montrer le matériel.";
  function texteRegles(r) {
    var o, li = [];
    if (r.formule === "dos") {
      o = r.coop ? "Objectif : ensemble, la classe fait deviner " + r.objectif + " mots" + (r.duree ? " en " + duree(r.duree) : "") + "."
        : "Chaque équipe a " + (r.duree ? duree(r.duree) : "le temps qu'il faut") + " pour faire deviner un maximum de mots à son devineur.";
      li = ["Un élève, le <b>devineur</b>, tourne le dos au tableau. " + (r.coop ? "La classe" : "Son équipe") + " lui fait deviner le mot affiché.",
        "Un seul élève parle à la fois, quand il est désigné : un mot ou une phrase courte.",
        '<b class="oui">Permis</b> : ' + PERMIS, '<b class="non">Interdit</b> : ' + INTERDIT,
        "Mot interdit prononcé : on passe au mot suivant" + (r.tabou === "moins1" ? " et l'équipe perd 1 point." : ", sans point."),
        "Le devineur peut dire « je passe » : le mot reviendra plus tard."];
    } else if (r.formule === "face") {
      o = "Un élève, l'animateur, fait deviner un maximum de mots à toute la classe" + (r.duree ? " en " + duree(r.duree) : "") + ".";
      li = ["L'animateur se place face à la classe, le téléphone tenu à plat : lui seul voit le mot.",
        "Pour répondre, on lève la main ; l'animateur donne la parole. Une seule réponse à la fois.",
        "Dès que le mot est dit, l'animateur touche <b>Trouvé</b>. Mot trop difficile : il touche <b>Passer</b>.",
        "L'élève qui trouve marque <b>1 point</b> (noté au tableau).",
        "À la fin du temps, le dernier élève à avoir trouvé devient l'animateur : on lui passe le téléphone.",
        '<b class="oui">Permis</b> : ' + PERMIS, '<b class="non">Interdit</b> : ' + INTERDIT,
        "Mot interdit prononcé par l'animateur : il touche Passer, le mot est perdu."];
    } else if (r.formule === "animateur" || r.formule === "deux") {
      o = r.formule === "deux" ? "Fais deviner un maximum de mots à ton partenaire" + (r.duree ? " en " + duree(r.duree) : "") + ", puis échangez."
        : "Par groupes : faites deviner un maximum de mots" + (r.duree ? " en " + duree(r.duree) : "") + ", puis changez d'animateur.";
      li = [r.front ? "Celui qui devine pose le téléphone sur son front, écran vers les autres : il ne voit pas le mot."
          : (r.formule === "deux" ? "Tu tiens" : "L'animateur tient") + " le téléphone à plat, écran vers soi : lui seul voit le mot.",
        r.front ? "Ceux qui voient l'écran font deviner. Tête vers le bas : trouvé. Tête en arrière : passer."
          : "Il fait deviner le mot sans dire les mots barrés, puis touche <b>Trouvé</b> ou <b>Passer</b>.",
        '<b class="oui">Permis</b> : ' + PERMIS, '<b class="non">Interdit</b> : ' + INTERDIT];
    } else if (r.formule === "inverse") {
      o = r.coop ? "Toute la classe joue : chacun écrit sa réponse sur son ardoise, en secret."
        : "Les équipes s'affrontent : plus on trouve tôt, plus la réponse rapporte. Mais attention : on garde sa réponse secrète jusqu'à la fin.";
      li = ["Les indices apparaissent un par un au tableau, numérotés 1, 2, 3…",
        (r.coop ? "Dès que tu penses avoir trouvé, écris" : "Dès que l'équipe pense avoir trouvé, elle écrit") +
          " sur l'ardoise le <b>numéro de l'indice</b> affiché à ce moment et le mot, par exemple « 2 – pression ». L'ardoise reste <b>retournée, face cachée</b>.",
        "Changement d'avis ? On barre et on réécrit avec le nouveau numéro : c'est la dernière réponse qui compte. On peut aussi attendre d'autres indices : c'est plus sûr, mais ça rapporte moins.",
        "<b>Personne ne montre son ardoise avant la fin.</b> Quand la réponse s'affiche au tableau, tout le monde lève son ardoise <b>en même temps</b> : personne ne peut copier.",
        r.coop ? "Le professeur compte les ardoises qui ont le bon mot."
          : "Points : une bonne réponse écrite à l'indice 1 rapporte autant de points qu'il y a d'indices, puis un point de moins par indice (au moins 1). Mauvaise réponse ou ardoise vide : 0 point.",
        "L'orthographe exacte n'est pas exigée : le mot doit être reconnaissable."];
    } else {
      o = "Trouve le mot du cours avec le moins d'indices possible.";
      li = ["Les indices arrivent un par un : rappel du cours, mots associés, puis l'initiale.",
        "Tape ta réponse : les accents, les majuscules et une petite faute de frappe ne comptent pas.",
        "Trouvé au 1er indice : le maximum de points. Chaque indice en plus en enlève un ; une mauvaise réponse dévoile l'indice suivant.",
        "« Je ne sais pas » montre la réponse et son rappel : 0 point, mais tu as appris quelque chose."];
    }
    return '<p class="objectif">' + o + "</p><ol>" + li.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol>";
  }
  var reglesOuvertes = false;
  function montrerRegles(r, extra) {
    reglesOuvertes = true;
    if (G && G.enCours && !G.pause) { G.pause = true; G.pauseParRegles = true; }
    $("regles").innerHTML = "<h1>Mot mystère : les règles</h1>" + texteRegles(r) + (extra || "") +
      '<div class="actions"><button class="bouton" id="bFermerRegles">' + (G ? "Revenir au jeu" : "Fermer") + " <kbd>R</kbd></button></div>";
    $("regles").hidden = false; $("regles").scrollTop = 0;
    $("bFermerRegles").onclick = fermerRegles;
  }
  function fermerRegles() {
    reglesOuvertes = false; $("regles").hidden = true;
    if (G && G.pauseParRegles) { G.pause = false; G.pauseParRegles = false; }
  }

  /* ---------------------------------------------------------------- QR code (formule animateur) */
  function lienTelephone(r) {
    var q = new URLSearchParams();
    if (classeChoisie === "perso") q.set("liste", versB64($("perso").value));
    else { q.set("classe", classeChoisie); q.set("ch", chapitresCoches().join(",")); }
    q.set("mode", "deux"); q.set("duree", String(r.duree)); q.set("interdits", r.interdits ? "1" : "0"); if (r.front && r.formule !== "face") q.set("front", "1"); q.set("go", "1");
    return location.href.split(/[?#]/)[0].replace(/mot-mystere\.html$/, "") + "mot-mystere-solo.html?" + q.toString();
  }
  function dessinerQr(cv, texte) {
    if (typeof qrcodegen === "undefined") throw new Error("qr");
    var qr = qrcodegen.QrCode.encodeText(texte, qrcodegen.QrCode.Ecc.LOW);
    var marge = 2, n = qr.size + 2 * marge, k = Math.max(4, Math.floor(480 / n));
    cv.width = cv.height = n * k;
    var g = cv.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = "#000";
    for (var y = 0; y < qr.size; y++) for (var x = 0; x < qr.size; x++) if (qr.getModule(x, y)) g.fillRect((x + marge) * k, (y + marge) * k, k, k);
  }
  /* Ardoise numérique : la même liste dans « Questions en direct » (espace prof), chaque élève répond sur son téléphone */
  function lienDirect() {
    if (!classeChoisie || classeChoisie === "perso") return "";
    var q = new URLSearchParams();
    q.set("source", "mots"); q.set("fil", classeChoisie); q.set("ch", chapitresCoches().join(","));
    return "../prof/direct.html?" + q.toString();
  }
  function majLienDirect() {
    var a = $("lienDirect"); if (!a) return;
    var url = lienDirect();
    a.hidden = !url; if (url) a.href = url;
    $("lienDirectNote").textContent = url ? "" : (classeChoisie === "perso" ? "Pas possible avec une liste personnelle." : "Choisis d'abord la classe.");
  }
  function lancerAnimateur(r) {
    var url = lienTelephone(r);
    montrerRegles(r, '<div id="qrGrand"><canvas id="qrCanvas"></canvas><div><p class="objectif">' + (r.formule === "face" ? "L'animateur scanne avec son téléphone (ou celui du professeur)." : "Scannez avec un téléphone par groupe.") + '</p>' +
      '<p class="note">Le téléphone ouvre la même liste de mots.<br><a href="' + esc(url) + '" target="_blank" rel="noopener">Ouvrir le lien ici</a></p></div></div>');
    try { dessinerQr($("qrCanvas"), url); }
    catch (e) { $("qrGrand").innerHTML = '<p class="note">QR code impossible (liste trop longue ou module absent). Lien : ' + esc(url) + "</p>"; }
    $("bFermerRegles").textContent = "Retour aux réglages";
  }

  /* ================================================================ parties */
  var G = null;

  function afficherJeu(tel) {
    $("choix").hidden = true; $("bilan").hidden = true; $("jeu").hidden = false;
    $("jeu").classList.toggle("tel", !!tel);
    $("jeu").classList.toggle("front", !!(G && G.front));
    $("zoneG").hidden = $("zoneD").hidden = !(G && G.front);
    $("commandes").innerHTML = ""; $("carte").classList.remove("revele");
  }
  function afficherBilan(html) {
    quitterPleinEcran();
    $("jeu").hidden = true; $("bilan").hidden = false; $("bilan").innerHTML = html; window.scrollTo(0, 0);
  }
  function retourChoix() { G = null; libererEcran(); $("bilan").hidden = true; $("jeu").hidden = true; $("choix").hidden = false; majRecord(); }
  function boutons(liste) {
    $("commandes").innerHTML = liste.map(function (b) {
      return '<button class="bouton ' + (b.cls || "") + '" id="' + b.id + '">' + b.txt + (b.kbd ? " <kbd>" + b.kbd + "</kbd>" : "") + "</button>";
    }).join("");
    /* le bouton perd le focus : sinon Espace ou Entrée (clavier, télécommande) le déclencherait une 2e fois */
    liste.forEach(function (b) { $(b.id).onclick = function () { this.blur(); b.fn(); }; });
  }
  function flash(cls) {
    var j = $("jeu"); j.classList.remove("flash-ok", "flash-passe"); j.classList.add(cls);
    setTimeout(function () { j.classList.remove(cls); }, 450);
  }
  function listeBilan(h) {
    if (!h.length) return '<p class="note">Aucun mot joué.</p>';
    var lib = { ok: "trouvé", passe: "passé", tabou: "mot interdit", rate: "pas trouvé" };
    return '<ul class="listebilan">' + h.map(function (x) {
      return '<li class="' + (x.etat === "rate" ? "passe" : x.etat) + '"><b>' + esc(x.m.mot) + "</b> " + (x.detail || lib[x.etat]) +
        (x.m.rappel ? " <span>— " + esc(x.m.rappel) + "</span>" : "") + "</li>";
    }).join("") + "</ul>";
  }
  function boutonsFin(rejouer) {
    return '<div class="actions"><button class="bouton" id="bRejouer">Rejouer avec les mêmes mots</button>' +
      '<button class="bouton second" id="bRetour">Changer de mots ou de jeu</button></div>';
  }
  function brancherFin(mots, r) {
    $("bRejouer").onclick = function () { demarrer(mots, r); };
    $("bRetour").onclick = retourChoix;
  }

  /* ---------------------------------------------------------------- 1. chrono : dos au tableau, à deux, animateur */
  function partieChrono(mots, r) {
    var tel = PAGE === "solo";
    G = { type: "chrono", r: r, tel: tel, front: tel && r.front, mots: mots, pioche: melanger(mots.slice()),
      nEquipes: r.coop ? 1 : r.equipes, scores: [], historique: [], equipe: 0, manche: -1, enCours: false, pause: false };
    for (var i = 0; i < G.nEquipes; i++) G.scores.push(0);
    afficherJeu(tel);
    debutManche();
  }
  function nomEquipe(i) {
    if (G.tel) return G.front ? "" : "Manche " + (G.manche + 1);
    return G.r.coop ? "Toute la classe" : "Équipe " + (i + 1);
  }
  function majBarre() {
    if (!G) return;
    if (G.type === "chrono") {
      $("equipeNom").textContent = nomEquipe(G.equipe);
      if (G.nEquipes > 1) $("scores").innerHTML = G.scores.map(function (s, i) {
        return '<span class="' + (i === G.equipe ? "actif" : "") + '">É' + (i + 1) + " : " + s + "</span>";
      }).join("");
      else $("scores").textContent = (G.r.coop && !G.tel && G.r.objectif ? G.scores[0] + " / " + G.r.objectif : pluriel(G.scores[0], "trouvé")) +
        (G.sansCapteur ? " · sans capteur : touchez à droite (trouvé) ou à gauche (passer)" : "");
      var c = $("chrono");
      if (G.r.duree) {
        var s = Math.max(0, Math.ceil(G.restant == null ? G.r.duree : G.restant));
        c.textContent = Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
        c.classList.toggle("urgent", s <= 10);
      } else { c.textContent = G.pioche.length + " restants"; c.classList.remove("urgent"); }
    } else if (G.type === "inverse") {
      $("equipeNom").textContent = "Mot " + (G.i + 1) + " / " + G.deck.length;
      $("scores").innerHTML = G.r.coop ? pluriel(G.scores[0], "trouvé") : G.scores.map(function (s, i) { return "<span>É" + (i + 1) + " : " + s + "</span>"; }).join("");
      $("chrono").textContent = "";
    } else if (G.type === "qsj") {
      $("equipeNom").textContent = "Mot " + (G.i + 1) + " / " + G.deck.length;
      $("scores").textContent = G.score + " points";
      $("chrono").textContent = "";
    }
  }
  function debutManche() {
    G.manche++; G.historique.push([]); G.enCours = false; G.courant = null; G.attente = true; G.objectifAnnonce = false;
    majBarre(); $("commandes").innerHTML = "";
    if (G.tel) {
      $("carte").innerHTML = G.front
        ? '<div class="attente">Prêt ?</div><p class="aide-tel">Touchez l\'écran, puis posez le téléphone sur votre front, <b>écran vers les autres</b>.<br>' +
          "Tête <b>vers le bas</b> : trouvé. Tête <b>en arrière</b> : passer.</p>"
        : '<div class="attente">' + (G.manche ? "Échangez le téléphone !" : "Prêt ?") + '</div><p class="aide-tel">Tiens le téléphone pour que <b>toi seul</b> voies le mot. ' +
          "Fais-le deviner sans dire les mots barrés.</p>" + '<button class="bouton" id="bGo">Commencer</button>';
    } else {
      $("carte").innerHTML = '<div class="attente">' + esc(nomEquipe(G.equipe)) + ", prêts ?</div>" +
        '<p class="regle">Le devineur dos au tableau. <b>Espace</b> ou le bouton pour commencer. <b>R</b> : les règles.</p>' +
        '<button class="bouton" id="bGo">Commencer la manche</button>';
    }
    if ($("bGo")) $("bGo").onclick = function () { this.blur(); lancerManche(); };
  }
  function lancerManche() {
    if (!G || !G.attente) return;
    G.attente = false;
    if (G.front) preparerCapteur().then(function () { compteARebours(3); });
    else { if (G.tel) { pleinEcran(); garderEcranAllume(); } compteARebours(3); }
  }
  function compteARebours(n) {
    if (!G) return;
    $("carte").innerHTML = '<div class="mot">' + n + "</div>";
    bip(520, 0.12);
    if (n > 1) { setTimeout(function () { compteARebours(n - 1); }, 1000); return; }
    setTimeout(function () {
      if (!G) return;
      G.enCours = true; G.pause = false; G.restant = G.r.duree; G.arme = false;
      var b = [{ id: "bPasse", txt: "Passer", kbd: G.tel ? "" : "←", cls: "orange", fn: function () { repondre("passe"); } }];
      if (!G.tel) b.push({ id: "bTabou", txt: "Mot interdit !", kbd: "T", cls: "rouge", fn: function () { repondre("tabou"); } },
        { id: "bPause", txt: "Pause", kbd: "P", cls: "second", fn: basculerPause });
      b.push({ id: "bOk", txt: "Trouvé", kbd: G.tel ? "" : "→", cls: "vert", fn: function () { repondre("ok"); } });
      boutons(b);
      motSuivant();
      if (G.r.duree) demarrerMinuteur();
    }, 1000);
  }
  function demarrerMinuteur() {
    clearInterval(G.minuteur);
    var avant = performance.now(), g = G;
    g.minuteur = setInterval(function () {
      var t = performance.now(), dt = (t - avant) / 1000; avant = t;
      if (G !== g) { clearInterval(g.minuteur); return; }
      if (g.pause || !g.enCours) return;
      var s0 = Math.ceil(g.restant); g.restant -= dt; var s1 = Math.ceil(g.restant);
      if (s1 !== s0 && s1 <= 5 && s1 > 0) bip(880, 0.08);
      majBarre();
      if (g.restant <= 0) finManche(true);
    }, 100);
  }
  function motSuivant() {
    if (!G.pioche.length) { finManche(false); return; }
    G.courant = G.pioche.shift();
    var m = G.courant, html = '<div class="mot">' + esc(m.mot) + "</div>";
    if (G.r.interdits && m.interdits.length) {
      html += '<div class="interdits">' + m.interdits.map(function (i) { return "<span>" + esc(i) + "</span>"; }).join("") + "</div>";
      if (!G.front) html += '<p class="regle">Ni ces mots, ni leur famille, ni le symbole.</p>';
    }
    if (G.bandeau) html += '<div class="bandeau">' + G.bandeau + "</div>";
    $("carte").innerHTML = html;
    majBarre();
  }
  /* ok : +1 ; passe : le mot revient en fin de pioche ; tabou : le mot est écarté (0 ou −1 selon le réglage) */
  function repondre(etat) {
    if (!G || G.type !== "chrono" || !G.enCours || G.pause || !G.courant) return;
    var m = G.courant;
    G.historique[G.manche].push({ m: m, etat: etat });
    if (etat === "ok") { G.scores[G.equipe]++; bip(1046, 0.12); vibrer(60); flash("flash-ok"); }
    else if (etat === "tabou") { if (G.r.tabou === "moins1") G.scores[G.equipe]--; bip(160, 0.35, "square"); flash("flash-passe"); }
    else { G.pioche.push(m); bip(330, 0.12); vibrer(30); flash("flash-passe"); }
    G.courant = null;
    if (G.r.coop && !G.tel && G.r.objectif && !G.objectifAnnonce && G.scores[0] >= G.r.objectif) {
      G.objectifAnnonce = true; G.bandeau = "🎉 Objectif atteint ! Continuez…";
      bip(784, 0.15); setTimeout(function () { bip(1046, 0.3); }, 160);
    }
    if (G.front) setTimeout(function () { if (G) motSuivant(); }, 650); else motSuivant();
    majBarre();
  }
  function basculerPause() {
    if (!G || G.type !== "chrono" || !G.enCours) return;
    G.pause = !G.pause;
    if (G.pause) {
      G.carteAvant = $("carte").innerHTML;
      $("carte").innerHTML = '<div class="attente">Pause</div><div class="actions">' +
        '<button class="bouton" id="bRep">Reprendre</button><button class="bouton second" id="bFinM">Finir la manche</button>' +
        '<button class="bouton second" id="bQuit">Arrêter la partie</button></div>';
      $("bRep").onclick = basculerPause;
      $("bFinM").onclick = function () { G.pause = false; finManche(false); };
      $("bQuit").onclick = function () { G.pause = false; finManche(false, true); };
    } else $("carte").innerHTML = G.carteAvant;
  }
  function finManche(tempsEcoule, arreter) {
    if (!G.enCours) return;
    G.enCours = false; clearInterval(G.minuteur); G.bandeau = "";
    if (G.courant) { G.pioche.unshift(G.courant); G.courant = null; }
    if (tempsEcoule) { bip(220, 0.6, "sawtooth"); vibrer(400); }
    if (arreter) return finPartieChrono();
    var h = G.historique[G.manche], ok = h.filter(function (x) { return x.etat === "ok"; }).length;
    var tab = h.filter(function (x) { return x.etat === "tabou"; }).length;
    var fini = !G.pioche.length;
    var html = "<h1>" + (tempsEcoule ? "Temps écoulé !" : "Fin de la manche") + "</h1>" +
      '<p class="score">' + (G.nEquipes > 1 ? "Équipe " + (G.equipe + 1) + " : " : "") + pluriel(ok, "mot") + " trouvé" + (ok > 1 ? "s" : "") +
      (tab ? ", " + pluriel(tab, "mot interdit") : "") + "</p>";
    if (G.r.coop && !G.tel && G.r.objectif) html += '<p class="score">' + (G.scores[0] >= G.r.objectif ? "🎉 Objectif atteint : " : "Objectif pas encore atteint : ") +
      G.scores[0] + " / " + G.r.objectif + "</p>";
    if (G.tel) {
      var nouveau = enregistrerRecord(ok, 0);
      if (nouveau) html += '<p class="score">🏆 Nouveau record pour ces mots et cette durée !</p>';
    }
    html += listeBilan(h);
    if (G.nEquipes > 1) html += '<p class="score">Scores : ' + G.scores.map(function (s, i) { return "équipe " + (i + 1) + " : " + s; }).join(" · ") + "</p>";
    html += '<div class="actions">';
    if (!fini) html += '<button class="bouton" id="bSuite">' + (G.nEquipes > 1 ? "Manche suivante : équipe " + ((G.equipe + 1) % G.nEquipes + 1)
      : (G.tel ? "Manche suivante (on échange)" : "Nouvelle manche")) + "</button>";
    html += '<button class="bouton second" id="bFin">' + (fini ? "Voir le bilan" : "Terminer la partie") + "</button></div>";
    if (fini) html += '<p class="note">Tous les mots ont été joués.</p>';
    afficherBilan(html);
    if ($("bSuite")) $("bSuite").onclick = function () {
      G.equipe = (G.equipe + 1) % G.nEquipes;
      afficherJeu(G.tel); debutManche();
    };
    $("bFin").onclick = finPartieChrono;
  }
  function finPartieChrono() {
    libererEcran();
    var tous = [].concat.apply([], G.historique), trouves = {}, vus = {}, aRevoir = [];
    tous.forEach(function (x) { if (x.etat === "ok") trouves[x.m.mot] = true; });
    tous.forEach(function (x) { if (!trouves[x.m.mot] && !vus[x.m.mot]) { vus[x.m.mot] = true; aRevoir.push(x); } });
    var html = "<h1>Bilan de la partie</h1>";
    if (G.nEquipes > 1) {
      var max = Math.max.apply(null, G.scores);
      html += '<p class="score">' + G.scores.map(function (s, i) { return "Équipe " + (i + 1) + " : " + s + (s === max ? " 🏆" : ""); }).join(" · ") + "</p>";
    } else html += '<p class="score">' + pluriel(G.scores[0], "mot") + " trouvé" + (G.scores[0] > 1 ? "s" : "") +
      (G.r.coop && !G.tel && G.r.objectif ? (G.scores[0] >= G.r.objectif ? " : objectif atteint 🎉" : " sur un objectif de " + G.r.objectif) : "") + "</p>";
    html += "<h2>À retravailler</h2>" + (aRevoir.length ? listeBilan(aRevoir) : '<p class="note">Rien : tous les mots joués ont été trouvés.</p>');
    var ok = tous.filter(function (x) { return x.etat === "ok"; });
    if (ok.length) html += "<h2>Trouvés</h2>" + listeBilan(ok);
    html += boutonsFin();
    var mots = G.mots, r = G.r;
    afficherBilan(html); brancherFin(mots, r);
  }

  /* ---------------------------------------------------------------- 2. version inversée (classe, projetée) */
  function limiter(mots, n) { var t = melanger(mots.slice()); return n ? t.slice(0, n) : t; }
  function partieInverse(mots, r) {
    G = { type: "inverse", r: r, mots: mots, deck: limiter(mots, r.nbMots), i: -1, scores: [], historique: [] };
    for (var e = 0; e < (r.coop ? 1 : r.equipes); e++) G.scores.push(0);
    afficherJeu(false);
    motInverse();
  }
  function valeurIndice() { return Math.max(1, G.clues.length - G.k + 1); }
  function motInverse() {
    G.i++;
    if (G.i >= G.deck.length) return finInverse();
    G.m = G.deck[G.i]; G.clues = indicesDe(G.m); G.k = 1; G.revele = false; G.gagnants = []; G.trouve = G.scores.map(function () { return 0; });
    dessinerInverse();
  }
  function valeurA(k) { return Math.max(1, G.clues.length - k + 1); }
  function dessinerInverse() {
    var html = '<ol class="indices">' + G.clues.slice(0, G.k).map(function (c, n) {
      return "<li><small>Indice " + (n + 1) + " · " + esc(c.type) + "</small>" + esc(c.texte) + "</li>";
    }).join("") + "</ol>";
    if (G.revele) html += '<p class="valeur">Levez les ardoises !</p><div class="reponse">' + esc(G.m.mot) + "</div>" +
      "";
    else html += '<p class="valeur">Indice ' + G.k + " sur " + G.clues.length + (G.r.coop ? "" : " · une bonne réponse écrite maintenant vaut " + pluriel(valeurIndice(), "point")) +
      "<br><small>Ardoises retournées jusqu'à la réponse.</small></p>";
    $("carte").innerHTML = html; $("carte").classList.toggle("revele", !!G.revele);
    var b = [];
    if (!G.revele) {
      b.push({ id: "bIndice", txt: "Indice suivant", kbd: "→", cls: "second", fn: indiceSuivant });
      b.push({ id: "bReponse", txt: "Montrer la réponse", kbd: "Entrée", fn: revelerInverse });
    } else {
      if (G.r.coop) b.push({ id: "bE0", txt: "La classe a trouvé", kbd: "C", cls: "vert", fn: function () { basculerGagnant(0); } });
      else G.scores.forEach(function (s, e) { b.push({ id: "bE" + e, txt: texteEquipe(e), kbd: String(e + 1), cls: "vert", fn: function () { basculerGagnant(e); } }); });
      b.push({ id: "bSuivant", txt: G.i + 1 < G.deck.length ? "Mot suivant" : "Voir le bilan", kbd: "Espace", fn: validerInverse });
    }
    boutons(b);
    if (G.r.coop) G.gagnants.forEach(function (e) { var x = $("bE" + e); if (x) x.setAttribute("aria-pressed", "true"); });
    else G.trouve.forEach(function (k, e) { var x = $("bE" + e); if (x) x.setAttribute("aria-pressed", k ? "true" : "false"); });
    majBarre();
  }
  function texteEquipe(e) {
    var k = G.trouve[e];
    return "Équipe " + (e + 1) + " : " + (k ? "indice " + k + " (" + pluriel(valeurA(k), "pt") + ")" : "pas trouvé");
  }
  function indiceSuivant() { if (G.revele) return; if (G.k < G.clues.length) { G.k++; bip(660, 0.08); dessinerInverse(); } else revelerInverse(); }
  function revelerInverse() { if (G.revele) return; G.revele = true; bip(880, 0.15); dessinerInverse(); }
  /* coopératif : la classe a trouvé ou non ; équipes : chaque appui avance le numéro d'indice écrit (0 = pas trouvé, 1… indice affiché) */
  function basculerGagnant(e) {
    if (!G.revele || e >= G.scores.length) return;
    var x = $("bE" + e);
    if (G.r.coop) {
      var p = G.gagnants.indexOf(e);
      if (p >= 0) G.gagnants.splice(p, 1); else G.gagnants.push(e);
      if (x) x.setAttribute("aria-pressed", p >= 0 ? "false" : "true");
      return;
    }
    G.trouve[e] = (G.trouve[e] + 1) % (G.k + 1);
    if (x) { x.innerHTML = texteEquipe(e) + " <kbd>" + (e + 1) + "</kbd>"; x.setAttribute("aria-pressed", G.trouve[e] ? "true" : "false"); }
  }
  function validerInverse() {
    if (!G.revele) return;
    var det;
    if (G.r.coop) {
      G.gagnants.forEach(function (e) { G.scores[e] += 1; });
      det = G.gagnants.length ? "trouvé (" + pluriel(G.k, "indice") + " affiché" + (G.k > 1 ? "s" : "") + ")" : "pas trouvé (" + pluriel(G.k, "indice") + ")";
    } else {
      var t = [];
      G.trouve.forEach(function (k, e) { if (k) { G.scores[e] += valeurA(k); t.push("équipe " + (e + 1) + " à l'indice " + k); } });
      G.gagnants = G.trouve.map(function (k, e) { return k ? e : -1; }).filter(function (e) { return e >= 0; });
      det = t.length ? "trouvé : " + t.join(", ") : "pas trouvé (" + pluriel(G.k, "indice") + ")";
    }
    G.historique.push({ m: G.m, etat: G.gagnants.length ? "ok" : "rate", detail: det });
    if (G.gagnants.length) flash("flash-ok");
    motInverse();
  }
  function finInverse() {
    var html = "<h1>Bilan de la partie</h1>";
    if (G.r.coop) html += '<p class="score">' + G.scores[0] + " mot" + (G.scores[0] > 1 ? "s" : "") + " trouvé" + (G.scores[0] > 1 ? "s" : "") + " sur " + G.historique.length + "</p>";
    else { var max = Math.max.apply(null, G.scores);
      html += '<p class="score">' + G.scores.map(function (s, i) { return "Équipe " + (i + 1) + " : " + s + (s === max ? " 🏆" : ""); }).join(" · ") + "</p>"; }
    var rates = G.historique.filter(function (x) { return x.etat === "rate"; });
    html += "<h2>À retravailler</h2>" + (rates.length ? listeBilan(rates) : '<p class="note">Rien : tout a été trouvé.</p>');
    html += "<h2>Tous les mots</h2>" + listeBilan(G.historique) + boutonsFin();
    var mots = G.mots, r = G.r;
    afficherBilan(html); brancherFin(mots, r);
  }

  /* ---------------------------------------------------------------- 3. Qui suis-je ? (solo) */
  function partieQsj(mots, r) {
    G = { type: "qsj", r: r, mots: mots, deck: limiter(mots, r.nbMots), i: -1, score: 0, max: 0, historique: [] };
    afficherJeu(false);
    motQsj();
  }
  function motQsj() {
    G.i++;
    if (G.i >= G.deck.length) return finQsj();
    G.m = G.deck[G.i]; G.clues = indicesDe(G.m); G.k = 1; G.fini = false; G.essais = 0;
    G.max += G.clues.length;
    dessinerQsj();
  }
  function dessinerQsj(message, classe) {
    var html = '<ol class="indices">' + G.clues.slice(0, G.k).map(function (c) {
      return "<li><small>" + esc(c.type) + "</small>" + esc(c.texte) + "</li>";
    }).join("") + "</ol>";
    if (G.fini) {
      html += '<p class="message ' + classe + '">' + (message || "") + "</p>";
      html += '<div class="reponse">' + esc(G.m.mot) + "</div>" + (G.m.rappel ? '<p class="regle">' + esc(G.m.rappel) + "</p>" : "");
    } else {
      html += '<p class="valeur">Indice ' + G.k + " sur " + G.clues.length + " · trouvé maintenant : " + pluriel(valeurIndice(), "point") + "</p>" +
        '<form class="saisie" id="fRep" autocomplete="off"><input id="rep" placeholder="Ta réponse" autocapitalize="off" autocorrect="off" spellcheck="false">' +
        '<button class="bouton" type="submit">Valider</button></form><p class="message ' + (classe || "") + '">' + (message || "") + "</p>";
    }
    $("carte").innerHTML = html;
    if (G.fini) boutons([{ id: "bSuivant", txt: G.i + 1 < G.deck.length ? "Mot suivant" : "Voir le bilan", kbd: "Entrée", fn: motQsj }]);
    else {
      boutons([{ id: "bIndice", txt: G.k < G.clues.length ? "Un autre indice" : "Plus d'indice", cls: "second", fn: indiceQsj },
        { id: "bAbandon", txt: "Je ne sais pas", cls: "orange", fn: abandonQsj }]);
      if (G.k >= G.clues.length) $("bIndice").disabled = true;
      $("fRep").onsubmit = function (e) { e.preventDefault(); repondreQsj($("rep").value); };
      $("rep").focus();
    }
    majBarre();
  }
  function indiceQsj() { if (!G.fini && G.k < G.clues.length) { G.k++; dessinerQsj(); } }
  function repondreQsj(texte) {
    if (G.fini || !texte.trim()) return;
    if (accepte(texte, G.m.mot)) {
      var pts = valeurIndice();
      G.score += pts; G.fini = true;
      G.historique.push({ m: G.m, etat: "ok", detail: "trouvé à l'indice " + G.k + " (+" + pts + ")" });
      bip(1046, 0.12); flash("flash-ok");
      dessinerQsj("Bravo ! +" + pluriel(pts, "point") + (normaliser(texte) !== normaliser(G.m.mot) ? " (on écrit « " + esc(G.m.mot) + " »)" : ""), "ok");
    } else {
      G.essais++; bip(220, 0.15);
      if (G.k < G.clues.length) G.k++;
      dessinerQsj("Ce n'est pas « " + esc(texte.trim()) + " »." + (G.k <= G.clues.length ? " Voici un indice de plus." : ""), "faux");
      var i = $("rep"); if (i) { i.classList.add("faux"); }
    }
  }
  function abandonQsj() {
    if (G.fini) return;
    G.fini = true;
    G.historique.push({ m: G.m, etat: "rate", detail: "pas trouvé" });
    dessinerQsj("La réponse était :", "faux");
  }
  function finQsj() {
    var nouveau = enregistrerRecord(G.score, G.max);
    var html = "<h1>Bilan</h1><p class=\"score\">" + G.score + " points sur " + G.max + " · " +
      G.historique.filter(function (x) { return x.etat === "ok"; }).length + " mots trouvés sur " + G.historique.length + "</p>";
    if (nouveau) html += '<p class="score">🏆 Nouveau record pour ces mots !</p>';
    var rates = G.historique.filter(function (x) { return x.etat === "rate"; });
    html += "<h2>À retravailler</h2>" + (rates.length ? listeBilan(rates) : '<p class="note">Rien : tout trouvé !</p>');
    html += "<h2>Tous les mots</h2>" + listeBilan(G.historique) + boutonsFin();
    var mots = G.mots, r = G.r;
    afficherBilan(html); brancherFin(mots, r);
  }

  /* ================================================================ téléphone : capteur, plein écran, écran allumé */
  var capteurBranche = false, dernierEvt = 0, verrouEcran = null;
  function preparerCapteur() {
    var attente = Promise.resolve();
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function")
      attente = DeviceOrientationEvent.requestPermission().catch(function () { return "denied"; });   /* iPhone : pendant un toucher */
    pleinEcran(); garderEcranAllume();
    return attente.then(function () {
      if (!capteurBranche) { window.addEventListener("deviceorientation", surOrientation); capteurBranche = true; }
      setTimeout(function () { if (!dernierEvt && G && G.front) { G.sansCapteur = true; majBarre(); } }, 4500);
    });
  }
  /* cos β · cos γ : composante verticale de la normale à l'écran (1 : vers le plafond, −1 : vers le sol,
     0 : téléphone debout), en portrait comme en paysage. Il faut repasser par la verticale entre deux gestes. */
  function surOrientation(e) {
    if (e.beta == null || e.gamma == null) return;
    dernierEvt = Date.now();
    if (!G || !G.front || !G.enCours || G.pause) return;
    var rad = Math.PI / 180, vz = Math.cos(e.beta * rad) * Math.cos(e.gamma * rad);
    if (Math.abs(vz) < SEUIL_NEUTRE) { G.arme = true; return; }
    if (!G.arme || !G.courant) return;
    if (vz < -SEUIL_GESTE) { G.arme = false; repondre("ok"); }
    else if (vz > SEUIL_GESTE) { G.arme = false; repondre("passe"); }
  }
  function pleinEcran() {
    var d = document.documentElement;
    try {
      var p = d.requestFullscreen ? d.requestFullscreen() : (d.webkitRequestFullscreen ? d.webkitRequestFullscreen() : null);
      if (p && p.then) p.then(function () {
        if (G && G.front && screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(function () { });
      }).catch(function () { });
    } catch (e) { }
  }
  function quitterPleinEcran() { try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () { }); } catch (e) { } }
  function garderEcranAllume() { try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (v) { verrouEcran = v; }).catch(function () { }); } catch (e) { } }
  function libererEcran() { try { if (verrouEcran) verrouEcran.release(); } catch (e) { } verrouEcran = null; }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && verrouEcran) garderEcranAllume(); });

  /* ================================================================ sons et vibrations */
  var audio = null;
  function bip(freq, d, forme) {
    if (!G || !G.r.son) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
      o.type = forme || "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + d + 0.02);
    } catch (e) { }
  }
  function vibrer(motif) { try { if (G && G.tel && navigator.vibrate) navigator.vibrate(motif); } catch (e) { } }

  /* ================================================================ clavier, télécommande, touchers */
  $("zoneD").addEventListener("click", function () { if (G && G.attente) lancerManche(); else repondre("ok"); });
  $("zoneG").addEventListener("click", function () { if (G && G.attente) lancerManche(); else repondre("passe"); });
  document.addEventListener("keydown", function (e) {
    var k = e.key, champ = e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
    if (reglesOuvertes) { if (k === "r" || k === "R" || k === "Escape") { e.preventDefault(); fermerRegles(); } return; }
    if (!G || $("jeu").hidden || champ) return;
    if ((k === "r" || k === "R") && PAGE === "classe") { e.preventDefault(); montrerRegles(G.r); return; }
    if (G.type === "chrono") {
      if (G.attente) { if (k === " " || k === "Enter" || k === "ArrowRight" || k === "PageDown") { e.preventDefault(); lancerManche(); } return; }
      if (k === "p" || k === "P" || k === "Escape") { e.preventDefault(); basculerPause(); return; }
      if (G.pause) return;
      if (k === "ArrowRight" || k === " " || k === "PageDown" || k === "Enter") { e.preventDefault(); repondre("ok"); }
      else if (k === "ArrowLeft" || k === "PageUp" || k === "Backspace") { e.preventDefault(); repondre("passe"); }
      else if (k === "t" || k === "T" || k === "b" || k === "B") { e.preventDefault(); repondre("tabou"); }
    } else if (G.type === "inverse") {
      if (!G.revele) {
        if (k === "ArrowRight" || k === "PageDown") { e.preventDefault(); indiceSuivant(); }
        else if (k === "Enter") { e.preventDefault(); revelerInverse(); }
      } else {
        if (/^[1-4]$/.test(k)) { e.preventDefault(); basculerGagnant(parseInt(k, 10) - 1); }
        else if (k === "c" || k === "C") { e.preventDefault(); if (G.r.coop) basculerGagnant(0); }
        else if (k === " " || k === "ArrowRight" || k === "PageDown") { e.preventDefault(); validerInverse(); }
      }
    } else if (G.type === "qsj" && G.fini && k === "Enter") { e.preventDefault(); motQsj(); }
  });

  /* ================================================================ démarrage */
  function demarrer(mots, r) {
    if (r.formule === "inverse") partieInverse(mots, r);
    else if (r.formule === "quisuisje") partieQsj(mots, r);
    else partieChrono(mots, r);
  }
  function jouer() {
    $("msgChoix").textContent = "";
    var mots = motsChoisis();
    if (!mots.length) { $("msgChoix").textContent = "Choisis au moins un chapitre (ou écris une liste)."; return; }
    memoriser();
    var r = reglages();
    if (r.formule === "animateur" || r.formule === "face") return lancerAnimateur(r);
    demarrer(mots, r);
  }

  construireOnglets();
  $("jouer").onclick = jouer;
  $("btnRegles").onclick = function () { montrerRegles(reglages()); };
  document.querySelectorAll('input[name="formule"]').forEach(function (r) { r.addEventListener("change", majVisibilite); });
  ["equipes", "duree", "nbMots"].forEach(function (id) { if ($(id)) $(id).addEventListener("change", majVisibilite); });
  $("zoneChapitres").addEventListener("change", majRecord);
  $("perso").value = memo.perso || "";
  if (memo.formule) setFormule(memo.formule);
  [["duree", memo.duree], ["nbMots", memo.nbMots], ["tabou", memo.tabou], ["objectif", memo.objectif], ["equipes", memo.equipes]].forEach(function (p) {
    if ($(p[0]) && p[1] != null && p[1] !== "") $(p[0]).value = String(p[1]);
  });
  [["interdits", memo.interdits], ["son", memo.son], ["front", memo.front]].forEach(function (p) { if ($(p[0]) && p[1] != null) $(p[0]).checked = !!p[1]; });

  /* Réglages venus du lien (QR code de la version classe, lien de « Mon espace ») */
  if (params.get("mode")) setFormule(params.get("mode"));
  if (params.get("formule")) setFormule(params.get("formule"));
  ["duree", "nbMots", "equipes", "objectif", "tabou"].forEach(function (k) { if (params.get(k) != null && $(k)) $(k).value = params.get(k); });
  if (params.get("interdits") != null && $("interdits")) $("interdits").checked = params.get("interdits") !== "0";
  if (params.get("front") != null && $("front")) $("front").checked = params.get("front") === "1";
  majVisibilite();

  var depart;
  if (params.get("liste")) { try { $("perso").value = depuisB64(params.get("liste")); } catch (e) { } depart = choisirClasse("perso"); }
  else if (params.get("classe")) depart = choisirClasse(params.get("classe"), (params.get("ch") || "").split(",").filter(Boolean));
  else if (memo.classe) depart = choisirClasse(memo.classe);
  else depart = Promise.resolve();
  if (params.get("go") === "1") depart.then(function () { if (motsChoisis().length) jouer(); });
})();
