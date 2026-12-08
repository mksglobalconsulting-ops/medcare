# Medcare API

Backend de l'application Medcare : comptes patients/médecins, rendez-vous, orientation IA, chat, salle vidéo,
dossiers médicaux, facturation. Node.js + Express + PostgreSQL.

## Tester sur votre ordinateur (2 minutes)
```bash
npm install
npm run seed      # 8 médecins de démonstration (mot de passe : Demo12345!)
npm run dev       # http://localhost:5000
npm test          # 44 vérifications automatiques de tous les parcours
```
Sans `DATABASE_URL`, une base PostgreSQL embarquée est créée dans `./data` : rien à installer.
Dans l'application mobile : `EXPO_PUBLIC_API_URL=http://IP_DE_VOTRE_PC:5000/api`.

## Mettre en ligne : voir GUIDE_HEBERGEMENT.md
