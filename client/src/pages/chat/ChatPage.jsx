import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { useSelector } from 'react-redux';
import { Send, ChevronLeft, Car, MessageCircle, Phone } from 'lucide-react';
import api from '../../utils/axios';
import { timeAgo, formatDate } from '../../utils/formatters';

const PLACEHOLDER_AVATAR = null;
let socket;

function Avatar({ user, size = 36 }) {
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: size * 0.4, fontWeight: 700, overflow: 'hidden', flexShrink: 0 }}>
      {user?.avatar
        ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : user?.name?.[0]?.toUpperCase() || '?'
      }
    </div>
  );
}

export default function ChatPage() {
  const { id: urlConvId } = useParams();
  const navigate = useNavigate();
  const { user, accessToken } = useSelector((s) => s.auth);

  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId]   = useState(urlConvId || null);
  const [activeConv, setActiveConv]       = useState(null);
  const [messages, setMessages]           = useState([]);
  const [text, setText]                   = useState('');
  const [typingName, setTypingName]       = useState('');
  const [listLoading, setListLoading]     = useState(true);
  const [msgLoading, setMsgLoading]       = useState(false);
  const [showList, setShowList]           = useState(!urlConvId); // on mobile, show list if no active conv
  const bottomRef  = useRef(null);
  const typingTmr  = useRef(null);
  const inputRef   = useRef(null);

  // Connect socket
  useEffect(() => {
    socket = io('/', { auth: { token: accessToken }, transports: ['websocket', 'polling'] });
    socket.on('message_received', (msg) => {
      setMessages(prev => [...prev, msg]);
      // Mark as read if we're viewing this conversation
      if (msg.conversation === activeConvId) {
        socket.emit('mark_read', { conversationId: activeConvId });
      }
    });
    socket.on('typing',      ({ name }) => setTypingName(name));
    socket.on('stop_typing', ()         => setTypingName(''));
    return () => { socket.disconnect(); };
  }, [accessToken]);

  // Load conversations
  useEffect(() => {
    api.get('/chat/conversations').then(r => {
      setConversations(r.data.conversations || []);
    }).finally(() => setListLoading(false));
  }, []);

  // Select conversation
  const selectConv = useCallback(async (convId) => {
    setActiveConvId(convId);
    setShowList(false);
    navigate(`/chat/${convId}`, { replace: true });
    socket?.emit('join_conversation', convId);

    const conv = conversations.find(c => c._id === convId);
    setActiveConv(conv || null);

    setMsgLoading(true);
    try {
      const res = await api.get(`/chat/conversations/${convId}/messages`);
      setMessages(res.data.messages || []);
      socket?.emit('mark_read', { conversationId: convId });
    } catch { setMessages([]); }
    finally { setMsgLoading(false); }
  }, [conversations, navigate]);

  // Auto-select from URL
  useEffect(() => {
    if (urlConvId && conversations.length) {
      selectConv(urlConvId);
    }
  }, [urlConvId, conversations.length]);

  // Scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingName]);

  const sendMessage = () => {
    if (!text.trim() || !activeConvId) return;
    socket.emit('send_message', { conversationId: activeConvId, text: text.trim() });
    setText('');
    socket.emit('stop_typing', { conversationId: activeConvId });
    inputRef.current?.focus();
  };

  const handleTyping = (e) => {
    setText(e.target.value);
    if (!activeConvId) return;
    socket.emit('typing', { conversationId: activeConvId });
    clearTimeout(typingTmr.current);
    typingTmr.current = setTimeout(() => {
      socket.emit('stop_typing', { conversationId: activeConvId });
    }, 1500);
  };

  const other = activeConv?.participants?.find(p => p._id !== user?._id);
  const vehicle = activeConv?.vehicle;

  return (
    <div style={{ height: 'calc(100vh - 64px)', display: 'flex', background: '#f8fafc', overflow: 'hidden' }}>

      {/* ── Conversations sidebar ── */}
      <div style={{
        width: 320, flexShrink: 0, background: '#fff', borderRight: '1px solid #f1f5f9',
        display: 'flex', flexDirection: 'column',
        // On mobile: show/hide based on state
      }} className={showList ? 'chat-sidebar-visible' : 'chat-sidebar'}>

        <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid #f1f5f9' }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', fontFamily: 'Sora, sans-serif' }}>Messages</h2>
          <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>{conversations.length} conversations</p>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {listLoading ? (
            <div style={{ padding: 16 }}>
              {Array(4).fill(0).map((_, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, padding: '12px 0', alignItems: 'center' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#f1f5f9', animation: 'pulse 1.5s ease-in-out infinite', flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ height: 13, width: '60%', background: '#f1f5f9', borderRadius: 6, marginBottom: 6, animation: 'pulse 1.5s ease-in-out infinite' }} />
                    <div style={{ height: 11, width: '80%', background: '#f1f5f9', borderRadius: 6, animation: 'pulse 1.5s ease-in-out infinite' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : conversations.length === 0 ? (
            <div style={{ padding: '60px 24px', textAlign: 'center' }}>
              <MessageCircle size={36} color="#e2e8f0" style={{ margin: '0 auto 12px' }} />
              <p style={{ fontSize: 13, color: '#94a3b8' }}>No conversations yet</p>
              <p style={{ fontSize: 12, color: '#cbd5e1', marginTop: 4 }}>Start chatting from a vehicle listing</p>
            </div>
          ) : (
            conversations.map(conv => {
              const otherUser = conv.participants?.find(p => p._id !== user?._id);
              const isActive  = conv._id === activeConvId;
              return (
                <button
                  key={conv._id}
                  onClick={() => selectConv(conv._id)}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '14px 20px', background: isActive ? '#fffbeb' : 'transparent', border: 'none', borderBottom: '1px solid #f8fafc', cursor: 'pointer', textAlign: 'left', transition: 'background 0.15s', borderLeft: isActive ? '3px solid #f59e0b' : '3px solid transparent' }}
                  onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = '#fafafa'; }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                >
                  <Avatar user={otherUser} size={44} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 3 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{otherUser?.name}</span>
                      {conv.lastMessageAt && (
                        <span style={{ fontSize: 10, color: '#94a3b8', flexShrink: 0, marginLeft: 6 }}>{timeAgo(conv.lastMessageAt)}</span>
                      )}
                    </div>
                    {conv.vehicle && (
                      <div style={{ fontSize: 11, color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 2 }}>
                        🚗 {conv.vehicle.make} {conv.vehicle.model} {conv.vehicle.year}
                      </div>
                    )}
                    {conv.lastMessage && (
                      <div style={{ fontSize: 12, color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {conv.lastMessage}
                      </div>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* ── Chat window ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }} className={!showList ? 'chat-window-visible' : 'chat-window'}>

        {!activeConvId ? (
          // Empty state
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 40, textAlign: 'center', background: '#fff' }}>
            <div style={{ width: 72, height: 72, borderRadius: 20, background: '#fffbeb', border: '2px solid #fde68a', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
              <MessageCircle size={32} color="#f59e0b" />
            </div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>Your Messages</h3>
            <p style={{ fontSize: 14, color: '#64748b', maxWidth: 280, lineHeight: 1.6 }}>
              Select a conversation to start chatting, or visit a vehicle listing to contact the seller.
            </p>
          </div>
        ) : (
          <>
            {/* Chat header */}
            <div style={{ background: '#fff', borderBottom: '1px solid #f1f5f9', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
              {/* Mobile back button */}
              <button
                onClick={() => { setShowList(true); setActiveConvId(null); navigate('/chat', { replace: true }); }}
                style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: 4 }}
                className="chat-back-btn"
              >
                <ChevronLeft size={22} />
              </button>

              {other && <Avatar user={other} size={42} />}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>{other?.name}</div>
                {vehicle && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#94a3b8', marginTop: 1 }}>
                    <Car size={11} />
                    {vehicle.make} {vehicle.model} {vehicle.year}
                  </div>
                )}
              </div>
              {other?.phone && (
                <a href={`tel:${other.phone}`} style={{ width: 36, height: 36, borderRadius: 10, background: '#f0fdf4', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', color: '#16a34a', flexShrink: 0 }}>
                  <Phone size={16} />
                </a>
              )}
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: 8, background: '#f8fafc' }}>
              {msgLoading ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                  <div style={{ width: 24, height: 24, border: '3px solid #f1f5f9', borderTopColor: '#f59e0b', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                </div>
              ) : messages.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center' }}>
                  <div style={{ fontSize: 32, marginBottom: 10 }}>👋</div>
                  <p style={{ fontSize: 14, color: '#64748b', fontWeight: 500 }}>Start the conversation!</p>
                  <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>Ask about the vehicle, arrange a viewing, or negotiate.</p>
                </div>
              ) : (
                <>
                  {messages.map((msg, i) => {
                    const isMe = msg.sender?._id === user?._id || msg.sender === user?._id;
                    const showDate = i === 0 || new Date(msg.createdAt).toDateString() !== new Date(messages[i-1]?.createdAt).toDateString();
                    return (
                      <div key={msg._id}>
                        {showDate && (
                          <div style={{ textAlign: 'center', margin: '12px 0' }}>
                            <span style={{ fontSize: 11, color: '#94a3b8', background: '#fff', padding: '3px 12px', borderRadius: 20, border: '1px solid #f1f5f9' }}>
                              {formatDate(msg.createdAt)}
                            </span>
                          </div>
                        )}
                        <div style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', gap: 8, alignItems: 'flex-end' }}>
                          {!isMe && <Avatar user={msg.sender} size={28} />}
                          <div style={{
                            maxWidth: '65%', padding: '10px 14px', borderRadius: isMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                            background: isMe ? '#f59e0b' : '#fff',
                            color: isMe ? '#fff' : '#0f172a',
                            fontSize: 14, lineHeight: 1.5,
                            boxShadow: isMe ? '0 2px 8px rgba(245,158,11,0.25)' : '0 1px 4px rgba(0,0,0,0.07)',
                          }}>
                            <p style={{ margin: 0, wordBreak: 'break-word' }}>{msg.text}</p>
                            <p style={{ margin: '4px 0 0', fontSize: 10, opacity: 0.7, textAlign: isMe ? 'right' : 'left' }}>
                              {timeAgo(msg.createdAt)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {typingName && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 3, background: '#fff', padding: '10px 14px', borderRadius: '18px 18px 18px 4px', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
                        {[0, 0.15, 0.3].map((d, i) => (
                          <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#94a3b8', animation: `bounce 1.2s ease-in-out ${d}s infinite` }} />
                        ))}
                      </div>
                      <span style={{ fontSize: 11, color: '#94a3b8' }}>{typingName} is typing…</span>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </>
              )}
            </div>

            {/* Input bar */}
            <div style={{ background: '#fff', borderTop: '1px solid #f1f5f9', padding: '14px 20px', display: 'flex', gap: 10, alignItems: 'flex-end' }}>
              <input
                ref={inputRef}
                value={text}
                onChange={handleTyping}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
                placeholder="Type a message…"
                style={{ flex: 1, borderRadius: 14, border: '1.5px solid #e2e8f0', background: '#f8fafc', padding: '11px 16px', fontSize: 14, outline: 'none', fontFamily: 'inherit', resize: 'none', transition: 'border-color 0.15s' }}
                onFocus={e => e.target.style.borderColor = '#f59e0b'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
              <button
                onClick={sendMessage}
                disabled={!text.trim()}
                style={{ width: 44, height: 44, borderRadius: 14, background: text.trim() ? '#f59e0b' : '#f1f5f9', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: text.trim() ? 'pointer' : 'not-allowed', transition: 'all 0.15s', flexShrink: 0 }}
                onMouseEnter={e => { if (text.trim()) e.currentTarget.style.background = '#d97706'; }}
                onMouseLeave={e => { if (text.trim()) e.currentTarget.style.background = '#f59e0b'; }}
              >
                <Send size={18} color={text.trim() ? '#fff' : '#94a3b8'} />
              </button>
            </div>
          </>
        )}
      </div>

      <style>{`
        @keyframes pulse  { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes spin   { to{transform:rotate(360deg)} }
        @keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-6px)} }

        /* Desktop: both always visible */
        .chat-sidebar         { display: flex !important; flex-direction: column; }
        .chat-window          { display: flex !important; }
        .chat-sidebar-visible { display: flex !important; flex-direction: column; }
        .chat-window-visible  { display: flex !important; }

        /* Mobile: one at a time */
        @media (max-width: 767px) {
          .chat-sidebar  { display: none !important; }
          .chat-window   { display: none !important; }
          .chat-back-btn { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
