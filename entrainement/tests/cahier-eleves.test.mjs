// node --test entrainement/tests/cahier-eleves.test.mjs — le cahier de textes dans « Mon espace » (commun/cahier-eleves.js,
// v65.30). Structure et catalogue inventés ; le noyau de la page du cahier est simulé par ses seules fonctions utiles
// (dans l'atelier, le vrai noyau est essayé aussi s'il est lisible : animations/cahier-de-textes.html en clair).
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const CE = createRequire(import.meta.url)("../../commun/cahier-eleves.js");

const DATA = {
  seances: [
    { id: "ET1 cours", onglet: "ET1 cours", coll: "ETC", label: "ET1 scolaires — cours" },
    { id: "ET1 app TP", onglet: "ET1 app TP", coll: "ETTP", label: "ET1 apprentis — TP" },
    { id: "1STI2D G1", onglet: "1STI2D G1", coll: "STI2D", label: "1STI2D — groupe 1" }
  ],
  collections: {
    ETC: { chapitres: [{ d: "C2", entete: "Cours 2 · Électromagnétisme", long: "Cours 2 (Électromagnétisme)",
      el: [["ET1|C2|Cou04", "Cours", "§4 L'induction", "", 1],
           ["ET1|C2|Act08", "Activité", "Activité 2 (L'induction) · Partie A — Observer", "", 1, "a) à f)"],
           ["ET1|C2|Act13", "Activité", "Activité 3 (Le circuit) · Partie A — Animation « Le sens du champ » — dans quel sens ?", "", 1],
           ["ET1|C2|Exe04", "Exercices", "Ex. 4 « Lenz »  ★★", "Ex. 4 « Lenz »", 1],
           ["ET1|C2|QCM02", "QCM", "Bilan (QCM)", "", 1],
           ["ET1|C2|Éva01", "Évaluation", "Sujet type E4", "", 1]],
      docs: [["cours_a_completer", "Cours à compléter", 1], ["a1_flux", "Activité 1 (flux)", 1], ["a2_induction", "Activité 2 (induction)", 1],
             ["a3_circuit", "Activité 3 (circuit)", 1], ["activite", "Activité", 1], ["exercices", "Exercices", 1], ["e4_sujet", "Sujet type E4", 1]] }] },
    ETTP: { chapitres: [{ d: "TP2", entete: "TP 2 · Dipôles", long: "TP 2 (Dipôles)",
      el: [["ET1|TP2|Act01", "Activité", "Partie A — Deux dipôles", "", 1, "a) à f)"]],
      docs: [["activite", "Activité", 1], ["exercices", "Exercices", 1]] }] },
    STI2D: { chapitres: [{ d: "ch04", entete: "Chapitre 4 · Grandeurs périodiques", long: "Ch. 4",
      el: [["1STI2D|ch04|Act04", "Activité", "Activité sur simulations · Partie A — Le multimètre", "", 1],
           ["1STI2D|ch04|Aut01", "Autre", "Fiche « Les appareils de la paillasse »", "", 1]],
      docs: [["fiche_appareils", "Fiche « Les appareils de la paillasse »", 1], ["activite", "Activité", 1],
             ["activite_simulations", "Activité sur simulations", 1]] }] }
  }
};

/* Un noyau minimal : mêmes règles que celui de la page (pointage, mentions, lignes). */
const N0 = {
  RUBRIQUES: [["Cours", "Cours"], ["Activité", "Activité"], ["Exercices", "Exercices faits en classe"], ["QCM", "QCM"], ["Évaluation", "Évaluation"], ["Autre", "Autre"]],
  valide: d => /^\d{4}-\d{2}-\d{2}$/.test(d || ""),
  court: iso => ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."][new Date(iso + "T12:00:00Z").getUTCDay()] + " " + iso.slice(8, 10) + "/" + iso.slice(5, 7),
  elements(seance, data, S) {
    const out = [];
    data.collections[seance.coll].chapitres.forEach(ch => ch.el.forEach(e => {
      const s = S[seance.onglet + "#" + e[0]] || {};
      out.push({ k: e[0], libre: false, type: e[1], t: e[2], p: e[3], q: e[5] || "", chap: ch.long, entete: ch.entete, dossier: ch.d,
        fait: s.fait || "", suite: s.suite || "", etat: s.etat || "", donne: s.donne || "", pour: s.pour || "", rem: s.rem || "" });
    }));
    return out;
  },
  pointe: (it, date) => !!date && !!it.t && (it.fait === date || (it.suite === date && !!(it.fait || it.suite))),
  mentions: (it, date) => (it.suite === date && it.fait !== date ? "suite" : "") + (it.etat ? it.etat : ""),
  corpsEl: it => [{ t: (it.p || it.t).replace(/^§/, "") }]
};
const S0 = {
  "ET1 cours#ET1|C2|Cou04": { fait: "2026-12-10" },
  "ET1 cours#ET1|C2|Act08": { fait: "2026-12-10", etat: "à finir" },
  "ET1 cours#ET1|C2|Exe04": { donne: "2026-12-10", pour: "2026-12-17", rem: "c) seulement" },
  "ET1 cours#ET1|C2|QCM02": { donne: "2026-12-10", pour: "2026-12-17" },
  "ET1 cours#ET1|C2|Éva01": { fait: "2026-12-03" },
  "ET1 app TP#ET1|TP2|Act01": { fait: "2026-12-08" },
  "1STI2D G1#1STI2D|ch04|Act04": { fait: "2026-12-09" }
};

