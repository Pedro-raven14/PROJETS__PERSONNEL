import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { resetDemoData } from "../lib/mockService";

/**
 * Bandeau affiché en haut de toutes les pages de la démo.
 * Sa hauteur est fixée par la variable CSS --demo-banner-h (index.css),
 * que les layouts déduisent de la hauteur de l'écran (classe .app-screen).
 */
const DemoBanner = () => {
  const [resetting, setResetting] = useState(false);

  const handleReset = () => {
    const confirmed = window.confirm(
      "Réinitialiser la démo ?\n\nToutes vos modifications (ajouts, suppressions, validations…) seront effacées et les données d'origine restaurées.",
    );
    if (!confirmed) return;
    setResetting(true);
    resetDemoData();
    window.location.reload();
  };

  return (
    <div
      role="status"
      className="demo-banner flex items-center justify-center gap-2 sm:gap-3 px-3 bg-amber-100 text-amber-900 border-b border-amber-300 text-xs sm:text-sm"
    >
      <span className="font-semibold whitespace-nowrap">Mode démo</span>
      <span className="hidden sm:inline text-amber-800 truncate">
        Données fictives, enregistrées uniquement dans ce navigateur. Aucun e-mail n'est envoyé.
      </span>
      <span className="sm:hidden text-amber-800 truncate">Données fictives</span>
      <button
        type="button"
        onClick={handleReset}
        disabled={resetting}
        className="ml-1 inline-flex items-center gap-1 shrink-0 rounded-md bg-white/80 hover:bg-white border border-amber-300 px-2 py-0.5 font-medium text-amber-900 transition-colors disabled:opacity-60 cursor-pointer"
      >
        <RotateCcw size={14} aria-hidden="true" />
        {resetting ? "Réinitialisation…" : "Réinitialiser"}
      </button>
    </div>
  );
};

export default DemoBanner;
