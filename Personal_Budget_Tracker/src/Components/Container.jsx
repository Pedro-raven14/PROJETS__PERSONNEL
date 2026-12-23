import { useCallback, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useBudget } from '../context/BudgetContext';
import Header from './layouts/Header';
import Dashboard    from './routes/Dashboard';
import Transactions from './routes/Transactions';
import Categories   from './routes/Categories';
import Statistiques from './routes/Statistiques';
import Parametres   from './routes/Parametres';
import TransactionModal from './ui/TransactionModal';

const Container = () => {
  const { message } = useBudget();

  // Un seul formulaire pour toute l'application : null = fermé
  const [formulaire, setFormulaire] = useState(null); // { transaction: null | {...} }
  const ajouter  = () => setFormulaire({ transaction: null });
  const modifier = (transaction) => setFormulaire({ transaction });
  const fermer   = useCallback(() => setFormulaire(null), []);

  return (
    <>
      <Header onAjouter={ajouter} />
      <main>
        <Routes>
          <Route path="/dashboard"    element={<Dashboard onAjouter={ajouter} />} />
          <Route path="/transactions" element={<Transactions onAjouter={ajouter} onModifier={modifier} />} />
          <Route path="/categories"   element={<Categories />}   />
          <Route path="/statistiques" element={<Statistiques />} />
          <Route path="/parametres"   element={<Parametres />}   />
          <Route path="*"             element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>

      {formulaire && <TransactionModal transaction={formulaire.transaction} onClose={fermer} />}

      {/* Petit message de confirmation en bas de l'écran */}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-center">
        {message && (
          <p className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${message.type === 'erreur' ? 'bg-red-600' : 'bg-slate-800'}`}>
            {message.type === 'erreur' ? <AlertCircle className="h-4 w-4 shrink-0" /> : <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
            {message.texte}
          </p>
        )}
      </div>
    </>
  );
};

export default Container;
