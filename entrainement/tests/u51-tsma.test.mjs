// Tests du profil TSMA en points de prof/u51.js (v65.31) : la grille du TP noté « Le bidon sans étiquette ».
//     node --test entrainement/tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import * as U from "../../prof/u51.js";

const g = { titre: "TP noté ch. 3", profil: "tsma", indicateurs: {
  APP: [{ id: "app1", t: "Dossier lu", pts: 1 }, { id: "app2", t: "Règles", pts: 1 }],
  ANA: [{ id: "ana1", t: "Prévisions", pts: 3 }, { id: "ana2", t: "Schéma", pts: 1 }, { id: "ana3", t: "Protocole", pts: 2 }],
  REA: [{ id: "rea1", t: "Montage", pts: 1 }, { id: "rea2", t: "Mesures", pts: 2 }, { id: "rea3", t: "Excel", pts: 2 }, { id: "rea4", t: "Poste", pts: 1 }],
  VAL: [{ id: "val1", t: "Eau", pts: 1 }, { id: "val2", t: "Résultat", pts: 1 }, { id: "val3", t: "Comparaison", pts: 2 }],
  COM: [{ id: "com1", t: "Note", pts: 2 }] } };

test("grille TSMA : contrôle et barème sur 20", () => {
  assert.deepEqual(U.controlerGrille(g), []);
  assert.equal(U.totalPoints(g), 20);
  assert.deepEqual(U.comps(g), ["APP", "ANA", "REA", "VAL", "COM"]);
  const faux = JSON.parse(JSON.stringify(g)); faux.indicateurs.COM[0].pts = 3;
  assert.match(U.controlerGrille(faux).join(" "), /21 points/);
});
test("note en points, niveau fixé à la main", () => {
  const ind = {}; for (const c of U.comps(g)) for (const x of U.inds(g, c)) ind[x.id] = "a";
  assert.deepEqual(U.note(g, { ind }), { v: 20, complet: true });
  ind.ana1 = "p"; ind.com1 = "n"; delete ind.val3;
  assert.deepEqual(U.note(g, { ind }), { v: 14.5, complet: false });
  assert.deepEqual(U.note(g, { ind, niv: { VAL: "N3" } }), { v: 15.5, complet: true });
  assert.equal(U.ligneRegistre(g, { ind }, "P", "e").length, 11);       // 3 + 5 compétences + note, indicateurs, commentaire
});
test("les profils de l'ET ne changent pas", () => {
  const et = { titre: "x", profil: "diag", indicateurs: { C2: [{ id: "a", t: "a" }], C13: [{ id: "b", t: "b" }], C17: [{ id: "c", t: "c" }] } };
  assert.deepEqual(U.controlerGrille(et), []);
  assert.deepEqual(U.note(et, { ind: { a: "a", b: "a", c: "p" } }), { v: 14, complet: true });
  assert.equal(U.ligneRegistre(et, { ind: {} }, "P", "e").length, 10);
  assert.deepEqual(U.compsFamille("mixte"), ["C2", "C13", "C17", "C18"]);
});
