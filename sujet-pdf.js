/**
 * sujet-pdf.js — générateur de sujets type brevet au format PDF (sujet A, sujet B, corrigé).
 *
 * Chargé par brevet-blanc.html quand l'adresse contient « pdf=1 » : il réutilise les questions
 * de cette page (TH = automatismes, EX = exercices de la partie 2, série générale ou pro).
 * Les pages sont composées en HTML (l'aperçu), puis redessinées telles quelles dans un vrai PDF
 * (texte et figures vectoriels). Tout se passe sur l'appareil : rien n'est envoyé, ça marche hors ligne.
 */
(function () {
  'use strict';
  var POL = window.SPDF_POLICES, PW = 794, PH = 1123, PT = 72 / 96; // page A4 en pixels CSS
  var S = LS.get(KP + 'spdf', null) || { quoi: 'tout', ab: false, cor: 'fin' }; // réglages
  var ETAT = null; // { num, p1:[clés], p2:[clés], V:[{p1,p2}] }
  var FICH = [], TOUR = 0;

  // ================= 1. Choix des questions =================
  function txt(h) { var d = document.createElement('div'); d.innerHTML = String(h); return d.textContent; }
  function essai(f, avant) { // tire une version, différente de « avant » si possible
    var x = null;
    for (var n = 0; n < 300; n++) {
      var y = null; try { y = f(); } catch (e) { y = null; }
      if (!y) continue; x = x || y;
      if (laid(y)) continue;
      if (!avant || sig(y) !== sig(avant)) return y;
    }
    return x;
  }
  // tirages peu lisibles sur papier : 8,333333333 ou 0,142857142 (mais pas 0,0000201)
  function laid(x) { return (x.qs || [x]).some(function (q) { return /,\d*([1-9])\1{4,}|,[1-9]\d{6,}/.test([q.q, q.a, q.ex].concat(q.opts || []).join(' ').replace(/<svg[\s\S]*?<\/svg>/g, '')); }); }
  function sig(x) { return x.qs ? x.intro + '|' + x.qs.map(function (q) { return q.q + q.a; }).join('|') : x.q + '|' + x.a + '|' + (x.fig || ''); }
  function auto(cle, avant) {
    var q = essai(TH[cle[0]].gens[cle[1]], avant); q.th = TH[cle[0]].nom; return q;
  }
  function exer(cle, avant) {
    var e = essai(function () {
      var e = EX[cle[0]].gens[cle[1]]();
      return e && e.qs.every(function (q) { return q && (q.type !== 'qcm' || q.opts.length >= 2); }) ? e : null;
    }, avant);
    e.th = EX[cle[0]].nom; return e;
  }
  // choisit un modèle du thème t, en évitant ceux déjà pris
  function cle(L, t, pris) {
    var n = L[t].gens.length, K = [], i;
    for (i = 0; i < n; i++) if (!pris.some(function (p) { return p[0] === t && p[1] === i; })) K.push(i);
    return [t, K.length ? pick(K) : R(0, n - 1)];
  }
  function tirer() {
    var p1 = [], p2 = [], T = TH.map(function (_, i) { return i; }), L = T.slice(0, 9);
    while (L.length < 9) { var x = pick(T); if (L.filter(function (y) { return y === x; }).length < 2) L.push(x); }
    shuf(L).forEach(function (t) { p1.push(cle(TH, t, p1)); });
    shuf(EX.map(function (_, i) { return i; })).slice(0, 4).forEach(function (t) { p2.push(cle(EX, t, p2)); });
    ETAT = { num: R(10000, 99999), p1: p1, p2: p2, V: [{}, {}] };
    remplir();
  }
  function remplir() { // fabrique les questions manquantes des sujets A et B
    ETAT.V.forEach(function (v, k) {
      var a = ETAT.V[0];
      v.p1 = ETAT.p1.map(function (c, i) { return v.p1 && v.p1[i] || papierQ(auto(c, k ? a.p1[i]._src : null), false); });
      v.p2 = ETAT.p2.map(function (c, i) { return v.p2 && v.p2[i] || papierE(exer(c, k ? a.p2[i]._src : null)); });
    });
    // barème : comme dans l'appli, l'exercice le plus long vaut le plus de points
    var o = ETAT.p2.map(function (_, i) { return i; }).sort(function (x, y) { return ETAT.V[0].p2[x].nq - ETAT.V[0].p2[y].nq; });
    ETAT.pts = []; o.forEach(function (i, r) { ETAT.pts[i] = PTS[r]; });
  }

  // ================= 2. De l'écran au papier =================
  function net(h) { return colle(String(h).replace(/\bde entrées/g, 'd\'entrées').replace(/<span class="fl">[^<]*<\/span>/g, 'le drapeau')); }
  function colle(h) { return nw(h).replace(/(\d)\u00a0: (?=\d)/g, '$1\u00a0:\u00a0').replace(/ (?=€)/g, '\u00a0'); }
  function sansPiege(h) { // enlève les remarques qui parlent des réponses proposées à l'écran
    var d = document.createElement('div'); d.innerHTML = h;
    d.querySelectorAll('.exp').forEach(function (x) { x.remove(); }); return d.innerHTML;
  }
  function papierQ(q, ouvrable) {
    var r = { q: net(q.q), a: net(q.a), ex: net(q.ex || ''), fig: q.fig || '', th: q.th, _src: q };
    if (q.type === 'qcm') {
      var ON = /^(oui|non|vrai|faux)\b/i, plein = txt(q.q).trim(), garder = !ouvrable || /:$|formule|convient \?|égalité|quel rapport/i.test(plein);
      if (ouvrable && /aquarium/i.test(plein)) garder = false;
      if (ouvrable && ON.test(txt(q.opts[0]))) { garder = false; r.just = true; }
      if (garder) { r.opts = shuf(q.opts.slice()).map(net); }
      else { r.ex = sansPiege(r.ex); if (/^pourquoi/i.test(plein)) r.just = false; }
    }
    return r;
  }
  function papierE(e) {
    var o = { titre: net(e.titre), intro: net(e.intro), fig: e.fig || '', th: e.th, qs: [], nq: e.qs.length, _src: e };
    var fin = !o.fig && /^([\s\S]*?)(?:<br>)?(<svg[\s\S]*<\/svg>)\s*$/.exec(o.intro);
    if (fin && fin[2].split('<svg').length === 2 && txt(fin[1]).trim()) { o.intro = fin[1]; o.fig = fin[2]; }
    e.qs.forEach(function (q) {
      var t = txt(q.q);
      // « Choisis la rédaction » : sur papier, l'élève rédige ; la bonne rédaction passe dans le corrigé
      if (/^Choisis la rédaction/.test(t)) { var p = o.qs[o.qs.length - 1]; if (p) { p.just = true; p.red = net(q.opts[0]); } return; }
      if (/^On saisit les valeurs de cette série/.test(t)) return; // plage de cellules fixe, inadaptée au papier
      o.qs.push(papierQ(q, true));
    });
    return o;
  }

  // ================= 3. Composition des pages =================
  var CSS = '.pg{position:relative;width:794px;height:1123px;background:#fff;color:#111;font:17.4px/1.42 "MEM Sans",Arial,sans-serif;overflow:hidden;text-align:left;font-kerning:none;font-variant-ligatures:none;-webkit-text-size-adjust:100%;text-size-adjust:100%}' +
    '.pg *{box-sizing:border-box;box-shadow:none!important}.pg b,.pg strong,.pg th{font-weight:700}' +
    '.pg .z{position:absolute;left:45px;right:45px;top:62px;bottom:58px}.pg .z>div{margin-bottom:14px}.pg .z.sr>div{margin-bottom:7px}' +
    '.pg .ht,.pg .bs{position:absolute;left:45px;right:45px;display:flex;justify-content:space-between;font-size:13px;color:#555}.pg .ht{top:30px}.pg .bs{bottom:26px}' +
    '.pg .ti{text-align:center;color:#1f4e79;font-weight:700;font-size:28px;line-height:1.25}.pg .st{text-align:center;font-size:18px;margin-top:3px}' +
    '.pg .el{display:flex;gap:18px;font-size:17.4px}.pg .el span{border-bottom:1px solid #777;padding-bottom:4px;height:32px}.pg .el .e1{flex:3}.pg .el .e2{flex:3}.pg .el .e3{flex:1.4}' +
    '.pg .pa{background:#e8f0f8;border-left:6px solid #1f4e79;padding:9px 14px}.pg .pa .pt{font-weight:700;font-size:20px;color:#1f4e79}' +
    '.pg .q1{display:flex;border:1.5px solid #1f4e79}.pg .q1 .n{flex:none;width:42px;background:#1f4e79;color:#fff;font-weight:700;text-align:center;padding-top:9px}' +
    '.pg .q1 .c{flex:1;min-width:0;padding:9px 12px;display:flex;align-items:center;gap:12px}.pg .q1 .c>.tx{flex:1;min-width:0}.pg .q1 .r{flex:none;width:140px;border-left:1.5px solid #1f4e79;padding:7px 10px;font-size:15px;color:#444;min-height:62px}' +
    '.pg .bx{border:1.5px solid #1f4e79}.pg .bx>.bd{background:#1f4e79;color:#fff;font-weight:700;padding:5px 12px;display:flex;justify-content:space-between;gap:12px}.pg .bx>.bd span{white-space:nowrap}.pg .bx>.cp{padding:9px 12px 10px}' +
    '.pg .duo{display:flex;gap:14px;align-items:center}.pg .duo>.tx{flex:1;min-width:0}.pg .duo>.fg{flex:none}.pg .fg svg{display:block;height:auto}.pg .fg.ct{display:flex;justify-content:center;margin:6px 0}' +
    '.pg .li{display:flex;margin-top:7px}.pg .li>.no{flex:none;width:28px;font-weight:700;color:#1f4e79}.pg .li>.tx{flex:1;min-width:0}' +
    '.pg .op{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px;margin-top:5px}.pg .op.un{grid-template-columns:1fr}.pg .op.qu{grid-template-columns:repeat(4,auto);justify-content:space-between}.pg .op>div{display:flex;align-items:center;gap:8px}.pg .op .cs{flex:none;width:14px;height:14px;border:1.5px solid #111}.pg .op .ot{min-width:0}' +
    '.pg .rp{color:#1b5e20;font-weight:700}.pg .rr{margin-top:2px}.pg .ti2{font-weight:700;font-size:19px;color:#1f4e79;border-bottom:2px solid #1f4e79;padding-bottom:3px}' +
    '.pg table.bar{border-collapse:collapse;width:100%;font-size:16px}.pg table.bar td,.pg table.bar th{border:1px solid #1f4e79;padding:4px 6px;text-align:center}.pg table.bar th{background:#e8f0f8}' +
    '.pg .fr{margin:0 .12em}.pg .fr>span{font-size:.9em}.pg .fr>span:first-child{border-bottom:1.2px solid #111}.pg .rp .fr>span:first-child{border-bottom-color:#1b5e20}' +
    '.pg .ov::before{display:none}.pg .ov{padding-top:.3em}' +
    '.pg .hat0{position:absolute;left:0;top:0;width:100%;height:.3em;overflow:visible}' +
    '.pg .prog{background:#f3f6fa;border:1px solid #c5d3e2;border-radius:6px;font-size:17.4px;padding:6px 12px;margin:6px 0;line-height:1.42}' +
    '.pg table.tb,.pg table.tab,.pg table.tp{display:table;border-collapse:collapse;font-size:16px;margin:7px auto;max-width:100%}.pg table.tb td,.pg table.tb th,.pg table.tab td,.pg table.tab th,.pg table.tp td{border:1.5px solid #14213d;padding:4px 8px;font-size:16px;min-width:0;background:#fff;text-align:center}.pg table.tb th,.pg table.tab th{background:#e8f0f8;font-weight:700;white-space:normal}' +
    '.pg .sb{font:700 15px/1.25 "MEM Sans",Arial,sans-serif;margin:7px 0}.pg .sb .sv{font-weight:700}.pg .exp{color:#8a3b00;font-weight:400;margin-top:3px}.pg .ex b,.pg .rr b{font-weight:700}' +
    '.pg .cp svg:not(.hat0){display:block;margin-left:auto;margin-right:auto}.pg svg text,.pg .novx.tf{font-family:"MEM Sans",Arial,sans-serif}.pg .vx,.pg svg text .vx{font-family:"MEM Serif","Times New Roman",serif;font-style:normal;font-weight:400;font-size:1.12em}.pg .tfigs{gap:20px}.pg sup{font-size:.68em;line-height:0;vertical-align:.45em}.pg small{font-size:.92em;color:inherit}.pg i{font-style:normal}' +
    '#spm{position:absolute;left:-9000px;top:0;visibility:hidden}' +
    '.spv{position:relative;overflow:hidden;margin:10px auto;border-radius:6px;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.4)}.spv .pg{transform-origin:0 0;position:absolute;left:0;top:0}' +
    '.sprow{display:flex;align-items:center;gap:10px;background:var(--card);color:var(--ink);border-radius:12px;padding:8px 10px;margin:6px 0;font-size:15px;line-height:1.3}.sprow .t{flex:1;min-width:0}.sprow small{display:block;color:var(--muted)}.sprow button{flex:none;border:0;border-radius:10px;background:#e8eaf6;color:#1a237e;font-weight:700;font-size:15px;padding:10px 12px;min-height:44px;cursor:pointer}.sprow select{width:100%;margin-top:4px;font-size:16px;border:1px solid #c9bfa6;background:#fff;color:#14213d}' +
    '.spsum{cursor:pointer;font-weight:700;padding:10px 0;font-size:16px}a.big{text-decoration:none;text-align:center}.spmsg{min-height:22px;font-size:14px;opacity:.9;text-align:center}';

  function virg(x) { return String(x).replace('.', ','); }
  function choix(q) {
    if (!q.opts) return '';
    var m = Math.max.apply(null, q.opts.map(function (o) { return txt(o).length; }));
    return '<div class="op' + (m > 34 ? ' un' : m <= 7 && q.opts.length === 4 ? ' qu' : '') + '">' + q.opts.map(function (o) { return '<div><span class="cs"></span><span class="ot">' + o + '</span></div>'; }).join('') + '</div>';
  }
  function figure(f, max) { // figures ramenées à une largeur raisonnable
    if (!f) return '';
    return f.replace(/<svg([^>]*?) width="([\d.]+)"/, function (_, a, w) { return '<svg' + a + ' width="' + Math.min(+w, max) + '"'; });
  }
  function duo(t, f, max) { return f ? '<div class="duo"><div class="tx">' + t + '</div><div class="fg">' + figure(f, max) + '</div></div>' : t; }
  function blocQ1(q, n) {
    return '<div class="q1"><div class="n">' + n + '</div><div class="c"><div class="tx">' + q.q + choix(q) + '</div>' + (q.fig ? '<div class="fg">' + figure(q.fig, q.opts ? 300 : 280) + '</div>' : '') + '</div>' + (q.opts ? '' : '<div class="r">Réponse :</div>') + '</div>';
  }
  function ligneQ(q, n) {
    var j = q.just && !/justifi|expliqu/i.test(txt(q.q)) ? ' Justifier la réponse.' : '';
    return '<div class="li"><div class="no">' + n + '.</div><div class="tx">' + q.q + j + (q.fig ? '<div class="fg ct">' + figure(q.fig, 300) + '</div>' : '') + choix(q) + '</div></div>';
  }
  function cadreEx(e, n, pts, de, a, max) { // questions de..a (exercice trop long : coupé entre deux questions)
    var h = de ? '' : (e.fig ? (txt(e.intro).length > 60 && !/<svg|<table|class="progs"/.test(e.intro) ? duo(e.intro.replace('ci-dessous', 'ci-contre'), e.fig, max) : e.intro + '<div class="fg ct">' + figure(e.fig, max) + '</div>') : e.intro);
    for (var i = de; i < a; i++) h += ligneQ(e.qs[i], i + 1);
    return '<div class="bx"><div class="bd"><div>Exercice ' + n + ' – ' + e.titre + (de ? ' (suite)' : '') + '</div><span>' + (de ? '' : virg(pts) + ' points') + '</span></div><div class="cp">' + h + '</div></div>';
  }
  function corrQ(q, n) {
    var memo = q.red || q.ex;
    return '<div class="li"><div class="no">' + n + '.</div><div class="tx"><div class="rp">Réponse : ' + q.a + '</div>' + (memo ? '<div class="rr">' + memo + '</div>' : '') + '</div></div>';
  }

  var M = null; // page de mesure, hors écran
  function mesure(h) { M.innerHTML = h; hats(M); var r = 0, i; for (i = 0; i < M.children.length; i++) r += M.children[i].getBoundingClientRect().height + 14; return r; }
  var SERRE = 7; // espace gagné par bloc quand on resserre une page
  var HAUT = PH - 62 - 58 + 8;
  function hats(z) { // chapeau des angles : un petit tracé, identique à l'écran et dans le PDF
    z.querySelectorAll('.ov').forEach(function (o) { if (!o.querySelector('.hat0')) o.insertAdjacentHTML('afterbegin', '<svg class="hat0" viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M2 9 L50 2 L98 9" fill="none" stroke="currentColor" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg>'); });
  }
  // Remplit des pages avec des blocs insécables ; un bloc { lie:true } reste avec le suivant
  function pages(blocs) {
    var P = remplit(blocs, 0), Q = P.length > 1 && P[P.length - 1].length < 3 ? remplit(blocs, SERRE) : P; // évite une dernière page presque vide
    var sr = Q.length < P.length; if (sr) P = Q;
    return P.map(function (L) { var h = L.map(function (b) { return b.html; }).join(''); return sr ? '<!--serre-->' + h : h; });
  }
  function remplit(blocs, moins) {
    var P = [], cur = [], h = 0;
    for (var i = 0; i < blocs.length; i++) {
      var g = [blocs[i]]; while (blocs[i].lie && i + 1 < blocs.length) g.push(blocs[++i]);
      var t = g.reduce(function (s, b) { return s + (b.h || (b.h = mesure(b.html))) - moins; }, 0);
      if (cur.length && h + t > HAUT) { P.push(cur); cur = []; h = 0; }
      cur = cur.concat(g); h += t;
    }
    if (cur.length) P.push(cur);
    return P;
  }
  function exBlocs(e, n, pts) { // un exercice = un bloc ; s'il dépasse une page, figure réduite puis coupure entre deux questions
    var N = e.qs.length, T = [320, 270, 230], k, h;
    for (k = 0; k < T.length; k++) { h = cadreEx(e, n, pts, 0, N, T[k]); if (mesure(h) <= HAUT) return [{ html: h }]; }
    var out = [], de = 0;
    while (de < N) { var a = N; while (a > de + 1 && mesure(cadreEx(e, n, pts, de, a, 230)) > HAUT) a--; out.push({ html: cadreEx(e, n, pts, de, a, 230) }); de = a; }
    return out;
  }
  function permut(n) { if (!n) return [[]]; var r = []; permut(n - 1).forEach(function (p) { for (var i = 0; i <= p.length; i++) r.push(p.slice(0, i).concat([n - 1], p.slice(i))); }); return r; }
  var CONS2 = '<div class="pa"><div class="pt">' + (S.quoi === 'p2' ? '' : 'Partie 2 – ') + 'Raisonnement et résolution de problèmes (14 points)</div>Durée : 1 h 40. Calculatrice autorisée. Toutes les réponses doivent être justifiées, sauf indication contraire. 2 points sont réservés à la rédaction.</div>';

  function composer() { // → [{nom, pages:[html]}]
    var D = [], n = S.ab ? 2 : 1, av1 = S.quoi !== 'p2', av2 = S.quoi !== 'p1', serie = PRO ? 'professionnelle' : 'générale';
    var ordre = ETAT.ordre || [0, 1, 2, 3]; // gardé quand on change un exercice
    if (av2 && !ETAT.ordre) { // ordre des exercices qui laisse le moins de vide
      var tete = av1 ? CONS2 : entete('A') + CONS2, h0 = mesure(tete), H = ETAT.V[0].p2.map(function (e, i) { return exBlocs(e, i + 1, ETAT.pts[i]).map(function (b) { return mesure(b.html); }); }), mieux = 99;
      permut(4).forEach(function (p) {
        var c = h0, k = 1; p.forEach(function (i) { H[i].forEach(function (x) { if (c + x > HAUT) { k++; c = 0; } c += x; }); });
        var s = k + c / 1e4; if (s < mieux - 1e-9) { mieux = s; ordre = p; }
      });
    }
    function entete(l) {
      var duree = S.quoi === 'tout' ? '2 heures · 20 points' : S.quoi === 'p1' ? '20 minutes · 6 points' : '1 h 40 · 14 points';
      return '<div class="el"><span class="e1">Nom :</span><span class="e2">Prénom :</span><span class="e3">Classe :</span></div>' +
        '<div><div class="ti">' + (S.quoi === 'p1' ? 'Automatismes – type brevet' : S.quoi === 'p2' ? 'Problèmes – type brevet' : 'Brevet blanc de mathématiques') + '</div><div class="st">Série ' + serie + (S.ab ? ' · <b>Sujet ' + l + '</b>' : '') + ' · ' + duree + '</div></div>';
    }
    function sujetPages(v, l) {
      var P = [], B, tete = entete(l);
      if (av1) {
        B = [{ html: tete, lie: true }, { html: '<div class="pa"><div class="pt">' + (av2 ? 'Partie 1 – ' : '') + 'Automatismes (6 points)</div>Durée : 20 minutes. <b>Calculatrice interdite.</b> Répondre directement sur le sujet. Aucune justification n\'est demandée.</div>', lie: true }];
        v.p1.forEach(function (q, i) { B.push({ html: blocQ1(q, i + 1) }); });
        P = pages(B);
      }
      if (av2) {
        B = av1 ? [{ html: CONS2, lie: true }] : [{ html: tete, lie: true }, { html: CONS2, lie: true }];
        ordre.forEach(function (i, k) { B = B.concat(exBlocs(v.p2[i], k + 1, ETAT.pts[i])); });
        // l'en-tête ne doit pas forcer un premier exercice trop grand sur une page déjà entamée
        if (B.length && mesure(B[0].html) + (av1 ? 0 : mesure(B[1].html)) + mesure(B[av1 ? 1 : 2].html) > HAUT) B[av1 ? 0 : 1].lie = false;
        P = P.concat(pages(B));
      }
      return P;
    }
    function corrPages(v, l) {
      var B = [{ html: '<div><div class="ti">Corrigé' + (S.ab ? ' du sujet ' + l : '') + '</div><div class="st">Série ' + serie + ' · sujet n° ' + ETAT.num + '</div></div>', lie: true }];
      if (av1) { B.push({ html: '<div class="ti2">Automatismes</div>', lie: true }); v.p1.forEach(function (q, i) { B.push({ html: corrQ(q, i + 1) }); }); }
      if (av2) ordre.forEach(function (i, k) { B.push({ html: '<div class="ti2">Exercice ' + (k + 1) + ' – ' + v.p2[i].titre + '</div>', lie: true }); v.p2[i].qs.forEach(function (q, j) { B.push({ html: corrQ(q, j + 1) }); }); });
      return pages(B);
    }
    var suj = [], cor = [], k, l;
    for (k = 0; k < n; k++) {
      l = 'AB'[k];
      suj.push(habille(sujetPages(ETAT.V[k], l), (S.ab ? 'Sujet ' + l + ' · ' : '')));
      if (S.cor !== 'non') cor.push(habille(corrPages(ETAT.V[k], l), 'Corrigé' + (S.ab ? ' ' + l : '') + ' · '));
    }
    function habille(P, nom) {
      return P.map(function (h, i) {
        return '<div class="pg"><div class="ht"><span>Brevet · série ' + serie + '</span><span>' + nom + 'n° ' + ETAT.num + '</span></div><div class="z' + (/^<!--serre/.test(h) ? ' sr' : '') + '">' + h + '</div><div class="bs"><span>Maths en main</span><span>' + (i + 1) + ' / ' + P.length + '</span></div></div>';
      });
    }
    var plat = function (L) { return [].concat.apply([], L); }, base = (S.quoi === 'p1' ? 'Automatismes' : S.quoi === 'p2' ? 'Problèmes' : 'Brevet blanc') + (PRO ? ' pro ' : ' ') + ETAT.num;
    if (av2) ETAT.ordre = ordre;
    if (S.cor === 'fin') D.push({ nom: base + ' avec corrigé.pdf', lib: 'le PDF (sujet' + (S.ab ? 's A et B' : '') + ' + corrigé)', pages: plat(suj).concat(plat(cor)) });
    else { D.push({ nom: base + '.pdf', lib: 'le sujet' + (S.ab ? ' A et B' : ''), pages: plat(suj) }); if (cor.length) D.push({ nom: base + ' - corrigé.pdf', lib: 'le corrigé', pages: plat(cor) }); }
    return D;
  }

  // ================= 4. Écriture du PDF =================
  function nb(x) { return (Math.round(x * 1000) / 1000).toString().replace(/e-\d+$/, ''); }
  function coul(c) { // → [r,g,b,a]
    if (!c || c === 'none' || c === 'transparent') return null;
    var m = c.match(/^#([0-9a-f]{3,6})$/i), r;
    if (m) { var h = m[1]; if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); }
    m = c.match(/rgba?\(([^)]+)\)/); if (!m) return [0, 0, 0];
    r = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number); var a = r.length > 3 ? r[3] : 1; if (!a) return null;
    return [0, 1, 2].map(function (i) { return (r[i] / 255) * a + 1 - a; });
  }
  function rgb(c, op) { return c.map(nb).join(' ') + ' ' + op; }
  var FN = { 'MEM Sans': 'F1', 'MEM Sans Gras': 'F2', 'MEM Serif': 'F3' };
  function police(fam, gras) { return /Serif/.test(fam) ? 'MEM Serif' : gras ? 'MEM Sans Gras' : 'MEM Sans'; }
  var MANQ = {}; // caractères absents des polices (contrôle)
  function glyphes(t, p) { return Array.from(t).map(function (c) { var g = POL[p].g[c.codePointAt(0)]; if (!g) MANQ[c] = 1; return g || POL[p].g[63]; }); }
  function large(t, p, s) { return glyphes(t, p).reduce(function (a, g) { return a + g[1]; }, 0) * s / POL[p].upm; }
  function ecrire(o, t, p, s, x, y, c, m) { // m : rotation [a,b,c,d,e,f] éventuelle
    if (!t || !c) return;
    var hex = glyphes(t, p).map(function (g) { return ('000' + g[0].toString(16)).slice(-4); }).join('');
    o.push('BT ' + rgb(c, 'rg') + ' /' + FN[p] + ' ' + nb(s) + ' Tf ' + (m ? [m[0], m[1], -m[2], -m[3], x, y].map(nb).join(' ') : '1 0 0 -1 ' + nb(x) + ' ' + nb(y)) + ' Tm <' + hex + '> Tj ET');
  }
  function arrondi(x, y, w, h, r) { // r : [hg, hd, bd, bg]
    var q = Math.min(w, h) / 2, k = 0.5523; r = r.map(function (v) { return Math.min(v || 0, q); });
    var n = function () { return [].map.call(arguments, nb).join(' '); };
    return n(x + r[0], y) + ' m ' + n(x + w - r[1], y) + ' l ' + (r[1] ? n(x + w - r[1] * (1 - k), y, x + w, y + r[1] * (1 - k), x + w, y + r[1]) + ' c ' : '') +
      n(x + w, y + h - r[2]) + ' l ' + (r[2] ? n(x + w, y + h - r[2] * (1 - k), x + w - r[2] * (1 - k), y + h, x + w - r[2], y + h) + ' c ' : '') +
      n(x + r[3], y + h) + ' l ' + (r[3] ? n(x + r[3] * (1 - k), y + h, x, y + h - r[3] * (1 - k), x, y + h - r[3]) + ' c ' : '') +
      n(x, y + r[0]) + ' l ' + (r[0] ? n(x, y + r[0] * (1 - k), x + r[0] * (1 - k), y, x + r[0], y) + ' c ' : '') + 'h';
  }
  // --- figures SVG ---
  function mul(a, b) { return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]; }
  function transf(s) {
    var m = [1, 0, 0, 1, 0, 0];
    (s || '').replace(/(\w+)\(([^)]*)\)/g, function (_, f, v) {
      v = v.split(/[\s,]+/).map(Number); var t;
      if (f === 'translate') t = [1, 0, 0, 1, v[0], v[1] || 0];
      else if (f === 'scale') t = [v[0], 0, 0, v.length > 1 ? v[1] : v[0], 0, 0];
      else if (f === 'rotate') { var r = v[0] * Math.PI / 180, c = Math.cos(r), n = Math.sin(r), x = v[1] || 0, y = v[2] || 0; t = [c, n, -n, c, x - c * x + n * y, y - n * x - c * y]; }
      else t = v; m = mul(m, t);
    }); return m;
  }
  function chemin(d) { // → opérateurs PDF (courbes de Bézier)
    var T = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e-?\d+)?/g) || [], i = 0, c = '', x = 0, y = 0, x0 = 0, y0 = 0, o = [];
    var N = function () { return +T[i++]; };
    while (i < T.length) {
      if (/[a-zA-Z]/.test(T[i])) c = T[i++];
      var rel = c === c.toLowerCase(), C = c.toUpperCase(), dx = rel ? x : 0, dy = rel ? y : 0, a, b, e, f;
      if (C === 'Z') { o.push('h'); x = x0; y = y0; continue; }
      if (C === 'M') { x = dx + N(); y = dy + N(); x0 = x; y0 = y; o.push(nb(x) + ' ' + nb(y) + ' m'); c = rel ? 'l' : 'L'; }
      else if (C === 'L') { x = dx + N(); y = dy + N(); o.push(nb(x) + ' ' + nb(y) + ' l'); }
      else if (C === 'H') { x = dx + N(); o.push(nb(x) + ' ' + nb(y) + ' l'); }
      else if (C === 'V') { y = dy + N(); o.push(nb(x) + ' ' + nb(y) + ' l'); }
      else if (C === 'C') { a = [N(), N(), N(), N(), N(), N()]; o.push([dx + a[0], dy + a[1], dx + a[2], dy + a[3], dx + a[4], dy + a[5]].map(nb).join(' ') + ' c'); x = dx + a[4]; y = dy + a[5]; }
      else if (C === 'Q') { a = dx + N(); b = dy + N(); e = dx + N(); f = dy + N(); o.push([x + 2 / 3 * (a - x), y + 2 / 3 * (b - y), e + 2 / 3 * (a - e), f + 2 / 3 * (b - f), e, f].map(nb).join(' ') + ' c'); x = e; y = f; }
      else if (C === 'A') { a = [N(), N(), N(), N(), N()]; e = dx + N(); f = dy + N(); arc(o, x, y, a[0], a[1], a[2], a[3], a[4], e, f); x = e; y = f; }
      else throw new Error('tracé non prévu : ' + c);
    }
    return o.join(' ');
  }
  function arc(o, x1, y1, rx, ry, phi, fa, fs, x2, y2) {
    if (!rx || !ry) { o.push(nb(x2) + ' ' + nb(y2) + ' l'); return; }
    if (x1 === x2 && y1 === y2) return;
    var p = phi * Math.PI / 180, c = Math.cos(p), s = Math.sin(p), dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, u = c * dx + s * dy, v = -s * dx + c * dy;
    var L = u * u / rx / rx + v * v / ry / ry; if (L > 1) { L = Math.sqrt(L); rx *= L; ry *= L; }
    var k = Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * v * v - ry * ry * u * u) / (rx * rx * v * v + ry * ry * u * u))) * (fa === fs ? -1 : 1);
    var cu = k * rx * v / ry, cv = -k * ry * u / rx, cx = c * cu - s * cv + (x1 + x2) / 2, cy = s * cu + c * cv + (y1 + y2) / 2;
    var t = Math.atan2((v - cv) / ry, (u - cu) / rx), d = Math.atan2((-v - cv) / ry, (-u - cu) / rx) - t;
    if (fs && d < 0) d += 2 * Math.PI; if (!fs && d > 0) d -= 2 * Math.PI;
    var n = Math.ceil(Math.abs(d) / (Math.PI / 2) - 1e-9), q = d / n, h = 4 / 3 * Math.tan(q / 4);
    var P = function (a, b) { return nb(cx + c * rx * a - s * ry * b) + ' ' + nb(cy + s * rx * a + c * ry * b); };
    for (var i = 0; i < n; i++, t += q) { var A = Math.cos(t), B = Math.sin(t), E = Math.cos(t + q), F = Math.sin(t + q); o.push(P(A - h * B, B + h * A) + ' ' + P(E + h * F, F - h * E) + ' ' + P(E, F) + ' c'); }
  }
  function svgPdf(o, sv, ox, oy) {
    var r = sv.getBoundingClientRect();
    if (sv.classList.contains('hat0')) { // chapeau d'un angle
      var X = r.left - ox, Y = r.top - oy;
      o.push('q ' + rgb(coul(getComputedStyle(sv).color), 'RG') + ' 1.4 w ' + [X + r.width * 0.02, Y + r.height * 0.9].map(nb).join(' ') + ' m ' + [X + r.width / 2, Y + r.height * 0.2].map(nb).join(' ') + ' l ' + [X + r.width * 0.98, Y + r.height * 0.9].map(nb).join(' ') + ' l S Q');
      return;
    }
    var vb = (sv.getAttribute('viewBox') || '0 0 ' + r.width + ' ' + r.height).split(/[\s,]+/).map(Number);
    var kx = r.width / vb[2], ky = r.height / vb[3], k = Math.min(kx, ky);
    kx = ky = k;
    var M0 = [kx, 0, 0, ky, r.left - ox + (r.width - k * vb[2]) / 2 - vb[0] * kx, r.top - oy + (r.height - k * vb[3]) / 2 - vb[1] * ky];
    o.push('q ' + M0.map(nb).join(' ') + ' cm');
    (function va(n, h) {
      var t = n.nodeName.toLowerCase(); if (t === 'defs' || t === 'clippath' || t === 'title') return;
      var g = function (a) { return n.getAttribute(a); }, st = { f: g('fill') || h.f, s: g('stroke') || h.s, w: g('stroke-width') || h.w, fs: parseFloat(g('font-size')) || h.fs, fw: g('font-weight') || h.fw, an: g('text-anchor') || h.an, da: g('stroke-dasharray') || h.da, op: +(g('opacity') || 1) * h.op, fo: +(g('fill-opacity') || h.fo) };
      var tr = g('transform'), F = function (a) { return parseFloat(g(a)) || 0; };
      if (tr) o.push('q ' + transf(tr).map(nb).join(' ') + ' cm');
      if (n !== sv && (t === 'g' || t === 'svg' || t === 'a')) [].forEach.call(n.children, function (c) { va(c, st); });
      else if (n === sv) [].forEach.call(n.children, function (c) { va(c, st); });
      else if (t === 'text') texteSvg(o, n, st, F('x') + F('dx'), F('y') + F('dy'));
      else {
        var p = '', x = F('x'), y = F('y'), w = F('width'), H = F('height');
        if (t === 'line') p = [F('x1'), F('y1')].map(nb).join(' ') + ' m ' + [F('x2'), F('y2')].map(nb).join(' ') + ' l';
        else if (t === 'rect') { var q = F('rx') || F('ry'); p = arrondi(x, y, w, H, [q, q, q, q]); }
        else if (t === 'circle' || t === 'ellipse') { var a = F('cx'), b = F('cy'), rx = F('rx') || F('r'), ry = F('ry') || F('r'); p = chemin('M' + (a - rx) + ' ' + b + ' A' + rx + ' ' + ry + ' 0 1 1 ' + (a + rx) + ' ' + b + ' A' + rx + ' ' + ry + ' 0 1 1 ' + (a - rx) + ' ' + b + ' Z'); }
        else if (t === 'polygon' || t === 'polyline') { p = chemin('M' + g('points') + (t === 'polygon' ? ' Z' : '')); }
        else if (t === 'path') p = chemin(g('d'));
        if (p) {
          var fond = t === 'line' ? null : coul(st.f === undefined ? '#000000' : st.f), tour = st.s === 'currentColor' ? coul(getComputedStyle(n).color) : coul(st.s), al = st.op * st.fo;
          if (fond && al < 1) fond = fond.map(function (v) { return v * al + 1 - al; });
          var ep = st.w === undefined ? 1 : parseFloat(st.w);
          var clip = g('clip-path'); if (clip && !/inset/.test(clip)) throw new Error('découpe non prévue');
          if (fond || tour) o.push('q ' + (fond ? rgb(fond, 'rg') + ' ' : '') + (tour ? rgb(tour, 'RG') + ' ' : '') + nb(ep) + ' w ' + (g('stroke-linejoin') === 'round' ? '1 j ' : '') + (g('stroke-linecap') === 'round' ? '1 J ' : '') + (tour && st.da && st.da !== 'none' ? '[' + st.da.replace(/,/g, ' ') + '] 0 d ' : '') + p + ' ' + (fond && tour ? 'B' : fond ? 'f' : 'S') + ' Q');
          if (g('marker-end') && t === 'line') { // pointe de flèche
            var X = F('x2'), Y = F('y2'), an = Math.atan2(Y - F('y1'), X - F('x1')), L = 6 * (ep || 1), pt = function (d, e) { return nb(X - d * Math.cos(an) - e * Math.sin(an)) + ' ' + nb(Y - d * Math.sin(an) + e * Math.cos(an)); };
            o.push('q ' + rgb(tour, 'rg') + ' ' + pt(0, 0) + ' m ' + pt(L, L / 2) + ' l ' + pt(L, -L / 2) + ' l h f Q');
          }
        }
      }
      if (tr) o.push('Q');
    })(sv, { f: undefined, s: undefined, w: undefined, fs: parseFloat(sv.getAttribute('font-size')) || 16, fw: '400', an: 'start', da: null, op: 1, fo: 1 });
    o.push('Q');
  }
  function texteSvg(o, n, st, x, y) {
    var gr = function (w) { return w === 'bold' || +w >= 600; }, L = [];
    (function lit(e, s) {
      [].forEach.call(e.childNodes, function (c) {
        if (c.nodeType === 3) { if (c.nodeValue) L.push({ t: c.nodeValue.replace(/\s/g, function (z) { return z === '\u00a0' ? z : ' '; }), p: s.p, s: s.s, c: s.c }); return; }
        if (c.nodeType !== 1) return;
        var vx = c.classList.contains('vx');
        lit(c, { p: vx ? 'MEM Serif' : police('', gr(c.getAttribute('font-weight') || (s.p === 'MEM Sans Gras' ? 700 : 400))), s: vx ? s.s * 1.12 : parseFloat(c.getAttribute('font-size')) || s.s, c: c.getAttribute('fill') ? coul(c.getAttribute('fill')) : s.c });
      });
    })(n, { p: police('', gr(st.fw)), s: st.fs, c: coul(st.f || '#000000') });
    var w = L.reduce(function (a, q) { return a + large(q.t, q.p, q.s); }, 0);
    if (st.an === 'middle') x -= w / 2; else if (st.an === 'end') x -= w;
    if (/middle|central/.test(n.getAttribute('dominant-baseline') || '')) y += st.fs * 0.27;
    L.forEach(function (q) { ecrire(o, q.t, q.p, q.s, x, y, q.c); x += large(q.t, q.p, q.s); });
  }
  // --- une page HTML → opérateurs PDF ---
  function peindre(pg) {
    var o = [], R0 = pg.getBoundingClientRect(), ox = R0.left, oy = R0.top, rg = document.createRange();
    (function va(n) {
      var cs = getComputedStyle(n), r = n.getBoundingClientRect(), i;
      if (cs.display === 'none') return;
      if (n.nodeName.toLowerCase() === 'svg') { if (r.width && r.height) svgPdf(o, n, ox, oy); return; }
      if (n !== pg && cs.display !== 'inline' && r.width) {
        var x = r.left - ox, y = r.top - oy, w = r.width, h = r.height, f = coul(cs.backgroundColor);
        var rd = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(function (k) { return parseFloat(cs['border' + k + 'Radius']) || 0; });
        if (f) o.push(rgb(f, 'rg') + ' ' + arrondi(x, y, w, h, rd) + ' f');
        var B = ['Top', 'Right', 'Bottom', 'Left'].map(function (k) { return cs['border' + k + 'Style'] === 'none' ? 0 : parseFloat(cs['border' + k + 'Width']) || 0; });
        if (B[0] + B[1] + B[2] + B[3]) {
          var C = ['Top', 'Right', 'Bottom', 'Left'].map(function (k) { return coul(cs['border' + k + 'Color']) || [1, 1, 1]; }), coll = /^T[DH]$/.test(n.nodeName) && cs.borderCollapse === 'collapse';
          if (B[0] && B[0] === B[1] && B[1] === B[2] && B[2] === B[3]) { var d = coll ? 0 : B[0] / 2; o.push(rgb(C[0], 'RG') + ' ' + nb(B[0]) + ' w ' + arrondi(x + d, y + d, w - 2 * d, h - 2 * d, rd) + ' S'); }
          else [[x, y, w, B[0]], [x + w - B[1], y, B[1], h], [x, y + h - B[2], w, B[2]], [x, y, B[3], h]].forEach(function (b, k) { if (B[k]) o.push(rgb(C[k], 'rg') + ' ' + b.map(nb).join(' ') + ' re f'); });
        }
      }
      for (i = 0; i < n.childNodes.length; i++) {
        var c = n.childNodes[i];
        if (c.nodeType === 1) va(c);
        else if (c.nodeType === 3 && /[^\s]/.test(c.nodeValue)) {
          var s = parseFloat(cs.fontSize), p = police(cs.fontFamily.split(',')[0], +cs.fontWeight >= 600 || cs.fontWeight === 'bold'), P = POL[p], k = P.asc / (P.asc + P.desc), col = coul(cs.color), m, rx = /[^\s]+/g;
          while ((m = rx.exec(c.nodeValue))) {
            rg.setStart(c, m.index); rg.setEnd(c, m.index + m[0].length); var q = rg.getClientRects();
            if (q.length === 1) ecrire(o, m[0], p, s, q[0].left - ox, q[0].top - oy + q[0].height * k, col);
            else for (var z = 0; z < m[0].length; z++) { rg.setStart(c, m.index + z); rg.setEnd(c, m.index + z + 1); var q1 = rg.getBoundingClientRect(); ecrire(o, m[0][z], p, s, q1.left - ox, q1.top - oy + q1.height * k, col); }
          }
        }
      }
    })(pg);
    return o.join('\n');
  }
  function b64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function fichierPdf(flux, titre) {
    var bouts = [], taille = 0, pos = [], enc = function (s) { var u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255; return u; };
    function met(x) { if (typeof x === 'string') x = enc(x); bouts.push(x); taille += x.length; }
    function obj(n, c, d) { pos[n] = taille; met(n + ' 0 obj\n' + c); if (d) { met('\nstream\n'); met(d); met('\nendstream'); } met('\nendobj\n'); }
    function u16(s) { return '<FEFF' + s.split('').map(function (c) { return ('000' + c.charCodeAt(0).toString(16)).slice(-4); }).join('') + '>'; }
    met('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');
    var N = 3, res = [];
    obj(3, '<< /Title ' + u16(titre) + ' /Creator ' + u16('Maths en main') + ' >>');
    Object.keys(FN).forEach(function (nom) {
      var P = POL[nom], f = b64(P.b64), n = N + 1, ps = nom.replace(/ /g, ''), e = 1000 / P.upm, W = [], U = []; N += 5; res.push('/' + FN[nom] + ' ' + n + ' 0 R');
      Object.keys(P.g).forEach(function (c) { var g = P.g[c]; W.push(g[0] + ' [' + Math.round(g[1] * e * 100) / 100 + ']'); U.push('<' + ('000' + g[0].toString(16)).slice(-4) + '> <' + ('000' + (+c).toString(16)).slice(-4) + '>'); });
      obj(n, '<< /Type /Font /Subtype /Type0 /BaseFont /' + ps + ' /Encoding /Identity-H /DescendantFonts [' + (n + 1) + ' 0 R] /ToUnicode ' + (n + 4) + ' 0 R >>');
      obj(n + 1, '<< /Type /Font /Subtype /CIDFontType2 /BaseFont /' + ps + ' /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ' + (n + 2) + ' 0 R /CIDToGIDMap /Identity /DW 600 /W [' + W.join(' ') + '] >>');
      obj(n + 2, '<< /Type /FontDescriptor /FontName /' + ps + ' /Flags 4 /FontBBox [-300 -300 1300 1100] /ItalicAngle 0 /Ascent ' + Math.round(P.asc * e) + ' /Descent ' + -Math.round(P.desc * e) + ' /CapHeight 716 /StemV 80 /FontFile2 ' + (n + 3) + ' 0 R >>');
      obj(n + 3, '<< /Length ' + f.length + ' /Length1 ' + f.length + ' >>', f);
      var cm = '/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /U def /CMapType 2 def 1 begincodespacerange <0000> <ffff> endcodespacerange\n';
      for (var i = 0; i < U.length; i += 100) { var t = U.slice(i, i + 100); cm += t.length + ' beginbfchar\n' + t.join('\n') + '\nendbfchar\n'; }
      cm += 'endcmap CMapName currentdict /CMap defineresource pop end end'; obj(n + 4, '<< /Length ' + cm.length + ' >>', enc(cm));
    });
    var kids = [], n0 = N + 1;
    flux.forEach(function (s, i) {
      s = nb(PT) + ' 0 0 ' + nb(-PT) + ' 0 ' + nb(PH * PT) + ' cm\n' + s; var d = enc(s), n = n0 + 2 * i; kids.push(n + ' 0 R');
      obj(n, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + nb(PW * PT) + ' ' + nb(PH * PT) + '] /Resources << /Font << ' + res.join(' ') + ' >> >> /Contents ' + (n + 1) + ' 0 R >>');
      obj(n + 1, '<< /Length ' + d.length + ' >>', d);
    });
    obj(1, '<< /Type /Catalog /Pages 2 0 R /Lang (fr-FR) >>'); obj(2, '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + kids.length + ' >>');
    var xr = taille, nx = n0 + 2 * flux.length, x = 'xref\n0 ' + nx + '\n0000000000 65535 f \n';
    for (var j = 1; j < nx; j++) x += ('000000000' + pos[j]).slice(-10) + ' 00000 n \n';
    met(x + 'trailer\n<< /Size ' + nx + ' /Root 1 0 R /Info 3 0 R >>\nstartxref\n' + xr + '\n%%EOF');
    return new Blob(bouts, { type: 'application/pdf' });
  }

  // ================= 5. Écrans =================
  function puces(id, L, v) { return '<div class="chips" id="' + id + '">' + L.map(function (x) { return '<button data-v="' + x[0] + '" aria-pressed="' + (String(v) === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  function brancherPuces(id, f) { $('#' + id).onclick = function (e) { var b = e.target.closest('button'); if (!b) return; this.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); f(b.dataset.v); LS.set(KP + 'spdf', S); }; }
  function reglages() {
    ETAT = null; TOUR++;
    $('#app').innerHTML = '<button class="back" id="bk">← Retour</button><h1>📄 Sujet en PDF' + SPH + '</h1><p class="sub">Un sujet type brevet prêt à imprimer, avec son corrigé. Les questions et les nombres changent à chaque fois.</p>' +
      '<div class="sec">Contenu</div>' + puces('c1', [['tout', 'Sujet complet'], ['p1', 'Automatismes'], ['p2', 'Problèmes']], S.quoi) +
      '<div class="sec">Sujets</div>' + puces('c2', [['false', 'Un seul sujet'], ['true', 'Sujets A et B']], S.ab) +
      '<div class="sec">Corrigé</div>' + puces('c3', [['fin', 'À la fin du PDF'], ['part', 'Dans un autre PDF'], ['non', 'Sans corrigé']], S.cor) +
      '<button class="big" id="go" style="margin-top:22px">Créer le sujet<small>Tu pourras changer un exercice avant de l\'enregistrer</small></button>' +
      '<p class="note">Sujet complet : automatismes (6 points, 20 min, sans calculatrice) et 4 exercices (14 points, 1 h 40). Sujets A et B : mêmes types d\'exercices, nombres différents.</p>';
    $('#bk').onclick = function () { location.href = ACCUEIL; };
    brancherPuces('c1', function (v) { S.quoi = v; }); brancherPuces('c2', function (v) { S.ab = v === 'true'; }); brancherPuces('c3', function (v) { S.cor = v; });
    $('#go').onclick = function () { tirer(); window.scrollTo(0, 0); apercu(); };
  }
  function apercu(garder) {
    var tour = ++TOUR, y = window.pageYOffset, ouvert = garder && $('#spd') && $('#spd').open;
    if (!garder) $('#app').innerHTML = '<button class="back" id="bk">← Réglages</button><h1>📄 Ton sujet' + SPH + '</h1><div id="dl"><p class="sub">Préparation du sujet…</p></div>';
    else $('#dl').innerHTML = '<p class="sub">Mise à jour…</p>';
    $('#bk').onclick = reglages;
    pret().then(function () {
      if (tour !== TOUR) return;
      CONS2 = CONS2.replace(/<div class="pt">.*?Raisonnement/, '<div class="pt">' + (S.quoi === 'p2' ? '' : 'Partie 2 – ') + 'Raisonnement');
      M = document.createElement('div'); M.className = 'z'; var hote = document.createElement('div'); hote.id = 'spm'; hote.innerHTML = '<div class="pg"></div>'; hote.firstChild.appendChild(M); document.body.appendChild(hote);
      var D = composer(); hote.remove();
      dessiner(D, ouvert); if (garder) window.scrollTo(0, y);
      // laisse l'appli mettre les x en italique avant de fabriquer le PDF
      setTimeout(function () { if (tour === TOUR) enregistrer(D); }, 30);
    }).catch(erreur);
  }
  function erreur(e) { var d = $('#dl'); if (d) d.innerHTML = '<p class="sub">Le PDF n\'a pas pu être créé (' + esc(e && e.message || e) + '). Essaie de recréer un sujet.</p>'; if (window.console) console.error(e); }
  function liste() {
    var h = '', nx = '<button data-', av1 = S.quoi !== 'p2', av2 = S.quoi !== 'p1';
    if (av2) ETAT.ordre.forEach(function (i, k) {
      h += '<div class="sprow"><div class="t"><b>Exercice ' + (k + 1) + '</b> · ' + ETAT.V[0].p2[i].titre + '<select data-t="' + i + '" aria-label="Thème de l\'exercice ' + (k + 1) + '">' + EX.map(function (t, j) { return '<option value="' + j + '"' + (j === ETAT.p2[i][0] ? ' selected' : '') + '>' + esc(t.nom) + '</option>'; }).join('') + '</select></div>' + nx + 'e="' + i + '">🔄 Changer</button></div>';
    });
    if (av1) ETAT.p1.forEach(function (c, i) { h += '<div class="sprow"><div class="t"><b>Automatisme ' + (i + 1) + '</b><small>' + esc(TH[c[0]].nom) + '</small></div>' + nx + 'q="' + i + '">🔄 Changer</button></div>'; });
    return h;
  }
  function changer(P, i, t) { // autre modèle du même thème (ou du thème choisi)
    var L = P === 'p2' ? EX : TH, anc = ETAT[P][i], th = t == null ? anc[0] : t, K = cle(L, th, ETAT[P]);
    ETAT[P][i] = K; ETAT.V.forEach(function (v) { v[P][i] = null; }); ETAT.num = R(10000, 99999); remplir(); apercu(true);
  }
  function dessiner(D, ouvert) {
    var tot = D.reduce(function (s, d) { return s + d.pages.length; }, 0);
    $('#app').innerHTML = '<button class="back" id="bk">← Réglages</button><h1>📄 Ton sujet' + SPH + '</h1><p class="sub">Sujet n° ' + ETAT.num + ' · ' + tot + ' page' + (tot > 1 ? 's' : '') + ' A4</p>' +
      '<div id="dl"><p class="sub">Préparation du PDF…</p></div><button class="big alt" id="re">Un autre sujet<small>Tout changer</small></button>' +
      '<details id="spd"' + (ouvert ? ' open' : '') + '><summary class="spsum">Changer un exercice ou un thème</summary>' + liste() + '</details><div class="sec">Aperçu</div><div id="ap">' +
      D.map(function (d) { return d.pages.map(function (p) { return '<div class="spv">' + p + '</div>'; }).join(''); }).join('') + '</div>';
    hats($('#ap')); taille();
    $('#bk').onclick = reglages; $('#re').onclick = function () { tirer(); window.scrollTo(0, 0); apercu(); };
    $('#spd').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.e) changer('p2', +b.dataset.e); else if (b.dataset.q) changer('p1', +b.dataset.q); };
    $('#spd').onchange = function (e) { if (e.target.dataset.t) changer('p2', +e.target.dataset.t, +e.target.value); };
  }
  function taille() { var a = $('#ap'); if (!a) return; var w = Math.min(a.clientWidth, PW), k = w / PW; a.querySelectorAll('.spv').forEach(function (v) { v.style.width = w + 'px'; v.style.height = PH * k + 'px'; v.firstChild.style.transform = 'scale(' + k + ')'; }); }
  window.addEventListener('resize', taille);
  function enregistrer(D) {
    // dessine à l'échelle 1, hors écran, avec les pages de l'aperçu (déjà mises en forme)
    var hote = document.createElement('div'); hote.id = 'spm'; var src = $('#ap').querySelectorAll('.pg'), k = 0;
    FICH.forEach(function (f) { URL.revokeObjectURL(f.url); }); FICH = [];
    try {
      src.forEach(function (p) { var c = p.cloneNode(true); c.style.transform = 'none'; hote.appendChild(c); }); document.body.appendChild(hote);
      D.forEach(function (d) { var fl = d.pages.map(function () { return peindre(hote.children[k++]); }), b = fichierPdf(fl, d.nom.replace(/\.pdf$/, '')); FICH.push({ nom: d.nom, lib: d.lib, blob: b, url: URL.createObjectURL(b) }); });
    } catch (e) { hote.remove(); return erreur(e); }
    hote.remove();
    var ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1), mob = ios || /Android/.test(navigator.userAgent);
    var part = function (f) { try { var x = new File([f.blob], f.nom, { type: 'application/pdf' }); return navigator.canShare && navigator.canShare({ files: [x] }) ? x : null; } catch (e) { return null; } };
    $('#dl').innerHTML = FICH.map(function (f, i) {
      var p = mob && part(f), a = '<a class="big' + (ios && p ? ' alt' : '') + '" href="' + f.url + '" ' + (ios ? 'target="_blank"' : 'download="' + esc(f.nom) + '"') + '>' + (ios ? 'Ouvrir ' : 'Télécharger ') + esc(f.lib) + '</a>', s = p ? '<button class="big' + (ios ? '' : ' alt') + '" data-p="' + i + '">Enregistrer, imprimer ou envoyer ' + esc(f.lib) + '</button>' : '';
      return ios ? s || a : a + s; // sur iPhone, la feuille de partage : Fichiers, Imprimer, Mail…
    }).join('') + '<div class="spmsg" id="spmsg"></div>';
    $('#dl').onclick = function (e) {
      var b = e.target.closest('button[data-p]'); if (!b) return; var f = FICH[+b.dataset.p];
      navigator.share({ files: [part(f)] }).catch(function (err) { if (err && err.name !== 'AbortError') $('#spmsg').innerHTML = 'Le partage n\'a pas marché : <a href="' + f.url + '" target="_blank" style="color:#ffc93c">ouvrir le PDF</a>'; });
    };
  }
  var PRET = null;
  function pret() {
    if (!PRET) {
      var F = function (n, fam, w) { var f = new FontFace(fam, b64(POL[n].b64).buffer, { weight: w }); return f.load().then(function (x) { document.fonts.add(x); }); };
      PRET = Promise.all([F('MEM Sans', 'MEM Sans', '400'), F('MEM Sans Gras', 'MEM Sans', '700'), F('MEM Serif', 'MEM Serif', '400')]);
    }
    return PRET;
  }
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  document.title = 'Sujet en PDF';
  // l'écran d'accueil de cette page devient celui des réglages
  menu = function () { if (!ETAT) reglages(); }; MENU_HTML = null;
  window.SPDF = { etat: function () { return ETAT; }, manquants: MANQ, fixer: function (p1, p2) { ETAT = { num: R(10000, 99999), p1: p1, p2: p2, V: [{}, {}] }; remplir(); apercu(); }, fichiers: function () { return FICH; } };
  reglages();
})();
