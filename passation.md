# Passation — projets personnels et sites en ligne

Dernière mise à jour : 23/12/2026. Tout est commité et poussé sur `main`, seule branche du dépôt `Pedro-raven14/PROJETS__PERSONNEL`. Les 7 sites en ligne se redéploient seuls à chaque push (voir §2).

## 1. Où on en est

| Étape | État |
|---|---|
| Audit des projets + fichiers `.env` | Fait (§6) |
| SETICE_No_Backend : démo sans backend | Fait, en ligne (§4) |
| YOURSGRH_No_Backend : démo sans backend | Fait, en ligne (§5) |
| README des projets complets `SETICE_With_Backend` et `YOURSGRH_With_Backend` | Faits (schéma, routes API, rôles) |
| Branches `refonte-*` (une par projet) | Fusionnées dans `main` par les PR #1 à #5, sans conflit, branches supprimées |
| Mise en ligne des projets 100 % frontend | Faite : 5 sites + 2 démos (§2) |
| Redéploiement automatique | En place pour les 7 sites, testé (§2) |
| Test navigateur des 7 sites | Fait, desktop et mobile (§3) |
| README avec les liens en ligne | Faits : 5 projets frontend, 2 démos, 2 projets complets, et `README.md` à la racine (index du dépôt) |

## 2. Sites en ligne et redéploiement automatique

| Projet | URL | Projet Vercel | Dossier surveillé |
|---|---|---|---|
| Compteur de texte | https://compteur-de-texte-pedro.vercel.app | `projets-personnel_compteur-de-texte` | `Compteur de texte` |
| Todo list personnelle | https://todo-list-pedro.vercel.app | `todo-list` | `todo_list_perso` |
| Personal Budget Tracker | https://budget-tracker-pedro.vercel.app | `personnal_budget_tracker` | `Personal_Budget_Tracker` |
| Recipe Sharing Platform | https://recipe-sharing-pedro.vercel.app | `recipe-sharing-platform` | `Recipe_Sharing_Platform` |
| Simple Blog Platform | https://simple-blog-pedro.vercel.app | `simple-blog-platform` | `Simple_Blog_Plateform` |
| SETICE (démo) | https://setice-demo.vercel.app | `setice-demo` | `SETICE_No_Backend/Frontend` |
| YOURSGRH (démo) | https://yoursgrh-demo.vercel.app | `yoursgrh-demo` | `YOURSGRH_No_Backend/Frontend` |

Compte Vercel : `pedro-raven14`. Les anciennes adresses Vercel des 5 sites frontend (`…-one-olive`, `…-tau-ebon-63`, etc.) fonctionnent toujours.

Ne sont **pas** en ligne, volontairement (ils ont besoin d'un backend, qu'on ne veut pas héberger) : `Chat_Temps_réel`, `URL_Shortner`, et toutes les versions `*_With_Backend`.

**Mettre à jour un site** : aucun outil particulier, il suffit de pousser sur `main`.

```
git add …
git commit -m "…"
git push origin main
```

- Si le push modifie le dossier d'un projet, ce projet est reconstruit et mis en production (1 à 2 minutes).
- Sinon, son déploiement apparaît « Canceled » dans Vercel. C'est normal : rien n'a changé pour lui.
- Suivi : tableau de bord Vercel, ou la coche/croix à côté du commit sur GitHub.

**Règle de build (versionnée)** : clé `ignoreCommand` dans le `vercel.json` de chaque dossier, recopiée dans les réglages Vercel (« Ignored Build Step »). Elle compare le commit poussé au **dernier déploiement réussi** (`$VERCEL_GIT_PREVIOUS_SHA`) : un push de plusieurs commits est donc bien pris en compte, même si le dernier ne touche pas le dossier. En cas de doute (pas de déploiement précédent, commit introuvable), elle reconstruit sur `main`. Sur les autres branches, elle ne regarde que le dernier commit (déploiements de prévisualisation uniquement).

Testé : chaque push du 23/12/2026 n'a reconstruit que les sites dont le dossier avait changé.

## 3. Test navigateur des 7 sites (23/12/2026)

Edge piloté par Playwright (script hors dépôt) : 235 pages ouvertes en desktop (1366 px) et en mobile (390 px), sans erreur JavaScript, page vide ni débordement horizontal. Parcours réels réussis : saisie et comptage (compteur), ajout de tâches (todo), ajout et suppression de transaction (budget), connexion démo, création de recette, favoris et recherche (recettes), connexion admin et recherche (blog), connexion en un clic et par formulaire, mauvais mot de passe, suppression puis « Réinitialiser » (SETICE, YOURSGRH).

Corrigé à la suite du test :
- SETICE : liens morts retirés du menu Paramètres (« Rapports » pour les 3 rôles, « Profil » pour Directeur et Formateur) ; « Mon Profil » de la boîte utilisateur réservé à l'Étudiant, seul rôle qui a une page profil ; deadline du tableau de bord Étudiant relative à aujourd'hui (affichait « -1000j »).
- Todo list : tâches enregistrées dans le navigateur (`localStorage`, clé `todo_list_perso_tasks`), identifiants uniques même après suppression.
- Budget : phrase « Tout est gardé dans ce navigateur… » retirée des Paramètres.

