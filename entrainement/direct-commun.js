/* =====================================================================
   entrainement/direct-commun.js — « Questions en direct » : ce que partagent la page du professeur
   (prof/direct.js) et celle de l'élève (entrainement/direct.js) (site v65.19, décembre 2026).

   Une question, dans tout le module :
     {t, q, choix, b, expl, num}
       t      "qcu" (une seule bonne réponse), "qcm" (plusieurs : toutes les bonnes cases pour avoir juste),
              "vf" (vrai ou faux : choix ["Vrai", "Faux"]), "num" (une valeur numérique), "libre" (réponse courte,
              lue par le professeur, jamais notée automatiquement)
       q      l'énoncé, en HTML (questionnaires du site : tel quel ; fichiers importés : texte échappé)
       choix  les propositions, en HTML (qcu, qcm, vf)
       b      les rangs des bonnes propositions (tableau) ; absent si la réponse n'est pas (encore) connue
       expl   l'explication, en HTML (facultative)
       num    {v, tol, u} pour "num" : valeur, tolérance relative (0,02 = 2 %), unité affichée
       jnsp   rang de la proposition « je ne sais pas » s'il y en a une (comptée fausse, jamais « bonne »)
   Une réponse d'élève : {c: [rangs cochés]} | {n: nombre} | {x: "texte"} | {j: 1} (« je ne sais pas »), + t (ms),
   + d (v65.37, jeu chrono : temps de réponse en ms). Jeu chrono, avec équipes choisies : r.eq = n° de l'équipe.

   Lecture des fichiers :
     lireSocrative(octets)  le modèle d'import de Socrative (.xlsx) : colonne A le type (Multiple choice,
                            Open-ended, True/False), B la question, C à G les propositions, H à L les bonnes
                            lettres, M l'explication ;
     lireTexte(texte)       le format texte des collections (« 1. Question » puis « *a) bonne », « b) … »,
                            « Explication : … », « = 1,2e7 Pa (2 %) » pour une réponse numérique) ;
     depuisSite(liste)      les questionnaires bilan et prérequis du site ({q, choix, bonne, expl}).
   Tout se fait sur l'appareil : rien n'est envoyé.
   ===================================================================== */

export const TYPES = { qcu: "Choix unique", qcm: "Choix multiples", vf: "Vrai ou faux", num: "Valeur numérique", libre: "Réponse courte", mot: "Mot mystère" };
export const LETTRES = "ABCDEFGH";

export const esc = s => String(s === undefined || s === null ? "" : s)
  .replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* texte brut d'un fichier importé → HTML sûr ; « 10^5 » et « 10^-2 » en exposant */
export function texteVersHtml(s) {
  return esc(String(s || "").trim()).replace(/\^\(?(-?\d+)\)?/g, "<sup>$1</sup>").replace(/\n/g, "<br>");
}
/* HTML → texte (aperçus, tableur) */
export function sansBalises(html) {
  return String(html || "").replace(/<sup>(.*?)<\/sup>/gi, "^$1").replace(/<sub>(.*?)<\/sub>/gi, "_$1")
    .replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}
const estJnsp = html => /^je ne sais pas\.?$/i.test(sansBalises(html));

export function lireNombre(s) {
  const t = String(s === undefined || s === null ? "" : s).trim()
    .replace(/[\s  ]/g, "").replace(/[−–]/g, "-").replace(",", ".")
    .replace(/[x×·*]10\^?\(?([-+]?\d+)\)?$/i, "e$1");
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return NaN;
  return parseFloat(t);
}

