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

### Schéma de données (première version)

```mermaid
erDiagram
    USER ||--o{ ACTION_AUDIT_LOG : executes
    STORMSHIELD_APPLIANCE ||--o{ RAW_LOG : emits
    STORMSHIELD_APPLIANCE ||--o{ THREAT_ALERT : contains
    STORMSHIELD_APPLIANCE ||--o{ FIREWALL_RULE : manages
    THREAT_ALERT ||--o{ ALERT_LOG_MAPPING : groups
    THREAT_ALERT ||--o{ FIREWALL_RULE : triggers
    FIREWALL_RULE ||--o{ ACTION_AUDIT_LOG : logs

    USER {
        UUID id PK
        VARCHAR email
        VARCHAR password_hash
        VARCHAR full_name
        ENUM role
        BOOLEAN is_active
        TIMESTAMPTZ created_at
        TIMESTAMPTZ updated_at
    }

    STORMSHIELD_APPLIANCE {
        UUID id PK
        VARCHAR name
        INET ip_address
        INT api_port
        TEXT encrypted_api_key
        BOOLEAN is_auto_mitigation_enabled
        INT threat_threshold_auto_block
        VARCHAR status
        TIMESTAMPTZ last_ping
        TIMESTAMPTZ created_at
    }

    RAW_LOG {
        UUID id PK
        TIMESTAMPTZ timestamp
        UUID appliance_id FK
        VARCHAR log_type
        INET src_ip
        INT src_port
        INET dst_ip
        INT dst_port
        VARCHAR protocol
        VARCHAR action_taken
        TEXT raw_message
    }

    THREAT_ALERT {
        UUID id PK
        UUID appliance_id FK
        VARCHAR title
        TEXT description
        ENUM severity
        INT danger_score
        INET attacker_ip
        INET target_ip
        INT raw_logs_count
        JSONB ai_explanation
        BOOLEAN is_resolved
        TIMESTAMPTZ created_at
    }

    ALERT_LOG_MAPPING {
        UUID alert_id PK, FK
        TIMESTAMPTZ log_timestamp PK
    }

    FIREWALL_RULE {
        UUID id PK
        UUID appliance_id FK
        UUID alert_id FK
        VARCHAR stormshield_rule_id
        ENUM action
        INET source_ip
        INET destination_ip
        ENUM rule_source
        ENUM status
        TIMESTAMPTZ applied_at
        TIMESTAMPTZ expires_at
        TIMESTAMPTZ created_at
    }

    ACTION_AUDIT_LOG {
        UUID id PK
        UUID rule_id FK
        UUID executed_by_user FK
        ENUM action_type
        TIMESTAMPTZ executed_at
        BOOLEAN is_automated
        ENUM status_result
        JSONB execution_details
    }
```

### Principes du modèle

- `raw_logs` est la table à forte volumétrie : elle stocke les logs bruts de StormShield et est pensée pour être compatible avec TimescaleDB pour l’analyse temporelle.
- `threat_alerts` sert à regrouper plusieurs logs sous une alerte consolidée.
- `firewall_rules` représente les règles de blocage ou d’isolement appliquées par le SOAR.
- `action_audit_logs` garantit la traçabilité complète des actions automatisées ou manuelles.
- `users` gère le RBAC (ADMIN / ANALYST / AUDITOR).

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
