# SETICE — projet complet (frontend + API)

SETICE est une plateforme de suivi pédagogique pour une école. Le **directeur** gère les promotions, les formateurs, les étudiants et les espaces pédagogiques. Le **formateur** publie des travaux dans ses espaces. L'**étudiant** suit ses résultats et son classement, individuel et par équipe.

Pour tester l'application sans rien installer côté serveur, utilisez la version démo : [`SETICE_No_Backend/Frontend/README.md`](../SETICE_No_Backend/Frontend/README.md). Elle est en ligne : https://setice-demo.vercel.app

## Architecture

```
SETICE_With_Backend/
├── SETICE---BackEnd/    API REST — NestJS 11, TypeORM, PostgreSQL (Supabase), JWT, bcrypt
└── SETICE---Frontend/   Application web — React 19, TypeScript, Vite 7, Tailwind CSS 4
```

- Le frontend appelle l'API avec axios sur `VITE_API_URL`.
- À la connexion, l'API renvoie un JWT (`{ sub, email, role, mustChangePassword }`, valable 1 jour). Le frontend le stocke dans le `localStorage` et en déduit le rôle pour choisir l'espace à afficher.
- À la création d'un étudiant ou d'un formateur, l'API génère un mot de passe aléatoire et le renvoie au frontend, qui l'envoie à l'utilisateur par e-mail via EmailJS. Le compte est créé avec `mustChangePassword = true`.

## Installation

Prérequis : Node.js 20+, une base PostgreSQL (locale ou Supabase).

```bash
# API
cd SETICE_With_Backend/SETICE---BackEnd
npm install
cp .env.example .env      # puis compléter les valeurs
npm run start:dev         # http://localhost:3000

# Frontend
cd ../SETICE---Frontend
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:3000
npm run dev               # http://localhost:5173
```

Le schéma est créé automatiquement au démarrage (`synchronize: true`). Il n'y a pas de script de données initiales : le premier compte directeur se crée avec `POST /directeur`.

### Variables d'environnement

**API** (`SETICE---BackEnd/.env`)

| Variable | Rôle |
|---|---|
| `DB_URL` | Chaîne de connexion PostgreSQL (utilisée par `app.module.ts`, SSL activé) |
| `JWT_SECRET` | Secret de signature des JWT — **absent de `.env.example`, à ajouter** |
| `PORT` | Port HTTP (3000 par défaut) |
| `FRONT_URL` | URL du frontend, insérée dans les e-mails |
| `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`, `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID` | Envoi d'e-mails via EmailJS (option 1) |
| `SMTP2GO_USERNAME`, `SMTP2GO_PASSWORD` | Envoi via SMTP2GO (option 2) |
| `EMAIL_USER`, `EMAIL_PASSWORD`, `EMAIL_FROM` | Envoi via SMTP / Mailtrap (option 3) |
| `RESEND_API_KEY` | Envoi via Resend (service présent mais commenté) |

**Frontend** (`SETICE---Frontend/.env`) : `VITE_API_URL`, `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY`.

Les fichiers `.env` sont exclus de git ; ne commitez que les `.env.example`.

## Schéma de la base

Tables générées par TypeORM à partir des entités (`src/**/*.entity.ts`).

```mermaid
erDiagram
    utilisateurs ||--o| directeurs : "est"
    utilisateurs ||--o| formateurs : "est"
    utilisateurs ||--o| etudiants : "est"
    utilisateurs ||--o| techniciens : "est"
    promotions ||--o{ etudiants : "regroupe"
    promotions ||--o{ equipe : "contient"
    promotions ||--o{ espaces_pedagogiques : "suit"
    equipe ||--o{ etudiants : "réunit"
    formateurs ||--o{ espaces_pedagogiques : "anime"
    matiere ||--o{ espaces_pedagogiques : "porte sur"
    espaces_pedagogiques ||--o{ travail : "contient"
    travail ||--o{ soumission : "reçoit"
    etudiants ||--o{ soumission : "rend (individuel)"
    equipe ||--o{ soumission : "rend (collectif)"

    utilisateurs {
        int id PK
        varchar nom
        varchar prenom
        varchar email UK
        varchar password_hash "bcrypt"
        varchar telephone
        bool actif
        timestamp date_creation
        enum role "etudiant | formateur | directeur"
        bool must_change_password
    }
    directeurs {
        int id PK
        int utilisateur_id FK
        varchar bureau
    }
    formateurs {
        int id PK
        int utilisateur_id FK
        varchar specialite
    }
    etudiants {
        int id PK
        int utilisateur_id FK
        varchar matricule UK
        varchar centre
        varchar niveau
        json competences
        varchar portfolio_url
        varchar github_url
        int promotion_id FK
        int equipeId FK
    }
    techniciens {
        int id PK
        int utilisateur_id FK
        varchar specialite
    }
    promotions {
        int id PK
        varchar annee_academique "AAAA-AAAA"
        varchar filiere
        text options
        timestamp date_creation
    }
    equipe {
        int id PK
        varchar nom
        int promotionId FK
    }
    matiere {
        int id PK
        varchar nom
    }
    espaces_pedagogiques {
        int id PK
        varchar nom UK
        text description
        int formateur_id FK
        int promotion_id FK
        int matiere_id FK
        timestamp date_creation
    }
    travail {
        int id PK
        varchar titre
        text description
        enum type "INDIVIDUEL | COLLECTIF"
        date debut
        date fin
        int espaceId FK "ON DELETE CASCADE"
    }
    soumission {
        int id PK
        int travailId FK
        int etudiant_id FK "travail individuel"
        int equipe_id FK "travail collectif"
        float note
        varchar commentaire
        timestamp dateSoumission
    }
```