/* une question propre (ce qui vient de la base ou d'un fichier n'est jamais pris tel quel) */
export function normaliser(x) {
  if (!x || typeof x !== "object") return null;
  const t = TYPES[x.t] ? x.t : "qcu";
  const q = { t, q: String(x.q || "").slice(0, 6000) };
  if (!q.q) return null;
  if (t === "qcu" || t === "qcm" || t === "vf") {
    q.choix = (Array.isArray(x.choix) ? x.choix : []).map(c => String(c || "").slice(0, 2000)).slice(0, 8);
    if (t === "vf" && q.choix.length < 2) q.choix = ["Vrai", "Faux"];
    if (q.choix.length < 2) return null;
    if (Array.isArray(x.b)) {
      const b = [...new Set(x.b.map(Number).filter(i => Number.isInteger(i) && i >= 0 && i < q.choix.length))].sort((a, c) => a - c);
      if (b.length) q.b = t === "qcm" ? b : [b[0]];
    }
    const j = q.choix.findIndex(estJnsp);
    if (j >= 0) { q.jnsp = j; if (q.b) { q.b = q.b.filter(i => i !== j); if (!q.b.length) delete q.b; } }
  }
  if (t === "num" && x.num && isFinite(Number(x.num.v))) {
    q.num = { v: Number(x.num.v), tol: Math.min(Math.max(Number(x.num.tol) || 0, 0), 1), u: String(x.num.u || "").slice(0, 30) };
  } else if (t === "num" && x.num && x.num.u) q.num = { u: String(x.num.u).slice(0, 30) };
  if (t === "mot") {
    /* v65.25 : mot mystère (version inversée du jeu) : indices dévoilés un à un, réponse tapée sur « l'ardoise » */
    q.indices = (Array.isArray(x.indices) ? x.indices : []).map(c => typeof c === "string" ? { type: "Indice", texte: c } : c)
      .filter(c => c && c.texte).map(c => ({ type: String(c.type || "Indice").slice(0, 40), texte: String(c.texte).slice(0, 400) })).slice(0, 15);
    if (x.mot) q.mot = String(x.mot).slice(0, 120);
  }
  if (x.expl) q.expl = String(x.expl).slice(0, 4000);
  if (typeof x.img === "string" && IMG_OK.test(x.img) && x.img.length <= IMG_MAX) q.img = x.img;
  if (typeof x.imgId === "string" && /^[0-9a-f]{8,64}$/.test(x.imgId)) q.imgId = x.imgId;     // image rangée à part (documents chiffrés)
  return q;
}
/* v65.26 : une image par question (photo, schéma), réduite sur l'appareil du professeur. Dans la séance publiée, elle
   est dans la question (data:image/jpeg…, 1 Mo au plus par document : d'où les plafonds) ; dans les documents chiffrés
   du professeur (200 ko au plus chacun), elle est rangée dans son propre document et la question ne garde que imgId. */
export const IMG_MAX = 140000, IMG_TOTAL = 520000;
const IMG_OK = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;
export const imageHtml = (q, cl) => q && q.img && IMG_OK.test(q.img) ? '<img class="' + (cl || "q-img") + '" src="' + q.img + '" alt="Image de la question">' : "";
/* ce que l'élève peut voir avant la correction : ni bonnes réponses, ni explication, ni valeur attendue */
export function sansReponse(q, indices) {
  const r = { t: q.t, q: q.q };
  if (q.img) r.img = q.img;
  if (q.t === "mot") r.indices = (q.indices || []).slice(0, indices === undefined ? undefined : Math.max(1, indices));
  if (q.choix) r.choix = q.choix.slice();
  if (q.jnsp !== undefined) r.jnsp = q.jnsp;
  if (q.t === "num" && q.num && q.num.u) r.num = { u: q.num.u };
  return r;
}
export const connue = q => q && (q.t === "libre" ? false : q.t === "mot" ? !!q.mot : q.t === "num" ? !!(q.num && isFinite(q.num.v)) : Array.isArray(q.b) && q.b.length > 0);

