/* =====================================================================
   entrainement/direct.js — « Questions en direct », page de l'élève (site v65.19, décembre 2026)

   Le professeur lance un questionnaire depuis l'espace prof (prof/direct.html) ; l'élève connecté le
   reçoit ici, sans code de salle : la page écoute la séance de SA classe.
     pilote / rapide   une question à la fois, celle que le professeur montre ; la réponse se change tant
                       que la question est ouverte ; la correction arrive quand le professeur la montre.
     rythme            toutes les questions, dans l'ordre de l'élève (mélangé si le professeur l'a choisi) ;
                       en formatif, la correction suit chaque réponse ; en noté, rien avant « Terminer » et
                       la correction n'arrive que si le professeur la montre.
   Base Firestore (règles v9) :
     direct/{classe}                    la séance (écrite par le professeur) : questions SANS les bonnes
                                        réponses tant qu'elles ne sont pas montrées (formatif : avec)
     direct/{classe}/reponses/{uid}     les réponses de l'élève (écrites par lui seul, séance ouverte)
   ===================================================================== */
import * as Q from "./direct-commun.js?v=65.37";

const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
const $ = id => document.getElementById(id);
const app = $("app");
const esc = Q.esc;
const S = { NC: null, et: null, F: null, db: null, seance: null, chargee: false, moi: null, vue: 0, brouillon: {},
            erreur: "", ecritureEnCours: false, attente: false, confirmerFin: false, ecouteSeance: null, indices: {} };

/* ------------------------------------------------------------------ utilitaires */
function typo(html) {
  return String(html || "").split(/(<[^>]*>)/).map(t => t.startsWith("<") ? t
    : t.replace(/ ([:;?!»])/g, " $1").replace(/« /g, "« ")).join("");
}
function heure(ms) { const d = new Date(ms); return String(d.getHours()).padStart(2, "0") + " h " + String(d.getMinutes()).padStart(2, "0"); }
function cleLocale() { return "neruda.direct." + (S.et && S.et.uid || "local"); }
function lireLocal() { try { const t = localStorage.getItem(cleLocale()); return t ? JSON.parse(t) : null; } catch (e) { return null; } }
function ecrireLocal() { try { localStorage.setItem(cleLocale(), JSON.stringify(S.moi)); } catch (e) { } }
function vierge(sid) { return { sid: sid || "", r: {}, fini: false, maj: 0, vu: {} }; }
function panne(txt) { app.innerHTML = '<section class="d-carte"><p>' + typo(esc(txt)) + "</p></section>"; }
function point(ok) { const p = $("pt"); p.hidden = false; p.className = "d-pt" + (ok ? "" : " hors"); p.title = ok ? "Connecté" : "Envoi en attente"; }

