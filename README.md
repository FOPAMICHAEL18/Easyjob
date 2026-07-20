# EasyJob — Plateforme de mise en relation (Cameroun)

Marketplace de mise en relation client ↔ artisan. **Aucun paiement n'est géré par
la plateforme** : EasyJob vérifie, met en relation et permet l'échange (WhatsApp),
le prix et le rendez-vous s'arrangent directement entre les deux parties.

Ce dépôt contient :
- `backend/` — API Spring Boot (Java 21) + MySQL
- `frontend/` — Application React (Vite)
- `docker-compose.yml` — lance toute la stack (MySQL + backend + frontend) en une commande
- `.github/workflows/` — pipelines CI (build + tests, actif dès le push) et CD (déploiement, à activer — voir `DOSSIER-SOUTENANCE.md`)

**Pour un compte-rendu détaillé phase par phase (analyse → monitoring), voir
[`DOSSIER-SOUTENANCE.md`](./DOSSIER-SOUTENANCE.md)** — méthodo, outils
utilisés, et surtout la section finale qui liste précisément ce qu'il reste
à faire pour le déploiement et le monitoring.

---

## ORM utilisé

Le backend utilise **Spring Data JPA / Hibernate** (déjà présent dans le projet
Prestavice d'origine — `spring-boot-starter-data-jpa`). Aucun nouvel ORM n'a
été ajouté ; seule la base de données a été basculée de H2 (dev) vers **MySQL**
(`com.mysql:mysql-connector-j`), configurable via variables d'environnement.

---

## Démarrer en local — une seule commande

Prérequis : [Docker](https://docs.docker.com/get-docker/) + Docker Compose.

```bash
docker compose up --build
```

Cela démarre :
- MySQL sur `localhost:3306` (base `easyjob`, créée automatiquement)
- Backend Spring Boot sur `http://localhost:8081` (Swagger : `http://localhost:8081/swagger-ui.html`)
- Frontend React sur `http://localhost:8080`

Au premier démarrage, le backend seed automatiquement les référentiels
(professions, villes) nécessaires au frontend. Créez un compte via l'app
(`/inscription`) pour commencer à utiliser la plateforme.

Pour arrêter : `docker compose down` (ajoutez `-v` pour aussi supprimer les données MySQL).

---

## Démarrer en local — sans Docker (dev actif)

### 1. Base de données
Installez MySQL localement et créez la base :
```sql
CREATE DATABASE easyjob;
CREATE USER 'easyjob'@'localhost' IDENTIFIED BY 'easyjob';
GRANT ALL PRIVILEGES ON easyjob.* TO 'easyjob'@'localhost';
```

### 2. Backend
```bash
cd backend
cp .env.example .env   # adapter si besoin
./mvnw spring-boot:run
```
API disponible sur `http://localhost:8081`.

### 3. Frontend
```bash
cd frontend
cp .env.example .env   # VITE_API_URL=http://localhost:8081/api/v1
npm install
npm run dev
```
App disponible sur `http://localhost:5173`.

---

## Ce qui a été fait

### Backend (Prestavice) — ajouts pour la prod
- **MySQL** en base de données (au lieu de H2), configuration 100% par variables d'environnement (`backend/.env.example`)
- **Authentification réelle** : `/api/v1/auth/register`, `/api/v1/auth/login`, `/api/v1/auth/me` — JWT signé, mots de passe hashés en BCrypt (le backend d'origine stockait les mots de passe en clair, sans filtre JWT)
- **AvisController** manquant dans le projet d'origine — ajouté, avec **Trust Score transparent multi-critères** (qualité, délai, communication, honnêteté, propreté) au lieu d'une simple note 1-5, conformément à `easyjob-philosophy-senior.md`
- **Favoris** (`/api/v1/favoris`) — fonctionnalité présente côté frontend, absente du backend
- **Notifications** (`/api/v1/notifications`) — idem, générées automatiquement (acceptation de demande, nouvel avis)
- **Quiz onboarding** — champ `quizPassed` sur `User`, mis à jour via `PATCH /api/v1/users/{id}`
- **Profession/Town** enrichis d'un `slug`/`icon`/`priceRange` pour correspondre exactement aux catégories du frontend
- **Artisan** enrichi (quartier, whatsapp, années d'expérience, horaires, urgence 24/7, portfolio, tarifs) + **niveau** (Apprenti/Compagnon/Maître) et **badges** calculés automatiquement à partir des missions complétées et du Trust Score
- **Aucune fonctionnalité de paiement/escrow** n'a été ajoutée — le backend d'origine n'en avait pas, conformément à la philosophie EasyJob ("mise en relation seulement")
- Gestion d'erreurs globale propre (400 validation / 401 / 404) au lieu de tout renvoyer en 404
- Suite de tests complète : unitaires (Mockito), intégration (`@DataJpaTest`, `@SpringBootTest` + `TestRestTemplate`) — voir `backend/src/test/`

### Frontend (EasyJob React)
- Toutes les pages routées (Explorer, Profil artisan, Nouvelle demande, Mes demandes, Détail demande, Favoris, Contacts, Notifications, Compte, Dashboard artisan) consomment désormais **l'API réelle** au lieu des données statiques (`data.js`, conservé uniquement pour la page d'accueil publique et le contenu du quiz)
- **Authentification réelle** (email/mot de passe + JWT), quiz de sécurité obligatoire après inscription (`/quiz`), câblé mais non branché dans le code d'origine
- **Trust Score transparent** affiché avec formulaire de notation multi-critères lors de la clôture d'une demande
- Suppression de 3 pages orphelines non routées et incompatibles avec le modèle réel (chat in-app, sélection de rôle a posteriori) — EasyJob utilise la mise en relation **WhatsApp**, pas de chat interne, conformément au reste de l'application (`ContactsPage`, `ArtisanProfilePage`)
- Un compte = un rôle (client OU artisan), conformément au modèle backend réel — le sélecteur "switch de rôle" fictif de la page Compte a été retiré
- Code-splitting (`React.lazy`) sur toutes les pages hors accueil publique
- **Géolocalisation** : recherche décentralisée par quartier/ville (déjà présente) + recherche "Près de moi" par GPS avec tri par distance et vue Carte, via **OpenStreetMap + Leaflet** (gratuit, aucune clé API, aucune carte bancaire — voir `DOSSIER-SOUTENANCE.md` pour le comparatif avec Google Maps). L'emplacement GPS reste **optionnel** côté artisan pour ne pas exclure les prestataires mobiles sans local fixe.
- Tests unitaires (Vitest) sur les fonctions de mapping et les composants UI, tests End-to-End (Playwright) sur les parcours inscription/connexion — voir `frontend/src/*.test.js(x)` et `frontend/e2e/`

### Ce qui n'a pas été ajouté (hors périmètre volontaire)
- Chat in-app (le modèle produit, tel qu'implémenté par le frontend d'origine, redirige vers WhatsApp)
- Paiement / escrow (explicitement exclu par la demande)

---

## Tests

```bash
# Backend — unitaires + intégration (JUnit 5, Mockito, @DataJpaTest, @SpringBootTest)
cd backend && ./mvnw test

# Frontend — unitaires + composants (Vitest, React Testing Library)
cd frontend && npm install && npm run test

# End-to-End (Playwright) — nécessite l'app démarrée au préalable (docker compose up)
cd frontend
npx playwright install --with-deps chromium
npx playwright test
```

## CI/CD

- **CI** (`.github/workflows/ci.yml`) : build + tous les tests ci-dessus (y compris E2E contre la stack complète via Docker) à chaque push/PR. S'active automatiquement dès que le repo est poussé sur GitHub.
- **CD** (`.github/workflows/cd.yml`) : déploiement automatique par SSH, prêt mais inactif tant que les secrets serveur ne sont pas configurés — détails dans `DOSSIER-SOUTENANCE.md`, Phase 10.

---

## Variables d'environnement

Voir `backend/.env.example` et `frontend/.env.example`. **En production**,
générez impérativement un nouveau `JWT_SECRET` (`openssl rand -base64 48`) et
changez les identifiants MySQL par défaut.
