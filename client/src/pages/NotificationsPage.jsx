import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, CheckCheck, MessageCircle, Car, Star, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../utils/axios';
import { timeAgo } from '../utils/formatters';

const TYPE_CONFIG = {
  new_message:  { icon: MessageCircle, color: '#3b82f6', bg: '#eff6ff' },
  new_inquiry:  { icon: Car,            color: '#8b5cf6', bg: '#f5f3ff' },
  review:       { icon: Star,           color: '#f59e0b', bg: '#fffbeb' },
  default:      { icon: Info,           color: '#64748b', bg: '#f8fafc' },
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);

  useEffect(() => {
    api.get('/notifications')
      .then(r => setNotifications(r.data.notifications || []))
      .finally(() => setLoading(false));
  }, []);

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: '32px 24px 60px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', fontFamily: 'Sora, sans-serif', letterSpacing: '-0.4px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bell size={22} color="#f59e0b" />
            Notifications
            {unreadCount > 0 && (
              <span style={{ fontSize: 13, fontWeight: 700, background: '#f59e0b', color: '#fff', padding: '2px 8px', borderRadius: 20, fontFamily: 'inherit' }}>
                {unreadCount} new
              </span>
            )}
          </h1>
          {!loading && (
            <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
              {notifications.length === 0 ? 'No notifications yet' : `${notifications.length} total notifications`}
            </p>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#f59e0b', background: '#fffbeb', border: '1px solid #fde68a', padding: '8px 14px', borderRadius: 10, cursor: 'pointer', transition: 'all 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.background = '#fef3c7'}
            onMouseLeave={e => e.currentTarget.style.background = '#fffbeb'}
          >
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {Array(5).fill(0).map((_, i) => (
            <div key={i} style={{ height: 72, background: '#f8fafc', borderRadius: 16, animation: 'pulse 1.5s ease-in-out infinite' }} />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', padding: '80px 24px', background: '#fff', borderRadius: 24, border: '1px solid #f1f5f9' }}
        >
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#fffbeb', border: '2px solid #fde68a', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <Bell size={30} color="#f59e0b" />
          </div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>All caught up!</h2>
          <p style={{ fontSize: 14, color: '#64748b' }}>You'll see notifications for new messages and activity here.</p>
        </motion.div>
      ) : (
        <AnimatePresence>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {notifications.map((n, i) => {
              const cfg = TYPE_CONFIG[n.type] || TYPE_CONFIG.default;
              const Icon = cfg.icon;
              return (
                <motion.div
                  key={n._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => !n.read && markRead(n._id)}
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: 14,
                    padding: '16px 18px', borderRadius: 16, cursor: n.read ? 'default' : 'pointer',
                    background: n.read ? '#fff' : '#fffbeb',
                    border: `1px solid ${n.read ? '#f1f5f9' : '#fde68a'}`,
                    transition: 'all 0.15s',
                    boxShadow: n.read ? 'none' : '0 1px 4px rgba(245,158,11,0.08)',
                  }}
                  onMouseEnter={e => { if (!n.read) e.currentTarget.style.background = '#fef3c7'; }}
                  onMouseLeave={e => { if (!n.read) e.currentTarget.style.background = '#fffbeb'; }}
                >
                  {/* Icon */}
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={18} color={cfg.color} />
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 14, color: '#0f172a', lineHeight: 1.5, fontWeight: n.read ? 400 : 600, marginBottom: 4 }}>
                      {n.message}
                    </p>
                    <p style={{ fontSize: 12, color: '#94a3b8' }}>{timeAgo(n.createdAt)}</p>
                  </div>

                  {/* Unread dot + action */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 }}>
                    {!n.read && (
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#f59e0b' }} />
                    )}
                    {n.link && (
                      <Link
                        to={n.link}
                        onClick={e => e.stopPropagation()}
                        style={{ fontSize: 12, fontWeight: 600, color: '#f59e0b', textDecoration: 'none', background: '#fffbeb', border: '1px solid #fde68a', padding: '3px 10px', borderRadius: 8 }}
                        onMouseEnter={e => e.currentTarget.style.background = '#fef3c7'}
                        onMouseLeave={e => e.currentTarget.style.background = '#fffbeb'}
                      >
                        View →
                      </Link>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </AnimatePresence>
      )}

      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
}
