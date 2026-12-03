# UsineData

Site de l'association UsineData : data analysts, testeurs logiciels et ingénieurs cybersécurité y partagent
retours d'expérience, articles et veille sur React, Node.js et Express.

- `client/` : front React (Vite, React Router)
- `server/` : API Node.js / Express, stockage dans un fichier JSON (`server/data/db.json`)

## Lancer en local

Prérequis : Node.js 18 ou plus.

```bash
# terminal 1 : API
cd server
npm install
npm run dev          # http://localhost:4000

# terminal 2 : front
cd client
npm install
npm run dev          # http://localhost:5173
```

Le front appelle l'API via le proxy Vite (`/api`), il n'y a rien d'autre à configurer en développement.

## Fonctionnement

- **Le premier compte créé devient administrateur.** Créez donc le vôtre en premier.
- Rôles : `member` (écrit, soumet), `editor` (relit et publie), `admin` (relit, publie, supprime).
  L'administrateur change les rôles depuis l'espace membres, bouton « Gérer les membres » (il doit toujours
  rester au moins un administrateur).
- Un article suit le cycle : brouillon → en relecture → publié. Modifier un article publié le repasse en relecture.
- Les liens de veille sont publiés directement par les membres connectés ; lecture publique.

## Sécurité déjà en place

Mots de passe hachés (bcrypt), jetons JWT de 7 jours, limitation de débit sur la connexion et l'inscription,
en-têtes `helmet`, CORS restreint, taille des requêtes limitée, validation des entrées, liens limités à http(s),
contenu affiché par React (échappé) et ouvert avec `rel="noopener noreferrer"`.

## Avant une mise en production

1. Définir `JWT_SECRET` (longue chaîne aléatoire) et `CLIENT_ORIGIN` : voir `server/.env.example`
   (le serveur refuse de démarrer en production sans `JWT_SECRET`). Les variables se passent à l'environnement,
   le serveur ne lit pas le fichier `.env` tout seul.
2. Lancer l'API avec `NODE_ENV=production`, construire le front avec `npm run build` (dossier `client/dist`)
   et le servir derrière HTTPS avec un proxy qui redirige `/api` vers l'API.
3. Remplacer le fichier JSON par une vraie base (PostgreSQL, SQLite) dès que l'activité grandit : tout l'accès
   aux données passe par `server/src/db.js`.
4. Prévoir la sauvegarde de `server/data/` tant que le stockage est un fichier.

## Pistes pour la suite

Page d'événements, profils publics des membres, commentaires sur les articles, flux RSS, mise en forme Markdown
des articles, notification des relecteurs, réinitialisation du mot de passe par e-mail.
