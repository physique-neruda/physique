// node --test entrainement/tests/guidee-import.test.mjs — activités guidées importées dans la base (site v65.21) :
// fichier JSON -> script, contrôle de forme, chiffrement par la clé de filière (commun/cles.js) et aller-retour par une
// base factice (commun/guidee-base.js). Activité et clé inventées.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { webcrypto } from "node:crypto";
import vm from "node:vm";
import { lireFichier, versCode, controler, versFichier } from "../../prof/guidees-import.js";
import { lireGuidee, ecrireGuidee, effacerGuidee, MORCEAU } from "../../commun/guidee-base.js";

const ACT = {
  id: "essai-rc", titre: "Essai RC", parties: [{ id: "A", court: "Partie A", titre: "Mesures" }, { id: "B", court: "Partie B", titre: "Visa" }],
  visas: { appel1: { titre: "Appel 1", image: "fig", eleve: ["Montage fait"], prof: ["ok"] } },
  etapes: [
    { id: "a0", partie: "A", type: "info", titre: "Présentation", html: "<p>Bonjour</p>" },
    { id: "a1", partie: "A", type: "exo", titre: "Mesurer", champs: [
      { id: "u", label: "U", unite: "V", plage: [1, 10] },
      { id: "i", label: "I", unite: "mA", plage: [1, 20], verif: "(v, A) => v > 15 ? 'I trop grand' : ''" },
      { id: "z", label: "Z", unite: "Ω", attendu: "A => zc(A.r('u'), A.r('i'))", tol: 0.05 }],
      verif: "A => zc(A.r('u'), A.r('i')) > 2000 ? 'incohérent' : ''" },
    { id: "b1", partie: "B", type: "visa", visa: "appel1", titre: "Appel 1" }]
};
const JSONF = { format: "neruda-activite-guidee", v: 1, filiere: "bts-et", court: "RC", prelude: "const zc = (u, imA) => u / (imA / 1000);",
                activite: ACT, images: { fig: "data:image/svg+xml;base64,PHN2Zy8+" } };

function executer(code, images) {
  const w = { IMAGES: images || {} };
  vm.runInNewContext(code, { window: w });
  return w;
}
const api = v => ({ r: id => v[id] });

test("JSON : les textes verif / attendu deviennent des fonctions, le prélude est visible", () => {
  const L = lireFichier("essai.json", JSON.stringify(JSONF));
  assert.equal(L.filiere, "bts-et"); assert.equal(L.source, "json");
  const A = executer(L.code).ACTIVITE;
  const ex = A.etapes[1];
  assert.equal(typeof ex.verif, "function"); assert.equal(typeof ex.champs[1].verif, "function"); assert.equal(typeof ex.champs[2].attendu, "function");
  assert.equal(ex.champs[2].attendu(api({ u: 5, i: 10 })), 500);
  assert.equal(ex.champs[1].verif(16, api({})), "I trop grand");
  assert.equal(ex.verif(api({ u: 5, i: 1 })), "incohérent");
  assert.deepEqual(JSON.parse(JSON.stringify(A)).etapes[0], ACT.etapes[0]);
});

test("JS : un fichier window.ACTIVITE est accepté tel quel ; filière lue dans le nom", () => {
  const L = lireFichier("C:\\x\\bts-tsma.essai-rc.js", "window.IMAGES = {};\nwindow.ACTIVITE = " + JSON.stringify(ACT) + ";");
  assert.equal(L.filiere, "bts-tsma"); assert.equal(L.source, "js");
  assert.throws(() => lireFichier("x.json", "{pas du json"), /JSON illisible/);
  assert.throws(() => lireFichier("x.json", JSON.stringify({ format: "neruda-grille-u51" })), /pas une activité guidée/);
  assert.throws(() => lireFichier("x.txt", "bonjour"), /non reconnu/);
});

test("contrôle de forme : activité correcte, puis erreurs repérées", () => {
  assert.deepEqual(controler(ACT, JSONF.images).erreurs, []);
  const B = JSON.parse(JSON.stringify(ACT));
  B.id = "Essai RC"; B.etapes[1].partie = "Z"; B.etapes[2].visa = "appel9"; B.etapes.push({ id: "a0", partie: "A", type: "quiz" });
  const c = controler(B, {});
  assert.equal(c.erreurs.length, 5, c.erreurs.join("\n"));
  assert.ok(c.avertissements.some(x => /image « fig »/.test(x)));
});

test("l'épreuve TP 3 (si le fichier JSON est à côté) : même activité que le .js", { skip: !process.env.TP3_JS }, () => {
  const w0 = { }; vm.runInNewContext(readFileSync(process.env.TP3_JS, "utf8"), { window: w0 });
  const L = lireFichier("bts-et.epreuve-tp03.json", readFileSync(process.env.TP3_JSON, "utf8"));
  const w1 = executer(L.code, L.images);
  assert.deepEqual(JSON.parse(JSON.stringify(w1.ACTIVITE)), JSON.parse(JSON.stringify(w0.ACTIVITE)));
  assert.deepEqual(L.images, JSON.parse(JSON.stringify(w0.IMAGES)));
  assert.deepEqual(controler(w1.ACTIVITE, L.images).erreurs, []);
  const d1 = w1.ACTIVITE.etapes.find(e => e.id === "d1"), d0 = w0.ACTIVITE.etapes.find(e => e.id === "d1");
  for (const v of [{ U: 5, UC: 4.1, UR: 2.8, I: 5.9 }, { U: 5, UC: 4.1, UR: 2.8, I: 9 }, { U: 5, UC: 3, UR: 2.8, I: 5.9 }])
    assert.equal(d1.verif(api(v)), d0.verif(api(v)));
});

