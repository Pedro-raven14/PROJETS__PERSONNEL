// ─────────────────────────────────────────────────────────────────────────────
// SETICE (démo) — Faux jeton au format JWT
// Même charge utile que le backend ({ sub, email, role, mustChangePassword }),
// pour que jwt-decode, Container et la Navbar fonctionnent sans modification.
// La signature est factice : ce jeton n'a aucune valeur hors de la démo.
// ─────────────────────────────────────────────────────────────────────────────

export interface DemoTokenPayload {
  sub: number;
  email: string;
  role: string;
  mustChangePassword: boolean;
  iat?: number;
  exp?: number;
}

const base64Url = (input: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(input)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

const fromBase64Url = (input: string) => {
  const b64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  return new TextDecoder().decode(Uint8Array.from(atob(padded), (c) => c.charCodeAt(0)));
};

export function signDemoToken(payload: Omit<DemoTokenPayload, "iat" | "exp">): string {
  const iat = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "none", typ: "JWT" }));
  const body = base64Url(JSON.stringify({ ...payload, iat, exp: iat + 7 * 24 * 3600 }));
  return `${header}.${body}.demo-signature`;
}

export function readDemoToken(authHeader: unknown): DemoTokenPayload | null {
  if (typeof authHeader !== "string") return null;
  const token = authHeader.replace(/^Bearer\s+/i, "");
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    return JSON.parse(fromBase64Url(parts[1])) as DemoTokenPayload;
  } catch {
    return null;
  }
}

/** Jeton de la session en cours (lu dans le localStorage). */
export function currentSession(): DemoTokenPayload | null {
  return readDemoToken(localStorage.getItem("token"));
}
