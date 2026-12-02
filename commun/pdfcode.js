/* =====================================================================
   commun/pdfcode.js — la fiche PDF d'un code d'accès personnel (site v65.14, décembre 2026)

   « Mon espace » (entrainement/espace.html) montre à l'élève connecté les codes d'accès que le professeur
   lui a attribués sur d'autres sites (Cours Particule…), lus dans la base (codes-externes/{uid}, lisible
   par lui seul, déposé par « comptes_firebase.py codes-externes »). Ce script fabrique, DANS LE NAVIGATEUR,
   la fiche PDF que l'élève télécharge : adresse du site, code personnel, QR code. Rien ne part sur le
   réseau ; la fiche n'existe que sur l'appareil de l'élève, quand il la télécharge.

   window.NerudaPdfCode :
     qr(texte)             {taille, noir(x, y)} : la matrice du QR code (commun/qrcode.js, Project Nayuki,
                           licence MIT ; correction M au moins, la plus petite version qui convient)
     svg(texte, cote)      élément <svg> du QR code (marge de 4 modules, noir sur blanc), pour l'écran
     fabriquer(fiche)      Uint8Array : un PDF A4 d'une page, sans aucune bibliothèque (polices standard
                           Helvetica et Courier, codage WinAnsi ; QR code en rectangles vectoriels ; l'adresse
                           et le QR code sont des liens cliquables)
     nomFichier(fiche)     « code-<service>-<identifiant>.pdf »
     telecharger(fiche)    fabrique la fiche et la propose au téléchargement ; rend {url, nom, taille}
                           (l'adresse blob: reste valable 10 minutes, pour un lien « Ouvrir la fiche »)
   fiche = {service, nom, adresse, lien, consigne, code, classe, numero, valable (AAAA-MM-JJ), prenom,
            identifiant, jour (AAAA-MM-JJ ; aujourd'hui par défaut)}
     adresse : la page d'accueil du site (https://…) ; lien : ce qu'ouvre le QR code (l'adresse par défaut).
   Script classique (pas un module) ; commun/qrcode.js doit être chargé avant lui.
   ===================================================================== */
