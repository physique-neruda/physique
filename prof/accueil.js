/* accueil.js — page d'entrée de l'espace prof (v62 ; v65.20, 11 décembre 2026 : accueil réorganisé ;
   v65.23, 14 décembre 2026 : outil « Mot mystère », le jeu projeté de ../jeux/ ;
   v65.38, 18 décembre 2026 : accueil simplifié, charte du site).
   - barre des classes (une classe choisie filtre les documents et devient la « classe active » des outils :
     elle est passée à leur réglage de classe avant de les ouvrir ; sans choix, la classe du cours en cours) ;
   - recherche dans les outils, les documents de l'espace enseignant et les élèves ;
   - « Maintenant » d'après l'emploi du temps Pronote (../commun/edt.js : fichier du robot GitHub ou import .ics) :
     le cours en cours (ou le prochain) avec quatre boutons, la journée à droite, les séances pas encore pointées ;
   - les outils en deux listes (En classe, Suivi des élèves) ; l'étoile met un outil en favori, en tête de sa liste ;
   - les documents de l'espace enseignant en dossiers, filtrés par la classe active ;
   - réglages de l'emploi du temps, « Ce que voit qui » et déconnexion derrière le bouton Réglages.
   Rien de nouveau ne va dans la base : préférences de cet appareil seulement (localStorage « prof-… »). */
import { garde, fermerCode, deconnecterProf, eleves, reglage, esc, auj, FIL_DE, cleEdt, secretRobot, fichierPrive, copier, toast }
  from "./socle.js?v=65.20";

const $ = id => document.getElementById(id);
const EDT = window.NerudaEDT;

// ------------------------------------------------------------------ logos (dessins au trait, couleur du texte)
const I = {
  guidee: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
  direct: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M10 9.2a2 2 0 1 1 2.8 1.8c-.5.3-.8.7-.8 1.2"/><path d="M12 14.2v.1"/>',
  comportement: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.8 2 5.2 2 7 0"/><path d="M9 9.5v.1M15 9.5v.1"/>',
  cahier: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19"/><path d="M9 8h6M9 11.5h4"/>',
  edt: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M12 14v3l2 1"/>',
  tableau: '<path d="M4 20V11M10 20V5M16 20v-6M3 20h18"/>',
  evaluer: '<circle cx="12" cy="9" r="6"/><path d="M8.5 13.8L7 21l5-3 5 3-1.5-7.2"/>',
  fiches: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 14l2 2 4-4"/>',
  partages: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.7-1.5"/>',
  codes: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14.5 8.5l2 2"/>',
  jeu: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4"/><path d="M15.5 11.5v.1M18 13.5v.1"/>',
  aides: '<path d="M9 2v5M15 2v5"/><path d="M6 7h12v4a6 6 0 0 1-12 0z"/><path d="M12 17v5"/>',
  livres: '<path d="M3 4h4v16H3zM9 4h4v16H9zM14.5 5.2l3.6-1 3.4 15.4-3.6 1z"/>',
  diaporamas: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8M10 8l4 2-4 2z"/>',
  tests: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M10 2h4"/>',
  exercices: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M13.5 7.5l3 3M4 20h16"/>',
  activites: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',
  evaluations: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 2h6v4H9zM9 11h6M9 15h4"/>',
  adm: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  retires: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c5 0 9 5 9 7a9 9 0 0 1-2.3 3.3M6.3 6.3C4.2 7.7 3 10.6 3 12c0 2 4 7 9 7a9 9 0 0 0 4.2-1"/>',
  doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/>',
  anim: '<path d="M3 12c3-8 6-8 9 0s6 8 9 0"/>',
  etoile: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'
};
const svg = (n, cls) => '<svg viewBox="0 0 24 24" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : "") + ">" + (I[n] || I.doc) + "</svg>";

