# Todo list personnelle

**En ligne : https://todo-list-pedro.vercel.app**

Une liste de tâches simple : ajouter, cocher, supprimer.

## Fonctionnalités

- Ajout d'une tâche (bouton « Ajouter » ou touche Entrée), champ vide refusé
- Clic sur une tâche pour la marquer comme terminée, ou la remettre à faire
- Suppression d'une tâche
- Compteurs de tâches restantes et terminées
- Message quand la liste est vide
- Tâches retrouvées après un rechargement de la page
- Responsive mobile

## Stack

React 19, Vite 6, Tailwind CSS 4, lucide-react. Aucun backend : données dans le `localStorage`.

## Lancer en local

Prérequis : Node.js 20 ou plus récent.

```bash
cd "todo_list_perso"
npm install
npm run dev       # http://localhost:5173
npm run build     # produit dist/
```

## Déploiement

Site statique hébergé sur Vercel, redéployé automatiquement à chaque push sur `main` qui modifie ce dossier. `vercel.json` redirige toutes les routes vers `index.html` (routage côté client).
