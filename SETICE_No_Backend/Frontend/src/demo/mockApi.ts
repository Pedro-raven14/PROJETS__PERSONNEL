// ─────────────────────────────────────────────────────────────────────────────
// SETICE (démo) — Fausse API branchée sur axios
//
// installMockApi() remplace le transport réseau d'axios : chaque appel
// axios.get/post/put/delete(`${API_URL}/...`) des pages est traité ici, à partir
// des données du localStorage. Les routes, formats de réponse et codes d'erreur
// reproduisent ceux du backend NestJS (voir SETICE_With_Backend).
// ─────────────────────────────────────────────────────────────────────────────
import axios, { AxiosError, AxiosHeaders, type AxiosResponse, type InternalAxiosRequestConfig } from "axios";
import { loadDb, nextId, saveDb } from "./store";
import { currentSession, readDemoToken, signDemoToken } from "./token";
import type {
  DbEspace,
  DbEtudiant,
  DbFormateur,
  DbPromotion,
  DbTravail,
  DbUtilisateur,
  DemoDb,
} from "./seed";

// ── Outils HTTP ─────────────────────────────────────────────────────────────

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const STATUS_TEXT: Record<number, string> = {
  200: "OK",
  201: "Created",
  400: "Bad Request",
  401: "Unauthorized",
  404: "Not Found",
  409: "Conflict",
  500: "Internal Server Error",
};

const latency = () => new Promise((r) => setTimeout(r, 250 + Math.random() * 300));

const str = (v: unknown) => (typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim());
const required = (body: Record<string, unknown>, fields: [string, string][]) => {
  const missing = fields.filter(([key]) => !str(body[key])).map(([, label]) => label);
  if (missing.length) throw new HttpError(400, `Champ(s) requis : ${missing.join(", ")}`);
};
const sameText = (a: unknown, b: unknown) => str(a).toLowerCase() === str(b).toLowerCase();

function generatePassword(): string {
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `Setice-${digits}!`;
}

/** Accepte « JJ-MM-AAAA » (formulaire des travaux) ou une date ISO. */
function parseDate(value: unknown, label: string): string {
  const s = str(value);
  const fr = /^(\d{2})-(\d{2})-(\d{4})$/.exec(s);
  const d = fr ? new Date(Number(fr[3]), Number(fr[2]) - 1, Number(fr[1])) : new Date(s);
  const valid =
    !Number.isNaN(d.getTime()) && (!fr || (d.getDate() === Number(fr[1]) && d.getMonth() === Number(fr[2]) - 1));
  if (!s || !valid) throw new HttpError(400, `${label} invalide : utilisez le format JJ-MM-AAAA`);
  return d.toISOString();
}

// ── Vues (même forme que les relations TypeORM renvoyées par le backend) ────

const userView = (u: DbUtilisateur) => {
  const { password, ...rest } = u;
  void password; // jamais renvoyé par l'API
  return rest;
};

function findUser(db: DemoDb, id: number) {
  return db.utilisateurs.find((u) => u.id === id);
}

function promotionView(p: DbPromotion | undefined | null) {
  return p ? { ...p } : null;
}

function etudiantView(db: DemoDb, e: DbEtudiant) {
  const u = findUser(db, e.utilisateurId);
  const equipe = db.equipes.find((q) => q.id === e.equipeId);
  return {
    id: e.id,
    matricule: e.matricule,
    centre: e.centre,
    niveau: e.niveau,
    competences: e.competences,
    portfolioUrl: e.portfolioUrl,
    githubUrl: e.githubUrl,
    utilisateur: u ? userView(u) : null,
    promotion: promotionView(db.promotions.find((p) => p.id === e.promotionId)),
    equipe: equipe ? { id: equipe.id, nom: equipe.nom } : null,
  };
}

function formateurView(db: DemoDb, f: DbFormateur | undefined | null) {
  if (!f) return null;
  const u = findUser(db, f.utilisateurId);
  return { id: f.id, specialite: f.specialite, utilisateur: u ? userView(u) : null };
}

function travailView(db: DemoDb, t: DbTravail) {
  const espace = db.espaces.find((e) => e.id === t.espaceId);
  return { ...t, espace: espace ? { id: espace.id, nom: espace.nom } : null };
}

