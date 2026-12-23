import { useMemo, useState } from 'react';
import { Search, Pencil, Trash2, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useBudget } from '../../context/BudgetContext';
import { CATEGORIES, getCategoryById } from '../../data/categories';
import CategoryIcon from '../ui/CategoryIcon';
import ConfirmModal from '../ui/ConfirmModal';
import { afficherDate, isInPeriod, lireDate, somme } from '../../utils/formatters';
import type { Transaction } from '../../utils/formatters';

const PAGE_SIZE = 10;

type Periode = 'mois' | 'trimestre' | 'annee' | 'tout';

const PERIODES: { label: string; value: Periode }[] = [
  { label: 'Ce mois',      value: 'mois'      },
  { label: 'Ce trimestre', value: 'trimestre' },
  { label: 'Cette année',  value: 'annee'     },
  { label: 'Tout',         value: 'tout'      },
];

const SANS_FILTRE = { recherche: '', categorie: '', type: '' };

// "Électricité" doit être trouvé en tapant "electricite"
const simplifier = (texte: string) =>
  texte.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

interface Props {
  onAjouter: () => void;
  onModifier: (t: Transaction) => void;
}

const Transactions = ({ onAjouter, onModifier }: Props) => {
  const { transactions, supprimerTransaction, formatMontant, notifier } = useBudget();

  const [filtres,  setFiltres]  = useState(SANS_FILTRE);
  const [periode,  setPeriode]  = useState<Periode>('mois');
  const [page,     setPage]     = useState(1);
  const [toDelete, setToDelete] = useState<Transaction | null>(null);

  // Tout changement de filtre ramène à la première page
  const filtrer = (changement: Partial<typeof SANS_FILTRE>) => {
    setFiltres((f) => ({ ...f, ...changement }));
    setPage(1);
  };

  const filtrees: Transaction[] = useMemo(() => {
    const recherche = simplifier(filtres.recherche.trim());
    return transactions
      .filter((t: Transaction) => isInPeriod(t.date, periode))
      .filter((t: Transaction) => !filtres.categorie || t.categorie === filtres.categorie)
      .filter((t: Transaction) => !filtres.type || t.type === filtres.type)
      .filter((t: Transaction) => simplifier(`${t.description} ${t.note ?? ''}`).includes(recherche))
      .sort((a: Transaction, b: Transaction) => lireDate(b.date).getTime() - lireDate(a.date).getTime());
  }, [transactions, periode, filtres]);

  const totalPages  = Math.max(1, Math.ceil(filtrees.length / PAGE_SIZE));
  const pageCurrent = Math.min(page, totalPages);
  const visibles    = filtrees.slice((pageCurrent - 1) * PAGE_SIZE, pageCurrent * PAGE_SIZE);
  const total       = somme(filtrees, 'revenu') - somme(filtrees, 'depense');

  const supprimer = async () => {
    try {
      await supprimerTransaction(toDelete!.id);
      notifier('Transaction supprimée');
    } catch (err) {
      notifier((err as Error).message || 'La suppression a échoué', 'erreur');
    }
  };

  return (
    <div className="page">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Transactions</h1>
        <p className="mt-0.5 text-sm text-slate-600" role="status">
          {filtrees.length} transaction{filtrees.length > 1 ? 's' : ''}
          {filtrees.length > 0 && <> · total <strong className={total >= 0 ? 'text-emerald-700' : 'text-red-600'}>{total >= 0 ? '+' : '-'}{formatMontant(Math.abs(total))}</strong></>}
        </p>
      </div>

      {/* ── Filtres ── */}
      <div className="carte mb-6 p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-[1fr_auto_auto]">
          <div className="relative col-span-2 md:col-span-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input type="search" placeholder="Rechercher" aria-label="Rechercher une transaction" className="champ pl-9"
              value={filtres.recherche} onChange={(e) => filtrer({ recherche: e.target.value })} />
          </div>
          <select aria-label="Catégorie" className="champ" value={filtres.categorie} onChange={(e) => filtrer({ categorie: e.target.value })}>
            <option value="">Catégories</option>
            {[['depense', 'Dépenses'], ['revenu', 'Revenus']].filter(([type]) => !filtres.type || filtres.type === type).map(([type, label]) => (
              <optgroup key={type} label={label}>
                {CATEGORIES.filter((c) => c.type === type).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </optgroup>
            ))}
          </select>
          {/* Changer de type vide la catégorie : elle n'existerait peut-être plus */}
          <select aria-label="Type" className="champ" value={filtres.type} onChange={(e) => filtrer({ type: e.target.value, categorie: '' })}>
            <option value="">Types</option>
            <option value="revenu">Revenus</option>
            <option value="depense">Dépenses</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Période">
          {PERIODES.map((p) => (
            <button key={p.value} type="button" aria-pressed={periode === p.value} onClick={() => { setPeriode(p.value); setPage(1); }}
              className={`rounded-full px-3.5 py-2 text-sm font-medium ${periode === p.value ? 'bg-marque text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Liste ── */}
      <div className="carte overflow-hidden">
        {visibles.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="mb-4 text-slate-600">
              {transactions.length === 0 ? "Vous n'avez pas encore de transaction." : 'Aucune transaction ne correspond à ces filtres.'}
            </p>
            {transactions.length === 0 ? (
              <button type="button" onClick={onAjouter} className="btn btn-principal"><Plus className="h-4 w-4" /> Ajouter la première</button>
            ) : (
              <button type="button" onClick={() => { filtrer(SANS_FILTRE); setPeriode('tout'); }} className="btn btn-secondaire">Afficher toutes les transactions</button>
            )}
          </div>
        ) : (
          <>
            {/* Mêmes colonnes pour l'en-tête et les lignes, sinon rien n'est aligné */}
            <div className="hidden grid-cols-[11rem_1fr_8rem_9rem_5.5rem] gap-4 border-b border-slate-100 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 lg:grid">
              <span>Catégorie</span><span>Description</span><span>Date</span><span className="text-right">Montant</span><span className="text-right">Actions</span>
            </div>

            <ul className="divide-y divide-slate-100">
              {visibles.map((t) => {
                const label = getCategoryById(t.categorie)?.label;
                return (
                  <li key={t.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 px-4 py-3 lg:grid-cols-[11rem_1fr_8rem_9rem_5.5rem] lg:gap-4 lg:px-6">
                    <div className="flex items-center gap-3">
                      <CategoryIcon categorieId={t.categorie} size="sm" />
                      <span className="hidden truncate text-sm text-slate-700 lg:block">{label}</span>
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">{t.description}</p>
                      {t.note && <p className="truncate text-xs text-slate-500">{t.note}</p>}
                      <p className="text-xs text-slate-500 lg:hidden">{label} · {afficherDate(t.date)}</p>
                    </div>

                    <span className="hidden text-sm text-slate-600 lg:block">{afficherDate(t.date)}</span>

                    <div className="text-right">
                      <p className={`text-sm font-semibold ${t.type === 'revenu' ? 'text-emerald-700' : 'text-red-600'}`}>
                        {t.type === 'revenu' ? '+' : '-'}{formatMontant(t.montant)}
                      </p>
                      {t.statut === 'en_attente' && <p className="text-xs font-medium text-amber-700">En attente</p>}
                    </div>

                    <div className="col-span-3 -mr-2 flex justify-end lg:col-span-1">
                      <button type="button" onClick={() => onModifier(t)} className="btn-icone" title="Modifier" aria-label={`Modifier ${t.description}`}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => setToDelete(t)} className="btn-icone hover:text-red-600" title="Supprimer" aria-label={`Supprimer ${t.description}`}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2 sm:px-6">
                <p className="text-sm text-slate-600">Page {pageCurrent} sur {totalPages}</p>
                <div className="flex gap-1">
                  <button type="button" onClick={() => setPage(pageCurrent - 1)} disabled={pageCurrent === 1} aria-label="Page précédente" className="btn-icone disabled:opacity-40">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button type="button" onClick={() => setPage(pageCurrent + 1)} disabled={pageCurrent === totalPages} aria-label="Page suivante" className="btn-icone disabled:opacity-40">
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {toDelete && (
        <ConfirmModal
          titre="Supprimer la transaction ?"
          texte={`« ${toDelete.description} » (${formatMontant(toDelete.montant)}) sera supprimée définitivement.`}
          onConfirm={supprimer}
          onClose={() => setToDelete(null)}
        />
      )}
    </div>
  );
};

export default Transactions;