Autres retouches du 23/12/2026 : phrase « Ton texte reste dans ce navigateur… » retirée du compteur, titre de la todo list (`Todo list personnelle`, `lang="fr"`), fichier parasite `Compteur de texte/n` supprimé, framework Vite déclaré pour le compteur sur Vercel.

## 4. SETICE_No_Backend

Dossier `SETICE_No_Backend/Frontend` (React 19, Vite 7, Tailwind 4). Comptes de démo : `directeur@`, `formateur@`, `etudiant@setice.demo`, mot de passe `Demo1234!` (boutons de connexion en un clic).

**Principe** : les pages gardent leurs appels `axios.get(\`${API_URL}/...\`)`. Au démarrage, `installMockApi()` remplace le transport réseau d'axios par une fausse API locale qui reproduit les routes, les formats et les codes d'erreur du backend NestJS.

Fichiers `src/demo/` : `seed.ts` (données fictives et comptes), `store.ts` (localStorage, clé `setice_demo_db`, `resetDemo()` qui garde la session), `token.ts` (faux JWT non signé), `mockApi.ts` (routes `/auth`, `/etudiant`, `/formateur`, `/promotion`, `/espace-pedagogique`, `/ranking`), `DemoBanner.tsx` (bandeau + « Réinitialiser »).

Autres changements : un seul `Toaster` global, hauteur des layouts moins le bandeau (`.app-screen`), `Container.tsx` relit le jeton à chaque navigation, e-mails simulés (identifiants affichés à l'écran), confirmations avant suppression, messages d'erreur de l'API, écrans « Réessayer », mise en page mobile, boutons sans effet retirés.

**Constats backend, non corrigés** (documentés dans `SETICE_With_Backend/README.md`) : seule `POST /auth/change-password` est protégée ; requêtes SQL avec `?` (syntaxe MySQL) sur PostgreSQL ; types et dates des travaux incompatibles entre frontend et API ; `JWT_SECRET` absent de `.env.example`.

Déploiement : `.vercelignore` exclut les `.env` (le `.env` local contient une clé Resend en commentaire). `.vercel/` et `.env.local` (créés par `vercel link`) sont ignorés par git : ne pas les commiter.

## 5. YOURSGRH_No_Backend

Dossier `YOURSGRH_No_Backend/Frontend`. Le mock localStorage existait déjà (`src/lib/mockService.ts`, `mockData.ts`). Comptes : `admin@`, `rh@`, `manager@`, `employee@yoursgrh.com` (connexion en un clic).

Ajouts : `DemoBanner.tsx` + `resetDemoData()` (efface les clés `grh_*`, recharge les données d'origine, garde la session) ; 4 boutons de connexion en un clic ; textes exacts pour les PDF non disponibles en démo ; menus RH, Manager et Employé visibles ; lien « Rôles » mort retiré ; nettoyage (`axios`, `@emailjs/browser`, `jwt-decode` désinstallés, fichiers inutilisés supprimés).

**Constats, non corrigés** : `.env` et `.env.production` locaux (ignorés par git) contiennent les identifiants EmailJS et l'URL Render ; mot de passe de l'admin seedé en clair dans `YOURSGRH_With_Backend/Backend/src/app.service.ts` (suivi par git) ; le backend ne vérifie aucun rôle et `POST /employee/createEmployee` est publique ; `dropSchema: true` en dev.

## 6. Audit des projets et des clés

| Projet | Backend | En ligne |
|---|---|---|
| Compteur de texte | Non | Oui |
| todo_list_perso | Non | Oui |
| Personal_Budget_Tracker | Non | Oui |
| Recipe_Sharing_Platform | Non | Oui |
| Simple_Blog_Plateform | Non | Oui |
| SETICE_No_Backend | Non (démo) | Oui |
| YOURSGRH_No_Backend | Non (démo) | Oui |
| Chat_Temps_réel | NestJS + PostgreSQL + Socket.IO | Non |
| URL_Shortner | NestJS + MySQL | Non |
| Personal_Budget_Tracker_With_Backend | Oui | Non |
| Recipe_Sharing_Platform_With_Backend | Oui | Non |
| SETICE_With_Backend | NestJS + PostgreSQL + EmailJS | Non |
| YOURSGRH_With_Backend | NestJS + service IA Python | Non |

**Clés et `.env`** :
- Aucune vraie clé dans les fichiers suivis par git ni dans l'historique.
- 4 `.env` suivis par git, sans danger (seulement `VITE_API_URL` vers localhost) : `Chat_Temps_réel/Frontend`, `Personal_Budget_Tracker_With_Backend/Frontend`, `Recipe_Sharing_Platform_With_Backend/Frontend`, `URL_Shortner/Frontend`. Par convention, à retirer de git.
- `SETICE_No_Backend/Frontend/.env` (ignoré par git) contient en commentaire ce qui ressemble à une **vraie clé Resend** (`re_…`). À révoquer si elle est active.

## 7. Points ouverts

- Retirer de git les 4 `.env` sans danger listés au §6 (convention).
- Révoquer la clé Resend si elle est encore active.
- `SETICE_With_Backend/SETICE---BackEnd/test-emailjs.md` contient une adresse d'exemple (`ton-frontend.vercel.app`) qui pointe vers un site tiers.
- Failles backend de SETICE et YOURSGRH (§4, §5) : à traiter si ces backends sont un jour hébergés.
