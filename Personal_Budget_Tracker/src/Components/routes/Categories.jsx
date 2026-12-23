import { Link } from 'react-router-dom';
import { useBudget } from '../../context/BudgetContext';
import { BUDGET_CATEGORIES, CATEGORIES } from '../../data/categories';
import BudgetBar from '../ui/BudgetBar';
import CategoryIcon from '../ui/CategoryIcon';
import { filterByMonth, totalParCategorie } from '../../utils/formatters';

const Categories = () => {
  const { transactions, budgets, formatMontant } = useBudget();

  const now      = new Date();
  const txMois   = filterByMonth(transactions, now.getFullYear(), now.getMonth());
  const depenses = totalParCategorie(txMois, 'depense');
  const revenus  = totalParCategorie(txMois, 'revenu');

  return (
    <div className="page">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Catégories</h1>
          <p className="mt-1 text-sm text-slate-600">
            Vos dépenses et revenus de {now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}.
          </p>
        </div>
        <Link to="/parametres" className="btn btn-secondaire">Régler mes budgets</Link>
      </div>

      <h2 className="mb-4 font-semibold text-slate-800">Dépenses</h2>
      <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BUDGET_CATEGORIES.map((cat) => {
          const depense = depenses[cat.id] ?? 0;
          const budget  = budgets[cat.id] ?? 0;
          const pct     = budget > 0 ? Math.round((depense / budget) * 100) : 0;
          return (
            <div key={cat.id} className="carte p-5">
              <div className="flex items-center gap-3">
                <CategoryIcon categorieId={cat.id} />
                <p className="flex-1 font-medium text-slate-800">{cat.label}</p>
                <p className="font-semibold text-slate-800">{formatMontant(depense)}</p>
              </div>
              {budget > 0 ? (
                <div className="mt-4">
                  <BudgetBar pct={pct} />
                  <p className="mt-2 flex justify-between text-xs text-slate-600">
                    <span>{pct} % de {formatMontant(budget)}</span>
                    <span className={depense > budget ? 'font-semibold text-red-600' : ''}>
                      {depense > budget ? `Dépassé de ${formatMontant(depense - budget)}` : `Reste ${formatMontant(budget - depense)}`}
                    </span>
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-xs text-slate-500">Pas de budget défini</p>
              )}
            </div>
          );
        })}
      </div>

      <h2 className="mb-4 font-semibold text-slate-800">Revenus</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.filter((c) => c.type === 'revenu').map((cat) => (
          <div key={cat.id} className="carte flex items-center gap-3 p-5">
            <CategoryIcon categorieId={cat.id} />
            <p className="flex-1 font-medium text-slate-800">{cat.label}</p>
            <p className={`font-semibold ${revenus[cat.id] ? 'text-emerald-700' : 'text-slate-500'}`}>{formatMontant(revenus[cat.id] ?? 0)}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Categories;
