/**
 * themes-auto.js — tirage des 9 automatismes d'un sujet : jamais deux questions sur le même thème.
 *
 * Dans les sujets du brevet 2026, une vitesse, un pourcentage, une probabilité… n'est demandé qu'une fois.
 * Chaque modèle de question (identifiant de la rubrique + rang) est donc rangé dans un thème précis.
 * Utilisé par automatismes.html et brevet-blanc.html (à l'écran) et par sujet-pdf.js (sur papier),
 * pour le brevet général, le brevet pro et le devoir commun de 4e.
 * Tout nouveau modèle d'automatisme doit être ajouté ici (sinon il compte comme un thème à lui seul).
 */
var THA = (function () {
  'use strict';
  var GEN = {
    frac: 'nb0 nb1 nb3 pc6', rel: 'nb2 nb8', puis: 'nb4 nb5', arith: 'nb6 nb7',
    litt: 'lit0 lit1 lit2 lit3 lit4 lit8', equa: 'lit5', fonc: 'lit6', prog: 'lit7',
    pct: 'pc0 pc1 pc2 pc4 pc5 pc7', prop: 'pc3',
    vit: 'gm0 gm1 gm2', conv: 'gm3 gm4 gm9', aire: 'gm5 gm7 gm8', vol: 'gm6 geo3',
    tran: 'geo0', angl: 'geo1 geo4 geo5', agr: 'geo2', trig: 'geo6 geo7 geo8', rep: 'geo9 geo10', quad: 'geo11', pyth: 'geo12',
    stat: 'sp0 sp1 sp2 sp3 sp7', prob: 'sp4 sp5 sp6 sp8'
  }, PROF = {
    frac: 'nb4 nb6 nb7', puis: 'nb0 nb1 nb2 nb8', arith: 'nb3',
    litt: 'lit0 lit3 lit4', equa: 'lit1 lit5', prog: 'lit2',
    pct: 'nb5 pc0 pc1 pc5', prop: 'pc2 pc3 pc4',
    vit: 'gm2', conv: 'gm0 gm1 gm3', aire: 'gm4 gm5 geo2 geo3', vol: 'gm6 geo1',
    trig: 'geo0', angl: 'geo4', rep: 'geo5',
    stat: 'sp0 sp1 sp3 sp5', prob: 'sp2 sp4'
  }, QUATR = {
    frac: 'nb0 nb1 nb2 nb13 pc6', rel: 'nb3 nb4 nb5', rac: 'nb6', puis: 'nb7 nb8 nb9 nb10', arith: 'nb11 nb12',
    litt: 'lit0 lit1 lit2 lit3 lit6 lit7', equa: 'lit4 lit8', prog: 'lit5',
    pct: 'pc0 pc1 pc2 pc4 pc5', prop: 'pc3',
    vit: 'gm0 gm1 gm2', conv: 'gm3 gm4', aire: 'gm5 gm7 gm8', vol: 'gm6 gm9 gm10',
    tran: 'geo0', angl: 'geo1 geo2 geo3', quad: 'geo4', pyth: 'geo5 geo6', thal: 'geo7', trig: 'geo8 geo9 geo10', agr: 'geo11', rep: 'geo12 geo13 geo14',
    stat: 'sp0 sp1 sp2 sp6', prob: 'sp3 sp4 sp5 sp7'
  };
  var M = null;
  // thème précis du modèle k de la rubrique t
  function theme(t, k) {
    if (!M) { M = {}; var N = C4 ? QUATR : PRO ? PROF : GEN; Object.keys(N).forEach(function (n) { N[n].split(' ').forEach(function (i) { M[i] = n; }); }); }
    var id = TH[t].id + k; return M[id] || id;
  }
  // parmi les modèles C, ceux qui répètent le moins les thèmes déjà pris ; pris et C : listes de [rubrique, rang]
  function moins(C, pris) {
    var nb = {}, vu = {}; pris.forEach(function (p) { var n = theme(p[0], p[1]); nb[n] = (nb[n] || 0) + 1; vu[p[0] + ':' + p[1]] = 1; });
    var f = function (c) { return (nb[theme(c[0], c[1])] || 0) * 2 + (vu[c[0] + ':' + c[1]] || 0); }, m = Math.min.apply(null, C.map(f));
    return C.filter(function (c) { return f(c) === m; });
  }
  // n modèles : des thèmes tous différents tant qu'il en reste, et les rubriques à tour de rôle
  // permis(t, k) : le modèle est-il autorisé ? ; bon(t, k), facultatif : fabrique la question, ou rien si le tirage échoue
  function tirer(n, permis, bon) {
    var C = [], pris = [], out = [], nb = {};
    TH.forEach(function (r, t) { nb[t] = 0; r.gens.forEach(function (_, k) { if (permis(t, k)) C.push([t, k]); }); });
    while (out.length < n && C.length) {
      var L = moins(C, pris), m = Math.min.apply(null, L.map(function (c) { return nb[c[0]]; })), R1 = [];
      L.forEach(function (c) { if (nb[c[0]] === m && R1.indexOf(c[0]) < 0) R1.push(c[0]); });
      var t = pick(R1), c = pick(L.filter(function (x) { return x[0] === t; })), q = bon ? bon(c[0], c[1]) : c;
      if (!q) { C.splice(C.indexOf(c), 1); continue; }
      nb[t]++; pris.push(c); out.push(q);
    }
    for (var i = out.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = out[i]; out[i] = out[j]; out[j] = x; }
    return out;
  }
  // les 9 questions de la partie 1, à l'écran
  function sujet() {
    return tirer(9, function (t, k) { return !P4 || P4(TH, t, k); }, function (t, k) {
      for (var i = 0, q = null; i < 100 && !q; i++) { try { q = TH[t].gens[k](); } catch (e) { q = null; } }
      if (q) { q.th = TH[t].nom; q.ti = t; q.key = t + ':' + k; }
      return q;
    });
  }
  return { theme: theme, moins: moins, tirer: tirer, sujet: sujet };
})();
