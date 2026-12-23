/**
 * tuto.js — visite guidée de la page d'accueil, à la première utilisation.
 *
 * - Démarre toute seule juste après la fenêtre « Qui joue ? » (élève ou invité).
 * - Ne s'impose pas aux élèves déjà inscrits : ils ont le bouton « Comment ça marche ? ».
 * - Une visite interrompue (appli fermée) reprend au lancement suivant ; « Passer » l'arrête pour de bon.
 * - N'envoie rien : la question d'essai ne compte pas dans les scores.
 */
(function () {
  var CLE = 'jm-tuto'; // absent → 'encours' → 'vu'
  function lire() { try { return localStorage.getItem(CLE); } catch (e) { return 'vu'; } }
  function noter(v) { try { localStorage.setItem(CLE, v); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }

  var CSS =
    '#jm-tuto{position:fixed;top:0;right:0;bottom:0;left:0;box-sizing:border-box;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);z-index:9000;touch-action:none;overscroll-behavior:contain}' +
    '#jm-tuto .tu-trou{position:absolute;border-radius:22px;border:4px solid #ffc93c;box-shadow:0 0 0 3000px rgba(8,16,48,.78)}' +
    '#jm-tuto.tu-plein{background:rgba(8,16,48,.78)}#jm-tuto.tu-plein .tu-trou{display:none}' +
    '#jm-tuto .tu-carte{position:absolute;box-sizing:border-box;overflow:auto;-webkit-text-size-adjust:100%;text-size-adjust:100%;' +
    'background:#fff8e7;color:#2b1a12;border-radius:22px;padding:16px 16px 0;font:500 17px/1.5 Nunito,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.4)}' +
    '#jm-tuto .tu-carte:focus{outline:none}' +
    '#jm-tuto h2{font:700 23px/1.2 Fredoka,sans-serif;margin:0 0 6px}#jm-tuto p{margin:0 0 8px;font-size:17px}' +
    '#jm-tuto .tu-pied{display:flex;align-items:center;gap:8px;margin:0 -16px;padding:10px 16px 8px;position:sticky;bottom:0;background:#fff8e7}' +
    '#jm-tuto .tu-n{flex:1;font:700 15px Nunito,sans-serif;color:#6d4c33;white-space:nowrap}' +
    '#jm-tuto button{font-family:Fredoka,sans-serif;cursor:pointer;color:#2b1a12}' +
    '#jm-tuto .tu-b{border:0;border-radius:14px;min-height:46px;padding:0 16px;font-size:17px;font-weight:600;background:#fff;box-shadow:0 3px 0 rgba(0,0,0,.18)}' +
    '#jm-tuto .tu-inst{width:100%;background:#1f7a43;color:#fff}#jm-tuto .tu-suiv{background:#ffc93c}' +
    '#jm-tuto .tu-passer{display:block;margin:0 auto 6px;border:0;background:none;text-decoration:underline;font:700 15px Nunito,sans-serif;min-height:40px;padding:0 14px;color:#6d4c33}' +
    '#jm-tuto .tu-q{text-align:center;font:700 28px/1.2 Fredoka,sans-serif;margin:8px 0}' +
    '#jm-tuto .tu-r{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '#jm-tuto .tu-r button{border:0;border-radius:14px;background:#fff;min-height:54px;font-size:23px;font-weight:600;box-shadow:0 3px 0 rgba(0,0,0,.18)}' +
    '#jm-tuto .tu-r button.ok{background:#1f7a43;color:#fff}#jm-tuto .tu-r button.ko{background:#c62828;color:#fff}' +
    '#jm-tuto .tu-fx{margin-top:12px}#jm-tuto .tu-corr{background:#fff3d6;border-radius:12px;padding:8px 10px;font:600 17px/1.5 Fredoka,sans-serif;text-align:center}' +
    '#jm-tuto ol{margin:0 0 8px;padding-left:24px}#jm-tuto li{margin-bottom:4px}#jm-tuto svg{vertical-align:-4px}' +
    '@media(max-width:340px){#jm-tuto .tu-b{padding:0 12px;font-size:16px}}' +
    '.tu-aide{align-self:center;border:2px solid rgba(255,255,255,.6);background:transparent;color:#fff;border-radius:999px;padding:8px 18px;font:700 16px Nunito,sans-serif;min-height:44px;cursor:pointer}';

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
    if (lire() !== 'vu') ev.preventDefault(); // pas de bandeau du navigateur par-dessus la visite
    if (boite && liste[num].installer) montrer(num);
  });
  window.addEventListener('appinstalled', function () { invite = null; });
  var PARTAGER = '<svg width="20" height="24" viewBox="0 0 20 24" fill="none" stroke="#1565c0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H3v13h14V9h-3M10 15V2M6 6l4-4 4 4"/></svg>';

  function etapes() {
    var S = window.JeuxScores, e = S && S.eleve(), L = [];
    L.push({ t: 'Bienvenue' + (e ? ' ' + esc(e.prenom) : '') + ' ! 👋',
      h: '<p>Je te montre comment marche l\'appli. Ça prend une minute.</p>' });
    L.push(e
      ? { c: '.who', t: 'C\'est bien toi ?', h: '<p>Tes scores sont envoyés à ton professeur sous ce nom. Si ce n\'est pas le tien, touche <b>Ce n\'est pas moi</b> après la visite.</p>' }
      : { c: '.who', t: 'Tu joues en invité', h: '<p>Tu as accès à tout, mais tes scores ne sont pas envoyés. Tu es élève de la classe ? Touche <b>M\'inscrire</b> après la visite.</p>' });
    L.push({ c: '#goAM', t: 'Activités mentales', h: '<p>Les mêmes questions qu\'en classe, pour les refaire à la maison.</p>' });
    L.push({ c: '#goJX', t: 'Révision', h: '<p>Choisis ton niveau, puis ton chapitre. Tu peux jouer avec le chrono ou <b>sans chrono</b>, à ton rythme.</p>' });
    L.push({ c: '#goTB', t: 'Tables éclair', h: '<p>Pour connaître tes tables par cœur. Tu choisis lesquelles travailler.</p>' });
    L.push({ c: '#goBR', t: 'Je veux réussir mon brevet', h: '<p>Pour les 3e : automatismes, exercices et brevet blanc. Garde un brouillon à côté de toi.</p>' });
    L.push({ c: '#goCB', t: 'Le compte est bon', h: '<p>Un mini-jeu : atteins le nombre cible avec les quatre opérations.</p>' });
    L.push({ t: 'À toi d\'essayer !', essai: 1, h: '<p>Touche la bonne réponse. Ici, ça ne compte pas.</p>' });
    if (!installee() && (IOS || ANDROID)) L.push({ t: 'Garde l\'appli sur ton téléphone', installer: 1,
      h: IOS
        ? '<ol><li>Ouvre cette page dans <b>Safari</b>.</li><li>Touche <b>Partager</b> ' + PARTAGER + ' (parfois caché derrière <b>•••</b>).</li><li>Choisis <b>Sur l\'écran d\'accueil</b>.</li></ol>' +
          (e ? '<p>À la première ouverture, réécris ton nom : tes records reviendront.</p>' : '')
        : '<ol><li>Ouvre le menu du navigateur : <b>⋮</b> ou <b>≡</b>.</li><li>Choisis <b>Ajouter à l\'écran d\'accueil</b> ou <b>Installer</b>.</li></ol><p>Tu ne trouves pas ? Ouvre cette page dans <b>Chrome</b>.</p>' });
    L.push({ t: 'C\'est tout ! 🎉', h: '<p>Pour revoir cette visite, touche <b>Comment ça marche ?</b> en bas de l\'accueil.</p>' });
    return L;
  }

  var boite = null, liste, num, retour;

  function placer() {
    if (!boite) return;
    var et = liste[num], cible = et.c && document.querySelector(et.c);
    var carte = boite.querySelector('.tu-carte'), trou = boite.querySelector('.tu-trou');
    boite.className = cible ? '' : 'tu-plein';
    // zone utile : l'écran moins les encoches et une marge
    var cs = getComputedStyle(boite), M = 14, E = 18; // E : écart entre la cible et la carte
    var haut = parseFloat(cs.paddingTop) + M, bas = boite.clientHeight - parseFloat(cs.paddingBottom) - M;
    var gauche = parseFloat(cs.paddingLeft) + M, droite = boite.clientWidth - parseFloat(cs.paddingRight) - M;
    function poser(x, l, y, hmax) {
      carte.style.left = x + 'px'; carte.style.width = l + 'px'; carte.style.top = y + 'px'; carte.style.maxHeight = hmax + 'px';
    }
    var L = Math.min(480, droite - gauche), X = (gauche + droite - L) / 2;
    poser(X, L, haut, bas - haut);
    var h = carte.offsetHeight;
    if (!cible) { carte.style.top = (haut + bas - h) / 2 + 'px'; return; }
    var r = cible.getBoundingClientRect(), t = r.height;
    function defiler(dy) { window.scrollBy(0, dy); r = cible.getBoundingClientRect(); }
    function dessous() { return r.bottom + E + h <= bas + 1; }
    function dessus() { return r.top - E - h >= haut - 1; }
    // on fait défiler pour que la cible et la carte tiennent ensemble à l'écran
    defiler(r.top - Math.max(haut + 4, (haut + bas - t - E - h) / 2));
    if (!dessous() && !dessus()) defiler(r.bottom - bas + 2); // page arrivée en butée : cible en bas, carte au-dessus
    if (dessous()) poser(X, L, r.bottom + E, h);
    else if (dessus()) poser(X, L, r.top - E - h, h);
    else if (r.width < (droite - gauche) * .6) { // téléphone couché : la carte se met à côté
      defiler(r.top - (haut + bas - t) / 2);
      var aDroite = droite - r.right > r.left - gauche;
      var x = aDroite ? r.right + E : Math.max(gauche, r.left - E - 480);
      poser(x, Math.min(480, (aDroite ? droite : r.left - E) - x), haut, bas - haut);
      carte.style.top = (haut + bas - carte.offsetHeight) / 2 + 'px';
    } else { // vraiment pas la place : la carte est réduite et son texte défile
      defiler(r.top - haut - 4);
      poser(X, L, r.bottom + E, bas - r.bottom - E);
    }
    trou.style.cssText = 'left:' + (r.left - 6) + 'px;top:' + (r.top - 6) + 'px;width:' + (r.width + 12) + 'px;height:' + (t + 12) + 'px;box-sizing:border-box';
  }

  function essai(zone) {
    zone.innerHTML = '<div class="tu-q">6 × 7 = ?</div><div class="tu-r">' + [36, 42, 48, 13].map(function (n) {
      return '<button type="button" data-n="' + n + '">' + n + '</button>'; }).join('') + '</div><div class="tu-fx" aria-live="polite"></div>';
    zone.querySelector('.tu-r').onclick = function (ev) {
      var b = ev.target.closest('button'); if (!b || b.disabled) return;
      var bon = b.dataset.n === '42';
      zone.querySelectorAll('.tu-r button').forEach(function (x) { x.disabled = true; if (x.dataset.n === '42') x.classList.add('ok'); });
      if (!bon) b.classList.add('ko');
      zone.querySelector('.tu-fx').innerHTML = bon
        ? '<p><b>Bravo !</b> Dans les jeux de révision, enchaîne les bonnes réponses : tes points sont multipliés.</p>'
        : '<div class="tu-corr">6 × 7 = 5 × 7 + 7 = 35 + 7 = 42</div><p style="margin-top:8px"><b>Ce n\'est pas grave !</b> Quand tu te trompes, la correction s\'affiche. Lis-la avant de continuer.</p>';
      placer();
      // téléphone couché : la carte défile, on amène l'explication à l'écran
      var c = boite.querySelector('.tu-carte'); c.scrollTop = c.scrollHeight;
    };
  }

  function montrer(n) {
    num = n;
    var et = liste[n], fin = n === liste.length - 1, carte = boite.querySelector('.tu-carte');
    carte.innerHTML = '<h2 id="tu-t">' + et.t + '</h2>' +
      (et.installer && invite ? '<p>Elle s\'ouvrira comme une vraie appli, même sans internet.</p><p><button type="button" class="tu-b tu-inst">📲 Installer l\'appli</button></p>' : et.h) + (et.essai ? '<div class="tu-essai"></div>' : '') +
      '<div class="tu-pied"><span class="tu-n">' + (n + 1) + ' / ' + liste.length + '</span>' +
      (n ? '<button type="button" class="tu-b tu-prec">Retour</button>' : '') +
      '<button type="button" class="tu-b tu-suiv">' + (fin ? 'Commencer' : n ? 'Suivant' : 'C\'est parti') + '</button></div>' +
      (fin ? '' : '<button type="button" class="tu-passer">Passer la visite</button>');
    if (et.essai) essai(carte.querySelector('.tu-essai'));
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

  function lancer() {
    if (boite || !document.querySelector('#goAM')) return; // seulement sur l'accueil
    noter('encours');
    liste = etapes();
    retour = document.activeElement;
    boite = document.createElement('div');
    boite.id = 'jm-tuto';
    boite.innerHTML = '<div class="tu-trou"></div><div class="tu-carte" role="dialog" aria-modal="true" aria-labelledby="tu-t" tabindex="-1"></div>';
    document.body.appendChild(boite);
    document.getElementById('app').inert = true;
    document.addEventListener('keydown', touche);
    montrer(0);
  }

  function fermer() {
    if (!boite) return;
    noter('vu');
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
  window.addEventListener('jm-eleve', function () { if (!lire()) setTimeout(lancer, 0); });

  function demarrer() {
    var S = window.JeuxScores, connu = S && (S.eleve() || S.estInvite());
    if (!connu) return;
    if (!lire()) noter('vu'); // déjà inscrit avant l'arrivée de la visite
    else if (lire() === 'encours') lancer();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();

  window.JMTUTO = { lancer: lancer };
})();
