# STORM AI — front

Console d'analyse SOC : vue d'ensemble, alertes, logs, modèles IA, sources.
React 19 + TypeScript strict + Vite, composants [Ant Design 6](https://ant.design),
styles [Tailwind CSS 4](https://tailwindcss.com), graphiques
[Recharts](https://recharts.org), données via [TanStack Query](https://tanstack.com/query).

Tant que le back n'existe pas, l'API est **simulée dans le navigateur** par
[MSW](https://mswjs.io) (voir [Mocks](#mocks-et-branchement-du-back)).

## Démarrer

```bash
npm install
npm run dev          # http://localhost:5173
```

Mode démo : n'importe quel identifiant, avec un mot de passe de 8 caractères ou plus.

| Script                  | Rôle                                         |
| ----------------------- | -------------------------------------------- |
| `npm run dev`           | serveur de dev Vite (+ API simulée)          |
| `npm test`              | tests Vitest (unitaires + intégration pages) |
| `npm run test:coverage` | tests + couverture du code                   |
| `npm run lint`          | ESLint (TS, hooks, a11y, TanStack Query)     |
| `npm run typecheck`     | vérification des types (`tsc -b`)            |
| `npm run format:check`  | Prettier                                     |
| `npm run build`         | type-check + build de production             |

**Couverture** : `npm run test:coverage` affiche dans le terminal, pour chaque
fichier, la part des lignes, branches et fonctions exécutées par les tests,
puis écrit un rapport détaillé dans `coverage/index.html` (lignes non testées
surlignées ; dans Docker, le dossier apparaît aussi côté Windows). Sont exclus
les tests, l'API simulée (`src/mocks`) et les fichiers sans code exécutable.
La commande échoue si la couverture passe sous les seuils de `vite.config.ts`
(`coverage.thresholds`), à relever à mesure que des tests s'ajoutent.
En CI, le tableau s'affiche sur la page de résumé du run GitHub
(`scripts/coverage-summary.mjs`) et le rapport HTML se télécharge dans
l'artefact `coverage-report`.

**Scripts d'installation des dépendances** : aucun ne s'exécute pendant
`npm install` / `npm ci` (champ `allowScripts` de `package.json`, lu par
npm 11.21 et plus récent). Ces scripts sont le vecteur habituel des paquets
npm piégés, et aucun n'est nécessaire ici :

- `esbuild` (utilisé par Vite) vérifiait son binaire, qui vient de toute façon
  du paquet `@esbuild/<plateforme>` présent dans le lock ;
- `msw` copiait `public/mockServiceWorker.js` : après une mise à jour de msw,
  lancer `npx msw init public` et committer le fichier (sinon le navigateur
  signale en console que le worker n'est pas à jour).

Quand une nouvelle dépendance arrive avec un script, `npm install-scripts ls`
la signale : `npm install-scripts deny <paquet>` si le paquet fonctionne
sans, sinon `npm install-scripts approve <paquet>` (approbation limitée à
cette version).

## Architecture

```
src/
├── main.tsx              # bootstrap (+ démarrage des mocks en dev)
├── index.css             # entrée Tailwind : thème (couleurs, typo, points de rupture) et styles de base
├── App.tsx               # providers + routeur
├── app/                  # routes, chemins, filtres dans l'URL, QueryClient, providers
├── auth/                 # contexte d'auth, garde de route, profil stocké
├── api/                  # client HTTP, schémas et types du contrat, hooks par ressource
├── domain/               # règles et libellés métier (sévérités, statuts, actions, format des filtres…)
├── hooks/                # hooks partagés entre écrans (pagination, export CSV, retour des actions)
├── assets/brand/         # logo STORM AI vectorisé (emblème, texte, logo complet)
├── theme/                # tokens de design (nuit et jour), thème AntD, mode de couleur
├── components/
│   ├── layout/           # shell : barre d'état, en-tête, navigation, recherche
│   ├── common/           # tags, pastilles, en-tête de page, panneau et pastilles de filtres…
│   ├── charts/           # conteneur, tooltip, sparkline, bascule graphique/tableau
│   ├── feedback/         # chargement, `QueryState` (erreur / données périmées), erreurs de route
│   └── overview/ alerts/ logs/ models/ sources/   # composants par écran
├── pages/                # un fichier par écran (chargé à la demande)
├── mocks/                # API simulée : données, handlers MSW par ressource
├── utils/                # fonctions pures : formatage FR, CSV, recherche sans accents, dayjs…
└── test/                 # setup Vitest, `renderRoute`, `failApi` / `mockApi`
```

Où ranger un fichier :

- un composant ou un hook utilisé par un seul écran va dans
  `components/<écran>/` ; dès qu'un deuxième écran s'en sert, il passe dans
  `components/common/` (composant) ou `hooks/` (hook) ;
- les règles et libellés métier (statuts, actions, tailles de page…) vont dans
  `domain/`, jamais dans un composant ;
- seul `api/` connaît les URLs, les clés de cache et `fetch` ; les pages
  passent par ses hooks et ses `queryOptions` ;
- `utils/` n'importe rien du reste de l'application ;
- les liens vers un écran filtré passent par `alertsUrl()` / `logsUrl()`
  (`app/urlFilters.ts`, avec les hooks `useAlertFilters()` /
  `useLogFilters()`), seuls à connaître le format de l'URL ; la lecture et
  l'écriture des filtres eux-mêmes sont dans `domain/*Filters.ts` ;
- un composant autonome (encart, bouton de notifications…) peut faire sa propre
  requête : le cache de TanStack Query évite les doublons ;
- l'erreur d'une requête s'affiche avec `<QueryState query={…}>` : un premier
  chargement raté remplace le contenu, un rafraîchissement raté garde les
  dernières données sous un avertissement ;
- dans les tests, une réponse d'API se remplace avec `failApi()` /
  `mockApi()` (`src/test/api.ts`), jamais avec une URL écrite en dur.

Choix principaux :

- **Données serveur = TanStack Query.** Un hook par besoin (`useAlerts`,
  `useLogs`…), clés centralisées dans `api/queryKeys.ts`, rafraîchissement
  périodique, mise à jour optimiste pour l'activation des sources. Pas de store
  global : l'état d'UI reste local, l'état partageable est dans l'URL.
- **Filtres dans l'URL** (alertes, logs) : une vue filtrée se partage et se
  met en favori ; la recherche globale de l'en-tête mène à `/logs?q=…`.
- **Contrat d'API vérifié** dans `api/types.ts` : c'est la référence à
  partager avec le back. Chaque réponse est décrite par un schéma Zod
  (`zod/mini`, la variante légère) dont les types TypeScript sont déduits, et
  le client HTTP vérifie chaque réponse : une réponse au mauvais format devient
  une erreur dans la carte concernée (détail dans la console en
  développement), au lieu de faire planter l'écran. Les champs inconnus sont
  ignorés, et une valeur nouvelle dans une liste (sévérité, statut…) est
  acceptée et affichée telle quelle.
- **Auth** : la session est supposée portée par un cookie `httpOnly` posé par le
  back ; le front ne garde que le profil (session ou local storage selon
  « Rester connecté »). Toute réponse 401 déconnecte, et une connexion ou
  déconnexion dans un autre onglet est répercutée.
- **« Moi » est résolu par le back** : « Prendre en charge » envoie
  `assigneeId: "me"` et le filtre « Moi » `assigneeId=me`. Le back doit
  remplacer `me` par l'utilisateur de la session, jamais faire confiance à un
  identifiant envoyé par le front.
- **Actions concurrentes** : chaque action attend sa propre réponse
  (`mutateAsync` passé à `useActionFeedback()`), donc deux actions lancées
  coup sur coup ont chacune leur message ; l'activation d'une source n'annule, en cas d'erreur, que sa propre
  modification.
- **À valider avec le back** :
  - `POST /auth/login` reçoit `remember` (« Rester connecté », décoché par
    défaut) : cookie persistant ou cookie de session navigateur ;
  - chaque requête porte l'en-tête `X-Requested-With: XMLHttpRequest` ; le back
    doit refuser les requêtes qui modifient des données sans lui (protection
    CSRF), avec un cookie `SameSite=Lax` ou `Strict` ;
  - les listes de valeurs circulent en identifiants (`transport: "syslog"`…),
    les libellés restent dans `src/domain` ; une valeur inconnue du front
    s'affiche telle quelle au lieu de casser l'écran ;
  - le filtre par source s'appelle `sourceId` sur `/alerts` comme sur `/logs`
    (répété pour plusieurs sources) ;
  - les exports lisent une page de 1 000 alertes ou 5 000 lignes de logs au
    plus ; au-delà, l'interface signale un export partiel ;
  - une route `GET /auth/me`, appelée au démarrage, permettrait de valider la
    session sans attendre le premier 401.
- **Accessibilité** : lien d'évitement, navigation `aria-current`, libellés sur
  les contrôles, chaque graphique a une vue tableau et une description, couleurs
  jamais seules porteuses de sens, règles `jsx-a11y` en lint.
- **Styles = classes Tailwind** écrites dans le JSX, aucun fichier CSS par
  composant. Le thème (couleurs, tailles de texte, ombres, points de rupture
  alignés sur ceux d'AntD) est déclaré dans `src/index.css` ; on écrit
  `bg-surface`, `text-text-muted`, `text-13`, `max-lg:…`, jamais une couleur en
  dur. Les styles d'AntD sont rangés dans la couche CSS `antd`, entre le reset
  de Tailwind et ses utilitaires : une classe Tailwind posée sur un composant
  AntD l'emporte (`className`, ou `classNames` pour viser une partie :
  `body`, `input`, cellules de tableau…). Les classes conditionnelles passent
  par `cx()`, et Prettier trie les classes (`prettier-plugin-tailwindcss`).
- **Graphiques** : jamais de double axe (événements et anomalies sont deux
  graphes synchronisés), palettes validées pour le daltonisme sur fond sombre.

## Identité visuelle

- **Logo** : les SVG de `src/assets/brand/` sont vectorisés depuis les fichiers
  de la charte (PNG « logo typo », police BankGothic Md BT) ; le texte du logo
  est un tracé, la police n'est donc pas embarquée. Composant `Brand` :
  emblème + texte dans l'en-tête, logo complet sur la page de connexion ;
  l'emblème sert aussi d'écran de chargement. Chaque fichier existe en deux
  versions, comme dans la charte : emblème cyan et texte blanc pour le mode
  nuit, tout en bleu nuit (`*-navy.svg`) pour le mode jour.
- **Favicons** (`public/`) : `favicon.svg`, `favicon.ico` (16, 32, 48 px) et
  `apple-touch-icon.png` (180 px), emblème cyan sur fond bleu nuit.
- **Typographie** : IBM Plex Sans pour le texte, IBM Plex Mono pour les
  horodatages, identifiants et logs ; les polices sont servies par
  l'application (Fontsource), sans appel à un service externe.
- **Style** : sobre, celui d'un outil métier. Coins de 4 à 6 px, pas de
  dégradés ni d'ombres décoratives, icônes en gris neutre. La couleur est
  réservée à la marque (navigation, boutons), aux états (sévérités, statuts)
  et aux données des graphiques.
- **Couleurs, mode nuit** (par défaut) : cyan `#25E8F3` = couleur principale
  (boutons, sélection, focus) avec du texte bleu nuit dessus (le blanc serait
  illisible) ; bleu nuit `#1D2230` = fond des cartes, les autres fonds en sont
  des nuances.
- **Couleurs, mode jour** : fonds blancs et gris bleutés, texte bleu nuit
  `#1D2230` ; la couleur principale devient un bleu canard `#0A7480` de la même
  teinte, car le cyan est illisible sur du blanc (contraste 1,5:1). Tous les
  textes atteignent 4,5:1. Les couleurs d'état (critique, élevée…) restent les
  mêmes dans les deux modes ; les séries des graphiques ont leur version jour,
  validée pour le daltonisme sur fond blanc.
- **Où sont les valeurs** : `src/theme/tokens.ts` (hexadécimal pour AntD, qui
  calcule ses nuances, et variables CSS pour le reste), recopiées dans
  `src/index.css` : thème Tailwind pour la nuit (`--color-*`, d'où
  `bg-surface`, `text-primary`…) et bloc `[data-theme="light"]` pour le jour.
  Un test vérifie que les deux fichiers concordent. Les composants n'ont pas à
  connaître le mode : une classe Tailwind ou `colors.surface` suit le mode
  affiché.
- **Bascule jour / nuit** : bouton soleil / lune de l'en-tête. Sans choix de
  l'utilisateur, l'application suit le réglage du système ; le choix est gardé
  dans le local storage (`stormai.color-mode`) et partagé entre onglets. Un
  petit script de `index.html` applique le mode avant le premier affichage,
  pour éviter un flash sombre en mode jour.

## Mocks et branchement du back

Les handlers MSW (`src/mocks/handlers/`, un fichier par ressource) implémentent le contrat attendu sous
`/api` : `auth/login|logout`, `system/status`, `overview`, `alerts` (liste
filtrée, `PATCH`), `analysts`, `logs` (recherche `source:`, `niveau:`,
expressions entre guillemets), `models` (+ `history`, `retrain`), `sources`
(`GET`, `POST`, `PATCH`). Les mêmes handlers servent aux tests.

Quand le back est disponible :

1. Créer `.env.local` (voir `.env.example`) avec `VITE_API_MOCKING=false` et
   `API_PROXY_TARGET` = l'adresse du back vue depuis le serveur Vite (dans
   docker compose : le nom du service, par ex. `http://back:8000`, pas
   `localhost`, qui désigne le conteneur du front).
2. Si le back n'est pas servi sous `/api`, ajuster `VITE_API_BASE_URL`.

Les mocks ne sont jamais inclus dans le build de production (le worker
`public/mockServiceWorker.js` est retiré de `dist/` par un plugin de
`vite.config.ts`). Le mock simule le cookie de session dans le local storage
(`stormai.mock.session`) pour survivre aux rechargements.

## Tests

- Unitaires : formatage, CSV (dont l'injection de formules), client HTTP,
  sérialisation des filtres.
- Intégration : chaque écran est rendu via le vrai routeur et l'API simulée
  (`renderRoute("/alertes")`), puis piloté comme un utilisateur.
