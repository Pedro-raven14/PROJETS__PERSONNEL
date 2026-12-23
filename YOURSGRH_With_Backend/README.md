# YOURSGRH — projet complet

Plateforme de gestion des ressources humaines : employés, départements et équipes, contrats (PDF signés), congés, heures supplémentaires, paie (fiches PDF), formations, cycles d'évaluation, objectifs, notifications, rapports, et analyses prédictives par IA.

> Une version de démonstration sans backend (données fictives dans le navigateur) se trouve dans [`YOURSGRH_No_Backend/Frontend`](../YOURSGRH_No_Backend/Frontend/README.md). Elle est en ligne : https://yoursgrh-demo.vercel.app

## Architecture

```
Frontend (React + Vite)  ──HTTP/JWT──>  Backend (NestJS + TypeORM)  ──>  PostgreSQL (local ou Supabase)
                                              │
                                              ├──HTTP──>  IA_service (Flask, scikit-learn, TensorFlow)
                                              └──────>  Supabase Storage (PDF des contrats et fiches de paie)
Frontend ──> EmailJS (envoi des identifiants aux nouveaux employés)
```

| Dossier | Stack | Port par défaut |
|---|---|---|
| `Frontend/` | React 19, TypeScript, Vite, Tailwind CSS 4, Radix UI, Recharts, axios, EmailJS | 5173 |
| `Backend/` | NestJS, TypeORM, PostgreSQL, JWT, bcrypt, Supabase Storage | 3000 |
| `IA_service/` | Python, Flask, scikit-learn, TensorFlow/Keras, gunicorn | 5000 |

## Installation

### Backend

```bash
cd Backend
cp .env.example .env      # puis remplir les valeurs
npm install
npm run start:dev
```

Variables (`Backend/.env.example`) :

| Variable | Rôle |
|---|---|
| `NODE_ENV` | `development` (base locale) ou `production` (Supabase via `DB_URL`) |
| `DB_URL` | URL PostgreSQL de production (SSL) |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | base locale de développement |
| `JWT_SECRET` | clé de signature des jetons (validité 1 jour) |
| `IA_SERVICE_URL` | URL du service IA (défaut `http://localhost:5000`) |
| `FRONTEND_URL_DEV`, `FRONTEND_URL_PROD` | origines autorisées par CORS |
| `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` | stockage des PDF |
| `PORT` | port HTTP (défaut 3000) |

Au démarrage, le backend crée automatiquement les rôles, les permissions, les types de congé, un administrateur `admin@yoursgrh.com`, et un jeu de données de démonstration (1 RH, 3 managers, 7 employés en `@techbenin.bj`) si la base ne contient que l'administrateur. Les mots de passe de ces comptes sont écrits dans `Backend/src/app.service.ts` (voir « Points d'attention »).

### Service IA

```bash
cd IA_service
pip install -r requirements.txt
python app.py             # ou : gunicorn app:app
```

Les modèles entraînés sont dans `IA_service/models/`. Les scripts `train*.py` les régénèrent.

### Frontend

```bash
cd Frontend
npm install
npm run dev
```

Variables : `VITE_API_URL` (URL du backend), `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY`.

## Rôles et permissions

Quatre rôles (table `Role`) et seize permissions (table `Permission`, relation plusieurs-à-plusieurs avec `Employee` via `EmployePermission`). À la création d'un employé sans permissions explicites, le backend attribue un « pack » selon le rôle :

| Permission | ADMIN | RH | MANAGER | EMPLOYEE |
|---|:-:|:-:|:-:|:-:|
| `VIEW_EMPLOYEES`, `CREATE_EMPLOYEE` | ✓ | ✓ | | |
| `VIEW_DEPARTMENTS`, `MANAGE_DEPARTMENTS` | ✓ | ✓ | | |
| `VIEW_CONTRACTS`, `MANAGE_CONTRACTS` | ✓ | ✓ | | |
| `VIEW_LEAVES`, `APPROVE_LEAVE` | ✓ | ✓ | ✓ | |
| `VIEW_EVALUATIONS`, `MANAGE_EVALUATIONS` | ✓ | ✓ | ✓ | |
| `VIEW_TRAININGS` | ✓ | ✓ | ✓ | |
| `MANAGE_TRAININGS` | ✓ | ✓ | | |
| `VIEW_TEAM` | ✓ | | ✓ | ✓ |
| `VIEW_SALARY`, `VIEW_REPORTS`, `VIEW_AI` | ✓ | ✓ | | |

