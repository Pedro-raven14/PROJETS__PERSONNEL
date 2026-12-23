import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { ecrireDate, fmt } from '../utils/formatters';

// ──────────────────────────────────────────────────────────────
// Données d'exemple, pour avoir quelque chose à l'écran
// Les dates sont calculées à partir d'aujourd'hui : l'exemple reste toujours à jour.
// ──────────────────────────────────────────────────────────────
// [il y a combien de mois, jour, type, catégorie, description, montant]
const MODELE = [
  [0,  1, 'revenu',  'salaire',      'Salaire',             2850],
  [0,  3, 'depense', 'logement',     'Loyer appartement',   850],
  [0,  5, 'depense', 'alimentation', 'Courses du mois',     142.5],
  [0,  6, 'depense', 'transport',    'Abonnement métro',    75],
  [0,  8, 'depense', 'loisirs',      'Cinéma + restaurant', 48],
  [0, 10, 'depense', 'factures',     'Facture électricité', 68.2],
  [0, 12, 'depense', 'shopping',     'Vêtements',           119.99],
  [0, 14, 'depense', 'alimentation', 'Restaurant midi',     22.5],
  [0, 15, 'depense', 'sante',        'Pharmacie',           34.1],
  [1,  1, 'revenu',  'salaire',      'Salaire',             2850],
  [1,  3, 'depense', 'logement',     'Loyer appartement',   850],
  [1,  6, 'depense', 'alimentation', 'Courses du mois',     160],
  [1,  7, 'depense', 'transport',    'Abonnement métro',    75],
  [1, 10, 'depense', 'loisirs',      'Sortie entre amis',   60],
  [2,  1, 'revenu',  'salaire',      'Salaire',             2850],
  [2,  3, 'depense', 'logement',     'Loyer appartement',   850],
  [2,  7, 'depense', 'alimentation', 'Courses du mois',     135],
  [3,  1, 'revenu',  'salaire',      'Salaire + prime',     3200],
  [3,  3, 'depense', 'logement',     'Loyer appartement',   850],
  [3, 20, 'depense', 'shopping',     'Cadeaux',             280],
  [4,  1, 'revenu',  'salaire',      'Salaire',             2850],
  [4,  3, 'depense', 'logement',     'Loyer appartement',   850],
  [5,  1, 'revenu',  'salaire',      'Salaire',             2850],
  [5,  3, 'depense', 'logement',     'Loyer appartement',   850],
];

function creerExemple() {
  const auj = new Date();
  return MODELE.map(([moisAvant, jour, type, categorie, description, montant], i) => {
    // En début de mois, on évite les dates dans le futur
    const jourReel = moisAvant === 0 ? Math.min(jour, auj.getDate()) : jour;
    return {
      id: `exemple-${i + 1}`, type, categorie, description, montant,
      date: ecrireDate(new Date(auj.getFullYear(), auj.getMonth() - moisAvant, jourReel)),
      note: '',
      statut: description === 'Cinéma + restaurant' ? 'en_attente' : 'paye',
    };
  });
}

const EXEMPLE_TRANSACTIONS = creerExemple();
const EXEMPLE_BUDGETS = { logement: 1100, alimentation: 200, transport: 100, shopping: 100, loisirs: 80, factures: 120 };

const DEFAULT_PREFERENCES = { nom: '', devise: '€', notifications: true };

// ──────────────────────────────────────────────────────────────
// Helpers localStorage
// ──────────────────────────────────────────────────────────────
const LS_KEYS = {
  TRANSACTIONS: 'bt_transactions',
  BUDGETS:      'bt_budgets',
  PREFS:        'bt_preferences',
};

