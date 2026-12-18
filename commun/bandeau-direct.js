/* =====================================================================
   commun/bandeau-direct.js — le bandeau « Questionnaire en cours » (site v65.19, décembre 2026)

   Chargé en module par l'accueil et par « Mon espace » : quand le professeur a ouvert une séance de
   « Questions en direct » pour la classe de l'élève connecté (direct/{classe}, règles v9), un bandeau en
   haut de la page mène à entrainement/direct.html. Rien pour le professeur, le collègue, l'invité, ni
   sans compte ; une base qui refuse (règles v9 pas encore publiées) ne montre rien.
   ===================================================================== */
const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
const PAGE = new URL("../entrainement/direct.html", import.meta.url).href;
let arret = null, classeSuivie = "";

function attendreCompte() {
  return new Promise(ok => {
    if (window.NerudaCompte) { ok(window.NerudaCompte); return; }
    document.addEventListener("neruda-compte-pret", () => ok(window.NerudaCompte), { once: true });
  });
}
function bandeau(s) {
  let b = document.getElementById("bandeau-direct");
  if (!s) { if (b) b.remove(); return; }
  if (!b) {
    b = document.createElement("a");
    b.id = "bandeau-direct"; b.href = PAGE;
    b.style.cssText = "display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;position:sticky;top:0;z-index:50;"
      + "padding:11px 14px;background:var(--signal,#185FAE);color:#fff;font:600 15px/1.3 var(--police,system-ui,sans-serif);text-decoration:none;"
      + "box-shadow:0 2px 8px #0003";
    document.body.insertBefore(b, document.body.firstChild);
  }
  b.innerHTML = "";
  const jeu = s.mode === "jeu";              // v65.37 : jeu chrono
  const t = document.createElement("span"); t.textContent = (jeu ? "🏆 Jeu en cours : " : "Questionnaire en cours : ") + (s.titre || "questions en direct");
  const r = document.createElement("span"); r.textContent = jeu ? "Jouer →" : "Répondre →";
  r.style.cssText = "background:#fff;color:var(--signal,#185FAE);border-radius:999px;padding:4px 12px";
  b.append(t, r);
}
async function suivre(NC) {
  const et = NC.etat();
  const classe = et.connecte && et.classe && !et.prof && !et.collegue && !et.invite ? et.classe : "";
  if (classe === classeSuivie) return;
  if (arret) { try { arret(); } catch (e) { } arret = null; }
  classeSuivie = classe; bandeau(null);
  if (!classe || /\/entrainement\/direct\.html$/.test(location.pathname)) return;
  try {
    const [{ getApp }, F] = await Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-firestore.js")]);
    const db = F.getFirestore(getApp());
    arret = F.onSnapshot(F.doc(db, "direct", classe), snap => {
      const d = snap.exists() ? snap.data() : null;
      /* v65.27 : une séance pour un seul groupe de TP (champ pour : les élèves visés) ne s'annonce pas aux autres */
      bandeau(d && d.etat === "ouverte" && d.classe === classe && (!Array.isArray(d.pour) || d.pour.includes(et.uid)) ? d : null);
    }, () => bandeau(null));
  } catch (e) { }
}
attendreCompte().then(NC => {
  NC.pret.then(() => suivre(NC), () => { });
  NC.surChangement(ev => { if (ev && ev.type === "etat") suivre(NC); });
});
