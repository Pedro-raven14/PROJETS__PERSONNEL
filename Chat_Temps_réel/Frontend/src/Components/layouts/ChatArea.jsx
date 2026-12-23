import { useState, useRef, useEffect } from 'react';
import { Hash, Lock, Users, Search, Smile, Send, Bold, Italic, Code, Menu, X, ArrowDown } from 'lucide-react';
import Avatar from '../ui/Avatar';
import MessageBubble from '../ui/MessageBubble';
import { formatJour } from '../../utils/format';

const EMOJIS = ['😀', '😂', '😉', '😍', '🤔', '😅', '😭', '😎', '👍', '👎', '👏', '🙏', '💪', '👀', '❤️', '🔥', '🎉', '✅', '❌', '🚀'];
const FORMATS = [
  { Icon: Bold,   label: 'Gras',     symbole: '**' },
  { Icon: Italic, label: 'Italique', symbole: '*' },
  { Icon: Code,   label: 'Code',     symbole: '`' },
];
const MAX_LENGTH = 2000; // même limite que le backend

// Deux messages du même auteur à moins de 5 min d'écart sont regroupés
const estGroupe = (msg, prev) =>
  prev && prev.author.id === msg.author.id
  && formatJour(prev.createdAt) === formatJour(msg.createdAt)
  && new Date(msg.createdAt) - new Date(prev.createdAt) < 5 * 60 * 1000;

