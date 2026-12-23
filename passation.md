# Passation — démos sans backend (SETICE, YOURSGRH)

Dernière mise à jour : 23/12/2026. Tout est commité et poussé sur `main`. Les deux démos se redéploient seules à chaque push (voir §7).

## 1. La demande d'origine

1. Lire tous les projets sans rien modifier et faire un tableau : projet, backend ou non, démo existante ou non, état de la démo. **Fait** (voir §3).
2. Travailler uniquement sur `SETICE_No_Backend` puis `YOURSGRH_No_Backend`, **un à la fois**, en proposant un plan et en attendant l'accord avant de commencer.
3. Règles :
   - ne jamais toucher aux dossiers `*_With_Backend`, **sauf pour le README** ;
   - démo sans backend : données fictives, connexion en un clic par rôle, bouton « Réinitialiser », bandeau « Démo » ;
   - UI/UX : responsive, lisibilité, erreurs, états vides et chargement. Pas de refonte ni de nouvelle fonctionnalité ;
   - vérifier que le build passe ;
   - README du projet complet : schéma de base, routes API, rôles ;
   - signaler tout fichier `.env` ou clé présent dans le dépôt.
4. Ensuite (dernière demande) : mettre SETICE_No_Backend en ligne sur Vercel.

## 2. Où on en est

| Étape | État |
|---|---|
| Tableau des projets + audit `.env` | Fait |
| SETICE_No_Backend : démo complète | **Fait**, build OK |
| README démo SETICE + README projet complet `SETICE_With_Backend/README.md` | **Fait** |
| Mise en ligne SETICE sur Vercel | Voir §6 |
| YOURSGRH_No_Backend | **Fait** (22/12/2026), build OK, voir §5 bis |
| Commit | Tout poussé sur `main` (23/12/2026). SETICE : `1354ce6`. YOURSGRH : `a88e5aa` (démo + README), `344fe44` (config Vercel), `876fc47` (menus RH, Manager et Employé visibles dans la barre latérale, lien « Rôles » mort retiré). Puis un commit avec la règle de redéploiement (§7) et cette passation |
| Mise en ligne YOURSGRH | **En ligne : https://yoursgrh-demo.vercel.app**. Mis en ligne d'abord en CLI (22/12/2026), puis reconstruit automatiquement depuis GitHub au push de `876fc47` (23/12/2026, READY). Projet Vercel `yoursgrh-demo` relié au dépôt GitHub, racine `YOURSGRH_No_Backend/Frontend`, Vite, build ignoré si ce dossier ne change pas. `.vercelignore` exclut les `.env` (identifiants EmailJS). Vérifié par curl : routes en 200, bundle avec le mode démo et sans clé EmailJS ni URL Render. Pas de test visuel dans un navigateur. |

## 3. Tableau des projets (résultat de l'audit)

| Projet | Backend | Démo | État |
|---|---|---|---|
| Chat_Temps_réel | Oui (NestJS + PostgreSQL) | Non | — |
| Compteur de texte | Non | Sans objet | 100 % client |
| todo_list_perso | Non | Sans objet | 100 % client |
| Personal_Budget_Tracker | Non | Oui | 25 transactions fictives, pas de connexion, bandeau ni reset |
| Personal_Budget_Tracker_With_Backend | Oui | Non | — |
| Recipe_Sharing_Platform | Non | Oui | Données fictives, 1 compte démo affiché, pas de bandeau ni reset |
| Recipe_Sharing_Platform_With_Backend | Oui | Partielle | `seed.ts` |
| Simple_Blog_Plateform | Non | Oui | Données initiales + admin, pas de bandeau ni reset |
| URL_Shortner | Oui | Non | — |
| SETICE_No_Backend | Non | **Oui (fait dans cette session)** | Avant : copie identique du front avec backend, inutilisable |
| SETICE_With_Backend | Oui (NestJS + EmailJS) | Non | — |
| YOURSGRH_No_Backend | Non | Oui, avancée | Mock localStorage complet (`src/lib/mockService.ts`, `mockData.ts`), comptes qui pré-remplissent seulement, pas de bandeau ni reset |
| YOURSGRH_With_Backend | Oui (NestJS + service IA Python) | Non | — |

