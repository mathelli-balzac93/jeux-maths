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
  const CLASSES = ['4e4', '4e6', '5e5', '5e6', '5e9'];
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

  function eleve() { return lire(CLE_ELEVE, null); }

  // ---------- Fenêtre de saisie du nom ----------
  let fenetreOuverte = null;
  function demanderEleve() {
    if (fenetreOuverte) return fenetreOuverte;
    fenetreOuverte = new Promise(function (resolve) {
      const actuel = eleve() || {};
      const fond = document.createElement('div');
      fond.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:99999;' +
        'display:flex;align-items:center;justify-content:center;padding:16px;font-family:Arial,sans-serif';
      const optionsClasses = CLASSES.map(function (c) {
        return '<option' + (c === actuel.classe ? ' selected' : '') + '>' + c + '</option>';
      }).join('');
      fond.innerHTML =
        '<form style="background:#fff;color:#222;border-radius:14px;padding:22px;width:100%;max-width:360px;' +
        'box-shadow:0 10px 30px rgba(0,0,0,.3);font-size:17px">' +
        '<h2 style="margin:0 0 6px;font-size:21px">Qui joue ?</h2>' +
        '<p style="margin:0 0 16px;font-size:14px;color:#555">Tes scores seront envoyés à ton professeur.</p>' +
        champ('Prénom', 'prenom', actuel.prenom) +
        champ('Nom', 'nomFamille', actuel.nomFamille) +
        '<label style="display:block;margin-bottom:18px">Classe<br>' +
        '<select name="classe" required style="' + styleChamp() + '">' +
        '<option value="">— choisir —</option>' + optionsClasses + '</select></label>' +
        '<button type="submit" style="width:100%;padding:13px;font-size:18px;border:0;border-radius:10px;' +
        'background:#2563eb;color:#fff;font-weight:bold">Valider</button></form>';
      document.body.appendChild(fond);

      fond.querySelector('form').addEventListener('submit', function (ev) {
        ev.preventDefault();
        const f = ev.target;
        const prenom = f.prenom.value.trim();
        const nomFamille = f.nomFamille.value.trim().toUpperCase();
        const classe = f.classe.value;
        if (!prenom || !nomFamille || !classe) return;
        const e = { prenom: prenom, nomFamille: nomFamille, classe: classe };
        ecrire(CLE_ELEVE, e);
        fond.remove();
        try { window.dispatchEvent(new Event('jm-eleve')); } catch (er) {}
        fenetreOuverte = null;
        resolve(e);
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
    if (!e) e = await demanderEleve();
    const file = lire(CLE_FILE, []);
    file.push({
      id: Date.now() + '-' + Math.random().toString(36).slice(2, 8),
      nom: e.nomFamille + ' ' + e.prenom,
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
    if (!eleve()) demanderEleve();
    viderFile();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
  window.addEventListener('online', viderFile);

  window.JeuxScores = { envoyerScore: envoyerScore, changerEleve: demanderEleve, eleve: eleve };
})();
