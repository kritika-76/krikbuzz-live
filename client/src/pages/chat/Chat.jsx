
import { useEffect, useState } from 'react';
import { Send, MessageCircle, RefreshCw } from 'lucide-react';
import {
  getChatMessages,
  sendChatMessage,
} from '../../services/chatService';
import { getMatches } from '../../services/matchService';
import './Chat.css';
import { useMatchSocket } from '../../hooks/useMatchSocket';

function Chat() {
  const [matches, setMatches] = useState([]);
  const [matchId, setMatchId] = useState('demo');
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const { connected, lastMessage } = useMatchSocket(matchId, 0);

  // Prevent duplicate messages from history and WebSocket.
  const addMessage = (newMessage) => {
    if (!newMessage) return;

    setMessages((previous) => {
      const newId = newMessage._id || newMessage.id;

      const exists = previous.some((item) => {
        const oldId = item._id || item.id;

        if (newId && oldId) {
          return String(newId) === String(oldId);
        }

        return (
          (item.text || item.message) ===
            (newMessage.text || newMessage.message) &&
          item.createdAt === newMessage.createdAt
        );
      });

      return exists ? previous : [...previous, newMessage];
    });
  };

  // Load previous chat messages.
  const loadMessages = async (id = matchId) => {
    try {
      setError('');

      const data = await getChatMessages(id);
      const history = data.messages || data.chat || [];

      setMessages((previous) => {
        const combined = [...history];

        previous.forEach((item) => {
          const itemId = item._id || item.id;

          const exists = combined.some((old) => {
            const oldId = old._id || old.id;

            if (itemId && oldId) {
              return String(itemId) === String(oldId);
            }

            return (
              (old.text || old.message) ===
                (item.text || item.message) &&
              old.createdAt === item.createdAt
            );
          });

          if (!exists) combined.push(item);
        });

        return combined;
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Could not load chat messages.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Load available matches.
  useEffect(() => {
    const loadMatches = async () => {
      try {
        const data = await getMatches();
        const list = data.matches || [];

        setMatches(list);

        if (list.length) {
          setMatchId(list[0].matchId);
        }
      } catch {
        setError('Could not load matches.');
        setLoading(false);
      }
    };

    loadMatches();
  }, []);

  // Load history whenever the selected match changes.
  useEffect(() => {
    if (!matchId) return;

    setMessages([]);
    setLoading(true);
    loadMessages(matchId);
  }, [matchId]);


  // Send a chat message.
  const handleSend = async (e) => {
    e.preventDefault();

    const text = message.trim();

    if (!text || sending || !matchId) return;

    try {
      setSending(true);
      setError('');

      await sendChatMessage(matchId, text);

      setMessage('');

      // Refresh history as a fallback if the socket event
      // arrives before or after the API response.
      await loadMessages(matchId);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Message could not be sent.'
      );
    } finally {
      setSending(false);
    }
  };

// Receive chat messages through the shared WebSocket hook.
useEffect(() => {
  if (!lastMessage || lastMessage.type !== 'chat') return;

  const newMessage = lastMessage.data?.message || lastMessage.data;

  if (newMessage) {
    addMessage(newMessage);
  }
}, [lastMessage]);

  return (
    <div className="page-container chat-page">
      <div className="chat-heading">
        <div>
          <span className="chat-eyebrow">
            KRIKBUZZ LIVE COMMUNITY
          </span>

          <h1>Live Chat</h1>

          <p className="muted">
            Connect with fans and discuss the match.
          </p>
        </div>

        <MessageCircle size={30} />
      </div>

      <section className="card chat-card">
        <div className="chat-toolbar">
          <div>
            <h2>Match Discussion</h2>
            <span className={connected ? 'chat-connected' : 'chat-disconnected'}>
  {connected ? '● Connected — Live chat' : '● Connecting...'}
</span>

            <span className="muted">
              Join the conversation
            </span>


          </div>

          <select
            value={matchId}
            onChange={(e) => setMatchId(e.target.value)}
            aria-label="Select match"
          >
            {matches.map((match) => (
              <option
                key={match.matchId}
                value={match.matchId}
              >
                {match.team1?.name || 'Team 1'} vs{' '}
                {match.team2?.name || 'Team 2'}
              </option>
            ))}

            {!matches.length && (
              <option value="demo">
                India vs Australia
              </option>
            )}
          </select>
        </div>

        {error && (
          <div className="chat-error" role="alert">
            {error}
          </div>
        )}

        <div className="chat-messages" aria-live="polite">
          {loading ? (
            <p className="chat-state">
              Loading messages...
            </p>
          ) : messages.length === 0 ? (
            <p className="chat-state">
              No messages yet. Start the conversation!
            </p>
          ) : (
            messages.map((item, index) => (
              <div
                className="chat-message"
                key={item._id || item.id || index}
              >
                <div className="chat-avatar">
                  {(
                    item.user?.name ||
                    item.username ||
                    'F'
                  )
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div className="chat-message-content">
                  <div className="chat-message-meta">
                    <strong>
                      {item.user?.name ||
                        item.username ||
                        'Fan'}
                    </strong>

                    <span>
                      {item.createdAt
                        ? new Date(
                            item.createdAt
                          ).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : ''}
                    </span>
                  </div>

                  <p>{item.text || item.message}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <form
          className="chat-input-area"
          onSubmit={handleSend}
        >
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share your thoughts..."
            maxLength={500}
            aria-label="Write a chat message"
          />

          <button
            type="submit"
            disabled={!message.trim() || sending}
          >
            {sending ? (
              <RefreshCw size={18} />
            ) : (
              <Send size={18} />
            )}

            <span>
              {sending ? 'Sending' : 'Send'}
            </span>
          </button>
        </form>
      </section>
    </div>
  );
}

export default Chat;
