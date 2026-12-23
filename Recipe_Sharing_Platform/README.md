# Recipe Sharing Platform (CookShare)

**En ligne : https://recipe-sharing-pedro.vercel.app**

Plateforme de partage de recettes : parcourir, chercher, noter, commenter, mettre en favoris et publier ses propres recettes.

**Compte de démo** : `amelie@example.com` / `demo1234` (bouton « Remplir automatiquement » sur la page de connexion).

> Une version avec API se trouve dans [`Recipe_Sharing_Platform_With_Backend`](../Recipe_Sharing_Platform_With_Backend). Elle n'est pas en ligne.

## Fonctionnalités

- Accueil avec filtres par catégorie et recettes tendances
- Liste des recettes : recherche (titre, ingrédient, tag), filtres par catégorie, temps de préparation et difficulté, tri
- Détail d'une recette : ingrédients à cocher, étapes, note, commentaires, partage, recettes similaires
- Favoris
- Création et modification de recettes (connexion requise), avec photo, ingrédients et étapes dynamiques, brouillon ou publication
- Profils utilisateurs
- Inscription et connexion simulées dans le navigateur (Google et Facebook non disponibles)
- Responsive : menu burger et filtres en tiroir sur mobile

## Stack

React 19, Vite 8, Tailwind CSS 4, React Router 7, lucide-react. Aucun backend : données de démonstration et comptes dans le `localStorage`.

## Lancer en local

Prérequis : Node.js 20 ou plus récent.

```bash
cd "Recipe_Sharing_Platform"
npm install
npm run dev       # http://localhost:5173
npm run build     # produit dist/
```

## Déploiement

Site statique hébergé sur Vercel, redéployé automatiquement à chaque push sur `main` qui modifie ce dossier. `vercel.json` redirige toutes les routes vers `index.html` (routage côté client).
