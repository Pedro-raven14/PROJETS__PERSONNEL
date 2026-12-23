import { useState } from 'react';
import { SmilePlus } from 'lucide-react';
import Avatar from './Avatar';
import { formatHeure, formatTexte } from '../../utils/format';

const EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🔥'];

// "grouped" : même auteur juste avant → on ne répète ni l'avatar ni le nom
const MessageBubble = ({ msg, currentUser, grouped, onReact }) => {
  const [pickerOpen, setPickerOpen] = useState(false);
  const isSelf = msg.author.id === currentUser.id;

  // On regroupe par emoji : { '👍': [réaction, réaction], ... }
  const reactions = {};
  (msg.reactions ?? []).forEach(r => { (reactions[r.emoji] ??= []).push(r); });
  const hasReacted = (emoji) => (reactions[emoji] ?? []).some(r => r.userId === currentUser.id);

  const react = (emoji) => { onReact(msg.id, emoji); setPickerOpen(false); };

  return (
    <div className={`message ${isSelf ? 'is-self' : ''}`} style={{ marginTop: grouped ? 3 : 14 }}>
      {!isSelf && (grouped
        ? <span style={{ width: 34, flexShrink: 0 }} />
        : <Avatar username={msg.author.username} color={msg.author.avatarColor} size={34} />
      )}

      <div className="message-body">
        {!grouped && (
          <div className="flex items-baseline gap-2">
            {!isSelf && (
              <span className="text-[13px] font-semibold" style={{ color: `color-mix(in srgb, ${msg.author.avatarColor} 60%, white)` }}>
                {msg.author.username}
              </span>
            )}
            <time className="text-[11px] text-(--color-text-muted)">{formatHeure(msg.createdAt)}</time>
          </div>
        )}

        <div className="message-line">
          <div className="bubble" title={formatHeure(msg.createdAt)}>{formatTexte(msg.content)}</div>
          <button type="button" className="icon-btn react-btn" aria-label="Ajouter une réaction"
            aria-expanded={pickerOpen} onClick={() => setPickerOpen(!pickerOpen)}>
            <SmilePlus size={16} />
          </button>
        </div>

        {pickerOpen && (
          <div className="emoji-list" ref={el => el?.scrollIntoView({ block: 'nearest' })}
            onKeyDown={e => e.key === 'Escape' && setPickerOpen(false)}>
            {EMOJIS.map(emoji => (
              <button key={emoji} type="button" aria-pressed={hasReacted(emoji)} onClick={() => react(emoji)}>{emoji}</button>
            ))}
          </div>
        )}

        {msg.reactions?.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {Object.entries(reactions).map(([emoji, list]) => (
              <button key={emoji} type="button" className="reaction" aria-pressed={hasReacted(emoji)}
                title={list.map(r => r.username).join(', ')} onClick={() => react(emoji)}>
                {emoji} {list.length}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
