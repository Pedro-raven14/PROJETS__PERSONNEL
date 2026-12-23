/* Bulle affichée au survol des graphiques */
const ChartTooltip = ({ active, payload, label, formatMontant }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-3 text-sm shadow-lg">
      {label && <p className="mb-1 font-semibold text-slate-800">{label}</p>}
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-2 text-slate-600">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: p.payload.couleur ?? p.color }} />
          {p.name} : <span className="font-medium text-slate-800">{formatMontant(p.value)}</span>
        </p>
      ))}
    </div>
  );
};

export default ChartTooltip;