Le classement additionne les notes des soumissions : notes individuelles de l'étudiant + notes collectives de son équipe (les « uatmCoins »).

## Routes de l'API

Base : `http://localhost:3000`. Corps et réponses en JSON.

| Méthode | Route | Description | Corps / paramètres | Réponse |
|---|---|---|---|---|
| POST | `/auth/login` | Connexion | `{ email, password }` | `{ access_token, user }` |
| POST | `/auth/change-password` | Changer son mot de passe — **JWT requis** | `{ newPassword }` (8 car. min.) | `{ access_token, user }` |
| POST | `/directeur` | Créer un directeur | `{ nom, prenom, email, password, telephone?, bureau }` | Directeur créé |
| DELETE | `/directeur/:id` | Supprimer un directeur | — | — |
| GET | `/formateur` | Lister les formateurs | — | `Formateur[]` (avec `utilisateur`) |
| POST | `/formateur` | Créer un formateur (mot de passe généré) | `{ nom, prenom, email, telephone, specialite }` | `{ formateur, user, generatedPassword }` · 409 si email pris |
| DELETE | `/formateur/:id` | Supprimer un formateur (ses espaces sont conservés) | — | `{ message }` |
| GET | `/etudiant` | Lister les étudiants | — | `Etudiant[]` (avec `utilisateur`, `promotion`, `equipe`) |
| POST | `/etudiant` | Créer un étudiant (mot de passe généré) | `{ nom, prenom, email, telephone, matricule, centre, niveau, competences?, portfolioUrl?, githubUrl?, promotionId? }` | `{ student, user, generatedPassword }` |
| DELETE | `/etudiant/:id` | Supprimer un étudiant et ses soumissions | — | `{ message }` |
| GET | `/promotion` | Lister les promotions | — | `Promotion[]` (avec `etudiants`) |
| POST | `/promotion` | Créer une promotion | `{ anneeAcademique, filiere, options }` | Message texte |
| PUT | `/promotion/:id` | Modifier une promotion | Champs à modifier | Message texte |
| DELETE | `/promotion/:id` | Supprimer une promotion (les rattachements passent à `NULL`) | — | `{ message }` |
| POST | `/equipe` | Créer une équipe | `{ nom, promotionId }` | `Equipe` |
| GET | `/matiere` | Lister les matières | — | `Matiere[]` |
| POST | `/matiere` | Créer une matière | `{ nom }` | `Matiere` |
| GET | `/espace-pedagogique` | Lister les espaces | — | `Espace[]` (avec `promotion`, `formateur.utilisateur`, `matiere`) |
| POST | `/espace-pedagogique` | Créer un espace ; la promotion est retrouvée par filière + option + année, la matière est créée si besoin | `{ nom, matiere, description, filiere, options, anneeAcademique, formateurId? }` | `Espace` · 404 si promotion inconnue |
| GET | `/espace-pedagogique/:id/etudiants` | Étudiants de la promotion de l'espace | — | `Etudiant[]` |
| GET | `/espace-pedagogique/formateur/:utilisateurId` | Espaces d'un formateur (id **utilisateur**) | — | `Espace[]` (avec `travaux`) · 404 si aucun |
| POST | `/espace-pedagogique/assigner` | Assigner un formateur à un espace | `{ espaceId, formateurId }` | `Espace` |
| DELETE | `/espace-pedagogique/:id` | Supprimer un espace et ses travaux | — | `{ message }` |
| GET | `/espace-pedagogique/:espaceId/travaux` | Travaux d'un espace (tri par date de début) | — | `Travail[]` |
| POST | `/espace-pedagogique/:espaceId/travaux` | Créer un travail | `{ titre, description, type: INDIVIDUEL\|COLLECTIF, dateDebut, dateFin }` (dates ISO) | `Travail` |
| GET | `/ranking/individual?espaceId=` | Classement individuel d'un espace | `espaceId` | `{ id, name, uatmCoins, rank, evolution, ... }[]` |
| GET | `/ranking/team?espaceId=` | Classement des équipes d'un espace | `espaceId` | `{ id, name, uatmCoins, members, rank, ... }[]` |
| POST | `/techniciens` | Créer un technicien | `{ specialite, utilisateurId }` | `Technicien` |
| GET | `/techniciens`, `/techniciens/:id` | Lister / lire un technicien | — | `Technicien` |
| GET | `/email/test-providers` | Tester les fournisseurs d'e-mail (logs serveur) | — | `{ message }` |
| POST | `/email/test-send` | Envoyer un e-mail de test | `{ email, nom, prenom }` | `{ success, message }` |

