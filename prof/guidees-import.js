/* =====================================================================
   prof/guidees-import.js — importer une activité guidée depuis un fichier (site v65.21, décembre 2026)

   Deux formats acceptés (page « Activités guidées » › Réglages › Importer une activité) :

   1. Fichier JSON (.json), format « neruda-activite-guidee » :
        {
          "format": "neruda-activite-guidee", "v": 1,
          "filiere": "bts-et",                         1sti2d, bts-crsa, bts-et ou bts-tsma (la clé qui le chiffre)
          "court": "Épreuve TP 3",                     nom court (liste du professeur), facultatif
          "serie": "",                                 série d'activités ouvertes ensemble, facultatif
          "prelude": "const zc = (u, i) => u / i;",    petites fonctions utilisées par les vérifications, facultatif
          "activite": { "id": "epreuve-tp03", "titre": "…", "parties": […], "visas": {…}, "etapes": […] },
          "images": { "figA": "data:image/svg+xml;base64,…" }
        }
      L'objet « activite » a exactement la forme de window.ACTIVITE des fichiers .js (activites/guidee.js). Les
      vérifications qui sont des fonctions dans un .js (« verif » d'une étape ou d'un champ, « attendu » d'un champ)
      s'écrivent ici en TEXTE : "verif": "A => A.r('u') > 3 ? '' : 'Trop faible'".
      Variante : "code" (le script complet qui définit window.ACTIVITE) à la place de « activite » ; c'est ce que donne
      le bouton « Fichier .json » d'une activité déjà importée.
   2. Fichier JavaScript (.js) des activités du site : window.IMAGES = {…}; window.ACTIVITE = …; (en clair, celui
      qu'on chiffrerait avec outils/chiffrer.py). La filière se lit dans le nom (bts-et.epreuve-tp03.js) ou se choisit.

   Le fichier n'est JAMAIS exécuté dans la page du professeur (qui tient les clés) : il l'est dans un cadre isolé
   (iframe sandbox, sans accès au site), qui renvoie l'activité sans ses fonctions ; la page la contrôle (parties,
   étapes, visas, images) avant de l'écrire dans la base (commun/guidee-base.js).
   ===================================================================== */
export const FILIERES = ["1sti2d", "bts-crsa", "bts-et", "bts-tsma"];
export const TYPES = ["info", "exo", "prevision", "visa", "texte"];
const FONCTIONS = new Set(["verif", "attendu"]);
const MOTIF_ID = /^[a-z0-9-]{1,40}$/;

/* JSON déclaratif -> script « window.ACTIVITE = … » ; les textes des clés verif / attendu deviennent des fonctions */
export function versCode(activite, prelude) {
  const srcs = [];
  const json = JSON.stringify(activite, function (k, v) {
    if (FONCTIONS.has(k) && typeof v === "string") { srcs.push(v); return "\u0000F" + (srcs.length - 1) + "\u0000"; }
    return v;
  });
  const corps = json.replace(/"\\u0000F(\d+)\\u0000"/g, (_, i) => "(" + srcs[+i] + "\n)");
  return "window.ACTIVITE = (function () {\n\"use strict\";\n" + (prelude ? String(prelude) + "\n" : "") + "return " + corps + ";\n})();\n";
}

/* lit le fichier choisi : {code, images, filiere, court, serie, source} ; rien n'est exécuté ici */
export function lireFichier(nom, texte) {
  const n = String(nom || "").toLowerCase();
  const t = String(texte || "").replace(/^\uFEFF/, "");
  const fil = (/^(1sti2d|bts-crsa|bts-et|bts-tsma)\./.exec(n.replace(/^.*[\\/]/, "")) || [])[1] || "";
  const debut = t.trimStart();
  if (n.endsWith(".json") || debut.startsWith("{")) {
    let J;
    try { J = JSON.parse(t); } catch (e) { throw new Error("Fichier JSON illisible : " + e.message); }
    if (!J || typeof J !== "object") throw new Error("Fichier JSON vide.");
    if (J.format && J.format !== "neruda-activite-guidee") throw new Error("Ce fichier n'est pas une activité guidée (format « " + J.format + " »).");
    let code;
    if (typeof J.code === "string" && J.code.trim()) code = J.code;
    else if (J.activite && typeof J.activite === "object") code = versCode(J.activite, J.prelude);
    else if (Array.isArray(J.etapes)) code = versCode(J, J.prelude);       // l'objet activité seul, sans enveloppe
    else throw new Error("Le fichier JSON n'a ni « activite » ni « code ».");
    const images = J.images && typeof J.images === "object" ? J.images : {};
    return { code, images, filiere: FILIERES.includes(J.filiere) ? J.filiere : fil, court: J.court || "", serie: J.serie || "", source: "json" };
  }
  if (/window\.ACTIVITE\s*=/.test(t)) return { code: t, images: null, filiere: fil, court: "", serie: "", source: "js" };
  throw new Error("Fichier non reconnu : un .json (format neruda-activite-guidee) ou un .js d'activité guidée (window.ACTIVITE = …).");
}

