/* Données de démonstration d'Atelier Lou, partagées par le site et l'espace du salon.
   Tout reste dans le navigateur de la personne (localStorage) : rien n'est envoyé. */
(function () {
  const PRESTATIONS_DE_BASE = [
    { id: 'coupe-femme', groupe: 'Coupes', nom: 'Coupe et brushing', duree: 60, prix: 38 },
    { id: 'brushing', groupe: 'Coupes', nom: 'Brushing seul', duree: 30, prix: 24 },
    { id: 'coupe-homme', groupe: 'Coupes', nom: 'Coupe homme', duree: 30, prix: 22 },
    { id: 'coupe-enfant', groupe: 'Coupes', nom: 'Coupe enfant, moins de 12 ans', duree: 30, prix: 16 },
    { id: 'couleur', groupe: 'Couleur', nom: 'Couleur racines', duree: 90, prix: 55 },
    { id: 'balayage', groupe: 'Couleur', nom: 'Balayage', duree: 150, prix: 95 },
    { id: 'gloss', groupe: 'Couleur', nom: 'Gloss, pour raviver la couleur', duree: 45, prix: 32 },
    { id: 'soin', groupe: 'Soins', nom: 'Soin profond et massage du cuir chevelu', duree: 30, prix: 20 },
    { id: 'lissage', groupe: 'Soins', nom: 'Lissage brésilien', duree: 180, prix: 160 }
  ];

  // Horaires : 0 = dimanche. null = fermé.
  const HORAIRES = { 0: null, 1: null, 2: ['09:30', '19:00'], 3: ['09:30', '19:00'], 4: ['09:30', '19:00'], 5: ['09:30', '20:00'], 6: ['09:00', '18:00'] };
  const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const PRENOMS = ['Camille', 'Inès', 'Sarah', 'Léa', 'Nora', 'Julie', 'Marc', 'Yanis', 'Chloé', 'Manon', 'Emma', 'Hugo', 'Lina', 'Rose', 'Anaïs', 'Thomas'];

  const FERIES = ['01-01', '05-01', '07-14', '08-15', '11-01', '11-11', '12-25'];
  const horairesDe = d => FERIES.includes(String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')) ? null : HORAIRES[d.getDay()];
  const lire = (cle, defaut) => { try { const v = JSON.parse(localStorage.getItem(cle)); return v == null ? defaut : v; } catch (e) { return defaut; } };
  const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) {} };

  function prestations() {
    const prix = lire('lou-prix', {});
    return PRESTATIONS_DE_BASE.map(p => Object.assign({}, p, prix[p.id] != null ? { prix: prix[p.id] } : {}));
  }
  function changerPrix(id, prix) { const p = lire('lou-prix', {}); p[id] = prix; ecrire('lou-prix', p); }
  function remettrePrix() { ecrire('lou-prix', {}); }

  const cleDate = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const enMinutes = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
  const enHeure = m => Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0');
  const dateLongue = d => JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()];
  const depuisCle = k => { const [a, m, j] = k.split('-').map(Number); return new Date(a, m - 1, j); };

  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  // Rendez-vous imaginaires déjà pris, toujours les mêmes pour une date donnée.
  function rdvExemples(cle) {
    const d = depuisCle(cle); const h = horairesDe(d); if (!h) return [];
    const liste = []; let t = enMinutes(h[0]); const fin = enMinutes(h[1]); const ps = PRESTATIONS_DE_BASE.filter(p => p.duree <= 60);
    while (t < fin - 30) {
      const x = hash(cle + ':' + t);
      if (x % 100 < 25) {
        const p = ps[x % ps.length];
        if (t + p.duree <= fin) { liste.push({ id: 'ex-' + cle + '-' + t, cle, debut: t, presta: p.id, prenom: PRENOMS[(x >>> 4) % PRENOMS.length], exemple: true }); t += p.duree; continue; }
      }
      t += 30;
    }
    return liste;
  }

  const mesRdv = () => lire('lou-rdv', []);
  function ajouterRdv(r) { const l = mesRdv(); r.id = 'rdv-' + Date.now(); r.cree = Date.now(); l.push(r); ecrire('lou-rdv', l); return r; }
  function annulerRdv(id) { ecrire('lou-rdv', mesRdv().filter(r => r.id !== id)); const a = lire('lou-annules', []); if (id.startsWith('ex-')) { a.push(id); ecrire('lou-annules', a); } }
  function rdvDuJour(cle) {
    const annules = lire('lou-annules', []);
    return rdvExemples(cle).filter(r => !annules.includes(r.id)).concat(mesRdv().filter(r => r.cle === cle)).sort((a, b) => a.debut - b.debut);
  }
  function dureeDe(id) { const p = PRESTATIONS_DE_BASE.find(x => x.id === id); return p ? p.duree : 30; }

  function creneauxLibres(cle, duree) {
    const d = depuisCle(cle); const h = horairesDe(d); if (!h) return [];
    const pris = rdvDuJour(cle).map(r => [r.debut, r.debut + dureeDe(r.presta)]);
    const maintenant = new Date(); const estAujourdhui = cle === cleDate(maintenant);
    const minNow = maintenant.getHours() * 60 + maintenant.getMinutes() + 60;
    const libres = [];
    for (let t = enMinutes(h[0]); t + duree <= enMinutes(h[1]); t += 30) {
      if (estAujourdhui && t < minNow) continue;
      if (pris.some(([a, b]) => t < b && t + duree > a)) continue;
      libres.push(t);
    }
    return libres;
  }

  function joursOuverts(n) {
    const out = []; const d = new Date(); d.setHours(12, 0, 0, 0);
    for (let i = 0; out.length < n && i < 40; i++) { const x = new Date(d); x.setDate(d.getDate() + i); if (horairesDe(x)) out.push(x); }
    return out;
  }

  function etatDuSalon() {
    const n = new Date(); const h = horairesDe(n); const m = n.getHours() * 60 + n.getMinutes();
    if (h && m >= enMinutes(h[0]) && m < enMinutes(h[1])) return { ouvert: true, texte: 'Ouvert jusqu’à ' + enHeure(enMinutes(h[1])) };
    for (let i = 0; i < 8; i++) {
      const x = new Date(n); x.setDate(n.getDate() + i); const hh = horairesDe(x);
      if (!hh) continue; if (i === 0 && m >= enMinutes(hh[0])) continue;
      const quand = i === 0 ? 'aujourd’hui' : i === 1 ? 'demain' : JOURS[x.getDay()];
      return { ouvert: false, texte: 'Fermé, ouvre ' + quand + ' à ' + enHeure(enMinutes(hh[0])) };
    }
    return { ouvert: false, texte: 'Fermé' };
  }

  window.Lou = { prestations, changerPrix, remettrePrix, HORAIRES, JOURS, MOIS, MOIS_COURTS, cleDate, depuisCle, enMinutes, enHeure, dateLongue,
    rdvDuJour, mesRdv, ajouterRdv, annulerRdv, creneauxLibres, joursOuverts, etatDuSalon, dureeDe, lire, ecrire };
})();
