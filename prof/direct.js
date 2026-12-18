/* =====================================================================
   direct.js — page « Questions en direct » de l'espace prof (v65.19, décembre 2026)

   Des questionnaires façon Socrative, avec les comptes du site : l'élève connecté reçoit la séance de SA
   classe sur entrainement/direct.html, sans code de salle.
     Séance      la séance en cours de la classe : piloté (question par question : réponses reçues,
                 résultats, bonne réponse, question suivante), question rapide, ou à son rythme (tableau
                 élèves × questions qui se remplit en direct, correction montrée quand on le décide).
     Préparer    les questions : bilans et prérequis du site, fichier Socrative (.xlsx, modèle d'import),
                 texte collé (format des collections), questionnaires enregistrés ; le choix des questions,
                 le mode, formatif ou noté, l'ordre mélangé, l'heure limite ; la question rapide.
     Séances passées  les résultats archivés (chiffrés) : tableau, export CSV, copie pour Pronote.
   direct.html?ecran=<classe> : l'écran du vidéoprojecteur, sans aucun nom.

   Base Firestore (règles v9) :
     direct/{classe}                  la séance telle que l'élève la voit (écrite ici) : les questions sans
                                      bonne réponse tant qu'elle n'est pas montrée (formatif : avec)
     direct/{classe}/reponses/{uid}   les réponses de chaque élève (écrites par lui), lues ici
     direct-prof/{opaque}             CHIFFRÉS : le questionnaire complet de la séance en cours (« encours »),
                                      les questionnaires enregistrés (« questionnaire »), les séances passées
                                      avec leurs réponses (« archive »)
   Les noms viennent de la liste chiffrée de l'espace prof (identifiant → nom), sur cet appareil seulement.
   ===================================================================== */
import {
  db, doc, getDoc, setDoc, deleteDoc, collection, onSnapshot, writeBatch, getDocs,
  garde, eleves, comptes, esc, reglage, idOpaque, idAleatoire, chiffrerDoc, dechiffrerDoc,
  toast, ouvrirFeuille, fermerFeuille, confirmer, copier, telecharger, csv, afficherSynchro, CLASSES_DE, FIL_DE
} from "./socle.js?v=65.24";
import * as Q from "../entrainement/direct-commun.js?v=65.37";

const $ = id => document.getElementById(id);
const SITE = "https://physique-neruda.github.io/physique/";
const PAGE_ELEVE = "entrainement/direct.html";
const LIB = { sti2d: "1re STI2D", crsa1: "BTS CRSA 1", crsa2: "BTS CRSA 2", tsma1: "BTS TSMA 1", tsma2: "BTS TSMA 2", et1: "BTS ET 1", et1a: "BTS ET 1 (apprentis)" };
const PAR = new URLSearchParams(location.search);
const ECRAN = (PAR.get("ecran") || "").replace(/[^a-z0-9]/g, "");
const ND = window.NerudaDonnees;

let R = null;                         // liste chiffrée des élèves {classes, eleves}
let CLASSE = "";
const P = {
  seance: null, meta: null, complet: null, reponses: new Map(), comptes: [], abonnements: [],
  prof: [], profLu: false,               // documents direct-prof déchiffrés : {id, sorte, …}
  brouillon: null,                       // questionnaire en préparation {titre, questions, coches, source, fil}
  groupe: "",                            // v65.27 : groupe de TP visé au lancement ("" : toute la classe)
  source: ["site", "mots", "miens", "fichier", "texte"].includes(PAR.get("source")) ? PAR.get("source") : "site",   // ?source=mots : lien du jeu Mot mystère
  rapideType: "4", vueArchive: null,
  vueEcran: ["question", "tableau", "course", "analyse"].includes(PAR.get("vue")) ? PAR.get("vue") : null,
  analyseI: 0, analyseVoir: false        // vue « Correction » de l'écran : question montrée, bonne réponse dévoilée
};

/* ------------------------------------------------------------------ outils */
const maintenant = () => Date.now();
function dateFr(ms) { const d = new Date(ms); return d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }) + " " + String(d.getHours()).padStart(2, "0") + " h " + String(d.getMinutes()).padStart(2, "0"); }
const nbFr = x => String(x).replace(".", ",");
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
function libClasse(c) { return LIB[c] || (R && R.classes && R.classes[c] && R.classes[c].libelle) || c; }
/* v65.27 : groupes de TP (G1, G2… de la liste des élèves) : une séance peut ne viser qu'un groupe de la classe */
function groupesDe(c) {
  const l = R && R.classes && R.classes[c] && Array.isArray(R.classes[c].groupes) ? R.classes[c].groupes.slice() : [];
  for (const e of (R && R.eleves) || []) if (e.classe === c && e.groupe && !l.includes(e.groupe)) l.push(e.groupe);
  return l.filter(Boolean).sort((a, b) => a.localeCompare(b, "fr", { numeric: true }));
}
const groupeDe = identifiant => { const e = R && R.eleves && R.eleves.find(x => x.id === identifiant); return e ? e.groupe || "" : ""; };
/* le groupe visé : celui de la séance ouverte, sinon celui choisi en haut de la page */
const groupeActif = () => P.seance && P.seance.etat === "ouverte" && P.seance.classe === CLASSE ? P.seance.groupe || "" : P.groupe || "";
const libCible = (c, g) => libClasse(c) + (g ? " · " + g : "");
/* identifiant → {nom, prenom} de la liste chiffrée */
function personne(identifiant, prenom) {
  const e = R && R.eleves.find(x => x.id === identifiant);
  return e ? { nom: e.nom, prenom: e.prenom, tri: e.nom + " " + e.prenom, aff: e.nom + " " + e.prenom } : { nom: "", prenom: prenom || identifiant || "?", tri: "~" + (prenom || identifiant || ""), aff: prenom || identifiant || "?" };
}
function svgQr(texte) {
  if (svgQr.m && svgQr.m[0] === texte) return svgQr.m[1];
  const r = svgQrCalcul(texte); svgQr.m = [texte, r]; return r;
}
function svgQrCalcul(texte) {
  try {
    const qr = window.qrcodegen.QrCode.encodeText(texte, window.qrcodegen.QrCode.Ecc.MEDIUM), n = qr.size, b = 2;
    let p = "";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.getModule(x, y)) p += "M" + (x + b) + " " + (y + b) + "h1v1h-1z";
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + 2 * b) + " " + (n + 2 * b) + '" role="img" aria-label="QR code"><path d="' + p + '" fill="#000"/></svg>';
  } catch (e) { return ""; }
}
const cheminProf = id => "direct-prof/" + id;
async function ecrireProf(id, objet) {
  if (objet && Array.isArray(objet.questions) && objet.questions.some(q => q && q.img)) objet = Object.assign({}, objet, { questions: await rangerImages(objet.questions) });
  const d = await chiffrerDoc(cheminProf(id), objet);
  if (d.d.length > 190000) throw new Error("trop gros pour la base (" + Math.round(d.d.length / 1000) + " ko chiffrés)");
  await setDoc(doc(db, "direct-prof", id), d);
}
/* v65.26 : images des questions, chacune dans son document chiffré (direct-prof/{id tiré de l'image}) */
const IMAGES = new Map();
async function rangerImages(questions) {
  return Promise.all(questions.map(async q => {
    if (!q || !q.img) return q;
    const id = await idOpaque("direct|image|" + q.img);
    if (!IMAGES.has(id)) { await ecrireProf(id, { sorte: "image", v: 1, img: q.img }); IMAGES.set(id, q.img); }
    const r = Object.assign({}, q, { imgId: id }); delete r.img; return r;
  }));
}
async function rendreImages(questions) {
  return Promise.all((questions || []).map(async q => {
    if (!q || q.img || !q.imgId) return q;
    let u = IMAGES.get(q.imgId);
    if (!u) try { const d = await getDoc(doc(db, "direct-prof", q.imgId)); const o = d.exists() ? await dechiffrerDoc(cheminProf(d.id), d.data()) : null; u = o && o.img; if (u) IMAGES.set(q.imgId, u); } catch (e) { }
    return u ? Object.assign({}, q, { img: u }) : q;
  }));
}
async function ouvrirEncours(o) { if (o && Array.isArray(o.questions)) o.questions = await rendreImages(o.questions); return o; }
async function lireProf() {
  const snap = await getDocs(collection(db, "direct-prof"));
  const res = [];
  for (const d of snap.docs) {
    const o = await dechiffrerDoc(cheminProf(d.id), d.data());
    if (o && o.sorte === "image") { IMAGES.set(d.id, o.img); continue; }
    if (o && o.sorte) res.push(Object.assign(o, { id: d.id }));
  }
  P.prof = res; P.profLu = true;
  return res;
}
const idEncours = classe => idOpaque("direct|encours|" + classe);

/* ------------------------------------------------------------------ la séance vue par l'élève */
function questionsPubliques(c, s) {
  if (c.mode === "rythme") return c.questions.map(q => (c.formatif || s.corrige) ? q : Q.sansReponse(q));
  /* v65.37 : jeu chrono : rien dans la salle d'attente ; la question en cours sans sa réponse tant que le chrono tourne
     (mot mystère : tous les indices d'un coup) */
  if (c.mode === "jeu") return s.phase === "attente" ? [] : c.questions.slice(0, s.cour + 1).map((q, k) => k < s.cour || s.phase !== "question" ? q
    : Q.sansReponse(q, q.t === "mot" ? (q.indices || []).length : undefined));
  return c.questions.slice(0, s.cour + 1).map((q, k) => k < s.cour || s.phase === "correction" ? (Q.connue(q) ? q : Q.sansReponse(q))
    : Q.sansReponse(q, q.t === "mot" ? (s.indice || 1) : undefined));     // mot mystère : seulement les indices déjà dévoilés
}
async function publier(maj) {
  const c = P.complet, s = Object.assign({}, P.seance, maj || {});
  s.questions = questionsPubliques(c, s);
  s.nb = c.questions.length; s.maj = maintenant();
  P.seance = s;
  debutQuestion();
  await setDoc(doc(db, "direct", c.classe), s);
}

/* ------------------------------------------------------------------ lancer, fermer */
async function lancer(quiz, opts) {
  const classe = CLASSE;
  const sid = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "") + "-" + idAleatoire().slice(0, 6);
  const c = { sorte: "encours", v: 1, classe, sid, titre: quiz.titre || "Questions en direct", mode: opts.mode, formatif: !!opts.formatif,
              melange: opts.melange !== false, fin: opts.fin || 0, fil: quiz.fil || FIL_DE[classe] || "", questions: quiz.questions, debut: maintenant() };
  if (opts.mode === "rythme" && opts.course >= 0) c.course = { n: opts.course };
  if (opts.mode === "jeu") Object.assign(c, { formatif: true, melange: false, fin: 0, jeu: Q.jeuPropre({ duree: opts.duree, n: opts.equipes, choix: opts.choix }) });
  if (P.groupe) c.groupe = P.groupe;
  await nettoyer(classe, sid);
  P.complet = c;
  await ecrireProf(await idEncours(classe), c);
  P.seance = { classe, etat: "ouverte", sid, mode: c.mode, titre: c.titre, formatif: c.formatif, fil: c.fil, cour: 0, phase: c.mode === "jeu" ? "attente" : "question",
               corrige: false, fin: c.fin, melange: c.mode === "rythme" && c.melange, indice: 1 };
  if (P.groupe) { P.seance.groupe = P.groupe; P.seance.pour = roster().map(e => e.uid); }
  if (c.course) P.seance.course = { n: c.course.n, eq: repartirEquipes(c.course.n, sid) };
  if (c.jeu) P.seance.jeu = { duree: c.jeu.duree, n: c.jeu.n, choix: c.jeu.choix, eq: c.jeu.n && c.jeu.choix === "hasard" ? repartirEquipes(c.jeu.n, sid) : {}, totaux: [], equipes: [] };
  await publier();
  montrerVue("seance");
  toast(c.mode === "jeu" ? "Partie ouverte pour " + libCible(classe, c.groupe) + " : ouvrez l'écran du vidéoprojecteur, les élèves rejoignent la salle d'attente."
    : "Séance lancée pour " + libCible(classe, c.groupe) + ".");
}
/* mode course : les élèves de la classe répartis au hasard, à tour de rôle, entre les équipes */
function repartirEquipes(n, sid) {
  if (!n) return {};
  const h = t => { let x = 2166136261; for (const ch of t) { x ^= ch.charCodeAt(0); x = Math.imul(x, 16777619) >>> 0; } return x; };
  const uids = roster().map(e => e.uid).sort((a, b) => h(sid + a) - h(sid + b)), eq = {};
  uids.forEach((u, k) => { eq[u] = k % n; });
  return eq;
}
/* les réponses d'une séance précédente (déjà archivée) ne restent pas dans la base */
async function nettoyer(classe, garderSid) {
  try {
    const snap = await getDocs(collection(db, "direct", classe, "reponses"));
    const vieux = snap.docs.filter(d => (d.data() || {}).sid !== garderSid);
    for (let i = 0; i < vieux.length; i += 400) {
      const b = writeBatch(db);
      vieux.slice(i, i + 400).forEach(d => b.delete(d.ref));
      await b.commit();
    }
  } catch (e) { console.warn("nettoyage", e); }
}
function archiveDe() {
  const c = P.complet;
  const reps = [...P.reponses.values()].filter(r => r.sid === c.sid).map(r => ({ uid: r.uid, identifiant: r.identifiant || "", prenom: r.prenom || "", r: r.r || {}, fini: r.fini === true, maj: r.maj || 0 }));
  const a = { sorte: "archive", v: 1, classe: c.classe, groupe: c.groupe || "", sid: c.sid, titre: c.titre, mode: c.mode, formatif: c.formatif, debut: c.debut, fin: maintenant(),
              questions: c.questions, reponses: reps };
  /* v65.37 : jeu chrono : réglages (durée, équipes) et nombre de questions jouées, pour refaire points et classement */
  if (c.mode === "jeu" && P.seance && P.seance.sid === c.sid) {
    const j = Q.jeuPropre(P.seance.jeu);
    a.jeu = { duree: j.duree, n: j.n, choix: j.choix, eq: j.eq }; a.joue = nbFaites(P.seance);
  }
  return a;
}
async function fermer(sansMessage) {
  if (!P.complet || !P.seance) return;
  const a = archiveDe();
  try { await ecrireProf(await idOpaque("direct|archive|" + a.sid), a); }
  catch (e) {
    // trop gros : on garde les réponses, sans les explications ni les figures
    a.questions = a.questions.map(q => Object.assign({}, q, { q: Q.sansBalises(q.q).slice(0, 300), expl: "", img: undefined }));
    await ecrireProf(await idOpaque("direct|archive|" + a.sid), a);
  }
  await publier(P.complet.mode === "jeu" ? { etat: "fermee", phase: "podium", jeu: majJeu(nbFaites(P.seance)) } : { etat: "fermee" });
  try { await deleteDoc(doc(db, "direct-prof", await idEncours(P.complet.classe))); } catch (e) { }
  P.complet = null; P.profLu = false;
  if (!sansMessage) toast("Séance fermée. Résultats dans « Séances passées ».");
}

