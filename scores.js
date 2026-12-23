/**
 * scores.js — envoi automatique des scores vers le Google Sheet du prof.
 *
 * Utilisation dans un jeu :
 *   <script src="scores.js"></script>                       (dans chaque page de jeu)
 *   JeuxScores.envoyerScore('5e - Fractions', score, dureeEnSecondes, {bonnes, questions, reussite, niveau, abandon});
 *   JeuxScores.changerEleve();                               (bouton « Ce n'est pas moi »)
 *
 * - Au premier lancement, l'élève saisit prénom, nom et classe (une seule fois).
 * - Les scores sont mis en file d'attente sur le téléphone : si l'élève joue
 *   hors connexion, ils partent automatiquement dès que le réseau revient.
 */
(function () {
  // ====== À RÉGLER ======
  const URL_SCRIPT = 'https://script.google.com/macros/s/AKfycbwzg5-QzKLiTryQeyn7DOrF9aFj6zDFgYAAtGS7QgQkrERI5WvMzlVpOB-_430eG7OY/exec';
  const CLASSES = ['3e3', '3e4', '3e7', '3e8', '4e4', '4e6', '5e5', '5e6', '5e9', 'Autre'];
  const LIBELLES = { Autre: 'Autre (hors de mes classes)' };
  // ======================

  const CLE_ELEVE = 'jm-eleve';
  const CLE_FILE = 'jm-scores-en-attente';

  function lire(cle, defaut) {
    try {
      const v = JSON.parse(localStorage.getItem(cle));
      return v == null ? defaut : v;
    } catch (e) { return defaut; }
  }
  function ecrire(cle, valeur) {
    try { localStorage.setItem(cle, JSON.stringify(valeur)); } catch (e) {}
  }

  // seul un élève vérifié par le serveur compte (les anciennes saisies non vérifiées sont redemandées)
  function eleve() { const e = lire(CLE_ELEVE, null); return e && e.verifie ? e : null; }
  // joueur hors de mes classes : il joue librement, rien n'est envoyé
  function estInvite() { const e = lire(CLE_ELEVE, null); return !!(e && e.invite); }

  // ---------- Fenêtre de saisie du nom ----------
  let fenetreOuverte = null;
  function demanderEleve() {
    if (fenetreOuverte) return fenetreOuverte;
    fenetreOuverte = new Promise(function (resolve) {
      const actuel = eleve() || {};
      const fond = document.createElement('div');
      fond.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;background:rgba(0,0,0,.6);z-index:99999;overflow:auto;' +
        'display:flex;padding:16px;font-family:Arial,sans-serif';
      const optionsClasses = CLASSES.map(function (c) {
        return '<option value="' + c + '"' + (c === actuel.classe ? ' selected' : '') + '>' + (LIBELLES[c] || c) + '</option>';
      }).join('');
      fond.innerHTML =
        '<form style="margin:auto;box-sizing:border-box;background:#fff;color:#222;border-radius:14px;padding:22px;width:100%;max-width:360px;' +
        'box-shadow:0 10px 30px rgba(0,0,0,.3);font-size:17px">' +
        '<h2 style="margin:0 0 6px;font-size:21px">Qui joue ?</h2>' +
        '<p style="margin:0 0 16px;font-size:14px;color:#555">Tu es en ' + CLASSES.filter(function (c) { return !LIBELLES[c]; }).join(', ') + ' ? Écris ton vrai prénom et ton nom : tes scores sont envoyés à ton professeur. Les pseudos ne sont pas acceptés.</p>' +
        champ('Prénom', 'prenom', actuel.prenom) +
        champ('Nom', 'nomFamille', actuel.nomFamille) +
        '<label style="display:block;margin-bottom:18px">Classe<br>' +
        '<select name="classe" required style="' + styleChamp() + '">' +
        '<option value="">— choisir —</option>' + optionsClasses + '</select></label>' +
        '<p class="jm-msg" style="color:#c62828;font-size:15px;margin:0 0 12px;min-height:0"></p>' +
        '<button type="submit" style="width:100%;padding:13px;font-size:18px;border:0;border-radius:10px;' +
        'background:#2563eb;color:#fff;font-weight:bold">Valider</button>' +
        '<button type="button" class="jm-invite" style="width:100%;margin-top:10px;padding:11px;font-size:15px;border:1px solid #bbb;' +
        'border-radius:10px;background:#fff;color:#333">Je ne suis pas dans ces classes : jouer sans envoyer mes scores</button></form>';
      document.body.appendChild(fond);

      const msg = fond.querySelector('.jm-msg');
      fond.querySelector('.jm-invite').addEventListener('click', function () {
        ecrire(CLE_ELEVE, { invite: true });
        fond.remove();
        fenetreOuverte = null;
        try { window.dispatchEvent(new Event('jm-eleve')); } catch (er) {}
        resolve(null);
      });
      const btn = fond.querySelector('button[type=submit]');
      fond.querySelector('form').addEventListener('submit', async function (ev) {
        ev.preventDefault();
        const f = ev.target;
        const prenom = f.prenom.value.trim();
        const nomFamille = f.nomFamille.value.trim().toUpperCase();
        const classe = f.classe.value;
        if (!prenom || !nomFamille || !classe) return;
        if (!navigator.onLine) { msg.textContent = 'Connecte-toi à internet pour t\'inscrire (une seule fois).'; return; }
        btn.disabled = true; btn.textContent = 'Vérification…'; msg.textContent = '';
        try {
          const q = '?verif=1&classe=' + encodeURIComponent(classe) + '&nom=' + encodeURIComponent(nomFamille) +
            '&prenom=' + encodeURIComponent(prenom);
          const r = await (await fetch(URL_SCRIPT + q)).json();
          if (!r.trouve) {
            msg.textContent = 'Je ne trouve pas « ' + prenom + ' ' + nomFamille + ' » en ' + classe +
              '. Écris ton vrai prénom et ton nom comme sur la liste de la classe.';
            return;
          }
          const e = { prenom: r.prenom, nomFamille: r.nom, classe: classe, verifie: true };
          ecrire(CLE_ELEVE, e);
          recupererRecords(e);
          fond.remove();
          fenetreOuverte = null;
          try { window.dispatchEvent(new Event('jm-eleve')); } catch (er) {}
          resolve(e);
        } catch (er) {
          msg.textContent = 'Vérification impossible pour le moment. Réessaie dans un instant.';
        } finally {
          btn.disabled = false; btn.textContent = 'Valider';
        }
      });
    });
    return fenetreOuverte;
  }

  function styleChamp() {
    return 'display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:10px;' +
      'font-size:17px;border:1px solid #bbb;border-radius:8px';
  }
  function champ(libelle, nom, valeur) {
    return '<label style="display:block;margin-bottom:12px">' + libelle +
      '<input name="' + nom + '" required maxlength="25" autocomplete="off" value="' +
      String(valeur || '').replace(/"/g, '&quot;') + '" style="' + styleChamp() + '"></label>';
  }

  // ---------- Records : récupérés depuis le Google Sheet ----------
  // Après une réinstallation (ou sur un nouveau téléphone), l'appli redemande les meilleurs scores
  // de l'élève ; chaque page remet ensuite ses records à partir de cet historique.
  const CLE_HIST = 'jm-historique';
  async function recupererRecords(e) {
    e = e || eleve();
    if (!e || !navigator.onLine || URL_SCRIPT.indexOf('http') !== 0) return;
    try {
      const q = '?records=1&classe=' + encodeURIComponent(e.classe) + '&nom=' + encodeURIComponent(e.nomFamille) +
        '&prenom=' + encodeURIComponent(e.prenom);
      const r = await (await fetch(URL_SCRIPT + q)).json();
      if (!r || !r.h) return;
      ecrire(CLE_HIST, { t: Date.now(), h: r.h });
      try { window.dispatchEvent(new Event('jm-historique')); } catch (er) {}
    } catch (er) {}
  }
  function historique() { const x = lire(CLE_HIST, null); return x && x.h ? x.h : null; }

  // ---------- Envoi des scores ----------
  let envoiEnCours = false;
  async function viderFile() {
    if (envoiEnCours || !navigator.onLine || URL_SCRIPT.indexOf('http') !== 0) return;
    envoiEnCours = true;
    try {
      const envoyes = [];
      for (const s of lire(CLE_FILE, [])) {
        try {
          await fetch(URL_SCRIPT, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(s)
          });
          envoyes.push(s.id);
        } catch (e) {
          break; // réseau coupé : on réessaiera plus tard
        }
      }
      // On relit la file (un score a pu arriver pendant l'envoi)
      ecrire(CLE_FILE, lire(CLE_FILE, []).filter(function (s) { return envoyes.indexOf(s.id) === -1; }));
    } finally {
      envoiEnCours = false;
    }
  }

  async function envoyerScore(jeu, score, duree, extra) {
    extra = extra || {};
    let e = eleve();
    if (!e && estInvite()) return; // invité : pas d'envoi
    if (!e) e = await demanderEleve();
    if (!e) return;
    const file = lire(CLE_FILE, []);
    file.push({
      id: Date.now() + '-' + Math.random().toString(36).slice(2, 8),
      nom: e.nomFamille + ' ' + e.prenom,
      nomFamille: e.nomFamille,
      prenom: e.prenom,
      classe: e.classe,
      jeu: String(jeu),
      score: Number(score),
      duree: duree == null ? '' : Math.round(Number(duree)),
      bonnes: extra.bonnes == null ? '' : extra.bonnes,
      questions: extra.questions == null ? '' : extra.questions,
      reussite: extra.reussite == null ? '' : extra.reussite,
      niveau: extra.niveau == null ? '' : extra.niveau,
      abandon: extra.abandon ? 'oui' : '',
      date: new Date().toISOString()
    });
    ecrire(CLE_FILE, file.slice(-200)); // garde au plus 200 scores en attente
    viderFile();
  }

  // Au chargement : demander le nom si besoin, et envoyer ce qui attend
  function demarrer() {
    if (!eleve() && !estInvite()) demanderEleve();
    viderFile();
    if (eleve() && !lire(CLE_HIST, null)) recupererRecords();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
  window.addEventListener('online', viderFile);

  window.JeuxScores = { envoyerScore: envoyerScore, changerEleve: demanderEleve, eleve: eleve, estInvite: estInvite, historique: historique };
})();