/* exécution isolée : renvoie {resume, images, fonctions: [chemins], autres: [chemins de fonctions inattendues]} */
const CADRE = `<!DOCTYPE html><meta charset="utf-8"><script>
window.addEventListener("message", function (ev) {
  var d = ev.data || {}, r = { n: d.n };
  try {
    window.IMAGES = d.images || {}; window.ACTIVITE = undefined;
    (0, eval)(d.code);
    var A = window.ACTIVITE;
    if (!A || typeof A !== "object") throw new Error("le script ne définit pas window.ACTIVITE");
    var fonctions = [], autres = [];
    (function voir(o, ch, prof) {
      if (!o || typeof o !== "object" || prof > 12) return;
      Object.keys(o).forEach(function (k) {
        var v = o[k], c = ch ? ch + "." + k : k;
        if (typeof v === "function") (/^(verif|attendu)$/.test(k) ? fonctions : autres).push(c);
        else if (v && typeof v === "object") voir(v, c, prof + 1);
      });
    })(A, "", 0);
    r.resume = JSON.parse(JSON.stringify(A));
    r.images = JSON.parse(JSON.stringify(window.IMAGES || {}));
    r.fonctions = fonctions; r.autres = autres;
  } catch (e) { r.erreur = String(e && e.message || e); }
  parent.postMessage(r, "*");
});
<\/script>`;
let numero = 0;
export function executerIsole(code, images) {
  return new Promise((ok, ko) => {
    const f = document.createElement("iframe");
    f.setAttribute("sandbox", "allow-scripts");
    f.style.display = "none";
    f.srcdoc = CADRE;
    const n = ++numero;
    const fin = (err, r) => { clearTimeout(minuterie); window.removeEventListener("message", ecoute); f.remove(); err ? ko(err) : ok(r); };
    const ecoute = ev => {
      if (ev.source !== f.contentWindow || !ev.data || ev.data.n !== n) return;
      if (ev.data.erreur) fin(new Error("Le script de l'activité ne s'exécute pas : " + ev.data.erreur));
      else fin(null, ev.data);
    };
    const minuterie = setTimeout(() => fin(new Error("Le script de l'activité ne répond pas (boucle sans fin ?).")), 8000);
    window.addEventListener("message", ecoute);
    f.onload = () => f.contentWindow.postMessage({ n, code, images: images || {} }, "*");
    document.body.appendChild(f);
  });
}