/* ------------------------------------------------------------------ abonnements */
function desabonner() { P.abonnements.forEach(f => { try { f(); } catch (e) { } }); P.abonnements = []; }
async function suivreClasse(classe) {
  desabonner();
  CLASSE = classe; reglage("direct.classe", classe);
  P.seance = null; P.complet = null; P.reponses = new Map(); P.seanceLue = false;
  const idEc = await idEncours(classe);
  /* l'écran n'attend pas : la séance s'affiche dès qu'elle arrive, le questionnaire complet suit (abonnement ci-dessous) */
  if (!ECRAN) try { const d = await getDoc(doc(db, "direct-prof", idEc)); P.complet = d.exists() ? await ouvrirEncours(await dechiffrerDoc(cheminProf(d.id), d.data())) : null; } catch (e) { P.complet = null; }
  /* v65.22 : le questionnaire complet suivi en direct (l'écran du vidéoprojecteur voit aussi les changements de mode
     et les questions rapides ajoutées depuis le téléphone) */
  P.abonnements.push(onSnapshot(doc(db, "direct-prof", idEc), async snap => {
    if (CLASSE !== classe) return;
    const c = snap.exists() ? await ouvrirEncours(await dechiffrerDoc(cheminProf(snap.id), snap.data())) : null;
    if (c && c.sid && (!P.complet || P.complet.sid !== c.sid || JSON.stringify(c) !== JSON.stringify(P.complet))) { P.complet = c; rendreTout(); }
  }, () => { }));
  P.abonnements.push(onSnapshot(doc(db, "direct", classe), { includeMetadataChanges: true }, snap => {
    afficherSynchro($("sync"), snap.metadata);
    P.seance = snap.exists() ? snap.data() : null; P.seanceLue = true;
    debutQuestion();
    if (P.seance && P.complet && P.complet.sid !== P.seance.sid) P.complet = null;
    rendreTout();
  }, e => { console.warn(e); $("sync").textContent = "● base illisible (règles v9 publiées ?)"; }));
  P.abonnements.push(onSnapshot(collection(db, "direct", classe, "reponses"), snap => {
    P.reponses = new Map(snap.docs.map(d => [d.id, Object.assign({}, d.data() || {}, { uid: d.id })]));
    rendreTout();
  }, e => console.warn(e)));
  rendreTout();
}
function ouverte() { return P.seance && P.seance.etat === "ouverte" && P.complet && P.complet.sid === P.seance.sid; }
function reponsesSeance() { return P.complet ? [...P.reponses.values()].filter(r => r.sid === P.complet.sid) : []; }
/* les élèves de la classe (fiches de la base), pour savoir qui n'a pas répondu */
function roster() {
  const par = new Map();
  const g = groupeActif();
  for (const c of P.comptes) if (c.classe === CLASSE && c.actif !== false && !c.invite && (!g || groupeDe(c.identifiant) === g)) par.set(c.uid, { uid: c.uid, identifiant: c.identifiant || "", prenom: c.prenom || "" });
  for (const r of reponsesSeance()) if (!par.has(r.uid)) par.set(r.uid, { uid: r.uid, identifiant: r.identifiant || "", prenom: r.prenom || "" });
  return [...par.values()].map(x => Object.assign(x, personne(x.identifiant, x.prenom))).sort((a, b) => a.tri.localeCompare(b.tri, "fr"));
}

/* ------------------------------------------------------------------ rendu : séance */
function rendreTout() {
  if (ECRAN) { planifierEcran(); return; }
  rendreSeance();
  if ($("v-passees").classList.contains("on")) rendrePassees();
}
function rendreSeance() {
  const z = $("v-seance");
  $("ouvrir-ecran").hidden = !ouverte();
  if (P.seance && P.seance.etat === "ouverte" && !P.complet) {
    z.innerHTML = '<div class="carte"><h3>Séance ouverte sans son questionnaire</h3><p class="aide">La séance de ' + esc(libClasse(CLASSE))
      + " a été lancée depuis un autre appareil et son questionnaire complet est illisible ici (code enseignant différent ?). "
      + "Vous pouvez la fermer : les réponses reçues sont alors perdues.</p>"
      + '<div class="actions"><button class="gros danger" id="forcer">Fermer cette séance</button></div></div>';
    $("forcer").onclick = () => confirmer("La séance est fermée sans archiver les réponses.", async () => {
      await setDoc(doc(db, "direct", CLASSE), Object.assign({}, P.seance, { etat: "fermee", maj: maintenant() })); });
    return;
  }
  if (!ouverte()) {
    z.innerHTML = '<p class="vide">Pas de séance en cours pour ' + esc(libClasse(CLASSE)) + ".</p>"
      + '<div class="actions"><button class="gros" id="aller-prep">Préparer un questionnaire</button><button class="gros sec" id="aller-rapide">Question rapide</button></div>'
      + '<p class="aide">Les élèves répondent sur <b>' + esc(SITE + PAGE_ELEVE) + "</b> (lien aussi dans « Mon espace » quand une séance est ouverte). "
      + "Aucun code de salle : chaque élève connecté reçoit la séance de sa classe.</p>";
    $("aller-prep").onclick = () => montrerVue("preparer");
    $("aller-rapide").onclick = () => { montrerVue("preparer"); setTimeout(() => { const r = $("carte-rapide"); if (r) r.scrollIntoView({ behavior: "smooth" }); }, 50); };
    return;
  }
  const s = P.seance, c = P.complet;
  const jj = c.mode === "jeu" ? Q.jeuPropre(s.jeu) : null;
  let h = '<div class="carte"><h3>' + esc(c.titre) + "</h3><p class=\"aide\" style=\"margin:0\">" + esc(Q.MODES[c.mode]) + " · "
    + (jj ? jj.duree + " s par question" + (jj.n ? " · " + jj.n + " équipes " + (jj.choix === "eleves" ? "choisies par les élèves" : "tirées au hasard") : "") : c.formatif ? "formatif" : "noté")
    + (c.fin ? " · jusqu'à " + esc(dateFr(c.fin)) : "") + " · " + esc(libCible(CLASSE, c.groupe)) + "</p></div>";
  h += c.mode === "jeu" ? rendreJeuProf() : c.mode === "rythme" ? rendreRythme() : rendrePilote();
  h += '<div class="actions"><button class="gros sec" id="ecran2">Écran du vidéoprojecteur ↗</button><button class="gros danger" id="fermer">' + (c.mode === "jeu" ? "Arrêter la partie" : "Fermer la séance") + "</button></div>";
  z.innerHTML = h;
  brancherSeance();
  majChrono();
}
function repartition(q, i) {
  const reps = reponsesSeance().map(r => (r.r || {})[String(i)]).map(r => Q.reponsePropre(q, r)).filter(Boolean);
  const n = q.choix ? q.choix.map(() => 0) : [];
  let jnsp = 0, justes = 0;
  for (const r of reps) {
    if (r.j) jnsp++;
    if (r.c) r.c.forEach(k => { if (k < n.length) n[k]++; });
    if (Q.juste(q, r)) justes++;
  }
  return { reps, n, jnsp, justes, total: reps.length };
}
function barresHtml(q, rep, montrerBonne) {
  if (!q.choix) return "";
  let h = '<div class="barres">';
  q.choix.forEach((txt, k) => {
    const bon = montrerBonne && q.b && q.b.includes(k), p = pct(rep.n[k], rep.total);
    h += '<div class="br' + (bon ? " bon" : "") + '"><span class="l">' + (k === q.jnsp ? "?" : Q.LETTRES[k]) + '</span><div class="fond-b"><i style="width:' + p + '%"></i><span>'
      + txt + '</span></div><span class="n">' + rep.n[k] + " · " + p + " %</span></div>";
  });
  return h + "</div>";
}
function rendrePilote() {
  const s = P.seance, c = P.complet, i = s.cour, q = c.questions[i];
  if (!q) return '<p class="vide">Aucune question.</p>';
  const rep = repartition(q, i), ros = roster();
  let h = '<div class="carte"><p class="aide" style="margin:0 0 6px">' + (c.mode === "rapide" ? "Question rapide " + (i + 1) : "Question " + (i + 1) + " / " + c.questions.length)
    + " · " + esc(Q.TYPES[q.t]) + " · " + { question: "réponses ouvertes", resultats: "résultats montrés", correction: "correction montrée" }[s.phase] + "</p>";
  h += '<div class="enonce">' + q.q + Q.imageHtml(q, "q-img") + "</div>";
  h += '<div class="compte">' + rep.total + " <small>/ " + ros.length + " réponse" + (rep.total > 1 ? "s" : "") + "</small></div>";
  if (q.t === "mot") {
    const k = Math.min(s.indice || 1, q.indices.length);
    h += '<ol class="indices">' + q.indices.map((x, j) => '<li class="' + (j < k || s.phase !== "question" ? "vu" : "") + '"><small>' + esc(x.type) + "</small>" + esc(x.texte) + "</li>").join("") + "</ol>";
    h += "<p>Le mot : <b>" + esc(q.mot || "?") + "</b> · justes : <b>" + rep.justes + "</b></p>";
    h += '<div class="libres">' + reponsesSeance().filter(r => (r.r || {})[String(i)]).map(r => { const x = Q.reponsePropre(q, r.r[String(i)]), j = Q.juste(q, x);
      return '<div class="' + (j ? "ok" : "ko") + '"><b>' + esc(personne(r.identifiant, r.prenom).aff) + "</b>" + esc(Q.texteReponse(q, x)) + (x && x.k ? " <small>(indice " + x.k + ")</small>" : "") + "</div>"; }).join("") + "</div>";
  } else if (q.choix) h += barresHtml(q, rep, true);
  else if (q.t === "num") {
    h += Q.connue(q) ? "<p>Attendu : <b>" + esc(nbFr(q.num.v)) + " " + esc(q.num.u || "") + "</b> (à " + nbFr(Math.round(q.num.tol * 1000) / 10) + " % près) · justes : <b>" + rep.justes + "</b></p>" : "";
    h += '<div class="libres">' + rep.reps.map(r => "<div>" + esc(r.j ? "je ne sais pas" : nbFr(r.n)) + "</div>").join("") + "</div>";
  } else h += '<div class="libres">' + reponsesSeance().filter(r => (r.r || {})[String(i)]).map(r => "<div><b>" + esc(personne(r.identifiant, r.prenom).aff) + "</b>" + esc(Q.texteReponse(q, Q.reponsePropre(q, r.r[String(i)]))) + "</div>").join("") + "</div>";
  if (q.expl) h += '<p class="aide" style="margin:8px 0 0"><b>Explication :</b> ' + q.expl + "</p>";
  const ont = new Set(reponsesSeance().filter(r => (r.r || {})[String(i)]).map(r => r.uid));
  h += '<div class="qui">' + ros.map(e => '<span class="' + (ont.has(e.uid) ? "ok" : "") + '">' + esc(e.prenom + (e.nom ? " " + e.nom[0] + "." : "")) + "</span>").join("") + "</div>";
  h += '<div class="actions">';
  if (s.phase === "question" && q.t === "mot" && (s.indice || 1) < q.indices.length) h += '<button class="gros" id="p-indice">Indice suivant (' + ((s.indice || 1) + 1) + " / " + q.indices.length + ")</button>";
  if (s.phase === "question") h += '<button class="gros' + (q.t === "mot" ? " sec" : "") + '" id="p-resultats">Fermer les réponses et montrer les résultats</button>';
  if (s.phase === "resultats" && Q.connue(q)) h += '<button class="gros" id="p-correction">Montrer la bonne réponse</button>';
  if (s.phase === "resultats" && !Q.connue(q) && q.choix) h += '<p class="aide" style="width:100%;margin:4px 0">Bonne réponse à montrer ? Touchez-la :</p>'
    + q.choix.map((x, k) => k === q.jnsp ? "" : '<button class="mini" data-bonne="' + k + '">' + Q.LETTRES[k] + "</button>").join("");
  if (s.phase !== "question") h += '<button class="gros sec" id="p-rouvrir">Rouvrir les réponses</button>';
  if (s.phase !== "question" && c.mode !== "rapide" && i < c.questions.length - 1) h += '<button class="gros" id="p-suivante">Question suivante →</button>';
  if (c.mode === "rapide" && s.phase !== "question") h += '<button class="gros" id="p-nouvelle">Nouvelle question rapide</button>';
  h += "</div>";
  if (c.mode === "rapide") h += rapideHtml(true);
  h += "</div>";
  if (c.mode === "pilote" && c.questions.length > 1) h += '<div class="carte"><h3>Les élèves attendent chaque question ?</h3><p class="aide" style="margin:0 0 8px">Ils peuvent '
    + "avancer seuls jusqu'à la fin : toutes les questions s'ouvrent sur leur téléphone, les réponses déjà données sont gardées.</p>"
    + '<div class="actions" style="margin-top:0"><button class="gros" id="p-liberer">Laisser les élèves avancer seuls</button></div></div>';
  h += '<div class="carte"><h3>Tableau des réponses</h3>' + grilleHtml({ noms: true, juste: true, cols: s.cour + 1 })
    + '<div class="actions"><button class="gros sec" id="ecran-tab">Tableau au vidéoprojecteur ↗</button></div></div>';
  return h;
}
/* v65.22 : le tableau des réponses (élèves en lignes, questions en colonnes), comme le « live results » de Socrative.
   o.noms : vrais noms (sinon « Élève 1 »…, dans un ordre tiré au hasard mais stable) ; o.juste : couleurs juste/faux ;
   o.cachee : rang d'une question dont la correction ne se montre pas encore (piloté, réponses ouvertes) ;
   o.cols : nombre de colonnes (piloté : les questions déjà posées) ; o.ecran : version vidéoprojecteur. */
