// Configuration de l'API
// Version démo : aucun backend. Les appels axios vers `${API_URL}/...` sont
// interceptés par la fausse API (src/demo/mockApi.ts) et servis depuis le
// localStorage. Ce préfixe n'est jamais réellement contacté.
export const API_URL: string = "/api";