L'administrateur seedé reçoit toutes les permissions. Un seul ADMIN est autorisé (`createEmployee` refuse d'en créer un second). Tout nouvel employé non-admin doit changer son mot de passe à la première connexion (`mustChangePassword`). Un MANAGER ou un EMPLOYEE sans contrat `ACTIF` (par exemple après un licenciement) ne peut plus se connecter.

Espaces du frontend (le menu masque les entrées dont la permission manque) :

| Rôle | Préfixe | Pages |
|---|---|---|
| ADMIN | `/admin` | tableau de bord, employés, départements, contrats, congés, évaluations, formations, paie, analyses IA, rapports, paramètres, notifications, profil |
| RH | `/rh` | mêmes pages que l'admin, plus « mes contrats » |
| MANAGER | `/manager` | équipe, congés (validation), heures sup, évaluations, formations, contrats, paie, notifications, profil |
| EMPLOYEE | `/employee` | congés (demandes), heures sup, équipe, évaluations, formations, contrats (signature), paie, notifications, profil |

**Important** : ces restrictions ne sont appliquées que par le frontend. Le backend vérifie seulement qu'un jeton est valide, et sur une partie des routes (voir ci-dessous).

## Schéma de la base

22 entités TypeORM (`Backend/src/entities`). Le schéma est créé par `synchronize: true`.

```
Role 1──* Employee *──* Permission                (EmployePermission)
Departement 1──* Equipe 1──* Employee            Equipe *──1 Employee (manager)
Equipe 1──* Objectif
Employee 1──* Contrat | FichePaie | Notification | HeuresSup (demandeur) | EmployeCompetence
Employee 1──* Conge (demandeur)  Conge *──1 Employee (validateur)  Conge *──1 TypeConge
CycleEvaluation 1──* Evaluation *──1 Employee (évalué) / Employee (évaluateur)
Formation 1──* Inscription *──1 Employee          Formation *──* Competence
Competence 1──* EmployeCompetence
Prediction *──1 Employee (lanceur)   Prediction *──* Employee (PredictionEmploye)
Rapport *──1 Employee (generePar)
ParametreRH (une seule ligne)
```

| Entité | Clé | Champs principaux |
|---|---|---|
| `Employee` | `userId` | nom, prenom, email (unique), password (bcrypt), phone, poste, date_embauche, soldeConges, mustChangePassword ; → role, permissions, equipe |
| `Role` | `roleId` | nom (unique) : ADMIN, RH, MANAGER, EMPLOYEE |
| `Permission` | `permissionId` | nom (unique) |
| `Departement` | `departId` | nom (unique), description, rendement |
| `Equipe` | `equipeId` | nom, rendement ; → departement, manager |
| `Contrat` | `contratId` | type, date_debut, date_fin, poste, salaire, statut (ACTIF / EXPIRE / RESILIE), signe, signeLe, documentPath, documentSignePath ; → employee |
| `Conge` | `congeId` | date_debut, date_fin, statut (EN_ATTENTE / APPROUVE / REFUSE), commentaire ; → demandeur, validateur, typeConge |
| `TypeConge` | `typeCId` | nomType (unique), impacte_salaire |
| `HeuresSup` | `heuresSupId` | date, nb_heures, motif, statut, createdAt ; → employee, validateur |
| `FichePaie` | `ficheId` | periode, salaire_base, nb_jours_absence, deduction_absence, nb_heures_sup, montant_heures_sup, salaire_net, date_generation, documentPath ; → employee |
| `Formation` | `formationId` | titre, description, heures_par_jour, duree, niveau, date_debut, date_fin, capacite |
| `Inscription` | (`userId`, `formationId`) | date_inscription |
| `Competence` | `competenceId` | nom (unique), categorie |
| `EmployeCompetence` | `id` | niveau ; → employee, competence |
| `CycleEvaluation` | `cycleId` | nom, date_debut, date_fin, criteres |
| `Evaluation` | `evaluationId` | notes_criteres (jsonb), note_globale, date, commentaire ; → employee, evaluateur, cycle |
| `Objectif` | `objectifId` | titre, date_debut, date_fin, status (EN_COURS / ATTEINT / NON_ATTEINT / ANNULE), points ; → equipe |
| `Notification` | `notifId` | message, type, date, lu ; → employee |
| `Prediction` | `predictionId` | type, date, message ; → lanceur, employés concernés |
| `Rapport` | `rapportId` | titre, type, date_generation, documentPath ; → generePar |
| `ParametreRH` | `parametreId` | nom_entreprise, adresse_entreprise, email, phone, taux_conges_annuels, solde_conges_initial, nb_jours_preavis_conge |

