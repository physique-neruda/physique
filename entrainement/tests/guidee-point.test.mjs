// Tests de commun/guidee-point.js (v65.31) : le point d'une activité guidée dans le cahier de textes.
//     node --test entrainement/tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const G = require("../../commun/guidee-point.js");

const plan = { v: 1, parties: [{ id: "P", court: "Préparation" }, { id: "M", court: "Manipulation" }, { id: "C", court: "Compte rendu" }],
  etapes: [{ i: "p1", p: "P" }, { i: "vp", p: "P", v: "prep" }, { i: "m1", p: "M" }, { i: "v1", p: "M", v: "appel1" }, { i: "m9", p: "M", f: 1 }, { i: "c1", p: "C" }],
  visas: { prep: "Visa de préparation", appel1: "Appel 1" } };
const ok = ids => Object.fromEntries(ids.map(i => [i, { ok: 1 }]));
const docs = [
  { uid: "a", d: { identifiant: "lea.m", prenom: "Léa", e: ok(["p1", "vp", "m1", "v1", "c1"]), pos: "fin", fin: 5 } },
  { uid: "b", d: { identifiant: "tom.b", prenom: "Tom", e: ok(["p1", "vp", "m1"]), pos: "v1", groupe: ["max.d"] } },
  { uid: "c", d: { identifiant: "zoe.k", prenom: "Zoé", e: Object.assign(ok(["p1"]), { vp: { n: 1 } }), pos: "vp" } }
];

test("état de chaque élève, camarade du PC compris", () => {
  const L = G.eleves(plan, docs);
  assert.equal(L.length, 4);
  const lea = L.find(x => x.ident === "lea.m"), max = L.find(x => x.ident === "max.d"), zoe = L.find(x => x.ident === "zoe.k");
  assert.equal(lea.faites, 5); assert.equal(lea.total, 5); assert.ok(lea.fin);
  assert.deepEqual(lea.visas, ["prep", "appel1"]);
  assert.equal(max.faites, 3); assert.equal(max.pc, "Tom"); assert.equal(max.partie, "M");
  assert.equal(zoe.parties.P, "commence"); assert.equal(zoe.parties.M, "");
});

test("bilan par partie et par visa", () => {
  const b = G.bilan(plan, G.eleves(plan, docs));
  assert.equal(b.n, 4); assert.equal(b.finis, 1);
  assert.deepEqual(b.parties.map(p => [p.id, p.finis, p.commences]), [["P", 3, 4], ["M", 1, 3], ["C", 1, 1]]);
  assert.deepEqual(b.visas.map(v => v.n), [3, 1]);
});

test("correspondance avec le classeur et pointage", () => {
  const items = [
    { k: "TSMA|ch03|Act13", t: "TP noté « Le bidon sans étiquette » · Partie P — Préparation", fait: "", suite: "", etat: "", rem: "" },
    { k: "TSMA|ch03|Act14", t: "TP noté « Le bidon sans étiquette » · Partie M — Manipulation", fait: "2026-12-10", suite: "", etat: "à finir", rem: "terminée par 0 élève sur 4" },
    { k: "TSMA|ch03|Act15", t: "TP noté « Le bidon sans étiquette » · Partie C — Compte rendu", fait: "", suite: "", etat: "", rem: "absent : Paul" }
  ];
  const c1 = G.correspondance(plan, "tp-bidon", "Le bidon sans étiquette", items, null);
  assert.deepEqual(Object.keys(c1).sort(), ["C", "M", "P"]);
  const c2 = G.correspondance(plan, "tp-bidon", "", items, { P: "TSMA|ch03|Act13" });
  assert.equal(c2.P.k, "TSMA|ch03|Act13");
  const b = G.bilan(plan, G.eleves(plan, docs));
  const P = G.pointage(b, c1, "2026-12-17");
  const par = Object.fromEntries(P.map(x => [x.item.k, x.patch]));
  assert.deepEqual(par["TSMA|ch03|Act13"], { fait: "2026-12-17", etat: "à finir", rem: "terminée par 3 élèves sur 4" });
  assert.deepEqual(par["TSMA|ch03|Act14"], { suite: "2026-12-17", rem: "terminée par 1 élève sur 4" });
  assert.deepEqual(par["TSMA|ch03|Act15"], { fait: "2026-12-17", etat: "à finir" });   // la remarque du professeur reste
  const tous = G.pointage({ n: 1, parties: [{ id: "P", court: "P", finis: 1, commences: 1 }] }, { P: { fait: "2026-12-17", etat: "à finir", rem: "terminée par 0 élève sur 1" } }, "2026-12-17");
  assert.deepEqual(tous[0].patch, { etat: "", rem: "" });
});
