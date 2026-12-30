/**
 * tuto.js — visites guidées, à la première utilisation : l'accueil, « Je veux réussir mon brevet »,
 * « Devoir commun 4e » et « Sujet en PDF » (les réglages, puis le sujet créé).
 *
 * - Démarre toute seule juste après la fenêtre « Qui joue ? » (élève ou invité).
 * - Ne s'impose pas aux élèves déjà inscrits : ils ont le bouton « Comment ça marche ? ».
 * - Une visite interrompue (appli fermée) reprend au lancement suivant ; « Passer » l'arrête pour de bon.
 * - Les autres visites démarrent la première fois qu'on ouvre l'écran concerné, même pour un élève déjà inscrit :
 *   l'écran appelle JMTUTO.ouvrir('…') quand il est affiché.
 */
(function () {
  // repere : élément présent seulement sur l'écran où la visite commence ; cle : absent → 'encours' → 'vu'
  var VISITES = {
    accueil: { cle: 'jm-tuto', repere: '#goAM', etapes: etapesAccueil },
    brevet: { cle: 'jm-tuto-brevet', repere: '#goGEN', etapes: etapesBrevet },
    devoir4e: { cle: 'jm-tuto-4e', repere: '#aide4', etapes: etapesDevoir4e },
    pdf: { cle: 'jm-tuto-pdf', repere: '#c1', etapes: etapesPdf },
    sujet: { cle: 'jm-tuto-sujet', repere: '#dl .big', etapes: etapesSujet }
  };
  function lire(v) { try { return localStorage.getItem(VISITES[v].cle); } catch (e) { return 'vu'; } }
  function noter(v, x) { try { localStorage.setItem(VISITES[v].cle, x); } catch (e) {} }
  function connu() { var S = window.JeuxScores; return !!(S && (S.eleve() || S.estInvite())); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }

  // polices sous un nom à part : la visite ne change pas l'aspect des pages qui l'accueillent
  function police(f, g) { return '@font-face{font-family:Tu' + f + ';font-weight:' + g + ';font-display:swap;src:url(fonts/' + f.toLowerCase() + '-latin-' + g + "-normal.woff2) format('woff2')}"; }
  var CSS = police('Fredoka', 600) + police('Fredoka', 700) + police('Nunito', 500) + police('Nunito', 700) +
    '#jm-tuto{position:absolute;top:0;left:0;width:100%;height:0;z-index:9000}' +
    '#jm-tuto .tu-fond{position:fixed;top:0;right:0;bottom:0;left:0;box-sizing:border-box;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)}' +
    '#jm-tuto .tu-haut{position:fixed;top:0;left:0;right:0;height:env(safe-area-inset-top,0px);background:#0b1740}' +
    '#jm-tuto .tu-trou{position:absolute;box-sizing:border-box;border-radius:22px;border:4px solid #ffc93c;box-shadow:0 0 0 3000px rgba(8,16,48,.78)}' +
    // l'ombre prolonge le voile : dans l'appli installée, l'iPhone arrête les éléments fixes avant le bas de l'écran
    '#jm-tuto.tu-plein .tu-fond{background:rgba(8,16,48,.78);box-shadow:0 0 0 3000px rgba(8,16,48,.78)}#jm-tuto.tu-plein .tu-trou{display:none}#jm-tuto.tu-plein .tu-carte{position:fixed}' +
    '#jm-tuto .tu-carte{position:absolute;box-sizing:border-box;overflow:auto;-webkit-text-size-adjust:100%;text-size-adjust:100%;' +
    'background:#fff8e7;color:#2b1a12;border-radius:22px;padding:16px 16px 0;font:500 17px/1.5 TuNunito,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.4)}' +
    '#jm-tuto .tu-carte:focus{outline:none}' +
    '#jm-tuto h2{font:700 23px/1.2 TuFredoka,sans-serif;margin:0 0 6px}#jm-tuto p{margin:0 0 8px;font-size:17px}' +
    '#jm-tuto .tu-pied{display:flex;align-items:center;gap:8px;margin:0 -16px;padding:10px 16px 12px;position:sticky;bottom:0;background:#fff8e7}' +
    '#jm-tuto .tu-n{flex:1;font:700 15px TuNunito,sans-serif;color:#6d4c33;white-space:nowrap}' +
    '#jm-tuto button{font-family:TuFredoka,sans-serif;cursor:pointer;color:#2b1a12}' +
    '#jm-tuto .tu-b{border:0;border-radius:14px;min-height:46px;padding:0 16px;font-size:17px;font-weight:600;background:#fff;box-shadow:0 3px 0 rgba(0,0,0,.18)}' +
    '#jm-tuto .tu-inst{width:100%;background:#1f7a43;color:#fff}#jm-tuto .tu-suiv{background:#ffc93c}' +
    '#jm-tuto .tu-passer{display:block;margin:0 auto 6px;border:0;background:none;text-decoration:underline;font:700 15px TuNunito,sans-serif;min-height:40px;padding:0 14px;color:#6d4c33}' +
    '#jm-tuto ol{margin:0 0 8px;padding-left:24px}#jm-tuto li{margin-bottom:4px}#jm-tuto svg{vertical-align:-4px}' +
    '@media(max-width:340px){#jm-tuto .tu-b{padding:0 12px;font-size:16px}}' +
    '.tu-aide{align-self:center;border:2px solid rgba(255,255,255,.6);background:transparent;color:#fff;border-radius:999px;padding:8px 18px;font:700 16px TuNunito,sans-serif;min-height:44px;cursor:pointer}';

  var ua = navigator.userAgent;
  var IOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var ANDROID = /Android/.test(ua);
  function installee() {
    return navigator.standalone === true || !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  }
  // Android : si le navigateur sait installer l'appli lui-même, on propose un bouton (sinon, les étapes à suivre)
  var invite = null;
  window.addEventListener('beforeinstallprompt', function (ev) {
    invite = ev;
    if (lire('accueil') !== 'vu') ev.preventDefault(); // pas de bandeau du navigateur par-dessus la visite
    if (boite && liste[num].installer) montrer(num);
  });
  window.addEventListener('appinstalled', function () { invite = null; });
  var PARTAGER = '<svg width="20" height="24" viewBox="0 0 20 24" fill="none" stroke="#1565c0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H3v13h14V9h-3M10 15V2M6 6l4-4 4 4"/></svg>';

  function etapesAccueil() {
    var S = window.JeuxScores, e = S && S.eleve(), L = [];
    L.push({ t: 'Bienvenue' + (e ? ' ' + esc(e.prenom) : '') + ' ! 👋',
      h: '<p>Je te montre comment marche l\'appli. Ça prend une minute.</p>' });
    L.push(e
      ? { c: '.who', t: 'C\'est bien toi ?', h: '<p>Tes scores sont envoyés à ton professeur sous ce nom. Si ce n\'est pas le tien, touche <b>Ce n\'est pas moi</b> après la visite.</p>' }
      : { c: '.who', t: 'Tu joues en invité', h: '<p>Tu as accès à tout, mais tes scores ne sont pas envoyés. Tu es élève de la classe ? Touche <b>M\'inscrire</b> après la visite.</p>' });
    L.push({ c: '#goAM', t: 'Activités mentales', h: '<p>Les mêmes questions qu\'en classe, pour les refaire à la maison.</p>' });
    L.push({ c: '#goJX', t: 'Révision', h: '<p>Un quiz par chapitre, de la 6e à la 3e. Réponds avec le chrono ou <b>sans chrono</b>, à ton rythme.</p>' });
    L.push({ c: '#goBR', t: 'Je veux réussir mon brevet', h: '<p>Pour les 3e : automatismes, exercices et brevet blanc. Une visite t\'attend à l\'intérieur.</p>' });
    L.push({ c: '#goDC', t: 'Devoir commun 4e', h: '<p>Pour les 4e : automatismes, exercices et un sujet complet comme au brevet, sur le programme de 4e. Une visite t\'attend à l\'intérieur.</p>' });
    L.push({ c: '#goMJ', t: 'Mini-jeux', h: '<p><b>Tables éclair</b> pour savoir tes tables par cœur, et <b>Le compte est bon</b> pour jouer avec les quatre opérations.</p>' });
    if (!installee() && (IOS || ANDROID)) L.push({ t: 'Garde l\'appli sur ton téléphone', installer: 1,
      h: IOS
        ? '<ol><li>Ouvre cette page dans <b>Safari</b>.</li><li>Touche <b>Partager</b> ' + PARTAGER + ' (parfois caché derrière <b>•••</b>).</li><li>Choisis <b>Sur l\'écran d\'accueil</b>.</li></ol>' +
          (e ? '<p>À la première ouverture, réécris ton nom : tes records reviendront.</p>' : '')
        : '<ol><li>Ouvre le menu du navigateur : <b>⋮</b> ou <b>≡</b>.</li><li>Choisis <b>Ajouter à l\'écran d\'accueil</b> ou <b>Installer</b>.</li></ol><p>Tu ne trouves pas ? Ouvre cette page dans <b>Chrome</b>.</p>' });
    L.push({ t: 'C\'est tout ! 🎉', h: '<p>Pour revoir cette visite, touche <b>Comment ça marche ?</b> en bas de l\'accueil.</p>' });
    return L;
  }

  // ecran : l'étape montre l'écran d'une série, et non celui du choix de la série
  function etapesBrevet() {
    return [
      { t: 'Réussir ton brevet 🎓', h: '<p>Voici comment t\'entraîner pour l\'épreuve de maths.</p>' },
      { c: '#goGEN', t: 'Brevet général', h: '<p>C\'est la série de la plupart des élèves de 3e.</p>' },
      { c: '#goPRO', t: 'Brevet professionnel', h: '<p>Pour les élèves inscrits en série professionnelle. Tu ne sais pas laquelle choisir ? Demande à ton professeur.</p>' },
      { ecran: 'serie', c: '#goAU', t: '1. Automatismes', h: '<p>Commence ici. 10 questions sur un thème, <b>sans calculatrice</b>, avec la correction après chaque réponse.</p>' },
      { ecran: 'serie', c: '#goEB', t: '2. Exercices type brevet', h: '<p>Des problèmes en plusieurs questions, <b>avec calculatrice</b>. Travaille d\'abord les thèmes où tu te trompes.</p>' },
      { ecran: 'serie', c: '#goBB', t: '3. Brevet blanc', h: '<p>Quand tu te sens prêt : un sujet complet en <b>2 heures</b>, noté sur 20. Tu peux aussi faire une seule partie.</p>' },
      { ecran: 'serie', c: '#goPDF', t: '4. Sujet en PDF', h: '<p>Un sujet à imprimer, comme le vrai, avec son corrigé. Une visite t\'attend à l\'intérieur.</p>' },
      { ecran: 'serie', c: '.brouil', t: 'Ton brouillon', h: '<p>Garde une feuille et un crayon à côté de toi, comme le jour du brevet.</p>' },
      { t: 'À toi de jouer ! 💪', h: '<p>Choisis ta série et commence par les automatismes. Pour revoir cette visite, touche <b>Comment ça marche ?</b></p>' }
    ];
  }
  function etapesDevoir4e() {
    return [
      { t: 'Devoir commun 4e 🏫', h: '<p>Voici comment te préparer au devoir commun de maths. Toutes les questions sont au programme de 4e.</p>' },
      { c: '#goAU', t: '1. Automatismes', h: '<p>Commence ici. 10 questions sur un thème, <b>sans calculatrice</b>, avec la correction après chaque réponse.</p>' },
      { c: '#goEB', t: '2. Exercices', h: '<p>Des problèmes en plusieurs questions, <b>avec calculatrice</b>. Travaille d\'abord les thèmes où tu te trompes.</p>' },
      { c: '#goBB', t: '3. Devoir commun blanc', h: '<p>Quand tu te sens prêt : un sujet complet en <b>2 heures</b>, noté sur 20. Tu peux aussi faire une seule partie.</p>' },
      { c: '#goPDF', t: '4. Sujet en PDF', h: '<p>Un sujet à imprimer et à faire sur une copie, avec son corrigé. Une visite t\'attend à l\'intérieur.</p>' },
      { t: 'Pas encore vu en classe ?', h: '<p>Dans chaque rubrique, ouvre <b>Notions pas encore vues</b> et touche ce que tu n\'as pas étudié : tu n\'auras pas de question dessus. Ton choix est gardé d\'une rubrique à l\'autre.</p>' },
      { c: '.brouil', t: 'Ton brouillon', h: '<p>Garde une feuille et un crayon à côté de toi, comme le jour du devoir.</p>' },
      { t: 'À toi de jouer ! 💪', h: '<p>Commence par les automatismes. Pour revoir cette visite, touche <b>Comment ça marche ?</b></p>' }
    ];
  }

  // « Sujet en PDF », premier écran : les réglages
  function etapesPdf() {
    return [
      { t: 'Ton sujet à imprimer 📄', h: '<p>L\'appli fabrique un sujet rien que pour toi, avec son corrigé. Voici comment faire.</p>' },
      { c: '#c1', t: '1. Choisis le contenu', h: '<p>Un <b>sujet complet</b> (2 heures), seulement les <b>automatismes</b> (20 minutes) ou seulement les <b>problèmes</b> (1 h 40).</p>' },
      { c: '#c3', t: '2. Choisis le corrigé', h: '<p><b>Dans un autre PDF</b>, tu ne risques pas de le voir trop tôt. Tu peux aussi le mettre à la fin du sujet.</p>' },
      { c: '#sth', t: '3. Retire ce que tu n\'as pas vu', h: '<p>Ouvre cette liste et touche les thèmes pas encore étudiés en classe. Un thème barré ne sera pas dans le sujet. Touche-le encore pour le remettre.</p>' },
      { c: '#go', t: '4. Crée ton sujet', fin: 'J\'ai compris', h: '<p>Touche ce bouton quand tes réglages sont prêts. Je t\'expliquerai ensuite comment l\'enregistrer.</p>' }
    ];
  }
  // « Sujet en PDF », deuxième écran : le sujet créé (les boutons dépendent du téléphone)
  function etapesSujet() {
    var B = document.querySelectorAll('#dl .big'), partage = !!document.querySelector('#dl [data-p]'), lien = !!document.querySelector('#dl a[download]');
    var deux = !!window.SPDF && SPDF.fichiers().length > 1, L = [];
    B.forEach(function (b) { if (/corrigé/.test(b.textContent)) b.setAttribute('data-corrige', ''); });
    L.push({ c: '#dl .big', suite: 1, t: 'Ton sujet est prêt ! 🎉', h: lien
      ? '<p>Touche <b>Télécharger</b> : le PDF va dans tes téléchargements. Ouvre-le pour l\'imprimer.' + (partage ? ' L\'autre bouton sert à l\'envoyer.' : '') + '</p>'
      : partage ? '<p>Touche ce bouton, puis choisis <b>Imprimer</b>, ou <b>Enregistrer dans Fichiers</b> pour le garder. Tu peux aussi l\'envoyer.</p>'
      : '<p>Touche ce bouton pour ouvrir le PDF. Tu peux ensuite l\'imprimer ou l\'enregistrer avec le bouton <b>Partager</b>.</p>' });
    L.push(deux
      ? { c: '#dl [data-corrige]', t: 'Le corrigé', h: '<p>Enregistre-le aussi, mais ouvre-le seulement <b>après</b> avoir fait le sujet.</p>' }
      : { t: 'Le corrigé', h: '<p>Il est à la fin du même PDF. Regarde-le seulement <b>après</b> avoir fait le sujet.</p>' });
    L.push({ c: '#re', t: 'Un autre sujet', h: '<p>Tout change : les exercices et les nombres. Tu peux en créer autant que tu veux.</p>' });
    L.push({ c: '#spd', t: 'Changer un exercice', h: '<p>Ouvre cette liste pour remplacer un seul exercice ou choisir un autre thème. Fais-le <b>avant</b> d\'enregistrer.</p>' });
    L.push({ t: 'Comme le jour J 💪', fin: 'J\'ai compris', h: '<p>Imprime le sujet et fais-le sur une copie, en respectant le temps. Compare ensuite avec le corrigé.</p><p>Pas d\'imprimante ? Lis le sujet à l\'écran et réponds sur une feuille.</p>' });
    return L;
  }

  // passe d'un écran du brevet à l'autre avec les boutons de l'appli
  function allerEcran(et) {
    if (visite !== 'brevet') return;
    var ici = document.querySelector('#goAU') ? 'serie' : 'choix', voulu = et.ecran || 'choix';
    if (ici === voulu) return;
    var b = document.querySelector(voulu === 'serie' ? '#goGEN' : '#bk');
    if (b) b.click();
  }

  var boite = null, visite, liste, num, retour;

  /* Le cadre et la carte sont attachés à la page, pas à l'écran : ils suivent la cible quoi qu'il arrive.
     Sur iPhone, demander un défilement plus loin que la page fausse les positions renvoyées par
     getBoundingClientRect : on borne donc le défilement, et on ne mesure que des écarts à l'intérieur de la page. */
  function placer() {
    if (!boite) return;
    var et = liste[num], cible = et.c && document.querySelector(et.c), app = document.getElementById('app');
    var carte = boite.querySelector('.tu-carte'), trou = boite.querySelector('.tu-trou'), fond = boite.querySelector('.tu-fond');
    boite.className = cible ? '' : 'tu-plein';
    // zone utile : l'écran moins les encoches et une marge
    var cs = getComputedStyle(fond), M = 14, E = 18, H = fond.clientHeight; // E : écart entre la cible et la carte
    var haut = parseFloat(cs.paddingTop) + M, bas = H - parseFloat(cs.paddingBottom) - M;
    var gauche = parseFloat(cs.paddingLeft) + M, droite = fond.clientWidth - parseFloat(cs.paddingRight) - M;
    function poser(x, l, y, hmax) {
      carte.style.left = x + 'px'; carte.style.width = l + 'px'; carte.style.top = y + 'px'; carte.style.maxHeight = hmax + 'px';
    }
    var L = Math.min(480, droite - gauche), X = (gauche + droite - L) / 2, V = bas - haut;
    poser(X, L, 0, V);
    var h = carte.offsetHeight;
    if (!cible) { carte.style.top = (haut + bas - h) / 2 + 'px'; return; }
    // position de la cible dans la page
    var o = boite.getBoundingClientRect(), r = cible.getBoundingClientRect();
    var t = r.height, y = r.top - o.top, x = r.left - o.left;
    var max = Math.max(0, app.getBoundingClientRect().bottom - o.top - Math.max(H, window.innerHeight));
    function borner(s) { return Math.max(0, Math.min(max, s)); }
    var S; // défilement voulu
    function tient(a, b) { // le bloc de a à b (dans la page) tient-il à l'écran ?
      S = borner((a + b - haut - bas) / 2);
      return a - S >= haut - 1 && b - S <= bas + 1;
    }
    if (tient(y - 4, y + t + E + h)) poser(X, L, y + t + E, h);
    else if (tient(y - E - h, y + t)) poser(X, L, y - E - h, h);
    else if (r.width < (droite - gauche) * .6) { // téléphone couché : la carte se met à côté
      tient(y, y + t);
      var aDroite = droite - x - r.width > x - gauche;
      var cx = aDroite ? x + r.width + E : Math.max(gauche, x - E - 480);
      poser(cx, Math.min(480, (aDroite ? droite : x - E) - cx), 0, V);
      carte.style.top = S + (haut + bas - carte.offsetHeight) / 2 + 'px';
    } else { // vraiment pas la place : la carte est réduite (son texte défile), du côté le plus dégagé
      var S1 = borner(y - haut - 4), sous = S1 + bas - y - t - E;
      var S2 = borner(y + t - bas), sur = y - E - S2 - haut;
      if (sous >= sur) { S = S1; poser(X, L, y + t + E, sous); }
      else { S = S2; h = Math.min(h, sur); poser(X, L, y - E - h, h); }
    }
    trou.style.left = x - 6 + 'px'; trou.style.top = y - 6 + 'px';
    trou.style.width = r.width + 12 + 'px'; trou.style.height = t + 12 + 'px';
    window.scrollTo(0, S);
  }

  function montrer(n) {
    num = n;
    allerEcran(liste[n]);
    var et = liste[n], fin = n === liste.length - 1, carte = boite.querySelector('.tu-carte');
    carte.innerHTML = '<h2 id="tu-t">' + et.t + '</h2>' +
      (et.installer && invite ? '<p>Elle s\'ouvrira comme une vraie appli, même sans internet.</p><p><button type="button" class="tu-b tu-inst">📲 Installer l\'appli</button></p>' : et.h) +
      '<div class="tu-pied"><span class="tu-n">' + (n + 1) + ' / ' + liste.length + '</span>' +
      (n ? '<button type="button" class="tu-b tu-prec">Retour</button>' : '') +
      '<button type="button" class="tu-b tu-suiv">' + (fin ? et.fin || 'Commencer' : n || et.suite ? 'Suivant' : 'C\'est parti') + '</button></div>' +
      (fin ? '' : '<button type="button" class="tu-passer">Passer la visite</button>');
    carte.querySelector('.tu-suiv').onclick = function () { if (fin) fermer(); else montrer(n + 1); };
    var inst = carte.querySelector('.tu-inst');
    if (inst) inst.onclick = function () {
      var ev = invite; invite = null; // une invitation ne sert qu'une fois
      function suite() { if (boite && liste[num].installer) montrer(num); }
      try {
        ev.prompt();
        ev.userChoice.then(function (c) { if (boite && c.outcome === 'accepted') montrer(num + 1); else suite(); }, suite);
      } catch (er) { suite(); }
    };
    if (n) carte.querySelector('.tu-prec').onclick = function () { montrer(n - 1); };
    if (!fin) carte.querySelector('.tu-passer').onclick = fermer;
    carte.scrollTop = 0;
    placer();
    try { carte.focus({ preventScroll: true }); } catch (e) {}
  }

  function touche(ev) { if (ev.key === 'Escape') fermer(); }

  function lancer(v) {
    if (boite || !document.querySelector(VISITES[v].repere)) return; // seulement sur le bon écran
    visite = v;
    noter(v, 'encours');
    liste = VISITES[v].etapes();
    retour = document.activeElement;
    boite = document.createElement('div');
    boite.id = 'jm-tuto';
    boite.innerHTML = '<div class="tu-fond"></div><div class="tu-trou"></div><div class="tu-haut"></div>' +
      '<div class="tu-carte" role="dialog" aria-modal="true" aria-labelledby="tu-t" tabindex="-1"></div>';
    document.body.appendChild(boite);
    document.getElementById('app').inert = true;
    document.addEventListener('keydown', touche);
    montrer(0);
  }

  function fermer() {
    if (!boite) return;
    noter(visite, 'vu');
    allerEcran({});
    boite.remove(); boite = null;
    document.getElementById('app').inert = false;
    document.removeEventListener('keydown', touche);
    window.scrollTo(0, 0);
    try { if (retour && retour.isConnected) retour.focus({ preventScroll: true }); } catch (e) {}
  }

  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  window.addEventListener('resize', placer);
  // les records arrivés du serveur redessinent l'accueil : on recale le cadre
  window.addEventListener('jm-historique', function () { setTimeout(placer, 0); });
  // l'élève vient de se présenter
  window.addEventListener('jm-eleve', function () {
    if (!lire('accueil')) setTimeout(function () { lancer('accueil'); }, 0);
    Object.keys(VISITES).forEach(function (v) { if (v !== 'accueil') ouvrir(v); });
  });
  // appelé par l'appli quand un écran qui a sa visite s'affiche
  function ouvrir(v) {
    if (lire(v) !== 'vu' && connu()) setTimeout(function () { lancer(v); }, 0);
  }

  function demarrer() {
    if (!connu() || !document.querySelector(VISITES.accueil.repere)) return;
    if (!lire('accueil')) noter('accueil', 'vu'); // déjà inscrit avant l'arrivée de la visite
    else if (lire('accueil') === 'encours') lancer('accueil');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();

  window.JMTUTO = { lancer: lancer, ouvrir: ouvrir };
})();