## Routes de l'API

🔒 = jeton requis (`Authorization: Bearer <jwt>`, ou `?token=` pour les documents). Les autres routes sont **publiques**.

**Général et authentification**

| Méthode | Route | |
|---|---|---|
| GET | `/`, `/health` | |
| POST | `/auth/login` | renvoie `access_token` et l'employé |
| POST | `/auth/change-password` | 🔒 |

**Employés, rôles, permissions, compétences**

| Méthode | Route | |
|---|---|---|
| POST | `/employee/createEmployee` | |
| GET | `/employee/getall?page=&limit=` | |
| GET / PATCH | `/employee/:id` | |
| PATCH | `/employee/:id/role` | |
| PATCH | `/employee/:id/permissions/ajouter` · `/retirer` · `/remplacer` | |
| PATCH | `/employee/:id/quitter-equipe` | |
| POST · GET | `/role/add` · `/role/getall` | |
| POST · GET | `/permission/add` · `/permission/getall` | |
| POST · GET | `/competences/add` · `/competences/getall` | |
| POST · GET | `/competences/employee/:userId` | |
| PATCH · DELETE | `/competences/employee/:userId/competence/:competenceId` | |

**Départements, équipes, objectifs**

| Méthode | Route | |
|---|---|---|
| POST | `/departement/add` | |
| GET | `/departement/getall` | |
| GET / PATCH / DELETE | `/departement/:id` | |
| POST | `/equipe/add` | |
| GET | `/equipe/getall`, `/equipe/departement/:departId` | |
| GET | `/equipe/mon-equipe` | 🔒 |
| GET / PATCH / DELETE | `/equipe/:id` | |
| PATCH · DELETE | `/equipe/:id/assigner/:userId` · `/equipe/:id/retirer/:userId` | |
| POST | `/objectif/add` | |
| GET | `/objectif/getall`, `/objectif/equipe/:equipeId` | |
| GET / PATCH / DELETE | `/objectif/:id` | |

**Contrats** (tout le contrôleur 🔒)

| Méthode | Route |
|---|---|
| POST | `/contrat/add` (génère le PDF) |
| GET | `/contrat/getall`, `/contrat/non-signes`, `/contrat/mes-contrats`, `/contrat/employee/:userId` |
| GET / PATCH | `/contrat/:id` |
| GET | `/contrat/:id/document` |
| POST | `/contrat/:id/signer` |
| PATCH | `/contrat/licencier/:userId` |

**Congés et heures supplémentaires** (contrôleurs 🔒)

| Méthode | Route |
|---|---|
| POST | `/conge/demander` |
| GET | `/conge/mes-conges`, `/conge/mon-equipe`, `/conge/employee/:userId`, `/conge/getall` |
| PATCH · DELETE | `/conge/:id/valider` · `/conge/:id/annuler` |
| POST · GET · DELETE | `/type-conge/add` · `/type-conge/getall` · `/type-conge/:id` (publiques) |
| POST | `/heures-sup/declarer` |
| GET | `/heures-sup/mes-declarations`, `/heures-sup/mon-equipe`, `/heures-sup/getall`, `/heures-sup/employee/:userId` |
| PATCH · DELETE | `/heures-sup/:id/valider` · `/heures-sup/:id/annuler` |

**Paie** (contrôleur 🔒)

| Méthode | Route |
|---|---|
| POST | `/fiche-paie/generer`, `/fiche-paie/generer-tous` |
| GET | `/fiche-paie/getall`, `/fiche-paie/mes-fiches`, `/fiche-paie/employee/:userId`, `/fiche-paie/:ficheId` |
| GET | `/fiche-paie/:ficheId/document` |