/* ------------------------------------------------------------------ démarrage */
async function demarrer() {
  const C = window.NerudaCles;
  let NC = null;
  try { NC = await window.NerudaConnexion.attendreCompte(8000); } catch (e) { NC = null; }
  if (!NC) { panne("La connexion au site ne répond pas. Vérifie le réseau, puis recharge la page."); return; }
  try { await Promise.race([NC.pret, new Promise((_, ko) => setTimeout(() => ko(new Error("lent")), 9000))]); } catch (e) { }
  S.NC = NC;
  const et = NC.etat();
  if (!et.connecte || !et.uid) {
    app.innerHTML = '<section class="d-carte"><p>Connecte-toi avec ton compte du site pour répondre.</p><div id="connexion"></div></section>';
    window.NerudaConnexion.monter($("connexion"), { apres: () => location.reload() });
    return;
  }
  S.et = et;
  if (et.prof) { app.innerHTML = '<section class="d-carte"><p>Compte professeur : les séances se mènent depuis <a href="../prof/direct.html">l\'espace prof › Questions en direct</a>.</p></section>'; return; }
  if (et.invite || et.collegue || !et.classe) { panne("Les questions en direct sont réservées aux élèves d'une classe."); return; }
  $("sous").textContent = et.prenom + " · " + (et.classeLibelle || et.classe);
  try {
    const [{ getApp }, F] = await Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-firestore.js")]);
    S.F = F; S.db = F.getFirestore(getApp());
  } catch (e) { panne("La base ne répond pas. Vérifie le réseau, puis recharge la page."); return; }
  S.moi = lireLocal();
  try {
    const d = await S.F.getDoc(S.F.doc(S.db, "direct", et.classe, "reponses", et.uid));
    if (d.exists()) {
      const b = d.data() || {};
      if (!S.moi || S.moi.sid !== b.sid || (b.maj || 0) > (S.moi.maj || 0)) S.moi = { sid: String(b.sid || ""), r: b.r || {}, fini: b.fini === true, maj: b.maj || 0, vu: S.moi && S.moi.sid === b.sid && S.moi.vu || {} };
    }
  } catch (e) { }
  ecouter();
  rendre();
}
function ecouter() {
  const F = S.F;
  if (S.ecouteSeance) { try { S.ecouteSeance(); } catch (e) { } }
  S.ecouteSeance = F.onSnapshot(F.doc(S.db, "direct", S.et.classe), snap => {
    const avant = S.seance;
    S.seance = snap.exists() ? Q.seancePropre(snap.data()) : null;
    S.chargee = true; S.erreur = "";
    if (S.seance && S.seance.sid && (!S.moi || S.moi.sid !== S.seance.sid)) { S.moi = vierge(S.seance.sid); S.brouillon = {}; S.indices = {}; S.vue = 0; S.confirmerFin = false; ecrireLocal(); }
    if (S.seance && avant && S.seance.cour !== avant.cour) S.brouillon = {};
    if (S.seance && avant && avant.sid === S.seance.sid && avant.mode !== "rythme" && S.seance.mode === "rythme") {
      /* le professeur laisse la classe avancer seule : on reprend à la première question sans réponse */
      const o = ordreQuestions(), k = o.findIndex(i => !reponse(i));
      S.vue = k < 0 ? 0 : k; S.brouillon = {}; S.confirmerFin = false;
    }
    if (S.seance && S.seance.mode === "jeu" && S.seance.etat === "ouverte" && S.moi && S.moi.sid === S.seance.sid && (!S.seance.pour || S.seance.pour.includes(S.et.uid))) {
      /* v65.37 : jeu chrono : le chrono de ce téléphone part quand il reçoit la question ; rejoindre la partie
         = écrire sa fiche de réponses (vide) : le prénom apparaît dans la salle d'attente */
      S.moi.vu = S.moi.vu || {};
      if (S.seance.phase === "question" && !S.moi.vu[S.seance.cour]) { S.moi.vu[S.seance.cour] = Date.now(); ecrireLocal(); }
      if (!S.moi.maj) envoyer();
    }
    point(true);
    rendreSiCalme();
  }, err => {
    console.warn("séance illisible", err && err.code);
    S.chargee = true;
    S.erreur = err && err.code === "permission-denied"
      ? "La page n'a pas accès aux questions en direct : ton professeur doit mettre à jour la base du site."
      : "La connexion est coupée : la page réessaie toute seule.";
    point(false); rendreSiCalme();
    setTimeout(ecouter, 20000);
  });
}
/* une mise à jour venue de la base ne doit pas effacer ce que l'élève est en train de taper */
function rendreSiCalme() {
  const a = document.activeElement;
  if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA") && app.contains(a)) {
    clearTimeout(rendreSiCalme.m); rendreSiCalme.m = setTimeout(rendreSiCalme, 1200); return;
  }
  rendre();
}

/* ------------------------------------------------------------------ envoi */
async function envoyer() {
  const s = S.seance, et = S.et;
  if (!s || !S.moi) return;
  S.moi.maj = Date.now(); ecrireLocal();
  const d = { v: 1, uid: et.uid, identifiant: et.identifiant || "", prenom: et.prenom || "", sid: s.sid, r: S.moi.r, maj: S.moi.maj, fini: S.moi.fini === true };
  if (!d.identifiant) delete d.identifiant;
  S.attente = true;
  try {
    await S.F.setDoc(S.F.doc(S.db, "direct", et.classe, "reponses", et.uid), d);
    S.attente = false; point(true);
  } catch (e) {
    console.warn("réponse refusée", e && e.code);
    S.attente = false; point(false);
    S.erreur = e && e.code === "permission-denied"
      ? "Réponse refusée par la base : la séance est peut-être fermée, ou l'heure limite passée."
      : "Réponse gardée sur ton téléphone : elle partira quand la connexion reviendra.";
  }
  rendreSiCalme();
}
function repondre(i, r) {
  if (!ouverte(i)) return;
  S.moi.r[String(i)] = Object.assign({}, r, { t: Date.now() }, enJeu() && S.moi.vu && S.moi.vu[i] ? { d: Date.now() - S.moi.vu[i] } : {});
  S.erreur = "";
  envoyer(); rendre();
}

