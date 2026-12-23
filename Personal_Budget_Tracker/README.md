# Personal Budget Tracker

**En ligne : https://budget-tracker-pedro.vercel.app**

Suivi de budget personnel : revenus, dépenses, budgets par catégorie et statistiques. Un jeu de données d'exemple est chargé au premier lancement.

> Une version avec API se trouve dans [`Personal_Budget_Tracker_With_Backend`](../Personal_Budget_Tracker_With_Backend). Elle n'est pas en ligne.

## Fonctionnalités

- **Tableau de bord** : solde, revenus, dépenses et taux d'épargne du mois, alertes de dépassement de budget, courbe revenus / dépenses sur 6 mois, répartition des dépenses par catégorie
- **Transactions** : recherche, filtres par catégorie, type et période, ajout, modification et suppression (avec confirmation)
- **Catégories** : dépenses du mois comparées au budget de chaque catégorie
- **Statistiques** : par mois, trimestre ou année, répartition des dépenses et évolution mensuelle
- **Paramètres** : budgets mensuels par catégorie, prénom, devise, alertes de budget, recharger l'exemple ou tout effacer
- Responsive : menu repliable et listes en cartes sur mobile

## Stack

React 19, TypeScript / JavaScript, Vite 8, Tailwind CSS 4, React Router 7, Recharts, lucide-react. Aucun backend : données dans le `localStorage`.

## Lancer en local

Prérequis : Node.js 20 ou plus récent.

```bash
cd "Personal_Budget_Tracker"
npm install
npm run dev       # http://localhost:5173
npm run build     # produit dist/
```

## Déploiement

Site statique hébergé sur Vercel, redéployé automatiquement à chaque push sur `main` qui modifie ce dossier. `vercel.json` redirige toutes les routes vers `index.html` (routage côté client).
