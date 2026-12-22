// ─────────────────────────────────────────────────────────────────────────────
// SETICE (démo) — Données fictives
// Toutes les personnes, adresses e-mail et numéros ci-dessous sont inventés.
// ─────────────────────────────────────────────────────────────────────────────

export type Role = "directeur" | "formateur" | "etudiant";

export interface DbUtilisateur {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  password: string; // en clair : démo uniquement, jamais en production
  telephone: string;
  actif: boolean;
  dateCreation: string;
  role: Role;
  mustChangePassword: boolean;
}

export interface DbDirecteur { id: number; utilisateurId: number; bureau: string }
export interface DbFormateur { id: number; utilisateurId: number; specialite: string }
export interface DbPromotion {
  id: number;
  anneeAcademique: string;
  filiere: string;
  options: string;
  dateCreation: string;
  statut: "Active" | "Archivée";
}
export interface DbEquipe { id: number; nom: string; promotionId: number | null }
export interface DbEtudiant {
  id: number;
  utilisateurId: number;
  matricule: string;
  centre: string;
  niveau: string;
  competences: string[] | null;
  portfolioUrl: string;
  githubUrl: string;
  promotionId: number | null;
  equipeId: number | null;
}
export interface DbMatiere { id: number; nom: string }
export interface DbEspace {
  id: number;
  nom: string;
  description: string;
  formateurId: number | null;
  promotionId: number | null;
  matiereId: number | null;
  dateCreation: string;
}
export interface DbTravail {
  id: number;
  titre: string;
  description: string;
  type: string;
  debut: string;
  fin: string;
  points: number;
  espaceId: number;
}
export interface DbSoumission {
  id: number;
  travailId: number;
  etudiantId: number | null;
  equipeId: number | null;
  note: number;
  commentaire: string;
  dateSoumission: string;
}

export interface DemoDb {
  version: number;
  utilisateurs: DbUtilisateur[];
  directeurs: DbDirecteur[];
  formateurs: DbFormateur[];
  promotions: DbPromotion[];
  equipes: DbEquipe[];
  etudiants: DbEtudiant[];
  matieres: DbMatiere[];
  espaces: DbEspace[];
  travaux: DbTravail[];
  soumissions: DbSoumission[];
}

export const DB_VERSION = 1;

/** Comptes affichés sur la page de connexion (connexion en un clic). */
export const DEMO_ACCOUNTS: { role: Role; label: string; email: string; password: string }[] = [
  { role: "directeur", label: "Directeur", email: "directeur@setice.demo", password: "Demo1234!" },
  { role: "formateur", label: "Formateur", email: "formateur@setice.demo", password: "Demo1234!" },
  { role: "etudiant", label: "Étudiant", email: "etudiant@setice.demo", password: "Demo1234!" },
];

const DAY = 24 * 60 * 60 * 1000;
const iso = (offsetDays: number) => new Date(Date.now() + offsetDays * DAY).toISOString();