const CAT = { DOCUMENTS: [
  { filiere: "bts-et", chapitre: "Cours 2 — Électromagnétisme", type: "pdf", titre: "Cours à compléter", fichier: "docs/bts-et/c02/cours_a_completer.pdf" },
  { filiere: "bts-et", chapitre: "Cours 2 — Électromagnétisme", type: "animation", titre: "L'induction", fichier: "animations/induction.html" },
  { filiere: "bts-et", chapitre: "Cours 2 — Électromagnétisme", type: "pdf", titre: "Activité 2 — L'induction", fichier: "docs/bts-et/c02/a2_induction.pdf", description: "Le document à remplir pendant l'animation." },
  { filiere: "bts-et", chapitre: "Cours 2 — Électromagnétisme", type: "animation", titre: "Le sens du champ magnétique", fichier: "animations/sens-champ.html" },
  { filiere: "bts-et", chapitre: "Cours 2 — Électromagnétisme", type: "pdf", titre: "Exercices", fichier: "docs/bts-et/c02/exercices.pdf" },
  { filiere: "bts-et", chapitre: "Cours 2 — Électromagnétisme", type: "qcm", titre: "Bilan — se tester après", fichier: "entrainement/qcm.html?f=bts-et&ch=c02&type=bilan" }
] };

test("dossiers du site et documents de chaque élément", () => {
  assert.equal(CE.sitePour("ETC", "C2"), "bts-et/c02");
  assert.equal(CE.sitePour("ETTP", "TP2"), "bts-et/tp02");
  assert.equal(CE.sitePour("ADM", "adms01"), "bts-et/adms01");
  assert.equal(CE.sitePour("STI2D", "ch04"), "1sti2d/ch04");
  assert.equal(CE.sitePour("ADM", "x2ed2dd"), "");
  const C2 = DATA.collections.ETC.chapitres[0], ST = DATA.collections.STI2D.chapitres[0];
  assert.deepEqual(CE.docsDe({ type: "Cours", t: "§4" }, C2).p, ["cours_a_completer", "cours"]);
  assert.deepEqual(CE.docsDe({ type: "Activité", t: C2.el[1][2] }, C2).p, ["a2_induction"]);
  assert.deepEqual(CE.docsDe({ type: "Activité", t: C2.el[2][2] }, C2).a, ["Le sens du champ"]);
  assert.deepEqual(CE.docsDe({ type: "Activité", t: "Activité documentaire · Partie A — x" }, C2).p, ["activite"]);
  assert.deepEqual(CE.docsDe({ type: "Activité", t: ST.el[0][2] }, ST).p, ["activite_simulations"]);
  assert.deepEqual(CE.docsDe({ type: "Autre", t: ST.el[1][2] }, ST).p, ["fiche_appareils"]);
  assert.equal(CE.docsDe({ type: "QCM", t: "Bilan (QCM)" }, C2).q, "bilan");
  assert.deepEqual(CE.docsDe({ type: "Évaluation", t: "Sujet type E4" }, C2).p, []);       // jamais de sujet d'évaluation
  assert.deepEqual(CE.docsDe({ type: "Cours", t: "x", libre: true }, C2).p, []);
});

test("publication : par classe, séances datées, texte Pronote, rien de privé", () => {
  const pub = CE.publication(N0, DATA, S0, {});
  assert.deepEqual(Object.keys(pub).sort(), ["et1", "et1a", "sti2d"]);
  const et1 = pub.et1.seances;
  assert.deepEqual(et1.map(s => s.d), ["2026-12-10", "2026-12-03"]);                  // la plus récente d'abord
  const s = et1[0];
  assert.equal(s.l, "Cours (classe entière)");
  assert.deepEqual(s.c.map(g => g.r), ["Cours", "Activité"]);
  assert.equal(s.c[1].l[0].m.map(m => m.t).join(""), "Activité 2 (L'induction) · Partie A — Observer (à finir)");
  assert.equal(s.t[0].r, "Travail à faire");
  assert.equal(s.t[0].l[0].pour, "2026-12-17");
  assert.match(s.t[0].l[0].m.map(m => m.t).join(""), /pour le jeu\. 17\/12\) — c\) seulement$/);
  assert.equal(s.t[0].l[1].q, "bilan");
  assert.equal(et1[1].c[0].r, "Évaluation");                                            // le titre, comme dans Pronote
  assert.equal(et1[1].c[0].l[0].p, undefined);                                         // … sans aucun lien
  assert.equal(pub.et1a.seances[0].o, "ET1 app TP");
  assert.equal(pub.sti2d.seances[0].g, "G1");
  const brut = JSON.stringify(pub);
  for (const mot of ["photo", "effectif", "eff", "maj"]) assert.ok(!brut.includes('"' + mot + '"'), mot);
});

