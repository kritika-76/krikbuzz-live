
import { useEffect, useRef, useState } from 'react';

const getSocketUrl = (matchId, since) => {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';

  return `${protocol}//${window.location.host}/ws?matchId=${encodeURIComponent(matchId)}&since=${since}`;
};

export const useMatchSocket = (matchId, initialSeq = 0) => {
  const [connected, setConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);
  const lastSeqRef = useRef(initialSeq);

  useEffect(() => {
    if (!matchId) return;

    let socket;
    let reconnectTimer;
    let retryDelay = 1000;
    let isActive = true;

    const connect = () => {
      if (!isActive) return;

      socket = new WebSocket(
        getSocketUrl(matchId, lastSeqRef.current)
      );

      socket.onopen = () => {
        setConnected(true);
        retryDelay = 1000;
      };

      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);

          if (message.type === 'ball') {
            const seq = Number(message.seq);

            if (Number.isSafeInteger(seq) && seq > 0) {
              lastSeqRef.current = Math.max(
                lastSeqRef.current,
                seq
              );
            }
          }

          setLastMessage(message);
        } catch (error) {
          console.error('Invalid WebSocket message:', error);
        }
      };

      socket.onclose = () => {
        setConnected(false);

        if (isActive) {
          reconnectTimer = setTimeout(() => {
            connect();
          }, retryDelay);

          retryDelay = Math.min(retryDelay * 2, 10000);
        }
      };

      socket.onerror = () => {
        socket.close();
      };
    };

    connect();

    return () => {
      isActive = false;
      clearTimeout(reconnectTimer);

      if (socket) {
        socket.close();
      }

      setConnected(false);
    };
  }, [matchId]);

  return {
    connected,
    lastMessage,
  };
};