/* ------------------------------------------------------------------ règles d'affichage */
const pilote = () => S.seance && (S.seance.mode === "pilote" || S.seance.mode === "rapide" || S.seance.mode === "jeu");
const enJeu = () => S.seance && S.seance.mode === "jeu";
const reponse = i => S.moi && S.moi.r ? S.moi.r[String(i)] || null : null;
const echue = () => S.seance && S.seance.fin && Date.now() > S.seance.fin;
/* jeu chrono : le temps qui reste pour la question i (ms), compté depuis que ce téléphone l'a reçue */
function resteJeu(i) {
  const t0 = S.moi && S.moi.vu && S.moi.vu[i];
  return t0 ? Math.max(0, S.seance.jeu.duree * 1000 - (Date.now() - t0)) : 0;
}
/* l'élève peut-il encore (re)répondre à la question i ? */
function ouverte(i) {
  const s = S.seance;
  if (!s || s.etat !== "ouverte" || echue()) return false;
  if (enJeu()) return i === s.cour && s.phase === "question" && !reponse(i) && resteJeu(i) > 0;     // une seule réponse, avant la fin du chrono
  if (pilote()) return i === s.cour && s.phase === "question";
  if (S.moi.fini) return false;
  if (s.formatif && reponse(i) && Q.connue(s.questions[i])) return false;       // formatif : la correction est déjà là
  return true;
}
/* la correction de la question i est-elle visible ? */
function corrigee(i) {
  const s = S.seance, q = s.questions[i];
  if (!Q.connue(q)) return false;
  if (pilote()) return i === s.cour ? ["correction", "classement", "podium"].includes(s.phase) : true;
  return (s.formatif && !!reponse(i)) || (s.corrige && S.moi.fini) || (s.corrige && s.etat !== "ouverte");
}
function ordreQuestions() {
  const s = S.seance, n = s.questions.length;
  return s.melange && !pilote() ? Q.ordre(n, S.et.uid + "|" + s.sid) : [...Array(n).keys()];
}

/* ------------------------------------------------------------------ rendu */
function rendre() {
  const s = S.seance;
  if (!S.chargee) { app.innerHTML = '<p class="d-attente">Connexion à la séance…</p>'; return; }
  let h = "";
  if (S.erreur) h += '<p class="d-etat att">' + esc(S.erreur) + "</p>";
  const finJeu = s && s.mode === "jeu" && s.etat !== "ouverte" && s.phase === "podium" && S.moi && S.moi.sid === s.sid && S.moi.maj;
  if (!s || (s.etat !== "ouverte" && !finJeu && !(s.mode === "rythme" && s.corrige && S.moi && S.moi.sid === s.sid && Object.keys(S.moi.r).length))) {
    $("titre").textContent = "Questions en direct";
    app.innerHTML = h + '<section class="d-carte"><div class="d-attend"><span class="tourne"></span><span>Pas de questionnaire en cours.</span></div>'
      + "<p>Garde cette page ouverte : elle s'ouvre toute seule quand ton professeur lance un questionnaire.</p></section>";
    return;
  }
  if (s.etat === "ouverte" && s.pour && !s.pour.includes(S.et.uid)) {
    $("titre").textContent = "Questions en direct";
    app.innerHTML = h + '<section class="d-carte"><div class="d-attend"><span class="tourne"></span><span>Le questionnaire en cours est pour '
      + (s.groupe ? "le groupe " + esc(s.groupe) : "un autre groupe") + ".</span></div><p>Garde cette page ouverte : elle s'ouvre toute seule quand ton professeur lance un questionnaire pour toi.</p></section>";
    return;
  }
  $("titre").textContent = s.titre;
  document.title = s.titre + " — questions en direct";
  h += enJeu() ? rendreJeu() : pilote() ? rendrePilote() : rendreRythme();
  app.innerHTML = h;
  brancher();
  if (window.NerudaDonnees && s.fil) window.NerudaDonnees.surveillerImages(app, s.fil);
}

function rendrePilote() {
  const s = S.seance, i = s.cour, q = s.questions[i];
  if (!q) return '<section class="d-carte"><div class="d-attend"><span class="tourne"></span><span>Le questionnaire va commencer.</span></div></section>';
  let h = '<section class="d-carte"><p class="d-num"><span>' + (s.mode === "rapide" ? "Question rapide" : "Question " + (i + 1) + (s.nb ? " / " + s.nb : ""))
    + "</span><span>" + esc(Q.TYPES[q.t]) + "</span></p>";
  h += carteQuestion(i, q);
  const r = reponse(i);
  if (s.phase === "question") h += r ? '<p class="d-etat ok">Réponse envoyée' + (S.attente ? "…" : " ✓") + ". Tu peux la changer tant que la question est ouverte.</p>" : "";
  else if (s.phase === "resultats") h += '<p class="d-etat">Réponses fermées. Regarde le tableau.</p>';
  else if (!Q.connue(q)) h += '<p class="d-etat">Réponses fermées.</p>';
  h += "</section>";
  return h;
}

