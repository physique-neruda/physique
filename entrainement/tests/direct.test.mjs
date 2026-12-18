// node --test entrainement/tests/direct.test.mjs — « Questions en direct » : formats, lecture, notation (v65.19)
import test from "node:test";
import assert from "node:assert/strict";
import * as Q from "../direct-commun.js";

test("format texte : les cinq types", () => {
  const r = Q.lireTexte("1. Choix unique ?\n*a) oui\nb) non\ne) je ne sais pas\n\n2. Plusieurs ?\n*a) x\nb) y\n*c) z\nExplication : x et z.\n\n"
    + "3. Vrai ?\na) Vrai\n*b) Faux\n\n4. 120 bar en Pa ?\n= 1,2 x 10^7 Pa (2 %)\n\n5. Pourquoi ?");
  assert.deepEqual(r.questions.map(q => q.t), ["qcu", "qcm", "vf", "num", "libre"]);
  assert.deepEqual(r.questions[0].b, [0]);
  assert.equal(r.questions[0].jnsp, 2);
  assert.deepEqual(r.questions[1].b, [0, 2]);
  assert.equal(r.questions[1].expl, "x et z.");
  assert.deepEqual(r.questions[3].num, { v: 1.2e7, tol: 0.02, u: "Pa" });
});
test("notation : juste, faux, non noté, je ne sais pas", () => {
  const [u, m, v, n, l] = Q.lireTexte("1. a\n*a) x\nb) y\n2. b\n*a) x\n*b) y\nc) z\n3. c\na) Vrai\n*b) Faux\n4. d\n= 5 V (10 %)\n5. e").questions;
  assert.equal(Q.juste(u, { c: [0] }), true);
  assert.equal(Q.juste(u, { j: 1 }), false);
  assert.equal(Q.juste(m, { c: [1, 0] }), true);
  assert.equal(Q.juste(m, { c: [0] }), false);
  assert.equal(Q.juste(v, { c: [1] }), true);
  assert.equal(Q.juste(n, { n: 5.4 }), true);
  assert.equal(Q.juste(n, { n: "5,6" }), false);
  assert.equal(Q.juste(l, { x: "texte" }), null);
  const s = Q.score([u, m, v, n, l], { 0: { c: [0] }, 1: { c: [0] }, 3: { n: 5 }, 4: { x: "t" } });
  assert.deepEqual(s, { ok: 2, notees: 4, repondues: 4, sur20: 10 });
});
test("ce que l'élève voit avant la correction : ni bonne réponse, ni explication, ni valeur", () => {
  const [q, n] = Q.lireTexte("1. a\n*a) x\nb) y\nExplication : parce que.\n2. b\n= 3 m").questions;
  assert.deepEqual(Q.sansReponse(q), { t: "qcu", q: "a", choix: ["x", "y"] });
  assert.deepEqual(Q.sansReponse(n), { t: "num", q: "b", num: { u: "m" } });
  assert.equal(Q.connue(Q.normaliser(Q.sansReponse(q))), false);
});
test("questionnaire du site et ordre mélangé stable", () => {
  const qs = Q.depuisSite([{ q: "Q", choix: ["a", "b", "c", "je ne sais pas"], bonne: 1, expl: "E" }]);
  assert.deepEqual(qs[0].b, [1]); assert.equal(qs[0].jnsp, 3);
  const o = Q.ordre(4, "eleve|S1|0", 3);
  assert.deepEqual(o, Q.ordre(4, "eleve|S1|0", 3));
  assert.equal(o[3], 3);
  assert.deepEqual([...o].sort(), [0, 1, 2, 3]);
});
test("nombres à la française", () => {
  assert.equal(Q.lireNombre("1,2e7"), 1.2e7);
  assert.equal(Q.lireNombre("1,2 x 10^-3"), 1.2e-3);
  assert.equal(Q.lireNombre("−4,5"), -4.5);
  assert.ok(Number.isNaN(Q.lireNombre("abc")));
});
test("réponses venues de la base : nettoyées", () => {
  const [q] = Q.lireTexte("1. a\n*a) x\nb) y").questions;
  assert.equal(Q.reponsePropre(q, { c: [7] }), null);
  assert.deepEqual(Q.reponsePropre(q, { c: [1, 1], t: 3 }), { c: [1], t: 3 });
});

test("v65.25 : mot mystère (indices, réponse tolérante, rien de caché qui fuit)", () => {
  const m = Q.lireMots("Pression | pascal, Pa, force | p = F/S ; la pression s'exprime en pascals | elle augmente avec la profondeur")[0];
  const q = Q.questionMot(m);
  assert.equal(q.t, "mot"); assert.equal(q.mot, "Pression");
  assert.ok(q.indices.length >= 4 && q.indices.every(x => !/pression/i.test(x.texte)), "le mot est masqué dans les indices");
  assert.equal(Q.juste(q, { x: "PRESSIONS" }), true);
  assert.equal(Q.juste(q, { x: "la presion" }), true);
  assert.equal(Q.juste(q, { x: "force" }), false);
  const pub = Q.sansReponse(q, 2);
  assert.equal(pub.mot, undefined); assert.equal(pub.indices.length, 2);
  assert.deepEqual(Q.reponsePropre(q, { x: " pression ", k: 3, t: 5 }), { x: "pression", t: 5, k: 3 });
});