function espaceView(db: DemoDb, e: DbEspace, withTravaux = false) {
  const matiere = db.matieres.find((m) => m.id === e.matiereId);
  return {
    id: e.id,
    nom: e.nom,
    description: e.description,
    dateCreation: e.dateCreation,
    promotion: promotionView(db.promotions.find((p) => p.id === e.promotionId)),
    formateur: formateurView(db, db.formateurs.find((f) => f.id === e.formateurId)),
    matiere: matiere ? { ...matiere } : null,
    ...(withTravaux
      ? { travaux: db.travaux.filter((t) => t.espaceId === e.id).map((t) => travailView(db, t)) }
      : {}),
  };
}

// ── Routes ──────────────────────────────────────────────────────────────────

interface Ctx {
  db: DemoDb;
  params: string[];
  query: URLSearchParams;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- corps JSON libre, validé route par route
  body: Record<string, any>;
  auth: unknown;
}
type Handler = (ctx: Ctx) => { status?: number; data: unknown };
type Route = [method: string, pattern: RegExp, handler: Handler];

const ok = (data: unknown) => ({ status: 200, data });
const created = (data: unknown) => ({ status: 201, data });

const routes: Route[] = [
  // ── Authentification ──────────────────────────────────────────────────────
  ["post", /^\/auth\/login$/i, ({ db, body }) => {
    const user = db.utilisateurs.find((u) => sameText(u.email, body.email));
    if (!user || user.password !== str(body.password)) {
      throw new HttpError(401, "Email ou mot de passe incorrect");
    }
    const access_token = signDemoToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      mustChangePassword: user.mustChangePassword,
    });
    return created({ access_token, user: userView(user) });
  }],

  ["post", /^\/auth\/change-password$/, ({ db, body, auth }) => {
    const session = readDemoToken(auth) ?? currentSession();
    const user = session ? findUser(db, Number(session.sub)) : undefined;
    if (!user) throw new HttpError(401, "Session expirée, reconnectez-vous");
    const newPassword = str(body.newPassword);
    if (newPassword.length < 8) throw new HttpError(400, "Le mot de passe doit contenir au moins 8 caractères");
    if (newPassword === user.password) {
      throw new HttpError(400, "Le nouveau mot de passe doit être différent de l'ancien");
    }
    user.password = newPassword;
    user.mustChangePassword = false;
    saveDb(db);
    const access_token = signDemoToken({ sub: user.id, email: user.email, role: user.role, mustChangePassword: false });
    return created({ access_token, user: userView(user) });
  }],

  // ── Étudiants ─────────────────────────────────────────────────────────────
  ["get", /^\/etudiant$/, ({ db }) => ok(db.etudiants.map((e) => etudiantView(db, e)))],

  ["post", /^\/etudiant$/, ({ db, body }) => {
    required(body, [
      ["nom", "nom"], ["prenom", "prénom"], ["email", "email"],
      ["matricule", "matricule"], ["centre", "centre"], ["niveau", "niveau"],
    ]);
    if (db.utilisateurs.some((u) => sameText(u.email, body.email))) {
      throw new HttpError(409, "Un utilisateur avec cet email existe déjà");
    }
    if (db.etudiants.some((e) => sameText(e.matricule, body.matricule))) {
      throw new HttpError(409, "Ce matricule est déjà utilisé");
    }
    const generatedPassword = generatePassword();
    const user: DbUtilisateur = {
      id: nextId(db.utilisateurs),
      nom: str(body.nom),
      prenom: str(body.prenom),
      email: str(body.email).toLowerCase(),
      password: generatedPassword,
      telephone: str(body.telephone),
      actif: true,
      dateCreation: new Date().toISOString(),
      role: "etudiant",
      mustChangePassword: true,
    };
    const promoId = Number(body.promotionId);
    const student: DbEtudiant = {
      id: nextId(db.etudiants),
      utilisateurId: user.id,
      matricule: str(body.matricule),
      centre: str(body.centre),
      niveau: str(body.niveau),
      competences: Array.isArray(body.competences) ? body.competences : null,
      portfolioUrl: str(body.portfolioUrl),
      githubUrl: str(body.githubUrl),
      promotionId: db.promotions.some((p) => p.id === promoId) ? promoId : null,
      equipeId: null,
    };
    db.utilisateurs.push(user);
    db.etudiants.push(student);
    saveDb(db);
    return created({ student: etudiantView(db, student), user: userView(user), generatedPassword });
  }],

  ["delete", /^\/etudiant\/(\d+)$/, ({ db, params }) => {
    const id = Number(params[0]);
    const student = db.etudiants.find((e) => e.id === id);
    if (!student) throw new HttpError(404, "Étudiant non trouvé");
    const user = findUser(db, student.utilisateurId);
    db.soumissions = db.soumissions.filter((s) => s.etudiantId !== id);
    db.etudiants = db.etudiants.filter((e) => e.id !== id);
    db.utilisateurs = db.utilisateurs.filter((u) => u.id !== student.utilisateurId);
    saveDb(db);
    return ok({ message: `Étudiant ${user?.prenom ?? ""} ${user?.nom ?? ""} supprimé avec succès`.replace(/\s+/g, " ") });
  }],

  // ── Formateurs ────────────────────────────────────────────────────────────
  ["get", /^\/formateur$/, ({ db }) => ok(db.formateurs.map((f) => formateurView(db, f)))],

  ["post", /^\/formateur$/, ({ db, body }) => {
    required(body, [["nom", "nom"], ["prenom", "prénom"], ["email", "email"]]);
    if (db.utilisateurs.some((u) => sameText(u.email, body.email))) {
      throw new HttpError(409, "Un utilisateur avec cet email existe déjà");
    }
    const generatedPassword = generatePassword();
    const user: DbUtilisateur = {
      id: nextId(db.utilisateurs),
      nom: str(body.nom),
      prenom: str(body.prenom),
      email: str(body.email).toLowerCase(),
      password: generatedPassword,
      telephone: str(body.telephone),
      actif: true,
      dateCreation: new Date().toISOString(),
      role: "formateur",
      mustChangePassword: true,
    };
    const formateur: DbFormateur = { id: nextId(db.formateurs), utilisateurId: user.id, specialite: str(body.specialite) || "Formateur" };
    db.utilisateurs.push(user);
    db.formateurs.push(formateur);
    saveDb(db);
    return created({ formateur: formateurView(db, formateur), user: userView(user), generatedPassword });
  }],

  ["delete", /^\/formateur\/(\d+)$/, ({ db, params }) => {
    const id = Number(params[0]);
    const formateur = db.formateurs.find((f) => f.id === id);
    if (!formateur) throw new HttpError(404, "Formateur non trouvé");
    const user = findUser(db, formateur.utilisateurId);
    db.espaces.forEach((e) => { if (e.formateurId === id) e.formateurId = null; });
    db.formateurs = db.formateurs.filter((f) => f.id !== id);
    db.utilisateurs = db.utilisateurs.filter((u) => u.id !== formateur.utilisateurId);
    saveDb(db);
    return ok({ message: `Formateur ${user?.prenom ?? ""} ${user?.nom ?? ""} supprimé avec succès`.replace(/\s+/g, " ") });
  }],

  // ── Promotions ────────────────────────────────────────────────────────────
  ["get", /^\/promotion$/, ({ db }) =>
    ok(db.promotions.map((p) => ({
      ...p,
      etudiants: db.etudiants.filter((e) => e.promotionId === p.id).map((e) => ({ id: e.id, matricule: e.matricule })),
    })))],

  ["post", /^\/promotion$/, ({ db, body }) => {
    required(body, [["anneeAcademique", "année académique"], ["filiere", "filière"]]);
    if (!/^\d{4}-\d{4}$/.test(str(body.anneeAcademique))) {
      throw new HttpError(400, "L'année académique doit être au format AAAA-AAAA (ex. 2025-2026)");
    }
    const duplicate = db.promotions.some(
      (p) => sameText(p.anneeAcademique, body.anneeAcademique) && sameText(p.filiere, body.filiere) && sameText(p.options, body.options),
    );
    if (duplicate) throw new HttpError(409, "Cette promotion existe déjà");
    const promo: DbPromotion = {
      id: nextId(db.promotions),
      anneeAcademique: str(body.anneeAcademique),
      filiere: str(body.filiere),
      options: str(body.options),
      dateCreation: new Date().toISOString(),
      statut: body.statut === "Archivée" ? "Archivée" : "Active",
    };
    db.promotions.push(promo);
    saveDb(db);
    return created(`La promotion ${promo.filiere}${promo.options ? ` – ${promo.options}` : ""} (${promo.anneeAcademique}) a bien été enregistrée`);
  }],

  ["put", /^\/promotion\/(\d+)$/, ({ db, params, body }) => {
    const promo = db.promotions.find((p) => p.id === Number(params[0]));
    if (!promo) throw new HttpError(404, "Promotion non trouvée");
    required(body, [["anneeAcademique", "année académique"], ["filiere", "filière"]]);
    if (!/^\d{4}-\d{4}$/.test(str(body.anneeAcademique))) {
      throw new HttpError(400, "L'année académique doit être au format AAAA-AAAA (ex. 2025-2026)");
    }
    promo.anneeAcademique = str(body.anneeAcademique);
    promo.filiere = str(body.filiere);
    promo.options = str(body.options);
    promo.statut = body.statut === "Archivée" ? "Archivée" : "Active";
    saveDb(db);
    return ok(`Promotion ${promo.anneeAcademique} – ${promo.filiere} mise à jour avec succès`);
  }],

  ["delete", /^\/promotion\/(\d+)$/, ({ db, params }) => {
    const id = Number(params[0]);
    const promo = db.promotions.find((p) => p.id === id);
    if (!promo) throw new HttpError(404, "Promotion non trouvée");
    db.etudiants.forEach((e) => { if (e.promotionId === id) e.promotionId = null; });
    db.equipes.forEach((q) => { if (q.promotionId === id) q.promotionId = null; });
    db.espaces.forEach((e) => { if (e.promotionId === id) e.promotionId = null; });
    db.promotions = db.promotions.filter((p) => p.id !== id);
    saveDb(db);
    return ok({ message: `Promotion ${promo.anneeAcademique} – ${promo.filiere} supprimée avec succès` });
  }],

  // ── Espaces pédagogiques ─────────────────────────────────────────────────
  ["get", /^\/espace-pedagogique$/, ({ db }) => ok(db.espaces.map((e) => espaceView(db, e)))],

  ["post", /^\/espace-pedagogique$/, ({ db, body }) => {
    required(body, [["nom", "nom"]]);
    if (db.espaces.some((e) => sameText(e.nom, body.nom))) {
      throw new HttpError(409, "Un espace pédagogique porte déjà ce nom");
    }
    let promotionId: number | null = null;
    if (str(body.filiere) || str(body.options) || str(body.anneeAcademique)) {
      const promo = db.promotions.find(
        (p) => sameText(p.filiere, body.filiere) && sameText(p.options, body.options) && sameText(p.anneeAcademique, body.anneeAcademique),
      );
      if (!promo) {
        const exemples = db.promotions.slice(0, 2).map((p) => `${p.filiere} / ${p.options} / ${p.anneeAcademique}`).join(" ; ");
        throw new HttpError(404, `Promotion introuvable. Saisissez une promotion existante (ex. ${exemples}).`);
      }
      promotionId = promo.id;
    }
    let formateurId: number | null = null;
    if (body.formateurId) {
      const f = db.formateurs.find((x) => x.id === Number(body.formateurId));
      if (!f) throw new HttpError(404, "Formateur introuvable");
      formateurId = f.id;
    }
    let matiereId: number | null = null;
    if (str(body.matiere)) {
      let matiere = db.matieres.find((m) => sameText(m.nom, body.matiere));
      if (!matiere) {
        matiere = { id: nextId(db.matieres), nom: str(body.matiere) };
        db.matieres.push(matiere);
      }
      matiereId = matiere.id;
    }
    const espace: DbEspace = {
      id: nextId(db.espaces),
      nom: str(body.nom),
      description: str(body.description),
      formateurId,
      promotionId,
      matiereId,
      dateCreation: new Date().toISOString(),
    };
    db.espaces.push(espace);
    saveDb(db);
    return created(espaceView(db, espace));
  }],

  ["get", /^\/espace-pedagogique\/(\d+)\/etudiants$/, ({ db, params }) => {
    const espace = db.espaces.find((e) => e.id === Number(params[0]));
    if (!espace || espace.promotionId == null) return ok([]);
    return ok(db.etudiants.filter((e) => e.promotionId === espace.promotionId).map((e) => etudiantView(db, e)));
  }],

  ["get", /^\/espace-pedagogique\/formateur\/(\d+)$/, ({ db, params }) => {
    const utilisateurId = Number(params[0]);
    const formateur = db.formateurs.find((f) => f.utilisateurId === utilisateurId);
    if (!formateur) return ok([]);
    const espaces = db.espaces
      .filter((e) => e.formateurId === formateur.id)
      .sort((a, b) => b.dateCreation.localeCompare(a.dateCreation))
      .map((e) => espaceView(db, e, true));
    return ok(espaces);
  }],

  ["post", /^\/espace-pedagogique\/assigner$/, ({ db, body }) => {
    const espace = db.espaces.find((e) => e.id === Number(body.espaceId));
    if (!espace) throw new HttpError(404, "Espace pédagogique introuvable");
    const formateur = db.formateurs.find((f) => f.id === Number(body.formateurId));
    if (!formateur) throw new HttpError(404, "Formateur introuvable");
    espace.formateurId = formateur.id;
    saveDb(db);
    return created(espaceView(db, espace));
  }],

  ["delete", /^\/espace-pedagogique\/(\d+)$/, ({ db, params }) => {
    const id = Number(params[0]);
    const espace = db.espaces.find((e) => e.id === id);
    if (!espace) throw new HttpError(404, "Espace pédagogique non trouvé");
    const travauxIds = new Set(db.travaux.filter((t) => t.espaceId === id).map((t) => t.id));
    db.soumissions = db.soumissions.filter((s) => !travauxIds.has(s.travailId));
    db.travaux = db.travaux.filter((t) => t.espaceId !== id);
    db.espaces = db.espaces.filter((e) => e.id !== id);
    saveDb(db);
    return ok({ message: `Espace pédagogique "${espace.nom}" supprimé avec succès` });
  }],

  // ── Travaux d'un espace ──────────────────────────────────────────────────
  ["get", /^\/espace-pedagogique\/(\d+)\/travaux$/, ({ db, params }) => {
    const espaceId = Number(params[0]);
    return ok(
      db.travaux
        .filter((t) => t.espaceId === espaceId)
        .sort((a, b) => a.debut.localeCompare(b.debut))
        .map((t) => travailView(db, t)),
    );
  }],

  ["post", /^\/espace-pedagogique\/(\d+)\/travaux$/, ({ db, params, body }) => {
    const espaceId = Number(params[0]);
    if (!db.espaces.some((e) => e.id === espaceId)) throw new HttpError(404, "Espace pédagogique introuvable");
    required(body, [["titre", "titre"], ["description", "description"], ["type", "type"]]);
    const debut = parseDate(body.dateDebut, "Date de début");
    const fin = parseDate(body.dateFin, "Date de fin");
    if (fin < debut) throw new HttpError(400, "La date de fin doit être postérieure à la date de début");
    const travail: DbTravail = {
      id: nextId(db.travaux),
      titre: str(body.titre),
      description: str(body.description),
      type: str(body.type),
      debut,
      fin,
      points: Number(body.points) > 0 ? Number(body.points) : 100,
      espaceId,
    };
    db.travaux.push(travail);
    saveDb(db);
    return created(travailView(db, travail));
  }],

  // ── Classements ──────────────────────────────────────────────────────────
  ["get", /^\/ranking\/individual$/, ({ db, query }) => {
    const espace = db.espaces.find((e) => e.id === Number(query.get("espaceId")));
    if (!espace || espace.promotionId == null) return ok([]);
    const session = currentSession();
    const rows = db.etudiants
      .filter((e) => e.promotionId === espace.promotionId)
      .map((e) => {
        const u = findUser(db, e.utilisateurId);
        const individuel = db.soumissions.filter((s) => s.etudiantId === e.id).reduce((sum, s) => sum + s.note, 0);
        const collectif = e.equipeId
          ? db.soumissions.filter((s) => s.equipeId === e.equipeId).reduce((sum, s) => sum + s.note, 0)
          : 0;
        return { e, u, uatmCoins: individuel + collectif };
      })
      .sort((a, b) => b.uatmCoins - a.uatmCoins);
    const evolutions = ["up", "stable", "down"] as const;
    return ok(rows.map(({ e, u, uatmCoins }, index) => ({
      id: e.id,
      name: u ? `${u.prenom} ${u.nom}` : e.matricule,
      uatmCoins,
      rank: index + 1,
      evolution: evolutions[e.id % 3],
      evolutionValue: e.id % 3 === 1 ? 0 : (e.id % 2) + 1,
      role: "Étudiant",
      isCurrent: !!session && e.utilisateurId === Number(session.sub),
    })));
  }],

  ["get", /^\/ranking\/team$/, ({ db, query }) => {
    const espace = db.espaces.find((e) => e.id === Number(query.get("espaceId")));
    if (!espace || espace.promotionId == null) return ok([]);
    const session = currentSession();
    const me = session ? db.etudiants.find((e) => e.utilisateurId === Number(session.sub)) : undefined;
    const evolutions = ["up", "stable", "down"] as const;
    const rows = db.equipes
      .filter((q) => q.promotionId === espace.promotionId)
      .map((q) => ({
        q,
        uatmCoins: db.soumissions.filter((s) => s.equipeId === q.id).reduce((sum, s) => sum + s.note, 0),
        members: db.etudiants.filter((e) => e.equipeId === q.id).length,
      }))
      .sort((a, b) => b.uatmCoins - a.uatmCoins);
    return ok(rows.map(({ q, uatmCoins, members }, index) => ({
      id: q.id,
      name: q.nom,
      uatmCoins,
      members,
      rank: index + 1,
      evolution: evolutions[q.id % 3],
      multiplier: 1.0,
      isCurrent: !!me && me.equipeId === q.id,
    })));
  }],
];

