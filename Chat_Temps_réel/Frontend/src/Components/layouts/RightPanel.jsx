import { X } from 'lucide-react';
import Avatar from '../ui/Avatar';

const RightPanel = ({ isOpen, room, members, currentUser, onClose, onOpenDm }) => {
  const groups = [
    { title: 'En ligne',   list: members.filter(m => m.status === 'online') },
    { title: 'Hors ligne', list: members.filter(m => m.status !== 'online') },
  ];

  return (
    <aside className={`members ${isOpen ? 'is-open' : ''}`} aria-label="Membres">
      <div className="panel-header">
        <h2 className="font-bold text-sm">Membres</h2>
        <button type="button" onClick={onClose} className="icon-btn ml-auto" aria-label="Fermer la liste des membres"><X size={17} /></button>
      </div>

      <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-5">
        {room?.description && (
          <div className="px-4">
            <h3 className="section-title mb-1">À propos</h3>
            <p className="text-[13px] text-(--color-text-secondary) wrap-anywhere">{room.description}</p>
          </div>
        )}

        {groups.filter(g => g.list.length > 0).map(group => (
          <section key={group.title}>
            <h3 className="section-title px-4 mb-1">{group.title} — {group.list.length}</h3>
            {group.list.map(m => {
              const isMe = m.id === currentUser.id;
              return (
                <button key={m.id} type="button" className="list-item" disabled={isMe || room?.isDm}
                  style={isMe || room?.isDm ? { cursor: 'default' } : undefined}
                  title={isMe || room?.isDm ? undefined : `Envoyer un message à ${m.username}`} onClick={() => onOpenDm(m)}>
                  <Avatar username={m.username} color={m.avatarColor} size={32} status={m.status} />
                  <span className="truncate">{m.username}{isMe && ' (vous)'}</span>
                </button>
              );
            })}
          </section>
        ))}
      </div>
    </aside>
  );
};

export default RightPanel;