/** Construit un jeu de données neuf (dates relatives à aujourd'hui). */
export function buildSeed(): DemoDb {
  const now = new Date();
  // Année académique courante : à partir de septembre on bascule sur l'année suivante
  const startYear = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
  const anneeCourante = `${startYear}-${startYear + 1}`;
  const anneePrecedente = `${startYear - 1}-${startYear}`;

  const utilisateurs: DbUtilisateur[] = [];
  let uid = 1;
  const addUser = (
    prenom: string,
    nom: string,
    email: string,
    role: Role,
    telephone: string,
    opts: Partial<DbUtilisateur> = {},
  ) => {
    const u: DbUtilisateur = {
      id: uid++,
      nom,
      prenom,
      email,
      password: "Demo1234!",
      telephone,
      actif: true,
      dateCreation: iso(-120 + uid * 3),
      role,
      mustChangePassword: false,
      ...opts,
    };
    utilisateurs.push(u);
    return u;
  };

  // ── Direction ──────────────────────────────────────────────────────────────
  const uDir = addUser("Sylvie", "Hounkpatin", "directeur@setice.demo", "directeur", "+229 01 90 00 00 01");
  const directeurs: DbDirecteur[] = [{ id: 1, utilisateurId: uDir.id, bureau: "Bâtiment A – 104" }];

  // ── Formateurs ─────────────────────────────────────────────────────────────
  const uF1 = addUser("Marc", "Dossou", "formateur@setice.demo", "formateur", "+229 01 90 00 00 11");
  const uF2 = addUser("Carine", "Akplogan", "carine.akplogan@setice.demo", "formateur", "+229 01 90 00 00 12");
  const uF3 = addUser("Ibrahim", "Tossou", "ibrahim.tossou@setice.demo", "formateur", "+229 01 90 00 00 13");
  const formateurs: DbFormateur[] = [
    { id: 1, utilisateurId: uF1.id, specialite: "Web" },
    { id: 2, utilisateurId: uF2.id, specialite: "JAVA" },
    { id: 3, utilisateurId: uF3.id, specialite: "Data" },
  ];

  // ── Promotions ─────────────────────────────────────────────────────────────
  const promotions: DbPromotion[] = [
    { id: 1, anneeAcademique: anneeCourante, filiere: "Informatique", options: "Développement Web", dateCreation: iso(-110), statut: "Active" },
    { id: 2, anneeAcademique: anneeCourante, filiere: "Informatique", options: "Data Science", dateCreation: iso(-105), statut: "Active" },
    { id: 3, anneeAcademique: anneePrecedente, filiere: "Informatique", options: "Développement Web", dateCreation: iso(-470), statut: "Archivée" },
  ];

  // ── Équipes ────────────────────────────────────────────────────────────────
  const equipes: DbEquipe[] = [
    { id: 1, nom: "Les Bâtisseurs", promotionId: 1 },
    { id: 2, nom: "Pixel Force", promotionId: 1 },
    { id: 3, nom: "Code Akwaba", promotionId: 1 },
    { id: 4, nom: "Data Lions", promotionId: 2 },
  ];

  // ── Étudiants ──────────────────────────────────────────────────────────────
  const studentsRaw: [string, string, string, string, string, number, number | null, string[]][] = [
    // prenom, nom, email, centre, niveau, promotionId, equipeId, compétences
    ["Aïcha", "Bello", "etudiant@setice.demo", "Calavi", "2", 1, 1, ["React", "TypeScript", "Figma"]],
    ["Koffi", "Agbodjan", "koffi.agbodjan@setice.demo", "Calavi", "2", 1, 1, ["Node.js", "SQL"]],
    ["Mariam", "Sanni", "mariam.sanni@setice.demo", "Gbegamey", "2", 1, 1, ["HTML", "CSS", "UX"]],
    ["Jean-Baptiste", "Houngbo", "jb.houngbo@setice.demo", "Akpakpa", "2", 1, 2, ["Java", "Spring"]],
    ["Fatou", "Kpadonou", "fatou.kpadonou@setice.demo", "Calavi", "2", 1, 2, ["React", "Tailwind"]],
    ["Rodrigue", "Ahouansou", "rodrigue.ahouansou@setice.demo", "Porto-novo", "2", 1, 2, ["PHP", "Laravel"]],
    ["Grâce", "Zinsou", "grace.zinsou@setice.demo", "Agla", "2", 1, 3, ["Vue.js", "Git"]],
    ["Samuel", "Gnonlonfoun", "samuel.gnonlonfoun@setice.demo", "Gbegamey", "2", 1, 3, ["Python", "Django"]],
    ["Estelle", "Codjo", "estelle.codjo@setice.demo", "Akpakpa", "M1", 2, 4, ["Python", "Pandas", "SQL"]],
    ["Yannick", "Adjovi", "yannick.adjovi@setice.demo", "Calavi", "M1", 2, 4, ["R", "Statistiques"]],
    ["Nadège", "Fanou", "nadege.fanou@setice.demo", "Porto-novo", "M1", 2, 4, ["Power BI", "Excel"]],
    ["Ulrich", "Kiki", "ulrich.kiki@setice.demo", "Agla", "3", 3, null, ["Angular", "Firebase"]],
  ];
  const etudiants: DbEtudiant[] = studentsRaw.map(([prenom, nom, email, centre, niveau, promotionId, equipeId, competences], i) => {
    const u = addUser(prenom, nom, email, "etudiant", `+229 01 97 00 0${String(i).padStart(2, "0")}`);
    // Un étudiant inactif pour illustrer le filtre « Statut »
    if (i === 11) u.actif = false;
    return {
      id: i + 1,
      utilisateurId: u.id,
      matricule: `ETU${startYear}${String(i + 1).padStart(3, "0")}`,
      centre,
      niveau,
      competences,
      portfolioUrl: "",
      githubUrl: "",
      promotionId,
      equipeId,
    };
  });

  // ── Matières & espaces pédagogiques ───────────────────────────────────────
  const matieres: DbMatiere[] = [
    { id: 1, nom: "Informatique" },
    { id: 2, nom: "Mathématiques" },
    { id: 3, nom: "Anglais" },
  ];
  const espaces: DbEspace[] = [
    { id: 1, nom: "React avancé", description: "Hooks, état global et performances d'une application React.", formateurId: 1, promotionId: 1, matiereId: 1, dateCreation: iso(-90) },
    { id: 2, nom: "API REST NestJS", description: "Concevoir et sécuriser une API REST avec NestJS.", formateurId: 1, promotionId: 1, matiereId: 1, dateCreation: iso(-80) },
    { id: 3, nom: "Algorithmique Java", description: "Structures de données et complexité en Java.", formateurId: 2, promotionId: 1, matiereId: 1, dateCreation: iso(-75) },
    { id: 4, nom: "Statistiques appliquées", description: "Statistiques descriptives et inférentielles avec Python.", formateurId: 3, promotionId: 2, matiereId: 2, dateCreation: iso(-70) },
    { id: 5, nom: "Anglais technique", description: "Lire et rédiger de la documentation technique.", formateurId: null, promotionId: 1, matiereId: 3, dateCreation: iso(-30) },
  ];

  // ── Travaux ────────────────────────────────────────────────────────────────
  const travaux: DbTravail[] = [
    { id: 1, titre: "Todo list avec useReducer", description: "Refactoriser la todo list avec useReducer et un contexte.", type: "devoir", debut: iso(-40), fin: iso(-30), points: 100, espaceId: 1 },
    { id: 2, titre: "Dashboard responsive", description: "Construire un tableau de bord responsive en équipe.", type: "projet", debut: iso(-10), fin: iso(10), points: 200, espaceId: 1 },
    { id: 3, titre: "Quiz : cycle de vie React", description: "Quiz de 20 questions sur les effets et le rendu.", type: "quiz", debut: iso(5), fin: iso(6), points: 50, espaceId: 1 },
    { id: 4, titre: "CRUD utilisateurs", description: "Exposer un CRUD complet avec validation des DTO.", type: "exercice", debut: iso(-20), fin: iso(-12), points: 100, espaceId: 2 },
    { id: 5, titre: "Authentification JWT", description: "Ajouter une authentification JWT et des gardes par rôle.", type: "projet", debut: iso(-3), fin: iso(14), points: 150, espaceId: 2 },
    { id: 6, titre: "Tri et recherche", description: "Implémenter tri fusion et recherche dichotomique.", type: "devoir", debut: iso(-25), fin: iso(-18), points: 100, espaceId: 3 },
    { id: 7, titre: "Analyse d'un jeu de données", description: "Analyse exploratoire d'un jeu de données public.", type: "projet", debut: iso(-15), fin: iso(7), points: 200, espaceId: 4 },
  ];

  // ── Soumissions notées (alimentent le classement) ─────────────────────────
  const soumissions: DbSoumission[] = [];
  let sid = 1;
  const addSoumission = (travailId: number, note: number, etudiantId: number | null, equipeId: number | null) =>
    soumissions.push({ id: sid++, travailId, etudiantId, equipeId, note, commentaire: "", dateSoumission: iso(-15) });

  // Travaux individuels notés (promotion 1)
  const notesT1 = [92, 78, 85, 64, 88, 71, 80, 69];
  const notesT4 = [80, 90, 72, 75, 84, 60, 77, 82];
  const notesT6 = [70, 65, 88, 95, 74, 58, 81, 79];
  for (let i = 0; i < 8; i++) {
    addSoumission(1, notesT1[i], i + 1, null);
    addSoumission(4, notesT4[i], i + 1, null);
    addSoumission(6, notesT6[i], i + 1, null);
  }
  // Travaux collectifs (équipes de la promotion 1)
  addSoumission(2, 120, null, 1);
  addSoumission(2, 140, null, 2);
  addSoumission(2, 95, null, 3);
  // Promotion 2
  addSoumission(7, 150, null, 4);

  return {
    version: DB_VERSION,
    utilisateurs,
    directeurs,
    formateurs,
    promotions,
    equipes,
    etudiants,
    matieres,
    espaces,
    travaux,
    soumissions,
  };
}
