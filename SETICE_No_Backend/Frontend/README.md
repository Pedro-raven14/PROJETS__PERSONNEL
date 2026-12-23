# SETICE — version démo (sans backend)

**En ligne : https://setice-demo.vercel.app**

SETICE est une plateforme de suivi pédagogique pour une école : un **directeur** gère les promotions, les formateurs, les étudiants et les espaces pédagogiques ; un **formateur** publie des travaux dans ses espaces ; un **étudiant** suit sa progression et son classement.

Cette version fonctionne **entièrement dans le navigateur** : aucune base de données, aucune API, aucune clé à configurer. Elle sert à tester l'application telle quelle.

> Le projet complet (API NestJS + PostgreSQL, schéma de base, routes, rôles) est décrit dans [`SETICE_With_Backend/README.md`](../../SETICE_With_Backend/README.md).

## Lancer la démo

Prérequis : Node.js 20 ou plus récent.

```bash
cd SETICE_No_Backend/Frontend
npm install
npm run dev       # http://localhost:5173
```

Build de production :

```bash
npm run build     # vérification TypeScript + build Vite dans dist/
npm run preview   # sert le build en local
```

Aucun fichier `.env` n'est nécessaire.

## Se connecter

Sur la page de connexion, cliquez sur **Directeur**, **Formateur** ou **Étudiant** : la connexion est immédiate.

| Rôle | Email | Mot de passe |
|---|---|---|
| Directeur | `directeur@setice.demo` | `Demo1234!` |
| Formateur | `formateur@setice.demo` | `Demo1234!` |
| Étudiant | `etudiant@setice.demo` | `Demo1234!` |

Toutes les personnes et adresses e-mail de la démo sont fictives.

## Le mode démo

- **Bandeau « Mode démo »** en haut de chaque page.
- **Données fictives** : 1 directeur, 3 formateurs, 12 étudiants, 3 promotions, 4 équipes, 5 espaces pédagogiques, 7 travaux et des notes qui alimentent le classement. Elles sont créées au premier lancement et enregistrées dans le `localStorage` du navigateur : vos ajouts et suppressions persistent après un rechargement.
- **Bouton « Réinitialiser »** (dans le bandeau) : remet toutes les données dans leur état d'origine. Vous restez connecté si vous utilisez un des trois comptes de démo.
- **E-mails simulés** : à la création d'un étudiant ou d'un formateur, aucun e-mail n'est envoyé. Les identifiants générés s'affichent dans une notification pendant 15 secondes : vous pouvez vous connecter avec ce nouveau compte, qui devra d'abord changer son mot de passe (comme avec le backend).

## Parcours de test suggéré

**Directeur**
1. *Promotions* : créer une promotion (format d'année `2026-2027`), la modifier, la supprimer.
2. *Formateurs* : créer un formateur, noter les identifiants affichés, l'assigner à un espace (menu ⋮).
3. *Étudiants* : ajouter un étudiant, filtrer par centre, niveau ou statut, le supprimer.
4. *Espaces pédagogiques* : créer un espace pour une promotion existante (filière, option et année doivent correspondre), voir ses étudiants, en ajouter un.

**Formateur** : *Espaces pédagogiques*, menu ⋮ puis « Voir les travaux », et « Ajouter un travail » (dates au format `JJ-MM-AAAA`).

**Étudiant** : *Tableau de bord*, section classement (individuel et par équipe).

**Nouveau compte** : se déconnecter, se connecter avec les identifiants affichés à la création, puis changer le mot de passe.

## Ce qui est simulé, ce qui ne l'est pas

| Fonction | Dans la démo |
|---|---|
| Authentification, rôles, changement de mot de passe | Simulés localement (faux jeton au format JWT, non signé) |
| CRUD promotions, formateurs, étudiants, espaces, travaux | Fonctionnels, persistés dans le navigateur |
| Classements individuel et par équipe | Calculés à partir des notes fictives (espace « React avancé ») |
| Envoi des identifiants par e-mail | Simulé : identifiants affichés à l'écran |
| Tableaux de bord, Profil (étudiant), Équipe, Recherche | Contenus d'illustration statiques, identiques à la version avec backend |

Les données restent dans votre navigateur : un autre navigateur ou une navigation privée repart du jeu de données initial.

## Comment fonctionne la démo

Les pages appellent l'API exactement comme dans la version avec backend (`axios.get(\`${API_URL}/etudiant\`)`, etc.). Au démarrage, `installMockApi()` remplace le transport réseau d'axios par une fausse API locale qui reproduit les routes, les formats de réponse et les codes d'erreur (400, 401, 404, 409) du backend NestJS.

```
src/demo/
├── seed.ts         Données fictives et comptes de démo
├── store.ts        Lecture / écriture dans le localStorage, réinitialisation
├── token.ts        Faux jeton au format JWT ({ sub, email, role, mustChangePassword })
├── mockApi.ts      Fausse API : routes /auth, /etudiant, /formateur, /promotion,
│                   /espace-pedagogique, /ranking
└── DemoBanner.tsx  Bandeau « Mode démo » + bouton « Réinitialiser »
```

Autres fichiers propres à la démo : `src/main.tsx` (installation de la fausse API), `src/config/api.ts` (préfixe `/api`, jamais contacté), `src/hooks/useEmailService.ts` (e-mails simulés). Le fichier `src/services/emailService.ts` (EmailJS) n'est plus utilisé ici ; il sert dans la version avec backend.

## Déploiement

Le build `dist/` est un site statique. Le fichier `vercel.json` redirige toutes les routes vers `index.html` (routage côté client) : la démo se déploie telle quelle sur Vercel, Netlify ou tout hébergement statique.

En ligne sur Vercel (projet `setice-demo`, dossier racine `SETICE_No_Backend/Frontend`) : https://setice-demo.vercel.app. Chaque push sur `main` qui modifie ce dossier redéploie le site automatiquement.

## Stack

React 19, TypeScript 5.9, Vite 7, Tailwind CSS 4, React Router 7, react-data-table-component, react-hook-form + yup, react-hot-toast, lucide-react.