function grilleHtml(o) {
  const c = P.complet, ros = roster(), reps = new Map(reponsesSeance().map(r => [r.uid, r]));
  const qs = c.questions.slice(0, o.cols === undefined ? c.questions.length : o.cols);
  const lignes = ros.map(e => {
    const r = reps.get(e.uid), rr = r ? r.r || {} : {}, pr = {};
    qs.forEach((q, i) => { const x = Q.reponsePropre(q, rr[String(i)]); if (x) pr[i] = x; });
    return { e, r, pr, sc: Q.score(qs.map((q, i) => i === o.cachee ? Object.assign({}, q, { t: "libre" }) : q), pr) };
  });
  if (!o.noms) {
    const h = t => { let x = 2166136261; for (const ch of t) { x ^= ch.charCodeAt(0); x = Math.imul(x, 16777619) >>> 0; } return x; };
    lignes.sort((a, b) => h(c.sid + a.e.uid) - h(c.sid + b.e.uid));
  }
  const parQ = qs.map((q, i) => { let ok = 0, tot = 0; for (const l of lignes) { const x = l.pr[i]; if (x) { tot++; if (Q.juste(q, x)) ok++; } } return { ok, tot }; });
  const montre = i => o.juste && i !== o.cachee && Q.connue(qs[i]);
  let h = '<div class="grille-r tab' + (o.ecran ? " ec-grille" : "") + '"><table><thead><tr><th>Élève</th>' + qs.map((q, i) => '<th class="c" title="' + esc(Q.sansBalises(q.q).slice(0, 120)) + '">' + (i + 1) + "</th>").join("")
    + '<th class="c">' + (!o.juste ? "Rép." : o.ecran ? "Score" : "/20") + "</th>" + (c.mode === "rythme" && !o.ecran ? '<th class="c">Rendu</th>' : "") + "</tr></thead><tbody>";
  lignes.forEach((l, k) => {
    const nom = o.noms ? (o.ecran ? l.e.prenom + (l.e.nom ? " " + l.e.nom[0] + "." : "") : l.e.aff) : "Élève " + (k + 1);
    h += '<tr><td class="nom">' + esc(nom) + "</td>" + qs.map((q, i) => {
      const x = l.pr[i]; if (!x) return '<td class="c"></td>';
      const j = montre(i) ? Q.juste(q, x) : null, t = Q.texteReponse(q, x);
      const court = x.j ? "?" : q.t === "libre" ? "•" : q.t === "vf" && q.choix ? String(q.choix[(x.c || [])[0]] || t).slice(0, 1).toUpperCase() : t.length > 6 ? t.slice(0, 5) + "…" : t;
      const aff = o.ecran ? (o.texte === false ? (j === null ? "•" : "") : court) : !o.juste ? court : j === true ? "✓" : j === false ? "✗" : "•";
      return '<td class="c ' + (j === true ? "ok" : j === false ? "ko" : "att") + '"' + (o.ecran && o.texte === false ? "" : ' title="' + esc(t) + '"') + ">" + esc(aff) + "</td>";
    }).join("");
    const nr = Object.keys(l.pr).length;
    h += '<td class="num">' + (o.juste ? (!l.r || !l.sc.notees ? "" : o.ecran ? pct(l.sc.ok, l.sc.notees) + " %" : l.sc.sur20 !== null ? nbFr(l.sc.sur20) : "") : (nr ? nr + "/" + qs.length : "")) + "</td>"
      + (c.mode === "rythme" && !o.ecran ? '<td class="c">' + (l.r && l.r.fini ? "✓" : "") + "</td>" : "") + "</tr>";
  });
  h += '</tbody><tfoot><tr><th>Classe</th>' + parQ.map((x, i) => '<th class="c">' + (x.tot && montre(i) ? pct(x.ok, x.tot) + "%" : x.tot ? x.tot : "") + "</th>").join("") + "<th></th>" + (c.mode === "rythme" && !o.ecran ? "<th></th>" : "") + "</tr></tfoot></table></div>";
  return h;
}
/* mode course : une piste par équipe (ou par élève), avancée = bonnes réponses / réponses possibles */
function courseDonnees(noms) {
  const c = P.complet, co = Q.coursePropre(P.seance.course) || { n: 0, eq: {} }, ros = roster(), reps = new Map(reponsesSeance().map(r => [r.uid, r]));
  const notees = c.questions.filter(q => Q.connue(q)).length, nq = c.questions.length;
  const bilan = uid => {
    const r = reps.get(uid); let ok = 0, rep = 0;
    if (r) c.questions.forEach((q, i) => { const x = Q.reponsePropre(q, (r.r || {})[String(i)]); if (x) { rep++; if (Q.connue(q) && Q.juste(q, x)) ok++; } });
    return { ok: notees ? ok : rep, rep, fini: !!(r && r.fini), la: !!r };
  };
  const max = notees || nq;
  if (co.n) {
    const eqs = Q.EQUIPES.slice(0, co.n).map((e, k) => ({ nom: "Équipe " + e.nom, c: e.c, membres: 0, ok: 0, rep: 0, fini: 0, k }));
    for (const e of ros) { const k = Q.equipeDe(co, e.uid), b = bilan(e.uid); eqs[k].membres++; eqs[k].ok += b.ok; eqs[k].rep += b.rep; if (b.fini) eqs[k].fini++; }
    return eqs.map(e => Object.assign(e, { p: e.membres && max ? Math.min(100, Math.round(100 * e.ok / (e.membres * max))) : 0,
      detail: e.membres + " élève" + (e.membres > 1 ? "s" : "") + " · " + e.ok + " bonne" + (e.ok > 1 ? "s" : "") + " réponse" + (e.ok > 1 ? "s" : "") }));
  }
  let l = ros.map(e => Object.assign({ e }, bilan(e.uid))).filter(x => x.la);
  if (!noms) { const h = t => { let x = 2166136261; for (const ch of t) { x ^= ch.charCodeAt(0); x = Math.imul(x, 16777619) >>> 0; } return x; }; l.sort((a, b) => h(c.sid + a.e.uid) - h(c.sid + b.e.uid)); }
  return l.map((x, k) => ({ nom: noms ? x.e.prenom + (x.e.nom ? " " + x.e.nom[0] + "." : "") : "Élève " + (k + 1), c: Q.EQUIPES[k % Q.EQUIPES.length].c,
    p: max ? Math.min(100, Math.round(100 * x.ok / max)) : 0, ok: x.ok, detail: x.ok + " / " + max }));
}
function courseHtml(o) {
  const l = courseDonnees(o.noms);
  if (!l.length) return '<p class="' + (o.ecran ? "ec-msg" : "aide") + '">La course commence dès les premières réponses.</p>';
  const best = Math.max(...l.map(x => x.p));
  return '<div class="course' + (o.ecran ? " ec-course" : "") + '" style="--n:' + l.length + '">' + l.map(x =>
    '<div class="piste" style="--c:' + x.c + '"><span class="nom">' + esc(x.nom) + (o.ecran ? "" : "<small>" + esc(x.detail) + "</small>") + '</span><div class="voie"><i style="width:' + x.p + '%"></i><span class="fusee" style="left:' + x.p + '%">' + (x.p >= 100 ? "🏆" : "🚀") + "</span></div>"
    + '<span class="p' + (x.p === best && best > 0 ? " tete" : "") + '">' + x.p + " %</span></div>").join("") + "</div>";
}
function rendreRythme() {
  const c = P.complet, s = P.seance, ros = roster(), reps = new Map(reponsesSeance().map(r => [r.uid, r]));
  const parQ = c.questions.map((q, i) => { let ok = 0, tot = 0; for (const r of reps.values()) { const x = Q.reponsePropre(q, (r.r || {})[String(i)]); if (x) { tot++; if (Q.juste(q, x)) ok++; } } return { ok, tot }; });
  const rendus = [...reps.values()].filter(r => r.fini).length;
  let h = '<div class="carte"><div class="compte">' + reps.size + " <small>/ " + ros.length + " élèves ont commencé · " + rendus + " rendu" + (rendus > 1 ? "s" : "") + "</small></div>";
  h += '<p class="aide" style="margin:4px 0 8px">Les élèves avancent seuls, sans rien attendre de vous. Le tableau se remplit au fil des réponses.</p>';
  if (s.course) h += '<h3 style="margin:10px 0 6px">Course ' + (s.course.n ? "par équipes (" + s.course.n + ")" : "chacun pour soi") + "</h3>" + courseHtml({ noms: true })
    + '<div class="actions"><button class="gros sec" id="ecran-course">Course au vidéoprojecteur ↗</button></div><h3 style="margin:14px 0 6px">Tableau des réponses</h3>';
  h += grilleHtml({ noms: true, juste: true });
  const libres = c.questions.map((q, i) => ({ q, i })).filter(x => x.q.t === "libre");
  for (const { q, i } of libres) {
    const lignes = ros.map(e => { const r = reps.get(e.uid), x = r ? Q.reponsePropre(q, (r.r || {})[String(i)]) : null; return x ? "<div><b>" + esc(e.aff) + "</b>" + esc(Q.texteReponse(q, x)) + "</div>" : ""; }).join("");
    if (lignes) h += '<p class="aide" style="margin:12px 0 4px"><b>Question ' + (i + 1) + " (réponse courte) :</b> " + esc(Q.sansBalises(q.q).slice(0, 140)) + '</p><div class="libres">' + lignes + "</div>";
  }
  const plusRatees = parQ.map((x, i) => ({ i, t: x.tot ? x.ok / x.tot : 1, tot: x.tot })).filter(x => x.tot && Q.connue(c.questions[x.i])).sort((a, b) => a.t - b.t).slice(0, 3);
  if (plusRatees.length) h += '<p class="aide"><b>Les plus ratées :</b> ' + plusRatees.map(x => "n° " + (x.i + 1) + " (" + Math.round(x.t * 100) + " % de réussite)").join(", ") + ".</p>";
  h += '<div class="actions"><button class="gros sec" id="ecran-tab">Tableau au vidéoprojecteur ↗</button><button class="gros sec" id="ecran-an">Correction au vidéoprojecteur ↗</button>' + (c.formatif ? "" : s.corrige ? '<button class="gros sec" id="r-cacher">Cacher la correction</button>' : '<button class="gros" id="r-corriger">Montrer la correction aux élèves</button>') + "</div></div>";
  return h;
}
function brancherSeance() {
  const s = P.seance, c = P.complet;
  const ec = () => window.open("direct.html?ecran=" + encodeURIComponent(CLASSE), "ecran-direct");
  if ($("ecran2")) $("ecran2").onclick = ec;
  $("fermer").onclick = () => confirmer("Les élèves ne peuvent plus répondre. Les résultats sont archivés dans « Séances passées ».", () => fermer().catch(e => toast("Échec : " + e.message)), { libelle: "Fermer la séance", danger: false });
  const on = (id, f) => { const b = $(id); if (b) b.onclick = () => f().catch(e => { console.error(e); toast("Échec : " + e.message); }); };
  on("p-resultats", () => publier({ phase: "resultats" }));
  on("p-correction", () => publier({ phase: "correction" }));
  on("p-rouvrir", () => publier({ phase: "question" }));
  on("p-suivante", () => publier({ cour: s.cour + 1, phase: "question", indice: 1 }));
  on("p-indice", () => publier({ indice: (s.indice || 1) + 1 }));
  on("p-liberer", async () => {
    c.mode = "rythme"; await ecrireProf(await idEncours(CLASSE), c);
    await publier({ mode: "rythme", melange: false, corrige: false, phase: "question" });
    toast("Les élèves avancent seuls jusqu'à la fin.");
  });
  const et = $("ecran-tab"); if (et) et.onclick = () => window.open("direct.html?ecran=" + encodeURIComponent(CLASSE) + "&vue=tableau", "ecran-direct");
  const ean = $("ecran-an"); if (ean) ean.onclick = () => window.open("direct.html?ecran=" + encodeURIComponent(CLASSE) + "&vue=analyse", "ecran-direct");
  const ecc = $("ecran-course"); if (ecc) ecc.onclick = () => window.open("direct.html?ecran=" + encodeURIComponent(CLASSE) + "&vue=course", "ecran-direct");
  on("r-corriger", () => publier({ corrige: true }));
  on("r-cacher", () => publier({ corrige: false }));
  on("p-nouvelle", async () => { const q = questionRapide(); c.questions.push(q); await ecrireProf(await idEncours(CLASSE), c); await publier({ cour: c.questions.length - 1, phase: "question" }); });
  document.querySelectorAll("[data-bonne]").forEach(b => b.onclick = async () => {
    const q = c.questions[s.cour]; q.b = [+b.dataset.bonne];
    await ecrireProf(await idEncours(CLASSE), c); await publier({ phase: "correction" });
  });
  brancherRapide();
  brancherJeu($("v-seance"));
}

/* ------------------------------------------------------------------ jeu chrono (v65.37), façon Kahoot
   salle d'attente (les élèves rejoignent, QR code) → question (chrono, propositions en couleur) → correction
   (répartition des réponses, bonne réponse, explication) → classement (les 5 premiers) → question suivante … → podium.
   Le chrono de chaque appareil part quand il reçoit la question : rien ne dépend de l'heure des appareils.
   L'écran du vidéoprojecteur et la page du professeur peuvent tous deux mener la partie (mêmes boutons) ;
   à la fin du chrono, ou quand tous les joueurs ont répondu, la correction s'affiche toute seule. */