/* ------------------------------------------------------------------ jeu chrono (v65.37)
   La question et les propositions sont au vidéoprojecteur ; ici, les boutons de couleur (mêmes formes, mêmes
   couleurs). Une seule réponse, avant la fin du chrono. Après chaque question : juste ou faux, les points gagnés,
   le total et le rang (calculé ici avec les totaux de la classe, publiés sans nom). */
function nbFaitesJeu(s) { return ["correction", "classement", "podium"].includes(s.phase) ? s.cour + 1 : s.cour; }
function monBilanJeu() { const s = S.seance; return Q.bilanJeu(s.questions, S.moi.r, nbFaitesJeu(s), s.jeu.duree); }
const forme = (q, k) => k === q.jnsp ? { f: "?", c: "#6b7785", nom: "je ne sais pas" } : Q.FORMES[k] || Q.FORMES[0];
function rangHtml(b) {
  const s = S.seance, j = s.jeu, n = j.totaux.length;
  let h = "";
  if (n) {
    const r = Q.rangParmi(j.totaux, b.total);
    h += '<p class="j-rang">' + (r <= 3 ? ["🥇", "🥈", "🥉"][r - 1] + " " : "") + "<b>" + r + (r === 1 ? "<sup>er</sup>" : "<sup>e</sup>") + "</b> sur " + n + "</p>";
  }
  h += '<p class="j-total">' + Q.pointsFr(b.total) + " points" + (b.serie >= 2 ? ' · <span class="j-serie">🔥 ' + b.serie + " d'affilée</span>" : "") + "</p>";
  const k = Q.equipeJeu(j, S.et.uid, S.moi.r);
  if (k >= 0) {
    const e = Q.EQUIPES[k], re = j.equipes.findIndex(x => x.k === k);
    h += '<p class="d-equipe" style="--c:' + e.c + '">Équipe <b>' + esc(e.nom) + "</b>" + (re >= 0 ? " : " + (re + 1) + (re ? "<sup>e</sup>" : "<sup>re</sup>") + " sur " + j.n + " · " + Q.pointsFr(j.equipes[re].total) + " points" : "") + "</p>";
  }
  return h;
}
function rendreJeu() {
  const s = S.seance, j = s.jeu, i = s.cour, q = s.questions[i], k = Q.equipeJeu(j, S.et.uid, S.moi.r);
  const num = '<p class="d-num"><span>' + (s.phase === "attente" ? "Salle d'attente" : "Question " + (i + 1) + (s.nb ? " / " + s.nb : "")) + "</span><span>🏆 Jeu chrono</span></p>";
  if (s.phase === "attente") {
    let h = '<section class="d-carte j-attente">' + num + '<p class="j-grand">Tu es dans la partie ✓</p><p>Regarde l\'écran : la partie commence bientôt. Les réponses se donnent ici, avec les boutons de couleur. '
      + "Plus tu réponds vite (et juste), plus tu gagnes de points.</p>";
    if (j.n && j.choix === "eleves") h += "<p><b>Choisis ton équipe</b> (la même que ton îlot ou ton binôme) :</p>" + '<div class="j-eqs">' + Q.EQUIPES.slice(0, j.n).map((e, x) =>
      '<button type="button" class="j-eq' + (x === k && Number.isInteger(S.moi.r.eq) ? " pris" : "") + '" style="--c:' + e.c + '" data-equipe="' + x + '">' + esc(e.nom) + "</button>").join("") + "</div>";
    else if (k >= 0) h += '<p class="d-equipe" style="--c:' + Q.EQUIPES[k].c + '">Tu joues dans l\'<b>équipe ' + esc(Q.EQUIPES[k].nom) + "</b>.</p>";
    return h + "</section>";
  }
  if (!q) return '<section class="d-carte">' + num + '<div class="d-attend"><span class="tourne"></span><span>La question arrive…</span></div></section>';
  if (s.phase === "question") {
    const r = reponse(i), reste = resteJeu(i);
    let h = '<section class="d-carte">' + num + '<div class="j-chrono"><span id="j-chrono">' + Math.ceil(reste / 1000) + '</span><div><i id="j-chrono-b" style="width:' + (reste / (j.duree * 10)).toFixed(1) + '%"></i></div></div>';
    if (r) {
      const f = r.c && r.c.length === 1 ? forme(q, r.c[0]) : null;
      h += '<div class="j-envoye">' + (f ? '<span class="j-f" style="--c:' + f.c + '">' + f.f + "</span>" : "") + "<p>Réponse envoyée" + (S.attente ? "…" : " ✓") + "</p><p class=\"j-petit\">Attends la fin du chrono.</p></div>";
    } else if (!reste) h += '<div class="j-envoye"><p>⏱ Temps écoulé</p><p class="j-petit">Pas de réponse pour cette question.</p></div>';
    else if (q.choix) {
      const pris = S.brouillon[i] || [];
      h += '<p class="j-petit" style="text-align:center;margin:0 0 8px">' + (q.t === "qcm" ? "Plusieurs bonnes réponses : touche-les toutes, puis valide." : "Regarde l'écran et touche ta réponse.") + "</p>";
      h += '<div class="j-tuiles' + (q.choix.length > 4 ? " n6" : "") + '">' + q.choix.map((c, x) => { const f = forme(q, x);
        /* vrai ou faux : le mot sous la forme (rien d'autre à lire au tableau) */
        return '<button type="button" class="j-t' + (pris.includes(x) ? " pris" : "") + '" style="--c:' + f.c + '" data-choix="' + x + '" aria-label="' + esc(f.nom) + (q.t === "vf" ? " : " + esc(Q.sansBalises(c)) : "") + '"><span>' + f.f + "</span>"
          + (q.t === "vf" ? "<b>" + esc(Q.sansBalises(c)) + "</b>" : "") + "</button>"; }).join("") + "</div>";
      if (q.t === "qcm") h += '<button type="button" class="principal d-env" id="valider" data-i="' + i + '"' + (pris.length ? "" : " disabled") + ">Valider ma réponse</button>";
    } else h += carteQuestion(i, q);
    return h + "</section>";
  }
  /* correction, classement, podium */
  const b = monBilanJeu(), pq = b.parQ[i] || { pts: 0, bonus: 0, juste: null }, r = reponse(i);
  let h = '<section class="d-carte">' + num;
  if (s.phase === "podium" || s.etat !== "ouverte") {
    h += '<p class="j-grand">Partie terminée 🏁</p>' + rangHtml(b) + '<p class="j-petit">' + b.justes + " bonne" + (b.justes > 1 ? "s" : "") + " réponse" + (b.justes > 1 ? "s" : "") + " sur " + b.notees + ".</p>";
    return h + "</section>";
  }
  if (s.phase === "correction") {
    if (pq.juste === null) h += '<p class="j-res">Question non notée</p>';
    else if (pq.juste) h += '<p class="j-res ok">Juste ✓</p><p class="j-gain">+' + Q.pointsFr(pq.pts + pq.bonus) + (pq.bonus ? ' <small>dont ' + pq.bonus + " de série 🔥</small>" : "") + "</p>";
    else h += '<p class="j-res ko">' + (!r ? "Pas de réponse" : Q.juste(q, Q.reponsePropre(q, r)) ? "Trop tard ⏱" : "Faux ✗") + "</p>";
    if (q.choix && q.b) h += '<p class="j-bonne">Bonne réponse : ' + q.b.map(x => { const f = forme(q, x); return '<span class="j-f" style="--c:' + f.c + '">' + f.f + "</span> " + typo(q.choix[x]); }).join(" · ") + "</p>";
    else if (q.t === "num" && Q.connue(q)) h += '<p class="j-bonne">Attendu : ' + esc(String(q.num.v).replace(".", ",")) + " " + esc(q.num.u || "") + "</p>";
    else if (q.t === "mot" && q.mot) h += '<p class="j-bonne">Le mot : <b>' + esc(q.mot) + "</b></p>";
    if (q.expl) h += '<div class="d-expl">' + typo(q.expl) + "</div>";
  } else h += '<p class="j-grand">Classement</p>';
  return h + rangHtml(b) + "</section>";
}
function rendreRythme() {
  const s = S.seance, ordre = ordreQuestions(), n = ordre.length;
  let h = "";
  if (s.course) {
    const k = Q.equipeDe(s.course, S.et.uid), e = Q.EQUIPES[k];
    h += k >= 0 ? '<p class="d-equipe" style="--c:' + e.c + '">🚀 Tu es dans l\'<b>équipe ' + esc(e.nom) + "</b> : chaque bonne réponse fait avancer votre fusée.</p>"
      : '<p class="d-equipe">🚀 Course : chaque bonne réponse fait avancer ta fusée, au tableau.</p>';
  }
  if (s.fin) h += '<p class="d-etat' + (echue() ? " ko" : "") + '">' + (echue() ? "L'heure limite est passée (" + heure(s.fin) + ")." : "À rendre avant " + heure(s.fin) + ".") + "</p>";
  const fini = S.moi.fini || s.etat !== "ouverte" || echue();
  if (fini && !(s.corrige || s.formatif)) {
    const nr = Object.keys(S.moi.r).length;
    return h + '<section class="d-carte"><h2>C\'est rendu ✓</h2><p>' + nr + " réponse" + (nr > 1 ? "s" : "") + " sur " + n
      + " envoyée" + (nr > 1 ? "s" : "") + ".</p><p>Ton professeur montrera la correction plus tard.</p></section>";
  }
  if (fini) return h + bilan(ordre);
  if (S.vue >= n) S.vue = n - 1;
  if (S.vue < 0) S.vue = 0;
  h += '<div class="d-pastilles" role="navigation" aria-label="Questions">';
  ordre.forEach((qi, k) => {
    const r = reponse(qi), c = r && corrigee(qi) ? Q.juste(s.questions[qi], r) : null;
    h += '<button type="button" class="d-p' + (k === S.vue ? " ici" : c === true ? " bon" : c === false ? " ko" : r ? " fait" : "") + '" data-aller="' + k + '">' + (k + 1) + "</button>";
  });
  h += "</div>";
  const i = ordre[S.vue], q = s.questions[i];
  h += '<section class="d-carte"><p class="d-num"><span>Question ' + (S.vue + 1) + " / " + n + "</span><span>" + esc(Q.TYPES[q.t]) + "</span></p>";
  h += carteQuestion(i, q);
  h += '<div class="d-nav"><button type="button" class="secondaire-bouton" data-aller="' + (S.vue - 1) + '"' + (S.vue ? "" : " disabled") + ">← Précédente</button>"
    + '<button type="button" class="secondaire-bouton" data-aller="' + (S.vue + 1) + '"' + (S.vue < n - 1 ? "" : " disabled") + ">Suivante →</button></div>";
  h += "</section>";
  const nr = ordre.filter(qi => reponse(qi)).length;
  h += '<section class="d-carte"><p>' + nr + " / " + n + " question" + (n > 1 ? "s" : "") + " répondue" + (nr > 1 ? "s" : "") + ".</p>";
  h += S.confirmerFin
    ? "<p><b>Rendre maintenant ?</b> " + (nr < n ? (n - nr) + " question" + (n - nr > 1 ? "s" : "") + " sans réponse. " : "") + "Tu ne pourras plus changer tes réponses.</p>"
      + '<button type="button" class="principal" id="rendre-ok">Oui, rendre</button><button type="button" class="secondaire-bouton" id="rendre-non" style="width:100%;margin-top:8px">Pas encore</button>'
    : '<button type="button" class="principal" id="rendre">J\'ai fini : rendre</button>';
  h += "</section>";
  return h;
}

