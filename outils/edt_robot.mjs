// outils/edt_robot.mjs — le robot de l'emploi du temps (site v65.20, décembre 2026). M. Cronenberger.
//
// Lancé par .github/workflows/edt.yml (vers 6 h et 12 h, heure de Paris) ou à la main (onglet Actions › Run workflow).
//   node outils/edt_robot.mjs <edt.enc précédent (peut manquer)> <edt.enc à écrire>
// Il lit les liens Pronote dans edt/sources.enc (chiffrés avec Kedt), télécharge chaque emploi du temps (.ics),
// l'analyse avec commun/edt.js et écrit edt.enc, chiffré avec Kedt (AES-GCM, données additionnelles « edt/edt.enc »).
// Kedt vient du secret EDT_CLE du dépôt (base64, 32 octets) : HMAC-SHA256(clé de l'espace enseignant, « neruda|edt|v1 »),
// affiché par l'espace prof (Réglages de l'emploi du temps). Le dépôt est PUBLIC : ce script n'écrit jamais dans le
// journal ni un lien, ni un nom, ni un cours ; seulement le nombre d'évènements lus ou la raison d'un échec.
// Une source qui échoue garde ses évènements de la lecture précédente (marqués avec la date de l'échec).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { webcrypto as wc } from "node:crypto";

const ici = dirname(fileURLToPath(import.meta.url));
const E = createRequire(import.meta.url)(join(ici, "..", "commun", "edt.js"));
const [precedent, sortie] = process.argv.slice(2);
if (!sortie) { console.error("usage : node outils/edt_robot.mjs <précédent> <sortie>"); process.exit(2); }
const brut = Buffer.from(String(process.env.EDT_CLE || "").trim(), "base64");
if (brut.length !== 32) { console.error("Secret EDT_CLE absent ou mal copié (32 octets en base64 attendus)."); process.exit(1); }

const s = wc.subtle, TE = new TextEncoder(), TD = new TextDecoder();
const k = await s.importKey("raw", brut, "AES-GCM", false, ["encrypt", "decrypt"]);
async function ouvrir(u, aad) {
  if (u.length < 33 || Buffer.from(u.slice(0, 4)).toString() !== "NRD1") throw new Error("format");
  return JSON.parse(TD.decode(await s.decrypt({ name: "AES-GCM", iv: u.slice(4, 16), additionalData: TE.encode(aad) }, k, u.slice(16))));
}
async function fermer(objet, aad) {
  const iv = wc.getRandomValues(new Uint8Array(12));
  const c = new Uint8Array(await s.encrypt({ name: "AES-GCM", iv, additionalData: TE.encode(aad) }, k, TE.encode(JSON.stringify(objet))));
  return Buffer.concat([Buffer.from("NRD1"), Buffer.from(iv), Buffer.from(c)]);
}

let sources;
try { sources = await ouvrir(new Uint8Array(readFileSync(process.env.EDT_SOURCES || join(ici, "..", "edt", "sources.enc"))), "edt/sources"); }
catch (e) { console.error("edt/sources.enc illisible avec ce secret EDT_CLE : recopier la clé affichée par l'espace prof."); process.exit(1); }

let avant = null;
if (precedent && existsSync(precedent)) { try { avant = await ouvrir(new Uint8Array(readFileSync(precedent)), "edt/edt.enc"); } catch (e) { avant = null; } }

const lu = new Date().toISOString(), lot = { v: 1, sources: {}, ev: [] };
let reussites = 0;
for (const nom of Object.keys(sources)) {
  const url = sources[nom];
  let texte = null, raison = "";
  for (let essai = 1; essai <= 3 && texte === null; essai++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (calendrier)", "Accept": "text/calendar,*/*" }, signal: AbortSignal.timeout(30000) });
      if (!r.ok) { raison = "HTTP " + r.status; continue; }
      const t = await r.text();
      if (!/BEGIN:VCALENDAR/.test(t)) { raison = "réponse qui n'est pas un calendrier"; continue; }
      texte = t;
    } catch (e) { raison = e && e.name === "TimeoutError" ? "délai dépassé" : "réseau injoignable"; }
    if (texte === null && essai < 3) await new Promise(r => setTimeout(r, 5000 * essai));
  }
  if (texte !== null) {
    const evs = E.analyser(texte, nom);
    lot.ev.push(...evs);
    lot.sources[nom] = { ok: true, lu, n: evs.length, origine: "robot" };
    reussites++;
    console.log(nom + " : " + evs.length + " évènements lus.");
  } else {
    const p = avant && avant.sources && avant.sources[nom];
    if (p && p.ok) {
      lot.ev.push(...avant.ev.filter(e => e.src === nom));
      lot.sources[nom] = Object.assign({}, p, { echec: lu, raison });
    } else lot.sources[nom] = { ok: false, lu, raison };
    console.log(nom + " : échec (" + raison + ")" + (p && p.ok ? ", lecture précédente gardée." : "."));
  }
}
mkdirSync(dirname(sortie), { recursive: true });
writeFileSync(sortie, await fermer(lot, "edt/edt.enc"));
console.log("edt.enc écrit (" + reussites + " source(s) lue(s) sur " + Object.keys(sources).length + ").");
if (reussites === 0) process.exitCode = 1;   // le fichier est quand même publié (lectures précédentes gardées)