const J = () => Q.jeuPropre(P.seance && P.seance.jeu);
const enJeu = () => !!(P.seance && P.seance.etat === "ouverte" && P.seance.mode === "jeu" && P.complet && P.complet.sid === P.seance.sid);
/* questions dont la correction est faite (comptent dans les points) */
function nbFaites(s) { return !s ? 0 : ["correction", "classement", "podium"].includes(s.phase) ? (s.cour || 0) + 1 : s.cour || 0; }
const DEBUTS = (() => { try { return new Map(JSON.parse(sessionStorage.getItem("direct.debuts") || "[]")); } catch (e) { return new Map(); } })();
/* l'heure (de cet appareil) où il a vu s'ouvrir la question en cours */
function debutQuestion() {
  const s = P.seance;
  if (!s || s.mode !== "jeu" || s.etat !== "ouverte" || s.phase !== "question") return 0;
  const k = s.sid + "|" + s.cour;
  if (!DEBUTS.has(k)) {
    DEBUTS.set(k, maintenant());
    try { sessionStorage.setItem("direct.debuts", JSON.stringify([...DEBUTS].slice(-60))); } catch (e) { }
  }
  return DEBUTS.get(k);
}
function resteMs() { const t0 = debutQuestion(); return t0 ? Math.max(0, J().duree * 1000 - (maintenant() - t0)) : 0; }
/* les joueurs : les élèves qui ont rejoint la partie (leur fiche de réponses existe) */
function joueurs() {
  const sid = P.seance && P.seance.sid;
  return [...P.reponses.values()].filter(r => r.sid === sid).map(r => Object.assign({ uid: r.uid, r: r.r || {} }, personne(r.identifiant, r.prenom)));
}
/* sur l'écran : prénom et initiale, ou (noms masqués) « Joueur 7 », numéro fixe pendant toute la partie */
function nomJoueur(x, noms) {
  if (noms) return (x.prenom || "?") + (x.nom ? " " + x.nom[0] + "." : "");
  return "Joueur " + (joueurs().map(y => y.uid).sort().indexOf(x.uid) + 1);
}
/* les questions de la partie : le questionnaire complet, ou (partie fermée) celles publiées, réponses comprises */
function questionsJeu() {
  return P.complet && P.seance && P.complet.sid === P.seance.sid ? P.complet.questions : ((P.seance && P.seance.questions) || []).map(q => Q.normaliser(q) || { t: "libre", q: "" });
}
function classementActuel(nb) {
  const js = joueurs(), par = new Map(js.map(x => [x.uid, x]));
  const cl = Q.classementJeu(questionsJeu(), js, nb === undefined ? nbFaites(P.seance) : nb, J());
  cl.joueurs.forEach(x => Object.assign(x, par.get(x.uid) || {}, { uid: x.uid }));
  return cl;
}
/* ce que le téléphone de l'élève lit pour connaître son rang : les totaux, sans nom */
function majJeu(nb) {
  const cl = classementActuel(nb);
  return Object.assign({}, P.seance.jeu || {}, { totaux: cl.joueurs.map(x => x.total), equipes: cl.equipes.map(e => ({ k: e.k, total: e.total, membres: e.membres })) });
}
function ontRepondu(i) { return joueurs().filter(x => x.r && x.r[String(i)]).length; }
/* la prochaine étape de la partie, la même sur la page du professeur et sur l'écran */
function suiteJeu() {
  const s = P.seance, n = P.complet.questions.length, der = s.cour >= n - 1;
  return {
    attente: { t: "Commencer la partie ▶", f: () => publier({ phase: "question", cour: 0 }) },
    question: { t: "Arrêter le chrono", f: () => publier({ phase: "correction", jeu: majJeu(s.cour + 1) }) },
    correction: { t: "Classement →", f: () => publier({ phase: "classement", jeu: majJeu(s.cour + 1) }) },
    classement: der ? { t: "Podium final 🏆", f: () => publier({ phase: "podium", jeu: majJeu(s.cour + 1) }) }
      : { t: "Question suivante →", f: () => publier({ phase: "question", cour: s.cour + 1, indice: 1, jeu: majJeu(s.cour + 1) }) },
    podium: { t: "Terminer et archiver", f: () => fermer() }
  }[s.phase] || null;
}
let enCours = false, dernierClic = 0;
function brancherJeu(zone) {
  if (!zone) return;
  zone.querySelectorAll("[data-jeu]").forEach(b => b.onclick = async () => {
    b.blur();
    if (enCours || !enJeu() || maintenant() - dernierClic < 700) return;       // un double appui ne saute pas une étape
    const sj = suiteJeu(); if (!sj) return;
    enCours = true; dernierClic = maintenant();
    try { await sj.f(); } catch (e) { console.error(e); toast("Échec : " + e.message); } finally { enCours = false; }
  });
  zone.querySelectorAll("[data-jeu-sauter]").forEach(b => b.onclick = async () => {
    b.blur();
    if (enCours || !enJeu() || P.seance.phase !== "correction" || maintenant() - dernierClic < 700) return;
    const s = P.seance; enCours = true; dernierClic = maintenant();
    try { await (s.cour >= P.complet.questions.length - 1 ? publier({ phase: "podium", jeu: majJeu(s.cour + 1) }) : publier({ phase: "question", cour: s.cour + 1, indice: 1, jeu: majJeu(s.cour + 1) })); }
    catch (e) { toast("Échec : " + e.message); } finally { enCours = false; }
  });
}
/* chaque quart de seconde : le chrono, et la correction toute seule à la fin du temps ou quand tous ont répondu */
let dernierAuto = "";
setInterval(() => {
  if (!enJeu() || P.seance.phase !== "question") return;
  majChrono();
  const s = P.seance, k = s.sid + "|" + s.cour, nj = joueurs().length;
  const fini = resteMs() <= 0 || (nj > 0 && ontRepondu(s.cour) >= nj);
  if (fini && dernierAuto !== k && !enCours) {
    dernierAuto = k;
    /* un petit délai : les dernières réponses parties juste avant la fin ont le temps d'arriver */
    setTimeout(() => {
      if (!enJeu() || P.seance.phase !== "question" || P.seance.sid + "|" + P.seance.cour !== k) return;
      publier({ phase: "correction", jeu: majJeu(P.seance.cour + 1) }).catch(e => console.warn(e));
    }, resteMs() <= 0 ? 1200 : 300);
  }
}, 250);
function majChrono() {
  if (!enJeu()) return;
  if (ECRAN) { planifierEcran(); return; }
  const el = $("jeu-chrono"), b = $("jeu-chrono-b");
  if (!el) return;
  const r = P.seance.phase === "question" ? resteMs() : 0;
  el.textContent = P.seance.phase === "question" ? Math.ceil(r / 1000) + " s" : "";
  if (b) b.style.width = (P.seance.phase === "question" ? r / (J().duree * 10) : 0) + "%";
  const n = $("jeu-ont"); if (n && P.seance.phase === "question") n.textContent = ontRepondu(P.seance.cour) + " / " + joueurs().length;
}
const PHASES_JEU = { attente: "Salle d'attente : les élèves rejoignent la partie", question: "Chrono en cours", correction: "Correction", classement: "Classement", podium: "Podium final" };
function rendreJeuProf() {
  const s = P.seance, c = P.complet, j = J(), js = joueurs(), i = s.cour, q = c.questions[i], sj = suiteJeu();
  let h = '<div class="carte jeu-prof"><p class="aide" style="margin:0 0 6px">' + (s.phase === "attente" ? "" : "Question " + (i + 1) + " / " + c.questions.length + " · ") + esc(PHASES_JEU[s.phase] || "") + "</p>";
  if (s.phase === "attente") {
    h += '<div class="compte">' + js.length + " <small>joueur" + (js.length > 1 ? "s" : "") + " · " + roster().length + " élèves dans " + esc(libCible(CLASSE, s.groupe)) + "</small></div>";
    h += '<div class="qui">' + js.map(x => '<span class="ok">' + esc(x.prenom + (x.nom ? " " + x.nom[0] + "." : "")) + "</span>").join("") + "</div>";
    if (j.n) h += equipesSalleHtml(false);
    h += '<p class="aide">Les élèves ouvrent <b>' + esc(SITE + PAGE_ELEVE) + "</b> (QR code au vidéoprojecteur) : ils arrivent ici dès que la page est ouverte.</p>";
  } else if (q) {
    h += '<div class="enonce">' + q.q + Q.imageHtml(q, "q-img") + "</div>";
    if (s.phase === "question") h += '<div class="jeu-ch"><span id="jeu-chrono"></span><div class="jeu-chb"><i id="jeu-chrono-b"></i></div><span class="compte" style="font-size:20px"><span id="jeu-ont">'
      + ontRepondu(i) + " / " + js.length + "</span> <small>réponses</small></span></div>";
    else {
      const rep = repartition(q, i);
      h += q.choix ? barresHtml(q, rep, true) : reponsesTexte(q, rep);
      if (q.expl) h += '<p class="aide" style="margin:8px 0 0"><b>Explication :</b> ' + q.expl + "</p>";
    }
  }
  h += '<div class="actions">' + (sj ? '<button class="gros" data-jeu="1">' + esc(sj.t) + "</button>" : "")
    + (s.phase === "correction" ? '<button class="gros sec" data-jeu-sauter="1">Sans le classement : ' + (i >= c.questions.length - 1 ? "podium" : "question suivante") + "</button>" : "") + "</div></div>";
  if (s.phase !== "attente") {
    const cl = classementActuel();
    h += '<div class="carte"><h3>' + (s.phase === "podium" ? "Classement final" : "Classement après " + nbFaites(s) + " question" + (nbFaites(s) > 1 ? "s" : "")) + "</h3>";
    if (j.n) h += '<div class="jeu-l">' + cl.equipes.map(e => '<div style="--c:' + e.c + '"><b>' + e.rang + ".</b><span>" + esc(e.nom) + " <small>(" + e.membres + ")</small></span><b>" + Q.pointsFr(e.total) + "</b></div>").join("") + "</div>";
    h += '<div class="jeu-l">' + cl.joueurs.slice(0, s.phase === "podium" ? 40 : 10).map(x => "<div><b>" + x.rang + ".</b><span>" + esc(x.aff) + (x.serie >= 2 ? " <small>🔥 " + x.serie + "</small>" : "") + "</span><b>"
      + Q.pointsFr(x.total) + "</b></div>").join("") + "</div>" + (cl.joueurs.length > 10 && s.phase !== "podium" ? '<p class="aide">… et ' + (cl.joueurs.length - 10) + " autres.</p>" : "") + "</div>";
    h += '<div class="carte"><h3>Tableau des réponses</h3>' + grilleHtml({ noms: true, juste: true, cols: Math.min(c.questions.length, s.cour + 1), cachee: s.phase === "question" ? s.cour : undefined }) + "</div>";
  }
  return h;
}
function reponsesTexte(q, rep) {
  if (q.t === "num") return (Q.connue(q) ? "<p>Attendu : <b>" + esc(nbFr(q.num.v)) + " " + esc(q.num.u || "") + "</b> · justes : <b>" + rep.justes + "</b></p>" : "")
    + '<div class="libres">' + rep.reps.map(r => "<div>" + esc(r.j ? "je ne sais pas" : nbFr(r.n)) + "</div>").join("") + "</div>";
  if (q.t === "mot") return "<p>Le mot : <b>" + esc(q.mot || "?") + "</b> · justes : <b>" + rep.justes + "</b></p>";
  return '<div class="libres">' + rep.reps.map(r => "<div>" + esc(r.j ? "je ne sais pas" : r.x) + "</div>").join("") + "</div>";
}
/* les équipes dans la salle d'attente (combien de joueurs dans chacune) */
function equipesSalleHtml(ecran) {
  const j = J(), cpt = Q.EQUIPES.slice(0, j.n).map(() => 0);
  for (const x of joueurs()) { const k = Q.equipeJeu(j, x.uid, x.r); if (k >= 0) cpt[k]++; }
  return '<div class="' + (ecran ? "jec-eqs" : "qui") + '">' + Q.EQUIPES.slice(0, j.n).map((e, k) => '<span style="--c:' + e.c + '" class="eq">Équipe ' + esc(e.nom) + " · " + cpt[k] + "</span>").join("") + "</div>";
}
/* l'écran du vidéoprojecteur pendant la partie */
function rendreEcranJeu(z, s) {
  const c = P.complet, j = J(), js = joueurs(), noms = reglage("direct.ecranNoms") !== "non", i = s.cour;
  const qs = c && c.sid === s.sid ? c.questions : (s.questions || []).map(q => Q.normaliser(q) || { t: "libre", q: "" });
  const q = qs[i], url = SITE + PAGE_ELEVE, sj = c && c.sid === s.sid ? suiteJeu() : null;
  let h = '<div class="ec jec ph-' + esc(s.phase) + '"><div class="ec-haut"><h1>' + esc(s.titre) + "</h1>";
  const bas = extra => '<div class="ec-bas"><span>' + esc(libCible(CLASSE, s.groupe)) + " · " + j.duree + ' s par question</span><span class="ec-b">' + (extra || "")
    + (s.phase === "correction" ? '<button type="button" data-jeu-sauter="1">Sans le classement</button>' : "")
    + '<button type="button" id="ec-noms">' + (noms ? "Masquer les noms" : "Afficher les noms") + '</button><button type="button" id="plein">Plein écran</button>'
    + (sj ? '<button type="button" class="fort" id="jeu-suite" data-jeu="1">' + esc(sj.t) + "</button>" : "") + "</span></div></div>";
  if (s.phase === "attente") {
    h += '<span class="n">' + js.length + " <small>joueur" + (js.length > 1 ? "s" : "") + "</small></span></div>";
    h += '<div class="ec-corps"><div class="ec-q"><p class="jec-titre">Rejoignez la partie sur votre téléphone</p><p class="ec-msg">Connectez-vous au site, puis ouvrez <b>Questions en direct</b> (bandeau en haut de Mon espace) ou flashez le QR code.</p>'
      + (j.n ? equipesSalleHtml(true) : "")
      + '<div class="jec-noms">' + js.map((x, k) => "<span>" + esc(nomJoueur(x, noms)) + "</span>").join("") + "</div></div>"
      + '<div class="ec-qr">' + svgQr(url) + "<code>" + esc(url) + "</code></div></div>";
    poser(z, h + bas()); brancherEcran(); return;
  }
  if (s.phase === "podium") {
    const cl = classementActuel();
    h += '<span class="n">' + js.length + " <small>joueurs</small></span></div>";
    const l = j.n ? cl.equipes.map(e => ({ nom: e.nom, c: e.c, total: e.total, rang: e.rang, sous: e.membres + " joueur" + (e.membres > 1 ? "s" : "") }))
      : cl.joueurs.map((x, k) => ({ nom: nomJoueur(x, noms), total: x.total, rang: x.rang, sous: x.justes + " / " + x.notees + " justes" }));
    const marche = (x, pl) => x ? '<div class="jec-m m' + pl + '"' + (x.c ? ' style="--c:' + x.c + '"' : "") + '><span class="nm">' + esc(x.nom) + '</span><span class="pt">' + Q.pointsFr(x.total) + '</span><small>' + esc(x.sous) + '</small><div class="socle">' + ["", "🥇", "🥈", "🥉"][pl] + "</div></div>" : '<div class="jec-m m' + pl + ' vide"></div>';
    h += '<div class="ec-corps jec-podium"><div class="jec-marches">' + marche(l[1], 2) + marche(l[0], 1) + marche(l[2], 3) + "</div>"
      + (l.length > 3 ? '<div class="jec-suite">' + l.slice(3, 8).map(x => "<span>" + x.rang + ". " + esc(x.nom) + " · " + Q.pointsFr(x.total) + "</span>").join("") + "</div>" : "")
      + (j.n && cl.joueurs.length ? '<div class="jec-suite"><span>Meilleurs joueurs :</span>' + cl.joueurs.slice(0, 3).map(x => '<span style="border-left:.5vw solid ' + (x.eq >= 0 ? Q.EQUIPES[x.eq].c : "#2f7fc1") + '">' + x.rang + ". " + esc(nomJoueur(x, noms)) + " · " + Q.pointsFr(x.total) + "</span>").join("") + "</div>" : "") + "</div>";
    poser(z, h + bas()); brancherEcran(); return;
  }
  if (!q) { poser(z, h + '</div><div class="ec-corps"><p class="ec-msg">La question arrive…</p></div>' + bas()); brancherEcran(); return; }
  if (s.phase === "classement") {
    const cl = classementActuel();
    h += '<span class="n">Après la question ' + (i + 1) + " <small>/ " + qs.length + "</small></span></div>";
    h += '<div class="ec-corps jec-cl"><p class="jec-titre">Classement</p>';
    if (j.n) h += '<div class="jec-lignes">' + cl.equipes.map(e => '<div class="jec-li" style="--c:' + e.c + '"><b>' + e.rang + '</b><span class="nm">' + esc(e.nom) + "</span>"
      + '<span class="g">' + (e.gain ? "+" + Q.pointsFr(e.gain) : "") + '</span><span class="pt">' + Q.pointsFr(e.total) + "</span></div>").join("") + "</div>";
    h += '<div class="jec-lignes' + (j.n ? " petit" : "") + '">' + cl.joueurs.slice(0, j.n ? 3 : 5).map((x, k) => '<div class="jec-li"' + (x.eq >= 0 ? ' style="--c:' + Q.EQUIPES[x.eq].c + '"' : "") + '><b>' + x.rang + '</b><span class="nm">' + esc(nomJoueur(x, noms))
      + (x.serie >= 2 ? ' <small>🔥 ' + x.serie + " d'affilée</small>" : "") + '</span><span class="g">' + (x.gain ? "+" + Q.pointsFr(x.gain) : "") + '</span><span class="pt">' + Q.pointsFr(x.total) + "</span></div>").join("") + "</div></div>";
    poser(z, h + bas()); brancherEcran(); return;
  }
  const rep = repartition(q, i), voir = s.phase === "correction", bonne = voir && Q.connue(q);
  const reste = s.phase === "question" ? resteMs() : 0;
  h += '<span class="n">' + (voir ? rep.total : ontRepondu(i)) + " <small>/ " + js.length + " réponses</small></span></div>";
  h += '<div class="ec-corps jec-corps"><div class="ec-q"><p class="ec-msg ec-num">Question ' + (i + 1) + " / " + qs.length
    + (bonne && rep.total ? ' · <b class="ec-ok">' + pct(rep.justes, rep.total) + " % de réponses justes</b>" : "") + "</p>";
  h += '<div class="e">' + q.q + Q.imageHtml(q, "q-img") + "</div>";
  if (s.phase === "question") h += '<div class="jec-chrono"><span>' + Math.ceil(reste / 1000) + '</span><div><i style="width:' + (reste / (j.duree * 10)).toFixed(1) + '%"></i></div></div>';
  if (q.choix) {
    const max = Math.max(1, ...rep.n);
    if (voir) h += '<div class="jec-histo">' + q.choix.map((t, k) => { const f = k === q.jnsp ? { f: "?", c: "#6b7785" } : Q.FORMES[k];
      return '<div class="' + (bonne && q.b.includes(k) ? "bon" : bonne ? "terne" : "") + '" style="--c:' + f.c + '"><span class="v">' + rep.n[k] + '</span><i style="height:' + Math.round(rep.n[k] / max * 100) + '%"></i><span class="f">' + f.f + (bonne && q.b.includes(k) ? " ✓" : "") + "</span></div>"; }).join("") + "</div>";
    h += '<div class="jec-tuiles">' + q.choix.map((t, k) => { const f = k === q.jnsp ? { f: "?", c: "#6b7785" } : Q.FORMES[k];
      return '<div class="jec-t' + (bonne ? (q.b.includes(k) ? " bon" : " terne") : "") + '" style="--c:' + f.c + '"><span class="f">' + f.f + "</span><span>" + t + "</span>" + (bonne && q.b.includes(k) ? '<span class="ok">✓</span>' : "") + "</div>"; }).join("") + "</div>";
  } else if (q.t === "mot") h += reponsesEcran(q, rep, voir, bonne);
  else if (voir) h += reponsesEcran(q, rep, true, bonne);
  else h += '<p class="ec-msg">' + (q.t === "num" ? "Réponse : un nombre, à taper sur le téléphone." : "Réponse à taper sur le téléphone.") + "</p>";
  if (bonne && q.expl && q.choix) h += '<div class="ec-expl">' + q.expl + "</div>";
  h += "</div></div>";
  poser(z, h + bas()); brancherEcran();
}