/* juste (true), faux (false), ou non noté (null : réponse courte, ou bonne réponse pas connue) */
export function juste(q, r) {
  if (!q || !connue(q)) return null;
  if (!r) return false;
  if (r.j) return false;
  if (q.t === "mot") return accepte(r.x, q.mot);
  if (q.t === "num") {
    const x = typeof r.n === "number" ? r.n : lireNombre(r.n);
    if (!isFinite(x)) return false;
    return Math.abs(x - q.num.v) <= (q.num.tol || 0) * Math.abs(q.num.v) + 1e-12 * Math.max(1, Math.abs(q.num.v));
  }
  const c = Array.isArray(r.c) ? [...new Set(r.c)].sort((a, b) => a - b) : [];
  return c.length === q.b.length && c.every((v, i) => v === q.b[i]);
}
/* score d'une copie : bonnes réponses sur les questions notées, et la note sur 20 */
export function score(questions, reps) {
  let ok = 0, notees = 0, repondues = 0;
  questions.forEach((q, i) => {
    const r = reps && reps[i];
    if (r) repondues++;
    const j = juste(q, r);
    if (j === null) return;
    notees++; if (j) ok++;
  });
  return { ok, notees, repondues, sur20: notees ? Math.round(ok / notees * 200) / 10 : null };
}
/* la réponse, en texte (tableaux, export) */
export function texteReponse(q, r) {
  if (!r) return "";
  if (r.j) return "je ne sais pas";
  if (q.t === "num") return r.n === undefined ? "" : String(r.n).replace(".", ",");
  if (q.t === "libre" || q.t === "mot") return String(r.x || "");
  return (Array.isArray(r.c) ? r.c : []).slice().sort((a, b) => a - b).map(i => LETTRES[i] || "?").join("");
}
/* une réponse d'élève propre (de la base) */
export function reponsePropre(q, r) {
  const x = reponsePropre0(q, r);
  /* v65.37 : jeu chrono : d = temps de réponse (ms), mesuré sur le téléphone depuis l'ouverture de la question */
  if (x && typeof r.d === "number" && isFinite(r.d) && r.d >= 0) x.d = Math.min(Math.round(r.d), 3600000);
  return x;
}
function reponsePropre0(q, r) {
  if (!r || typeof r !== "object") return null;
  const t = typeof r.t === "number" ? r.t : 0;
  if (r.j) return { j: 1, t };
  if (q.t === "num") { const n = typeof r.n === "number" ? r.n : lireNombre(r.n); return isFinite(n) ? { n, t } : null; }
  if (q.t === "libre") { const x = String(r.x || "").slice(0, 300).trim(); return x ? { x, t } : null; }
  if (q.t === "mot") { const x = String(r.x || "").slice(0, 120).trim(); return x ? Object.assign({ x, t }, Number.isInteger(r.k) && r.k > 0 ? { k: r.k } : {}) : null; }
  const n = (q.choix || []).length;
  const c = (Array.isArray(r.c) ? r.c : []).map(Number).filter(i => Number.isInteger(i) && i >= 0 && i < n);
  return c.length ? { c: [...new Set(c)], t } : null;
}

/* ordre mélangé, mais toujours le même pour un élève et une question (graine = texte) ;
   « je ne sais pas » reste en dernier */
export function ordre(n, graine, jnsp) {
  let h = 2166136261;
  for (const ch of String(graine)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const alea = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
  const a = [...Array(n).keys()].filter(i => i !== jnsp);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  if (jnsp !== undefined && jnsp >= 0 && jnsp < n) a.push(jnsp);
  return a;
}

/* ------------------------------------------------------------------ questionnaires du site */
export function depuisSite(liste) {
  return (Array.isArray(liste) ? liste : []).map(x => normaliser({
    t: "qcu", q: x.q, choix: x.choix, b: [x.bonne], expl: x.expl || ""
  })).filter(Boolean);
}

/* ------------------------------------------------------------------ format texte (collections, Socrative .txt) */
export function lireTexte(texte) {
  const lignes = String(texte || "").replace(/\r/g, "").split("\n");
  const res = [], erreurs = [];
  let cour = null;
  const fermer = () => {
    if (!cour) return;
    const q = cour;
    cour = null;
    let t, x;
    if (q.valeur !== undefined) {
      t = "num";
      x = { t, q: texteVersHtml(q.q), num: q.valeur, expl: q.expl ? texteVersHtml(q.expl) : "" };
    } else if (!q.choix.length) {
      x = { t: "libre", q: texteVersHtml(q.q), expl: q.expl ? texteVersHtml(q.expl) : "" };
    } else {
      const b = q.choix.map((c, i) => c.bonne ? i : -1).filter(i => i >= 0);
      const vf = q.choix.length === 2 && /^vrai$/i.test(q.choix[0].txt) && /^faux$/i.test(q.choix[1].txt);
      t = vf ? "vf" : b.length > 1 ? "qcm" : "qcu";
      x = { t, q: texteVersHtml(q.q), choix: q.choix.map(c => texteVersHtml(c.txt)), b, expl: q.expl ? texteVersHtml(q.expl) : "" };
    }
    const n = normaliser(x);
    if (n) res.push(n); else erreurs.push("Question « " + q.q.slice(0, 50) + " » écartée (moins de deux propositions).");
  };
  for (const brute of lignes) {
    const l = brute.trim();
    if (!l) continue;
    let m;
    if ((m = /^(?:Q\s*)?(\d+)\s*[.)]\s+(.+)$/i.exec(l))) {
      fermer(); cour = { q: m[2], choix: [], expl: "" }; continue;
    }
    if (!cour) continue;
    if ((m = /^(\*)?\s*([a-hA-H])\s*\)\s*(\*)?\s*(.*)$/.exec(l))) { cour.choix.push({ bonne: !!(m[1] || m[3]), txt: m[4] }); continue; }
    if ((m = /^(?:explication|expl\.?|correction)\s*:\s*(.*)$/i.exec(l))) { cour.expl = m[1]; continue; }
    if ((m = /^=\s*(.+)$/.exec(l))) {
      const z = /^([-+−]?[\d\s.,]+(?:[eE][-+]?\d+|\s*[x×·*]\s*10\^?\(?[-+]?\d+\)?)?)\s*([^()±]*?)\s*(?:(?:\(|±)\s*([\d.,]+)\s*%\s*\)?)?$/.exec(m[1].trim());
      if (z) cour.valeur = { v: lireNombre(z[1]), u: z[2].trim(), tol: z[3] ? lireNombre(z[3]) / 100 : 0.01 };
      else erreurs.push("Valeur attendue illisible : « " + m[1] + " ».");
      continue;
    }
    if (cour.choix.length) { const d = cour.choix[cour.choix.length - 1]; d.txt += " " + l; }    // proposition sur deux lignes
    else if (cour.expl) cour.expl += " " + l;
    else cour.q += "\n" + l;
  }
  fermer();
  return { questions: res, erreurs };
}

