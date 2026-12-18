# Backend FastAPI — StormShield AI Defender

## Stack

- Framework : FastAPI
- Langage : Python 3.11+
- Base de données : PostgreSQL 15 via Docker
- Modélisation DB : Prisma (`backend/prisma/schema.prisma`)
- Runtime DB access : `psycopg` (PostgreSQL) dans une couche repositories/ propre
- Frontend attendu : contrat API déjà défini dans `front/src/api` et `front/src/domain`

## Structure du backend

```text
backend/
├── app/
│   ├── api/
│   │   ├── controllers/
│   │   │   ├── alerts_controller.py
│   │   │   ├── auth_controller.py
│   │   │   ├── logs_controller.py
│   │   │   ├── models_controller.py
│   │   │   ├── overview_controller.py
│   │   │   ├── sources_controller.py
│   │   │   ├── system_controller.py
│   │   │   └── users_controller.py
│   │   └── routes/
│   │       ├── alerts.py
│   │       ├── auth.py
│   │       ├── logs.py
│   │       ├── models.py
│   │       ├── overview.py
│   │       ├── sources.py
│   │       ├── system.py
│   │       └── users.py
│   ├── core/
│   │   ├── config.py
│   │   ├── database.py
│   │   └── security.py
│   ├── models/
│   │   └── schemas.py
│   ├── repositories/
│   │   ├── alerts_repository.py
│   │   ├── auth_repository.py
│   │   ├── logs_repository.py
│   │   ├── models_repository.py
│   │   ├── overview_repository.py
│   │   ├── sources_repository.py
│   │   ├── system_repository.py
│   │   └── users_repository.py
│   ├── services/
│   │   ├── alerts_service.py
│   │   ├── auth_service.py
│   │   ├── logs_service.py
│   │   ├── models_service.py
│   │   ├── overview_service.py
│   │   ├── sources_service.py
│   │   └── system_service.py
│   ├── __init__.py
│   └── main.py
├── prisma/
│   └── schema.prisma
├── .env
├── .env.example
├── .gitignore
├── docker-compose.yml
├── requirements.txt
├── README.md
└── tests/
```

## Prérequis

- Python 3.11+
- `pip`
- Docker + Docker Compose
- PostgreSQL 15 (fourni par `docker-compose.yml`)

## Procédure de test locale

### 1) Démarrer PostgreSQL

```bash
cd backend
docker compose up -d db adminer
```

Vérification rapide :

```bash
docker compose ps
```

Le service `db` doit être en `Up` et la base `stormshieldai_db` doit être disponible.

### 2) Créer l’environnement virtuel et installer les dépendances

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Le fichier `.env` est local et ne doit jamais être commit :

```env
APP_NAME=StormShield AI Defender
ENVIRONMENT=development
DEBUG=true
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/stormshieldai_db
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Dans un vrai environnement (CI / prod), privilégier un secret manager, pas un `.env` versionné.

### 3) Vérifier la connexion PostgreSQL

```bash
cd backend
source .venv/bin/activate
python - <<'PY'
import os
import psycopg

conn = psycopg.connect(os.getenv('DATABASE_URL'))
with conn.cursor() as cur:
    cur.execute('SELECT 1')
    print(cur.fetchone()[0])