const ChatArea = ({
  room, loading, currentUser, connected, messages, typingUsers,
  memberCount, membersOpen, totalUnread,
  draft, onDraftChange, onSend, onTyping, onReact, onOpenSidebar, onToggleMembers,
}) => {
  const [search, setSearch]         = useState(null); // null = recherche fermée
  const [emojiOpen, setEmojiOpen]   = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(true);

  const listRef     = useRef(null);
  const atBottomRef = useRef(true);
  const inputRef    = useRef(null);
  const lastTyping  = useRef(0);
  const typingTimer = useRef(null);

  const query   = (search ?? '').trim().toLowerCase();
  const visible = query ? messages.filter(m => m.content.toLowerCase().includes(query)) : messages;
  const lastMessage = messages.at(-1);

  // ── Défilement ──────────────────────────────────────────────────────────────
  const scrollToBottom = () => { listRef.current.scrollTop = listRef.current.scrollHeight; };

  const handleScroll = () => {
    const el = listRef.current;
    atBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    setIsAtBottom(atBottomRef.current);
  };

  // On suit la conversation, sauf si l'utilisateur est remonté lire d'anciens messages
  const lastIsMine = lastMessage?.author.id === currentUser.id;
  useEffect(() => {
    if (atBottomRef.current || lastIsMine) scrollToBottom();
  }, [lastMessage?.id, lastIsMine, query]);
  useEffect(() => {
    if (atBottomRef.current) scrollToBottom();
  }, [messages, typingUsers.length]);

  // ── Saisie ──────────────────────────────────────────────────────────────────
  // Sur mobile, pas de focus automatique : ça ouvrirait le clavier à chaque salon
  useEffect(() => {
    if (window.matchMedia('(hover: hover)').matches) inputRef.current?.focus();
  }, []);

  // Le champ grandit avec le texte
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [draft, room?.id]);

  useEffect(() => () => clearTimeout(typingTimer.current), []);

  const stopTyping = () => {
    clearTimeout(typingTimer.current);
    if (lastTyping.current) onTyping(false);
    lastTyping.current = 0;
  };

  const handleChange = (e) => {
    onDraftChange(e.target.value);
    if (!e.target.value.trim()) { stopTyping(); return; }
    // Au plus un événement toutes les 2 s, pas un par touche
    if (Date.now() - lastTyping.current > 2000) {
      lastTyping.current = Date.now();
      onTyping(true);
    }
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(stopTyping, 3000);
  };

  const canSend = connected && draft.trim() !== '';

  const send = (e) => {
    e.preventDefault();
    if (!canSend) return; // hors ligne : le texte reste dans le champ
    onSend(draft.trim());
    onDraftChange('');
    setEmojiOpen(false);
    stopTyping();
    inputRef.current.focus();
  };

  const handleKeyDown = (e) => {
    // isComposing : Entrée peut servir à valider un accent ou un caractère composé
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) send(e);
    if (e.key === 'Escape') setEmojiOpen(false);
  };

  // Remplace la sélection par "avant + sélection + après"
  const insert = (avant, apres = '') => {
    const el = inputRef.current;
    const { selectionStart: debut, selectionEnd: fin } = el;
    const text = draft.slice(0, debut) + avant + draft.slice(debut, fin) + apres + draft.slice(fin);
    if (text.length > MAX_LENGTH) return;
    onDraftChange(text);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(debut + avant.length, fin + avant.length);
    });
  };

  const typingText = typingUsers.length === 0 ? ''
    : typingUsers.length === 1 ? `${typingUsers[0]} est en train d'écrire...`
    : typingUsers.length === 2 ? `${typingUsers.join(' et ')} écrivent...`
    : 'Plusieurs personnes écrivent...';

  return (
    <main className="relative flex-1 min-w-0 h-full flex flex-col bg-(--color-bg-primary)">

      {/* En-tête */}
      <header className="panel-header">
        <button type="button" onClick={onOpenSidebar} className="icon-btn only-mobile -ml-2"
          aria-label={totalUnread ? `Ouvrir les salons, ${totalUnread} non lus` : 'Ouvrir les salons'}>
          <Menu size={20} />
          {totalUnread > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-(--color-accent-light)" />}
        </button>

        {room && (
          <>
            {room.isDm
              ? <Avatar username={room.other.username} color={room.other.avatarColor} size={30} status={room.other.status ?? 'offline'} />
              : room.isPrivate ? <Lock size={17} className="shrink-0" /> : <Hash size={17} className="shrink-0" />}
            <h1 className="font-bold truncate">{room.name}</h1>
            <p className="only-desktop text-[13px] text-(--color-text-muted) truncate">
              {room.isDm ? (room.other.status === 'online' ? 'En ligne' : 'Hors ligne') : room.description}
            </p>

            <div className="ml-auto flex gap-1">
              <button type="button" className="icon-btn" title="Rechercher" aria-label="Rechercher dans les messages"
                aria-pressed={search !== null} onClick={() => setSearch(search === null ? '' : null)}>
                <Search size={17} />
              </button>
              <button type="button" className="icon-btn" title="Membres" aria-label={`Membres (${memberCount})`}
                aria-pressed={membersOpen} onClick={onToggleMembers} style={{ width: 'auto', padding: '0 10px', gap: 6 }}>
                <Users size={17} /> <span className="text-[13px] font-semibold">{memberCount}</span>
              </button>
            </div>
          </>
        )}
      </header>

      {/* Recherche */}
      {search !== null && (
        <div className="flex items-center gap-2 px-4 py-2 border-b border-(--color-border)">
          <input className="field" style={{ padding: '7px 12px' }} value={search} autoFocus
            aria-label="Rechercher dans les messages" placeholder="Rechercher dans les derniers messages"
            onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Escape' && setSearch(null)} />
          {query && <span className="text-xs text-(--color-text-muted) whitespace-nowrap" role="status">{visible.length} résultat{visible.length > 1 ? 's' : ''}</span>}
          <button type="button" className="icon-btn" aria-label="Fermer la recherche" onClick={() => setSearch(null)}><X size={17} /></button>
        </div>
      )}

      {/* Messages */}
      <div ref={listRef} onScroll={handleScroll} className="flex-1 min-h-0 overflow-y-auto px-4 pb-3 flex flex-col" role="log" aria-label="Messages">
        {visible.length === 0 && (
          <div className="m-auto max-w-xs text-center text-sm text-(--color-text-muted)">
            {loading ? 'Chargement des messages...'
              : query ? `Aucun message ne contient « ${search.trim()} ».`
              : !room ? 'Choisissez un salon pour commencer.'
              : (
                <>
                  <p className="text-4xl mb-3">👋</p>
                  <p className="font-semibold text-white mb-1">{room.isDm ? `Dites bonjour à ${room.name}` : `Bienvenue dans #${room.name}`}</p>
                  <p>{room.isDm ? 'Cette conversation est privée, entre vous deux.' : "Personne n'a encore écrit ici. Lancez la discussion !"}</p>
                </>
              )}
          </div>
        )}

        {visible.map((msg, i) => {
          const prev = visible[i - 1];
          const newDay = !prev || formatJour(prev.createdAt) !== formatJour(msg.createdAt);
          return (
            <div key={msg.id}>
              {newDay && (
                <div className="flex items-center gap-3 mt-4 text-[11px] font-semibold text-(--color-text-muted)">
                  <span className="flex-1 h-px bg-(--color-border)" />{formatJour(msg.createdAt)}<span className="flex-1 h-px bg-(--color-border)" />
                </div>
              )}
              <MessageBubble msg={msg} currentUser={currentUser} grouped={estGroupe(msg, prev)} onReact={onReact} />
            </div>
          );
        })}
      </div>

      {/* Saisie */}
      {room && (
        <div className="relative shrink-0 px-4 pb-3">
          {!isAtBottom && (
            <button type="button" onClick={scrollToBottom}
              className="btn btn-primary absolute left-1/2 -translate-x-1/2 bottom-full mb-2 shadow-lg" style={{ padding: '6px 14px', borderRadius: 20, fontSize: 13 }}>
              <ArrowDown size={14} /> Derniers messages
            </button>
          )}

          {/* Hauteur fixe : la page ne saute pas quand quelqu'un écrit */}
          <div className="h-5 flex items-center gap-2 text-xs text-(--color-text-muted)" role="status">
            {typingText && <><TypingDots /> <span className="truncate">{typingText}</span></>}
          </div>

          {!connected && (
            <p className="connection-banner error-box mb-2" role="status">
              Connexion au serveur en cours... Vous pourrez envoyer votre message dès qu'elle sera rétablie.
            </p>
          )}

          {emojiOpen && (
            <div className="emoji-list mb-2">
              {EMOJIS.map(emoji => <button key={emoji} type="button" onClick={() => insert(emoji)}>{emoji}</button>)}
            </div>
          )}

          <form onSubmit={send} className="composer">
            <textarea ref={inputRef} rows={1} value={draft} maxLength={MAX_LENGTH}
              onChange={handleChange} onKeyDown={handleKeyDown}
              aria-label="Votre message" placeholder={room.isDm ? `Message à ${room.name}` : `Message dans #${room.name}`} />
            <div className="flex items-center gap-0.5 p-1.5">
              {FORMATS.map(({ Icon, label, symbole }) => (
                <button key={label} type="button" title={label} aria-label={label} className="icon-btn" onClick={() => insert(symbole, symbole)}>
                  <Icon size={16} />
                </button>
              ))}
              <button type="button" title="Emojis" aria-label="Emojis" aria-expanded={emojiOpen} className="icon-btn" onClick={() => setEmojiOpen(!emojiOpen)}>
                <Smile size={17} />
              </button>
              {draft.length > MAX_LENGTH - 200 && (
                <span className="ml-auto mr-2 text-xs text-(--color-text-muted)">{draft.length} / {MAX_LENGTH}</span>
              )}
              <button type="submit" disabled={!canSend} aria-label="Envoyer" title="Envoyer (Entrée)"
                className={`btn btn-primary ${draft.length > MAX_LENGTH - 200 ? '' : 'ml-auto'}`} style={{ width: 40, height: 36, padding: 0 }}>
                <Send size={16} />
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
};

const TypingDots = () => (
  <span className="flex gap-0.5" aria-hidden="true">
    {[0, 1, 2].map(i => (
      <span key={i} className="w-1.5 h-1.5 rounded-full bg-(--color-text-muted)"
        style={{ animation: `typingBounce 1.2s ease-in-out ${i * 0.2}s infinite` }} />
    ))}
  </span>
);

export default ChatArea;