test("réglages : classes choisies par séance ; signature stable", () => {
  const pub = CE.publication(N0, DATA, S0, { classes: { "ET1 cours": ["et1", "et1a"], "1STI2D G1": [] } });
  assert.equal(pub.sti2d, undefined);
  assert.deepEqual(pub.et1a.seances.map(s => s.o).sort(), ["ET1 app TP", "ET1 cours", "ET1 cours"]);
  assert.deepEqual(CE.classesDe("ET1 cours", { classes: { "ET1 cours": ["et1", "pirate"] } }), ["et1"]);
  const a = CE.publication(N0, DATA, S0, {}).et1, b = CE.publication(N0, DATA, S0, {}).et1;
  assert.equal(CE.signature(a), CE.signature(b));
  b.seances[0].t[0].l[0].m[0].t += "!";
  assert.notEqual(CE.signature(a), CE.signature(b));
  assert.deepEqual(CE.defauts(DATA), { "ET1 cours": ["et1"], "ET1 app TP": ["et1a"], "1STI2D G1": ["sti2d"] });
});

test("liens de « Mon espace » : seulement ce que le catalogue de l'élève contient", () => {
  const site = "bts-et/c02";
  assert.deepEqual(CE.lienChapitre(CAT, site), { titre: "Cours 2 — Électromagnétisme", href: "../index.html#bts-et/cours-2-electromagnetisme" });
  assert.deepEqual(CE.liens(CAT, site, { p: ["cours_a_completer", "cours"] }).map(l => l.titre), ["Cours à compléter"]);   // pas de cours complet publié
  assert.deepEqual(CE.liens(CAT, site, { p: ["a2_induction"] }).map(l => l.type + ":" + l.titre),
    ["animation:L'induction", "pdf:Activité 2 — L'induction"]);                      // l'animation qui va avec
  assert.deepEqual(CE.liens(CAT, site, { p: ["a3_circuit"], a: ["Le sens du champ"] }).map(l => l.titre), ["Le sens du champ magnétique"]);
  assert.deepEqual(CE.liens(CAT, site, { q: "bilan" }).map(l => l.fichier), ["entrainement/qcm.html?f=bts-et&ch=c02&type=bilan"]);
  assert.deepEqual(CE.liens(CAT, "bts-et/c09", { p: ["exercices"] }), []);
  assert.equal(CE.lienChapitre(CAT, ""), null);
});

/* Dans l'atelier, la page du cahier est en clair : son vrai noyau donne le même texte que l'onglet Pronote. */
const PAGE = fileURLToPath(new URL("../../animations/cahier-de-textes.html", import.meta.url));
const lisible = existsSync(PAGE) && readFileSync(PAGE, "utf8").includes('id="donnees"');
test("avec le vrai noyau de la page (atelier seulement)", { skip: !lisible && "page du cahier chiffrée" }, () => {
  const html = readFileSync(PAGE, "utf8");
  const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(x => x.includes("function nettoyer"));
  const m = { exports: {} }; new Function("module", "exports", code)(m, m.exports);
  const N = m.exports, data = JSON.parse(html.match(/<script type="application\/json" id="donnees">([\s\S]*?)<\/script>/)[1]);
  const S = N.vide(), now = Date.now();
  N.ecrireLigne(S, "ET1 cours", "ET1|C2|Cou04", { fait: "2026-12-10" }, now);
  N.ecrireLigne(S, "ET1 cours", "ET1|C2|Exe04", { donne: "2026-12-10", pour: "2026-12-17" }, now);
  const pub = CE.publication(N, data, S, {}), s = pub.et1.seances[0];
  const items = N.elements(N.seanceParId(data, "ET1 cours"), data, S);
  const texte = gs => gs.map(g => [g.r + (g.ch ? " — " + g.ch : "")].concat(g.l.map(l => l.m.map(x => x.t).join(""))).join("\n")).join("\n\n");
  assert.equal(texte(s.c), N.texteGroupes(N.contenuTitres(items, "2026-12-10").groupes));
  assert.equal(texte(s.t), N.texteGroupes(N.travailTitres(items, "2026-12-10").groupes));
});
