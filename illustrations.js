/* Petites illustrations des exercices type brevet (dessins maison, en SVG).
   Un dessin est ajouté seulement si l'exercice n'a ni figure, ni tableau. */
(function () {
  var N = '#14213d';
  function S(w, h, b) { return '<svg class="fig ill" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" xmlns="http://www.w3.org/2000/svg" font-family="Arial,sans-serif" font-size="14" aria-hidden="true">' + b + '</svg>'; }
  function P(d, f, w, s) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (s || N) + '" stroke-width="' + (w || 2) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function R(x, y, w, h, f, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + (f || 'none') + '" stroke="' + N + '" stroke-width="2"/>'; }
  function C(x, y, r, f, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (f || 'none') + '" stroke="' + N + '" stroke-width="' + (w || 2) + '"/>'; }
  function O(x, y, a, b, f) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + (f || 'none') + '" stroke="' + N + '" stroke-width="2"/>'; }
  function D(x1, y1, x2, y2) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + N + '" stroke-width="1.5" stroke-dasharray="5 4"/>'; }
  function T(x, y, t, a, s) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || 'middle') + '" dominant-baseline="middle"' + (s ? ' font-size="' + s + '" font-weight="700"' : '') + '>' + t + '</text>'; }
  function roue(x, y) { return C(x, y, 10, '#455a64') + C(x, y, 4, '#ffffff', 1.5); }
  function auto(f, haut) { return haut + P('M6 72 V56 Q6 50 14 49 L30 46 L44 28 Q46 25 51 25 H88 Q93 25 96 29 L110 46 L126 50 Q134 52 134 59 V72 Z', f) + P('M40 46 L51 32 H67 V46 Z M73 46 V32 H87 L99 46 Z', '#e3f2fd') + roue(35, 73) + roue(106, 73); }
  function bus(x, f) { return R(x, 14, 66, 44, f, 7) + R(x + 6, 21, 12, 13, '#e3f2fd', 2) + R(x + 22, 21, 12, 13, '#e3f2fd', 2) + R(x + 38, 21, 22, 13, '#e3f2fd', 2) + C(x + 17, 59, 7, '#455a64') + C(x + 50, 59, 7, '#455a64'); }
  function cylindre(r, h, mr, mh) { // rayon et hauteur en unités du dessin, mesures écrites
    var x = 74, y = 40, b = y + h;
    return S(x + r + 56, b + 24, P('M' + (x - r) + ' ' + y + ' V' + b + ' A' + r + ' 16 0 0 0 ' + (x + r) + ' ' + b + ' V' + y, '#e3f2fd') + O(x, y, r, 16, '#bbdefb') + P('M' + x + ' ' + y + ' H' + (x + r), '', 1.5) + C(x, y, 2, N, 1) + T(x + r / 2, y - 25, mr) + P('M' + (x + r + 9) + ' ' + y + ' V' + b + ' M' + (x + r + 5) + ' ' + y + ' h8 M' + (x + r + 5) + ' ' + b + ' h8', '', 1.5) + T(x + r + 16, y + h / 2, mh, 'start'));
  }
  function engrenage(x, y, r, n, f, d) { // roue de n dents, rayon proportionnel à n
    var p = [], a = 2 * Math.PI / n;
    for (var i = 0; i < n; i++) [[-.25, -2.5], [-.14, 2.5], [.14, 2.5], [.25, -2.5]].forEach(function (z) { var t = (i + z[0]) * a + d; p.push((x + (r + z[1]) * Math.cos(t)).toFixed(1) + ' ' + (y + (r + z[1]) * Math.sin(t)).toFixed(1)); });
    return P('M' + p.join(' L') + ' Z', f, 1.5) + C(x, y, 5, '#ffffff', 1.5);
  }
  function boules(L) { return L.map(function (b) { return C(b[0], b[1], 9, b[2]); }).join(''); }
  var RO = '#e57373', VE = '#81c784', BL = '#64b5f6', JA = '#ffd54f';
  function boite(x, c) { return P('M' + x + ' 34 L' + (x + 12) + ' 20 H' + (x + 62) + ' L' + (x + 50) + ' 34', '#efebe9') + boules([[x + 14, 32, c[0]], [x + 30, 29, c[1]], [x + 44, 32, c[2]]]) + R(x, 34, 50, 42, '#d7ccc8') + P('M' + (x + 50) + ' 34 L' + (x + 62) + ' 20 V62 L' + (x + 50) + ' 76', '#bcaaa4'); }
  var m = function (r, s) { return r.exec(s) || []; };

  var L = [
    [/^Acheter ou louer/, function () { return S(140, 88, auto(RO, '')); }],
    [/^Le taxi/, function () { return S(140, 88, auto(JA, R(56, 13, 28, 12, '#ffffff', 2)) + T(70, 19.5, 'TAXI', 0, 9)); }],
    [/temps de filtration/, function () { return S(140, 96, P('M6 44 L34 26 H134 L106 44 Z', '#90caf9') + P('M6 44 V70 H106 V44 M106 70 L134 52 V26', '#e3f2fd') + P('M30 38 q6 -5 12 0 t12 0 t12 0 M52 32 q6 -5 12 0 t12 0 t12 0', '', 1.5) + P('M96 47 V25 Q96 16 104 16 M112 41 V21 Q112 12 120 12 M96 38 L112 32 M96 30 L112 24', '', 2.5) + R(20, 52, 30, 11, '#ffffff', 5) + C(24, 57.5, 5.5, '#e53935') + P('M27 57.5 H40', '', 3, '#e53935')); }],
    [/^Temps passé sur les réseaux/, function () { return S(100, 100, R(26, 6, 48, 88, '#455a64', 8) + R(31, 16, 38, 64, '#ffffff', 1) + C(50, 87, 3, '#ffffff', 1) + P('M37 24 h22 q4 0 4 4 v7 q0 4 -4 4 h-13 l-6 6 v-6 h-3 q-3 0 -3 -4 v-7 q0 -4 3 -4 Z', '#bbdefb', 1.5) + P('M50 72 C32 60 40 48 50 56 C60 48 68 60 50 72 Z', RO, 1.5)); }],
    [/^L'urne/, function () { return S(120, 104, P('M34 22 Q10 46 24 78 Q30 94 60 94 Q90 94 96 78 Q110 46 86 22 Z', '#e3f2fd') + boules([[36, 74, RO], [55, 82, JA], [75, 80, BL], [84, 63, VE], [52, 60, BL], [66, 60, RO], [33, 54, VE], [79, 45, JA]]) + O(60, 20, 28, 8, '#ffffff')); }],
    [/^Le dé à (\d+)/, function (e) {
      var n = +m(/(\d+) faces/, e.titre)[1], c = 50, p = function (k, r, d) { var q = []; for (var i = 0; i < k; i++) { var a = (d + i * 360 / k) * Math.PI / 180; q.push([+(c + r * Math.cos(a)).toFixed(1), +(c + r * Math.sin(a)).toFixed(1)]); } return q; }, z = function (q, f) { return P('M' + q.map(function (v) { return v.join(' '); }).join(' L') + ' Z', f); }, l = function (a, b) { return P('M' + a.join(' ') + ' L' + b.join(' ')); }, g = '';
      if (n === 12) { var A = p(10, 44, -90), B = p(5, 25, -90); g = z(A, '#ffcc80') + z(B, '#fff3e0') + B.map(function (b, i) { return l(b, A[2 * i]); }).join(''); }
      else if (n === 20) { var H = p(6, 44, -90), K = p(3, 26, -90); g = z(H, '#a5d6a7') + z(K, '#e8f5e9') + K.map(function (k, i) { return l(k, H[2 * i]) + l(k, H[(2 * i + 5) % 6]) + l(k, H[2 * i + 1]); }).join(''); }
      else if (n === 8) { var G = p(6, 44, -90); g = z(G, '#90caf9') + z([G[0], G[2], G[4]], '#e3f2fd'); }
      else { g = z([[50, 6], [94, 42], [94, 58], [50, 94], [6, 58], [6, 42]], '#ce93d8') + z([[50, 6], [72, 54], [50, 70], [28, 54]], '#f3e5f5') + l([28, 54], [6, 58]) + l([72, 54], [94, 58]) + l([50, 70], [50, 94]); }
      return S(100, 100, g + T(50, n === 10 ? 44 : n === 8 ? 58 : 52, n === 10 ? 7 : n === 8 ? 3 : 5, 0, 17));
    }],
    [/^Billes et sim/, function () { return S(74, 84, boite(6, [RO, VE, BL])); }],
    [/^Les deux boîtes/, function () { return S(148, 84, boite(6, [JA, JA, JA]) + boite(80, [BL, BL, BL])); }],
    [/^Le carrelage/, function () { var o = ''; for (var i = 0; i < 4; i++) for (var j = 0; j < 3; j++) if (i + j < 5) o += R(8 + i * 24, 8 + j * 24, 24, 24, (i + j) % 2 ? '#ffe0b2' : '#ffffff'); return S(124, 96, o + '<g transform="translate(84 58) rotate(14)">' + R(0, 0, 24, 24, '#ffe0b2') + '</g>'); }],
    [/^Les circuits d'ent/, function () { return S(100, 104, R(44, 6, 12, 10, '#b0bec5', 2) + P('M80 24 l7 7', '', 5) + C(50, 58, 38, '#ffffff', 4) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (i) { var a = i * Math.PI / 6; return P('M' + (50 + 33 * Math.cos(a)).toFixed(1) + ' ' + (58 + 33 * Math.sin(a)).toFixed(1) + ' L' + (50 + 28 * Math.cos(a)).toFixed(1) + ' ' + (58 + 28 * Math.sin(a)).toFixed(1)); }).join('') + P('M50 58 L66 40', '', 3, '#e53935') + C(50, 58, 3.5, N, 1)); }],
    [/^Départs sim/, function (e) {
      if (/manège/.test(e.intro)) { var ma = function (x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + P('M4 34 L40 8 L76 34 Z', '#ffcc80') + P('M28 34 L40 8 L52 34 Z', RO) + P('M40 8 V1 l9 3 l-9 3') + R(4, 34, 72, 7, '#ffffff') + P('M14 41 V78 M40 41 V78 M66 41 V78') + P('M7 62 q0 -6 7 -6 q7 0 7 6 q0 5 -7 5 q-7 0 -7 -5 Z', BL) + P('M33 58 q0 -6 7 -6 q7 0 7 6 q0 5 -7 5 q-7 0 -7 -5 Z', JA) + P('M59 62 q0 -6 7 -6 q7 0 7 6 q0 5 -7 5 q-7 0 -7 -5 Z', VE) + R(2, 78, 76, 8, '#ffcc80', 2) + '</g>'; }; return S(146, 92, ma(2, 32, .65) + ma(60, 2, 1)); }
      return S(148, 72, bus(4, RO) + bus(78, BL));
    }],
    [/^La course/, function () { return S(120, 96, P('M4 90 H116') + C(56, 16, 8, '#ffe0b2') + P('M52 28 L44 54', '', 7, '#e53935') + P('M52 31 L66 40 L76 33 M50 31 L36 36 L30 47', '', 4) + P('M44 55 L60 64 L56 84 L64 85 M44 55 L36 70 L20 72 L18 79', '', 5) + P('M98 90 V18 h16 l-5 7 l5 7 h-16', '#e57373')); }],
    [/^La vidange de la piscine|^Le bassin du zoo/, function (e) { var t = e.intro.replace(/<[^>]+>/g, '').replace(/\s/g, ' '), r = m(/rayon de ([\d,]+ m)/, t)[1], h = m(/hauteur de ([\d,]+ m)/, t)[1]; return r && h ? cylindre(58, 42, r, h) : ''; }],
    [/^Le chapeau/, function (e) { var t = e.intro.replace(/<[^>]+>/g, '').replace(/\s/g, ' '), r = m(/rayon de base ([\d,]+ cm)/, t)[1], h = m(/hauteur ([\d,]+ cm)/, t)[1]; return r && h ? S(176, 132, P('M20 100 L62 8 L104 100 A42 11 0 0 1 20 100', '#d1c4e9') + '<path d="M20 100 A42 11 0 0 1 104 100" fill="none" stroke="' + N + '" stroke-width="1.5" stroke-dasharray="5 4"/>' + D(62, 8, 62, 100) + D(62, 100, 104, 100) + P('M62 92 h8 v8', '', 1.5) + P('M114 8 V100 M110 8 h8 M110 100 h8', '', 1.5) + T(121, 54, h, 'start') + T(84, 122, r)) : ''; }],
    [/^Vitesses records/, function () { return S(148, 62, P('M4 52 H144 M4 58 H144', '', 1.5) + P('M4 14 H92 Q126 16 142 38 Q145 48 134 48 H4 Z', '#cfd8dc') + P('M4 38 H142 Q145 48 134 48 H4 Z', '#90caf9') + P('M100 20 Q114 22 124 31 H100 Z', '#e3f2fd') + [10, 28, 46, 64, 82].map(function (x) { return R(x, 21, 12, 10, '#e3f2fd', 2); }).join('')); }],
    [/^Cocktail/, function () { return S(100, 106, P('M27 34 L34 96 H66 L73 34', '#ffffff') + P('M29 48 L34 96 H66 L71 48 Z', '#ffcc80') + P('M24 34 H76') + P('M50 90 L62 10 H76', '', 3.5, '#e53935') + C(28, 30, 15, '#fff59d') + P('M28 18 V42 M16 30 H40 M20 22 L36 38 M36 22 L20 38', '', 1)); }],
    [/^Engrenage/, function (e) { var a = m(/roue de (\d+) dents[^]*roue de (\d+) dents/, e.intro), p = +a[1], g = +a[2]; if (!p || !g) return ''; var k = 88 / (p + g) * .72, r = p * k, G = g * k, y = G + 6; return S(Math.ceil(2 * (r + G) + 14), Math.ceil(2 * G + 12), engrenage(r + 6, y, r, p, '#ffcc80', 0) + engrenage(2 * r + G + 7, y, G, g, '#90caf9', Math.PI + Math.PI / g)); }],
    [/^Le béton/, function () { return S(130, 90, P('M4 84 H126') + P('M66 84 Q84 44 98 50 Q112 52 124 84 Z', '#ffe0b2') + P('M18 84 L14 40 Q14 34 20 34 L24 28 H50 L54 34 Q60 34 60 40 L56 84 Z', '#cfd8dc') + P('M20 34 H54') + T(37, 62, 'CIMENT', 0, 9)); }],
    [/^La carte de réd/, function () { return S(140, 84, P('M10 14 H130 V34 A8 8 0 0 0 130 50 V70 H10 V50 A8 8 0 0 0 10 34 Z', '#fff3e0') + '<line x1="100" y1="18" x2="100" y2="66" stroke="' + N + '" stroke-width="1.5" stroke-dasharray="4 4"/>' + P('M26 26 H72 Q86 30 90 44 Q90 48 84 48 H26 Z', '#90caf9') + R(32, 31, 10, 8, '#ffffff', 1) + R(47, 31, 10, 8, '#ffffff', 1) + P('M64 31 H73 Q79 34 82 39 H64 Z', '#ffffff', 1.5) + P('M22 55 H92')); }],
    [/^Peindre les ruches/, function (e) { return S(130, 108, P('M20 98 v7 M84 98 v7 M112 80 v7', '', 4) + P('M14 44 L42 26 H118 L90 44 Z', '#cfd8dc') + P('M14 44 V36 L42 18 H118 V26 M14 36 H90 V44 M90 36 L118 18', '#eceff1') + R(18, 44, 68, 54, '#ffe082') + P('M86 44 L114 26 V80 L86 98 Z', '#ffca28') + P('M38 98 v-7 h28 v7', '#5d4037') + P('M18 71 H86 L114 53', '', 1.5)); }],
    [/^La volière/, function () { return S(120, 108, P('M8 86 H112', '', 5, '#8d6e63') + P('M58 74 L44 104 L56 102 L68 76', '#64b5f6') + P('M46 30 Q46 10 64 10 Q80 10 82 28 Q86 56 72 78 Q50 74 46 48 Z', RO) + P('M58 40 Q48 58 58 76 Q76 64 72 42 Z', JA) + P('M81 22 Q94 22 92 38 Q86 36 82 32 Z', '#455a64') + C(70, 23, 3.5, '#ffffff', 1.5) + P('M62 80 v8 M70 79 v9', '', 3)); }],
    [/^La tombola/, function () { var t = function (f, n) { return P('M0 0 H78 V12 A6 6 0 0 0 78 24 V36 H0 V24 A6 6 0 0 0 0 12 Z', f) + '<line x1="58" y1="3" x2="58" y2="33" stroke="' + N + '" stroke-width="1.5" stroke-dasharray="3 3"/>' + T(31, 19, 'TOMBOLA', 0, 8) + T(67, 19, n, 0, 8); }; return S(126, 88, '<g transform="translate(34 6) rotate(14)">' + t('#ffe0b2', 'N°') + '</g><g transform="translate(8 42) rotate(-6)">' + t('#bbdefb', 'N°') + '</g>'); }]
  ];
  function dessin(e) {
    if (e.fig || /<svg|<table/.test(e.intro || '')) return '';
    for (var i = 0; i < L.length; i++) if (L[i][0].test(e.titre)) return L[i][1](e);
    return '';
  }
  [window.EX, window.EXP].forEach(function (X) {
    (X || []).forEach(function (t) {
      t.gens = t.gens.map(function (g) { var h = function () { var e = g.apply(this, arguments), f = e && e.qs ? dessin(e) : ''; if (f) e.fig = f; return e; }; h.tg = g.tg; return h; });
    });
  });
})();
