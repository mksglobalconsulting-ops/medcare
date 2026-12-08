# Mettre le backend Medcare en ligne (gratuit) — pas à pas

**Architecture :** application (Vercel ou mobile) → **API sur Render** → **base PostgreSQL sur Neon**.
Les deux services ont une offre gratuite. Durée : environ 30 minutes la première fois.

> **À savoir avant de commencer — limites de l'offre gratuite**
> - **Render gratuit se met en veille après ~15 min sans visite** : la première requête suivante prend 30 à 60 s. Acceptable pour une démonstration, pas pour de vrais patients (offre payante ≈ 7 $/mois pour supprimer la veille).
> - **Neon gratuit** conserve vos données (contrairement à une base gratuite qui expire), mais avec des quotas limités.
> - Des **données de santé réelles** imposent des obligations légales (consentement, hébergement, confidentialité) à vérifier pour votre pays **avant** d'accueillir de vrais patients. Cette mise en ligne convient aux tests et démonstrations.

---

## Étape 1 — Mettre le code sur GitHub
1. Créez un dépôt **privé** sur github.com (ex. `medcare-api`).
2. Dans le dossier `medcare-backend` :
```bash
git init
git add .
git commit -m "Medcare API"
git branch -M main
git remote add origin https://github.com/VOTRE_COMPTE/medcare-api.git
git push -u origin main
```
Le fichier `.gitignore` empêche d'envoyer `node_modules`, `data` et `.env` (vos secrets ne doivent **jamais** être sur GitHub).

## Étape 2 — Créer la base de données (Neon)
1. Créez un compte sur **neon.tech**, puis « Create project » (nom : `medcare`, région la plus proche : Europe/Frankfurt).
2. Sur le tableau de bord, copiez la **Connection string** (elle commence par `postgresql://…`). Gardez-la : c'est votre `DATABASE_URL`.
3. Rien d'autre à faire : les tables se créent toutes seules au premier démarrage de l'API.

## Étape 3 — Déployer l'API (Render)
1. Créez un compte sur **render.com** et connectez votre GitHub.
2. **New → Web Service** → choisissez le dépôt `medcare-api`.
3. Réglages : Runtime **Node** · Build Command `npm install` · Start Command `npm start` · Instance type **Free**.
   (Alternative : **New → Blueprint**, Render lit `render.yaml` et pré-remplit tout.)
4. **Environment Variables** — ajoutez :

| Variable | Valeur |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | la chaîne copiée depuis Neon |
| `JWT_SECRET` | une longue phrase aléatoire (32+ caractères) — sur Mac/Linux : `openssl rand -hex 32` |
| `ROOM_SECRET` | une autre phrase aléatoire (16+ caractères) |
| `CORS_ORIGINS` | l'adresse de votre site Vercel, ex. `https://medcare.vercel.app` (sans `/` final) |
| `ADMIN_EMAIL` | votre email d'administrateur |
| `ADMIN_PASSWORD` | un mot de passe fort (10+ caractères) |
| `ANTHROPIC_API_KEY` | *(optionnel)* clé de console.anthropic.com pour l'IA ; sans elle, des règles simples orientent les patients |
| `VIDEO_BASE_URL` | `https://meet.jit.si` pour tester |
| `TZ_OFFSET_MIN` | `60` (Cameroun, UTC+1) |
| `AUTO_VERIFY_DOCTORS` | `true` **pour vos tests seulement** ; en réel, laissez vide et validez les médecins vous-même |

5. **Create Web Service**. Attendez « Live » (3-5 min). Vous obtenez une adresse du type `https://medcare-api.onrender.com`.
6. Vérifiez : ouvrez `https://medcare-api.onrender.com/health` → vous devez voir `{"status":"ok"}`.
   Si le service ne démarre pas, l'onglet **Logs** affiche la liste exacte des variables manquantes.

## Étape 4 — (Optionnel) Médecins de démonstration
Sans médecin vérifié, l'orientation IA n'a personne à proposer. Deux options :
- **Option A (démo rapide) :** inscrivez des médecins depuis l'application avec `AUTO_VERIFY_DOCTORS=true`.
- **Option B (8 médecins prêts) :** depuis votre ordinateur, avec la même base Neon :
```bash
DATABASE_URL="postgresql://…(la chaîne Neon)" npm run seed
```
Mot de passe de ces comptes : `Demo12345!` → à supprimer avant toute vraie ouverture.

## Étape 5 — Connecter l'application
**Version web (Vercel)** : projet Vercel → *Settings → Environment Variables* → ajoutez
`EXPO_PUBLIC_API_URL` = `https://medcare-api.onrender.com/api` (avec `/api`) → *Deployments → Redeploy*.
**Application mobile** : créez le fichier `.env` à la racine du projet mobile avec la même ligne, puis `npx expo start -c`.
Pour un APK : `eas build` lit cette variable si vous la déclarez dans `eas.json` (section `env`) ou via `eas env:create`.

## Étape 6 — Premier test complet
1. Ouvrez l'app → « Se connecter » avec `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
2. Onglet **Médecins** : validez les médecins en attente (vérifiez leur numéro d'ordre).
3. Créez un compte patient → « Consulter un médecin » → décrivez des symptômes → choisissez un créneau → confirmez.
4. Depuis le compte du médecin : **Rendez-vous** → Chat / Appel vidéo.

## Dépannage
| Symptôme | Cause probable |
|---|---|
| « Serveur injoignable » à la 1re connexion | L'API était en veille : attendez 1 minute et réessayez |
| Erreur CORS dans le navigateur | `CORS_ORIGINS` ne correspond pas exactement à l'adresse Vercel (https, pas de `/` final) |
| La page web charge mais la connexion échoue | `EXPO_PUBLIC_API_URL` non défini ou sans `/api` — redéployez Vercel après l'avoir ajouté |
| Aucun médecin proposé par l'IA | Aucun médecin vérifié (étape 4 / validation par l'admin) |
| Caméra impossible sur le site | Le site doit être en HTTPS (Vercel l'est) et le navigateur doit avoir l'autorisation |

## Pour aller plus loin (production réelle)
Instance Render payante (pas de veille) · Jitsi auto-hébergé ou service vidéo dédié (meet.jit.si est public, sans garantie) ·
sauvegardes automatiques de la base · journalisation/surveillance · conformité aux règles locales sur les données de santé.
