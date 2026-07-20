# EasyJob — Frontend

Marketplace artisans/clients pour le Cameroun. React 18 + Vite + Tailwind, JS uniquement.

## Installation

```bash
npm install
npm run dev
```

## Structure

Tous les fichiers source sont à plat dans `src/` (pas de sous-dossiers components/pages/context) :

- `main.jsx` — point d'entrée
- `App.jsx` — routing principal + guards onboarding
- `AppContext.jsx` — état global (rôle, favoris, demandes, toasts)
- `data.js` — données mock réalistes (artisans, catégories, avis, quiz)
- `Icon.jsx` — icônes SVG custom (pas d'emoji)
- `UI.jsx` — composants UI partagés (boutons, badges, étoiles, toasts)
- `ImageBox.jsx` — image avec fallback élégant
- `TrustScore.jsx` — composant signature : score de confiance transparent multi-critères
- `Layout.jsx` — header + bottom tab bar
- `*Page.jsx` — un fichier par écran

## Pages

Accueil, Explorer/recherche, Profil artisan, Nouvelle demande (6 étapes), Mes demandes,
Détail demande, Messages/Chat, Compte, Dashboard artisan, Favoris, Notifications,
Sélection de rôle, Quiz onboarding obligatoire (7/10 minimum).

## Notes

- Paiement jamais géré par l'app — mise en relation uniquement (cf. règles de gestion).
- Trust Score décompose la note en 5 critères (qualité, délai, communication, honnêteté, propreté).
- Niveaux artisan : Apprenti → Compagnon → Maître.
- Images : remplacer les `src={undefined}` dans les composants par de vraies URLs/imports quand disponibles ; fallback gradient automatique sinon.