**Formations et évaluations**

| Méthode | Route | |
|---|---|---|
| POST | `/formation/add` | |
| GET | `/formation/getall`, `/formation/employee/:userId` | |
| GET / PATCH / DELETE | `/formation/:id` | |
| POST · DELETE | `/formation/:id/inscrire` · `/formation/:id/inscrire/:userId` | |
| POST | `/cycle-evaluation/add` | 🔒 |
| GET | `/cycle-evaluation/getall`, `/cycle-evaluation/actifs`, `/cycle-evaluation/:id` | |
| DELETE | `/cycle-evaluation/:id` | 🔒 |
| POST | `/evaluation/add` | 🔒 |
| GET | `/evaluation/getall`, `/evaluation/employee/:userId`, `/evaluation/evaluateur/:evaluateurId`, `/evaluation/:id` | |

**Notifications, paramètres, rapports, IA**

| Méthode | Route | |
|---|---|---|
| GET | `/notification/mes-notifications`, `/notification/non-lues` | 🔒 |
| PATCH | `/notification/:id/lire`, `/notification/lire-tout` | 🔒 |
| POST | `/parametre-rh/setup` | 🔒 |
| GET | `/parametre-rh` | |
| PATCH | `/parametre-rh` | 🔒 |
| POST | `/rapport/generer` | 🔒 |
| GET | `/rapport/stats`, `/rapport/getall`, `/rapport/:id`, `/rapport/:id/document` | 🔒 |
| DELETE | `/rapport/:id` | 🔒 |
| POST | `/prediction/lancer` (`type` : `RISQUE_DEPART`, `SUGGESTION_PROMOTION`, `SUGGESTION_LICENCIEMENT`, `RECOMMANDATION_FORMATION`) | 🔒 |
| GET | `/prediction/recommandations-formations`, `/prediction/getall`, `/prediction/:id` | 🔒 |

## Service IA (`IA_service/app.py`)

Appelé par le backend (`PredictionService`, via `IA_SERVICE_URL`). Réponses JSON `{ success, type, message, ... }`.

| Route | Modèle | Entrée |
|---|---|---|
| GET `/health` | | indique les modèles chargés |
| POST `/predict/formation` | réseau Keras (`modele_recommandation_multi`) | `{ employe, formations, top_n }` |
| POST `/predict/depart` | scikit-learn (`modele_depart.pkl`) | `{ employes: [...] }` : ancienneté, salaire, congés refusés, formations, solde de congés, note moyenne, rendement d'équipe, etc. |
| POST `/predict/licenciement` | scikit-learn (`modele_licenciement.pkl`) | `{ employes: [...] }` : notes, compétences, absences, formations, etc. |
| POST `/predict/promotion` | scikit-learn (`modele_promotion.pkl`) | `{ employes: [...] }` : ancienneté, notes, formations, compétences, promotions, etc. |

La liste exacte des variables de chaque modèle est dans `IA_service/models/meta_*.json`.

## Points d'attention (constatés, non corrigés)

- **Contrôle d'accès** : aucune route ne vérifie le rôle ni les permissions. Beaucoup de routes sont publiques, dont `POST /employee/createEmployee`, `PATCH /employee/:id/role`, les routes de permissions, les départements, les équipes, les formations, la suppression de types de congé et les lectures d'évaluations. Un appelant sans compte peut donc créer un employé ou se donner des droits.
- **Mot de passe par défaut** : le mot de passe de l'administrateur seedé et celui, commun, des comptes de démonstration sont écrits en clair dans `Backend/src/app.service.ts` (suivi par git). Si une instance publique a été initialisée avec ces valeurs, changez-les.
- **Base vidée en développement** : en `development`, la configuration TypeORM utilise `dropSchema: true`. La base locale est donc effacée à chaque démarrage, puis seedée à nouveau. `synchronize: true` est aussi actif en production.
- **Jeton dans l'URL** : `?token=` est accepté pour les documents. Le jeton peut alors se retrouver dans l'historique et les journaux du serveur.
- Fichiers de test suivis par git : `Backend/test2.pdf`, `test_continued.pdf`, `test_simple.pdf`.
