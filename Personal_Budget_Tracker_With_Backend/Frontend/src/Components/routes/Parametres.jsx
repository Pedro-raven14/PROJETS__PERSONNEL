import { useState } from 'react';
import { useBudget } from '../../context/BudgetContext';
import { BUDGET_CATEGORIES } from '../../data/categories';
import CategoryIcon from '../ui/CategoryIcon';
import ConfirmModal from '../ui/ConfirmModal';
import { DEVISES, symboleDevise } from '../../utils/formatters';

const LigneBudget = ({ cat, budget, devise, onChange }) => {
  // 5 000 FCFA ne font qu'environ 8 € : le curseur s'adapte à la devise
  const [max, pas] = devise === 'CFA' ? [1000000, 5000] : [3000, 10];

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-4 sm:flex-nowrap sm:px-6">
      <CategoryIcon categorieId={cat.id} size="sm" />
      <label htmlFor={`budget-${cat.id}`} className="flex-1 text-sm font-medium text-slate-800 sm:w-28 sm:flex-none">{cat.label}</label>
      <input type="range" min="0" max={Math.max(max, budget)} step={pas} value={budget} aria-label={`Budget ${cat.label}, curseur`}
        onChange={(e) => onChange(cat.id, Number(e.target.value))} className="order-last w-full sm:order-none sm:w-auto sm:flex-1" />
      <div className="relative w-32">
        <input id={`budget-${cat.id}`} type="number" inputMode="decimal" min="0" max="99999999" placeholder="Aucun"
          value={budget || ''} onChange={(e) => onChange(cat.id, Math.min(Math.max(Number(e.target.value), 0), 99999999))}
          className="champ pr-12 text-right" />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">{symboleDevise(devise)}</span>
      </div>
    </li>
  );
};

const Parametres = () => {
  const {
    budgets, preferences, formatMontant, mettreAJourBudget, mettreAJourPreferences, notifier,
    reinitialiser, // seulement dans la version sans backend
  } = useBudget();
  const [aConfirmer, setAConfirmer] = useState(null); // null | 'demo' | 'vide'

  const total = BUDGET_CATEGORIES.reduce((s, c) => s + (budgets[c.id] ?? 0), 0);

  return (
    <div className="page">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Paramètres</h1>
        <p className="mt-1 text-sm text-slate-600">Vos changements sont enregistrés automatiquement.</p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        {/* ── Budgets ── */}
        <section className="carte lg:col-span-2">
          <div className="border-b border-slate-100 px-4 py-4 sm:px-6">
            <h2 className="font-semibold text-slate-800">Budgets mensuels</h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {total > 0 ? `Total : ${formatMontant(total)} par mois` : 'Fixez une limite par catégorie pour suivre vos dépenses.'}
            </p>
          </div>
          <ul className="divide-y divide-slate-100">
            {BUDGET_CATEGORIES.map((cat) => (
              <LigneBudget key={cat.id} cat={cat} budget={budgets[cat.id] ?? 0} devise={preferences.devise} onChange={mettreAJourBudget} />
            ))}
          </ul>
        </section>

        <div className="space-y-6">
          {/* ── Préférences ── */}
          <section className="carte space-y-5 p-6">
            <h2 className="font-semibold text-slate-800">Préférences</h2>

            <div>
              <label htmlFor="pref-nom" className="etiquette">Votre prénom</label>
              <input id="pref-nom" type="text" maxLength={100} autoComplete="given-name" className="champ"
                value={preferences.nom} onChange={(e) => mettreAJourPreferences({ nom: e.target.value })} />
            </div>

            <div>
              <label htmlFor="pref-devise" className="etiquette">Devise</label>
              <select id="pref-devise" className="champ" value={preferences.devise} onChange={(e) => mettreAJourPreferences({ devise: e.target.value })}>
                {DEVISES.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
              </select>
              <p className="mt-1 text-xs text-slate-500">Change seulement l'affichage : les montants ne sont pas convertis.</p>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p id="pref-alertes" className="text-sm font-medium text-slate-700">Alertes de budget</p>
                <p className="text-xs text-slate-500">Sur le tableau de bord, à partir de 80 % du budget</p>
              </div>
              <button type="button" role="switch" aria-checked={preferences.notifications} aria-labelledby="pref-alertes"
                onClick={() => mettreAJourPreferences({ notifications: !preferences.notifications })}
                className={`relative h-7 w-12 shrink-0 rounded-full ${preferences.notifications ? 'bg-marque' : 'bg-slate-400'}`}>
                <span className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${preferences.notifications ? 'translate-x-5' : ''}`} />
              </button>
            </div>
          </section>

          {/* ── Données ── */}
          {reinitialiser && (
            <section className="carte space-y-3 p-6">
              <h2 className="font-semibold text-slate-800">Données</h2>
              <p className="text-sm text-slate-600">Tout est gardé dans ce navigateur, rien n'est envoyé sur Internet.</p>
              <button type="button" onClick={() => setAConfirmer('demo')} className="btn btn-secondaire w-full">Charger l'exemple</button>
              <button type="button" onClick={() => setAConfirmer('vide')} className="btn w-full text-red-600 hover:bg-red-50">Tout effacer</button>
            </section>
          )}
        </div>
      </div>

      {aConfirmer && (
        <ConfirmModal
          titre={aConfirmer === 'demo' ? "Charger l'exemple ?" : 'Tout effacer ?'}
          texte="Vos transactions et vos budgets actuels seront perdus définitivement."
          action={aConfirmer === 'demo' ? 'Remplacer mes données' : 'Tout effacer'}
          onConfirm={() => { reinitialiser(aConfirmer); notifier(aConfirmer === 'demo' ? 'Exemple chargé' : 'Données effacées'); }}
          onClose={() => setAConfirmer(null)}
        />
      )}
    </div>
  );
};

export default Parametres;
