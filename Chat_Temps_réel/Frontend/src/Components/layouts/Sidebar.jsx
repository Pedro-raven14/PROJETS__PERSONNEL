import { useState } from 'react';
import { Hash, Lock, Plus, LogOut } from 'lucide-react';
import Avatar from '../ui/Avatar';
import CreateRoomModal from '../ui/CreateRoomModal';
import SearchUserModal from '../ui/SearchUserModal';
import { useAuth } from '../../Context/AuthContext';

const Sidebar = ({
  isOpen, loadState, onRetry, currentUser, connected, onlineCount, users,
  rooms, dms, active, unread,
  onSelectRoom, onSelectDm, onRoomCreated, onOpenDm,
}) => {
  const [modal, setModal] = useState(null); // null | 'room' | 'dm'
  const { logout } = useAuth();

  return (
    <>
      <aside className={`sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Salons et messages directs">
        <div className="panel-header">
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-(--color-accent) text-sm font-bold">N</span>
          <span className="font-bold">Nebula</span>
          {connected && (
            <span className="ml-auto rounded-full px-2 py-0.5 text-xs font-semibold text-(--color-online) bg-[rgba(0,184,148,0.12)]">
              ● {onlineCount} en ligne
            </span>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto py-3 flex flex-col gap-5">
          <Section title="Salons" addLabel="Créer un salon" onAdd={() => setModal('room')}>
            {loadState === 'loading' && <p className="field-hint px-4">Chargement...</p>}
            {loadState === 'error' && (
              <div className="px-4 pt-1">
                <p className="field-hint mb-3">Impossible de joindre le serveur.</p>
                <button type="button" onClick={onRetry} className="btn btn-secondary w-full">Réessayer</button>
              </div>
            )}
            {rooms.map(room => (
              <Item key={room.id} isActive={active?.id === room.id} count={unread[room.id]} onClick={() => onSelectRoom(room)}>
                {room.isPrivate ? <Lock size={15} className="shrink-0" /> : <Hash size={15} className="shrink-0" />}
                <span className="truncate">{room.name}</span>
              </Item>
            ))}
          </Section>

          <Section title="Messages directs" addLabel="Nouveau message direct" onAdd={() => setModal('dm')}>
            {dms.map(conv => (
              <Item key={conv.id} isActive={active?.id === conv.id} count={unread[conv.room?.id]} onClick={() => onSelectDm(conv)}>
                <Avatar username={conv.other.username} color={conv.other.avatarColor} size={28} status={conv.other.status ?? 'offline'} />
                <span className="truncate">{conv.other.username}</span>
              </Item>
            ))}
            {loadState === 'ready' && dms.length === 0 && (
              <p className="field-hint px-4">Aucune conversation. Cliquez sur + pour en démarrer une.</p>
            )}
          </Section>
        </nav>

        <div className="flex items-center gap-3 p-3 border-t border-(--color-border)">
          <Avatar username={currentUser.username} color={currentUser.avatarColor} size={36} status={connected ? 'online' : 'offline'} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{currentUser.username}</p>
            <p className="text-xs text-(--color-text-muted)">{connected ? 'En ligne' : 'Hors ligne'}</p>
          </div>
          <button type="button" onClick={logout} className="icon-btn" title="Se déconnecter" aria-label="Se déconnecter">
            <LogOut size={17} />
          </button>
        </div>
      </aside>

      {modal === 'room' && <CreateRoomModal onClose={() => setModal(null)} onRoomCreated={onRoomCreated} />}
      {modal === 'dm' && <SearchUserModal users={users} onClose={() => setModal(null)} onSelectUser={onOpenDm} />}
    </>
  );
};

const Section = ({ title, addLabel, onAdd, children }) => (
  <section>
    <div className="flex items-center justify-between pl-4 pr-2">
      <h2 className="section-title">{title}</h2>
      <button type="button" onClick={onAdd} title={addLabel} aria-label={addLabel} className="icon-btn"><Plus size={16} /></button>
    </div>
    {children}
  </section>
);

const Item = ({ isActive, count, onClick, children }) => (
  <button type="button" onClick={onClick} aria-current={isActive ? 'page' : undefined}
    className={`list-item ${isActive ? 'is-active' : ''} ${count ? 'is-unread' : ''}`}>
    {children}
    {count > 0 && <span className="badge" aria-label={`${count} non lus`}>{count > 99 ? '99+' : count}</span>}
  </button>
);

export default Sidebar;
