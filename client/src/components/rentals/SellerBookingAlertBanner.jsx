import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import api from '../../utils/axios';

const SEEN_KEY = (sellerId) => `automarket_dismissed_booking_alerts_${sellerId || 'anon'}`;
const POLL_MS = 20000;

function readSeen(sellerId) {
  try {
    const raw = localStorage.getItem(SEEN_KEY(sellerId));
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr.map(String) : []);
  } catch {
    return new Set();
  }
}

function writeSeen(sellerId, set) {
  try {
    localStorage.setItem(SEEN_KEY(sellerId), JSON.stringify([...set].slice(-300)));
  } catch {
    return;
  }
}

export default function SellerBookingAlertBanner({ sellerId, onViewDetails }) {
  const [alerts, setAlerts] = useState([]);
  const seenRef = useRef(new Set());
  const sellerIdRef = useRef(sellerId);

  const dismiss = useCallback((bookingId) => {
    if (!bookingId || !sellerIdRef.current) return;
    seenRef.current.add(String(bookingId));
    writeSeen(sellerIdRef.current, seenRef.current);
    setAlerts((prev) => prev.filter((b) => String(b._id) !== String(bookingId)));
  }, []);

  const handleView = useCallback((booking) => {
    if (!booking) return;
    dismiss(booking._id);
    onViewDetails?.(booking);
  }, [dismiss, onViewDetails]);

  useEffect(() => {
    sellerIdRef.current = sellerId;
    if (sellerId) {
      seenRef.current = readSeen(sellerId);
      setAlerts((prev) => prev.filter((b) => !seenRef.current.has(String(b._id))));
    } else {
      setAlerts([]);
    }
  }, [sellerId]);

  useEffect(() => {
    if (!sellerId) return undefined;
    let cancelled = false;
    const fetchAlerts = async () => {
      try {
        const { data } = await api.get('/rentals/seller-booking-alerts');
        if (cancelled) return;
        const list = Array.isArray(data?.bookings) ? data.bookings : [];
        const unseen = list.filter((b) => b?._id && !seenRef.current.has(String(b._id)));
        setAlerts((prev) => {
          const prevIds = new Set(prev.map((b) => String(b._id)));
          const merged = [...prev];
          unseen.forEach((b) => { if (!prevIds.has(String(b._id))) merged.push(b); });
          // keep only unseen and preserve latest-first ordering by createdAt when available
          return merged.filter((b) => !seenRef.current.has(String(b._id))).slice(0, 20);
        });
      } catch {
        return;
      }
    };
    fetchAlerts();
    const t = setInterval(fetchAlerts, POLL_MS);
    return () => { cancelled = true; clearInterval(t); };
  }, [sellerId]);

  if (!sellerId || alerts.length === 0) return null;
  const booking = alerts[0];
  const modeLabel = booking.mode || 'Booking';
  const days = Number(booking.days) || 1;
  const total = Number(booking.totalPrice || 0).toLocaleString('en-PK');

  return (
    <div className="mb-5 w-full rounded-2xl border border-[#f59e0b]/40 bg-[#fff8ef] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-full bg-[#ff9500]/15 text-[#ff9500] flex items-center justify-center shrink-0">
          <Bell size={18} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-bold text-[#1a1a1a] leading-tight">New Booking Request!</p>
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#ff9500] animate-pulse" aria-hidden="true" />
            {alerts.length > 1 && (
              <span className="text-[11px] font-semibold text-[#b45309] bg-[#ffedd5] border border-[#fed7aa] rounded-full px-2 py-0.5">
                +{alerts.length - 1} more
              </span>
            )}
          </div>
          <p className="mt-0.5 text-sm text-[#5c4a2a] leading-snug">
            <span className="font-medium text-[#1a1a1a]">{booking.customerName || 'Customer'}</span>{' '}
            wants to rent your <span className="font-medium text-[#1a1a1a]">{booking.vehicleTitle || 'vehicle'}</span>{' '}
            ({modeLabel} • {days} {days === 1 ? 'Day' : 'Days'}) • PKR {total}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0 ml-auto">
        <button
          type="button"
          onClick={() => handleView(booking)}
          className="bg-[#ff9500] hover:bg-[#e68600] text-white font-semibold rounded-xl px-4 py-2 text-sm transition-colors"
        >
          View Details
        </button>
        <button
          type="button"
          onClick={() => dismiss(booking._id)}
          className="bg-white border border-[#f59e0b]/50 text-[#1a1a1a] hover:bg-[#fff3e0] font-medium rounded-xl px-4 py-2 text-sm transition-colors"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}
