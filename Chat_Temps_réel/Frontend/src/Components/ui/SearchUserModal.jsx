import { useState, useEffect } from 'react';
import Modal from './Modal';
import Avatar from './Avatar';
import api from '../../Config/api';

/*
  Choisir avec qui démarrer un message direct.
  - Champ vide : on propose les utilisateurs déjà chargés ("users")
  - Sinon : recherche sur le serveur, 300 ms après la dernière touche (debounce)
*/
const SearchUserModal = ({ users, onClose, onSelectUser }) => {
  const [query, setQuery]     = useState('');
  const [results, setResults] = useState(null); // null = recherche en cours
  const search = query.trim();

  useEffect(() => {
    if (!search) return;
    let annule = false;
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get('/dm/search', { params: { q: search } });
        if (!annule) setResults(data);
      } catch {
        if (!annule) setResults([]);
      }
    }, 300);
    return () => { annule = true; clearTimeout(timer); };
  }, [search]);

  const list = search ? results : users;

  return (
    <Modal title="Nouveau message direct" onClose={onClose}>
      <label htmlFor="user-search" className="field-label">Rechercher un utilisateur</label>
      <input id="user-search" className="field mb-3" value={query} autoFocus autoComplete="off"
        onChange={e => { setQuery(e.target.value); setResults(null); }} placeholder="Tapez un pseudo" />

      <div className="overflow-y-auto -mx-2" style={{ height: 280 }} aria-live="polite">
        {list === null && <p className="field-hint text-center py-6">Recherche...</p>}
        {list?.length === 0 && (
          <p className="field-hint text-center py-6">
            {search ? `Aucun utilisateur trouvé pour « ${search} ».` : "Personne d'autre n'est inscrit pour le moment."}
          </p>
        )}
        {list?.map(user => {
          const status = users.find(u => u.id === user.id)?.status ?? user.status;
          return (
            <button key={user.id} type="button" className="list-item" onClick={() => { onSelectUser(user); onClose(); }}>
              <Avatar username={user.username} color={user.avatarColor} size={36} status={status} />
              <span className="min-w-0">
                <span className="block truncate font-semibold text-white">{user.username}</span>
                <span className="block text-xs text-(--color-text-muted)">{status === 'online' ? 'En ligne' : 'Hors ligne'}</span>
              </span>
            </button>
          );
        })}
      </div>
    </Modal>
  );
};

export default SearchUserModal;
