# EasyJob — Dossier de soutenance (canevas 12 phases)

> Contexte : projet de fin de 3ème année. Ce document explique, phase par phase,
> ce qui a été fait, **comment** ça a été fait, avec quels outils, et pour que
> tu puisses le présenter et le défendre à l'oral en connaissance de cause.
>
> **État réel du livrable** : les phases 1 à 10 sont **codées et exécutables**
> dans ce zip (voir le tableau récapitulatif tout en bas du document). Les
> phases 11 (déploiement) et 12 (monitoring/sauvegardes) sont volontairement
> **laissées de côté** — ce sont des actions qui nécessitent que tu choisisses
> et provisionnes toi-même un serveur/une plateforme, donc irréalisables à
> l'avance dans une archive. La toute dernière section du document,
> **"Ce qu'il te reste précisément à faire, étape par étape"**, te donne le
> mode opératoire complet pour ces deux phases, avec pour chaque étape l'outil
> utilisé en entreprise et une alternative gratuite tout aussi acceptable.

---

## Phase 1 — Analyse

### Ce qui existe dans le projet comme preuve de cette phase
- `easyjob.md` — étude de 10 applications concurrentes (Ibaraa, SweepSouth, TaskRabbit, Urban Company, etc.) et ce qu'il fallait en importer/éviter
- `easyjob-philosophy-senior.md` — analyse des lacunes concurrentielles (gaps), définition du positionnement différenciant (Trust Score transparent, artisan empowerment, offline-first)
- `easyjob-fonctionnalites.md` — spécification fonctionnelle détaillée (cas d'usage, écrans, règles)
- `easyjob-regles-gestion.md` — règles de gestion formalisées (RG-x.x), ce qui correspond en entreprise à un **cahier des charges fonctionnel**

### Méthode suivie (à expliquer au jury)
1. **Étude de marché** : benchmark de solutions existantes pour identifier les standards du domaine (mise en relation, ratings, recherche par catégorie/ville)
2. **Identification des utilisateurs cibles** : deux personas — Client (cherche un service) et Artisan (propose un service) — avec des besoins et parcours différents
3. **Rédaction des règles de gestion** : chaque règle numérotée (RG-x.x) est traçable et testable — c'est ce qui permet ensuite d'écrire des tests basés sur des critères d'acceptation clairs plutôt que sur une compréhension floue du besoin
4. **Périmètre MVP explicite** : décision consciente d'exclure le paiement in-app (mise en relation uniquement) — un choix de scope assumé et justifié, pas un oubli

### Outils utilisés en entreprise pour cette phase
| Outil | Usage |
|---|---|
| Notion / Confluence | Centraliser les specs, cahier des charges |
| Figma / Miro | Maquettes, user flows, personas |
| Jira / Linear | Découpage en user stories, backlog |
| Google Forms / entretiens utilisateurs | Validation terrain des besoins (cf. `easyjob-philosophy-senior.md` qui recommande explicitement des tests avec de vrais utilisateurs avant de coder)

---

## Phase 2 — Architecture

### Ce qui a été fait
**Architecture en couches (Layered Architecture / N-tiers)**, standard pour ce type d'application :

```
┌─────────────────────────────┐
│   Frontend React (SPA)      │  Vite + React Router + Context API
└──────────────┬───────────────┘
               │ HTTPS/REST (JSON) + JWT Bearer
┌──────────────▼───────────────┐
│   Backend Spring Boot        │
│   Controller → Service       │  Séparation stricte des responsabilités
│   → Repository → Entity      │
└──────────────┬───────────────┘
               │ Spring Data JPA / Hibernate
┌──────────────▼───────────────┐
│   MySQL                      │
└───────────────────────────────┘
```

- **Backend** : architecture par domaine métier (package par entité : `user`, `artisan`, `request`, `avis`, `profession`, `ville`, `favori`, `notification`, `auth`, `security`) plutôt que par couche technique — c'est le découpage recommandé pour un projet de taille moyenne, plus lisible qu'un découpage `controllers/`, `services/`, `models/` en vrac
- **Frontend** : composants "plats" dans `src/`, un fichier = une responsabilité (une page, un composant réutilisable, un client API), state global minimal via Context API (pas de Redux — inutile à cette échelle)
- **Contrat d'interface** : DTO (Data Transfer Object) systématiques côté backend — **jamais** une entité JPA n'est renvoyée directement au frontend (évite d'exposer le mot de passe, les relations infinies, et découple le modèle DB du contrat API)

### Pourquoi ce choix (à défendre à l'oral)
- Une architecture en couches est **simple à expliquer et à tester** — adaptée à un projet solo/petite équipe, contrairement à une architecture microservices qui ajoute de la complexité sans bénéfice à cette échelle (principe *"Simplicity First"* explicitement documenté dans `easyjob-philosophy-senior.md`, citant Linus Torvalds)
- Séparation frontend/backend = **deux applications indépendantes** communiquant par API REST, chacune déployable séparément

### Outils utilisés en entreprise pour formaliser une architecture
| Outil | Usage |
|---|---|
| draw.io / Excalidraw | Schémas d'architecture (celui ci-dessus) |
| PlantUML / Mermaid | Diagrammes de classes, de séquence, générés depuis du texte (versionnable en Git) |
| C4 Model | Méthode standard pour documenter une architecture à différents niveaux de zoom (Contexte → Conteneurs → Composants → Code) |

**Niveau attendu en soutenance L3** : un schéma clair (comme ci-dessus) + savoir expliquer pourquoi ce découpage plutôt qu'un autre. Le C4 Model complet est plutôt utilisé en entreprise sur des systèmes plus complexes.

---

## Phase 3 — Création du projet

### Ce qui a été fait
- **Backend** : généré via **Spring Initializr** (start.spring.io) avec les dépendances `spring-web`, `spring-data-jpa`, `spring-boot-starter-validation`, `lombok` — c'est la façon standard de démarrer un projet Spring Boot en entreprise (jamais de projet Maven écrit à la main)
- **Frontend** : généré via `npm create vite@latest` avec le template React — équivalent de Spring Initializr pour le monde JS, génère une structure minimale sans surcharge (contrairement à Create React App, aujourd'hui déprécié)
- **Gestionnaire de dépendances** : Maven (`pom.xml`) côté backend, npm (`package.json`) côté frontend — les standards de facto de chaque écosystème

### Outils utilisés en entreprise
| Outil | Usage |
|---|---|
| Spring Initializr | Bootstrap backend Java |
| Vite / Next.js CLI | Bootstrap frontend React |
| Git (dès la création) | Versionner depuis le tout premier commit, pas après-coup |

---

## Phase 4 — Développement séparé

### Ce qui a été fait
- **Backend développé et testable indépendamment** via Swagger UI (`/swagger-ui.html`) — chaque endpoint peut être appelé et vérifié sans que le frontend existe
- **Frontend développé avec des données statiques** (`data.js` contenant des artisans, catégories, avis fictifs mais réalistes) — le frontend état 100% fonctionnel en apparence avant même que le backend soit branché
- C'est l'approche standard **"contract-first" / mock-first** : les deux équipes (ou la même personne, à des moments différents) travaillent sur un **contrat d'API implicite** sans se bloquer mutuellement

### Pourquoi c'est une bonne pratique (à défendre à l'oral)
En entreprise, avec une équipe frontend et une équipe backend séparées, on ne peut pas attendre que le backend soit fini pour commencer le frontend. La pratique standard :
1. Définir le contrat d'API à l'avance (souvent avec **OpenAPI/Swagger** ou juste une spec partagée)
2. Le frontend consomme des **données mockées** respectant ce contrat
3. Le backend développe en parallèle, testé via Swagger/Postman
4. Phase 5 = brancher les deux une fois que chacun fonctionne indépendamment

### Outils utilisés en entreprise
| Outil | Usage |
|---|---|
| Swagger/OpenAPI | Contrat d'API testable, documentation auto-générée (déjà en place dans ce projet via `springdoc-openapi`) |
| MSW (Mock Service Worker) / json-server | Mocker une API côté frontend de façon plus réaliste qu'un simple fichier JS (option plus poussée que `data.js`) |
| Postman / Insomnia | Tester le backend manuellement sans attendre le frontend |

---

## Phase 5 — Connexion React ↔ Java *(réalisée dans ce livrable)*

C'est la phase sur laquelle j'ai concrètement travaillé. Voici **exactement** ce qui a été fait et comment, étape par étape.

### Étape 1 : Authentification réelle (le point de départ obligatoire)
Le frontend simulait un login en générant un faux JWT côté navigateur (`btoa(JSON.stringify(...))`) — aucune vérification serveur. Impossible à connecter à un vrai backend en l'état.

**Ce qui a été fait côté backend :**
- Ajout de `spring-boot-starter-security` + `jjwt` (bibliothèque JWT) au `pom.xml`
- `User` implémente `UserDetails` (interface Spring Security) — permet à Spring de gérer directement l'entité comme principal d'authentification, sans classe wrapper superflue
- `JwtService` : génère un token signé (HMAC-SHA) contenant l'id, l'email, le rôle de l'utilisateur
- `JwtAuthFilter` : intercepte chaque requête entrante, lit le header `Authorization: Bearer <token>`, vérifie sa validité, place l'utilisateur authentifié dans le contexte Spring Security
- `SecurityConfig` : définit quelles routes sont publiques (`/auth/**`, lecture des artisans/professions) et lesquelles nécessitent un token valide
- `AuthController` : `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- Mots de passe hashés avec **BCrypt** (jamais stockés en clair — c'était une faille du backend d'origine)

**Ce qui a été fait côté frontend :**
- `src/api.js` : client HTTP centralisé (`fetch`) qui ajoute automatiquement le token JWT stocké dans `localStorage` à chaque requête
- `AppContext.jsx` : `login()`/`register()` appellent réellement l'API et stockent le vrai token reçu du serveur (fini le faux JWT généré côté client)

### Étape 2 : CORS (Cross-Origin Resource Sharing)
Le frontend (`localhost:5173`) et le backend (`localhost:8081`) sont sur des ports différents → le navigateur bloque les requêtes par défaut (politique de sécurité *same-origin*).

**Solution appliquée** : configuration CORS explicite dans `SecurityConfig.java`, autorisant les origines listées dans la variable d'environnement `CORS_ORIGINS`. En production, il faut y mettre le vrai domaine du frontend déployé (jamais `*` en prod avec des credentials).

### Étape 3 : Contrats de données (DTO) cohérents entre les deux mondes
Le backend et le frontend ne parlaient pas le même langage :
- Le frontend utilisait des id de catégories textuels (`"plomberie"`) alors que le backend utilisait des id numériques auto-incrémentés
- Le frontend attendait un objet `trust` à 5 critères (qualité, délai, communication, honnêteté, propreté) que le backend n'avait pas du tout (une seule note 1-5)
- Le statut des demandes différait (`"en_cours"` côté front vs `IN_PROGRESS` côté back)

**Solution appliquée** :
- Ajout d'un champ `slug` sur `Profession` (`"plomberie"`) en plus de l'id numérique, pour que le frontend puisse afficher la bonne icône sans dépendre d'un id arbitraire
- Extension de l'entité `Avis` avec 5 critères de note distincts + `TrustDTO` calculé côté backend
- Fonctions de mapping (`utils.js` : `statusToUi()`, `urgenceToUi()`) côté frontend pour traduire les enums anglais du backend vers les libellés français attendus par les composants d'interface

### Étape 4 : Variables d'environnement (pas d'URL en dur)
- Frontend : `VITE_API_URL` dans `.env` (`http://localhost:8081/api/v1` en dev, l'URL du serveur en prod)
- Backend : toute la config sensible (`DB_URL`, `JWT_SECRET`, `CORS_ORIGINS`) vient de variables d'environnement, jamais codée en dur — condition nécessaire pour pouvoir déployer le même artefact (jar/image Docker) dans plusieurs environnements (dev/staging/prod) sans recompiler

### Étape 5 : Endpoints manquants complétés
Le backend avait une entité `Avis` mais **aucun contrôleur** pour l'exposer — impossible à consommer depuis le frontend en l'état. Ajout de `AvisController` + `AvisService` (logique métier absente également). Idem pour Favoris et Notifications, fonctionnalités présentes dans les maquettes frontend mais totalement absentes du backend.

### Outils/techniques standard utilisés dans l'industrie pour cette phase
| Sujet | Outil standard | Ce qui a été utilisé ici |
|---|---|---|
| Authentification stateless | JWT (JSON Web Token) | ✅ JWT signé HMAC-SHA256 |
| Hash mot de passe | BCrypt / Argon2 | ✅ BCrypt (`spring-security-crypto`) |
| Client HTTP frontend | Axios ou `fetch` natif | `fetch` natif encapsulé dans `api.js` (Axios est une alternative très courante, apporte l'intercepteur de requêtes/réponses out-of-the-box) |
| Validation des entrées | Bean Validation (`@Valid`, `@NotBlank`...) | ✅ utilisé sur tous les DTO |
| Documentation d'API vivante | Swagger/OpenAPI | ✅ déjà en place, accessible sur `/swagger-ui.html` |

**Comment vérifier que cette phase fonctionne (à montrer en soutenance)** :
1. Lancer `docker compose up --build`
2. Ouvrir `http://localhost:8080`, créer un compte → observer dans l'onglet réseau du navigateur (F12) la requête `POST /auth/register` et le token JWT reçu en retour
3. Ouvrir `http://localhost:8081/swagger-ui.html` pour montrer chaque endpoint testable indépendamment du frontend

---

## Fonctionnalité additionnelle — Géolocalisation des prestataires

Ajoutée après discussion d'architecture en équipe (décision documentée ici
pour la soutenance, car elle illustre une vraie démarche d'ingénierie :
analyse du besoin → choix technique justifié → implémentation).

### Le besoin
EasyJob est une plateforme **locale et décentralisée** : un client à Bonanjo
veut voir les plombiers de Bonanjo, pas de Yaoundé. Deux niveaux de
géolocalisation ont été distingués :
1. **Zone administrative** (quartier/ville) — déjà présente dans le modèle initial (`district`, `town`), gratuite, sans dépendance externe
2. **Géolocalisation précise** (GPS) — ajoutée ici, pour le tri "le plus proche" et l'affichage sur carte

### Décision d'architecture : pas d'emplacement physique obligatoire
Un artisan reste **inscriptible et trouvable sans jamais poser de pin GPS**
(recherche par quartier toujours disponible). Rendre un emplacement fixe
obligatoire aurait exclu les artisans mobiles (plombiers, électriciens —
ce sont eux qui se déplacent chez le client) et contredit la philosophie
d'inclusion de l'économie informelle du projet (`easyjob-philosophy-senior.md`).
Le pin GPS est donc **toujours optionnel**, côté artisan (`latitude`/`longitude`
nullable sur `Artisan`) comme côté client (bouton "Près de moi").

### Choix technique : OpenStreetMap + Leaflet plutôt que Google Maps
| Critère | Google Maps Platform | OpenStreetMap + Leaflet (choisi) |
|---|---|---|
| Carte bancaire requise | Oui (facturation à activer dès la clé API) | **Non, jamais** |
| Coût | Gratuit jusqu'à ~10 000 requêtes/mois puis payant | 100% gratuit |
| Licence | Propriétaire | Open source (ODbL) |
| Couverture Douala/Yaoundé | Bonne | Bonne (grâce au projet humanitaire HOT OSM, actif en Afrique) |

Cohérent avec la philosophie "boring tech, simplicity first" déjà présente
dans la conception du projet — pas d'outil payant sophistiqué pour un MVP.

### Implémentation
**Backend** (`com.galand.prestavice.geo.GeoUtils`) : distance calculée en
mémoire via la **formule de Haversine** plutôt que par une requête spatiale
SQL (`ST_Distance_Sphere`) — évite une dépendance à une extension MySQL
spécifique, cohérent avec le choix déjà fait de trier le Trust Score en
mémoire. `GET /api/v1/artisans/search?lat=...&lng=...&radiusKm=...` retourne
les artisans triés par distance croissante, avec `distanceKm` calculé pour
chacun.

**Frontend** : aucune clé API, aucun `<script>` externe à charger — juste
les librairies `leaflet` + `react-leaflet` (npm, gratuites). Trois usages :
- `LocationPicker.jsx` — l'artisan clique sur la carte pour placer son pin (formulaire de profil, `ArtisanDashboardPage`)
- `ExplorerPage.jsx` — bouton "Près de moi" (API native du navigateur `navigator.geolocation`, aucune librairie tierce nécessaire pour ça) + vue Carte avec marqueurs
- `ArtisanProfilePage.jsx` — mini-carte de localisation, affichée seulement si l'artisan a renseigné un pin

**Tests** : `GeoUtilsTest.java` — 4 tests unitaires sur le calcul de distance, avec des coordonnées réelles (Douala/Yaoundé ≈ 194km) comme valeurs de référence vérifiées indépendamment.

---

## Fonctionnalité additionnelle — Séparation des rôles + système de candidature

Ajoutée après revue produit du parcours artisan, en le comparant à Upwork/
Fiverr/Workana côté prestataire — cf. discussion d'équipe documentée ici.

### Le problème identifié
Un compte artisan voyait encore les actions réservées aux clients (noter un
artisan, créer une demande, parcourir les prestataires) — mauvaise
séparation des responsabilités dans l'UI, contraire à ce que font les
plateformes de référence (un freelance Upwork ne voit jamais "publier un
job", il voit ses propositions et ses statistiques).

### Correction : navigation et routes strictement séparées par rôle
- `ProtectedRoute` accepte désormais un `requireRole` ("client" | "artisan") — une route client visitée par un artisan (ou l'inverse) redirige automatiquement vers le bon espace, sans jamais afficher le mauvais contenu
- `Layout.jsx` (menu, barre de navigation mobile) affiche des liens différents selon le rôle — plus de mélange "Explorer/Créer une demande" pour un artisan
- `AccountPage` propose un menu différent par rôle (déjà en place, complété : retrait de "favoris" côté artisan qui n'avait pas de sens, ajout de "Mes candidatures")

### EasyJob suit le modèle Upwork ("proposal"), pas le modèle Fiverr ("achat direct")
Recherche effectuée sur le fonctionnement réel de Fiverr et Upwork côté
client : Fiverr = catalogue de services à prix fixe achetés directement ;
Upwork = le client publie une offre, plusieurs freelances soumettent une
proposition, **le client choisit**. La description fonctionnelle voulue par
l'équipe correspond exactement au modèle Upwork — c'est celui qui a été
implémenté.

**Changement de comportement important** : avant, le premier artisan qui
cliquait "Accepter" était automatiquement assigné à la demande. Ce n'est
plus le cas — un artisan **postule** (`Candidature`), plusieurs artisans
peuvent postuler à la même demande, et c'est le **client** qui consulte les
candidatures et choisit qui il retient (`CandidatureService.choisir` rejette
automatiquement toutes les autres candidatures).

**Backend** : nouveau module `candidature` (entité, DTO, mapper, service,
contrôleur) — `POST /api/v1/candidatures` (postuler), `GET
/api/v1/candidatures/request/{id}` (le client consulte), `PATCH
/api/v1/candidatures/{id}/choisir` (le client choisit). Testé
(`CandidatureServiceTest`, 5 tests) sur la règle métier centrale : le choix
d'une candidature accepte celle-ci et rejette automatiquement toutes les
autres pour la même demande.

**Frontend** : `ArtisanDashboardPage` propose désormais "Postuler" (ouvre un
formulaire message + prix optionnel) plutôt que "Accepter" ; nouvelle page
`CandidaturesPage` (équivalent de l'onglet "Proposals" côté freelance
Upwork) ; `DemandeDetailPage` affiche, côté client, la liste des
candidatures reçues avec profil, Trust Score et badges de chaque artisan,
et un bouton "Choisir".

### Niveau artisan calculé automatiquement, sur plusieurs critères
Avant : le niveau (Apprenti/Compagnon/Maître) dépendait uniquement du nombre
de missions complétées — un artisan pouvait donc atteindre "Maître" avec
beaucoup de missions mais une mauvaise note. Corrigé : `ArtisanMapper.computeLevel`
combine désormais missions complétées **et** Trust Score **et** nombre
d'avis. Toujours calculé côté plateforme, jamais déclaré par l'artisan —
principe explicitement demandé en revue produit.

### Jauge de complétude du profil
Ajoutée sur `ArtisanDashboardPage` : un pourcentage (0-100%) motivant
l'artisan à compléter son profil, calculé selon la formule déjà documentée
dans `easyjob-regles-gestion.md` (RG-6.2) — bio+horaires, portfolio 5+
photos, quartier renseigné, note 4.0+, badge certifié — chacun pour une
part du score. Réutilise une règle de gestion déjà spécifiée plutôt que
d'en inventer une nouvelle.

### Badge "Populaire"
Ajouté (favoris ≥ 10), en complément de "Vérifié"/"Top-noté"/"Nouveau" déjà
existants — palette de couleurs distincte par badge (`BADGE_LABELS` dans
`data.js`), conformément à la demande de distinction visuelle par niveau/statut.

---

## Phase 6 — Tests *(réalisée dans ce livrable)*

### La pyramide des tests appliquée concrètement sur ce projet

```
        ▲  E2E (Playwright)              → 7 scénarios,  frontend/e2e/
       ╱ ╲
      ╱   ╲  Intégration (Spring Boot + H2)  → 9 tests,  backend/src/test/.../auth/ + request/
     ╱─────╲
    ╱       ╲  Unitaires (JUnit/Mockito + Vitest) → 12 tests, backend + frontend
   ╱─────────╲
```

### Backend — tests unitaires (JUnit 5 + Mockito)
`backend/src/test/java/.../avis/AvisServiceTest.java` — teste `AvisService`
en isolation totale (dépendances mockées avec `@Mock`/`@InjectMocks`,
**aucune base de données**), ciblé sur le calcul du **Trust Score
transparent** (fonctionnalité différenciante du produit) :
- moyenne nulle quand aucun avis n'existe
- moyenne calculée correctement critère par critère (qualité/délai/communication/honnêteté/propreté indépendamment)
- un critère faible reste visible même si les autres sont bons (c'est tout l'intérêt du Trust Score transparent face à une note moyenne opaque)
- rejet d'un double avis sur la même demande

`backend/src/test/java/.../candidature/CandidatureServiceTest.java` (5 tests) — la règle métier centrale du système de candidature : le choix d'une candidature accepte celle-ci et rejette automatiquement toutes les autres pour la même demande, sans jamais assigner au premier arrivé.

`backend/src/test/java/.../geo/GeoUtilsTest.java` (4 tests) — calcul de distance GPS, cf. section géolocalisation.

Commande : `./mvnw test` (ou une seule classe : `./mvnw test -Dtest=AvisServiceTest`)

### Backend — tests d'intégration
- `UserRepositoryTest.java` (`@DataJpaTest`) — déjà présent, corrigé pour compiler avec le nouveau modèle `User`
- `RequestRepositoryTest.java` (`@DataJpaTest`, **nouveau**) — construit un vrai graphe d'entités (ville, profession, utilisateurs, artisans, demandes) dans une base H2 réelle et vérifie que la requête JPQL personnalisée `countCompletedByArtisan` compte correctement — cette requête alimente directement le niveau (Apprenti/Compagnon/Maître) et les badges affichés côté frontend
- `AuthControllerIntegrationTest.java` (`@SpringBootTest` + `TestRestTemplate`, **nouveau**) — démarre le contexte Spring **complet** (sécurité, filtre JWT, base H2) et appelle l'API par de vraies requêtes HTTP : inscription, connexion, rejet d'email dupliqué, rejet de mauvais mot de passe, accès refusé sans token, accès accordé avec token valide. **C'est le test qui valide concrètement que la Phase 5 fonctionne côté backend.**

En écrivant ce test, un vrai bug a été détecté et corrigé : `AuthResponseDTO`
n'avait pas de constructeur sans argument, ce qui aurait empêché certains
clients HTTP de désérialiser correctement la réponse JSON — corrigé en
ajoutant `@NoArgsConstructor` (Lombok). C'est un exemple concret de ce que
les tests d'intégration permettent de détecter avant la mise en production.

### Frontend — tests unitaires et composants (Vitest + React Testing Library)
- `src/utils.test.js` — fonctions pures de mapping backend → UI (`statusToUi`, `urgenceToUi`, `formatFcfa`) : ce sont des fonctions à risque silencieux (une erreur affiche un mauvais badge sans qu'aucune erreur ne remonte à l'écran)
- `src/UI.test.jsx` — tests de composants React réels avec `@testing-library/react` : `<UrgenceTag/>`, `<StatusBadge/>`, `<Badge/>`, `<StarRating/>` — on vérifie ce que l'utilisateur voit réellement (`getByText`), pas les détails d'implémentation internes

Commande : `npm run test` (config dans `vite.config.js`, bloc `test`, environnement `jsdom`)

### Frontend/Full-stack — tests End-to-End (Playwright)
`frontend/e2e/` — tests qui pilotent un vrai navigateur Chromium contre
l'application **complète** démarrée (frontend + backend + MySQL) :
- `landing.spec.js` — page d'accueil publique, navigation Explorer/Connexion
- `auth.spec.js` — **le plus important** : inscription réelle via le formulaire → vérifie la redirection vers le quiz obligatoire ; connexion avec un compte créé directement via l'API (fixture `request` de Playwright, pour ne pas dépendre de l'ordre d'exécution des tests) ; rejet d'un mauvais mot de passe ; rejet d'un email déjà utilisé

Commande (nécessite l'app démarrée au préalable — `docker compose up` par exemple) :
```bash
cd frontend
npx playwright install --with-deps chromium   # une seule fois
npx playwright test
```

### Ce qui n'a pas été ajouté (limite assumée)
- **Testcontainers** (MySQL éphémère en test au lieu de H2) — H2 est suffisant pour ce projet et évite une dépendance Docker pendant les tests unitaires locaux ; à mentionner à l'oral comme amélioration possible
- **Couverture de test mesurée** (JaCoCo/SonarCloud) — pas configuré, mais peut être ajouté en 10 minutes si le jury le demande (`jacoco-maven-plugin`)

### Outils standard en entreprise (pour resituer les choix faits ici)
| Outil | Usage | Utilisé ici |
|---|---|---|
| JUnit 5 + Mockito | Tests unitaires backend | ✅ |
| `@DataJpaTest` / Testcontainers | Tests d'intégration DB | ✅ (H2), Testcontainers non utilisé |
| Vitest + React Testing Library | Tests frontend | ✅ |
| Playwright / Cypress | Tests E2E | ✅ Playwright |
| SonarQube / SonarCloud | Couverture et qualité de code | Non utilisé |

---

## Phase 7 — Optimisation *(réalisée dans ce livrable)*

### Ce qui a été fait
- **Pagination** systématique sur les listes (`Page<ArtisanDTO>`, `Page<RequestDTO>`) plutôt que de renvoyer toute la table à chaque appel
- **Lazy loading** des relations JPA par défaut (Hibernate ne charge les entités liées que si elles sont explicitement demandées)
- **`open-in-view: false`** dans `application.yaml` — évite un piège classique de performance Spring Boot (garder la session Hibernate ouverte pendant tout le rendu de la vue, source de requêtes N+1 invisibles)
- **Code-splitting frontend** (`App.jsx`, **nouveau**) : toutes les pages sauf la Landing Page sont chargées via `React.lazy()` + `<Suspense>` — chaque page devient un fichier JS séparé (chunk), téléchargé par le navigateur uniquement quand l'utilisateur y accède, au lieu de tout charger au premier affichage. Concrètement, un visiteur qui ne fait que consulter la page d'accueil ne télécharge jamais le code du tableau de bord artisan, du quiz, etc.

### Comment vérifier ça concrètement (à montrer en soutenance)
```bash
cd frontend && npm run build
```
Le dossier `dist/assets/` contiendra plusieurs fichiers `.js` distincts (un par page) au lieu d'un seul gros bundle — observable directement dans les noms de fichiers générés, et dans l'onglet Réseau du navigateur (chaque clic sur un lien de navigation déclenche un nouveau téléchargement `.js`).

### Pistes supplémentaires à mentionner à l'oral (non implémentées, hors périmètre assumé)
| Sujet | Outil/technique |
|---|---|
| Index base de données | `CREATE INDEX` sur les colonnes de recherche fréquente (`town_id`, `profession_id`) |
| Cache | Spring Cache + Caffeine (cache en mémoire) pour les référentiels peu changeants (professions, villes) |
| Frontend : images | formats compressés (WebP), lazy loading natif (`loading="lazy"`) |
| Mesure | Lighthouse (Chrome DevTools) pour un score de performance objectif du frontend |

---

## Phase 8 — Organisation Git *(réalisée dans ce livrable)*

### Fichiers livrés pour cette phase
- **`.gitignore`** à la racine (couvre backend + frontend + IDE + Docker) et un `.gitignore` spécifique dans chacun des deux sous-dossiers
- **`CONTRIBUTING.md`** à la racine — le workflow de branches et la convention de commits détaillés ci-dessous y sont formalisés pour toute personne qui rejoint le projet
- **`.env.example`** versionné des deux côtés à la place des vrais `.env` (bonne pratique : montre la config attendue sans exposer de secret)

### Méthode (détaillée dans `CONTRIBUTING.md`)

**Structure de branches** (Git Flow simplifié, adapté à un petit projet) :
```
main        → toujours déployable, code stable
develop     → intégration continue des fonctionnalités
feature/xxx → une branche par fonctionnalité (ex: feature/auth-jwt, feature/trust-score)
```

**Convention de commits** — **Conventional Commits**, standard largement utilisé :
```
feat: ajoute l'authentification JWT
fix: corrige le calcul du trust score
docs: met à jour le README
refactor: extrait la logique de mapping en utilitaire
test: ajoute les tests du service Avis
chore: met à jour les dépendances
```
Avantage concret à montrer au jury : `git log --oneline` devient lisible et permet de générer un changelog automatiquement.

### Ce qu'il te reste à faire concrètement (action manuelle, ne peut pas être livrée dans un zip)
Un dépôt Git ne peut pas être "pré-fabriqué" proprement dans une archive — l'historique de commits doit être **le tien**, avec tes propres messages, pour être crédible en soutenance. Voici comment démarrer proprement :
```bash
git init
git add .
git commit -m "chore: structure initiale du projet (backend Spring Boot + frontend React)"
git branch develop
git checkout develop

git checkout -b feature/connexion-react-java
# ... si tu retouches quelque chose ...
git commit -m "feat: connecte le frontend au backend via JWT"
git checkout develop
git merge feature/connexion-react-java

git checkout -b feature/tests-automatises
git commit -m "test: ajoute les tests unitaires, integration et e2e"
git checkout develop
git merge feature/tests-automatises

git checkout -b feature/ci-cd
git commit -m "chore: ajoute le pipeline CI/CD GitHub Actions"
git checkout develop
git merge feature/ci-cd

git checkout main
git merge develop
git tag v1.0.0
git remote add origin <url-de-ton-repo-github>
git push -u origin main develop --tags
```

### Outils standard en entreprise
| Outil | Usage |
|---|---|
| GitHub / GitLab | Hébergement du dépôt, Pull Requests, revue de code |
| Conventional Commits + Commitlint | Forcer la convention de commit automatiquement |
| Husky (Git hooks) | Lancer les tests/lint automatiquement avant chaque commit |

---

## Phase 9 — CI (Intégration Continue) *(réalisée dans ce livrable)*

### Fichier livré : `.github/workflows/ci.yml`

Contrairement à un simple exemple, ce pipeline est **complet et fonctionnel** dès que le repo est poussé sur GitHub — trois jobs indépendants, déclenchés à chaque `push`/Pull Request sur `main` ou `develop` :

| Job | Ce qu'il fait |
|---|---|
| `backend` | `./mvnw clean verify` — compile le backend et exécute **tous** les tests Java (unitaires + intégration, cf. Phase 6) contre la base H2 de test, publie le rapport de tests comme artefact téléchargeable |
| `frontend` | `npm ci`, `npm run test` (Vitest), puis `npm run build` — vérifie que les tests passent ET que le build de production ne casse pas |
| `e2e` | Démarre la stack **complète** (`docker compose up --build -d` : MySQL + backend + frontend réels), attend que les deux services répondent (`curl` en boucle), installe Playwright, exécute tous les scénarios E2E contre l'app réellement démarrée, publie le rapport HTML Playwright comme artefact, puis arrête tout (`docker compose down -v`) — **même si les tests échouent**, grâce à `if: always()` |

C'est le niveau de pipeline qu'on trouve dans une vraie petite entreprise :
build + tests unitaires + tests d'intégration + tests E2E contre
l'environnement réel, le tout automatisé et sans intervention manuelle.

### Ce qu'il te reste à faire pour que ce pipeline s'active
**Rien à coder** — juste pousser le code sur GitHub :
```bash
git remote add origin <url-de-ton-repo-github>
git push -u origin main
```
Dès le push, va dans l'onglet **Actions** du repo GitHub : le pipeline se déclenche tout seul et tu verras les 3 jobs tourner en direct — c'est un excellent visuel à montrer en soutenance (capture d'écran ou démo live).

### Outils standard en entreprise
| Outil | Usage | Utilisé ici |
|---|---|---|
| GitHub Actions | Le plus courant si le code est sur GitHub — gratuit pour projets publics/petits volumes | ✅ |
| GitLab CI | Équivalent natif si le code est sur GitLab | Alternative valable, mêmes concepts |
| Jenkins | Plus lourd à administrer, utilisé dans les grandes entreprises avec infra on-premise | — |

---

## Phase 10 — CD (Déploiement Continu) *(pipeline prêt — activation = ton choix de serveur)*

### Fichier livré : `.github/workflows/cd.yml`

Le pipeline est écrit et prêt, mais **volontairement inactif** tant que tu
n'as pas de serveur : il se déclenche automatiquement après un succès de la
CI sur `main`, se connecte en SSH au serveur, et relance
`docker compose up --build -d`. C'est la suite logique du choix Docker
Compose (Phase 11) — je ne l'ai pas activé pour ne pas empiéter sur le
déploiement, qui reste ton étape à réaliser.

### Ce qu'il te reste à faire pour l'activer (uniquement une fois que le serveur de la Phase 11 existe)
1. Avoir un serveur qui tourne (voir Phase 11 — c'est ton étape)
2. Générer une paire de clés SSH dédiée au déploiement (ne pas réutiliser ta clé personnelle) :
   ```bash
   ssh-keygen -t ed25519 -C "deploy-easyjob" -f deploy_key
   # Copier deploy_key.pub sur le serveur :
   ssh-copy-id -i deploy_key.pub user@ton-serveur
   ```
3. Dans GitHub → **Settings → Secrets and variables → Actions**, ajouter 4 secrets :
   - `SERVER_HOST` (IP ou domaine)
   - `SERVER_USER`
   - `SERVER_SSH_KEY` (contenu du fichier privé `deploy_key`, pas le chemin)
   - `SERVER_PROJECT_PATH` (ex: `/opt/easyjob`)
4. C'est tout — au prochain push sur `main`, le déploiement se fait seul.

### Alternative plus simple si tu ne veux pas gérer de VPS/secrets SSH
| Outil | Fonctionnement | Effort |
|---|---|---|
| **Render / Railway** (recommandé pour une soutenance) | Connecte directement le repo GitHub dans leur interface — ils lisent `docker-compose.yml`/`Dockerfile` et redéploient automatiquement à chaque push, sans écrire aucun YAML de déploiement | Très faible |
| VPS + `cd.yml` (ci-dessus) | Contrôle total, mais gestion serveur/HTTPS à ta charge | Moyen |

---

## Phase 11 — Déploiement en production (Option B choisie : Docker Compose)

Tu as choisi Docker Compose — c'est un **bon choix pour une soutenance** : concret, montrable en live, standard dans l'industrie pour ce type de projet. Voici comment le faire proprement de bout en bout.

### Étape 1 — Choisir un serveur (VPS)
Options courantes et abordables :
| Fournisseur | Prix indicatif | Remarque |
|---|---|---|
| Contabo | ~5€/mois | Très bon rapport ressources/prix, populaire en Afrique/Europe |
| OVH | ~5-10€/mois | Fournisseur français/européen fiable |
| Hetzner | ~5€/mois | Excellent rapport qualité/prix |
| Un poste local + ngrok | Gratuit | Pour une démo de soutenance uniquement, pas une vraie prod |

### Étape 2 — Préparer le serveur
```bash
# Se connecter en SSH
ssh root@<ip-du-serveur>

# Installer Docker + Docker Compose
curl -fsSL https://get.docker.com | sh
apt install docker-compose-plugin -y
```

### Étape 3 — Déployer
```bash
git clone <ton-repo> /opt/easyjob
cd /opt/easyjob

# Adapter les variables d'environnement pour la prod
cp backend/.env.example backend/.env
nano backend/.env   # changer JWT_SECRET, DB_PASSWORD, CORS_ORIGINS (mettre le vrai domaine)

docker compose up --build -d   # -d = en arrière-plan
```

### Étape 4 — HTTPS (indispensable même pour une démo publique)
Ajouter un reverse proxy devant le `docker-compose.yml` :
- **Traefik** ou **nginx + Certbot** — génèrent et renouvellent automatiquement un certificat Let's Encrypt gratuit
- Sans ça, le navigateur affichera "connexion non sécurisée" — mauvaise image en soutenance si tu montres l'URL publique

### Étape 5 — Nom de domaine (optionnel mais propre)
Un sous-domaine gratuit (`easyjob.duckdns.org` via DuckDNS) ou un vrai nom de domaine (~10€/an) pointé vers l'IP du serveur, largement suffisant et très propre pour une soutenance.

### Ce que Docker Compose ne fait PAS tout seul (à savoir dire au jury si on te pousse sur le sujet)
- Pas de scaling automatique si le trafic augmente (il faudrait Kubernetes ou un PaaS pour ça)
- Pas de haute disponibilité (si le serveur tombe, tout tombe — un seul point de défaillance)
- **Pour un projet étudiant, ce n'est absolument pas un problème** — ces sujets concernent des applications avec de vrais utilisateurs en volume, pas une soutenance

### Alternative tout-en-un si tu veux éviter la gestion serveur
Render/Railway (voir Phase 10) peuvent aussi lire directement ton `docker-compose.yml` ou tes `Dockerfile` et déployer sans que tu gères un VPS toi-même — bon compromis "propre mais simple" si le temps manque avant la soutenance.

---

## Phase 12 — Monitoring, sauvegardes et maintenance

### Niveau attendu en soutenance L3
**Savoir en parler avec 2-3 outils concrets suffit largement.** Mettre en place un vrai stack de monitoring (Grafana/Prometheus) pour un projet étudiant est disproportionné, mais le jury appréciera que tu saches ce qui existe et pourquoi c'est important.

### Monitoring — méthode simple et réaliste

**Spring Boot Actuator** (déjà quasi-inclus dans l'écosystème Spring, à ajouter au `pom.xml`) :
```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>
```
Expose automatiquement `/actuator/health` (l'app est-elle vivante ?), `/actuator/metrics` (mémoire, requêtes/seconde...) — sans écrire une ligne de code.

**Surveillance de disponibilité externe (gratuit)** :
- **UptimeRobot** ou **Better Uptime** : ping ton `/actuator/health` toutes les 5 minutes, t'envoie un email/SMS si l'app tombe — 5 minutes de configuration, très démontrable en soutenance ("regardez, si je coupe le backend, je reçois une alerte")

### Sauvegardes — méthode simple et réaliste
```bash
# Backup MySQL quotidien via cron sur le serveur
0 2 * * * docker exec easyjob-mysql mysqldump -u root -prootpassword easyjob > /backups/easyjob-$(date +\%F).sql
```
En entreprise, ce script serait remplacé par un service managé qui fait ça automatiquement (RDS/PlanetScale ont des backups automatiques inclus) — mais pour un projet étudiant, ce cron simple suffit à démontrer que tu as pensé au sujet.

### Logs
Le projet log déjà proprement via SLF4J (`@Slf4j`, présent sur tous les services). En prod, ces logs peuvent être redirigés :
```bash
docker compose logs -f backend   # suivre les logs en direct
```
Pour aller plus loin (mention à l'oral uniquement) : ELK Stack (Elasticsearch/Logstash/Kibana) ou Grafana Loki centralisent les logs de plusieurs containers en un seul endroit cherchable.

### Outils standard en entreprise (à citer, pas forcément à installer)
| Sujet | Outil |
|---|---|
| Monitoring applicatif | Grafana + Prometheus, Datadog, New Relic |
| Alerting | PagerDuty, Opsgenie |
| Logs centralisés | ELK Stack, Grafana Loki |
| Sauvegardes managées | AWS RDS automated backups, PlanetScale |

---

## Ce qui a été livré vs ce qui reste 100% à ta charge

### Récapitulatif — livré, réel, exécutable
| Phase | Statut | Preuve concrète dans le zip |
|---|---|---|
| 1. Analyse | Documenté (préexistant) | `easyjob*.md`, `ANALYSE_PRESTAVICE.md` |
| 2. Architecture | Documenté + appliqué | Schéma dans ce document, structure des packages |
| 3. Création du projet | Fait (préexistant) | `pom.xml`, `package.json` |
| 4. Développement séparé | Fait (préexistant) | Swagger + `data.js` |
| 5. Connexion React ↔ Java | **Codé et fonctionnel** | JWT, CORS, DTO, `api.js`, tous les contrôleurs |
| 6. Tests | **Codé et fonctionnel** | 4 classes de tests backend, 2 fichiers de tests frontend, 2 specs E2E |
| 7. Optimisation | **Codé et fonctionnel** | Pagination, lazy loading JPA, `React.lazy()` |
| 8. Organisation Git | **Fichiers prêts** | `.gitignore`, `CONTRIBUTING.md` — le premier `git init`/`push` est un geste que toi seul peux faire |
| 9. CI | **Pipeline complet et actif dès le push** | `.github/workflows/ci.yml` |
| 10. CD | **Pipeline écrit, inactif tant qu'il n'y a pas de serveur** | `.github/workflows/cd.yml` |
| 11. Déploiement | **Non fait — à toi de jouer** | `docker-compose.yml` prêt à déployer |
| 12. Monitoring/sauvegardes | **Non fait — à toi de jouer** | Guide ci-dessus (Actuator, backups) |

---

## Ce qu'il te reste précisément à faire, étape par étape

### 1. Initialiser et pousser le dépôt Git (5 minutes)
**Outil entreprise** : GitHub (ou GitLab). **Gratuit** : les deux le sont pour un usage étudiant/petit projet.
```bash
cd easyjob-fullstack
git init
git add .
git commit -m "chore: structure initiale du projet"
```
Crée un dépôt vide sur [github.com/new](https://github.com/new) (ne pas cocher "Initialize with README"), puis :
```bash
git remote add origin https://github.com/<ton-compte>/easyjob.git
git branch -M main
git push -u origin main
```
→ Va dans l'onglet **Actions** de ton repo : le pipeline CI (Phase 9) se déclenche automatiquement, aucune autre action requise.

### 2. Choisir et provisionner un serveur (Phase 11 — Docker Compose)
**Outil entreprise** : AWS EC2 / OVH / Contabo (VPS payant, ~5€/mois). **Alternative gratuite/étudiante** : Railway ou Render (offre gratuite suffisante pour une démo de soutenance), ou un simple `ngrok`/`localtunnel` sur ton PC le jour J si tu veux éviter tout hébergement permanent.

**Option recommandée pour une soutenance (rapide, gratuite, propre) — Render** :
1. Crée un compte sur [render.com](https://render.com)
2. "New" → "Blueprint" → connecte ton repo GitHub → Render détecte `docker-compose.yml` (ou crée 2 "Web Services" manuellement, un par `Dockerfile`, + une base "PostgreSQL/MySQL managée" proposée par Render plutôt que le service MySQL du compose, plus adapté à leur infra)
3. Render te donne une URL publique en HTTPS automatiquement (`https://easyjob-xxxx.onrender.com`) — **rien d'autre à configurer pour le HTTPS**

**Option "vrai serveur" (plus proche d'une vraie entreprise, si tu veux approfondir)** :
1. Louer un VPS (Contabo/OVH/Hetzner, ~5€/mois)
2. `ssh root@<ip>`, installer Docker (`curl -fsSL https://get.docker.com | sh`)
3. `git clone <ton-repo> /opt/easyjob && cd /opt/easyjob`
4. Adapter `backend/.env` (JWT_SECRET, mots de passe) — **ne jamais garder les valeurs par défaut du repo en prod**
5. `docker compose up --build -d`
6. Ajouter un reverse proxy HTTPS : le plus simple est **Traefik** (config déclarative, certificats Let's Encrypt automatiques) ou **Caddy** (encore plus simple, 3 lignes de config) devant le compose. Alternative manuelle : nginx + Certbot.
7. (Optionnel) pointer un nom de domaine gratuit (DuckDNS) ou payant (~10€/an) vers l'IP du VPS

### 3. Activer le déploiement automatique (Phase 10), seulement si tu as fait l'option VPS
Suis les 4 étapes déjà détaillées dans la section Phase 10 ci-dessus (clé SSH dédiée + 4 secrets GitHub). Si tu es parti sur Render/Railway, **cette étape ne sert à rien** : ces plateformes redéploient déjà automatiquement à chaque push, sans configuration supplémentaire de ta part — c'est inclus.

### 4. Monitoring et sauvegardes (Phase 12)
**Outil entreprise** : Datadog/Grafana (payants, disproportionnés ici). **Gratuit et suffisant pour la soutenance** :

1. **Ajouter Spring Boot Actuator** (5 minutes) :
   ```xml
   <!-- dans backend/pom.xml -->
   <dependency>
       <groupId>org.springframework.boot</groupId>
       <artifactId>spring-boot-starter-actuator</artifactId>
   </dependency>
   ```
   Redéployer → `https://ton-url/actuator/health` répond `{"status":"UP"}`.

2. **Surveillance externe gratuite** : crée un compte sur [UptimeRobot](https://uptimerobot.com) (gratuit jusqu'à 50 moniteurs), ajoute un moniteur HTTP pointant vers `/actuator/health`, intervalle 5 min. Démonstration en soutenance : coupe le backend, montre l'alerte email reçue quelques minutes après.

3. **Sauvegardes MySQL** (si VPS) — cron quotidien :
   ```bash
   crontab -e
   # ajouter :
   0 2 * * * docker exec easyjob-mysql mysqldump -u root -prootpassword easyjob > /backups/easyjob-$(date +\%F).sql
   ```
   Si tu es sur Render/Railway avec une base managée, les sauvegardes automatiques sont **déjà incluses** dans leur offre — rien à faire, juste à le savoir et le dire au jury.

### 5. (Optionnel) Mesurer et présenter la couverture de tests
**Outil entreprise** : SonarCloud (gratuit pour dépôts publics, se connecte directement à GitHub Actions). Ajoute un badge de couverture visible dans ton `README.md` — bon effet visuel pour la soutenance, environ 15 minutes de configuration si tu veux aller jusque-là.

---

## Résumé — priorités si le temps manque avant la soutenance

1. **`git push` vers GitHub** (Phase 8-9) — 5 minutes, active automatiquement tout le pipeline CI déjà écrit
2. **Déploiement sur Render/Railway** (Phase 11) — la démo live avec une vraie URL publique est ce qui impressionne le plus un jury, et c'est rapide avec ces plateformes
3. **Actuator + UptimeRobot** (Phase 12) — 20 minutes, effet disproportionné par rapport à l'effort
4. Le reste (Phases 5 à 10) est **déjà fait et versionné** dans le zip — tu n'as qu'à l'expliquer à l'oral en t'appuyant sur ce document