// ------------------------------------------------------------------ outils et classes
const OUTILS = [
  { id: "direct", rub: "classe", t: "Questions en direct", d: "Questionnaires et jeu chrono, écran sans nom", href: "direct.html", ico: "direct", reg: "direct.classe" },
  { id: "cahier", rub: "classe", t: "Cahier de textes", d: "Séances de l'emploi du temps, texte pour Pronote", href: "../animations/cahier-de-textes.html", ico: "cahier" },
  { id: "seance", rub: "classe", t: "Activités guidées", d: "Visas d'un geste, suivi par poste et par élève", href: "seance.html", ico: "guidee", reg: "guidee-classe" },
  { id: "comportement", rub: "classe", t: "Comportement", d: "Écarts, points positifs, punitions", href: "comportement.html", ico: "comportement", reg: "comportement-classe" },
  { id: "motmystere", rub: "classe", t: "Mot mystère", d: "Jeu des mots du cours à projeter (équipes, version inversée)", href: "../jeux/mot-mystere.html", ico: "jeu" },
  { id: "evaluer", rub: "suivi", t: "Évaluer · U51", d: "Grilles C2, C13, C17, C18 avec les photos", href: "evaluer.html", ico: "evaluer", reg: "evaluer-classe" },
  { id: "tableau", rub: "suivi", t: "Tableau de bord", d: "Activité sur le site, par classe et par élève", href: "tableau.html", ico: "tableau", reg: "tableau-classe" },
  { id: "fiches", rub: "suivi", t: "Fiches des copies", d: "Importer, relire, publier aux élèves", href: "fiches.html", ico: "fiches" },
  { id: "partages", rub: "suivi", t: "Corrigés partagés", d: "Ouvrir ou fermer, par classe ou par élève", href: "partages.html", ico: "partages", reg: "partages-classe" },
  { id: "codes", rub: "suivi", t: "Codes des corrigés", d: "Code de classe, message Pronote, codes nominatifs", href: "codes.html", ico: "codes", reg: "codes-classe" },
  { id: "aides", rub: "suivi", t: "Codes des aides", d: "ADM série 01 : indice ou solution du jour", href: "aides.html", ico: "aides" }
];
const DOSSIERS = [
  ["livres", "Livres du professeur", "Toute l'année, corrigés compris"],
  ["diaporamas", "Diaporamas", "Un par chapitre, corrigés au clic"],
  ["tests", "Tests", "Sujets et corrigés"],
  ["exercices", "Exercices corrigés", "Le corrigé complet de chaque feuille"],
  ["activites", "Corrections des activités", "Activités et activités sur animation"],
  ["evaluations", "Évaluations", "CCF, devoirs E32, oraux, E4, U51"],
  ["adm", "TP systèmes (ADM 2 à 7)", "Sujets, corrigés, animations"],
  ["retires", "Chapitres retirés", "Masqués pour les élèves"]];
const CLASSES = [["sti2d", "1re STI2D"], ["crsa1", "CRSA 1"], ["crsa2", "CRSA 2"], ["et1", "ET 1"], ["et1a", "ET apprentis"],
  ["tsma1", "TSMA 1"], ["tsma2", "TSMA 2"]];
const NOM_CLASSE = Object.fromEntries(CLASSES);
const NOM_FIL = { "1sti2d": "1re STI2D", "bts-crsa": "BTS CRSA", "bts-et": "BTS ET", "bts-tsma": "BTS TSMA" };
const LIVRE_FIL = t => /STI2D/i.test(t) ? "1sti2d" : /CRSA/i.test(t) ? "bts-crsa" : /TSMA/i.test(t) ? "bts-tsma" : /\bET\b/.test(t) ? "bts-et" : "";

let CLASSE = reglage("accueil-classe") || "";
if (CLASSE && !NOM_CLASSE[CLASSE]) CLASSE = "";
let DOCS = null, ELV = null, KEDT = null, EDTD = null, DOSSIER_OUVERT = reglage("accueil-dossier") || "", DOCS_TOUT = false;

