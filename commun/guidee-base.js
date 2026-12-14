/* =====================================================================
   commun/guidee-base.js — activités guidées IMPORTÉES dans la base (site v65.21, décembre 2026)

   Une activité guidée du site est d'ordinaire un fichier chiffré, activites/<filière>.<activité>.js.enc, qu'il faut
   publier (Push). Depuis la v65.21, le professeur peut aussi l'IMPORTER depuis l'espace prof (page « Activités
   guidées » › Réglages › Importer une activité) : elle est alors rangée dans Firestore, chiffrée avec la même clé de
   filière et au même format que les fichiers (NRD1 + iv 12 + AES-GCM), sans Push.

   Base Firestore (règles v10) :
     guidees/{filière}.{activité}            {v: 1, filiere, activite, titre, court, serie, n, taille, maj, source}
                                             (titre et nom court en clair, comme la liste de prof/seance.js)
     guidees/{…}/morceaux/{0..n-1}           {d, maj} : le contenu chiffré, en base64, coupé en n morceaux
                                             (Firestore limite un document à 1 Mo)
   Le contenu chiffré est une enveloppe JSON :
     {format: "neruda-guidee-base", v: 1, filiere, id, titre, court, serie, source, resume, images, code}
       resume  l'activité sans ses fonctions (ce que lit la page du professeur : parties, visas, étapes)
       images  window.IMAGES
       code    le script qui définit window.ACTIVITE (exécuté par la page élève, comme le fichier .js)
   AAD du chiffrement : « guidees/<filière>.<activité> ».

   Lecture : tout le monde (le contenu n'a de sens qu'avec la clé de la filière, comme les fichiers .enc publics) ;
   écriture et liste : le professeur seul.
   Module partagé par activites/guidee.js (élève) et prof/seance.js (professeur) ; les fonctions Firestore
   (doc, getDoc, writeBatch…) sont passées par l'appelant (objet F), pour ne charger le SDK qu'une fois.
   ===================================================================== */
export const COLLECTION = "guidees";
export const MOTIF_FICHIER = /^(1sti2d|bts-crsa|bts-et|bts-tsma)\.([a-z0-9-]{1,40})$/;
export const MORCEAU = 700000;          // caractères base64 par morceau (≈ 512 ko chiffrés)
export const MORCEAUX_MAX = 12;         // ≈ 6 Mo d'activité, images comprises
const TE = new TextEncoder(), TD = new TextDecoder();

export function versB64(u8) {
  let s = "";
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
}
export function deB64(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
export const aadDe = fichier => COLLECTION + "/" + fichier;

/* lit, rassemble et déchiffre ; erreurs : « absent » (pas dans la base), « incomplet » (remplacée pendant la lecture),
   « cle » (clé de la filière absente), autre (réseau, contenu abîmé) */
export async function lireGuidee(F, db, fichier, C) {
  const m = MOTIF_FICHIER.exec(fichier || "");
  if (!m) throw new Error("absent");
  const s = await F.getDoc(F.doc(db, COLLECTION, fichier));
  if (!s.exists()) throw new Error("absent");
  const t = s.data(), n = t.n | 0;
  if (n < 1 || n > MORCEAUX_MAX) throw new Error("incomplet");
  const ms = await Promise.all(Array.from({ length: n }, (_, i) => F.getDoc(F.doc(db, COLLECTION, fichier, "morceaux", String(i)))));
  if (ms.some(x => !x.exists() || x.data().maj !== t.maj || typeof x.data().d !== "string")) throw new Error("incomplet");
  const octets = deB64(ms.map(x => x.data().d).join(""));
  const clair = await C.ouvrir(octets, aadDe(fichier), m[1]);
  const env = JSON.parse(TD.decode(clair));
  if (!env || env.format !== "neruda-guidee-base" || typeof env.code !== "string") throw new Error("format");
  return env;
}

/* liste des activités importées (professeur) : [{fichier, filiere, id, titre, court, serie, n, taille, maj, source}] */
export async function listerGuidees(F, db) {
  const s = await F.getDocs(F.collection(db, COLLECTION));
  return s.docs.map(d => Object.assign({}, d.data(), { fichier: d.id })).filter(x => MOTIF_FICHIER.test(x.fichier));
}

/* chiffre et écrit d'un coup (un seul lot : l'élève ne lit jamais un mélange de deux versions) ; ancienN : nombre
   de morceaux de la version remplacée (ceux en trop sont effacés) */
export async function ecrireGuidee(F, db, env, C, ancienN) {
  const fichier = env.filiere + "." + env.id;
  if (!MOTIF_FICHIER.test(fichier)) throw new Error("nom d'activité invalide : " + fichier);
  const brut = TE.encode(JSON.stringify(env));
  const chiffre = await C.chiffrer(brut, aadDe(fichier), env.filiere);
  const b64 = versB64(chiffre);
  const n = Math.ceil(b64.length / MORCEAU);
  if (n > MORCEAUX_MAX) throw new Error("activité trop lourde (" + Math.round(brut.length / 1e6 * 10) / 10 + " Mo) : alléger les images");
  const maj = Date.now();
  const lot = F.writeBatch(db);
  for (let i = 0; i < n; i++) lot.set(F.doc(db, COLLECTION, fichier, "morceaux", String(i)), { d: b64.slice(i * MORCEAU, (i + 1) * MORCEAU), maj });
  for (let i = n; i < (ancienN | 0); i++) lot.delete(F.doc(db, COLLECTION, fichier, "morceaux", String(i)));
  lot.set(F.doc(db, COLLECTION, fichier), {
    v: 1, filiere: env.filiere, activite: env.id, titre: String(env.titre || env.id).slice(0, 200),
    court: String(env.court || "").slice(0, 60), serie: String(env.serie || "").slice(0, 40),
    n, taille: brut.length, maj, source: env.source === "js" ? "js" : "json"
  });
  await lot.commit();
  return { fichier, n, taille: brut.length, maj };
}

export async function effacerGuidee(F, db, fichier, n) {
  const lot = F.writeBatch(db);
  for (let i = 0; i < Math.max(n | 0, 1); i++) lot.delete(F.doc(db, COLLECTION, fichier, "morceaux", String(i)));
  lot.delete(F.doc(db, COLLECTION, fichier));
  await lot.commit();
}
