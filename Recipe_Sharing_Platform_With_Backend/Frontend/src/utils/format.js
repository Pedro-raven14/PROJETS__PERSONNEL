// 45 → "45 min", 225 → "3 h 45"
export function formatDuree(minutes) {
  const total = Number(minutes) || 0;
  const heures = Math.floor(total / 60);
  const reste = total % 60;
  if (heures === 0) return `${total} min`;
  if (reste === 0) return `${heures} h`;
  return `${heures} h ${String(reste).padStart(2, "0")}`;
}
