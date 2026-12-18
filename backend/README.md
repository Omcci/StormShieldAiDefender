# Backend FastAPI — StormShield AI Defender

## Stack

- Framework : FastAPI
- Langage : Python 3.11+
- Base de données : PostgreSQL
- ORM/schéma : Prisma (modélisation de la base) + SQLAlchemy en préparation pour le runtime backend
- Container local DB : Docker Compose dans `backend/docker-compose.yml`

## Structure

```text
backend/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── api/
│   │   ├── __init__.py
│   │   └── routes/
│   │       ├── __init__.py
│   │       ├── alerts.py
│   │       ├── auth.py
│   │       ├── logs.py
│   │       ├── models.py
│   │       ├── overview.py
│   │       ├── sources.py
│   │       └── system.py
│   ├── core/
│   │   ├── config.py
│   │   └── security.py
│   ├── db/
│   │   ├── base.py
│   │   └── models.py
│   ├── models/
│   │   └── schemas.py
│   └── services/
│       └── mock_service.py
├── prisma/
│   └── schema.prisma
├── .env.example
├── docker-compose.yml
├── requirements.txt
├── README.md
└── tests/
```

## Prérequis

- Python 3.11+
- pip
- Docker + Docker Compose
- PostgreSQL 15 (fourni par le `docker-compose.yml` du backend)

## Procédure de test locale

### 1) Démarrer la base PostgreSQL

```bash
cd backend
docker compose up -d db
```

Vérification rapide :

```bash
docker compose ps
```

Le service `db` doit être `Up` et la base `stormshieldai_db` doit être prête.

### 2) Créer l’environnement virtuel et installer les dépendances

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Le fichier `.env` contient les paramètres de connexion à la base locale :

```env
APP_NAME=StormShield AI Defender
ENVIRONMENT=development
DEBUG=true
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/stormshieldai_db
CORS_ORIGINS=["*"]
```

### 3) Vérifier la connexion PostgreSQL

```bash
python - <<'PY'
import os
from sqlalchemy import create_engine, text

url = os.getenv('DATABASE_URL')
engine = create_engine(url)
with engine.connect() as conn:
    print(conn.execute(text('SELECT 1')).scalar())
PY
```

La sortie attendue est :

```text
1
```

### 4) Démarrer le backend FastAPI

```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 5000
```

### 5) Tests de validation rapides

Dans un autre terminal :

```bash
curl http://localhost:5000/
curl http://localhost:5000/health
curl "http://localhost:5000/api/overview?range=24h"
curl "http://localhost:5000/api/logs?limit=10&offset=0"
```

Le backend doit répondre en JSON avec un statut `200` et les structures attendues par le frontend.

### 6) Vérification Prisma (schéma DB)

Si tu veux générer le client Prisma et valider le schéma :

```bash
cd backend
npx prisma validate --schema prisma/schema.prisma
```

Puis pour générer le client Prisma :

```bash
npx prisma generate --schema prisma/schema.prisma
```

Note : dans ce projet, le `docker-compose.yml` PostgreSQL est la source de vérité pour l’environnement de développement. Le schéma Prisma sert de représentation structurée de la base de données et prépare les migrations / le modèle métier.

## Schéma de la base de données

Le modèle de données ci-dessous correspond à la structure attendue pour StormShield AI Defender. Il est aussi décrit dans le fichier `backend/prisma/schema.prisma`.

```mermaid
classDiagram
    class User {
        +UUID id
        +string email
        +string password_hash
        +string full_name
        +UserRole role
        +bool is_active
        +datetime created_at
        +datetime updated_at
    }

    class StormshieldAppliance {
        +UUID id
        +string name
        +string ip_address
        +int api_port
        +string encrypted_api_key
        +bool is_auto_mitigation_enabled
        +int threat_threshold_auto_block
        +string status
        +datetime last_ping
        +datetime created_at
    }

    class RawLog {
        +UUID id
        +datetime timestamp
        +UUID appliance_id
        +string log_type
        +string src_ip
        +int src_port
        +string dst_ip
        +int dst_port
        +string protocol
        +string action_taken
        +string raw_message
    }

    class ThreatAlert {
        +UUID id
        +UUID appliance_id
        +string title
        +string description
        +ThreatSeverity severity
        +int danger_score
        +string attacker_ip
        +string target_ip
        +int raw_logs_count
        +json ai_explanation
        +bool is_resolved
        +datetime created_at
    }

    class AlertLogMapping {
        +UUID alert_id
        +datetime log_timestamp
    }

    class FirewallRule {
        +UUID id
        +UUID appliance_id
        +UUID alert_id
        +string stormshield_rule_id
        +ActionType action
        +string source_ip
        +string destination_ip
        +RuleSource rule_source
        +ActionStatus status
        +datetime applied_at
        +datetime expires_at
        +datetime created_at
    }

    class ActionAuditLog {
        +UUID id
        +UUID rule_id
        +UUID executed_by_user
        +ActionType action_type
        +datetime executed_at
        +bool is_automated
        +ActionStatus status_result
        +json execution_details
    }

    class UserRole {
        <<enumeration>>
        ADMIN
        ANALYST
        AUDITOR
    }

    class ThreatSeverity {
        <<enumeration>>
        LOW
        MEDIUM
        HIGH
        CRITICAL
    }

    class ActionType {
        <<enumeration>>
        BLOCK_IP
        CREATE_RULE
        ISOLATE_HOST
        REMOVE_RULE
    }

    class ActionStatus {
        <<enumeration>>
        PENDING
        APPLIED
        FAILED
        ROLLED_BACK
    }

    class RuleSource {
        <<enumeration>>
        MANUAL
        AI_AUTOMATIC
        AI_PROPOSED
    }

    User "1" --> "0..*" ActionAuditLog
    StormshieldAppliance "1" --> "0..*" RawLog
    StormshieldAppliance "1" --> "0..*" ThreatAlert
    StormshieldAppliance "1" --> "0..*" FirewallRule
    ThreatAlert "1" --> "0..*" AlertLogMapping
    ThreatAlert "1" --> "0..*" FirewallRule
    FirewallRule "1" --> "0..*" ActionAuditLog

    User --> UserRole
    ThreatAlert --> ThreatSeverity
    FirewallRule --> ActionType
    FirewallRule --> RuleSource
    FirewallRule --> ActionStatus
    ActionAuditLog --> ActionType
    ActionAuditLog --> ActionStatus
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
