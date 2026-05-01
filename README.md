# FeedBird

FeedBird est un dashboard personnel de veille informatique auto-hébergeable, construit avec Next.js, TypeScript et Tailwind CSS. Il transforme un flux FreshRSS en timeline moderne orientée lecture, avec recherche transverse, filtres combinables, catégories/sources en sidebar, favoris et états de lecture persistés localement.

## Points clés

- Frontend + backend dans une seule application Next.js App Router
- Authentification simple pour usage personnel via cookie sécurisé
- Intégration FreshRSS côté serveur avec fallback mock si indisponible
- Timeline type "post" pensée pour la veille technique, pas un dashboard générique
- Recherche sur titre, contenu, source, catégorie et tags
- Filtres combinables: catégorie, source, date, lus/non lus, favoris, importance
- Mode clair / sombre
- Docker + `docker-compose.yml`
- Stockage local SQLite pour les états personnalisés

## Architecture

```text
.
├── data/                       # SQLite local et volume Docker
├── public/
│   └── covers/                 # visuels SVG pour le mode mock
├── scripts/
│   └── hash-password.mjs       # génération APP_PASSWORD_HASH
├── src/
│   ├── app/
│   │   ├── (app)/dashboard     # page dashboard protégée
│   │   ├── (auth)/login        # page de connexion
│   │   └── api/                # API interne
│   ├── components/
│   │   ├── auth/
│   │   ├── feed/
│   │   ├── layout/
│   │   └── ui/
│   └── lib/
│       ├── auth/               # session, hash de mot de passe, guard API
│       ├── feed/               # FreshRSS, normalisation, mocks, service
│       ├── storage/            # SQLite
│       ├── theme/
│       └── types.ts
├── Dockerfile
├── docker-compose.yml
└── .env.example
```

## Choix techniques

- Source de vérité du contenu: FreshRSS via son API Google Reader compatible.
- La synchro charge tout le backlog non lu, puis ajoute un historique recent configurable
  pour conserver une vue mixte sans rescanner toute l'archive a chaque refresh.
- Source de vérité des préférences locales: SQLite (`article_state`, `user_preference`).
- Les actions `favori` et `lu/non lu` sont stockées localement pour l’instant.
  Cela évite d’écrire dans FreshRSS et garde une couche personnelle au-dessus du flux original.
- `FRESHRSS_MODE=auto` essaye FreshRSS puis bascule sur les mocks si nécessaire.

## Variables d’environnement

Copier `.env.example` vers `.env` puis renseigner:

```env
NEXT_PUBLIC_APP_NAME=FeedBird
NEXT_PUBLIC_DEFAULT_THEME=dark

APP_USERNAME=admin
APP_PASSWORD_HASH=scrypt$replace_with_salt$replace_with_hash
SESSION_SECRET=replace-with-a-long-random-secret

FRESHRSS_MODE=auto
FRESHRSS_BASE_URL=https://freshrss.example.net/api/greader.php
FRESHRSS_USERNAME=feedbird
FRESHRSS_API_PASSWORD=replace-with-api-password
FRESHRSS_RECENT_ITEMS_LIMIT=240

SQLITE_DB_PATH=./data/feedbird.db
```

Générer un hash de mot de passe:

```bash
npm run hash-password -- "mon-mot-de-passe-solide"
```

## Lancement local

Runtime recommandé: Node.js 22.x.

1. Installer les dépendances:

```bash
npm install
```

2. Créer le fichier d’environnement:

```bash
cp .env.example .env
```

3. Lancer en développement:

```bash
npm run dev
```

Application disponible sur `http://localhost:3000`.

## Lancement Docker

```bash
docker compose up --build -d
```

 Le volume `./data:/app/data` conserve la base SQLite entre les redemarrages.
 Le volume nommé `feedbird_cache:/app/cache` conserve le cache local des avatars et miniatures proxifies.
Le runtime Docker fourni utilise Node 22 et ne dépend pas de l’environnement Node local.

## Reverse proxy

Le conteneur écoute sur `3000`. Derrière Nginx, un proxy simple suffit:

```nginx
server {
    listen 80;
    server_name feedbird.example.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

En production HTTPS, le cookie de session passe automatiquement en mode `Secure`.

## API interne

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/feed`
- `GET /api/meta`
- `POST /api/articles/:id/favorite`
- `POST /api/articles/:id/read`

## FreshRSS

L’intégration vise l’API Google Reader compatible de FreshRSS. La variable `FRESHRSS_BASE_URL` doit pointer vers l’endpoint `greader.php`.

Références officielles utilisées pour le branchement:

- FreshRSS Google Reader endpoint / discussions: https://github.com/FreshRSS/FreshRSS/issues/5856
- FreshRSS Fever API docs, qui renvoient aussi vers l’API Google Reader: https://freshrss.github.io/FreshRSS/en/developers/06_Fever_API.html

## MVP actuel

- Dashboard premium responsive
- Sidebar catégories / sous-sources repliables
- Timeline "post-like" avec cartes modernes
- Recherche temps réel
- Filtres complets
- Auth personnelle simple
- Mode clair / sombre
- Mock data isolée
- Dockerisation prête à l’emploi

## Notes de validation

- `npm run lint` : OK
- `npm run typecheck` : OK
- `npm run build` : compilation Next OK, mais la collecte finale des pages échoue sur cette machine car `better-sqlite3` n’a pas pu construire son binaire natif sous Windows avec Node `25.2.1`.
- Le projet cible Node 22 et le Dockerfile utilise déjà `node:22-alpine`, qui est la voie recommandée pour l’exécution et le build en auto-hébergement.

## Évolutions naturelles

- Synchronisation des favoris / états de lecture vers FreshRSS
- Pagination ou infinite scroll
- Réglages UI persistés côté serveur
- Notes personnelles par article
- Résumés IA et scoring plus avancé