**Audit `.env` / clés :**
- Aucune vraie clé dans les fichiers suivis par git ni dans l'historique.
- 4 `.env` suivis par git, sans danger (seulement `VITE_API_URL` vers localhost) : `Chat_Temps_réel/Frontend`, `Personal_Budget_Tracker_With_Backend/Frontend`, `Recipe_Sharing_Platform_With_Backend/Frontend`, `URL_Shortner/Frontend`. Par convention, à retirer de git.
- `SETICE_No_Backend/Frontend/.env` (ignoré par git) contient en commentaire ce qui ressemble à une **vraie clé Resend** (`re_…`) et un jeton hex de 32 caractères. Absents de l'historique git. Conseil donné : révoquer la clé si elle est active.
- Les `.env` des dossiers backend existent sur le disque (ignorés par git, non ouverts).

## 4. SETICE_No_Backend — ce qui a été fait

Dossier : `SETICE_No_Backend/Frontend` (React 19 + Vite 7 + Tailwind 4).

**Principe** : les pages gardent leurs appels `axios.get(\`${API_URL}/...\`)`. Au démarrage, `installMockApi()` remplace le transport réseau d'axios (`axios.defaults.adapter`) par une fausse API locale qui reproduit les routes, les formats et les codes d'erreur du backend NestJS.

Nouveaux fichiers `src/demo/` :
- `seed.ts` : données fictives (12 étudiants, 3 formateurs, 3 promotions, 4 équipes, 5 espaces, 7 travaux, notes) et `DEMO_ACCOUNTS` (`directeur@`, `formateur@`, `etudiant@setice.demo`, mot de passe `Demo1234!`) ;
- `store.ts` : localStorage (clé `setice_demo_db`), `resetDemo()` qui garde la session si le compte est un compte de démo ;
- `token.ts` : faux JWT non signé (`{ sub, email, role, mustChangePassword }`) ;
- `mockApi.ts` : routes `/auth/login`, `/auth/change-password`, `/etudiant`, `/formateur`, `/promotion`, `/espace-pedagogique` (+ `/:id/etudiants`, `/formateur/:uid`, `/assigner`, `/:id/travaux`), `/ranking/individual|team` ;
- `DemoBanner.tsx` : bandeau + bouton « Réinitialiser ».

Fichiers modifiés :
- `main.tsx` (installation de la fausse API), `App.tsx` (bandeau + **un seul** `Toaster` global), `config/api.ts` (`/api`), `index.css` (`--demo-banner-h`, classe `.app-screen`), `.env.example`, `README.md` ;
- layouts et sidebars Directeur / Formateur / Étudiant : `h-screen` remplacé par `app-screen` (hauteur moins le bandeau) ;
- `Container.tsx` : relit le jeton à chaque navigation (bug : `user` restait `null` après connexion), `clearToken` vide aussi `user` ;
- `Login.tsx` : 3 boutons de connexion en un clic à la place de Google/GitHub (non fonctionnels) ; redirection vers `/change-password` si besoin ;
- `useEmailService.ts` : e-mails simulés, identifiants affichés dans un toast (15 s) ;
- pages Étudiants, Promotions, Formateurs, Espaces (directeur et formateur), `AjoutTravailModal`, `RankingSection`, `ChangePassword` : confirmation avant suppression, messages d'erreur de l'API, écrans d'erreur avec « Réessayer », validation du formulaire de promotion, mise en page mobile, suppression des `console.log` et des boutons sans effet, boutons « Créer un travail » corrigés, dernier `fetch` remplacé par axios.

