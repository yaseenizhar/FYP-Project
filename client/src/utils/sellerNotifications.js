export const SELLER_NOTIF_EVENT = 'seller-notifications-updated';

export function cleanNotifText(value) {
  if (value == null) return '';
  return String(value)
    .replace(/â€¢/g, '•')
    .replace(/â€”/g, '-')
    .replace(/â€“/g, '-')
    .replace(/\uFFFD/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function storageKey(sellerId) {
  return `automarket_read_seller_notifications_${sellerId || 'anon'}`;
}

export function getLocalReadIds(sellerId) {
  if (!sellerId) return new Set();
  try {
    const raw = localStorage.getItem(storageKey(sellerId));
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr.map(String) : []);
  } catch {
    return new Set();
  }
}

export function addLocalReadIds(sellerId, ids) {
  if (!sellerId || !ids?.length) return;
  try {
    const set = getLocalReadIds(sellerId);
    ids.forEach((id) => {
      if (id != null) set.add(String(id));
    });
    localStorage.setItem(storageKey(sellerId), JSON.stringify([...set].slice(-300)));
  } catch {
    // ignore storage quota errors
  }
}

export function mergeSellerNotifications(items, sellerId) {
  const localRead = getLocalReadIds(sellerId);
  return (items || []).map((item) => {
    const id = String(item.id || item.bookingId || item._id || '');
    const isRead = item.unread === false || localRead.has(id);
    return {
      ...item,
      id,
      bookingId: String(item.bookingId || id),
      vehicleTitle: cleanNotifText(item.vehicleTitle),
      customerName: cleanNotifText(item.customerName || 'Customer'),
      city: cleanNotifText(item.city),
      unread: !isRead,
    };
  });
}

export function emitSellerNotifCount(unreadCount) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SELLER_NOTIF_EVENT, { detail: { unreadCount } }));
  }
}

export function formatRelativeTime(dateValue) {
  if (!dateValue) return '';
  const ts = new Date(dateValue).getTime();
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins === 1) return '1 minute ago';
  if (mins < 60) return `${mins} minutes ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs === 1) return '1 hour ago';
  if (hrs < 24) return `${hrs} hours ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return '1 day ago';
  if (days < 7) return `${days} days ago`;
  return new Date(ts).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatBookingDateShort(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return cleanNotifText(value);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatPkrAmount(value) {
  const num = Number(value) || 0;
  return `PKR ${new Intl.NumberFormat('en-PK').format(Math.round(num))}`;
}