/* ------------------------------------------------------------------ fichier .xlsx (modèle d'import Socrative) */
/* un .xlsx est une archive zip : on lit le répertoire central, puis on décompresse (deflate-raw) les deux fichiers utiles */
async function dezipper(octets, noms) {
  const u = octets instanceof Uint8Array ? octets : new Uint8Array(octets);
  const dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
  let fin = -1;
  for (let i = u.length - 22; i >= Math.max(0, u.length - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { fin = i; break; }
  if (fin < 0) throw new Error("Ce fichier n'est pas un classeur .xlsx.");
  const nb = dv.getUint16(fin + 10, true);
  let p = dv.getUint32(fin + 16, true);
  const res = {}, td = new TextDecoder();
  for (let k = 0; k < nb; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const meth = dv.getUint16(p + 10, true), taille = dv.getUint32(p + 20, true);
    const ln = dv.getUint16(p + 28, true), le = dv.getUint16(p + 30, true), lc = dv.getUint16(p + 32, true);
    const loc = dv.getUint32(p + 42, true);
    const nom = td.decode(u.subarray(p + 46, p + 46 + ln));
    p += 46 + ln + le + lc;
    if (!noms.some(n => n instanceof RegExp ? n.test(nom) : n === nom)) continue;
    const debut = loc + 30 + dv.getUint16(loc + 26, true) + dv.getUint16(loc + 28, true);
    const brut = u.subarray(debut, debut + taille);
    let donnees;
    if (meth === 0) donnees = brut;
    else if (meth === 8) {
      if (typeof DecompressionStream === "undefined") throw new Error("Ce navigateur ne sait pas ouvrir un .xlsx (trop ancien) : coller le texte à la place.");
      const flux = new Blob([brut]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      donnees = new Uint8Array(await new Response(flux).arrayBuffer());
    } else continue;
    res[nom] = td.decode(donnees);
  }
  return res;
}
const colonne = ref => { let n = 0; for (const c of String(ref).replace(/\d+$/, "")) n = n * 26 + (c.charCodeAt(0) - 64); return n - 1; };
function lignesFeuille(xml, partages) {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const L = [];
  for (const row of doc.getElementsByTagName("row")) {
    const ligne = [];
    for (const c of row.getElementsByTagName("c")) {
      const t = c.getAttribute("t"), r = c.getAttribute("r");
      let v = "";
      if (t === "s") { const x = c.getElementsByTagName("v")[0]; v = x ? partages[+x.textContent] || "" : ""; }
      else if (t === "inlineStr") v = [...c.getElementsByTagName("t")].map(x => x.textContent).join("");
      else { const x = c.getElementsByTagName("v")[0]; v = x ? x.textContent : ""; }
      ligne[r ? colonne(r) : ligne.length] = v;
    }
    L.push(ligne);
  }
  return L;
}
export async function lireSocrative(octets) {
  const f = await dezipper(octets, ["xl/sharedStrings.xml", "xl/workbook.xml", /^xl\/worksheets\/sheet\d+\.xml$/]);
  const partages = [];
  if (f["xl/sharedStrings.xml"]) {
    const d = new DOMParser().parseFromString(f["xl/sharedStrings.xml"], "application/xml");
    for (const si of d.getElementsByTagName("si")) partages.push([...si.getElementsByTagName("t")].map(x => x.textContent).join(""));
  }
  const feuilles = Object.keys(f).filter(n => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort((a, b) => parseInt(a.replace(/\D/g, "")) - parseInt(b.replace(/\D/g, "")));
  if (!feuilles.length) throw new Error("Aucune feuille dans ce classeur.");
  const res = [], erreurs = [];
  let titre = "";
  for (const nom of feuilles.slice(0, 1)) {                       // le modèle n'utilise que la première feuille
    for (const l of lignesFeuille(f[nom], partages)) {
      const a = String(l[0] || "").trim(), bq = String(l[1] || "").trim();
      if (/^1\.\s*quiz name/i.test(a)) { titre = bq; continue; }
      const type = a.toLowerCase();
      if (!/^(multiple choice|open-ended|open ended|true\/false|true false|vrai\/faux)$/.test(type) || !bq) continue;
      const enonce = texteVersHtml(bq.replace(/^\d+\s*[.)]\s+/, ""));
      const expl = String(l[12] || "").trim();
      if (/^open/.test(type)) { res.push(normaliser({ t: "libre", q: enonce, expl: expl ? texteVersHtml(expl) : "" })); continue; }
      if (/true|vrai/.test(type)) {
        const v = String(l[7] || l[2] || "").trim().toLowerCase();
        const b = /^(true|vrai|a)$/.test(v) ? [0] : /^(false|faux|b)$/.test(v) ? [1] : [];
        res.push(normaliser({ t: "vf", q: enonce, choix: ["Vrai", "Faux"], b, expl: expl ? texteVersHtml(expl) : "" }));
        continue;
      }
      const choix = [];
      for (let k = 2; k <= 6; k++) { const c = String(l[k] === undefined ? "" : l[k]).trim(); if (c) choix.push(c); }
      const b = [];
      for (let k = 7; k <= 11; k++) {
        const x = String(l[k] || "").trim().toUpperCase();
        for (const lettre of x.split(/[\s,;]+/)) if (/^[A-E]$/.test(lettre)) b.push(lettre.charCodeAt(0) - 65);
      }
      const n = normaliser({ t: b.length > 1 ? "qcm" : "qcu", q: enonce, choix: choix.map(texteVersHtml), b, expl: expl ? texteVersHtml(expl) : "" });
      if (n) res.push(n); else erreurs.push("Question « " + bq.slice(0, 50) + " » écartée (moins de deux propositions).");
    }
  }
  if (!res.length) erreurs.push("Aucune question reconnue : le fichier suit-il le modèle d'import de Socrative ?");
  return { titre, questions: res.filter(Boolean), erreurs };
}

/* ------------------------------------------------------------------ séance */
export const MODES = { pilote: "En classe, piloté par le professeur", rythme: "À son rythme", rapide: "Question rapide", jeu: "Jeu chrono" };
/* v65.37 : phases d'une question. Jeu chrono : attente (salle d'attente) → question → correction → classement → … → podium */
export const PHASES = ["question", "resultats", "correction", "attente", "classement", "podium"];
/* la séance telle que la base la garde (et telle qu'un élève la lit) : jamais prise telle quelle */
export function seancePropre(d) {
  if (!d || typeof d !== "object") return null;
  const s = {
    classe: String(d.classe || ""), etat: d.etat === "ouverte" ? "ouverte" : "fermee", sid: String(d.sid || ""),
    mode: MODES[d.mode] ? d.mode : "pilote", titre: String(d.titre || "Questions en direct").slice(0, 200),
    formatif: d.formatif === true, fil: String(d.fil || "").replace(/[^a-z0-9-]/g, ""),
    cour: Number.isInteger(d.cour) ? d.cour : 0, phase: PHASES.includes(d.phase) ? d.phase : "question",
    corrige: d.corrige === true, fin: typeof d.fin === "number" ? d.fin : 0, maj: typeof d.maj === "number" ? d.maj : 0,
    melange: d.melange !== false, nb: Number.isInteger(d.nb) ? d.nb : 0,
    groupe: String(d.groupe || "").slice(0, 20), pour: Array.isArray(d.pour) ? d.pour.map(String).slice(0, 300) : null   // v65.27 : un seul groupe de TP
  };
  s.questions = (Array.isArray(d.questions) ? d.questions : []).map(normaliser).map(q => q || { t: "libre", q: "(question illisible)" });
  s.course = s.mode === "rythme" ? coursePropre(d.course) : null;
  s.jeu = s.mode === "jeu" ? jeuPropre(d.jeu) : null;
  if (s.mode !== "jeu" && !["question", "resultats", "correction"].includes(s.phase)) s.phase = "question";
  return s;
}

/* mode course (façon « Space Race ») : n = 0 chacun pour soi, 2 à 6 équipes ; eq = {uid: n° d'équipe} fixé au lancement */
export const EQUIPES = [
  { nom: "Rouge", c: "#e5484d" }, { nom: "Bleue", c: "#3b82f6" }, { nom: "Verte", c: "#22a55b" },
  { nom: "Orange", c: "#f08c00" }, { nom: "Violette", c: "#9b5de5" }, { nom: "Jaune", c: "#e2b200" }
];
export function coursePropre(d) {
  if (!d || typeof d !== "object") return null;
  const n = Number.isInteger(d.n) && d.n >= 0 && d.n <= EQUIPES.length && d.n !== 1 ? d.n : 0, eq = {};
  if (n && d.eq && typeof d.eq === "object") for (const [k, v] of Object.entries(d.eq)) if (Number.isInteger(v) && v >= 0 && v < n) eq[k] = v;
  return { n, eq };
}
/* l'équipe d'un élève : celle du lancement, sinon (élève arrivé après) une équipe tirée de son uid, la même partout */
export function equipeDe(course, uid) {
  if (!course || !course.n) return -1;
  if (Object.prototype.hasOwnProperty.call(course.eq, uid)) return course.eq[uid];
  let x = 2166136261; for (const ch of String(uid)) { x ^= ch.charCodeAt(0); x = Math.imul(x, 16777619) >>> 0; }
  return x % course.n;
}

/* ------------------------------------------------------------------ jeu chrono (v65.37)
   La classe joue ensemble : au vidéoprojecteur la question, le chrono et les propositions en couleur ; sur le
   téléphone, seulement les boutons de couleur. Points : une bonne réponse vaut de 1000 (tout de suite) à 500
   (à la dernière seconde), plus un bonus de série (+100 par bonne réponse d'affilée après la première, 500 au plus).
   Une réponse fausse, « je ne sais pas », trop tardive ou absente vaut 0 et casse la série. Une question non notée
   (réponse courte, bonne réponse inconnue) ne compte pas et ne casse pas la série.
   Le temps de réponse (d, en ms) est mesuré par le téléphone depuis qu'il a reçu la question : les horloges des
   appareils n'ont pas besoin d'être à l'heure. Tout se recalcule à partir des réponses : la page du professeur,
   l'écran et le téléphone trouvent les mêmes points. */
export const FORMES = [
  { f: "●", c: "#1f6fd1", nom: "rond bleu" }, { f: "▲", c: "#d9480f", nom: "triangle orange" },
  { f: "■", c: "#7048c4", nom: "carré violet" }, { f: "◆", c: "#16865a", nom: "losange vert" },
  { f: "★", c: "#c2255c", nom: "étoile rose" }, { f: "✚", c: "#0b7285", nom: "croix turquoise" },
  { f: "⬟", c: "#8f5b00", nom: "pentagone brun" }, { f: "⬢", c: "#495057", nom: "hexagone gris" }
];
export const DUREES = [10, 15, 20, 30, 45, 60, 90, 120];
export function jeuPropre(d) {
  d = d && typeof d === "object" ? d : {};
  const duree = Number.isInteger(d.duree) && d.duree >= 5 && d.duree <= 300 ? d.duree : 20;
  const n = Number.isInteger(d.n) && d.n >= 2 && d.n <= EQUIPES.length ? d.n : 0;
  const j = { duree, n, choix: d.choix === "eleves" ? "eleves" : "hasard", eq: {}, totaux: [], equipes: [] };
  if (n && d.eq && typeof d.eq === "object") for (const [k, v] of Object.entries(d.eq)) if (Number.isInteger(v) && v >= 0 && v < n) j.eq[k] = v;
  if (Array.isArray(d.totaux)) j.totaux = d.totaux.filter(x => Number.isInteger(x) && x >= 0).slice(0, 400);
  if (n && Array.isArray(d.equipes)) j.equipes = d.equipes.filter(x => x && Number.isInteger(x.k) && x.k >= 0 && x.k < n)
    .map(x => ({ k: x.k, total: Number.isInteger(x.total) && x.total >= 0 ? x.total : 0, membres: Number.isInteger(x.membres) ? x.membres : 0 })).slice(0, n);
  return j;
}
/* points d'une réponse (sans le bonus de série) */
export function pointsReponse(q, r, dureeS) {
  if (juste(q, r) !== true) return 0;
  const D = (dureeS || 20) * 1000, d = r && typeof r.d === "number" ? r.d : D;
  if (d > D + 1500) return 0;                                    // arrivée après la fin du chrono
  return Math.round(1000 - 500 * Math.min(1, Math.max(0, d / D)));
}
/* le score d'un joueur après les nb premières questions : r = ses réponses {rang: réponse} */
export function bilanJeu(questions, r, nb, dureeS) {
  let total = 0, serie = 0, justes = 0, notees = 0;
  const parQ = [];
  for (let i = 0; i < Math.min(nb, questions.length); i++) {
    const q = questions[i];
    if (!connue(q)) { parQ.push({ pts: 0, bonus: 0, juste: null }); continue; }
    notees++;
    const x = reponsePropre(q, r && r[String(i)]), pts = x ? pointsReponse(q, x, dureeS) : 0;
    let bonus = 0;
    if (pts > 0) { serie++; justes++; bonus = Math.min(500, 100 * (serie - 1)); } else serie = 0;
    total += pts + bonus;
    parQ.push({ pts, bonus, juste: pts > 0, rep: !!x, d: x && typeof x.d === "number" ? x.d : null });
  }
  return { total, serie, justes, notees, parQ, gain: parQ.length ? parQ[parQ.length - 1].pts + parQ[parQ.length - 1].bonus : 0 };
}
/* l'équipe d'un joueur : choisie par lui (r.eq) si le professeur l'a permis, sinon celle du lancement, sinon tirée de son uid */
export function equipeJeu(jeu, uid, r) {
  if (!jeu || !jeu.n) return -1;
  if (jeu.choix === "eleves" && r && Number.isInteger(r.eq) && r.eq >= 0 && r.eq < jeu.n) return r.eq;
  return equipeDe({ n: jeu.n, eq: jeu.eq || {} }, uid);
}
/* le classement : joueurs = [{uid, r}] (ceux qui ont rejoint la partie). Équipes : moyenne des points de leurs joueurs. */
export function classementJeu(questions, joueurs, nb, jeu) {
  const l = joueurs.map(j => Object.assign({ uid: j.uid }, bilanJeu(questions, j.r || {}, nb, jeu.duree), { eq: equipeJeu(jeu, j.uid, j.r) }))
    .sort((a, b) => b.total - a.total || b.justes - a.justes || String(a.uid).localeCompare(String(b.uid)));
  l.forEach((x, k) => { x.rang = k && x.total === l[k - 1].total ? l[k - 1].rang : k + 1; });
  let equipes = [];
  if (jeu.n) {
    equipes = EQUIPES.slice(0, jeu.n).map((e, k) => ({ k, nom: "Équipe " + e.nom, c: e.c, membres: 0, somme: 0, gain: 0 }));
    for (const x of l) if (x.eq >= 0) { const e = equipes[x.eq]; e.membres++; e.somme += x.total; e.gain += x.gain; }
    equipes.forEach(e => { e.total = e.membres ? Math.round(e.somme / e.membres) : 0; e.gain = e.membres ? Math.round(e.gain / e.membres) : 0; });
    equipes.sort((a, b) => b.total - a.total || a.k - b.k);
    equipes.forEach((e, k) => { e.rang = k && e.total === equipes[k - 1].total ? equipes[k - 1].rang : k + 1; });
  }
  return { joueurs: l, equipes };
}
/* le rang d'un total parmi les totaux publiés (sans nom) */
export function rangParmi(totaux, total) { return 1 + (totaux || []).filter(t => t > total).length; }
export const pointsFr = n => String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

/* ------------------------------------------------------------------ mot mystère (mêmes règles que jeux/mot-mystere.js) */
function sansAccents(s) { return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/æ/g, "ae"); }
/* « Les pressions absolues » → « pression absolue » : minuscules, sans accents ni ponctuation, sans article, sans s/x final */
export function motNormal(s) {
  let t = sansAccents(s).replace(/[^a-z0-9]+/g, " ").trim();
  t = t.replace(/^(le|la|les|l|un|une|des|du|de la|d)\s+/, "");
  return t.split(" ").map(m => m.length > 3 ? m.replace(/[sx]$/, "") : m).join(" ");
}
function distance(a, b) {
  const d = [];
  for (let i = 0; i <= a.length; i++) d[i] = [i];
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
/* accents, majuscules, article et pluriel ignorés ; une faute tolérée dès 5 lettres, deux dès 10 */
export function accepte(reponse, mot) {
  const a = motNormal(reponse || ""), b = motNormal(mot || "");
  if (!a || !b) return false;
  if (a === b || a.replace(/ /g, "") === b.replace(/ /g, "")) return true;
  return distance(a, b) <= (b.length >= 10 ? 2 : b.length >= 5 ? 1 : 0);
}
const VAR = { a: "[aàâä]", e: "[eéèêë]", i: "[iîï]", o: "[oôö]", u: "[uùûü]", c: "[cç]", y: "[yÿ]" };
function masquer(texte, mot) {
  let res = String(texte);
  motNormal(mot).split(" ").forEach(t => {
    if (t.length < 4) return;
    const racine = t.slice(0, Math.max(4, t.length - 2));
    const motif = racine.split("").map(c => VAR[c] || c.replace(/[^a-z0-9]/g, "\\$&")).join("");
    try { res = res.replace(new RegExp("(^|[^\\p{L}])" + motif + "\\p{L}*", "giu"), "$1…"); } catch (e) { }
  });
  return res;
}
/* une liste du jeu (une ligne par mot : mot | interdits | rappel | indice ; indice) */
export function lireMots(texte) {
  const mots = [];
  String(texte || "").split(/\r?\n/).forEach(l => {
    l = l.trim();
    if (!l || l[0] === "#") return;
    const p = l.split("|").map(x => x.trim()), dec = (x, sep) => (x || "").split(sep).map(y => y.trim()).filter(Boolean);
    if (p[0]) mots.push({ mot: p[0], interdits: dec(p[1], /[,;]/), rappel: p[2] || "", indices: dec(p[3], ";") });
  });
  return mots;
}
/* les indices, du plus difficile au plus facile, comme dans le jeu : indices écrits, rappel du cours,
   mots associés, puis l'initiale et le nombre de lettres */
export function indicesMot(m) {
  const t = [];
  m.indices.forEach(x => t.push({ type: "Indice", texte: masquer(x, m.mot) }));
  if (m.rappel) t.push({ type: "Ce que dit le cours", texte: masquer(m.rappel, m.mot) });
  m.interdits.forEach(x => { const y = masquer(x, m.mot); if (/[\p{L}\d]/u.test(y.replace(/…/g, ""))) t.push({ type: "Mot associé", texte: y }); });
  const lettres = sansAccents(m.mot).replace(/[^a-z0-9]/g, "").length, nb = m.mot.trim().split(/[\s'’-]+/).length;
  t.push({ type: "Dernier indice", texte: "Commence par « " + m.mot.trim().charAt(0).toUpperCase() + " », " + lettres + " lettres" + (nb > 1 ? " en " + nb + " mots" : "") });
  return t;
}
export function questionMot(m) {
  return normaliser({ t: "mot", q: "Quel est le mot mystère ?", mot: m.mot, indices: indicesMot(m), expl: m.rappel ? texteVersHtml(m.rappel) : "" });
}
