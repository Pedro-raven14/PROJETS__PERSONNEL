// Toutes les fonctions qui découpent et comptent le texte sont ici.

const VITESSE_LECTURE = 200; // mots par minute, vitesse moyenne d'un adulte
const MAX_MOTS_AFFICHES = 10;

// Petits mots français qu'on ne compte pas dans les mots les plus utilisés
const MOTS_VIDES = new Set([
  "le", "la", "les", "de", "du", "des", "un", "une", "et", "en",
  "à", "au", "aux", "ce", "cet", "cette", "ces", "il", "elle",
  "ils", "elles", "je", "tu", "nous", "vous", "on", "que", "qui",
  "quoi", "dont", "où", "se", "sa", "son", "ses", "mon", "ma",
  "mes", "ton", "ta", "tes", "leur", "leurs", "ne", "pas", "qu",
  "plus", "par", "sur", "sous", "dans", "avec", "pour", "est",
  "sont", "être", "avoir", "fait", "tout", "mais", "ou", "si",
  "car", "or", "ni", "très", "bien", "aussi", "comme",
  "ai", "as", "avons", "avez", "ont", "suis", "es", "été", "lui",
]);

// Un mot = une suite de lettres (accents compris) ou de chiffres.
// Une apostrophe ou un trait d'union entre deux lettres ne coupe pas le mot :
// "J'ai", "aujourd'hui" et "peut-être" comptent chacun pour un seul mot, comme dans Word.
// Pareil pour un point ou une virgule entre deux chiffres : "3.5" et "12,99" sont un seul nombre.
export const trouverMots = (texte) =>
  texte.match(/[\p{L}\p{M}\p{N}]+(?:(?:['’-]|(?<=\p{N})[.,](?=\p{N}))[\p{L}\p{M}\p{N}]+)*/gu) || [];

// Pour les mots les plus utilisés, on enlève le petit mot collé devant l'apostrophe :
// "l'oiseau" devient "oiseau", "qu'hier" devient "hier", mais "aujourd'hui" ne change pas.
const ELISIONS = /^(?:l|j|d|c|m|t|s|n|qu|jusqu|lorsqu|puisqu)['’]/;

const motSansElision = (mot) => mot.replace(ELISIONS, "");

const contientUnMot = (morceau) => trouverMots(morceau).length > 0;

export const calculerTempsLecture = (nombreMots) => {
  const total = Math.ceil((nombreMots / VITESSE_LECTURE) * 60);
  const minutes = Math.floor(total / 60);
  const secondes = total % 60;

  if (minutes === 0) return `${secondes} s`;
  if (secondes === 0) return `${minutes} min`;
  return `${minutes} min ${secondes} s`;
};

export const compter = (texte) => {
  const mots = trouverMots(texte).length;

  return {
    mots,
    caracteres: texte.length,
    caracteresSansEspaces: texte.replace(/\s/g, "").length,
    // Une phrase finit par . ! ? … ou un retour à la ligne.
    // Le point de "3.5" ne compte pas, car il n'est pas suivi d'un espace.
    phrases: texte.split(/[.!?…]+(?=[\s"»)]|$)|\n+/).filter(contientUnMot).length,
    // Un paragraphe est séparé du suivant par une ligne vide
    paragraphes: texte.split(/\n\s*\n/).filter(contientUnMot).length,
    tempsLecture: calculerTempsLecture(mots),
  };
};

export const trouverMotsFrequents = (texte) => {
  const mots = trouverMots(texte.toLowerCase())
    .map(motSansElision)
    .filter((mot) => mot.length > 1 && !MOTS_VIDES.has(mot));

  const frequences = new Map();
  mots.forEach((mot) => {
    frequences.set(mot, (frequences.get(mot) || 0) + 1);
  });

  // Du plus fréquent au moins fréquent, puis par ordre alphabétique
  return [...frequences]
    .sort(([a, nombreA], [b, nombreB]) => nombreB - nombreA || a.localeCompare(b))
    .slice(0, MAX_MOTS_AFFICHES)
    .map(([mot, nombre]) => ({
      mot,
      nombre,
      pourcentage: ((nombre / mots.length) * 100).toFixed(1).replace(".", ","),
    }));
};
