import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts';
import { useBudget } from '../../context/BudgetContext';
import { getCategoryById } from '../../data/categories';
import CategoryIcon from '../ui/CategoryIcon';
import ChartTooltip from '../ui/ChartTooltip';
import { buildYearlyData, fmtCourt, lireDate, somme, totalParCategorie } from '../../utils/formatters';

// Nombre de mois dans chaque type de période
const DUREES = { mois: 1, trimestre: 3, annee: 12 };

const Statistiques = () => {
  const { transactions, formatMontant } = useBudget();
  const [mode,  setMode]  = useState('mois');
  const [debut, setDebut] = useState(() => new Date()); // une date dans la période affichée

  // ── Période affichée ──────────────────────────────────────
  const annee       = debut.getFullYear();
  const duree       = DUREES[mode];
  const premierMois = Math.floor(debut.getMonth() / duree) * duree;

  const titre = mode === 'mois' ? debut.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
    : mode === 'trimestre' ? `${premierMois / 3 + 1}${premierMois === 0 ? 'er' : 'e'} trimestre ${annee}`
    : `Année ${annee}`;

  const decaler = (sens) => setDebut(new Date(annee, premierMois + sens * duree, 1));

  const txPeriode = transactions.filter((t) => {
    const d = lireDate(t.date);
    return d.getFullYear() === annee && d.getMonth() >= premierMois && d.getMonth() < premierMois + duree;
  });

  // ── Calculs ───────────────────────────────────────────────
  const revenus  = somme(txPeriode, 'revenu');
  const depenses = somme(txPeriode, 'depense');
  const solde    = revenus - depenses;

  const categories = Object.entries(totalParCategorie(txPeriode, 'depense'))
    .map(([id, montant]) => ({
      id, montant,
      label:   getCategoryById(id)?.label ?? id,
      couleur: getCategoryById(id)?.color,
      pct:     Math.round((montant / depenses) * 100),
    }))
    .sort((a, b) => b.montant - a.montant);

  return (
    <div className="page">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Statistiques</h1>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-200/70 p-1" role="group" aria-label="Type de période">
            {[['mois', 'Mois'], ['trimestre', 'Trimestre'], ['annee', 'Année']].map(([id, label]) => (
              <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${mode === id ? 'bg-white text-marque-fonce shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}>
                {label}
              </button>
            ))}
          </div>
          <div className="carte flex items-center justify-between">
            <button type="button" onClick={() => decaler(-1)} aria-label="Période précédente" className="btn-icone"><ChevronLeft className="h-5 w-5" /></button>
            <span className="w-40 text-center text-sm font-semibold text-slate-800 first-letter:uppercase" role="status">{titre}</span>
            <button type="button" onClick={() => decaler(1)} aria-label="Période suivante" className="btn-icone"><ChevronRight className="h-5 w-5" /></button>
          </div>
        </div>
      </div>

      {/* ── Totaux ── */}
      <dl className="carte mb-6 grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {[
          ['Revenus', formatMontant(revenus), 'text-emerald-700'],
          ['Dépenses', formatMontant(depenses), 'text-red-600'],
          ['Solde', formatMontant(solde), solde < 0 ? 'text-red-600' : 'text-slate-800'],
        ].map(([label, valeur, couleur]) => (
          <div key={label} className="flex items-baseline justify-between gap-3 px-6 py-4 sm:block">
            <dt className="text-sm text-slate-600">{label}</dt>
            <dd className={`text-xl font-bold ${couleur}`}>{valeur}</dd>
          </div>
        ))}
      </dl>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* ── Répartition ── */}
        <div className="carte p-6">
          <h2 className="mb-4 font-semibold text-slate-800">Répartition des dépenses</h2>
          {categories.length === 0 ? (
            <p className="flex h-64 items-center justify-center text-sm text-slate-500">Aucune dépense sur cette période</p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie isAnimationActive={false} data={categories} dataKey="montant" nameKey="label" innerRadius={60} outerRadius={100} paddingAngle={2}>
                    {categories.map((c) => <Cell key={c.id} fill={c.couleur} />)}
                  </Pie>
                  <Tooltip content={<ChartTooltip formatMontant={formatMontant} />} />
                </PieChart>
              </ResponsiveContainer>
              <ul className="mt-4 space-y-4">
                {categories.map((c) => (
                  <li key={c.id} className="flex items-center gap-3">
                    <CategoryIcon categorieId={c.id} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="mb-1 flex justify-between gap-2 text-sm">
                        <span className="text-slate-700">{c.label}</span>
                        <span className="font-medium text-slate-800">{formatMontant(c.montant)} · {c.pct} %</span>
                      </p>
                      <div className="h-2 rounded-full bg-slate-100">
                        <div className="h-2 rounded-full" style={{ width: `${c.pct}%`, backgroundColor: c.couleur }} />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* ── Année complète ── */}
        <div className="carte self-start p-6">
          <h2 className="font-semibold text-slate-800">Évolution sur l'année {annee}</h2>
          <p className="mb-4 text-xs text-slate-500">Revenus et dépenses de chaque mois</p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={buildYearlyData(transactions, annee)} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="mois" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis width={48} tickFormatter={fmtCourt} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: '#f1f5f9' }} content={<ChartTooltip formatMontant={formatMontant} />} />
              <Legend wrapperStyle={{ fontSize: 13 }} />
              <Bar isAnimationActive={false} dataKey="Revenus"  fill="#10B981" radius={[4, 4, 0, 0]} />
              <Bar isAnimationActive={false} dataKey="Dépenses" fill="#EF4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Statistiques;
