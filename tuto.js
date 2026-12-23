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
    '#jm-tuto{position:fixed;inset:0;z-index:9000;touch-action:none;overscroll-behavior:contain}' +
    '#jm-tuto .tu-trou{position:absolute;border-radius:22px;border:4px solid #ffc93c;box-shadow:0 0 0 3000px rgba(8,16,48,.78)}' +
    '#jm-tuto.tu-plein{background:rgba(8,16,48,.78)}#jm-tuto.tu-plein .tu-trou{display:none}' +
    '#jm-tuto .tu-carte{position:absolute;left:14px;right:14px;max-width:480px;margin:0 auto;box-sizing:border-box;max-height:calc(100% - 28px);overflow:auto;' +
    'background:#fff8e7;color:#2b1a12;border-radius:22px;padding:16px;font:500 17px/1.5 Nunito,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.4)}' +
    '#jm-tuto .tu-carte:focus{outline:none}' +
    '#jm-tuto h2{font:700 23px/1.2 Fredoka,sans-serif;margin:0 0 6px}#jm-tuto p{margin:0 0 8px;font-size:17px}' +
    '#jm-tuto .tu-pied{display:flex;align-items:center;gap:8px;margin-top:12px}' +
    '#jm-tuto .tu-n{flex:1;font:700 15px Nunito,sans-serif;color:#6d4c33;white-space:nowrap}' +
    '#jm-tuto button{font-family:Fredoka,sans-serif;cursor:pointer;color:#2b1a12}' +
    '#jm-tuto .tu-b{border:0;border-radius:14px;min-height:46px;padding:0 16px;font-size:17px;font-weight:600;background:#fff;box-shadow:0 3px 0 rgba(0,0,0,.18)}' +
    '#jm-tuto .tu-suiv{background:#ffc93c}' +
    '#jm-tuto .tu-passer{display:block;margin:10px auto 0;border:0;background:none;text-decoration:underline;font:700 15px Nunito,sans-serif;min-height:40px;padding:0 14px;color:#6d4c33}' +
    '#jm-tuto .tu-q{text-align:center;font:700 28px/1.2 Fredoka,sans-serif;margin:8px 0}' +
    '#jm-tuto .tu-r{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '#jm-tuto .tu-r button{border:0;border-radius:14px;background:#fff;min-height:54px;font-size:23px;font-weight:600;box-shadow:0 3px 0 rgba(0,0,0,.18)}' +
    '#jm-tuto .tu-r button.ok{background:#1f7a43;color:#fff}#jm-tuto .tu-r button.ko{background:#c62828;color:#fff}' +
    '#jm-tuto .tu-fx{margin-top:12px}#jm-tuto .tu-corr{background:#fff3d6;border-radius:12px;padding:8px 10px;font:600 17px/1.5 Fredoka,sans-serif;text-align:center}' +
    '#jm-tuto ol{margin:0 0 8px;padding-left:24px}#jm-tuto li{margin-bottom:4px}#jm-tuto svg{vertical-align:-4px}' +
    '.tu-aide{align-self:center;border:2px solid rgba(255,255,255,.6);background:transparent;color:#fff;border-radius:999px;padding:8px 18px;font:700 16px Nunito,sans-serif;min-height:44px;cursor:pointer}';

  var ua = navigator.userAgent;
  var IOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var ANDROID = /Android/.test(ua);
  function installee() {
    return navigator.standalone === true || !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  }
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
    if (!installee() && (IOS || ANDROID)) L.push({ t: 'Garde l\'appli sur ton téléphone',
      h: (IOS
        ? '<ol><li>Ouvre cette page dans <b>Safari</b>.</li><li>Touche <b>Partager</b> ' + PARTAGER + ' (parfois caché derrière <b>•••</b>).</li><li>Choisis <b>Sur l\'écran d\'accueil</b>.</li></ol>'
        : '<ol><li>Dans <b>Chrome</b>, touche le menu <b>⋮</b> en haut à droite.</li><li>Choisis <b>Ajouter à l\'écran d\'accueil</b> ou <b>Installer</b>.</li></ol>') +
        (IOS && e ? '<p>À la première ouverture, réécris ton nom : tes records reviendront.</p>' : '') });
    L.push({ t: 'C\'est tout ! 🎉', h: '<p>Pour revoir cette visite, touche <b>Comment ça marche ?</b> en bas de l\'accueil.</p>' });
    return L;
  }

  var boite = null, liste, num, retour;

  function placer() {
    if (!boite) return;
    var et = liste[num], cible = et.c && document.querySelector(et.c);
    var carte = boite.querySelector('.tu-carte'), trou = boite.querySelector('.tu-trou');
    boite.className = cible ? '' : 'tu-plein';
    var H = boite.clientHeight, h = carte.offsetHeight;
    if (!cible) { carte.style.top = Math.max(14, (H - h) / 2) + 'px'; return; }
    // on fait défiler pour que la cible et la carte tiennent ensemble à l'écran
    var r = cible.getBoundingClientRect(), bloc = r.height + 24 + h;
    window.scrollBy(0, r.top - Math.max(18, (H - bloc) / 2));
    r = cible.getBoundingClientRect();
    // page arrivée en butée (petit écran) et aucune place autour : cible en bas, carte au-dessus
    if (r.bottom + 32 + h > H && r.top - 32 - h < 0) { window.scrollBy(0, r.bottom - (H - 14)); r = cible.getBoundingClientRect(); }
    trou.style.cssText = 'left:' + (r.left - 6) + 'px;top:' + (r.top - 6) + 'px;width:' + (r.width + 12) + 'px;height:' + (r.height + 12) + 'px;box-sizing:border-box';
    var y = r.bottom + 18;
    if (y + h > H - 14) y = r.top - 18 - h; // pas la place en dessous : au-dessus
    carte.style.top = Math.max(14, Math.min(y, H - h - 14)) + 'px';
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
    };
  }

  function montrer(n) {
    num = n;
    var et = liste[n], fin = n === liste.length - 1, carte = boite.querySelector('.tu-carte');
    carte.innerHTML = '<h2 id="tu-t">' + et.t + '</h2>' + et.h + (et.essai ? '<div class="tu-essai"></div>' : '') +
      '<div class="tu-pied"><span class="tu-n">' + (n + 1) + ' / ' + liste.length + '</span>' +
      (n ? '<button type="button" class="tu-b tu-prec">Retour</button>' : '') +
      '<button type="button" class="tu-b tu-suiv">' + (fin ? 'Commencer' : n ? 'Suivant' : 'C\'est parti') + '</button></div>' +
      (fin ? '' : '<button type="button" class="tu-passer">Passer la visite</button>');
    if (et.essai) essai(carte.querySelector('.tu-essai'));
    carte.querySelector('.tu-suiv').onclick = function () { if (fin) fermer(); else montrer(n + 1); };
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