conn.close()
PY
```

Sortie attendue :

```text
1
```

### 4) Démarrer le backend FastAPI

```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 5100
```

### 5) Tester rapidement l’API

Dans un autre terminal :

```bash
curl http://localhost:5100/
curl http://localhost:5100/health
curl "http://localhost:5100/api/overview?range=24h"
curl "http://localhost:5100/api/logs?page=1&pageSize=10"
```

Le backend doit répondre en JSON avec un `200 OK` et les structures attendues par le frontend.

#### Swagger (documentation interactive)

FastAPI génère automatiquement une interface Swagger UI pour tester toutes les routes :

- Swagger UI : http://localhost:5100/docs
- Schéma OpenAPI brut (JSON) : http://localhost:5100/openapi.json

Pour tester les routes protégées :

1. Ouvrez http://localhost:5100/docs.
2. Dans la section `auth`, ouvrez `POST /api/auth/login` puis cliquez sur **Try it out**.
3. Renseignez `username` (l'email du compte) et `password`, puis cliquez sur **Execute**. Le cookie `session` est posé automatiquement, car Swagger est servi par le même serveur (`localhost:5100`).
4. Les autres routes sont maintenant accessibles. Selon le rôle du compte, certaines renverront `403`.

Notes :
- Un compte doit avoir un mot de passe défini. Les utilisateurs créés avant la mise en place de l'authentification ont un hash factice et ne peuvent pas se connecter ; définissez leur mot de passe via `PATCH /api/users/{user_id}` avec un compte ADMIN.
- Pour vous déconnecter, exécutez `POST /api/auth/logout`.
- Swagger est activé par défaut. Pour le désactiver en production, passez `docs_url=None, openapi_url=None` au constructeur `FastAPI` dans [main.py](/Users/faithgotglin-dayi/Downloads/StormShieldAiDefender/backend/app/main.py).

### 6) Vérification Prisma

Le schéma Prisma est une source de vérité pour la modélisation de la base, mais il n’est pas chargé automatiquement dans l’application Python.

Pour le valider :

```bash
cd backend
npx prisma validate --schema prisma/schema.prisma
```

Pour générer le client Prisma si besoin :

```bash
cd backend
npx prisma generate --schema prisma/schema.prisma
```

Pour appliquer le schéma à la base PostgreSQL locale (à faire après chaque modification de `schema.prisma`, et lors de la première installation) :

```bash
cd backend
npx prisma db push --schema prisma/schema.prisma
```

Les commandes `validate` et `generate` ne modifient pas la base : seul `db push` crée les tables et colonnes manquantes. Le projet n'a pas de dossier `prisma/migrations` : `db push` est donc la méthode de synchronisation utilisée.

Prisma 7 exige Node.js `20.19+`, `22.12+` ou `24+`. Avec une version plus ancienne, la CLI échoue avec `styleText is not a function`.

## Schéma de la base de données

Le schéma ci-dessous correspond à la structure de la base PostgreSQL utilisée par le projet. Il est également décrit dans `backend/prisma/schema.prisma`.

```mermaid
erDiagram
    USER ||--o{ ACTION_AUDIT_LOG : executes
    STORMSHIELD_APPLIANCE ||--o{ RAW_LOG : emits
    STORMSHIELD_APPLIANCE ||--o{ THREAT_ALERT : raises
    THREAT_ALERT ||--o{ ALERT_LOG_MAPPING : groups
    THREAT_ALERT ||--o{ FIREWALL_RULE : triggers
    FIREWALL_RULE ||--o{ ACTION_AUDIT_LOG : logs

    USER {
        UUID id PK
        VARCHAR email
        VARCHAR password_hash
        VARCHAR full_name
        USER_ROLE role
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
        THREAT_SEVERITY severity
        INT danger_score
        INET attacker_ip
        INET target_ip
        INT raw_logs_count
        JSON ai_explanation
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
        ACTION_TYPE action
        INET source_ip
        INET destination_ip
        RULE_SOURCE rule_source
        ACTION_STATUS status
        TIMESTAMPTZ applied_at
        TIMESTAMPTZ expires_at
        TIMESTAMPTZ created_at
    }

    ACTION_AUDIT_LOG {
        UUID id PK
        UUID rule_id FK
        UUID executed_by_user FK
        ACTION_TYPE action_type
        TIMESTAMPTZ executed_at
        BOOLEAN is_automated
        ACTION_STATUS status_result
        JSON execution_details
    }
```

## Notes importantes

- `Prisma` sert à définir le schéma de données et préparer les migrations / la modélisation métier.
- Le runtime Python utilise `psycopg` pour accéder à PostgreSQL.
- L’app ne doit pas exposer les secrets dans les logs ni dans les fichiers versionnés. Le `.env` est local et exclu de Git.
- Les routes backend doivent rester alignées sur le contrat de l’API front définie dans `front/src/api`.
```

## API contract attendu par le frontend

Le backend est aligné sur le contract frontend déjà défini dans le dossier `front/src/api` :

- `GET /api/overview`
- `GET /api/alerts`
- `GET /api/alerts/types`
- `PATCH /api/alerts`
- `GET /api/logs`
- `GET /api/models`
- `GET /api/models/{id}/history`
- `POST /api/models/{id}/retrain`
- `GET /api/sources`
- `PATCH /api/sources/{id}`
- `POST /api/sources`
- `GET /api/system/status`
- `GET /api/analysts`
- `POST /api/auth/login`
- `POST /api/auth/logout`

## Remarque importante

Le backend est bien un service FastAPI. La base PostgreSQL locale est démarrée via Docker Compose (`backend/docker-compose.yml`). Le schéma Prisma est utilisé pour formaliser le modèle de données et la structure de la BDD, tandis que le runtime Python reste basé sur FastAPI et la configuration de connexion PostgreSQL.
