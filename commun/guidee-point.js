/* =====================================================================
   commun/guidee-point.js — « Faire le point » d'une activité guidée dans le cahier de textes (site v65.31, 16/12/2026)

   Pourquoi : pendant une activité guidée (TP noté au format des livrets, activité de découverte…), la base sait où en
   est chaque élève. Le cahier de textes de l'espace prof (animations/cahier-de-textes.html) s'en sert pour faire le
   point tout seul : qui a fini quelle partie, qui a quels visas, et le pointage des parties dans la séance du jour.

   Ce fichier ne contient AUCUNE donnée : seulement les calculs, testés par entrainement/tests/guidee-point.test.mjs.

   Entrées :
     plan   le plan de l'activité, copié par prof/seance.js dans le document de la séance (seances/{classe}--{activité}) :
            {v: 1, parties: [{id, court}], etapes: [{i, p, v?, f?}], visas: {id: titre}}
            (i : étape ; p : partie ; v : visa de l'étape ; f : facultative)
     docs   l'avancement des élèves, seances/{…}/eleves/{uid} : [{uid, d: {identifiant, prenom, e: {étape: {ok}}, pos, fin,
            groupe: [identifiants des camarades du même PC], maj}}]
   Sorties :
     eleves(plan, docs)                -> [{cle, nom, uid, ident, pc, faites, total, partie, parties: {P: "fini"|"commence"|""},
                                           visas: [id], fin, maj}] (un élève par compte, les camarades d'un PC compris)
     bilan(plan, liste)                -> {n, parties: [{id, court, finis, commences}], visas: [{id, titre, n}], finis}
     correspondance(plan, act, titre, items, carte) -> {partie: item} : les lignes du classeur de la séance qui
                                           correspondent aux parties (carte explicite {partie: clé}, sinon par l'intitulé)
     pointage(bilan, corresp, date)    -> [{item, patch, texte}] : ce que « Reporter dans le pointage » écrit
   ===================================================================== */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) module.exports = fabrique();
  else racine.NerudaGuideePoint = fabrique();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function plat(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function etapesDe(plan) { return plan && Array.isArray(plan.etapes) ? plan.etapes.filter(function (e) { return e && e.i; }) : []; }
  function partiesDe(plan) { return plan && Array.isArray(plan.parties) ? plan.parties.filter(function (p) { return p && p.id; }) : []; }

  /* l'état d'UN avancement (un document eleves/{uid}) */
  function etatDoc(plan, d) {
    var E = etapesDe(plan), e = (d && d.e && typeof d.e === 'object') ? d.e : {};
    var ok = function (i) { return !!(e[i] && e[i].ok); };
    var obligatoires = E.filter(function (x) { return !x.f; });
    var parties = {}, posPartie = '';
    E.forEach(function (x) { if (d && d.pos === x.i) posPartie = x.p; });
    partiesDe(plan).forEach(function (p) {
      var L = obligatoires.filter(function (x) { return x.p === p.id; });
      var faites = L.filter(function (x) { return ok(x.i); }).length;
      var touche = E.some(function (x) { return x.p === p.id && (ok(x.i) || (e[x.i] && (e[x.i].n || e[x.i].a))); }) || posPartie === p.id;
      parties[p.id] = (L.length && faites === L.length) ? 'fini' : (touche ? 'commence' : '');
    });
    var courante = '';
    for (var k = 0; k < E.length; k++) if (!E[k].f && !ok(E[k].i)) { courante = E[k].p; break; }
    if (d && d.pos === 'fin') courante = '';
    return {
      faites: obligatoires.filter(function (x) { return ok(x.i); }).length,
      total: obligatoires.length,
      partie: courante,
      parties: parties,
      visas: E.filter(function (x) { return x.v && ok(x.i); }).map(function (x) { return x.v; }),
      fin: (d && d.fin) || (obligatoires.length && obligatoires.every(function (x) { return ok(x.i); }) ? (d && d.maj) || 1 : 0),
      maj: (d && (d.maj || d.vu)) || 0
    };
  }

  /* tous les élèves : chaque compte, et les camarades déclarés sur un PC (ils prennent l'avancement du PC, sauf s'ils
     ont eux-mêmes un avancement plus long) */
  function eleves(plan, docs) {
    var par = {}, ordre = [];
    function poser(cle, x) {
      var y = par[cle];
      if (!y) { par[cle] = x; ordre.push(cle); return; }
      if (x.faites > y.faites || (x.faites === y.faites && !y.uid && x.uid)) { x.nom = y.nom && !x.nom ? y.nom : x.nom; par[cle] = x; }
    }
    (docs || []).forEach(function (doc) {
      var d = doc && doc.d; if (!d) return;
      var st = etatDoc(plan, d), ident = String(d.identifiant || '').toLowerCase();
      var cle = ident || ('uid:' + (doc.uid || d.uid || ''));
      poser(cle, Object.assign({ cle: cle, nom: d.prenom || ident || 'élève', uid: doc.uid || d.uid || '', ident: ident, pc: '' }, st));
      (Array.isArray(d.groupe) ? d.groupe : []).forEach(function (g) {
        var gi = String(g || '').toLowerCase().trim(); if (!gi || gi === ident) return;
        poser(gi, Object.assign({ cle: gi, nom: gi, uid: '', ident: gi, pc: d.prenom || ident }, st));
      });
    });
    return ordre.map(function (k) { return par[k]; })
      .sort(function (a, b) { return (b.faites - a.faites) || plat(a.nom).localeCompare(plat(b.nom)); });
  }

  function bilan(plan, liste) {
    liste = liste || [];
    var parties = partiesDe(plan).map(function (p) {
      return { id: p.id, court: p.court || p.id,
               finis: liste.filter(function (x) { return x.parties[p.id] === 'fini'; }).length,
               commences: liste.filter(function (x) { return x.parties[p.id] === 'fini' || x.parties[p.id] === 'commence'; }).length };
    });
    var visas = Object.keys((plan && plan.visas) || {}).map(function (v) {
      return { id: v, titre: plan.visas[v], n: liste.filter(function (x) { return x.visas.indexOf(v) >= 0; }).length };
    });
    return { n: liste.length, parties: parties, visas: visas, finis: liste.filter(function (x) { return x.fin; }).length };
  }

  /* les lignes du classeur pour chaque partie. carte : {partie: clé du classeur} (bloc « guidees » des données du
     cahier) ; sinon, une ligne dont l'intitulé contient le titre de l'activité ET le nom court de la partie. */
  function correspondance(plan, act, titre, items, carte) {
    var r = {}, parties = partiesDe(plan);
    items = items || [];
    if (carte && typeof carte === 'object') {
      parties.forEach(function (p) {
        var k = carte[p.id]; if (!k) return;
        var it = items.filter(function (x) { return x.k === k || x.cle === k; })[0];
        if (it) r[p.id] = it;
      });
      if (Object.keys(r).length) return r;
    }
    var t = plat(titre).replace(/[«»"]/g, '').trim();
    if (!t) return r;
    parties.forEach(function (p) {
      var c = plat(p.court);
      var it = items.filter(function (x) { var s = plat(x.t); return s.indexOf(t) >= 0 && c && s.indexOf(c) >= 0; })[0];
      if (it) r[p.id] = it;
    });
    return r;
  }

  var RE_AUTO = /^terminée par \d+ élèves? sur \d+$/;
  /* ce qu'écrit « Reporter dans le pointage » pour la date choisie : chaque partie commencée par au moins un élève est
     pointée (1re fois : fait ; sinon : reprise) ; « à finir » tant que tous ne l'ont pas finie ; la remarque dit combien
     l'ont finie (seulement si la remarque est vide ou déjà écrite par ce calcul). */
  function pointage(b, corresp, date) {
    var out = [];
    (b && b.parties || []).forEach(function (p) {
      var it = corresp[p.id];
      if (!it || !p.commences) return;
      var patch = {};
      if (!it.fait) patch.fait = date;
      else if (it.fait !== date && it.suite !== date) patch.suite = date;
      var tous = p.finis === b.n && b.n > 0;
      var etat = tous ? '' : 'à finir';
      if ((it.etat || '') !== etat && (etat === 'à finir' || String(it.etat || '').slice(0, 7) === 'à finir')) patch.etat = etat;
      var rem = tous ? '' : 'terminée par ' + p.finis + (p.finis > 1 ? ' élèves' : ' élève') + ' sur ' + b.n;
      if ((!it.rem || RE_AUTO.test(it.rem)) && (it.rem || '') !== rem) patch.rem = rem;
      if (Object.keys(patch).length) out.push({ item: it, patch: patch,
        texte: p.court + ' : ' + p.finis + '/' + b.n + ' ont fini' + (p.commences > p.finis ? ', ' + (p.commences - p.finis) + ' en cours' : '') });
    });
    return out;
  }

  return { etatDoc: etatDoc, eleves: eleves, bilan: bilan, correspondance: correspondance, pointage: pointage };
});
