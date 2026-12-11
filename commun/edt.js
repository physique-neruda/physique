/* =====================================================================
   commun/edt.js — l'emploi du temps Pronote du professeur (site v65.20, décembre 2026)

   Pronote publie l'emploi du temps au format iCalendar (.ics), mais refuse qu'une page du site le lise
   directement (protection CORS des navigateurs). Deux chemins, qui donnent le même fichier chiffré :
     1. le robot GitHub (.github/workflows/edt.yml, outils/edt_robot.mjs) lit les deux liens Pronote à
        6 h et 12 h (heure de Paris), analyse les cours avec CE fichier et dépose edt.enc dans la branche
        « edt » du dépôt (lu ici par raw.githubusercontent.com, qui autorise la lecture) ;
     2. en secours, l'import d'un fichier .ics téléchargé depuis Pronote (espace prof, « Emploi du temps ») :
        le résultat est rangé chiffré sur l'appareil (localStorage « neruda.edt.local »).
   Clé : Kedt = HMAC-SHA256(clé de l'espace enseignant, « neruda|edt|v1 »), AES-GCM. Le robot n'a que Kedt
   (secret EDT_CLE du dépôt), jamais la clé de l'espace enseignant ; les liens Pronote sont dans
   edt/sources.enc, chiffrés avec Kedt. Rien n'est jamais en clair dans le dépôt public.

   window.NerudaEDT (navigateur) / module.exports (Node, pour le robot et les tests) :
     analyser(texteIcs, src)        -> [évènement]  (heures converties à l'heure de Paris)
     seanceDe(ev)                   -> séance du cahier de textes (« CRSA2 », « ET1 TP »…) ou ""
     classeDe(seance)               -> classe de l'espace prof (« crsa2 », « et1 »…) ou ""
     ETIQUETTES                     -> nom court de chaque séance du cahier
     duJour(evs, iso), prochain(evs, seance, apresIso), semaine(evs, isoLundi)
     cleDepuisHmac(hmacFichiers)    -> promesse : clé AES-GCM Kedt (navigateur)
     charger(k) / importer(k, [textes]) / oublierImport()   (navigateur)
   Un évènement : {id, src, jour, debut "HH:MM", fin, jourFin, entier, type (cours | conseil | stage |
   vacances | ferie | autre), etat ("" | annule | reporte | absente | deplace | accompagnement | salle),
   annule (vrai si le cours n'a pas lieu), matiere, groupes, salle, titre, seance, classe}.
   Script classique : il marche sur les vieux navigateurs du lycée et dans Node.
   ===================================================================== */
