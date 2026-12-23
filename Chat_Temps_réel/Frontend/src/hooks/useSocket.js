import { useEffect, useRef, useCallback, useState } from 'react';
import { io } from 'socket.io-client';
import { API_BASE_URL } from '../Config/api';

/*
  Connexion Socket.io.
  "events" est un objet { 'nom:evenement': fonction }.

  La connexion n'est créée qu'une fois, mais les fonctions changent à chaque
  rendu : on les garde dans une ref pour toujours appeler la dernière version.
*/
const useSocket = ({ token, events }) => {
  const socketRef = useRef(null);
  const eventsRef = useRef(events);
  const [connected, setConnected] = useState(false);

  useEffect(() => { eventsRef.current = events; });

  useEffect(() => {
    if (!token) return;

    const socket = io(API_BASE_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });
    socketRef.current = socket;

    socket.on('connect',    () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.onAny((name, data) => eventsRef.current[name]?.(data));

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [token]);

  const emit = useCallback((name, data) => socketRef.current?.emit(name, data), []);

  return { connected, emit };
};

export default useSocket;
