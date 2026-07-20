# Guide de contribution — Git & workflow

Ce document décrit le workflow Git à suivre sur ce projet (Phase 8 du
canevas). Il est volontairement simple, adapté à un projet étudiant/petite
équipe — pas un Git Flow complet avec branches `release/`, `hotfix/`, etc.,
qui serait disproportionné ici.

## Branches

```
main        → toujours déployable, jamais de code cassé dessus
develop     → intégration des fonctionnalités en cours
feature/xxx → une branche par fonctionnalité
fix/xxx     → une branche par correction de bug
```

Exemple concret sur ce projet :
```bash
git checkout develop
git checkout -b feature/trust-score-multicriteres
# ... travail, commits ...
git checkout develop
git merge feature/trust-score-multicriteres
git branch -d feature/trust-score-multicriteres
```

Quand `develop` est stable et prêt à être montré/déployé :
```bash
git checkout main
git merge develop
git tag v1.0.0
```

## Convention de commits — Conventional Commits

Chaque commit suit le format :
```
<type>: <description au présent, en français, courte>
```

| Type | Usage |
|---|---|
| `feat` | Nouvelle fonctionnalité |
| `fix` | Correction de bug |
| `docs` | Documentation uniquement |
| `refactor` | Changement de code sans changement de comportement |
| `test` | Ajout/modification de tests |
| `chore` | Maintenance (dépendances, config, CI...) |
| `style` | Formatage, indentation (aucun changement de logique) |

Exemples réels applicables à ce projet :
```
feat: ajoute l'authentification JWT (register/login/me)
feat: implémente le Trust Score transparent multi-critères
fix: corrige le calcul du niveau artisan pour 0 mission
test: ajoute les tests unitaires du calcul de trust score
test: ajoute les tests e2e du parcours inscription
docs: complète le dossier de soutenance avec les phases 6 à 9
chore: ajoute le pipeline CI GitHub Actions
```

**Pourquoi c'est important à montrer au jury** : `git log --oneline` devient
immédiatement lisible, et cette convention permet de générer un changelog
automatiquement (outils : `standard-version`, `semantic-release`).

## Avant de commit — check-list recommandée

```bash
# Backend
cd backend && ./mvnw test

# Frontend
cd frontend && npm run test
```

Un outil comme **Husky** (Git hooks) permet d'automatiser cette vérification
avant chaque commit — mentionné en Phase 9, pas indispensable pour la
soutenance mais bon à citer à l'oral si on te pose la question.

## Fichiers jamais commités (voir `.gitignore`)

- `node_modules/`, `target/` — régénérés par `npm install` / `mvn` package
- `.env` — secrets locaux, seul `.env.example` est versionné
- `backend/data/` — fichiers H2 locaux (obsolète depuis le passage à MySQL, gardé par sécurité)