**Vérifications** :
- `npm run build` OK (seul l'avertissement de taille de bundle, déjà présent, reste) ;
- lint : aucun fichier n'a plus d'erreurs qu'avant ;
- 37 tests de la fausse API sous Node, tous OK (script hors dépôt, dans le scratchpad de la session ; reproductible en compilant `src/demo/mockApi.ts` avec esbuild et un faux `localStorage`) ;
- **pas de test visuel dans un navigateur.**

**Constats signalés, non corrigés** (backend, documentés dans `SETICE_With_Backend/README.md`) :
- seule `POST /auth/change-password` est protégée : `POST /directeur` et les autres routes sont publiques ;
- requêtes SQL avec `?` (syntaxe MySQL) sur PostgreSQL ;
- types et dates des travaux incompatibles entre le frontend et l'API ;
- `JWT_SECRET` absent de `.env.example`.

Côté frontend, les rôles Formateur et Étudiant réutilisent la page Promotions du directeur (CRUD), et l'Étudiant réutilise la page Espaces du directeur : laissé tel quel (pas de nouvelle fonctionnalité).

## 5. Plan YOURSGRH_No_Backend (validé et réalisé, voir §5 bis)

Plan proposé à l'utilisateur :
1. **Bandeau « Mode démo » + Réinitialiser** : vider les clés `grh_*` du localStorage, rappeler `initMockData()` (`src/lib/mockService.ts`), recharger. Même approche que `SETICE_No_Backend/Frontend/src/demo/DemoBanner.tsx` (bandeau dans `App`, hauteur des layouts via une variable CSS).
2. **Connexion en un clic** : dans `src/pages/Connexion/Login.tsx`, les boutons `DEMO_ACCOUNTS` font aujourd'hui `setEmail` + `setPassword`. Il faut qu'ils appellent directement la logique de connexion.
3. **Passe UI/UX** sans refonte : chargement, listes vides, erreurs, mobile, sur les pages qui en ont besoin.
4. **Nettoyage** : `src/config/api.ts` (inutilisé), `.env.example`, vérifier qu'il ne reste aucun appel axios ou fetch.
5. **Vérification** : `npm run build`, lint comparé avant/après (méthode : `git show HEAD:fichier | npx eslint --stdin --stdin-filename fichier`).
6. **README** :
   - démo : comptes `admin@ / rh@ / manager@ / employee@yoursgrh.com`, réinitialisation, limites (PDF non disponibles) ;
   - projet complet dans un **nouveau** `YOURSGRH_With_Backend/README.md` : schéma (entités du dossier `Backend/src`), routes API (contrôleurs), rôles ADMIN / RH / MANAGER / EMPLOYEE, service IA (`IA_service/app.py`).

Ensuite, éventuellement : commit (sur demande seulement).

## 5 bis. YOURSGRH_No_Backend — ce qui a été fait

Dossier `YOURSGRH_No_Backend/Frontend`. Le mock localStorage existait déjà et fonctionne (aucun appel réseau).
- `src/components/DemoBanner.tsx` (nouveau) + `resetDemoData()` dans `src/lib/mockService.ts` : efface les clés `grh_*`, rappelle `initMockData()` et recharge le profil de session depuis les données d'origine. La session est fermée si l'utilisateur n'existe pas dans ces données.
- `App.tsx` (bandeau), `index.css` (`--demo-banner-h`, `.app-screen`), 4 layouts (`app-screen` au lieu de `100vh`), `SidebarBase.tsx` (hauteur `100%` sur desktop).
- `Login.tsx` : 4 boutons de connexion en un clic (libellés des rôles), suppression des liens de pied de page sans effet.
- Textes PDF exacts en démo : `CreateContrat`, `ContratViewer`, `Rapports`.
- Nettoyage : suppression de `src/config/api.ts` et `src/services/emailService.ts` (inutilisés), désinstallation de `axios`, `@emailjs/browser` et `jwt-decode`, nouveau `.env.example`, README réécrit.
- Passe UI/UX : déjà en bon état (confirmations de suppression, états vides et introuvables, tableaux en cartes sur mobile). Rien d'autre changé.
- Vérifications : `npm run build` OK ; lint identique à avant (297 erreurs, déjà présentes) ; 13 tests Node de la connexion et de la réinitialisation, tous OK (script dans le scratchpad). **Pas de test visuel dans un navigateur.**
- Nouveau `YOURSGRH_With_Backend/README.md` : architecture, installation, variables, rôles et permissions, schéma (22 entités), routes API, service IA, points d'attention.
- À signaler : `.env` et `.env.production` locaux (ignorés par git) contiennent les identifiants EmailJS (clé publique) et l'URL Render. Le mot de passe de l'admin seedé est en clair dans `YOURSGRH_With_Backend/Backend/src/app.service.ts` (suivi par git). Le backend ne vérifie aucun rôle, et `POST /employee/createEmployee` est publique. `dropSchema: true` en dev.

## 6. Mise en ligne Vercel (SETICE_No_Backend)

- Racine du projet Vercel : `SETICE_No_Backend/Frontend` ; framework Vite ; build `npm run build` ; sortie `dist`.
- `vercel.json` redirige déjà toutes les routes vers `index.html` (routage côté client).
- Aucune variable d'environnement nécessaire.
- État et URL : voir la section « Résultat du déploiement » ci-dessous.

### Résultat du déploiement

- **En ligne : https://setice-demo.vercel.app** (production, 22/12/2026, compte Vercel `pedro-raven14`, projet `setice-demo`).
- Déployé avec la CLI depuis `SETICE_No_Backend/Frontend` : `vercel link --yes --project setice-demo`, puis `vercel deploy --prod --yes`.
- Ajouté `SETICE_No_Backend/Frontend/.vercelignore` (exclut `.env*` sauf `.env.example`, `node_modules`, `dist`, `.vercel`), pour ne pas envoyer le `.env` local qui contient la clé Resend en commentaire.
- `vercel link` a créé `.vercel/` et `.env.local` (jeton OIDC Vercel) et les a ajoutés au `.gitignore` du dossier. Ne pas les commiter.
- Vérifié avec curl : `/`, `/login` et `/directeur/etudiant` répondent 200 (redirection SPA OK) ; le bundle contient le mode démo et pas la clé.
- **Déploiement automatique activé** : projet Vercel relié au dépôt GitHub `Pedro-raven14/PROJETS__PERSONNEL` (`vercel git connect`), branche de production `main`, dossier racine `SETICE_No_Backend/Frontend`, framework Vite (réglés via l'API Vercel).
- Étape de build ignorée : Vercel ne reconstruit que si le push modifie `SETICE_No_Backend/Frontend`. La règle a été remplacée le 23/12/2026, voir §7.
- Testé : un déploiement déclenché depuis GitHub (commit `1354ce6`) est passé READY en production.
- Commit et push des changements SETICE : `1354ce6` sur `main` (sans `passation.md`).
- Remote git local mis à jour : `origin` = https://github.com/Pedro-raven14/PROJETS__PERSONNEL.git.
- Non vérifié : affichage réel dans un navigateur (bandeau, connexion en un clic, mobile).

## 7. Redéploiement automatique (tous les sites en ligne)

Pas besoin de Claude ni de la CLI Vercel. Il suffit de faire :

```
git add …
git commit -m "…"
git push origin main
```

Vercel reçoit le push depuis GitHub et décide pour chaque projet :

| Projet Vercel | Dossier surveillé | URL |
|---|---|---|
| `setice-demo` | `SETICE_No_Backend/Frontend` | https://setice-demo.vercel.app |
| `yoursgrh-demo` | `YOURSGRH_No_Backend/Frontend` | https://yoursgrh-demo.vercel.app |
| `projets-personnel_compteur-de-texte` | `Compteur de texte` | https://compteur-de-texte-pedro.vercel.app |
| `personnal_budget_tracker` | `Personal_Budget_Tracker` | https://budget-tracker-pedro.vercel.app |
| `recipe-sharing-platform` | `Recipe_Sharing_Platform` | https://recipe-sharing-pedro.vercel.app |
| `simple-blog-platform` | `Simple_Blog_Plateform` | https://simple-blog-pedro.vercel.app |
| `todo-list` | `todo_list_perso` | https://todo-list-pedro.vercel.app |

- Si le push modifie le dossier d'un projet, ce projet est reconstruit et mis en production (1 à 2 minutes).
- Sinon, le déploiement apparaît « Canceled » dans Vercel. C'est normal : rien n'a changé pour ce projet.
- Suivi : tableau de bord Vercel (compte `pedro-raven14`), ou la coche/croix à côté du commit sur GitHub.

**Règle (versionnée)** : clé `ignoreCommand` dans le `vercel.json` de chaque dossier, recopiée dans les réglages des projets Vercel (« Ignored Build Step »). Elle compare le commit poussé au **dernier déploiement réussi** (`$VERCEL_GIT_PREVIOUS_SHA`), et non plus seulement au commit précédent : avant, un push de plusieurs commits dont seul le dernier ne touchait pas le dossier n'était pas déployé. En cas de doute (pas de déploiement précédent, commit introuvable), elle reconstruit sur `main`. Les autres branches (`refonte-*`…) gardent l'ancienne règle (dernier commit seulement) et ne donnent que des déploiements de prévisualisation.

Testé le 23/12/2026 : le push de `876fc47` a reconstruit YOURSGRH tout seul (READY) et ignoré SETICE.

Les anciennes adresses Vercel de ces 5 sites (`…-one-olive`, `…-tau-ebon-63`, etc.) fonctionnent toujours.

Ne sont **pas** en ligne, volontairement (ils ont besoin d'un backend, qu'on ne veut pas héberger) : `Chat_Temps_réel`, `URL_Shortner`, et toutes les versions `*_With_Backend`.

### Branches `refonte-*` (23/12/2026)

Le travail de la nuit (autre session, une branche par projet) a été fusionné dans `main` par les PR #1 à #5 (compteur, blog, recettes, budget, chat), sans conflit. Les branches ont été supprimées : il ne reste que `main`. Les 5 sites frontend se sont redéployés automatiquement après les fusions. Le même jour, la règle de build du §7 a été ajoutée à leurs `vercel.json`, et le framework Vite a été déclaré pour le compteur (il n'en avait aucun).

Aussi le 23/12/2026 : retrait de la phrase « Ton texte reste dans ce navigateur… » du compteur (`Corps.jsx`), titre de la todo list (`Todo list personnelle`, `lang="fr"`), suppression du fichier parasite `Compteur de texte/n`, ajout des adresses `*-pedro.vercel.app`.

## 8. Test navigateur des 7 sites (23/12/2026)

Edge piloté par Playwright (script hors dépôt, dans le scratchpad de la session) : 235 pages ouvertes en desktop et en mobile, aucune erreur JS ni débordement mobile, et 27 étapes de parcours réels (saisie, ajout/suppression, connexion en un clic et par formulaire, Réinitialiser) réussies.

Corrigé à la suite du test :
- SETICE : liens morts retirés du menu Paramètres (« Rapports » pour les 3 rôles, « Profil » pour Directeur et Formateur) et « Mon Profil » de la boîte utilisateur réservé à l'Étudiant (seul rôle qui a une page profil) ; deadline du tableau de bord Étudiant relative à aujourd'hui (affichait « -1000j »).
- Todo list : les tâches sont enregistrées dans le navigateur (`localStorage`, clé `todo_list_perso_tasks`) ; identifiants uniques même après suppression.
- Budget : phrase « Tout est gardé dans ce navigateur… » retirée des Paramètres.
