# STORMAI

Dashboard applicatif organisé en trois tiers : un **front** (React + TypeScript + Vite),
un **back** (Python) et une partie **AI** (notebook Jupyter).

> État actuel : seul le **front** est scaffoldé. Le back et l'AI sont des
> placeholders vides, et tout ce qui concerne la **production** est volontairement
> laissé en `TODO` tant que la stack n'est pas arrêtée.

## Arborescence

```
STORMAI/
├── .github/workflows/front.yml   # CI du front (format → lint → types → test → build)
├── docker-compose.yml            # dev par défaut ; prod derrière --profile prod (TODO)
├── Makefile                      # raccourcis (dev ok ; prod/build/restart = TODO)
├── front/                        # app React + TS + Vite (voir ci-dessous)
├── back/                         # API Python — non démarré
└── AI/                           # notebook Jupyter — non démarré
```

### `front/`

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
    ├── mocks/              # API simulée (MSW) tant que le back n'existe pas
    └── test/               # setup des tests + helper de rendu
```

Détails (architecture, mocks, branchement du back) : [`front/README.md`](front/README.md).

## Stack

| Couche        | Choix                                             |
| ------------- | ------------------------------------------------- |
| Build / dev   | Vite                                              |
| Langage       | TypeScript                                        |
| UI            | React 19 + Ant Design 6, Recharts                 |
| Données       | TanStack Query, React Router 7, MSW (mocks dev)   |
| Tests         | Vitest + Testing Library (jsdom)                  |
| Qualité       | ESLint + Prettier                                 |
| Runtime       | Node 24 LTS (voir `front/.nvmrc`)                 |
| Conteneur dev | `node:24-alpine` via Docker Compose               |

## Démarrage (dev)

### Avec Node en local

```bash
cd front
npm install        # génère node_modules + package-lock.json
npm run dev        # http://localhost:5173
```

### Avec Docker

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

## Scripts front (`front/package.json`)

| Script                  | Rôle                                          |
| ----------------------- | --------------------------------------------- |
| `npm run dev`           | serveur de dev (HMR) sur le port 5173         |
| `npm run build`         | typecheck (`tsc -b`) puis build de prod       |
| `npm run preview`       | sert le build de prod localement              |
| `npm run lint`          | ESLint (échoue aussi sur un avertissement)    |
| `npm run typecheck`     | vérification des types (`tsc -b`)             |
| `npm test`              | tests Vitest (une passe)                      |
| `npm run test:watch`    | tests en mode watch                           |
| `npm run test:coverage` | tests + couverture (rapport dans `coverage/`) |
| `npm run format`        | formate le code avec Prettier                 |
| `npm run format:check`  | vérifie le formatage (utilisé par la CI)      |

## Intégration continue

`.github/workflows/front.yml` se déclenche sur push / PR touchant `front/**`.
Il exécute, sur la version de Node de `front/.nvmrc` (24) : `npm ci` →
`format:check` → `lint` → `typecheck` → `test:coverage` → `build`. Un nouveau
push sur la même branche annule le run en cours, et le job s'arrête au bout de
15 minutes.
La couverture des tests s'affiche sur la page de résumé du run, et le rapport
HTML se télécharge dans l'artefact `coverage-report`.

> `npm ci` exige un `package-lock.json` commité. Pense à l'ajouter au dépôt
> après le premier `npm install`.

## Production — TODO

Le câblage compose est en place (service `front` derrière `--profile prod`), mais
la logique de build n'est pas écrite :

```bash
docker compose --profile prod up --build   # http://localhost:3000 — échoue tant que le Dockerfile est un stub
```

Reste à faire :

- `front/Dockerfile` : stub décrivant la cible (Vite → `dist/` → nginx) — à remplir.
- `front/nginx.conf` : à recréer (supprimé, décrit dans le stub Dockerfile).
- `Makefile` : cibles `prod` / `build` / `restart` à remplir.
