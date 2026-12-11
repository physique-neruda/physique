// node --test entrainement/tests/edt.test.mjs — emploi du temps Pronote (commun/edt.js, v65.20). Données inventées.
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const E = createRequire(import.meta.url)("../../commun/edt.js");

const ev = (cat, debut, fin, titre, salle) => "BEGIN:VEVENT\r\nCATEGORIES:" + cat + "\r\nUID:Cours-1-1-20261211T153953Z-Index-Education\r\nDTSTART"
  + (debut.length === 8 ? ";VALUE=DATE:" : ":") + debut + "\r\nDTEND" + (fin.length === 8 ? ";VALUE=DATE:" : ":") + fin
  + "\r\nSUMMARY;LANGUAGE=fr:" + titre + "\r\nLOCATION;LANGUAGE=fr:" + (salle || "") + "\r\nEND:VEVENT\r\n";
const ICS = "BEGIN:VCALENDAR\r\nX-WR-CALDESC;LANGUAGE=fr:Calendrier généré - LGT PABLO NERUDA\r\n"
  + ev("Cours", "20261211T071000Z", "20261211T090000Z", "SC.PHYS.& PHYS.APPLI - [STS 2 CRSA SCOLAIRES] - <STS2CR\r\n SA> STS2CRSASPHPA", "B001")
  + ev("Cours - Cours annulé", "20261211T091500Z", "20261211T101000Z", "Cours annulé : PHYSIQ.CHIMIE&MATHS - [1STI2D1P1] - <1STI2D1> 1STI2D1P1", "BATIMENT D")
  + ev("Cours", "20261211T125500Z", "20261211T144500Z", "SC.PHYS.& PHYS.APPLI - [STS1ETP1] - <STS1ET> STS1ETP1", "B002")
  + ev("Cours", "20261214T125500Z", "20261214T135000Z", "ANAL.DIAGN.MAINTEN. - COUVERCELLE O. - STS1ETA", "B002")
  + ev("Cours - Classe absente", "20261215T070000Z", "20261215T080000Z", "Classe absente : SC.PHYS.& PHYS.APPLI - STS2CRSA", "B015")
  + ev("Cours", "20261216T150000Z", "20261216T165000Z", "SC.PHYS.& PHYS.APPLI - STS2CRSA", "B015")
  + ev("Cours", "20270615T060000Z", "20270615T070000Z", "SC.PHYS.& PHYS.APPLI - STS1CRSA", "B015")
  + ev("Jours fériés", "20261220", "20270104", "Vacances")
  + "END:VCALENDAR\r\n";

test("lecture : heures de Paris (hiver et été), lignes repliées, catégories", () => {
  const l = E.analyser(ICS, E.sourceDe(ICS));
  assert.equal(l.length, 8);
  assert.equal(l[0].src, "neruda");
  assert.deepEqual([l[0].jour, l[0].debut, l[0].fin, l[0].seance, l[0].salle], ["2026-12-11", "08:10", "10:00", "CRSA2", "B001"]);
  assert.equal(l[1].annule, true); assert.equal(l[1].seance, "1STI2D G1");
  assert.equal(l.find(e => e.jour === "2027-06-15").debut, "08:00");          // heure d'été
  const v = l.find(e => e.type === "vacances");
  assert.deepEqual([v.jour, v.jourFin, v.entier], ["2026-12-20", "2027-01-03", true]);
});
test("correspondance avec les séances du cahier et les classes de l'espace prof", () => {
  const l = E.analyser(ICS, "neruda");
  assert.equal(l.find(e => /STS1ETP1/.test(e.titre)).seance, "ET1 TP");
  const adm = l.find(e => /ANAL/.test(e.titre));
  assert.equal(adm.seance, "ADM"); assert.equal(adm.classe, "et1a"); assert.equal(adm.groupes, "STS1ETA");
  assert.equal(E.seanceDe({ groupes: "BTS TSMA 2", matiere: "" }), "TSMA2");
  assert.equal(E.seanceDe({ groupes: "2BTSMA", matiere: "PHYSIQUE-CHIMIE" }), "TSMA2");   // noms réels Rostand
  assert.equal(E.seanceDe({ groupes: "1BTSMA", matiere: "PHYSIQUE-CHIMIE" }), "TSMA1");
  const r = E.analyser("BEGIN:VCALENDAR\nBEGIN:VEVENT\nDTSTART:20261214T094000Z\nDTEND:20261214T113000Z\nSUMMARY:PHYSIQUE-CHIMIE - 2BTSMA\nCATEGORIES:Cours\nEND:VEVENT\nBEGIN:VEVENT\nDTSTART:20261214T073000Z\nDTEND:20261214T092000Z\nSUMMARY:Classe absente : PHYSIQUE-CHIMIE - 1BTSMA\nCATEGORIES:Cours - Classe absente\nEND:VEVENT\nBEGIN:VEVENT\nDTSTART:20261214T130000Z\nDTEND:20261214T143000Z\nSUMMARY:Réunion\nCATEGORIES:Agenda\nEND:VEVENT\nEND:VCALENDAR", "rostand");
  assert.equal(r.length, 2);                                   // l'agenda de l'établissement est ignoré
  assert.deepEqual(r.map(e => [e.debut, e.fin, e.seance, e.annule]), [["08:30", "10:20", "TSMA1", true], ["10:40", "12:30", "TSMA2", false]]);
  assert.equal(E.seanceDe({ groupes: "1STI2D1", matiere: "" }), "1STI2D classe");
});
test("jour, prochain cours (annulés sautés), semaine", () => {
  const l = E.analyser(ICS, "neruda");
  assert.equal(E.duJour(l, "2026-12-11").length, 3);
  assert.equal(E.duJour(l, "2026-12-25")[0].type, "vacances");
  assert.equal(E.prochain(l, "CRSA2", "2026-12-11").jour, "2026-12-16");     // le 15 : classe absente
  assert.equal(E.semaine(l, "2026-12-14").length, 4);                    // 14, 15, 16 et le début des vacances (20)
});
test("fusion : la lecture réussie la plus récente de chaque source", () => {
  const a = { sources: { neruda: { ok: true, lu: "2026-12-11T05:00:00Z" }, rostand: { ok: false, lu: "2026-12-11T05:00:00Z" } }, ev: [{ src: "neruda", jour: "2026-12-11", debut: "08:00", x: 1 }] };
  const b = { sources: { neruda: { ok: true, lu: "2026-12-11T11:00:00Z" } }, ev: [{ src: "neruda", jour: "2026-12-11", debut: "09:00", x: 2 }] };
  const f = E.fusionner([a, b]);
  assert.deepEqual(f.ev.map(e => e.x), [2]);
  assert.equal(f.sources.rostand.ok, false);
});
