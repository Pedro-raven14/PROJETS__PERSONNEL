# Ma todo list

**En ligne : https://todo-list-pedro.vercel.app**

Une liste de tâches simple et rapide, au thème sombre.

## Fonctionnalités

- Ajout d’une tâche (bouton « Ajouter » ou touche Entrée), champ vide refusé
- Case à cocher pour marquer une tâche comme terminée (titre barré) ou la remettre à faire
- Modification d’une tâche (bouton crayon ou double-clic, Entrée pour valider, Échap pour annuler)
- Suppression d’une tâche
- Barre de progression et compteur « X sur Y »
- Filtres : Toutes, À faire, Terminées
- Bouton « Effacer les terminées »
- Numérotation selon la position dans la liste
- Date du jour dans l’en-tête
- Message quand la liste est vide
- Tâches retrouvées après un rechargement de la page
- Accessible au clavier (boutons et libellés pour les lecteurs d’écran)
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