/* ------------------------------------------------------------------ question rapide */
const RAPIDES = { "2": "A ou B", "3": "A, B, C", "4": "A à D", "5": "A à E", vf: "Vrai / faux", num: "Nombre", libre: "Réponse courte" };
function rapideHtml(dansSeance) {
  return (dansSeance ? '<h3 style="margin-top:16px">Question suivante</h3>' : "")
    + '<div class="rapide-t seg">' + Object.entries(RAPIDES).map(([k, v]) => '<button type="button" class="' + (P.rapideType === k ? "on" : "") + '" data-rapide="' + k + '">' + esc(v) + "</button>").join("") + "</div>"
    + '<label class="lab" for="rapide-q">Question affichée (facultatif : sinon « Question posée à l\'oral »)</label><input class="champ-texte" id="rapide-q" autocomplete="off">';
}
function questionRapide() {
  const t = P.rapideType, champ = $("rapide-q"), txt = champ ? champ.value.trim() : "";
  const q = { q: txt ? Q.texteVersHtml(txt) : "Question posée à l'oral" };
  if (t === "vf") Object.assign(q, { t: "vf", choix: ["Vrai", "Faux"] });
  else if (t === "num") Object.assign(q, { t: "num" });
  else if (t === "libre") Object.assign(q, { t: "libre" });
  else Object.assign(q, { t: "qcu", choix: Q.LETTRES.slice(0, +t).split("") });
  return Q.normaliser(q);
}
function brancherRapide() {
  document.querySelectorAll("[data-rapide]").forEach(b => b.onclick = () => {
    P.rapideType = b.dataset.rapide;
    document.querySelectorAll("[data-rapide]").forEach(x => x.classList.toggle("on", x === b));
  });
}

