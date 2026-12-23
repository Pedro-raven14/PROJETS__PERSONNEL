/* Barre de consommation : bleue, orange à partir de 80 %, rouge au-dessus de 100 % */
const BudgetBar = ({ pct }) => {
  const couleur = pct > 100 ? 'bg-red-500' : pct >= 80 ? 'bg-orange-400' : 'bg-sky-500';
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
      <div className={`h-2 rounded-full ${couleur}`} style={{ width: `${Math.min(pct, 100)}%` }} />
    </div>
  );
};

export default BudgetBar;