(function (racine, fabrique) {
  var E = fabrique();
  if (typeof module === "object" && module.exports) module.exports = E;
  else racine.NerudaEDT = E;
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";
  var TZ = "Europe/Paris";

  // ------------------------------------------------------------------ lecture du fichier .ics
  function deplier(t) { return String(t || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/\n[ \t]/g, ""); }
  function desechapper(v) {
    return String(v || "").replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1")
      .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
  }
  function deux(n) { return (n < 10 ? "0" : "") + n; }
  var fmt = null;
  function enParis(d) {                     // Date -> {jour: "AAAA-MM-JJ", heure: "HH:MM"} à l'heure de Paris
    if (!fmt) fmt = new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hour12: false });
    var p = {}; fmt.formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
    var h = p.hour === "24" ? "00" : p.hour;
    return { jour: p.year + "-" + p.month + "-" + p.day, heure: h + ":" + p.minute };
  }
  /* DTSTART;VALUE=DATE:20261220 | DTSTART:20261211T130000Z | DTSTART;TZID=Europe/Paris:20261211T140000 */
  function dateIcs(params, v) {
    var m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z?))?$/.exec(String(v || "").trim());
    if (!m) return null;
    var jour = m[1] + "-" + m[2] + "-" + m[3];
    if (!m[4]) return { jour: jour, heure: "", entier: true };
    if (m[7] === "Z") {
      var r = enParis(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6])));
      return { jour: r.jour, heure: r.heure, entier: false };
    }
    return { jour: jour, heure: m[4] + ":" + m[5], entier: false };   // heure locale (TZID ou flottante)
  }
  function plusJours(iso, n) {
    var p = iso.split("-"), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n));
    return d.getUTCFullYear() + "-" + deux(d.getUTCMonth() + 1) + "-" + deux(d.getUTCDate());
  }

  var PREFIXES = /^(Cours annulé|Reporté|Classe absente|Accompagnement|Cours déplacé|Changement de salle|Prof\. absent|Exceptionnel)\s*:\s*/i;
  function etatDe(cat) {
    var c = String(cat || "").toLowerCase();
    if (/annul/.test(c)) return "annule";
    if (/report/.test(c)) return "reporte";
    if (/absent/.test(c)) return "absente";
    if (/déplacé|deplace/.test(c)) return "deplace";
    if (/accompagnement/.test(c)) return "accompagnement";
    if (/salle/.test(c)) return "salle";
    return "";
  }
  function typeDe(cat, titre) {
    var c = String(cat || "").toLowerCase(), t = String(titre || "").toLowerCase();
    if (/^cours/.test(c)) return "cours";
    if (/conseil/.test(c) || /^conseil de classe/.test(t)) return "conseil";
    if (/stage/.test(c)) return "stage";
    if (/f[ée]ri/.test(c)) return /vacances/.test(t) ? "vacances" : "ferie";
    if (/vacances/.test(c)) return "vacances";
    return "autre";
  }

  function analyser(texte, src) {
    var lignes = deplier(texte).split("\n"), out = [], ev = null;
    for (var i = 0; i < lignes.length; i++) {
      var l = lignes[i];
      if (l === "BEGIN:VEVENT") { ev = {}; continue; }
      if (l === "END:VEVENT") { if (ev) { var e = evenement(ev, src); if (e) out.push(e); } ev = null; continue; }
      if (!ev) continue;
      var p = l.indexOf(":"); if (p < 1) continue;
      var tete = l.slice(0, p), val = l.slice(p + 1), q = tete.indexOf(";");
      var nom = (q >= 0 ? tete.slice(0, q) : tete).toUpperCase();
      if (!(nom in ev)) ev[nom] = { p: q >= 0 ? tete.slice(q + 1) : "", v: val };
    }
    out.sort(function (a, b) { return (a.jour + a.debut) < (b.jour + b.debut) ? -1 : (a.jour + a.debut) > (b.jour + b.debut) ? 1 : 0; });
    return out;
  }
  function evenement(ev, src) {
    if (!ev.DTSTART) return null;
    var d = dateIcs(ev.DTSTART.p, ev.DTSTART.v), f = ev.DTEND ? dateIcs(ev.DTEND.p, ev.DTEND.v) : null;
    if (!d) return null;
    if (ev.CATEGORIES && /^agenda$/i.test(desechapper(ev.CATEGORIES.v).trim())) return null;   // agenda de l'établissement (Rostand) : hors cours
    var cat = ev.CATEGORIES ? desechapper(ev.CATEGORIES.v) : "";
    var brut = ev.SUMMARY ? desechapper(ev.SUMMARY.v) : "";
    var titre = brut.replace(PREFIXES, "");
    var type = typeDe(cat, titre), etat = type === "cours" ? etatDe(cat || brut) : "";
    if (type === "cours" && !etat && PREFIXES.test(brut)) etat = etatDe(brut.split(":")[0]);
    var morceaux = titre.split(" - "), matiere = type === "cours" ? morceaux[0] : "";
    var groupes = type === "cours" ? morceaux.slice(1).filter(function (x) { return !/^[A-ZÉÈ-]+ [A-Z]\.$/.test(x); }).join(" - ") : "";
    var e = {
      id: ev.UID ? desechapper(ev.UID.v).replace(/-\d{8}T\d{6}Z-Index-Education$/, "") : "",
      src: src || "",
      jour: d.jour, debut: d.heure, fin: f ? f.heure : "", jourFin: f ? f.jour : d.jour, entier: d.entier,
      type: type, etat: etat, annule: etat === "annule" || etat === "reporte" || etat === "absente",
      matiere: matiere, groupes: groupes, salle: ev.LOCATION ? desechapper(ev.LOCATION.v) : "", titre: titre
    };
    if (d.entier && f && f.entier) e.jourFin = plusJours(f.jour, -1);          // DTEND d'un jour entier : exclu
    e.seance = type === "cours" ? seanceDe(e) : "";
    e.classe = classeDe(e.seance);
    return e;
  }

  // ------------------------------------------------------------------ correspondance avec le cahier de textes
  /* Noms Pronote (lycée Neruda, 2026-2027) : 1STI2D1, [1STI2D1P1], [1STI2D1P2] ; STS1CRSA ; STS2CRSA,
     [STS 2 CRSA SCOLAIRES] ; STS1ET (cours, [STS1ET SCOLAIRE 1]…), [STS1ETP1] (TP, groupe de M. Cronenberger) ;
     STS1ETA (apprentis : physique → TP, ANAL.DIAGN.MAINTEN. → ADM). Lycée Rostand : « PHYSIQUE-CHIMIE - 1BTSMA » / « 2BTSMA ». */
  function seanceDe(e) {
    var g = String(e.groupes || e.titre || "").toUpperCase().replace(/\s+/g, " "), m = String(e.matiere || "").toUpperCase();
    if (/1STI2D\d?P1\b/.test(g)) return "1STI2D G1";
    if (/1STI2D\d?P2\b/.test(g)) return "1STI2D G2";
    if (/1STI2D/.test(g)) return "1STI2D classe";
    if (/STS ?2 ?CRSA|2 ?CRSA/.test(g)) return "CRSA2";
    if (/STS ?1 ?CRSA|1 ?CRSA|CRSA/.test(g)) return "CRSA1";
    if (/TSMA/.test(g)) return /(STS ?2|\b2 ?B?TSMA|TSMA ?2|2E|2ÈME)/.test(g) ? "TSMA2" : "TSMA1";   // Rostand : 1BTSMA, 2BTSMA
    if (/STS1ETA\b|1 ?ETA\b/.test(g)) return /ANAL|DIAGN|MAINTEN/.test(m) ? "ADM" : "ET1 app TP";
    if (/STS1ETP1\b/.test(g)) return "ET1 TP";
    if (/STS1ETP2\b/.test(g)) return "";
    if (/STS1ET\b|STS1ET /.test(g + " ")) return "ET1 cours";
    return "";
  }
  var CLASSES = { "1STI2D classe": "sti2d", "1STI2D G1": "sti2d", "1STI2D G2": "sti2d", "CRSA1": "crsa1", "CRSA2": "crsa2",
    "TSMA1": "tsma1", "TSMA2": "tsma2", "ET1 cours": "et1", "ET1 TP": "et1", "ET1 app TP": "et1a", "ADM": "et1a" };
  var ETIQUETTES = { "1STI2D classe": "1re STI2D", "1STI2D G1": "1re STI2D · gr. 1", "1STI2D G2": "1re STI2D · gr. 2",
    "CRSA1": "CRSA 1", "CRSA2": "CRSA 2", "TSMA1": "TSMA 1", "TSMA2": "TSMA 2", "ET1 cours": "ET 1 · cours",
    "ET1 TP": "ET 1 · TP gr. 1", "ET1 app TP": "ET apprentis · TP", "ADM": "ET apprentis · ADM" };
  function classeDe(s) { return CLASSES[s] || ""; }
  function etiquette(e) { return ETIQUETTES[e.seance] || e.groupes || e.titre; }

  // ------------------------------------------------------------------ requêtes
  function duJour(evs, iso) {
    return (evs || []).filter(function (e) { return e.jour <= iso && e.jourFin >= iso && (e.type === "cours" ? e.jour === iso : true); });
  }
  function prochain(evs, seance, apresIso) {      // le prochain cours qui a lieu pour cette séance, après ce jour
    var l = (evs || []).filter(function (e) { return e.type === "cours" && !e.annule && e.seance === seance && e.jour > apresIso; });
    return l.length ? l[0] : null;
  }
  function semaine(evs, lundi) {
    var fin = plusJours(lundi, 6);
    return (evs || []).filter(function (e) { return e.jour >= lundi && e.jour <= fin; });
  }

  // ------------------------------------------------------------------ chiffrement (navigateur)
  var TE = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;
  var TD = typeof TextDecoder !== "undefined" ? new TextDecoder() : null;
  function deB64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function versB64(buf) { var u = new Uint8Array(buf), s = ""; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function cleDepuisHmac(hm) {                     // hm : la clé HMAC « fichiers » de l'espace prof (non extractible)
    return crypto.subtle.sign("HMAC", hm, TE.encode("neruda|edt|v1")).then(function (b) {
      return crypto.subtle.importKey("raw", b, "AES-GCM", false, ["encrypt", "decrypt"]);
    });
  }
  function ouvrir(k, u, aad) {
    if (u.length < 33 || String.fromCharCode(u[0], u[1], u[2], u[3]) !== "NRD1") return Promise.reject(new Error("format"));
    return crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(4, 16), additionalData: TE.encode(aad) }, k, u.slice(16))
      .then(function (b) { return JSON.parse(TD.decode(b)); });
  }
  function fermer(k, objet, aad) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv, additionalData: TE.encode(aad) }, k, TE.encode(JSON.stringify(objet)))
      .then(function (c) { var u = new Uint8Array(16 + c.byteLength); u.set(TE.encode("NRD1")); u.set(iv, 4); u.set(new Uint8Array(c), 16); return u; });
  }
  /* Adresse du fichier du robot : la branche « edt » du dépôt qui publie le site (physique-neruda.github.io/physique). */
  function adresseRobot() {
    try {
      var h = location.hostname, m = /^([a-z0-9-]+)\.github\.io$/i.exec(h);
      if (!m) return null;
      var depot = location.pathname.split("/").filter(Boolean)[0];
      if (!depot) return null;
      return "https://raw.githubusercontent.com/" + m[1] + "/" + depot + "/edt/edt.enc";
    } catch (e) { return null; }
  }
  var LOCAL = "neruda.edt.local";
  function lireRobot(k) {
    var url = adresseRobot();
    if (!url) return Promise.resolve(null);
    return fetch(url + "?t=" + Math.floor(Date.now() / 300000), { cache: "no-cache" }).then(function (r) {
      if (!r.ok) return null;
      return r.arrayBuffer().then(function (b) { return ouvrir(k, new Uint8Array(b), "edt/edt.enc"); });
    }).catch(function () { return null; });
  }
  function lireLocal(k) {
    var b = null; try { b = localStorage.getItem(LOCAL); } catch (e) { }
    if (!b) return Promise.resolve(null);
    return ouvrir(k, deB64(b), "edt/local").catch(function () { return null; });
  }
  /* Fusion par source (neruda, rostand) : la lecture réussie la plus récente l'emporte. */
  function fusionner(lots) {
    var choix = {};
    lots.forEach(function (l) {
      if (!l || !l.sources) return;
      Object.keys(l.sources).forEach(function (s) {
        var i = l.sources[s];
        if (!i || !i.ok) { if (!choix[s]) choix[s] = { info: i, lot: null }; return; }
        if (!choix[s] || !choix[s].lot || choix[s].info.lu < i.lu) choix[s] = { info: i, lot: l };
      });
    });
    var ev = [], sources = {};
    Object.keys(choix).forEach(function (s) {
      var c = choix[s]; sources[s] = c.info;
      if (c.lot) c.lot.ev.forEach(function (e) { if (e.src === s) ev.push(e); });
    });
    ev.sort(function (a, b) { return (a.jour + a.debut) < (b.jour + b.debut) ? -1 : 1; });
    return { sources: sources, ev: ev };
  }
  var cache = null;
  function charger(k, forcer) {
    if (cache && !forcer && Date.now() - cache.t < 120000) return Promise.resolve(cache.d);
    return Promise.all([lireRobot(k), lireLocal(k)]).then(function (r) {
      var d = fusionner(r); d.robot = !!r[0]; d.local = !!r[1];
      cache = { t: Date.now(), d: d };
      return d;
    });
  }
  function sourceDe(texte) {
    return /ROSTAND/i.test(String(texte).slice(0, 3000)) ? "rostand" : /NERUDA/i.test(String(texte).slice(0, 3000)) ? "neruda" : "autre";
  }
  /* Import de fichiers .ics : rangés chiffrés sur l'appareil, à la place de l'import précédent de la même source. */
  function importer(k, textes) {
    return lireLocal(k).then(function (avant) {
      var lot = avant && avant.sources ? avant : { v: 1, sources: {}, ev: [] }, lu = new Date().toISOString(), bilan = [];
      textes.forEach(function (t) {
        if (!/BEGIN:VCALENDAR/.test(t)) throw new Error("Ce fichier n'est pas un emploi du temps (.ics).");
        var s = sourceDe(t), evs = analyser(t, s);
        lot.ev = lot.ev.filter(function (e) { return e.src !== s; }).concat(evs);
        lot.sources[s] = { ok: true, lu: lu, n: evs.length, origine: "import" };
        bilan.push({ src: s, n: evs.length });
      });
      return fermer(k, lot, "edt/local").then(function (u) {
        try { localStorage.setItem(LOCAL, versB64(u)); } catch (e) { throw new Error("Le navigateur refuse d'enregistrer l'emploi du temps."); }
        cache = null;
        return bilan;
      });
    });
  }
  function oublierImport() { try { localStorage.removeItem(LOCAL); } catch (e) { } cache = null; }

  return {
    analyser: analyser, seanceDe: seanceDe, classeDe: classeDe, etiquette: etiquette, ETIQUETTES: ETIQUETTES,
    duJour: duJour, prochain: prochain, semaine: semaine, plusJours: plusJours, enParis: enParis,
    cleDepuisHmac: cleDepuisHmac, charger: charger, importer: importer, oublierImport: oublierImport,
    fusionner: fusionner, adresseRobot: adresseRobot, sourceDe: sourceDe
  };
});
