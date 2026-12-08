/**
 * Données de DÉMONSTRATION : médecins (déjà vérifiés) pour tester l'orientation IA et la réservation.
 * Usage : npm run seed        (utilise DATABASE_URL si définie, sinon la base locale)
 * À n'utiliser qu'en test : ces comptes ont un mot de passe connu.
 */
const bcrypt = require('bcryptjs');
const db = require('../src/db');

const PASSWORD = 'Demo12345!';
const DOCTORS = [
  ['Aminatou Bello', 'aminatou.bello@demo.medcare', 'Médecine générale', 12, 5000],
  ['Joseph Mbarga', 'joseph.mbarga@demo.medcare', 'Médecine générale', 8, 5000],
  ['Fatima Hamadou', 'fatima.hamadou@demo.medcare', 'Pédiatrie', 10, 7000],
  ['Paul Essomba', 'paul.essomba@demo.medcare', 'Cardiologie', 15, 12000],
  ['Clarisse Ngo Bell', 'clarisse.ngobell@demo.medcare', 'Dermatologie', 9, 10000],
  ['Ibrahim Moussa', 'ibrahim.moussa@demo.medcare', 'Gastro-entérologie', 11, 10000],
  ['Estelle Tchoumi', 'estelle.tchoumi@demo.medcare', 'Gynécologie', 14, 10000],
  ['Samuel Ateba', 'samuel.ateba@demo.medcare', 'ORL', 7, 8000],
];

(async () => {
  console.log('Base :', await db.init());
  const hash = await bcrypt.hash(PASSWORD, 10);
  for (const [name, email, spec, exp, fee] of DOCTORS) {
    if (await db.one('SELECT 1 AS x FROM users WHERE email = $1', [email])) continue;
    const u = await db.one("INSERT INTO users (name,email,password_hash,role) VALUES ($1,$2,$3,'doctor') RETURNING id", [name, email, hash]);
    await db.query('INSERT INTO doctors (user_id, specialization, license_number, experience_years, consultation_fee, verified) VALUES ($1,$2,$3,$4,$5,TRUE)', [u.id, spec, 'DEMO-' + u.id, exp, fee]);
  }
  console.log(`${DOCTORS.length} médecins de démonstration prêts. Mot de passe : ${PASSWORD}`);
  process.exit(0);
})();
