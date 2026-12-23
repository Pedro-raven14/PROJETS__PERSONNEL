import { Link } from 'react-router-dom';
import {
  ArrowUpRight, ArrowDownRight, Wallet, PiggyBank, TrendingUp, TrendingDown, ArrowRight, AlertTriangle, Plus,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { useBudget } from '../../context/BudgetContext';
import { BUDGET_CATEGORIES, getCategoryById } from '../../data/categories';
import CategoryIcon from '../ui/CategoryIcon';
import ChartTooltip from '../ui/ChartTooltip';
import {
  afficherDate, buildMonthlyData, filterByMonth, fmtCourt, lireDate, prevMonth, somme, totalParCategorie,
} from '../../utils/formatters';

const OBJECTIF_EPARGNE = 50; // en % des revenus

const Dashboard = ({ onAjouter }) => {
  const { transactions, budgets, preferences, formatMontant } = useBudget();

  const now   = new Date();
  const annee = now.getFullYear();
  const mois  = now.getMonth();

  // ── Chiffres du mois ──────────────────────────────────────
  const txMois   = filterByMonth(transactions, annee, mois);
  const revenus  = somme(txMois, 'revenu');
  const depenses = somme(txMois, 'depense');
  const solde    = revenus - depenses;
  const tauxEpargne = revenus > 0 ? Math.max(0, Math.round((solde / revenus) * 100)) : 0;

  const nbRevenus  = txMois.filter((t) => t.type === 'revenu').length;
  const nbDepenses = txMois.length - nbRevenus;

  // ── Comparaison avec le mois dernier ──────────────────────
  const prec       = prevMonth(annee, mois);
  const txPrec     = filterByMonth(transactions, prec.annee, prec.mois);
  const difference = solde - (somme(txPrec, 'revenu') - somme(txPrec, 'depense'));

  // ── Graphiques ────────────────────────────────────────────
  const courbes = buildMonthlyData(transactions, annee, mois, 6);

  const depensesParCat = totalParCategorie(txMois, 'depense');
  const donut = Object.entries(depensesParCat)
    .map(([id, montant]) => ({ id, montant, label: getCategoryById(id)?.label ?? id, couleur: getCategoryById(id)?.color }))
    .sort((a, b) => b.montant - a.montant);

  // ── Budgets bientôt atteints ou dépassés ──────────────────
  const alertes = preferences.notifications
    ? BUDGET_CATEGORIES
        .map((c) => ({ ...c, depense: depensesParCat[c.id] ?? 0, budget: budgets[c.id] ?? 0 }))
        .filter((c) => c.budget > 0 && c.depense >= c.budget * 0.8)
    : [];

  const recentes = [...transactions].sort((a, b) => lireDate(b.date) - lireDate(a.date)).slice(0, 5);

  return (
    <div className="page">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800 wrap-anywhere">Bonjour{preferences.nom.trim() && `, ${preferences.nom}`}</h1>
        <p className="mt-1 text-slate-600">
          Voici l'état de vos finances en {now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}.
        </p>
      </div>

      {/* ── Alertes de budget ── */}
      {alertes.length > 0 && (
        <div className="mb-6 flex gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
          <div className="flex-1">
            <ul className="space-y-1">
              {alertes.map((c) => (
                <li key={c.id}>
                  <strong>{c.label}</strong> : {c.depense > c.budget
                    ? `budget dépassé de ${formatMontant(c.depense - c.budget)}`
                    : `il reste ${formatMontant(c.budget - c.depense)} sur ${formatMontant(c.budget)}`}
                </li>
              ))}
            </ul>
            <Link to="/categories" className="mt-2 inline-block font-semibold underline">Voir mes budgets</Link>
          </div>
        </div>
      )}

      {/* ── Chiffres clés ── */}
      <div className="mb-6 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
        <Chiffre titre="Solde du mois" valeur={formatMontant(solde)} Icon={Wallet} couleur="bg-sky-50 text-sky-600">
          {txPrec.length === 0 ? 'Rien le mois dernier pour comparer' : (
            <span className={`flex items-center gap-1 font-medium ${difference >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
              {difference >= 0 ? <TrendingUp className="h-4 w-4 shrink-0" /> : <TrendingDown className="h-4 w-4 shrink-0" />}
              {difference >= 0 ? '+' : '-'}{formatMontant(Math.abs(difference))} vs mois dernier
            </span>
          )}
        </Chiffre>
        <Chiffre titre="Revenus" valeur={formatMontant(revenus)} Icon={ArrowUpRight} couleur="bg-emerald-50 text-emerald-600">
          {nbRevenus} revenu{nbRevenus > 1 ? 's' : ''} ce mois-ci
        </Chiffre>
        <Chiffre titre="Dépenses" valeur={formatMontant(depenses)} Icon={ArrowDownRight} couleur="bg-red-50 text-red-600">
          {nbDepenses} dépense{nbDepenses > 1 ? 's' : ''} ce mois-ci
        </Chiffre>
        <Chiffre titre="Taux d'épargne" valeur={`${tauxEpargne} %`} Icon={PiggyBank} couleur="bg-violet-50 text-violet-600">
          <span className="mb-1.5 block">Objectif : {OBJECTIF_EPARGNE} % des revenus</span>
          <span className="block h-2 overflow-hidden rounded-full bg-slate-100">
            <span className="block h-2 rounded-full bg-violet-500" style={{ width: `${Math.min((tauxEpargne / OBJECTIF_EPARGNE) * 100, 100)}%` }} />
          </span>
        </Chiffre>
      </div>

      {/* ── Graphiques ── */}
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="carte p-6 lg:col-span-3">
          <h2 className="font-semibold text-slate-800">Revenus et dépenses</h2>
          <p className="mb-4 text-xs text-slate-500">6 derniers mois</p>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={courbes} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="mois" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis width={48} tickFormatter={fmtCourt} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip formatMontant={formatMontant} />} />
              <Legend wrapperStyle={{ fontSize: 13 }} />
              <Area isAnimationActive={false} type="monotone" dataKey="Revenus"  stroke="#10B981" strokeWidth={2} fill="#10B981" fillOpacity={0.12} />
              <Area isAnimationActive={false} type="monotone" dataKey="Dépenses" stroke="#EF4444" strokeWidth={2} fill="#EF4444" fillOpacity={0.12} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="carte p-6 lg:col-span-2">
          <h2 className="font-semibold text-slate-800">Dépenses par catégorie</h2>
          <p className="mb-4 text-xs text-slate-500">Ce mois-ci</p>
          {donut.length === 0 ? (
            <p className="flex h-48 items-center justify-center text-sm text-slate-500">Aucune dépense ce mois-ci</p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={170}>
                <PieChart>
                  <Pie isAnimationActive={false} data={donut} dataKey="montant" nameKey="label" innerRadius={50} outerRadius={80} paddingAngle={2}>
                    {donut.map((c) => <Cell key={c.id} fill={c.couleur} />)}
                  </Pie>
                  <Tooltip content={<ChartTooltip formatMontant={formatMontant} />} />
                </PieChart>
              </ResponsiveContainer>
              <ul className="mt-2 space-y-1.5">
                {donut.slice(0, 4).map((c) => (
                  <li key={c.id} className="flex items-center gap-2 text-sm">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: c.couleur }} />
                    <span className="text-slate-600">{c.label}</span>
                    <span className="ml-auto font-medium text-slate-800">{formatMontant(c.montant)}</span>
                  </li>
                ))}
              </ul>
              {donut.length > 4 && (
                <Link to="/statistiques" className="mt-3 inline-block text-sm font-medium text-marque hover:underline">
                  Voir les {donut.length} catégories
                </Link>
              )}
            </>
          )}
        </div>
      </div>

      {/* ── Transactions récentes ── */}
      <div className="carte overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-6">
          <h2 className="font-semibold text-slate-800">Transactions récentes</h2>
          {recentes.length > 0 && (
            <Link to="/transactions" className="flex items-center gap-1 text-sm font-medium text-marque hover:underline">
              Tout voir <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {recentes.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="mb-4 text-slate-600">Vous n'avez pas encore de transaction.</p>
            <button type="button" onClick={onAjouter} className="btn btn-principal"><Plus className="h-4 w-4" /> Ajouter la première</button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recentes.map((t) => (
              <li key={t.id} className="flex items-center gap-3 px-4 py-3.5 sm:gap-4 sm:px-6">
                <CategoryIcon categorieId={t.categorie} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-800">{t.description}</p>
                  <p className="text-xs text-slate-500">{getCategoryById(t.categorie)?.label} · {afficherDate(t.date)}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className={`font-semibold ${t.type === 'revenu' ? 'text-emerald-700' : 'text-slate-800'}`}>
                    {t.type === 'revenu' ? '+' : '-'}{formatMontant(t.montant)}
                  </p>
                  {t.statut === 'en_attente' && <p className="text-xs font-medium text-amber-700">En attente</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

const Chiffre = ({ titre, valeur, Icon, couleur, children }) => (
  <div className="carte p-5">
    <div className="flex items-start justify-between gap-2">
      <p className="text-sm text-slate-600">{titre}</p>
      <span className={`rounded-xl p-2 ${couleur}`}><Icon className="h-5 w-5" /></span>
    </div>
    <p className="text-2xl font-bold text-slate-800">{valeur}</p>
    <div className="mt-2 text-sm text-slate-500">{children}</div>
  </div>
);

export default Dashboard;
