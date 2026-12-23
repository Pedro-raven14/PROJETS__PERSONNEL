import { useState } from 'react';
import Modal from './Modal';

/* Demande une confirmation avant une action irréversible */
const ConfirmModal = ({ titre, texte, action = 'Supprimer', onConfirm, onClose }) => {
  const [enCours, setEnCours] = useState(false);

  const confirmer = async () => {
    setEnCours(true);
    await onConfirm();
    onClose();
  };

  return (
    <Modal titre={titre} onClose={onClose}>
      <p className="mb-6 text-sm text-slate-600 wrap-anywhere">{texte}</p>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} autoFocus className="btn btn-secondaire">Annuler</button>
        <button type="button" onClick={confirmer} disabled={enCours} className="btn btn-danger">{action}</button>
      </div>
    </Modal>
  );
};

export default ConfirmModal;