/* clés : commun/cles.js chargé comme dans le navigateur, avec une clé bts-et inventée */
async function cles() {
  const crypto = webcrypto, TE = new TextEncoder();
  const brut = crypto.getRandomValues(new Uint8Array(32)), iv = crypto.getRandomValues(new Uint8Array(12));
  const k = await crypto.subtle.importKey("raw", brut, "AES-GCM", false, ["encrypt"]);
  const t = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, TE.encode("acces-ok:bts-et")));
  const b64 = u => Buffer.from(u).toString("base64");
  const mem = () => { const m = new Map(); return { getItem: x => m.has(x) ? m.get(x) : null, setItem: (x, y) => m.set(x, y), removeItem: x => m.delete(x) }; };
  const fichiers = new Map();
  const w = { ACCES2: { cles: { "bts-et": { id: "T1", iv: b64(iv), temoin: b64(t) } } }, crypto, localStorage: mem(), sessionStorage: mem(),
              fetch: async u => fichiers.has(u) ? { ok: true, arrayBuffer: async () => fichiers.get(u).buffer } : { ok: false },
              dispatchEvent() { }, TextEncoder, TextDecoder, atob, btoa, Uint8Array, Promise, Object, Error, String, JSON, Date, Array };
  vm.runInNewContext(readFileSync(new URL("../../commun/cles.js", import.meta.url), "utf8"), Object.assign({ window: w }, w));
  const C = w.NerudaCles;
  assert.deepEqual(await C.enregistrer({ "bts-et": { id: "T1", k: b64(brut) } }, false, "essai"), ["bts-et"]);
  return { C, fichiers };
}
function baseFactice() {
  const D = new Map();
  const F = {
    doc: (db, ...ch) => ch.join("/"),
    collection: (db, ...ch) => ch.join("/"),
    getDoc: async p => ({ exists: () => D.has(p), data: () => structuredClone(D.get(p)) }),
    getDocs: async c => ({ docs: [...D.keys()].filter(p => p.startsWith(c + "/") && p.split("/").length === c.split("/").length + 1)
                                .map(p => ({ id: p.split("/").pop(), data: () => structuredClone(D.get(p)) })) }),
    writeBatch: () => { const ops = []; return { set: (p, v) => ops.push([p, v]), delete: p => ops.push([p, null]),
                                                commit: async () => ops.forEach(([p, v]) => v === null ? D.delete(p) : D.set(p, v)) }; }
  };
  return { F, D };
}

test("chiffrement : même format NRD1 que les fichiers .enc ; seules les clés de filière chiffrent", async () => {
  const { C, fichiers } = await cles();
  const u = await C.chiffrer(new TextEncoder().encode("bonjour"), "activites/x.js", "bts-et");
  assert.equal(String.fromCharCode(...u.slice(0, 4)), "NRD1");
  fichiers.set("x.enc", u);
  assert.equal(await C.texte("x.enc", "activites/x.js", "bts-et"), "bonjour");
  await assert.rejects(C.texte("x.enc", "activites/y.js", "bts-et"));                  // AAD différente : refusé
  await assert.rejects(C.chiffrer(new Uint8Array(1), "a", "prive"), /refuse/);
  await assert.rejects(C.chiffrer(new Uint8Array(1), "a", "bts-crsa"), /cle/);
});

test("base : écrire, relire, remplacer par plus petit, effacer", async () => {
  const { C } = await cles(), { F, D } = baseFactice();
  const L = lireFichier("e.json", JSON.stringify(JSONF));
  const gros = "data:image/png;base64," + "A".repeat(MORCEAU * 1.6);
  const env = { format: "neruda-guidee-base", v: 1, filiere: "bts-et", id: ACT.id, titre: ACT.titre, court: "RC", source: "json",
                resume: ACT, images: Object.assign({ gros }, L.images), code: L.code };
  const r = await ecrireGuidee(F, null, env, C, 0);
  assert.equal(r.fichier, "bts-et.essai-rc"); assert.equal(r.n, 3);
  assert.equal(D.get("guidees/bts-et.essai-rc").titre, "Essai RC");
  assert.ok(!JSON.stringify([...D.values()]).includes("Bonjour"));                     // rien de l'énoncé en clair
  const lu = await lireGuidee(F, null, "bts-et.essai-rc", C);
  assert.equal(lu.code, L.code); assert.equal(lu.images.gros, gros);
  const w = executer(lu.code, lu.images); assert.equal(w.ACTIVITE.etapes.length, 3);
  delete env.images.gros;
  const r2 = await ecrireGuidee(F, null, env, C, r.n);
  assert.equal(r2.n, 1); assert.ok(!D.has("guidees/bts-et.essai-rc/morceaux/1"));
  D.get("guidees/bts-et.essai-rc/morceaux/0").maj = 1;                                   // remplacé pendant la lecture
  await assert.rejects(lireGuidee(F, null, "bts-et.essai-rc", C), /incomplet/);
  await effacerGuidee(F, null, "bts-et.essai-rc", 1);
  assert.equal(D.size, 0);
  await assert.rejects(lireGuidee(F, null, "bts-et.essai-rc", C), /absent/);
  await assert.rejects(lireGuidee(F, null, "../eleves", C), /absent/);
});

test("export .json réimportable (variante « code »)", () => {
  const L = lireFichier("e.json", JSON.stringify(JSONF));
  const t = versFichier({ filiere: "bts-et", court: "RC", code: L.code, images: L.images });
  const L2 = lireFichier("bts-et.essai-rc.json", t);
  assert.equal(L2.code, L.code); assert.deepEqual(L2.images, L.images); assert.equal(L2.filiere, "bts-et");
  assert.equal(executer(versCode(ACT, JSONF.prelude)).ACTIVITE.id, "essai-rc");
});