(function (racine) {
  "use strict";

  /* ------------------------------------------------------------ QR code */
  function qr(texte) {
    var Q = racine.qrcodegen && racine.qrcodegen.QrCode;
    if (!Q) throw new Error("commun/qrcode.js n'est pas chargé");
    var q = Q.encodeText(String(texte), Q.Ecc.MEDIUM);
    return { taille: q.size, version: q.version, noir: function (x, y) { return q.getModule(x, y); } };
  }

  /* les rangées du QR code en segments noirs [x, y, longueur] (moins de rectangles à tracer) */
  function segments(m) {
    var out = [];
    for (var y = 0; y < m.taille; y++) {
      var x = 0;
      while (x < m.taille) {
        if (!m.noir(x, y)) { x++; continue; }
        var d = x;
        while (x < m.taille && m.noir(x, y)) x++;
        out.push([d, y, x - d]);
      }
    }
    return out;
  }

  var NS = "http://www.w3.org/2000/svg";
  function svg(texte, cote) {
    var m = qr(texte), b = 4, t = m.taille + 2 * b;
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 " + t + " " + t);
    s.setAttribute("width", String(cote || 180));
    s.setAttribute("height", String(cote || 180));
    s.setAttribute("shape-rendering", "crispEdges");
    s.setAttribute("role", "img");
    s.setAttribute("aria-label", "QR code");
    var fond = document.createElementNS(NS, "rect");
    fond.setAttribute("width", String(t)); fond.setAttribute("height", String(t)); fond.setAttribute("fill", "#ffffff");
    s.appendChild(fond);
    var d = segments(m).map(function (g) { return "M" + (g[0] + b) + " " + (g[1] + b) + "h" + g[2] + "v1h-" + g[2] + "z"; });
    var p = document.createElementNS(NS, "path");
    p.setAttribute("d", d.join(""));
    p.setAttribute("fill", "#000000");
    s.appendChild(p);
    return s;
  }

  /* ------------------------------------------------------------ texte : codage WinAnsi et largeurs */
  // Largeurs des polices standard (métriques Adobe, millièmes du corps) pour les codes 32 à 255 du codage
  // WinAnsi (cp1252), les mêmes que celles des feuilles de comptes (comptes_firebase.py) ; Courier : 600 partout.
  var L_HELV = [
    278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556,
    556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278,
    500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469,
    556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500,
    278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584, 761, 556, 0, 222, 556, 333, 1000, 556, 556, 333,
    1000, 667, 333, 1000, 0, 611, 0, 0, 222, 222, 333, 333, 350, 556, 1000, 333, 1000, 500, 333, 944, 0, 500,
    667, 278, 333, 556, 556, 556, 556, 260, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333,
    333, 556, 537, 278, 333, 333, 365, 556, 834, 834, 834, 611, 667, 667, 667, 667, 667, 667, 1000, 722, 667,
    667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667,
    667, 611, 556, 556, 556, 556, 556, 556, 889, 500, 556, 556, 556, 556, 278, 278, 278, 278, 556, 556, 556,
    556, 556, 556, 556, 584, 611, 556, 556, 556, 556, 500, 556, 500];
  var L_HELVB = [
    278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556,
    556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278,
    556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584,
    556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556,
    333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584, 761, 556, 0, 278, 556, 500, 1000, 556, 556, 333,
    1000, 667, 333, 1000, 0, 611, 0, 0, 278, 278, 500, 500, 350, 556, 1000, 333, 1000, 556, 333, 944, 0, 500,
    667, 278, 333, 556, 556, 556, 556, 280, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333,
    333, 611, 556, 278, 333, 333, 365, 556, 834, 834, 834, 611, 722, 722, 722, 722, 722, 722, 1000, 722, 667,
    667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667,
    667, 611, 556, 556, 556, 556, 556, 556, 889, 556, 556, 556, 556, 556, 278, 278, 278, 278, 611, 611, 611,
    611, 611, 611, 611, 584, 611, 611, 611, 611, 611, 556, 611, 556];
  // caractères de cp1252 hors de Latin-1 (0x80 à 0x9F), et quelques équivalences de typographie
  var SPECIAUX = {
    0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85, 0x2020: 0x86, 0x2021: 0x87,
    0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A, 0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91,
    0x2019: 0x92, 0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97, 0x02DC: 0x98,
    0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C, 0x017E: 0x9E, 0x0178: 0x9F,
    0x202F: 0xA0, 0x2007: 0xA0, 0x2009: 0x20, 0x200A: 0x20, 0x2010: 0x2D, 0x2011: 0x2D, 0x2212: 0x2D
  };
  /* texte → octets WinAnsi ; un caractère sans équivalent perd son accent, ou devient « ? » */
  function winAnsi(s) {
    var out = [], t = String(s == null ? "" : s);
    if (t.normalize) t = t.normalize("NFC");
    for (var i = 0; i < t.length; i++) {
      var c = t.codePointAt(i);
      if (c > 0xFFFF) i++;
      if (c === 0x09 || c === 0x0A || c === 0x0D) c = 0x20;
      if ((c >= 0x20 && c <= 0x7E) || (c >= 0xA0 && c <= 0xFF)) { out.push(c); continue; }
      if (SPECIAUX[c] !== undefined) { out.push(SPECIAUX[c]); continue; }
      var base = String.fromCodePoint(c);
      base = base.normalize ? base.normalize("NFD").replace(/[̀-ͯ]/g, "") : base;
      var b = base.length === 1 ? base.charCodeAt(0) : -1;
      out.push((b >= 0x20 && b <= 0x7E) || (b >= 0xA0 && b <= 0xFF) ? b : 0x3F);
    }
    return out;
  }
  function largeur(octets, police, corps, espacement) {
    var w = 0, t = police === "B" ? L_HELVB : L_HELV;
    for (var i = 0; i < octets.length; i++) w += police === "C" ? 600 : (t[octets[i] - 32] || 556);
    return w * corps / 1000 + (espacement || 0) * Math.max(0, octets.length - 1);
  }
  /* espaces insécables de la typographie française (deux-points, point-virgule, guillemets…) */
  function fr(s) {
    return String(s).replace(/ ([:;?!»])/g, " $1").replace(/« /g, "« ");
  }
  function chainePdf(octets) {
    var s = "(";
    for (var i = 0; i < octets.length; i++) {
      var c = octets[i];
      if (c === 0x28 || c === 0x29 || c === 0x5C) s += "\\" + String.fromCharCode(c);
      else if (c < 0x20 || c > 0x7E) s += "\\" + ("00" + c.toString(8)).slice(-3);
      else s += String.fromCharCode(c);
    }
    return s + ")";
  }
  /* chaîne d'information du document (titre…) : UTF-16BE avec marque d'ordre, en hexadécimal */
  function chaineUnicode(s) {
    var h = "<FEFF";
    for (var i = 0; i < s.length; i++) h += ("000" + s.charCodeAt(i).toString(16).toUpperCase()).slice(-4);
    return h + ">";
  }
  function nb(x) {
    var r = Math.round(x * 100) / 100;
    return (Object.is(r, -0) ? 0 : r).toString();
  }

  /* ------------------------------------------------------------ dates et adresses */
  function aujourdhui() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function dateValide(iso) { return typeof iso === "string" && /^\d{4}-\d{2}-\d{2}$/.test(iso); }
  function dateFr(iso) { var p = iso.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
  /* une adresse https sans espace ni caractère qui casserait le PDF ; rend null sinon. Elle est gardée telle qu'elle
     est écrite (le QR code porte exactement ce texte), sauf si elle contient des caractères hors ASCII : alors sa
     forme normalisée (URL().href, en ASCII), seule utilisable pour un lien du PDF. */
  function adresseSure(u) {
    if (typeof u !== "string" || u.length > 300 || !/^https:\/\/[^\s"'<>\\()]+$/.test(u)) return null;
    try {
      var x = new URL(u);
      if (x.protocol !== "https:" || !x.hostname) return null;
      return /^[\x21-\x7E]+$/.test(u) ? u : x.href;
    } catch (e) { return null; }
  }
  function hote(u) {
    try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return String(u); }
  }

  /* ------------------------------------------------------------ la page */
  var BLEU = [0.106, 0.306, 0.490], SARCELLE = [0.055, 0.486, 0.482], NOIR = [0.10, 0.11, 0.13];
  var GRIS = [0.36, 0.38, 0.42], GRIS_CLAIR = [0.80, 0.83, 0.87], FOND = [0.925, 0.949, 0.976];
  var BLANC = [1, 1, 1], ROUGE = [0.70, 0.15, 0.12];
  var LARG = 595.28, HAUT = 841.89, MG = 56.69, MD = LARG - 56.69;
  var POLICES = { R: "F1", B: "F2", C: "F3" };

  function rvb(c) { return nb(c[0]) + " " + nb(c[1]) + " " + nb(c[2]); }

  function Page() { this.ops = []; this.liens = []; }
  Page.prototype.texte = function (x, y, police, corps, chaine, couleur, espacement) {
    var o = winAnsi(chaine);
    this.ops.push("BT /" + POLICES[police] + " " + nb(corps) + " Tf " + nb(espacement || 0) + " Tc " + rvb(couleur || NOIR)
      + " rg " + nb(x) + " " + nb(y) + " Td " + chainePdf(o) + " Tj ET");
    return largeur(o, police, corps, espacement);
  };
  Page.prototype.largeur = function (chaine, police, corps, espacement) { return largeur(winAnsi(chaine), police, corps, espacement); };
  /* coupe un texte en lignes de largeur au plus l */
  Page.prototype.lignes = function (chaine, police, corps, l) {
    var mots = String(chaine).split(/ +/), out = [], cur = "";
    for (var i = 0; i < mots.length; i++) {
      var essai = cur ? cur + " " + mots[i] : mots[i];
      if (cur && this.largeur(essai, police, corps) > l) { out.push(cur); cur = mots[i]; }
      else cur = essai;
    }
    if (cur) out.push(cur);
    return out;
  };
  Page.prototype.paragraphe = function (x, y, police, corps, interligne, chaine, couleur, l) {
    var ls = this.lignes(chaine, police, corps, l);
    for (var i = 0; i < ls.length; i++) this.texte(x, y - i * interligne, police, corps, ls[i], couleur);
    return y - ls.length * interligne;
  };
  Page.prototype.rect = function (x, y, w, h, couleur) {
    this.ops.push(rvb(couleur) + " rg " + nb(x) + " " + nb(y) + " " + nb(w) + " " + nb(h) + " re f");
  };
  Page.prototype.trait = function (x1, y1, x2, y2, couleur, epaisseur) {
    this.ops.push(nb(epaisseur || 0.6) + " w " + rvb(couleur) + " RG " + nb(x1) + " " + nb(y1) + " m " + nb(x2) + " " + nb(y2) + " l S");
  };
  /* rectangle à coins arrondis ; « avant » : indice où l'insérer dans le dessin (une carte dont on ne connaît la
     hauteur qu'une fois son contenu placé passe ainsi sous lui) */
  Page.prototype.carte = function (x, y, w, h, r, fond, bord, avant) {
    var k = 0.5523 * r, P = function (a, b) { return nb(a) + " " + nb(b); };
    var chemin = [P(x + r, y) + " m", P(x + w - r, y) + " l", P(x + w - r + k, y) + " " + P(x + w, y + r - k) + " " + P(x + w, y + r) + " c",
      P(x + w, y + h - r) + " l", P(x + w, y + h - r + k) + " " + P(x + w - r + k, y + h) + " " + P(x + w - r, y + h) + " c",
      P(x + r, y + h) + " l", P(x + r - k, y + h) + " " + P(x, y + h - r + k) + " " + P(x, y + h - r) + " c",
      P(x, y + r) + " l", P(x, y + r - k) + " " + P(x + r - k, y) + " " + P(x + r, y) + " c", "h"].join(" ");
    var op = rvb(fond) + " rg " + (bord ? "0.8 w " + rvb(bord) + " RG " : "") + chemin + (bord ? " B" : " f");
    if (typeof avant === "number") this.ops.splice(avant, 0, op); else this.ops.push(op);
  };
  /* pastille numérotée (étapes 1, 2, 3) */
  Page.prototype.pastille = function (x, y, n) {
    var r = 8.5, k = 0.5523 * r, P = function (a, b) { return nb(a) + " " + nb(b); };
    this.ops.push(rvb(SARCELLE) + " rg " + P(x + r, y) + " m " + P(x + r, y + k) + " " + P(x + k, y + r) + " " + P(x, y + r) + " c "
      + P(x - k, y + r) + " " + P(x - r, y + k) + " " + P(x - r, y) + " c " + P(x - r, y - k) + " " + P(x - k, y - r) + " " + P(x, y - r) + " c "
      + P(x + k, y - r) + " " + P(x + r, y - k) + " " + P(x + r, y) + " c f");
    var s = String(n);
    this.texte(x - this.largeur(s, "B", 10.5) / 2, y - 3.7, "B", 10.5, s, BLANC);
  };
  /* le QR code dans un carré blanc de côté « cote » (marge de 4 modules comprise), coin bas gauche (x, y) */
  Page.prototype.qr = function (x, y, cote, texte) {
    var m = qr(texte), t = m.taille + 8, u = cote / t;
    this.rect(x, y, cote, cote, BLANC);
    var segs = segments(m), r = [];
    for (var i = 0; i < segs.length; i++) {
      var g = segs[i];
      r.push(nb(x + (g[0] + 4) * u) + " " + nb(y + cote - (g[1] + 5) * u) + " " + nb(g[2] * u) + " " + nb(u) + " re");
    }
    this.ops.push(rvb([0, 0, 0]) + " rg " + r.join(" ") + " f");
  };
  Page.prototype.lien = function (x, y, w, h, url) {
    if (/^[\x21-\x7E]+$/.test(url)) this.liens.push({ rect: [x, y, x + w, y + h], url: url });
  };

  /* ------------------------------------------------------------ la fiche */
  function controler(f) {
    if (!f || typeof f !== "object") throw new Error("fiche absente");
    var code = String(f.code || "");
    if (!/^[A-Za-z0-9][A-Za-z0-9-]{2,39}$/.test(code)) throw new Error("code invalide");
    var adresse = adresseSure(f.adresse);
    if (!adresse) throw new Error("adresse invalide");
    var lien = f.lien ? adresseSure(f.lien) : adresse;
    if (!lien) throw new Error("lien invalide");
    return { code: code, adresse: adresse, lien: lien };
  }

  function fabriquer(f) {
    var ok = controler(f), p = new Page();
    var jour = dateValide(f.jour) ? f.jour : aujourdhui();
    var nom = String(f.nom || hote(ok.adresse)).slice(0, 60);
    var site = hote(ok.adresse);

    // en-tête
    p.texte(MG, 792, "R", 9, "Site de physique-chimie — Mon espace", GRIS);
    var corpsTitre = 28, titre = nom;
    while (corpsTitre > 16 && p.largeur(titre, "B", corpsTitre) > MD - MG) corpsTitre -= 1;
    while (titre.length > 4 && p.largeur(titre, "B", corpsTitre) > MD - MG) titre = titre.slice(0, -2).replace(/\s+$/, "") + "…";
    p.texte(MG, 754, "B", corpsTitre, titre, BLEU);
    p.texte(MG, 730, "R", 13.5, "Ton code d’accès personnel", NOIR);
    var qui = [];
    if (f.prenom) qui.push(String(f.prenom).slice(0, 40));
    if (f.classe) qui.push(String(f.classe).slice(0, 30));
    if (Number.isInteger(f.numero) && f.numero > 0) qui.push("élève " + ("0" + f.numero).slice(-2));
    if (qui.length) p.texte(MG, 711, "B", 11.5, qui.join(" · "), GRIS);

    // la carte : étapes à gauche, QR code à droite (la carte est tracée sous son contenu, une fois sa hauteur connue)
    var haut = 690, ix = MG + 24, sousCarte = p.ops.length;
    var Q = 160, xq = MD - 24 - Q, yq = haut - 24 - Q;
    p.qr(xq, yq, Q, ok.lien);
    p.lien(xq, yq, Q, Q, ok.lien);
    var l1 = "Scanne-moi avec ton téléphone", l2 = "pour ouvrir " + site, basQr = yq - 15;
    p.texte(xq + (Q - p.largeur(l1, "R", 9.5)) / 2, yq - 15, "R", 9.5, l1, GRIS);
    var w2 = p.largeur(l2, "R", 9.5);
    if (w2 <= Q + 20) { p.texte(xq + (Q - w2) / 2, yq - 28, "R", 9.5, l2, GRIS); basQr = yq - 28; }
    var lx = ix + 22, lmax = xq - 22 - lx;

    var y = haut - 36;
    p.pastille(ix + 7, y + 4, 1);
    p.texte(lx, y, "B", 12.5, "Ouvre le site", NOIR);
    y -= 27;
    var corpsSite = 21;
    while (corpsSite > 11 && p.largeur(site, "B", corpsSite) > lmax) corpsSite -= 1;
    var ws = p.texte(lx, y, "B", corpsSite, site, SARCELLE);
    p.trait(lx, y - 3, lx + ws, y - 3, SARCELLE, 0.9);
    p.lien(lx - 2, y - 6, ws + 4, corpsSite + 8, ok.lien);

    y -= 34;
    p.pastille(ix + 7, y + 4, 2);
    var consigne = fr(String(f.consigne || "Choisis « Entrer mon code »").slice(0, 160));
    y = p.paragraphe(lx, y, "R", 12.5, 16, consigne, NOIR, lmax) - 14;

    p.pastille(ix + 7, y + 4, 3);
    p.texte(lx, y, "R", 12.5, fr("Tape ton code :"), NOIR);
    y -= 52;
    // le code : Courier gras 30 points, espacé ; un code trop long pour la colonne perd l'espacement puis rapetisse
    // (jusqu'à 8 points : un code de 40 signes, le plus long admis, tient encore)
    var corps = 30, esp = 1.5;
    while (corps > 8 && largeur(winAnsi(ok.code), "C", corps, esp) > lmax - 24) {
      if (esp > 0 && corps <= 16) esp = 0; else corps -= 1;
    }
    var wc = largeur(winAnsi(ok.code), "C", corps, esp);
    p.carte(lx - 12, y - 14, wc + 24, corps + 22, 8, BLANC, GRIS_CLAIR);
    p.texte(lx, y, "C", corps, ok.code, NOIR, esp);
    var bas = Math.min(y - 14, basQr) - 26;
    p.carte(MG, bas, MD - MG, haut - bas, 14, FOND, GRIS_CLAIR, sousCarte);

    // sous la carte
    y = bas - 30;
    var valide = dateValide(f.valable) ? f.valable : "";
    var phrase = "Code personnel" + (valide ? ", valable jusqu’au " + dateFr(valide) : "") + ". Ne le prête pas.";
    y = p.paragraphe(MG, y, "B", 12, 16, fr(phrase), NOIR, MD - MG) - 6;
    if (valide && valide < jour) {
      y = p.paragraphe(MG, y, "B", 11, 15, fr("Attention : la date de validité de ce code est dépassée ; demande un nouveau code à ton professeur."), ROUGE, MD - MG) - 4;
    }
    y = p.paragraphe(MG, y, "R", 10.5, 14.5, fr("Tu retrouves ce code à tout moment dans « Mon espace » du site de physique-chimie, avec ton compte. "
      + "Si tu le perds ou s’il ne marche pas, préviens ton professeur."), GRIS, MD - MG);

    // pied de page
    p.trait(MG, 56, MD, 56, GRIS_CLAIR, 0.6);
    p.texte(MG, 40, "R", 9, "M. Cronenberger", GRIS);
    var pied = "Fiche fabriquée le " + dateFr(jour);
    p.texte(MD - p.largeur(pied, "R", 9), 40, "R", 9, pied, GRIS);

    return assembler(p, {
      titre: nom + " — code personnel" + (f.prenom ? " de " + String(f.prenom).slice(0, 40) : ""),
      sujet: "Code d'accès personnel à " + site + ", fabriqué depuis « Mon espace » du site de physique-chimie"
    }, jour);
  }

  /* ------------------------------------------------------------ assemblage du fichier PDF */
  function assembler(p, info, jour) {
    var contenu = p.ops.join("\n") + "\n";
    var objets = [];
    var annots = p.liens.map(function (l, i) { return (8 + i) + " 0 R"; }).join(" ");
    objets.push("<< /Type /Catalog /Pages 2 0 R /Lang (fr-FR) /ViewerPreferences << /DisplayDocTitle true >> >>");
    objets.push("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
    objets.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + nb(LARG) + " " + nb(HAUT) + "] /Resources << /Font << /F1 4 0 R "
      + "/F2 5 0 R /F3 6 0 R >> /ProcSet [/PDF /Text] >> /Contents 7 0 R" + (annots ? " /Annots [" + annots + "]" : "") + " >>");
    objets.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    objets.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
    objets.push("<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>");
    objets.push("<< /Length " + contenu.length + " >>\nstream\n" + contenu + "endstream");
    p.liens.forEach(function (l) {
      // l.url sort de adresseSure (URL().href : déjà en ASCII) ; parenthèses et barres obliques inverses par prudence
      var u = l.url.replace(/[()\\]/g, function (c) { return "%" + c.charCodeAt(0).toString(16).toUpperCase(); });
      objets.push("<< /Type /Annot /Subtype /Link /Rect [" + l.rect.map(nb).join(" ") + "] /Border [0 0 0] "
        + "/A << /Type /Action /S /URI /URI (" + u + ") >> >>");
    });
    var d = new Date(), deux = function (n) { return ("0" + n).slice(-2); };
    var quand = "D:" + jour.replace(/-/g, "") + deux(d.getHours()) + deux(d.getMinutes()) + deux(d.getSeconds());
    objets.push("<< /Title " + chaineUnicode(info.titre) + " /Subject " + chaineUnicode(info.sujet)
      + " /Author (M. Cronenberger) /Creator (Site de physique-chimie, Mon espace) /Producer (commun/pdfcode.js v65.14)"
      + " /CreationDate (" + quand + ") >>");
    var sortie = "%PDF-1.4\n%âãÏÓ\n", positions = [];
    for (var i = 0; i < objets.length; i++) {
      positions.push(sortie.length);
      sortie += (i + 1) + " 0 obj\n" + objets[i] + "\nendobj\n";
    }
    var xref = sortie.length, n = objets.length + 1;
    sortie += "xref\n0 " + n + "\n0000000000 65535 f \n";
    for (var j = 0; j < positions.length; j++) sortie += ("000000000" + positions[j]).slice(-10) + " 00000 n \n";
    sortie += "trailer\n<< /Size " + n + " /Root 1 0 R /Info " + objets.length + " 0 R >>\nstartxref\n" + xref + "\n%%EOF\n";
    var octets = new Uint8Array(sortie.length);
    for (var k = 0; k < sortie.length; k++) {
      var c = sortie.charCodeAt(k);
      if (c > 0xFF) throw new Error("caractère hors codage dans le PDF");
      octets[k] = c;
    }
    return octets;
  }

  function nomFichier(f) {
    var plat = function (s) {
      s = String(s || "").toLowerCase();
      if (s.normalize) s = s.normalize("NFD").replace(/[̀-ͯ]/g, "");
      return s.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
    };
    return "code-" + (plat(f && f.service) || "acces") + "-" + (plat(f && (f.identifiant || f.prenom)) || "eleve") + ".pdf";
  }

  function telecharger(f) {
    var octets = fabriquer(f), nom = nomFichier(f);
    var url = URL.createObjectURL(new Blob([octets], { type: "application/pdf" }));
    var a = document.createElement("a");
    a.href = url; a.download = nom; a.rel = "noopener"; a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 0);
    setTimeout(function () { URL.revokeObjectURL(url); }, 600000);
    return { url: url, nom: nom, taille: octets.length };
  }

  racine.NerudaPdfCode = { qr: qr, svg: svg, fabriquer: fabriquer, nomFichier: nomFichier, telecharger: telecharger,
                           adresseSure: adresseSure, _winAnsi: winAnsi, _largeur: largeur };
})(typeof window !== "undefined" ? window : globalThis);
