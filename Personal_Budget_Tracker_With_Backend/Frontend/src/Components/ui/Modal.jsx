import { useEffect } from 'react';
import { X } from 'lucide-react';

/* Fenêtre commune : se ferme avec Échap, la croix ou un clic à côté */
const Modal = ({ titre, onClose, children }) => {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden'; // la page derrière ne défile plus
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div role="dialog" aria-modal="true" aria-label={titre}
        className="flex max-h-full w-full max-w-lg flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-3">
          <h2 className="text-lg font-bold text-slate-800">{titre}</h2>
          <button type="button" onClick={onClose} aria-label="Fermer" className="btn-icone -mr-2"><X className="h-5 w-5" /></button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
