# YOURSGRH — démo sans backend

**En ligne : https://yoursgrh-demo.vercel.app**

Application de gestion des ressources humaines (employés, départements, contrats, congés, paie, formations, évaluations, heures supplémentaires, rapports et analyses IA), en **version de démonstration 100 % navigateur**.

Pas de serveur, pas de base de données, aucun appel réseau : toutes les données sont **fictives** et enregistrées dans le `localStorage` du navigateur. Rien n'est envoyé nulle part, et aucun e-mail n'est envoyé.

> Le projet complet (API NestJS, PostgreSQL, service IA Python) se trouve dans [`YOURSGRH_With_Backend`](../../YOURSGRH_With_Backend/README.md).

## Lancer la démo

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # vérifie les types et produit dist/
npm run preview   # sert le build
```

Aucune variable d'environnement n'est nécessaire (voir `.env.example`).

## Se connecter

Sur la page de connexion, un bouton par rôle ouvre directement la session (**connexion en un clic**). Vous pouvez aussi saisir l'e-mail et le mot de passe :

| Rôle | E-mail | Mot de passe | Espace |
|---|---|---|---|
| Administrateur | `admin@yoursgrh.com` | `admin123` | `/admin` |
| Ressources humaines | `rh@yoursgrh.com` | `rh123` | `/rh` |
| Manager | `manager@yoursgrh.com` | `manager123` | `/manager` |
| Employé | `employee@yoursgrh.com` | `employee123` | `/employee` |

Seuls ces 4 comptes peuvent se connecter. Les employés créés pendant la démo apparaissent partout, mais ne peuvent pas ouvrir de session.

## Bandeau « Mode démo » et réinitialisation

Un bandeau est affiché en haut de toutes les pages. Son bouton **« Réinitialiser »** :

1. efface toutes les données modifiées (clés `grh_*` du `localStorage`) ;
2. restaure les données d'origine ;
3. recharge la page. Vous restez connecté avec le même compte.

## Données fictives

10 employés, 4 départements, 5 équipes, 11 contrats, 6 demandes de congé, 5 types de congé, 6 fiches de paie, 5 formations, 2 cycles et 4 évaluations, 4 déclarations d'heures supplémentaires, 5 objectifs d'équipe, 8 notifications, 3 rapports, 1 analyse IA, et les paramètres RH de l'entreprise.

Elles sont définies dans `src/lib/mockData.ts`. `src/lib/mockService.ts` reproduit les opérations de l'API (lecture, création, modification, suppression, validation des congés, génération de paie, etc.) sur le `localStorage`.

## Limites de la démo

- **Pas de PDF** : les contrats, fiches de paie et rapports n'ont pas de document PDF (dans le projet complet, le backend les génère et les stocke sur Supabase). Les écrans l'indiquent.
- **Analyses IA simulées** : les résultats (risque de départ, promotion, licenciement, recommandations de formation) sont calculés dans le navigateur avec une règle simple et une part d'aléatoire. Ils ne viennent pas des modèles entraînés du service IA.
- **Pas de contrôle d'accès réel** : la session est un faux jeton non signé, valable 30 jours.
- **Données propres à chaque navigateur** : vider le stockage du site ou cliquer sur « Réinitialiser » restaure l'état initial.

## Structure

```
src/
  main.tsx                 initialise les données de démo
  App.tsx                  routeur + bandeau de démo
  Container.tsx            routes et gardes par rôle
  components/DemoBanner.tsx
  lib/mockData.ts          données fictives et comptes de démo
  lib/mockService.ts       fausse API (localStorage) + resetDemoData()
  pages/Admin | RH | Manager | Employee | Connexion
```

Stack : React 19, TypeScript, Vite, Tailwind CSS 4, Radix UI, Recharts.

## Déploiement

`vercel.json` redirige toutes les routes vers `index.html` (routage côté client). Sur Vercel : dossier racine `YOURSGRH_No_Backend/Frontend`, framework Vite, commande `npm run build`, sortie `dist`, aucune variable d'environnement.

En ligne : https://yoursgrh-demo.vercel.app. Chaque push sur `main` qui modifie ce dossier redéploie le site automatiquement.