/* l'énoncé, les propositions (ou le champ), et la correction si elle est visible */
function carteQuestion(i, q) {
  const r = reponse(i), ouv = ouverte(i), cor = corrigee(i), s = S.seance;
  let h = '<div class="d-q">' + typo(q.q) + "</div>" + Q.imageHtml(q, "d-img");
  if (q.choix) {
    const ordre = s.melange && !pilote() ? Q.ordre(q.choix.length, S.et.uid + "|" + s.sid + "|" + i, q.jnsp) : [...q.choix.keys()];
    const pris = q.t === "qcm" && ouv && S.brouillon[i] ? S.brouillon[i] : (r && r.c ? r.c : r && r.j && q.jnsp !== undefined ? [q.jnsp] : []);
    h += '<ul class="d-choix">';
    ordre.forEach((ci, k) => {
      const estPris = pris.includes(ci), bon = cor && q.b.includes(ci);
      let cl = "d-c";
      if (ci === q.jnsp) cl += " jnsp";
      if (cor) cl += bon ? " bon" : estPris ? " faux" : " terne";
      else if (estPris) cl += " pris";
      h += '<li><button type="button" class="' + cl + '" data-choix="' + ci + '"' + (ouv ? "" : " disabled") + ">"
        + '<span class="l">' + (ci === q.jnsp ? "?" : Q.LETTRES[k]) + "</span><span>" + typo(q.choix[ci]) + "</span>"
        + (cor && bon ? '<span class="coche">✓</span>' : estPris && cor ? '<span class="coche">✗</span>' : "") + "</button></li>";
    });
    h += "</ul>";
    if (q.t === "qcm" && ouv) h += '<button type="button" class="principal d-env" id="valider" data-i="' + i + '"' + ((S.brouillon[i] || []).length ? "" : " disabled") + ">Valider ma réponse</button>"
      + '<p class="d-etat">Plusieurs réponses possibles : coche-les toutes, puis valide.</p>';
  } else if (q.t === "num") {
    const v = r && r.n !== undefined ? String(r.n).replace(".", ",") : "";
    h += '<div class="d-champ"><input id="champ" inputmode="decimal" autocomplete="off" value="' + esc(v) + '"' + (ouv ? "" : " disabled") + ' aria-label="Ta réponse">'
      + (q.num && q.num.u ? '<span class="u">' + esc(q.num.u) + "</span>" : "") + "</div>";
    if (ouv) h += '<button type="button" class="principal d-env" id="valider" data-i="' + i + '">' + (r ? "Changer ma réponse" : "Valider") + "</button>"
      + '<p class="d-etat">Écris un nombre : 1,2e7 ou 1,2 x 10^7 pour 1,2 × 10<sup>7</sup>.</p>';
    if (cor) h += Q.juste(q, r) ? '<p class="d-etat ok">Juste ✓</p>' : '<p class="d-etat ko">Attendu : ' + esc(String(q.num.v).replace(".", ",")) + " " + esc(q.num.u || "") + "</p>";
  } else if (q.t === "mot") {
    /* v65.25 : mot mystère, l'ardoise de l'élève. Piloté : les indices dévoilés par le professeur ;
       à son rythme : l'élève dévoile lui-même l'indice suivant (le nombre d'indices vus part avec la réponse) */
    const tous = q.indices || [], k = pilote() || cor ? tous.length : Math.min(tous.length, Math.max(S.indices[i] || 1, r && r.k ? r.k : 0));
    h += '<ol class="d-ind">' + tous.slice(0, k).map(x => "<li><small>" + esc(x.type) + "</small>" + esc(x.texte) + "</li>").join("") + "</ol>";
    if (!pilote() && ouv && k < tous.length) h += '<button type="button" class="secondaire-bouton d-plus" id="indice-plus" data-i="' + i + '">Un autre indice (' + (k + 1) + " / " + tous.length + ")</button>";
    const v = S.brouillon["mot" + i] !== undefined ? S.brouillon["mot" + i] : r && r.x ? r.x : "";
    h += '<div class="d-champ d-ardoise"><input id="champ" maxlength="120" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Écris le mot" value="' + esc(v) + '"' + (ouv ? "" : " disabled") + ' aria-label="Ta réponse"></div>';
    if (ouv) h += '<button type="button" class="principal d-env" id="valider" data-i="' + i + '" data-k="' + k + '">' + (r ? "Changer ma réponse" : "Valider") + "</button>"
      + '<p class="d-etat">Accents, majuscules et pluriel ne comptent pas.</p>';
    if (cor) h += Q.juste(q, r) ? '<p class="d-etat ok">Juste ✓' + (r && r.x && Q.motNormal(r.x) !== Q.motNormal(q.mot) ? " (on écrit « " + esc(q.mot) + " »)" : "") + "</p>"
      : '<p class="d-etat ko">' + (r ? "Le mot était" : "Pas de réponse. Le mot était") + " « " + esc(q.mot) + " ».</p>";
  } else {
    const v = r && r.x ? r.x : "";
    h += '<div class="d-champ"><textarea id="champ" maxlength="300"' + (ouv ? "" : " disabled") + ' aria-label="Ta réponse">' + esc(v) + "</textarea></div>";
    if (ouv) h += '<button type="button" class="principal d-env" id="valider" data-i="' + i + '">' + (r ? "Changer ma réponse" : "Envoyer") + "</button>";
  }
  if (cor && q.choix) h += Q.juste(q, r) ? '<p class="d-etat ok">Juste ✓</p>' : '<p class="d-etat ko">' + (r ? "Pas tout à fait." : "Pas de réponse.") + "</p>";
  if (cor && q.expl) h += '<div class="d-expl">' + typo(q.expl) + "</div>";
  return h;
}

