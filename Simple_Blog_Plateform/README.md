# Simple Blog Platform (MyBlog)

**En ligne : https://simple-blog-pedro.vercel.app**

Blog de développeur avec articles, catégories, recherche, commentaires et un espace d'administration.

**Compte admin de démo** : `admin@myblog.dev` / `admin123` (bouton « Remplir automatiquement » sur la page de connexion).

## Fonctionnalités

- Accueil : articles à la une, catégories, articles récents
- Pages Catégories et détail d'une catégorie
- Article : contenu, temps de lecture, partage, commentaires, articles liés
- Recherche dans les titres, extraits et contenus
- Page « À propos » et page 404
- Mode clair / sombre (selon l'appareil, modifiable)
- **Administration** (`/admin`) : statistiques, création, modification, publication et suppression d'articles, gestion des commentaires
- Responsive mobile

## Stack

React 19, Vite 8, Tailwind CSS 4, React Router 7, lucide-react. Aucun backend : données dans le `localStorage`.

## Lancer en local

Prérequis : Node.js 20 ou plus récent.

```bash
cd "Simple_Blog_Plateform"
npm install
npm run dev       # http://localhost:5173
npm run build     # produit dist/
```

## Déploiement

Site statique hébergé sur Vercel, redéployé automatiquement à chaque push sur `main` qui modifie ce dossier. `vercel.json` redirige toutes les routes vers `index.html` (routage côté client).
