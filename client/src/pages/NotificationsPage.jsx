import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  CalendarDays,
  CarFront,
  CheckCheck,
  Info,
  MapPin,
  MessageCircle,
  Settings,
  Star,
  Car,
  ArrowRight,
  Clock,
  Hash,
  Wallet,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../utils/axios';
import { timeAgo } from '../utils/formatters';
import {
  addLocalReadIds,
  cleanNotifText,
  emitSellerNotifCount,
  formatBookingDateShort,
  formatPkrAmount,
  formatRelativeTime,
  mergeSellerNotifications,
} from '../utils/sellerNotifications';

const TYPE_CONFIG = {
  new_message:  { icon: MessageCircle, color: '#3b82f6', bg: '#eff6ff' },
  new_inquiry:  { icon: Car,            color: '#8b5cf6', bg: '#f5f3ff' },
  review:       { icon: Star,           color: '#f59e0b', bg: '#fffbeb' },
  default:      { icon: Info,           color: '#64748b', bg: '#f8fafc' },
};

export default function NotificationsPage() {
  const { user } = useSelector((s) => s.auth);
  if (user?.role?.toLowerCase() === 'seller') {
    return <SellerNotificationsView user={user} />;
  }
  return <StandardNotificationsView />;
}

function SellerNotificationsView({ user }) {
  const navigate = useNavigate();
  const sellerId = user?._id || user?.id;
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = useCallback(() => {
    api
      .get('/rentals/notifications')
      .then(({ data }) => {
        const merged = mergeSellerNotifications(data?.notifications || [], sellerId);
        setNotifications(merged);
        emitSellerNotifCount(merged.filter((n) => n.unread).length);
      })
      .catch(() => {
        toast.error('Failed to load booking notifications');
      })
      .finally(() => setLoading(false));
  }, [sellerId]);

  useEffect(() => {
    loadNotifications();
    const timer = setInterval(loadNotifications, 20000);
    return () => clearInterval(timer);
  }, [loadNotifications]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  const tabCounts = useMemo(() => {
    const bookingsCount = notifications.length;
    return {
      all: notifications.length,
      bookings: bookingsCount,
      messages: 0,
      system: 0,
    };
  }, [notifications]);

  const visibleItems = useMemo(() => {
    if (activeTab === 'messages' || activeTab === 'system') return [];
    return notifications;
  }, [activeTab, notifications]);

  const markOneRead = useCallback(
    async (notif) => {
      if (!notif?.id) return;
      addLocalReadIds(sellerId, [notif.id]);
      setNotifications((prev) => {
        const next = prev.map((n) => (n.id === notif.id ? { ...n, unread: false } : n));
        emitSellerNotifCount(next.filter((n) => n.unread).length);
        return next;
      });
      try {
        const { data } = await api.patch(`/rentals/notifications/${notif.id}/read`);
        if (typeof data?.unreadCount === 'number') {
          emitSellerNotifCount(data.unreadCount);
        }
      } catch {
        // localStorage fallback already applied
      }
    },
    [sellerId]
  );

  const handleMarkAllRead = async () => {
    if (markingAll || unreadCount === 0) return;
    setMarkingAll(true);
    const allIds = notifications.map((n) => n.id);
    addLocalReadIds(sellerId, allIds);
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    emitSellerNotifCount(0);
    try {
      await api.patch('/rentals/notifications/read-all');
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Could not sync read status with server');
    } finally {
      setMarkingAll(false);
    }
  };

  const handleViewDetails = async (notif) => {
    if (notif.unread) {
      await markOneRead(notif);
    }
    const targetVehicleId = notif.vehicleId || notif.vehicleSlug || '';
    const params = new URLSearchParams();
    if (targetVehicleId) params.set('highlightVehicleId', String(targetVehicleId));
    if (notif.bookingId) params.set('bookingId', String(notif.bookingId));
    navigate(`/dashboard/rentals${params.toString() ? `?${params.toString()}` : ''}`, {
      state: {
        highlightVehicleId: targetVehicleId ? String(targetVehicleId) : null,
        bookingId: notif.bookingId ? String(notif.bookingId) : null,
      },
    });
  };

  const tabs = [
    { key: 'all', label: `All (${tabCounts.all})` },
    { key: 'bookings', label: `New Bookings (${tabCounts.bookings})` },
    { key: 'messages', label: `Messages (${tabCounts.messages})` },
    { key: 'system', label: `System (${tabCounts.system})` },
  ];

  const getHeadline = (n) => {
    const customer = cleanNotifText(n.customerName || 'Customer');
    const vehicle = cleanNotifText(n.vehicleTitle || 'Rental Vehicle');
    if (n.type === 'trip_completed') {
      return { action: 'Trip completed for', customer, vehicle };
    }
    if (n.type === 'trip_confirmed') {
      return { action: 'Booking request from', customer, vehicle };
    }
    return { action: 'New booking request from', customer, vehicle };
  };

  const formatDateRange = (n) => {
    const s = formatBookingDateShort(n.startDate);
    const e = formatBookingDateShort(n.endDate);
    if (s && e) return `${s} - ${e}`;
    if (s) return s;
    if (e) return e;
    return '';
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] px-4 pb-16 pt-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#fff7ed] text-[#f59300] ring-1 ring-amber-200/80 shadow-sm">
              <Bell size={22} />
            </span>
            <div>
              <h1
                className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[28px]"
                style={{ fontFamily: 'Sora, sans-serif' }}
              >
                Notifications
              </h1>
              <p className="mt-0.5 text-sm font-medium text-slate-500">
                {unreadCount} New Booking {unreadCount === 1 ? 'Notification' : 'Notifications'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={unreadCount === 0 || markingAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-amber-300 hover:bg-[#fffaf2] hover:text-[#c25e00] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              <CheckCheck size={15} className="text-[#f59300]" />
              Mark all as read
            </button>
            <Link
              to="/dashboard/profile"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 sm:text-sm"
            >
              <Settings size={15} className="text-slate-500" />
              Settings
            </Link>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-slate-200/80 pb-3">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'bg-[#0f172a] text-white shadow-sm'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200/90 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-2xl border border-slate-200/70 bg-white"
              />
            ))}
          </div>
        ) : visibleItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-slate-200/80 bg-white px-6 py-16 text-center shadow-sm"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff7ed] text-[#f59300] ring-1 ring-amber-200/80">
              <Bell size={24} />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              {activeTab === 'messages'
                ? 'No message notifications'
                : activeTab === 'system'
                ? 'No system notifications'
                : 'All caught up!'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {activeTab === 'messages'
                ? 'Direct buyer messages will appear here when available.'
                : activeTab === 'system'
                ? 'Account and platform updates will appear here.'
                : 'New rental bookings for your listed cars will appear here instantly.'}
            </p>
          </motion.div>
        ) : (
          <AnimatePresence>
            <div className="space-y-3">
              {visibleItems.map((n, index) => {
                const { action, customer, vehicle } = getHeadline(n);
                const dateRange = formatDateRange(n);
                const initial = (customer || 'C').charAt(0).toUpperCase();
                const isSelfDrive = String(n.bookingType || '').toLowerCase().includes('self');

                return (
                  <motion.div
                    key={n.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.03, 0.25) }}
                    className={`rounded-2xl border p-4 shadow-sm transition sm:p-5 ${
                      n.unread
                        ? 'border-amber-200/90 border-l-4 border-l-[#f59e0b] bg-[#fffaf2]'
                        : 'border-slate-200/80 bg-white'
                    }`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      {/* Avatar */}
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#0f172a] to-[#334155] text-sm font-bold text-white shadow-sm">
                        {n.customerAvatar ? (
                          <img src={n.customerAvatar} alt={customer} className="h-full w-full object-cover" />
                        ) : (
                          initial
                        )}
                      </div>

                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                n.type === 'trip_completed'
                                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80'
                                  : isSelfDrive
                                  ? 'bg-slate-900 text-white'
                                  : 'bg-amber-100 text-[#c25e00] ring-1 ring-amber-200/80'
                              }`}
                            >
                              <CarFront size={11} />
                              {n.type === 'trip_completed' ? 'Trip Completed' : n.bookingType}
                            </span>

                            {n.unread && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-[#c25e00]">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#f59300]" aria-hidden="true" />
                                New
                              </span>
                            )}
                          </div>

                          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                            <Clock size={12} />
                            {formatRelativeTime(n.createdAt)}
                          </span>
                        </div>

                        <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                          {action}{' '}
                          <span className="font-bold text-slate-900">{customer}</span>{' '}
                          for{' '}
                          <span className="font-bold text-slate-900">{vehicle}</span>
                        </p>

                        {/* Meta chips */}
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 sm:text-[13px]">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <CalendarDays size={13} className="text-[#f59300]" />
                            {n.days} {n.days === 1 ? 'day' : 'days'}
                            {dateRange ? ` • ${dateRange}` : ''}
                          </span>

                          {n.city && (
                            <span className="inline-flex items-center gap-1.5 font-medium">
                              <MapPin size={13} className="text-slate-400" />
                              {n.city}
                            </span>
                          )}

                          <span className="inline-flex items-center gap-1 font-semibold text-slate-500">
                            <Hash size={13} className="text-slate-400" />
                            Booking ID: <span className="text-slate-800">{n.bookingCode}</span>
                          </span>
                        </div>

                        {/* Amount + CTA */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-3">
                          <div className="inline-flex flex-wrap items-center gap-1.5 text-xs sm:text-sm">
                            <Wallet size={14} className="text-[#f59300]" />
                            <span className="font-medium text-slate-500">Total Amount:</span>
                            <span className="font-extrabold text-slate-900">
                              {formatPkrAmount(n.totalPrice)}
                            </span>
                            {n.dailyRate > 0 && (
                              <span className="text-xs font-medium text-slate-500">
                                ({formatPkrAmount(n.dailyRate)}/day)
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {n.unread && (
                              <button
                                type="button"
                                onClick={() => markOneRead(n)}
                                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                              >
                                Mark read
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleViewDetails(n)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f172a] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#1e293b] sm:text-[13px]"
                            >
                              View Booking Details
                              <ArrowRight size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

function StandardNotificationsView() {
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
