# T-ESP-800-project-100880-PAR_STORMSHIELD

# 🛡️ StormShield AI Defender

[![License: Proprietary](https://img.shields.io/badge/License-Proprietary-red.svg)](#)
[![Python: 3.10+](https://img.shields.io/badge/Python-3.10%2B-blue.svg)](https://www.python.org/)
[![Status: In Development](https://img.shields.io/badge/Status-In%20Development-orange.svg)](#)

https://curly-waffle-kzy9nl5.pages.github.io/

**StormShield AI Defender** est une solution de cybersécurité hybride qui injecte une couche d'intelligence artificielle au cœur de l'écosystème Stormshield. Le projet vise à transformer la défense périmétrique en passant de règles statiques à une protection cognitive, proactive et autonome.

---

## 🚀 Vision du Projet

Face à l'explosion du coût des violations de données (estimé à 4.4M$ en 2025), cette solution automatise la détection et la réponse aux menaces pour réduire radicalement le temps d'exposition (MTTD) et les coûts opérationnels.

### Piliers technologiques :

- **Analyse Comportementale :** Détection d'anomalies en temps réel via les logs SNS.
- **SOAR Natif :** Réponse automatisée via l'API/SDK Stormshield.
- **Pentesting IA :** Simulation de failles continue pour une sécurité préventive.
- **Self-Learning :** Modèles adaptatifs apprenant des nouveaux vecteurs d'attaque.

---

## 🏗️ Architecture du Système (Prévue)

Le projet est découpé en 5 modules majeurs (PBS) :

1. **IA Cyber Defense Core :** Moteur de scoring et de détection ML.
2. **Stormshield Bridge :** Connecteur API et ingestion Syslog.
3. **Command Center :** Interface utilisateur (Dashboard React/FastAPI).
4. **AI Pipeline :** Feature engineering et entraînement automatisé.
5. **SecOps Governance :** Audit des décisions IA et RBAC.

---

## 🛠️ Stack Technique

| Composant                     | Technologie                                            |
| :---------------------------- | :----------------------------------------------------- |
| **Backend**                   | Python 3.11, FastAPI                                   |
| **Intelligence Artificielle** | Scikit-learn, River (Online Learning), PyTorch         |
| **Base de Données**           | PostgreSQL + TimescaleDB (Séries temporelles)          |
| **Interface Frontend**        | React 19, TypeScript, Vite, Ant Design 6, Tailwind v4, Recharts |
| **Orchestration**             | Docker & Docker Compose                                |
| **Ingestion Logs**            | Logstash / Custom Syslog Collector                     |

---

## 📅 Roadmap de Développement

### Phase 1 : Initialisation & Connectivité (En cours)

- [x] Setup du dépôt et de la CI/CD Front (GitHub Actions).
- [ ] Développement du module d'ingestion Syslog Stormshield.
- [ ] Établissement de la connexion API sécurisée.

### Phase 2 : Intelligence & Détection

- [ ] Normalisation des logs (Feature Engineering).
- [ ] Entraînement du modèle de détection d'anomalies de base.
- [ ] Implémentation du moteur de scoring de menace.

### Phase 3 : Automatisation & UX

- [ ] Développement du moteur de règles de réponse automatique.
- [x] Création du Dashboard (`front/`).
- [ ] Mise en place de la gouvernance et de l'audit des logs IA.

---

## 🖥️ Dashboard Frontend (`front/`)

### Arborescence

```
front/
├── index.html              # point d'entrée Vite (monte l'app dans #root)
├── vite.config.ts          # config Vite + config des tests (Vitest)
├── eslint.config.js        # règles ESLint (flat config)
├── .prettierrc             # règles de formatage
├── tsconfig*.json          # config TypeScript (app / node)
├── public/                 # assets servis tels quels (favicon, worker MSW)
└── src/
    ├── main.tsx            # bootstrap React (+ API simulée en dev)
    ├── App.tsx             # providers + routeur
    ├── app/ auth/ api/     # routes, authentification, couche d'accès à l'API
    ├── components/         # briques d'UI (layout, communs, graphiques, écrans)
    ├── pages/              # un fichier par écran
    ├── mocks/              # API simulée (MSW) tant que le back n'est pas connecté
    └── test/               # setup des tests + helper de rendu
```

Détails (architecture, mocks, branchement du back) : [`front/README.md`](front/README.md).

### Démarrage (dev)

#### Avec Node en local

```bash
cd front
npm install        # génère node_modules + package-lock.json
npm run dev        # http://localhost:5173
```

#### Avec Docker

Le service de dev est lancé **par défaut** (il fait `npm install` tout seul au
démarrage, puis `npm run dev`). Le hot reload marche aussi dans le conteneur :
les fichiers modifiés sous Windows n'y envoient pas d'événement, donc Vite les
vérifie toutes les 300 ms (`WATCH_POLLING=true` dans `docker-compose.yml`) :

```bash
docker compose up        # = make dev — http://localhost:5173
docker compose up -d     # en arrière-plan
```

Entrer dans le conteneur (il s'appelle `front`, image Alpine → `sh`) :

```bash
docker exec -ti front sh   # tu arrives dans /app (= le dossier front/)
```

Arrêter :

```bash
docker compose down        # = make stop
```

### Scripts front (`front/package.json`)

| Script                 | Rôle                                     |
| ---------------------- | ---------------------------------------- |
| `npm run dev`          | serveur de dev (HMR) sur le port 5173    |
| `npm run build`        | typecheck (`tsc -b`) puis build de prod  |
| `npm run preview`      | sert le build de prod localement         |
| `npm run lint`         | ESLint                                   |
| `npm test`             | tests Vitest (une passe)                 |
| `npm run test:watch`   | tests en mode watch                      |
| `npm run format`       | formate le code avec Prettier            |
| `npm run format:check` | vérifie le formatage (utilisé par la CI) |

### Intégration continue

`.github/workflows/front.yml` se déclenche sur push / PR touchant `front/**`.
Il exécute, sur Node 20 : `npm ci` → `format:check` → `lint` → `test` → `build`.

> `npm ci` exige un `package-lock.json` commité. Pense à l'ajouter au dépôt
> après le premier `npm install`.

### Production — TODO

Le câblage compose est en place (service `front` derrière `--profile prod`), mais
la logique de build n'est pas écrite :

```bash
docker compose --profile prod up --build   # http://localhost:3000 — échoue tant que le Dockerfile est un stub
```

Reste à faire :

- `front/Dockerfile` : stub décrivant la cible (Vite → `dist/` → nginx) — à remplir.
- `front/nginx.conf` : à recréer (supprimé, décrit dans le stub Dockerfile).
- `Makefile` : cibles `prod` / `build` / `restart` à remplir.
