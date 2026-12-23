import { useEffect } from 'react';
import { X } from 'lucide-react';

/* Fenêtre commune : fond sombre, titre, fermeture avec Échap ou clic à côté */
const Modal = ({ title, onClose, children }) => {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog" aria-modal="true" aria-label={title}
        className="w-full max-w-md max-h-full overflow-y-auto rounded-2xl border border-(--color-border) bg-(--color-bg-secondary) p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Fermer" className="icon-btn"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