test("v65.26 : image d'une question (data:image seulement, gardée hors de la réponse)", () => {
  const img = "data:image/jpeg;base64," + "A".repeat(400);
  const q = Q.normaliser({ t: "qcu", q: "Que montre le schéma ?", choix: ["a", "b"], b: [0], img, imgId: "0123abcd0123abcd0123" });
  assert.equal(q.img, img); assert.equal(q.imgId, "0123abcd0123abcd0123");
  assert.equal(Q.sansReponse(q).img, img);
  assert.equal(Q.sansReponse(q).imgId, undefined);
  assert.equal(Q.normaliser({ t: "qcu", q: "x", choix: ["a", "b"], img: "javascript:alert(1)" }).img, undefined);
  assert.equal(Q.normaliser({ t: "qcu", q: "x", choix: ["a", "b"], img: 'data:image/png;base64,AA" onerror="x' }).img, undefined);
  assert.match(Q.imageHtml(q), /^<img class="q-img" src="data:image\/jpeg;base64,A+" alt=/);
});

test("v65.37 : jeu chrono, points selon la rapidité", () => {
  const [u, v] = Q.lireTexte("1. a\n*a) x\nb) y\ne) je ne sais pas\n2. b\na) Vrai\n*b) Faux").questions;
  assert.equal(Q.pointsReponse(u, { c: [0], d: 0 }, 20), 1000);
  assert.equal(Q.pointsReponse(u, { c: [0], d: 10000 }, 20), 750);
  assert.equal(Q.pointsReponse(u, { c: [0], d: 20000 }, 20), 500);
  assert.equal(Q.pointsReponse(u, { c: [0], d: 21000 }, 20), 500, "petite marge après le chrono");
  assert.equal(Q.pointsReponse(u, { c: [0], d: 22000 }, 20), 0, "trop tard");
  assert.equal(Q.pointsReponse(u, { c: [1], d: 0 }, 20), 0);
  assert.equal(Q.pointsReponse(u, { j: 1, d: 0 }, 20), 0);
  assert.equal(Q.pointsReponse(v, { c: [1], d: 5000 }, 10), 750);
  assert.deepEqual(Q.reponsePropre(u, { c: [0], t: 3, d: 1234.6 }), { c: [0], t: 3, d: 1235 });
  assert.equal(Q.reponsePropre(u, { c: [0], d: -5 }).d, undefined);
});
test("v65.37 : jeu chrono, série, question non notée, classement et équipes", () => {
  const qs = Q.lireTexte("1. a\n*a) x\nb) y\n2. b\n*a) x\nb) y\n3. libre\n4. c\n*a) x\nb) y").questions;
  const r = { 0: { c: [0], d: 0 }, 1: { c: [0], d: 0 }, 2: { x: "bla", d: 0 }, 3: { c: [0], d: 0 } };
  const b = Q.bilanJeu(qs, r, 4, 20);
  assert.equal(b.total, 1000 + 1100 + 1200, "la question libre ne casse pas la série");
  assert.deepEqual([b.serie, b.justes, b.notees, b.gain], [3, 3, 3, 1200]);
  assert.equal(Q.bilanJeu(qs, { 0: { c: [0], d: 0 }, 1: { c: [1] }, 3: { c: [0], d: 0 } }, 4, 20).total, 2000, "série cassée");
  assert.equal(Q.bilanJeu(qs, {}, 4, 20).total, 0);
  const longue = Q.lireTexte(Array.from({ length: 10 }, (_, i) => (i + 1) + ". q\n*a) x\nb) y").join("\n")).questions;
  const tout = Object.fromEntries(longue.map((_, i) => [i, { c: [0], d: 0 }]));
  assert.equal(Q.bilanJeu(longue, tout, 10, 20).total, 10000 + 100 + 200 + 300 + 400 + 500 * 5, "bonus de série plafonné à 500");
  const jeu = Q.jeuPropre({ duree: 20, n: 2, choix: "eleves" });
  const c = Q.classementJeu(qs.slice(0, 1), [
    { uid: "u1", r: { 0: { c: [0], d: 0 }, eq: 0 } }, { uid: "u2", r: { 0: { c: [0], d: 10000 }, eq: 1 } },
    { uid: "u3", r: { eq: 1 } }, { uid: "u4", r: { 0: { c: [0], d: 0 }, eq: 0 } }], 1, jeu);
  assert.deepEqual(c.joueurs.map(x => [x.uid, x.total, x.rang]), [["u1", 1000, 1], ["u4", 1000, 1], ["u2", 750, 3], ["u3", 0, 4]]);
  assert.deepEqual(c.equipes.map(e => [e.k, e.total, e.membres, e.rang]), [[0, 1000, 2, 1], [1, 375, 2, 2]]);
  assert.equal(Q.rangParmi([3000, 2000, 2000, 500], 2000), 2);
  assert.equal(Q.pointsFr(12345), "12 345");
});
test("v65.37 : séance de jeu venue de la base, nettoyée", () => {
  const s = Q.seancePropre({ mode: "jeu", etat: "ouverte", phase: "podium", jeu: { duree: 9999, n: 7, choix: "x", eq: { a: 1 }, totaux: [5, -1, 2.5, "x", 3] } });
  assert.equal(s.phase, "podium");
  assert.deepEqual(s.jeu, { duree: 20, n: 0, choix: "hasard", eq: {}, totaux: [5, 3], equipes: [] });
  assert.equal(Q.seancePropre({ mode: "pilote", phase: "classement" }).phase, "question");
  assert.equal(Q.seancePropre({ mode: "pilote" }).jeu, null);
  const j = Q.jeuPropre({ n: 3, eq: { a: 2, b: 5 }, equipes: [{ k: 1, total: 800, membres: 4 }, { k: 9 }] });
  assert.deepEqual(j.eq, { a: 2 }); assert.deepEqual(j.equipes, [{ k: 1, total: 800, membres: 4 }]);
});
