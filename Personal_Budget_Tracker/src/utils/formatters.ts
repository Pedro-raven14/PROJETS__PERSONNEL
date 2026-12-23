// ─────────────────────────────────────────────────────────────────────────────
// Utilitaires centralisés : formatage monétaire + helpers de date
// ─────────────────────────────────────────────────────────────────────────────

// Mapping devise symbol → code ISO 4217 (pour Intl.NumberFormat)
const DEVISE_TO_CURRENCY: Record<string, string> = {
  '€':   'EUR',
  '$':   'USD',
  '£':   'GBP',
  'CHF': 'CHF',
  'CFA': 'XOF',
};

// Liste affichée dans les paramètres
export const DEVISES = [
  { id: '€',   label: '€ Euro',             symbole: '€'     },
  { id: '$',   label: '$ Dollar',           symbole: '$'     },
  { id: '£',   label: '£ Livre sterling',   symbole: '£'     },
  { id: 'CHF', label: 'CHF Franc suisse',   symbole: 'CHF'   },
  { id: 'CFA', label: 'FCFA Franc CFA',     symbole: 'FCFA'  },
];

export const symboleDevise = (devise: string): string =>
  DEVISES.find((d) => d.id === devise)?.symbole ?? '€';

/**
 * Formate un nombre en devise locale.
 * @param n       - Valeur numérique à formater
 * @param devise  - Symbole de devise stocké dans les préférences ('€', '$', '£', 'CHF', 'CFA')
 *                  Par défaut '€' (EUR).
 */
export function fmt(n: number, devise = '€'): string {
  const currency = DEVISE_TO_CURRENCY[devise] ?? 'EUR';
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(n);
}

// ─────────────────────────────────────────────────────────────────────────────
// Types partagés
// ─────────────────────────────────────────────────────────────────────────────

export type TransactionType = 'revenu' | 'depense';
export type TransactionStatut = 'paye' | 'en_attente';

export interface Transaction {
  id:          string;
  type:        TransactionType;
  categorie:   string;
  description: string;
  montant:     number;
  date:        string;       // ISO date string 'YYYY-MM-DD'
  note:        string;
  statut:      TransactionStatut;
}

export interface Preferences {
  nom:           string;
  devise:        string;
  notifications: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers de date
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Transforme 'YYYY-MM-DD' en date locale.
 * new Date('2026-03-01') serait lu en heure UTC : dans certains pays,
 * la transaction basculerait au jour (et au mois) précédent.
 */
export function lireDate(dateStr: string): Date {
  const [annee, mois, jour] = dateStr.slice(0, 10).split('-').map(Number);
  return new Date(annee, mois - 1, jour);
}

/** L'inverse : une date locale → 'YYYY-MM-DD' */
export function ecrireDate(d: Date): string {
  const deux = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
}

export const afficherDate = (dateStr: string): string =>
  lireDate(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

/** Montant court pour les axes des graphiques : 2850 → "2,9 k" */
export const fmtCourt = (n: number): string =>
  new Intl.NumberFormat('fr-FR', { notation: 'compact' }).format(n);

/** Additionne les montants d'un type donné. */
export const somme = (transactions: Transaction[], type: TransactionType): number =>
  transactions.filter((t) => t.type === type).reduce((s, t) => s + t.montant, 0);

/** { alimentation: 142.5, logement: 850, ... } pour un type donné. */
export function totalParCategorie(transactions: Transaction[], type: TransactionType): Record<string, number> {
  const totaux: Record<string, number> = {};
  transactions
    .filter((t) => t.type === type)
    .forEach((t) => { totaux[t.categorie] = (totaux[t.categorie] ?? 0) + t.montant; });
  return totaux;
}

export const MOIS_FR = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'] as const;

/**
 * Filtre les transactions appartenant à un mois/année donné.
 */
export function filterByMonth(
  transactions: Transaction[],
  annee: number,
  mois: number,
): Transaction[] {
  return transactions.filter((t) => {
    const d = lireDate(t.date);
    return d.getFullYear() === annee && d.getMonth() === mois;
  });
}

/**
 * Calcule le mois/année précédent.
 */
export function prevMonth(annee: number, mois: number): { annee: number; mois: number } {
  if (mois === 0) return { annee: annee - 1, mois: 11 };
  return { annee, mois: mois - 1 };
}

/**
 * Retourne les données (revenus + dépenses) pour chacun des N derniers mois
 * à partir du mois courant (inclus). Utile pour les graphiques en courbes.
 */
export function buildMonthlyData(
  transactions: Transaction[],
  anneeActu: number,
  moisActu: number,
  nbMois = 6,
): Array<{ mois: string; Revenus: number; Dépenses: number }> {
  return Array.from({ length: nbMois }, (_, i) => {
    const offset = nbMois - 1 - i;
    let m = moisActu - offset;
    let y = anneeActu;
    if (m < 0) { m += 12; y -= 1; }
    const mTx = filterByMonth(transactions, y, m);
    return { mois: MOIS_FR[m], Revenus: somme(mTx, 'revenu'), Dépenses: somme(mTx, 'depense') };
  });
}

/**
 * Retourne les 12 mois d'une année (pour les graphiques en barres).
 */
export function buildYearlyData(
  transactions: Transaction[],
  annee: number,
): Array<{ mois: string; Revenus: number; Dépenses: number }> {
  return Array.from({ length: 12 }, (_, m) => {
    const mTx = filterByMonth(transactions, annee, m);
    return {
      mois:      MOIS_FR[m],
      Revenus:   somme(mTx, 'revenu'),
      Dépenses:  somme(mTx, 'depense'),
    };
  });
}

/**
 * Vérifie si une date ISO appartient à une période nommée.
 */
export function isInPeriod(dateStr: string, periode: 'mois' | 'trimestre' | 'annee' | 'tout'): boolean {
  const d   = lireDate(dateStr);
  const now = new Date();
  const y   = now.getFullYear();
  const m   = now.getMonth();
  if (periode === 'mois')      return d.getFullYear() === y && d.getMonth() === m;
  if (periode === 'trimestre') {
    const q  = Math.floor(m / 3);
    const dq = Math.floor(d.getMonth() / 3);
    return d.getFullYear() === y && dq === q;
  }
  if (periode === 'annee') return d.getFullYear() === y;
  return true;
}