/* ------------------------------------------------------------------ rendu : préparer */
async function qcmDuSite(fil) {
  try {
    const cat = await ND.catalogue();
    return (cat.DOCUMENTS || []).filter(d => d.type === "qcm" && d.filiere === fil).map(d => {
      const m = /[?&]ch=([^&]+)/.exec(d.fichier || ""), t = /type=([a-z]+)/.exec(d.fichier || "");
      return { ch: m ? m[1] : "", type: t && t[1] === "prerequis" ? "prerequis" : "bilan", chapitre: d.chapitre || "", titre: d.titre || "" };
    }).filter(x => x.ch);
  } catch (e) { console.warn(e); return []; }
}
/* les listes du jeu Mot mystère de la filière (jeux/mots/mots-<filière>.js, en clair) */
const LISTES_MOTS = {};
function listesMots(fil) {
  if (!fil) return Promise.resolve([]);
  if (!LISTES_MOTS[fil]) LISTES_MOTS[fil] = new Promise(ok => {
    const sc = document.createElement("script");
    sc.src = "../jeux/mots/mots-" + fil + ".js?v=2.1";
    sc.onload = sc.onerror = () => ok((window.MOTS_MYSTERE || []).filter(e => e.classe === fil)
      .sort((a, b) => a.chapitre.localeCompare(b.chapitre, "fr", { numeric: true }))
      .map(e => ({ chapitre: e.chapitre, titre: e.titre || e.chapitre, mots: Q.lireMots(e.texte) })).filter(e => e.mots.length));
    document.head.appendChild(sc);
  });
  return LISTES_MOTS[fil];
}
async function rendrePreparer() {
  const z = $("v-preparer"), fil = FIL_DE[CLASSE] || "";
  const SOURCES = { site: "Bilans du site", mots: "Mot mystère", miens: "Mes questionnaires", fichier: "Fichier Socrative", texte: "Coller du texte" };
  let h = '<div class="carte"><h3>1. Les questions</h3><div class="seg" style="margin-bottom:10px">' + Object.entries(SOURCES).map(([k, v]) => '<button type="button" data-src="' + k + '" class="' + (P.source === k ? "on" : "") + '">' + v + "</button>").join("") + "</div>";
  h += '<div id="src-zone"><p class="vide">…</p></div></div>';
  h += '<div id="brouillon"></div>';
  h += '<div class="carte" id="carte-rapide"><h3>Question rapide</h3><p class="aide" style="margin-top:0">Rien à préparer : la question se pose à l\'oral ou au tableau, les élèves répondent sur leur téléphone. Les suivantes s\'enchaînent depuis la séance.</p>'
    + rapideHtml(false) + '<div class="actions"><button class="gros" id="rapide-go">Poser la question à ' + esc(libCible(CLASSE, P.groupe)) + "</button></div></div>";
  z.innerHTML = h;
  z.querySelectorAll("[data-src]").forEach(b => b.onclick = () => { P.source = b.dataset.src; rendrePreparer(); });
  brancherRapide();
  $("rapide-go").onclick = () => avantLancer(() => lancer({ titre: "Questions rapides", questions: [questionRapide()], fil }, { mode: "rapide", formatif: false }));
  const sz = $("src-zone");
  if (P.source === "site") {
    const liste = await qcmDuSite(fil);
    if (!liste.length) { sz.innerHTML = '<p class="vide">Aucun questionnaire du site pour cette classe (ouvrir le code enseignant sur l\'accueil du site si le catalogue manque).</p>'; }
    else {
      sz.innerHTML = '<label class="lab" for="site-qcm">Chapitre</label><select class="champ-texte" id="site-qcm"><option value="">Choisir…</option>'
        + liste.map((x, k) => '<option value="' + k + '">' + esc(x.chapitre) + " — " + (x.type === "bilan" ? "bilan" : "prérequis") + "</option>").join("") + "</select>";
      $("site-qcm").onchange = async ev => {
        const x = liste[+ev.target.value]; if (!x) return;
        try {
          const ch = await ND.chapitre(fil, x.ch);
          /* v65.28 : la capacité à revoir passe dans l'explication, la figure devient l'image de la question */
          const src = (ch && Array.isArray(ch[x.type]) ? ch[x.type] : []).map(y => Object.assign({}, y, { expl: (y.expl || "") + (y.renvoi ? "<br><i>À revoir : " + y.renvoi + "</i>" : "") }));
          const figs = src.map(y => figureDuSite(y.q));
          const qs = Q.depuisSite(src.map(y => Object.assign(y, { q: sansFigure(y.q), choix: (y.choix || []).map(sansFigure), expl: sansFigure(y.expl) })));
          if (!qs.length) { toast("Ce chapitre n'a pas de " + x.type + "."); return; }
          if (qs.length === src.length && figs.some(Boolean)) { toast("Préparation des figures…"); await imagesDuSite(qs, figs, fil); }
          nouveauBrouillon({ titre: (ch.etiquette ? ch.etiquette + " — " : "") + (x.type === "bilan" ? "Bilan" : "Prérequis") + " · " + ch.titre, questions: qs, fil, source: "site" });
        } catch (e) { toast("Questionnaire illisible : " + e.message); }
      };
    }
  } else if (P.source === "mots") {
    /* v65.25 : version inversée du jeu Mot mystère : les mots d'un ou plusieurs chapitres (listes jeux/mots/) */
    sz.innerHTML = '<p class="vide">Lecture des listes du jeu…</p>';
    const chs = await listesMots(fil);
    if (!chs.length) { sz.innerHTML = '<p class="vide">Pas de liste de mots du jeu « Mot mystère » pour cette classe.</p>'; }
    else {
      const pris = new Set((reglage("direct.motsCh." + fil) || "").split(",").filter(Boolean));
      sz.innerHTML = '<p class="aide" style="margin-top:0">Chaque mot devient une question : les indices se dévoilent un à un (au vidéoprojecteur et sur les téléphones), '
        + "chaque élève tape le mot sur son « ardoise ». Accents, majuscules, article et pluriel ne comptent pas ; une petite faute est tolérée. "
        + "Conseil : « Vous faites avancer la classe », pour dévoiler les indices vous-même.</p>"
        + '<div class="chs">' + chs.map((c, k) => '<label class="case"><input type="checkbox" data-mch="' + k + '"' + (pris.has(c.chapitre) ? " checked" : "") + "> " + esc(c.titre) + " <small>(" + c.mots.length + " mots)</small></label>").join("") + "</div>"
        + '<div class="ligne-opt"><label>Nombre de mots <select id="mots-n">' + [5, 8, 10, 15, 20, 0].map(n => '<option value="' + n + '"' + (String(n) === (reglage("direct.motsN") || "8") ? " selected" : "") + ">" + (n || "tous") + "</option>").join("") + "</select></label></div>"
        + '<div class="actions"><button class="gros" id="mots-go">Préparer les questions</button></div>';
      $("mots-go").onclick = () => {
        const sel = [...sz.querySelectorAll("[data-mch]")].filter(x => x.checked).map(x => chs[+x.dataset.mch]);
        if (!sel.length) { toast("Cocher au moins un chapitre."); return; }
        const n = +$("mots-n").value;
        reglage("direct.motsCh." + fil, sel.map(c => c.chapitre).join(",")); reglage("direct.motsN", String(n));
        const mots = sel.flatMap(c => c.mots);
        for (let i = mots.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [mots[i], mots[j]] = [mots[j], mots[i]]; }
        const qs = mots.slice(0, n || mots.length).map(Q.questionMot).filter(Boolean);
        nouveauBrouillon({ titre: "Mot mystère · " + sel.map(c => c.titre.replace(/ · .*$/, "")).join(", "), questions: qs, fil, source: "mots" });
      };
    }
  } else if (P.source === "miens") {
    sz.innerHTML = '<p class="vide">Lecture…</p>';
    if (!P.profLu) { try { await lireProf(); } catch (e) { sz.innerHTML = '<p class="erreur">Base illisible : ' + esc(e.message) + "</p>"; return; } }
    const miens = P.prof.filter(x => x.sorte === "questionnaire").sort((a, b) => (b.maj || 0) - (a.maj || 0));
    sz.innerHTML = miens.length ? miens.map(x => '<div class="arch" data-mien="' + esc(x.id) + '"><span><b>' + esc(x.titre) + "</b><small>" + x.questions.length + " questions · " + esc(dateFr(x.maj || 0)) + "</small></span><span>›</span></div>").join("")
      : '<p class="vide">Aucun questionnaire enregistré. Importez un fichier ou collez un texte, puis « Enregistrer dans Mes questionnaires ».</p>';
    sz.querySelectorAll("[data-mien]").forEach(el => el.onclick = async () => {
      const x = P.prof.find(y => y.id === el.dataset.mien);
      nouveauBrouillon({ titre: x.titre, questions: (await rendreImages(x.questions)).map(Q.normaliser).filter(Boolean), fil: x.fil || fil, source: "miens", id: x.id });
    });
  } else if (P.source === "fichier") {
    sz.innerHTML = '<p class="aide" style="margin-top:0">Le fichier .xlsx au modèle d\'import de Socrative (celui des collections), ou un fichier .txt au format texte. Il est lu sur cet appareil.</p>'
      + '<input type="file" id="fichier" accept=".xlsx,.txt,text/plain,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet">';
    $("fichier").onchange = async ev => {
      const f = ev.target.files[0]; if (!f) return;
      try {
        const r = /\.xlsx$/i.test(f.name) ? await Q.lireSocrative(await f.arrayBuffer()) : Q.lireTexte(await f.text());
        if (!r.questions.length) { toast(r.erreurs[0] || "Aucune question reconnue."); return; }
        nouveauBrouillon({ titre: r.titre || f.name.replace(/\.(xlsx|txt)$/i, "").replace(/_/g, " "), questions: r.questions, fil, source: "fichier", erreurs: r.erreurs });
      } catch (e) { console.error(e); toast("Fichier illisible : " + e.message); }
    };
  } else {
    sz.innerHTML = '<p class="aide" style="margin-top:0">Une question par bloc : « 1. Énoncé », puis les propositions « a) … », la bonne marquée d\'une étoile « *b) … » (plusieurs étoiles : choix multiples), '
      + "éventuellement « Explication : … ». Valeur numérique : « = 1,2e7 Pa (2 %) » à la place des propositions. Sans proposition : réponse courte.</p>"
      + '<textarea class="colle" id="colle" placeholder="1. Un fluide incompressible est un fluide dont :\n*a) la masse volumique est constante\nb) la pression est constante\nExplication : son volume ne varie pas.\n\n2. 120 bar valent, en pascals :\n= 1,2e7 Pa (2 %)"></textarea>'
      + '<div class="actions"><button class="gros" id="lire-colle">Lire les questions</button></div>';
    $("lire-colle").onclick = () => {
      const r = Q.lireTexte($("colle").value);
      if (!r.questions.length) { toast("Aucune question reconnue : vérifier « 1. » devant chaque question."); return; }
      nouveauBrouillon({ titre: "Questionnaire du " + new Date().toLocaleDateString("fr-FR"), questions: r.questions, fil, source: "texte", erreurs: r.erreurs });
    };
  }
  rendreBrouillon();
}
/* v65.28 : figures des bilans et prérequis du site (<img data-nrd-src="media/…">, chiffrées sur le site) */
const FIG_SITE = /<img\b[^>]*?(?:data-nrd-src|src)=["'](media\/[A-Za-z0-9_./-]+)["'][^>]*>/i;
function figureDuSite(html) { const m = FIG_SITE.exec(String(html || "")); return m && m[1].indexOf("..") < 0 ? m[1] : ""; }
function sansFigure(html) { return String(html || "").replace(/(<br\s*\/?>\s*)*<img\b[^>]*>/gi, "").trim(); }
const lireDataUrl = b => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ko(r.error); r.readAsDataURL(b); });
async function imagesDuSite(qs, figs, fil) {
  let total = 0, manque = 0;
  for (let i = 0; i < qs.length; i++) {
    if (!figs[i] || qs[i].img) continue;
    try {
      const b = await ND.imageBlob(figs[i], fil);
      /* un schéma PNG léger reste en PNG (traits nets) ; sinon réduit en JPEG comme une photo */
      let u = /^image\/png$/.test(b.type) && b.size <= 45000 ? await lireDataUrl(b) : await reduireImage(b);
      if (!/^data:image\/(jpeg|png|webp);base64,/.test(u)) u = await reduireImage(b);
      if (total + u.length > Q.IMG_TOTAL) { manque++; continue; }
      qs[i].img = u; total += u.length;
    } catch (e) { console.warn("figure", figs[i], e); manque++; }
  }
  if (manque) toast(manque + " figure(s) non reprise(s) (illisible ou séance trop lourde).");
}
/* une image réduite pour tenir dans la séance : 900 px au plus, JPEG, qualité baissée jusqu'à passer sous IMG_MAX */
async function reduireImage(f) {
  if (!/^image\//.test(f.type)) throw new Error("ce n'est pas une image");
  const bm = await createImageBitmap(f);
  for (const [cote, qual] of [[900, 0.8], [900, 0.65], [760, 0.6], [640, 0.55], [520, 0.5]]) {
    const r = Math.min(1, cote / Math.max(bm.width, bm.height)), cv = document.createElement("canvas");
    cv.width = Math.round(bm.width * r); cv.height = Math.round(bm.height * r);
    const cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(bm, 0, 0, cv.width, cv.height);
    const u = cv.toDataURL("image/jpeg", qual);
    if (u.length <= Q.IMG_MAX) return u;
  }
  throw new Error("trop lourde, même réduite");
}
function nouveauBrouillon(b) {
  P.brouillon = Object.assign({ coches: b.questions.map(() => true) }, b);
  rendreBrouillon();
  const z = $("brouillon"); if (z) z.scrollIntoView({ behavior: "smooth", block: "start" });
}
function rendreBrouillon() {
  const z = $("brouillon"), b = P.brouillon;
  if (!z) return;
  if (!b) { z.innerHTML = ""; return; }
  const nb = b.coches.filter(Boolean).length, inconnues = b.questions.filter((q, i) => b.coches[i] && q.t !== "libre" && !Q.connue(q)).length;
  let h = '<div class="carte"><h3>2. Choisir les questions (' + nb + " / " + b.questions.length + ")</h3>";
  h += '<label class="lab" for="b-titre">Titre vu par les élèves</label><input class="champ-texte" id="b-titre" value="' + esc(b.titre) + '">';
  if (b.erreurs && b.erreurs.length) h += '<div class="avert">' + b.erreurs.map(esc).join("<br>") + "</div>";
  if (inconnues) h += '<div class="avert">' + inconnues + " question" + (inconnues > 1 ? "s" : "") + " sans bonne réponse indiquée : non notée" + (inconnues > 1 ? "s" : "") + " (en mode piloté, la bonne réponse se choisit pendant la séance).</div>";
  h += '<div class="ligne-opt"><button class="mini" id="b-tout">Tout cocher</button><button class="mini" id="b-rien">Tout décocher</button></div><div class="qs">';
  b.questions.forEach((q, i) => {
    const rep = q.t === "mot" ? "mot : " + (q.mot || "?") + " · " + q.indices.length + " indices" : q.t === "num" && q.num && isFinite(q.num.v) ? "= " + nbFr(q.num.v) + " " + (q.num.u || "") : q.b ? "réponse " + q.b.map(k => Q.LETTRES[k]).join(", ") : q.t === "libre" ? "non notée" : "bonne réponse inconnue";
    h += '<label class="qi' + (b.coches[i] ? "" : " off") + '"><input type="checkbox" data-q="' + i + '"' + (b.coches[i] ? " checked" : "") + '><span class="tx"><span class="ty">' + esc(Q.TYPES[q.t]) + "</span>"
      + esc(Q.sansBalises(q.q).slice(0, 160)) + "<small>" + (q.choix ? q.choix.map((c, k) => Q.LETTRES[k] + ") " + Q.sansBalises(c).slice(0, 40)).join("  ·  ") + " — " : "") + esc(rep) + "</small>"
      + '<span class="qi-img">' + (q.img ? Q.imageHtml(q, "vign") + '<button type="button" class="mini" data-img="' + i + '">Changer l\'image</button><button type="button" class="mini" data-sans-img="' + i + '">Retirer</button>'
        : '<button type="button" class="mini" data-img="' + i + '">＋ Image</button>') + "</span></span></label>";
  });
  h += '</div><input type="file" id="img-fichier" accept="image/*" hidden>';
  const poids = b.questions.reduce((n, q, i) => n + (b.coches[i] && q.img ? q.img.length : 0), 0);
  if (poids > Q.IMG_TOTAL) h += '<div class="avert">Trop d\'images pour une seule séance (' + Math.round(poids / 1000) + " ko sur " + Math.round(Q.IMG_TOTAL / 1000) + " ko) : retirez-en ou décochez des questions.</div>";
  if (b.source === "fichier" || b.source === "texte" || b.source === "miens" || b.source === "mots") h += '<div class="actions"><button class="gros sec" id="b-garder">' + (b.source === "miens" ? "Enregistrer les changements" : "Enregistrer dans Mes questionnaires") + "</button>"
    + (b.source === "miens" ? '<button class="gros danger" id="b-suppr">Supprimer ce questionnaire</button>' : "") + "</div>";
  h += "</div>";
  const m = reglage("direct.mode2") || "rythme", f = reglage("direct.formatif") !== "non", mel = reglage("direct.melange") !== "non";
  h += '<div class="carte"><h3>3. Lancer pour ' + esc(libCible(CLASSE, P.groupe)) + "</h3>"
    + '<div class="ligne-opt"><label><input type="radio" name="mode" value="rythme"' + (m === "rythme" ? " checked" : "") + "> <b>Les élèves avancent seuls</b>&nbsp;(à leur rythme)</label>"
    + '<label><input type="radio" name="mode" value="pilote"' + (m === "pilote" ? " checked" : "") + "> Vous faites avancer la classe, question par question</label>"
    + '<label><input type="radio" name="mode" value="jeu"' + (m === "jeu" ? " checked" : "") + "> 🏆 <b>Jeu chrono</b>&nbsp;: chrono, points, classement et podium</label></div>"
    + '<div class="ligne-opt" id="opt-jeu"><label>Temps par question <select id="jeu-duree">' + Q.DUREES.map(d => '<option value="' + d + '"' + (String(d) === (reglage("direct.jeuDuree") || "20") ? " selected" : "") + ">" + d + " s</option>").join("") + "</select></label>"
    + '<label>Équipes <select id="jeu-eq">' + [["0", "non, chacun pour soi"], ["2", "2 équipes"], ["3", "3 équipes"], ["4", "4 équipes"], ["5", "5 équipes"], ["6", "6 équipes"]]
      .map(([v, t]) => '<option value="' + v + '"' + (v === (reglage("direct.jeuEq") || "0") ? " selected" : "") + ">" + t + "</option>").join("") + "</select></label>"
    + '<label id="jeu-choix-l">Composées <select id="jeu-choix"><option value="eleves"' + (reglage("direct.jeuChoix") !== "hasard" ? " selected" : "") + ">par les élèves (îlots, binômes)</option>"
      + '<option value="hasard"' + (reglage("direct.jeuChoix") === "hasard" ? " selected" : "") + ">au hasard</option></select></label>"
    + '<span class="aide" style="flex-basis:100%">Au vidéoprojecteur : la question, le chrono et les propositions en couleur ; sur le téléphone, seulement les boutons de couleur. '
      + "Une bonne réponse rapporte de 1000 points (tout de suite) à 500 (à la dernière seconde), plus un bonus de série. "
      + "Après chaque question : les réponses de la classe, puis les 5 premiers. Résultats dans « Séances passées ».</span></div>"
    + '<div class="ligne-opt" id="opt-form"><label><input type="radio" name="form" value="oui"' + (f ? " checked" : "") + "> Formatif (correction tout de suite)</label>"
    + '<label><input type="radio" name="form" value="non"' + (f ? "" : " checked") + "> Noté (correction quand vous la montrez)</label></div>"
    + '<div class="ligne-opt" id="opt-rythme"><label><input type="checkbox" id="melange"' + (mel ? " checked" : "") + "> Mélanger questions et propositions</label>"
    + '<label>Heure limite (facultatif) <input type="datetime-local" id="fin"></label></div>'
    + '<div class="ligne-opt" id="opt-course"><label>Mode course 🚀 <select id="course">' + [["-1", "non"], ["0", "chacun pour soi"], ["2", "2 équipes"], ["3", "3 équipes"], ["4", "4 équipes"], ["5", "5 équipes"], ["6", "6 équipes"]]
      .map(([v, t]) => '<option value="' + v + '"' + (v === (reglage("direct.course") || "-1") ? " selected" : "") + ">" + t + "</option>").join("") + "</select></label>"
    + '<span class="aide">Chaque bonne réponse fait avancer la fusée de l\'élève ou de son équipe, au vidéoprojecteur.</span></div>'
    + '<div class="actions"><button class="gros" id="b-lancer"' + (nb ? "" : " disabled") + ">Lancer (" + nb + " question" + (nb > 1 ? "s" : "") + ")</button></div></div>";
  z.innerHTML = h;
  $("b-titre").oninput = ev => { b.titre = ev.target.value; };
  z.querySelectorAll("[data-q]").forEach(c => c.onchange = () => { b.coches[+c.dataset.q] = c.checked; rendreBrouillon(); });
  $("b-tout").onclick = () => { b.coches = b.coches.map(() => true); rendreBrouillon(); };
  /* v65.26 : image d'une question : choisie sur l'appareil, réduite (900 px au plus, JPEG), jamais envoyée ailleurs que dans la question */
  const fi = $("img-fichier");
  z.querySelectorAll("[data-img]").forEach(x => x.onclick = ev => { ev.preventDefault(); fi.dataset.i = x.dataset.img; fi.value = ""; fi.click(); });
  z.querySelectorAll("[data-sans-img]").forEach(x => x.onclick = ev => { ev.preventDefault(); delete b.questions[+x.dataset.sansImg].img; rendreBrouillon(); });
  fi.onchange = async () => {
    const f = fi.files[0], i = +fi.dataset.i; if (!f || !b.questions[i]) return;
    try {
      const url = await reduireImage(f);
      const autres = b.questions.reduce((n, q, k) => n + (k !== i && b.coches[k] && q.img ? q.img.length : 0), 0);
      if (autres + url.length > Q.IMG_TOTAL) { toast("Trop d'images pour une séance : retirez-en une d'abord."); return; }
      b.questions[i] = Object.assign({}, b.questions[i], { img: url }); rendreBrouillon();
      toast("Image ajoutée (" + Math.round(url.length / 1000) + " ko).");
    } catch (e) { toast("Image illisible : " + e.message); }
  };
  $("b-rien").onclick = () => { b.coches = b.coches.map(() => false); rendreBrouillon(); };
  const majOpt = () => {
    const v = z.querySelector("[name=mode]:checked").value, r = v === "rythme";
    $("opt-rythme").style.display = $("opt-course").style.display = r ? "" : "none";
    $("opt-jeu").style.display = v === "jeu" ? "" : "none"; $("opt-form").style.display = v === "jeu" ? "none" : "";
    $("jeu-choix-l").style.display = $("jeu-eq").value === "0" ? "none" : "";
  };
  z.querySelectorAll("[name=mode]").forEach(r => r.onchange = majOpt); $("jeu-eq").onchange = majOpt; majOpt();
  const g = $("b-garder");
  if (g) g.onclick = async () => {
    try {
      const id = b.id || await idOpaque("direct|questionnaire|" + idAleatoire());
      await ecrireProf(id, { sorte: "questionnaire", v: 1, titre: b.titre, fil: b.fil, questions: b.questions.filter((q, i) => b.coches[i]), maj: maintenant() });
      b.id = id; P.profLu = false; toast("Enregistré dans « Mes questionnaires ».");
    } catch (e) { toast("Échec : " + e.message); }
  };
  const sp = $("b-suppr");
  if (sp) sp.onclick = () => confirmer("Le questionnaire « " + b.titre + " » est supprimé (les séances passées restent).", async () => {
    await deleteDoc(doc(db, "direct-prof", b.id)); P.profLu = false; P.brouillon = null; rendrePreparer(); toast("Supprimé.");
  });
  $("b-lancer").onclick = () => {
    if (poids > Q.IMG_TOTAL) { toast("Trop d'images pour une séance : retirez-en ou décochez des questions."); return; }
    const mode = z.querySelector("[name=mode]:checked").value, formatif = z.querySelector("[name=form]:checked").value === "oui";
    const melange = $("melange").checked, finv = $("fin").value, fin = finv ? new Date(finv).getTime() : 0;
    if (fin && fin < maintenant()) { toast("L'heure limite est déjà passée."); return; }
    const course = +$("course").value;
    reglage("direct.mode2", mode); reglage("direct.formatif", formatif ? "oui" : "non"); reglage("direct.melange", melange ? "oui" : "non"); reglage("direct.course", String(course));
    const qs = b.questions.filter((q, i) => b.coches[i]);
    if (mode === "jeu") {
      const duree = +$("jeu-duree").value, equipes = +$("jeu-eq").value, choix = $("jeu-choix").value;
      reglage("direct.jeuDuree", String(duree)); reglage("direct.jeuEq", String(equipes)); reglage("direct.jeuChoix", choix);
      const sans = qs.filter(q => !Q.connue(q)).length;
      if (sans) toast(sans + " question" + (sans > 1 ? "s" : "") + " sans bonne réponse connue : elle" + (sans > 1 ? "s" : "") + " ne rapporte" + (sans > 1 ? "nt" : "") + " pas de points.");
      avantLancer(() => lancer({ titre: b.titre, questions: qs, fil: b.fil }, { mode, duree, equipes, choix }));
      return;
    }
    avantLancer(() => lancer({ titre: b.titre, questions: qs, fil: b.fil }, { mode, formatif, melange: mode === "rythme" && melange, fin: mode === "rythme" ? fin : 0, course }));
  };
}
/* une séance déjà ouverte se ferme (et s'archive) avant d'en lancer une autre */
function avantLancer(go) {
  const f = () => go().catch(e => { console.error(e); toast("Échec : " + e.message); });
  if (ouverte()) confirmer("Une séance est ouverte pour " + libClasse(CLASSE) + " (« " + P.complet.titre + " ») : elle sera fermée et ses résultats archivés.", async () => { await fermer(true); f(); }, { libelle: "Fermer et lancer", danger: false });
  else f();
}

/* ------------------------------------------------------------------ rendu : séances passées */
async function rendrePassees() {
  const z = $("v-passees");
  if (!P.profLu) {
    z.innerHTML = '<p class="vide">Lecture des séances…</p>';
    try { await lireProf(); } catch (e) { z.innerHTML = '<p class="erreur">Base illisible : ' + esc(e.message) + "</p>"; return; }
  }
  if (P.vueArchive) { rendreArchive(z, P.prof.find(x => x.id === P.vueArchive)); return; }
  const arch = P.prof.filter(x => x.sorte === "archive" && x.classe === CLASSE).sort((a, b) => (b.debut || 0) - (a.debut || 0));
  if (!arch.length) { z.innerHTML = '<p class="vide">Aucune séance passée pour ' + esc(libClasse(CLASSE)) + ".</p>"; return; }
  z.innerHTML = '<div class="carte">' + arch.map(a => {
    const qa = a.mode === "jeu" && Number.isInteger(a.joue) ? a.questions.slice(0, Math.max(1, a.joue)) : a.questions;
    const notes = a.reponses.map(r => Q.score(qa, propresDe(a, r)).sur20).filter(x => x !== null);
    const moy = notes.length ? Math.round(notes.reduce((s, x) => s + x, 0) / notes.length * 10) / 10 : null;
    return '<div class="arch" data-arch="' + esc(a.id) + '"><span><b>' + esc(a.titre) + "</b><small>" + esc(dateFr(a.debut)) + (a.groupe ? " · " + esc(a.groupe) : "") + " · " + esc(Q.MODES[a.mode] || a.mode) + " · " + a.reponses.length + " élève" + (a.reponses.length > 1 ? "s" : "")
      + (moy !== null ? " · moyenne " + nbFr(moy) + "/20" : "") + "</small></span><span>›</span></div>";
  }).join("") + "</div>";
  z.querySelectorAll("[data-arch]").forEach(el => el.onclick = () => { P.vueArchive = el.dataset.arch; rendrePassees(); });
}
function propresDe(a, r) {
  const res = {};
  a.questions.forEach((q, i) => { const x = Q.reponsePropre(q, (r.r || {})[String(i)]); if (x) res[i] = x; });
  return res;
}
function lignesArchive(a) {
  const qs = a.questions.map(q => Q.normaliser(q) || { t: "libre", q: "" }).slice(0, a.mode === "jeu" && Number.isInteger(a.joue) ? Math.max(1, a.joue) : undefined);
  const par = new Map(a.reponses.map(r => [r.identifiant || r.uid, r]));
  const classe = (R && R.eleves || []).filter(e => e.classe === a.classe && (!a.groupe || e.groupe === a.groupe));
  const lignes = classe.map(e => ({ e: personne(e.id, e.prenom), r: par.get(e.id) || null, id: e.id }));
  for (const r of a.reponses) if (!classe.some(e => e.id === r.identifiant)) lignes.push({ e: personne(r.identifiant, r.prenom), r, id: r.identifiant });
  lignes.sort((x, y) => x.e.tri.localeCompare(y.e.tri, "fr"));
  return { qs, lignes };
}
/* v65.37 : les notions mal comprises : questions réussies par moins de 60 % de ceux qui ont répondu, de la moins
   réussie à la plus réussie, avec le paragraphe du cours à revoir quand la question vient d'un bilan du site */
function notionsHtml(qs, reussite) {
  const l = qs.map((q, i) => ({ q, i, ok: reussite[i].ok, tot: reussite[i].tot })).filter(x => Q.connue(x.q) && x.tot && x.ok / x.tot < 0.6)
    .sort((a, b) => a.ok / a.tot - b.ok / b.tot);
  if (!l.length) return '<p class="aide" style="margin-top:10px"><b>Notions à revoir :</b> aucune question sous 60 % de réussite.</p>';
  return '<h3 style="margin:14px 0 6px">Notions à revoir</h3><div class="notions">' + l.slice(0, 8).map(x => {
    const m = /À revoir\s*:\s*([^<]+)/.exec(x.q.expl || "");
    return '<div><b>' + pct(x.ok, x.tot) + " %</b><span>n° " + (x.i + 1) + " · " + esc(Q.sansBalises(x.q.q).slice(0, 140)) + (m ? "<small>À revoir : " + esc(m[1].trim()) + "</small>" : "") + "</span></div>";
  }).join("") + "</div>";
}
function rendreArchive(z, a) {
  if (!a) { P.vueArchive = null; rendrePassees(); return; }
  const { qs, lignes } = lignesArchive(a);
  let h = '<button class="mini" id="a-retour">← Toutes les séances</button><div class="carte" style="margin-top:10px"><h3>' + esc(a.titre) + '</h3><p class="aide" style="margin:0">' + esc(dateFr(a.debut))
    + " · " + esc(Q.MODES[a.mode] || a.mode) + " · " + (a.mode === "jeu" ? Q.jeuPropre(a.jeu).duree + " s par question" : a.formatif ? "formatif" : "noté") + " · " + esc(libCible(a.classe, a.groupe)) + "</p>";
  const reussite = qs.map((q, i) => { let ok = 0, tot = 0; for (const l of lignes) { if (!l.r) continue; const x = Q.reponsePropre(q, (l.r.r || {})[String(i)]); if (x) { tot++; if (Q.juste(q, x)) ok++; } } return { ok, tot }; });
  const parQ = qs.map((q, i) => Q.connue(q) && reussite[i].tot ? pct(reussite[i].ok, reussite[i].tot) + "%" : "");
  /* v65.37 : jeu chrono : points et rang de chacun, podium */
  const jeu = a.mode === "jeu" ? Q.jeuPropre(a.jeu) : null;
  const cl = jeu ? Q.classementJeu(qs, a.reponses.map(r => ({ uid: r.uid, r: r.r || {} })), qs.length, jeu) : null;
  const pts = cl ? new Map(cl.joueurs.map(x => [x.uid, x])) : null;
  if (cl && cl.joueurs.length) {
    const nom = uid => { const r = a.reponses.find(x => x.uid === uid); return r ? personne(r.identifiant, r.prenom).aff : "?"; };
    h += '<div class="jeu-l" style="margin-top:10px">' + (jeu.n ? cl.equipes.map(e => '<div style="--c:' + e.c + '"><b>' + e.rang + ".</b><span>" + esc(e.nom) + " <small>(" + e.membres + ")</small></span><b>" + Q.pointsFr(e.total) + "</b></div>").join("") : "")
      + cl.joueurs.slice(0, 3).map(x => "<div><b>" + ["🥇", "🥈", "🥉"][x.rang - 1 > 2 ? 2 : x.rang - 1] + "</b><span>" + esc(nom(x.uid)) + " <small>" + x.justes + " / " + x.notees + " justes</small></span><b>" + Q.pointsFr(x.total) + "</b></div>").join("") + "</div>";
  }
  h += '<div class="grille-r tab"><table><thead><tr><th>Élève</th>' + qs.map((q, i) => '<th class="c" title="' + esc(Q.sansBalises(q.q).slice(0, 120)) + '">' + (i + 1) + "</th>").join("") + '<th class="c">/20</th>' + (cl ? '<th class="c">Points</th><th class="c">Rang</th>' : "") + "</tr>"
    + '<tr><th style="font-weight:500;color:var(--gris)">Réussite</th>' + parQ.map(x => '<th class="c" style="font-weight:500">' + x + "</th>").join("") + "<th></th>" + (cl ? "<th></th><th></th>" : "") + "</tr></thead><tbody>";
  for (const l of lignes) {
    const pr = l.r ? propresDe(a, l.r) : {}, sc = Q.score(qs, pr), p = pts && l.r ? pts.get(l.r.uid) : null;
    h += '<tr><td class="nom">' + esc(l.e.aff) + "</td>" + qs.map((q, i) => {
      const x = pr[i]; if (!x) return '<td class="c"></td>';
      const j = Q.juste(q, x);
      return '<td class="c ' + (j === true ? "ok" : j === false ? "ko" : "att") + '" title="' + esc(Q.texteReponse(q, x)) + (typeof x.d === "number" ? " · " + nbFr(Math.round(x.d / 100) / 10) + " s" : "") + '">' + (j === true ? "✓" : j === false ? "✗" : "•") + "</td>";
    }).join("") + '<td class="num">' + (l.r ? (sc.sur20 !== null ? nbFr(sc.sur20) : "") : "abs") + "</td>"
      + (cl ? '<td class="num">' + (p ? Q.pointsFr(p.total) : "") + '</td><td class="num">' + (p ? p.rang : "") + "</td>" : "") + "</tr>";
  }
  h += "</tbody></table></div>";
  h += notionsHtml(qs, reussite);
  h += '<div class="actions"><button class="gros" id="a-csv">Exporter (CSV, Excel)</button><button class="gros sec" id="a-pronote">Copier les notes pour Pronote</button><button class="gros danger" id="a-suppr">Supprimer</button></div>'
    + '<p class="aide">Pronote : les notes sur 20 dans l\'ordre alphabétique de la classe, une par ligne (« Abs » pour un élève sans réponse), à coller dans la colonne du devoir.</p></div>';
  z.innerHTML = h;
  $("a-retour").onclick = () => { P.vueArchive = null; rendrePassees(); };
  $("a-csv").onclick = () => {
    const tete = ["Nom", "Prénom", "Identifiant"].concat(qs.map((q, i) => "Q" + (i + 1))).concat(["Bonnes", "Notées", "Note /20", "Rendu"]).concat(cl ? ["Points", "Rang"] : []);
    const corps = lignes.map(l => {
      const pr = l.r ? propresDe(a, l.r) : {}, sc = Q.score(qs, pr), p = pts && l.r ? pts.get(l.r.uid) : null;
      return [l.e.nom, l.e.prenom, l.id].concat(qs.map((q, i) => { const x = pr[i]; if (!x) return ""; const j = Q.juste(q, x); return Q.texteReponse(q, x) + (j === true ? " ✓" : j === false ? " ✗" : ""); }))
        .concat(l.r ? [sc.ok, sc.notees, sc.sur20 === null ? "" : nbFr(sc.sur20), l.r.fini ? "oui" : ""] : ["", "", "abs", ""])
        .concat(cl ? (p ? [p.total, p.rang] : ["", ""]) : []);
    });
    const questions = [[""], ["Questions"]].concat(qs.map((q, i) => ["Q" + (i + 1), Q.sansBalises(q.q), q.t === "num" && q.num ? nbFr(q.num.v) + " " + (q.num.u || "") : q.b ? q.b.map(k => Q.LETTRES[k]).join("") : ""]));
    telecharger("questions-direct_" + a.classe + "_" + new Date(a.debut).toISOString().slice(0, 10) + ".csv", csv([tete].concat(corps).concat(questions)), "text/csv;charset=utf-8");
  };
  $("a-pronote").onclick = async () => {
    const t = lignes.filter(l => R && R.eleves.some(e => e.id === l.id)).map(l => { if (!l.r) return "Abs"; const sc = Q.score(qs, propresDe(a, l.r)); return sc.sur20 === null ? "" : nbFr(sc.sur20); }).join("\n");
    toast(await copier(t) ? "Notes copiées (" + t.split("\n").length + " lignes)." : "Copie impossible.");
  };
  $("a-suppr").onclick = () => confirmer("Les résultats de cette séance sont supprimés définitivement.", async () => {
    await deleteDoc(doc(db, "direct-prof", a.id)); P.prof = P.prof.filter(x => x.id !== a.id); P.vueArchive = null; rendrePassees();
  }, { saisie: "SUPPRIMER" });
}

/* ------------------------------------------------------------------ écran du vidéoprojecteur (vue Question sans nom, vue Tableau) */
function rendreEcran() {
  const z = $("ecran"), s = P.seance;
  document.body.classList.add("ecran");
  const url = SITE + PAGE_ELEVE;
  /* v65.37 : jeu chrono (le podium reste affiché une fois la partie archivée) */
  if (s && s.mode === "jeu" && (s.etat === "ouverte" || s.phase === "podium")) { rendreEcranJeu(z, s); return; }
  let h = '<div class="ec"><div class="ec-haut"><h1>' + esc(s && s.etat === "ouverte" ? s.titre : "Questions en direct") + "</h1>";
  if (!s || s.etat !== "ouverte") {
    poser(z, h + '</div><div class="ec-corps"><div class="ec-q"><p class="ec-msg">' + (P.seanceLue ? "Pas de séance en cours pour " : "Ouverture de la séance de ") + esc(libClasse(CLASSE)) + ".</p></div>"
      + '<div class="ec-qr">' + svgQr(url) + "<code>" + esc(url) + "</code></div></div></div>");
    return;
  }
  const qs = Array.isArray(s.questions) ? s.questions.map(q => Q.normaliser(q) || { t: "libre", q: "" }) : [];
  const reps = [...P.reponses.values()].filter(r => r.sid === s.sid), nEleves = roster().length;
  const complet = P.complet && P.complet.sid === s.sid && s.mode !== "rapide";
  const vue = complet ? (P.vueEcran === "course" && !s.course ? "question" : P.vueEcran || (s.course ? "course" : "question")) : "question";
  const noms = reglage("direct.ecranNoms") !== "non";
  const barre = extra => '<div class="ec-bas"><span>' + esc(libCible(CLASSE, s.groupe)) + '</span><span class="ec-b">'
    + (complet ? [["question", "Question"], ["tableau", "Tableau"], ["analyse", "Correction"]].concat(s.course ? [["course", "Course"]] : []).map(([v, t]) => '<button type="button" data-vue="' + v + '"' + (v === vue ? ' class="on"' : "") + ">" + t + "</button>").join("") : "")
    + (extra || "") + '<button type="button" id="plein">Plein écran</button></span></div></div>';
  if (vue === "analyse") {
    /* v65.24 : correction question par question, comme le rapport de Socrative : répartition des réponses,
       bonne réponse dévoilée à la demande */
    const cq = P.complet.questions, nmax = Math.max(1, s.mode === "pilote" ? Math.min(s.cour + 1, cq.length) : cq.length);
    const i = P.analyseI = Math.max(0, Math.min(P.analyseI || 0, nmax - 1));
    const q = cq[i], rep = repartition(q, i), bonne = P.analyseVoir && Q.connue(q);
    h += '<span class="n">' + rep.total + " <small>/ " + nEleves + " réponse" + (rep.total > 1 ? "s" : "") + "</small></span></div>";
    h += '<div class="ec-corps"><div class="ec-q"><p class="ec-msg ec-num">Question ' + (i + 1) + " / " + nmax + " · " + esc(Q.TYPES[q.t] || "")
      + (bonne && rep.total ? ' · <b class="ec-ok">' + pct(rep.justes, rep.total) + " % de réponses justes</b>" : "") + "</p>";
    h += '<div class="e">' + q.q + Q.imageHtml(q, "q-img") + "</div>" + reponsesEcran(q, rep, true, bonne) + "</div></div>";
    poser(z, h + barre('<button type="button" id="an-prec"' + (i ? "" : " disabled") + '>← Précédente</button><button type="button" id="an-voir" class="fort">'
      + (P.analyseVoir ? "Cacher la réponse" : "Montrer la réponse") + '</button><button type="button" id="an-suiv"' + (i < nmax - 1 ? "" : " disabled") + ">Suivante →</button>"));
    brancherEcran();
    return;
  }
  if (vue === "course") {
    h = h.replace('<div class="ec">', '<div class="ec vt">');
    h += '<span class="n">' + reps.length + " <small>/ " + nEleves + " en course</small></span></div>";
    h += '<div class="ec-corps ec-t">' + courseHtml({ ecran: true, noms }) + "</div>";
    poser(z, h + barre(s.course.n ? "" : '<button type="button" id="ec-noms">' + (noms ? "Masquer les noms" : "Afficher les noms") + "</button>"));
    brancherEcran();
    return;
  }
  if (vue === "tableau") {
    h = h.replace('<div class="ec">', '<div class="ec vt">');
    const juste = reglage("direct.ecranJuste") !== "non", texte = reglage("direct.ecranTexte") !== "non";
    const pilote = s.mode === "pilote", cols = pilote ? Math.min(s.cour + 1, P.complet.questions.length) : undefined;
    const rendus = reps.filter(r => r.fini).length;
    h += '<span class="n">' + reps.length + " <small>/ " + nEleves + (pilote ? " ont répondu" : " ont commencé · " + rendus + " rendu" + (rendus > 1 ? "s" : "")) + "</small></span></div>";
    const nl = Math.max(roster().length, 1), fs = Math.max(1.3, Math.min(3.2, 42 / (nl + 2)));
    h += '<div class="ec-corps ec-t" style="--fs:' + fs.toFixed(2) + 'vh">' + grilleHtml({ ecran: true, noms, juste, texte, cols, cachee: pilote && s.phase === "question" ? s.cour : undefined }) + "</div>";
    h += barre('<button type="button" id="ec-noms">' + (noms ? "Masquer les noms" : "Afficher les noms") + '</button><button type="button" id="ec-texte">' + (texte ? "Masquer les réponses" : "Afficher les réponses")
      + '</button><button type="button" id="ec-juste">' + (juste ? "Masquer juste/faux" : "Montrer juste/faux") + "</button>");
    poser(z, h);
    brancherEcran();
    return;
  }
  if (s.mode === "rythme") {
    const rendus = reps.filter(r => r.fini).length;
    h += '<span class="n">' + reps.length + " <small>/ " + nEleves + " ont commencé · " + rendus + " rendu" + (rendus > 1 ? "s" : "") + "</small></span></div>";
    h += '<div class="ec-corps"><div class="ec-q">';
    if (s.corrige || s.formatif) {
      h += '<p class="ec-msg ec-num">Réussite par question' + (complet ? " (cliquer une question pour sa correction)" : "") + '</p><div class="ec-c ec-liste">' + qs.map((q, i) => {
        if (!Q.connue(q)) return "";
        let ok = 0, tot = 0; for (const r of reps) { const x = Q.reponsePropre(q, (r.r || {})[String(i)]); if (x) { tot++; if (Q.juste(q, x)) ok++; } }
        const p = pct(ok, tot);
        return '<div class="ec-l qli" data-an="' + i + '" title="Voir la correction de cette question"><span class="l">' + (i + 1) + '</span><div class="b"><i style="width:' + p + '%"></i><span>' + esc(Q.sansBalises(q.q).slice(0, 90)) + '</span></div><span class="p">' + (tot ? p + " %" : "") + "</span></div>";
      }).join("") + "</div>";
    } else h += '<p class="ec-msg">' + qs.length + " questions, chacun à son rythme." + (s.fin ? " À rendre avant " + esc(dateFr(s.fin).replace(/^\S+ \S+ \S+ /, "")) + "." : "") + "</p>";
    h += '</div><div class="ec-qr">' + svgQr(url) + "<code>" + esc(url) + "</code></div></div>";
  } else {
    const i = s.cour, q = qs[i];
    const rep = q ? repartition(q, i) : { total: 0, n: [] };
    h += '<span class="n">' + rep.total + " <small>/ " + nEleves + " réponse" + (rep.total > 1 ? "s" : "") + "</small></span></div>";
    h += '<div class="ec-corps"><div class="ec-q">';
    if (q) {
      h += '<p class="ec-msg" style="font-size:1.4vw;margin:0 0 .6vw">' + (s.mode === "rapide" ? "Question rapide" : "Question " + (i + 1) + (s.nb ? " / " + s.nb : "")) + "</p>";
      h += '<div class="e">' + q.q + Q.imageHtml(q, "q-img") + "</div>";
      const voir = s.phase !== "question", bonne = s.phase === "correction" && Q.connue(q);
      h += reponsesEcran(q, rep, voir, bonne);
    } else h += '<p class="ec-msg">Le questionnaire va commencer.</p>';
    h += "</div>" + (s.phase === "question" ? '<div class="ec-qr">' + svgQr(url) + "<code>" + esc(url) + "</code></div>" : "") + "</div>";
  }
  h += barre();
  poser(z, h);
  brancherEcran();
}
/* les propositions avec la part de la classe, les valeurs ou textes donnés, la bonne réponse et l'explication */
function reponsesEcran(q, rep, voir, bonne) {
  let h = "";
  if (q.t === "mot") {
    h += '<ol class="ec-ind">' + (q.indices || []).map(x => "<li><small>" + esc(x.type) + "</small>" + esc(x.texte) + "</li>").join("") + "</ol>";
    if (voir) {
      const g = new Map();      // réponses regroupées (même mot à l'accent ou au pluriel près)
      for (const r of rep.reps) { const cle = r.j ? "?" : Q.motNormal(r.x); const e = g.get(cle) || { t: r.j ? "?" : r.x, n: 0, ok: !r.j && bonne && Q.juste(q, r) }; e.n++; g.set(cle, e); }
      h += '<div class="ec-libres">' + [...g.values()].sort((a, b) => b.n - a.n).map(e => '<span class="' + (bonne ? (e.ok ? "ok" : "ko") : "") + '">' + esc(e.t) + (e.n > 1 ? " <b>×" + e.n + "</b>" : "") + "</span>").join("") + "</div>";
    }
    if (bonne) h += '<div class="ec-mot">' + esc(q.mot) + ' <small>' + pct(rep.justes, rep.total) + " % de réponses justes</small></div>";
    return h;
  }
  if (q.choix) h += '<div class="ec-c">' + q.choix.map((txt, k) => {
    const p = pct(rep.n[k], rep.total), bon = bonne && q.b.includes(k);
    return '<div class="ec-l' + (bon ? " bon" : bonne ? " terne" : "") + '"><span class="l">' + (k === q.jnsp ? "?" : Q.LETTRES[k]) + '</span><div class="b"><i style="width:' + (voir ? p : 0) + '%"></i><span>' + txt + '</span></div><span class="p">' + (voir ? p + " %" : "") + "</span></div>";
  }).join("") + "</div>";
  else if (voir && q.t === "num") h += '<div class="ec-libres">' + rep.reps.map(r => "<span>" + esc(r.j ? "?" : nbFr(r.n)) + "</span>").join("") + "</div>"
    + (bonne ? '<div class="ec-expl">Attendu : ' + esc(nbFr(q.num.v)) + " " + esc(q.num.u || "") + " — " + pct(rep.justes, rep.total) + " % de réponses justes</div>" : "");
  else if (voir && q.t === "libre") h += '<div class="ec-libres">' + rep.reps.map(r => "<span>" + esc(r.j ? "?" : r.x) + "</span>").join("") + "</div>";
  if (bonne && q.expl) h += '<div class="ec-expl">' + q.expl + "</div>";
  return h;
}
/* v65.24 : l'écran ne se redessine qu'une fois par image, et seulement ce qui change (les figures déjà
   déchiffrées restent en place, les barres glissent au lieu de clignoter) */
function planifierEcran() {
  if (planifierEcran.t) return;
  planifierEcran.t = requestAnimationFrame(() => { planifierEcran.t = 0; rendreEcran(); });
}
function poser(z, html) {
  html = html.replace(/data-nrd-src=(["'])([^"']+)\1/g, 'data-nrd-src=$1$2$1 data-orig=$1$2$1');
  if (html === poser.dernier && z.firstChild) return;
  poser.dernier = html;
  const t = document.createElement("template"); t.innerHTML = html;
  if (!z.firstChild) z.appendChild(t.content); else fondre(z, t.content);
  if (ND && P.seance && P.seance.fil && !poser.images) { poser.images = true; ND.surveillerImages(z, P.seance.fil); }
}
function fondre(a, b) {
  const bn = [...b.childNodes];
  bn.forEach((y, i) => {
    const x = a.childNodes[i];
    if (!x) { a.appendChild(y); return; }
    if (x.nodeType !== y.nodeType || x.nodeName !== y.nodeName) { a.replaceChild(y, x); return; }
    if (x.nodeType === 3 || x.nodeType === 8) { if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue; return; }
    if (x.nodeType !== 1) { a.replaceChild(y, x); return; }
    if (x.nodeName === "IMG" && x.getAttribute("data-orig") && x.getAttribute("data-orig") === y.getAttribute("data-orig")) return;
    if (x.isEqualNode(y)) return;
    if (x.nodeName === "svg" || x.nodeName === "IMG") { a.replaceChild(y, x); return; }
    for (const at of [...x.attributes]) if (!y.hasAttribute(at.name)) x.removeAttribute(at.name);
    for (const at of [...y.attributes]) if (x.getAttribute(at.name) !== at.value) x.setAttribute(at.name, at.value);
    fondre(x, y);
  });
  while (a.childNodes.length > bn.length) a.removeChild(a.lastChild);
}
function brancherEcran() {
  const b = (id, f) => { const x = $(id); if (x) x.onclick = () => { f(); rendreEcran(); }; };
  $("ecran").querySelectorAll("[data-vue]").forEach(x => x.onclick = () => { P.vueEcran = x.dataset.vue; P.analyseVoir = false; rendreEcran(); });
  $("ecran").querySelectorAll("[data-an]").forEach(x => x.onclick = () => { P.vueEcran = "analyse"; P.analyseI = +x.dataset.an; P.analyseVoir = false; rendreEcran(); });
  b("an-prec", () => { P.analyseI--; P.analyseVoir = false; });
  b("an-suiv", () => { P.analyseI++; P.analyseVoir = false; });
  b("an-voir", () => { P.analyseVoir = !P.analyseVoir; });
  b("ec-texte", () => reglage("direct.ecranTexte", reglage("direct.ecranTexte") !== "non" ? "non" : "oui"));
  b("ec-noms", () => reglage("direct.ecranNoms", reglage("direct.ecranNoms") !== "non" ? "non" : "oui"));
  b("ec-juste", () => reglage("direct.ecranJuste", reglage("direct.ecranJuste") !== "non" ? "non" : "oui"));
  const pl = $("plein"); if (pl) pl.onclick = () => { const d = document.documentElement; (d.requestFullscreen || d.webkitRequestFullscreen || (() => { })).call(d); };
  brancherJeu($("ecran"));
}

/* ------------------------------------------------------------------ navigation, démarrage */
function montrerVue(v) {
  document.querySelectorAll("nav.bas button").forEach(x => x.classList.toggle("on", x.dataset.v === v));
  document.querySelectorAll(".vue").forEach(x => x.classList.toggle("on", x.id === "v-" + v));
  if (v === "preparer") rendrePreparer();
  if (v === "passees") rendrePassees();
  if (v === "seance") rendreSeance();
  window.scrollTo(0, 0);
}
document.querySelectorAll("nav.bas button").forEach(b => b.addEventListener("click", () => montrerVue(b.dataset.v)));
$("ouvrir-ecran").onclick = () => window.open("direct.html?ecran=" + encodeURIComponent(CLASSE), "ecran-direct");

/* la liste des groupes de TP de la classe (cachée s'il n'y en a pas au moins deux) */
function choisirGroupes(c) {
  const gs = groupesDe(c), sel = $("groupe");
  P.groupe = gs.includes(reglage("direct.groupe." + c)) ? reglage("direct.groupe." + c) : "";
  sel.innerHTML = '<option value="">Toute la classe</option>' + gs.map(g => '<option value="' + esc(g) + '"' + (g === P.groupe ? " selected" : "") + ">Groupe " + esc(g) + "</option>").join("");
  sel.hidden = gs.length < 2;
  if (gs.length < 2) P.groupe = "";
}
garde($("verrou")).then(async () => {
  /* v65.24 : la liste des élèves et les comptes se lisent en même temps (et, pour l'écran, pendant que la séance arrive) */
  const listes = Promise.all([
    eleves().then(r => { R = r; }, () => { R = { classes: {}, eleves: [] }; if (!ECRAN) toast("Liste des élèves illisible : les prénoms seuls s'afficheront."); }),
    comptes().then(c => { P.comptes = c; }, () => { P.comptes = []; })
  ]);
  if (!ECRAN) await listes;
  const classes = Object.values(CLASSES_DE).flat();
  let c = ECRAN && classes.includes(ECRAN) ? ECRAN : reglage("direct.classe");
  if (!classes.includes(c)) c = classes[0];
  /* lien du jeu Mot mystère (version inversée) : ?source=mots&fil=<filière>&ch=<chapitres> */
  const filVoulu = !ECRAN && PAR.get("fil");
  if (filVoulu) {
    if (FIL_DE[c] !== filVoulu) c = classes.find(x => FIL_DE[x] === filVoulu) || c;
    if (PAR.get("ch")) reglage("direct.motsCh." + filVoulu, PAR.get("ch"));
  }
  if (ECRAN) { $("ecran").hidden = false; document.title = "Écran — " + libClasse(c); }
  else {
    $("contenu").hidden = false; $("nav").hidden = false;
    $("classe").innerHTML = classes.map(x => '<option value="' + esc(x) + '"' + (x === c ? " selected" : "") + ">" + esc(libClasse(x)) + "</option>").join("");
    $("classe").onchange = ev => { P.brouillon = null; P.vueArchive = null; choisirGroupes(ev.target.value); suivreClasse(ev.target.value).then(() => { if ($("v-preparer").classList.contains("on")) rendrePreparer(); }); };
    $("groupe").onchange = ev => {
      P.groupe = ev.target.value; reglage("direct.groupe." + CLASSE, P.groupe);
      rendreTout(); if ($("v-preparer").classList.contains("on")) rendrePreparer();
    };
    choisirGroupes(c);
  }
  await suivreClasse(c);
  if (!ECRAN && PAR.get("source")) montrerVue("preparer");
  if (ECRAN) {
    listes.then(() => rendreTout());
    document.addEventListener("keydown", ev => {
      /* jeu chrono : Espace, Entrée ou → pour passer à la suite (télécommande de présentation) */
      if (enJeu() && [" ", "Enter", "ArrowRight", "PageDown"].includes(ev.key)) { const sj = $("jeu-suite"); if (sj) { ev.preventDefault(); sj.click(); } return; }
      const id = { ArrowRight: "an-suiv", ArrowLeft: "an-prec", " ": "an-voir" }[ev.key], b = id && $(id);
      if (b && !b.disabled) { ev.preventDefault(); b.click(); }
    });
  }
});
window.__DIRECT_PROF = { P, Q };