// ------------------------------------------------------------------ préférences de l'appareil
function liste(k) { try { const v = JSON.parse(reglage(k) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
const epingles = () => liste("accueil-epingles");
function basculerEpingle(id) {
  const l = epingles(), i = l.indexOf(id);
  if (i >= 0) l.splice(i, 1); else l.push(id);
  reglage("accueil-epingles", JSON.stringify(l.slice(-12)));
  rendreRubriques();
}

// ------------------------------------------------------------------ ouvrir un outil avec la classe active
function classeActive() { return CLASSE || (enCours() && enCours().classe) || ""; }
function ouvrirOutil(o, ev) {
  const c = classeActive();
  if (o.reg && c) reglage(o.reg, c);
  if (o.id === "cahier") {
    const s = seanceActive();
    if (s && ev) { ev.preventDefault(); location.href = o.href + "?seance=" + encodeURIComponent(s) + "&date=" + auj(); }
  }
}
function seanceActive() {
  const e = enCours();
  if (e && (!CLASSE || e.classe === CLASSE)) return e.seance;
  if (!CLASSE || !EDTD) return "";
  const l = EDT.duJour(EDTD.ev, auj()).filter(x => x.type === "cours" && x.classe === CLASSE);
  return l.length ? l[0].seance : "";
}

// ------------------------------------------------------------------ barre des classes
function rendreClasses() {
  const n = $("classes"), e = enCours();
  n.hidden = false;
  n.innerHTML = [["", "Toutes"]].concat(CLASSES).map(c =>
    '<button type="button" class="ap-chip' + (c[0] === CLASSE ? " on" : "") + '" aria-pressed="' + (c[0] === CLASSE) + '" data-classe="' + c[0] + '">'
    + esc(c[1]) + "</button>").join("")
    + (!CLASSE && e && NOM_CLASSE[e.classe] ? '<span class="ap-lab">classe active : <b>' + esc(NOM_CLASSE[e.classe]) + "</b>, d'après l'emploi du temps</span>" : "");
}
$("classes").addEventListener("click", e => {
  const b = e.target.closest("button[data-classe]");
  if (!b) return;
  CLASSE = b.dataset.classe; reglage("accueil-classe", CLASSE); DOCS_TOUT = false;
  rendreClasses(); rendreAujourdhui(); rendreDocuments();
});

// ------------------------------------------------------------------ emploi du temps
function maintenant() { const d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
function coursDuJour() { return EDTD ? EDT.duJour(EDTD.ev, auj()).filter(e => e.type === "cours") : []; }
function enCours() {
  const h = maintenant();
  return coursDuJour().find(e => !e.annule && e.debut && e.debut <= h && h < e.fin) || null;
}
function prochain() {
  const h = maintenant();
  return coursDuJour().find(e => !e.annule && e.debut && e.debut > h) || null;
}
/* Pointage du cahier de textes (même appareil : localStorage « neruda.cahier.v1 », écrit par la page du cahier). */
let POINTAGE = null;
function pointee(seance, jour) {
  if (POINTAGE === null) {
    POINTAGE = { lignes: {}, libres: {} };
    try { const e = JSON.parse(localStorage.getItem("neruda.cahier.v1") || "null"); if (e && e.lignes) POINTAGE = e; } catch (x) { }
  }
  const p = seance + "#";
  for (const k in POINTAGE.lignes) if (k.startsWith(p)) { const v = POINTAGE.lignes[k]; if (v && (v.fait === jour || v.suite === jour)) return true; }
  for (const k in (POINTAGE.libres || {})) { const v = POINTAGE.libres[k]; if (v && !v.sup && v.onglet === seance && (v.fait === jour || v.suite === jour)) return true; }
  return false;
}
function lundi(iso) { const d = new Date(iso + "T12:00:00"); const j = (d.getDay() + 6) % 7; return EDT.plusJours(iso, -j); }
function aPointer() {
  if (!EDTD) return [];
  const a = auj(), h = maintenant();
  return EDT.semaine(EDTD.ev, lundi(a)).filter(e => e.type === "cours" && !e.annule && e.seance
    && (e.jour < a || (e.jour === a && e.fin <= h)) && !pointee(e.seance, e.jour));
}
const JOURS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
function jourLong(iso) { const d = new Date(iso + "T12:00:00"); return ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"][d.getDay()] + " " + d.getDate() + " " + MOIS[d.getMonth()]; }
function jourCourt(iso) { const d = new Date(iso + "T12:00:00"); return JOURS[d.getDay()] + " " + d.getDate(); }
const majuscule = t => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
const hFr = h => h ? h.replace(/^0/, "").replace(":", " h ").replace(/ h 00$/, " h") : "";
function heureLu(iso) { const d = new Date(iso); return isNaN(d) ? "" : jourCourt(d.toISOString().slice(0, 10)) + " à " + d.getHours() + " h " + String(d.getMinutes()).padStart(2, "0"); }

async function chargerEdt(forcer) {
  if (!EDT) return;
  try { if (!KEDT) KEDT = await cleEdt(); EDTD = await EDT.charger(KEDT, forcer); }
  catch (e) { console.warn(e); EDTD = null; }
}

// ------------------------------------------------------------------ « Maintenant »
function rendreAujourdhui() {
  const z = $("aujourdhui"), a = auj(), h = maintenant();
  const e = enCours(), p = e ? null : prochain(), f = e || p, c = classeActive();
  // à gauche : le cours en cours (ou le prochain) et ses boutons
  let sur;
  if (e) sur = '<p class="mt-sur en"><span class="pt" aria-hidden="true"></span>En cours · ' + esc(hFr(e.debut) + " – " + hFr(e.fin)) + (e.salle ? " · salle " + esc(e.salle) : "") + "</p>";
  else if (p) sur = '<p class="mt-sur">Prochain cours · ' + esc(hFr(p.debut) + " – " + hFr(p.fin)) + (p.salle ? " · salle " + esc(p.salle) : "") + "</p>";
  else sur = '<p class="mt-sur">' + esc(majuscule(jourLong(a))) + "</p>";
  let titre, sous = "";
  if (f) {
    titre = esc(EDT.etiquette(f));
    if (CLASSE && f.classe !== CLASSE) sous = "Classe choisie : " + esc(NOM_CLASSE[CLASSE]);
    else if (f.etat === "salle") sous = "Salle changée";
    else if (f.etat === "deplace") sous = "Cours déplacé";
  } else {
    titre = c ? esc(NOM_CLASSE[c]) : "Pas d'autre cours aujourd'hui";
    sous = c ? "Classe choisie dans la barre du haut" : "Choisir une classe dans la barre du haut pour l'ouvrir dans les outils.";
  }
  const s = seanceActive();
  let gauche = sur + "<h2>" + titre + "</h2>" + (sous ? '<p class="mt-sous">' + sous + "</p>" : "")
    + '<div class="mt-actions">'
    + '<a class="mt-btn fort" href="../animations/cahier-de-textes.html' + (s ? "?seance=" + encodeURIComponent(s) + "&date=" + a : "") + '" data-outil="cahier">'
    + svg("cahier") + (s ? "Pointer la séance" : "Cahier de textes") + "</a>"
    + '<a class="mt-btn" href="direct.html" data-outil="direct">' + svg("direct") + "Questions en direct</a>"
    + '<a class="mt-btn" href="comportement.html" data-outil="comportement">' + svg("comportement") + "Comportement</a>"
    + '<a class="mt-btn" href="seance.html" data-outil="seance">' + svg("guidee") + "Activités guidées</a>"
    + "</div>";
  const ap = aPointer();
  if (ap.length) gauche += '<p class="ap-alerte"><b>' + ap.length + (ap.length > 1 ? " séances à pointer" : " séance à pointer") + "</b> cette semaine : "
    + ap.slice(0, 4).map(x => '<a href="../animations/cahier-de-textes.html?seance=' + encodeURIComponent(x.seance)
      + "&date=" + x.jour + '">' + esc(jourCourt(x.jour) + " · " + EDT.etiquette(x)) + "</a>").join(", ") + (ap.length > 4 ? "…" : "") + ".</p>";
  // à droite : la journée
  let droite = "<h3>" + esc(majuscule(jourLong(a))) + "</h3>";
  if (!EDTD || !EDTD.ev.length) {
    droite += '<p class="aide">Emploi du temps Pronote pas encore relié : il arrive tout seul quand le robot GitHub est réglé, ou en important le fichier .ics de Pronote '
      + '(<button type="button" class="lien" data-action="reglages-edt">réglages</button>).</p>';
  } else {
    const l = EDT.duJour(EDTD.ev, a), cours = l.filter(x => x.type === "cours"), infos = l.filter(x => x.type !== "cours");
    if (infos.length) droite += '<p class="ap-info">' + infos.map(x => esc(x.titre + (x.debut ? " · " + hFr(x.debut) : ""))).join("<br>") + "</p>";
    if (!cours.length) droite += '<p class="vide">Pas de cours aujourd\'hui.</p>';
    cours.forEach(x => {
      const en = !x.annule && x.debut <= h && h < x.fin, fini = x.fin <= h;
      let st = "", cl = "";
      if (x.annule) { st = x.etat === "absente" ? "classe absente" : x.etat === "reporte" ? "reporté" : "annulé"; cl = " annule"; }
      else if (en) { st = "en cours"; cl = " en"; }
      else if (fini && x.seance) st = pointee(x.seance, a) ? "pointée" : "à pointer";
      else st = "à venir";
      const stc = st === "pointée" ? "ok" : st === "à pointer" ? "ap" : st === "en cours" ? "en" : "";
      const href = x.seance ? "../animations/cahier-de-textes.html?seance=" + encodeURIComponent(x.seance) + "&date=" + a : "";
      droite += (href ? '<a class="ap-creneau' + cl + '" href="' + href + '">' : '<div class="ap-creneau' + cl + '">')
        + '<span class="h">' + esc(hFr(x.debut) + " – " + hFr(x.fin)) + '</span><span class="c"><b>' + esc(EDT.etiquette(x)) + "</b>"
        + (x.salle ? ' <span class="s">· ' + esc(x.salle) + "</span>" : "") + (x.etat === "salle" ? ' <span class="s">(salle changée)</span>' : "")
        + (x.etat === "deplace" ? ' <span class="s">(déplacé)</span>' : "") + '</span><span class="st ' + stc + '">' + esc(st) + "</span>"
        + (href ? "</a>" : "</div>");
    });
    const lus = Object.values(EDTD.sources).filter(x => x && x.ok).map(x => x.lu).sort();
    droite += '<p class="ap-sous">Pronote, lu ' + esc(heureLu(lus[lus.length - 1] || "")) + (Object.values(EDTD.sources).some(x => x && x.echec) ? " · une lecture a échoué depuis" : "") + "</p>";
  }
  z.innerHTML = '<div class="mt-gauche">' + gauche + '</div><div class="mt-droite">' + droite + "</div>";
}

// ------------------------------------------------------------------ outils
function ligneOutil(o, ep) {
  const on = ep.includes("o:" + o.id);
  return '<div class="ap-ligne"><a href="' + esc(o.href) + '" data-outil="' + o.id + '"><span class="ap-ico ' + (o.rub === "classe" ? "ec" : "su") + '">'
    + svg(o.ico) + "</span><span class=\"t\"><b>" + esc(o.t) + '</b><span class="d">' + esc(o.d) + "</span></span></a>"
    + '<button type="button" class="ap-epingle' + (on ? " on" : "") + '" data-epingle="o:' + o.id + '" aria-pressed="' + on + '" aria-label="'
    + (on ? "Retirer des favoris : " : "Mettre en favori : ") + esc(o.t) + '" title="' + (on ? "Favori : en tête de la liste" : "Mettre en favori (en tête de la liste)") + '">' + svg("etoile") + "</button></div>";
}
function listeOutils(rub, titre) {
  const ep = epingles();
  const l = OUTILS.filter(o => o.rub === rub);
  const tri = l.filter(o => ep.includes("o:" + o.id)).concat(l.filter(o => !ep.includes("o:" + o.id)));
  return '<div class="ap-carte ' + (rub === "classe" ? "ec" : "su") + '"><h2>' + esc(titre) + "</h2>" + tri.map(o => ligneOutil(o, ep)).join("") + "</div>";
}
function rendreRubriques() {
  $("rubriques").innerHTML = listeOutils("classe", "En classe") + listeOutils("suivi", "Suivi des élèves");
}
$("rubriques").addEventListener("click", e => {
  const p = e.target.closest("[data-epingle]");
  if (p) basculerEpingle(p.dataset.epingle);
});

// ------------------------------------------------------------------ documents
function classeDocs() { return DOCS_TOUT ? "" : classeActive(); }
function docsFiltres() {
  if (!DOCS) return null;
  const c = classeDocs(), fil = c ? FIL_DE[c] : "";
  return DOCS.filter(d => d.type !== "donnees" && (!fil || d.fil === fil || (d.fil === "livres" && LIVRE_FIL(d.titre) === fil)));
}
function rendreDocuments() {
  const z = $("documents"), l = docsFiltres(), c = classeDocs();
  let h = '<div class="ap-doc-tete"><h2>Documents · ' + (c ? esc(NOM_CLASSE[c]) : "toutes les classes") + "</h2>"
    + (c ? '<button type="button" class="lien" data-action="docs-tout">toutes les classes</button>'
      : (classeActive() ? '<button type="button" class="lien" data-action="docs-classe">seulement ' + esc(NOM_CLASSE[classeActive()]) + "</button>" : "")) + "</div>";
  if (!l) { z.innerHTML = h + '<p class="vide">Déchiffrement de la liste des documents…</p>'; return; }
  const par = {};
  l.forEach(d => { const k = d.dossier || "retires"; (par[k] = par[k] || []).push(d); });
  h += '<div class="ap-dossiers">';
  DOSSIERS.forEach(D => {
    const n = (par[D[0]] || []).length;
    if (!n) return;
    h += '<button type="button" class="ap-dossier' + (DOSSIER_OUVERT === D[0] ? " on" : "") + '" data-dossier="' + D[0] + '" aria-expanded="'
      + (DOSSIER_OUVERT === D[0]) + '" title="' + esc(D[2]) + '">' + svg(D[0]) + "<span>" + esc(D[1]) + '</span><span class="n">' + n + "</span></button>";
  });
  h += "</div>";
  const docs = par[DOSSIER_OUVERT];
  if (!l.length) h += '<p class="vide">Aucun document pour cette classe.</p>';
  else if (!docs) h += '<p class="aide">Choisir un dossier.</p>';
  else {
    h += '<div class="ap-liste" id="liste-docs">';
    let fil = null, ch = null;
    docs.forEach(d => {                       // une classe choisie : directement les chapitres ; sinon un repli par filière
      if (!c && d.fil !== fil && d.fil !== "livres") { if (fil !== null) h += "</details>"; fil = d.fil; ch = null; h += "<details><summary>" + esc(NOM_FIL[d.fil] || d.fil) + "</summary>"; }
      if (d.fil !== "livres" && d.ch !== ch) { ch = d.ch; h += "<h4>" + esc(d.chapitre) + "</h4>"; }
      h += lienDoc(d);
    });
    if (fil !== null) h += "</details>";
    h += "</div>";
  }
  z.innerHTML = h;
}
$("documents").addEventListener("click", e => {
  const d = e.target.closest("[data-dossier]");
  if (!d) return;
  DOSSIER_OUVERT = DOSSIER_OUVERT === d.dataset.dossier ? "" : d.dataset.dossier; reglage("accueil-dossier", DOSSIER_OUVERT); rendreDocuments();
  const l = $("liste-docs"); if (l) l.scrollIntoView({ block: "nearest", behavior: "smooth" });
});
function lienDoc(d) {
  if (d.type === "lien") return '<a class="ap-doc" href="../' + esc(d.url) + '" target="_blank" rel="noopener">' + svg("anim") + "<span>" + esc(d.titre) + "</span></a>";
  return '<a class="ap-doc" href="#" data-doc="' + esc(d.id) + '">' + svg("doc") + "<span>" + esc(d.titre) + '</span><small>' + taille(d.taille) + "</small></a>";
}
const taille = n => !n ? "" : n > 1e6 ? (n / 1e6).toFixed(1).replace(".", ",") + " Mo" : Math.round(n / 1e3) + " ko";

// ------------------------------------------------------------------ recherche
const norm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/\bchapitre\s*0*(\d+)/g, "ch$1").replace(/\bch\.?\s*0*(\d+)/g, "ch$1").replace(/[^a-z0-9]+/g, " ").trim();
let INDEX = [];
function construireIndex() {
  INDEX = OUTILS.map(o => ({ t: o.t, r: o.rub === "classe" ? "En classe" : "Suivi des élèves", s: norm(o.t + " " + o.d), html: '<a href="' + esc(o.href) + '" data-outil="' + o.id + '">' }));
  (DOCS || []).filter(d => d.type !== "donnees").forEach(d => {
    const D = DOSSIERS.find(x => x[0] === d.dossier), fil = d.fil === "livres" ? LIVRE_FIL(d.titre) : d.fil;
    const synonymes = fil === "bts-crsa" ? "crsa" : fil === "bts-et" ? "et" : fil === "bts-tsma" ? "tsma" : fil === "1sti2d" ? "sti2d sti" : "";
    INDEX.push({ t: (d.chapitre && d.fil !== "livres" ? d.chapitre.replace(/^Chapitre (\d+)\s*[—-]\s*/, "Ch. $1 · ") + " — " : "") + d.titre,
      r: (D ? D[1] : "Documents") + (NOM_FIL[fil] ? " · " + NOM_FIL[fil] : ""),
      s: norm([d.titre, d.chapitre, D && D[1], NOM_FIL[fil], synonymes, d.ch].join(" ")),
      html: d.type === "lien" ? '<a href="../' + esc(d.url) + '" target="_blank" rel="noopener">' : '<a href="#" data-doc="' + esc(d.id) + '">' });
  });
  ((ELV && ELV.eleves) || []).forEach(e => {
    INDEX.push({ t: e.affiche || [e.prenom, e.nom].filter(Boolean).join(" "), r: "Élève · " + (NOM_CLASSE[e.classe] || e.classe || "") + " · tableau de bord",
      s: norm([e.prenom, e.nom, e.affiche].join(" ")), html: '<a href="tableau.html" data-eleve-classe="' + esc(e.classe || "") + '">' });
  });
}
function chercher() {
  const q = norm($("q").value), z = $("resultats");
  if (!q) { z.hidden = true; z.innerHTML = ""; return; }
  const mots = q.split(" ");
  const fil = CLASSE ? FIL_DE[CLASSE] : "";
  const l = INDEX.filter(x => mots.every(m => (" " + x.s + " ").includes(" " + m) || x.s.includes(m)));
  l.sort((a, b) => (fil && b.r.includes(NOM_FIL[fil]) ? 1 : 0) - (fil && a.r.includes(NOM_FIL[fil]) ? 1 : 0));
  z.hidden = false;
  z.innerHTML = "<h2>Résultats pour « " + esc($("q").value.trim()) + " »</h2>" + (l.length ? l.slice(0, 14).map(x => x.html.replace("<a ", '<a class="ap-res" ')
    + "<span>" + esc(x.t) + "</span><small>" + esc(x.r) + "</small></a>").join("") + (l.length > 14 ? '<p class="aide">' + (l.length - 14) + " autres : préciser la recherche.</p>" : "")
    : '<p class="vide">Rien trouvé.</p>');
}
$("q").addEventListener("input", chercher);
$("q").addEventListener("keydown", e => { if (e.key === "Escape") { $("q").value = ""; chercher(); } });

// ------------------------------------------------------------------ ouverture des documents
async function ouvrirDoc(id, lien) {
  const d = (DOCS || []).find(x => x.id === id);
  if (!d) { toast("Document introuvable : recharger la page."); return; }
  const pdf = /\.pdf$/i.test(d.nom || ""), android = /Android/i.test(navigator.userAgent);
  const w = pdf && !android ? window.open("", "_blank") : null;
  if (w) { try { w.document.write('<p style="font:16px sans-serif;padding:20px">Ouverture du document…</p>'); } catch (e) { } }
  if (lien) lien.classList.add("attente");
  try {
    const clair = await fichierPrive("../prive/" + d.id + ".enc", "prive/" + d.id, d.cle);
    const url = URL.createObjectURL(new Blob([clair], { type: pdf ? "application/pdf" : "application/octet-stream" }));
    if (w) w.location.href = url;
    else { const a = document.createElement("a"); a.href = url; a.download = d.nom; document.body.appendChild(a); a.click(); a.remove(); }
    setTimeout(() => URL.revokeObjectURL(url), 120000);
  } catch (e) {
    if (w) try { w.close(); } catch (x) { }
    toast(e && e.message === "absent" ? "Ce document est introuvable sur le site." : "Le document n'a pas pu être déchiffré.");
  }
  if (lien) lien.classList.remove("attente");
}

// ------------------------------------------------------------------ réglages (derrière le bouton du haut)
function montrerReglages(ouvrir, edt) {
  const z = $("reglages"), b = $("ouvrir-reglages");
  z.hidden = !ouvrir; b.setAttribute("aria-expanded", String(ouvrir)); b.classList.toggle("on", ouvrir);
  if (ouvrir) { if (edt) $("reglages-edt").open = true; z.scrollIntoView({ behavior: "smooth", block: "start" }); }
}
$("ouvrir-reglages").onclick = () => montrerReglages($("reglages").hidden);
$("fermer-reglages").onclick = () => montrerReglages(false);

// ------------------------------------------------------------------ clics communs
document.addEventListener("click", e => {
  const t = e.target;
  const o = t.closest("a[data-outil]");
  if (o) { const x = OUTILS.find(y => y.id === o.dataset.outil); if (x) ouvrirOutil(x, e); return; }
  const d = t.closest("a[data-doc]");
  if (d) { e.preventDefault(); ouvrirDoc(d.dataset.doc, d); return; }
  const el = t.closest("a[data-eleve-classe]");
  if (el) { if (el.dataset.eleveClasse) reglage("tableau-classe", el.dataset.eleveClasse); return; }
  const a = t.closest("[data-action]");
  if (!a) return;
  if (a.dataset.action === "reglages") montrerReglages(true);
  if (a.dataset.action === "reglages-edt") montrerReglages(true, true);
  if (a.dataset.action === "docs-tout") { DOCS_TOUT = true; rendreDocuments(); }
  if (a.dataset.action === "docs-classe") { DOCS_TOUT = false; rendreDocuments(); }
});

// ------------------------------------------------------------------ réglages de l'emploi du temps
function rendreReglages() {
  const z = $("edt-reglages");
  const S = (EDTD && EDTD.sources) || {};
  const NOMS = { neruda: "Lycée Pablo Neruda", rostand: "Lycée Rostand (TSMA)", autre: "Autre établissement" };
  let h = '<div class="ap-sources">';
  const noms = Object.keys(S);
  if (!noms.length) h += '<p class="vide">Aucun emploi du temps lu pour l\'instant.</p>';
  noms.forEach(n => {
    const s = S[n];
    h += "<p><b>" + esc(NOMS[n] || n) + "</b> : " + (s && s.ok ? esc(s.n + " évènements, lus " + heureLu(s.lu) + (s.origine === "import" ? " (fichier importé)" : " (robot)"))
      + (s.echec ? ' <span class="ap-err">— dernière lecture du robot en échec (' + esc(s.raison || "") + ")</span>" : "")
      : '<span class="ap-err">pas lu (' + esc((s && s.raison) || "inconnu") + ")</span>") + "</p>";
  });
  h += "</div>";
  h += '<p class="aide">Le <b>robot GitHub</b> lit vos deux emplois du temps Pronote vers 6 h et vers 12 h et les dépose chiffrés à côté du site. '
    + "Pour qu'il marche, une seule fois : copier la clé ci-dessous dans les secrets du dépôt (voir prof/LISEZMOI_prof.md, « Emploi du temps »). "
    + "En secours, ou pour voir tout de suite une annulation, importer le fichier .ics téléchargé depuis Pronote : il est gardé chiffré sur cet appareil.</p>";
  h += '<div class="etats"><button type="button" class="mini" id="edt-importer">Importer des fichiers .ics…</button>'
    + '<button type="button" class="mini" id="edt-relire">Relire maintenant</button>'
    + (EDTD && EDTD.local ? '<button type="button" class="mini" id="edt-oublier">Oublier le fichier importé</button>' : "")
    + '<button type="button" class="mini" id="edt-cle">Afficher la clé du robot (EDT_CLE)</button></div><div id="edt-cle-zone"></div>';
  z.innerHTML = h;
  $("edt-importer").onclick = () => $("fichier-ics").click();
  $("edt-relire").onclick = async () => { await chargerEdt(true); rendreTout(); toast("Emploi du temps relu."); };
  if ($("edt-oublier")) $("edt-oublier").onclick = async () => { EDT.oublierImport(); await chargerEdt(true); rendreTout(); };
  $("edt-cle").onclick = async () => {
    const c = await secretRobot();
    $("edt-cle-zone").innerHTML = '<p class="aide">Nom du secret : <b>EDT_CLE</b>. Valeur (à ne donner à personne d\'autre ; elle ne sert qu\'à lire '
      + "l'emploi du temps) :</p><p class=\"ap-cle\"><code>" + esc(c) + '</code> <button type="button" class="mini" id="edt-copier">Copier</button></p>';
    $("edt-copier").onclick = () => copier(c);
  };
}
$("fichier-ics").addEventListener("change", async e => {
  const fs = Array.from(e.target.files || []); e.target.value = "";
  if (!fs.length) return;
  try {
    const textes = await Promise.all(fs.map(f => f.text()));
    if (!KEDT) KEDT = await cleEdt();
    const b = await EDT.importer(KEDT, textes);
    await chargerEdt(true); rendreTout();
    toast("Importé : " + b.map(x => x.n + " évènements (" + x.src + ")").join(", ") + ".");
  } catch (x) { toast(x && x.message ? x.message : "Fichier illisible."); }
});

function rendreTout() { POINTAGE = null; rendreClasses(); rendreAujourdhui(); rendreRubriques(); rendreDocuments(); rendreReglages(); construireIndex(); chercher(); }

// ------------------------------------------------------------------ démarrage
const zone = $("verrou");
$("etat").textContent = "Accès réservé";
garde(zone).then(async () => {
  $("outils").hidden = false; $("zone-recherche").hidden = false; $("ouvrir-reglages").hidden = false;
  rendreClasses(); rendreRubriques(); rendreAujourdhui(); rendreDocuments(); rendreReglages(); construireIndex();
  await chargerEdt(false); rendreClasses(); rendreAujourdhui(); rendreDocuments(); rendreReglages();
  try {
    ELV = await eleves();
    $("etat").textContent = ELV.eleves.length + " élèves déchiffrés";
    $("etat").title = ELV.source || "";
  } catch (e) { $("etat").textContent = "Liste des élèves illisible"; }
  try {
    const t = new TextDecoder().decode(await fichierPrive("../prive/index.enc", "prive/index", "prive"));
    DOCS = JSON.parse(t);
  } catch (e) { DOCS = []; toast("La liste des documents n'a pas pu être déchiffrée."); }
  rendreDocuments(); construireIndex(); chercher();
  setInterval(() => { POINTAGE = null; rendreClasses(); rendreAujourdhui(); }, 60000);        // le créneau en cours avance avec l'heure
});
$("fermer-code").onclick = () => { fermerCode(); };
$("sortir").onclick = () => { deconnecterProf(); };
