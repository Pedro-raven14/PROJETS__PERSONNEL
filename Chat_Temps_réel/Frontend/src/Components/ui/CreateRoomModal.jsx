import { useState } from 'react';
import Modal from './Modal';
import api from '../../Config/api';

const CreateRoomModal = ({ onClose, onRoomCreated }) => {
  const [name, setName]               = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');

  // On corrige le nom pendant la saisie, avec les mêmes règles que le backend
  const handleNameChange = (e) => {
    setName(e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-éèêàùîôûç]/g, ''));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (name.length < 2) { setError('Le nom doit contenir au moins 2 caractères.'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/rooms', { name, description: description.trim() || undefined });
      onRoomCreated(data);
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message;
      setError((Array.isArray(msg) ? msg[0] : msg) || 'Impossible de créer le salon. Réessayez.');
      setLoading(false);
    }
  };

  return (
    <Modal title="Créer un salon" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div>
          <label htmlFor="room-name" className="field-label">Nom du salon</label>
          <input id="room-name" className="field" value={name} onChange={handleNameChange}
            placeholder="mon-salon" maxLength={50} autoFocus autoComplete="off" />
          <p className="field-hint">Minuscules, chiffres et tirets. Le salon sera visible par tous.</p>
        </div>

        <div>
          <label htmlFor="room-description" className="field-label">Description (optionnelle)</label>
          <input id="room-description" className="field" value={description} onChange={e => setDescription(e.target.value)}
            placeholder="De quoi parle ce salon ?" maxLength={200} autoComplete="off" />
        </div>

        {error && <p role="alert" className="error-box">{error}</p>}

        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="btn btn-secondary flex-1">Annuler</button>
          <button type="submit" disabled={loading} className="btn btn-primary flex-1">
            {loading ? 'Création...' : 'Créer le salon'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateRoomModal;
