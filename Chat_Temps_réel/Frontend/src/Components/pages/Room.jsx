import { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import Sidebar from '../layouts/Sidebar';
import ChatArea from '../layouts/ChatArea';
import RightPanel from '../layouts/RightPanel';
import useSocket from '../../hooks/useSocket';
import { useAuth } from '../../Context/AuthContext';
import api from '../../Config/api';

/*
  Room est le chef d'orchestre : il garde toutes les données (salons, messages,
  utilisateurs...) et les distribue aux 3 colonnes.
*/
const Room = () => {
  const { user, token } = useAuth();

  const [rooms, setRooms]                 = useState([]);
  const [conversations, setConversations] = useState([]);  // messages directs
  const [users, setUsers]                 = useState([]);
  const [active, setActive]               = useState(null); // { type: 'room' | 'dm', id }
  const [loadState, setLoadState]         = useState('loading'); // loading | ready | error

  // Tous rangés par id de salon : { [roomId]: ... }
  const [messages, setMessages] = useState({});
  const [unread, setUnread]     = useState({});
  const [typing, setTyping]     = useState({});  // { [roomId]: { [userId]: pseudo } }
  const [drafts, setDrafts]     = useState({});  // texte pas encore envoyé, par conversation

  const [sidebarOpen, setSidebarOpen] = useState(false); // tiroir, sur mobile
  const [membersOpen, setMembersOpen] = useState(() => window.innerWidth >= 1024);

  const typingTimers = useRef({});
  const joinedRooms  = useRef(new Set());

  // ── Données calculées ───────────────────────────────────────────────────────
  const getOtherUser = (conv) => {
    const other = conv.user1.id === user.id ? conv.user2 : conv.user1;
    return users.find(u => u.id === other.id) ?? other; // version avec le statut à jour
  };

  const dms = conversations.map(conv => ({ ...conv, other: getOtherUser(conv) }));

  const activeDm     = active?.type === 'dm' ? dms.find(c => c.id === active.id) : null;
  const activeRoom   = active?.type === 'room' ? rooms.find(r => r.id === active.id) : null;
  const activeRoomId = activeRoom?.id ?? activeDm?.room?.id ?? null;

  const current = activeDm
    ? { id: activeDm.id, name: activeDm.other.username, isDm: true, other: activeDm.other }
    : activeRoom;

  const members     = activeDm ? users.filter(u => u.id === user.id || u.id === activeDm.other.id) : users;
  const onlineCount = users.filter(u => u.status === 'online').length;
  const totalUnread = Object.values(unread).reduce((a, b) => a + b, 0);

  // ── Chargement (au départ, puis à chaque reconnexion) ───────────────────────
  const load = useCallback(() => {
    Promise.all([api.get('/rooms'), api.get('/users'), api.get('/dm/conversations')])
      .then(([roomsRes, usersRes, dmsRes]) => {
        setRooms(roomsRes.data);
        setUsers(usersRes.data);
        // On garde les conversations ouvertes mais encore vides : l'API ne les renvoie pas
        setConversations(prev => [
          ...prev.filter(c => !c.room && !dmsRes.data.some(d => d.id === c.id)),
          ...dmsRes.data,
        ]);
        setActive(prev => prev ?? (roomsRes.data[0] ? { type: 'room', id: roomsRes.data[0].id } : null));
        setLoadState('ready');
      })
      .catch(() => setLoadState(prev => (prev === 'ready' ? prev : 'error')));
  }, []);

  // ── Événements reçus du serveur ─────────────────────────────────────────────
  const setUserTyping = (roomId, userId, username) => {
    setTyping(prev => {
      const inRoom = { ...prev[roomId] };
      if (username) inRoom[userId] = username;
      else delete inRoom[userId];
      return { ...prev, [roomId]: inRoom };
    });
  };

  const setUserStatus = ({ userId, username, avatarColor }, status) => {
    setUsers(prev => prev.some(u => u.id === userId)
      ? prev.map(u => u.id === userId ? { ...u, status } : u)
      : [...prev, { id: userId, username, avatarColor, status }]); // vient de s'inscrire
  };

  const addRoom = (room) => {
    setRooms(prev => prev.some(r => r.id === room.id) ? prev : [...prev, room]);
  };

  const { connected, emit } = useSocket({
    token,
    events: {
      'message:new': (msg) => {
        setMessages(prev => {
          const list = prev[msg.roomId] ?? [];
          return list.some(m => m.id === msg.id) ? prev : { ...prev, [msg.roomId]: [...list, msg] };
        });
        setUserTyping(msg.roomId, msg.author.id, null);
        if (msg.author.id !== user.id && msg.roomId !== activeRoomId) {
          setUnread(prev => ({ ...prev, [msg.roomId]: (prev[msg.roomId] ?? 0) + 1 }));
        }
      },
      'room:history': ({ roomId, messages: history }) => {
        setMessages(prev => {
          // Un message a pu arriver pendant le chargement de l'historique
          const lastDate = history.at(-1)?.createdAt ?? '';
          const newer = (prev[roomId] ?? []).filter(m => m.createdAt > lastDate);
          return { ...prev, [roomId]: [...history, ...newer] };
        });
      },
      'message:updated': ({ id, reactions }) => {
        setMessages(prev => Object.fromEntries(Object.entries(prev).map(
          ([roomId, list]) => [roomId, list.map(m => m.id === id ? { ...m, reactions } : m)]
        )));
      },
      'typing': ({ roomId, userId, username, isTyping }) => {
        const key = `${roomId}:${userId}`;
        clearTimeout(typingTimers.current[key]);
        setUserTyping(roomId, userId, isTyping ? username : null);
        // Sécurité : si le "stop" n'arrive jamais, on efface au bout de 4 s
        if (isTyping) typingTimers.current[key] = setTimeout(() => setUserTyping(roomId, userId, null), 4000);
      },
      'user:online':  (data) => setUserStatus(data, 'online'),
      'user:offline': (data) => setUserStatus(data, 'offline'),
      'room:created': addRoom,
      'dm:room_created': ({ convId, room, participants: [user1, user2] }) => {
        setConversations(prev => prev.some(c => c.id === convId)
          ? prev.map(c => c.id === convId ? { ...c, room } : c)
          : [{ id: convId, user1, user2, room }, ...prev]);
      },
    },
  });

  useEffect(() => { load(); }, [load, connected]);

  /*
    On rejoint TOUS les salons, pas seulement celui affiché :
    c'est ce qui permet de recevoir les messages non lus des autres.
  */
  useEffect(() => {
    if (!connected) { joinedRooms.current.clear(); return; }
    const joinOnce = (id, name, data) => {
      if (joinedRooms.current.has(id)) return;
      joinedRooms.current.add(id);
      emit(name, data);
    };
    rooms.forEach(r => joinOnce(r.id, 'room:join', { roomId: r.id }));
    conversations.forEach(c => c.room && joinOnce(c.id, 'dm:join', { convId: c.id }));
  }, [connected, rooms, conversations, emit]);

  // Le nombre de non lus s'affiche aussi dans l'onglet du navigateur
  useEffect(() => {
    document.title = `${totalUnread ? `(${totalUnread}) ` : ''}Nebula — Chat en temps réel`;
    return () => { document.title = 'Nebula — Chat en temps réel'; };
  }, [totalUnread]);

  // Échap ferme le tiroir ouvert sur mobile
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setSidebarOpen(false);
      if (window.innerWidth < 1024) setMembersOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ── Actions ─────────────────────────────────────────────────────────────────
  const select = (type, id, roomId) => {
    setActive({ type, id });
    if (roomId) setUnread(prev => ({ ...prev, [roomId]: 0 }));
    setSidebarOpen(false);
    if (window.innerWidth < 1024) setMembersOpen(false);
  };

  const openDmWith = async (target) => {
    try {
      const { data: conv } = await api.post(`/dm/conversations/${target.id}`);
      setConversations(prev => prev.some(c => c.id === conv.id) ? prev : [conv, ...prev]);
      select('dm', conv.id, conv.room?.id);
    } catch {
      toast.error("Impossible d'ouvrir la conversation.");
    }
  };

  const sendMessage = (content) => {
    if (activeDm) emit('dm:send', { convId: activeDm.id, content });
    else emit('message:send', { roomId: activeRoomId, content });
  };

  return (
    <div className="app">
      <Sidebar
        isOpen={sidebarOpen}
        loadState={loadState}
        onRetry={() => { setLoadState('loading'); load(); }}
        currentUser={user}
        connected={connected}
        onlineCount={onlineCount}
        users={users.filter(u => u.id !== user.id)}
        rooms={rooms}
        dms={dms}
        active={active}
        unread={unread}
        onSelectRoom={(room) => select('room', room.id, room.id)}
        onSelectDm={(conv) => select('dm', conv.id, conv.room?.id)}
        onRoomCreated={(room) => { addRoom(room); select('room', room.id, room.id); }}
        onOpenDm={openDmWith}
      />
      {sidebarOpen && <div className="overlay for-sidebar" onClick={() => setSidebarOpen(false)} />}

      {/* "key" : chaque conversation repart avec sa propre recherche et son propre défilement */}
      <ChatArea
        key={active?.id ?? 'vide'}
        room={current}
        loading={loadState === 'loading' || (connected && !!activeRoomId && !messages[activeRoomId])}
        currentUser={user}
        connected={connected}
        messages={messages[activeRoomId] ?? []}
        typingUsers={Object.values(typing[activeRoomId] ?? {})}
        memberCount={members.length}
        membersOpen={membersOpen}
        totalUnread={totalUnread}
        draft={drafts[active?.id] ?? ''}
        onDraftChange={(text) => setDrafts(prev => ({ ...prev, [active.id]: text }))}
        onSend={sendMessage}
        onTyping={(isTyping) => activeRoomId && emit('typing', { roomId: activeRoomId, isTyping })}
        onReact={(messageId, emoji) => emit('message:react', { messageId, emoji, roomId: activeRoomId })}
        onOpenSidebar={() => setSidebarOpen(true)}
        onToggleMembers={() => setMembersOpen(!membersOpen)}
      />

      {membersOpen && <div className="overlay for-members" onClick={() => setMembersOpen(false)} />}
      <RightPanel
        isOpen={membersOpen}
        room={current}
        members={members}
        currentUser={user}
        onClose={() => setMembersOpen(false)}
        onOpenDm={openDmWith}
      />
    </div>
  );
};

export default Room;
