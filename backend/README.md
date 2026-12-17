# Backend StormShield AI Defender

## Arborescence

```text
backend/
├── .env.example
├── .gitignore
├── docker-compose.yml
├── package.json
├── README.md
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│       └── 20261030_init/
│           └── migration.sql
└── src/
    ├── app.js
    ├── server.js
    ├── config/
    │   ├── database.js
    │   ├── env.js
    │   └── prisma.js
    ├── controllers/
    │   └── healthController.js
    ├── middlewares/
    │   └── errorHandler.js
    ├── routes/
    │   ├── health.routes.js
    │   └── index.js
    └── services/
        └── healthService.js
```

## Prérequis

- Node.js 18+
- npm
- Docker + Docker Compose
- PostgreSQL (via Docker pour le développement)

## 1) Installation des dépendances

```bash
cd /Users/faithgotglin-dayi/Downloads/StormShieldAiDefender/backend
npm install
```

## 2) Configuration de l’environnement

```bash
cp .env.example .env
```

Le fichier `.env` doit contenir au minimum :

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/stormshieldai_db?schema=public
CORS_ORIGIN=*
```

## 3) Lancer la base de données

```bash
cd /Users/faithgotglin-dayi/Downloads/StormShieldAiDefender/backend
docker compose up -d db
```

Vérifier le conteneur :

```bash
docker compose ps
```

## 4) Initialiser Prisma

```bash
cd /Users/faithgotglin-dayi/Downloads/StormShieldAiDefender/backend
npx prisma generate
npx prisma db push
```

Si la base est correctement démarrée, Prisma doit créer ou synchroniser les tables selon le schéma.

> Note : la partie TimescaleDB est prévue dans le schéma Prisma (`timescaledb`), mais selon l’image PostgreSQL utilisée, l’extension peut nécessiter une base Postgres dédiée avec Timescale installé.

## 5) Démarrer le backend

```bash
cd /Users/faithgotglin-dayi/Downloads/StormShieldAiDefender/backend
npm run dev
```

Vérification du lancement attendu :

```bash
Serveur backend démarré sur http://localhost:5000
```

## 6) Tester les endpoints

### Accueil

```bash
curl http://localhost:5000/
```

Réponse attendue :

```json
{"success":true,"message":"API StormShield AI Defender prête.","version":"1.0.0"}
```

### Santé du service

```bash
curl http://localhost:5000/api/health
```

Réponse attendue :

```json
{"success":true,"data":{"status":"ok","service":"stormshield-ai-defender-api","timestamp":"..."}}
```

### Vérification BDD Prisma

```bash
node - <<'NODE'
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const result = await prisma.$queryRaw`SELECT 1 as ok`;
  console.log(result);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
NODE
```

Réponse attendue :

```json
[{ "ok": 1 }]
```

## Endpoints de base

- `GET /` : message d’accueil de l’API
- `GET /api/health` : vérifie la disponibilité du service

## Base de données

Le backend est prêt à connecter PostgreSQL via `DATABASE_URL`.
Le fichier `docker-compose.yml` fournit une base locale pour le développement.

## Commandes utiles

```bash
# redémarrer le backend
npm run dev

# générer le client Prisma
npx prisma generate

# synchroniser le schéma avec la DB
npx prisma db push

# ouvrir Prisma Studio
npx prisma studio
```