// ── Adaptateur axios ─────────────────────────────────────────────────────────

function toPath(url: string): { path: string; query: URLSearchParams } {
  const [rawPath, rawQuery = ""] = url.split("?");
  const path = rawPath
    .replace(/^https?:\/\/[^/]+/i, "") // origine éventuelle
    .replace(/^.*?\/api(?=\/)/, "") // préfixe API_URL (« /api »)
    .replace(/\/+$/, "");
  return { path: path || "/", query: new URLSearchParams(rawQuery) };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- corps JSON libre
function parseBody(data: unknown): Record<string, any> {
  if (!data) return {};
  if (typeof data === "string") {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data as Ctx["body"];
}

async function mockAdapter(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  await latency();

  const method = (config.method || "get").toLowerCase();
  const { path, query } = toPath(config.url || "");
  if (config.params) {
    Object.entries(config.params).forEach(([k, v]) => query.set(k, String(v)));
  }

  const respond = (status: number, data: unknown): AxiosResponse => ({
    data,
    status,
    statusText: STATUS_TEXT[status] ?? "",
    headers: new AxiosHeaders({ "content-type": "application/json" }),
    config,
    request: { demo: true },
  });

  try {
    const route = routes.find(([m, pattern]) => m === method && pattern.test(path));
    if (!route) throw new HttpError(404, `Route ${method.toUpperCase()} ${path} indisponible en mode démo`);
    const params = (route[1].exec(path) ?? []).slice(1);
    const db = loadDb();
    const result = route[2]({
      db,
      params,
      query,
      body: parseBody(config.data),
      auth: config.headers?.get?.("Authorization") ?? config.headers?.Authorization,
    });
    // Copie profonde : les pages ne doivent jamais muter la « base » par référence
    return respond(result.status ?? 200, JSON.parse(JSON.stringify(result.data ?? null)));
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500;
    const message = err instanceof Error ? err.message : "Erreur inattendue";
    const response = respond(status, { statusCode: status, message, error: STATUS_TEXT[status] });
    throw new AxiosError(message, status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST, config, response.request, response);
  }
}

let installed = false;

/** Branche la fausse API sur l'instance axios par défaut (à appeler une seule fois). */
export function installMockApi(): void {
  if (installed) return;
  installed = true;
  axios.defaults.adapter = mockAdapter;
}
