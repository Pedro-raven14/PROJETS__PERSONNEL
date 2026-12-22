// ─────────────────────────────────────────────────────────────────────────────
// SETICE (démo) — Persistance des données fictives dans le localStorage
// ─────────────────────────────────────────────────────────────────────────────
import { buildSeed, DB_VERSION, type DemoDb } from "./seed";

const DB_KEY = "setice_demo_db";

let cache: DemoDb | null = null;

export function loadDb(): DemoDb {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoDb;
      if (parsed.version === DB_VERSION) {
        cache = parsed;
        return parsed;
      }
    }
  } catch {
    // Données corrompues : on repart d'un jeu neuf
  }
  cache = buildSeed();
  saveDb(cache);
  return cache;
}

export function saveDb(db: DemoDb): void {
  cache = db;
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    // Quota dépassé ou stockage indisponible : les données restent en mémoire
  }
}

export function nextId(items: { id: number }[]): number {
  return items.reduce((max, it) => Math.max(max, it.id), 0) + 1;
}

/**
 * Remet les données de démo à leur état initial.
 * La session est conservée si le compte connecté existe toujours dans le jeu neuf
 * (c'est le cas des trois comptes de démo), sinon elle est fermée.
 */
export function resetDemo(): void {
  const fresh = buildSeed();
  saveDb(fresh);

  try {
    const stored = localStorage.getItem("user");
    const email = stored ? JSON.parse(stored)?.email : null;
    const stillExists = email && fresh.utilisateurs.some((u) => u.email === email && !u.mustChangePassword);
    if (!stillExists) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
  } catch {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }
}