Les contrôleurs `/utilisateur` et `/soumission` existent mais n'exposent aucune route.

## Rôles

Trois rôles sont stockés dans `utilisateurs.role` et placés dans le JWT : `directeur`, `formateur`, `etudiant`. Le rôle `technicien` a une table mais aucun écran.

| Rôle | Espace frontend | Pages |
|---|---|---|
| Directeur | `/directeur/*` | Tableau de bord · Espaces pédagogiques (création, suppression, étudiants de l'espace) · Formateurs (création, assignation à un espace, suppression) · Étudiants (création, filtres, suppression) · Promotions (CRUD) |
| Formateur | `/formateur/*` | Tableau de bord · Mes espaces pédagogiques (consultation et création de travaux) · Promotions |
| Étudiant | `/etudiant/*` | Tableau de bord (classements) · Espaces pédagogiques · Recherche · Équipes · Promotions · Profil |

Règles communes :
- un compte créé par le directeur reçoit un mot de passe généré et doit le changer à la première connexion (`mustChangePassword`, redirection vers `/change-password`) ;
- un utilisateur qui ouvre l'espace d'un autre rôle est renvoyé vers `/login`.

**Important : les droits ne sont appliqués que dans le frontend.** Côté API, seule la route `POST /auth/change-password` vérifie le JWT (`AuthGuard`). Toutes les autres routes, y compris les créations et suppressions et `POST /directeur`, sont accessibles sans authentification. Le `PasswordChangeGuard` existe mais n'est branché sur aucune route. Par ailleurs, les espaces Formateur et Étudiant réutilisent la page Promotions du directeur (avec ses actions de modification), et l'espace Étudiant réutilise la page Espaces pédagogiques du directeur.

## Points connus à corriger

Constatés à la lecture du code, non corrigés dans ce dossier :

| Sujet | Détail |
|---|---|
| Sécurité | Routes non protégées (voir *Rôles*) ; `POST /directeur` permet à n'importe qui de créer un compte directeur. |
| Suppressions | `etudiant.service`, `formateur.service` et `promotion.service` utilisent des requêtes SQL brutes avec `?` (syntaxe MySQL). PostgreSQL attend `$1` : ces suppressions échouent dès qu'il y a un rattachement à mettre à `NULL`. |
| Travaux | Le formulaire du frontend envoie `type: "devoir" \| "projet" \| …` et des dates `JJ-MM-AAAA`, alors que l'API attend `INDIVIDUEL \| COLLECTIF` et des dates ISO (validation `class-validator`). |
| Connexion | Avec un email inconnu, `/auth/login` répond 200 avec un texte au lieu d'une erreur 401. |
| Classement | `isCurrent` vaut toujours `true` ; le tableau de bord étudiant interroge toujours `espaceId=1`. |
| Configuration | `synchronize: true` en production ; origines CORS écrites en dur dans `main.ts` ; `JWT_SECRET` absent de `.env.example`. |
| Espaces formateur | `GET /espace-pedagogique/formateur/:id` répond 404 quand le formateur n'a aucun espace (le frontend affiche alors une liste vide). |

La version démo (`SETICE_No_Backend`) reproduit le comportement attendu de ces routes (dates `JJ-MM-AAAA` acceptées, 401 à la connexion, `isCurrent` réel).
