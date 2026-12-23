/**
 * BudgetContext — Contexte global de l'application Budget Tracker
 *
 * Même rôle que dans la version localStorage, mais les données viennent
 * de l'API NestJS (voir le dossier services/). Les composants, eux, sont identiques :
 * ils appellent useBudget() sans savoir d'où viennent les données.
 */

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { getAllTransactions, createTransaction, updateTransaction, deleteTransaction } from '../services/transactionsApi';
import { getBudgets, updateBudget } from '../services/budgetsApi';
import { getPreferences, updatePreferences } from '../services/preferencesApi';
import { fmt } from '../utils/formatters';

const DEFAULT_PREFERENCES = { nom: '', devise: '€', notifications: true };

const BudgetContext = createContext(null);

export function BudgetProvider({ children }) {
  // ── Données ─────────────────────────────────────────────────
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets]           = useState({});
  const [preferences, setPreferences]   = useState(DEFAULT_PREFERENCES);

  // ── Chargement et erreur du premier affichage ───────────────
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  // ── Petit message en bas de l'écran ─────────────────────────
  const [message, setMessage] = useState(null);
  const minuterie = useRef(null);
  const notifier = (texte, type = 'succes') => {
    clearTimeout(minuterie.current);
    setMessage({ texte, type });
    minuterie.current = setTimeout(() => setMessage(null), type === 'erreur' ? 6000 : 3000);
  };

  // Promise.all lance les 3 requêtes en même temps au lieu d'attendre l'une après l'autre
  const loadData = useCallback(async () => {
    try {
      const [txData, budgetsData, prefsData] = await Promise.all([
        getAllTransactions(),
        getBudgets(),
        getPreferences(),
      ]);
      setTransactions(txData);
      setBudgets(budgetsData);
      setPreferences(prefsData);
      setError(null);
    } catch (err) {
      setError(err.message || 'Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- chargement au démarrage
  useEffect(() => { loadData(); }, [loadData]);

  const reessayer = () => { setLoading(true); loadData(); };

  // ── Transactions ────────────────────────────────────────────
  // En cas d'échec, l'erreur remonte au composant qui l'affiche.
  const ajouterTransaction = async (data) => {
    const nouvelle = await createTransaction(data);
    setTransactions((prev) => [nouvelle, ...prev]);
  };

  const modifierTransaction = async (id, data) => {
    const modifiee = await updateTransaction(id, data);
    setTransactions((prev) => prev.map((t) => (t.id === id ? modifiee : t)));
  };

  const supprimerTransaction = async (id) => {
    await deleteTransaction(id);
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  // ── Budgets et préférences ──────────────────────────────────
  /**
   * L'écran change tout de suite, mais on attend 500 ms sans nouveau changement
   * avant d'appeler l'API. Sinon, glisser un curseur enverrait des dizaines de requêtes.
   * "cle" sépare les minuteries : modifier un budget n'annule pas l'envoi d'un autre.
   */
  const envois = useRef({});
  const envoyerPlusTard = (cle, envoyer) => {
    clearTimeout(envois.current[cle]);
    envois.current[cle] = setTimeout(async () => {
      try {
        await envoyer();
      } catch {
        notifier("La modification n'a pas pu être enregistrée", 'erreur');
      }
    }, 500);
  };

  const mettreAJourBudget = (categorieId, montant) => {
    setBudgets((prev) => ({ ...prev, [categorieId]: montant }));
    envoyerPlusTard(`budget-${categorieId}`, () => updateBudget(categorieId, montant));
  };

  const mettreAJourPreferences = (data) => {
    setPreferences((prev) => ({ ...prev, ...data }));
    envoyerPlusTard(`pref-${Object.keys(data)[0]}`, () => updatePreferences(data));
  };

  /** Formate un montant dans la devise choisie. */
  const formatMontant = (n) => fmt(n, preferences.devise);

  // ── Affichage ───────────────────────────────────────────────
  if (loading) {
    return (
      <div role="status" className="flex h-screen flex-col items-center justify-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-marque border-t-transparent" />
        <p className="text-sm text-slate-600">Chargement des données...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center p-4">
        <div role="alert" className="carte w-full max-w-md p-8 text-center">
          <WifiOff className="mx-auto mb-4 h-10 w-10 text-red-600" />
          <h1 className="mb-2 text-lg font-bold text-slate-800">Connexion impossible</h1>
          <p className="mb-6 text-sm text-slate-600">{error}</p>
          <button type="button" onClick={reessayer} className="btn btn-principal w-full">Réessayer</button>
        </div>
      </div>
    );
  }

  return (
    <BudgetContext.Provider
      value={{
        transactions, budgets, preferences, message,
        ajouterTransaction, modifierTransaction, supprimerTransaction,
        mettreAJourBudget, mettreAJourPreferences,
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
