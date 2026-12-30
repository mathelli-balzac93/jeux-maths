/**
 * devoir-4e.js — « Devoir commun 4e » : questions et exercices limités au programme de 4e.
 *
 * Chargé par automatismes.html, exercices-brevet.html et brevet-blanc.html ; il n'agit que si l'adresse
 * contient « serie=4e ». Il remplace alors TH (automatismes) et EX (exercices) par une sélection des modèles
 * du brevet qui restent dans le programme de 4e, complétée par des exercices écrits pour la 4e.
 * Chaque modèle porte des étiquettes (clés de NOMS4) : l'élève peut retirer les notions pas encore vues.
 * Hors programme de 4e, donc absents : sinus, tangente, fonctions, étendue, double distributivité,
 * équations produit, Thalès « papillon », rotation, boule, ratios.
 */
var C4 = /[?&]serie=4e/.test(location.search), NOT4 = null, P4 = null;
if (C4) (function () {
  'use strict';
  var NOMS4 = {
    rel: 'Relatifs (× et ÷)', frac: 'Fractions', pyth: 'Pythagore', rec: 'Réciproque de Pythagore, racine carrée', puis: 'Puissances',
    arith: 'Nombres premiers, diviseurs', esp: 'Repérage dans le pavé', vol: 'Volumes', litt: 'Calcul littéral', equa: 'Équations',
    cos: 'Cosinus', vit: 'Formules et vitesses', prop: 'Proportionnalité', pct: 'Pourcentages', stat: 'Statistiques', prob: 'Probabilités',
    thal: 'Thalès', agr: 'Agrandissement, réduction', tran: 'Symétries, translation', angl: 'Angles, quadrilatères', scr: 'Scratch', tab: 'Tableur'
  };
  // ---------- choix des notions pas encore vues (même réglage dans l'appli et pour le PDF) ----------
  var CLE = 'c4-spdf';
  function lireR() { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } }
  function sans() { return (lireR().sans || []).filter(function (k) { return NOMS4[k]; }); }
  P4 = function (L, t, k) { var g = L[t].gens[k].tg || '', S = sans(); return !g.split(' ').some(function (x) { return S.indexOf(x) >= 0; }); };
  function permis(L, t) { return L[t].gens.some(function (_, k) { return P4(L, t, k); }); }

  // ---------- outils ----------
  function g(tags, f) { f.tg = tags; return f; }
  function de(L, id, i) { var t = L.filter(function (x) { return x.id === id; })[0]; return t.gens[i]; }
  var TH0 = TH, EX0 = typeof EX === 'undefined' ? null : EX, EXP0 = typeof EXP === 'undefined' ? null : EXP;
  function a(id, i, tags, o) { return g(tags, adapte(de(TH0, id, i), o)); }
  function x(id, i, tags, o) { return g(tags, adapte(de(EX0, id, i), o)); }
  function xp(id, i, tags, o) { return g(tags, adapte(de(EXP0, id, i), o)); }
  // o.sauf : questions à enlever (avec la rédaction qui suit) ; o.mots : remplacements ; o.si : condition sur le tirage
  function adapte(f, o) {
    o = o || {};
    return function () {
      var e = f(); if (!e || (o.si && !o.si(e))) return null;
      if (e.qs) {
        var garde = [], ote = false;
        e.qs.forEach(function (q) {
          if (!q) return; var t = q.q.replace(/<[^>]*>/g, '');
          if (/^Choisis la rédaction/.test(t)) { if (!ote) garde.push(q); return; }
          ote = !!(o.sauf && o.sauf.test(t)) || (/tableur|cellule/i.test(t) && sans().indexOf('tab') >= 0);
          if (!ote) garde.push(q);
        });
        e.qs = garde;
      }
      var M = [[/ ⟺ /g, '<br>']].concat(o.mots || []), r = function (s) { return typeof s === 'string' ? M.reduce(function (z, m) { return z.replace(m[0], m[1]); }, s) : s; };
      e.intro = r(e.intro); e.titre = r(e.titre);
      (e.qs || [e]).forEach(function (q) { q.q = r(q.q); q.ex = r(q.ex); q.a = r(q.a); if (q.opts) q.opts = q.opts.map(r); });
      return e;
    };
  }
  function ps(n) { return n < 0 ? '(' + fmt(n) + ')' : fmt(n); }
  function encore(f) { return function () { for (var i = 0, e = null; i < 60 && !e; i++) e = f(); return e; }; }
  function p10(e) { return '10<sup>' + (e < 0 ? '−' + (-e) : e) + '</sup>'; }

  function deuxTriangles() { // réciproque (ou contraposée), puis Pythagore direct
    var e = de(EX0, 'geo', 3)(); if (!e) return null; var m = /AB = ([\d,]+) cm, BC = ([\d,.]+) cm et AC = ([\d,.]+) cm/.exec(e.intro); if (!m) return null;
    var v = m.slice(1).map(function (z) { return +z.replace(',', '.'); }), p = rnd(v[0] + v[1] + v[2]), a = R(4, 12), b = R(4, 12); if (a === b) return null;
    var s2 = a * a + b * b, c = Math.sqrt(s2), c1 = Math.round(c * 10) / 10, P = a + b + c; if (ent(c) || Math.abs(P - p) < 1) return null;
    e.titre = 'Deux triangles'; e.intro += '<br>Un triangle DEF est rectangle en E, avec DE = ' + a + ' cm et EF = ' + b + ' cm.';
    e.qs.push(
      QN({ q: 'Calculer la longueur DF, arrondie au dixième de cm.', val: c, tol: 0.051, a: fmt(c1) + ' cm', unit: 'cm', ex: 'Le triangle DEF est rectangle en E. D\'après le théorème de Pythagore :<br>DF² = DE² + EF² = ' + a + '² + ' + b + '² = ' + s2 + '<br>DF = √' + s2 + ' ≈ <b>' + fmt(c1) + ' cm</b>' }),
      redPy({ pre: 'Le triangle DEF est rectangle en E.<br>', sans: 'Dans le triangle DEF :<br>', a: ['DE', a], b: ['EF', b], c: 'DF', u: 'cm', d: 1 }),
      QQ({ q: 'Quel triangle a le plus grand périmètre ?', opts: P > p ? ['Le triangle DEF', 'Le triangle ABC'] : ['Le triangle ABC', 'Le triangle DEF'], ex: 'Périmètre de ABC : ' + v.map(fmt).join(' + ') + ' = ' + fmt(p) + ' cm<br>Périmètre de DEF : ' + a + ' + ' + b + ' + ' + fmt(c1) + ' ≈ ' + fmt(rnd(a + b + c1)) + ' cm<br>C\'est <b>' + (P > p ? 'le triangle DEF' : 'le triangle ABC') + '</b> qui a le plus grand périmètre.' }));
    return e;
  }
  function etiquettes(e) { // refuse les figures où deux noms de points se touchent
    var P = [], re = /<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]*)</g, m; while ((m = re.exec(e.fig || ''))) P.push([+m[1], +m[2], m[3].length * 5.5]);
    return !P.some(function (u, i) { return P.some(function (v, j) { return j > i && Math.abs(u[0] - v[0]) < u[2] + v[2] + 2 && Math.abs(u[1] - v[1]) < 13; }); });
  }
  // pas de « ils » ambigu quand l'énoncé parle de plusieurs personnes
  var ENS = { mots: [[/Dominique ceux du circuit 2 ; ils partent/, 'Dominique ceux du circuit 2. Camille et Dominique partent'], [/sur le même parcours ; ils partent/, 'sur le même parcours. Louise et Hillal partent'], [/^Qui franchit la ligne/, 'Entre Louise et Hillal, qui franchit la ligne'], [/secondes se retrouvent-ils/, 'secondes Camille et Dominique se retrouvent-ils']] };

  // ================= Automatismes =================
  function relProd() {
    var u = R(2, 12) * pick([1, -1]), v = R(2, 9) * pick([1, -1]), d = pick([0, 1]); if (u > 0 && v > 0) return null;
    if (d) { var p = u * v; return NUM({ q: 'Calculer ' + fmt(p) + ' ÷ ' + ps(v) + '.', val: u, ex: '<b>Règle des signes :</b> le quotient de deux nombres de ' + (p * v > 0 ? 'même signe est positif' : 'signes contraires est négatif') + '.<br>' + fmt(p) + ' ÷ ' + ps(v) + ' = <b>' + fmt(u) + '</b>' }); }
    return NUM({ q: 'Calculer ' + fmt(u) + ' × ' + ps(v) + '.', val: u * v, ex: '<b>Règle des signes :</b> le produit de deux nombres de ' + (u * v > 0 ? 'même signe est positif' : 'signes contraires est négatif') + '.<br>' + fmt(u) + ' × ' + ps(v) + ' = <b>' + fmt(u * v) + '</b>' });
  }
  function relPrio() {
    var u = R(-9, 9), b = R(2, 6), c = -R(2, 6); if (!u) return null; var p = b * c;
    return NUM({ q: 'Calculer ' + fmt(u) + ' + ' + b + ' × ' + ps(c) + '.', val: u + p, ex: 'La multiplication est prioritaire : ' + b + ' × ' + ps(c) + ' = ' + fmt(p) + '.<br>' + fmt(u) + ' + ' + ps(p) + ' = <b>' + fmt(u + p) + '</b><div class="exp">Piège : on ne commence pas par ' + fmt(u) + ' + ' + b + '.</div>' });
  }
  function fracProd() {
    var u = R(1, 7), b = R(2, 9), c = R(1, 7), d = R(2, 9); if (gcd(u, b) > 1 || gcd(c, d) > 1 || gcd(u * c, b * d) === 1) return null; var s = pick([1, -1]), N = s * u * c;
    return NUM({ q: 'Calculer ' + (s < 0 ? '−' : '') + fr(u, b) + ' × ' + fr(c, d) + '. Donner le résultat sous la forme d\'une fraction irréductible ou d\'un entier.', val: N / (b * d), a: frs(N, b * d), hint: 'Utilise la touche fraction',
      ex: 'On multiplie les numérateurs entre eux et les dénominateurs entre eux.<br>' + (s < 0 ? 'Le produit de deux nombres de signes contraires est négatif.<br>' : '') + (s < 0 ? '−' : '') + fr(u + ' × ' + c, b + ' × ' + d) + ' = ' + (s < 0 ? '−' : '') + fr(u * c, b * d) + ' = <b>' + frs(N, b * d) + '</b>' });
  }
  function racine() {
    var n;
    if (Math.random() < .5) { n = R(2, 12); return NUM({ q: 'Quel nombre est égal à √' + n * n + ' ?', val: n, ex: '√' + n * n + ' est le nombre positif dont le carré est ' + n * n + '.<br>' + n + '² = ' + n * n + ' donc √' + n * n + ' = <b>' + n + '</b>' }); }
    n = R(3, 11); var v = R(n * n + 1, (n + 1) * (n + 1) - 1), h = Math.round(v / 2);
    return QCM({ q: 'Entre quels nombres entiers consécutifs se trouve √' + v + ' ?', opts: ['Entre ' + n + ' et ' + (n + 1), 'Entre ' + (n + 1) + ' et ' + (n + 2), 'Entre ' + (n - 1) + ' et ' + n, 'Entre ' + (h - 1) + ' et ' + h],
      ex: n + '² = ' + n * n + ' et ' + (n + 1) + '² = ' + (n + 1) * (n + 1) + '.<br>' + n * n + ' &lt; ' + v + ' &lt; ' + (n + 1) * (n + 1) + ' donc <b>√' + v + ' est entre ' + n + ' et ' + (n + 1) + '</b>.' });
  }
  function ecrDec() {
    var m = R(11, 99) / 10, e = pick([-4, -3, -2, 2, 3, 4, 5]); if (ent(m)) return null; var v = rnd(m * Math.pow(10, e));
    return NUM({ q: 'Donner l\'écriture décimale de ' + fmt(m) + ' × ' + p10(e) + '.', val: v, ex: 'Multiplier par ' + p10(e) + ', c\'est multiplier par ' + fmt(Math.pow(10, e)) + ' : chaque chiffre prend une valeur ' + fmt(Math.pow(10, Math.abs(e))) + ' fois plus ' + (e < 0 ? 'petite' : 'grande') + '.<br>' + fmt(m) + ' × ' + p10(e) + ' = <b>' + fmt(v) + '</b>' });
  }
  function ent(z) { return Math.abs(z - Math.round(z)) < 1e-9; }
  function puis10() {
    var u = R(2, 9), b = pick([-5, -4, -3, -2, 2, 3, 4, 5]), q = pick([0, 1]); if (u === b) return null; var s = q ? u - b : u + b, op = q ? ' ÷ ' : ' × ', o = q ? u + b : u - b;
    return QCM({ q: 'À quoi est égal ' + p10(u) + op + p10(b) + ' ?', opts: [p10(s), p10(u * b), p10(o), '100<sup>' + (s < 0 ? '−' + (-s) : s) + '</sup>'],
      ex: (q ? 'Pour <b>diviser</b> des puissances de 10, on <b>soustrait</b> les exposants : ' : 'Pour <b>multiplier</b> des puissances de 10, on <b>additionne</b> les exposants : ') + u + (q ? ' − ' : ' + ') + ps(b) + ' = ' + fmt(s) + '.<br>Résultat : <b>' + p10(s) + '</b>' });
  }
  function facteurs(n) { var f = [], d = 2; while (n > 1) { while (n % d === 0) { f.push(d); n /= d; } d++; } return f; }
  function ecrF(f) { var c = {}; f.forEach(function (z) { c[z] = (c[z] || 0) + 1; }); return Object.keys(c).map(function (k) { return c[k] > 1 ? k + '<sup>' + c[k] + '</sup>' : k; }).join(' × '); }
  function decompo() {
    var n = pick([12, 18, 20, 24, 28, 36, 40, 45, 50, 54, 56, 60, 63, 72, 75, 84, 90, 100]), f = facteurs(n), w = f.slice(); w[w.length - 1] = w[w.length - 1] === 3 ? 5 : w[w.length - 1] === 5 ? 7 : 3; w.sort(function (p, q) { return p - q; });
    var np = [f[0] * f[1]].concat(f.slice(2)).join(' × ');
    return QCM({ q: 'Quelle est la décomposition de ' + n + ' en produit de facteurs premiers ?', opts: [ecrF(f), np, ecrF(w), f.join(' + ')],
      ex: n + ' = ' + f.join(' × ') + ' = <b>' + ecrF(f) + '</b>, et tous les facteurs sont des nombres premiers.<div class="exp">' + np + ' est bien égal à ' + n + ', mais ' + f[0] * f[1] + ' n\'est pas un nombre premier.</div>' });
  }
  function solution() {
    var s = R(-4, 6), u = R(3, 8), c = R(1, u - 1), b = R(-9, 9), d = u * s + b - c * s; if (!b || !d || Math.abs(d) > 30 || !s) return null;
    var f = function (z) { return u * z + b === c * z + d; }, L = [s, -s, s + 1, s - 2, s + 3].filter(function (z, i) { return i === 0 || !f(z); }).slice(0, 4), A = sx(u) + plus(b), B = sx(c) + plus(d);
    return QCM({ q: 'Quel nombre est solution de l\'équation ' + A + ' = ' + B + ' ?', opts: L.map(fmt),
      ex: 'On remplace x par ' + fmt(s) + ' dans chaque membre :<br>' + u + ' × ' + ps(s) + plus(b) + ' = ' + fmt(u * s + b) + '<br>' + (c === 1 ? fmt(s) : c + ' × ' + ps(s)) + plus(d) + ' = ' + fmt(c * s + d) + '<br>Les deux membres sont égaux : <b>' + fmt(s) + '</b> est solution.' });
  }
  function aireLitt() {
    var b = R(2, 9), l = R(2, 9); if (b === l || l === 2 && b === 2) return null;
    return QCM({ q: 'Un rectangle a pour longueur x + ' + b + ' et pour largeur ' + l + '. Quelle expression donne son aire ?', opts: [l + '(x + ' + b + ')', l + 'x + ' + b, 'x + ' + b * l, '2(x + ' + b + ') + ' + 2 * l],
      ex: 'Aire = largeur × longueur = ' + l + ' × (x + ' + b + ') = <b>' + l + '(x + ' + b + ')</b><br>En développant : ' + l + 'x + ' + l * b + '.<div class="exp">Piège : sans les parenthèses, ' + l + ' ne multiplie que x.</div>' });
  }
  function testRect() {
    var t = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [5, 7, 9], [4, 6, 7], [9, 12, 15]]), m = pick([['AB', 'AC', 'BC'], ['BC', 'AB', 'AC'], ['AC', 'BC', 'AB']]);
    return QCM({ q: 'Un triangle ABC est tel que ' + m[0] + ' = ' + t[0] + ' cm, ' + m[1] + ' = ' + t[1] + ' cm et ' + m[2] + ' = ' + t[2] + ' cm. Que faut-il comparer pour savoir s\'il est rectangle ?',
      opts: [m[2] + '² et ' + m[0] + '² + ' + m[1] + '²', m[1] + '² et ' + m[0] + '² + ' + m[2] + '²', m[2] + ' et ' + m[0] + ' + ' + m[1], m[0] + '² et ' + m[1] + '² + ' + m[2] + '²'],
      ex: 'Si le triangle est rectangle, son hypoténuse est le côté le plus long : [' + m[2] + '].<br>On compare donc <b>' + m[2] + '² et ' + m[0] + '² + ' + m[1] + '²</b>.' });
  }
  function figThales(M, N) { return svg(260, 178, Pg([[130, 26], [35, 148], [225, 148]]) + Lg(82.5, 87, 177.5, 87, { c: '#c2185b', w: 2.5 }) + T(130, 13, 'A') + T(22, 156, 'B') + T(238, 156, 'C') + T(68, 84, M) + T(192, 84, N)); }
  function thalesEg() {
    var z = pick([['M', 'N'], ['D', 'E'], ['R', 'S']]), M = z[0], N = z[1], e = function (L) { return L.map(function (r) { return fr(r[0], r[1]); }).join(' = '); };
    return QCM({ q: 'Dans le triangle ABC, ' + M + ' est un point de [AB], ' + N + ' est un point de [AC] et (' + M + N + ') est parallèle à (BC). Quelle égalité donne le théorème de Thalès ?', fig: figThales(M, N),
      opts: [e([['A' + M, 'AB'], ['A' + N, 'AC'], [M + N, 'BC']]), e([['A' + M, M + 'B'], ['A' + N, N + 'C'], [M + N, 'BC']]), e([['A' + M, 'AB'], ['AC', 'A' + N], [M + N, 'BC']]), e([['A' + M, 'AC'], ['A' + N, 'AB'], [M + N, 'BC']])],
      ex: 'Le triangle A' + M + N + ' est une réduction du triangle ABC. On écrit les longueurs du petit triangle au numérateur, et les longueurs <b>correspondantes</b> du grand triangle au dénominateur :<br><b>' + e([['A' + M, 'AB'], ['A' + N, 'AC'], [M + N, 'BC']]) + '</b>' });
  }
  function volPyr() {
    var c = R(3, 9), h = R(4, 12); if (c === h || c === 4) return null;
    return QCM({ q: 'Quel calcul donne le volume, en cm³, d\'une pyramide de hauteur ' + h + ' cm dont la base est un carré de côté ' + c + ' cm ?', opts: [fr(1, 3) + ' × ' + c + '² × ' + h, c + '² × ' + h, fr(1, 3) + ' × 4 × ' + c + ' × ' + h, fr(1, 2) + ' × ' + c + '² × ' + h],
      ex: 'Volume d\'une pyramide = ' + fr(1, 3) + ' × aire de la base × hauteur.<br>La base est un carré d\'aire ' + c + '² cm² : <b>' + fr(1, 3) + ' × ' + c + '² × ' + h + '</b>' });
  }
  function coneCyl() {
    var v = 3 * R(5, 50), t = pick([0, 1]);
    if (t) return NUM({ q: 'Un cône et un cylindre ont la même base et la même hauteur. Le volume du cylindre est ' + v + ' cm³. Quel est le volume du cône ?', val: v / 3, unit: 'cm<sup>3</sup>', ex: 'Le volume d\'un cône est le <b>tiers</b> du volume du cylindre de même base et de même hauteur.<br>' + v + ' ÷ 3 = <b>' + v / 3 + ' cm³</b>' });
    var B = 3 * R(3, 12), h = R(4, 10);
    return NUM({ q: 'Une pyramide a une base d\'aire ' + B + ' cm² et une hauteur de ' + h + ' cm. Quel est son volume ?', val: B * h / 3, unit: 'cm<sup>3</sup>', ex: 'V = ' + fr(1, 3) + ' × aire de la base × hauteur = ' + fr(1, 3) + ' × ' + B + ' × ' + h + ' = ' + B / 3 + ' × ' + h + ' = <b>' + B * h / 3 + ' cm³</b>' });
  }
  function pave() {
    // A origine ; B sur l'axe des abscisses, D sur l'axe des ordonnées (vers le fond), E au-dessus de A
    var L = R(4, 9), l = R(2, 6), h = R(2, 7); if (L === l || l === h || L === h) return null;
    var X0 = 62, Y0 = 160, w = 130, d = 46, k = 78, pt = function (u, v, t) { return [X0 + u * w + v * d, Y0 - v * 34 - t * k]; };
    var S = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] }, q = {}; Object.keys(S).forEach(function (s) { q[s] = pt.apply(null, S[s]); });
    var sg = function (u, v, o) { return Lg(q[u][0], q[u][1], q[v][0], q[v][1], o); }, dd = { d: 1, w: 1.5 };
    var f = svg(300, 200, sg('A', 'D', dd) + sg('D', 'C', dd) + sg('D', 'H', dd) + ['AB', 'BC', 'CG', 'GF', 'FE', 'EA', 'BF', 'EH', 'HG'].map(function (s) { return sg(s[0], s[1]); }).join('') +
      T(50, 170, 'A') + T(194, 176, 'B') + T(251, 128, 'C') + T(118, 117, 'D') + T(50, 78, 'E') + T(203, 92, 'F') + T(251, 42, 'G') + T(98, 42, 'H'));
    var c = pick(['F', 'G', 'C', 'H']), v = [S[c][0] * L, S[c][1] * l, S[c][2] * h], e = function (z) { return '(' + z.join(' ; ') + ')'; }, mot = ['abscisse', 'ordonnée', 'altitude'];
    var faux = [[v[2], v[1], v[0]], [v[1], v[0], v[2]], [v[0], v[2], v[1]], [L, l, h], [L, 0, h], [0, l, h], [L, l, 0]].map(e);
    return QCM({ q: 'ABCDEFGH est un pavé droit avec AB = ' + L + ', AD = ' + l + ' et AE = ' + h + '. On se repère à partir de A : l\'abscisse se lit sur [AB), l\'ordonnée sur [AD) et l\'altitude sur [AE). Quelles sont les coordonnées de ' + c + ' ?', fig: f,
      opts: [e(v)].concat(faux.filter(function (z, i) { return z !== e(v) && faux.indexOf(z) === i; }).slice(0, 3)),
      ex: 'On lit dans l\'ordre l\'abscisse, l\'ordonnée puis l\'altitude de ' + c + ' :<br>' + v.map(function (z, i) { return mot[i] + ' : ' + z; }).join('<br>') + '<br>' + c + ' <b>' + e(v) + '</b>' });
  }
  function cosForm() {
    var h = pick([5, 8, 10, 6, 7]), al = pick([30, 40, 35, 50, 25]), t = pick([0, 1]);
    var f = svg(270, 180, Pg([[50, 150], [230, 150], [50, 35]]) + '<rect x="50" y="138" width="12" height="12" fill="none" stroke="#14213d" stroke-width="1.5"/>' + T(38, 158, 'A') + T(244, 158, 'B') + T(40, 28, 'C') + arcA([230, 150], [50, 150], [50, 35], al + '°', { r: 28, k: 15, g: 20 }) + (t ? T(140, 166, h + ' cm') : T(152, 84, h + ' cm', { a: 'start' })));
    var ov = '<span class="ov">ABC</span>';
    return QCM({ q: 'Le triangle ABC est rectangle en A, ' + (t ? 'AB' : 'BC') + ' = ' + h + ' cm et l\'angle ' + ov + ' mesure ' + al + '°. Quel calcul donne la longueur ' + (t ? 'BC' : 'AB') + ', en cm ?', fig: f,
      opts: t ? [h + ' ÷ cos(' + al + '°)', h + ' × cos(' + al + '°)', 'cos(' + al + '°) ÷ ' + h, h + ' × ' + al] : [h + ' × cos(' + al + '°)', h + ' ÷ cos(' + al + '°)', 'cos(' + al + '°) ÷ ' + h, h + ' × ' + al],
      ex: 'cos(' + ov + ') = ' + fr('côté adjacent', 'hypoténuse') + ' = ' + fr('AB', 'BC') + '<br>' + (t ? 'cos(' + al + '°) = ' + fr(h, 'BC') + ' donc <b>BC = ' + h + ' ÷ cos(' + al + '°)</b>' : 'cos(' + al + '°) = ' + fr('AB', h) + ' donc <b>AB = ' + h + ' × cos(' + al + '°)</b>') });
  }
  function agrLong() {
    var k = pick([2, 3, 1.5, 0.5, 2.5]), L = pick([4, 6, 8, 10, 12]);
    return NUM({ q: 'On ' + (k > 1 ? 'agrandit' : 'réduit') + ' un triangle avec un coefficient ' + fmt(k) + '. Un de ses côtés mesurait ' + L + ' cm. Combien mesure-t-il maintenant ?', val: L * k, unit: 'cm', ex: 'Dans un agrandissement ou une réduction, toutes les longueurs sont multipliées par le coefficient :<br>' + L + ' × ' + fmt(k) + ' = <b>' + fmt(L * k) + ' cm</b>' });
  }
  TH = [
    { id: 'nb', nom: 'Nombres et calculs', ic: '🔢', gens: [
      a('nb', 0, 'frac'), a('nb', 1, 'frac'), g('frac', fracProd), a('nb', 2, ''), g('rel', relProd), g('rel', relPrio), g('rec', racine), a('nb', 4, 'puis'), a('nb', 5, 'puis'), g('puis', ecrDec), g('puis', puis10), a('nb', 7, 'arith'), g('arith', decompo), a('nb', 3, '')] },
    { id: 'lit', nom: 'Calcul littéral et équations', ic: '🔤', gens: [
      a('lit', 0, 'litt'), a('lit', 1, 'litt'), a('lit', 3, 'litt'), a('lit', 4, 'litt rel'), a('lit', 5, 'equa'), a('lit', 7, ''), a('lit', 8, 'litt'), g('litt', aireLitt), g('equa rel', solution)] },
    { id: 'pc', nom: 'Proportionnalité et pourcentages', ic: '％', gens: [
      a('pc', 0, 'pct', { mots: [[/<br><small>Autre méthode[\s\S]*<\/small>/, '']] }), a('pc', 1, 'pct'), a('pc', 2, 'pct'), a('pc', 3, 'prop'), a('pc', 4, 'pct'), a('pc', 5, 'pct'), a('pc', 6, 'prop')] },
    { id: 'gm', nom: 'Grandeurs et mesures', ic: '📏', gens: [
      a('gm', 0, 'vit'), a('gm', 1, 'vit'), a('gm', 2, 'vit'), a('gm', 3, ''), a('gm', 4, ''), a('gm', 5, ''), a('gm', 6, 'vol'), a('gm', 7, ''), a('gm', 8, ''), g('vol', volPyr), g('vol', coneCyl)] },
    { id: 'geo', nom: 'Géométrie', ic: '📐', gens: [
      g('tran', encore(function () { var e = trQ(pick(['sc', 'sa', 'tr', 'tr'])); return e && etiquettes(e) ? e : null; })), a('geo', 1, 'angl'), a('geo', 4, 'angl'), a('geo', 5, 'angl'), a('geo', 11, 'angl'), a('geo', 12, 'pyth'), g('rec', testRect), g('thal', thalesEg), a('geo', 6, 'cos'), a('geo', 7, 'cos'), g('cos', cosForm), g('agr', agrLong), g('esp', pave), a('geo', 9, ''), a('geo', 10, '')] },
    { id: 'sp', nom: 'Statistiques et probabilités', ic: '🎲', gens: [
      a('sp', 0, 'stat'), a('sp', 1, 'stat'), a('sp', 2, 'stat'), a('sp', 4, 'prob'), a('sp', 5, 'prob'), a('sp', 6, 'prob'), a('sp', 7, ''), a('sp', 8, 'prob')] }
  ];

  // ================= Exercices =================
  if (EX0) {
    var ang3 = function (s) { return '<span class="ov">' + s + '</span>'; };
    // rédactions pour le cosinus : seulement des outils de 4e
    var redCos = function (o) {
      return REDQ([o.pre + '<br>' + o.l + '<br>' + o.c, o.preF + '<br>' + o.l + '<br>' + o.c, o.pre + '<br>' + o.l2 + '<br>' + o.c2, o.pre + '<br>' + o.l3 + '<br>' + o.c3],
        'Une bonne rédaction avec le cosinus : on précise que le triangle est <b>rectangle</b> (et en quel sommet), on écrit <b>cos(angle) = côté adjacent ÷ hypoténuse</b> avec les bonnes longueurs, puis on calcule' + (o.angle ? ' l\'angle avec la touche cos<sup>−1</sup> de la calculatrice' : '') + '.');
    };

    var echelle = function () {
      var L = pick([4, 5, 6, 3.5, 4.5]), d = pick([0.8, 1, 1.2, 1.5, 1.4, 1.6]), an = Math.acos(d / L) / DEGR, h = Math.sqrt(L * L - d * d);
      if (an < 58 || an > 82 || Math.abs(an - 65) < .3 || Math.abs(an - 75) < .3) return null;
      var ok = an > 65 && an < 75, A = arr(an, 1), D = fmt(d), H = fmt(L);
      var f = svg(270, 200, Lg(30, 170, 240, 170) + Lg(200, 20, 200, 170, { w: 4 }) + Lg(120, 170, 200, 40, { c: '#8d6e63', w: 5 }) + mark(200, 170, -1, -1) + T(160, 186, D + ' m') + T(146, 92, H + ' m', { a: 'end' }) + arcA([120, 170], [200, 170], [200, 40], '?', { b: 1, s: 15, r: 20 }) + T(110, 184, 'A') + T(212, 184, 'B') + T(213, 40, 'C'));
      return { titre: 'L\'échelle contre le mur', intro: 'Une échelle [AC] de ' + H + ' m est appuyée contre un mur vertical [BC]. Son pied A est à ' + D + ' m du mur : le triangle ABC est rectangle en B.<br>Pour être utilisée sans danger, l\'échelle doit faire avec le sol un angle compris entre 65° et 75°.', fig: f, qs: [
        QN({ q: 'Calculer la mesure de l\'angle ' + ang3('BAC') + ' entre l\'échelle et le sol. Arrondir au dixième de degré.', val: an, tol: 0.051, a: fmt(A) + '°', unit: '°', ex: 'Le triangle ABC est rectangle en B :<br>cos(' + ang3('BAC') + ') = ' + fr('AB', 'AC') + ' = ' + fr(D, H) + '<br>' + ang3('BAC') + ' = cos<sup>−1</sup>(' + D + ' ÷ ' + H + ') ' + apb(an, 1) + '°</b>' }),
        redCos({ angle: 1, pre: 'Le triangle ABC est rectangle en B.', preF: 'Dans le triangle ABC :', l: 'cos(' + ang3('BAC') + ') = ' + fr('AB', 'AC') + ' = ' + fr(D, H), c: 'donc ' + ang3('BAC') + ' = cos<sup>−1</sup>(' + D + ' ÷ ' + H + ') ' + ap(an, 1) + '°.',
          l2: 'cos(' + ang3('BAC') + ') = ' + fr('AC', 'AB') + ' = ' + fr(H, D), c2: 'donc ' + ang3('BAC') + ' = cos<sup>−1</sup>(' + D + ' ÷ ' + H + ') ' + ap(an, 1) + '°.', l3: 'cos(' + ang3('BAC') + ') = ' + fr('AB', 'AC') + ' = ' + fr(D, H), c3: 'donc ' + ang3('BAC') + ' = cos(' + D + ' ÷ ' + H + ') ' + ap(Math.cos(d / L * DEGR), 1) + '°.' }),
        QQ({ q: 'L\'échelle est-elle placée sans danger ?', opts: ok ? ['Oui', 'Non'] : ['Non', 'Oui'], ex: fmt(A) + '° ' + (ok ? 'est' : 'n\'est pas') + ' compris entre 65° et 75° : <b>' + (ok ? 'oui' : 'non') + '</b>.' }),
        QN({ q: 'À quelle hauteur BC l\'échelle touche-t-elle le mur ? Donner la réponse en mètres, arrondie au centième.', val: h, tol: 0.0051, a: fmt(arr(h, 2)) + ' m', unit: 'm', ex: 'Le triangle ABC est rectangle en B. D\'après le théorème de Pythagore :<br>AC² = AB² + BC²<br>BC² = ' + H + '² − ' + D + '² = ' + fmt(rnd(L * L - d * d)) + '<br>BC = √' + fmt(rnd(L * L - d * d)) + ' ' + apb(h, 2) + ' m</b>' }),
        redPy({ pre: 'Le triangle ABC est rectangle en B.<br>', sans: 'Dans le triangle ABC :<br>', h: ['AC', L], o: ['AB', d], c: 'BC', u: 'm', d: 2 })] };
    };

    var tyrolienne = function () {
      var z = pick([[90, 15], [120, 16], [100, 20], [80, 16], [120, 20], [150, 25], [105, 15]]), L = z[0], t = z[1], al = pick([7, 8, 9, 10, 11, 12]), v = L / t, k = rnd(v * 3.6);
      var B = L * Math.cos(al * DEGR), b = arr(B, 1), h = Math.sqrt(L * L - B * B), h2 = Math.sqrt(L * L - b * b), lim = pick([20, 25, 30]); if (!(k !== lim)) return null;
      var f = svg(330, 150, Pg([[45, 30], [45, 118], [290, 118]], { f: '#e8f5e9' }) + mark(45, 118, 1, -1) + T(33, 24, 'A') + T(33, 126, 'C') + T(303, 126, 'B') + T(178, 62, L + ' m', { a: 'start' }) + arcA([290, 118], [45, 118], [45, 30], al + '°', { r: 52, k: 15, g: 32 }));
      return { titre: 'La tyrolienne', intro: 'Dans un parc de loisirs, une tyrolienne relie le haut A d\'une plateforme au point d\'arrivée B, au niveau du sol. Le point C est au sol, à la verticale de A : le triangle ABC est rectangle en C.<br>Le câble [AB] mesure ' + L + ' m et l\'angle ' + ang3('ABC') + ' mesure ' + al + '° (la figure n\'est pas à l\'échelle).', fig: f, qs: [
        QN({ q: 'Calculer la distance BC, arrondie au dixième de mètre.', val: B, tol: 0.051, a: fmt(b) + ' m', unit: 'm', ex: 'Le triangle ABC est rectangle en C :<br>cos(' + ang3('ABC') + ') = ' + fr('BC', 'AB') + ' donc cos(' + al + '°) = ' + fr('BC', L) + '<br>BC = ' + L + ' × cos(' + al + '°) ≈ <b>' + fmt(b) + ' m</b>' }),
        redCos({ pre: 'Le triangle ABC est rectangle en C.', preF: 'Dans le triangle ABC :', l: 'cos(' + ang3('ABC') + ') = ' + fr('BC', 'AB'), c: 'donc BC = ' + L + ' × cos(' + al + '°) ≈ ' + fmt(b) + ' m.',
          l2: 'cos(' + ang3('ABC') + ') = ' + fr('AB', 'BC'), c2: 'donc BC = ' + L + ' ÷ cos(' + al + '°) ≈ ' + fmt(arr(L / Math.cos(al * DEGR), 1)) + ' m.', l3: 'cos(' + ang3('ABC') + ') = ' + fr('AC', 'AB'), c3: 'donc BC = ' + L + ' × cos(' + al + '°) ≈ ' + fmt(b) + ' m.' }),
        QN(deux({ q: 'Calculer la hauteur AC de la plateforme, arrondie au dixième de mètre.', ex: 'Le triangle ABC est rectangle en C. D\'après le théorème de Pythagore : AB² = AC² + BC², donc AC² = AB² − BC².<br>Avec la valeur non arrondie de BC (calculatrice) : AC = √(' + L + '² − (' + L + ' × cos(' + al + '°))²) ≈ <b>' + fmt(arr(h, 1)) + ' m</b>' + deuxT(h, h2, 1, 'm', '√(' + L + '² − ' + fmt(b) + '²)', 'BC ≈ ' + fmt(b) + ' m') }, h, h2, 1, 'm')),
        QN({ q: 'La descente dure ' + t + ' secondes. Calculer la vitesse moyenne, en m/s.', val: v, unit: 'm/s', ex: 'v = ' + fr('d', 't') + ' = ' + fr(L, t) + ' = <b>' + fmt(v) + ' m/s</b>' }),
        QQ({ q: 'Pour accueillir les enfants, la vitesse moyenne ne doit pas dépasser ' + lim + ' km/h. Est-ce le cas ?', opts: k < lim ? ['Oui', 'Non'] : ['Non', 'Oui'], ex: 'En 1 s, on parcourt ' + fmt(v) + ' m. En 1 h, c\'est-à-dire 3 600 s : ' + fmt(v) + ' × 3 600 = ' + fmt(v * 3600) + ' m = ' + fmt(k) + ' km.<br>La vitesse moyenne est ' + fmt(k) + ' km/h, et ' + fmt(k) + ' ' + (k < lim ? '&lt;' : '&gt;') + ' ' + lim + ' : <b>' + (k < lim ? 'oui' : 'non') + '</b>.' })] };
    };

    var arbre = function () {
      var DE = pick([1.6, 1.8, 2, 1.5]), AE = pick([2, 2.4, 2.5, 3]), k = pick([4, 5, 6, 7]); if (DE === AE) return null; var BC = rnd(DE * k), AC = rnd(AE * k), AB2 = rnd(BC * BC + AC * AC), AB = Math.sqrt(AB2), m = rnd(BC + pick([-1.5, -0.8, 0.7, 1.2, 2])), ok = m > BC;
      var f = svg(330, 185, Lg(20, 155, 318, 155) + Lg(30, 155, 270, 28, { d: 1, w: 1.5 }) + '<path d="M248 62 Q236 28 270 26 Q304 28 292 62 Q304 96 270 96 Q236 96 248 62 Z" fill="#c8e6c9" stroke="#14213d" stroke-width="1.5"/>' + Lg(270, 28, 270, 155, { w: 3, c: '#8d6e63' }) + Lg(120, 107.4, 120, 155, { w: 3, c: '#c2185b' }) + mark(120, 155, 1, -1) + mark(270, 155, -1, -1) + T(24, 170, 'A') + T(120, 170, 'E') + T(270, 170, 'C') + T(112, 93, 'D') + T(270, 13, 'B'));
      return { titre: 'La hauteur de l\'arbre', intro: 'Pour mesurer un arbre [BC], on plante un bâton [DE] de façon que l\'ombre du bâton et celle de l\'arbre se terminent au même point A (la figure n\'est pas à l\'échelle).<br>• Les points A, E, C sont alignés sur le sol ; les points A, D, B sont alignés.<br>• Le bâton et l\'arbre sont perpendiculaires au sol.<br>• DE = ' + fmt(DE) + ' m ; AE = ' + fmt(AE) + ' m ; AC = ' + fmt(AC) + ' m.', fig: f, qs: [
        QQ({ q: 'Pourquoi les droites (DE) et (BC) sont-elles parallèles ?', opts: ['Elles sont toutes les deux perpendiculaires à la droite (AC)', 'D\'après le théorème de Thalès', 'D\'après le théorème de Pythagore', 'Parce que les points A, D et B sont alignés'], ex: '(DE) ⊥ (AC) et (BC) ⊥ (AC) : <b>si deux droites sont perpendiculaires à une même droite, alors elles sont parallèles</b>.' }),
        QN({ q: 'Calculer la hauteur BC de l\'arbre.', val: BC, unit: 'm', ex: 'D est sur [AB], E est sur [AC] et (DE) // (BC). D\'après le théorème de Thalès :<br>' + fr('AD', 'AB') + ' = ' + fr('AE', 'AC') + ' = ' + fr('DE', 'BC') + ' donc ' + fr(fmt(AE), fmt(AC)) + ' = ' + fr(fmt(DE), 'BC') + '<br>BC = ' + fmt(DE) + ' × ' + fmt(AC) + ' ÷ ' + fmt(AE) + ' = <b>' + fmt(BC) + ' m</b>' }),
        redTh({ al: 'Les points A, D, B et A, E, C sont alignés', par: ['DE', 'BC'], R: [['AD', 'AB'], ['AE', 'AC'], ['DE', 'BC']], calc: 'donc ' + fr(fmt(AE), fmt(AC)) + ' = ' + fr(fmt(DE), 'BC') + ' et BC = ' + fmt(DE) + ' × ' + fmt(AC) + ' ÷ ' + fmt(AE) + ' = ' + fmt(BC) + ' m.', Rf: [['AD', 'AB'], ['AE', 'AC'], ['BC', 'DE']], calcF: 'donc ' + fr(fmt(AE), fmt(AC)) + ' = ' + fr('BC', fmt(DE)) + ' et BC = ' + fmt(DE) + ' × ' + fmt(AE) + ' ÷ ' + fmt(AC) + ' ' + ap(DE / k, 2) + ' m.' }),
        QN({ q: 'Calculer la distance AB, arrondie au dixième de mètre.', val: AB, tol: 0.051, a: fmt(arr(AB, 1)) + ' m', unit: 'm', ex: 'L\'arbre est perpendiculaire au sol : le triangle ABC est rectangle en C. D\'après le théorème de Pythagore :<br>AB² = AC² + BC² = ' + fmt(AC) + '² + ' + fmt(BC) + '² = ' + fmt(AB2) + '<br>AB = √' + fmt(AB2) + ' ' + apb(AB, 1) + ' m</b>' }),
        QQ({ q: 'Une cabane se trouve à ' + fmt(m) + ' m du pied de l\'arbre. Si l\'arbre tombe, peut-il toucher la cabane ?', opts: ok ? ['Non', 'Oui'] : ['Oui', 'Non'], ex: 'L\'arbre mesure ' + fmt(BC) + ' m et la cabane est à ' + fmt(m) + ' m : ' + fmt(BC) + ' ' + (ok ? '&lt;' : '&gt;') + ' ' + fmt(m) + ', donc <b>' + (ok ? 'non' : 'oui') + '</b>.' })] };
    };

    var pyramide = function () {
      var c = pick([20, 24, 30, 32, 36]), h = pick([12, 15, 18, 20, 21]); if (h > c * .8 || h < c * .45 || c * c * h % 3) return null; var B = c * c, V = B * h / 3, S2 = h * h + c * c / 4, s = Math.sqrt(S2), s1 = arr(s, 1), A = 2 * c * s, e = pick([50, 100, 200]);
      var P = { A: [40, 150], B: [185, 150], C: [250, 105], D: [105, 105], S: [145, 20], O: [145, 127.5], H: [217.5, 127.5] }, l = function (u, v, o) { return Lg(P[u][0], P[u][1], P[v][0], P[v][1], o); };
      var f = svg(290, 178, l('A', 'D', { d: 1, w: 1.5 }) + l('D', 'C', { d: 1, w: 1.5 }) + l('S', 'D', { d: 1, w: 1.5 }) + l('S', 'O', { d: 1, w: 1.5, c: '#c2185b' }) + l('O', 'H', { d: 1, w: 1.5, c: '#c2185b' }) + l('S', 'H', { w: 1.5, c: '#c2185b' }) + l('A', 'B') + l('B', 'C') + l('S', 'A') + l('S', 'B') + l('S', 'C') + '<path d="M145 117.5 h10 v10" fill="none" stroke="#c2185b" stroke-width="1.5"/>' + T(145, 8, 'S') + T(29, 158, 'A') + T(188, 165, 'B') + T(262, 103, 'C') + T(92, 98, 'D') + T(134, 134, 'O') + T(231, 135, 'H'));
      return { titre: 'La pyramide du musée', intro: 'L\'entrée d\'un musée est une pyramide de verre SABCD (la figure n\'est pas à l\'échelle).<br>• La base ABCD est un carré de centre O et de côté ' + c + ' m.<br>• La hauteur [SO] mesure ' + h + ' m.<br>• H est le milieu de [BC] : OH = ' + c / 2 + ' m et le triangle SOH est rectangle en O.<br>Rappel : volume d\'une pyramide V = ' + fr(1, 3) + ' × aire de la base × hauteur.', fig: f, qs: [
        QN({ q: 'Calculer le volume de cette pyramide.', val: V, unit: 'm³', ex: 'Aire de la base : ' + c + '² = ' + fmt(B) + ' m²<br>V = ' + fr(1, 3) + ' × ' + fmt(B) + ' × ' + h + ' = <b>' + fmt(V) + ' m³</b>' }),
        QN({ q: 'Calculer la longueur SH, arrondie au dixième de mètre.', val: s, tol: 0.051, a: fmt(s1) + ' m', unit: 'm', ex: 'Le triangle SOH est rectangle en O. D\'après le théorème de Pythagore :<br>SH² = SO² + OH² = ' + h + '² + ' + c / 2 + '² = ' + fmt(S2) + '<br>SH = √' + fmt(S2) + ' ' + apb(s, 1) + ' m</b>' }),
        redPy({ pre: 'Le triangle SOH est rectangle en O.<br>', sans: 'Dans le triangle SOH :<br>', a: ['SO', h], b: ['OH', c / 2], c: 'SH', u: 'm', d: 1 }),
        QN(deux({ q: 'Les 4 faces latérales sont en verre. Ce sont des triangles de même aire ; pour la face SBC, [SH] est la hauteur et [BC] la base. Calculer l\'aire totale de verre, arrondie au dixième de m².', ex: 'Aire d\'une face : ' + fr('BC × SH', 2) + ', donc aire totale = 4 × ' + fr('BC × SH', 2) + '.<br>Avec la valeur non arrondie de SH (calculatrice) : 4 × ' + fr(c + ' × √' + fmt(S2), 2) + ' ' + apb(A, 1) + ' m²</b>' + (ent(s) ? '' : deuxT(A, 2 * c * s1, 1, 'm²', '4 × ' + fr(c + ' × ' + fmt(s1), 2), 'SH ≈ ' + fmt(s1) + ' m')) }, A, 2 * c * s1, 1, 'm²')),
        QN({ q: 'La boutique vend une maquette de cette pyramide à l\'échelle ' + fr(1, e) + '. Quelle est la hauteur de la maquette, en cm ?', val: h * 100 / e, unit: 'cm', ex: 'À l\'échelle ' + fr(1, e) + ', les longueurs réelles sont divisées par ' + e + '.<br>' + h + ' m = ' + fmt(h * 100) + ' cm et ' + fmt(h * 100) + ' ÷ ' + e + ' = <b>' + fmt(h * 100 / e) + ' cm</b>' })] };
    };

    var glace = function () {
      var r = pick([2.5, 3]), h = pick([10, 11, 12, 13]), V = Math.PI * r * r * h / 3, v = arr(V, 1), bac = pick([2, 2.5, 4, 5]), n = Math.floor(bac * 1000 / V), px = pick([2, 2.5, 3]), co = pick([9, 12, 15]) * bac / 2.5; if (n !== Math.floor(bac * 1000 / v) || !ent(co * 2)) return null; var gain = rnd(n * px - co);
      var f = svg(190, 178, '<path d="M50 45 L85 160 L120 45" fill="#ffe0b2" stroke="#14213d" stroke-width="2" stroke-linejoin="round"/><ellipse cx="85" cy="45" rx="35" ry="10" fill="#fff3e0" stroke="#14213d" stroke-width="2"/>' + Lg(85, 45, 120, 45, { w: 1.5 }) + Lg(85, 45, 85, 160, { d: 1, w: 1.5 }) + T(102, 22, fmt(r) + ' cm') + Lg(136, 45, 136, 160, { w: 1.5 }) + Lg(131, 45, 141, 45, { w: 1.5 }) + Lg(131, 160, 141, 160, { w: 1.5 }) + T(145, 102, h + ' cm', { a: 'start' }));
      return { titre: 'Les cornets de glace', intro: 'Un glacier utilise des cornets en forme de cône de rayon ' + fmt(r) + ' cm et de hauteur ' + h + ' cm. Il les remplit de glace jusqu\'au bord, sans dépasser.<br>Rappels : volume d\'un cône V = ' + fr(1, 3) + ' × π × R² × h ; 1 L = 1 000 cm³.', fig: f, qs: [
        QN({ q: 'Calculer le volume d\'un cornet, arrondi au dixième de cm³.', val: V, tol: 0.051, a: fmt(v) + ' cm³', unit: 'cm³', ex: 'V = ' + fr(1, 3) + ' × π × ' + fmt(r) + '² × ' + h + ' ≈ <b>' + fmt(v) + ' cm³</b>' }),
        QN({ q: 'Le glacier a un bac de ' + fmt(bac) + ' L de glace. Combien de cornets entiers peut-il remplir ?', val: n, a: n + ' cornets', ex: fmt(bac) + ' L = ' + fmt(bac * 1000) + ' cm³<br>' + fmt(bac * 1000) + ' ÷ ' + fmt(v) + ' ≈ ' + fmt(arr(bac * 1000 / v, 2)) + '<br>Il peut remplir <b>' + n + ' cornets</b> entiers.' }),
        QN({ q: 'Le bac de glace lui a coûté ' + fmt(co) + ' €. Il vend chaque cornet ' + fmt(px) + ' €. Combien gagne-t-il s\'il vend tous ces cornets ? (On ne compte pas les autres dépenses.)', val: gain, unit: '€', ex: 'Recette : ' + n + ' × ' + fmt(px) + ' = ' + fmt(rnd(n * px)) + ' €<br>Gain : ' + fmt(rnd(n * px)) + ' − ' + fmt(co) + ' = <b>' + fmt(gain) + ' €</b>' }),
        QN({ q: 'Il choisit de baisser de 10 % le prix d\'un cornet. Quel est le nouveau prix ?', val: rnd(px * .9), unit: '€', ex: '10 % de ' + fmt(px) + ' € : ' + fmt(px) + ' × ' + fr(10, 100) + ' = ' + fmt(rnd(px * .1)) + ' €<br>Nouveau prix : ' + fmt(px) + ' − ' + fmt(rnd(px * .1)) + ' = <b>' + fmt(rnd(px * .9)) + ' €</b>' })] };
    };

    var quiz = function () {
      var b = pick([4, 5, 6]), m = pick([2, 3]), n = pick([15, 20, 25]), o = R(7, n - 6), f = R(3, n - o - 1), s = n - o - f, sc = b * o - m * f - s, sol = R(Math.ceil(n * .55), n - 3), S = b * sol - m * (n - sol); if (sol === o) return null;
      return { titre: 'Le jeu de questions', intro: 'Un jeu comporte ' + n + ' questions. Voici comment on compte les points :<br>• bonne réponse : ' + b + ' points ;<br>• mauvaise réponse : −' + m + ' points ;<br>• question sans réponse : −1 point.', qs: [
        QN({ q: 'Lina a donné ' + o + ' bonnes réponses et ' + f + ' mauvaises réponses. ' + (s > 1 ? 'Elle a laissé ' + s + ' questions sans réponse.' : 'Elle a laissé une question sans réponse.') + ' Quel est son score ?', val: sc, unit: 'points', ex: o + ' × ' + b + ' + ' + f + ' × (−' + m + ') + ' + s + ' × (−1)<br>= ' + o * b + ' − ' + f * m + ' − ' + s + ' = <b>' + fmt(sc) + ' points</b>' }),
        QN({ q: 'Quel est le score le plus bas possible à ce jeu ?', val: -m * n, unit: 'points', ex: 'Le pire résultat est obtenu avec ' + n + ' mauvaises réponses :<br>' + n + ' × (−' + m + ') = <b>−' + m * n + ' points</b>' }),
        QQ({ q: 'Tom a répondu aux ' + n + ' questions. On note x le nombre de ses bonnes réponses. Quelle expression donne son score ?', opts: [b + 'x − ' + m + '(' + n + ' − x)', b + 'x − ' + m + 'x', b + 'x + ' + m + '(' + n + ' − x)', b + 'x − ' + m * n], ex: 'Tom a x bonnes réponses, donc ' + n + ' − x mauvaises réponses.<br>Score : x × ' + b + ' + (' + n + ' − x) × (−' + m + ') = <b>' + b + 'x − ' + m + '(' + n + ' − x)</b>' }),
        QQ({ q: 'Développer et réduire cette expression.', opts: [(b + m) + 'x − ' + m * n, (b - m) + 'x − ' + m * n, (b + m) + 'x + ' + m * n, (b + m) + 'x − ' + n], ex: b + 'x − ' + m + '(' + n + ' − x) = ' + b + 'x − ' + m * n + ' + ' + m + 'x = <b>' + (b + m) + 'x − ' + m * n + '</b>' }),
        QN({ q: 'Tom a obtenu ' + fmt(S) + ' points. Combien a-t-il donné de bonnes réponses ?', val: sol, ex: 'On résout ' + (b + m) + 'x − ' + m * n + ' = ' + fmt(S) + '<br>' + (b + m) + 'x = ' + fmt(S) + ' + ' + m * n + ' = ' + (S + m * n) + '<br>x = ' + (S + m * n) + ' ÷ ' + (b + m) + ' = <b>' + sol + '</b>' })] };
    };

    var budget = function () {
      var q = pick([[1, 4], [2, 5], [1, 3], [3, 8], [1, 5], [3, 10]]), w = pick([[1, 2], [1, 3], [2, 3], [1, 4], [2, 5]]), r1 = [q[1] - q[0], q[1]], N2 = w[0] * r1[0], D2 = w[1] * r1[1], N3 = (w[1] - w[0]) * r1[0], T0 = D2 * pick([2, 3, 4, 5]); if (T0 < 60 || T0 > 300 || q[1] === w[1]) return null;
      var c = pick([['Sarah', 'Elle', 'un vêtement', 'un cadeau'], ['Yanis', 'Il', 'des chaussures', 'une place de concert'], ['Inès', 'Elle', 'un casque audio', 'des livres']]);
      return { titre: 'Les économies ' + deN(c[0]), intro: c[0] + ' a des économies. ' + c[1] + ' en dépense d\'abord ' + fr(q[0], q[1]) + ' pour acheter ' + c[2] + ', puis ' + fr(w[0], w[1]) + ' <b>de ce qui reste</b> pour ' + c[3] + '.', qs: [
        QN({ q: 'Quelle fraction de ses économies reste-t-il après le premier achat ?', val: r1[0] / r1[1], a: frs(r1[0], r1[1]), hint: 'Utilise la touche fraction', ex: '1 − ' + fr(q[0], q[1]) + ' = ' + fr(q[1], q[1]) + ' − ' + fr(q[0], q[1]) + ' = <b>' + frs(r1[0], r1[1]) + '</b>' }),
        QN({ q: 'Quelle fraction de ses économies de départ représente le deuxième achat ?', val: N2 / D2, a: frs(N2, D2), hint: 'Utilise la touche fraction', ex: 'Prendre ' + fr(w[0], w[1]) + ' de ' + frs(r1[0], r1[1]) + ', c\'est multiplier :<br>' + fr(w[0], w[1]) + ' × ' + fr(r1[0], r1[1]) + ' = ' + fr(N2, D2) + (gcd(N2, D2) > 1 ? ' = <b>' + frs(N2, D2) + '</b>' : '') }),
        QN({ q: 'Quelle fraction de ses économies de départ reste-t-il à la fin ?', val: N3 / D2, a: frs(N3, D2), hint: 'Utilise la touche fraction', ex: fr(r1[0], r1[1]) + ' − ' + frs(N2, D2) + ' = ' + fr(r1[0] * w[1], D2) + ' − ' + fr(N2, D2) + ' = ' + fr(N3, D2) + (gcd(N3, D2) > 1 ? ' = <b>' + frs(N3, D2) + '</b>' : '') }),
        QN({ q: c[0] + ' avait ' + T0 + ' € au départ. Combien d\'argent lui reste-t-il à la fin ?', val: T0 * N3 / D2, unit: '€', ex: frs(N3, D2) + ' × ' + T0 + ' = <b>' + fmt(T0 * N3 / D2) + ' €</b><br>Vérification : ' + T0 + ' − ' + fmt(T0 * q[0] / q[1]) + ' − ' + fmt(T0 * N2 / D2) + ' = ' + fmt(T0 * N3 / D2) })] };
    };
    var deN = function (n) { return (/^[AEIOUYÉ]/.test(n) && !/^Ya/.test(n) ? 'd\'' : 'de ') + n; };

    var lumiere = function () {
      var p = pick([['la Terre', 150000000, 1.5, 8, 500, '8 min 20 s', ['5 min 00 s', '8 min 33 s', '83 min 20 s']], ['Mars', 228000000, 2.28, 8, 760, '12 min 40 s', ['7 min 60 s', '12 min 67 s', '76 min 00 s']], ['Jupiter', 780000000, 7.8, 8, 2600, '43 min 20 s', ['26 min 00 s', '43 min 33 s', '4 min 20 s']]]), v = pick([15, 20, 25]), j = p[1] / v / 86400, sc = function (m, e) { return fmt(m) + ' × 10<sup>' + e + '</sup>'; };
      return { titre: 'La lumière du Soleil', intro: 'La lumière parcourt environ 3 × 10<sup>5</sup> km en une seconde. La distance entre le Soleil et ' + p[0] + ' est d\'environ ' + fmt(p[1]) + ' km.', qs: [
        QQ({ q: 'Quelle est l\'écriture scientifique de cette distance, en km ?', opts: [sc(p[2], p[3]), sc(rnd(p[2] * 10), p[3] - 1), sc(p[2], p[3] - 1), sc(rnd(p[2] / 10), p[3] + 1)], ex: fmt(p[1]) + ' = <b>' + sc(p[2], p[3]) + '</b> : un seul chiffre non nul avant la virgule.' }),
        QN({ q: 'Combien de secondes la lumière met-elle pour aller du Soleil à ' + p[0] + ' ?', val: p[4], unit: 's', ex: 't = ' + fr('d', 'v') + ' = ' + fr(sc(p[2], p[3]), '3 × 10<sup>5</sup>') + ' = ' + fr(fmt(p[1]), fmt(300000)) + ' = <b>' + fmt(p[4]) + ' s</b>' }),
        QQ({ q: 'Convertir cette durée en minutes et secondes.', opts: [p[5]].concat(p[6]), ex: fmt(p[4]) + ' = 60 × ' + Math.floor(p[4] / 60) + ' + ' + p[4] % 60 + ' donc la durée est <b>' + p[5] + '</b>.' }),
        QN({ q: 'Une sonde parcourt en moyenne ' + v + ' km par seconde. Combien de jours lui faudrait-il pour parcourir la même distance ? Arrondir au dixième.', val: j, tol: 0.051, a: fmt(arr(j, 1)) + ' jours', unit: 'jours', ex: 'En secondes : ' + fmt(p[1]) + ' ÷ ' + v + ' ' + ap(p[1] / v, 0) + ' s<br>Dans une journée, il y a 24 × 3 600 = 86 400 s.<br>' + fmt(arr(p[1] / v, 0)) + ' ÷ 86 400 ' + apb(j, 1) + ' jours</b>' }),
        QQ({ q: 'Une année-lumière est la distance parcourue par la lumière en 365 jours. En km, elle est environ égale à :', opts: ['9,5 × 10<sup>12</sup>', '1,1 × 10<sup>8</sup>', '2,6 × 10<sup>10</sup>', '9,5 × 10<sup>15</sup>'], ex: '3 × 10<sup>5</sup> × 365 × 24 × 3 600 = 9,460 8 × 10<sup>12</sup><br>Une année-lumière mesure environ <b>9,5 × 10<sup>12</sup> km</b>.' })] };
    };

    var perim = function () {
      var u = R(1, 4), c = R(4, 12), s = 2 * c - 3 * u, y = pick([3, 5, 6, 8]); if (s < 2 || s > 15 || s === y) return null; var P = 3 * (s + u);
      var f = svg(330, 150, Pg([[20, 118], [130, 118], [75, 22.7]]) + Lg(43, 67, 52, 73) + Lg(98, 73, 107, 67) + Lg(75, 113, 75, 123) + T(75, 136, 'x + ' + u) + Pg([[185, 40], [305, 40], [305, 105], [185, 105]], { f: '#e3f2fd' }) + '<path d="M185 95 h10 v10" fill="none" stroke="#14213d" stroke-width="1.5"/>' + '<path d="M295 105 v-10 h10 M185 50 h10 v-10" fill="none" stroke="#14213d" stroke-width="1.5"/>' + T(245, 122, 'x') + T(177, 73, String(c), { a: 'end' }));
      return { titre: 'Même périmètre', intro: 'On considère un triangle équilatéral de côté x + ' + u + ' et un rectangle dont les côtés mesurent x et ' + c + '. x est un nombre positif et les longueurs sont en centimètres.', fig: f, qs: [
        QN({ q: 'Calculer le périmètre du triangle pour x = ' + y + '.', val: 3 * (y + u), unit: 'cm', ex: 'Chaque côté mesure ' + y + ' + ' + u + ' = ' + (y + u) + ' cm.<br>Périmètre : 3 × ' + (y + u) + ' = <b>' + 3 * (y + u) + ' cm</b>' }),
        QQ({ q: 'Quelle expression développée donne le périmètre du triangle ?', opts: ['3x + ' + 3 * u, '3x + ' + u, 'x + ' + 3 * u, (3 + 3 * u) + 'x'], ex: '3 × (x + ' + u + ') = 3 × x + 3 × ' + u + ' = <b>3x + ' + 3 * u + '</b>' }),
        QQ({ q: 'Quelle expression développée donne le périmètre du rectangle ?', opts: ['2x + ' + 2 * c, 'x + ' + c, c + 'x', '2x + ' + c], ex: '2 × (x + ' + c + ') = <b>2x + ' + 2 * c + '</b><div class="exp">' + c + 'x est l\'aire du rectangle.</div>' }),
        QN({ q: 'Pour quelle valeur de x le triangle et le rectangle ont-ils le même périmètre ?', val: s, a: 'x = ' + s, ex: 'On résout l\'équation 3x + ' + 3 * u + ' = 2x + ' + 2 * c + '<br>3x − 2x = ' + 2 * c + ' − ' + 3 * u + '<br>x = <b>' + s + '</b>' }),
        QN({ q: 'Quel est alors ce périmètre ?', val: P, unit: 'cm', ex: 'Triangle : 3 × (' + s + ' + ' + u + ') = <b>' + P + ' cm</b><br>Vérification avec le rectangle : 2 × (' + s + ' + ' + c + ') = ' + 2 * (s + c) + ' cm' })] };
    };

    var allumettes = function () {
      var k = pick([3, 2]), n1 = pick([10, 12, 15, 20]), n2 = R(25, 60), F = function (n) { return k * n + 1; }, t = pick([75, 80, 90, 95, 100, 120, 150]), oui = (t - 1) % k === 0;
      var car = function (x0, n) { var o = ''; for (var i = 0; i < n; i++) o += k === 3 ? Lg(x0 + i * 26 + 3, 30, x0 + i * 26 + 23, 30, { w: 3, c: '#8d6e63' }) + Lg(x0 + i * 26 + 3, 58, x0 + i * 26 + 23, 58, { w: 3, c: '#8d6e63' }) + Lg(x0 + i * 26, 33, x0 + i * 26, 55, { w: 3, c: '#8d6e63' }) : (i % 2 ? Lg(x0 + i * 15 + 3, 30, x0 + i * 15 + 27, 30, { w: 3, c: '#8d6e63' }) : Lg(x0 + i * 15 + 3, 58, x0 + i * 15 + 27, 58, { w: 3, c: '#8d6e63' })) + (i % 2 ? Lg(x0 + i * 15 + 1.5, 33, x0 + i * 15 + 13.5, 55, { w: 3, c: '#8d6e63' }) : Lg(x0 + i * 15 + 1.5, 55, x0 + i * 15 + 13.5, 33, { w: 3, c: '#8d6e63' }));
        return o + (k === 3 ? Lg(x0 + n * 26, 33, x0 + n * 26, 55, { w: 3, c: '#8d6e63' }) : n % 2 ? Lg(x0 + n * 15 + 1.5, 33, x0 + n * 15 + 13.5, 55, { w: 3, c: '#8d6e63' }) : Lg(x0 + n * 15 + 1.5, 55, x0 + n * 15 + 13.5, 33, { w: 3, c: '#8d6e63' })); };
      var X = k === 3 ? [30, 112, 220] : [30, 115, 220], f = svg(320, 95, X.map(function (z, i) { return car(z, i + 1) + T(z + (k === 3 ? (i + 1) * 13 : (i + 2) * 7.5), 80, 'Étape ' + (i + 1), { s: 13 }); }).join(''));
      return { titre: 'Les allumettes', intro: 'On construit une suite de figures avec des allumettes. À chaque étape, on ajoute un ' + (k === 3 ? 'carré' : 'triangle') + '.', fig: f, qs: [
        QN({ q: 'Combien faut-il d\'allumettes à l\'étape 4 ?', val: F(4), ex: 'Étape 1 : ' + F(1) + ' ; étape 2 : ' + F(2) + ' ; étape 3 : ' + F(3) + '. On ajoute ' + k + ' allumettes à chaque étape.<br>Étape 4 : ' + F(3) + ' + ' + k + ' = <b>' + F(4) + '</b>' }),
        QQ({ q: 'Quelle expression donne le nombre d\'allumettes à l\'étape n ?', opts: [k + 'n + 1', (k + 1) + 'n', 'n + ' + k, k + 'n'], ex: 'Il y a une allumette au départ, puis ' + k + ' allumettes par ' + (k === 3 ? 'carré' : 'triangle') + ' : <b>' + k + 'n + 1</b><br>Vérification à l\'étape 3 : ' + k + ' × 3 + 1 = ' + F(3) + '.' }),
        QN({ q: 'Combien faut-il d\'allumettes à l\'étape ' + n1 + ' ?', val: F(n1), ex: 'On remplace n par ' + n1 + ' : ' + k + ' × ' + n1 + ' + 1 = <b>' + F(n1) + '</b>' }),
        QN({ q: 'On a utilisé exactement ' + F(n2) + ' allumettes pour une figure. À quelle étape correspond-elle ?', val: n2, a: 'l\'étape ' + n2, ex: 'On résout ' + k + 'n + 1 = ' + F(n2) + '<br>' + k + 'n = ' + F(n2) + ' − 1 = ' + (F(n2) - 1) + '<br>n = ' + (F(n2) - 1) + ' ÷ ' + k + ' = <b>' + n2 + '</b>' }),
        QQ({ q: 'Existe-t-il une étape qui utilise exactement ' + t + ' allumettes ?', opts: oui ? ['Oui', 'Non'] : ['Non', 'Oui'], ex: 'On résout ' + k + 'n + 1 = ' + t + ' : ' + k + 'n = ' + (t - 1) + ' et n = ' + (t - 1) + ' ÷ ' + k + ' ' + ap((t - 1) / k, 2) + '.<br>' + (oui ? 'C\'est un nombre entier : <b>oui</b>, à l\'étape ' + (t - 1) / k + '.' : 'Ce n\'est pas un nombre entier : <b>non</b>.') })] };
    };

    var notes = function () {
      var L = [R(7, 18), R(7, 18), R(7, 18), R(7, 18)], S = L.reduce(function (p, q) { return p + q; }, 0), M = S / 4, s = L.slice().sort(function (p, q) { return p - q; }), me = (s[1] + s[2]) / 2, ob = Math.floor(M) + 1, n5 = 5 * ob - S, ha = ob + pick([1, 2]), mx = (S + 20) / 5; if (n5 > 20 || n5 < 5 || ha === mx || s[1] === s[2] || me === M) return null; var p = pick(['Adam', 'Nour', 'Lucas', 'Jade']), oui = mx > ha;
      return { titre: 'La moyenne ' + deN(p), intro: 'Ce trimestre, ' + p + ' a obtenu quatre notes sur 20 en mathématiques, toutes de même coefficient :<br><b>' + L.join(' ; ') + '</b>', qs: [
        QN({ q: 'Calculer la moyenne de ces quatre notes.', val: M, ex: fr(L.join(' + '), 4) + ' = ' + fr(S, 4) + ' = <b>' + fmt(M) + '</b>' }),
        QN(medChk({ q: 'Donner une médiane de cette série.', ex: 'On range les notes dans l\'ordre croissant : ' + s.join(' ; ') + '.<br>' + medTxt(medInfo(L)) }, medInfo(L))),
        QN({ q: 'Il reste une note. Quelle note faut-il obtenir pour avoir exactement ' + ob + ' de moyenne ?', val: n5, ex: 'On note x la cinquième note.<br>' + fr(S + ' + x', 5) + ' = ' + ob + '<br>' + S + ' + x = 5 × ' + ob + ' = ' + 5 * ob + '<br>x = ' + 5 * ob + ' − ' + S + ' = <b>' + n5 + '</b>' }),
        QQ({ q: 'Est-il encore possible d\'avoir plus de ' + ha + ' de moyenne ?', opts: oui ? ['Oui', 'Non'] : ['Non', 'Oui'], ex: 'La meilleure note possible est 20 : ' + fr(S + ' + 20', 5) + ' = ' + fr(S + 20, 5) + ' = ' + fmt(mx) + '.<br>' + fmt(mx) + ' ' + (oui ? '&gt;' : '&lt;') + ' ' + ha + ' : <b>' + (oui ? 'oui' : 'non') + '</b>.' })] };
    };

    var rando = function () {
      var cm = pick([12, 14, 16, 18, 20, 24, 28, 30, 32]), e = pick([25000, 50000]), km = rnd(cm * e / 100000), v = pick([3, 4, 5]), t = km / v * 60, H = pick([8, 9, 10]), mn = pick([10, 15, 30, 40]), pc = pick([20, 25, 40, 60, 75]); if (!ent(t) || t < 65 || t > 260 || t % 60 === 0) return null;
      var hm = function (z) { return Math.floor(z / 60) + ' h ' + ('0' + z % 60).slice(-2); }, ar = H * 60 + mn + t, du = Math.floor(t / 60) + ' h ' + ('0' + t % 60).slice(-2) + ' min', d2 = km * pc / 100, vr = pick([[1.5, 90], [0.5, 30]]);
      return { titre: 'La randonnée', intro: 'Sur une carte à l\'échelle ' + fr(1, fmt(e)) + ', un sentier de randonnée mesure ' + cm + ' cm. Un groupe le parcourt à la vitesse moyenne de ' + v + ' km/h.', qs: [
        QN({ q: 'Quelle est la longueur réelle du sentier, en km ?', val: km, unit: 'km', ex: '1 cm sur la carte représente ' + fmt(e) + ' cm = ' + fmt(e / 100) + ' m = ' + fmt(e / 100000) + ' km.<br>' + cm + ' × ' + fmt(e / 100000) + ' = <b>' + fmt(km) + ' km</b>' }),
        QN({ q: 'Combien de minutes le groupe marche-t-il pour parcourir tout le sentier ?', val: t, unit: 'min', ex: 't = ' + fr('d', 'v') + ' = ' + fr(fmt(km), v) + ' h<br>' + fmt(km) + ' ÷ ' + v + ' × 60 = <b>' + fmt(t) + ' min</b>, soit ' + du + '.' }),
        QQ({ q: 'Le groupe part à ' + hm(H * 60 + mn) + ' et ne fait pas de pause. À quelle heure arrive-t-il ?', opts: [hm(ar), hm(ar + 60), hm(ar - 20), hm(ar + 10)], ex: hm(H * 60 + mn) + ' + ' + du + ' = <b>' + hm(ar) + '</b>' }),
        QN({ q: 'Une source se trouve à ' + pc + ' % du parcours. Quelle distance, en km, le groupe a-t-il parcourue quand il arrive à la source ? Arrondir au dixième.', val: d2, tol: 0.051, a: fmt(arr(d2, 1)) + ' km', unit: 'km', ex: fr(pc, 100) + ' × ' + fmt(km) + ' ' + apb(d2, 1) + ' km</b>' })] };
    };

    var calculs = function () {
      var P = function () { var d = R(2, 9), n = R(1, d + 3); return gcd(n, d) === 1 ? [n, d] : null; }, u = P(), v = P(), w = P(), y = P(), z = P(), t = P(); if (!u || !v || !w || !y || !z || !t || y[1] === z[1]) return null;
      var pn = v[0] * w[0], pd = v[1] * w[1], q = gcd(pn, pd), qn = pn / q, qd = pd / q, m = ppcm(u[1], qd), an = u[0] * m / u[1], bn = qn * m / qd, N = an + bn;
      var m2 = ppcm(y[1], z[1]), s1 = y[0] * m2 / y[1], s2 = z[0] * m2 / z[1], S = s1 + s2; if (qd === 1 || u[1] === qd || m > 60 || m2 > 45 || pd > 60 || t[0] === 1 || v[0] === 1 && w[0] === 1) return null;
      var a1 = R(2, 9), b1 = R(2, 5), c1 = R(2, 5), d1 = R(2, 5), e1 = R(d1 + 2, 12), hn = -a1 - b1 * c1, hd = d1 - e1; if (hn % hd) return null; var sol = hn / hd, I = N % m === 0;
      return { titre: 'Calculs et affirmations', intro: 'On considère les trois calculs suivants :<br>A = ' + fr(u[0], u[1]) + ' + ' + fr(v[0], v[1]) + ' × ' + fr(w[0], w[1]) + '<br>B = (' + fr(y[0], y[1]) + ' + ' + fr(z[0], z[1]) + ') ÷ ' + fr(t[0], t[1]) + '<br>C = ' + fr('−' + a1 + ' − ' + b1 + ' × ' + c1, d1 + ' − ' + e1) + '<br>Les fractions seront données sous forme irréductible.', qs: [
        QN({ q: 'Calculer A.', val: N / m, a: frs(N, m), hint: 'Utilise la touche fraction', ex: 'La multiplication est prioritaire : ' + fr(v[0], v[1]) + ' × ' + fr(w[0], w[1]) + ' = ' + fr(pn, pd) + (q > 1 ? ' = ' + fr(qn, qd) : '') + '<br>A = ' + fr(u[0], u[1]) + ' + ' + fr(qn, qd) + ' = ' + fr(an, m) + ' + ' + fr(bn, m) + ' = ' + fr(N, m) + (gcd(N, m) > 1 ? ' = <b>' + frs(N, m) + '</b>' : '') }),
        QQ({ q: 'Samy affirme : « Le résultat du calcul A est un nombre entier. » A-t-il raison ?', opts: I ? ['Oui', 'Non'] : ['Non', 'Oui'], ex: 'A = ' + frs(N, m) + ' : <b>' + (I ? 'Samy a raison' : 'ce n\'est pas un nombre entier, Samy a tort') + '</b>.' }),
        QN({ q: 'Calculer B.', val: S * t[1] / (m2 * t[0]), a: frs(S * t[1], m2 * t[0]), hint: 'Utilise la touche fraction', ex: 'On calcule d\'abord entre parenthèses : ' + fr(y[0], y[1]) + ' + ' + fr(z[0], z[1]) + ' = ' + fr(s1, m2) + ' + ' + fr(s2, m2) + ' = ' + fr(S, m2) + '<br>Diviser par une fraction, c\'est multiplier par son inverse :<br>B = ' + fr(S, m2) + ' × ' + fr(t[1], t[0]) + ' = ' + fr(S * t[1], m2 * t[0]) + (gcd(S * t[1], m2 * t[0]) > 1 ? ' = <b>' + frs(S * t[1], m2 * t[0]) + '</b>' : '') }),
        QN({ q: 'Calculer C.', val: sol, ex: 'Numérateur : −' + a1 + ' − ' + b1 * c1 + ' = ' + fmt(hn) + '<br>Dénominateur : ' + d1 + ' − ' + e1 + ' = ' + fmt(hd) + '<br>C = ' + fmt(hn) + ' ÷ ' + ps(hd) + ' = <b>' + fmt(sol) + '</b> (le quotient de deux nombres négatifs est positif)' }),
        QQ({ q: 'Zoé affirme : « Pour multiplier deux fractions, il faut d\'abord les mettre au même dénominateur. » A-t-elle raison ?', opts: ['Non', 'Oui'], ex: 'Le même dénominateur sert pour <b>additionner</b> ou <b>soustraire</b> des fractions. Pour multiplier, on multiplie les numérateurs entre eux et les dénominateurs entre eux : <b>Zoé a tort</b>.' })] };
    };

    var velo = function () {
      var z1 = pick([[30, 10], [40, 10], [50, 15], [30, 5], [40, 15]]), p = pick([10, 20]), z2 = pick([[30, 10], [40, 10], [20, 5], [40, 15], [30, 5]]), t1 = z1[0], d1 = z1[1], t2 = t1 + p, t3 = t2 + z2[0], d3 = d1 + z2[1], v1 = d1 / t1 * 60, v2 = z2[1] / z2[0] * 60; if (v1 === v2) return null;
      var X = function (t) { return 46 + t * 2.5; }, Y = function (d) { return 190 - d * 5; }, o = '', i;
      for (i = 0; i <= 11; i++) o += Lg(X(i * 10), Y(32), X(i * 10), Y(0), { c: '#cfd8dc', w: 1 }) + T(X(i * 10), 204, i * 10, { s: 12 });
      for (i = 0; i <= 6; i++) o += Lg(X(0), Y(i * 5), X(112), Y(i * 5), { c: '#cfd8dc', w: 1 }) + T(38, Y(i * 5), i * 5, { a: 'end', s: 12 });
      o += Lg(X(0), Y(0), X(113), Y(0)) + Lg(X(0), Y(0), X(0), Y(33)) + '<polyline points="' + [[0, 0], [t1, d1], [t2, d1], [t3, d3]].map(function (q) { return X(q[0]) + ',' + Y(q[1]); }).join(' ') + '" fill="none" stroke="#1565c0" stroke-width="3"/>' + T(46, 12, 'Distance parcourue (km)', { a: 'start', s: 13 }) + T(328, 222, 'Durée (min)', { a: 'end', s: 13 });
      return { titre: 'La sortie à vélo', intro: 'Le graphique donne la distance parcourue par Malia en fonction du temps écoulé depuis son départ. Elle a fait une pause pendant sa sortie.', fig: svg(338, 232, o), qs: [
        QN({ q: 'Quelle distance Malia a-t-elle parcourue en tout ?', val: d3, unit: 'km', ex: 'On lit l\'ordonnée du dernier point du graphique : <b>' + d3 + ' km</b>.' }),
        QN({ q: 'Combien de temps a duré la pause ?', val: p, unit: 'min', ex: 'Pendant la pause, la distance n\'augmente plus : le graphique est horizontal entre ' + t1 + ' min et ' + t2 + ' min.<br>' + t2 + ' − ' + t1 + ' = <b>' + p + ' min</b>' }),
        QQ({ q: 'La distance parcourue est-elle proportionnelle au temps écoulé ?', opts: ['Non', 'Oui'], ex: 'Une situation de proportionnalité est représentée par des points alignés avec l\'origine du repère. Ici, le graphique n\'est pas une droite : <b>non</b>.' }),
        QN({ q: 'Calculer la vitesse moyenne de Malia avant la pause, en km/h.' + (ent(v1 * 10) ? '' : ' Arrondir au dixième.'), val: v1, tol: 0.051, a: fmt(arr(v1, 1)) + ' km/h', unit: 'km/h', ex: 'Elle parcourt ' + d1 + ' km en ' + t1 + ' min.<br>v = ' + d1 + ' ÷ ' + t1 + ' × 60 ' + apb(v1, 1) + ' km/h</b>' }),
        QQ({ q: 'A-t-elle roulé plus vite avant ou après la pause ?', opts: v1 > v2 ? ['Avant la pause', 'Après la pause', 'À la même vitesse'] : ['Après la pause', 'Avant la pause', 'À la même vitesse'], ex: 'Après la pause, elle parcourt ' + d3 + ' − ' + d1 + ' = ' + z2[1] + ' km en ' + t3 + ' − ' + t2 + ' = ' + z2[0] + ' min : ' + z2[1] + ' ÷ ' + z2[0] + ' × 60 ' + ap(v2, 1) + ' km/h.<br>Avant la pause : ' + ap(v1, 1).replace('= ', '') + ' km/h. Elle a roulé plus vite <b>' + (v1 > v2 ? 'avant' : 'après') + ' la pause</b>.' })] };
    };

    EX = [
      { id: 'geo', nom: 'Pythagore, Thalès et cosinus', ic: '📐', gens: [
        g('cos pyth', echelle), g('cos pyth vit', tyrolienne), g('thal pyth', arbre), g('rec pyth', deuxTriangles), x('geo', 4, 'thal pyth'), x('geo', 6, 'pyth'), xp('geo', 3, 'pyth', { si: function (e) { var m = /bâton de (\d+) cm.*ABCD de (\d+) cm/.exec(e.intro); return +m[1] > +m[2]; } })] },
      { id: 'lit', nom: 'Calcul littéral et équations', ic: '🔤', gens: [
        g('litt equa', perim), g('litt equa', allumettes), x('prog', 0, 'litt equa rel'), x('prog', 2, 'litt equa rel'), x('prog', 3, 'litt rel'), x('fct', 2, 'litt equa prop', { mots: [[/ \(fonction affine\)/g, '']] }), xp('fct', 0, 'litt equa')] },
      { id: 'nb', nom: 'Nombres et problèmes', ic: '🔢', gens: [
        g('rel litt equa', quiz), g('frac', budget), g('frac rel', encore(calculs)), g('puis vit', lumiere), x('arith', 0, 'arith'), x('arith', 2, 'arith', ENS), x('arith', 3, 'arith', ENS), x('arith', 4, 'arith')] },
      { id: 'gr', nom: 'Volumes, vitesses et proportionnalité', ic: '🧊', gens: [
        g('vol pyth agr', pyramide), g('vol pct', glace), g('prop vit pct', rando), g('prop vit', velo), x('vol', 0, 'vol pct'), x('vol', 1, 'vit', ENS), x('vol', 5, 'vit', ENS), xp('fact', 1, 'prop', { mots: [[/f\(x\) = [\d,]+x, donc f\(\d+\) = /g, ''], [/^On admet que la masse/, 'On admet maintenant que la masse'], [/Calculer la masse pour (\d+) unités de volume/, 'Calculer la masse pour un volume de $1 (dans les unités du tableau)'], [/(=[A-Z\d+*]*)(\d+)\.(\d)/g, '$1$2,$3']] })] },
      { id: 'sta', nom: 'Statistiques et probabilités', ic: '📊', gens: [
        g('stat equa', notes), x('stat', 0, 'stat pct', { mots: [[/classe de 3e/, 'classe de 4e'], [/Moyenne pondérée : /, 'Moyenne pondérée :<br>'], [/ (≈|=) (<b>[\d,]+ cm<\/b>)$/, '<br>$1 $2']], si: function (e) { return e.qs[0].val <= 30 && e.qs[0].val >= 18; } }), x('stat', 2, 'stat pct', { sauf: /^On saisit les valeurs/ }), xp('stat', 1, 'stat pct'), x('proba', 0, 'prob arith'), x('proba', 1, 'prob arith'), x('proba', 2, 'prob'), xp('stat', 3, 'prob pct')] },
      { id: 'scr', nom: 'Programmes Scratch', ic: '🧩', gens: [
        x('scratch', 0, 'scr'), x('scratch', 1, 'scr'), x('scratch', 2, 'scr litt equa rel'), x('scratch', 3, 'scr'), x('scratch', 4, 'scr'), x('scratch', 6, 'scr')] }
    ];
  }

  // table des notions, au format attendu par sujet-pdf.js : [nom, automatismes, exercices]
  NOT4 = {};
  Object.keys(NOMS4).forEach(function (k) {
    var ids = function (L) { var o = []; (L || []).forEach(function (t) { t.gens.forEach(function (f, i) { if ((f.tg || '').split(' ').indexOf(k) >= 0) o.push(t.id + i); }); }); return o.join(' '); };
    NOT4[k] = [NOMS4[k], ids(TH), EX0 ? ids(EX) : ''];
  });

  // ---------- tirage d'un devoir dans l'appli, avec seulement les notions vues ----------
  function choix(L, n, obl) {
    var T = L.map(function (_, i) { return i; }).filter(function (t) { return permis(L, t); }), o = [];
    if (!T.length) return [];
    var A = shuf(T.slice()); (obl || []).slice().reverse().forEach(function (id) { var i = A.filter(function (t) { return L[t].id === id; })[0]; if (i != null) { A.splice(A.indexOf(i), 1); A.unshift(i); } });
    while (o.length < n) o = o.concat(A.slice(0, n - o.length)); // moins de thèmes que d'exercices : on repasse
    return o;
  }
  // géométrie et calcul littéral toujours présents quand ils ont été vus
  window.D4 = {
    obl: ['geo', 'lit'],
    autos: function () { var d = []; return shuf(choix(TH, 9)).map(function (t) { return gen(t, d); }); },
    exos: function () { var vus = {}; return choix(EX, 4, D4.obl).map(function (t) { var e, n = 0; do e = exo(t); while (e && vus[e.titre] && n++ < 40); if (e) vus[e.titre] = 1; return e; }); },
    permis: permis,
    // bloc « Notions pas encore vues » des menus
    bloc: function () {
      var S = sans(), n = S.length;
      return '<details class="d4"' + (D4.ouvert ? ' open' : '') + '><summary>Notions pas encore vues' + (n ? ' : ' + n + ' retirée' + (n > 1 ? 's' : '') : '') + '</summary><p>Touche les notions que tu n\'as pas encore vues en classe : elles ne seront pas dans les questions.</p><div class="d4c">' +
        Object.keys(NOMS4).map(function (k) { var o = S.indexOf(k) >= 0; return '<button data-k="' + k + '" aria-pressed="' + o + '"' + (o ? ' class="non"' : '') + '>' + (o ? '✕ ' : '') + '<span>' + NOMS4[k] + '</span></button>'; }).join('') + '</div></details>';
    },
    brancher: function (menu) {
      var z = document.querySelector('.d4c'); if (!z) return;
      document.querySelector('.d4').ontoggle = function () { D4.ouvert = this.open; };
      z.onclick = function (ev) { var b = ev.target.closest('button'); if (!b) return; var r = lireR(), S = sans(), i = S.indexOf(b.dataset.k); if (i < 0) S.push(b.dataset.k); else S.splice(i, 1); r.sans = S; try { localStorage.setItem(CLE, JSON.stringify(r)); } catch (e) {} var y = window.pageYOffset; D4.ouvert = true; menu(); window.scrollTo(0, y); };
    }
  };
  var st = document.createElement('style');
  st.textContent = '.d4{background:#fff;color:#14213d;border-radius:16px;padding:12px 14px;margin:12px 0;box-shadow:0 3px 0 rgba(0,0,0,.12);text-align:left}.d4 summary{font-weight:800;cursor:pointer;min-height:28px}.d4 p{margin:8px 0;font-size:15px}.d4c{display:flex;flex-wrap:wrap;margin:-4px}.d4c button{margin:4px;border:2px solid #14213d;background:#fff;color:#14213d;border-radius:999px;padding:9px 14px;font:700 15px Nunito,Arial,sans-serif;min-height:44px}.d4c .non{background:#eceff1;border-color:#90a4ae;color:#546e7a}.d4c .non span{text-decoration:line-through}';
  document.head.appendChild(st);
})();
