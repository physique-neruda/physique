/* =====================================================================
   commun/cahier-eleves.js — le cahier de textes dans « Mon espace » (site v65.30, 16 décembre 2026)

   Pourquoi : un élève absent (alternant en entreprise, malade…) n'a pas toujours Pronote sous la main. Le cahier de
   textes de l'espace prof (animations/cahier-de-textes.html, page réservée) PUBLIE pour chaque classe ce qu'il
   fabrique déjà pour Pronote — contenu des séances et travail à faire — et « Mon espace » l'affiche, avec des liens
   directs vers les documents, questionnaires et animations du site.

   Ce fichier ne contient AUCUNE donnée : seulement les règles de calcul, communes aux deux pages.

   Côté professeur (page du cahier) :
     defauts(data)                    -> {onglet: [classes]} : qui voit chaque séance du cahier (réglable)
     publication(N, data, S, cfg)     -> {classe: {v, classe, seances: [...]}} : ce que chaque classe peut lire
                                         (N : le noyau du cahier ; data : sa structure ; S : les saisies ;
                                          cfg : {classes: {onglet: [classes]}})
     signature(doc)                   -> empreinte courte du contenu (on n'écrit que ce qui a changé)
   Côté élève (« Mon espace ») :
     liens(catalogue, ligne)          -> [{titre, fichier, type, cle}] : les documents du site cités par une ligne
     lienChapitre(catalogue, site)    -> {titre, href} ou null : la page du chapitre (index.html#<filière>/<chapitre>)
     cleDuChapitre(nom)               -> comme commun/corriges.js

   Forme d'un document publié, cahier-classes/{classe} (règles Firestore v12) :
     {v: 1, classe, maj, sig, seances: [{d: "AAAA-MM-JJ", o: onglet, l: libellé, g: "" | "G1" | "G2",
        c: [groupe], t: [groupe]}]}
     groupe = {r: rubrique, ch: chapitre, s: "bts-et/c02" | "", l: [ligne]}
     ligne  = {m: [{t, u?}], p?: [pdf sans .pdf], q?: "prerequis" | "bilan", a?: [animation citée], pour?: "AAAA-MM-JJ"}
   Le texte est celui du texte Pronote (mêmes fonctions du noyau) ; ni état de correction privé, ni photocopies, ni
   effectifs ne sont publiés. La remarque d'un élément l'est, comme dans Pronote.
   ===================================================================== */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) module.exports = fabrique();
  else racine.NerudaCahierEleves = fabrique();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var VERSION = 1;
  var CLASSES = ['sti2d', 'crsa1', 'crsa2', 'tsma1', 'tsma2', 'et1', 'et1a'];
  var NOMS_CLASSES = { sti2d: '1re STI2D', crsa1: 'CRSA 1', crsa2: 'CRSA 2', tsma1: 'TSMA 1', tsma2: 'TSMA 2',
    et1: 'ET1 scolaires', et1a: 'ET1 apprentis' };
  var MAX_SEANCES = 1500;

  /* Qui voit chaque séance du cahier, par défaut (onglet → classes), son groupe et le libellé montré à l'élève.
     ET1 : les scolaires voient le cours et le TP du groupe 1 ; les apprentis, leur TP et l'ADM. Le cours « classe
     entière » des scolaires peut être ouvert aussi aux apprentis dans la page du cahier (Données). */
  var SEANCES = {
    '1STI2D classe': { classes: ['sti2d'], g: '', l: 'Classe entière' },
    '1STI2D G1': { classes: ['sti2d'], g: 'G1', l: 'Groupe 1' },
    '1STI2D G2': { classes: ['sti2d'], g: 'G2', l: 'Groupe 2' },
    'CRSA1': { classes: ['crsa1'], g: '', l: 'Physique' },
    'CRSA2': { classes: ['crsa2'], g: '', l: 'Physique' },
    'TSMA1': { classes: ['tsma1'], g: '', l: 'Physique' },
    'TSMA2': { classes: ['tsma2'], g: '', l: 'Physique' },
    'ET1 cours': { classes: ['et1'], g: '', l: 'Cours (classe entière)' },
    'ET1 TP': { classes: ['et1'], g: 'G1', l: 'TP (groupe 1)' },
    'ET1 app TP': { classes: ['et1a'], g: '', l: 'TP' },
    'ADM': { classes: ['et1a'], g: '', l: 'ADM' }
  };
  /* Classes qu'on peut cocher pour chaque collection du cahier (page du cahier, onglet Données). */
  var CANDIDATES = { STI2D: ['sti2d'], CRSA: ['crsa1', 'crsa2'], TSMA: ['tsma1', 'tsma2'], ETC: ['et1', 'et1a'],
    ETTP: ['et1', 'et1a'], ADM: ['et1', 'et1a'] };

  function defauts(data) {
    var r = {};
    ((data && data.seances) || []).forEach(function (s) {
      var x = SEANCES[s.onglet];
      r[s.onglet] = x ? x.classes.slice() : [];
    });
    return r;
  }
  function classesDe(onglet, cfg) {
    var c = cfg && cfg.classes && cfg.classes[onglet];
    if (Array.isArray(c)) return c.filter(function (x) { return CLASSES.indexOf(x) >= 0; });
    var x = SEANCES[onglet];
    return x ? x.classes.slice() : [];
  }

  // ------------------------------------------------------------------ texte
  function plat(s) { return (s || '').toString().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function cleDuChapitre(nom) { return plat(nom).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  var VIDES = { activite: 1, sur: 1, la: 1, le: 1, les: 1, de: 1, du: 1, des: 1, d: 1, l: 1, et: 1, en: 1, un: 1, une: 1,
    par: 1, partie: 1, pour: 1, a: 1, au: 1 };
  function mots(s) {
    return plat(s).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(function (m) { return m && !VIDES[m]; });
  }

  // ------------------------------------------------------------------ du cahier au site
  /* Le dossier du site d'un chapitre du cahier : « bts-et/c02 », « 1sti2d/ch05 »… ou "" (lignes libres). */
  var FILIERE = { STI2D: '1sti2d', CRSA: 'bts-crsa', TSMA: 'bts-tsma', ETC: 'bts-et', ETTP: 'bts-et', ADM: 'bts-et' };
  function sitePour(coll, d) {
    var f = FILIERE[coll], m;
    if (!f || !d) return '';
    if (/^ch\d\d$/.test(d) || /^adms?\d\d$/.test(d)) return f + '/' + d;
    if ((m = /^C(\d+)$/.exec(d))) return f + '/c' + ('0' + m[1]).slice(-2);
    if ((m = /^TP(\d+)$/.exec(d))) return f + '/tp' + ('0' + m[1]).slice(-2);
    return '';
  }
  /* Documents du classeur dont le fichier du site porte un autre nom. */
  var ALIAS = { 'bts-et/adm00': { adm00: 'activite', adm00bis_3h: 'activite_bis_3h', adm00bis_2h: 'activite_bis_2h' } };
  var PAS_ACTIVITE = /^(cours_a_completer|prerequis|exercices|bilan|diagnostic|ccf|oral|u51|devoir\w*|test\w*|e4_\w+)$/;

  /* Le meilleur document de la liste pour un intitulé : le plus de mots en commun, puis le moins de mots en trop. */
  function meilleur(intitule, docs) {
    var m = mots(intitule), best = null, score = 0;
    if (!m.length) return null;
    docs.forEach(function (d) {
      var md = mots(d[1] + ' ' + d[0].replace(/_/g, ' ')), communs = 0, vus = {};
      m.forEach(function (x) { if (md.indexOf(x) >= 0 && !vus[x]) { communs++; vus[x] = 1; } });
      if (!communs) return;
      var trop = mots(d[1]).filter(function (x) { return m.indexOf(x) < 0; }).length;
      var sc = communs * 10 - trop;
      if (sc > score) { score = sc; best = d; }
    });
    return best;
  }
  /* Les PDF du site qui vont avec un élément du cahier (noms de fichier, sans .pdf), le questionnaire, les animations
     citées. Rien pour une évaluation (sujets jamais publiés). */
  function docsDe(it, ch) {
    var r = { p: [], q: '', a: [] }, docs = (ch && ch.docs) || [], cles = docs.map(function (d) { return d[0]; });
    var t = String(it.p || it.t || ''), type = it.type || 'Autre';
    function ajouter(k) { if (k && r.p.indexOf(k) < 0) r.p.push(k); }
    if (it.libre) return r;
    if (type === 'Cours') { ajouter('cours_a_completer'); ajouter('cours'); }
    else if (type === 'Exercices') ajouter('exercices');
    else if (type === 'QCM') {
      r.q = /pr[ée]requis/i.test(t) ? 'prerequis' : (/bilan/i.test(t) ? 'bilan' : '');
      if (!r.q) { var dq = meilleur(t, docs.filter(function (d) { return !PAS_ACTIVITE.test(d[0]) || d[0] === 'diagnostic'; })); if (dq) ajouter(dq[0]); }
    }
    else if (type === 'Activité') {
      var i = t.indexOf(' · '), prefixe = i > 0 ? t.slice(0, i) : '', n = /^Activit[ée] (\d+)\b/.exec(prefixe), k = '';
      var activites = docs.filter(function (d) { return !PAS_ACTIVITE.test(d[0]) && !/^fiche/.test(d[0]); });
      if (n) {
        var a = cles.filter(function (c) { return c.indexOf('a' + n[1] + '_') === 0; })[0];
        k = a || (n[1] === '1' ? (cles.indexOf('activite') >= 0 ? 'activite' : '') : (cles.indexOf('activite' + n[1]) >= 0 ? 'activite' + n[1] : ''));
      }
      if (!k && prefixe) { var b = meilleur(prefixe, activites); if (b) k = b[0]; }
      if (!k) k = cles.indexOf('activite') >= 0 ? 'activite' : (activites[0] ? activites[0][0] : '');
      ajouter(k);
      var re = /Animation\s*«\s*([^»]+?)\s*»/gi, x;
      while ((x = re.exec(t))) if (r.a.indexOf(x[1]) < 0) r.a.push(x[1]);
    } else if (type === 'Autre') {
      var c = meilleur(t, docs.filter(function (d) { return !PAS_ACTIVITE.test(d[0]); }));
      if (c) ajouter(c[0]);
    }
    return r;
  }

  // ------------------------------------------------------------------ publication (page du cahier)
  function morceaux(ms) {
    return ms.map(function (m) { var o = { t: String(m.t) }; if (m.u) o.u = 1; return o; });
  }
  function chapitreDe(data, coll, dossier) {
    var cs = (data.collections[coll] || { chapitres: [] }).chapitres;
    for (var i = 0; i < cs.length; i++) if (cs[i].d === dossier) return cs[i];
    return null;
  }
  /* Comme contenuTitres / travailTitres du noyau (même ordre, mêmes lignes), mais chaque ligne garde ses liens. */
  function groupes(N, data, seance, items, rubriqueDe, ligneDe, pour) {
    var gs = [];
    items.forEach(function (it) {
      var ch = it.dossier ? chapitreDe(data, seance.coll, it.dossier) : null;
      var s = ch ? sitePour(seance.coll, ch.d) : '', d = docsDe(it, ch), al = ALIAS[s] || {};
      var ligne = { m: morceaux(ligneDe(it)) };
      if (d.p.length) ligne.p = d.p.map(function (k) { return al[k] || k; });
      if (d.q) ligne.q = d.q;
      if (d.a.length) ligne.a = d.a;
      if (pour && it.pour) ligne.pour = it.pour;
      var r = rubriqueDe(it), g = gs[gs.length - 1];
      if (g && g.r === r && g.ch === (it.entete || '')) g.l.push(ligne);
      else gs.push({ r: r, ch: it.entete || '', s: s, l: [ligne] });
    });
    return gs;
  }
  function publication(N, data, S, cfg) {
    var out = {};
    var TITRES = { 'Cours': 'Cours', 'Activité': 'Activité', 'Exercices': 'Exercices', 'QCM': 'QCM', 'Évaluation': 'Évaluation', 'Autre': 'Autre' };
    data.seances.forEach(function (s) {
      var classes = classesDe(s.onglet, cfg);
      if (!classes.length) return;
      var info = SEANCES[s.onglet] || { g: '', l: s.court || s.label || s.onglet };
      var items = N.elements(s, data, S), dates = {};
      items.forEach(function (it) {
        if (!it.t) return;
        ['fait', 'suite', 'donne'].forEach(function (c) { if (it[c] && N.valide(it[c])) dates[it[c]] = 1; });
      });
      Object.keys(dates).sort().forEach(function (date) {
        var pointes = items.filter(function (it) { return N.pointe(it, date); }), contenu = [];
        N.RUBRIQUES.forEach(function (r) {
          var dans = pointes.filter(function (it) { return (it.type || 'Autre') === r[0]; });
          contenu = contenu.concat(groupes(N, data, s, dans, function () { return TITRES[r[0]]; },
            function (it) { return ligneEl(N, it, date); }, false));
        });
        var donnes = items.filter(function (it) { return it.t && it.donne === date; });
        var travail = groupes(N, data, s, donnes, function () { return 'Travail à faire'; },
          function (it) { return ligneTravail(N, it); }, true);
        if (!contenu.length && !travail.length) return;
        var e = { d: date, o: s.onglet, l: info.l, g: info.g || '', c: contenu, t: travail };
        classes.forEach(function (c) {
          (out[c] = out[c] || { v: VERSION, classe: c, seances: [] }).seances.push(e);
        });
      });
    });
    Object.keys(out).forEach(function (c) {
      var l = out[c].seances;
      l.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : (a.o < b.o ? -1 : a.o > b.o ? 1 : 0); });   // la plus récente d'abord
      if (l.length > MAX_SEANCES) l.length = MAX_SEANCES;
    });
    return out;
  }
  /* Lignes du noyau (copiées de son texte Pronote : corpsEl + mentions ; corpsEl + échéance + remarque). */
  function ligneEl(N, it, date) {
    var r = N.corpsEl(it), m = N.mentions(it, date);
    if (m !== '') r.push({ t: ' (' + m + ')' });
    return r;
  }
  function ligneTravail(N, it) {
    var r = N.corpsEl(it);
    if (it.pour) r.push({ t: ' (pour le ' + N.court(it.pour) + ')' });
    if (it.rem) r.push({ t: ' — ' + it.rem });
    return r;
  }
  /* Empreinte (FNV-1a 32 bits) du contenu publié, sans l'heure : on ne réécrit pas un document qui n'a pas changé. */
  function signature(doc) {
    var s = JSON.stringify({ v: doc.v, classe: doc.classe, seances: doc.seances }), h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8) + '-' + s.length.toString(36);
  }

  // ------------------------------------------------------------------ liens (« Mon espace »)
  function documents(cat) { return (cat && cat.DOCUMENTS) || []; }
  function filiereEtChapitre(site) { var i = site.indexOf('/'); return i > 0 ? { f: site.slice(0, i), ch: site.slice(i + 1) } : null; }
  function dansChapitre(d, fc) {
    var x = d.fichier || '';
    if (x.indexOf('docs/' + fc.f + '/' + fc.ch + '/') === 0) return true;
    var m = /[?&]f=([a-z0-9-]+)/.exec(x), n = /[?&]ch=([0-9a-zA-Z]+)/.exec(x);
    return !!(m && n && m[1] === fc.f && n[1] === fc.ch);
  }
  /* Le nom du chapitre dans le catalogue : celui du premier document rangé dans son dossier. */
  function nomChapitre(cat, site) {
    var fc = filiereEtChapitre(site || '');
    if (!fc) return '';
    var d = documents(cat).filter(function (x) { return x.filiere === fc.f && dansChapitre(x, fc); })[0];
    return d ? d.chapitre : '';
  }
  function lienChapitre(cat, site) {
    var nom = nomChapitre(cat, site), fc = filiereEtChapitre(site || '');
    return nom ? { titre: nom, href: '../index.html#' + fc.f + '/' + cleDuChapitre(nom) } : null;
  }
  function liens(cat, site, ligne) {
    var fc = filiereEtChapitre(site || ''), out = [], vus = {};
    if (!fc || !ligne) return out;
    var nom = nomChapitre(cat, site);
    var docs = documents(cat).filter(function (d) { return d.filiere === fc.f && (dansChapitre(d, fc) || (nom && d.chapitre === nom)); });
    function pousser(d) { if (d && !vus[d.fichier]) { vus[d.fichier] = 1; out.push({ titre: d.titre, fichier: d.fichier, type: d.type, filiere: d.filiere }); } }
    (ligne.p || []).forEach(function (k) {
      var f = 'docs/' + fc.f + '/' + fc.ch + '/' + k + '.pdf', i;
      for (i = 0; i < docs.length; i++) if (docs[i].fichier === f) break;
      if (i === docs.length) return;
      if (i > 0 && docs[i - 1].type === 'animation' && /pendant l.animation/i.test(docs[i].description || '')) pousser(docs[i - 1]);
      pousser(docs[i]);
    });
    (ligne.a || []).forEach(function (nomA) {
      var p = plat(nomA);
      pousser(docs.filter(function (d) { return d.type === 'animation' && plat(d.titre) === p; })[0]
        || docs.filter(function (d) { return d.type === 'animation' && plat(d.titre).indexOf(p) >= 0; })[0]);
    });
    if (ligne.q) pousser(docs.filter(function (d) { return d.type === 'qcm' && new RegExp('[?&]type=' + ligne.q + '\\b').test(d.fichier || ''); })[0]);
    return out;
  }

  return { VERSION: VERSION, CLASSES: CLASSES, NOMS_CLASSES: NOMS_CLASSES, SEANCES: SEANCES, CANDIDATES: CANDIDATES,
    defauts: defauts, classesDe: classesDe, sitePour: sitePour, docsDe: docsDe, publication: publication, signature: signature,
    liens: liens, lienChapitre: lienChapitre, nomChapitre: nomChapitre, cleDuChapitre: cleDuChapitre, plat: plat };
});