function bilan(ordre) {
  const s = S.seance, sc = Q.score(s.questions, S.moi.r);
  let h = '<section class="d-carte"><h2>Ton bilan</h2>';
  if (sc.notees) h += '<p class="d-score">' + sc.ok + " / " + sc.notees + "</p>";
  h += '<table class="d-bilan">';
  ordre.forEach((qi, k) => {
    const q = s.questions[qi], r = reponse(qi), j = corrigee(qi) ? Q.juste(q, r) : null;
    h += "<tr><td>" + (k + 1) + ". " + esc(Q.sansBalises(q.q).slice(0, 110)) + (q.expl && j === false ? '<div class="d-expl">' + typo(q.expl) + "</div>" : "") + '</td><td class="r">'
      + (j === true ? '<span style="color:var(--vert)">✓</span>' : j === false ? '<span style="color:var(--alerte)">✗</span>' : r ? "envoyée" : "—") + "</td></tr>";
  });
  return h + "</table></section>";
}

/* ------------------------------------------------------------------ gestes */
function brancher() {
  const s = S.seance;
  app.querySelectorAll("[data-aller]").forEach(b => b.onclick = () => { S.vue = +b.dataset.aller; S.confirmerFin = false; rendre(); window.scrollTo(0, 0); });
  app.querySelectorAll("[data-choix]").forEach(b => b.onclick = () => {
    const ci = +b.dataset.choix;
    const i = pilote() ? s.cour : ordreQuestions()[S.vue], q = s.questions[i];
    if (!ouverte(i)) return;
    if (ci === q.jnsp) { delete S.brouillon[i]; repondre(i, { j: 1 }); return; }
    if (q.t === "qcm") {
      const cur = new Set(S.brouillon[i] || ((reponse(i) || {}).c || []));
      if (cur.has(ci)) cur.delete(ci); else cur.add(ci);
      S.brouillon[i] = [...cur]; rendre(); return;
    }
    repondre(i, { c: [ci] });
  });
  const v = $("valider");
  if (v) v.onclick = () => {
    const i = +v.dataset.i, q = s.questions[i];
    if (q.t === "qcm") { const c = S.brouillon[i] || []; if (!c.length) return; delete S.brouillon[i]; repondre(i, { c }); return; }
    const champ = $("champ"), t = champ ? champ.value.trim() : "";
    if (!t) { champ && champ.focus(); return; }
    if (q.t === "num") {
      const n = Q.lireNombre(t);
      if (!isFinite(n)) { S.erreur = "« " + t + " » n'est pas un nombre. Exemple : 1,2e7"; rendre(); return; }
      repondre(i, { n });
    } else if (q.t === "mot") { delete S.brouillon["mot" + i]; repondre(i, { x: t.slice(0, 120), k: +v.dataset.k || 1 }); }
    else repondre(i, { x: t.slice(0, 300) });
    champ.blur();
  };
  const c = $("champ");
  if (c && c.tagName === "INPUT") c.onkeydown = e => { if (e.key === "Enter" && v) v.click(); };
  const ip = $("indice-plus");
  if (ip) ip.onclick = () => { const i = +ip.dataset.i, ch = $("champ"); if (ch && ch.value) S.brouillon["mot" + i] = ch.value; S.indices[i] = (S.indices[i] || 1) + 1; rendre(); };
  /* jeu chrono : l'équipe choisie dans la salle d'attente (gardée dans la fiche de réponses, r.eq) */
  app.querySelectorAll("[data-equipe]").forEach(b => b.onclick = () => {
    if (!enJeu() || s.phase !== "attente" || s.etat !== "ouverte") return;
    S.moi.r.eq = +b.dataset.equipe; envoyer(); rendre();
  });
  const rd = $("rendre"); if (rd) rd.onclick = () => { S.confirmerFin = true; rendre(); };
  const rn = $("rendre-non"); if (rn) rn.onclick = () => { S.confirmerFin = false; rendre(); };
  const ro = $("rendre-ok"); if (ro) ro.onclick = () => { S.moi.fini = true; S.confirmerFin = false; envoyer(); rendre(); window.scrollTo(0, 0); };
}

/* l'heure limite passe sans que rien ne change dans la base : on redessine chaque minute */
setInterval(() => { if (S.seance && S.seance.fin) rendreSiCalme(); }, 30000);
/* jeu chrono : le compte à rebours (et les boutons qui se ferment à la fin du temps) */
setInterval(() => {
  const s = S.seance;
  if (!s || s.mode !== "jeu" || s.etat !== "ouverte" || s.phase !== "question") return;
  const reste = resteJeu(s.cour), el = $("j-chrono"), b = $("j-chrono-b");
  if (el) el.textContent = Math.ceil(reste / 1000);
  if (b) b.style.width = (reste / (s.jeu.duree * 10)).toFixed(1) + "%";
  if (!reste && app.querySelector(".j-t, #champ") && !reponse(s.cour)) { const a = document.activeElement; if (a && app.contains(a)) a.blur(); rendre(); }
}, 250);
window.__DIRECT = { S, rendre };
demarrer().catch(e => { console.error(e); panne("La page n'a pas pu démarrer. Recharge-la."); });