function loadFromLS(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function saveToLS(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch { /* stockage plein ou bloqué */ }
}

// L'ancienne version enregistrait son exemple (daté de mars 2026) dès l'ouverture.
// Si personne n'y a touché, on l'enlève pour laisser place au nouvel exemple.
function retirerAncienExemple() {
  const tx = loadFromLS(LS_KEYS.TRANSACTIONS, null);
  if (!Array.isArray(tx) || tx.length !== 25) return;
  const total = tx.reduce((s, t) => s + t.montant, 0);
  const intact = tx.every((t, i) => t.id === String(i + 1)) && tx[0].date === '2026-03-01' && Math.abs(total - 23825.29) < 0.01;
  if (!intact) return;

  localStorage.removeItem(LS_KEYS.TRANSACTIONS);
  const budgets = loadFromLS(LS_KEYS.BUDGETS, {});
  if (Object.values(budgets).every((b) => b === 0)) localStorage.removeItem(LS_KEYS.BUDGETS);
}
retirerAncienExemple();

// ──────────────────────────────────────────────────────────────
// Context
// ──────────────────────────────────────────────────────────────
const BudgetContext = createContext(null);

export function BudgetProvider({ children }) {
  const [transactions, setTransactions] = useState(() => loadFromLS(LS_KEYS.TRANSACTIONS, EXEMPLE_TRANSACTIONS));
  const [budgets, setBudgets]           = useState(() => loadFromLS(LS_KEYS.BUDGETS, EXEMPLE_BUDGETS));
  const [preferences, setPreferences]   = useState(() => ({ ...DEFAULT_PREFERENCES, ...loadFromLS(LS_KEYS.PREFS, {}) }));

  // Sauvegarde automatique (l'exemple n'est enregistré que si on le modifie)
  useEffect(() => { if (transactions !== EXEMPLE_TRANSACTIONS) saveToLS(LS_KEYS.TRANSACTIONS, transactions); }, [transactions]);
  useEffect(() => { if (budgets !== EXEMPLE_BUDGETS) saveToLS(LS_KEYS.BUDGETS, budgets); }, [budgets]);
  useEffect(() => saveToLS(LS_KEYS.PREFS, preferences), [preferences]);

  // ── Petit message en bas de l'écran ──
  const [message, setMessage] = useState(null);
  const minuterie = useRef(null);
  const notifier = (texte, type = 'succes') => {
    clearTimeout(minuterie.current);
    setMessage({ texte, type });
    minuterie.current = setTimeout(() => setMessage(null), 3000);
  };

  // ── Transactions ──
  const ajouterTransaction = (data) =>
    setTransactions((prev) => [{ ...data, id: crypto.randomUUID() }, ...prev]);

  const modifierTransaction = (id, data) =>
    setTransactions((prev) => prev.map((t) => (t.id === id ? { ...t, ...data } : t)));

  const supprimerTransaction = (id) =>
    setTransactions((prev) => prev.filter((t) => t.id !== id));

  // ── Budgets et préférences ──
  const mettreAJourBudget = (categorieId, montant) =>
    setBudgets((prev) => ({ ...prev, [categorieId]: montant }));

  const mettreAJourPreferences = (data) =>
    setPreferences((prev) => ({ ...prev, ...data }));

  /** 'demo' : remet l'exemple · 'vide' : repart de zéro */
  const reinitialiser = (choix) => {
    localStorage.removeItem(LS_KEYS.TRANSACTIONS);
    localStorage.removeItem(LS_KEYS.BUDGETS);
    setTransactions(choix === 'demo' ? EXEMPLE_TRANSACTIONS : []);
    setBudgets(choix === 'demo' ? EXEMPLE_BUDGETS : {});
  };

  /** Formate un montant dans la devise choisie. */
  const formatMontant = (n) => fmt(n, preferences.devise);

  return (
    <BudgetContext.Provider
      value={{
        transactions, budgets, preferences, message,
        ajouterTransaction, modifierTransaction, supprimerTransaction,
        mettreAJourBudget, mettreAJourPreferences, reinitialiser,
        formatMontant, notifier,
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useBudget() {
  const ctx = useContext(BudgetContext);
  if (!ctx) throw new Error('useBudget doit être utilisé dans BudgetProvider');
  return ctx;
}