/* contrôle de forme : {erreurs: [], avertissements: []} */
export function controler(A, images) {
  const err = [], av = [], IMG = images || {};
  const txt = v => typeof v === "string" && v.trim() !== "";
  if (!A || typeof A !== "object") return { erreurs: ["Aucune activité."], avertissements: [] };
  if (!MOTIF_ID.test(A.id || "")) err.push("« id » doit être fait de minuscules, chiffres et tirets (40 au plus) : « " + (A.id || "") + " ».");
  if (!txt(A.titre)) err.push("« titre » manque.");
  const P = Array.isArray(A.parties) ? A.parties : [];
  if (!P.length) err.push("« parties » doit être une liste non vide.");
  const pids = new Set();
  P.forEach((p, i) => {
    if (!p || !txt(p.id)) { err.push("partie n° " + (i + 1) + " : « id » manque."); return; }
    if (pids.has(p.id)) err.push("partie « " + p.id + " » en double.");
    pids.add(p.id);
    if (!txt(p.court)) av.push("partie « " + p.id + " » : pas de nom court (« court »).");
  });
  const V = A.visas && typeof A.visas === "object" ? A.visas : {};
  const E = Array.isArray(A.etapes) ? A.etapes : [];
  if (!E.length) err.push("« etapes » doit être une liste non vide.");
  if (E.length > 200) err.push("trop d'étapes (" + E.length + ", 200 au plus).");
  const ids = new Set();
  E.forEach((e, i) => {
    const ou = "étape n° " + (i + 1) + (e && e.id ? " (« " + e.id + " »)" : "");
    if (!e || !txt(e.id)) { err.push(ou + " : « id » manque."); return; }
    if (ids.has(e.id)) err.push(ou + " : « id » en double.");
    ids.add(e.id);
    if (!pids.has(e.partie)) err.push(ou + " : partie « " + (e.partie || "") + " » inconnue.");
    if (!TYPES.includes(e.type)) err.push(ou + " : type « " + (e.type || "") + " » inconnu (" + TYPES.join(", ") + ").");
    if (!txt(e.titre)) av.push(ou + " : pas de titre.");
    if (e.type === "visa" && !V[e.visa]) err.push(ou + " : visa « " + (e.visa || "") + " » absent de « visas ».");
    if (e.type === "exo" && !(Array.isArray(e.champs) && e.champs.length)) err.push(ou + " : un exercice demande « champs ».");
    if (Array.isArray(e.champs)) e.champs.forEach(c => { if (!c || !txt(c.id)) err.push(ou + " : un champ sans « id »."); });
    if (e.type === "prevision" && !(Array.isArray(e.questions) && e.questions.length)) err.push(ou + " : une prévision demande « questions ».");
    ["image", "image2"].forEach(k => { if (e[k] && !IMG[e[k]]) av.push(ou + " : image « " + e[k] + " » absente de « images »."); });
    (e.photos || []).forEach(p => { if (typeof p === "string" && !IMG[p]) av.push(ou + " : photo « " + p + " » absente de « images »."); });
  });
  Object.keys(V).forEach(k => {
    if (V[k] && V[k].image && !IMG[V[k].image]) av.push("visa « " + k + " » : image « " + V[k].image + " » absente de « images ».");
    if (!E.some(e => e && e.type === "visa" && e.visa === k)) av.push("visa « " + k + " » : aucune étape ne le demande.");
  });
  return { erreurs: err, avertissements: av };
}

/* tout le chemin : fichier -> enveloppe prête à écrire (ou erreur explicite) */
export async function preparer(nom, texte) {
  const L = lireFichier(nom, texte);
  const r = await executerIsole(L.code, L.images);
  const A = r.resume, images = r.images || {};
  const c = controler(A, images);
  if (r.autres && r.autres.length) c.avertissements.push("fonctions ignorées par le site : " + r.autres.join(", ") + ".");
  let code = L.code;
  // .js : les images vont dans l'enveloppe ; la ligne window.IMAGES du script est retirée (sinon elles seraient deux fois)
  if (L.source === "js") code = code.replace(/^window\.IMAGES\s*=\s*\{.*\};?[ \t]*$/m, "/* window.IMAGES : dans l'enveloppe */");
  return {
    controle: c, fonctions: r.fonctions || [],
    env: { format: "neruda-guidee-base", v: 1, filiere: L.filiere, id: A && A.id, titre: A && A.titre, court: L.court || (A && A.court) || "",
           serie: L.serie || (A && A.serie) || "", source: L.source, resume: A, images, code }
  };
}

/* l'activité importée, en fichier .json réimportable (variante « code ») */
export function versFichier(env) {
  return JSON.stringify({ format: "neruda-activite-guidee", v: 1, filiere: env.filiere, court: env.court || "", serie: env.serie || "",
                          code: env.code, images: env.images || {} }, null, 1);
}

/* QR code (commun/qrcode.js) en image SVG, pour les activités importées (les autres ont le leur dans seance.js) */
export function qrSvg(texte) {
  const Q = window.qrcodegen && window.qrcodegen.QrCode;
  if (!Q) return "";
  const q = Q.encodeText(String(texte), Q.Ecc.MEDIUM), m = 2, t = q.size + 2 * m;
  let p = "";
  for (let y = 0; y < q.size; y++) for (let x = 0; x < q.size; x++) if (q.getModule(x, y)) p += "M" + (x + m) + "," + (y + m) + "h1v1h-1z";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" shape-rendering="crispEdges"><rect width="${t}" height="${t}" fill="#fff"/><path d="${p}" fill="#000"/></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
